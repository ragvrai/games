// Opens every page in headless Chrome and fails on an uncaught error, a missing file or a page stuck loading.
// Run: node tests/smoke.mjs   (set CHROME if Chrome is somewhere unusual)
import {spawn} from 'node:child_process';
import {createServer} from 'node:http';
import {createReadStream,existsSync,mkdtempSync,readdirSync,rmSync,statSync} from 'node:fs';
import {tmpdir} from 'node:os';
import path from 'node:path';

const root = path.join(import.meta.dirname,'..'), base = '/games/';
const chrome = process.env.CHROME||['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome','/usr/bin/google-chrome'].find(existsSync);
if(!chrome) throw new Error('Chrome not found; set CHROME');
const pages = readdirSync(root,{recursive:true}).filter(f=>f.endsWith('.html')&&!/(^|[\\/])(\.git|node_modules)[\\/]/.test(f)).map(f=>f.split(path.sep).join('/')).sort();
const types = {'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml'};
const server = createServer((req,res)=>{
  const {pathname} = new URL(req.url,'http://x'), file = path.join(root,decodeURIComponent(pathname.slice(base.length)),pathname.endsWith('/')?'index.html':'');
  if(!pathname.startsWith(base)||!file.startsWith(path.join(root,path.sep))||!existsSync(file)||!statSync(file).isFile()) return res.writeHead(404).end();
  res.writeHead(200,{'content-type':types[path.extname(file)]||'application/octet-stream'}); createReadStream(file).pipe(res);
});
await new Promise(done=>server.listen(0,'127.0.0.1',done));
const site = `http://127.0.0.1:${server.address().port}${base}`;
const profile = mkdtempSync(path.join(tmpdir(),'games-smoke-'));
const browser = spawn(chrome,['--headless=new','--remote-debugging-port=0',`--user-data-dir=${profile}`,'--no-first-run','--mute-audio','--use-angle=swiftshader','--enable-unsafe-swiftshader','--window-size=1000,700','about:blank'],{stdio:['ignore','ignore','pipe']});
const gone = new Promise(done=>browser.once('exit',done));
const sleep = ms=>new Promise(done=>setTimeout(done,ms));
let failed = 0;
try{
  const address = await new Promise((done,fail)=>{let text='';browser.stderr.on('data',d=>{text+=d;const m=text.match(/listening on (ws:\S+)/);if(m)done(m[1])});browser.on('exit',()=>fail(new Error('Chrome closed: '+text)));setTimeout(()=>fail(new Error('Chrome did not start: '+text)),30000).unref()});
  const socket = new WebSocket(address), waiting = new Map(), listeners = new Set(); let id = 0;
  await new Promise((done,fail)=>{socket.onopen=done;socket.onerror=()=>fail(new Error('could not reach Chrome'));setTimeout(()=>fail(new Error('Chrome did not accept a connection within 30 seconds')),30000).unref()});
  socket.onmessage = ({data})=>{const m=JSON.parse(data);if(m.id){if(!waiting.has(m.id))return;const {done,fail}=waiting.get(m.id);waiting.delete(m.id);m.error?fail(new Error(m.error.message)):done(m.result)}else for(const l of listeners)l(m)};
  let lost = false;
  socket.onclose = ()=>{lost=true;for(const {fail} of waiting.values())fail(new Error('Chrome closed during the check'));waiting.clear()};
  const send = (method,params={},sessionId)=>new Promise((done,fail)=>{
    if(lost) return fail(new Error('Chrome closed during the check'));
    const n = ++id, timer = setTimeout(()=>{waiting.delete(n);fail(new Error(`Chrome did not answer ${method} within 30 seconds`))},30000);
    waiting.set(n,{done:v=>{clearTimeout(timer);done(v)},fail:e=>{clearTimeout(timer);fail(e)}});
    socket.send(JSON.stringify({id:n,method,params,sessionId}));
  });
  for(const page of pages){
    const problems = new Set(), asked = new Map(), {targetId} = await send('Target.createTarget',{url:'about:blank'}), {sessionId} = await send('Target.attachToTarget',{targetId,flatten:true});
    const listen = ({method,params:p,sessionId:from})=>{
      if(from!==sessionId) return;
      if(method==='Runtime.exceptionThrown') problems.add(p.exceptionDetails.exception?.description||p.exceptionDetails.text);
      if(method==='Network.requestWillBeSent') asked.set(p.requestId,p.request.url);
      if(method==='Network.loadingFailed'&&!p.canceled&&!asked.get(p.requestId)?.endsWith('/favicon.ico')) problems.add(`${p.errorText} ${asked.get(p.requestId)}`);
      if(method==='Network.responseReceived'&&p.response.status>=400&&!p.response.url.endsWith('/favicon.ico')) problems.add(`${p.response.status} ${p.response.url}`);
    };
    listeners.add(listen);
    for(const domain of ['Runtime','Network','Page']) await send(domain+'.enable',{},sessionId);
    await send('Page.navigate',{url:site+page},sessionId);
    const ready = `location.href!=='about:blank'&&document.readyState==='complete'&&!document.body.classList.contains('loading')`;
    let started = false;
    for(const end=Date.now()+45000;!started&&!problems.size&&Date.now()<end;await sleep(200))
      started = (await send('Runtime.evaluate',{expression:ready},sessionId).catch(error=>{if(lost||/did not answer/.test(error.message))throw error}))?.result?.value===true;
    if(started){
      await sleep(1500);                                // time for the first frames to fail
      const blank = `document.body.childElementCount===0||[...document.querySelectorAll('main')].some(m=>!m.childElementCount||m.querySelector('.boot'))`;
      if((await send('Runtime.evaluate',{expression:blank},sessionId)).result.value) problems.add('the page is blank or never left its loading screen');
    }
    else if(!problems.size) problems.add('still loading after 45 seconds');
    listeners.delete(listen); await send('Target.closeTarget',{targetId});
    console.log(`${problems.size?'FAIL':'ok'}  ${page}`); for(const p of problems) console.log('      '+p);
    failed += problems.size?1:0;
  }
  socket.close();
}finally{
  browser.kill(); const force = setTimeout(()=>browser.kill('SIGKILL'),5000); await gone; clearTimeout(force);
  server.close(); server.closeAllConnections(); rmSync(profile,{recursive:true,force:true,maxRetries:5});
}
if(!pages.length) throw new Error('no pages found');
process.exit(failed?1:0);
