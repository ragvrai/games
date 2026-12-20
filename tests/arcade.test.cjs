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
  const code=paths.map(p=>fs.readFileSync(p,'utf8')).join('\n').replace(/(room\(\);)?main\(\);\s*$/,'');
  vm.runInNewContext(code+'\nartReady=true;'+body,context,{timeout:20000});
}
function spy(body){simulate('impersonator',['station','game'],'station=()=>{};'+body)}
function team(body){simulate('double-trouble',['room','cast','game'],body)}
test('the courier picks up the case, can escape, and replay restores the result',()=>{
  spy(`
    for(let seedNo=0;seedNo<12;seedNo++){
      start(false);round=1+seedNo%4;
      // The civilian animation does not participate in the courier route.
      agents.splice(0,agents.length,spy);
      let i=0;
      while(state==='hunt'&&i++<5500)step(1/120,i/120);
      assert.ok(caught);assert.equal(victor,'Spy escaped');assert.ok(timer>0);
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
    assert.equal(state,'hunt');spy.x=caseX;spy.y=caseY;step(.01,1);assert.ok(caught);
    spy.x=638;spy.y=exitY;step(.01,2);assert.equal(victor,'Spy wins')
  `)
});
test('both shifts are winnable with a running, jumping character and real arm physics',()=>{
  team(`
    for(const id of ['start','night']){
      act(id);assert.equal(time,id==='start'?60:35);
      const tick=(n)=>{for(let i=0;i<n;i++)step(1/120,elapsed)};
      tick(240);assert.equal(elapsed,0);
      const click=(x,y)=>{let e={pointerId:1,button:0,clientX:x*1.5,clientY:y*1.5,pointerType:'mouse'};
        canvas.onpointerdown(e);canvas.onpointerup(e)};
      const runTo=x=>{
        const key=x<body.x?'KeyA':'KeyD';keys.add(key);press(key);
        let n=0;while(Math.abs(x-body.x)>25&&n++<440)tick(1);
        keys.clear();tick(33)
      };
      for(let j=0;j<5;j++){
        assert.equal(level,j);runTo(item.x);click(item.x,item.y);assert.ok(held);
        runTo(night?W-tasks[j].tx:tasks[j].tx);
        if(j>=3)press('KeyW');
        for(let i=0;i<53;i++){pointer={x:goal.x,y:goal.y};tick(1)}
        click(goal.x,goal.y);assert.ok(success>0);
        tick(100)
      }
      assert.ok(finished);assert.equal(state,'end');assert.ok(time>0)
    }
    assert.ok(best>0&&nightBest>0)
  `)
});
test('missed throws settle back on the floor and the timer can expire',()=>{
  team(`
    act('start');begin();item.asleep=false;item.vx=100;item.vy=-785;
    for(let j=0;j<650;j++)step(1/120,j/120);
    assert.ok(item.asleep);assert.equal(item.y,FLOOR-30);
    time=.002;step(.01,1);assert.equal(state,'end');assert.ok(loss)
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
