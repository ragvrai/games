'use strict';
function sneaker(x,y,angle,direction){
 saveAt(x,y,angle,direction,1);
 box(-16,-30,32,23,6,white,5);stroke('M-14-23H13','#ff705d',4);
 path('M-20-13Q-20-24-9-20L9-19Q15-25 25-17Q46-14 45-1L42 5H-21Z','#9358ed',5);
 path('M-22-1Q10 4 44-2Q51 6 42 11L-18 11Q-25 10-22-1',white,5);
 stroke('M16-20L10-12M26-16L21-10',white,4);back()
}
function glove(x,y,angle,clenched=false,flip=1){
 saveAt(x,y,angle,1,flip);
 if(!clenched){
  path('M-22-12C-22-17-14-34-6-35Q3-36 2-23L18-32C31-38 37-23 24-16L18-13L34-16C49-17 49-1 34 1L20 4L32 5C43 8 40 22 29 21L14 19C29 30 16 41 5 32L-11 23Q-23 15-23 11Z',white,5);
  stroke('M-5-11Q6-7 4 5','#b99ba1',3)
 }else{
  path('M-21-16Q-19-32-1-26Q6-32 14-24C31-26 31-1 28 8Q26 24 7 23Q-8 31-21 13Z',white,5);
  stroke('M-2-25V-14M14-23v9M-17-11C-1-18 7-2-5 5L-10 6',ink,4)
 }
 box(-31,-20,16,42,6,white,5);back()
}
function hero(t){
 const a=body,h=hand,run=min(1,abs(a.vx)/270),air=a.y<FLOOR-.5;
 const bounce=air?0:sin(t*4)*2-abs(sin(a.phase))*run*8;
 const cx=a.x,cy=a.y-116+bounce,side=h.x>=a.x?1:-1,speed=a.vx/410;
 circle(cx,FLOOR+5,81-(FLOOR-a.y)*.18,12,'#67304952',0);
 // The feet follow a two-link stride with a tucked pose in the air.
 for(let j of [-1,1]){
  const swing=sin(a.phase)*j*run;
  let fx=cx+34*j+swing*32-a.vx*.04,fy=a.y-10-max(0,cos(a.phase)*j)*26*run;
  if(air){fx+=j*19;fy-=j===1?16:30}
  stroke('M'+(cx+19*j)+' '+(cy+28)+' Q'+(fx+speed*25)+' '+(cy+58)+' '+fx+' '+(fy-20),ink,16);
  sneaker(fx,fy,air?.3*j:swing*.28,j)
 }
 const bx=cx-side*(98+run*8),by=cy+29+sin(t*5)*5+sin(a.phase)*15*run;
 stroke('M'+(cx-44*side)+' '+(cy-1)+'Q'+(cx-105*side)+' '+(cy-29)+' '+bx+' '+by,ink,15);
 glove(bx,by,side===1?2:1.1,true,side);
 const reach=dist(h.x-cx,h.y-cy),dx=h.x-cx,dy=h.y-cy,angle=Math.atan2(dy,dx);
 const arm='M'+cx+' '+cy+' Q'+(cx+dx*.52-a.vx*.06)+' '+(cy+dy*.5+34*(1-reach/260))+' '+h.x+' '+h.y;
 stroke(arm,ink,19);stroke(arm,'#4b345c',7);
 saveAt(cx,cy,speed*.15,side*(1+a.squish*.07),1-a.squish*.1);
 // A lemon-shaped troublemaker in a red cap.
 path('M-68 2C-72-62-47-85-3-83C51-84 72-53 69 2Q70 50 27 54H-30Q-68 50-68 2Z','#ffb428',6);
 path('M-61-20Q-58-83-9-78Q64-89 65-11Q65 27 32 34Q-59 43-61-20Z',yellow,0);
 path('M-66 21Q-13 33 67 20L63 42Q56 58 12 55L2 48L-7 56Q-54 61-61 41Z','#8e65ef',5);
 stroke('M-55 28Q-29 37 55 28','#c5a3ff',5);
 for(let z of [-42,51])circle(z,0,12,7,'#fb9057',0);
 const blink=t%3.35<.115;
 for(let j of [-1,1]){
  const ex=6+23*j,ey=-29;
  if(blink)stroke('M'+(ex-12)+' '+ey+'q13 7 24 0',ink,5);
  else{
   circle(ex,ey,20.5,27,white,5);
   const px=ex+abs(cos(angle))*8,py=ey+sin(angle)*10;
   circle(px,py,8.3,12,ink,0);circle(px+2,py-5,3.6,4,white,0)
  }
 }
 if(success>.05){path('M-14 1Q7 11 32 0Q12 40-14 1Z',ink,3);circle(11,12,10,4,'#ff7a74',0)}
 else if(air||reach>214){circle(13,11,9,10,ink,0);circle(14,16,6,3,'#ff9297',0)}
 else stroke('M-9 5Q12 23 28 2M24 2l8 3',ink,4.5);
 saveAt(-7,-66,-.17);
 circle(-12,-42,10,7,red,5);
 path('M-58-4Q-56-46-16-44Q21-51 41-9L44 2Q-10 18-58 9Z',red,5);
 stroke('M-12-42Q-31-28-25 7','#b73144',4);
 path('M-22 4Q17-14 61-5Q76-1 64 6Q9 17-22 11Z','#f96546',5);
 path('M2-34L17-34L9-24H17L-2-11L3-22H-5Z','#fff8d1',0);back();back();
 glove(h.x,h.y,angle,held,side);
 if(state==='lobby'){
  label(cx-114,a.y-174+sin(t*3)*4,'P1','#b99aff',.11);
  label(h.x+6,h.y-75+cos(t*3)*4,'P2','#ff8967',-.09)
 }
}
function label(x,y,s,col,a){
 saveAt(x,y,a);path('M-31-20H31Q36-20 36-12V15Q36 20 30 20H9L0 32L-10 20H-28Q-36 20-36 14V-13Q-36-20-31-20Z',col,4);text(s,0,9,25);back()
}
function objectArt(n,x,y,a){
 saveAt(x,y,a);c.shadowColor='#432c4466';c.shadowOffsetY=5;
 if(n===0){
  path('M-15-34H17V6Q17 31-2 31H-32Q-51 28-47 11Q-45 1-30 0H-15Z','#ff5775',5);
  c.shadowColor='transparent';box(-19,-37,39,16,4,white,4);stroke('M-13-12H15',white,6);
  path('M-33 3L-31 27Q-53 22-42 7Z',white,0);path('M12 6Q12 24-3 27Q-11 8 12 6Z','#ffda4c',0)
 }else if(n===1){
  path('M-20-1L-40-19L-37 17L-20 8Q0 29 33 0Q12-27-20-1Z','#64cffd',5);
  c.shadowColor='transparent';circle(13,-4,4,4,ink,0);stroke('M2-10Q-4 0 2 9',ink,3)
 }else if(n===2){
  path('M-25-7Q-43-29-10-33H9Q42-31 25-7V25H-25Z','#d87737',5);
  c.shadowColor='transparent';box(-19,-23,38,42,9,'#ffdb91',0);box(-9,-12,20,17,5,'#ffef62',3)
 }else if(n===3){
  circle(0,0,31,31,'#ff7627',5);c.shadowColor='transparent';
  stroke('M-30 0H30M0-30V30M-20-22Q1 0-20 22M20-22Q-1 0 20 22',ink,3.6);
  stroke('M-10-21l-4 4','#ffca73',5)
 }else{
  path('M-18-10L-28-30M18-10L28-30',null,5);circle(-28,-30,5,5,yellow,4);circle(28,-30,5,5,yellow,4);
  box(-32,-20,64,46,20,'#92f779',5);c.shadowColor='transparent';circle(-13,-2,6,9,ink,0);circle(13,-2,6,9,ink,0);stroke('M-6 11q6 7 12 0',ink,3);
  for(let j of [-1,1])circle(20*j,24,10,7,'#39c574',4)
 }
 back()
}
function targetArt(n,x,y,t){
 saveAt(x,y);
 if(n===0){
  path('M-78-18L-61 68Q-59 79-50 79H48Q60 79 62 67L78-18Z','#a67df0',5);
  box(-86,-27,172,26,13,'#c6adff',5);
  for(let j=-2;j<=2;j++)for(let i=0;i<3;i++)box(j*(25-i*1.4)-6,10+i*21,13,10,4,'#563d90',0)
 }else if(n===1){
  stroke('M-48 51Q-113 60-89 18Q-74 8-72 21',ink,19);stroke('M-48 51Q-113 60-89 18Q-74 8-72 21','#ff9648',10);
  box(-59,5,118,65,30,'#ff974b',5);
  path('M-47-18L-48-61L-19-41Q0-48 20-40L47-63L47-12Q63 26 2 27Q-61 25-47-18Z','#ffb455',5);
  for(let j of [-1,1]){
   stroke('M'+(17*j-6)+'-13q6-7 13 0',ink,4);circle(29*j,59,16,9,white,4)
  }
  path('M-5-7H5L0 0Z','#ec6369',3);stroke('M-11 4Q-5 9 0 2Q5 9 11 4',ink,3);
  box(-84,70,168,28,14,ink,4);box(-71,73,142,9,4,'#7774a1',0);circle(48,85,4,4,teal,0)
 }else if(n===2){
  box(-88,46,176,16,7,'#af6244',5);for(let j of [-1,1])box(j*62-7,60,14,133,6,'#d98753',4);
  box(-64,-22,128,69,22,'#60ddec',5);box(-47,-24,94,11,6,ink,3);box(62,-3,13,21,5,red,4);
  circle(-28,14,11,11,white,4);stroke('M-26 14l-2-6',ink,3);box(12,7,30,10,4,'#3f97b9',3)
 }else if(n===3){
  box(-81,-77,162,100,8,white,5);box(-42,-47,84,54,0,null,6,red);
  path('M-55 1L-36 65H36L55 1','#eeffffa6',4);
  for(let j=-2;j<=2;j++){stroke('M'+(j*20)+' 5l'+(15-j*6)+' 57M'+(j*20)+' 5l'+(-15-j*6)+' 57',ink,2)}
  box(-67,-7,134,15,7,'#ff6c35',5)
 }else{
  path('M-52-5L-86 160H86L52-5','#fcff8066',0);
  circle(0,-37,55,50,'#86fafa',5);stroke('M-34-56q6-12 20-14',white,8);
  circle(0,-13,90,33,'#9b75fa',5);box(-61,6,122,17,8,ink,4);
  for(let j=-2;j<=2;j++)circle(j*32,-13,9,8,(Math.floor(t*5)+j)%3===0?white:yellow,3)
 }
 back()
}
