// III. The Drowned Choir. A cathedral, a whale, and everything between.
import { kit, mesh, TAU, T, puffMat, puffGeo, scatter } from '../kit.js';

const jelly = (c, c2) => { const k = kit(); k.add('lathe', [[[0, 1], [.45, .9], [.82, .55], [1, .05], [.92, -.12], [.8, .02], [0, .2]], 18], { c, g: .45 }).add('sph', [.42, 10, 8], { c: c2, g: .9, p: [0, .35, 0] });
  for (let i = 0; i < 9; i++) { const a = i * TAU / 9; k.add('cyl', [.03, .012, 3.4, 4], { c: c2, g: .5, p: [Math.cos(a) * .75, -1.7, Math.sin(a) * .75] }); } for (let i = 0; i < 4; i++) { const a = i * TAU / 4; k.add('plane', [.34, 2.6, 1, 6], { c, g: .3, p: [Math.cos(a) * .22, -1.2, Math.sin(a) * .22], r: [0, a, 0] }); } return k.build(); };
const PULSE = `float pu=sin(uT*3.2+A.x*6.28);if(position.y>-.2){p.xz*=1.+.16*pu;p.y*=1.-.16*pu;}else{float q=-position.y;p.x+=sin(q*1.7-uT*3.+A.x*8.)*.16*q;p.z+=cos(q*1.4-uT*2.6+A.x*5.)*.16*q;}`;
const bell = () => kit().add('lathe', [[[0, .98], [.16, .95], [.42, .72], [.52, .2], [.62, -.3], [.92, -.72], [1, -.8], [.86, -.8], [.56, -.3], [.44, .2], [0, .6]], 22], { c: '#bfe8d8', c2: '#6fc6b8' }).add('torus', [.96, .05, 6, 26], { c: '#ffd0a0', g: .6, p: [0, -.76, 0], r: [Math.PI / 2, 0, 0] }).add('sph', [.16, 8, 8], { c: '#ff9db8', g: .9, p: [0, -.72, 0] }).add('torus', [.16, .05, 6, 12], { c: '#6fc6b8', p: [0, 1.1, 0] }).build();
const arch = () => { const k = kit(), c = '#3f8f92', c2 = '#1f5f70'; for (const s of [-1, 1]) { k.add('cyl', [.55, .65, 8, 8], { c, c2, p: [s * 4, 0, 0] }).add('box', [1.6, .7, 1.6], { c, p: [s * 4, 4.1, 0] }).add('box', [1.8, .8, 1.8], { c: c2, p: [s * 4, -4, 0] });
    const pts = []; for (let i = 0; i <= 8; i++) { const a = i / 8 * 1.1; pts.push([s * (4 - (1 - Math.cos(a)) * 7.4), 4.4 + Math.sin(a) * 6.6, 0]); } k.add('tube', [pts, .5, 10, 6], { c }); }
  k.add('torus', [1.5, .22, 6, 20], { c, p: [0, 6.6, 0] }); for (let i = 0; i < 6; i++) k.add('box', [.18, 3, .18], { c, p: [0, 6.6, 0], r: [0, 0, i * Math.PI / 6] }); return k.build(); };

