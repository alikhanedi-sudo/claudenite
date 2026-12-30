// Boots the game, starts a team match and runs a few seconds of it; fails on any page error.
// Needs Playwright (npm i playwright; PLAYWRIGHT can name its folder, CHROME a browser), and three r128: set THREE to three.min.js (npm pack three@0.128.0) if the CDN is blocked.
const {chromium}=require(process.env.PLAYWRIGHT||'playwright'),http=require('http'),fs=require('fs'),path=require('path'),R=require('./root');
const T={html:'text/html',js:'text/javascript',css:'text/css',jpg:'image/jpeg',woff:'font/woff'};
const srv=http.createServer((q,r)=>fs.readFile(path.join(R,q.url==='/'?'index.html':q.url.split('?')[0]),(e,b)=>{r.writeHead(e?404:200,{'content-type':T[q.url.split('.').pop()]||'text/html'});r.end(b)}));
srv.listen(0,async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),p=await b.newPage({viewport:{width:960,height:540}}),errors=[];p.on('pageerror',e=>errors.push(e.stack.slice(0,300)));p.setDefaultTimeout(90000);
 if(process.env.THREE)await p.route('**/three.min.js',r=>r.fulfill({path:process.env.THREE,contentType:'text/javascript'}));
 try{await p.goto('http://localhost:'+srv.address().port+'/');await p.waitForTimeout(4000);
  console.log(await p.evaluate(()=>{PC.refused=()=>{};SAVE.mode='br';Teams.set(2);App.play();for(let i=0;i<12000&&!(G.phase==='play'&&!Spawn.on);i++)Match.update(1/60);for(let i=0;i<120;i++)App.frame(1/30);return'phase '+G.phase+', alive '+G.actors.filter(a=>a.alive).length}))}catch(e){errors.push(e.message.slice(0,300))}
 console.log(errors.length?errors.join('\n'):'ok');await b.close();srv.close();process.exit(errors.length?1:0)});
