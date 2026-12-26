// Everything you can do with somebody while falling past them.
// Each kind knows where it is at world-time T, what tempo it lives at, and what counts as meeting it.
import { toDial, clamp, smooth } from './time.js';

const TAU = Math.PI * 2;
export class Meet {
  constructor(w, o) {
    Object.assign(this, { kind: 'meet', vr: .6, x: 0, z: 0, need: .85, rad: 9, win: w.short ? .5 : 1, below: 48, above: 22, hw: .075, xp: 32, tempo: .5, sway: 0, phase: 0 }, o);
    this.w = w; this.state = 0; this.progress = 0; this.joy = 0; this.Te = this.depth / w.V; this.sig = this.kind !== 'meet';
    this.at = { x: this.x, y: -this.depth, z: this.z }; this.mark = this.at;
    this.gazed = false;
  }
  get p() { return toDial(this.tempo); }
  place(T, out = this.at) {
    out.x = this.x + Math.sin(T * .9 + this.phase) * this.sway; out.z = this.z + Math.cos(T * .7 + this.phase) * this.sway;
    out.y = this.fall(T); return out;
  }
  // They fall beside you for a moment, then you leave them behind.
  fall(T) { const V = this.w.V; return -(this.depth + (this.vr ? this.vr * V * this.win * Math.tanh((T - this.Te) / this.win) : 0)); }
  inBand(p) { return Math.abs(p - this.p) <= this.hw; }
  near(g) { return Math.hypot(g.pos.x - this.mark.x, g.pos.z - this.mark.z); }
  update(g, dt, dT) {
    this.place(g.T); this.dy = this.at.y - g.pos.y;
    if (this.state === 1) { this.joy += dt; return; }
    if (this.state === -1) { if (this.vr ? g.T < this.Te && dT < 0 : this.dy < -2) this.revive(); else return; }
    const tau = g.T - this.Te; this.engaged = this.vr ? tau > -this.win * 1.15 && tau < this.win : this.dy > -this.below && this.dy < this.above;
    this.tick(g, dt, dT);
    if (this.state === 0 && (this.vr ? tau >= this.win : this.dy >= this.above)) this.miss(g);
  }
  revive() { this.state = 0; this.progress = 0; }
  tick(g, dt) {
    const ok = this.engaged && this.near(g) < this.rad * g.reach && this.inBand(g.p);
    this.held = ok;
    if (ok) this.fill(g, dt / (this.need * g.quick)); else this.progress = Math.max(0, this.progress - dt * .35);
  }
  fill(g, k) { this.progress += k; if (this.progress >= 1) this.done(g); }
  done(g) { this.state = 1; this.progress = 1; this.held = false; this.joy = 0; g.met(this); }
  miss(g) { this.state = -1; this.held = false; g.emit('missed', this); }
  hint() { return 'Match the mark'; }
  aim(g, out) { out.x = this.mark.x; out.z = this.mark.z; out.p = this.p; return out; }
}

// III: a run of bells, each deeper than the last.
export class Chain extends Meet {
  constructor(w, o) {
    super(w, { kind: 'chain', vr: 0, n: 4, gap: 30, rad: 6.5, hw: .12, xp: 45, ...o });
    this.items = []; const a0 = w.rng.r(0, TAU), turn = w.rng.sign() * .75;
    for (let i = 0; i < this.n; i++) this.items.push({ x: Math.cos(a0 + i * turn) * (8 + i * 2), z: Math.sin(a0 + i * turn) * (8 + i * 2), y: -(this.depth + i * this.gap), hit: 0, t: 0 });
    this.i = 0; this.hits = 0; this.above = this.n * this.gap; this.mark = this.items[0];
  }
  revive() { super.revive(); this.items.forEach(b => { b.hit = 0; }); this.i = 0; this.hits = 0; }
  tick(g, dt, dT) {
    if (dT < 0) {
      while (this.i > 0 && g.pos.y > this.items[this.i - 1].y + 1) {
        this.i--; const b = this.items[this.i];
        if (b.hit === 1) this.hits = Math.max(0, this.hits - 1);
        b.hit = 0; b.t = 0; this.progress = this.hits / this.n;
      }
    }
    while (dT >= 0 && this.i < this.n && g.pos.y < this.items[this.i].y - 1) {      // passed one
      const b = this.items[this.i]; const d = Math.hypot(g.pos.x - b.x, g.pos.z - b.z);
      if (d < this.rad * g.reach && this.inBand(g.p)) { b.hit = 1; b.t = 0; this.hits++; g.emit('note', this.i); } else { b.hit = -1; g.emit('sour', this.i); }
      this.i++; this.progress = this.hits / this.n;
      if (this.i === this.n) { if (this.hits >= this.n - 1) this.done(g); else this.miss(g); }
    }
    this.mark = this.items[Math.min(this.i, this.n - 1)];
    this.held = this.engaged && this.inBand(g.p) && this.near(g) < this.rad * 1.6 * g.reach;
    for (const b of this.items) b.t += dt;
  }
  hint() { return `Bell ${Math.min(this.i + 1, this.n)} of ${this.n}`; }
}

