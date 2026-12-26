// What all thirteen worlds have in common. Each world file fills one of these in.
import { T, U, TAU, kit, mat, mesh, scatter, makeEnv, hex, one } from './kit.js';
import { rng, V as FALL, FALL_SECONDS, clamp, smooth } from './time.js';
import { LORE } from './lore.js';
import { KINDS, Meet } from './meet.js';
import { WORLDS_BUILD } from './worlds/index.js';

export class World {
  constructor(i, { short = false, first = false, met = {}, mix = -1, wild = false, deep = 0, home = -1, pace = 1, oaths = [], seed = (Math.random() * 1e9) | 0 } = {}) {
    this.i = i; this.lore = LORE[i]; this.short = short; this.first = first; this.met = met; this.mix = mix; this.wild = wild; this.thin = mix >= 0 ? .62 : 1; this.rng = rng(seed);
    this.dur = short ? FALL_SECONDS / 13 : FALL_SECONDS / pace; this.V = short ? 110 : FALL * pace; this.len = this.dur * this.V;
    this.group = this.root = new T.Group(); this.motes = []; this.obs = []; this.encs = []; this.ticks = []; this.env = makeEnv(this.lore);
    this.weather = { color: '#ffffff', size: .05, n: 500, alpha: .6, fall: 0, glow: 0, shape: 0 };
    const def = this.def = WORLDS_BUILD[i]; this.sovT = short || !def.sovereign ? 0 : this.dur * .865;   // nobody rules Home
    this.placeFolk(def); this.flipT = this.short ? 1e9 : this.encs[4].Te - 1.26; def.build(this); if (mix >= 0) this.collide(mix);
    if (!short && i < 12) { this.tear(); this.hang(); } if (deep && deep < 8) { let to; do to = this.rng.i(12); while (to === i || to === home); const [x, z] = this.polar(0, Math.min(15, 1 + deep * 2.4)); this.rift = { to, x, z, r: Math.max(3.8, 7.2 - deep * .5), y: -206, used: false }; } if (i === 12 && !short) this.gather(oaths); this.turn = null;
    // down is a habit, not a law. Obverse is confusing enough already
    if (!short && i > 0 && i < 12 && i !== 8) { const T0 = this.dur * this.rng.r(.2, .5); this.turn = { T0, T1: T0 + this.dur * this.rng.r(.16, .26), a: this.rng.pick([Math.PI, Math.PI, Math.PI / 2, -Math.PI / 2]) }; }
    this.sov = null; if (def.sovereign && !short) { const s = this.sov = def.sovereign(this) || null; if (s) { s.group.position.set(0, -this.len * .865, 0); this.group.add(s.group); } }
    this.encs.forEach(e => this.dressFolk(e)); this.trails(def.mote || {});
    this.obs.sort((a, b) => b.y - a.y);
  }
  // Another world's furniture falls into this one, under this one's light. Its sovereign drifts past, lost.
  collide(j) {
    const def = WORLDS_BUILD[j]; def.build(this); if (!def.sovereign) return; const s = def.sovereign(this); s.group.position.set(0, -this.len * .43, 6); this.group.add(s.group); s.group.rotation.z = .16; this.tick((g, dt) => { const near = Math.abs(s.group.position.y - g.pos.y) < 620; s.group.visible = near; if (near) s.update?.(g, dt); });
  }
  // Every sovereign who knows your name has come to see you land. The ones you serve stand at the front.
  gather(oaths) {
    const known = [...Array(12).keys()].filter(j => (this.met[j] || []).filter(Boolean).length >= 3).sort((a, b) => oaths.includes(b) - oaths.includes(a)); this.court = known;
    known.forEach((j, n) => { const s = WORLDS_BUILD[j].sovereign(this), th = (n % 2 ? 1 : -1) * Math.ceil(n / 2) * .36 + (n ? .12 : .3), d = 190; s.group.rotation.y = th; s.group.position.set(-Math.sin(th) * d, -this.len + 176, -Math.cos(th) * d); s.group.scale.setScalar(1.6); s.group.traverse(o => { if (o.material?.uniforms?.uSov) o.material.uniforms.uSov.value = .4; }); this.group.add(s.group); this.tick((g, dt) => { const near = this.len + g.pos.y < 900; s.group.visible = near; if (near) s.update?.(g, dt); }); });
  }
  // A rift: a hole with somewhere else in it, set between two meetings.
  tear() {
    const r = this.rng, k = 1 + r.i(5), a = this.encs[k], b = this.encs[k + 1]; let to; do to = r.i(12); while (to === this.i || to === this.i + 1 || to === this.mix); const [x, z] = this.polar(9, 17); this.rift = { to, x, z, r: 6.5, y: -(a.depth + b.depth) / 2 - (a.above > 40 ? 34 : 0), used: false };
    const q = this.rift; this.obs = this.obs.filter(o => o.y < q.y - 25 || o.y > q.y + 45 || o.test(q.x, q.z, -o.y / this.V) > 9);
  }
  // Loop doors: into the lower one, out of the upper one, and past yourself on the way.
  hang() {
    const r = this.rng, lo = this.encs[6], hi = this.encs[7], y = -(lo.depth + (lo.above > 40 ? lo.above : 0) * .5 + hi.depth) / 2, [x, z] = this.polar(8, 16), a = Math.atan2(z, x) + 2.2 + r(); this.loop = { x, z, y, r: 6.2, left: 3, up: 2.5, ex: Math.cos(a) * 9, ez: Math.sin(a) * 9, ey: y + 2.5 * this.V };
    if (Math.abs(this.loop.y - this.rift.y) < 60) { this.loop = null; return; } const q = this.loop; this.obs = this.obs.filter(o => { const T = -o.y / this.V; return !(o.y > q.y - 20 && o.y < q.y + 45 && o.test(q.x, q.z, T) < 9) && !(o.y > q.ey - 60 && o.y < q.ey + 10 && o.test(q.ex, q.ez, T) < 9); });
  }
  // ---- numbers scaled to how deep this world is ----
  n(k) { return Math.max(1, Math.round(k * this.thin * (this.len + 260) / 2060)); }
  y(a = 30, b = 230) { return a - this.rng() * (this.len + a + b); }
  polar(r0, r1, a = this.rng() * TAU) { const r = Math.sqrt(this.rng.r(r0 * r0, r1 * r1)); return [Math.cos(a) * r, Math.sin(a) * r, a, r]; }
  mat(o) { return mat(this.env, o); }
  scatter(geo, m, n, fn, o) {                  // scenery keeps off the stage in front of the sovereign
    const main = this.group === this.root, sy = -this.len * .865, open = this.short || !main;
    return scatter(this.group, geo, m, n, open ? fn : (q, i) => { if (fn(q, i) === false) return false; const h = Array.isArray(q.s) ? q.s[1] * .5 : 0; if (Math.abs(q.y - sy) < 150 + h && q.z < -8 && q.z > -240 && Math.abs(q.x) < 100) return false; }, o); }
  add(...o) { this.group.add(...o); return o[0]; }
  tick(f) { this.ticks.push(f); }
  // keep the way clear at the very start, the very end, and around the audience
  clear(y) { const d = -y; return d < this.len * .05 + 14 || d > this.len * .82; }
  // no obstacle may sit where you have to be to meet somebody
  // things that move bring a path(T), so they are judged by where they will be, not where they start
  fair(o, path) {
    const T = -o.y / this.V; if (path) { o.path = path; Object.assign(o, path(T)); } for (const e of this.encs) { if (e.vr) { if (Math.abs(T - e.Te) > e.win * 1.2) continue; const p = e.place(T, {}); if (o.test(p.x, p.z, T) < 4.5) return null; }
      else for (const q of e.steps ? e.steps.map(s => s.right) : e.items || (e.first ? [e.first, e.match] : [e.goal ? { ...e.goal, y: e.at.y } : e.at])) if (o.y > q.y - 6 && o.y < q.y + 34 && o.test(q.x, q.z, T) < 4.5) return null; }
    this.obs.push(o); return o;
  }
  disc(x, y, z, r, why, path) { if (this.clear(y)) return null; const o = { x, y, z, r, why, test: (px, pz) => Math.hypot(px - o.x, pz - o.z) - o.r }; return this.fair(o, path); }
  bar(x, y, z, hx, hz, rot, why, path) { if (this.clear(y)) return null; const o = { x, y, z, rot, why, test: (px, pz) => { const c = Math.cos(o.rot), s = Math.sin(o.rot), dx = px - o.x, dz = pz - o.z, u = Math.abs(dx * c - dz * s) - hx, v = Math.abs(dx * s + dz * c) - hz; return u < 0 && v < 0 ? Math.max(u, v) : Math.hypot(Math.max(u, 0), Math.max(v, 0)); } }; return this.fair(o, path); }
  plate(y, test, why) { if (this.clear(y)) return null; const o = { x: 0, y, z: 0, test, why }; this.obs.push(o); return o; }
  // is this spot free of other obstacles and people?
  free(y, gap) { return !this.obs.some(o => Math.abs(o.y - y) < gap); }

