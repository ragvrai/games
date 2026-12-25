// The renderer: scene to texture, bloom, then one last pass where time leaves its marks.
import { T, U, NOISE } from './kit.js';

const FS = `varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`;
const pass = (frag, uniforms) => new T.ShaderMaterial({ uniforms, vertexShader: FS, fragmentShader: `varying vec2 v;${frag}`, depthTest: false, depthWrite: false });

export class View {
  constructor(canvas) {
    const r = this.r = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', alpha: false });
    r.outputColorSpace = T.LinearSRGBColorSpace; r.autoClear = true; r.setClearColor(0x000000);
    this.camera = new T.PerspectiveCamera(74, 1, .3, 1400);
    this.quality = 1; this.scale = Math.min(window.devicePixelRatio || 1, 2); this.ema = 16; this.hold = 0; this.skipN = 0; this.bad = 0; this.good = 0;
    this.quad = new T.Mesh(new T.PlaneGeometry(2, 2)); this.quad.frustumCulled = false;
    this.qs = new T.Scene(); this.qs.add(this.quad); this.qc = new T.Camera();
    this.bright = pass(`uniform sampler2D t;uniform vec2 px;void main(){vec3 c=(texture2D(t,v+px*vec2(-1,-1)).rgb+texture2D(t,v+px*vec2(1,-1)).rgb+texture2D(t,v+px*vec2(-1,1)).rgb+texture2D(t,v+px*vec2(1,1)).rgb)*.25;c=min(c,vec3(6.));gl_FragColor=vec4(max(c-1.,0.)*.9,1.);}`, { t: { value: null }, px: { value: new T.Vector2() } });
    this.down = pass(`uniform sampler2D t;uniform vec2 px;void main(){vec3 c=texture2D(t,v).rgb*4.;c+=texture2D(t,v+px*vec2(-1,-1)).rgb+texture2D(t,v+px*vec2(1,-1)).rgb+texture2D(t,v+px*vec2(-1,1)).rgb+texture2D(t,v+px*vec2(1,1)).rgb;gl_FragColor=vec4(c/8.,1.);}`, { t: { value: null }, px: { value: new T.Vector2() } });
    this.up = pass(`uniform sampler2D t,b;uniform vec2 px;void main(){vec3 c=(texture2D(t,v+px*vec2(-1,0)).rgb+texture2D(t,v+px*vec2(1,0)).rgb+texture2D(t,v+px*vec2(0,1)).rgb+texture2D(t,v+px*vec2(0,-1)).rgb)*.17+(texture2D(t,v+px*vec2(-.7,-.7)).rgb+texture2D(t,v+px*vec2(.7,-.7)).rgb+texture2D(t,v+px*vec2(-.7,.7)).rgb+texture2D(t,v+px*vec2(.7,.7)).rgb)*.08;gl_FragColor=vec4(c+texture2D(b,v).rgb,1.);}`, { t: { value: null }, b: { value: null }, px: { value: new T.Vector2() } });
    this.fx = { t: { value: null }, b: { value: null }, uC: { value: new T.Vector2(.5, .4) }, uD: { value: new T.Vector2(.5, .5) }, uRush: { value: 0 }, uSlow: { value: 0 }, uRip: { value: 9 }, uRipA: { value: 0 }, uFlash: { value: new T.Vector4(1, 1, 1, 0) }, uBack: { value: 0 }, uHit: { value: 0 }, uAsp: { value: 1 }, uReal: U.uReal, uFade: { value: 0 }, uKal: { value: 0 }, uHunt: { value: 0 } };
    this.final = pass(`uniform sampler2D t,b;uniform vec2 uC,uD;uniform float uRush,uSlow,uRip,uRipA,uBack,uHit,uAsp,uReal,uFade,uKal,uHunt;uniform vec4 uFlash;${NOISE}
void main(){
  vec2 u=v; vec2 a=vec2(uAsp,1.);
  // the ripple that goes out when time changes its mind
  vec2 q=(u-uD)*a; float r=length(q); float w=exp(-pow((r-uRip*1.5)*7.,2.))*uRipA; w*=smoothstep(.10,.30,r); u-=q/max(r,.001)/a*w*.045;
  if(uBack>.01){float ln=floor(v.y*140.);u.x+=(h11(ln+floor(uReal*20.))-.5)*.02*uBack;}
  // vertigo: past arm's length, the world folds into a slowly turning kaleidoscope
  float kr=length((v-uD)*a),km=0.; if(uKal>.01){float ka=atan((v.y-uD.y),(v.x-uD.x)*uAsp)+uReal*.22; float seg=6.28318/8.; float fa=abs(mod(ka,seg)-seg*.5); float rr=kr*(.62+.16*sin(uReal*.9)); vec2 ku=vec2(cos(fa+.5+uReal*.1),sin(fa+.5+uReal*.1))*rr/a+uD; ku=abs(mod(ku,2.)-1.); ku=1.-abs(1.-ku); km=uKal*smoothstep(.20,.42,kr+.03*sin(ka*8.)); u=mix(u,ku,step(.5,km+(h21(gl_FragCoord.xy)-.5)*.5)); }
  vec2 dir=u-uC; float m=smoothstep(.12,.85,length(dir*a));
  float s=uRush*.055*m; float ca=.0025*uSlow+.006*uHit+.004*uBack+w*.01;
  vec3 c; float j=h21(gl_FragCoord.xy+fract(uReal)*61.);
  if(s>.0004){
    c=vec3(0.);
    #define TAPS 7
    for(int i=0;i<TAPS;i++){float k=(float(i)+j)/float(TAPS);c+=texture2D(t,u-dir*s*k).rgb;}
    c/=float(TAPS);
  }else{
    c=texture2D(t,u).rgb;
  }
  if(ca>.0004){c.r=mix(c.r,texture2D(t,u+dir*ca*2.5).r,.85);c.b=mix(c.b,texture2D(t,u-dir*ca*2.5).b,.85);}
  c+=texture2D(b,u).rgb*(.85+.35*uSlow);
  float g=dot(c,vec3(.3,.58,.12));
  c=mix(vec3(g),c,1.+.16*uSlow-.75*uBack);
  c=mix(c,c*c*(3.-2.*min(c,1.)),.18);
  float vg=dot((v-.5)*vec2(1.,.9),(v-.5)*vec2(1.,.9)); c*=1.-vg*(.42+.55*uSlow);
  c+=(j-.5)*.018;
  if(km>.01){vec3 hu=.5+.5*cos(6.28318*(kr*1.6-uReal*.35+vec3(0.,.33,.67)));c=mix(c,c*(.55+1.1*hu),km*.75);c+=hu*.10*km;}
  if(uHunt>.01){float hv=smoothstep(.25,.95,length((v-.5)*vec2(1.25,1.15))*1.35+uHunt*.35);float g2=dot(c,vec3(.33));c=mix(c,vec3(g2)*vec3(1.05,.55,.5),uHunt*.55);c=mix(c,vec3(.10,.0,.01),hv*uHunt*(.75+.12*sin(uReal*9.)));}
  c=mix(c,uFlash.rgb,uFlash.a); c*=1.-uFade;
  gl_FragColor=vec4(c,1.);
}`, this.fx);
    this.rt = null; this.size();
    addEventListener('resize', () => this.size());
  }
  size() {
    const w = innerWidth || 640, h = innerHeight || 360, k = Math.min(this.scale, Math.sqrt(3.4e6 / (w * h))) * this.quality;   // never more than about 3.4 million pixels
    this.r.setPixelRatio(1); this.r.setSize(Math.max(2, Math.round(w * k)), Math.max(2, Math.round(h * k)), false);
    const W = this.r.domElement.width, H = this.r.domElement.height, type = T.HalfFloatType;
    this.rt?.dispose(); this.mips?.forEach(m => m.dispose()); this.ups?.forEach(m => m.dispose());
    this.rt = new T.WebGLRenderTarget(W, H, { type, samples: this.quality > .8 ? 4 : 0 });
    this.mips = []; this.ups = []; let a = W, b = H;
    for (let i = 0; i < 5; i++) { a = Math.max(2, a >> 1); b = Math.max(2, b >> 1); const o = { type, depthBuffer: false }; this.mips.push(new T.WebGLRenderTarget(a, b, o)); this.ups.push(new T.WebGLRenderTarget(a, b, o)); }
    this.camera.aspect = w / h;
    // keep at least a sensible horizontal field on tall phones
    const want = 74, minH = 52 * Math.PI / 180; let v = want * Math.PI / 180; const hf = 2 * Math.atan(Math.tan(v / 2) * w / h);
    if (hf < minH) v = 2 * Math.atan(Math.tan(minH / 2) * h / w);
    this.fov = Math.min(100, v * 180 / Math.PI); this.camera.fov = this.fov; this.camera.updateProjectionMatrix(); this.fx.uAsp.value = w / h;
  }
  draw(material, target) { this.quad.material = material; this.r.setRenderTarget(target); this.r.render(this.qs, this.qc); }
  render(scene) {
    const r = this.r; r.setRenderTarget(this.rt); r.render(scene, this.camera);
    const { bright, down, up, mips, ups } = this;
    bright.uniforms.t.value = this.rt.texture; bright.uniforms.px.value.set(1 / this.rt.width, 1 / this.rt.height); this.draw(bright, mips[0]);
    for (let i = 1; i < mips.length; i++) { down.uniforms.t.value = mips[i - 1].texture; down.uniforms.px.value.set(1 / mips[i - 1].width, 1 / mips[i - 1].height); this.draw(down, mips[i]); }
    let last = mips[mips.length - 1];
    for (let i = mips.length - 2; i >= 0; i--) { up.uniforms.t.value = last.texture; up.uniforms.b.value = mips[i].texture; up.uniforms.px.value.set(1.2 / last.width, 1.2 / last.height); this.draw(up, ups[i]); last = ups[i]; }
    this.fx.t.value = this.rt.texture; this.fx.b.value = last.texture; this.draw(this.final, null);
  }
  // Trade pixels for smoothness when the machine is struggling, and give them back when it is not.
  skip(n = 3) { this.skipN = Math.max(this.skipN, n); }
  pace(ms) {
    if (this.skipN > 0) { this.skipN--; return; }
    if (ms <= 0 || ms > 150) return;
    this.ema += (Math.min(ms, 45) - this.ema) * .06; this.hold -= ms;
    if (this.hold > 0) return;
    if (this.ema > 23.5) { this.bad++; this.good = 0; }
    else if (this.ema < 18.2) { this.good++; this.bad = 0; }
    else { this.bad = 0; this.good = 0; }
    if (this.bad >= 24 && this.quality > .45) { this.quality = Math.max(.45, this.quality * .84); this.size(); this.hold = 2500; this.ema = 17; this.bad = 0; }
    else if (this.good >= 90 && this.quality < 1) { this.quality = Math.min(1, this.quality * 1.12); if (this.quality > .97) this.quality = 1; this.size(); this.hold = 4000; this.good = 0; }
  }
}
