'use strict';
const agents=[],trail=[],shots=[];
let headshot=false;
let state='lobby',two=false,round=1,streak=0,best=get('spy-record',0),timer=45,spent=0,spy,caseX,caseY,exitY,theme=0,caught=false;
let historyFrames=[], replayAt=0, replaySpeed=1;
function rememberFrame(){
 historyFrames.push({
  cast:agents.map(a=>({...a,plan:null})),carrying:caught,
  sight:hover?{...aim}:null,spent,timer,time:spawnTime
 })
}
function replay(){
 if(historyFrames.length<2)return;
 state='replay';replayAt=0;
 replaySpeed=max(1,spawnTime/10);
 if(headshot){replayAt=max(0,spawnTime-2);replaySpeed=.5}call('Replay  /  '+replaySpeed.toFixed(1)+'× speed',999);
 $('dock').innerHTML='<div><h2>The spy’s route</h2><p>Yellow marks the spy. The crosshair shows the hunter’s aim.</p></div>'+button('skip','End replay')
}
function stopReplay(){
 state='end';call('');endDock();statusBar()
}
let cueTime=0,traceTime=0,shotAt=null,reveal=0,ending='',victor='',shotWait=0,spawnTime=0;
let aim={x:327,y:213},hover=false,finger=null,joystick=null,jx=0,jy=0,now=0;
const touch=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>1;
const running=()=>state==='hunt'||state==='brief'||state==='handoff';
const guide=()=>'<p><b>Solo hunt</b> · One commuter is an undercover courier. Watch who heads for the yellow briefcase and then the green exit. Aim with the mouse and click to fire. On a touchscreen, drag to aim and lift to fire. A headshot earns a precision replay. A body hit also stops the courier.</p><p><b>Two players</b> · Share a screen. The hunter looks away while the spy finds their marked character. The spy uses WASD, the arrow keys or the touch stick. The hunter uses the scope.</p><p>The spy must touch the case, then reach the exit before time runs out. Three missed shots let the spy get away. A timeout gives the hunter the win.</p>';
const pauseText=()=>two?'Spy moves with WASD or the touch stick. Hunter aims and fires.':'Watch the suitcase, then the exit. You have '+(3-spent)+' shots left.';
function call(s,sec=1.65){$('call').textContent=s;cueTime=sec}
function crowd(){
 agents.length=trail.length=shots.length=0;headshot=false;spent=0;timer=45;shotWait=traceTime=reveal=0;caught=false;shotAt=null;spawnTime=0;historyFrames=[];
 caseX=state==='lobby'?346:r(range(287,427));caseY=state==='lobby'?249:r(range(161,285));exitY=caseY<220?260:169;
 const count=two?29:min(24+(round-1)*3,42);
 for(let i=0;i<count;i++){
  let x,y,tries=0;
  do{x=range(40,620);y=range(149,304);tries++}while(tries<150&&(dist(x-caseX,y-caseY)<36||agents.some(a=>dist(a.x-x,a.y-y)<35)));
  let a={x,y,dir:rand()<.5?-1:1,pace:range(19,34),phase:range(0,tau),face:pick([0,1,2,3,4,5]),wait:range(0,.65),moving:false};
  wander(a);agents.push(a)
 }
 spy=pick(agents.filter(a=>a.x<218))||agents[0];spy.x=clip(spy.x,58,204);
 if(two&&touch)spy.y=min(230,spy.y);
 for(let k=0;k<3;k++){let a=agents.filter(a=>a!==spy)[k];a.gx=caseX+range(-28,32);a.gy=caseY+range(-22,24)}

 newPlan();statusBar();station(theme)
}
function wander(a){
 const x=a.x<240?range(295,621):a.x>420?range(46,366):range(42,617);
 a.gx=rand()<.32?range(40,620):x;a.gy=range(146,306);
}
function newPlan(){
 spy.plan=[];let x=spy.x,y=spy.y;
 for(let [gx,gy] of [[caseX,caseY],[640,exitY]]){
  const d=gx-x;
  spy.plan.push([x+.35*d,clip(y+(gy-y)*.3+range(-55,55),151,300),range(.45,1.5)]);
  if(round>1||rand()>.4)spy.plan.push([x+.68*d,clip(gy+range(-38,38),147,301),range(.3,1)]);
  spy.plan.push([gx,gy,.25]);x=gx;y=gy
 }
 spy.wait=range(.75,1.8);spy.pace=min(22+round*1.8,36)
}
function home(){
 state='lobby';two=false;round=1;streak=0;theme=0;resetInput();setRun(false);crowd();call('');
 menuMode(true);
 $('title').innerHTML='<div class="chapter">'+icon('aim')+' Grand Junction</div><h1>Impersonator</h1><p>One spy in a crowd. Three shots.<br>Stop the courier before they escape.</p><div class="selection">'+button('solo','Solo hunt','person','primary')+button('two','2 players','duo')+'</div><div class="high">'+icon('cup')+' Best streak &nbsp; '+String(best).padStart(2,'0')+'</div>'
}
function start(asPair,advance=false){
 menuMode(false);two=asPair;resetInput();setRun(true);
 if(!advance){round=1;streak=0}
 theme=(round-1)%themes.length;state=two?'handoff':'hunt';crowd();
 if(two){
  $('dock').innerHTML='<div><h2>Hunter, look away!</h2><p>Spy, wait until you have the screen to yourself.</p></div>'+button('reveal','Show my spy','person','primary');
  call('Keep your identity secret',999)
 }else{rememberFrame();huntDock();call('Watch the case. Three shots.',2)}
 beep(320,.15,'sine',.07,640)
}
function showSpy(){
  state='brief';
  $('dock').innerHTML='<div><h2>Hunter, look away!</h2><p>Spy, memorize the marked commuter. Move with WASD once you start.</p></div>'+button('ready','I found myself','check','primary');
  call('Spy only  /  Remember your position',999)
}
function huntDock(){
 const msg=two?'Spy moves with WASD or the touch stick. Hunter taps or clicks to fire.':(touch?'Drag to aim. Lift to fire.':'Move to aim. Click to fire.')+' Three missed shots and the spy escapes.';
 $('dock').innerHTML='<div><h2>'+(caught?'Guard the exit':'Watch the briefcase')+'</h2><p>'+msg+'</p></div><div class="badge">'+icon(two?'duo':'cup')+(two?'Local duel · '+round:'Streak '+streak+' &nbsp; / &nbsp; Best '+best)+'</div>';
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
 if($('clock').dataset.value!==s+spent){$('clock').innerHTML=h;$('clock').dataset.value=s+spent;$('clock').setAttribute('aria-label',t+' seconds, '+(3-spent)+' shots')}
 $('place').textContent='CAM 0'+(theme+1)+' · '+themes[theme][0]
}
function finish(hunter,why){
 rememberFrame();
 state='reveal';setRun(false);resetInput();reveal=1.15;
 if(!two&&hunter){streak++;best=max(streak,best);save('spy-record',best)}
 victor=two?(hunter?'Hunter wins':'Spy wins'):(hunter?(timer<=0?'Exit secured':'Spy caught'):'Spy escaped');ending=why;
 call(headshot?'Headshot':victor,1.1);chord(hunter);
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
 a.x=clip(a.x+dx/m*len,31,a===spy&&caught?643:625);a.y=clip(a.y+dy/m*len,145,307);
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
  let botSpy=active&&a===spy;
  if(botSpy&&a.plan.length===0)continue;
  let [gx,gy,delay]=botSpy?a.plan[0]:[a.gx,a.gy,0];
  let dx=gx-a.x,dy=gy-a.y;
  if(dist(dx,dy)<2){
   if(botSpy){a.plan.shift();a.wait=delay}else{wander(a);a.wait=range(.2,2.5)}
  }else{
   if(!botSpy)for(let b of agents){
    if(b===a||b.out)continue;
    const u=a.x-b.x,v=a.y-b.y,d=dist(u,v);
    if(d<14&&d>0){dx+=u/d*(14-d)*min(abs(dx),40)*.077;dy+=v/d*(14-d)*min(abs(dx),40)*.14}
   }
   moving(a,dx,dy,a.pace,dt)
  }
 }
 if(!active)return;
 spawnTime+=dt;
 if((traceTime-=dt)<=0){traceTime+=1/24;trail.push([spy.x,spy.y]);rememberFrame()}
 if(!caught&&dist(spy.x-caseX,spy.y-caseY)<14){
  caught=true;
  const decoys=agents.filter(a=>a!==spy&&!a.out&&a.x>caseX&&a.x<581);
  for(const a of decoys.slice(0,3)){a.gx=range(590,621);a.gy=exitY+range(-27,27)}
  beep(650,.19,'triangle',.12,990);beep(990,.28,'triangle',.1,990,.12);
  call('Case taken! Watch the exit.');huntDock();
  if(!two&&spy.plan[0]?.[0]===caseX)spy.plan.shift()
 }
 if(caught&&spy.x>=632&&abs(spy.y-exitY)<18){finish(false,'The courier made it through the green exit.');return}
 const last=Math.ceil(timer);timer-=dt;
 if(last!==Math.ceil(timer)){statusBar();if(timer<10)beep(410,.09,'sine',.04)}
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
 shots.push(shotAt);rememberFrame();rifle();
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
 const carrying=snapshot?snapshot.carrying:caught;
 if(!carrying)suitcase(caseX,caseY,t);
 for(const a of visible)person(a);
 if(!carrying){
  const y=caseY-26+sin(t*4)*1.4;
  label('CASE',caseX,y,gold,26);
  line(ctx,caseX-3,y+6,caseX,y+9,gold,1.6);line(ctx,caseX+3,y+6,caseX,y+9,gold,1.6)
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
