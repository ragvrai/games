'use strict';
// All clips are original stereo renders. Fetch in the lobby; unlock the audio
// device and decode on the first gesture. Network/audio failures never stop play.
const clips=new Map(),playing=new Set();
let mix,reportIndex=0,audioGeneration=0;
function preloadSound(){
 for(const name of ['report0','report1','stone','bolt','lost','secure']){
  const data=fetch('audio/'+name+'.mp3').then(res=>res.ok?res.arrayBuffer():null).catch(()=>null);
  clips.set(name,{data})
 }
}
function armSound(){
 if(!audioCtx||mix)return;
 const a=audioCtx;
 mix=a.createGain();mix.gain.value=.77;
 const safety=a.createDynamicsCompressor();
 safety.threshold.value=-5;safety.knee.value=3;safety.ratio.value=8;
 safety.attack.value=.003;safety.release.value=.16;
 mix.connect(safety).connect(a.destination);
 for(const clip of clips.values()){
  clip.ready=clip.data.then(bytes=>bytes?a.decodeAudioData(bytes):null).then(buffer=>clip.buffer=buffer).catch(()=>null)
 }
}
function silence(){
 audioGeneration++;
 for(const src of playing)src.stop();
 playing.clear()
}
function cue(name,level,delay=0,rate=1,pan=0,length=0){
 if(!mix||muted)return;
 const a=audioCtx,clip=clips.get(name);
 if(!clip?.buffer){
  // If a first shot arrives during decoding, keep its intended start time.
  // Ignore stale cues after muting, pausing or starting another round.
  const due=a.currentTime+delay,generation=audioGeneration;
  clip?.ready?.then(buffer=>{
   if(buffer&&audioGeneration===generation&&a.currentTime-due<.14){
    cue(name,level,Math.max(0,due-a.currentTime),rate,pan,length)
   }
  });
  return
 }
 const source=a.createBufferSource(),gain=a.createGain();
 source.buffer=clip.buffer;source.playbackRate.value=rate;gain.gain.value=level;
 source.connect(gain);
 if(pan&&a.createStereoPanner){
  const p=a.createStereoPanner();p.pan.value=clipPan(pan);gain.connect(p).connect(mix)
 }else gain.connect(mix);
 playing.add(source);source.onended=()=>playing.delete(source);
 const when=a.currentTime+delay;
 if(length){
  gain.gain.setValueAtTime(level,when+length*.6);gain.gain.linearRampToValueAtTime(0,when+length);
  source.start(when,0,length*rate)
 }else source.start(when)
}
function clipPan(value){return Math.max(-1,Math.min(1,value))}
function switchSound(){cue('bolt',.21,0,1.15,0,.057)}
function rifle(shot){
 const pan=shot.x/W*2-1;
 cue('report'+(reportIndex++%2),.86,0,range(.965,1.025));
 if(!shot.hit){
  cue('stone',.78,.11,range(.89,1.06),pan);
  if(spent<3)cue('bolt',.63,.26,range(.97,1.03),.13)
 }
}
function verdict(win,afterShot){
 cue(win?'secure':'lost',win ? .43 : .59,afterShot ? .29 : 0)
}
