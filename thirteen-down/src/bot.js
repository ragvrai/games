// Something that knows how to fall. Plays behind the title screen, and balances the game in tests.
import { clamp } from './time.js';
const A = {};
export class Bot {
  constructor(skill = 1) { this.skill = skill; this.out = { x: 0, z: 0, to: { x: 0, z: 0 }, want: 0, hold: 0 }; this.lag = 0; this.p = 0; this.lazy = 0; }
  drive(g, dt) {
    if (g.focus?.rewindNow && g.rewind <= 0) g.tryRewind();
    const o = this.out, c = g.clock, y = g.pos.y; let tx = 0, tz = 0, want = 0; const e = g.focus;
    if (e && e.dy > -150) { e.aim(g, A); tx = A.x; tz = A.z; const far = -(e.mark.y - y); const reach = A.p <= c.floor + e.hw * .8;
      const soon = e.vr ? (e.Te - g.T) < e.win * 1.15 : far < 75; if (reach && soon && !c.winded && c.breath > 6) want = A.p; }
    else { let m = null, d = 1e9; for (const q of g.w.motes) { if (q.got) continue; const k = y - q.y; if (k > 4 && k < 60 && k < d) { d = k; m = q; } } if (m) { tx = m.x; tz = m.z; } }
    // look ahead for things in the way
    const look = 26 + 40 * g.tempo; for (const b of g.w.obs) { const k = y - b.y; if (k < 0 || k > look) continue; const T1 = g.T + k / g.w.V, here = b.test(tx, tz, T1), me = b.test(g.pos.x, g.pos.z, T1); if (Math.min(here, me + 1) < 3) { let best = -1e9; for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283, r = i % 2 ? 9 : 17, x = clamp(g.pos.x + Math.cos(a) * r, -28, 28), z = clamp(g.pos.z + Math.sin(a) * r, -28, 28), s = Math.min(6, b.test(x, z, T1)) - Math.hypot(x - tx, z - tz) * .05; if (s > best) { best = s; A.x = x; A.z = z; } } tx = A.x; tz = A.z; if (k < 45 && !want && !c.winded && c.breath > 30 && g.rank > 1) want = Math.min(c.floor, .2); break; } }
    if (g.hunt && g.hunt.h < 46 && !(e?.held && e.progress > .4)) want = 0;
    if (g.stash) want = 0;
    if (g.i === 12 && g.left < 1.2 && c.floor >= 1) { const h = g.left * g.w.V; want = h < 24 ? 1 : h < 50 ? .7 : .45; }
    this.lag -= dt; if (this.lag <= 0) { this.lag = (1 - this.skill) * .35; const err = (1 - this.skill) * 5; o.to.x = tx + (Math.random() - .5) * err; o.to.z = tz + (Math.random() - .5) * err; this.p = want ? want + (Math.random() - .5) * .16 * (1 - this.skill) : 0; }
    o.want = this.p || null; if (o.want === null) o.hold = 0; return o;
  }
}

// A person, more or less: late, distracted, and holding a button rather than setting a number.
export class Person extends Bot {
  constructor(skill, r = Math.random) { super(1); this.k = skill; this.r = r; this.q = []; this.minds = new Map(); this.sx = 0; this.sz = 0; this.held = 0; this.fast = false; this.cool = 0; }
  drive(g, dt) {
    const k = this.k, r = this.r, e = g.focus; if (e && !this.minds.has(e)) this.minds.set(e, { care: r() < .62 + .38 * k, ox: (r() - .5) * (1 - k) * 9, oz: (r() - .5) * (1 - k) * 9 });
    const o = super.drive(g, dt), m = e && this.minds.get(e); let want = o.want || 0, tx = o.to.x, tz = o.to.z; if (m) { if (!m.care) { want = 0; tx = this.sx; tz = this.sz; } else { tx += m.ox; tz += m.oz; } }
    this.q.push([tx, tz, want]); const lag = Math.max(1, Math.round((.42 - .24 * k) / dt)); const [x, z, w] = this.q.length > lag ? this.q.shift() : this.q[0]; this.sx += (x - this.sx) * Math.min(1, dt * (3 + 5 * k)); this.sz += (z - this.sz) * Math.min(1, dt * (3 + 5 * k));
    // press while the needle is above the mark, let go once it is below
    this.cool -= dt; if (this.cool <= 0) { const p = g.clock.p; const was = this.held; this.held = w > .02 && p < w - .01 ? 1 : w > .02 && p < w + .02 && was ? 1 : 0; this.fast = w < -.02 && p > w; if (was !== this.held) this.cool = .12 + .16 * (1 - k); }
    return { x: 0, z: 0, to: { x: this.sx, z: this.sz }, want: null, hold: this.held, haste: this.fast };
  }
}
