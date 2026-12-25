// II. Overcity. Towers with no ground floor.
import { kit, mesh, TAU, T, U, hex, puffMat, puffGeo } from '../kit.js';
import { person, hand, pivot } from '../models.js';

const WIN = { decl: `varying vec3 vS;`, local: `
#ifdef USE_INSTANCING
vS=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
#else
vS=vec3(1.);
#endif
`, color: `
  vec3 q=vP*vS; vec3 an=abs(cross(dFdx(vP),dFdy(vP))); bool side=an.y<max(an.x,an.z);
  if(side){ float u=an.x>an.z?q.z:q.x; float cw=2.6+floor(vA.x*3.)*.5, ch=3.6; vec2 g=vec2(u/cw,vW.y/ch); vec2 id=floor(g),f=fract(g);
    float w=step(.2,f.x)*step(f.x,.8)*step(.24,f.y)*step(f.y,.78); float h=h21(id+vA.y*77.);
    float on=step(.62,h); vec3 lc=mix(vec3(1.,.86,.56),vec3(.55,.95,.88),step(.9,h)); lc=mix(lc,vec3(1.,.42,.36),step(.972,h));
    float blind=step(f.y,.24+.54*h21(id+9.));
    col=mix(col*(.85+.15*step(.08,f.y)),mix(vec3(.03,.10,.13),lc,on*mix(1.,.45,blind*.7)),w); glow=max(glow,w*on*(.35+.4*h)*mix(1.,.4,blind)); }
  else col*=.6;` };

