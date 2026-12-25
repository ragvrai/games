// Puts a running Game on screen: camera, sky, portal, weather, the ring around whoever is near.
import { T, U, TAU, domeMat, mat, makeEnv, hex, NOISE } from './kit.js';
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
    this.twin = null;
  }
  // Build every world once behind the loading bar and compile what it uses, so nothing stutters on arrival.
  // The materials are kept: three.js drops a compiled program when its last material goes.
  async warm(onStep) {
    this.kept = []; const geo = new T.PlaneGeometry(.01, .01), n = this.domes.length;
    for (let i = 0; i < n; i++) {
      const s = new T.Scene(), w = new World(i, { seed: 1 }); s.add(w.group, new T.Mesh(geo, this.domes[i]), new T.Mesh(geo, this.gates[i])); if (w.def.twin) w.group.add(new T.Mesh(geo, twinMat(w)));
      w.group.traverse(o => { o.visible = true; if (o.material) this.kept.push(o.material); });
      try { await this.view.r.compileAsync(s, this.cam); } catch { /* compiled on demand instead */ }
      w.group.traverse(o => o.geometry?.dispose()); onStep?.((i + 1) / n); await new Promise(r => setTimeout(r));
    }
    this.view.r.compile(this.scene, this.cam);
  }
  build(i, o) {
    const w = new World(i, o); const old = this.w; this.w = w; this.scene.add(w.group); if (old) old.dispose();
    this.dome.material = this.domes[i]; this.portal.material = this.gates[i + 1] || this.gates[0]; this.portal.position.y = -w.len; this.hasNext = i + 1 < this.gates.length;
    if (old) this.diver.jump(old.len); this.diver.wear(w.env); this.setWeather({ ...w.weather, ...(w.def.weather || {}) }, w.env); this.arrive = old ? .1 : 1;
    if (this.twin) { this.twin.root.removeFromParent(); this.twin = null; }
    if (w.def.twin) { this.twin = rig(this.diver.parts, twinMat(w)); this.twin.root.scale.setScalar(1.55); w.group.add(this.twin.root); }
    return w;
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
    const w = this.w; if (!w) return; const L = this.look, k5 = 1 - Math.exp(-dt * 5), tempo = g.tempo, p = g.audience ? 1 : clamp(g.p, -.15, 1);
    L.p += (Math.max(0, p) - L.p) * k5; L.tempo += ((g.rewind > 0 ? 1.4 : tempo) - L.tempo) * (1 - Math.exp(-dt * 9)); L.flow += ((g.rewind > 0 ? -1 : g.flow) - L.flow) * k5; L.stand = g.standing ? lerp(1.0, 0, g.standing) : undefined; L.sit = smooth(.35, 1, g.sitting || 0);
    U.uReal.value += dt; U.uT.value = g.T; U.uTempo.value = L.tempo; U.uDial.value = L.p; U.uPlayer.value.set(g.pos.x, g.pos.y, g.pos.z);
    this.arrive = Math.min(1, this.arrive + dt * 1.3); U.uArrive.value = smooth(0, 1, this.arrive);
    this.diver.update(g, dt, L);
    if (this.twin) { const t = this.twin; t.root.position.set(-g.pos.x, g.pos.y - 1.5, g.T > w.flipT ? -g.pos.z : g.pos.z); t.root.rotation.copy(this.diver.rig.root.rotation); t.root.rotation.z *= -1; t.root.rotation.y *= -1; for (const j in t.J) t.J[j].rotation.copy(this.diver.rig.J[j].rotation); }
    this.wm.uniforms.uStretch.value = Math.min(3.2, L.tempo * w.V * .022) * (this.wm.uniforms.uShape.value > 1.5 ? .25 : 1);
    // ---- camera: straight down at speed, level with the world when it slows ----
    this.aud += ((g.audience ? 1 : 0) - this.aud) * (1 - Math.exp(-dt * 2.2)); this.kick = Math.max(0, this.kick - dt * 2.5); this.shakeA = Math.max(0, this.shakeA - dt * 1.8);
    const slow = smooth(0, .8, L.p), tall = this.cam.aspect < .8 ? 1 : 0, pitch = lerp(1.14, .74, slow) + (g.fov || 0), dist = lerp(10.5, 8.6, slow) + tall * 4 + (w.def.twin ? 5 + tall * 7 : 0) + this.wide;
    const px = g.pos.x, py = g.pos.y, pz = g.pos.z, fx0 = w.def.twin ? .22 : .94, C = _a.set(px * fx0, py + Math.sin(pitch) * dist + .6, pz * fx0 + Math.cos(pitch) * dist);
    const T0 = _b.set(px * (fx0 + .03), py - Math.sin(pitch) * 9 + .4, pz * (fx0 + .03) - Math.cos(pitch) * 9);
    if (this.aud > .001 && w.sov) { const s = w.sov, a = smooth(0, 1, this.aud), e = this.view.r.domElement.width / this.view.r.domElement.height < .8 ? 1.9 : 1; _c.set(px + 6.4 / e, py - .6, pz + 11 * e); C.lerp(_c, a); _c.set(s.look[0], s.group.position.y + s.look[1] - 25, s.look[2]); T0.lerp(_c, a); }
    if (g.standing) { const a = smooth(0, 1, g.standing); _c.set(px + 4, py + 1.6, pz + 9); C.lerp(_c, a); _c.set(px * .6, py + 3, pz - 12); T0.lerp(_c, a); if (g.sitting) { const b = smooth(0, 1, g.sitting); _c.set(px + 4.1, py + 1.8, pz + 8.2); C.lerp(_c, b); _c.set(px - 2.2, py + 2.2, pz - 8); T0.lerp(_c, b); } }
    this.cam.position.copy(C); this.cam.up.set(0, 1, 0); this.cam.lookAt(T0);
    const rush = clamp(L.tempo * w.V / 60, 0, 2.2), sh = (this.shakeA * .5 + rush * rush * .012) * (this.calm ? 0 : 1); const t = U.uReal.value;
    this.cam.position.x += Math.sin(t * 47) * sh * .5; this.cam.position.y += Math.sin(t * 39 + 2) * sh * .5; this.roll += (-g.vel.x * .0032 - this.roll) * k5; this.cam.rotateZ(this.roll + Math.sin(t * 31) * sh * .05);
    this.cam.fov = this.view.fov + (rush - 1) * 5 * (this.calm ? 0 : 1) + this.kick * 9; this.cam.updateProjectionMatrix(); this.cam.updateMatrixWorld();
    // ---- portal ----
    const left = w.len + py; this.portal.visible = this.hasNext && left < 620; if (this.portal.visible) { const u = this.portal.material.uniforms, span = w.short ? 200 : 520; u.uOpen.value = smooth(span, span * .25, left); u.uR.value = lerp(30, 120, smooth(260, 10, left)); }
    // ---- the ring ----
    const f = g.audience || g.rewind > 0 ? null : g.focus, u = this.rm.uniforms; let on = 0;
    if (f) { const m = f.kind === 'gate' ? f.at : f.mark, near = smooth(-230, -120, f.mark.y - py) * smooth(26, 14, f.mark.y - py); on = f.kind === 'gate' ? near * .4 : near; this.ring.position.set(m.x, m.y, m.z); const rad = f.kind === 'gate' ? 1 : f.rad * ({ meet: .72, wind: .6 }[f.kind] || 1); this.ring.scale.setScalar(rad / .9); u.uProg.value = f.progress; u.uIn.value += ((f.held || (f.blind && f.near(g) < f.rad) ? 1 : 0) - u.uIn.value) * (1 - Math.exp(-dt * 12)); u.uCol.value.set(...hex(LORE[w.i].accent)); u.uW.value = clamp(.02 + Math.max(0, py - f.mark.y) * .0004, .02, .07); }
    u.uA.value += (on - u.uA.value) * (1 - Math.exp(-dt * 10)); this.ring.visible = u.uA.value > .01;
    // ---- screen ----
    const fx = this.view.fx; _a.set(px, py, pz).project(this.cam); fx.uD.value.set(_a.x * .5 + .5, _a.y * .5 + .5); _a.set(this.cam.position.x, this.cam.position.y - 300, this.cam.position.z).project(this.cam); fx.uC.value.set(clamp(_a.x * .5 + .5, -.2, 1.2), clamp(_a.y * .5 + .5, -.6, 1));
    this.rip += dt; this.hit = Math.max(0, this.hit - dt * 2.2); this.flash = Math.max(0, this.flash - dt * 1.7);
    fx.uRip.value = this.rip; fx.uRipA.value = this.ripA * Math.max(0, 1 - this.rip * 1.1); fx.uRush.value = this.calm ? 0 : clamp(L.tempo * L.tempo * w.V / 60, 0, 2) * (1 - this.aud); fx.uSlow.value = smooth(.1, .9, L.p) * (1 - this.aud * .6) * (g.standing ? .2 : 1);
    fx.uHit.value = this.hit; fx.uBack.value += ((g.rewind > 0 ? 1 : 0) - fx.uBack.value) * (1 - Math.exp(-dt * 14)); fx.uFlash.value.set(this.flashC.r, this.flashC.g, this.flashC.b, Math.min(.95, this.flash));
    this.view.render(this.scene);
  }
}
const twinMat = w => w.mat({ color: 'float gg=dot(col,vec3(.3,.5,.2)); col=mix(vec3(gg),vec3(1.,.78,.9),.35)*1.05; glow=.1;', post: 'c=mix(c,.5+.5*cos(6.28*(fr*1.2+vec3(0.,.33,.67))),fr*.6);' });
const _a = new T.Vector3(), _b = new T.Vector3(), _c = new T.Vector3();
