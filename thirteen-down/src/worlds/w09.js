// IX. Obverse. White, and full of you.
import { kit, mesh, TAU, T } from '../kit.js';
import { bodyParts, rig, pose } from '../diver.js';

const IRID = `c=mix(c,.55+.45*cos(6.28318*(dot(N,V)*1.1+vW.y*.01+vec3(0.,.33,.67))),(.18+.7*fr)*IK);`;
const iris = (k = 1) => IRID.replace('IK', k.toFixed(2));
const MIRROR = `vec3 rd=reflect(-V,N); float bd=fbm(rd.xz*3.+rd.y*2.+vec2(uT*.05,0.)); col=mix(vec3(.72,.80,.90),vec3(1.),smoothstep(.25,.7,bd)); col=mix(col,vec3(.12,.14,.2),smoothstep(.62,.66,fract(rd.y*3.+bd))*.35);`;
export default {
  twin: true, fog: .0044,
  weather: { color: '#9fb4d0', size: .05, n: 460, alpha: .7, shape: 1 }, mote: { color: '#ff5fa8' },
  deco: { decl: `float fac(vec2 p){vec2 q=vec2(p.x+p.y*.577,p.y*1.155);vec2 i=floor(q),f=fract(q);float t=step(f.y,f.x);return h21(i*2.+t);}`, body: `
    float dn=smoothstep(-.1,.5,-d.y); float z;ZOOM(z,fac,.05) c*=mix(1.,.90+.20*z,dn); vec2 g=d.xz/max(-d.y,.1); c=mix(c,c*(.55+.55*cos(6.28318*(z*1.2+length(g)*.4+vec3(0.,.33,.67)))*.5+.5),.13*dn);
    float a=atan(d.x,d.z)*3.8197; vec2 e=abs(fract(vec2(a,d.y*6.))-.5); c*=1.-.07*smoothstep(.47,.5,max(e.x,e.y))*(1.-dn);` },
  folk: () => [{ kind: 'gate', tempo: .4, hw: .2, x: 13, z: 4 }, { tempo: .3, vr: .72 }, { kind: 'gate', tempo: .35, x: -15, z: -8 }, { tempo: .22, vr: .72, sway: 3 }, { kind: 'gate', tempo: .3, x: 12, z: -12, both: true }, { tempo: .13, vr: .72, sway: 3 }, { kind: 'gate', tempo: .25, x: -11, z: 14, both: true }, { tempo: .04, vr: .7, xp: 75 }],
  folkMat: { post: iris(.5) },
  dress(e, w, m) {
    if (e.kind === 'gate') { const g = new T.Group(), u = { uK: { value: 0 } }; g.add(mesh(kit().add('torus', [5.6, .42, 10, 48], { c: '#101522', r: [Math.PI / 2, 0, 0] }).add('torus', [6.6, .12, 6, 48], { c: '#101522', r: [Math.PI / 2, 0, 0] }).build(), w.mat({ post: iris(.6) })));
      const film = mesh(kit().add('disc', [5.4, 48], { c: '#fff', r: [-Math.PI / 2, 0, 0] }).build(), w.mat({ uniforms: u, blend: 'soft', decl: 'uniform float uK;', color: 'float rr=length(vP.xz); alpha=(.22+.3*uK)*(1.-uK*step(.98,uK)); glow=.2+uK;', post: 'c=mix(c,.55+.45*cos(6.28318*(rr*.12-uReal*.25+vn(vP.xz*.4+uReal*.2)+vec3(0.,.33,.67))),.75);' })); film.renderOrder = 3; g.add(film);
      const parts = w._parts ||= bodyParts({ suit: '#ffffff', seam: '#d0d8e4', dark: '#101522', skin: '#e8c8b8', hair: '#101522' }), f = rig(parts, m); f.root.scale.setScalar(1.55); f.root.position.set(0, 2, -6.4); f.root.rotation.y = Math.PI; g.add(f.root);
      e.show = q => { g.position.set(e.x, -e.depth, e.z); u.uK.value = e.state === 1 ? Math.min(1, e.joy) : e.progress * .8; pose(f.J, q.T, { calm: 1, spread: e.state === 1 ? .9 : .12 }); f.J.legL.rotation.x = f.J.legR.rotation.x = 1.3; f.J.shinL.rotation.x = f.J.shinR.rotation.x = -1.3; f.J.head.rotation.x = -.4; if (e.state === 1) f.root.position.y = 2 + Math.min(3, e.joy * 2); }; return g; }
    if (e.idx === 7) { const parts = w._parts || bodyParts(), f = rig(parts, m), g = new T.Group(); g.add(f.root); f.root.scale.setScalar(3); e.show = q => { g.position.set(e.at.x, e.at.y, e.at.z); g.rotation.set(-1.2, q.T * .4, 0); pose(f.J, q.T, { calm: 1 }); }; return g; }
    const k = kit(), hs = e.idx === 5; k.add('torus', [1.5, .2, 10, 36], { c: hs ? '#d9a441' : '#101522', s: [1, 1.35, 1] }).add('disc', [1.46, 40], { c: '#eaf2fa', s: [1, 1.35, 1] }); if (hs) k.add('cyl', [.18, .24, 2.6, 10], { c: '#d9a441', p: [0, -3.3, 0] }); for (let i = 0; i < 10; i++) { const a = i * TAU / 10; k.add('sph', [.24, 8, 6], { c: hs ? '#d9a441' : '#101522', p: [Math.cos(a) * 1.68, Math.sin(a) * 2.25, 0] }); } if (e.idx === 3) k.add('tube', [[[-.9, 1.6, .04], [-.1, .4, .04], [.3, .2, .04], [.9, -1.3, .04]], .04, 10, 4], { c: '#101522' });
    const mm = m; mm.fragmentShader = mm.fragmentShader.replace('  #ifdef PHASE', `  if(length(vP.xy/vec2(1.,1.35))<1.32&&abs(vP.z)<.03){${MIRROR}}\n  #ifdef PHASE`); const o = mesh(k.build(), mm); o.scale.setScalar(2.5); e.show = q => { o.position.set(e.at.x, e.at.y, e.at.z); o.rotation.set(-.9 + Math.sin(q.T) * .2, Math.sin(q.T * .7 + e.phase) * .6, 0); }; return o;
  },
  build(w) {
    const r = w.rng, sh = w.mat({ flat: true, post: iris(1) });
    const shard = kit().add('oct', [1], { c: '#ffffff', s: [.42, 1.6, .42] }).add('oct', [1], { c: '#eef4fa', s: [.24, .9, .24], p: [.4, -.4, .1], r: [0, 0, -.3] }).build();
    w.scatter(shard, sh, w.n(260), o => { [o.x, o.z] = w.polar(36, 150); o.y = w.y(); o.s = r.r(3, 20); o.rx = r.r(-.5, .5); o.rz = r.r(-.5, .5); o.ry = r.r(0, TAU); o.c = r.pick(['#ffffff', '#dfe8f2', '#f6e8f0', '#cfdcea']); }, { margin: 30 });
    w.scatter(kit().add('oct', [1], { c: '#fff', s: [.5, 1, .5] }).build(), sh, w.n(420), o => { [o.x, o.z] = w.polar(8, 70); o.y = w.y(); o.s = r.r(.2, 1); o.rx = r.r(0, 3); o.ry = r.r(0, 3); });
    // tall standing mirrors
    const mr = kit().add('box', [1, 1, .06], { c: '#eaf2fa' }).add('box', [1.08, .05, .12], { c: '#101522', p: [0, .5, 0] }).add('box', [1.08, .05, .12], { c: '#101522', p: [0, -.5, 0] }).add('box', [.07, 1.04, .12], { c: '#101522', p: [.52, 0, 0] }).add('box', [.07, 1.04, .12], { c: '#101522', p: [-.52, 0, 0] }).build();
    const mm = w.mat({ color: `if(vC.g>.5){${MIRROR}}`, post: iris(.35) }); w.scatter(mr, mm, w.n(90), o => { const [x, z, a] = w.polar(38, 90); o.x = x; o.z = z; o.y = w.y(); const s = r.r(6, 18); o.s = [s * .62, s, 6]; o.ry = Math.atan2(-Math.cos(a), -Math.sin(a)) + r.r(-.5, .5); o.rx = r.r(-.35, .35); }, { margin: 16 });
    // panes lying flat, with their reflections. Never quite symmetrical.
    const N = w.n(12); w.scatter(kit().add('box', [1, .08, 1], { c: '#eaf2fa' }).add('box', [1.06, .2, .07], { c: '#101522', p: [0, 0, .5] }).add('box', [1.06, .2, .07], { c: '#101522', p: [0, 0, -.5] }).add('box', [.07, .2, 1], { c: '#101522', p: [.5, 0, 0] }).add('box', [.07, .2, 1], { c: '#101522', p: [-.5, 0, 0] }).build(), mm, N, (o, i) => { const y = -w.len * (i + .62) / (N + .2), a = r.r(0, TAU), [x, z] = w.polar(7, 24), h = r.r(4.5, 6.5); if (!w.bar(x, y, z, h, h, a, 'a mirror')) return false; o.x = x; o.y = y; o.z = z; o.ry = a; o.s = [h * 2, 5, h * 2]; });
    const thin = kit().add('box', [.07, 1, .07], { c: '#101522' }).build(); w.scatter(thin, w.mat({}), w.n(90), o => { [o.x, o.z] = w.polar(33, 110); o.y = w.y(); o.s = [1, r.r(60, 200), 1]; }, { margin: 100 });
  },
  sovereign(w) {
    const g = new T.Group(), Z = -112, parts = bodyParts({ suit: '#ffffff', seam: '#ff5fa8', dark: '#101522', skin: '#f2dcd4', hair: '#1c2233' }), m = w.mat({ post: iris(1.1) }), f = rig(parts, m); f.root.scale.setScalar(46); f.root.position.set(0, -14, Z); f.root.rotation.y = Math.PI; g.add(f.root);
    const rg = mesh(kit().add('torus', [74, 1.2, 10, 120], { c: '#101522' }).add('torus', [80, .4, 8, 120], { c: '#101522' }).build(), m, [0, 6, Z - 24]); g.add(rg);
    const sc = kit(); for (let i = 0; i < 40; i++) { const t = i / 40; sc.add('box', [7, 5.2, .5], { c: i % 8 < 4 ? '#ff5fa8' : '#ffffff', p: [14 + Math.sin(t * 5) * 14 + t * 26, 14 + t * 90, Z + 6 + Math.cos(t * 4) * 6], r: [0, t * 3, -.35 + Math.cos(t * 5) * .4] }); } g.add(mesh(sc.build(), m));
    return { group: g, look: [0, 8, Z], update(q) { const t = performance.now() / 1000; pose(f.J, t, { calm: 1, spread: 1.05 + Math.sin(t * .6) * .1 }); f.J.head.rotation.set(-.05, Math.sin(t * .35) * .16, 0); f.root.rotation.z = Math.sin(t * .4) * .06; rg.rotation.z = t * .05; } };
  },
};
