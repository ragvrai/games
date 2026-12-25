// Time itself: the dial, the breath that pays for it, and the experience that deepens it.
// Pure logic, no rendering, so the tests and the bot can run it in Node.

export const WORLDS = 13;
export const FALL_SECONDS = 30;          // one world, falling straight, never slowing
export const V = 60;                     // metres per world-second

// How slow you can go at each rank. Thirteen ranks, and the last one is a full stop.
export const RANKS = [1, 0.5, 0.4, 0.32, 0.25, 0.2, 0.15, 0.11, 0.08, 0.055, 0.035, 0.02, 0.01, 0];
export const TOP = RANKS.length - 1;
export const CURVE = 185;                // experience per rank; saves made on an older curve are converted on load
export const xpFor = r => r <= 1 ? 0 : Math.round(CURVE * Math.pow(r - 1, 1.5));
export const rankOf = xp => { let r = 1; while (r < TOP && xp >= xpFor(r + 1)) r++; return r; };

// The dial is logarithmic: 0 is ordinary time, 1 is stillness, negative is haste.
const K = 0.94 / Math.log2(100);
export const HASTE = -K;                 // twice as fast
export const toDial = t => t <= 0.0001 ? 1 : t < 0.01 ? 1 - 6 * t : -Math.log2(t) * K;
export const toTempo = p => p >= 1 ? 0 : p > 0.94 ? (1 - p) / 6 : Math.pow(2, -p / K);
export const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
export const lerp = (a, b, k) => a + (b - a) * k;
export const smooth = (a, b, v) => { const k = clamp((v - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };

export const REWIND_RANK = 3, HASTE_RANK = 5;

export class Clock {
  constructor(xp = 0) { this.p = 0; this.xp = xp; this.breath = 1e9; this.winded = false; this.mods = {}; this.locked = false; this.steady = false; this.shake = 0; this.age = 0; this.refresh(); }
  refresh() { this.rank = rankOf(this.xp); this.breath = Math.min(this.breath, this.cap); }
  get cap() { return (100 + 10 * (this.rank - 1)) * (this.mods.cap || 1); }
  get floor() { return this.locked ? 0 : toDial(RANKS[Math.min(TOP, this.rank + (this.mods.deeper || 0))]); }
  get tempo() { return toTempo(this.p); }
  get canHaste() { return !this.locked && this.rank >= HASTE_RANK; }
  gain(n) {                               // returns the new rank when one is reached
    const was = this.rank; this.xp += n; this.rank = rankOf(this.xp);
    if (this.rank > was) { this.breath = this.cap; return this.rank; }
    return 0;
  }
  breathe(n) { this.breath = clamp(this.breath + n, 0, this.cap); }
  // input: hold (0..1 how hard), haste (bool), want (absolute dial position or null), band {p, hw} of whoever is near
  step(dt, { hold = 0, haste = false, want = null, band = null, held = false, aim = null, deep = false } = {}) {
    this.age += dt;
    const slow = (this.mods.dial || 1) * (this.eager || 1), floor = this.floor;
    let goal = 0, rate = 1.15;
    if (want !== null) { goal = clamp(want, this.canHaste ? HASTE : 0, floor); rate = 2.6; if (this.steady && aim !== null && Math.abs(aim) > 0.005 && aim <= floor + 0.001 && Math.abs(goal - aim) < 0.13 && Math.abs(goal) > 0.005) goal = aim; }      // a finger is thicker than a needle
    else if (hold > 0) { goal = floor * hold; rate = 0.62; if (this.steady && !deep && aim !== null && aim > 0.005 && aim <= floor + 0.001) { goal = aim; rate = 0.8; } }
    else if (haste && this.canHaste) { goal = HASTE; rate = 0.6; if (this.steady && !deep && aim !== null && aim < -0.005 && aim >= HASTE - 0.001) { goal = aim; rate = 0.8; } }
    if (this.winded && goal > 0) goal = 0;
    const near = band && Math.abs(this.p - band.p) < band.hw * 0.7;
    if (near && want === null && !(this.steady && !deep)) {
      rate *= hold > 0 || haste ? 0.16 : 0.45;      // the dial catches on people
    }
    const step = rate * slow * dt;
    this.p += clamp(goal - this.p, -step, step);
    if (this.p > floor) this.p = Math.max(floor, this.p - 3 * dt);
    const sworn = this.mods.tremble ? 0.02 : 0;
    this.shakeNow = Math.sin(this.age * 5.1) * Math.max(this.shake, sworn);
    // Breath: slowness costs more the deeper you go, and nothing while someone is holding you there.
    if (this.p > 0.01) { if (!held) this.breath -= (3.5 + 13 * this.p) * (this.mods.drain || 1) * dt; }
    else if (!this.mods.noRegen) this.breath += 7 * dt;
    this.breath = clamp(this.breath, 0, this.cap);
    if (this.breath <= 0 && !this.winded) { this.winded = true; return 'winded'; }
    if (this.winded && this.breath > 14) this.winded = false;
    return null;
  }
  // The tempo the world actually runs at, trembling included.
  get now() { return this.p >= 0.999 ? 0 : toTempo(clamp(this.p + (this.shakeNow || 0), HASTE, 1)); }
  get shown() { return clamp(this.p + (this.shakeNow || 0), HASTE, 1); }
}

export function rng(seed) {
  let a = seed >>> 0;
  const f = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  f.r = (a, b) => a + f() * (b - a);
  f.i = n => Math.floor(f() * n);
  f.pick = a => a[Math.floor(f() * a.length)];
  f.sign = () => f() < 0.5 ? -1 : 1;
  return f;
}
