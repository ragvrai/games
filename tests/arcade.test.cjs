const test = require('node:test');
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');

// Run actual input handlers and fixed-step simulation with drawing disabled.
function simulate(folder, sources, body) {
  const noop = () => {};
  const nodes = new Map();
  function el(id) {
    if (!nodes.has(id)) nodes.set(id,{
      classList:{toggle:noop,remove:noop,add:noop},style:{},firstChild:{style:{}},
      dataset:{},setAttribute:noop,addEventListener:noop, getContext:()=>({}),
      setPointerCapture:noop,getBoundingClientRect:()=>({left:0,top:0,width:1800,height:900}),
      width:1800,height:900
    });
    return nodes.get(id);
  }
  const context = {document:{getElementById:el,createElement:el,querySelectorAll:()=>[],body:el('body')},
    window:{addEventListener:noop},addEventListener:noop,matchMedia:()=>({matches:false}),
    navigator:{maxTouchPoints:0},assert,Math};
  const paths=['arcade/shell.js',...sources.map(s=>folder+'/'+s+'.js')];
  const code=paths.map(p=>fs.readFileSync(p,'utf8')).join('\n').replace(/main\(\);\s*$/,'');
  vm.runInNewContext(code+'\nartReady=true;'+body,context,{timeout:20000});
}
function spy(body){simulate('impersonator',['sound','station','game'],'station=()=>{};'+body)}
test('the courier swaps a case, can escape, and replay restores the result',()=>{
  spy(`
    for(let seedNo=0;seedNo<12;seedNo++){
      start(false);round=1+seedNo%4;
      // The civilian animation does not participate in the courier route.
      agents.splice(0,agents.length,spy);
      let i=0;
      while(state==='hunt'&&i++<5500)step(1/120,i/120);
      assert.ok(exchange);assert.equal(victor,'Spy escaped');assert.ok(timer>0);
      for(let j=0;j<145;j++)step(1/120,j/120);
      const finalTime=timer,n=historyFrames.length;
      act('replay');assert.equal(state,'replay');
      for(let j=0;j<1300;j++)step(1/120,j/120);
      assert.equal(state,'end');assert.equal(finalTime,timer);assert.equal(historyFrames.length,n)
    }`);
});
test('privacy gate and keyboard movement, three misses, timeout and correct body shot',()=>{
  spy(`
    start(true);assert.equal(state,'handoff');step(.25,0);assert.equal(timer,45);
    act('reveal');assert.equal(state,'brief');act('ready');keys.add('KeyD');
    let x=spy.x;step(.05,0);assert.ok(spy.x>x);
    agents.splice(0,agents.length,spy);aim={x:spy.x,y:spy.y-15};fire();assert.equal(headshot,false);assert.equal(victor,'Hunter wins');
    start(true);act('reveal');act('ready');aim={x:40,y:25};
    for(let i=0;i<3;i++){step(.4,i);fire()}
    assert.equal(spent,3);assert.equal(victor,'Spy wins');
    start(true);act('reveal');act('ready');timer=.01;step(.03,0);assert.equal(victor,'Hunter wins')
  `)
});
test('local spy needs the case before using the exit',()=>{
  spy(`
    start(true);act('reveal');act('ready');spy.x=640;spy.y=exitY;step(.01,0);
    assert.equal(state,'hunt');spy.x=drops[1].x;spy.y=drops[1].y;step(.01,1);assert.ok(exchange);
    spy.x=638;spy.y=exitY;step(.01,2);assert.equal(victor,'Spy wins')
  `)
});
test('head hits track every disguise, direction, perspective and stride through a scaled canvas',()=>{
 spy(`
 for(let face=0;face<6;face++)for(let dir of [-1,1]){
  start(false);agents.splice(0,agents.length,spy);
  Object.assign(spy,{face,dir,x:330,y:dir>0?150:300,phase:1.4,moving:true});
  const h=headPoint(spy);
  canvas.onpointerdown({pointerId:1,button:0,pointerType:'mouse',clientX:h.x*1800/W,clientY:h.y*900/H});
  assert.equal(headshot,true);assert.equal(spent,1);assert.match(ending,/Headshot/);
  assert.equal(shots.length,1);step(1.2,0);act('replay');assert.equal(replaySpeed,.5);
  step(1.4,0);assert.equal(state,'end')
 }`)
});
test('foreground commuter blocks the spy, cooldown blocks repeat fire and touch fires on release',()=>{
 spy(`
 start(false);const bystander=agents.find(a=>a!==spy);
 agents.splice(0,agents.length,spy,bystander);
 Object.assign(spy,{x:331,y:201});Object.assign(bystander,{...spy,y:202});
 const h=headPoint(spy);
 const e={button:0,pointerId:3,pointerType:'touch',clientX:h.x*1800/W,clientY:h.y*900/H};
 canvas.onpointerdown(e);assert.equal(spent,0);canvas.onpointerup(e);
 assert.equal(spent,1);assert.ok(bystander.out);assert.equal(state,'hunt');
 fire();assert.equal(spent,1);step(.4,0);aim=headPoint(spy);fire();
 assert.equal(spent,2);assert.equal(headshot,true)
 `)
});

