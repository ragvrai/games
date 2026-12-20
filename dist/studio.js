let studio=null,capturingTab=false,pendingFile=false,tabStart=0,tabClock,focusIndex=-1;
const exercises=[
 ['Easy ascent','Sa Re Ga Ma Pa',[0,2,4,5,7,5,4,2,0],7,1],
 ['Leap of faith','Practice intervals',[0,4,2,5,4,7,5,9,7,12,7,4,0],9,0],
 ['Quick turns','Agility & runs',[0,2,4,2,4,5,4,5,7,5,7,9,7,5,4,2,0],8,7]
];
function stamp(sec){return Math.floor(sec/60)+':'+(sec%60).toFixed(1).padStart(4,'0')}
function predict(t){
 const hist=new Array(12).fill(0),a=t.pitch.filter(Boolean);
 if(!a.length)return 0;
 a.forEach(m=>hist[pc(m)]++);hist[pc(a.at(-1))]+=a.length*.07;
 const profiles=[[6.35,2.23,3.48,2.33,4.38,4.09,2.52,5.19,2.39,3.66,2.29,2.88],[6.33,2.68,3.52,5.38,2.6,3.53,2.54,4.75,3.98,2.69,3.34,3.17]];
 let best=-Infinity,base=0;
 for(let p of profiles)for(let n=0;n<12;n++){
  const score=hist.reduce((v,f,i)=>v+f*p[pc(i-n)],0);
  if(score>best){best=score;base=n}
 }
 return base
}
function blocks(t){
 let res=[];for(let i=0;i<t.pitch.length;i++){
 const m=Math.round(t.pitch[i]),last=res.at(-1);
 if(!m)continue;
 if(last&&last.m===m&&i-last.end<=2)last.end=i+1;
 else res.push({m,i,end:i+1})
 }
 const clean=[];for(let x of res){if(x.end-x.i<3)continue;const prev=clean.at(-1);if(prev&&prev.m===x.m&&x.i-prev.end<4)prev.end=x.end;else clean.push(x)}
 return clean
}
function segment(){
 let s=studio;
 s.start=clamp(s.start,0,Math.max(0,s.total-Math.min(1,s.total)));
 let end=Math.min(s.total,s.start+s.len);
 s.ref=track(s.samples.subarray(Math.round(s.start*s.rate),Math.round(end*s.rate)),s.rate);s.take=s.grade=null;s.blocks=blocks(s.ref);s.guess=predict(s.ref);if(s.base===null&&voiced(s.ref))s.base=s.guess;
}
function loadSong(title,samples,rate,base=null,preset=-1){
 studio={title,samples,rate,total:samples.length/rate,start:0,len:preset>=0?Math.round(samples.length/rate):8,base,preset,speed:1,guide:true,take:null};
 segment();mode='practice';render()
}
function preset(i,root=exercises[i][4]){
 const [name,desc,seq,d]=exercises[i],m=53+pc(root-5),src=synth(seq.map(v=>v+m),d);
 loadSong(name,src.samples,src.rate,root,i)
}
function highlight(t,active){
 const x=active?studio.blocks.findIndex(b=>t*studio.ref.pitch.length>=b.i&&t*studio.ref.pitch.length<b.end):-1;
 if(x===focusIndex)return;const el=$('tokens');el.children[focusIndex]?.classList.remove('active');el.children[x]?.classList.add('active');focusIndex=x
}
function feedback(b){
 if(!studio.take)return '';
 const errors=[];
 for(let i=b.i;i<b.end;i++){
  const val=studio.take.pitch[i+studio.grade.offset];if(!val)continue;
  const delta=val-studio.ref.pitch[i];
  errors.push(100*(delta-(prefs.oct?12*Math.round(delta/12):0)))
 }
 if(errors.length<(b.end-b.i)*.33)return '<small class="miss">Missed</small>';
 errors.sort((a,b)=>a-b);const cents=Math.round(errors[Math.floor(errors.length/2)]);
 return '<small class="'+(Math.abs(cents)<25?'hit':'miss')+'">'+(Math.abs(cents)<25?'On pitch':(cents>0?'+':'')+cents+'¢')+'</small>'
}
function daily(){
 const day=new Date(),seed=Date.UTC(day.getFullYear(),day.getMonth(),day.getDate())/86400000;
 let n=seed;
 const seq=Array.from({length:8},(_,i)=>{n=n*16807%2147483647;return 57+(i===0||i===7?0:[0,2,4,7,9,12][n%6])});
 const song=synth(seq,5);loadSong('Daily riff · '+day.toLocaleDateString(undefined,{month:'short',day:'numeric'}),song.samples,song.rate,9,3);
 studio.guide=false;studio.seq=seq;listen('reference',[studio.ref])
}
function renderStudio(){
 focusIndex=-1;
 if(capturingTab||pendingFile){
 $('main').innerHTML='<section class="panel recordBox"><h2>'+(pendingFile?'Reading your audio…':'Capture a song section')+'</h2><p class="copy" id="tabtime">'+(pendingFile?'Decoding on this device.':'Choose a browser tab and include tab audio.')+'</p><div class="row">'+(!pendingFile&&capture?.finish?btn('finishTab','Use this clip','stop','primary'):'')+btn('cancel','Cancel','','flat')+'</div></section>';return
 }
 if(!studio){
 $('main').innerHTML='<section class="panel stack"><div class="intro"><div class="eyebrow">Practice studio</div><h1>Find your Sa'+rays+'</h1><p class="sub">Learn a melody section by section, then sing it back.</p></div><div class="box stack center"><h3>Practice with a song</h3><div class="row">'+btn('song','Import audio','upload','primary')+btn('tab','Capture tab audio','tab','flat')+'</div><p class="small">Use an audio file or share a playing tab, including YouTube, with audio enabled. Solo vocals work best. A full mix can lead the pitch tracker to an instrument.</p></div><h2 style="margin-top:14px">Warm-ups</h2><div class="library">'+exercises.map(([name,description,seq],i)=>'<button class="exercise" data-go="preset'+i+'"><svg viewBox="0 0 200 50" aria-hidden="true">'+seq.map((v,k)=>'<path d="M'+(4+191*k/seq.length)+' '+(44-3*v)+'h'+(185/seq.length-5)+'" stroke="currentColor" stroke-width="5" stroke-linecap="round"/>').join('')+'</svg><b>'+name+'</b><span>'+description+'</span></button>').join('')+'</div><div class="box between"><div><h3>Daily riff</h3><p class="small">A new five-second melody each day. Listen, then sing it from memory.</p></div>'+btn('daily','Try it','spark','dark')+'</div></section>';return
 }
 const s=studio,r=s.ref,good=voiced(r),controls=busy?btn('cancel','Cancel recording','x','pill'):playBtn('reference','Listen')+playBtn('loop','Loop')+(good?btn('record',s.guide?'Sing along':'Sing from memory','mic','primary'):'')+btn('importTake','Load take','upload','flat');
 let tools=s.preset<0?'<div class="rail">'+btn('prev','Previous','','flat')+'<input type="range" min="0" step="0.1" max="'+Math.max(0,s.total-1)+'" value="'+s.start+'" id="seek" aria-label="Section start">'+btn('nextClip','Next','','flat')+'</div><div class="tools"><label>Start (s)<input type="number" min="0" max="'+s.total+'" step=".1" value="'+s.start.toFixed(1)+'" id="start"></label><label>Length<select id="lengthClip">'+choose([3,5,8,12,16,20].map(v=>[v,v+' s']),s.len)+'</select></label><span id="position" class="small">'+stamp(s.start)+' – '+stamp(s.start+r.duration)+' of '+stamp(s.total)+'</span></div>':'';
 let performance=s.take?'<div class="stack">'+stats(s.grade)+'<p class="copy center">'+(s.grade.time<65?'Match the starts and rests first.':s.grade.pitch<85&&Math.abs(s.grade.cents)>20?'Your matched notes averaged '+Math.abs(s.grade.cents)+' cents '+(s.grade.cents>0?'sharp.':'flat.'):'Try the next phrase or repeat this one to build consistency.')+'</p><div class="actions">'+playBtn('duet','Play together')+playBtn('vocal','Your take')+btn('saveTake','Save take','save')+'</div></div>':'';
 $('main').innerHTML='<section class="panel stack studio"><div class="between"><div><div class="kicker">Practice studio</div><h2>'+escapeHTML(s.title)+'</h2></div>'+btn('library','Change song','music','flat')+'</div>'+(!busy&&tools?'<div class="stack box">'+tools+'</div>':'')+monitor(r.duration)+'<div class="actions">'+controls+'</div>'+(!busy?'<div class="group"><label class="group"><input type="checkbox" id="guide" '+(s.guide?'checked':'')+'>Play guide while recording</label><label>Listen at <select id="speed">'+choose([[.5,'0.5×'],[.75,'0.75×'],[1,'1×']],s.speed)+'</select></label></div><p class="small center">Record at normal speed with headphones. Orange is the reference. Purple is your voice.</p>'+performance:'')+'<div class="stack box"><div class="between"><h3>Notes &amp; sargam</h3><div class="tools"><label>Sa<select id="base" '+(busy?'disabled':'')+'>'+choose(notes.map((m,i)=>[i,m]),s.base??0)+'</select></label>'+btn('drone','Hear Sa','volume','flat')+'</div></div>'+(s.preset<0?'<div class="row"><p class="small">Sa stays fixed across sections. Adjust it by ear.</p>'+(good?btn('guess','Use estimate · '+notes[s.guess],'','flat'):'')+'</div>':'')+'<div class="tokens" id="tokens">'+s.blocks.map((b,i)=>'<button class="token" data-go="note'+i+'" title="Play '+nameOf(b.m)+'"><b>'+swar[pc(b.m-(s.base??0))]+'</b><span>'+nameOf(b.m)+'</span><small>'+stamp(s.start+b.i/fps)+'</small>'+feedback(b)+'</button>').join('')+'</div><p class="small">'+(good&&s.blocks.length?'Tap a note to hear it. Lowercase syllables are komal, Ma♯ is tivra.'+(s.take?' A positive value means sharp, a negative value means flat. 100 cents equal one semitone.':''):'No stable notes found. Try a cleaner vocal section.')+'</p></div></section>';
 status(playing?'Playing':s.take?'Comparison':good?'Reference':'No clear pitch',r.duration)
 if($('seek')){
 $('seek').oninput=e=>$('position').textContent=stamp(+e.target.value)+' of '+stamp(s.total);
 for(const id of ['seek','start','lengthClip'])$(id).onchange=e=>{stopPlay();if(id==='lengthClip')s.len=+e.target.value;else s.start=+e.target.value;segment();render()}
 }
 if(!busy){
 $('guide').onchange=e=>{s.guide=e.target.checked;stopPlay();render()};
 $('speed').onchange=e=>{s.speed=+e.target.value;stopPlay();render()};
 $('base').onchange=e=>{let v=+e.target.value;stopPlay();if(s.preset===3){let seq=s.seq,t=synth(seq.map(m=>m-57+53+pc(v-5)),5);loadSong(s.title,t.samples,t.rate,v,3);studio.seq=seq;studio.guide=false;render()}else if(s.preset>=0)preset(s.preset,v);else{s.base=v;render()}}
 }
}
function studioAction(id){
 let s=studio;
 if(id==='daily')return daily();
 if(id==='song')return pick('song');
 if(id==='tab')return tabAudio();
 if(id==='library'){studio=null;render();return}
 if(id.startsWith('preset'))return preset(+id.at(-1));
 if(id==='reference'||id==='loop')return listen(id,[s.ref],s.speed,id==='loop');
 if(id==='duet')return listen(id,[s.ref,s.take]);
 if(id==='vocal')return listen(id,[s.take]);
 if(id==='saveTake')return download([s.take]);
 if(id==='drone')return tone(53+pc((s.base??0)-5),1.9,.25);
 if(id.startsWith('note'))return tone(s.blocks[+id.slice(4)].m,.92,.25);
 if(id==='guess')s.base=s.guess;
 if(id==='prev'||id==='nextClip'){
  if(id==='nextClip'&&s.start+s.len>=s.total-.05){notify('End of song.');return}
  s.start=Math.max(0,s.start+(id==='prev'?-1:1)*s.len);if(id==='nextClip'&&s.total-s.start<1)s.start=Math.max(0,s.total-1);segment()
 }
 render()
}
async function tabAudio(){
 const token=++job;capturingTab=busy=true;render();
 try{
 const input=await openInput(true,()=>token===job);if(token!==job){input.close();return}
 tabStart=Date.now();input.start(90,(samples,rate)=>{
 clearInterval(tabClock);busy=capturingTab=false;
 if(samples.length<rate||!samples.some(x=>Math.abs(x)>.003)){notify('No audio captured. Play the song and share its tab with sound.');render();return}
 loadSong('Tab recording',samples,rate)
 });render();
 const clock=()=>{if($('tabtime'))$('tabtime').textContent='Recording audio · '+Math.floor((Date.now()-tabStart)/1000)+' / 90 seconds. Play your song, then use this clip.'};clock();tabClock=setInterval(clock,500)
 }catch(e){if(job===token){cancel();notify(errorText(e))}}
}
$('file').onchange=async e=>{
 const f=e.target.files[0];if(!f)return;
 const kind=ingest,token=++job;busy=pendingFile=true;
 if(kind==='song')render();else notify('Reading recording…');
 try{
  if(f.size>120*1024*1024)throw Error('Use a file under 120 MB.');
  const buf=await audio().decodeAudioData(await f.arrayBuffer());if(token!==job)return;
  if(buf.duration<.5)throw Error('Choose a longer recording.');
  if(buf.duration>900)throw Error('Choose a clip under 15 minutes.');
  let rate=buf.sampleRate,arr=buf.getChannelData(0).slice();
  if(buf.numberOfChannels>1){let other=buf.getChannelData(1);for(let i=0;i<arr.length;i++)arr[i]=(arr[i]+other[i])*.5}
  pendingFile=busy=false;$('toast').className='';
  if(kind==='song'){loadSong(f.name,arr,rate);return}
  const seconds=kind==='practice'?studio.ref.duration:kind==='leader'?Math.min(prefs.length,buf.duration):game.a?.duration||Math.min(prefs.length,buf.duration);
  let raw=new Float32Array(Math.round(seconds*rate));raw.set(arr.subarray(0,raw.length));
  const t=track(raw,rate);if(kind==='leader'&&voiced(t)){reset();mode='game'}
  accept(t,kind)
 }catch(err){if(token===job){cancel();notify(err.name==='EncodingError'?'Unsupported audio. Try WAV, MP3 or another browser-compatible file.':errorText(err))}}
};
init();requestAnimationFrame(draw)
