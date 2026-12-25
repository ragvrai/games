// IV. The Orrery. It has been keeping time without you.
import { kit, mesh, TAU, T, U } from '../kit.js';
import { person, FLAP } from '../models.js';

const BR = '#d9a441', BR2 = '#a86f2a', EN = '#f7efdc', IRON = '#2f4a44';
export function gear(R, r, teeth, spokes, hub, depth = 1.4, tint = BR, sp = BR2) {
  const sh = new T.Shape(), n = teeth * 4; for (let i = 0; i <= n; i++) { const a = i / n * TAU, k = i % 4 < 2 ? R : R * .92; sh[i ? 'lineTo' : 'moveTo'](Math.cos(a) * k, Math.sin(a) * k); }
  const hole = new T.Path(); hole.absarc(0, 0, r, 0, TAU, true); sh.holes.push(hole);
  const g = new T.ExtrudeGeometry(sh, { depth, bevelEnabled: false, curveSegments: 14 }); g.translate(0, 0, -depth / 2);
  const k = kit().add(g, [], { c: tint }).add('torus', [(R * .92 + r) / 2, .16 * depth, 4, 30], { c: EN, p: [0, 0, depth / 2] }).add('cyl', [hub, hub, depth * 1.5, 20], { c: BR2, r: [Math.PI / 2, 0, 0] }).add('cyl', [hub * .5, hub * .5, depth * 2, 16], { c: EN, r: [Math.PI / 2, 0, 0] });
  for (let i = 0; i < spokes; i++) { const a = i * TAU / spokes, L = r - hub * .8; k.add('box', [L, r * .11, depth * .8], { c: tint, c2: sp, p: [Math.cos(a) * (hub * .8 + L / 2), Math.sin(a) * (hub * .8 + L / 2), 0], r: [0, 0, a] }); }
  return k;
}
const key = () => kit().add('cyl', [.09, .09, .9, 8], { c: EN, p: [0, .45, 0] }).add('torus', [.32, .1, 6, 16], { c: BR, p: [-.33, 1.1, 0] }).add('torus', [.32, .1, 6, 16], { c: BR, p: [.33, 1.1, 0] }).build();
const finch = (a, b) => { const k = kit().add('sph', [1, 14, 10], { c: a, s: [.62, .58, .95] }).add('sph', [.44, 12, 10], { c: a, p: [0, .42, -.85] }).add('cone', [.15, .5, 6], { c: EN, p: [0, .4, -1.42], r: [-Math.PI / 2, 0, 0] }).add('sph', [.09, 6, 6], { c: '#6fe0c0', g: 1, p: [.3, .55, -1.1] }).add('sph', [.09, 6, 6], { c: '#6fe0c0', g: 1, p: [-.3, .55, -1.1] });
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) k.add('box', [1.8 - i * .22, .05, .34], { c: i % 2 ? b : a, p: [s * (1.35 - i * .1), .15, -.35 + i * .33], r: [0, s * -.12 * i, 0] }); for (let i = -1; i <= 1; i++) k.add('box', [.24, .05, 1.1], { c: b, p: [i * .22, .05, 1.35], r: [0, i * .2, 0] }); return k; };
const moth = () => { const k = kit().add('cap', [.26, 1.2, 4, 10], { c: BR2, r: [Math.PI / 2, 0, 0] }); for (const s of [-1, 1]) k.add('poly', [[[0, .1], [s * 1.7, 1.2], [s * 2.3, .5], [s * 1.5, -.2], [s * 1.7, -1.1], [s * .8, -1.2], [0, -.2]], .06], { c: BR, r: [-Math.PI / 2, 0, 0] }).add('cyl', [.36, .36, .1, 16], { c: '#6fe0c0', g: .8, p: [s * 1.45, .04, -.5] }).add('cyl', [.02, .02, .9, 4], { c: EN, p: [s * .2, .25, -1.1], r: [-1, 0, s * -.3] }); return k; };
const clockman = i => { const k = person({ coat: ['', '', '#3f7f6e', BR, '', EN, '#c9564a', BR2][i] || BR, legs: IRON, skin: EN, hair: BR2, arms: [0, 0, 1.2, 1.5, 0, .9, 2.4, .3][i], s: 1.7, at: [0, -1.6, 0], hat: i === 2 ? '#1f3a34' : 0 }); k.add('cyl', [1.3, 1.5, .25, 20], { c: BR, p: [0, -1.75, 0] }); if (i === 6) k.add('cone', [1.5, 1.1, 18, true], { c: EN, p: [0, -.35, 0] }); if (i === 3) k.add('cyl', [.7, .7, .7, 16], { c: '#c9564a', p: [0, -.1, .75] }); if (i === 5) k.add('box', [1.5, .1, 1], { c: BR2, p: [0, 0, .9] }).add('box', [.7, .03, .8], { c: '#fff', p: [0, .08, .9] }); if (i === 2) k.add('sph', [.35, 10, 8], { c: EN, p: [1.1, .5, .2] }); return k; };

