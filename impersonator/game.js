'use strict';
const agents=[],birds=[],puffs=[],trail=[];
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
 replaySpeed=max(1,spawnTime/10);call('Replay  /  '+replaySpeed.toFixed(1)+'× speed',999);
 $('dock').innerHTML='<div><h2>The spy’s route</h2><p>Yellow marks the spy. The crosshair shows the hunter’s aim.</p></div>'+button('skip','End replay')
}
function stopReplay(){
 state='end';call('');endDock();statusBar()
}
let cueTime=0,traceTime=0,stun=0,shotAt=null,reveal=0,ending='',victor='',shotWait=0,spawnTime=0;
let aim={x:327,y:213},hover=false,finger=null,joystick=null,jx=0,jy=0,now=0;
const touch=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>1;
const running=()=>state==='hunt'||state==='brief'||state==='handoff';
const guide=()=>'<p><b>Solo hunt</b> · One commuter is an undercover courier. Watch who heads for the yellow briefcase and then the green exit. Aim with the mouse and click to tag. On a touchscreen, drag to aim and lift to tag.</p><p><b>Two players</b> · Share a screen. The hunter looks away while the spy finds their marked character. The spy uses WASD, the arrow keys or the touch stick. The hunter uses the scope.</p><p>The spy must touch the case, then reach the exit before time runs out. Three wrong tags let the spy get away. A timeout gives the hunter the win.</p>';
const pauseText=()=>two?'Spy moves with WASD or the touch stick. Hunter aims and tags.':'Watch the suitcase, then the exit. You have '+(3-spent)+' tags left.';
function call(s,sec=1.65){$('call').textContent=s;cueTime=sec}
function crowd(){
 agents.length=birds.length=puffs.length=trail.length=0;spent=0;timer=45;stun=shotWait=traceTime=reveal=0;caught=false;shotAt=null;spawnTime=0;historyFrames=[];
 caseX=state==='lobby'?346:r(range(287,427));caseY=state==='lobby'?249:r(range(161,285));exitY=caseY<220?260:169;
 const count=two?29:min(24+(round-1)*3,42);
 for(let i=0;i<count;i++){
  let x,y,tries=0;
  do{x=range(40,620);y=range(149,304);tries++}while(tries<150&&(dist(x-caseX,y-caseY)<36||agents.some(a=>dist(a.x-x,a.y-y)<35)));
  let a={x,y,dir:rand()<.5?-1:1,pace:range(19,34),phase:range(0,tau),face:pick([0,1,2]),coat:pick(['#292837','#313343','#253038','#353141','#322937']),scarf:pick(['#ad5b40','#315461','#898060','#6b5550']),wait:range(0,.65),bag:rand()<.35,moving:false};
  wander(a);agents.push(a)
 }
 spy=pick(agents.filter(a=>a.x<218))||agents[0];spy.x=clip(spy.x,58,204);
 if(two&&touch)spy.y=min(230,spy.y);
 for(let k=0;k<3;k++){let a=agents.filter(a=>a!==spy)[k];a.gx=caseX+range(-28,32);a.gy=caseY+range(-22,24)}
 for(let j=0;j<7;j++)birds.push({x:range(50,608),y:range(140,317),p:range(0,tau)});
 if(state==='lobby'){let a=agents[0];a.x=301;a.y=203;a.gx=360;a.gy=184;a.pace=12;a.face=0}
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
 $('dock').innerHTML='<div><h2>Find the spy</h2><p>Catch the courier before they grab the case and escape.</p></div><div class="buttons">'+button('solo','Solo hunt','aim','primary')+button('two','2 players','duo')+'</div>'
}
function start(asPair,advance=false){
 two=asPair;resetInput();setRun(true);
 if(!advance){round=1;streak=0}
 theme=(round-1)%themes.length;state=two?'handoff':'hunt';crowd();
 if(two){
  $('dock').innerHTML='<div><h2>Hunter, look away!</h2><p>Spy, wait until you have the screen to yourself.</p></div>'+button('reveal','Show my spy','person','primary');
  call('Keep your identity secret',999)
 }else{rememberFrame();huntDock();call('Watch the case. Three tags.',2)}
 beep(320,.15,'sine',.07,640)
}
function showSpy(){
  state='brief';
  $('dock').innerHTML='<div><h2>Hunter, look away!</h2><p>Spy, memorize the marked commuter. Move with WASD once you start.</p></div>'+button('ready','I found myself','check','primary');
  call('Spy only  /  Remember your position',999)
}
function huntDock(){
 const msg=two?'Spy moves with WASD or the touch stick. Hunter taps or clicks to tag.':(touch?'Drag to aim. Lift to tag.':'Move to aim. Click to tag.')+' Three wrong tags and the spy escapes.';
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
 if($('clock').dataset.value!==s+spent){$('clock').innerHTML=h;$('clock').dataset.value=s+spent;$('clock').setAttribute('aria-label',t+' seconds, '+(3-spent)+' tags')}
 $('place').textContent='CAM 0'+(theme+1)+' · '+themes[theme][0]
}
function finish(hunter,why){
 rememberFrame();
 state='reveal';setRun(false);resetInput();reveal=1.15;
 if(!two&&hunter){streak++;best=max(streak,best);save('spy-record',best)}
 victor=two?(hunter?'Hunter wins':'Spy wins'):(hunter?(timer<=0?'Exit secured':'Spy caught'):'Spy escaped');ending=why;
 call(victor,1.1);chord(hunter);
 $('dock').innerHTML='<div><h2>'+victor+'</h2><p>'+why+'</p></div>';
 statusBar()
}
function endDock(){
 const again=two?'Swap roles':victor!=='Spy escaped'?'Next hunt':'Try again';
 $('dock').innerHTML='<div><h2>'+victor+'</h2><p>'+ending+(two?'':' &nbsp; · &nbsp; Streak '+streak+' &nbsp; · &nbsp; Best '+best)+'</p></div><div class="buttons">'+button(again==='Try again'?'again':'next',again,two?'swap':again==='Try again'?'again':'play','primary')+(spawnTime>.7?button('replay','Replay','again'):'')+button('home','Menu')+'</div>'
}
function resetInput(){
 finger=joystick=null;jx=jy=0;keys.clear();$('joy').hidden=true;$('joy').firstChild.style.transform='';hover=false
}
function moving(a,dx,dy,speed,dt){
 const m=dist(dx,dy);a.moving=m>.02;
 if(!a.moving)return;
 let len=min(speed*dt,m);
 a.x=clip(a.x+dx/m*len,31,a===spy&&caught?643:625);a.y=clip(a.y+dy/m*len,145,307);
 a.phase+=len*.31;if(abs(dx)>.1)a.dir=Math.sign(dx)
}
function step(dt,t){
 now=t;
 if(state==='replay'){replayAt+=dt*replaySpeed;if(replayAt>=spawnTime+.25)stopReplay();return}
 if(cueTime>0&&(cueTime-=dt)<=0)$('call').textContent='';
 if(state==='reveal'){if((reveal-=dt)<=0){state='end';endDock()}return}
 if(state==='end'||state==='brief'||state==='handoff')return;
 const active=state==='hunt';
 shotWait=max(0,shotWait-dt);stun=max(0,stun-dt);
 for(let i=puffs.length-1;i>=0;i--){let b=puffs[i];b.x+=b.vx*dt;b.y+=b.vy*dt;b.vy+=140*dt;if((b.life-=dt)<0)puffs.splice(i,1)}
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
  if(!active&&a===agents[0]&&dist(a.gx-a.x,a.gy-a.y)<3){a.gx=a.x>330?266:393;a.gy=range(180,211);a.wait=1.2;continue}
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
 if((traceTime-=dt)<0){traceTime=.0833;trail.push([spy.x,spy.y]);rememberFrame()}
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
function tag(){
 if(state!=='hunt'||shotWait>0||frozen)return;
 shotWait=.31;stun=.18;shotAt={...aim};
 let victim=null,near=1.01;
 for(let a of agents){
  if(a.out)continue;
  const size=scaleAt(a.y),d=dist((a.x-aim.x)/(10*size+2),(a.y-15*size-aim.y)/(17*size+2));
  if(d<near){victim=a;near=d}
 }
 for(let i=0;i<14;i++)puffs.push({x:aim.x,y:aim.y,vx:range(-76,76),vy:range(-92,15),life:range(.18,.42)});
 beep(120,.16,'sawtooth',.095,26);beep(1100,.08,'square',.02,100);
 if(victim===spy){finish(true,'Clean tag in '+spawnTime.toFixed(1)+' seconds.');return}
 if(victim)victim.out=true;
 spent++;statusBar();
 if(spent>=3){finish(false,'The hunter used all three tags.');return}
 call((victim?'Civilian!':'Miss!')+'  ·  '+(3-spent)+' left',.85)
}
function updateAim(e){const p=point(e);aim.x=clip(p.x,0,W);aim.y=clip(p.y,0,H);hover=true}
canvas.onpointerdown=e=>{
 if(state!=='hunt'||finger!==null||e.button!==0)return;
 unlock();canvas.setPointerCapture(e.pointerId);finger=e.pointerId;updateAim(e);
 if(e.pointerType!=='touch')tag()
};
canvas.onpointermove=e=>{if(finger===null||finger===e.pointerId)updateAim(e)};
canvas.onpointerup=e=>{if(finger!==e.pointerId)return;finger=null;if(e.pointerType==='touch'){updateAim(e);tag();hover=false}};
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
function person(a,t){
 const s=scaleAt(a.y),x=r(a.x),y=r(a.y),phase=a.moving?sin(a.phase):0,beat=r(abs(phase)*2),ink='#191a28';
 g.save();g.translate(x,y);g.scale(a.dir*s,s);
 for(let j of [-1,1]){
  const z=r(phase*4.8*j+j*2),h=phase*j>0?beat:0;
  line(j*2,-14,z,-3-h,ink,3);rect(z-1,-3-h,5,3,ink)
 }
 g.translate(0,-r(beat*.6));
 rect(-5,-19,10,9,ink);rect(-4,-20,8,9,a.coat);
 shape([-4,-19,3,-19,5,-9,-7,-9],a.coat);
 rect(-6,-11,11,2,ink);
 rect(2,-17,1,6,'#ffffff2c');
 rect(-3,-21,5,4,'#995643');
 rect(-4,-27,9,8,ink);rect(0,-26,5,6,'#d48653');rect(4,-25,2,4,'#f1b66b');rect(3,-25,1,2,dark);
 rect(-3,-23,2,2,'#eeab63');
 rect(-4,-20,9,2,a.scarf);
 if(a.face===0){
  rect(-5,-31,9,5,ink);rect(-4,-32,7,2,ink);rect(-7,-28,15,2,ink);rect(-4,-29,8,1,'#705041')
 }else if(a.face===1){
  rect(-5,-29,10,4,ink);rect(-4,-31,7,3,ink);rect(4,-28,3,2,ink);rect(-3,-30,6,1,'#644e4b')
 }else{rect(-6,-29,10,6,ink);rect(-5,-31,7,2,ink);rect(-6,-26,5,8,ink);rect(3,-27,2,1,'#c68750')}
 let arm=r(-phase*4);
 line(-3,-17,arm-3,-11,ink,3.2);rect(arm-4,-11,3,2,'#d69260');
 if(a.bag){rect(arm-7,-9,9,6,ink);rect(arm-6,-8,7,4,'#744333');rect(arm-3,-8,1,1,gold)}
 rect(-5,-17,1,4,'#ffd79c5e');rect(-4,-30,1,2,'#ffd79c70');g.restore()
}
function scope(x,y,radius){
 let s=screen;s.save();s.imageSmoothingEnabled=false;
 s.fillStyle='#1312202b';s.beginPath();s.arc(x+1,y+2,radius+3,0,tau);s.fill();
 s.beginPath();s.arc(x,y,radius,0,tau);s.clip();
 s.translate(x,y);s.scale(1.65,1.65);s.drawImage(film,-x,-y);s.restore();
 function ring(rad,c,w){s.strokeStyle=c;s.lineWidth=w;s.beginPath();s.arc(x,y,rad,0,tau);s.stroke()}
 ring(radius+1,'#191920',3.8);ring(radius-1,'#fff4cc',.95);
 s.save();s.translate(x,y);
 for(let i=0;i<4;i++){
  s.fillStyle='#201c24';s.fillRect(9,-.55,radius-9,1.1);s.fillRect(radius-13,-1.5,11,3);
  for(let j=15;j<radius-11;j+=6)s.fillRect(j,-2,1,4);
  s.rotate(pi/2)
 }
 s.restore();ring(6,'#ffefe0',.9);ring(7,'#b42b1b',1);ring(1,'#ff3322',2)
}
function draw(t){
 g=ctx;ctx.drawImage(back,0,0);
 const replaying=state==='replay',snapshot=replaying?historyFrames[min(historyFrames.length-1,Math.floor(replayAt*12))]:null;
 const people=snapshot?snapshot.cast:agents,marked=snapshot?people[agents.indexOf(spy)]:spy;
 if(snapshot){
  let left=Math.ceil(snapshot.timer),stamp='00:'+String(left).padStart(2,'0');
  if($('clock').dataset.value!==stamp){$('clock').innerHTML=icon('clock')+stamp;$('clock').dataset.value=stamp}
 }
 gate(exitY,t);
 for(let b of birds){
  const x=b.x+8*sin(t*.8+b.p),y=b.y+2*sin(t+b.p),a=cos(t*.8+b.p)>0?1:-1;
  oval(x,y,5,1.6,'#482d354c');rect(x-3,y-5,6,4,'#6a5758');rect(x+a*2-1,y-7+sin(t*6+b.p),3,4,'#39303e');rect(x-a*3-1,y-5,4,2,'#dbc09a')
 }
 if(!(snapshot?snapshot.carrying:caught))suitcase(caseX,caseY,t);
 for(let a of people)if(!a.out){
  shape([a.x-5,a.y,a.x+5,a.y,a.x-5,a.y+7,a.x-13,a.y+8],'#3c1d3033');oval(a.x,a.y,9,2.5,'#2e192f55')
 }
 const show=replaying||state==='brief'||state==='reveal'||state==='end';
 if(show&&trail.length>2){
  ctx.save();ctx.setLineDash([3,3]);ctx.beginPath();ctx.lineWidth=2;ctx.strokeStyle='#fff475';for(let [x,y] of (replaying?trail.slice(0,1+Math.floor(replayAt*12)):trail))ctx.lineTo(x,y);ctx.stroke();ctx.restore()
 }
 for(let a of [...people].sort((a,b)=>a.y-b.y))if(!a.out)person(a,t);
 for(let i=0;i<34;i++){let x=(i*127+t*6)%W,y=32+(i*73+t*3)%235;rect(x,y,1,1,'#fff5c396')}
 if(show){
  const x=marked.x,y=marked.y-15;
  oval(x,y,23,23,'#ffd43e48');ctx.beginPath();ctx.arc(x,y,22,0,tau);ctx.lineWidth=1.6;ctx.strokeStyle='#fff86f';ctx.stroke();
  const ty=y-31+sin(t*5);
  rect(x-15,ty-12,30,12,dark);txt('SPY',x,ty-3,9,'#ffdc48');shape([x-4,ty,x+4,ty,x,ty+4],dark)
 }
 for(let b of puffs)rect(b.x,b.y,2,2,gold);
 screen.drawImage(film,0,0);
 if(snapshot?.sight)scope(snapshot.sight.x,snapshot.sight.y,31);
 if(state==='hunt'&&hover)scope(aim.x,aim.y,40);
 if(state==='lobby'){
  let a=agents[0],x=a.x+4*sin(t*.83),y=a.y-15+4*sin(t*1.15);
  if(hover){x=aim.x;y=aim.y}
  scope(x,y,42)
 }
 if(stun>0&&shotAt&&state==='hunt'){screen.strokeStyle='#fff9bd';screen.lineWidth=1.6;screen.beginPath();screen.arc(shotAt.x,shotAt.y,30*(1-stun/.18)+3,0,tau);screen.stroke()}
}
main();