test('all three drops work silently and stay crowded even after two misses',()=>{
 spy(`
 for(let i=0;i<3;i++){
  start(true);act('reveal');act('ready');
  assert.equal(agents.filter(a=>a.face===spy.face).length,6);
  const p=drops[i];
  const group=agents.filter(a=>a.platform===p);
  assert.equal(group.length,5);
  group[0].out=group[1].out=true;
  const original=JSON.stringify(drops),msg=$('call').textContent,dock=$('dock').innerHTML;
  const paths=agents.filter(a=>a!==spy).map(a=>JSON.stringify(a.plan));
  let sounds=0;cue=()=>sounds++;
  spy.x=p.x;spy.y=p.y;
  step(1/120,0);assert.equal(exchange.x,p.x);
  assert.equal(sounds,0);assert.equal($('call').textContent,msg);
  assert.equal($('dock').innerHTML,dock);assert.equal(JSON.stringify(drops),original);
  assert.deepEqual(agents.filter(a=>a!==spy).map(a=>JSON.stringify(a.plan)),paths);
  for(let j=0;j<260;j++)step(1/120,j/120);
  assert.ok(group.filter(a=>!a.out&&dist(a.x-p.x,a.y-p.y)<45).length>=3);
  assert.equal(historyFrames[0].exchange,null);
  assert.equal(historyFrames.at(-1).exchange.x,p.x);
  spy.x=638;spy.y=exitY;step(.01,3);assert.equal(victor,'Spy wins')
 }`)
});
test('real and false routes converge on drops and the courier can escape amid a full crowd',()=>{
 spy(`
 for(let i=0;i<6;i++){
  round=1+i;start(false,true);
  const doubles=agents.filter(a=>a!==spy&&a.face===spy.face);
  assert.equal(doubles.length,5);
  assert.ok(drops.every(p=>doubles.some(a=>a.plan.some(([x,y])=>dist(p.x-x,p.y-y)<SWAP_RADIUS))));
  let checked=false;
  for(let j=0;j<45*20&&state==='hunt';j++){
   step(.05,j/20);
   if(exchange&&!checked){
    assert.ok(agents.filter(a=>a!==spy&&dist(a.x-exchange.x,a.y-exchange.y)<45).length>=5);
    checked=true
   }
  }
  assert.ok(checked);assert.equal(victor,'Spy escaped')
 }`)
});
test('a miss gets a bolt return, the last shot gets defeat, and a hit gets confirmation',()=>{
 spy(`
 let cues=[];cue=(name,level,delay)=>cues.push([name,delay]);
 start(false);cues=[];aim={x:9,y:8};
 for(let j=0;j<3;j++){fire();step(.4,j)}
 assert.equal(cues.filter(c=>c[0]==='stone').length,3);
 assert.equal(cues.filter(c=>c[0]==='bolt').length,2);
 assert.ok(cues.some(([n,d])=>n==='lost'&&d>0));
 start(false);cues=[];agents.splice(0,agents.length,spy);aim=headPoint(spy);fire();
 assert.equal(cues.length,2);assert.equal(cues[1][0],'secure')
 `)
});
test('muting stops the whole mix, including scheduled mechanical sounds',()=>{
 spy(`
 const scheduled=[],stopped=[];
 const node=()=>({connect(dest){return dest},gain:{value:0},pan:{value:0}});
 audioCtx={currentTime:1,createGain:node,createStereoPanner:node,createBufferSource(){
   return {...node(),playbackRate:{value:1},start(time){scheduled.push(time)},stop(){stopped.push(this)}}
 }};
 mix=node();
 for(const name of ['report0','report1','stone','bolt','lost'])clips.set(name,{buffer:{}});
 spent=1;rifle({hit:false,x:326});assert.deepEqual(scheduled,[1,1.11,1.26]);
 muted=true;silence();assert.equal(stopped.length,3);assert.equal(playing.size,0);
 verdict(false,true);assert.equal(scheduled.length,3)
 `)
});
