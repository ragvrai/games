// The one who falls: a small figure in a white suit, and a very long scarf.
import { T, U, kit, mat, mesh, hex, makeEnv, TAU } from './kit.js';
import { lerp, clamp } from './time.js';
import { LORE } from './lore.js';

const SUIT = '#f4efe6', SEAM = '#c9c1b4', DARK = '#1d2433', SKIN = '#c98d68', HAIR = '#2a1c1a';
export function limb(len, r1, r2, c, tip) { return kit().add('cyl', [r2, r1, len, 8], { p: [0, -len / 2, 0], c }).add('sph', [r2 * 1.02, 8, 6], { p: [0, -len, 0], c: tip || c }); }
export function bodyParts(c = { suit: SUIT, seam: SEAM, dark: DARK, skin: SKIN, hair: HAIR }) {
  // +y is the head. The rig lies face-down when falling.
  const torso = kit().add('lathe', [[[0, -.42], [.2, -.4], [.23, -.2], [.21, 0], [.29, .28], [.27, .42], [.12, .5], [0, .52]], 12], { s: [1, 1, .68], c: c.suit })
    .add('box', [.4, .06, .3], { p: [0, -.24, 0], c: c.dark }).add('box', [.06, .62, .02], { p: [0, .08, .2], c: c.seam })
    .add('box', [.34, .4, .16], { p: [0, .16, .2], c: c.dark }).add('box', [.26, .1, .05], { p: [0, .24, .29], c: '#e8402a' }).build();
  const head = kit().add('sph', [.19, 14, 12], { p: [0, .18, -.01], c: c.skin }).add('sph', [.215, 14, 10], { p: [0, .22, .05], c: c.hair, s: [1, 1, .98] })
    .add('box', [.3, .09, .08], { p: [0, .19, -.17], c: c.dark }).add('box', [.24, .05, .02], { p: [0, .19, -.215], c: '#8ef0ff', g: .7 }).add('cyl', [.09, .1, .12, 8], { p: [0, 0, 0], c: c.skin }).build();
  return { torso, head,
    arm: limb(.36, .095, .08, c.suit).build(), fore: limb(.34, .08, .06, c.suit).add('sph', [.085, 8, 6], { p: [0, -.39, 0], c: c.dark }).build(),
    thigh: limb(.44, .135, .105, c.suit).build(), shin: limb(.42, .1, .075, c.suit).add('box', [.13, .1, .28], { p: [0, -.45, -.06], c: c.dark }).build() };
}
export function rig(parts, m) {
  const root = new T.Group(), body = new T.Group(), J = {}; root.add(body); body.add(mesh(parts.torso, m));
  J.head = mesh(parts.head, m, [0, .48, 0]); body.add(J.head);
  for (const s of [-1, 1]) {
    const k = s < 0 ? 'L' : 'R';
    const a = J['arm' + k] = mesh(parts.arm, m, [s * .29, .36, 0]), f = J['fore' + k] = mesh(parts.fore, m, [0, -.36, 0]); a.add(f); body.add(a);
    const t = J['leg' + k] = mesh(parts.thigh, m, [s * .12, -.38, 0]), q = J['shin' + k] = mesh(parts.shin, m, [0, -.44, 0]); t.add(q); body.add(t);
  }
  return { root, body, J };
}
export function pose(J, t, { spread = 1, calm = 0, bank = 0, tuck = 0 }) {
  const w = Math.sin(t * 7) * .05 * (1 - calm) + Math.sin(t * 1.3) * .1 * calm;
  for (const [k, s] of [['L', -1], ['R', 1]]) {
    J['arm' + k].rotation.set(lerp(-.25, -.1, calm) + tuck * 1.2, 0, s * (lerp(1.75, 1.2, calm) * spread + w * s + bank * .25 * s) * (1 - tuck * .6));
    J['fore' + k].rotation.set(lerp(-.2, -.55, calm) - tuck * 1.6, 0, s * lerp(.75, .25, calm) * spread);
    J['leg' + k].rotation.set(lerp(.32, .12, calm) + (s > 0 ? .25 * calm : 0) - tuck * 1.7, 0, s * (lerp(.42, .16, calm) * spread) + w * s);
    J['shin' + k].rotation.set(lerp(-.75, -.4, calm) - (s > 0 ? .35 * calm : 0) - tuck * 1.1, 0, 0);
  }
  J.head.rotation.set(lerp(.5, .15, calm), -bank * .3, 0);
}