// IV: fall alongside and circle.
export class Wind extends Meet {
  constructor(w, o) { super(w, { kind: 'wind', vr: .93, rad: 18, win: 1.05, turns: 1.05, hw: .11, xp: 45, ...o }); this.turn = 0; this.last = null; }
  revive() { super.revive(); this.turn = 0; this.last = null; }
  tick(g, dt) {
    const dx = g.pos.x - this.at.x, dz = g.pos.z - this.at.z, r = Math.hypot(dx, dz), a = Math.atan2(dz, dx);
    const ok = this.engaged && r > 1.5 && r < this.rad * g.reach && this.inBand(g.p); this.held = ok;
    if (ok && this.last !== null) { let d = a - this.last; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU;
      if (Math.abs(d) < .8) { this.turn += d; } }
    else if (!ok) this.turn *= Math.exp(-dt * .08);
    this.last = ok ? a : null; this.progress = clamp(Math.abs(this.turn) / (TAU * this.turns), 0, 1);
    if (this.progress >= 1) this.done(g);
  }
  hint() { return 'Circle around to wind it'; }
  aim(g, out) { const a = Math.atan2(g.pos.z - this.at.z, g.pos.x - this.at.x) + 1; out.x = this.at.x + Math.cos(a) * 7; out.z = this.at.z + Math.sin(a) * 7; out.p = this.p; return out; }
}

// V: spell a word out of falling letters. No tempo of its own, but nobody reads at sixty metres a second.
export class Spell extends Meet {
  constructor(w, o) {
    super(w, { kind: 'spell', vr: 0, gap: 38, rad: 6, tempo: .25, hw: 9, xp: 50, ...o }); const r = w.rng;
    this.steps = [...this.word].map((ch, i) => {
      const a = r.r(0, TAU), pool = 'ABCDEFGHIKLMNOPRSTUVWY'.replace(ch, ''), k = r.i(3);
      const cards = [0, 1, 2].map(j => { const b = a + j * TAU / 3; return { ch: j === k ? ch : r.pick([...pool]), ok: j === k, x: Math.cos(b) * 12, z: Math.sin(b) * 12, y: -(this.depth + i * this.gap), hit: 0 }; });
      return { cards, ch, y: cards[0].y, right: cards[k] };
    });
    this.i = 0; this.good = 0; this.above = this.word.length * this.gap; this.mark = this.steps[0].right;
  }
  revive() { super.revive(); this.i = 0; this.good = 0; this.steps.forEach(s => { s.done = false; s.cards.forEach(c => c.hit = 0); }); }
  tick(g, dt, dT) {
    if (dT < 0) {
      while (this.i > 0 && g.pos.y > this.steps[this.i - 1].y + 1) {
        this.i--; const s = this.steps[this.i];
        if (s.done) this.good = Math.max(0, this.good - 1);
        s.done = false; s.cards.forEach(c => c.hit = 0); this.progress = this.good / this.steps.length;
      }
    }
    while (dT >= 0 && this.i < this.steps.length && g.pos.y < this.steps[this.i].y) {
      const s = this.steps[this.i]; let got = null;
      for (const c of s.cards) if (Math.hypot(g.pos.x - c.x, g.pos.z - c.z) < this.rad * g.reach && !got?.ok) got = c;
      if (got?.ok) { got.hit = 1; this.good++; g.emit('note', this.i); } else { if (got) got.hit = -1; g.emit('sour', this.i); }
      s.done = !!got?.ok; this.i++; this.progress = this.good / this.steps.length;
      if (this.i === this.steps.length) { if (this.good >= this.steps.length - 1) this.done(g); else this.miss(g); }
    }
    const s = this.steps[Math.min(this.i, this.steps.length - 1)]; this.mark = s.right; this.blind = true;
    this.held = false;
  }
  get spelled() { return this.steps.map((s, i) => i < this.i ? (s.done ? s.ch : '·') : i === this.i ? '[' + s.ch + ']' : s.ch).join(' '); }
  hint() { return this.state === 1 ? this.word : `Catch ${this.steps[Math.min(this.i, this.steps.length - 1)].ch}`; }
}

