'use strict';
const $=id=>document.getElementById(id), pi=Math.PI, tau=pi*2, min=Math.min,max=Math.max,abs=Math.abs,cos=Math.cos,sin=Math.sin,rand=Math.random,
range=(a,b)=>a+rand()*(b-a),clip=(n,a,b)=>min(b,max(a,n)),dist=(x,y)=>Math.hypot(x,y),pick=a=>a[Math.floor(rand()*a.length)];
const art={
 sound:'M3 9h4l5-5v16l-5-5H3ZM16 8q4 4 0 8M19 5q7 7 0 14',
 silent:'M3 9h4l5-5v16l-5-5H3ZM16 9l6 6m0-6-6 6', help:'M9 8a3.3 3.3 0 1 1 5 3q-2 1-2 3M12 17h.04M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0',
 full:'M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6',pause:'M7 5v14M17 5v14',x:'M6 6l12 12M6 18L18 6',play:'M6 4L20 12 6 20Z',
 person:'M4 20a8 6 0 0 1 16 0M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0',duo:'M2 20a7 5 0 0 1 14 0M12.5 8a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0M16 5a3.5 3.5 0 0 1 0 6.5M17 15q5 .5 5 5',
 aim:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 1v6M12 17v6M1 12h6M17 12h6M12 12h.04',again:'M4 11a8.5 8.5 0 1 1 2 7M3 4v7h7',
 mouse:'M5 10a7 7 0 0 1 14 0v5a7 7 0 0 1-14 0zM12 4v5',
 clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l3 2',case:'M3 7h18v13H3zM9 7V4h6v3M3 12h18M12 11v3',
 exit:'M11 4H4v16h7M10 12h11M17 8l4 4-4 4', check:'M4 13l5 5L21 5',
 swap:'M3 8h17l-4-4M21 16H4l4 4',cup:'M7 4h10v6a5 5 0 0 1-10 0zM7 6H3q0 6 4 6M17 6h4q0 6-4 6M12 15v5M8 20h8'
};
const icon=k=>'<svg aria-hidden="true" class="ico" viewBox="0 0 24 24" fill="'+(k==='play'?'currentColor':'none')+'" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="'+(k==='pause'?4:2)+'"><path d="'+art[k]+'"/></svg>';
const button=(act,label,k,cls='')=>'<button class="'+cls+'" data-act="'+act+'">'+(k?icon(k):'')+label+'</button>';
let audioCtx,muted=get('mute',false),keys=new Set(),frozen=false,pendingTick=0;
function get(name,fallback){try{return JSON.parse(localStorage.getItem('rr-games-'+name))??fallback}catch{return fallback}}
function save(name,v){try{localStorage.setItem('rr-games-'+name,JSON.stringify(v))}catch{}}
function unlock(){if(muted||!window.AudioContext)return;try{audioCtx??=new AudioContext();if(audioCtx.state==='suspended')audioCtx.resume()}catch{}}
function beep(freq,len=.1,type='sine',level=.055,slide=freq,delay=0){
 if(!audioCtx||muted)return;
 const a=audioCtx,t=a.currentTime+delay,o=a.createOscillator(),v=a.createGain();
 o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(slide,t+len);
 o.type=type;v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(level,t+.007);v.gain.exponentialRampToValueAtTime(.0001,t+len);
 o.connect(v).connect(a.destination);o.start(t);o.stop(t+len+.01)
}
function chord(win){(win?[392,494,587,784]:[311,261,196,147]).forEach((n,i)=>beep(n,.35,'triangle',.12,n,i*.085))}
const frame=$('scene'),canvas=$('game'),dialog=$('dialog');
function repaintNav(){
 $('controls').innerHTML=[['pause','Pause'],['help','How to play'],[muted?'silent':'sound',muted?'Turn sound on':'Mute sound'],['full','Full screen']].map(([k,t])=>'<button class="tool" aria-label="'+t+'" title="'+t+'" data-act="'+k+'">'+icon(k)+'</button>').join('');
}
function pop(title,text,actions){
 keys.clear();frozen=true;
 dialog.innerHTML='<h2>'+title+'</h2>'+text+'<div class="buttons">'+actions+'</div>';
 if(!dialog.open)dialog.showModal()
}
function closePop(){dialog.close();frozen=false;pendingTick=0;keys.clear()}
function pause(){
 if(frozen||!running())return;
 pop('Paused','<p>'+pauseText()+'</p>',button('resume','Resume','play','primary')+button('home','Main menu'))
}
function help(){
 pop('How to play',guide(),button('resume',running()?'Resume':'Got it','play','primary'))
}
function toggleScreen(){
 if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});
 else if(document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().catch(()=>document.body.classList.toggle('fill'));
 else document.body.classList.toggle('fill')
}
function setRun(on){document.body.classList.toggle('running',on)}
function point(e){const r=canvas.getBoundingClientRect();return {x:(e.clientX-r.left)*canvas.width/r.width,y:(e.clientY-r.top)*canvas.height/r.height}}
function key(...list){return list.some(k=>keys.has(k))}
function main(){
 loadTextures();
 repaintNav();home();
 document.addEventListener('click',e=>{
  const b=e.target.closest('[data-act]');if(!b)return;
  const id=b.dataset.act;
  if(id==='sound'||id==='silent'){muted=!muted;save('mute',muted);repaintNav();unlock();beep(570);return}
  unlock();beep(430,.08,'triangle',.05,660);
  if(id==='full')toggleScreen();
  else if(id==='pause')pause();
  else if(id==='help')help();
  else if(id==='resume')closePop();
  else {closePop();if(id==='home')home();else act(id)}
 });
 dialog.addEventListener('cancel',e=>{e.preventDefault();closePop()});
 addEventListener('blur',()=>{keys.clear();pause()});
 document.addEventListener('visibilitychange',()=>{if(document.hidden){keys.clear();pause()}});
 addEventListener('keyup',e=>keys.delete(e.code));
 addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey||frozen)return;
  if(e.code==="Enter"&&e.target.tagName==="BUTTON")return;
  if(e.code==="Escape"&&document.body.classList.contains('fill')){document.body.classList.remove('fill');return}
  if(e.code==='Escape'||e.code==='KeyP'){if(!e.repeat)pause();return}
  if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code)){
    if(!running()&&e.target.tagName==='BUTTON'&&e.code==='Space')return;e.preventDefault()
  }
  keys.add(e.code);
  if(!e.repeat){unlock();press(e.code)}
 });
 let last=performance.now(),world=0;
 function animate(t){
  const dt=clip((t-last)/1000,0,.18);last=t;
  if(!frozen&&state!=="lobby"&&artReady){
   pendingTick+=dt;
   while(pendingTick>=1/120&&!frozen){world+=1/120;step(1/120,world);pendingTick-=1/120}
   draw(world)
  }
  requestAnimationFrame(animate)
 }
 requestAnimationFrame(animate)
}

// Preload textures in parallel with the title screen. Never start the clock before decode.
const textures={};
let artReady=false;
function loadTextures(){
 const title=$('title');
 const overlay=document.createElement('div');
 overlay.id='load';overlay.textContent='Loading…';frame.append(overlay);
 Promise.all(textureNames.map(async name=>{
  const image=new Image();image.src=name+'.webp';textures[name]=image;
  await image.decode()
 })).then(()=>{
  artReady=true;
  if(typeof station==='function')station(theme);
  else if(typeof room==="function")room();
  overlay.remove()
 }).catch(()=>{
  artReady=false;overlay.innerHTML='Scene unavailable <button data-act="reload">Retry</button>';
  overlay.querySelector('button').onclick=()=>location.reload()
 });
 const dust=document.createElement('div');dust.className='motes';
 for(let i=0;i<34;i++){
  const dot=document.createElement('i');
  dot.style.cssText='left:'+range(0,100)+'%;top:'+range(0,100)+'%;animation-delay:-'+range(0,15)+'s;animation-duration:'+range(7,16)+'s';
  dust.append(dot)
 }
 title.before(dust)
}
function menuMode(on){
 document.body.classList.toggle('lobby',on);
 $('title').hidden=!on;
}
