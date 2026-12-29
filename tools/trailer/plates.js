// Films the real game: plays a shot from shots.js at a fixed step and saves every frame as a picture for film.js.
// node plates.js <shot> <out folder> [first-last or a,b,c] ; needs Playwright, and THREE set to three.min.js r128 if the CDN is blocked.
const {chromium}=require(process.env.PLAYWRIGHT||'playwright'),http=require('http'),fs=require('fs'),path=require('path'),R=path.join(__dirname,'../..');
const T={html:'text/html',js:'text/javascript',css:'text/css',jpg:'image/jpeg',woff:'font/woff'},[,,name,out,range]=process.argv,W=+process.env.W||1920,H=+process.env.H||1080,FPS=+process.env.FPS||30;
const srv=http.createServer((q,r)=>fs.readFile(path.join(R,q.url==='/'?'index.html':q.url.split('?')[0]),(e,b)=>{r.writeHead(e?404:200,{'content-type':T[q.url.split('.').pop()]||'text/html'});r.end(b)}));
srv.listen(0,async()=>{
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),p=await b.newPage({viewport:{width:W,height:H}});p.on('pageerror',e=>console.log('ERR',e.stack.slice(0,500)));p.setDefaultTimeout(900000);
 if(process.env.THREE)await p.route('**/three.min.js',r=>r.fulfill({path:process.env.THREE,contentType:'text/javascript'}));
 // The same film every time: seeded chance, and a clock that only moves with the frames.
 await p.addInitScript(()=>{let s=+(7);Math.random=()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296};window.reseed=n=>s=n;window.NOW=1000;performance.now=()=>window.NOW;const g=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(k,o){return g.call(this,k,/webgl/.test(k)?{...o,alpha:true,premultipliedAlpha:true,preserveDrawingBuffer:true}:o)}});
 await p.goto('http://localhost:'+srv.address().port+'/');await p.waitForTimeout(2500);
 await p.addScriptTag({path:path.join(__dirname,'shots.js')});
 const info=await p.evaluate(([n,W,H,F])=>Film.open(n,W,H,F),[name,W,H,FPS]);console.log(name,JSON.stringify(info));
 let want=null;if(range)want=range.includes('-')?((a,b)=>Array.from({length:b-a+1},(_,i)=>a+i))(...range.split('-').map(Number)):range.split(',').map(Number);
 fs.mkdirSync(out,{recursive:true});const t0=Date.now();let n=0;
 for(let i=0;i<info.frames;i++){if(want&&i>Math.max(...want))break;const grab=!want||want.includes(i),d=await p.evaluate(([i,g])=>Film.frame(i,g),[i,grab]);if(grab){fs.writeFileSync(path.join(out,name+'-'+String(i).padStart(4,'0')+'.'+info.type),Buffer.from(d.split(',')[1],'base64'));n++}}
 console.log(name,'done',n,((Date.now()-t0)/1000).toFixed(1)+'s');await b.close();srv.close();process.exit()});
