'use strict';
// Each cell of the 4×3 prop atlas is an independent physical object.
const props=[];
function room(){
 // Rasterize contact shadows once per texture, not once per frame.
 const sheet=textures.toys,w=sheet.width/4,h=sheet.height/3;
 for(let i=0;i<13;i++){
  const layer=document.createElement('canvas');layer.width=layer.height=336;
  const pen=layer.getContext('2d');pen.shadowBlur=9;pen.shadowOffsetY=6;pen.shadowColor='#1f0c2155';
  if(i===12)pen.drawImage(textures.mascot,18,18,300,300);
  else pen.drawImage(sheet,i%4*w+1,Math.floor(i/4)*h+1,w-2,h-2,18,18,300,300);
  props[i]=layer
 }
}
function toy(index,x,y,size,angle=0,flip=false){
 size*=1.12;
 saveAt(x,y,angle,flip?-1:1,1);
 c.drawImage(props[index],-size/2,-size/2,size,size);back()
}
function shadow(x,y,width,depth){
 saveAt(x,y,0,width,depth);
 const s=c.createRadialGradient(0,0,0,0,0,1);
 s.addColorStop(0,'#230d1db5');s.addColorStop(1,'#200a1700');circle(0,0,1,1,s,0);back()
}
function targetArt(i,x,y,t){
 const s=[172,179,143,147,185][i];
 shadow(x,FLOOR+2,s*.68,15);
 if(i===2){
  const leg=c.createLinearGradient(x-14,0,x+14,0);
  leg.addColorStop(0,'#4e292a');leg.addColorStop(.8,'#ca7641');leg.addColorStop(1,'#774332');
  box(x-13,y+41,26,FLOOR-y-41,10,leg,0);
  box(x-54,FLOOR-12,108,13,6,leg,0);
  box(x-78,y+54,156,15,6,'#894029',0);
  box(x-78,y+51,156,9,5,'#dc9951',0)
 }
 if(i===4){
  const beam=c.createLinearGradient(x,y+30,x,y+267);
  beam.addColorStop(0,'#6affddbf');beam.addColorStop(1,'#80ffe500');
  c.beginPath();c.moveTo(x-30,y+42);c.lineTo(x+30,y+42);
  c.lineTo(x+103,y+256);c.lineTo(x-103,y+256);c.fillStyle=beam;c.fill()
 }
 toy(i*2+1,x,y+(i===3?-6:0),s,i===4?sin(t*3)*.08:0)
}
function spring(x,y,X,Y,t){
 const n=dist(X-x,Y-y),wave=min(1,n/85),dip=min(23,n*.14);
 saveAt(x,y,Math.atan2(Y-y,X-x));
 const parts=104;
 for(let i=0;i<parts;i++){
  const p=i/parts,q=(i+1)/parts;
  const coord=u=>[n*u+5*wave*sin(u*tau*7),dip*sin(u*pi)+11*wave*cos(u*tau*7)];
  const [a,b]=coord(p),[d,e]=coord(q);
  const z=(sin(p*tau*7)+1)/2;
  c.beginPath();c.moveTo(a,b);c.lineTo(d,e);c.lineWidth=8;
  c.strokeStyle='rgb('+rint(21+z*62)+','+rint(17+z*51)+','+rint(38+z*82)+')';c.stroke();
  c.lineWidth=1.35;c.strokeStyle='#ffcb9342';c.stroke()
 }
 back()
}
const rint=Math.round;
function hero(t){
 const a=body,h=hand,jump=a.y<FLOOR-.1,move=abs(a.vx)/370;
 const x=a.x,y=a.y-115+10*a.squish-abs(sin(a.phase))*7*move+sin(t*3)*2;
 shadow(x,FLOOR,95-(FLOOR-a.y)*.22,15);
 for(const j of [-1,1]){
  const dx=j*(30+sin(a.phase)*move*27+(jump?15:0));
  const lift=max(0,j*cos(a.phase))*move*22+(jump?(j>0?26:13):0);
  const footY=a.y-15-lift;
  const leg=new Path2D();
  leg.moveTo(x+j*24,y+41);leg.quadraticCurveTo(x+j*28+a.vx*.05,y+78-lift,x+dx,footY);
  c.lineWidth=14;c.strokeStyle='#211a36';c.stroke(leg);
  c.lineWidth=5;c.strokeStyle='#4c405d';c.stroke(leg);
  toy(10,x+dx+j*6,footY-1,58,j*(jump?-.48:-.03)-lift*.011,j<0)
 }
 spring(x,y,h.x,h.y,t);
 saveAt(x,y,clip((h.x-x)*.00073+a.vx*.00027,-.26,.26),1+a.squish*.09,1-a.squish*.11);
 c.drawImage(props[12],-94,-94,188,188);back();
 const angle=Math.atan2(h.y-y,h.x-x)+pi/2;
 toy(11,h.x,h.y,held?60:73,angle,h.x<x);
 if(grabbing&&!held)circle(h.x,h.y,38,38,null,2,'#fffd')
}
