// The fall. Your depth is a function of world-time and nothing else, so slowing, stopping
// and reversing time are all the same operation: changing how T moves.
import { Clock, CURVE, FALL_SECONDS, WORLDS, V, TOP, clamp, HASTE, REWIND_RANK, HASTE_RANK, toDial } from './time.js';
import { modsOf, swear } from './lore.js';

export const R = 31;                       // how far from the middle you can steer
export const STEP = 36;                     // stop within this many metres of the ground and you can step off
export const FAVOUR = 3;                   // meetings needed before a sovereign looks up
export const blankSave = () => ({ v: 1, xp: 0, reached: 0, met: {}, oaths: [], spurned: [], first: true, falls: 0, landings: 0, blinks: 0, ends: [], paths: {}, seen: {}, curve: CURVE });
export const convert = s => { const old = s.curve || 120; if (old !== CURVE) { s.xp = Math.ceil(s.xp * CURVE / old); s.curve = CURVE; } return s; };
export const LIVES = 3;
export const STREAK = 4, VERTIGO = 7, DEBT = 13, HOUR_FROM = 2;

// Somewhere you already were, at a time you already had.
class Echo {
  constructor(t0, xz) { this.t0 = t0; this.xz = xz; this.t1 = t0 + (xz.length / 2 - 1) / 60; this.p = { x: 0, z: 0 }; }
  at(T) {
    if (T < this.t0 || T > this.t1) return null;
    const n = this.xz.length / 2; let idx = Math.min(n - 1, Math.floor((T - this.t0) * 60));
    if (Number.isNaN(this.xz[idx * 2])) {
      let found = -1;
      for (let d = 1; d <= 12 && found < 0; d++) {
        if (idx - d >= 0 && !Number.isNaN(this.xz[(idx - d) * 2])) found = idx - d;
        else if (idx + d < n && !Number.isNaN(this.xz[(idx + d) * 2])) found = idx + d;
      }
      if (found < 0) return null;
      idx = found;
    }
    this.p.x = this.xz[idx * 2]; this.p.z = this.xz[idx * 2 + 1]; return this.p;
  }
}