// VI: touch a bloom, then find its match below. Blooms shut if the world runs slowly.
export class Pollen extends Meet {
  constructor(w, o) {
    super(w, { kind: 'pollen', vr: 0, rad: 7, tempo: 1, hw: .13, xp: 42, drop: 85, ...o }); const r = w.rng;
    this.first = { x: this.x, z: this.z, y: -this.depth, hue: this.hue };
    const a = r.r(0, TAU), k = r.i(3), others = [0, 1, 2, 3].filter(h => h !== this.hue);
    this.blooms = [0, 1, 2].map(j => ({ x: Math.cos(a + j * TAU / 3) * 13, z: Math.sin(a + j * TAU / 3) * 13, y: -(this.depth + this.drop), hue: j === k ? this.hue : others[j % 3], ok: j === k }));
    this.carry = false; this.above = this.drop + 4; this.mark = this.first; this.match = this.blooms[k];
  }
  revive() { super.revive(); this.carry = false; this.tried = false; this.mark = this.first; }
  tick(g, dt, dT) {
    if (dT < 0 && (this.tried || this.carry) && g.pos.y > this.first.y + 1) { this.tried = false; this.carry = false; this.progress = 0; this.mark = this.first; }
    const open = this.inBand(g.p) || g.p < 0;
    if (dT >= 0 && !this.carry && !this.tried && g.pos.y < this.first.y) { this.tried = true; if (Math.hypot(g.pos.x - this.first.x, g.pos.z - this.first.z) < this.rad * g.reach && open) { this.carry = true; this.progress = .5; g.emit('note', 0); } else this.miss(g); }
    if (this.carry) { this.mark = this.match;
      if (dT >= 0 && g.pos.y < this.match.y) { if (Math.hypot(g.pos.x - this.match.x, g.pos.z - this.match.z) < this.rad * g.reach && open) this.done(g); else { this.carry = false; this.miss(g); } } }
    this.held = false;
  }
  hint() { return this.carry ? 'Now the matching bloom' : 'Touch the bloom, stay fast'; }
}

// VII: walk with them.
export class Follow extends Meet {
  constructor(w, o) { super(w, { kind: 'follow', vr: .92, rad: 7.5, need: 2.4, below: 34, above: 24, hw: .09, xp: 45, reach: 15, ...o }); }
  place(T, out = this.at) {
    const s = (T - this.Te) * .8 + this.phase; out.x = Math.sin(s) * this.reach; out.z = Math.sin(s * 2) * this.reach * .55; out.y = this.fall(T); return out;
  }
  hint() { return 'Keep pace'; }
}

// VIII: a strike has a time and a place. You need both.
export class Bolt extends Meet {
  constructor(w, o) { super(w, { kind: 'bolt', vr: 0, rad: 5.5, above: 3, below: 80, hw: .11, xp: 46, ...o }); this.lead = 0; }
  tick(g) {
    this.lead = clamp(1 - (this.Te - g.T) / 1.1, 0, 1); this.progress = this.lead * .999; this.held = this.engaged && this.near(g) < this.rad * 1.5 * g.reach && this.inBand(g.p);
    if (g.T >= this.Te) {
      this.flash = 1; g.emit('strike', this);
      if (this.near(g) < this.rad * g.reach) { if (g.p >= this.p - this.hw) this.done(g); else { g.hurt('struck', this.at); this.miss(g); } } else this.miss(g);
    }
  }
  revive() { super.revive(); this.flash = 0; this.lead = 0; }
  hint() { return 'Be here when it lands, slowly'; }
}

// IX: a gate only your reflection can use.
export class Gate extends Meet {
  constructor(w, o) { super(w, { kind: 'gate', vr: 0, rad: 5.5, above: 3, below: 90, hw: .13, xp: 40, both: false, ...o }); this.goal = { x: -this.x, z: this.both ? -this.z : this.z, y: this.at.y }; }
  near(g) { return Math.hypot(g.pos.x - this.goal.x, g.pos.z - this.goal.z); }
  tick(g) {
    this.held = this.engaged && this.near(g) < this.rad * g.reach && this.inBand(g.p);
    this.progress = this.engaged ? clamp(1 - this.near(g) / 30, 0, .98) : 0;
    if (g.pos.y < this.at.y) { if (this.near(g) < this.rad * g.reach && this.inBand(g.p)) this.done(g); else this.miss(g); }
  }
  hint() { return 'Your reflection goes through, not you'; }
  aim(g, out) { out.x = this.goal.x; out.z = this.goal.z; out.p = this.p; return out; }
}

