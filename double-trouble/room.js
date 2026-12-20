'use strict';
// Logical coordinates are independent of retina resolution.
const W=1200,H=600,FLOOR=527,ink='#282037',white='#fffbee',yellow='#ffdc46',orange='#ff7654',violet='#ad89ff',red='#ff5145',teal='#5bd7c2';
const view=canvas.getContext('2d'),wall=document.createElement('canvas');
wall.width=canvas.width;wall.height=canvas.height;
let c=wall.getContext('2d');
function base(){c.setTransform(1.5,0,0,1.5,0,0);c.lineJoin=c.lineCap='round'}
function saveAt(x,y,angle=0,sx=1,sy=sx){c.save();c.translate(x,y);c.rotate(angle);c.scale(sx,sy)}
function back(){c.restore()}
function paint(p,color,width=4,stroke=ink){
 if(color){c.fillStyle=color;c.fill(p)}
 if(width){c.lineWidth=width;c.strokeStyle=stroke;c.stroke(p)}
}
function box(x,y,w,h,r,col,b=4,edge=ink){const p=new Path2D();p.roundRect(x,y,w,h,r);paint(p,col,b,edge)}
function circle(x,y,a,b,col,d=4,edge=ink){const p=new Path2D();p.ellipse(x,y,a,b,0,0,tau);paint(p,col,d,edge)}
function path(d,col,w=4,stroke=ink){paint(new Path2D(d),col,w,stroke)}
function stroke(d,col=ink,w=4){path(d,null,w,col)}
function text(s,x,y,sz,color=ink){c.fillStyle=color;c.textAlign='center';c.font='900 '+sz+'px Inter, sans-serif';c.fillText(s,x,y)}
function star(x,y,s,color=white){
 saveAt(x,y,0,s);
 path('M0-14 Q2-1 12 0 Q2 2 0 14 Q-2 2-12 0 Q-2-1 0-14Z',color,1.8);back()
}
const wood='#844858',wine='#8d4c55',ed='#574451';
function pot(x,y,s){
 saveAt(x,y,0,s);circle(3,3,53,8,'#64355032',0);
 for(const [a,dy,clr] of [[-1,-36,'#48a784'],[1,-35,'#38997d'],[-.54,-41,'#64bc78'],[.6,-44,'#65cd82'],[0,-46,'#8fd771']]){
  saveAt(0,dy,a);
  path('M0 8 Q-33-37 -3-95 Q29-68 0 8Z',clr,3,ed);
  stroke('M0 2Q-5-30 -2-66','#368768',3);back()
 }
 path('M-36-56L-28-6Q-27 1-20 1H20Q28 1 29-6L36-56Z','#f28962',3,ed);
 path('M12-5H24L30-48H19Z','#da6651',0);
 box(-40,-61,80,14,4,'#ffad6b',3,ed);stroke('M-22-35l2 16','#ffd9a1',5);back()
}
function picture(x,y,w,h,a,mode){
 saveAt(x,y,a);box(-w/2+6,-h/2+7,w,h,5,'#34635f40',0);
 box(-w/2,-h/2,w,h,4,'#f6b378',3,ed);box(-w/2+8,-h/2+8,w-16,h-16,1,white,2,ed);
 if(mode===1){
  box(-w/2+15,-h/2+16,w-30,h-32,0,'#ffb69e',0);
  circle(12,-10,17,17,'#ffec83',0);
  path('M-39 15L-19-6L5 12L21 0L39 15V24H-39Z','#6a95a0',0)
 }else{
  circle(0,0,28,28,'#ffcf54',2.5,ed);circle(-10,-4,3,6,ed,0);circle(10,-4,3,6,ed,0);
  stroke('M-11 7Q0 21 11 7',ed,3)
 }
 back()
}
function room(){
 base();box(0,0,W,H,0,'#95dec9',0);
 for(let x=0;x<1210;x+=55){
  box(x,0,26,398,0,'#effed528',0);
  for(let y=13;y<350;y+=55){
   saveAt(x+13,y);path('M0-4L3 0L0 4L-3 0Z','#4a9e882d',0);back()
  }
 }
 box(0,331,W,130,0,'#66b5aa',0);
 for(let x=-10;x<W;x+=41){
  box(x,332,3,130,0,'#498d8c',0);box(x+3,334,3,130,0,'#91d6b4',0)
 }
 box(-5,323,W+10,16,2,'#f9ce91',3,wood);box(-5,324,W+10,5,0,'#fff2b2',0);
 box(-6,437,W+12,22,3,'#ffce94',3,wood);
 box(-10,457,W+20,150,0,'#ffc381',3,wood);
 for(let j=0;j<4;j++){
  const y=460+29*j+4*j*j;
  box(0,y,W,3,0,'#da865d',0);
  for(let x=-100+(j%2)*162;x<1300;x+=266){
   saveAt(x,y);stroke('M0 0l-12 39 M27 13h56m12 0h13m55 6h53','#df9165',2.5);stroke('M39 22h23m126-11h45','#ffda92',3);back()
  }
 }
 // Window recess, skyline and fabric folds.
 box(833,65,283,234,8,'#508f8c',0);
 box(823,54,281,235,8,white,4,ed);box(835,67,256,211,3,'#7ecff3',3,ed);
 circle(1024,137,33,33,'#ffe675',0);
 for(let [x,y] of [[873,104],[956,160],[1049,183]]){
  saveAt(x,y);path('M-27 6 Q-35-7-12-9 C-12-35 24-33 23-8 Q43-8 34 6Z','#fffbea',0);back()
 }
 for(let i=0;i<8;i++){
  let h=[60,78,36,57,88,47,64,88][i],x=837+31.5*i;
  box(x,276-h,32,h,0,i%2?'#73abb7':'#89b6cd',0);
  for(let u=0;u<2;u++)for(let v=0;v<h/17-1;v++)box(x+7+12*u,285-h+v*16,6,9,0,'#d9eee3',0)
 }
 box(956,66,12,212,1,white,3,ed);box(835,171,257,12,1,white,3,ed);
 box(808,282,311,17,4,'#fff3cb',3,ed);
 for(let j of [1,-1]){
  saveAt(j===1?819:1107,52,0,j,1);
  path('M-9-2H64Q58 88 11 141L41 239Q21 257 9 236Q-6 259-21 236Q-18 84-9-2Z','#ff936e',3,ed);
  stroke('M16 9Q13 75-2 131M43 6Q37 80 8 136M0 155L-3 229M9 160L23 229','#de675c',4);
  box(-21,134,42,17,3,'#ffdf62',3,ed);back()
 }
 box(790,44,350,9,4,wood,2,ed);
 for(let x of [791,1138])circle(x,48,10,10,'#ffda67',3,ed);
 path('M867 300H1110L854 454H570Z','#fff4a829',0);
 // Family pictures and clock.
 picture(382,159,110,82,-.11,1);picture(477,207,91,98,.14,0);
 circle(691,148,59,59,'#448c853b',0);
 circle(684,141,58,58,'#ff885e',4,ed);circle(684,141,48,48,'#fff8d6',3,ed);
 for(let j=0;j<12;j++){saveAt(684,141,j*tau/12);box(-2,-43,4,8,2,ed,0);back()}
 stroke('M663 128L684 141L698 111',ed,5);circle(684,141,5,5,yellow,2,ed);
 // Stacked books and little radio.
 for(let y of [180,265]){
  box(76,y+12,191,10,3,'#3b878744',0);box(65,y,212,13,4,'#db875b',3,ed);
  for(let x of [81,236])box(x,y+13,18,15,1,wood,3,ed)
 }
 const colors=['#f98166','#fdd259','#7bc5c7','#988acd'];
 for(let j=0;j<10;j++){
  let x=83+j%5*20,y=j<5?180:265,h=[49,58,39,44,47][j%5];
  saveAt(x+(j<5?0:76),y,j%5===4?.2:0);
  box(0,-h,17,h,2,colors[j%4],2.4,ed);box(3,-h+7,11,5,1,white,0);back()
 }
 pot(227,178,.51);box(80,220,68,44,7,'#f98b67',3,ed);stroke('M90 220l30-23',ed,3);
 circle(100,242,13,13,'#ffcf8b',3,ed);box(120,230,20,8,1,white,2,ed);circle(130,249,5,5,ed,0);
 // Sofa with shaped arms and piping.
 const seat='#ed7762';
 circle(599,479,246,16,'#93375c40',0);
 for(let x of [403,763])box(x,448,22,27,5,wood,3,ed);
 box(398,279,403,162,38,seat,4,ed);box(416,296,179,95,23,'#f68d70',3,wine);box(601,296,180,95,23,'#f68d70',3,wine);
 for(let x of [509,691])circle(x,339,5,5,'#eb7664',2,wine);
 for(let [x,a,col] of [[465,-.2,'#ffcb60'],[728,.24,'#b2a0e9']]){
  saveAt(x,359,a);path('M-40-38Q-31-40-22-35Q5-48 37-35Q29-14 36 33Q0 28-36 36Q-31-1-40-38Z',col,3,ed);
  stroke('M-31-28l10 11M29 24L16 14','#87535c7a',3);back()
 }
 box(385,395,430,65,18,'#ce5b59',4,ed);
 box(393,387,405,34,13,'#ff9875',3,ed);stroke('M599 387v33',wine,3);
 for(let x of [361,767]){box(x,358,65,103,23,seat,4,ed);box(x+5,364,54,27,14,'#ff9875',0)}
 pot(79,474,1.58);pot(1131,477,1.17);
 // Woven oval rug.
 circle(591,525,386,62,'#ce784e',0);circle(590,520,385,61,'#f09c8f',4,wine);
 circle(590,520,361,52,'#ffdac0',3,wine);circle(590,520,336,44,'#ef9a91',0);
 for(let x=325;x<=860;x+=52)circle(x,551-((x-590)/100)**2*1.9,9,2.5,'#ffd59f',0);
 c=view;base()
}