export class Game {
  constructor({ save, build, resume, emit }) {
    this.resume = resume; this.echoes = []; this.stash = null; this.vertigo = 0; this.streak = 0; this.debt = 0; this.hunt = null;
    this.save = save; this.build = build; this.emitTo = emit; this.pos = { x: 0, y: 0, z: 0 }; this.vel = { x: 0, z: 0 };
    this.mode = 'idle'; this.w = null; this.T = 0; this.clock = new Clock(save.xp); this.mods = {}; this.history = new Float32Array(2 * 60 * 32); this.push = { x: 0, z: 0 };
  }
  emit(k, d) { if (k === 'missed') this.lost(d); this.emitTo?.(k, d); }
  get reach() { return this.lure > 0 ? 2.4 : 1; }
  get need() { return Math.min(7, STREAK + (this.dizzy || 0)); }             // vertigo gets harder to reach each time
  get quick() { return (this.mods.quick || 1) * (this.vertigo > 0 ? .5 : 1); }
  lost(e) { const f = this.clock.floor; if (e.kind === 'duet' || e.p > f + e.hw || (e.p < -.02 && !this.clock.canHaste)) return; if (this.streak) this.emitTo?.('streak', 0); this.streak = 0; }
  get p() { return this.hold > 0 && this.focus && this.focus.hw < 1 ? this.focus.p : this.clock.shown; }
  get tempo() { return this.clock.now * (this.audience || this.calling || this.hold > 0 ? 0 : 1); }
  get rank() { return this.clock.rank; }
  start(kind, from = 0, { collide = false, endless = false } = {}) {                  // 'first': thirty seconds, all thirteen, no brakes. 'fall': thirty seconds each. 'blink': the first fall, with brakes.
    this.keepPath(); this.trace = null; this.collide = collide; this.endless = endless; this.depth = 0; this.lives = LIVES; this.dizzy = 0; this.stash = null; this.streak = 0; this.vertigo = 0; this.debt = 0; this.hunt = null; this.kind = kind; this.short = kind !== 'fall'; this.clock = new Clock(this.save.xp); this.clock.locked = kind === 'first';
    this.setOaths(); this.clock.breath = this.clock.cap;
    this.stats = { real: 0, world: 0, met: 0, motes: 0, hits: 0, grazes: 0, slowest: 1, rifts: 0, taken: 0, calls: 0, worlds: 0, from, xp0: this.save.xp, rank0: this.clock.rank, sworn: [] };
    this.pos.x = this.pos.z = 0; this.vel.x = this.vel.z = 0; this.mode = 'fall'; this.after = -1; this.enter(from);
  }
  setOaths() { this.mods = modsOf(this.save.oaths); this.clock.mods = this.mods; this.clock.refresh(); }
  enter(i) {
    this.keepPath(); let mix = -1; if (this.collide) do mix = Math.floor(Math.random() * 12); while (mix === i);
    this.called = new Set(); this.calling = null; this.lure = this.free = this.hold = this.shield = 0; this.immune = false; this.turned = false;
    let next; if (this.endless) { do next = Math.floor(Math.random() * 12); while (next === i || next === this.after); this.after = i; this.nextI = next; this.depth++; }
    this.i = i; this.w = this.build(i, { short: this.short, first: this.kind === 'first', met: this.save.met, mix, next, oaths: this.save.oaths, pace: this.endless ? 1 + .05 * (this.depth - 1) : 1 }); if (this.mods.wide) for (const e of this.w.encs) if (e.hw < 1) e.hw *= this.mods.wide;
    this.echoes = []; this.trace = []; this.past = this.short || this.endless ? null : this.save.paths?.[i] || null; this.pastT = 0; this.pastMet = false; this.hunt = null; this.lastSlot = 0; this.T = 0; this.flow = 1; this.rewind = 0; this.stun = 0; this.safe = 0; this.swapT = 0; this.focus = null;
    this.audience = false; this.askedT = false; this.favour = 0; this.ground = false; this.rewound = 0;
    this.clock.shake = this.w.shake || 0; this.clock.eager = 1; this.pos.y = 0; this.history.fill(NaN); this.maxT = 0;
    if (!this.short && !this.endless && i > this.save.reached) this.save.reached = i;
    this.emit('enter', i);
  }
  // ---- rifts: the world you were in waits, exactly as it was ----
  // ---- fealty runs both ways: once in each world, whoever you serve will come if you call ----
  canCall(i) {
    if (!(this.mode === 'fall' && !this.audience && !this.calling && !this.stash && this.rewind <= 0 && this.kind !== 'first' && this.save.oaths.includes(i) && !this.called.has(i))) return false;
    if (i === 4 && !this.w.encs.some(e => e.state === 0)) return false;
    if (i === 6 && this.T < .25) return false;
    if (i === 11 && !this.w.encs.some(e => e.state === -1)) return false;
    return true;
  }
  call(i) { if (!this.canCall(i)) return false; this.called.add(i); this.calling = { i, t: 0 }; this.stats.calls++; this.emit('call', i); return true; }
  answerCall(i) {
    const c = this.clock, f = this.focus, w = this.w; this.debt += 1.2;            // it goes on the Hour's account
    if (i === 0) this.lure = 10; else if (i === 1) this.immune = true; else if (i === 2) { c.breath = c.cap; c.winded = false; this.free = 15; } else if (i === 3) this.hold = 6;
    else if (i === 4) { const t = f || w.encs.find(e => e.state === 0 && e.at.y <= this.pos.y + 30) || w.encs.find(e => e.state === 0); if (t) t.done(this); } else if (i === 5) { let n = 0; for (const m of w.motes) if (!m.got && m.y < this.pos.y && m.y > this.pos.y - 420) { m.got = 1; w.took(m); n++; } this.stats.motes += n; c.breathe(n); this.gain(n * 2); }
    else if (i === 6) { this.rewind = Math.min(this.T - .05, 7); if (this.rewind > .1) this.leaveEcho(); } else if (i === 7) { this.hunt = null; this.debt = this.endless ? -8 : -45; this.vertigo = VERTIGO; this.emit('vertigo'); }
    else if (i === 8) { const me = this.pos, q = { x: 0, z: 0 }; this.echoes.push({ mirror: true, left: 14, at: () => { q.x = -me.x; q.z = -me.z; return q; } }); if (this.echoes.length > 3) this.echoes.shift(); }
    else if (i === 9) this.shield = 3; else if (i === 10) { let to; do to = Math.floor(Math.random() * 12); while (to === this.i); this.enterRift(to); } else if (i === 11) { for (const e of w.encs) if (e.state === -1) { e.state = 1; e.progress = 1; e.joy = 0; this.met(e, true); } }
    this.emit('called', i);
  }
  leaveEcho() { const b = Math.floor(this.T * 60), a = Math.max(0, Math.floor((this.T - this.rewind) * 60)); this.echoes.push(new Echo(a / 60, this.history.slice(a * 2, b * 2 + 2))); if (this.echoes.length > 3) this.echoes.shift(); }
  enterRift(to) {
    const f = to === undefined ? this.w.rift : { to }, chain = !!this.stash; f.used = true; this.hole = chain ? this.hole + 1 : 1; const S = this.stash ||= {}; if (!chain) for (const k of HELD) S[k] = this[k]; this.history = new Float32Array(2 * 60 * 32).fill(NaN);
    this.i = f.to; this.w = this.build(f.to, { short: true, first: true, wild: true, hold: true, chain, back: S.i, home: S.i, deep: this.hole }); this.T = 0; this.pos.y = 0; this.flow = 1; this.echoes = []; this.past = null; this.trace = []; this.hunt = null; this.focus = null; this.lastSlot = 0; this.clock.shake = 0; this.favour = 0;
    this.stats.rifts++; this.stats.deepest = Math.max(this.stats.deepest || 0, this.hole); this.save.deepest = Math.max(this.save.deepest || 0, this.hole); this.gain(15 * Math.min(4, this.hole)); this.clock.breathe(40); this.emit('rift', this.i);
  }
  // The door below opens above. The world runs again from there, with you already in it.
  goRound(q) {
    q.left--; this.rewind = q.up; this.leaveEcho(); this.rewind = 0; const y0 = this.pos.y; this.T = Math.max(.05, this.T - q.up); this.pos.y = -this.T * this.w.V; this.pos.x = q.ex; this.pos.z = q.ez; this.lastSlot = Math.floor(this.T * 60); this.safe = 1;
    for (const m of this.w.motes) if (m.got && m.y < this.pos.y && m.y > y0) this.w.untake(m); for (const e of this.w.encs) e.update(this, 0, -1);
    if (this.hunt) { this.hunt = null; this.debt = 0; } this.clock.breathe(30); this.gain(20); this.emit('loop', q.left);
  }
  leaveRift() { const S = this.stash; this.stash = null; Object.assign(this, S); this.pos.y = -this.T * this.w.V; this.safe = 1.2; this.clock.shake = this.w.shake || 0; this.resume?.(this.w, this.endless ? this.nextI : this.i + 1); this.emit('back', this.i); }
  // The path you took is kept, so that next time you can fall beside yourself.
  keepPath() { if (this.w && this.trace?.length > 60 && !this.short && !this.stash && !this.endless) { this.save.paths ||= {}; let at = [0, 0]; this.save.paths[this.i] = Array.from({ length: this.trace.length }, (_, k) => at = this.trace[k] || at).flat(); } }
  pastAt(T, out = _p) { const a = this.past; if (!a) return null; const f = T * 6, i = Math.floor(f); if (i * 2 + 3 >= a.length) return null; const k = f - i; out.x = (a[i * 2] * (1 - k) + a[i * 2 + 2] * k) / 10; out.z = (a[i * 2 + 1] * (1 - k) + a[i * 2 + 3] * k) / 10; return out; }
  // ---- the Hour: it does not live in your time, so slowing down does not slow it ----
  toll(dt) {
    if (this.kind !== 'fall' || (this.i < HOUR_FROM && !this.endless) || this.calling || this.hold > 0 || this.stash || this.ground || this.audience) return; const c = this.clock;
    if (this.endless && !this.hunt) this.debt += dt * (.32 + .02 * this.depth);          // down here it comes whether you owe it or not
    if (!this.hunt) { if (c.p > .05 && !(this.focus?.kind === 'duet') && this.vertigo <= 0) this.debt += dt * (.25 + c.p); if (this.debt > DEBT / (this.endless ? 1.5 + this.depth * .1 : 1) && this.T > 1.5 && this.T < this.w.dur * .72) { this.hunt = { h: 62, age: 0 }; this.emit('hour'); } return; }
    const h = this.hunt; h.age += dt; h.h += (this.w.V * c.now * Math.max(0, this.flow) - (this.endless ? this.w.V * (.34 + .045 * this.depth) : 21)) * dt; if (this.rewind > 0) h.h += 30 * dt;
    if (h.h > 120) { this.hunt = null; this.debt = 0; this.gain(40); this.emit('escaped'); }
    else if (h.h < 3) { this.hunt = null; this.debt = 0; const to = Math.min(this.T + 2, Math.max(this.T, (this.w.sovT || this.w.dur * .78) - .05)), lost = to - this.T; this.stats.taken += lost; this.T = to; this.pos.y = -to * this.w.V; this.lastSlot = Math.floor(to * 60); this.safe = 1.6; this.stun = .8; c.breath = 0; c.winded = true; c.p = Math.min(c.p, .05); this.streak = 0; this.emit('caught', lost); if (this.endless && --this.lives <= 0) this.end('taken'); }
  }
  get left() { return Math.max(0, this.w.dur - this.T); }
  met(e, quiet = false) {
    this.favour++; this.stats.met++; const m = this.save.met[this.i] ||= [];
    const fresh = !m[e.idx]; if (this.kind !== 'first') m[e.idx] = 1;
    this.clock.breathe(38); if (this.mods.swap) this.swapT = 3; if (this.vertigo <= 0 && !this.short) { this.streak++; this.emit('streak', this.streak); const need = this.need; if (this.streak >= need) { this.streak = 0; this.dizzy++; this.vertigo = VERTIGO; this.hunt = null; this.debt = 0; this.emit('vertigo', need); } }
    this.gain(e.xp * (fresh ? 1 : .8)); this.emit(quiet ? 'gathered' : 'met', e);
  }
  gain(n) {
    n *= (this.mods.xp || 1) * (this.vertigo > 0 ? 2 : 1); if (this.clock.p < -.05) n *= this.mods.hasteXp || 1.5;
    const up = this.clock.gain(n); this.save.xp = this.clock.xp; if (up && this.kind !== 'first') this.emit('rank', up);
  }
  hurt(why, from) {
    if (this.safe > 0 || this.kind === 'first' || this.stash || this.immune) return; if (this.shield > 0) { this.shield--; this.safe = 1; this.gain(20); this.emit('shield', this.shield); return; } if (this.streak) { this.streak = 0; this.emit('streak', 0); } const k = this.mods.hit ?? 1;
    this.stats.hits++; this.safe = 1.6; this.stun = .8 * (this.mods.tumble || 1); this.clock.breathe(-24 * k); this.clock.p = Math.min(this.clock.p, .05);
    const dx = this.pos.x - (from?.x ?? 0), dz = this.pos.z - (from?.z ?? 0), d = Math.hypot(dx, dz) || 1; this.vel.x = dx / d * 24; this.vel.z = dz / d * 24;
    this.emit('hit', why);
  }
  bounce(k) { this.flow = -k; }
  tryRewind() {
    if (this.rank < REWIND_RANK || this.rewind > 0 || this.kind === 'first' || this.audience || this.mode !== 'fall' || this.stash || this.calling || this.hold > 0) return false;
    const cost = 30 * (this.mods.rewind ?? 1); if (this.clock.breath < cost || this.T < .4) { this.emit('norewind'); return false; }
    this.clock.breathe(-cost); this.rewind = Math.min(this.T - .05, 2.6 * (this.mods.reach || 1)); this.rewound++; this.leaveEcho(); this.emit('rewind'); return true;
  }
  answer(yes) {
    if (!this.audience) return; this.audience = false; const i = this.i; let broken = [];
    if (yes) { const r = swear(this.save.oaths, i); this.save.oaths = r.oaths; broken = r.broken; for (const b of broken) if (!this.save.spurned.includes(b)) this.save.spurned.push(b);
      this.save.spurned = this.save.spurned.filter(s => s !== i); this.stats.sworn.push(i); this.setOaths(); this.gain(40); }
    else this.gain(70);
    this.clock.breath = this.clock.cap; this.emit('answered', { i, yes, broken });
  }
  update(dt, input) {
    if (this.mode !== 'fall') return; const c = this.clock, w = this.w; this.stats.real += this.audience ? 0 : dt;
    if (this.audience) { w.update(this, dt, 0); return; }
    if (this.calling) { const q = this.calling; q.t += dt; w.update(this, dt, 0); if (q.t >= 1.7) { this.calling = null; this.answerCall(q.i); } return; }
    this.lure -= dt; this.free -= dt; this.hold = Math.max(0, this.hold - dt); this.echoes = this.echoes.filter(e => !e.mirror || (e.left -= dt) > 0);
    this.vertigo = Math.max(0, this.vertigo - dt); this.toll(dt); if (this.mode !== 'fall') return; this.safe -= dt; this.stun -= dt; this.swapT -= dt;
    // ---- time ----
    let dT;
    if (this.rewind > 0) { const s = Math.min(this.rewind, dt * 2.4); this.rewind -= s; dT = -s; if (this.rewind <= 0) this.emit('rewound'); }
    else {
      const f = this.focus, band = f && f.hw < 1 && !f.state && f.dy > -130 ? f : null;
      const aim = f && !f.state && !this.ground && f.dy > -230 && !(this.hunt && input.haste) ? f.p : null; const said = c.step(dt, { ...input, aim, held: !!f?.held || this.vertigo > 0 || this.free > 0 || this.hold > 0, band, ...(this.stun > 0 ? { hold: 0, want: null, haste: false } : {}) });
      if (said) this.emit(said);
      const k = this.hold > 0 ? 0 : c.now; this.flow = Math.min(1, this.flow + 2.1 * k * dt); dT = k * this.flow * dt; if (k < this.stats.slowest) this.stats.slowest = k;
    }
    const y0 = this.pos.y; this.T = clamp(this.T + dT, 0, w.dur); this.pos.y = -this.T * w.V; this.stats.world += Math.max(0, dT);
    // ---- steering ----
    const slot = Math.min(1919, Math.floor(this.T * 60)) * 2;
    if (this.rewind > 0) { if (!Number.isNaN(this.history[slot])) { const rk = 1 - Math.exp(-dt * 42); this.pos.x += (this.history[slot] - this.pos.x) * rk; this.pos.z += (this.history[slot + 1] - this.pos.z) * rk; } }
    else {
      const agility = .55 + .45 * clamp(c.tempo, 0, 1), top = 28 * (this.mods.steer || 1) * agility; let ax = input.x || 0, az = input.z || 0;
      if (input.to) { ax = clamp((input.to.x - this.pos.x) * .2, -1, 1); az = clamp((input.to.z - this.pos.z) * .2, -1, 1); }
      if (this.swapT > 0) ax = -ax;
      const m = Math.hypot(ax, az); if (m > 1) { ax /= m; az /= m; }
      if (this.stun > 0) { ax *= .15; az *= .15; }
      const g = 1 - Math.exp(-dt * (this.stun > 0 ? 1.5 : 8)); this.vel.x += (ax * top - this.vel.x) * g; this.vel.z += (az * top - this.vel.z) * g;
      this.push.x = this.push.z = 0; w.force?.(this, this.push);
      if (this.mods.wind) { this.push.x += Math.sin(this.T * 1.3) * 9; this.push.z += Math.cos(this.T * .9) * 7; }
      const drift = .35 + .65 * clamp(c.tempo, 0, 1);
      this.pos.x += (this.vel.x + this.push.x * drift) * dt; this.pos.z += (this.vel.z + this.push.z * drift) * dt;
      const r = Math.hypot(this.pos.x, this.pos.z); if (r > R) { this.pos.x *= R / r; this.pos.z *= R / r; }
      if (dT > 0) { const n = slot / 2; for (let k = n - this.lastSlot > 40 ? n : Math.min(this.lastSlot + 1, n); k <= n; k++) { this.history[k * 2] = this.pos.x; this.history[k * 2 + 1] = this.pos.z; } this.trace[Math.floor(this.T * 6)] = [Math.round(this.pos.x * 10), Math.round(this.pos.z * 10)]; }
      this.lastSlot = slot / 2;
    }
    // ---- the world ----
    const x = this.pos.x, z = this.pos.z, y = this.pos.y, fwd = dT > 0 && this.rewind <= 0;
    if (fwd) {
      const mag = 3.6 * (this.mods.magnet || 1) * (this.vertigo > 0 ? 4 : 1);
      for (const m of w.motes) { if (m.got || m.y > y0 + 3 || m.y < y - 4) continue; if (Math.hypot(m.x - x, m.z - z) < mag) { m.got = 1; w.took(m); this.stats.motes++; c.breathe(3.2 * (this.mods.mote || 1)); this.gain(this.stash ? 3 : 1); this.emit('mote', m); } }
      if (this.kind !== 'first' && !this.stash) for (const o of w.obs) {
        if (o.y > y0 || o.y <= y) continue; const d = o.test(x, z, this.T);
        if (d < .7) { this.hurt(o.why || 'hit', o); o.struck = 1; } else if (d < 3.4 && this.safe <= 0) { this.stats.grazes++; this.gain(2 * (this.mods.graze || 1)); this.emit('graze', o); }
      }
    }
    if (fwd && this.past && !this.pastMet && !this.stash) { const q = this.pastAt(this.T); if (q && Math.hypot(q.x - x, q.z - z) < 4) { this.pastT += dt; if (this.pastT > .8) { this.pastMet = true; c.breathe(30); this.gain(45); this.emit('self'); } } }
    const rf = w.rift; if (fwd && rf && !rf.used && this.kind !== 'first') { if (!this.stash && y0 > rf.y + 330 !== y > rf.y + 330) this.emit('riftnear', rf); if (y0 >= rf.y && y < rf.y && Math.hypot(x - rf.x, z - rf.z) < rf.r) { this.enterRift(); return; } }
    const lp = w.loop; if (fwd && lp && lp.left > 0 && !this.stash && y0 >= lp.y && y < lp.y && Math.hypot(x - lp.x, z - lp.z) < lp.r) { this.goRound(lp); return; }
    w.update(this, dt, dT);
    this.focus = null; let best = 1e9;
    if (this.kind !== 'first') for (const e of w.encs) { e.update(this, dt, this.rewind > 0 ? -1 : dT); if (e.state) continue; const d = Math.abs(e.mark.y - y); if (e.dy > -260 && d < best) { best = d; this.focus = e; } }
    // ---- who is waiting further down ----
    if (this.rewind <= 0 && w.sovT && this.T >= w.sovT && !this.askedT) { this.askedT = true;
      const need = this.save.spurned.includes(this.i) ? FAVOUR + 2 : FAVOUR;
      if (this.favour >= need && !this.save.oaths.includes(this.i)) { this.audience = true; this.emit('audience', this.i); }
      else this.emit('ignored', { i: this.i, need, kin: this.save.oaths.includes(this.i) }); }
    if (w.turn && !this.turned && !this.stash && this.T > w.turn.T0) { this.turned = true; this.emit('turn', w.turn.a); }
    if (this.i === WORLDS - 1 && !this.stash) {
      if (!this.ground && this.left < w.dur * .2) { this.ground = true; c.eager = 1.6; this.emit('ground'); }
      else if (this.ground && this.left >= w.dur * .2) { this.ground = false; c.eager = 1; }
      if (this.left * w.V < STEP && c.now <= .0005 && this.rewind <= 0) { this.end('landed'); return; }
    }
    if (this.T >= w.dur - 1e-6) { if (this.stash) this.leaveRift(); else if (this.endless) { this.stats.worlds++; this.enter(this.nextI); } else if (this.i < WORLDS - 1) this.enter(this.i + 1); else this.end('impact'); }
  }
  end(how) {
    this.keepPath(); this.mode = how; const s = this.save; if (this.endless) { const b = s.best ||= { worlds: 0, met: 0 }; this.record = this.stats.worlds > b.worlds || (this.stats.worlds === b.worlds && this.stats.met > b.met); if (this.record) s.best = { worlds: this.stats.worlds, met: this.stats.met }; } s.falls++;
    if (this.kind === 'first') s.first = false;
    if (how === 'landed') { if (this.kind === 'blink') s.blinks++; else s.landings++; const e = s.oaths.length === 0 ? 'unsworn' : s.oaths.length >= 3 ? 'thrice' : 'sworn'; if (!s.ends.includes(e)) s.ends.push(e); this.ending = e; }
    this.emit(how, this.stats);
  }
}
const HELD = ['i', 'w', 'T', 'flow', 'favour', 'askedT', 'ground', 'rewound', 'echoes', 'history', 'lastSlot', 'trace', 'past', 'pastT', 'pastMet', 'focus', 'called', 'immune', 'shield'], _p = { x: 0, z: 0 };
export { HASTE, HASTE_RANK, REWIND_RANK, TOP, toDial, V, FALL_SECONDS };
