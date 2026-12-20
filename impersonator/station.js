'use strict';
// All world coordinates are pixels on the 672 by 336 film.
const W=672,H=336,screen=canvas.getContext('2d'),back=document.createElement('canvas'),film=document.createElement('canvas');
for(const el of [back,film]){el.width=W;el.height=H}
const bg=back.getContext('2d'),ctx=film.getContext('2d');
let g=bg,seed=23;
const rnd=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296),r=Math.round;
function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(r(x),r(y),r(w),r(h))}
function oval(x,y,a,b,c){g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,0,0,tau);g.fill()}
function line(x,y,X,Y,c,w=1){g.beginPath();g.strokeStyle=c;g.lineWidth=w;g.moveTo(x,y);g.lineTo(X,Y);g.stroke()}
function shape(pts,c){g.fillStyle=c;g.beginPath();for(let i=0;i<pts.length;i+=2)g.lineTo(r(pts[i]),r(pts[i+1]));g.closePath();g.fill()}
function txt(s,x,y,size,color,ff='monospace'){
 g.textAlign='center';g.font='bold '+size+'px '+ff;g.fillStyle=color;g.fillText(s,x,y)
}
function grad(y,h,...colors){
 let c=g.createLinearGradient(0,y,0,y+h);colors.forEach((v,i)=>c.addColorStop(i/(colors.length-1),v));return c
}
function glow(x,y,n,c){let l=g.createRadialGradient(x,y,0,x,y,n);l.addColorStop(0,c);l.addColorStop(1,'#ffbc6200');rect(x-n,y-n,n*2,n*2,l)}
const themes=[
 ['Grand Junction','#ffcc80','#ffe6a4','#c28a68','#835255','#8a5346','#c9865b','#e6ac72','#ffdb92','#ffda89'],
 ['Blue Hour','#6466aa','#feb694','#785d85','#3b405f','#4e4560','#86728a','#a18890','#ffc58b','#b6a1de'],
 ['Palm Terminal','#67c5bf','#f7f1b0','#74a99d','#36696b','#376260','#899b79','#b8b580','#ffe9a5','#d2f8ac']
];
const dark='#211e2c',rail='#3a2c35',copper='#bb7754',gold='#edb763',light='#fff0ae';
function plant(x,y,s=1){
 g.save();g.translate(r(x),r(y));g.scale(s,s);
 oval(5,0,20,4,'#33202c55');
 for(let k=0;k<28;k++){
  let a=(rnd()-.5)*2.7,len=12+rnd()*22,u=r(sin(a)*len),v=r(-cos(a)*len-12);
  line(0,-7,u,v,'#353e32',1.5);
  let col=['#19363a','#284537','#376144','#617941','#94a348'][Math.floor(k/6)];
  shape([u,v,u*.5+4,v*.6-7,0,-8,u*.6-4,v*.6-6],col);
  rect(u,v,3,2,k%2?'#53773d':'#748d40')
 }
 rect(-10,-14,20,15,rail);rect(-8,-11,15,10,'#a85b3e');rect(-8,-10,4,9,copper);rect(-12,-15,24,4,'#723a36');rect(-11,-15,21,1,gold);
 g.restore()
}
function bench(x,y){
 oval(x+4,y+1,28,3,'#3b252e50');
 for(let j of [-20,18])rect(x+j,y-17,3,18,dark);
 for(let j of [-17,-13,-9,-6]){rect(x-24,y+j,48,3,'#673837');rect(x-24,y+j,46,1,'#d2854e')}
 for(let j of [-24,22]){rect(x+j,y-10,3,10,rail);rect(x+j,y-10,3,1,gold)}
}
function lightPost(x,y){
 let top=y-53;
 oval(x+2,y+1,11,3,'#32243155');
 rect(x-2,top,4,52,dark);rect(x-1,top,1,49,'#916452');rect(x-5,y-6,10,6,rail);rect(x-7,y-2,14,3,dark);
 for(let a of [-1,1]){
  line(x,top+13,x+a*11,top+3,dark,2);
  rect(x+a*10-4,top-5,8,11,rail);rect(x+a*10-3,top-4,6,8,light);rect(x+a*10-5,top-7,10,3,dark);
  glow(x+a*10,top,13,'#ffd76cb8')
 }
 oval(x,top-4,5,6,light);glow(x,top-4,13,'#ffd76caa')
}
function station(theme){
 g=bg;seed=515+theme;const [,sky,sky2,far,near,brick,tone,floor,sun,ray]=themes[theme];
 rect(0,0,W,H,brick);rect(0,0,W,126,grad(0,126,sky,sky2,sun));
 for(let k=0;k<2;k++){
  for(let x=-5;x<W;){
   const w=8+Math.floor(rnd()*21),y=r(25+42*rnd()+k*22);
   rect(x,y,w,120-y,k?near:far);rect(x+2,y-3,w-5,4,k?near:far);if(rnd()>.52)rect(x+4,y-10,1,12,k?near:far);
   for(let u=3;u<w-3;u+=4)for(let v=y+3;v<100;v+=6)if(rnd()>.35)rect(x+u,v,2,3,rnd()>.25?'#ffe6a44c':sun);
   x+=w+3
  }
 }
 rect(0,0,W,105,grad(0,105,'#ffcd7000',sun+'88'));
 // Arched iron window frames, fanlights and the platform beyond.
 for(let x=66;x<W;x+=135){
  g.strokeStyle=rail;g.lineWidth=9;g.beginPath();g.arc(x,67,63,pi,tau);g.stroke();
  for(let j=-2;j<=2;j++)line(x,69,x+59*sin(j*.53),69-59*cos(j*.53),rail,2);
  for(let j=-4;j<=4;j++)rect(x+j*13,67,2,39,rail);
  rect(x-60,66,120,3,rail);rect(x-60,71,120,1,near);
  for(let u of [-1,1]){rect(x+u*39,24,3,81,rail);rect(x+u*13,11,3,93,rail)}
  g.lineWidth=2;g.strokeStyle='#5a3936';g.beginPath();g.arc(x,67,56,pi,tau);g.stroke()
 }
 rect(0,88,W,5,rail);rect(0,89,W,1,gold);
 rect(0,93,W,26,grad(93,26,near,dark));rect(0,112,W,5,rail);
 for(let i=0;i<137;i++){
  const x=rnd()*W,y=100-rnd()*5;
  rect(x,y,3,10,'#2c2832aa');rect(x-1,y-2,4,4,'#352336bf');
 }
 for(let j=0;j<60;j++){rect(j*12,103,2,13,dark);rect(j*12,103,1,11,copper)}
 rect(0,102,W,2,dark);rect(0,101,W,1,gold);
 // A tiled floor with vanishing lines, inlaid brass and reflections.
 rect(0,116,W,220,grad(116,204,tone,floor,tone));
 for(let i=0;i<11;i++){
  const y=r(116+i*14+i*i*.95),y2=r(116+(i+1)*14+(i+1)**2*.95);
  for(let j=-14;j<=14;j++){
   let X=(u,v)=>336+(u-.5)*(32+(v-116)*.14);
   shape([X(j,y),y,X(j+1,y),y,X(j+1,y2),y2,X(j,y2),y2],(j+i)%2?'#4826300e':'#ffffca19');
   line(X(j,y),y,X(j,y2),y2,'#46232343');
   if(rnd()<.35)rect(X(j,y)+4,y+4,4+rnd()*11,1,'#ffffc532')
  }
  rect(0,y,W,1,'#652c273d');rect(0,y+1,W,1,'#fff4af40')
 }
 for(const j of [119,127,304,309]){rect(0,j,W,2,'#69433d94');rect(0,j,672,1,'#fdd58c82')}
 for(let x=9;x<W;x+=17)rect(x,123,8,1,'#48312f99');
 for(let k=0;k<1850;k++)rect(rnd()*W,117+rnd()*219,rnd()*3+1,1,rnd()<.5?'#502c2919':'#ffefb51a');
 for(let x=-2;x<W+140;x+=135){
  shape([x+7,117,x+117,117,x-2,336,x-222,336],ray+'45');
  shape([x+25,117,x+32,117,x-165,336,x-179,336],ray+'52');
  shape([x+79,117,x+82,117,x-47,336,x-58,336],near+'20');
 }
 for(let x=-2;x<=W+3;x+=135){
  shape([x-14,123,x+14,123,x-93,212,x-135,212],near+'44');
  for(let j=0;j<4;j++){
   const h=[124,115,109,103][j],w=[34,26,20,14][j];
   rect(x-w/2,0,w,h,j%2?brick:rail);
   rect(x-w/2,0,2,h,j%2?gold:copper)
  }
  for(let y=5;y<=101;y+=9){rect(x-8,y,16,1,'#341e3099');rect(x+(y%2?1:-5),y,1,9,'#341e3055')}
  for(let y of [12,55,61,98,105,116]){rect(x-14,y,28,4,rail);rect(x-14,y,28,1,gold)}
  rect(x-4,68,8,15,dark);rect(x-3,69,6,12,light);glow(x,75,24,'#ffd66dcc')
 }
 for(let x of [65,200,472,608]){
  for(let u of [-31,31])rect(x+u,0,2,55,dark);
  let y=x===65||x===608?60:45;
  rect(x-43,y-4,86,27,dark);rect(x-41,y-2,82,23,'#77513b');rect(x-40,y-1,80,21,'#25222b');
  txt(x===65?'TICKETS':x===608?'PLATFORM  3':x===200?'DEPARTURES':'ARRIVALS',x,y+7,7,sun);
  for(let j=0;j<2;j++)for(let z=0;z<23;z++)if(z!==6&&z!==17){rect(x-34+z*3,y+10+5*j,2,rnd()*2+1,rnd()>.18?gold:'#f9e5c7')}
 }
 rect(0,0,W,8,dark);rect(0,8,W,2,copper);rect(0,11,W,2,rail);
 for(let x=0;x<672;x+=18)rect(x,6,3,1,'#d89058');
 // Suspended brass clock.
 for(let x of [322,350])rect(x,0,3,34,dark);
 for(const [rad,c] of [[30,dark],[28,copper],[26,gold],[25,rail],[22,light]])oval(336,48,rad,rad,c);
 for(let i=0;i<60;i++){
  let f=i*tau/60,len=i%5?19:16;
  line(336+cos(f)*len,48+sin(f)*len,336+cos(f)*21,48+sin(f)*21,dark,i%5?.6:1.6)
 }
 line(336,48,326,42,dark,2.5);line(336,48,348,37,dark,2);oval(336,48,2.5,2.5,rail);
 rect(303,83,66,23,dark);rect(305,85,62,19,brick);rect(306,86,60,17,'#332630');txt('CENTRAL',336,98,11,light);
 for(let x of [24,111,155,247,290,382,426,517,559,650])plant(x,127,.8);
 for(let x of [69,200,472,607])bench(x,132);
 for(let x of [2,652]){
  rect(x,122,18,214,rail);rect(x+1,120,14,214,brick);
  for(let j=0;j<14;j++){rect(x,134+16*j,17,2,rail);rect(x,136+16*j,14,1,copper)}
 }
 // Lower rail and corner flower beds.
 rect(0,328,672,8,rail);rect(0,328,672,2,gold);
 for(let x=0;x<673;x+=34){rect(x,322,5,14,dark);rect(x,322,5,2,copper)}
 for(let x of [38,633]){bench(x,319);lightPost(x<200?20:651,305)}
 for(let x of [0,44,624,670]){
  plant(x,344,1.6);plant(x+13,351,1.2)
 }
 if(theme===1)rect(0,0,W,H,'#20336624');
 const shade=g.createRadialGradient(336,169,85,336,169,383);shade.addColorStop(0,'#09071b00');shade.addColorStop(.75,'#160f200a');shade.addColorStop(1,'#160f2075');rect(0,0,W,H,shade);
 g=ctx
}
function gate(y,t){
 rect(635,y-50,37,62,dark);rect(638,y-48,34,58,'#25574d');rect(642,y-43,30,49,'#102e2b');rect(643,y-43,2,49,'#7cc98d');
 rect(627,y-54,44,16,'#193832');rect(628,y-53,42,14,'#56d9a0');rect(630,y-52,38,12,'#163936');txt('EXIT',649,y-43,10,'#adffbd');
 shape([640,y+6,672,y+6,672,y+12,607,y+12],'#78ff9d45');
 glow(654,y-15,40,'#53ffbe3d');
 for(let j=0;j<2;j++){let x=r(651+sin(t*4)*2)+j*7;shape([x,y-23,x+6,y-17,x,y-11,x,y-15,x+2,y-17,x,y-19],'#84ffac')}
}
function suitcase(x,y,t){
 const b=r(2*sin(t*4));x=r(x);y=r(y);oval(x,y,14,4,'#57352c66');glow(x,y-7,22,'#fff14599');
 rect(x-10,y-12,20,13,dark);rect(x-9,y-11,18,10,'#ee8824');rect(x-9,y-11,18,4,'#ffda48');rect(x-5,y-15,10,4,dark);rect(x-3,y-14,6,2,'#ffd958');rect(x-1,y-8,3,4,light);
 for(let u of [-6,5])rect(x+u,y-11,2,10,'#a15328');
 shape([x-8,y-29+b,x+8,y-29+b,x,y-19+b],dark);
 shape([x-5,y-28+b,x+5,y-28+b,x,y-22+b],'#ffe041')
}
