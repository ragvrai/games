'use strict';
const agents=[],trail=[],shots=[];
let headshot=false;
let state='lobby',two=false,round=1,streak=0,best=get('spy-record',0),timer=45,spent=0,spy,exitY,theme=0;
let historyFrames=[], replayAt=0, replaySpeed=1;
function rememberFrame(){
 historyFrames.push({
  cast:agents.map(a=>({...a,plan:null})),exchange,
  sight:hover?{...aim}:null,spent,timer,time:spawnTime
 })
}
function replay(){
 if(historyFrames.length<2)return;
 state='replay';replayAt=0;
 replaySpeed=max(1,spawnTime/10);
 if(headshot){replayAt=max(0,spawnTime-2);replaySpeed=.5}
 call('Replay  /  '+replaySpeed.toFixed(1)+'× speed',999);
 $('dock').innerHTML='<div><h2>The spy’s route</h2><p>Yellow marks the spy. The crosshair shows the hunter’s aim.</p></div>'+button('skip','End replay')
}
function stopReplay(){
 state='end';call('');endDock();statusBar()
}
let cueTime=0,traceTime=0,shotAt=null,reveal=0,ending='',victor='',shotWait=0,spawnTime=0;
let aim={x:327,y:213},hover=false,finger=null,joystick=null,jx=0,jy=0,now=0;
const touch=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>1;
const running=()=>state==='hunt'||state==='brief'||state==='handoff';
const guide=()=>'<p><b>Hunter</b> · Use the clothing tip to narrow the crowd. Track who passes one of the three brown cases and then commits to the green exit. The spy swaps identical cases. Nothing disappears. Other commuters take similar routes.</p><p>Click to shoot, or drag and lift on a touchscreen. A body hit stops the spy. A headshot unlocks slow motion. Three misses let the spy escape. Run out the clock to win.</p><p><b>Two players</b> · The hunter looks away for the reveal. The spy uses WASD, arrows or the touch stick. Walk over any marked case, then through the exit. The swap is silent for both players.</p>';
const pauseText=()=>two?'Spy moves with WASD or the touch stick. Cross any case, then reach the exit.':'Look for '+descriptions[spy.face].toLowerCase()+'. Watch for a pass by a case, then the exit. '+(3-spent)+' shots left.';
function call(s,sec=1.65){$('call').textContent=s;cueTime=sec}
const drops=[];
const descriptions=['Black fedora','Navy coat & beret','Tan trench coat','Grey flat cap','Red coat','Olive raincoat'];
const SWAP_RADIUS=18;
let exchange=null;
function crowd(){
 agents.length=trail.length=shots.length=drops.length=0;
 headshot=false;spent=0;timer=45;shotWait=traceTime=reveal=0;
 exchange=null;shotAt=null;spawnTime=0;historyFrames=[];
 const row=rand()<.5?1:-1;
 for(let i=0;i<3;i++){
  drops.push({x:r(222+115*i+range(-18,18)),y:r(228+(i===1?-1:1)*row*range(28,48))})
 }
 exitY=pick([168,219,277]);
 const look=pick([0,1,2,3,4,5]);
 const otherLooks=[0,1,2,3,4,5].filter(f=>f!==look);
 function add(x,y,face){
  const a={x,y,dir:pick([-1,1]),pace:range(20,34),phase:range(0,tau),face,wait:range(0,.75),moving:false};
  agents.push(a);return a
 }
 // Each group is already at the platform when play begins. Their short
 // individual trips keep the drop covered without reacting to the courier.
 for(const place of drops){
  const turn=range(-.44,.44);
  for(let i=0;i<5;i++){
   const angle=turn+tau*i/5+range(-.21,.21),rad=range(26,43);
   const a=add(place.x+rad*cos(angle),place.y+rad*.72*sin(angle),pick(otherLooks));
   a.platform=place;a.angle=angle;a.pace=range(13,22);
   waitAtPlatform(a);a.wait=range(0,2.8)
  }
 }
 const extras=two?11:min(9+2*(round-1),19);
 for(let i=0;i<extras;i++){
  const p=freeSpot(false);
  wander(add(p.x,p.y,pick(otherLooks)))
 }
 const runners=[];
 for(let j=0;j<6;j++){
  const p=freeSpot(j<3?1:2);
  const a=add(p.x,p.y,look);
  a.pace=range(26,32)+min(round-1,5);a.wait=range(.3,2);
  runners.push(a)
 }
 spy=pick(runners);
 // Choose all routes before play. Several people in the same clothes pass
 // the cases, others approach the exit without ever making an exchange.
 const falseDrops=[...drops,pick(drops)];
 for(let j=falseDrops.length-1;j>0;j--){
  const k=Math.floor(rand()*(j+1));
  [falseDrops[j],falseDrops[k]]=[falseDrops[k],falseDrops[j]]
 }
 for(const a of runners){
  const real=a===spy;
  const place=real?pick(drops):falseDrops.pop();
  const path=[];
  function leg(x,y,wait){
   const [sx,sy]=path.length?path[path.length-1]:[a.x,a.y];
   if(dist(sx-x,sy-y)>112){
    const f=range(.33,.64);
    path.push([sx+(x-sx)*f,clip(sy+(y-sy)*f+range(-42,42),149,302),range(.15,1.25)])
   }
   path.push([x,y,wait])
  }
  if(place)leg(place.x+range(-7,7),place.y+range(-7,7),range(.08,.78));
  if(real)leg(641,exitY,0);
  else{
   const far=place&&falseDrops.length>1?range(461,538):range(566,617);
   leg(far,clip(exitY+range(-29,29),149,302),range(.4,1.15));
   leg(range(180,384),range(153,299),range(.25,1.5))
  }
  a.plan=path
 }
 statusBar();station(theme)
}
function freeSpot(runner){
 let x,y,tries=0;
 do{
  x=runner===1?range(50,214):runner===2?range(218,540):range(42,618);
  y=range(153,297)
 }while(++tries<220&&(drops.some(p=>dist(x-p.x,y-p.y)<49)||agents.some(a=>dist(a.x-x,a.y-y)<29)));
 return {x,y}
}
function waitAtPlatform(a){
 const place=a.platform;
 // Avoid queueing directly in front of a bag or on another passenger.
 for(let attempt=0;attempt<12;attempt++){
  const angle=a.angle+pick([-1,1])*range(.68,1.84),radius=range(25,44);
  const x=place.x+cos(angle)*radius,y=clip(place.y+sin(angle)*radius*.73,146,304);
  if(attempt<11&&((abs(x-place.x)<11&&y>place.y-5)||
   agents.some(b=>b!==a&&b.platform===place&&dist(x-b.gx,y-b.gy)<19)))continue;
  a.angle=angle;a.gx=x;a.gy=y;break
 }
}
function wander(a){
 if(a.platform){waitAtPlatform(a);return}
 const x=a.x<240?range(295,621):a.x>420?range(46,366):range(42,617);
 a.gx=rand()<.32?range(40,620):x;a.gy=range(146,306)
}
function home(){
 silence();state='lobby';two=false;round=1;streak=0;theme=0;resetInput();setRun(false);crowd();call('');
 menuMode(true);
 $('title').innerHTML='<div class="chapter">'+icon('aim')+' Grand Junction</div><h1>Impersonator</h1><p>One spy in a crowd. Three shots.<br>Stop the courier before they escape.</p><div class="selection">'+button('solo','Solo hunt','person','primary')+button('two','2 players','duo')+'</div><div class="high">'+icon('cup')+' Best streak &nbsp; '+String(best).padStart(2,'0')+'</div>'
}
function start(asPair,advance=false){
 silence();menuMode(false);two=asPair;resetInput();setRun(true);
 if(!advance){round=1;streak=0}
 theme=(round-1)%themes.length;state=two?'handoff':'hunt';crowd();
 if(two){
  $('dock').innerHTML='<div><h2>Hunter, look away!</h2><p>Spy, wait until you have the screen to yourself.</p></div>'+button('reveal','Show my spy','person','primary');
  call('Keep your identity secret',999)
 }else{rememberFrame();huntDock();call('Six match the description. Three shots.',2.2)}
 cue('bolt',.43)
}
function showSpy(){
  state='brief';
  $('dock').innerHTML='<div><h2>Hunter, look away!</h2><p>Walk over any circled case, then reach EXIT. The swap is silent.</p></div>'+button('ready','I found myself','check','primary');
  call('Spy only  /  Remember your position',999)
}
function huntDock(){
 const msg=two?'Spy uses WASD or the stick. Cross a case, then reach EXIT. Hunter fires with a click or tap.':'Watch who passes a brown case and heads for EXIT. '+(touch?'Drag to aim. Lift to fire.':'Click to fire.');
 $('dock').innerHTML='<div><h2>'+('Look for the '+descriptions[spy.face])+'</h2><p>'+msg+'</p></div><div class="badge">'+icon(two?'duo':'cup')+(two?'Local duel · '+round:'Streak '+streak+' &nbsp; / &nbsp; Best '+best)+'</div>';
 $('joy').hidden=!(two&&touch)
}
function act(id){
 if(id==='replay')return replay();
 if(id==='skip')return stopReplay();
 if(id==='solo')start(false);
 if(id==='two')start(true);
 if(id==='reveal'&&state==='handoff')showSpy();
 if(id==='ready'&&state==='brief'){state='hunt';rememberFrame();huntDock();call('Hunter, look now!',1.35)}
 if(id==='next'){round++;start(two,true)}
 if(id==='again')start(two)
}
function press(k){
 if(state==='brief'&&k==='Space')act('ready');
 else if(state==='lobby'&&k==='Enter')start(false)
}
function statusBar(){
 const t=Math.ceil(max(timer,0)),s='00:'+String(t).padStart(2,'0');
 const h=icon('clock')+'<strong>'+(t<=10?'<s>'+s+'</s>':s)+'</strong>'+[0,1,2].map(i=>'<em class="'+(i>=3-spent?'used':'')+'"></em>').join('');
 if($('clock').dataset.value!==s+spent){$('clock').innerHTML=h;$('clock').dataset.value=s+spent;$('clock').setAttribute('aria-label',t+' seconds, '+(3-spent)+(spent===2?' shot':' shots'))}
 $('place').textContent='CAM 0'+(theme+1)+' · '+themes[theme][0]
}
function finish(hunter,why){
 rememberFrame();
 state='reveal';setRun(false);resetInput();reveal=1.15;
 if(!two&&hunter){streak++;best=max(streak,best);save('spy-record',best)}
 victor=two?(hunter?'Hunter wins':'Spy wins'):(hunter?(timer<=0?'Exit secured':'Spy caught'):'Spy escaped');ending=why;
 call(headshot?'Headshot':victor,1.1);verdict(hunter,shotAt?.time===spawnTime);
 $('dock').innerHTML='<div><h2>'+victor+'</h2><p>'+why+'</p></div>';
 statusBar()
}
function endDock(){
 const again=two?'Swap roles':victor!=='Spy escaped'?'Next hunt':'Try again';
 $('dock').innerHTML='<div><h2>'+victor+'</h2><p>'+ending+(two?'':' &nbsp; · &nbsp; Streak '+streak+' &nbsp; · &nbsp; Best '+best)+'</p></div><div class="buttons">'+button(again==='Try again'?'again':'next',again,two?'swap':again==='Try again'?'again':'play','primary')+(headshot||spawnTime>.7?button('replay',headshot?'Slow motion':'Replay','again'):'')+button('home','Menu')+'</div>'
}
function resetInput(){
 finger=joystick=null;jx=jy=0;keys.clear();$('joy').hidden=true;$('joy').firstChild.style.transform='';hover=false
}
function moving(a,dx,dy,speed,dt){
 const m=dist(dx,dy);a.moving=m>.02;
 if(!a.moving)return;
 let len=min(speed*dt,m);
 a.x=clip(a.x+dx/m*len,31,a===spy&&exchange?643:625);a.y=clip(a.y+dy/m*len,145,307);
 a.phase+=len*.24;if(abs(dx)>.1)a.dir=Math.sign(dx)
}
function step(dt,t){
 now=t;
 if(state==='replay'){replayAt+=dt*replaySpeed;if(replayAt>=spawnTime+(headshot?.58:.28))stopReplay();return}
 if(cueTime>0&&(cueTime-=dt)<=0)$('call').textContent='';
 if(state==='reveal'){if((reveal-=dt)<=0){state='end';endDock()}return}
 if(state==='end'||state==='brief'||state==='handoff')return;
 const active=state==='hunt';
 shotWait=max(0,shotWait-dt);

 for(let a of agents){
  if(a.out)continue;
  a.moving=false;
  if(active&&a===spy&&two){
   const x=Number(key('KeyD','ArrowRight'))-Number(key('KeyA','ArrowLeft'))+jx,y=Number(key('KeyS','ArrowDown'))-Number(key('KeyW','ArrowUp'))+jy;
   if(dist(x,y)>.1)moving(a,x*30,y*30,32,dt);
   continue
  }
  if((a.wait-=dt)>0)continue;
  const scripted=!!a.plan?.length;
  const [gx,gy,delay]=scripted?a.plan[0]:[a.gx,a.gy,0];
  let dx=gx-a.x,dy=gy-a.y;
  if(dist(dx,dy)<2){
   if(scripted){
    a.plan.shift();a.wait=delay;
    if(!a.plan.length)wander(a)
   }else{
    wander(a);a.wait=a.platform?range(.35,2.6):range(.2,2.5)
   }
  }else{
   if(!scripted&&!a.platform)for(const b of agents){
    if(b===a||b.out)continue;
    const u=a.x-b.x,v=a.y-b.y,d=dist(u,v);
    if(d<14&&d>0){dx+=u/d*(14-d)*min(abs(dx),40)*.077;dy+=v/d*(14-d)*min(abs(dx),40)*.14}
   }
   moving(a,dx,dy,a.pace,dt)
  }
 }
 if(!active)return;
 spawnTime+=dt;
 // A swap only changes the private simulation and replay. No cue, sprite
 // change, new movement order, timer reset or objective update at this instant.
 if(!exchange){
  const near=drops.find(p=>dist(spy.x-p.x,spy.y-p.y)<=SWAP_RADIUS);
  if(near)exchange={...near,time:spawnTime}
 }
 if((traceTime-=dt)<=0){traceTime+=1/24;trail.push([spy.x,spy.y]);rememberFrame()}
 if(exchange&&spy.x>=632&&abs(spy.y-exitY)<18){finish(false,'The courier made it through the green exit.');return}
 const last=Math.ceil(timer);timer-=dt;
 if(last!==Math.ceil(timer))statusBar();
 if(timer<=0)finish(true,'Time ran out before the spy escaped.')
}
function fire(){
 if(state!=='hunt'||shotWait>0||frozen||!artReady)return;
 let victim=null,zone='';
 // Resolve against the visible front layer, in reverse painter's order.
 for(const a of [...agents].sort((a,b)=>b.y-a.y)){
  if(a.out)continue;
  const h=headPoint(a),s=scaleAt(a.y);
  const pad=touch?2.3:.7;
  if(dist((aim.x-h.x)/(3.35*s+pad),(aim.y-h.y)/(4*s+pad))<=1){
   victim=a;zone='head';break
  }
  if(aim.y>=h.y+3*s&&aim.y<=a.y+pad&&abs(aim.x-a.x)<(aim.y>a.y-10*s?6.8:5.8)*s+pad){
   victim=a;zone='body';break
  }
 }
 headshot=victim===spy&&zone==='head';
 shotWait=.37;spent++;shotAt={...aim,time:spawnTime,hit:victim===spy,headshot};
 shots.push(shotAt);rememberFrame();rifle(shotAt);
 if(victim===spy){finish(true,(headshot?'Headshot':'Body shot')+' · '+spawnTime.toFixed(1)+'s');return}
 if(victim)victim.out=true;
 statusBar();
 if(spent>=3){finish(false,'The hunter used all three shots.');return}
 call((victim?'Wrong target':'Miss')+'  ·  '+(3-spent)+' left',.85)
}
function updateAim(e){const p=point(e);aim.x=clip(p.x*W/canvas.width,0,W);aim.y=clip(p.y*H/canvas.height,0,H);hover=true}
canvas.onpointerdown=e=>{
 if(state!=='hunt'||finger!==null||e.button!==0)return;
 unlock();canvas.setPointerCapture(e.pointerId);finger=e.pointerId;updateAim(e);
 if(e.pointerType!=='touch')fire()
};
canvas.onpointermove=e=>{if(finger===null||finger===e.pointerId)updateAim(e)};
canvas.onpointerup=e=>{if(finger!==e.pointerId)return;finger=null;if(e.pointerType==='touch'){updateAim(e);fire();hover=false}};
canvas.onpointerleave=()=>{if(finger===null)hover=false};
canvas.onpointercancel=()=>{finger=null;hover=false};
function stick(e){
 if(joystick!==e.pointerId)return;
 const b=$('joy').getBoundingClientRect(),x=(e.clientX-b.left-b.width/2)/b.width,y=(e.clientY-b.top-b.height/2)/b.height,m=max(.3,dist(x,y));
 jx=x/m;jy=y/m;$('joy').firstChild.style.transform='translate('+jx*80+'%,'+jy*80+'%)'
}
$('joy').onpointerdown=e=>{joystick=e.pointerId;$('joy').setPointerCapture(e.pointerId);stick(e)};
$('joy').onpointermove=stick;
$('joy').onpointerup=$('joy').onpointercancel=()=>{joystick=null;jx=jy=0;$('joy').firstChild.style.transform=''};
window.addEventListener('blur',()=>{joystick=finger=null;jx=jy=0;$('joy').firstChild.style.transform=''})
function scaleAt(y){return .86+.27*(y-145)/162}