  placeFolk(def) {
    const list = [...def.folk(this), { kind: 'duet', x: 0, z: 0 }], r = this.rng;
    if (this.short) { if (this.first) return; const s = { ...list[1], kind: 'meet' }; this.encs.push(new Meet(this, { ...s, idx: 1, depth: this.len * .55, vr: .86, need: .7, x: r.r(-9, 9), z: r.r(-9, 9), name: this.lore.folk[1][0], line: this.lore.folk[1][1] })); return; }
    const a = this.len * .105, b = this.len * .77, gap = (b - a) / list.length;
    list.forEach((s, i) => { const [x, z] = this.polar(5, 17); const K = KINDS[s.kind || 'meet'];
      const e = new K(this, { x, z, phase: r.r(0, TAU), idx: i, depth: a + gap * (i + .5), name: this.lore.folk[i][0], line: this.lore.folk[i][1], word: this.lore.words?.[i], ...s }); this.encs.push(e); });
  }
  dressFolk(e) {
    const m = e.mat = mat(this.env, { phase: true, ...(this.def.folkMat || {}) }); e.ph = m.uniforms.uPh; e.solid = m.uniforms.uSolid;
    const o = e.kind === 'duet' ? dressDuet(e, this) : this.def.dress(e, this, m); if (o) { e.obj = o; this.group.add(o); }
  }
  trails(o) {
    const r = this.rng, col = o.color || this.lore.accent; const step = this.short ? 11 : 7.5, stops = [{ x: 0, z: 0, d: this.short ? 20 : 40 }];
    for (const e of this.encs) stops.push({ x: e.at.x * .9, z: e.at.z * .9, d: e.depth });
    stops.push({ x: r.r(-14, 14), z: r.r(-14, 14), d: this.len - 30 });
    for (let k = 0; k < stops.length - 1; k++) { const A = stops[k], B = stops[k + 1], n = Math.floor((B.d - A.d) / step), curl = r.r(5, 13), ph = r.r(0, TAU), w = r.sign() * r.r(.7, 1.3);
      for (let j = 1; j < n; j++) { if (Math.floor(j / 9) % 2 && !this.short) continue; const t = j / n, bulge = Math.sin(t * Math.PI); this.motes.push({ x: A.x + (B.x - A.x) * t + Math.cos(ph + t * 5 * w) * curl * bulge, z: A.z + (B.z - A.z) * t + Math.sin(ph + t * 5 * w) * curl * bulge, y: -(A.d + (B.d - A.d) * t), got: 0 }); } }
    if (this.wild) for (let s = 0; s < 3; s++) for (let j = 0; j < 26; j++) { const a = s * TAU / 3 + j * .16, q = 12 - j * .28; this.motes.push({ x: Math.cos(a) * q, z: Math.sin(a) * q, y: -(24 + j * 8.4), got: 0 }); }
    const g = o.geo || kit().add('oct', [.42], { c: '#fff', g: .9, s: [1, 1.5, 1] }).build();
    const m = this.mat({ flat: true, local: `float gone=A.x; float sp=uT*2.+A.y*6.28; p.xz=rot(sp)*p.xz; n.xz=rot(sp)*n.xz; p*=(1.-gone)*(1.+.25*sin(uReal*5.+A.y*9.)); p.y+=sin(uT*3.+A.y*20.)*.25;`, color: o.shade || '' });
    const list = this.motes; const ims = scatter(this.group, g, m, list.length, (p, i) => { const q = list[i]; p.x = q.x; p.y = q.y; p.z = q.z; p.c = o.colors ? hex(o.colors[i % o.colors.length]) : hex(col); p.a = [0, r(), 0, 0]; p.mote = q; p.s = o.size || 1; });
    for (const im of ims) im.userData.list.forEach((p, i) => { p.mote.im = im; p.mote.k = i; });
  }
  took(m) { const a = m.im.geometry.attributes.iA; a.setX(m.k, 1); a.needsUpdate = true; }
  untake(m) { m.got = 0; const a = m.im?.geometry.attributes.iA; if (a) { a.setX(m.k, 0); a.needsUpdate = true; } }
  force(g, f) { this.def.force?.(this, g, f); for (const e of this.encs) e.pull?.(g, f); }
  get shake() { return this.def.shake || 0; }
  update(g, dt, dT) {
    for (const f of this.ticks) f(g, dt, dT);
    for (const e of this.encs) {
      const p = g.p; e.ph.value = p < e.p - e.hw ? clamp((e.p - e.hw - p) / .16 + .12, 0, 1) : p > e.p + e.hw ? -clamp((p - e.p - e.hw) / .16 + .12, 0, 1) : 0;
      if (e.blind) e.ph.value = 0; const s = e.state === 1 ? 1 : 0; e.solid.value += (s - e.solid.value) * (1 - Math.exp(-dt * 6));
      const dy = e.at.y - g.pos.y; const vis = dy < 90 + (e.above > 40 ? e.above : 0) && dy > -520; if (e.obj) { e.obj.visible = vis; if (vis) e.show?.(g, dt); }
    }
    if (this.sov) { const vis = this.sov.group.visible = this.sov.group.position.y > g.pos.y - 900; if (vis) this.sov.update?.(g, dt); }
    const y = g.pos.y; for (const c of this.group.children) if (c.isInstancedMesh) c.visible = c.userData.y0 < y + 160 && c.userData.y1 > y - 760;
  }
  dispose() { this.group.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); }); this.group.removeFromParent(); }
}
// Two landing lights, a ribbon between them, and someone waiting in the middle.
function dressDuet(e, w) {
  const g = new T.Group(), acc = w.lore.accent, u = [0, 1].map(() => ({ uOn: { value: 0 } })), base = w.mat({}); const pad = kit().add('torus', [e.rad, .22, 8, 44], { c: '#ffffff', g: .35, r: [Math.PI / 2, 0, 0] }).add('torus', [e.rad * .62, .09, 6, 36], { c: acc, g: .6, r: [Math.PI / 2, 0, 0] }).build(), beam = kit().add('cyl', [e.rad, e.rad, 26, 36, true], { c: '#ffffff' }).build();
  const pads = u.map(v => { const q = new T.Group(); q.add(mesh(pad, base)); const b = mesh(beam, w.mat({ blend: 'add', uniforms: v, decl: 'uniform float uOn;', color: 'alpha=(.05+.55*step(.5,uOn))*(.5-vP.y/26.)*(.7+.3*sin(vP.y*2.-uReal*6.)); col=uOn>1.5?vec3(.55,.9,1.):mix(vec3(1.),vec3(1.,.85,.5),step(.5,uOn)); glow=.6;' }), [0, 13, 0]); b.renderOrder = 3; q.add(b); g.add(q); return q; });
  const pts = []; for (let i = 0; i <= 40; i++) { const t = i / 40 * TAU, d = 1 + Math.sin(t) ** 2; pts.push([Math.cos(t) / d * 3.4, 0, Math.sin(t) * Math.cos(t) / d * 3.4]); } const heart = mesh(kit().add('tube', [pts, .32, 90, 8], { c: acc, g: .8 }).add('sph', [.8, 16, 12], { c: '#ffffff', g: .7, p: [2.1, 0, 0] }).add('sph', [.8, 16, 12], { c: '#ffffff', g: .7, p: [-2.1, 0, 0] }).build(), base); g.add(heart);
  e.show = q => { pads.forEach((p, k) => { const s = e.spots[k]; p.position.set(s.x, s.y, s.z); u[k].uOn.value = e.state === 1 ? 1 : e.lit[k]; }); heart.position.set(e.at.x, e.at.y + (e.state === 1 ? e.joy * 6 : 0), e.at.z); heart.rotation.set(Math.sin(q.T) * .4, U.uReal.value * (.6 + 3 * e.progress), 0); heart.scale.setScalar(1 + e.progress * .8); }; return g;
}
export { T, U, TAU, kit, mat, mesh, scatter, hex, one, clamp, smooth };
