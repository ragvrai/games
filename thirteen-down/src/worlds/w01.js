// I. The Kitefields. Morning, paper, string.
import { kit, mesh, TAU, T, puffMat, puffGeo } from '../kit.js';
import { crane, hand, mask, FLAP, pivot, pick4 } from '../models.js';

const kiteGeo = () => { const k = kit(), t = (a, c) => k.add('tris', [a], { c });
  t([[[0, 1.5, 0], [-1, .3, 0], [0, .3, .22]]], '#ffffff'); t([[[0, 1.5, 0], [0, .3, .22], [1, .3, 0]]], '#e2dcd2'); t([[[-1, .3, 0], [0, -1.7, 0], [0, .3, .22]]], '#e2dcd2'); t([[[0, .3, .22], [0, -1.7, 0], [1, .3, 0]]], '#ffffff');
  for (let i = 0; i < 9; i++) k.add('plane', [.1, .62], { c: '#fff4e0', p: [0, -2 - i * .6, 0] });
  for (let i = 0; i < 4; i++) k.add('tris', [[[[-.35, .18, 0], [0, 0, 0], [-.35, -.18, 0]], [[.35, .18, 0], [.35, -.18, 0], [0, 0, 0]]]], { c: '#e8402a', p: [0, -2.4 - i * 1.3, .02] });
  return k.build(); };
const TAIL = `if(position.y<-1.7){float q=-(position.y+1.7);p.x+=sin(q*1.4-uT*6.+A.x*9.)*.28*q*.6;p.z+=cos(q*1.1-uT*5.+A.x*5.)*.2*q*.6;}`;
const island = big => { const k = kit(), g = '#8fbf5a', r = '#c98a6a';
  k.add('cone', [1, 1.5, 9], { c: r, c2: '#8c5a5a', p: [0, -.75, 0], r: [Math.PI, 0, 0] }).add('cyl', [1.02, 1, .12, 9], { c: g, p: [0, .02, 0] });
  k.add('cone', [.4, .55, 7], { c: '#a86f5a', p: [.55, -.4, .3], r: [Math.PI, 0, 0] });
  if (big) { k.add('cyl', [.1, .15, .5, 8], { c: '#fff6e6', p: [.2, .3, 0] }).add('cone', [.16, .16, 8], { c: '#e8402a', p: [.2, .62, 0] }); for (let i = 0; i < 4; i++) k.add('box', [.05, .42, .01], { c: '#fffaf0', p: [.2 + Math.sin(i * TAU / 4) * .22, .5 + Math.cos(i * TAU / 4) * .22, .15], r: [0, 0, -i * TAU / 4] }); }
  for (const [x, z, s] of [[-.4, .3, .2], [-.55, -.1, .15], [.0, -.5, .18], [-.2, .55, .12]]) k.add('ico', [s, 0], { c: '#5f9e54', p: [x, .06 + s, z] });
  return k.build(); };

