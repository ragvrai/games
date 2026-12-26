// Building blocks: coloured geometry, instancing in depth-chunks, and the one shader everything shares.
import * as T from '../vendor/three.module.min.js';
T.ColorManagement.enabled = false;
export { T };
export const TAU = Math.PI * 2;
export const hex = c => { const k = new T.Color(c); return [k.r, k.g, k.b]; };
export const mixc = (a, b, k) => { a = typeof a === 'string' ? hex(a) : a; b = typeof b === 'string' ? hex(b) : b; return a.map((v, i) => v + (b[i] - v) * k); };

// Uniforms every material in every world shares.
export const U = {
  uT: { value: 0 }, uReal: { value: 0 }, uTempo: { value: 1 }, uDial: { value: 0 },
  uArrive: { value: 1 }, uPlayer: { value: new T.Vector3() }, uVel: { value: 60 }, uBeat: { value: 0 }, uPart: { value: 0 },
};

export const NOISE = /* glsl */`
float h11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 h22(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
// irregular parcels of land: x = which one, y = distance to the hedge
vec3 parcels(vec2 p){vec2 i=floor(p),f=fract(p);float a=9.,b=9.;vec2 id=vec2(0.);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(float(x),float(y));vec2 o=g+h22(i+g)*.8+.1-f;float d=max(abs(o.x*.96+o.y*.28),abs(o.y*.96-o.x*.28));if(d<a){b=a;a=d;id=i+g;}else if(d<b)b=d;}return vec3(h21(id),b-a,h21(id+7.7));}
`;
const SKY = /* glsl */`
uniform vec3 uSky[4];
vec3 skyBase(vec3 d){
  float y=d.y;
  vec3 c=y>0.?mix(uSky[1],uSky[0],pow(clamp(y,0.,1.),.55)):mix(uSky[1],uSky[2],smoothstep(0.,.42,-y));
  return mix(c,uSky[3],smoothstep(.34,.98,-y));
}`;

const VERT = /* glsl */`
attribute vec3 aCol; attribute float aGlow;
#ifdef USE_INSTANCING
attribute vec3 iCol; attribute vec4 iA;
#endif
uniform float uT,uReal,uTempo,uDial,uBeat; uniform vec3 uPlayer; uniform float uPh,uSolid;
varying vec3 vN,vW,vP,vC; varying float vG; varying vec4 vA;
${NOISE}
//DECL
void main(){
  vec3 p=position, n=normal; vP=position; vG=aGlow; vC=aCol;
  #ifdef USE_INSTANCING
  vec4 A=iA; vC*=iCol; mat4 M=modelMatrix*instanceMatrix;
  #else
  vec4 A=vec4(0.); mat4 M=modelMatrix;
  #endif
  vA=A;
  //LOCAL
  vec4 w=M*vec4(p,1.);
  mat3 m=mat3(M); n=n/vec3(dot(m[0],m[0]),dot(m[1],m[1]),dot(m[2],m[2]));
  vN=normalize(m*n);
  //WORLD
  #ifdef PHASE
  float fast=clamp(uPh,0.,1.);                         // they move too quickly for you: smear
  float jit=h11(floor(uReal*24.)+floor(position.y*3.));
  float farK=smoothstep(6.,22.,length(cameraPosition-w.xyz));
  w.xyz+=(vec3(h11(jit*91.),h11(jit*37.),h11(jit*53.))-.5)*vec3(.95,1.85,.95)*fast*(1.-uSolid)*farK;
  #endif
  vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w;
}`;
const FRAG = /* glsl */`
uniform float uT,uReal,uTempo,uDial,uArrive,uBeat,uFog,uPh,uSolid,uAlpha,uPart,uSov; uniform vec3 uPlayer,uLight,uShade,uRim,uDir;
varying vec3 vN,vW,vP,vC; varying float vG; varying vec4 vA;
${NOISE}${SKY}
//DECL
void main(){
  vec3 V=cameraPosition-vW; float dist=length(V); V/=dist;
  #ifdef FLAT
  vec3 N=normalize(cross(dFdx(vW),dFdy(vW)));
  #else
  vec3 N=normalize(vN); 
  #endif
  if(dot(N,V)<0.)N=-N;
  if(dist<7.5&&h21(gl_FragCoord.xy)>smoothstep(3.,7.5,dist))discard;   // never let anything sit on the lens
  if(uPart>0.&&uSov<.5&&vW.z<uPlayer.z-7.&&abs(vW.x-uPlayer.x)<130.&&abs(vW.y-uPlayer.y)<170.&&h21(gl_FragCoord.xy+3.)<uPart)discard;
  vec3 col=vC; float glow=vG, alpha=uAlpha;
  //COLOR
  #ifdef PHASE
  float fast=clamp(uPh,0.,1.)*(1.-uSolid), slow=clamp(-uPh,0.,1.)*(1.-uSolid);
  float ign=fract(52.9829189*fract(dot(gl_FragCoord.xy+floor(uReal*30.)*vec2(5.588238,1.23456),vec2(.06711056,.00583715))));
  if(fast>.02&&ign<fast*.52)discard;
  float grey=dot(col,vec3(.3,.55,.15));
  col=mix(col,vec3(grey)*.75+uShade*.25,slow*.92); glow*=1.-.95*slow; glow+=uSolid*.12;
  #endif
  float kD=dot(N,normalize(uDir));
  float kLit=smoothstep(-.35,.55,kD);
  vec3 kL=mix(uShade,uLight,kLit);
  float kUp=N.y*.5+.5;
  vec3 c=col*kL*(.72+.38*kUp);
  c+=col*uLight*.16*smoothstep(.55,1.,kD);
  float fr=pow(1.-max(dot(N,V),0.),3.);
  c+=uRim*fr*.34*(1.-glow*.5);
  c=min(c,vec3(1.));                                    // only things that glow may bloom
  c=mix(c,col*(1.+glow*1.35),clamp(glow,0.,1.));
  //POST
  float kF=1.-exp(-pow(dist*uFog*mix(5.,1.,uArrive),1.6));
  c=mix(c,skyBase(-V),clamp(kF,0.,1.)*(uSov>.3?.5:1.)*(1.-.35*clamp(glow,0.,1.)));
  #ifdef FADE
  alpha*=1.-kF;
  #endif
  gl_FragColor=vec4(c,alpha);
}`;

