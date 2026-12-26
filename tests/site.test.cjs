const {test} = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const {pathToFileURL} = require('node:url');

// GitHub Pages serves this folder under /games/ and, unlike a Mac, cares about letter case.
const root = path.join(__dirname,'..'), site = 'https://ragvrai.github.io/games/';
const files = new Set(fs.readdirSync(root,{recursive:true,withFileTypes:true}).filter(f=>f.isFile())
  .map(f=>path.relative(root,path.join(f.parentPath,f.name)).split(path.sep).join('/'))
  .filter(f=>!/(^|\/)(\.git|node_modules)\//.test(f)));
const read = file=>fs.readFileSync(path.join(root,file),'utf8');
const markup = page=>read(page).replace(/<!--[\s\S]*?-->/g,'');

// The published file an address leads to, or null when it is on another site or inline data.
function locate(address,from){
  const url = new URL(address,site+from);
  if(url.origin!==new URL(site).origin) return null;
  assert.ok(url.href.startsWith(site),`${from} asks for ${address}, which is outside /games/ on the live site`);
  let file = decodeURIComponent(url.pathname.slice(new URL(site).pathname.length));
  if(!file||file.endsWith('/')) file += 'index.html';
  const twin = [...files].find(f=>f.toLowerCase()===file.toLowerCase());
  assert.ok(files.has(file),`${from} asks for ${address}, but ${twin?`the file is spelled ${twin}`:`there is no ${file}`}`);
  return file;
}
const all = (text,pattern)=>[...text.matchAll(pattern)].map(m=>m[1]);
const styles = text=>[...all(text,/url\(\s*((?:"[^"]*"|'[^']*'|[^)"'])*?)\s*\)/g).map(u=>u.replace(/^(["'])(.*)\1$/,'$2')),
  ...all(text,/@import\s+["']([^"']+)/g)];
const references = {
  '.html':text=>[...all(text,/\s(?:src|href|poster)\s*=\s*["']?([^"'\s>]+)/gi),
    ...all(text,/http-equiv="refresh"[^>]*url=([^"'\s>]+)/gi),...styles(text)],
  '.css':text=>styles(text.replace(/\/\*[\s\S]*?\*\//g,'')),
  '.js':text=>all(text,/\b(?:from|import)\s*\(?\s*["'](\.{0,2}\/[^"']+)["']/g)
};
references['.mjs'] = references['.js'];
const pages = [...files].filter(f=>f.endsWith('.html'));

test('every local file the pages, styles and modules name is published, with the same letter case',()=>{
  const seen = new Set(pages);
  for(const file of seen){
    const find = references[path.extname(file)];
    if(!find) continue;
    for(const address of find(file.endsWith('.html')?markup(file):read(file))){
      const target = address.startsWith('#')?null:locate(address,file);
      if(target) seen.add(target);
    }
  }
});

// Runs the scripts a page lists, in its order, against a browser that accepts anything.
for(const page of ['dist/index.html','impersonator/index.html'])
  test(`${page} starts from its own script tags and loads only files that exist`,()=>{
    const wanted = []; let frames = 0;
    const anything = new Proxy(function(){},{
      get:(_,key)=>key===Symbol.toPrimitive?()=>0:key===Symbol.iterator?()=>[][Symbol.iterator]():key==='then'?undefined:anything,
      set:()=>true,apply:()=>anything,construct:()=>anything
    });
    const never = new Promise(()=>{});
    class Image{set src(address){wanted.push(address)} decode(){return never}}
    const context = vm.createContext({
      document:anything,navigator:anything,localStorage:{getItem:()=>null,setItem(){}},performance,
      matchMedia:()=>({matches:false}),addEventListener(){},requestAnimationFrame(){frames++},
      Image,fetch:address=>{wanted.push(address);return never}
    });
    context.window = context;
    for(const script of all(markup(page),/<script[^>]*\ssrc=["']?([^"'\s>]+)/g)){
      const file = locate(script,page);
      vm.runInContext(read(file),context,{filename:file,timeout:20000});
    }
    for(const address of wanted) locate(address,page);
    if(page.startsWith('dist')) assert.ok(frames,'the page never asked for a first frame');
    if(page.startsWith('impersonator')) assert.ok(wanted.length,'no pictures or sounds were requested');
  });

test('module scripts parse and import only names that exist',async()=>{
  const data = code=>'data:text/javascript,'+encodeURIComponent(code);
  for(const page of pages) for(const [tag] of markup(page).matchAll(/<script[^>]*type=["']?module\b[^>]*>/g)){
    const [address] = all(tag,/\ssrc=["']?([^"'\s>]+)/g), file = address&&locate(address,page);
    if(!file) continue;
    // Every import is linked before anything runs, so the throw stops the game itself from starting.
    const entry = `import ${JSON.stringify(data('throw "linked"'))};import ${JSON.stringify(pathToFileURL(path.join(root,file)).href)}`;
    const result = await import(data(entry)).catch(error=>error);
    assert.equal(result,'linked',`${page}: ${result?.stack??result}`);
  }
});
