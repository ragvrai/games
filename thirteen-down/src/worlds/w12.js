// XII. The Star Yard. Where the light is kept after.
import { kit, mesh, TAU, T, hex } from '../kit.js';

const BOIL = `float n1=fbm(vP.xy*3.+vP.z*2.+uT*.25); float n2=fbm(vP.yz*5.-uT*.35); float v=n1*.6+n2*.5;`;
export default {
  fog: .0021,
  weather: { color: '#cfe4ff', size: .03, n: 420, alpha: .9, shape: 3, glow: 1 }, mote: { color: '#9fe4ff' },
  deco: { decl: `float stars(vec3 d,float s,float th){vec3 q=d*s;vec3 id=floor(q);vec3 f=fract(q)-.5;float h=h21(id.xy+id.z*17.3);vec2 o=h22(id.yz+id.x*7.1)-.5;return step(th,h)*smoothstep(.22,.0,length(f-vec3(o,h-.5)*.5))*(.5+h);}`, body: `
    vec3 dr=d; dr.xz=rot(uT*.012)*dr.xz; vec2 g=dr.xz/(1.+abs(dr.y)); float n=fbm(g*3.+7.),n2=fbm(g*5.-n*2.); float band=exp(-pow((dot(dr,normalize(vec3(.4,.55,.7)))+.12*(n-.5))*3.2,2.));
    c+=vec3(.12,.30,.62)*smoothstep(.28,.75,n)*1.3*band; c+=vec3(1.,.34,.14)*smoothstep(.42,.8,n2)*band*1.2; c+=vec3(.05,.42,.46)*smoothstep(.45,.85,fbm(g*4.+20.))*.75; c*=1.-.7*smoothstep(.45,.7,fbm(g*7.+n*3.))*band;
    c+=vec3(1.,.95,.9)*stars(dr,38.,.80)*1.1+vec3(.7,.85,1.)*stars(dr,80.,.72)*.8+vec3(1.,.8,.6)*stars(dr,18.,.90)*1.8;` },
  folk: () => [{ kind: 'orbit', tempo: .16 }, { tempo: .2, vr: .75, sway: 3 }, { kind: 'orbit', tempo: .12 }, { tempo: .13, vr: .75, sway: 3 }, { kind: 'orbit', tempo: .1 }, { tempo: .08, vr: .75, sway: 2 }, { kind: 'orbit', tempo: .06, xp: 80 }, { tempo: .015, vr: .7, sway: 2, xp: 100 }].map(o => o.kind ? { x: 0, z: 0, ...o } : o),
  dress(e, w, m) {
    const i = e.idx; if (e.kind === 'orbit') { const g = new T.Group(), col = ['#ff5a2a', '', '#9fbfe0', '', '#ffc46a', '', '#ff8f7a'][i], sz = [6, 0, 2.6, 0, 4.5, 0, 5.5][i]; m.fragmentShader = m.fragmentShader.replace('  #ifdef PHASE', `  {${BOIL} col=mix(col*.22,col*.95+vec3(.10,.06,.02),smoothstep(.34,.72,v)); glow=.25+.75*smoothstep(.4,.8,v);}\n  #ifdef PHASE`); const o = mesh(kit().add('ico', [1, 4], { c: col }).build(), m); o.scale.setScalar(sz); g.add(o);
      const cor = mesh(kit().add('plane', [2, 2]).build(), w.mat({ blend: 'add', world: `vec3 ctr=M[3].xyz;vec3 fw=normalize(cameraPosition-ctr);vec3 rt=normalize(cross(vec3(0.,.02,1.),fw));vec3 u2=cross(fw,rt);w.xyz=ctr+(rt*position.x+u2*position.y)*${(sz * 3.4).toFixed(1)};`, color: `float r=length(vP.xy);float a=atan(vP.y,vP.x);alpha=.5*pow(max(0.,1.-r),2.6)*(.65+.5*vn(vec2(a*4.,uT*.7)))*smoothstep(.2,.3,r);col=vec3(${hex(col).map(v => v.toFixed(2)).join(',')});glow=1.;` })); cor.renderOrder = 3; cor.frustumCulled = false; g.add(cor);
      const rg = kit(); for (let j = 0; j < 40; j++) { const a = j * TAU / 40; rg.add('ico', [w.rng.r(.14, .5), 0], { c: '#8f9ab8', p: [Math.cos(a) * w.rng.r(11, 13), w.rng.r(-.5, .5), Math.sin(a) * w.rng.r(11, 13)] }); } const ro = mesh(rg.build(), w.mat({ flat: true })); g.add(ro); e.show = q => { g.position.set(e.at.x, e.at.y, e.at.z); o.rotation.y = q.T * .3; ro.rotation.y = q.T * .7; const s = e.state === 1 ? 1 + Math.sin(Math.min(1, e.joy * .7) * Math.PI) * 1.2 : 1; o.scale.setScalar(sz * s); }; return g; }
    const k = kit(); if (i === 1) { k.add('sph', [1, 20, 14], { c: '#e8ecf4' }); for (let j = 0; j < 4; j++) { const a = j * TAU / 4 + .4; k.add('cyl', [.03, .03, 4.4, 5], { c: '#b8c0d0', p: [Math.cos(a) * .9, -1.9, Math.sin(a) * .9], r: [Math.sin(a) * .4, 0, -Math.cos(a) * .4] }); } k.add('sph', [.16, 8, 6], { c: '#ff4a3a', g: 1, p: [0, 1.05, 0] }); }
    else if (i === 3) { k.add('cyl', [.7, .7, .6, 8], { c: '#c8ccd8' }).add('lathe', [[[0, 0], [.9, .15], [1.7, .6]], 26], { c: '#f0f2f8', p: [0, .4, 0] }).add('cyl', [.03, .03, 1, 4], { c: '#d9a441', p: [0, 1, 0] }).add('cyl', [.85, .85, .07, 30], { c: '#f2b93a', g: .5, p: [0, -.1, .74], r: [Math.PI / 2, 0, 0] }).add('box', [6, .07, .07], { c: '#b8c0d0', p: [3, -.1, 0], r: [0, .3, 0] }).add('box', [3, .1, .1], { c: '#b8c0d0', p: [-1.7, -.2, 0] }).add('cyl', [.3, .3, 1.2, 8], { c: '#6a6f80', p: [-3, -.3, 0] }); }
    else if (i === 5) { for (const [x, y, l, a] of [[-.45, .7, .8, .1], [-.15, .9, .95, .03], [.17, .88, .9, -.04], [.47, .65, .7, -.14]]) k.add('cap', [.16, l, 4, 8], { c: '#f4f1ea', p: [x, y + l * .4, 0], r: [.15, 0, a] }); k.add('sph', [.72, 14, 10], { c: '#f4f1ea', s: [1, 1.1, .55], p: [0, .2, 0] }).add('cap', [.17, .6, 4, 8], { c: '#f4f1ea', p: [.85, .35, .1], r: [0, 0, -.9] }).add('cyl', [.62, .7, .8, 16], { c: '#f4f1ea', p: [0, -.85, 0] }).add('torus', [.66, .1, 8, 24], { c: '#ff5a2a', p: [0, -.6, 0], r: [Math.PI / 2, 0, 0] }).add('torus', [.7, .09, 8, 24], { c: '#8f9ab8', p: [0, -1.25, 0], r: [Math.PI / 2, 0, 0] }); }
    else { k.add('oct', [1], { c: '#ffffff', g: 1, s: [.35, 2.6, .35] }).add('oct', [1], { c: '#ffffff', g: 1, s: [2.6, .35, .35] }).add('oct', [1], { c: '#cfe8ff', g: 1, s: [1.2, 1.2, .2], r: [0, 0, .785] }); }
    const o = mesh(k.build(), m); o.scale.setScalar([0, 2, 0, 1.9, 0, 2.6, 0, 2.2][i]); e.show = q => { o.position.set(e.at.x, e.at.y, e.at.z); o.rotation.set(-.6 + q.T * .1, e.phase + q.T * .3, i === 5 ? Math.sin(q.T * 1.4) * .35 + (e.state === 1 ? Math.sin(e.joy * 9) * .5 : 0) : .4); }; return o;
  },
  build(w) {
    const r = w.rng, rock = w.mat({ flat: true, local: `float q=vn(position.xy*2.+A.x*40.)+vn(position.yz*3.+A.x*20.);p*=.62+.42*q; {float t=uT*(A.y-.5)*.9;p.xz=rot(t)*p.xz;p.xy=rot(t*.6)*p.xy;}` });
    w.scatter(kit().add('ico', [1, 2], { c: '#6a7390' }).build(), rock, w.n(700), o => { [o.x, o.z] = w.polar(r() < .1 ? 14 : 32, 180); o.y = w.y(); o.s = Math.pow(r(), 3) * 13 + .5; o.ry = r.r(0, 6); o.a = [r(), r(), 0, 0]; o.c = r.pick(['#ffffff', '#c8d4ff', '#ffc8a0', '#8f9ab8']); });
    // planets, cracked and still warm inside
    const pm = w.mat({ color: `float n1=fbm(vP.xy*2.3+vA.x*30.+vP.z),n2=fbm(vP.yz*3.1+vA.x*11.); float cr=abs(n1-n2); float bandy=sin(vP.y*9.+n1*6.+vA.x*20.)*.5+.5; col=mix(col*.55,col*1.25,bandy*.6+n2*.4); if(vA.y>.5){float k=smoothstep(.05,.0,cr); col=mix(col*.4,vec3(1.,.42,.12),k); glow=k*(.7+.4*sin(uT*1.5+vA.x*30.));}` });
    w.scatter(kit().add('sph', [1, 40, 28], { c: '#fff' }).build(), pm, w.n(38), o => { [o.x, o.z] = w.polar(74, 190); o.y = w.y(); o.s = r.r(12, 44); o.rz = r.r(-.6, .6); o.a = [r(), r(), 0, 0]; o.c = r.pick(['#5f9fd0', '#d9885a', '#9f8fc8', '#d8c8a0', '#4fae9f']); });
    w.scatter(kit().add('ring', [1.3, 2.1, 90], { c: '#fff', r: [-Math.PI / 2, 0, 0] }).build(), w.mat({ blend: 'soft', alpha: .8, color: `float r=length(vP.xz); alpha*=smoothstep(.2,.7,vn(vec2(r*26.,vA.x*9.)))*smoothstep(1.3,1.4,r)*smoothstep(2.1,2.,r);glow=.1;` }), w.n(14), o => { [o.x, o.z] = w.polar(85, 190); o.y = w.y(); o.s = r.r(12, 28); o.rx = r.r(-.6, .6); o.rz = r.r(-.6, .6); o.c = r.pick(['#ffd8b0', '#b8d8ff']); o.a = [r(), 0, 0, 0]; }, { margin: 40, order: 1 });
    // dead machinery
    const pn = kit().add('box', [7, .12, 3], { c: '#1f3f78' }).add('box', [.5, .5, 4], { c: '#c8ccd8', p: [4, 0, 0] }).add('box', [7, .12, 3], { c: '#1f3f78', p: [8, 0, 0], r: [.3, 0, 0] }); for (let i = 0; i < 6; i++) pn.add('box', [.06, .16, 3.04], { c: '#9fb8e0', p: [-3 + i * 1.2, 0, 0] }); w.scatter(pn.build(), w.mat({}), w.n(60), o => { [o.x, o.z] = w.polar(30, 90); o.y = w.y(); o.s = r.r(.7, 2); o.rx = r.r(0, 6); o.ry = r.r(0, 6); o.rz = r.r(0, 6); });
    const N = w.n(15), geo = kit().add('ico', [1, 3], { c: '#7a84a4' }).build(); w.scatter(geo, w.mat({ flat: true, local: `float q=vn(position.xy*2.+A.x*40.)+vn(position.yz*3.+A.x*20.);p*=.72+.36*q;`, color: `float k=smoothstep(.06,.0,abs(fbm(vP.xy*2.5+vA.x*20.)-fbm(vP.yz*2.5+3.)));col=mix(col,vec3(1.,.45,.14),k);glow=k*.9;` }), N, (o, i) => { const y = -w.len * (i + .8) / (N + .4), [x, z] = w.polar(9, 25), q = r.r(4, 7); if (!w.disc(x, y, z, q, 'an asteroid')) return false; o.x = x; o.y = y; o.z = z; o.s = q * 1.05; o.a = [r(), 0, 0, 0]; });
  },
  sovereign(w) {
    const g = new T.Group(), Z = -150, bh = mesh(kit().add('plane', [2, 2]).build(), w.mat({ blend: 'soft', alpha: 1, world: `vec3 ctr=M[3].xyz;vec3 fw=normalize(cameraPosition-ctr);vec3 rt=normalize(cross(vec3(0.,1.,0.),fw));vec3 u2=cross(fw,rt);w.xyz=ctr+(rt*position.x+u2*position.y)*150.;`, color: `
      vec2 q=rot(-.22)*vP.xy*2.4; float r=length(q); float R=.42; float t=uReal*.35;
      vec3 acc=vec3(0.); alpha=0.;
      // the disc, seen nearly edge-on
      vec2 e=vec2(q.x,q.y*5.2); float er=length(e),ea=atan(e.y,e.x); float dk=smoothstep(.62,.72,er)*smoothstep(2.2,1.0,er); float sw=fbm(vec2(er*7.,ea*2.+t*6./max(er,.3)))*.8+fbm(vec2(er*22.,ea*3.+t*9./max(er,.3)))*.5; float dop=1.+.75*q.x/max(r,.2)*-1.; vec3 hot=mix(vec3(1.,.36,.10),vec3(1.,.90,.70),smoothstep(1.5,.7,er))*sw*dop*1.5;
      // and bent up over the top of it by its own weight
      float hr=abs(r-R*1.32); float ar=smoothstep(.17,.0,hr)*(.45+.8*fbm(vec2(atan(q.y,q.x)*3.+t*4.,r*16.))); float ph=smoothstep(.022,.0,abs(r-R*1.06));
      acc+=vec3(1.,.55,.22)*ar*1.2*dop+vec3(1.,.92,.8)*ph*1.8; alpha=max(alpha,max(ar,ph)); float hole=smoothstep(R*1.03,R,r); acc*=1.-hole; alpha=max(alpha,hole);
      float front=step(q.y,0.)+(1.-step(q.y,0.))*(1.-hole); acc=mix(acc,hot,dk*front*clamp(sw*1.3,0.,1.)); alpha=max(alpha,dk*front*clamp(sw*1.4,0.,1.)); 
      float hz=exp(-r*1.6)*.35; acc+=vec3(.9,.35,.15)*hz*(1.-hole)*(1.-alpha); alpha=max(alpha,hz*.6);
      col=acc; glow=1.; alpha*=smoothstep(2.4,1.9,r);`, post: 'c=acc;' }), [0, 26, Z]); bh.frustumCulled = false; bh.renderOrder = 2; g.add(bh);
    const m = w.mat({ flat: true, local: `float q=vn(position.xy*2.+A.x*40.);p*=.7+.4*q;` }), old = w.group; w.group = g; w.scatter(kit().add('ico', [1, 1], { c: '#8f9ab8' }).build(), m, 160, (o, i) => { const a = i * 2.4, q = 74 + (i % 40) * 1.5; o.x = Math.cos(a) * q; o.z = Z + Math.sin(a) * q * .5; o.y = 26 + Math.cos(a) * 16 + w.rng.r(-4, 4); o.s = w.rng.r(.6, 3); o.a = [w.rng(), 0, 0, 0]; }, { chunk: 1e6 }); w.group = old;
    return { group: g, look: [0, 20, Z], update() {} };
  },
};
