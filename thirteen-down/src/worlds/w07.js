// VII. The Hourglass. Everyone in here has been late for centuries.
import { kit, mesh, TAU, T, puffMat, puffGeo } from '../kit.js';
import { person, hand } from '../models.js';

const SAND = '#f2bd6a', SAND2 = '#c9774a', STONE = '#e8c79a', TEAL = '#1f7f8a';
const camel = (k, x, z, s, load, c = '#b9804a') => { const P = (a, b, d) => [x + a * s, b * s, z + d * s], q = (n, a, o) => k.add(n, a, { c, ...o, s: Array.isArray(o.s) ? o.s.map(v => v * s) : (o.s || 1) * s });
  q('sph', [1, 12, 10], { p: P(0, 2.5, 0), s: [.55, .6, 1.15] }); q('sph', [.5, 10, 8], { p: P(0, 3.15, .1), s: [.8, .9, 1] }); q('tube', [[[0, 0, 0], [0, -.1, -.6], [0, .9, -1], [0, 1.25, -1.2]], .2, 10, 7], { p: P(0, 2.6, -.8) }); q('sph', [.28, 10, 8], { p: P(0, 3.95, -2.2), s: [.8, .8, 1.5] });
  for (const a of [-1, 1]) for (const b of [-1, 1]) q('cyl', [.13, .09, 2.1, 6], { p: P(a * .33, 1.05, b * .75) }); q('cyl', [.04, .02, .9, 4], { p: P(0, 2.1, 1.2), r: [.2, 0, 0] });
  if (load) { k.add('box', [1.5 * s, .7 * s, 1 * s], { c: load, p: P(0, 3, .1) }).add('box', [1.56 * s, .12 * s, 1.06 * s], { c: '#ffe3a0', p: P(0, 3.1, .1) }); } return k; };

