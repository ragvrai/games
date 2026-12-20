'use strict';
const touch=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>1;
let body,hand,goal,item,held,drag=null,grabTime=0,pointer,control='mouse',grabbing=false,pressPos,dragged=false;
let state='lobby',level=0,elapsed=0,success=0,notice=0,time=60,quiet=false,lastGoal=0,dust=[],best=get('trouble-best',null),jumpWait=0,started=false,finished=false,loss=false;
const REACH=219;
let night=false,nightBest=get('night-best',null),limit=60;
function nightButton(){return best?button('night','Night shift'):''}
const tasks=[
 {goal:'Basket the sock',x:224,y:494,tx:990,ty:447,r:75},
 {goal:'Feed the cat',x:1006,y:497,tx:215,ty:425,r:74},
 {goal:'Toast the bread',x:190,y:492,tx:1000,ty:334,r:66},
 {goal:'Dunk the ball',x:935,y:491,tx:209,ty:219,r:68},
 {goal:'Return the alien',x:177,y:495,tx:949,ty:163,r:81}
];
const running=()=>state==='play';
function guide(){
 return '<p><b>One character, two players.</b> Get all five objects home in 60 seconds. Clear the shift to unlock a 35-second night run with faster targets. Share a keyboard and mouse or play both roles yourself.</p><p><b>Legs</b> · Hold A or D to run. Tap W to jump. Stay close enough for the glove to reach.</p><p><b>Arm</b> · Point at the item and hold to grab, then release at the target. A quick tap picks up or drops. Flick for a throw. On a keyboard, aim with the arrow keys and hold Space to grab.</p><p>On touchscreens, one person uses the buttons while the other drags the item. Turn the screen sideways for more room.</p>'
}
function pauseText(){return 'Chore '+(level+1)+' of 5 · '+tasks[level].goal+'. The clock is stopped.'}
function say(msg,duration=1.25){$('call').textContent=msg;notice=duration}
function roles(){
 return '<div class="roles"><div class="role"><b>P1</b><div><h2>Legs</h2><p>'+(touch?'Move and jump below':'A / D to run · W to jump')+'</p></div></div><div class="role"><b>P2</b><div><h2>Arm</h2><p>'+(touch?'Drag to grab and drop':'Aim and drag with mouse')+'</p></div></div></div>'
}
function readout(){
 const ti=Math.ceil(time),label=(ti===60?'1:00':'0:'+String(ti).padStart(2,'0'));
 if($('time').dataset.v!==label){$('time').dataset.v=label;$('time').innerHTML=icon('clock')+label;$('time').classList.toggle('rush',time<=10)}
 const count=level+Number(success>0||finished);
 if($('count').dataset.v!==String(count)){
  $('count').dataset.v=count;$('count').innerHTML=icon('cup')+count+' / 5'
 }
 const mission=success>0?'Nailed it!':tasks[level].goal;
 if($('task').textContent!==mission)$('task').textContent=mission
}
function spawn(){
 const spec=tasks[level];
 goal={x:spec.tx,y:spec.ty,r:spec.r};item={x:spec.x,y:spec.y,vx:0,vy:0,angle:level===0?.42:0,rot:0,asleep:true};
 if(night){item.x=W-item.x;goal.x=W-goal.x}
 lastGoal=elapsed;held=false;grabbing=false;drag=null;success=0;notice=0;say('');readout()
}
function reset(hard=false){
 night=hard;limit=night?35:60;document.body.classList.toggle('night',night);
 state='lobby';level=0;elapsed=0;time=limit;started=false;finished=loss=false;jumpWait=0;dust=[];control='mouse';
 body={x:580,y:FLOOR,vx:0,vy:0,phase:0,squish:0};
 hand={x:738,y:356,vx:0,vy:0,ox:170,oy:-50};
 pointer={x:hand.x,y:hand.y};$('finish').hidden=true;$('touch').hidden=true;setRun(false);spawn()
}
function home(){
 reset();$('dock').innerHTML=roles()+'<div class="buttons">'+nightButton()+button('start','Start shift','play','primary')+'</div>'
}
function act(id){
 if(id!=='start'&&id!=='night')return;
 reset(id==='night');state='play';setRun(true);$('touch').hidden=!touch;
 $('dock').innerHTML=roles()+'<div class="record">'+icon('cup')+(night?(nightBest?'Night best '+nightBest+'s':'Night shift · 35s'):(best?'Best '+best+'s':'5 chores · 60s'))+'</div>';
 say(touch?'Move or grab to start':'Move with A / D to start',60);beep(525,.15,'triangle',.14,830)
}
function begin(){
 if(!started){started=true;say('');beep(670,.1,'triangle',.09,940)}
}
function press(k){
 if(state==='lobby'&&k==='Enter'){act('start');return}
 if(!running())return;
 if(['KeyW','KeyA','KeyD','Space','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(k))begin();
 if(k==='KeyW')jumpWait=.14;
 if(k.startsWith('Arrow')||k==='Space'){
  if(control!=='keyboard'){hand.ox=hand.x-body.x;hand.oy=hand.y-body.y+116;control='keyboard'}
  if(k==='Space')grabbing=true
 }
}
function topOfArm(){return body.y-116}
function canReach(x,y){return dist(x-body.x,y-topOfArm())<=REACH+34}
function aim(){
 let ax,ay;
 if(control==='keyboard'){ax=hand.ox;ay=hand.oy}
 else{ax=pointer.x-body.x;ay=pointer.y-topOfArm()}
 const k=min(1,REACH/max(.01,dist(ax,ay)));
 return {x:clip(body.x+ax*k,34,W-34),y:clip(topOfArm()+ay*k,68,FLOOR-20)}
}
function latch(){
 if(held||success>0)return;
 held=true;grabTime=elapsed;item.asleep=false;item.vx=item.vy=item.rot=0;
 beep(370,.14,'triangle',.12,690);sparkle(item.x,item.y,6,false);
 if(level>=3)say('Jump with the item!',1.3);else say('')
}
function drop(){
 grabbing=false;if(!held||success>0)return;
 held=false;item.asleep=false;
 item.vx=clip(hand.vx*.78,-1070,1070);item.vy=clip(hand.vy*.85,-1090,760);item.rot=item.vx*.011;
 if(dist(item.x-goal.x,item.y-goal.y)<goal.r+16||
   (control==='mouse'&&dist(pointer.x-goal.x,pointer.y-goal.y)<goal.r&&canReach(goal.x,goal.y))){
  score();return
 }
 beep(300,.11,'sine',.045,160)
}
function handPoint(e){
 const p=point(e);return {x:clip(p.x/1.5,0,W),y:clip(p.y/1.5,0,H)}
}
canvas.onpointerdown=e=>{
 if(frozen||!running()||e.button!==0||drag!==null||success>0)return;
 unlock();begin();canvas.setPointerCapture(e.pointerId);pressPos=pointer=handPoint(e);control='mouse';drag=e.pointerId;dragged=false;
 if(held){if(e.pointerType==='touch'){dragged=true;return}drop();return}
 grabbing=true;
 if(dist(item.x-pointer.x,item.y-pointer.y)<63){
  if(canReach(item.x,item.y)){hand.x=item.x;hand.y=item.y;hand.vx=hand.vy=0;latch()}
  else say('Legs! Move closer.',.92)
 }
};
canvas.onpointermove=e=>{
 if(!running()||frozen||drag!==null&&drag!==e.pointerId)return;
 if(e.pointerType==='touch'&&drag===null)return;
 control='mouse';pointer=handPoint(e);if(drag!==null&&dist(pointer.x-pressPos.x,pointer.y-pressPos.y)>22)dragged=true
};
canvas.onpointerup=e=>{
 if(drag!==e.pointerId)return;
 drag=null;pointer=handPoint(e);grabbing=false;
 if(held&&(dragged||elapsed-grabTime>.3))drop();else if(held&&level<3)say(touch?'Tap Drop when lined up':'Click the target to drop',1.2)
};
canvas.onpointercancel=()=>{drag=null;grabbing=false};
addEventListener('keyup',e=>{if(!frozen&&running()&&e.code==='Space'&&control==='keyboard')drop()});
for(let b of document.querySelectorAll('[data-step]')){
 const k=b.dataset.step;
 b.onpointerdown=e=>{if(!running()||frozen)return;e.preventDefault();b.setPointerCapture(e.pointerId);unlock();keys.add(k);b.classList.add('down');press(k)};
 b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>{keys.delete(k);b.classList.remove('down')}
}
$('release').onpointerdown=()=>{if(running()&&!frozen)drop()};
addEventListener('blur',()=>{drag=null;grabbing=false});
function sparkle(x,y,count,win){
 for(let i=0;i<count;i++)dust.push({x,y,vx:range(-300,300),vy:range(-500,-120),color:pick([orange,white,yellow,violet,teal]),life:win?range(.43,.98):.24,size:win?range(6,15):5})
}
function score(){
 if(success>0)return;
 held=grabbing=false;drag=null;success=.73;item.x=goal.x;item.y=goal.y;
 say('');sparkle(goal.x,goal.y,38,true);body.squish=1;
 [523,659,784].forEach((n,i)=>beep(n,.23,'triangle',.13,n*1.04,i*.065));
 if(level===4){
  finished=true;
  const total=+(limit-time).toFixed(2);
  if(night){nightBest=min(nightBest||Infinity,total);save('night-best',nightBest)}
  else{best=min(best||Infinity,total);save('trouble-best',best)}
 }
 readout()
}
function end(){
 state='end';setRun(false);loss=!finished;held=grabbing=false;drag=null;keys.clear();say('');$('touch').hidden=true;
 $('finish').hidden=false;
 $('finish').innerHTML='<div><h2>'+(finished?(night?'Night stars!':'Dream team!'):'Time’s up!')+'</h2><p>'+(finished?'5 chores in '+(limit-time).toFixed(2)+'s · Best '+(night?nightBest:best)+'s':level+' of 5 done · '+tasks[level].goal+' next')+'</p><div class="buttons">'+button(night?'night':'start','Play again','again','primary')+(finished&&!night?nightButton():'')+button('home','Menu')+'</div></div>';
 $('dock').innerHTML=roles();chord(finished)
}
function step(dt,t){
 if(state==='lobby'){hand.x=748+cos(t*2)*9;hand.y=342+sin(t*2.8)*11;return}
 if(!running()||!started)return;
 elapsed+=dt;
 if(notice>0&&(notice-=dt)<=0)say('');
 if(success<=0){
  const last=Math.ceil(time);time=max(0,time-dt);
  if(last!==Math.ceil(time)&&time<10)beep(450,.08,'triangle',.1);
  if(time===0){readout();end();return}
 }
 for(let i=dust.length-1;i>=0;i--){const p=dust[i];p.vy+=850*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;if((p.life-=dt)<0)dust.splice(i,1)}
 const a=body,h=hand,j=Number(key('KeyD'))-Number(key('KeyA'));
 a.vx+=(370*j-a.vx)*(1-Math.exp(-dt*(j?14:21)));
 a.x=clip(a.x+a.vx*dt,65,1135);a.phase+=abs(a.vx)*dt*.026;
 if(jumpWait>0&&a.y>=FLOOR){
  a.vy=-729;jumpWait=0;beep(240,.18,'triangle',.09,570)
 }
 jumpWait-=dt;a.vy+=1710*dt;a.y+=a.vy*dt;
 if(a.y>=FLOOR){if(a.vy>190){a.squish=1;beep(122,.105,'triangle',.1,58)}a.vy=0;a.y=FLOOR}
 a.squish*=Math.exp(-11*dt);
 if(control==='keyboard'){
  const x=Number(key('ArrowRight'))-Number(key('ArrowLeft')),y=Number(key('ArrowDown'))-Number(key('ArrowUp'));
  h.ox+=x*540*dt;h.oy+=y*540*dt;
  const k=min(1,REACH/max(1,dist(h.ox,h.oy)));h.ox*=k;h.oy*=k
 }
 // Damped spring. The hand lags just enough to give a throw momentum.
 const target=aim(),spring=held?745:1200,damp=held?46:58;
 h.vx+=(spring*(target.x-h.x)-damp*h.vx)*dt;
 h.vy+=(spring*(target.y-h.y)-damp*h.vy)*dt;
 h.x=clip(h.x+h.vx*dt,28,W-28);h.y=clip(h.y+h.vy*dt,56,FLOOR-19);
 if(success>0){
  success-=dt;
  if(success<=0){if(finished){end();return}level++;spawn()}
  return
 }
 const n=(elapsed-lastGoal)*(night?1.42:1);
 if(night&&level===0)goal.x=220+112*sin(n*1.77);
 if(night&&level===2)goal.x=202+91*cos(n*2.65);
 if(level===1)goal.x=(night?975:225)+115*sin(n*1.52);
 if(level===3)goal.y=214+30*sin(n*2.35);
 if(level===4){goal.x=(night?261:939)+143*sin(n*1.7);goal.y=163+27*sin(n*2.3)}
 if(!held&&grabbing&&dist(h.x-item.x,h.y-item.y)<50)latch();
 if(held){
  item.x=h.x;item.y=h.y;item.angle+=(clip(h.vx*.0006,-.56,.56)-item.angle)*dt*15;
  if(dist(h.x-goal.x,h.y-goal.y)<goal.r&&notice<=0)say('Release!',.35)
 }else if(!item.asleep){
  item.vy+=1500*dt;item.x+=item.vx*dt;item.y+=item.vy*dt;
  item.angle+=item.rot*dt;
  if(item.x<34||item.x>W-34){item.x=clip(item.x,34,W-34);item.vx*=-.62}
  if(item.y<38){item.y=38;item.vy=abs(item.vy)*.55}
  if(dist(item.x-goal.x,item.y-goal.y)<goal.r+4){score();return}
  if(item.y>FLOOR-30){
   if(item.vy>210)beep(180,.14,'sine',.07,90);
   item.y=FLOOR-30;item.vy*=(level===3?-.63:-.29);item.vx*=.7;item.rot*=.58;
   if(abs(item.vy)<40&&abs(item.vx)<30)item.asleep=true
  }
 }
 readout()
}
function marker(x,y,t,clr){
 saveAt(x,y+sin(t*5)*6);
 path('M-20-18L0 3L20-18H9V-30H-9V-18Z',clr,4);back()
}
function draw(t){
 base();c.drawImage(wall,0,0,W,H);
 if(night){
  box(0,0,W,H,0,'#331e7666',0);
  box(0,457,W,143,0,'#45276835',0);
  for(let j of [0,1]){
   const y0=j?184:69;
   for(let i of [0,1]){
    const x0=i?970:837;
    box(x0,y0,i?99:112,j?91:99,0,j?'#574591':'#30295f',0)
   }
  }
  circle(1016,125,31,31,'#ffe9a1',0);circle(1029,115,28,28,'#30295f',0);
  for(let j=0;j<8;j++){
   star(868+(j*19)%73,97+(j*23)%64, .26+.09*sin(t*2+j));
   let x0=854+j*26,h=22+(j*23)%47;
   if(x0>939&&x0<970)continue;
   box(x0,275-h,22,h,0,'#312a60',0);for(let i=0;i<h/16;i++)box(x0+5,280-h+i*14,6,6,1,'#ffe298',0)
  }
  for(let i=0;i<8;i++){
   let gl=c.createRadialGradient(124+i*132,13,0,124+i*132,13,133);
   gl.addColorStop(0,'#ffd88a85');gl.addColorStop(1,'#fabb6600');box(i*132-10,0,266,160,0,gl,0)
  }
 }
 const x=goal.x,y=goal.y;
 const near=held&&dist(item.x-x,item.y-y)<goal.r+12;
 if(held||state==='lobby'){
  c.save();c.setLineDash([10,10]);c.lineDashOffset=-t*33;
  circle(x,y,goal.r+14,goal.r+14,near?'#96fc9a88':'#fff89a55',5,near?'#14884d':white);c.restore()
 }
 targetArt(level,x,y,t);
 if(held&&success<=0)marker(x,y-(level===3?95:level===4?98:level===1?78:54),t,'#78ff92');
 if(state==='play'&&started&&control==='mouse'&&dist(pointer.x-hand.x,pointer.y-hand.y)>48){
  c.save();c.setLineDash([5,12]);stroke('M'+hand.x+' '+hand.y+'L'+pointer.x+' '+pointer.y,'#332e5277',3);c.restore();
  circle(pointer.x,pointer.y,11,11,null,3,'#332e5299')
 }
 if(!held&&!finished&&success<=0)circle(item.x,FLOOR+2,38,7,'#542c5045',0);
 hero(t);
 if(!finished&&success<=0){
  objectArt(level,item.x,item.y,item.angle);
  if(!held){marker(item.x,item.y-55,t,yellow);
   star(item.x+45,item.y-16,1+.2*sin(t*5));star(item.x-46,item.y-38,.75);
  }
 }
 for(let p of dust){saveAt(p.x,p.y,p.life*14);box(-p.size*.5,0,p.size,p.size*.67,1,p.color,1.5);back()}
}
room();main();
