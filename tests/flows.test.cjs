const {test} = require('node:test');
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const app = ['players','audio','app','studio'].map(name=>fs.readFileSync('dist/'+name+'.js','utf8')).join('\n');
function run(testCode){
  const nodes = new Map();
  function element(id){
    if(!nodes.has(id)) nodes.set(id,{setAttribute(){},classList:{add(){},remove(){}},close(){},showModal(){}});
    return nodes.get(id);
  }
  vm.runInNewContext(app+'\n'+testCode,{
    document:{getElementById:element,querySelector:element,addEventListener(){}},
    window:{addEventListener(){}},localStorage:{setItem(){},getItem(){}},
    requestAnimationFrame(){},clearInterval(){},clearTimeout(){},scrollTo(){},assert
  });
}
test('a complete game alternates roles and excludes a replaced attempt from the result',()=>{
  run(`
    fx=false;prefs.rounds=1;
    const a=synth([57,60,64],3);
    game.a=a;
    accept(a,'game');assert.equal(game.results[0].n,1);
    go('retry');assert.equal(game.results.length,0);
    accept(a,'game');go('next');assert.equal(game.turn,1);
    game.a=a;accept(a,'game');assert.equal(game.results[1].n,0);
    go('next');assert.match($('modal').innerHTML,/tie/);
    go('reset');assert.equal(game.results.length,0);assert.equal(scores.length,3);
  `);
});
test('practice feedback, changing sections and persistent Sa',()=>{
  run(`
    mode='practice';preset(0);let ref=studio.ref;
    accept(ref,'practice');assert.match($('main').innerHTML,/On pitch/);
    assert.equal(studio.grade.score,100);
    const song=synth([60,62,64,65,67,65,64,62,60,62,64,65,67,65,64,62],16);
    loadSong('Song <test>',song.samples,song.rate);
    assert.match($('main').innerHTML,/Song &lt;test&gt;/);
    const key=studio.base;go('nextClip');assert.equal(studio.start,8);assert.equal(studio.base,key);
    go('prev');assert.equal(studio.start,0);
    go('history');assert.match($('main').innerHTML,/Easy ascent/);
  `);
});
