let ctx, capture, voices=[], endTimer, player, playURL, playing=false, playStart=0, playLength=0, onPlayback;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)), hz=m=>440*2**((m-69)/12), midi=f=>69+12*Math.log2(f/440), pc=m=>((Math.round(m)%12)+12)%12;
const notes=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'], swar=['Sa','re','Re','ga','Ga','Ma','Ma♯','Pa','dha','Dha','ni','Ni'];
const nameOf=m=>notes[pc(m)]+(Math.floor(Math.round(m)/12)-1);
const fps=40;
function audio(){if(!ctx)ctx=new AudioContext();if(ctx.state!='running')ctx.resume();return ctx}
function tone(m,d=.13,vol=.08,delay=0){
 const a=audio(),t=a.currentTime+delay,o=a.createOscillator(),g=a.createGain();o.frequency.value=hz(m);o.connect(g).connect(a.destination);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.015);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.start(t);o.stop(t+d)
}
function stopPlay(){
 clearTimeout(endTimer);for(const s of voices){try{s.stop()}catch{}}voices=[];
 if(player){player.pause();player.removeAttribute('src');player=null;URL.revokeObjectURL(playURL)}
 playing=false;let done=onPlayback;onPlayback=null;if(done)done();
}
function makeWav(arr,rate){
 const len=arr.length,buf=new ArrayBuffer(44+len*2),v=new DataView(buf);
 function str(p,t){for(let i=0;i<t.length;i++)v.setUint8(p+i,t.charCodeAt(i))}
 str(0,'RIFF');v.setUint32(4,36+2*len,true);str(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,rate,true);v.setUint32(28,2*rate,true);v.setUint16(32,2,true);v.setUint16(34,16,true);str(36,'data');v.setUint32(40,len*2,true);
 for(let i=0;i<len;i++)v.setInt16(44+2*i,clamp(arr[i],-1,1)*32767,true);
 return new Blob([buf],{type:'audio/wav'})
}
function mix(tracks){
 const sr=tracks[0].rate, length=Math.ceil(Math.max(...tracks.map(t=>t.duration))*sr),s=new Float32Array(length);
 for(const t of tracks)for(let i=0;i<length;i++)s[i]+=(t.samples[Math.round(i*t.rate/sr)]||0)/tracks.length;
 return makeWav(s,sr)
}
function play(tracks,finished,rate=1,loop=false){
 stopPlay();const a=audio();playing=true;playStart=a.currentTime;playLength=Math.max(...tracks.map(t=>t.duration))/rate;onPlayback=finished;
 if(rate!==1){
  playURL=URL.createObjectURL(mix(tracks));player=new Audio(playURL);player.preservesPitch=true;player.playbackRate=rate;player.loop=loop;player.onended=stopPlay;const el=player;player.play().catch(()=>{if(el===player){stopPlay();notify("Playback failed. Try normal speed.")}});return
 }
 for(const t of tracks){
  let b=a.createBuffer(1,t.samples.length,t.rate);b.copyToChannel(t.samples,0);
  const s=a.createBufferSource(),g=a.createGain();g.gain.value=1/tracks.length;s.buffer=b;s.loop=loop;s.connect(g).connect(a.destination);s.start(playStart);voices.push(s)
 }
 if(!loop)endTimer=setTimeout(stopPlay,playLength*1000+30)
}
function progress(){return playing?(player?player.currentTime/(player.duration||1):((ctx.currentTime-playStart)/playLength)%1):0}
// Downsample, remove the DC offset, then select the earliest strong autocorrelation peak.
function estimate(buf,start,rate,end=buf.length){
 const stride=Math.max(1,Math.round(rate/11025)),sr=rate/stride,n=Math.min(Math.floor((end-start)/stride),Math.floor(sr*.057));
 if(n<sr*.023)return 0;
 const x=new Float32Array(n);let mean=0,energy=0;
 for(let i=0,k=start;i<n;i++){let val=0;for(let j=0;j<stride;j++)val+=buf[k++];x[i]=val/stride;mean+=x[i]}
 mean/=n;for(let i=0;i<n;i++){x[i]-=mean;energy+=x[i]*x[i]}if(energy/n<.000006)return 0;
 const hi=Math.min(Math.ceil(sr/66),Math.floor(n*.58)),lo=Math.max(2,Math.floor(sr/1150)),v=new Float32Array(hi+2);
 let denom=2*energy,best=0,k=-1;
 for(let lag=1;lag<=hi+1;lag++){
  denom-=x[n-lag]**2+x[lag-1]**2;if(lag<lo-1)continue;
  let sum=0;for(let i=0;i<n-lag;i++)sum+=x[i]*x[i+lag];v[lag]=2*sum/denom;
  const j=lag-1;if(j>=lo&&v[j]>=v[lag]&&v[j]>v[j-1]&&v[j]>best){best=v[j];k=j}
 }
 if(best<.69)return 0;
 for(let i=lo;i<k;i++)if(v[i]>=best*.91&&v[i]>=v[i-1]&&v[i]>v[i+1]){k=i;break}
 const shift=.5*(v[k-1]-v[k+1])/(v[k-1]-2*v[k]+v[k+1]||.0001);
 return midi(sr/(k+clamp(shift,-.5,.5)))
}
function track(samples,rate){
 const duration=samples.length/rate, line=Array.from({length:Math.round(duration*fps)},(_,i)=>estimate(samples,Math.max(0,Math.floor((i/fps-.015)*rate)),rate));
 const pitch=line.map((m,i)=>{if(!i||i===line.length-1)return m;const a=line[i-1],b=line[i+1];return Math.abs(a-b)<1&&Math.abs(m-a)>2?(a+b)/2:m});
 return {samples,rate,duration,pitch}
}
const voiced=t=>t.pitch.filter(Boolean).length>=Math.min(13,t.pitch.length*.22);
// Search up to 225 ms of latency either side. Penalize missing or extra vocal activity.
function grade(ref,take,oct=true){
 const a=ref.pitch,b=take.pitch,den=a.filter(Boolean).length+b.filter(Boolean).length;
 let best={score:0,pitch:0,time:0,offset:0,cents:0};
 for(let s=-9;s<=9;s++){
  let ok=0,both=0,err=0;
  a.forEach((m,i)=>{const y=b[i+s];if(!m||!y)return;let d=y-m;if(oct)d-=12*Math.round(d/12);both++;err+=d;ok+=Math.exp(-.48*Math.max(0,Math.abs(d)-.22)**1.32)});
  let pitch=100*ok/(both||1),time=200*both/(den||1)*(1-Math.abs(s)*.012),score=(pitch*.74+26)*time*.01;
  if(score>best.score)best={pitch,time,score,offset:s,cents:Math.round(100*err/(both||1))};
 }
 for(const key of ['score','time','pitch'])best[key]=Math.round(best[key]);return best
}
function synth(seq,total=5,drift=0){
 const rate=24000,samples=new Float32Array(Math.round(rate*total));
 for(let i=0;i<samples.length;i++){
  const t=i/rate-.12-drift*.08,u=(total-.24)/seq.length,j=Math.floor(t/u),m=seq[j],f=t-j*u;
  if(!m||f>u-.035)continue;
  const e=Math.min(1,f/.026,(u-.035-f)/.04),p=2*Math.PI*hz(m+drift*(j%3-1)*.8)*(f+.00006*Math.sin(f*32));
  samples[i]=.31*e*(Math.sin(p)+.32*Math.sin(2*p)+.12*Math.sin(3*p)+.05*Math.sin(4*p))
 }
 return track(samples,rate)
}
async function openInput(tab=false,valid=()=>true){
 audio();if(!navigator.mediaDevices||!(tab?navigator.mediaDevices.getDisplayMedia:navigator.mediaDevices.getUserMedia))throw Error(tab?'Tab audio is unavailable here. Try Chrome on desktop or import an audio file.':'This browser cannot record here. Open the site directly or load a recording.');
 const stream=tab?await navigator.mediaDevices.getDisplayMedia({video:true,audio:true,preferCurrentTab:false}):await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false},video:false});
 const close=()=>stream.getTracks().forEach(t=>t.stop());
 if(!valid()){close();throw Error('Cancelled')}
 if(!stream.getAudioTracks().length){close();throw Error('No audio shared. Select the song tab and enable “Share tab audio”.')}
 let source,node,silent;
 try{
 source=ctx.createMediaStreamSource(stream);node=ctx.createScriptProcessor(1024,1,1);silent=ctx.createGain();silent.gain.value=0;source.connect(node);node.connect(silent).connect(ctx.destination)
 }catch(e){close();throw e}
 let watchdog;const input={close(){clearTimeout(watchdog);node.onaudioprocess=null;node.disconnect();source.disconnect();silent.disconnect();close();if(capture===input)capture=null},
 start(duration,done){const rate=ctx.sampleRate,samples=new Float32Array(Math.ceil(duration*rate));input.samples=samples;input.count=0;input.finish=()=>{if(capture!==input)return;input.close();done(samples.slice(0,input.count),rate)};
 node.onaudioprocess=e=>{let s=e.inputBuffer.getChannelData(0),len=Math.min(s.length,samples.length-input.count);samples.set(s.subarray(0,len),input.count);input.count+=len;if(input.count>=samples.length)input.finish()};
 watchdog=setTimeout(input.finish,duration*1000+3200);stream.getTracks().forEach(t=>t.onended=input.finish)
 }};
 capture=input;return input
}