export default {
  weather: { color: '#fffaf0', size: .07, n: 420, alpha: .8, shape: 1 },
  mote: { color: '#ffd23e' },
  deco: { body: `
    float dn=smoothstep(.12,.6,-d.y); vec2 q=rot(.5)*plane(d,mix(1500.,420.,clamp(uT/30.,0.,1.)))*.0075; vec3 pc=parcels(q); float h=pc.x;
    vec3 fld=mix(vec3(.62,.76,.38),vec3(.99,.83,.50),h); fld=mix(fld,vec3(.95,.60,.48),step(.84,h)); vec2 fr2=rot(pc.z*3.)*q; fld*=.95+.05*step(.5,fract(fr2.x*(5.+floor(pc.z*5.)))); fld*=mix(.80,1.,smoothstep(.0,.07,pc.y));
    float rv=abs(q.x-2.*sin(q.y*.35)-1.);fld=mix(vec3(.55,.80,.86),fld,smoothstep(.12,.17,rv));
    c=mix(c,mix(fld,skyBase(d),.18),dn*.94);
    float z;ZOOM(z,fbm,.045) c=mix(c,vec3(1.,.965,.92),smoothstep(.52,.78,z)*.7*smoothstep(-.02,.25,-d.y));
    float s=max(dot(d,normalize(vec3(.45,.12,-.9))),0.); c+=vec3(1.,.72,.4)*(smoothstep(.9945,.9955,s)*.5+pow(s,40.)*.22+pow(s,6.)*.12);` },
  folk: () => [{ tempo: .6, vr: .72, hw: .1 }, { tempo: .5, vr: .72, hw: .09 }, { tempo: .5 }, { tempo: .55, sway: 5 }, { tempo: .4 }, { tempo: .3 }, { tempo: .5, sway: 8 }, { tempo: .15, xp: 50 }].map((o, i) => ({ sway: 2, ...o })),
  folkMat: { flat: true, local: FLAP(9, .75) },
  dress(e, w, m) { const c = ['#fffaf0', '#ffe3d6', '#fff3b8', '#d8ecd2', '#ffffff', '#ffc93c', '#ffd7e4', '#ff8a70'][e.idx]; const o = mesh(crane(c, ['#e8402a', '#2c5f8a', '#e8402a', '#2c5f8a', '#fffaf0', '#fff6d8', '#8a3a7a', '#fff'][e.idx]).build(), m); const s = e.idx === 7 ? 3.4 : e.idx === 2 ? 1.5 : 2.2; o.scale.setScalar(s*1.35);
    e.show = (g, dt) => { o.position.set(e.at.x, e.at.y + (e.state === 1 ? e.joy * e.joy * 9 : 0), e.at.z); o.rotation.set(.25, e.phase + g.T * .5 + (e.state === 1 ? e.joy * 2 : 0), Math.sin(g.T * 2 + e.phase) * .2); }; return o; },
  build(w) {
    const r = w.rng, puff = puffMat(w.env, { edge: .55, alpha: .95, bright: .16, wisp: 1.6 });
    w.scatter(puffGeo(), puff, w.n(250), o => { const inn = r() < .12; [o.x, o.z] = inn ? w.polar(8, 32) : w.polar(38, 210); o.y = w.y(); o.s = inn ? r.r(5, 9) : r.r(14, 40); o.c = r.pick(['#ffffff', '#fff2e2', '#ffe0cf']); o.a = [r(), 0, 0, 0]; }, { order: 2, margin: 20 });
    const km = w.mat({ flat: true, local: TAIL + `p.xy=rot(sin(uT*1.7+A.x*20.)*.25)*p.xy;p.z+=sin(uT*2.3+A.x*30.)*.6;` });
    w.scatter(kiteGeo(), km, w.n(420), o => { [o.x, o.z] = w.polar(r() < .25 ? 14 : 34, 130); o.y = w.y(); o.s = r.r(1.4, 4.2); o.ry = r.r(-.8, .8); o.rx = r.r(-.9, -.2); o.c = r.pick(pick4); o.a = [r(), 0, 0, 0]; });
    w.scatter(kit().add('box', [.05, 1, .05], { c: '#fff' }).build(), w.mat({}), w.n(230), o => { [o.x, o.z] = w.polar(24, 120); o.y = w.y(); const L = r.r(60, 170); o.s = [r.r(1, 2), L, r.r(1, 2)]; o.rx = r.r(-.16, .16); o.rz = r.r(-.16, .16); o.c = r.pick(['#fff6e8', '#e8402a', '#fff6e8']); }, { margin: 90 });
    const im = w.mat({ flat: true }); const place = big => o => { const rr = r.r(5, 15); [o.x, o.z] = w.polar(48, 170); o.y = w.y(); o.s = [rr, rr * r.r(.8, 1.3), rr]; o.ry = r.r(0, TAU); };
    w.scatter(island(1), im, w.n(48), place(1)); w.scatter(island(0), im, w.n(40), place(0));
    w.scatter(island(1), im, w.n(9), (o, i) => { const [x, z] = w.polar(8, 24), y = -w.len * (i + 1.0) / (w.n(9) + 1); const b = w.disc(x, y, z, 5.6, 'an island'); if (!b) return false; o.x = x; o.z = z; o.y = y; o.s = 5.5; o.ry = r.r(0, TAU); });
  },
  sovereign(w) {
    const g = new T.Group(), r = w.rng, km = w.mat({ flat: true, local: TAIL + `p.z+=sin(uReal*1.4+A.x*30.)*.35;` });
    const cloak = new T.Group(); g.add(cloak); const n = 430;
    const old = w.group; w.group = cloak;
    w.scatter(kiteGeo(), km, n, (o, i) => { const t = Math.pow((i + .5) / n, .62), a = i * 2.39996, rad = 9 + t * 62 + Math.sin(a * 3) * 3; o.x = Math.cos(a) * rad; o.z = Math.sin(a) * rad * .7; o.y = 24 - t * 150; o.ry = Math.PI / 2 - a; o.rx = -.32; o.s = 5 + t * 5; const u = (t * 9 | 0) % 3; o.c = u === 0 ? '#e8402a' : u === 1 ? '#fffaf0' : r() < .5 ? '#f7b733' : '#e8402a'; o.a = [r(), 0, 0, 0]; }, { chunk: 1e6, margin: 40 });
    w.group = old; const m = w.mat({});
    const face = mesh(mask('#fffaf2').build(), m, [0, 44, 6]); face.scale.setScalar(19); g.add(face);
    const crown = kit(); for (let i = 0; i < 17; i++) { const a = (i / 16 - .5) * 2.6; crown.add('box', [.35, 34 + 10 * Math.cos(a), .35], { c: i % 3 ? '#fff6e8' : '#e8402a', p: [Math.sin(a) * 30, 62 + Math.cos(a) * 18, 0], r: [0, 0, -a] }); } g.add(mesh(crown.build(), m));
    const hs = [-1, 1].map(s => { const h = mesh(hand('#fffaf2', .3, undefined, -s).build(), m); h.scale.setScalar(11); h.position.set(s * 62, 6, 42); h.rotation.set(-.5, s * .3, s * .5 + Math.PI * .92); g.add(h); return h; });
    const st = kit(); for (const s of [-1, 1]) for (let i = 0; i < 5; i++) st.add('box', [.18, 170, .18], { c: '#e8402a', p: [s * (54 + i * 5), -92, 46], r: [0, 0, s * (i - 2) * .05] }); g.add(mesh(st.build(), m));
    return { group: g, look: [0, 12, -120], at: [0, 0, -120], init: g.children.forEach(c => c.position.z -= 120), update(q) { const t = performance.now() / 1000; face.rotation.set(.18, Math.sin(t * .3) * .12, Math.sin(t * .4) * .05); hs.forEach((h, i) => h.position.y = 6 + Math.sin(t * .6 + i * 2) * 4); } };
  },
};
