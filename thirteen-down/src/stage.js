// Puts a running Game on screen: camera, sky, portal, weather, the ring around whoever is near.
import { T, U, TAU, domeMat, mat, makeEnv, hex, kit, mesh } from './kit.js';
import { World } from './world.js';
import { WORLDS_BUILD } from './worlds/index.js';
import { Diver, rig, pose } from './diver.js';
import { LORE } from './lore.js';
import { clamp, lerp, smooth } from './time.js';

const N_STREAK = 900, BOX = [56, 80, 56];
export class Stage {
  constructor(view) {
    this.view = view; this.scene = new T.Scene(); this.cam = view.camera; this.diver = new Diver(); this.scene.add(this.diver.group);
    this.envs = LORE.map((l, i) => makeEnv(l, WORLDS_BUILD[i]?.fog)); const dg = new T.SphereGeometry(1, 32, 24);
    this.domes = WORLDS_BUILD.map((d, i) => domeMat(this.envs[i], d.deco || {}, false)); this.gates = WORLDS_BUILD.map((d, i) => domeMat(this.envs[i], d.deco || {}, true));
    this.dome = new T.Mesh(dg, this.domes[0]); this.dome.frustumCulled = false; this.dome.renderOrder = -10; this.scene.add(this.dome);
    this.portal = new T.Mesh(new T.CircleGeometry(1, 96), this.gates[0]); this.portal.rotation.x = -Math.PI / 2; this.portal.renderOrder = 1; this.portal.visible = false; this.scene.add(this.portal);
    this.makeWeather(); this.makeRing(); this.shakeA = 0; this.rip = 9; this.ripA = 0; this.flash = 0; this.flashC = new T.Color(1, 1, 1); this.look = { p: 0, tempo: 1, flow: 1 }; this.aud = 0; this.roll = 0; this.cp = new T.Vector3(); this.arrive = 1; this.hit = 0; this.kick = 0; this.wide = 0;
    this.twin = null; this.makeStrange();
  }
  // Echoes, rifts, and the Hour.
  makeStrange() {
    const ge = this.genv = makeEnv(LORE[0]); ge.uFog.value = 0; const ghost = c => mat(ge, { blend: 'add', alpha: 1, uniforms: { uG: { value: 0 } }, decl: 'uniform float uG;', color: `float fr2=pow(1.-abs(dot(N,V)),1.6); col=${c}*(.35+1.5*fr2)*(.72+.28*sin(vW.y*9.-uReal*7.)); glow=1.; alpha=uG;`, post: 'c=col;' });
    this.ghosts = [0, 1, 2, 3].map(k => { const m = ghost(k === 3 ? 'vec3(1.,.72,.28)' : 'vec3(.35,.85,1.)'), r = rig(this.diver.parts, m); r.root.scale.setScalar(1.55); r.root.visible = false; r.m = m; r.x = r.z = 0; this.scene.add(r.root); return r; });
    this.riftDisc = new T.Mesh(this.portal.geometry, this.gates[1]); this.riftDisc.rotation.x = -Math.PI / 2; this.riftDisc.renderOrder = 1; this.riftDisc.visible = false; this.scene.add(this.riftDisc);
    const rk = kit(); for (let i = 0; i < 34; i++) { const a = i / 34 * TAU, l = .7 + (i * 7 % 5) * .28; rk.add('box', [.16, .16, l * 2.2], { c: '#ffffff', g: .32, p: [Math.cos(a) * (1.02 + l * .12) * 6.5, (i * 3 % 7) * .16 - .4, Math.sin(a) * (1.02 + l * .12) * 6.5], r: [0, -a + 1.2, 0] }); } this.riftRim = mesh(rk.build(), mat(ge, { local: '{float t=uReal*1.4;p.xz=rot(t)*p.xz;p*=1.+.05*sin(uReal*5.);}' })); this.riftRim.visible = false; this.scene.add(this.riftRim);
    // What you see in the amber door is the real view from the blue one, and last frame's view inside that, and so on down.
    this.thru = new T.ShaderMaterial({ uniforms: { t: { value: null }, uRes: { value: new T.Vector2(1, 1) }, uOn: { value: 1 }, uR: { value: 6 }, uReal: U.uReal }, side: T.DoubleSide, transparent: true, vertexShader: 'varying vec2 v;uniform float uR;void main(){v=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position*uR,1.);}',
      fragmentShader: 'varying vec2 v;uniform sampler2D t;uniform vec2 uRes;uniform float uOn,uReal;void main(){float r=length(v),a=atan(v.y,v.x);float e=smoothstep(.72,1.,r);vec2 u=gl_FragCoord.xy/uRes+vec2(cos(a),sin(a))*e*.02*sin(a*9.+uReal*5.);vec3 c=texture2D(t,clamp(u,0.,1.)).rgb;c=c*mix(vec3(1.),vec3(.80,.94,1.12),.6)+vec3(.35,.75,1.)*pow(e,3.)*.7;gl_FragColor=vec4(c,uOn);}' });
    this.eye = new T.PerspectiveCamera(); this.flip = 0; this.odd = 0;
    // a pair of doors: amber on the way in, blue on the way out
    this.doors = ['vec3(1.,.62,.16)', 'vec3(.25,.75,1.)'].map(c => { const q = new T.Group(), disc = new T.Mesh(this.portal.geometry, this.thru); disc.rotation.x = -Math.PI / 2; disc.renderOrder = 1; const r1 = kit().add('torus', [6.4, .3, 10, 72], { c: '#fff', g: 1, r: [Math.PI / 2, 0, 0] }).add('torus', [7.3, .09, 6, 72], { c: '#fff', g: 1, r: [Math.PI / 2, 0, 0] }); for (let i = 0; i < 3; i++) r1.add('tris', [[[[-.8, 0, 0], [.8, 0, 0], [0, 0, 1.1]]]], { c: '#fff', g: 1, p: [Math.cos(i * TAU / 3) * 8.3, 0, Math.sin(i * TAU / 3) * 8.3], r: [0, Math.PI / 2 - i * TAU / 3, 0] }); q.add(disc, mesh(r1.build(), mat(ge, { color: `col=${c}; glow=.55+.25*sin(uReal*4.);` }))); q.visible = false; this.scene.add(q); return q; });
    // twelve hands, closing
    const hk = kit(); hk.add('poly', [[[0, 0], [2.6, 8], [1.1, 40], [1.9, 120], [-1.9, 120], [-1.1, 40], [-2.6, 8]], 1.1, .2], { c: '#0c0508' }).add('poly', [[[0, 1.4], [1.1, 8], [.35, 38], [-.35, 38], [-1.1, 8]], 1.6], { c: '#ff2a1a', g: 1 }).add('torus', [3, .5, 8, 26], { c: '#0c0508', p: [0, 50, 0] }); const hg = hk.build(), hm = mat(ge, {}); this.hands = Array.from({ length: 12 }, () => { const h = mesh(hg, hm); h.visible = false; h.frustumCulled = false; this.scene.add(h); return h; });
  }
  // Whoever you serve, wherever you are: up from below, and gone again.
  summon(g, dt) {
    const q = g.calling; if (q && this.guestOf !== q) { this.dismiss(); this.guestOf = q; const w = this.w, s = WORLDS_BUILD[q.i].sovereign(w); s.group.traverse(o => { if (o.material?.uniforms?.uSov) o.material.uniforms.uSov.value = 1; }); this.guest = s; w.group.add(s.group); }
    const s = this.guest; if (!s) { U.uPart.value = 0; return; } const up = q ? smooth(0, .75, q.t) : 1; if (!q && this.aud < .04) { this.dismiss(); return; }
    s.group.position.set(g.pos.x, g.pos.y - (1 - up) * 190 - (q ? 0 : (1 - this.aud) * 60), g.pos.z); s.look0 ||= [...s.look]; s.look = [s.look0[0] + g.pos.x, s.look0[1] + (1 - up) * 150, s.look0[2] + g.pos.z]; s.update?.(g, dt); U.uPart.value = Math.min(1, this.aud * 1.15);
  }
  dismiss() { const s = this.guest; if (!s) return; s.group.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); }); s.group.removeFromParent(); this.guest = null; U.uPart.value = 0; }
  // Render the world again from the far door. Only while the near one is close enough to matter.
  lookThrough(w) {
    const [a, b] = this.doors, v = this.view, u = this.thru.uniforms; if (!a.visible || !a.children[0].visible) return; if (v.quality < .8 && u.t.value && (this.odd ^= 1)) return;      // every other frame is plenty on a small machine
    const W = Math.max(2, v.rt.width >> 1), H = Math.max(2, v.rt.height >> 1);
    if (!this.far || this.far[0].width !== W || this.far[0].height !== H) { this.far?.forEach(t => t.dispose()); this.far = [0, 1].map(() => new T.WebGLRenderTarget(W, H, { type: T.HalfFloatType })); for (const t of this.far) { v.r.setRenderTarget(t); v.r.clear(); } }
    const q = w.loop, e = this.eye, c = this.cam, into = this.far[this.flip], last = this.far[this.flip ^= 1]; e.copy(c); e.position.x += q.ex - q.x; e.position.y += q.ey - q.y; e.position.z += q.ez - q.z; e.updateMatrixWorld();
    const ring = this.ring.visible, was = b.visible; b.visible = this.ring.visible = false; u.t.value = last.texture; u.uRes.value.set(W, H); const me = this.diver.rig.root; me.scale.setScalar(6.5); v.r.setRenderTarget(into); v.r.render(this.scene, e); me.scale.setScalar(1.55);      // that far down you would be a speck
    b.visible = was; this.ring.visible = ring; u.t.value = into.texture; u.uRes.value.set(v.rt.width, v.rt.height);
  }
  strange(g, dt) {
    const w = this.w, y = g.pos.y, bk = 1 - Math.exp(-dt * 8), put = (r, p, a, face) => { r.on = (r.on || 0) + ((p ? a : 0) - (r.on || 0)) * (1 - Math.exp(-dt * 9)); r.root.visible = r.on > .02; r.m.uniforms.uG.value = r.on; if (!p || !Number.isFinite(p.x) || !Number.isFinite(p.z)) return; const vx = clamp((p.x - r.x) / Math.max(dt, .001) / 26, -1, 1); r.x = p.x; r.z = p.z; r.root.position.set(p.x, y - face, p.z); r.root.rotation.set(-1.25, 0, 0); r.b = (r.b || 0) + (vx - (r.b || 0)) * bk; r.root.rotation.z = -r.b * .75; pose(r.J, g.T * 4 + face, { calm: .3, bank: r.b }); };
    for (let k = 0; k < 3; k++) { const e = g.echoes[k]; put(this.ghosts[k], g.rewind > 0 || !e ? null : e.at(g.T), g.calling ? 0 : .8, .2 + k * .1); }
    const ps = g.past && g.rewind <= 0 && !g.audience && g.kind === 'fall' && !g.pastMet ? g.pastAt(g.T) : null; put(this.ghosts[3], ps, .5, .6);
    const rf = w.rift, d = rf ? y - rf.y : 0, on = rf && !rf.used && d > -12 && d < 420; this.riftDisc.visible = this.riftRim.visible = !!on; if (on) { const u = this.riftDisc.material.uniforms; u.uOpen.value = smooth(400, 260, d); u.uR.value = rf.r; this.riftRim.scale.setScalar((smooth(400, 300, d) + .001) * rf.r / 6.5); }
    const lp = w.loop, near = lp && lp.left > 0 && !g.stash ? 1 : 0; [[lp?.x, lp?.y, lp?.z], [lp?.ex, lp?.ey, lp?.ez]].forEach(([dx, dy, dz], k) => { const q = this.doors[k], e = y - (dy ?? 0), on = near && e < 330 && e > (k ? -45 : -12); q.visible = !!on; if (!on) return; q.position.set(dx, dy, dz); q.children[0].visible = k === 0 && e < 200; if (k === 0) { this.thru.uniforms.uR.value = lp.r; this.thru.uniforms.uOn.value = smooth(200, 150, e); } q.children[1].scale.setScalar(smooth(330, 250, e) + .001); q.children[1].rotation.y = U.uReal.value * (k ? -1 : 1) * .6; });
    const h = g.hunt; this.dread = (this.dread || 0) + ((h ? 1 - smooth(8, 100, h.h) * .75 : 0) - (this.dread || 0)) * (1 - Math.exp(-dt * 4)); if (h) this.hh = h.h; else this.hh = (this.hh ?? 120) + dt * 90;
    const tick = Math.floor(U.uReal.value * 2) + Math.min(1, (U.uReal.value * 2 % 1) * 6); this.hands.forEach((o, i) => { o.visible = this.dread > .02; if (!o.visible) return; const a = i / 12 * TAU + tick * TAU / 60, q = 7 + this.hh * .34, tip = -16 + this.hh * .42; o.position.set(g.pos.x + Math.cos(a) * q, y + tip, g.pos.z + Math.sin(a) * q); o.rotation.set(0, -a + Math.PI / 2, 0); o.rotateX(.16 + this.hh * .003); });
    this.view.fx.uHunt.value = this.dread; const v = g.vertigo > 0 ? smooth(0, .8, g.vertigo) * smooth(7, 6.2, g.vertigo) : 0; this.vert = v; this.view.fx.uKal.value = this.calm ? 0 : v;
  }
  // Build every world once behind the loading bar and compile what it uses, so nothing stutters on arrival.
  // The materials are kept: three.js drops a compiled program when its last material goes.
  async warm(onStep) {
    this.kept = []; const seen = new Set(), geo = new T.PlaneGeometry(.01, .01), n = this.domes.length;
    const keepMat = (m, inst) => {
      const k = `${m.vertexShader}\0${m.fragmentShader}\0${inst ? 1 : 0}|${m.blending}|${m.side}|${m.transparent}|${m.depthWrite}|${JSON.stringify(m.defines || {})}`;
      if (!seen.has(k)) { seen.add(k); this.kept.push(m); return true; }
      return false;
    };
    for (let i = 0; i < n; i++) {
      const s = new T.Scene(), w = new World(i, { seed: 1 }), dup = new Set(); s.add(w.group, new T.Mesh(geo, this.domes[i]), new T.Mesh(geo, this.gates[i])); if (w.def.twin) w.group.add(new T.Mesh(geo, twinMat(w)));
      w.group.traverse(o => { o.visible = true; if (o.material && !keepMat(o.material, o.isInstancedMesh)) dup.add(o.material); });
      try { await this.view.r.compileAsync(s, this.cam); } catch { /* compiled on demand instead */ }
      w.group.traverse(o => o.geometry?.dispose()); for (const m of dup) if (!this.kept.includes(m)) m.dispose(); onStep?.((i + 1) / n); await new Promise(r => setTimeout(r));
    }
    geo.dispose();
    this.view.r.compile(this.scene, this.cam);
  }
  build(i, o) {
    this.view.skip(4); this.twin?.root.removeFromParent();      // it borrows the diver's geometry, which must outlive this world
    const w = new World(i, o), old = this.w; if (old) { if (o.hold && !o.chain) old.group.removeFromParent(); else old.dispose(); } if (!o.hold && this.kept2) { this.kept2.dispose(); this.kept2 = null; } if (o.hold && !o.chain) this.kept2 = old; this.show(w, !!old, o.back ?? o.next ?? i + 1); return w;
  }
  // Coming back out of a rift: the world was only set aside.
  resume(w, next = w.i + 1) { this.view.skip(3); this.twin?.root.removeFromParent(); this.kept2 = null; const old = this.w; if (old && old !== w) old.dispose(); this.show(w, true, next); }
  show(w, soft, next = w.i + 1) {
    this.dismiss();
    const i = w.i; this.w = w; this.scene.add(w.group);
    this.dome.material = this.domes[i]; this.portal.material = this.gates[next] || this.gates[0]; this.portal.position.y = -w.len; this.hasNext = next < this.gates.length;
    this.diver.wear(w.env); this.setWeather({ ...w.weather, ...(w.def.weather || {}) }, w.env); this.arrive = soft ? .1 : 1; this.riftDisc.visible = false; if (w.rift) { this.riftDisc.material = this.gates[w.rift.to]; this.riftDisc.position.set(w.rift.x, w.rift.y, w.rift.z); this.riftRim.position.copy(this.riftDisc.position); } this.riftRim.visible = false;
    if (this.twin) { this.twin.root.removeFromParent(); this.twinMat?.dispose(); this.twinMat = null; this.twin = null; }
    if (w.def.twin) { this.twinMat = twinMat(w); this.twin = rig(this.diver.parts, this.twinMat); this.twin.root.scale.setScalar(1.55); if (!this.twin.root.parent) w.group.add(this.twin.root); }
  }
  makeWeather() {
    const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
    const s = new Float32Array(N_STREAK * 4); for (let i = 0; i < s.length; i++) s[i] = Math.random(); g.setAttribute('seed', new T.InstancedBufferAttribute(s, 4)); g.instanceCount = N_STREAK;
    this.wm = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide,
      uniforms: { ...U, uCol: { value: new T.Color() }, uSize: { value: .05 }, uFall: { value: 0 }, uA: { value: .6 }, uStretch: { value: 0 }, uShape: { value: 0 }, uGl: { value: 0 }, uBox: { value: new T.Vector3(...BOX) } },
      vertexShader: `attribute vec4 seed; uniform float uT,uReal,uSize,uFall,uStretch,uShape; uniform vec3 uPlayer,uBox; varying vec2 vU; varying float vF,vS;
        void main(){ vU=position.xy; vS=seed.w; vec3 q=seed.xyz*uBox; q.y-=uT*uFall*(.7+.6*seed.w); if(uShape>.5){q.x+=sin(uT*1.4+seed.w*40.)*1.5;q.z+=cos(uT*1.1+seed.x*40.)*1.5;}
          vec3 rel=mod(q-uPlayer,uBox)-.5*uBox; vec3 w=uPlayer+rel; float sz=uSize*(.6+.9*seed.w); vec3 fw=normalize(cameraPosition-w); vec3 side=normalize(cross(vec3(0.,1.,.001),fw)); float L=sz+uStretch*(.5+seed.x);
          vec3 up=uStretch>sz*1.5||uShape<.5?vec3(0.,1.,0.):normalize(cross(fw,side)); if(uShape>.5&&uShape<1.5){float a=uT*(2.+seed.x*3.)+seed.y*6.28;float f=clamp(uStretch/sz-.5,0.,1.);side=normalize(mix(vec3(cos(a),sin(a*.7)*.4,sin(a)),side,f));up=normalize(mix(vec3(-sin(a)*.5,cos(a*.7),cos(a)),up,f));}
          w+=side*position.x*sz+up*position.y*max(L,sz); float d=length(cameraPosition-w); vF=smoothstep(2.5,9.,d)*(1.-smoothstep(26.,42.,length(rel))); gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }`,
      fragmentShader: `uniform vec3 uCol; uniform float uA,uShape,uGl,uStretch,uSize; varying vec2 vU; varying float vF,vS;
        void main(){ float a; float r=length(vU); if(uShape<.5)a=(1.-abs(vU.x))*(1.-vU.y*vU.y); else if(uShape<1.5)a=1.; else if(uShape<2.5)a=smoothstep(1.,.86,r)*(.22+.78*smoothstep(.62,.86,r))+smoothstep(.3,.1,length(vU-vec2(-.35,.4))); else a=smoothstep(1.,.0,r); a*=vF*uA; if(a<.01)discard; gl_FragColor=vec4(uCol*(1.+uGl*(.5+vS)),a); }` });
    this.streaks = new T.Mesh(g, this.wm); this.streaks.frustumCulled = false; this.streaks.renderOrder = 5; this.scene.add(this.streaks);
  }
  setWeather(o, env) { const u = this.wm.uniforms; u.uCol.value.set(...hex(o.color)); u.uSize.value = o.size; u.uFall.value = o.fall || 0; u.uA.value = o.alpha; u.uShape.value = o.shape || 0; u.uGl.value = o.glow || 0; this.streaks.geometry.instanceCount = Math.min(N_STREAK, o.n); }
  makeRing() {
    this.rm = new T.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, side: T.DoubleSide,
      uniforms: { uReal: U.uReal, uProg: { value: 0 }, uIn: { value: 0 }, uA: { value: 0 }, uCol: { value: new T.Color() }, uW: { value: .1 } },
      vertexShader: 'varying vec2 v;void main(){v=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec2 v;uniform float uReal,uProg,uIn,uA,uW;uniform vec3 uCol;void main(){float r=length(v),a=atan(v.x,v.y)/6.28318+.5;float px=fwidth(r)*1.2;
        float dash=mix(step(.5,fract(a*18.+uReal*.25)),1.,uIn);float l=smoothstep(uW+px,uW,abs(r-.9))*dash*(.75+.25*uIn);float pr=smoothstep(uW*2.4+px,uW*2.4,abs(r-.9))*step(a,uProg);
        float wave=uIn*smoothstep(.06,0.,abs(r-fract(uReal*.8)*.9))*.35;float k=max(max(l,pr),wave);if(k<.01)discard;gl_FragColor=vec4(mix(uCol,vec3(1.35),max(pr,uIn*.6)),k*uA);}` });
    this.ring = new T.Mesh(new T.PlaneGeometry(2, 2), this.rm); this.ring.rotation.x = -Math.PI / 2; this.ring.renderOrder = 8; this.ring.frustumCulled = false; this.scene.add(this.ring);
  }
  ripple(a = 1) { this.rip = 0; this.ripA = a; }
  spark(color, a) { this.flashC.set(...hex(color)); this.flash = Math.max(this.flash, a); }
  frame(g, dt) {
    const w = this.w; if (!w) return; const L = this.look, k5 = 1 - Math.exp(-dt * 5), tempo = g.tempo, p = g.audience || g.calling ? 1 : clamp(g.p, -.15, 1);
    L.p += (Math.max(0, p) - L.p) * k5; L.tempo += ((g.rewind > 0 ? 1.4 : tempo) - L.tempo) * (1 - Math.exp(-dt * 9)); L.flow += ((g.rewind > 0 ? -1 : g.flow) - L.flow) * k5; L.stand = g.standing ? lerp(1.0, 0, g.standing) : undefined; L.sit = smooth(.35, 1, g.sitting || 0);
    U.uReal.value += dt; U.uT.value = g.T; U.uTempo.value = L.tempo; U.uDial.value = L.p; U.uPlayer.value.set(g.pos.x, g.pos.y, g.pos.z);
    this.arrive = Math.min(1, this.arrive + dt * 1.3); U.uArrive.value = smooth(0, 1, this.arrive);
    if (this.lastY !== undefined && (Math.abs(g.pos.y - this.lastY) > 60 || Math.hypot(g.pos.x - this.lastX, g.pos.z - this.lastZ) > 20)) this.diver.jump(g.pos.y - this.lastY, g.pos.x - this.lastX, g.pos.z - this.lastZ);
    this.lastX = g.pos.x; this.lastY = g.pos.y; this.lastZ = g.pos.z; this.diver.update(g, dt, L); this.strange(g, dt);
    if (this.twin) { const t = this.twin; t.root.position.set(-g.pos.x, g.pos.y - 1.5, g.T > w.flipT ? -g.pos.z : g.pos.z); t.root.rotation.copy(this.diver.rig.root.rotation); t.root.rotation.z *= -1; t.root.rotation.y *= -1; for (const j in t.J) t.J[j].rotation.copy(this.diver.rig.J[j].rotation); }
    this.wm.uniforms.uStretch.value = Math.min(3.2, L.tempo * w.V * .022) * (this.wm.uniforms.uShape.value > 1.5 ? .25 : 1);
    // ---- camera: straight down at speed, level with the world when it slows ----
    this.aud += ((g.audience || g.calling ? 1 : 0) - this.aud) * (1 - Math.exp(-dt * (this.guest ? 5 : 2.2))); this.summon(g, dt); this.kick = Math.max(0, this.kick - dt * 2.5); this.shakeA = Math.max(0, this.shakeA - dt * 1.8);
    const slow = smooth(0, .8, L.p), tall = this.cam.aspect < .8 ? 1 : 0, pitch = lerp(1.14, .74, slow) + (g.fov || 0), dist = lerp(10.5, 8.6, slow) + tall * 4 + (w.def.twin ? 5 + tall * 7 : 0) + this.wide;
    const px = g.pos.x, py = g.pos.y, pz = g.pos.z, fx0 = w.def.twin ? .22 : .94, C = _a.set(px * fx0, py + Math.sin(pitch) * dist + .6, pz * fx0 + Math.cos(pitch) * dist);
    const T0 = _b.set(px * (fx0 + .03), py - Math.sin(pitch) * 9 + .4, pz * (fx0 + .03) - Math.cos(pitch) * 9);
    if (this.aud > .001 && (this.guest || w.sov)) { const s = this.guest || w.sov, a = smooth(0, 1, this.aud), e = this.view.r.domElement.width / this.view.r.domElement.height < .8 ? 1.9 : 1; _c.set(px + 6.4 / e, py - .6, pz + 11 * e); C.lerp(_c, a); _c.set(s.look[0], s.group.position.y + s.look[1] - (this.guest ? 3 : 33), s.look[2]); T0.lerp(_c, a); }
    if (g.standing) { const a = smooth(0, 1, g.standing); _c.set(px + 4, py + 1.6, pz + 9); C.lerp(_c, a); _c.set(px * .6, py + 3, pz - 12); T0.lerp(_c, a); if (g.sitting) { const b = smooth(0, 1, g.sitting); _c.set(px + 4.1, py + 1.8, pz + 8.2); C.lerp(_c, b); _c.set(px - 2.2, py + 2.2, pz - 8); T0.lerp(_c, b); } }
    this.cam.position.copy(C); this.cam.up.set(0, 1, 0); this.cam.lookAt(T0);
    const rush = clamp(L.tempo * w.V / 60, 0, 2.2), sh = (this.shakeA * .5 + rush * rush * .012) * (this.calm ? 0 : 1); const t = U.uReal.value;
    this.cam.position.x += Math.sin(t * 47) * sh * .5; this.cam.position.y += Math.sin(t * 39 + 2) * sh * .5; this.roll += (-g.vel.x * .0032 - this.roll) * k5; const tn = w.turn && !this.calm && !g.audience && !g.calling && !g.stash && !g.standing && g.T > w.turn.T0 && g.T < w.turn.T1 ? w.turn.a : 0; this.turnV = (this.turnV || 0) + ((tn - (this.turned || 0)) * 9 - (this.turnV || 0) * 5.2) * dt; this.turned = (this.turned || 0) + this.turnV * dt; this.cam.rotateZ(this.turned + this.roll + Math.sin(t * 31) * sh * .05);
    this.cam.fov = this.view.fov + (rush - 1) * 5 * (this.calm ? 0 : 1) + this.kick * 9; this.cam.updateProjectionMatrix(); this.cam.updateMatrixWorld();
    // ---- portal ----
    const left = w.len + py; this.portal.visible = this.hasNext && left < 620; if (this.portal.visible) { const u = this.portal.material.uniforms, span = w.short ? 200 : 520; u.uOpen.value = smooth(span, span * .25, left); u.uR.value = lerp(30, 120, smooth(260, 10, left)); }
    // ---- the ring ----
    const f = g.audience || g.calling || g.rewind > 0 ? null : g.focus, u = this.rm.uniforms; let on = 0;
    if (f) { const m = f.kind === 'gate' ? f.at : f.mark, near = smooth(-230, -120, f.mark.y - py) * smooth(26, 14, f.mark.y - py); on = f.kind === 'gate' ? near * .4 : near; this.ring.position.set(m.x, m.y, m.z); const rad = f.kind === 'gate' ? 1 : f.rad * ({ meet: .72, wind: .6 }[f.kind] || 1); this.rs = (this.rs || 1) + (g.reach - (this.rs || 1)) * (1 - Math.exp(-dt * 6)); this.ring.scale.setScalar(rad * this.rs / .9); u.uProg.value = f.progress; u.uIn.value += ((f.held || (f.blind && f.near(g) < f.rad) ? 1 : 0) - u.uIn.value) * (1 - Math.exp(-dt * 12)); u.uCol.value.set(...hex(LORE[w.i].accent)); u.uW.value = clamp(.02 + Math.max(0, py - f.mark.y) * .0004, .02, .07); }
    u.uA.value += (on - u.uA.value) * (1 - Math.exp(-dt * 10)); this.ring.visible = u.uA.value > .01;
    // ---- screen ----
    const fx = this.view.fx; _a.set(px, py, pz).project(this.cam); fx.uD.value.set(_a.x * .5 + .5, _a.y * .5 + .5); _a.set(this.cam.position.x, this.cam.position.y - 300, this.cam.position.z).project(this.cam); fx.uC.value.set(clamp(_a.x * .5 + .5, -.2, 1.2), clamp(_a.y * .5 + .5, -.6, 1));
    this.rip += dt; this.hit = Math.max(0, this.hit - dt * 2.2); this.flash = Math.max(0, this.flash - dt * 1.7);
    fx.uRip.value = this.rip; fx.uRipA.value = this.ripA * Math.max(0, 1 - this.rip * 1.1); fx.uRush.value = this.calm ? 0 : clamp(L.tempo * L.tempo * w.V / 60, 0, 2) * (1 - this.aud); fx.uSlow.value = smooth(.1, .9, L.p) * (1 - this.aud * .6) * (g.standing ? .2 : 1);
    fx.uHit.value = this.hit; fx.uBack.value += ((g.rewind > 0 ? 1 : 0) - fx.uBack.value) * (1 - Math.exp(-dt * 14)); fx.uFlash.value.set(this.flashC.r, this.flashC.g, this.flashC.b, Math.min(.95, this.flash));
    this.lookThrough(w); this.view.render(this.scene);
  }
}
const twinMat = w => w.mat({ color: 'float gg=dot(col,vec3(.3,.5,.2)); col=mix(vec3(gg),vec3(1.,.78,.9),.35)*1.05; glow=.1;', post: 'c=mix(c,.5+.5*cos(6.28*(fr*1.2+vec3(0.,.33,.67))),fr*.6);' });
const _a = new T.Vector3(), _b = new T.Vector3(), _c = new T.Vector3();