function draw(t){
 const replaying=state==='replay';
 const snapshot=replaying?historyFrames.findLast(f=>f.time<=replayAt)||historyFrames[0]:null;
 const people=snapshot?snapshot.cast:agents,marked=snapshot?people[agents.indexOf(spy)]:spy;
 const sight=snapshot?snapshot.sight:hover?aim:null;
 const shot=snapshot?shots.findLast(f=>f.time<=replayAt):shotAt;
 const age=shot?(snapshot?replayAt:spawnTime+(state==='reveal'?1.15-reveal:state==='end'?2:0))-shot.time:10;
 if(snapshot){
  const stamp='00:'+String(Math.ceil(snapshot.timer)).padStart(2,'0');
  if($('clock').dataset.value!==stamp){$('clock').innerHTML=icon('clock')+stamp;$('clock').dataset.value=stamp}
 }
 ctx.setTransform(D,0,0,D,0,0);screen.setTransform(D,0,0,D,0,0);
 ctx.drawImage(back,0,0,W,H);gate(exitY,t);
 const visible=[...people].filter(a=>!a.out).sort((a,b)=>a.y-b.y);
 for(const a of visible){
  person(a,true);
  ctx.save();ctx.translate(a.x,a.y);ctx.rotate(-.33);
  oval(-13,0,18,3.75,'#1a0b1445');oval(0,0,9,2.3,'#180e146e');ctx.restore()
 }
 const show=replaying||state==='brief'||state==='reveal'||state==='end';
 if(show&&trail.length>2){
  ctx.save();ctx.setLineDash([3,3]);ctx.beginPath();ctx.lineWidth=1.4;ctx.strokeStyle='#fff475';
  for(const [x,y] of (replaying?trail.slice(0,1+Math.floor(replayAt*24)):trail))ctx.lineTo(x,y);
  ctx.stroke();ctx.restore()
 }
 // All three cases persist even when the spy has swapped one.
 for(const p of drops)suitcase(p.x,p.y);
 for(const a of visible)person(a);
 const swapped=snapshot?snapshot.exchange:exchange;
 for(const p of drops){
  if(state==='brief')ring(ctx,p.x,p.y-4,14,'#ffdb75',1.2);
  else if(show&&swapped&&p.x===swapped.x){
   ring(ctx,p.x,p.y-4,14,'#ffdb75',1.2);
   label('SWAP '+swapped.time.toFixed(1)+'s',p.x,p.y+17,gold,51)
  }
 }
 for(let j=0;j<52;j++)oval((j*117+t*3)%W,(j*47+t*2)%H,.52,.52,'#fff4cc8a');
 if(show){
  const x=marked.x,y=marked.y-22*scaleAt(marked.y);
  ring(ctx,x,y,29,'#090c1188',2.5);ring(ctx,x,y,29,'#ffdf65',1.24);
  label('SPY',x,y-34,gold,24)
 }
 const kick=age<.16?1-age/.16:0;
 screen.drawImage(film,0,0,W,H);
 if(sight&&!(replaying&&shot?.hit)&&(state==='hunt'||replaying))scope(sight.x,sight.y-3*kick,51,visible);
 if(shot?.hit&&(state==='reveal'||replaying&&age>=0))scope(shot.x,shot.y,57,visible,3.4);
 if(shot)impact(shot,age)
}
main();
