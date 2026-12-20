const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const {test} = require('node:test');
const source = fs.readFileSync('dist/audio.js','utf8') + '\n' +
  fs.readFileSync('dist/studio.js','utf8').split("$('file').onchange")[0];
const {synth,grade,estimate,track,voiced,blocks,mix,predict,pc,swar,feedback} =
  vm.runInNewContext(source + '\n({synth,grade,estimate,track,voiced,blocks,mix,predict,pc,swar,feedback})', {Blob});
const phrase = [57,60,62,64,62,60,57];
const ref = synth(phrase);
test('identical, detuned and delayed melodies',()=>{
  assert.equal(grade(ref,ref).score,100);
  const imperfect = grade(ref,synth(phrase,5,1.3));
  assert.ok(imperfect.score<95 && imperfect.score>60);
  assert.ok(imperfect.time<100);
  assert.ok(grade(ref,synth(phrase.map(m=>m+3))).score<50);
});
test('octave tolerance can be disabled',()=>{
  const higher = synth(phrase.map(m=>m+12));
  assert.ok(grade(ref,higher,true).score>95);
  assert.ok(grade(ref,higher,false).score<45);
});
test('detects harmonics across common microphone sample rates',()=>{
  for(const rate of [44100,48000]){
    for(const m of [38,42,49,56,61,70,76,81]){
      const pitch = 440*2**((m-69)/12);
      const signal = Float32Array.from({length:rate*.08},(_,i)=>{
        const a=2*Math.PI*pitch*i/rate;
        return .4*Math.sin(a)+.2*Math.sin(2*a)+.15*Math.sin(3*a);
      });
      assert.ok(Math.abs(estimate(signal,0,rate)-m)<.1);
    }
  }
});
test('silence does not produce a scoreable voice',()=>{
  const empty=track(new Float32Array(48000),48000);
  assert.ok(!voiced(empty));assert.equal(grade(ref,empty).score,0);
});
test('song-relative notes and timestamps survive changes of key',()=>{
  for(let root=48;root<60;root++){
    const t=synth([0,2,4,5,7,5,4,2,0].map(v=>root+v),7);
    assert.equal(blocks(t).map(b=>swar[pc(b.m-root)]).join(' '),'Sa Re Ga Ma Pa Ma Ga Re Sa');
    assert.equal(predict(t),pc(root));
  }
});
test('duet export has a valid PCM header and duration',async()=>{
  const wav=await mix([ref,ref]).arrayBuffer(), bytes=Buffer.from(wav);
  assert.equal(bytes.toString('ascii',0,4),'RIFF');
  assert.equal(bytes.readUInt32LE(24),ref.rate);
  assert.equal(bytes.length,44+ref.samples.length*2);
});