export default {
  fog: .0036,
  weather: { color: '#ffdf9a', size: .032, n: 900, alpha: .9, fall: 14, shape: 3, glow: .15 }, mote: { color: '#28f0ff' },
  deco: { body: `
    vec2 q=plane(d,mix(1500.,500.,clamp(uT/30.,0.,1.)))*.0045; float dn=smoothstep(.06,.5,-d.y); q=rot(.35)*q; float kr=q.y*1.5+vn(q*vec2(.45,.6))*1.5+vn(q*vec2(1.7,1.1))*.35; float rf=fract(kr); float crest=smoothstep(0.,.66,rf);
    float lee=smoothstep(.66,.70,rf)*(1.-smoothstep(.70,1.,rf)); float rp=sin(q.y*95.+vn(q*5.)*9.)*.5+.5; vec3 du=mix(vec3(.93,.66,.36),vec3(1.,.85,.55),crest*(1.-smoothstep(.66,.7,rf))); du=mix(du,vec3(.78,.42,.27),lee*.8); du*=.97+.045*rp*(1.-lee); c=mix(c,du,dn*.86);
    float a=atan(d.x,d.z); for(int i=0;i<4;i++){float ca=float(i)*1.57+.5; float da=abs(atan(sin(a-ca),cos(a-ca))); c+=vec3(.75,1.,.95)*(smoothstep(.030,.0,abs(da-.05-.12*d.y*d.y))*.30+smoothstep(.12,.0,da)*.07)*smoothstep(-.75,-.1,d.y);}
    c+=vec3(1.,.95,.75)*pow(max(dot(d,normalize(vec3(-.6,.55,-.55))),0.),24.)*.5;` },
  folk: () => [.45, .4, .35, .3, .4, .25, .16, .06].map((t, i) => i % 2 && i !== 5 ? { tempo: t, vr: .75, sway: 3, xp: i === 7 ? 65 : 32 } : { kind: 'follow', tempo: t, x: 0, z: 0, reach: 11 + i * .8, xp: 45 }),
  folkMat: { local: `if(position.y<1.9&&position.y>.02){float sd=sign(position.x)*sign(sin(position.z*1.7));p.z+=sin(uT*7.+sd*1.57)*(1.9-position.y)*.28;}` },
  dress(e, w, m) {
    const k = kit(), i = e.idx, col = ['#c9402a', '#134e6f', '#8a3f6e', '#1f7f8a', '#ffffff', '#134e6f', '#e8b03a', '#c9402a'][i], n = [3, 0, 3, 0, 3, 2, 1, 1][i];
    for (let j = 0; j < n; j++) camel(k, 0, -3 + j * 4.2 - (n - 1) * 1.6 + 2, 1, i === 7 ? 0 : i === 2 ? '#fff4e0' : col); if (n > 1 || i === 6 || !n) person({ coat: col, legs: '#5a3a2a', hat: 0, hair: '#f6ead2', at: [0, 0, n ? -7 : 0], s: n ? 1.7 : 2.6, arms: .5 }, k); if (i === 3) k.add('cyl', [.1, .1, 4, 6], { c: '#6a4a2a', p: [1, 2, 0], r: [0, 0, .4] }).add('box', [.9, .8, .1], { c: '#8fa0a0', p: [1.9, .1, 0], r: [0, 0, .4] });
    if (i === 7) k.add('sph', [.3, 10, 8], { c: '#ffe27a', g: .8, p: [0, 3.3, -1.5] });
    k.add('sph', [1, 20, 8], { c: SAND, c2: '#ffe0a0', s: [3, .5, n > 1 ? 9.5 : 4.5], p: [0, -.35, 0] }).add('cone', [1, 1, 10], { c: SAND2, c2: SAND, s: [2.8, 4, n > 1 ? 9 : 4.2], p: [0, -2.4, 0], r: [Math.PI, 0, 0] });
    const o = mesh(k.build(), m); o.scale.setScalar(1.25); let lx = 0, lz = 0, yaw = 0; e.show = g => { const a = e.place(g.T + .05, {}); lx = a.x - e.at.x; lz = a.z - e.at.z; if (Math.abs(lx) + Math.abs(lz) > 1e-4) yaw = Math.atan2(-lx, -lz); o.rotation.set(0, e.kind === 'follow' ? yaw : e.phase, 0); o.position.set(e.at.x, e.at.y - 2, e.at.z); }; return o;
  },
  build(w) {
    const r = w.rng, st = w.mat({}), fl = w.mat({ flat: true });
    // rivers of sand, falling beside you at their own speed
    const sm = w.mat({ blend: 'soft', alpha: .92, fade: true, color: `float u=vP.y*vA.y; float n=vn(vec2(atan(vP.x,vP.z)*5.+vA.x*30.,(vW.y+uT*(16.+vA.x*10.))*.12)); float n2=vn(vec2(atan(vP.x,vP.z)*14.,(vW.y+uT*30.)*.4)); alpha*=smoothstep(.22,.6,n*.7+n2*.45)*smoothstep(.5,.40,abs(vP.y)); col*=.85+.4*n2;` });
    w.scatter(kit().add('cyl', [1, 1, 1, 16, true], { c: '#ffd183' }).build(), sm, w.n(70), o => { [o.x, o.z] = w.polar(36, 120); o.y = w.y(); const t = r.r(1, 5), L = r.r(120, 260); o.s = [t, L, t]; o.a = [r(), L, 0, 0]; }, { margin: 140, order: 1 });
    const dune = kit().add('sph', [1, 22, 10], { c: SAND, c2: '#ffe2a6', s: [1, .16, .8] }).add('cone', [.96, .9, 11], { c: SAND2, c2: '#e09a5a', p: [0, -.46, 0], r: [Math.PI, 0, 0], s: [1, 1, .8] }).build();
    w.scatter(dune, st, w.n(90), o => { [o.x, o.z] = w.polar(44, 160); o.y = w.y(); o.s = r.r(7, 24); o.ry = r.r(0, TAU); });
    const ob = kit().add('cyl', [.5, .8, 9, 4], { c: STONE, c2: '#fff0cc', r: [0, Math.PI / 4, 0] }).add('cone', [.72, 1.1, 4], { c: '#28b0b8', p: [0, 5, 0], r: [0, Math.PI / 4, 0] }); for (let i = 0; i < 6; i++) ob.add('box', [.3, .3, 1.24 - i * .06], { c: TEAL, p: [0, -3 + i * 1.1, 0] });
    w.scatter(ob.build(), fl, w.n(80), o => { [o.x, o.z] = w.polar(36, 110); o.y = w.y(); o.s = r.r(1.5, 5); o.rx = r.r(-.5, .5); o.rz = r.r(-.5, .5); }, { margin: 30 });
    const ar = kit(); for (const s of [-1, 1]) ar.add('box', [2, 9, 2.4], { c: STONE, c2: '#fff0cc', p: [s * 4, 0, 0] }).add('box', [2.6, .8, 3], { c: TEAL, p: [s * 4, 4.7, 0] }); for (let i = 0; i <= 8; i++) { const a = Math.PI * i / 8; ar.add('box', [1.9, 1.8, 2.4], { c: i % 2 ? STONE : '#d98a5a', p: [Math.cos(a) * 4, 5.4 + Math.sin(a) * 4, 0], r: [0, 0, a] }); }
    w.scatter(ar.build(), st, w.n(50), o => { const [x, z, a] = w.polar(42, 95); o.x = x; o.z = z; o.y = w.y(); o.s = r.r(1.6, 3.6); o.ry = a; o.rx = r.r(-.4, .4); o.rz = r.r(-.4, .4); }, { margin: 30 });
    // fallen lintels across the fall
    const slab = kit().add('box', [1, 1, 1], { c: STONE, c2: '#fff0cc' }).add('box', [1.01, .3, 1.02], { c: TEAL, p: [0, .1, 0] }); for (let i = 0; i < 7; i++) slab.add('cyl', [.05, .05, .04, 12], { c: '#ffe2a6', p: [-.42 + i * .14, .1, .515], r: [Math.PI / 2, 0, 0], s: [1, 1, 3] });
    const N = w.n(13); w.scatter(slab.build(), st, N, (o, i) => { const y = -w.len * (i + .7) / (N + .5), a = r.r(0, Math.PI), [x, z] = w.polar(4, 22), L = r.r(12, 20); if (!w.bar(x, y, z, L, 2.6, a, 'a lintel')) return false; o.x = x; o.y = y; o.z = z; o.ry = a; o.s = [L * 2, 3, 5]; });
    w.scatter(puffGeo(), puffMat(w.env, { alpha: .6, edge: .1, bright: .1 }), w.n(80), o => { [o.x, o.z] = w.polar(40, 170); o.y = w.y(); o.s = r.r(18, 44); o.c = r.pick(['#ffe2b0', '#f7c98a', '#d8f0e0']); o.a = [r(), 0, 0, 0]; }, { order: 2 });
  },
  sovereign(w) {
    const g = new T.Group(), Z = -122, m = w.mat({}), b = new T.Group(); b.position.set(0, 14, Z); g.add(b); const glass = new T.Group(); b.add(glass);
    const prof = [[21, 44], [21.5, 40], [19, 26], [11, 10], [2.4, 1.5], [2.1, 0], [2.4, -1.5], [11, -10], [19, -26], [21.5, -40], [21, -44]];
    glass.add(mesh(kit().add('cyl', [25, 25, 5, 40], { c: TEAL, p: [0, 47, 0] }).add('cyl', [25, 25, 5, 40], { c: TEAL, p: [0, -47, 0] }).add('torus', [25, 1.1, 8, 48], { c: '#ffe2a6', p: [0, 47, 0], r: [Math.PI / 2, 0, 0] }).add('torus', [25, 1.1, 8, 48], { c: '#ffe2a6', p: [0, -47, 0], r: [Math.PI / 2, 0, 0] }).add('cyl', [1.4, 1.4, 92, 10], { c: '#e0a24a', p: [22, 0, 10] }).add('cyl', [1.4, 1.4, 92, 10], { c: '#e0a24a', p: [-22, 0, 10] }).add('cyl', [1.4, 1.4, 92, 10], { c: '#e0a24a', p: [0, 0, -24] }).add('cone', [16.5, 24, 30], { c: '#ffb84a', g: .55, p: [0, 14, 0], r: [Math.PI, 0, 0] }).add('cone', [18.5, 22, 30], { c: '#ffb84a', g: .55, p: [0, -33, 0] }).add('cyl', [.7, .7, 40, 8], { c: '#ffd98a', g: .9, p: [0, -18, 0] }).build(), m));
    const gl = mesh(kit().add('lathe', [prof, 36], { c: '#c8fff4' }).build(), w.mat({ blend: 'soft', alpha: .3, color: 'alpha=.10+.75*pow(1.-abs(dot(N,V)),2.); glow=.25;' })); gl.renderOrder = 4; glass.add(gl);
    const H = [-1, 1].map(s => { const h = mesh(hand('#e8a05a', .62, undefined, -s).build(), w.mat({ color: 'float gn=fbm(vP.xy*9.+vec2(0.,uReal*.5)); col*=.82+.36*gn; col=mix(col,vec3(1.,.86,.55),smoothstep(.62,.7,gn)*.5);' })); h.scale.setScalar(24); h.position.set(s * 47, -8, 12); h.rotation.set(0, -s * 1.15, -s * .35); b.add(h); return h; });
    const face = kit(); for (const s of [-1, 1]) face.add('sph', [3.6, 14, 10], { c: '#fff2c0', g: 1, p: [s * 12, 76, -14], s: [1.8, .5, .5] }); face.add('sph', [30, 30, 20], { c: '#c98a5a', c2: '#e8b070', p: [0, 78, -34], s: [1, 1.1, .8] }); face.add('cone', [38, 44, 26], { c: '#1f7f8a', c2: '#28b0b8', p: [0, 104, -38] }).add('torus', [29, 3, 8, 40], { c: '#ffe2a6', p: [0, 88, -34], r: [Math.PI / 2, 0, 0] }); b.add(mesh(face.build(), m));
    return { group: g, look: [0, 26, Z], update() { const t = performance.now() / 1000; glass.rotation.z = Math.sin(t * .35) * .16; H.forEach((h, i) => { h.position.y = -8 + Math.sin(t * .35) * (i ? 6 : -6); }); } };
  },
};