const SEG = 30;
export class Diver {
  constructor() {
    this.env = makeEnv(LORE[0]); this.m = mat(this.env, {}); this.parts = bodyParts(); const r = this.rig = rig(this.parts, this.m); r.root.scale.setScalar(1.55);
    this.group = new T.Group(); this.group.add(r.root); this.spin = 0; this.bank = 0; this.lean = 0; this.t = 0;
    // scarf: a ribbon that remembers where you were
    this.pts = Array.from({ length: SEG }, (_, i) => new T.Vector3(0, i * .2, 0)); this.prev = this.pts.map(p => p.clone());
    const g = this.sg = new T.BufferGeometry(); const n = SEG * 2;
    g.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('normal', new T.BufferAttribute(new Float32Array(n * 3), 3));
    g.setAttribute('aCol', new T.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('aGlow', new T.BufferAttribute(new Float32Array(n), 1));
    const ix = []; for (let i = 0; i < SEG - 1; i++) { const a = i * 2; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } g.setIndex(ix);
    this.scarf = new T.Mesh(g, this.m); this.scarf.frustumCulled = false; this.group.add(this.scarf); this.dress([], 1);
  }
  // The scarf grows with experience and takes the colour of every oath you are wearing.
  dress(oaths, rank) {
    this.len = .085 + rank * .011; const c = this.sg.attributes.aCol, gl = this.sg.attributes.aGlow, base = hex('#ffb52e');
    for (let i = 0; i < SEG; i++) { let k = base, glow = .12; const band = i > SEG - 4 - oaths.length * 5 && i < SEG - 3 ? oaths[Math.floor((SEG - 4 - i) / 5)] : undefined; if (band !== undefined && (SEG - 4 - i) % 5 < 3) { k = hex(LORE[band].accent); glow = .4; }
      for (const j of [0, 1]) { c.setXYZ(i * 2 + j, ...k); gl.setX(i * 2 + j, glow); } } c.needsUpdate = gl.needsUpdate = true;
  }
  wear(env) { for (const k in this.env) { const v = this.env[k].value, w = env[k].value; if (Array.isArray(v)) v.forEach((c, i) => c.copy(w[i])); else if (v?.copy) v.copy(w); else this.env[k].value = 0; } this.env.uFog.value = 0; this.env.uShade.value.lerp(_a.set(1, 1, 1), .38); this.env.uLight.value.lerp(_a.set(1, 1, 1), .5); this.env.uDir.value.set(.35, .8, .5); }
  jump(dy, dx = 0, dz = 0) { for (const p of [...this.pts, ...this.prev]) { p.x += dx; p.y += dy; p.z += dz; } }
  update(g, dt, look) {
    this.t += dt * (.25 + .75 * Math.min(1, look.tempo)); const pos = g.pos, calm = clamp(look.p * 1.25, 0, 1);
    this.group.position.set(0, 0, 0); const { root, J } = this.rig; root.position.set(pos.x, pos.y, pos.z);
    const k = 1 - Math.exp(-dt * 7); this.bank += (clamp(g.vel.x / 24, -1, 1) - this.bank) * k; this.lean += (clamp(g.vel.z / 24, -1, 1) - this.lean) * k;
    if (g.stun > 0) this.spin += dt * 13; else this.spin += (Math.round(this.spin / TAU) * TAU - this.spin) * (1 - Math.exp(-dt * 5));
    // face down, head away from the camera; slower time brings the body upright
    const down = look.stand ?? lerp(1.42, 1.0, calm);
    root.rotation.set(-down + this.lean * .45 + this.spin, 0, 0, 'YXZ'); root.rotation.y = -this.bank * .35; root.rotation.z = -this.bank * .75;
    pose(J, this.t, { calm, bank: this.bank, spread: 1 - .2 * Math.abs(this.bank), tuck: g.stun > 0 ? .8 : 0 });
    if (look.stand !== undefined) { const s = 1 - look.stand, k = look.sit || 0; for (const q of ['L', 'R']) { const e = q === 'L' ? -1 : 1; J['arm' + q].rotation.set(lerp(J['arm' + q].rotation.x, .5 * k, s), 0, lerp(J['arm' + q].rotation.z, e * .16, s)); J['fore' + q].rotation.set(lerp(J['fore' + q].rotation.x, -.15 - 1 * k, s), 0, 0); J['leg' + q].rotation.set(lerp(J['leg' + q].rotation.x, 1.45 * k, s), 0, e * .07); J['shin' + q].rotation.set(lerp(J['shin' + q].rotation.x, -1.4 * k, s), 0, 0); } J.head.rotation.x *= 1 - s; root.position.y -= .2 * k; root.rotation.y = lerp(root.rotation.y, -.5, k); }
    // scarf, in real time, so it drifts when nothing else does
    const h = Math.min(dt, .033), up = lerp(6, 46, Math.min(1, look.tempo * look.flow)), neck = J.head.getWorldPosition(_a); neck.y += .1;
    this.pts[0].copy(neck);
    for (let i = 1; i < SEG; i++) { const p = this.pts[i], q = this.prev[i], vx = (p.x - q.x) * .9, vy = (p.y - q.y) * .9, vz = (p.z - q.z) * .9; q.copy(p); const w = this.t * 9 - i * .55, f = .3 + i / SEG;
      p.x += vx + (Math.sin(w) * 95 * f + Math.sin(U.uReal.value * 1.1 + i * .3) * 6 + 18) * h * h * 3; p.y += vy + up * h * h * 3; p.z += vz + (-up * .8 + Math.cos(w * .8) * 60 * f) * h * h * 4; }
    for (let it = 0; it < 3; it++) for (let i = 1; i < SEG; i++) { const a = this.pts[i - 1], b = this.pts[i], d = _b.subVectors(b, a), l = d.length() || 1e-4; const s = (l - this.len) / l; if (i === 1) b.addScaledVector(d, -s); else { a.addScaledVector(d, s * .5); b.addScaledVector(d, -s * .5); } this.pts[0].copy(neck); }
    const P = this.sg.attributes.position, N = this.sg.attributes.normal;
    for (let i = 0; i < SEG; i++) { const a = this.pts[i], b = this.pts[Math.min(SEG - 1, i + 1)], c = this.pts[Math.max(0, i - 1)]; const d = _b.subVectors(b, c).normalize(), wv = _c.set(1, 0, 0).addScaledVector(d, -d.x).normalize(), tw = Math.sin(this.t * 5 - i * .4) * .8, nn = _d.crossVectors(d, wv), wd = .14 * (1 - .25 * i / SEG);
      const sx = (wv.x * Math.cos(tw) + nn.x * Math.sin(tw)) * wd, sy = (wv.y * Math.cos(tw) + nn.y * Math.sin(tw)) * wd, sz = (wv.z * Math.cos(tw) + nn.z * Math.sin(tw)) * wd;
      P.setXYZ(i * 2, a.x - sx, a.y - sy, a.z - sz); P.setXYZ(i * 2 + 1, a.x + sx, a.y + sy, a.z + sz); const m = _c.set(sx, sy, sz).cross(d).normalize(); N.setXYZ(i * 2, m.x, m.y, m.z); N.setXYZ(i * 2 + 1, m.x, m.y, m.z); }
    P.needsUpdate = N.needsUpdate = true;
  }
}
const _a = new T.Vector3(), _b = new T.Vector3(), _c = new T.Vector3(), _d = new T.Vector3();