export default {
  fog: .0052,
  weather: { color: '#c8fff0', size: .11, n: 420, alpha: .55, fall: -5, shape: 2 },
  mote: { color: '#9dffe0', size: 1 },
  deco: { body: `
    float up=smoothstep(.0,.9,d.y); vec2 q=d.xz/max(d.y,.12)*1.6; float ca=pow(vn(q*3.+uT*.6)*vn(q*4.3-uT*.5),.7); c+=vec3(.5,.9,.8)*ca*up*.7;
    float a=atan(d.x,-d.z); float ray=smoothstep(.45,.95,vn(vec2(a*7.,uT*.15))*.7+vn(vec2(a*17.,-uT*.2))*.4); c+=vec3(.25,.62,.56)*ray*smoothstep(-.75,.35,d.y)*.42;
    vec2 g=d.xz/max(-d.y,.1); float z;ZOOM(z,fbm,.04) c+=vec3(.03,.18,.20)*smoothstep(.45,.9,z)*smoothstep(0.,.3,-d.y);
    for(int i=0;i<3;i++){float f=fract(uT*.03+float(i)/3.);vec2 p=g*mix(26.,3.,f)+float(i)*9.;vec2 id=floor(p);vec2 o=h22(id)-.5;float s=smoothstep(.12,.0,length(fract(p)-.5-o*.7));c+=mix(vec3(.3,1.,.85),vec3(1.,.6,.72),h21(id))*s*(1.-abs(f*2.-1.))*step(.55,h21(id+4.))*.55*smoothstep(.1,.5,-d.y);}` },
  folk: () => [{ kind: 'chain', tempo: .45, hw: .14 }, { tempo: .4, sway: 3 }, { kind: 'chain', tempo: .4 }, { tempo: .3, sway: 3 }, { kind: 'chain', tempo: .32 }, { tempo: .25, sway: 4 }, { kind: 'chain', tempo: .25, n: 5 }, { tempo: .1, sway: 5, xp: 55 }],
  folkMat: { local: PULSE },
  dress(e, w, m) {
    if (e.kind === 'chain') { const g = new T.Group(), geo = bell(); const bm = w.mat({}); const thread = kit(); e.items.forEach((b, i) => { const o = mesh(geo, bm, [b.x, b.y, b.z]); o.scale.setScalar(4.4); g.add(o); b.o = o; if (i) { const p = e.items[i - 1]; thread.add('tube', [[[p.x, p.y, p.z], [(p.x + b.x) * .62, (p.y + b.y) / 2, (p.z + b.z) * .62], [b.x, b.y, b.z]], .09, 14, 4], { c: '#ff9db8', g: .7 }); } }); g.add(mesh(thread.build(), bm));
      e.show = g2 => e.items.forEach((b, i) => { const ring = b.hit === 1 ? Math.exp(-b.t * 1.4) : 0; b.o.rotation.set(Math.sin(g2.T * 1.4 + i) * .16 + Math.sin(b.t * 22) * ring * .5, 0, Math.cos(g2.T * 1.2 + i) * .14); b.o.scale.setScalar(4.4 * (1 + ring * .35)); }); return g; }
    const o = mesh(jelly(['#ff9db8', '#ffd0e0', '#8ffbe0', '#ffc27a'][e.idx >> 1], '#fff2f6'), m); o.scale.setScalar(e.idx === 7 ? 7 : 3.4); e.show = g => { o.position.set(e.at.x, e.at.y, e.at.z); o.rotation.set(Math.sin(g.T + e.phase) * .22, g.T * .3, Math.cos(g.T * .8) * .2); }; return o;
  },
  build(w) {
    const r = w.rng, am = w.mat({}), ag = arch();
    w.scatter(ag, am, w.n(70), o => { const a = r.r(0, TAU), rr = r.r(40, 80); o.x = Math.cos(a) * rr; o.z = Math.sin(a) * rr; o.y = w.y(); o.s = r.r(2.4, 4.4); o.ry = Math.atan2(-Math.cos(a), -Math.sin(a)) + r.r(-.3, .3); o.rz = r.r(-.3, .3); o.rx = r.r(-.2, .2); }, { margin: 30 });
    // broken rose windows lying flat across the way
    const rose = kit().add('torus', [1, .07, 8, 40], { c: '#4fa3a2' }).add('torus', [.42, .05, 6, 24], { c: '#4fa3a2' }); for (let i = 0; i < 12; i++) { const a = i * TAU / 12; rose.add('box', [.6, .06, .06], { c: '#4fa3a2', p: [Math.cos(a) * .7, Math.sin(a) * .7, 0], r: [0, 0, a] }); if (i % 3) rose.add('ring', [.46, .95, 6, a + .03, TAU / 12 - .06], { c: ['#ff9db8', '#8ffbe0', '#ffd27a', '#6fa8ff'][i % 4], g: .28 }); }
    const N = w.n(9); w.scatter(rose.build(), am, N, (o, i) => { const y = -w.len * (i + .95) / (N + 1), [x, z] = w.polar(9, 25); const b = w.disc(x, y, z, 7.8, 'a rose window'); if (!b) return false; o.x = x; o.y = y; o.z = z; o.rx = Math.PI / 2 + r.r(-.15, .15); o.rz = r.r(0, 3); o.s = 7.6; });
    // kelp, in very long strands
    const kelp = kit(); for (let i = 0; i < 26; i++) kelp.add('tris', [[[[0, 0, 0], [(i % 2 ? 1 : -1) * 1.5, .9, .2], [0, .75, 0]]]], { c: i % 5 ? '#2a8f7a' : '#6fd0a0', p: [0, i * 1.5, 0], r: [0, i * 1.3, 0] }); kelp.add('cyl', [.07, .1, 40, 4], { c: '#1f6f62', p: [0, 20, 0] });
    w.scatter(kelp.build(), w.mat({ local: `p.x+=sin(position.y*.16+uT*1.1+A.x*9.)*1.7;p.z+=cos(position.y*.13+uT*.9+A.x*5.)*1.7;` }), w.n(170), o => { [o.x, o.z] = w.polar(35, 105); o.y = w.y(); o.s = r.r(1, 2.6); o.a = [r(), 0, 0, 0]; }, { margin: 60 });
    // fish: each one circles its school's centre
    const fish = kit().add('oct', [1], { c: '#ffd0a8', c2: '#ff9db8', s: [.22, .42, 1] }).add('tris', [[[[0, 0, .85], [0, .5, 1.5], [0, -.5, 1.5]]]], { c: '#ff9db8' }).build();
    w.scatter(fish, w.mat({ local: `p.x+=sin(position.z*2.2+uT*11.+A.x*9.)*.12*(position.z+1.);float an=uT*A.y*.9+A.x*6.283;vec3 off=vec3(cos(an)*A.z,sin(uT*.8+A.x*20.)*2.,sin(an)*A.z);p.xz=rot(an+(A.y>0.?3.1416:0.))*p.xz;p+=off;` }), w.n(520), (o, i) => { const s = Math.floor(i / 26); if (i % 26 === 0) { const [a, b] = w.polar(20, 80); this._c = [a, w.y(), b, r.r(5, 13), r.sign() * r.r(.7, 1.6), r.i(3)]; } const c = this._c; o.x = c[0]; o.y = c[1] + r.r(-5, 5); o.z = c[2]; o.s = r.r(.7, 1.1); o.a = [r(), c[4], c[3] + r.r(-2, 2), 0]; o.c = ['#ffffff', '#bff5ff', '#ffe08a'][c[5]]; }, { margin: 26 });
    w.scatter(jelly('#7fe8d8', '#ff9db8'), w.mat({ local: PULSE }), w.n(120), o => { [o.x, o.z] = w.polar(26, 120); o.y = w.y(); o.s = r.r(1, 5); o.a = [r(), 0, 0, 0]; o.c = r.pick(['#ffffff', '#ffd0e8', '#a0ffe8']); }, { margin: 20 });
    w.scatter(puffGeo(), puffMat(w.env, { alpha: .35, edge: 0, bright: .2 }), w.n(70), o => { [o.x, o.z] = w.polar(30, 140); o.y = w.y(); o.s = r.r(20, 46); o.c = r.pick(['#2fa8a0', '#1f7f8a', '#5fc8b0']); o.a = [r(), 0, 0, 0]; }, { order: 2 });
  },
  sovereign(w) {
    const g = new T.Group(), b = new T.Group(); g.add(b);
    const k = kit(), dark = '#1c5a6e', belly = '#bfe6dc';
    k.add('lathe', [[[0, -62], [4, -58], [9, -44], [17, -22], [23, 4], [24, 22], [21, 40], [13, 54], [0, 60]], 26], { c: dark, r: [Math.PI / 2, 0, 0] });
    k.add('lathe', [[[0, -30], [8, -26], [16.5, -10], [21, 8], [22.6, 24], [20, 41], [11, 55], [0, 60]], 20], { c: belly, r: [Math.PI / 2, 0, 0], s: [.96, 1, .94], p: [0, -3.2, 1] });
    for (let i = -7; i <= 7; i++) k.add('box', [.5, .5, 52], { c: '#7fb8b4', p: [i * 2.3, -25.4 + Math.abs(i) * .55 + (i * i) * .13, 32], r: [.13, 0, 0] });
    for (const s of [-1, 1]) { k.add('sph', [1.7, 12, 10], { c: '#fff2c8', g: .8, p: [s * 19.6, -2, 42] }).add('sph', [.8, 8, 8], { c: '#05202c', p: [s * 21, -2, 42.6] }).add('torus', [2.6, .35, 6, 20], { c: '#12404f', p: [s * 20, -2, 42], r: [0, s * 1.3, 0] }); }
    // the church on her back
    const st = '#6fc0b8', lit = '#ffd79a'; k.add('box', [13, 13, 26], { c: st, p: [0, 28, 2] }).add('cone', [10.5, 9, 4], { c: '#2f8088', p: [0, 39, 2], r: [0, Math.PI / 4, 0], s: [1, 1, 1.9] }).add('box', [8, 28, 8], { c: st, p: [0, 38, 18] }).add('cone', [6.4, 18, 4], { c: '#2f8088', p: [0, 61, 18], r: [0, Math.PI / 4, 0] });
    for (let i = 0; i < 4; i++) for (const s of [-1, 1]) k.add('box', [.6, 6, 2.4], { c: lit, g: .9, p: [s * 6.5, 28, -8 + i * 6] }); k.add('box', [2.4, 6, .6], { c: lit, g: .9, p: [0, 45, 22.1] }).add('cyl', [2, 2, .6, 16], { c: '#ff9db8', g: .9, p: [0, 36, 22.1], r: [Math.PI / 2, 0, 0] });
    for (let i = 0; i < 60; i++) { const a = w.rng.r(-1.2, 1.2), z = w.rng.r(-20, 46); k.add('cone', [w.rng.r(.4, 1.1), w.rng.r(.6, 1.6), 6], { c: '#cfeee2', p: [Math.sin(a) * 23, Math.cos(a) * 23, z], r: [0, 0, -a] }); }
    const m = w.mat({ local: `float ta=max(-position.z-8.,0.);p.y+=sin(uReal*.8-position.z*.03)*ta*.16;` }); b.add(mesh(k.build(), m));
    const fluke = mesh(kit().add('poly', [[[0, 0], [10, 6], [26, 3], [19, 12], [8, 16], [0, 11], [-8, 16], [-19, 12], [-26, 3], [-10, 6]], 1.6, .5], { c: dark, r: [-Math.PI / 2, 0, 0] }).build(), w.mat({}), [0, 0, -58]); b.add(fluke);
    const fins = [-1, 1].map(s => { const f = mesh(kit().add('poly', [[[0, 0], [s * 14, -3], [s * 34, -16], [s * 38, -24], [s * 24, -20], [s * 6, -12]], 1.4, .5], { c: dark, r: [-Math.PI / 2 + .2, 0, 0] }).build(), w.mat({}), [s * 19, -12, 26]); b.add(f); return f; });
    b.position.set(0, -4, -118); b.rotation.set(.12, -.95, .1);
    return { group: g, look: [0, 8, -118], update() { const t = performance.now() / 1000; b.position.x = Math.sin(t * .16) * 14; b.position.y = -4 + Math.sin(t * .5) * 3; b.rotation.z = .1 + Math.sin(t * .4) * .05; fluke.rotation.x = Math.sin(t * .8 + 1.8) * .35; fluke.position.y = Math.sin(t * .8 + 1.7) * 8; fins.forEach((f, i) => f.rotation.z = (i ? -1 : 1) * Math.sin(t * .8) * .22); } };
  },
};
