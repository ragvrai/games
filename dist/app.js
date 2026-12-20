const $=id=>document.getElementById(id), escapeHTML=s=>String(s).replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const icons={
 game:'M7 6h10c3 0 4 4 5 10 .6 4-2.5 5-5 2l-2-2H9l-2 2c-2.5 3-5.6 2-5-2C3 10 4 6 7 6zM6 11h4M8 9v4M15 12h.1M18 10h.1',
 music:'M9 17V5l12-3v14M9 9l12-3M9 17a3.5 2.8 0 1 1-7 1 3.5 2.8 0 1 1 7-1M21 16a3.5 2.8 0 1 1-7 0 3.5 2.8 0 1 1 7 0',
 history:'M3 10a9 9 0 1 1 2 8M3 4v6h6M12 7v6l3 2',volume:'M3 9h4l5-5v16l-5-5H3ZM16 8q4 4 0 8M19 5q7 7 0 14',
 mute:'M3 9h4l5-5v16l-5-5H3ZM16 9l6 6m0-6-6 6',help:'M9 8a3.2 3.2 0 1 1 5 3q-2 1-2 3M12 17h.02M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0',
 mic:'M9 5a3 3 0 0 1 6 0v7a3 3 0 0 1-6 0ZM5 10v2a7 7 0 0 0 14 0v-2M12 19v3M9 22h6',
 edit:'M4 16l12-12q2-2 4 0t0 4L8 20l-5 1zM14 6l4 4',
 sliders:'M3 7h4m5 0h9M3 17h9m5 0h4M7 7a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0M12 17a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0',
 lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 15v2',play:'M6 4l14 8-14 8z',stop:'M5 5h14v14H5Z',x:'M5 5l14 14M19 5L5 19',again:'M3 11a9 9 0 1 1 2 7M3 4v7h7',
 upload:'M12 16V3M7 8l5-5 5 5M3 15v6h18v-6',save:'M12 3v13m-5-5 5 5 5-5M3 16v5h18v-5',loop:'M3 12V9a3 3 0 0 1 3-3h14l-3-3M21 12v3a3 3 0 0 1-3 3H4l3 3',tab:'M2 4h20v16H2zM2 9h20M6 6.5h.1',
 spark:'M11 3q0 9 9 9-9 0-9 9 0-9-9-9 9 0 9-9M19 2v5m-2.5-2.5h5'
};
function icon(k){return k?'<svg class="ic" viewBox="0 0 24 24" fill="'+(['play','stop'].includes(k)?'currentColor':'none')+'" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+icons[k]+'"/></svg>':''}
function btn(id,label,k='',cls='pill'){return '<button class="'+cls+'" data-go="'+id+'">'+icon(k)+label+'</button>'}
function data(k,d){try{return JSON.parse(localStorage.getItem('pitchplease:'+k))??d}catch{return d}}
function save(k,v){try{localStorage.setItem('pitchplease:'+k,JSON.stringify(v))}catch{notify('Storage is unavailable. This session is temporary.')}}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
let toastTime,mode='game',fx=data('sound',true),prefs=data('settings',{names:['Player 1','Player 2'],rounds:3,length:5,oct:true,lead:3}),scores=data('scores',[]),busy=false,job=0,playID='',ingest='',game,cacheArt=[gameArt(0),gameArt(1)];
function notify(t){$('toast').textContent=t;$('toast').className='show';clearTimeout(toastTime);toastTime=setTimeout(()=>$('toast').className='',4900)}
function dialog(title,content){$('modal').innerHTML='<div class="stack"><div class="between"><h2 id="mt">'+title+'</h2><button class="icon" aria-label="Close" data-go="close">'+icon('x')+'</button></div>'+content+'</div>';if(!$('modal').open)$('modal').showModal()}
function choose(items,value){return items.map(([v,t])=>'<option value="'+v+'" '+(String(v)===String(value)?'selected':'')+'>'+t+'</option>').join('')}
function linkSound(){let b=$('sound');b.innerHTML=icon(fx?'volume':'mute');b.title=fx?'Mute sound effects':'Enable sound effects';b.setAttribute('aria-label',b.title)}
function who(n){return escapeHTML(prefs.names[n])}
function init(){
 $('help').innerHTML=icon('help');linkSound();$('settings').innerHTML=icon('sliders')+'Game settings';$('privacy').innerHTML=icon('lock')+'Audio stays on this device';
 reset();render()
}
function reset(){game={turn:0,a:null,b:null,results:[],demo:false}}
function remember(label,g,kind){scores.unshift({label,kind,...g,date:Date.now()});scores=scores.slice(0,100);save('scores',scores)}
function render(){
 document.querySelector('nav').innerHTML=[['game','Game','game'],['practice','Practice','music'],['history','History','history']].map(([id,t,k])=>btn(id,t,k,mode===id?'active':'')).join('');
 document.querySelector('nav .active').setAttribute('aria-current','page');
 if(mode==='game')renderGame();else if(mode==='practice')renderStudio();else renderHistory();
}
function monitor(duration){
 let span=duration<=6?5:6;
 return '<div class="monitor"><canvas id="scope" aria-label="Audio display"></canvas><div class="screenTop"><span class="mono" id="status" role="status"></span><span class="clock" id="time"></span></div><div class="scale">'+Array.from({length:span+1},(_,i)=>'<span>'+Number((duration*i/span).toFixed(1))+'s</span>').join('')+'</div><div id="big"></div></div>'
}
function status(s,d,n=0){if(!$('status'))return;$('status').innerHTML='<i class="dot '+(n?'second':'')+'"></i>'+s;$('time').textContent=d.toFixed(1).padStart(4,'0')+'s'}
const rays='<svg class="rays" viewBox="0 0 60 60" fill="var(--orange)" aria-hidden="true"><path d="M6 30L9 7Q10-1 18 3Q22 6 18 12L10 31Z M19 35L37 11Q43 5 48 12Q50 17 43 21L22 39Z M27 46L50 38Q60 36 59 45Q58 50 51 49L27 50Z"/></svg>';
function portrait(n,active){return '<div class="player '+(active?'sing':'')+'">'+cacheArt[n]+btn('name'+n,'<i class="dot '+(n?'second':'')+'"></i><span>'+who(n)+'</span>'+icon('edit'),'','nickname')+'</div>'}
function playBtn(id,title,cls='pill'){return btn(id,playID===id?'Stop':title,playID===id?'stop':'play',cls)}
function stats(r){return '<div class="trio"><div><b>'+r.score+'/100</b>Match</div><div><b>'+r.pitch+'%</b>Pitch</div><div><b>'+r.time+'%</b>Timing</div></div>'}
function renderGame(){
 const {turn,a,b,results,demo}=game,lead=turn%2,copy=1-lead,n=a?copy:lead,round=Math.floor(turn/2)+1,duration=a?a.duration:prefs.length,final=turn+1>=prefs.rounds*2;
 let title,sub,buttons,under;
 if(!a){
  title='Sing a melody';sub='<strong>'+who(lead)+'</strong>, sing anything for '+prefs.length+' seconds. <strong>'+who(copy)+'</strong> will copy it.';
  buttons=btn('record','Start recording','mic','primary');
  under=turn?btn('board','Scoreboard','game',''):btn('demo','Try a demo','play','')
 }else if(!b){
  title='Sing it back';sub='<strong>'+who(copy)+'</strong>, listen to '+who(lead)+' and match their melody.';
  buttons=playBtn('ref','Listen again')+btn('record','Record your take','mic','primary');
  under=btn('undo','Redo first take','again','')+btn('saveCall','Save melody','save','')+btn('importTake','Load recording','upload','')
 }else{
  let g=results.at(-1);title=g.score>=90?'Pitch perfect!':g.score>=70?'So close!':g.score>=40?'Getting there!':'Quite the remix!';
  sub=(demo?'Demo · ':'')+'<strong>'+g.score+'/100</strong> match &nbsp; · &nbsp; Pitch '+g.pitch+'% &nbsp; · &nbsp; Timing '+g.time+'%';
  buttons=playBtn('both','Play together')+btn(demo?'reset':'next',demo?'Play for real':final?'See results':'Swap roles',demo?'mic':'game','primary');
  under=playBtn('ref',who(lead),'')+playBtn('take',who(copy),'')+btn('download','Save duet','save','')+(!demo?btn('retry','Retry','again',''):'')
 }
 if(busy){buttons=btn('cancel','Cancel recording','x','flat');under='<span>Sing clearly and keep the microphone close.</span>'}
 const pip=Array.from({length:prefs.rounds},(_,i)=>'<i class="'+(i<round?'yes':'')+'"></i>').join('');
 $('main').innerHTML='<section class="game"><div class="eyebrow">'+(demo?'Demo round':'Round '+round+' of '+prefs.rounds+'<span class="pips">'+pip+'</span>')+'</div><h1>'+title+rays+'</h1><p class="sub">'+sub+'</p><div class="stage">'+portrait(0,busy&&!n)+monitor(duration)+portrait(1,busy&&n)+'</div><div class="actions">'+buttons+'</div><div class="under">'+under+'</div></section>';
 status(playing?'Playing':b?'Pitch match':a?'Melody saved':'Ready',duration,b?0:a?lead:n)
}
function showBoard(final){
 let cards=[0,1].map(n=>{let list=game.results.filter(r=>r.n===n),avg=list.length?Math.round(list.reduce((a,r)=>a+r.score,0)/list.length):null;return {avg,html:'<div class="box center"><h3>'+who(n)+'</h3><h2>'+(avg??'–')+'</h2><p class="small">'+list.length+' copies</p></div>'}});
 const diff=cards[0].avg-cards[1].avg;
 dialog(final?diff===0?'It’s a tie!':who(diff>0?0:1)+' wins!':'Scoreboard','<div class="pair">'+cards.map(c=>c.html).join('')+'</div><p class="copy">Best average match wins. Each player copies once per round.</p>'+btn(final?'reset':'close',final?'New game':'Keep playing','game','primary'))
}
function renderHistory(){
 let best=scores.length?Math.max(...scores.map(v=>v.score)):0;
 $('main').innerHTML='<section class="panel stack"><div class="between"><h2>History</h2>'+(scores.length?btn('clear','Clear history','','flat'):'')+'</div>'+(scores.length?'<p class="copy">'+scores.length+' saved scores · Best match '+best+'/100 · Audio is never stored.</p>'+scores.map(s=>'<article class="between box"><div style="min-width:0;overflow-wrap:anywhere"><div class="kicker">'+s.kind+' · '+new Date(s.date).toLocaleDateString(undefined,{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'})+'</div><h3>'+escapeHTML(s.label)+'</h3><p class="small">Pitch '+s.pitch+'% · Timing '+s.time+'%</p></div><h2>'+s.score+'<small class="small">/100</small></h2></article>').join(''):'<div class="box stack center"><div style="width:148px;margin:auto">'+cacheArt[1]+'</div><h2>No scores yet</h2><p class="copy">Finish a round or a practice take to see your scores here.</p><div>'+btn('game','Play a round','game','primary')+'</div></div>')+'</section>'
}
function configure(id){
 dialog('Game settings','<div class="pair">'+[0,1].map(i=>'<label>Player '+(i+1)+'<input id="n'+i+'" value="'+who(i)+'" maxlength="16"></label>').join('')+'</div><div class="pair"><label>Rounds<select id="rounds">'+choose([1,3,5].map(n=>[n,n+' per player']),prefs.rounds)+'</select></label><label>Melody length<select id="length">'+choose([3,5,8].map(n=>[n,n+' seconds']),prefs.length)+'</select></label></div><label class="between">Count-in<select id="lead">'+choose([[1,'1 beat'],[3,'3 beats']],prefs.lead)+'</select></label><label class="between">Allow octave differences<input id="oct" type="checkbox" '+(prefs.oct?'checked':'')+'></label><p class="small">Changing rounds, length or scoring starts a new game. Count-in and octave settings also apply to practice.</p>'+btn('apply','Save settings','','primary')+btn('loadRef','Start with a recording','upload','flat')+btn('restart','Restart game','again',''));
 if(id.startsWith('name'))$('n'+id.at(-1)).select()
}
function explain(){
 dialog('How to play','<div class="stack"><div><h3>Sing anything</h3><p class="copy">One device, two singers. Tap Start recording, wait for the count-in, then sing or hum a short tune.</p></div><div><h3>Pass the mic</h3><p class="copy">The other player listens, then copies the tune from memory. Switch roles after each copy. Each player gets one attempt per round, with optional retries.</p></div><div><h3>Compare the lines</h3><p class="copy">Orange is Player 1 and purple is Player 2. Higher lines mean higher notes. Pitch measures how close the notes are. Timing measures how well the sung parts overlap, allowing a short delay. The highest average wins.</p></div><div><h3>Playing solo?</h3><p class="copy">Open Practice for warm-ups, song sections and sargam. Use headphones when singing along. Your audio stays in this tab. History saves scores only.</p></div></div>'+btn('close','Got it','','primary'))
}
function draw(now){
 requestAnimationFrame(draw);let c=$('scope');if(!c||document.hidden||now-(draw.last||0)<30)return;draw.last=now;
 const w=c.clientWidth,h=c.clientHeight,dpr=Math.min(devicePixelRatio||1,2);
 if(c.width!==Math.round(w*dpr)||c.height!==Math.round(h*dpr)){c.width=Math.round(w*dpr);c.height=Math.round(h*dpr)}
 const g=c.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,w,h);
 let practice=mode==='practice',ref=practice?studio.ref:game.a,take=practice?studio.take:game.b,first=practice?0:game.turn%2,colors=[orange,purple],left=w*.058,width=w-2*left;
 let live=capture?.samples&&!capturingTab?capture:null,t=live?live.count/live.samples.length:progress(),dur=ref?.duration||prefs.length;
 if((playing||live)&&$('time'))$('time').textContent=((1-t)*dur).toFixed(1).padStart(4,'0')+'s';
 if(practice&&$('tokens'))highlight(t,playing||!!live);
 g.lineCap='round';g.strokeStyle='#ffffff38';g.lineWidth=1;g.setLineDash([2,5]);g.beginPath();g.moveTo(left,h*.5);g.lineTo(left+width,h*.5);g.stroke();g.setLineDash([]);
 if(!ref||live&&!practice){
  const count=Math.floor(width/6.6),dx=width/count;g.lineWidth=dx*.63;
  for(let i=0;i<=count;i++){
   let p=i/count,f=matchMedia('(prefers-reduced-motion: reduce)').matches?0:now/920;
   let amp=.06+(.55+.28*Math.sin(i*1.94+f*.8)+.15*Math.cos(i*.61-f))*Math.sin(Math.PI*p)**.58*(.61+.45*Math.cos(27*p-f)+.23*Math.sin(41*p+f));
   if(live){amp=.014;if(p<t){let k=Math.floor(p*live.samples.length);for(let j=k;j<Math.min(k+live.samples.length/count,live.count);j+=10)amp=Math.max(amp,Math.abs(live.samples[j])*1.6)}}
   let y=Math.max(1,Math.min(1,amp)*h*.274);
   g.strokeStyle=colors[ref?1-first:first];g.beginPath();g.moveTo(left+i*dx,h*.5-y);g.lineTo(left+i*dx,h*.5+y);g.stroke()
  }
 }else{
  if(live&&live.last!==Math.floor(live.count/ctx.sampleRate*fps)){live.last=Math.floor(live.count/ctx.sampleRate*fps);live.line??=[];live.line[live.last]=estimate(live.samples,Math.max(0,live.count-Math.floor(ctx.sampleRate*.057)),ctx.sampleRate,live.count)}
  const lines=[ref.pitch,live?live.line:take?.pitch],all=lines.flat().filter(Boolean),low=Math.min(...all)-2,high=Math.max(...all)+2,mid=(low+high)/2;
  lines.forEach((line,k)=>{if(!line)return;g.lineWidth=3.6;g.strokeStyle=colors[k?1-first:first];g.beginPath();let last=0;
   for(let i=0;i<line.length;i++){let m=line[i];if(m){let x=left+width*i/ref.pitch.length,y=h*.5-h*.55*(m-mid)/Math.max(7,high-low);if(last&&Math.abs(last-m)<5)g.lineTo(x,y);else g.moveTo(x,y);g.lineTo(x+.5,y)}last=m}g.stroke()
  })
 }
 if(live||playing){const x=left+width*t;g.strokeStyle='#fffaeaff';g.lineWidth=1.5;g.beginPath();g.moveTo(x,h*.21);g.lineTo(x,h*.8);g.stroke()}
}
function cancel(){job++;busy=false;capture?.close();pendingFile=capturingTab=false;stopPlay();clearInterval(tabClock);render()}
function errorText(e){return e.name==='NotAllowedError'?'Access was declined. Allow access in browser settings or import a file.':e.name==='NotFoundError'?'No microphone found. Connect a mic or load a recording.':e.message}
async function record(){
 const studioMode=mode==='practice',seconds=studioMode?studio.ref.duration:game.a?.duration||prefs.length,token=++job;
 busy=true;render();status('Connecting',seconds);
 try{
  const input=await openInput(false,()=>token===job);if(token!==job){input.close();return}
  for(let i=prefs.lead;i>0;i--){$('big').textContent=i;status('Get ready',seconds);if(fx)tone(65,.12);await wait(640);if(job!==token)return}
  $('big').textContent='';status('Recording',seconds,studioMode||game.a&&game.turn%2===0||!game.a&&game.turn%2!==0);
  if(studioMode&&studio.guide)play([studio.ref],null);
  input.start(seconds,(samples,rate)=>{
   busy=false;stopPlay();if(samples.length/rate<seconds-.2){notify('Recording ended early. Try again.');render();return}
   accept(track(samples,rate),studioMode?'practice':'game')
  });
 }catch(e){if(job===token){cancel();dialog('Microphone unavailable','<p class="copy">'+escapeHTML(errorText(e))+'</p>'+btn('importTake','Load a recording','upload','primary')+btn('close','Close','','flat'))}}
}
function accept(t,kind){
 if(kind==='practice'&&!voiced(studio.ref)){notify('Choose a section with clear notes first.');render();return}if(!voiced(t)){notify('No clear melody detected. Try a sustained note or a cleaner vocal recording.');render();return}
 if(kind==='practice'){
  studio.take=t;studio.grade=grade(studio.ref,t,prefs.oct);remember(studio.title+' · '+stamp(studio.start),studio.grade,'Practice')
 }else if(!game.a){game.a=t;render();listen('ref',[t]);return}
 else{
  game.b=t;const r={...grade(game.a,t,prefs.oct),n:1-game.turn%2};game.results.push(r);
  if(!game.demo)remember(prefs.names[r.n]+' copying '+prefs.names[1-r.n],r,'Game');
  if(fx){tone(60);tone(64,.22,.09,.1);tone(r.score>70?72:67,.38,.09,.2)}
 }
 render()
}
function listen(id,tracks,speed=1,loop=false){
 if(playID===id){stopPlay();return}
 stopPlay();playID=id;play(tracks,()=>{playID='';render()},speed,loop);render()
}
function download(tracks){
 const a=document.createElement('a');a.href=URL.createObjectURL(mix(tracks));a.download='Pitch-Please-'+Date.now()+'.wav';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
function pick(k){ingest=k;$('file').value='';$('file').click()}
function demo(){
 const seq=[57,60,62,64,62,60,57];game.demo=true;game.a=synth(seq,prefs.length);accept(synth(seq,prefs.length,1.3),'game');listen('both',[game.a,game.b])
}
function go(id){
 if(id==='finishTab'){capture?.finish?.();return}if(id==='cancel'){cancel();return}
 if(id==='sound'){fx=!fx;save('sound',fx);linkSound();if(fx)tone(70);return}
 if(busy)return;
 if(id==='close'){$('modal').close();return}
 if(playID===id){stopPlay();return}stopPlay();
 if(['game','history','practice'].includes(id)){mode=id;render();scrollTo(0,0);return}
 if(id==='help')return explain();
 if(id==='settings'||id.startsWith('name'))return configure(id);
 if(id==='apply'){
  let next={names:[0,1].map(i=>$('n'+i).value.trim()||'Player '+(i+1)),rounds:+$('rounds').value,length:+$('length').value,oct:$('oct').checked,lead:+$('lead').value};
  if(next.rounds!==prefs.rounds||next.length!==prefs.length||next.oct!==prefs.oct)reset();
  prefs=next;save('settings',prefs);$('modal').close();render();return
 }
 if(id==='restart')return dialog('Restart game?','<p class="copy">Current rounds and takes will be cleared. Past scores will stay in History.</p>'+btn('reset','Restart game','again','primary')+btn('close','Cancel','',''));
 if(id==='clear')return dialog('Clear history?','<p class="copy">Remove all saved scores from this device?</p>'+btn('erase','Clear scores','','primary')+btn('close','Cancel','',''));
 if(id==='erase'){scores=[];save('scores',scores);$('modal').close();render();return}
 if(id==='reset'){$('modal').close();reset();mode='game';render();return}
 if(id==='record')return record();
 if(id==='loadRef'||id==='importTake'){$('modal').close();pick(id==='loadRef'?'leader':mode==='practice'?'practice':'game');return}
 if(mode==='practice')return studioAction(id);
 if(id==='demo')return demo();
 if(id==='board')return showBoard(false);
 if(id==='next'){if(game.turn+1===prefs.rounds*2)return showBoard(true);game.turn++;game.a=game.b=null}
 if(id==='undo')game.a=null;
 if(id==='retry'){game.b=null;game.results.pop()}
 if(id==='both')return listen(id,[game.a,game.b]);
 if(id==='ref')return listen(id,[game.a]);
 if(id==='take')return listen(id,[game.b]);
 if(id==='saveCall')return download([game.a]);
 if(id==='download')return download([game.a,game.b]);
 render()
}
document.addEventListener('click',e=>{let b=e.target.closest('button[data-go]');if(b)go(b.dataset.go)});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&busy){cancel();return}
 if(e.code==='Space'&&!e.repeat&&!$('modal').open&&!busy&&!e.target.closest('button,input,select,textarea')&&document.querySelector('[data-go="record"]')){e.preventDefault();go('record')}
});
window.addEventListener('pagehide',()=>{if(busy)cancel();else stopPlay()})