export function makeEnv(l, fog = 0.0036) {
  const v = a => new T.Vector3(...hex(a));
  return { uSky: { value: l.sky.map(v) }, uFog: { value: fog }, uLight: { value: v(l.light) }, uShade: { value: v(l.shade) },
    uRim: { value: v(l.rim) }, uDir: { value: new T.Vector3(...l.dir) }, uAccent: { value: v(l.accent) } };
}

// opts: decl, local, world, color, post (GLSL), flat, phase, blend ('add'|'soft'), uniforms, side
export function mat(env, o = {}) {
  const fill = (src, k) => src.replace('//DECL', o.decl || '').replace('//LOCAL', o.local || '').replace('//WORLD', o.world || '').replace('//COLOR', o.color || '').replace('//POST', o.post || '');
  const m = new T.ShaderMaterial({
    uniforms: { ...U, ...env, uPh: { value: 0 }, uSolid: { value: 0 }, uSov: { value: 0 }, uAlpha: { value: o.alpha ?? 1 }, ...(o.uniforms || {}) },
    vertexShader: fill(VERT), fragmentShader: fill(FRAG),
    defines: { ...(o.flat ? { FLAT: 1 } : {}), ...(o.phase ? { PHASE: 1 } : {}), ...(o.fade ? { FADE: 1 } : {}) },
    side: o.side ?? T.DoubleSide,
  });
  if (o.blend) { m.transparent = true; m.depthWrite = false; if (o.blend === 'add') m.blending = T.AdditiveBlending; }
  return m;
}

// The dome behind everything, and the portal that shows the next world's dome.
export function domeMat(env, deco, portal) {
  return new T.ShaderMaterial({
    uniforms: { ...U, ...env, uOpen: { value: 0 }, uR: { value: 70 } },
    side: T.DoubleSide, depthWrite: !!portal, depthTest: !!portal, transparent: !!portal,
    vertexShader: portal
      ? `varying vec3 vW;varying vec2 vQ;uniform float uR;void main(){vQ=position.xy;vec4 w=modelMatrix*vec4(position*uR,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`
      : `varying vec3 vW;void main(){vW=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position*400.,1.);gl_Position=p.xyww;}`,
    fragmentShader: `${portal ? '#define PORTAL 1\n' : ''}uniform float uT,uReal,uTempo,uDial,uBeat,uOpen;uniform vec3 uPlayer,uLight,uShade,uRim,uAccent,uDir;varying vec3 vW;${portal ? 'varying vec2 vQ;' : ''}
${NOISE}${SKY}
// a ground plane h metres under the camera
vec2 plane(vec3 d,float h){return d.xz/max(-d.y,.06)*h+uPlayer.xz;}
// endless falling: three octaves of a plane rushing up, each fading in and out
#define ZOOM(res,fn,rate) {res=0.;for(int zi=0;zi<3;zi++){float zf=fract(uT*rate+float(zi)/3.);float zw=1.-abs(zf*2.-1.);res+=zw*fn(d.xz/max(-d.y,.08)*mix(9.,1.,zf)+float(zi)*17.3);}res/=1.5;}
${deco.decl || ''}
vec3 sky(vec3 d){vec3 c=skyBase(d);${deco.body || ''} return c;}
void main(){${portal ? `
  float r=length(vQ),a=atan(vQ.y,vQ.x);
  float edge=.93+.035*sin(a*7.+uReal*2.)*(1.-uOpen)+.03*vn(vec2(a*5.,uReal));
  if(r>edge)discard;
  vec3 d=normalize(vW-cameraPosition);
  vec3 c=sky(d); float rim=smoothstep(edge-.12,edge,r);
  c+=uRim*rim*rim*1.6; c=mix(vec3(1.)*1.3,c,smoothstep(0.,.35,uOpen));
  gl_FragColor=vec4(c,smoothstep(0.,.08,uOpen));` : `
  gl_FragColor=vec4(sky(normalize(vW)),1.);`}
}` });
}