export default {
  weather: { color: '#ffe3a0', size: .035, n: 420, alpha: .6, shape: 3, glow: .4 }, mote: { color: '#6fffd0' },
  deco: { body: `
    #ifdef PORTAL
    float zm=4600.;
    #else
    float zm=mix(1900.,700.,clamp(uT/30.,0.,1.));
    #endif
    vec2 g=d.xz/max(-d.y,.12); g=(g*zm+uPlayer.xz)*.0011; float r=length(g),a=atan(g.y,g.x); float dn=smoothstep(.08,.45,-d.y);
    vec3 en=vec3(.95,.90,.78); float face=smoothstep(1.62,1.6,r);
    float tk=smoothstep(.10,.06,abs(fract(a/6.28318*60.)-.5))*smoothstep(1.30,1.31,r)*smoothstep(1.45,1.44,r); float hr=smoothstep(.028,.02,abs(fract(a/6.28318*12.)-.5))*smoothstep(1.02,1.04,r)*smoothstep(1.28,1.26,r);
    float rg=smoothstep(.012,.0,abs(r-1.5))+smoothstep(.01,0.,abs(r-.95))+smoothstep(.01,0.,abs(r-.42))+smoothstep(.006,0.,abs(r-.7));
    float h1=a+uT*.21, h2=a+uT*.0175*3.;
    float w1=mix(.016,.007,clamp(r/1.35,0.,1.)), w2=mix(.026,.012,clamp(r/.9,0.,1.));
    float hd=smoothstep(w1+.007,w1,abs(sin(h1)*r))*step(0.,cos(h1))*step(.02,r)*step(r,1.35)+smoothstep(w2+.009,w2,abs(sin(h2)*r))*step(0.,cos(h2))*step(.02,r)*step(r,.9)+smoothstep(.055,.042,r);
    vec3 dial=mix(skyBase(d),vec3(.10,.34,.31),.6*face); dial=mix(dial,vec3(.98,.80,.42),clamp(tk+hr+rg*.8,0.,1.)); dial=mix(dial,en,clamp(hd,0.,1.)); c=mix(c,dial,dn*.8);
    float s2=0.;for(int i=0;i<3;i++){float fi=float(i);vec2 cc=vec2(cos(uT*(.12-.03*fi)+fi*2.),sin(uT*(.12-.03*fi)+fi*2.))*(.42+fi*.28);s2+=smoothstep(.055+.02*fi,.05+.02*fi,length(g-cc));} c=mix(c,vec3(.99,.72,.36),clamp(s2,0.,1.)*dn);
    c+=vec3(1.,.72,.3)*pow(max(0.,1.-abs(d.y+.05)*2.),3.)*.35;` },
  folk: () => [{ kind: 'wind', tempo: .4 }, { kind: 'wind', tempo: .4 }, { kind: 'wind', tempo: .32 }, { kind: 'wind', tempo: .3 }, { kind: 'wind', tempo: .32 }, { kind: 'wind', tempo: .22 }, { kind: 'wind', tempo: .18, turns: 1.5 }, { kind: 'wind', tempo: .08, xp: 65 }].map(o => { return { x: 0, z: 0, ...o }; }),
  folkMat: { local: FLAP(11, .7, .7) },
  dress(e, w, m) { const i = e.idx, g = new T.Group(), still = w._still ||= w.mat({}); const man = [2, 3, 5, 6, 7].includes(i); const pm = man ? (e._m = m) : m; const o = mesh((i === 1 ? moth() : man ? clockman(i) : finch(i === 4 ? EN : BR, i === 4 ? BR : BR2)).build(), pm); g.add(o); const ky = mesh(key(), still, [0, .5, .1]); if (man) { ky.position.set(0, .4, -.6); ky.rotation.x = -Math.PI / 2; } g.add(ky); g.scale.setScalar(man ? 2.1 : 2.5);
    e.show = q => { g.position.set(e.at.x, e.at.y, e.at.z); g.rotation.y = q.T * .35 + e.phase + (e.state === 1 ? e.joy * 1.5 : 0); if (man) ky.rotation.y = e.turn; else ky.rotation.y = e.turn; if (e.state === 1 && !man) g.position.y += e.joy * 8; }; return g; },
  build(w) {
    const r = w.rng, gm = w.mat({ local: `p.xy=rot(uT*A.y+A.x*6.28)*p.xy;n.xy=rot(uT*A.y+A.x*6.28)*n.xy;` });
    const G = [gear(1, .72, 28, 5, .2, .12, '#fff', '#ccc'), gear(1, .55, 16, 4, .22, .16, '#fff', '#ccc'), gear(1, .82, 44, 7, .14, .08, '#fff', '#ccc')].map(k => k.build());
    G.forEach((geo, j) => w.scatter(geo, gm, w.n(95), o => { [o.x, o.z] = w.polar(44, 150); o.y = w.y(); o.s = r.r(6, 30); o.rx = r() < .6 ? Math.PI / 2 + r.r(-.1, .1) : r.r(-.3, .3); o.rz = 0; o.ry = r() < .5 ? r.r(0, TAU) : 0; o.a = [r(), r.sign() * 8 / o.s, 0, 0]; o.c = r.pick(['#e0a840', '#f3e6c6', '#d9714a', '#5fae98', '#e0a840']); }, { margin: 20 }));
    // the great wheels you fall through
    const N = w.short || w.mix === 3 ? 0 : w.encs.length + 1, sol = w.mat({});
    const big = N > 0 ? gear(35, 27, 60, 4, 4.2, 1.6).build() : null; let usedBig = 0;
    for (let i = 0; i < N; i++) { const y = -(w.encs[Math.min(i, N - 2)].depth + (i < N - 1 ? -.5 : .5) * (w.encs[1].depth - w.encs[0].depth)), a0 = r.r(0, TAU), om = r.sign() * r.r(.4, .9), cx = r.r(-5, 5), cz = r.r(-5, 5), th = T => a0 + om * T;
      const ob = w.plate(y, (x, z, t) => { const dx = x - cx, dz = z - cz, ro = Math.hypot(dx, dz); let d = Math.min(27 - ro, ro - 4.2); if (ro < 28) { const a = Math.atan2(dz, dx); for (let k = 0; k < 4; k++) { let q = a - th(t) - k * TAU / 4; q = Math.atan2(Math.sin(q), Math.cos(q)); if (Math.abs(q) < 1.5) d = Math.min(d, Math.abs(Math.sin(q)) * ro - 1.5); } } return d; }, 'a gear'); if (!ob) continue;
      usedBig++; const q = w.add(mesh(big, sol, [cx, y, cz])); q.rotation.x = Math.PI / 2; w.tick(g => { q.rotation.z = th(g.T); q.visible = Math.abs(g.pos.y - y) < 500; }); }
    if (big && !usedBig) big.dispose();
    // shafts, rods, planets on their arms
    w.scatter(kit().add('cyl', [1, 1, 1, 10], { c: '#fff' }).build(), sol, w.n(70), o => { [o.x, o.z] = w.polar(40, 130); o.y = w.y(); const t = r.r(.3, 2); o.s = [t, r.r(80, 220), t]; o.c = r.pick([BR2, IRON, BR]); }, { margin: 110 });
    const pl = kit().add('sph', [1, 20, 14], { c: '#fff', p: [4.6, 0, 0] }).add('torus', [1.5, .05, 4, 30], { c: BR, p: [4.6, 0, 0], r: [1.2, 0, 0] }).add('cyl', [.05, .05, 4.6, 6], { c: BR, p: [2.3, 0, 0], r: [0, 0, Math.PI / 2] }).add('sph', [.24, 10, 8], { c: BR }).build();
    w.scatter(pl, w.mat({ local: `p.xz=rot(uT*A.y+A.x*6.28)*p.xz;n.xz=rot(uT*A.y+A.x*6.28)*n.xz;` }), w.n(80), o => { [o.x, o.z] = w.polar(46, 120); o.y = w.y(); o.s = r.r(2, 6.5); o.a = [r(), r.sign() * r.r(.3, 1.2), 0, 0]; o.c = r.pick(['#ff9a6a', '#8fe0d0', '#f7efdc', '#ffd27a', '#7fa8c9']); }, { margin: 40 });
    const dial = kit().add('cyl', [1, 1, .1, 40], { c: EN }).add('torus', [1, .07, 8, 40], { c: BR, r: [Math.PI / 2, 0, 0] }); for (let i = 0; i < 12; i++) dial.add('box', [.05, .03, .2], { c: '#23332f', p: [Math.sin(i * TAU / 12) * .8, .065, Math.cos(i * TAU / 12) * .8], r: [0, i * TAU / 12, 0] }); dial.add('box', [.05, .03, .7], { c: '#c9402a', p: [.1, .08, .3], r: [0, .4, 0] }).add('box', [.07, .03, .5], { c: '#23332f', p: [-.18, .08, -.1], r: [0, 1.1, 0] });
    w.scatter(dial.build(), sol, w.n(60), o => { const [x, z, a] = w.polar(42, 95); o.x = x; o.z = z; o.y = w.y(); o.s = r.r(3, 9); o.rx = r.r(-.7, .7); o.rz = r.r(-.7, .7); o.ry = a; });
  },
  sovereign(w) {
    const g = new T.Group(), m = w.mat({}), Z = -122, big = new T.Group(); big.position.z = Z; g.add(big);
    const halo = mesh(gear(74, 60, 72, 9, 10, 4).build(), m, [0, 22, -14]), halo2 = mesh(gear(46, 38, 48, 6, 10, 4).build(), m, [-58, -36, -10]), halo3 = mesh(gear(40, 32, 40, 6, 9, 4).build(), m, [60, -44, -8]); big.add(halo, halo2, halo3);
    const f = kit().add('cyl', [36, 36, 6, 64], { c: EN, r: [Math.PI / 2, 0, 0], p: [0, 22, 0] }).add('torus', [36, 3, 12, 64], { c: BR, p: [0, 22, 3] }).add('torus', [29, .5, 6, 64], { c: '#23332f', p: [0, 22, 3.4] });
    for (let i = 0; i < 60; i++) { const a = i * TAU / 60, L = i % 5 ? 2 : 5; f.add('box', [i % 5 ? .5 : 1.5, L, .8], { c: '#23332f', p: [Math.sin(a) * (32 - L / 2), 22 + Math.cos(a) * (32 - L / 2), 3.4], r: [0, 0, -a] }); }
    for (const s of [-1, 1]) { f.add('cyl', [7.5, 7.5, 2, 32], { c: '#1d4a40', r: [Math.PI / 2, 0, 0], p: [s * 12.5, 29, 3.6] }).add('torus', [7.5, .9, 8, 32], { c: BR, p: [s * 12.5, 29, 4.6] }); for (let i = 0; i < 12; i++) f.add('box', [.35, 1.4, .4], { c: EN, p: [s * 12.5 + Math.sin(i * TAU / 12) * 6, 29 + Math.cos(i * TAU / 12) * 6, 4.8], r: [0, 0, -i * TAU / 12] }); }
    f.add('box', [2.2, 11, 3], { c: BR2, p: [0, 18, 4] }).add('box', [17, 3.4, 2], { c: '#23332f', p: [0, 4.5, 3.6] }); for (let i = 0; i < 6; i++) f.add('box', [2, 2.6, 2.4], { c: BR, p: [-7 + i * 2.8, 4.5, 4] });
    f.add('cyl', [14, 24, 34, 24], { c: IRON, p: [0, -34, -6] }).add('cyl', [25, 40, 90, 24], { c: BR2, c2: BR, p: [0, -92, -8] }); for (let i = 0; i < 5; i++) f.add('torus', [27 + i * 3, 1.4, 8, 48], { c: EN, p: [0, -56 - i * 18, -8], r: [Math.PI / 2, 0, 0] });
    big.add(mesh(f.build(), m)); const eyes = [-1, 1].map(s => { const e = mesh(kit().add('box', [1.1, 6.4, .8], { c: '#8fffe0', g: 1, p: [0, 2.6, 0] }).add('sph', [1.2, 10, 8], { c: BR }).build(), m, [s * 12.5, 29, 5.4]); big.add(e); return e; });
    const st = [-1, 1].map(s => { const e = mesh(kit().add('poly', [[[0, 1.4], [s * 14, 3.2], [s * 24, 0], [s * 14, -1.6], [0, -1.4]], 1.4, .3], { c: '#23332f' }).build(), m, [0, 11.5, 6]); big.add(e); return e; });
    const pen = new T.Group(); pen.position.set(0, -18, 14); pen.add(mesh(kit().add('cyl', [.8, .8, 60, 8], { c: BR, p: [0, -30, 0] }).add('cyl', [10, 10, 3, 40], { c: BR, p: [0, -62, 0], r: [Math.PI / 2, 0, 0] }).add('cyl', [6, 6, 3.6, 30], { c: '#6fffd0', g: .5, p: [0, -62, 0], r: [Math.PI / 2, 0, 0] }).build(), m)); big.add(pen);
    return { group: g, look: [0, 18, Z], update() { const t = U.uReal.value, tk = Math.floor(t * 2) + Math.min(1, (t * 2 % 1) * 5); halo.rotation.z = tk * .04; halo2.rotation.z = -tk * .07; halo3.rotation.z = tk * .08; eyes[0].rotation.z = -tk * .52; eyes[1].rotation.z = tk * .1; pen.rotation.z = Math.sin(t * Math.PI) * .32; st.forEach((e, i) => e.rotation.z = (i ? -1 : 1) * Math.sin(t * .9) * .08); } };
  },
};
