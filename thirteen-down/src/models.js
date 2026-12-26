// Things that appear in more than one world.
import { T, kit, TAU, hex, mixc } from './kit.js';

export const FLAP = (rate, amp, x0 = .3) => `{float ax=max(abs(position.x)-${x0.toFixed(2)},0.);float th=sin(uT*${rate.toFixed(1)}+A.x*6.28)*${amp.toFixed(2)};p.y+=ax*sin(th);p.x-=sign(position.x)*ax*(1.-cos(th));}`;

export function crane(c = '#fffaf0', c2 = '#e8402a', k = kit()) {
  const lo = mixc(c, c2, .18), t = (a, col) => k.add('tris', [a], { c: col });
  t([[[0, .5, .9], [.5, 0, 0], [0, -.35, .6]], [[0, .5, .9], [0, -.35, .6], [-.5, 0, 0]], [[0, .5, .9], [0, .35, -.9], [.5, 0, 0]], [[0, .5, .9], [-.5, 0, 0], [0, .35, -.9]], [[.5, 0, 0], [0, .35, -.9], [0, -.35, .6]], [[-.5, 0, 0], [0, -.35, .6], [0, .35, -.9]]], c);
  t([[[.3, .25, .55], [3.2, .7, .1], [.35, .2, -.65]], [[-.3, .25, .55], [-.35, .2, -.65], [-3.2, .7, .1]]], c);
  t([[[.32, .22, -.1], [3.2, .7, .1], [.35, .2, -.65]], [[-.32, .22, -.1], [-.35, .2, -.65], [-3.2, .7, .1]]].map(q => q.map(v => [v[0], v[1] - .015, v[2]])), lo);
  t([[[.16, 0, -.7], [0, 1.5, -1.75], [0, .3, -.6]], [[-.16, 0, -.7], [0, .3, -.6], [0, 1.5, -1.75]]], c);
  t([[[.12, 1.45, -1.7], [0, 1.12, -2.35], [0, 1.55, -1.7]], [[-.12, 1.45, -1.7], [0, 1.55, -1.7], [0, 1.12, -2.35]]], c2);
  t([[[.2, 0, .7], [0, .3, .6], [0, 1.5, 2.1]], [[-.2, 0, .7], [0, 1.5, 2.1], [0, .3, .6]]], lo);
  return k;
}
// palm in the xy plane, fingers up, thumb toward +x
export function hand(c = '#f4e8d8', curl = .35, k = kit(), side = 1) {
  k.add('sph', [1, 12, 10], { c, s: [.95, 1.1, .38], p: [0, 0, 0] });
  const F = [[-.72, .75, .95, .17], [-.26, .98, 1.15, .18], [.22, .98, 1.1, .18], [.66, .75, .9, .16]];
  for (const [x, y, l, r] of F) { let px = x * side, py = y, pz = 0, a = 0; for (let j = 0; j < 3; j++) { const L = l * [.5, .36, .28][j]; const nx = px + x * .12 * side * L, ny = py + Math.cos(a) * L, nz = pz + Math.sin(a) * L; k.add('cap', [r * (1 - j * .12), L, 3, 8], { c, p: [(px + nx) / 2, (py + ny) / 2, (pz + nz) / 2], r: [a, 0, -x * .12 * side] }); px = nx; py = ny; pz = nz; a += curl; } }
  k.add('cap', [.2, .55, 3, 8], { c, p: [1.05 * side, .1, .12], r: [.25, 0, -.8 * side] }).add('cap', [.17, .4, 3, 8], { c, p: [1.42 * side, .55, .28], r: [.45, 0, -.35 * side] });
  return k.add('cyl', [.5, .62, 1.6, 12], { c, p: [0, -1.6, 0], s: [1, 1, .72] });
}
// a small standing person, 1.8 tall, feet at 0
export function person(o = {}, k = kit()) {
  const c = { coat: '#33507a', legs: '#22283a', skin: '#c98d68', hair: '#2a1c1a', ...o }, p = c.at || [0, 0, 0], s = c.s || 1, q = (x, y, z) => [p[0] + x * s, p[1] + y * s, p[2] + z * s];
  k.add('cyl', [.09, .08, .8, 6], { c: c.legs, p: q(-.11, .4, 0), s }).add('cyl', [.09, .08, .8, 6], { c: c.legs, p: q(.11, .4, 0), s });
  k.add('cyl', [.2, .27, .68, 8], { c: c.coat, p: q(0, 1.08, 0), s: [s, s, s * .7] }).add('sph', [.15, 10, 8], { c: c.skin, p: q(0, 1.6, 0), s }).add('sph', [.17, 10, 8], { c: c.hair, p: q(0, 1.65, -.04), s });
  const a = c.arms ?? .25; for (const d of [-1, 1]) k.add('cap', [.065, .5, 2, 6], { c: c.coat, p: q(d * (.24 + Math.sin(a) * .27), 1.32 - Math.cos(a) * .27, 0), r: [0, 0, d * a], s });
  if (c.hat) k.add('cyl', [.19, .19, .2, 10], { c: c.hat, p: q(0, 1.82, 0), s }).add('cyl', [.3, .3, .03, 12], { c: c.hat, p: q(0, 1.73, 0), s });
  return k;
}
export function mask(c = '#fffaf2', k = kit(), o = {}) {
  k.add('sph', [1, 28, 22], { c, s: [.78, 1.08, .5] }).add('cone', [.13, .52, 4], { c, p: [0, -.02, .5], r: [.18, .78, 0] });
  const d = o.dark || '#1d2030', eye = o.eye || 'shut';
  for (const s of [-1, 1]) {
    if (eye === 'shut') k.add('torus', [.17, .022, 5, 14, Math.PI], { c: d, p: [s * .31, .16, .455], r: [-.12, s * .45, Math.PI] });
    else k.add('sph', [.13, 12, 10], { c: o.glow || '#fff', g: 1, p: [s * .3, .16, .42], s: [1.2, .7, .4] });
    k.add('torus', [.21, .02, 5, 12, Math.PI * .8], { c: d, p: [s * .32, .33, .43], r: [-.3, s * .45, .3] });
  }
  k.add('sph', [.13, 10, 8], { c: o.lip || '#e8402a', p: [0, -.45, .43], s: [1.1, .42, .4] });
  return k;
}
export const pivot = (...kids) => { const g = new T.Group(); g.add(...kids); return g; };
export const pick4 = ['#e8402a', '#f7b733', '#2c5f8a', '#fffaf0'];
export { hex, TAU };
