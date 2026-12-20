'use strict';
const W=672,H=336,D=3,r=Math.round,textureNames=['hall','cast'];
const screen=canvas.getContext('2d'),back=document.createElement('canvas'),film=document.createElement('canvas');
for(const el of [back,film]){el.width=W*D;el.height=H*D}
const bg=back.getContext('2d'),ctx=film.getContext('2d');
const themes=['Grand Junction','Blue Hour','Last Light'].map(x=>[x]);
const gold='#ffce56',dark='#071319';
function station(i){
 if(!artReady)return;
 bg.save();bg.filter=['none','hue-rotate(174deg) saturate(.53) brightness(.98)','sepia(.36) hue-rotate(-24deg) saturate(1.2)'][i];
 bg.drawImage(textures.hall,0,0,W*D,H*D);bg.restore();
 const v=bg.createRadialGradient(336*D,185*D,99*D,336*D,163*D,381*D);
 v.addColorStop(0,'#00131a08');v.addColorStop(.74,'#03111c2e');v.addColorStop(1,'#000c17a8');
 bg.fillStyle=v;bg.fillRect(0,0,W*D,H*D)
}
function oval(x,y,w,h,color){
 ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,tau);ctx.fill()
}
function line(c,x,y,u,v,col,w){
 c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()
}
function ring(c,x,y,r,col,w){
 c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.arc(x,y,r,0,tau);c.stroke()
}
function label(s,x,y,color,width=30){
 ctx.fillStyle=dark;ctx.fillRect(x-width/2,y-6,width,11);
 ctx.textAlign='center';ctx.font='bold 7px monospace';ctx.fillStyle=color;ctx.fillText(s,x,y+2)
}
function gate(y,t){
 const x=647,k='#65ffc9';
 ctx.save();ctx.shadowColor=k;ctx.shadowBlur=12;
 for(let j=-1;j<=1;j++)line(ctx,x-8,y+j*10,x+1,y,k,1.5);
 line(ctx,x+4,y-16,x+4,y+16,k,2);
 ctx.restore();label('EXIT',x-2,y-26,k);
 ctx.fillStyle='#19ddad26';ctx.fillRect(632,y-17,40,34);
 line(ctx,x-13+2*sin(t*4),y-4,x-9+2*sin(t*4),y,'#fff',1.4);
 line(ctx,x-13+2*sin(t*4),y+4,x-9+2*sin(t*4),y,'#fff',1.4)
}
function suitcase(x,y,t){
 oval(x,y,14,5,'#28190d80');
 ctx.save();ctx.strokeStyle=gold;ctx.lineWidth=.95;
 ctx.beginPath();ctx.ellipse(x,y,15+sin(t*4)*2,6,0,0,tau);ctx.stroke();
 ctx.translate(x,y);ctx.lineJoin='round';
 ctx.strokeStyle=dark;ctx.lineWidth=2;ctx.strokeRect(-4,-15,8,4);ctx.strokeRect(-10,-12,20,12);
 const shade=ctx.createLinearGradient(0,-12,0,0);
 shade.addColorStop(0,'#fff5b0');shade.addColorStop(.18,gold);shade.addColorStop(1,'#bc6405');
 ctx.fillStyle=shade;ctx.fillRect(-10,-12,20,12);
 for(let i of [-6,6])line(ctx,i,-12,i,0,'#6d371d',1.6);
 ctx.fillStyle='#fff9d7';ctx.fillRect(-2,-8,4,3);ctx.restore()
}
// Sprite crops use original atlas coordinates. The head anchor is shared by
// animation, collision detection and the precision camera.
const figures=[
 // left, top, right, hem, center, head X, head Y, leg color
 [0,54,284,669,171,203,121,'#28262a'],[329,75,599,655,466,487,135,'#b7764e'],
 [581,53,878,666,757,789,119,'#44372f'],[950,75,1190,508,1048,1072,134,'#222732'],
 [1174,91,1482,678,1331,1344,150,'#995f3c'],[1490,72,1749,648,1631,1654,136,'#413e30']
];
function bob(a){return a.moving?abs(sin(a.phase))*1.3:0}
function headPoint(a){
 const [l,top,right,hem,center,hx,hy]=figures[a.face],s=scaleAt(a.y);
 return {x:a.x+a.dir*(hx-center)*.058*s,y:a.y+(-45+(hy-top)*.058-bob(a))*s}
}
function person(a,reflect=false,ctxOverride=null){
 const ctx=ctxOverride||film.getContext("2d");
 const [l,top,right,hem,center,hx,hy,cloth]=figures[a.face],s=scaleAt(a.y);
 const stride=a.moving?sin(a.phase):0,lift=bob(a);
 ctx.save();ctx.translate(a.x,a.y);
 ctx.scale(s*a.dir,reflect?-s*.49:s);
 if(reflect)ctx.globalAlpha=.135;
 ctx.lineCap='round';
 for(const j of [-1,1]){
  const step=stride*j,foot=step*6.1+2*j;
  const h=a.moving?max(0,j*cos(a.phase))*3.2:0;
  const knee=foot*.49+max(0,h)*.72,skirt=a.face===1||a.face===4;
  const shade=ctx.createLinearGradient(knee-2,-10-h,knee+2,-10-h);
  shade.addColorStop(0,'#1a1216');shade.addColorStop(.58,cloth);
  shade.addColorStop(1,skirt?'#dfae7f':'#665442');
  line(ctx,j*1.6,-20-lift,knee,-10-h,shade,skirt?3.6:4.95);
  line(ctx,knee,-10-h,foot,-2-h,shade,skirt?2.7:4.3);
  line(ctx,foot-.65,-1.35-h,foot+3,-1.1-h,'#17161b',2.3);
  line(ctx,foot+1,-2.2-h,foot+2.4,-2.05-h,'#b79677',.48)
 }
 const u=textures.cast.width/1774,v=textures.cast.height/887;
 ctx.drawImage(textures.cast,l*u,top*v,(right-l)*u,(hem-top)*v,(l-center)*.058,-45-lift,(right-l)*.058,(hem-top)*.058);
 ctx.restore()
}
function scope(x,y,radius,visible,zoom=2.75){
 const c=screen;c.save();c.translate(x,y);
 c.shadowColor='#0009';c.shadowBlur=24;ring(c,0,0,radius,'#060b0f',5);
 c.shadowBlur=0;c.beginPath();c.arc(0,0,radius,0,tau);c.clip();
 c.fillStyle=dark;c.fillRect(-radius,-radius,2*radius,2*radius);
 const src=radius/zoom;
 c.drawImage(film,(x-src)*D,(y-src)*D,2*src*D,2*src*D,-radius,-radius,2*radius,2*radius);
 // Resample nearby people directly from the original artwork inside the lens.
 c.save();c.scale(zoom,zoom);c.translate(-x,-y);
 for(const a of visible)if(abs(a.x-x)<src+15&&a.y>=y-src&&a.y-55<=y+src)person(a,false,c);
 c.restore();
 const glass=c.createRadialGradient(0,0,radius*.5,0,0,radius);
 glass.addColorStop(0,'#002c3900');glass.addColorStop(.87,'#0734402b');glass.addColorStop(1,'#000813e5');
 c.fillStyle=glass;c.fillRect(-radius,-radius,2*radius,2*radius);
 ring(c,0,0,radius-1,'#ffeecc96',.6);
 for(let k=0;k<4;k++){
  line(c,5,0,radius,0,'#0a1018',.62);line(c,radius*.71,0,radius,0,'#0a1018',1.8);
  for(let j=10;j<radius*.72;j+=5)line(c,j,-1.6,j,1.6,'#121619',.6);
  c.rotate(pi/2)
 }
 ring(c,0,0,4.4,'#2a0604ab',1.1);ring(c,0,0,4.4,'#ff6643',.62);
 ring(c,0,0,.74,'#ff4124',1.25);c.restore()
}
function rifle(){
 if(!audioCtx||muted)return;
 const a=audioCtx,buf=a.createBuffer(1,r(a.sampleRate*.5),a.sampleRate),data=buf.getChannelData(0);
 for(let i=0;i<data.length;i++)data[i]=(rand()*2-1)*Math.exp(-i/data.length*8);
 const src=a.createBufferSource(),lp=a.createBiquadFilter(),v=a.createGain();
 src.buffer=buf;lp.frequency.value=4300;lp.frequency.exponentialRampToValueAtTime(200,a.currentTime+.16);v.gain.value=.49;
 src.connect(lp).connect(v).connect(a.destination);src.start();
 beep(170,.29,'sine',.32,34);beep(2050,.09,'triangle',.05,640,.22)
}
function impact(shot,age){
 if(age<0||age>.55)return;
 const c=screen,{x,y}=shot;
 c.save();c.globalAlpha=max(0,1-age*2);
 if(age<.16){
  const tail=c.createLinearGradient(W*.56,H,x,y);
  tail.addColorStop(0,'#ffd76900');tail.addColorStop(.85,'#ffc164b3');tail.addColorStop(1,'#fff');
  c.shadowBlur=8;c.shadowColor=gold;line(c,W*.56,H,x,y,tail,1.35);c.shadowBlur=0;
  c.fillStyle='#ffda8824';c.fillRect(0,0,W,H)
 }
 c.translate(x,y);
 for(let i=0;i<12;i++){
  c.rotate(tau/12);const z=(i%5+2)*age*10;
  line(c,z,0,z+2,0,gold,.84)
 }
 c.rotate(pi/4);
 for(let i=0;i<4;i++){line(c,4,0,9,0,shot.hit?'#ff583a':'#fff',1.5);c.rotate(pi/2)}
 c.restore()
}