export default {
  weather: { color: '#a9f2e4', size: .025, n: 700, alpha: .5, fall: 26, shape: 0 },
  mote: { color: '#ffe08a' },
  deco: { body: `
    float dn=smoothstep(.2,.9,-d.y); vec2 q=plane(d,mix(1300.,300.,clamp(uT/30.,0.,1.)))*.02; vec2 f=abs(fract(q)-.5); float st=smoothstep(.44,.5,max(f.x,f.y));
    float cars=step(.72,vn(vec2(q.x*9.+uT*3.,floor(q.y*2.))))*step(.46,f.y)+step(.72,vn(vec2(q.y*9.-uT*3.,floor(q.x*2.))))*step(.46,f.x);
    c=mix(c,vec3(1.,.42,.30),st*dn*.8); c+=vec3(1.,.8,.55)*cars*dn*.8;
    float z;ZOOM(z,fbm,.05) c=mix(c,vec3(.10,.30,.34),smoothstep(.5,.85,z)*.7);` },
  folk: w => Array.from({ length: 8 }, (_, i) => { const a = w.rng.r(0, TAU); return { tempo: [.5, .45, .5, .35, .4, .3, .22, .12][i], vr: 0, x: Math.cos(a) * 26.5, z: Math.sin(a) * 26.5, a, rad: 11, below: 40, above: 12, need: .55, hw: .1, xp: i > 5 ? 48 : 32 }; }),
  dress(e, w, m) {
    const k = kit(), warm = '#ffdf9a'; k.add('box', [9, 11, 3], { c: '#17404a', p: [0, 0, 2.2] }).add('box', [6.6, 7.4, .3], { c: warm, g: .75, p: [0, .4, .6] }).add('box', [9.6, .5, 4.6], { c: '#0f2f38', p: [0, -4, -.4] });
    for (let i = 0; i < 9; i++) k.add('box', [.14, 1.8, .14], { c: '#ff5a4a', p: [-4.4 + i * 1.1, -3, -2.5] }); k.add('box', [9.2, .2, .2], { c: '#ff5a4a', p: [0, -2.1, -2.5] });
    k.add('box', [.25, 7.4, .4], { c: '#17404a', p: [0, .4, .4] }).add('box', [6.6, .25, .4], { c: '#17404a', p: [0, 1.7, .4] });
    const C = ['#e8402a', '#2b6f8f', '#e6b422', '#8a3f6e', '#d9702b', '#3e8f7d', '#4d5f8f', '#111'][e.idx];
    if (e.idx === 7) k.add('sph', [.75, 12, 10], { c: '#12161c', p: [.6, -2.9, -1], s: [1.5, .95, .8] }).add('sph', [.55, 12, 10], { c: '#12161c', p: [-.7, -2, -1] }).add('cone', [.2, .4, 4], { c: '#12161c', p: [-1, -1.45, -1] }).add('cone', [.2, .4, 4], { c: '#12161c', p: [-.45, -1.45, -1] }).add('sph', [.08, 6, 5], { c: '#fff27a', g: 1, p: [-.9, -1.95, -1.5] }).add('sph', [.08, 6, 5], { c: '#fff27a', g: 1, p: [-.55, -1.95, -1.5] }).add('tube', [[[1.5, -3, -1], [2.4, -3.2, -1.4], [2.7, -4.4, -2.4], [2.2, -5.4, -2.6]], .14], { c: '#12161c' });
    else { person({ coat: C, at: [e.idx === 5 ? -1.6 : -.4, -3.8, -1], s: e.idx === 2 ? 2 : 3, arms: 1 + e.idx * .2, hair: ['#2a1c1a', '#d9c7a0', '#a3452a'][e.idx % 3] }, k); if (e.idx === 5) person({ coat: '#3e5f8f', at: [2, -3.8, -1], s: 3 }, k);
      if (e.idx === 0) k.add('ico', [1.1, 0], { c: '#4fae6a', p: [2.4, -2.2, -1.4] }).add('cyl', [.7, .5, 1, 8], { c: '#c9603a', p: [2.4, -3.4, -1.4] });
      if (e.idx === 4) k.add('cone', [.7, 2.6, 10, true], { c: '#ffd24a', g: .3, p: [1.6, .6, -1.8], r: [1.3, 0, 1.1] }); }
    const o = mesh(k.build(), m); e.show = () => { o.position.set(Math.cos(e.a) * 34.5, e.at.y + 2, Math.sin(e.a) * 34.5); o.rotation.y = Math.atan2(-Math.cos(e.a), -Math.sin(e.a)) + Math.PI; }; return o;
  },
  build(w) {
    const r = w.rng, m = w.mat(WIN), box = kit().add('box', [1, 1, 1], { c: '#fff' }).build(), cols = ['#12414b', '#0e3540', '#1b4b52', '#16323f', '#23424f'];
    w.scatter(box, m, w.n(330), (o, i) => { const a = r.r(0, TAU), near = i % 3 === 0, rr = near ? r.r(47, 56) : r.r(62, 210), h = r.r(60, 210); o.x = Math.cos(a) * rr; o.z = Math.sin(a) * rr; o.y = w.y(); o.s = [r.r(12, near ? 20 : 34), h, r.r(12, near ? 20 : 34)]; o.ry = near ? -a + (r() < .5 ? 0 : .2) : r.r(0, 1.5); o.c = r.pick(cols); o.a = [r(), r(), 0, 0]; }, { margin: 110, chunk: 300 });
    // signs
    const sg = kit().add('box', [1, 1, .16], { c: '#fff', g: .75 }).add('box', [1.12, 1.03, .1], { c: '#0a2028', p: [0, 0, -.06] }).build();
    const sm = w.mat({ color: `if(vG>.5){vec2 q=vP.xy+.5; float rows=floor(3.+vA.x*5.); vec2 g=vec2(q.x*2.,q.y*rows*2.); vec2 id=floor(g*vec2(3.,3.)); float b=step(.42,h21(id+vA.y*50.)); float pad=step(.12,q.x)*step(q.x,.88)*step(.15,fract(q.y*rows)); float fl=step(.06,h11(floor(uT*9.)+vA.y*99.)); col=mix(col*.16,col,b*pad*fl); glow=.9*b*pad*fl;}` });
    w.scatter(sg, sm, w.n(120), o => { const a = r.r(0, TAU), rr = r.r(37, 46); o.x = Math.cos(a) * rr; o.z = Math.sin(a) * rr; o.y = w.y(); o.s = [r.r(3, 5), r.r(8, 24), 3]; o.ry = Math.atan2(-Math.cos(a), -Math.sin(a)) + r.r(-.5, .5); o.c = r.pick(['#ff5a4a', '#57f0d0', '#ffd27a', '#ff8fb0', '#ff5a4a']); o.a = [r(), r(), 0, 0]; });
    // bridges across the shaft, and trams on them
    const bg = kit().add('box', [1, .7, 1], { c: '#1d5560' }).add('box', [1, .28, .07], { c: '#ff8a6a', g: .7, p: [0, .1, .53] }).add('box', [1, .28, .07], { c: '#ff8a6a', g: .7, p: [0, .1, -.53] }).build();
    const N = w.n(17); w.scatter(bg, w.mat({}), N, (o, i) => { const y = -w.len * (i + .7) / (N + .5); const a = r.r(0, Math.PI), off = r.r(-20, 20); const x = -Math.sin(a) * off, z = -Math.cos(a) * off; if (!w.bar(x, y, z, 60, 2.6, a, 'a bridge')) return false; o.x = x; o.y = y - .5; o.z = z; o.ry = a; o.s = [130, 2, 5]; }, { margin: 80 });
    const tg = kit().add('box', [7, 3, 3], { c: '#ff5a4a' }).add('box', [7.05, 1.1, 3.06], { c: '#ffe2a0', g: .8, p: [0, .4, 0] }).add('box', [7.2, .3, 3.3], { c: '#0f2f38', p: [0, 1.6, 0] }); for (let i = 0; i < 6; i++) tg.add('box', [.2, 1.2, 3.12], { c: '#ff5a4a', p: [-3 + i * 1.2, .4, 0] });
    const tgeo = tg.build(), cbGeo = kit().add('box', [140, .12, .12], { c: '#9fd8cf' }).build(), tm = w.mat({}); let trams = 0; for (let i = 0; i < w.n(9); i++) { const y = -w.len * (i + .55) / (w.n(9) + .3) - 12, a = r.r(0, Math.PI), off = r.r(-15, 15), ph = r.r(0, 9); const at = s => [Math.cos(a) * s - Math.sin(a) * off, -Math.sin(a) * s - Math.cos(a) * off], path = T => { const [x, z] = at(((T * 11 + ph * 12) % 130) - 65); return { x, z }; }; const o = w.bar(0, y, 0, 3.6, 1.7, a, 'a tram', path); if (!o) continue; trams++; const q = w.add(mesh(tgeo, tm)); const cb = w.add(mesh(cbGeo, tm)); const [cx, cz] = at(0); cb.position.set(cx, y + 2, cz); cb.rotation.y = a; q.rotation.y = a; w.tick(g => { const vis = Math.abs(g.pos.y - y) < 480; q.visible = cb.visible = vis; Object.assign(o, path(g.T)); if (vis) q.position.set(o.x, y, o.z); }); } if (!trams) { tgeo.dispose(); cbGeo.dispose(); }
    // washing lines
    w.scatter(kit().add('plane', [1, 1.3], { c: '#fff' }).build(), w.mat({ local: `p.z+=sin(uT*4.+p.y*2.+A.x*9.)*.3*(.65-p.y);` }), w.n(110), o => { const a = r.r(0, TAU), rr = r.r(33, 44); o.x = Math.cos(a) * rr; o.z = Math.sin(a) * rr; o.y = w.y(); o.s = r.r(1.4, 2.6); o.ry = r.r(0, TAU); o.c = r.pick(['#f6efe0', '#ff8a7a', '#8fe0d0', '#ffd890']); o.a = [r(), 0, 0, 0]; });
  },
  sovereign(w) {
    const g = new T.Group(), m = w.mat(WIN), p = w.mat({}), at = [0, 0, -135];
    const old = w.group; w.group = g; const tower = [[0, -120, 0, 84, 190, 44], [-70, -70, 6, 40, 150, 34], [70, -70, 6, 40, 150, 34], [0, -26, 4, 104, 16, 48]];
    w.scatter(kit().add('box', [1, 1, 1], { c: '#fff' }).build(), m, tower.length, (o, i) => { const t = tower[i]; o.x = t[0]; o.y = t[1]; o.z = t[2] + at[2]; o.s = [t[3], t[4], t[5]]; o.c = '#1b5864'; o.a = [.5, i * .13, 0, 0]; }, { chunk: 1e6 }); w.group = old;
    const Z = at[2] + 23, f = kit(), wall = '#2f7f88', dk = '#0a2530', red = '#ff5a4a';
    f.add('box', [64, 66, 44], { c: wall, c2: '#256a74', p: [0, 14, at[2]] }).add('box', [94, 5, 66], { c: dk, p: [0, 49, at[2]] }).add('box', [60, 52, 42], { c: '#123f4b', p: [0, 77, at[2]] }).add('box', [61, 8, 43], { c: red, g: .75, p: [0, 56, at[2]] });
    for (let i = 0; i < 5; i++) f.add('box', [5, 34, 1], { c: '#ffe2a0', g: .55, p: [-22 + i * 11, 82, at[2] + 21.2] });
    f.add('box', [20, 3.6, 3], { c: dk, p: [-15, 35, Z], r: [0, 0, -.24] }).add('box', [20, 3.6, 3], { c: dk, p: [15, 35, Z], r: [0, 0, .24] });
    f.add('cone', [6, 22, 4], { c: '#3f97a0', p: [0, 15, Z + 2], r: [0, Math.PI / 4, 0] });
    f.add('box', [42, 8, 2], { c: dk, p: [0, -5, Z] }); for (let i = 0; i < 9; i++) f.add('box', [3.7, 6, 2.6], { c: '#fff0c8', g: .8, p: [-17.6 + i * 4.4, -5, Z + .4] });
    for (const s of [-1, 1]) f.add('poly', [[[0, 0], [s * 12, 3], [s * 24, -1], [s * 13, -5], [0, -4]], 3, .3], { c: dk, p: [0, 4, Z + 3] });
    f.add('tris', [[[[-17, -20, 0], [0, -26, 0], [-17, -32, 0]], [[17, -20, 0], [17, -32, 0], [0, -26, 0]]]], { c: red, g: .55, p: [0, 0, at[2] + 29] });
    g.add(mesh(f.build(), p)); const eyes = [-1, 1].map(s => { const e = mesh(kit().add('box', [17, 11, 1], { c: '#ffe7a8', g: 1 }).add('box', [4.6, 11, 1.6], { c: '#0a2530' }).add('box', [17, 1, 1.4], { c: '#0a2530' }).build(), p, [s * 16, 25, Z]); g.add(e); return e; });
    const h = [-1, 1].map(s => { const q = mesh(hand('#3f97a0', .5, undefined, -s).build(), p, [s * 62, 4, at[2] + 40]); q.scale.setScalar(12); q.rotation.set(-.4, s * -.5, s * -.25); g.add(q); return q; });
    const key = mesh(kit().add('torus', [3, .7, 8, 20], { c: '#ffd27a', g: .4 }).add('box', [1, 11, 1], { c: '#ffd27a', g: .4, p: [0, -8, 0] }).add('box', [3, 1, 1], { c: '#ffd27a', g: .4, p: [1.6, -12, 0] }).add('box', [2.2, 1, 1], { c: '#ffd27a', g: .4, p: [1.4, -10, 0] }).build(), p, [62, 30, at[2] + 50]); g.add(key);
    return { group: g, look: [0, 16, at[2]], update() { const t = U.uReal.value; const bl = Math.sin(t * .7) > .985 ? .1 : 1; eyes.forEach(e => { e.scale.y = bl; }); key.rotation.z = Math.sin(t * 1.1) * .3; h.forEach((q, i) => q.position.y = Math.sin(t * .5 + i) * 3); } };
  },
};
