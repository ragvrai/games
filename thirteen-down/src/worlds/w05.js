// V. The Unsent Library. Shelves without a floor to stand on.
import { kit, mesh, TAU, T, U } from '../kit.js';
import { hand, FLAP } from '../models.js';

let atlas = null;
function drawGlyphs(c) {
  const x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, 768, 768); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = 'italic 700 104px Newsreader, Georgia, serif';
  for (let i = 0; i < 26; i++) x.fillText(String.fromCharCode(65 + i), (i % 6) * 128 + 64, Math.floor(i / 6) * 128 + 70);
}
function glyphs() {                                         // A to Z, drawn once
  if (atlas || typeof document === 'undefined') return atlas; const c = document.createElement('canvas'); c.width = c.height = 768; drawGlyphs(c); atlas = new T.CanvasTexture(c); atlas.flipY = false;
  document.fonts?.ready?.then(() => { drawGlyphs(c); atlas.needsUpdate = true; });
  return atlas;
}
const book = (open, cover = '#ffffff') => { const k = kit(), pg = '#f6e7c8'; for (const s of [-1, 1]) { k.add('box', [1.5, .08, 2.1], { c: cover, p: [s * .8, -.06, 0] }).add('box', [1.4, .2, 1.95], { c: pg, c2: '#fff6e0', p: [s * .74, .08, 0] }); for (let i = 0; i < 6; i++) k.add('box', [.95, .01, .06], { c: '#8a6a50', p: [s * .76, .19, -.7 + i * .26] }); } return k; };
const SPINES = { local: `
#ifdef USE_INSTANCING
vC=aCol*iCol;
#endif
`, decl: 'varying float vZz;', color: `
  { vec3 an=abs(cross(dFdx(vP),dFdy(vP))); if(an.z>an.x&&an.z>an.y){ vec2 q=vec2(vP.x*vA.z,vP.y*vA.w); float rh=4.4; float row=floor(q.y/rh), fy=fract(q.y/rh); float bw=.72; float x=q.x+h11(row+vA.x*40.)*9.; float id=floor(x/bw), fx=fract(x/bw); float h=h21(vec2(id,row+vA.x*90.)); float tall=.62+.26*h;
    vec3 bc=h<.25?vec3(.62,.14,.13):h<.45?vec3(.16,.30,.27):h<.6?vec3(.80,.58,.28):h<.78?vec3(.35,.10,.14):h<.9?vec3(.88,.78,.60):vec3(.16,.18,.32);
    float in_=step(.1,fy)*step(fy,.1+tall*.86); float gap=step(.06,fx); float band=step(.72,fract(fy*3.+h))*.5; bc=mix(bc,vec3(.95,.78,.42),band*step(.3,h)); bc*=.62+.5*sin(fx*3.14159); float miss=step(.955,h21(vec2(id,row)+3.));
    float lodf=clamp(1.4-dist*.007,0.,1.); col=mix(vec3(.30,.12,.09),mix(vec3(.07,.02,.02),bc,in_*gap*(1.-miss)),step(.09,fy)); col=mix(vec3(.30,.12,.09),col,.35+.65*lodf); glow=.0; } else col=vec3(.34,.13,.09); }` };