// ---- geometry ----
const _m = new T.Matrix4(), _q = new T.Quaternion(), _e = new T.Euler(), _v = new T.Vector3(), _s = new T.Vector3(), _n = new T.Matrix3();
const S = {
  box: (w = 1, h = 1, d = 1) => new T.BoxGeometry(w, h, d),
  cyl: (r1 = 1, r2 = 1, h = 1, n = 12, open = false) => new T.CylinderGeometry(r1, r2, h, n, 1, open),
  cone: (r = 1, h = 1, n = 12) => new T.ConeGeometry(r, h, n),
  sph: (r = 1, a = 16, b = 12) => new T.SphereGeometry(r, a, b),
  dome: (r = 1, a = 16, b = 8, t = Math.PI / 2) => new T.SphereGeometry(r, a, b, 0, TAU, 0, t),
  ico: (r = 1, d = 0) => new T.IcosahedronGeometry(r, d),
  oct: (r = 1) => new T.OctahedronGeometry(r, 0),
  torus: (r = 1, t = .1, a = 8, b = 32, arc = TAU) => new T.TorusGeometry(r, t, a, b, arc),
  cap: (r = 1, l = 1, a = 4, b = 10) => new T.CapsuleGeometry(r, l, a, b),
  disc: (r = 1, n = 32) => new T.CircleGeometry(r, n),
  ring: (a = .8, b = 1, n = 48, th0 = 0, th = TAU) => new T.RingGeometry(a, b, n, 1, th0, th),
  plane: (w = 1, h = 1, a = 1, b = 1) => new T.PlaneGeometry(w, h, a, b),
  lathe: (pts, n = 24) => new T.LatheGeometry(pts.map(p => new T.Vector2(p[0], p[1])), n),
  tube: (pts, r = .1, n = 24, k = 6) => new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p))), n, r, k),
  poly: (pts, depth = 0, bevel = 0) => {          // flat outline, optionally extruded
    const sh = new T.Shape(pts.map(p => new T.Vector2(p[0], p[1])));
    if (!depth) return new T.ShapeGeometry(sh);
    const g = new T.ExtrudeGeometry(sh, { depth, bevelEnabled: !!bevel, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 1 }); g.translate(0, 0, -depth / 2); return g;
  },
  tris: list => {                                  // raw triangles: [[x,y,z]*3]*n
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(list.flat(2), 3)); g.computeVertexNormals(); return g;
  },
};
// k('box',[1,2,3],{c:'#fff',p:[x,y,z],r:[x,y,z],s:1,g:glow})
export class Kit {
  constructor() { this.pos = []; this.nor = []; this.col = []; this.glow = []; this.idx = []; }
  add(shape, args = [], o = {}) {
    const g = typeof shape === 'string' ? S[shape](...args) : shape;
    const s = o.s ?? 1; _s.set(...(Array.isArray(s) ? s : [s, s, s]));
    _m.compose(_v.set(...(o.p || [0, 0, 0])), _q.setFromEuler(_e.set(...(o.r || [0, 0, 0]))), _s);
    if (o.m) _m.premultiply(o.m);
    _n.getNormalMatrix(_m);
    const P = g.attributes.position, N = g.attributes.normal, base = this.pos.length / 3, c = o.c === undefined ? [1, 1, 1] : typeof o.c === 'string' ? hex(o.c) : o.c;
    const c2 = o.c2 === undefined ? null : typeof o.c2 === 'string' ? hex(o.c2) : o.c2;   // gradient along local y
    let y0 = 0, y1 = 1; if (c2) { g.computeBoundingBox(); y0 = g.boundingBox.min.y; y1 = g.boundingBox.max.y; }
    for (let i = 0; i < P.count; i++) {
      _v.fromBufferAttribute(P, i); const k = c2 ? (_v.y - y0) / (y1 - y0 || 1) : 0; _v.applyMatrix4(_m); this.pos.push(_v.x, _v.y, _v.z);
      _v.fromBufferAttribute(N, i).applyMatrix3(_n).normalize(); this.nor.push(_v.x, _v.y, _v.z);
      if (c2) this.col.push(c[0] + (c2[0] - c[0]) * k, c[1] + (c2[1] - c[1]) * k, c[2] + (c2[2] - c[2]) * k); else this.col.push(...c);
      this.glow.push(o.g || 0);
    }
    if (g.index) for (const i of g.index.array) this.idx.push(base + i); else for (let i = 0; i < P.count; i++) this.idx.push(base + i);
    g.dispose(); return this;
  }
  build() {
    const g = new T.BufferGeometry(), f = (n, a, k) => g.setAttribute(n, new T.Float32BufferAttribute(a, k));
    f('position', this.pos, 3); f('normal', this.nor, 3); f('aCol', this.col, 3); f('aGlow', this.glow, 1);
    g.setIndex(this.idx); g.computeBoundingSphere(); return g;
  }
}
export const kit = () => new Kit();
export const one = (shape, args, o) => new Kit().add(shape, args, o).build();
export const mesh = (geo, m, p) => { const k = new T.Mesh(geo, m); if (p) k.position.set(...p); return k; };

