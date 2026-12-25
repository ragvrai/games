// The fall. Your depth is a function of world-time and nothing else, so slowing, stopping
// and reversing time are all the same operation: changing how T moves.
import { Clock, FALL_SECONDS, WORLDS, V, TOP, clamp, HASTE, REWIND_RANK, HASTE_RANK, toDial } from './time.js';
import { LORE, modsOf, swear } from './lore.js';

export const R = 31;                       // how far from the middle you can steer
export const STEP = 36;                     // stop within this many metres of the ground and you can step off
export const FAVOUR = 3;                   // meetings needed before a sovereign looks up
export const blankSave = () => ({ v: 1, xp: 0, reached: 0, met: {}, oaths: [], spurned: [], first: true, falls: 0, landings: 0, blinks: 0, ends: [] });

export class Game {
  constructor({ save, build, emit }) {
    this.save = save; this.build = build; this.emitTo = emit; this.pos = { x: 0, y: 0, z: 0 }; this.vel = { x: 0, z: 0 };
    this.mode = 'idle'; this.w = null; this.T = 0; this.clock = new Clock(save.xp); this.mods = {}; this.history = new Float32Array(2 * 60 * 32); this.push = { x: 0, z: 0 };
  }
  emit(k, d) { this.emitTo?.(k, d); }
  get p() { return this.clock.shown; }
  get tempo() { return this.clock.now * (this.audience ? 0 : 1); }
  get rank() { return this.clock.rank; }
  start(kind, from = 0) {                  // 'first': thirty seconds, all thirteen, no brakes. 'fall': thirty seconds each. 'blink': the first fall, with brakes.
    this.kind = kind; this.short = kind !== 'fall'; this.clock = new Clock(this.save.xp); this.clock.locked = kind === 'first';
    this.setOaths(); this.clock.breath = this.clock.cap;
    this.stats = { real: 0, world: 0, met: 0, motes: 0, hits: 0, grazes: 0, slowest: 1, from, xp0: this.save.xp, rank0: this.clock.rank, sworn: [] };
    this.pos.x = this.pos.z = 0; this.vel.x = this.vel.z = 0; this.mode = 'fall'; this.enter(from);
  }
  setOaths() { this.mods = modsOf(this.save.oaths); this.clock.mods = this.mods; this.clock.refresh(); }
  enter(i) {
    this.i = i; this.w = this.build(i, { short: this.short, first: this.kind === 'first', met: this.save.met }); this.T = 0; this.flow = 1; this.rewind = 0; this.stun = 0; this.safe = 0; this.swapT = 0; this.focus = null;
    this.audience = false; this.askedT = false; this.favour = 0; this.ground = false; this.rewound = 0;
    this.clock.shake = this.w.shake || 0; this.pos.y = 0; this.history.fill(NaN); this.maxT = 0;
    if (!this.short && i > this.save.reached) this.save.reached = i;
    this.emit('enter', i);
  }
  get left() { return Math.max(0, this.w.dur - this.T); }
  met(e) {
    this.favour++; this.stats.met++; const m = this.save.met[this.i] ||= [];
    const fresh = !m[e.idx]; if (this.kind !== 'first') m[e.idx] = 1;
    this.clock.breathe(38); if (this.mods.swap) this.swapT = 3;
    this.gain(e.xp * (fresh ? 1 : .8)); this.emit('met', e);
  }
  gain(n) {
    n *= (this.mods.xp || 1); if (this.clock.p < -.05) n *= this.mods.hasteXp || 1.5;
    const up = this.clock.gain(n); this.save.xp = this.clock.xp; if (up && this.kind !== 'first') this.emit('rank', up);
  }
  hurt(why, from) {
    if (this.safe > 0 || this.kind === 'first') return; const k = this.mods.hit ?? 1;
    this.stats.hits++; this.safe = 1.6; this.stun = .8 * (this.mods.tumble || 1); this.clock.breathe(-24 * k); this.clock.p = Math.min(this.clock.p, .05);
    const dx = this.pos.x - (from?.x ?? 0), dz = this.pos.z - (from?.z ?? 0), d = Math.hypot(dx, dz) || 1; this.vel.x = dx / d * 24; this.vel.z = dz / d * 24;
    this.emit('hit', why);
  }
  bounce(k) { this.flow = -k; }
  tryRewind() {
    if (this.rank < REWIND_RANK || this.rewind > 0 || this.kind === 'first' || this.audience || this.mode !== 'fall') return false;
    const cost = 30 * (this.mods.rewind ?? 1); if (this.clock.breath < cost || this.T < .4) { this.emit('norewind'); return false; }
    this.clock.breathe(-cost); this.rewind = Math.min(this.T - .05, 2.6 * (this.mods.reach || 1)); this.rewound++; this.emit('rewind'); return true;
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
    this.safe -= dt; this.stun -= dt; this.swapT -= dt;
    // ---- time ----
    let dT;
    if (this.rewind > 0) { const s = Math.min(this.rewind, dt * 2.4); this.rewind -= s; dT = -s; if (this.rewind <= 0) this.emit('rewound'); }
    else {
      const f = this.focus, band = f && f.hw < 1 && !f.state && f.dy > -130 ? f : null;
      const said = c.step(dt, { ...input, held: !!f?.held, band, ...(this.stun > 0 ? { hold: 0, want: null, haste: false } : {}) });
      if (said) this.emit(said);
      const k = c.now; this.flow = Math.min(1, this.flow + 2.1 * k * dt); dT = k * this.flow * dt; if (k < this.stats.slowest) this.stats.slowest = k;
    }
    const y0 = this.pos.y; this.T = clamp(this.T + dT, 0, w.dur); this.pos.y = -this.T * w.V; this.stats.world += Math.max(0, dT);
    // ---- steering ----
    const slot = Math.min(1919, Math.floor(this.T * 60)) * 2;
    if (this.rewind > 0) { if (!Number.isNaN(this.history[slot])) { this.pos.x += (this.history[slot] - this.pos.x) * .5; this.pos.z += (this.history[slot + 1] - this.pos.z) * .5; } }
    else {
      const agility = .55 + .45 * clamp(c.tempo, 0, 1), top = 28 * (this.mods.steer || 1) * agility; let ax = input.x || 0, az = input.z || 0;
      if (input.to) { ax = clamp((input.to.x - this.pos.x) * .2, -1, 1); az = clamp((input.to.z - this.pos.z) * .2, -1, 1); }
      if (this.swapT > 0) ax = -ax;
      const m = Math.hypot(ax, az); if (m > 1) { ax /= m; az /= m; }
      if (this.stun > 0) { ax *= .15; az *= .15; }
      const g = 1 - Math.exp(-dt * (this.stun > 0 ? 1.5 : 6)); this.vel.x += (ax * top - this.vel.x) * g; this.vel.z += (az * top - this.vel.z) * g;
      this.push.x = this.push.z = 0; w.force?.(this, this.push);
      if (this.mods.wind) { this.push.x += Math.sin(this.T * 1.3) * 9; this.push.z += Math.cos(this.T * .9) * 7; }
      const drift = .35 + .65 * clamp(c.tempo, 0, 1);
      this.pos.x += (this.vel.x + this.push.x * drift) * dt; this.pos.z += (this.vel.z + this.push.z * drift) * dt;
      const r = Math.hypot(this.pos.x, this.pos.z); if (r > R) { this.pos.x *= R / r; this.pos.z *= R / r; }
      if (dT > 0) { this.history[slot] = this.pos.x; this.history[slot + 1] = this.pos.z; }
    }
    // ---- the world ----
    const x = this.pos.x, z = this.pos.z, y = this.pos.y, fwd = dT > 0 && this.rewind <= 0;
    if (fwd) {
      const mag = 3.6 * (this.mods.magnet || 1);
      for (const m of w.motes) { if (m.got || m.y > y0 + 3 || m.y < y - 4) continue; if (Math.hypot(m.x - x, m.z - z) < mag) { m.got = 1; w.took(m); this.stats.motes++; c.breathe(3.2 * (this.mods.mote || 1)); this.gain(1); this.emit('mote', m); } }
      if (this.kind !== 'first') for (const o of w.obs) {
        if (o.y > y0 || o.y <= y) continue; const d = o.test(x, z, this.T);
        if (d < .7) { this.hurt(o.why || 'hit', o); o.struck = 1; } else if (d < 3.4 && this.safe <= 0) { this.stats.grazes++; this.gain(2 * (this.mods.graze || 1)); this.emit('graze', o); }
      }
    }
    w.update(this, dt, dT);
    this.focus = null; let best = 1e9;
    if (this.kind !== 'first') for (const e of w.encs) { e.update(this, dt, this.rewind > 0 ? -1 : dT); if (e.state) continue; const d = Math.abs(e.mark.y - y); if (e.dy > -260 && d < best) { best = d; this.focus = e; } }
    // ---- who is waiting further down ----
    if (this.rewind <= 0 && w.sovT && this.T >= w.sovT && !this.askedT) { this.askedT = true;
      const need = this.save.spurned.includes(this.i) ? FAVOUR + 2 : FAVOUR;
      if (this.favour >= need && !this.save.oaths.includes(this.i)) { this.audience = true; this.emit('audience', this.i); }
      else this.emit('ignored', { i: this.i, need, kin: this.save.oaths.includes(this.i) }); }
    if (this.i === WORLDS - 1) {
      if (!this.ground && this.left < w.dur * .2) { this.ground = true; c.eager = 1.6; this.emit('ground'); }
      if (this.left * w.V < STEP && c.now <= .0005 && this.rewind <= 0) { this.end('landed'); return; }
    }
    if (this.T >= w.dur - 1e-6) { if (this.i < WORLDS - 1) this.enter(this.i + 1); else this.end('impact'); }
  }
  end(how) {
    this.mode = how; const s = this.save; s.falls++;
    if (this.kind === 'first') s.first = false;
    if (how === 'landed') { if (this.kind === 'blink') s.blinks++; else s.landings++; const e = s.oaths.length === 0 ? 'unsworn' : s.oaths.length >= 3 ? 'thrice' : 'sworn'; if (!s.ends.includes(e)) s.ends.push(e); this.ending = e; }
    this.emit(how, this.stats);
  }
}
export { HASTE, HASTE_RANK, REWIND_RANK, TOP, toDial, V, FALL_SECONDS };