// X: arrows on their way to somebody who is standing very still.
export class Pluck extends Meet {
  constructor(w, o) {
    super(w, { kind: 'pluck', vr: .86, n: 4, rad: 4.2, below: 44, above: 26, hw: .1, xp: 50, x: 0, z: 0, ...o }); const r = w.rng, a = r.r(0, TAU);
    this.items = Array.from({ length: this.n }, (_, i) => ({ a: a + i * TAU / this.n * 1.0 + r.r(-.3, .3), land: this.Te + .35 + i * .34, x: 0, y: 0, z: 0, got: 0 })); this.got = 0; this.lost = 0;
  }
  revive() { super.revive(); this.items.forEach(i => { i.got = 0; i.pickedAt = 0; }); this.got = this.lost = 0; }
  tick(g, dt, dT) {
    let next = null; this.held = false;
    if (dT < 0) {
      for (const b of this.items) {
        if (b.got === -1 && g.T < b.land) { b.got = 0; this.lost = Math.max(0, this.lost - 1); }
        else if (b.got === 1 && g.T < (b.pickedAt || b.land)) { b.got = 0; b.pickedAt = 0; this.got = Math.max(0, this.got - 1); }
      }
    }
    for (const b of this.items) {
      if (b.got) continue; const left = b.land - g.T, d = Math.max(0, left) * 17 + 1;
      b.x = this.at.x + Math.cos(b.a) * d; b.z = this.at.z + Math.sin(b.a) * d; b.y = this.at.y + Math.min(6, d * .18) + 1;
      if (dT >= 0 && left <= 0) { b.got = -1; this.lost++; g.emit('sour', 0); continue; }
      if (this.engaged && d < 26 && !next) next = b;
      if (dT >= 0 && this.engaged && d < 26 && this.inBand(g.p)) { this.held = true; if (Math.hypot(g.pos.x - b.x, g.pos.z - b.z) < this.rad * g.reach) { b.got = 1; b.pickedAt = g.T; this.got++; g.emit('note', this.got); } }
    }
    if (next) this.mark = next; else this.mark = this.at;
    this.progress = this.got / this.n;
    if (dT >= 0 && this.got + this.lost >= this.n) { if (this.got >= this.n - 1) this.done(g); else this.miss(g); }
  }
  hint() { return `Pluck the arrows: ${this.got} of ${this.n}`; }
}

// XI: a drum throws you back up the way you came.
export class Drum extends Meet {
  constructor(w, o) { super(w, { kind: 'drum', vr: 0, rad: 7.5, above: 4, below: 80, tempo: .5, hw: 9, xp: 48, n: 3, ...o }); this.hits = 0; this.x0 = this.x; this.z0 = this.z; }
  place(T, out = this.at) { if (out !== this.at) { out.x = this.x; out.z = this.z; } out.y = -this.depth; return out; }
  update(g, dt, dT) { const k = 1 - Math.exp(-dt * 8); this.at.x += (this.x - this.at.x) * k; this.at.z += (this.z - this.at.z) * k; super.update(g, dt, dT); }
  revive() { super.revive(); this.hits = 0; this.x = this.x0; this.z = this.z0; }
  tick(g, dt, dT) {
    if (g.pos.y <= this.at.y && dT > 0) {
      if (this.near(g) < this.rad * g.reach) { this.hits++; this.progress = this.hits / this.n; g.emit('drum', this); this.thump = 1;
        if (this.hits >= this.n) this.done(g); else { g.bounce(1.35); const a = Math.atan2(this.z, this.x) + 1.7 + this.w.rng() * 1.4; this.x = Math.cos(a) * 11; this.z = Math.sin(a) * 11; } }
      else this.miss(g);
    }
  }
  hint() { return `Hit the drum: ${this.hits} of ${this.n}`; }
}