// Instances, split by depth so whole layers can be skipped. fn(o, i) fills in one instance; return false to skip it.
export function scatter(parent, geo, material, n, fn, { chunk = 260, margin = 12, order = 0 } = {}) {
  const buckets = new Map(), out = [];
  for (let i = 0; i < n; i++) {
    const o = { x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0, s: 1, c: [1, 1, 1], a: [0, 0, 0, 0] };
    if (fn(o, i) === false) continue;
    const k = Math.floor(o.y / chunk); if (!buckets.has(k)) buckets.set(k, []); buckets.get(k).push(o);
  }
  if (!geo.boundingSphere) geo.computeBoundingSphere();
  const gr = geo.boundingSphere.radius + geo.boundingSphere.center.length();
  for (const list of buckets.values()) {
    list.sort((a, b) => a.y - b.y);                // deepest first, so soft things blend correctly from above
    const g = new T.BufferGeometry(); g.index = geo.index; for (const k in geo.attributes) g.attributes[k] = geo.attributes[k];
    const col = new Float32Array(list.length * 3), A = new Float32Array(list.length * 4);
    const im = new T.InstancedMesh(g, material, list.length); im.renderOrder = order;
    const box = new T.Box3(); let big = 0;
    list.forEach((o, i) => {
      const s = Array.isArray(o.s) ? o.s : [o.s, o.s, o.s];
      _m.compose(_v.set(o.x, o.y, o.z), _q.setFromEuler(_e.set(o.rx, o.ry, o.rz)), _s.set(...s)); im.setMatrixAt(i, _m);
      const c = typeof o.c === 'string' ? hex(o.c) : o.c; col.set(c, i * 3); A.set(o.a, i * 4);
      box.expandByPoint(_v); big = Math.max(big, ...s.map(Math.abs));
    });
    g.setAttribute('iCol', new T.InstancedBufferAttribute(col, 3)); g.setAttribute('iA', new T.InstancedBufferAttribute(A, 4));
    im.boundingSphere = box.getBoundingSphere(new T.Sphere()); im.boundingSphere.radius += gr * big + margin;
    im.userData = { y0: box.min.y - gr * big - margin, y1: box.max.y + gr * big + margin, list };
    parent.add(im); out.push(im);
  }
  return out;
}

// Soft puffs: camera-facing cards with a noisy round edge.
export function puffMat(env, { bright = 0, edge = .5, wisp = 2.2, alpha = .8, drift = 0, extra = '' } = {}) {
  return mat(env, { blend: 'soft', alpha, fade: true,
    decl: 'varying vec2 vUv2;',
    local: 'vUv2=position.xy;',
    world: `vec3 ctr=M[3].xyz; ctr.xz+=${drift.toFixed(2)}*vec2(sin(uT*.2+A.x*9.),cos(uT*.17+A.x*7.)); float sz=length(M[0].xyz); vec3 fw=normalize(cameraPosition-ctr); vec3 rt=normalize(cross(vec3(0.,.02,1.),fw)); vec3 uv2=cross(fw,rt); w.xyz=ctr+(rt*position.x+uv2*position.y)*sz; vN=normalize(fw*.6+uv2*position.y+rt*position.x);`,
    color: `float r=length(vUv2); float nn=fbm(vUv2*${wisp.toFixed(2)}+vA.x*31.+vec2(uT*.02,0.)); float a=smoothstep(1.,${edge.toFixed(2)},r+nn*.75-.28); if(a<.01)discard; alpha*=a*smoothstep(4.,30.,dist); glow=${bright.toFixed(2)}; ${extra}`, post: 'c=mix(c,vC*uLight*1.02,.5);' });
}
export const puffGeo = () => one('plane', [2, 2]);