export default {
  weather: { color: '#ffe9c4', size: .16, n: 210, alpha: .9, shape: 1 }, mote: { color: '#7dffb0' },
  deco: { body: `
    vec2 g=d.xz/max(-d.y,.1); float dn=smoothstep(.1,.8,-d.y); float a=atan(g.y,g.x); float r=length(g); float depth=1./max(r,.02);
    float rings=smoothstep(.82,.95,fract(depth*1.2+uT*.55)); float seg=step(.08,fract(a/6.28318*10.)); c=mix(c,vec3(.36,.12,.09),rings*dn*.5*smoothstep(3.,.4,depth)*seg);
    c+=vec3(1.,.62,.28)*exp(-r*r*5.)*.75*step(d.y,0.); float z;ZOOM(z,fbm,.05) c+=vec3(.5,.18,.08)*smoothstep(.55,.9,z)*.35;` },
  folk: () => [{ kind: 'spell' }, { tempo: .3, vr: .75, sway: 3 }, { kind: 'spell' }, { tempo: .25, vr: .7, sway: 4 }, { kind: 'spell' }, { tempo: .16, sway: 3 }, { kind: 'spell' }, { tempo: .06, sway: 4, xp: 60 }],
  folkMat: { local: FLAP(6, .55, .05) },
  dress(e, w, m) {
    if (e.kind !== 'spell') { const s = [0, 3.2, 0, 4.6, 0, 2.4, 0, 6][e.idx], k = book(1, ['', '#3f8a63', '', '#2f5d8a', '', '#c9402a', '', '#8a5a2a'][e.idx]); if (e.idx === 3) k.add('disc', [.5, 20], { c: '#6fa8a0', p: [.75, .2, 0], r: [-Math.PI / 2, 0, 0] }); const o = mesh(k.build(), m); o.scale.set(s, s, e.idx === 5 ? s * 1.6 : s); e.show = g => { o.position.set(e.at.x, e.at.y + (e.state === 1 ? e.joy * e.joy * 8 : 0), e.at.z); o.rotation.set(.45, e.phase + g.T * .3, Math.sin(g.T) * .2); }; return o; }
    const g = new T.Group(), tex = glyphs(), card = kit().add('box', [1, .06, 1.3], { c: '#fff2d2' }).add('box', [1.12, .04, 1.42], { c: '#7dffb0', g: .55, p: [0, -.04, 0] }).build();
    for (const s of e.steps) for (const c of s.cards) { const u = { tG: { value: tex }, uCh: { value: c.ch.charCodeAt(0) - 65 }, uHit: { value: 0 } }; const cm = w.mat({ uniforms: u, decl: 'uniform sampler2D tG;uniform float uCh,uHit;', color: `if(vP.y>.0){vec2 q=vec2(vP.x,vP.z)/vec2(.95)+.5; vec2 id=vec2(mod(uCh,6.),floor(uCh/6.)); if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){float ink=texture2D(tG,(id+q)/6.).r; col=mix(col,vec3(.36,.07,.09),smoothstep(.35,.6,ink)); glow=uHit>0.?.9*(1.-ink):.22*(1.-ink);} } if(uHit>0.&&vP.y<=0.)glow=1.; if(uHit<0.){col*=.35;glow=0.;}` }); const o = mesh(card, cm); o.scale.setScalar(6.4); g.add(o); c.o = o; c.u = u; }
    e.show = q => { e.steps.forEach((s, i) => s.cards.forEach((c, j) => { c.o.visible = Math.abs(c.y - q.pos.y) < 230; c.u.uHit.value = c.hit; c.o.position.set(c.x, c.y + (c.hit > 0 ? 6 : 0), c.z); c.o.rotation.set(.34 + Math.sin(q.T * 2 + j) * .08, Math.sin(q.T * 1.3 + i + j * 2) * .12, Math.sin(q.T * 1.7 + j) * .08); })); }; return g;
  },
  build(w) {
    const r = w.rng, sm = w.mat(SPINES), box = kit().add('box', [1, 1, 1], { c: '#fff' }).build(), plain = w.mat({}), wood = '#6a2f1f';
    const H = 52, rows = Math.ceil((w.len + 330) / H); for (const [R0, sides, wd] of [[47, 10, 27], [96, 14, 40]]) w.scatter(box, sm, rows * sides, (o, i) => { const k = i % sides, y = Math.floor(i / sides), a = k / sides * TAU + (R0 > 50 ? .2 : 0), rr = R0 + r.r(-1.5, 5); if (r() < (R0 > 50 ? .2 : .26)) return false; o.x = Math.cos(a) * rr; o.z = Math.sin(a) * rr; o.y = 70 - y * H + r.r(-6, 6); o.s = [wd, H * r.r(.7, 1), 5]; o.ry = Math.atan2(-Math.cos(a), -Math.sin(a)); o.a = [r(), 0, o.s[0], o.s[1]]; }, { margin: 40 });
    // ladders, lamps
    const lad = kit(); for (const s of [-1, 1]) lad.add('box', [.16, 24, .16], { c: '#d9a45a', p: [s, 0, 0] }); for (let i = 0; i < 15; i++) lad.add('box', [2, .13, .13], { c: '#d9a45a', p: [0, -11 + i * 1.6, 0] });
    w.scatter(lad.build(), plain, w.n(70), o => { const a = r.r(0, TAU), rr = r.r(38, 43); o.x = Math.cos(a) * rr; o.z = Math.sin(a) * rr; o.y = w.y(); o.ry = Math.atan2(-Math.cos(a), -Math.sin(a)); o.rx = r.r(-.15, .15); o.s = r.r(.9, 1.6); }, { margin: 24 });
    const lamp = kit().add('dome', [1, 18, 8], { c: '#2fae72', g: .55, s: [1.35, .75, .8] }).add('sph', [.42, 10, 8], { c: '#fff0b8', g: 1, p: [0, -.05, 0] }).add('cyl', [.07, .07, 2, 6], { c: '#d9a45a', p: [0, -1, 0] }).add('cyl', [.6, .7, .16, 16], { c: '#d9a45a', p: [0, -2, 0] }).build();
    w.scatter(lamp, plain, w.n(120), o => { const a = r.r(0, TAU), rr = r.r(33, 42); o.x = Math.cos(a) * rr; o.z = Math.sin(a) * rr; o.y = w.y(); o.s = r.r(1.2, 2.4); o.rz = r.r(-.3, .3); });
    w.scatter(book(1).build(), w.mat({ local: FLAP(7, .75, .05) + `p.y+=sin(uT*7.+A.x*6.28)*-.25;` }), w.n(360), o => { [o.x, o.z] = w.polar(r() < .2 ? 16 : 28, 62); o.y = w.y(); o.s = r.r(.6, 1.5); o.ry = r.r(0, TAU); o.rx = r.r(-.4, .6); o.a = [r(), 0, 0, 0]; o.c = r.pick(['#ffffff', '#ffb0a0', '#b8e0c8', '#ffe0a0']); });
    // desks and tumbled stacks in the way
    const desk = kit().add('box', [12, .7, 7], { c: wood, c2: '#8a4028' }).add('box', [12.2, .15, 7.2], { c: '#2f6a50', p: [0, .4, 0] }); for (const a of [-1, 1]) for (const b of [-1, 1]) desk.add('box', [.7, 5, .7], { c: wood, p: [a * 5.4, -2.7, b * 2.9] }); desk.add('dome', [1, 14, 7], { c: '#2fae72', g: .6, s: [1.3, .8, .8], p: [3.5, 2, 0] }).add('cyl', [.1, .1, 1.6, 6], { c: '#d9a45a', p: [3.5, 1.2, 0] }); for (let i = 0; i < 5; i++) desk.add('box', [2.4, .45, 1.7], { c: ['#a8322a', '#2f5d53', '#d9a45a', '#5a1a24', '#e8d0a0'][i], p: [-3, .7 + i * .46, 0], r: [0, i * .5, 0] }); desk.add('box', [1.6, .03, 2.1], { c: '#fff2d2', p: [.4, .5, .6], r: [0, .3, 0] });
    const N = w.n(12); w.scatter(desk.build(), plain, N, (o, i) => { const y = -w.len * (i + .8) / (N + .5), [x, z] = w.polar(5, 24), a = r.r(0, TAU); if (!w.bar(x, y, z, 6.2, 3.7, a, 'a desk')) return false; o.x = x; o.y = y; o.z = z; o.ry = a; o.rx = r.r(-.12, .12); });
  },
  sovereign(w) {
    const g = new T.Group(), m = w.mat({}), r = w.rng, Z = -118, b = new T.Group(); b.position.z = Z; g.add(b); const pg = '#f8ead0';
    const body = kit(); for (let i = 0; i < 30; i++) { const s = 26 + i * 1.7; body.add('box', [s, 4.6, s * .7], { c: ['#7a1f22', '#2f5d53', '#c98a3a', '#431019', '#d8c09a'][i % 5], p: [r.r(-2, 2), -26 - i * 4.7, 0], r: [0, r.r(-.35, .35), 0] }).add('box', [s * .96, 3.4, s * .7 + .6], { c: pg, p: [r.r(-1, 1) + .8, -26 - i * 4.7, 0], r: [0, r.r(-.3, .3), 0] }); } b.add(mesh(body.build(), m));
    const half = [-1, 1].map(s => { const k = kit().add('box', [40, 58, 2.4], { c: '#7a1f22', p: [s * 20, 0, -3] }); for (let i = 0; i < 5; i++) k.add('box', [38 - i * .8, 55 - i, 1.1], { c: i % 2 ? '#e8d4ac' : pg, p: [s * (19 - i * .3), 0, -1.4 + i * 1.05] }); for (let i = 0; i < 9; i++) k.add('box', [r.r(18, 30), .7, .3], { c: '#6a3a34', p: [s * 20, (i < 3 ? 23 - i * 3.6 : -1 - i * 3), 3.9] }); const h = new T.Group(); h.add(mesh(k.build(), m)); h.position.y = 22; b.add(h); return h; });
    const eye = new T.Group(); eye.position.set(0, 27, 7); eye.add(mesh(kit().add('sph', [11, 28, 20], { c: '#fffaf0', s: [1.25, .85, .6] }).add('torus', [11.4, 1, 8, 40], { c: '#7a1f22', s: [1.25, .85, 1] }).build(), m)); const iris = mesh(kit().add('cyl', [5.2, 5.2, .6, 32], { c: '#3fdc8f', g: .75, r: [Math.PI / 2, 0, 0] }).add('cyl', [2.3, 2.3, .9, 24], { c: '#1a0509', r: [Math.PI / 2, 0, 0] }).add('sph', [.8, 8, 8], { c: '#fff', g: 1, p: [1.6, 1.8, .6] }).build(), m, [0, 0, 6.8]); eye.add(iris); b.add(eye);
    b.add(mesh(kit().add('tube', [[[0, -6, 4], [2, -30, 10], [-6, -60, 14], [4, -96, 10]], 1.6, 30, 4], { c: '#3fdc8f', g: .35, s: [1, 1, .3] }).build(), m));
    const hs = [-1, 1].map(s => { const q = new T.Group(); const h = mesh(hand('#f1d9b8', .55, undefined, -s).build(), m); h.scale.setScalar(9.5); q.add(h); if (s > 0) q.add(mesh(kit().add('cyl', [.4, .2, 40, 6], { c: pg, p: [0, 14, 8], r: [.3, 0, -.5] }).add('poly', [[[0, 0], [5, 8], [6, 24], [1, 32], [-3, 22], [-3, 8]], .4], { c: '#fff', p: [9, 20, 12], r: [.3, 0, -.5] }).build(), m)); q.position.set(s * 60, -6, 30); q.rotation.set(-.5, -s * .5, -s * .2); b.add(q); return q; });
    return { group: g, look: [0, 16, Z], update() { const t = U.uReal.value; half.forEach((h, i) => h.rotation.y = (i ? -1 : 1) * (.42 + Math.sin(t * .6) * .07)); iris.position.x = Math.sin(t * .5) * 2.4 - 1.2; iris.position.y = Math.sin(t * .37) * 1.2; eye.scale.y = Math.sin(t * .8) > .985 ? .12 : 1; hs.forEach((h, i) => h.position.y = -6 + Math.sin(t * .7 + i * 1.6) * 4); } };
  },
};