// XII: not too near, not too far.
export class Orbit extends Meet {
  constructor(w, o) { super(w, { kind: 'orbit', vr: .95, rad: 15, inner: 6, need: 2.6, below: 34, above: 26, hw: .085, xp: 60, ...o }); }
  tick(g, dt, dT) {
    const r = this.near(g), ok = this.engaged && r < this.rad * g.reach && r > this.inner && this.inBand(g.p); this.held = ok;
    if (ok) this.fill(g, dt / (this.need * g.quick)); else this.progress = Math.max(0, this.progress - dt * .2);
    if (dT >= 0 && this.engaged && r < 3) g.hurt('burned', this.at);
  }
  pull(g, f) { if (!this.engaged || this.state) return; const dx = this.at.x - g.pos.x, dz = this.at.z - g.pos.z, r = Math.max(5, Math.hypot(dx, dz)); const k = 150 / r * smooth(40, 10, r); f.x += dx / r * k; f.z += dz / r * k; }
  hint() { return 'Circle inside the ring'; }
  aim(g, out) { const a = Math.atan2(g.pos.z - this.at.z, g.pos.x - this.at.x) + .7; out.x = this.at.x + Math.cos(a) * 13; out.z = this.at.z + Math.sin(a) * 13; out.p = this.p; return out; }
}
// Every world has one person who needs two of you. Stand in one ring, rewind, and take the other while your echo holds the first.
export class Duet extends Meet {
  constructor(w, o) { super(w, { kind: 'duet', vr: .93, rad: 5.5, need: .7, hw: .13, tempo: .36, xp: 90, win: 1.1, gap: 8.5, x: 0, z: 0, ...o }); this.turn = w.rng.r(0, TAU); this.sat = [0, 0]; this.spots = [{}, {}]; this.lit = [0, 0]; this.taken = -1; this.alone = true; this.place(0); }
  place(T, out = this.at) { super.place(T, out); if (out === this.at && this.spots) this.spots.forEach((s, k) => { const a = this.turn + k * Math.PI; s.x = this.at.x + Math.cos(a) * this.gap; s.z = this.at.z + Math.sin(a) * this.gap; s.y = this.at.y; }); return out; }
  in(p, k) { return Math.hypot(p.x - this.spots[k].x, p.z - this.spots[k].z) < this.rad; }
  revive() { this.state = 0; this.progress = 0; }
  // Which ring has one of your echoes promised itself to? Known the moment you rewind, long before you get there again.
  claim(g) {
    if (g.echoes.length === this.known && g.echoes[g.echoes.length - 1] === this.newest) return; this.known = g.echoes.length; this.newest = g.echoes[g.echoes.length - 1]; const n = [0, 0];
    for (let T = this.Te - this.win; T < this.Te + this.win; T += .05) { this.place(T); for (const e of g.echoes) { if (e.mirror) continue; const p = e.at(T); if (p) for (const k of [0, 1]) if (this.in(p, k)) n[k] += .05; } } this.place(g.T); this.taken = Math.max(...n) < .2 ? -1 : n[0] >= n[1] ? 0 : 1; this.alone = this.taken < 0; if (this.alone) this.sat = [0, 0];
  }
  tick(g, dt, dT) {
    this.claim(g); const me = [0, 1].map(k => this.engaged && this.in(g.pos, k)), echo = [0, 1].map(k => this.engaged && g.echoes.some(e => { const p = e.at(g.T); return p && this.in(p, k); }));
    this.lit = [0, 1].map(k => me[k] ? 1 : echo[k] ? 2 : 0); if (g.rewind > 0) return; me.forEach((m, k) => { if (m && dT > 0) this.sat[k] += dT; });
    const both = (me[0] && echo[1]) || (me[1] && echo[0]); this.held = both && this.inBand(g.p); this.both = both;
    if (this.held) this.fill(g, dt / (this.need * g.quick)); else this.progress = Math.max(0, this.progress - dt * .3);
    const free = this.taken >= 0 ? 1 - this.taken : this.in(g.pos, 1) || g.pos.x * Math.cos(this.turn) + g.pos.z * Math.sin(this.turn) < 0 ? 1 : 0; this.mark = this.spots[free]; this.ready = this.alone && Math.max(...this.sat) > .45 && (me[0] || me[1]) && !echo[0] && !echo[1];
  }
  hint() { return this.both ? 'Both of you. Stay' : this.alone && (this.lit[0] === 2 || this.lit[1] === 2) ? 'Your other half has that one' : this.ready ? 'Now rewind' : this.alone === false ? 'Your echo has that one. Take this one' : 'Stay in one ring'; }
  // for the bot
  aim(g, out) { const k = this.alone === false ? this.spots.indexOf(this.mark) : 0, s = this.spots[Math.max(0, k)]; out.x = s.x; out.z = s.z; out.p = this.p; return out; }
  get rewindNow() { return this.state === 0 && this.alone && this.sat[0] > .8; }
}
export const KINDS = { duet: Duet, meet: Meet, chain: Chain, wind: Wind, spell: Spell, pollen: Pollen, follow: Follow, bolt: Bolt, gate: Gate, pluck: Pluck, drum: Drum, orbit: Orbit };
