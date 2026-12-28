'use strict';
// Playing with friends. There is no game server: the player who hosts the party is the server. Their device decides the settings,
// the start, the race clock, the order of finish and who is in; everyone else follows it. Messages travel through Claude's live room,
// or straight between browsers (p2p.js) when the game is played outside Claude.
const Online={
 MAX:4,room:undefined,crew:null,code:'',hosting:false,host:null,srv:null,race:null,sent:'',off:null,others:new Map(),near:new Map(),beat:0,fps:0,
 // A party in Claude and one outside it cannot meet. Codes made in Claude start with a C, so a wrong one can be explained.
 get inside(){return typeof window.claude?.use==='function'},
 get on(){return!!this.crew&&!!this.srv},
 num(v,lo,hi,d=0){v=+v;return Number.isFinite(v)?clamp(v,lo,hi):d},
 me(){return this.crew?.peers().find(p=>p.sameTab)},
 // ---- connecting ----
 connect(){return this.wait||(this.wait=(async()=>{try{this.room=this.inside?await claude.use('room'):P2P.room();if(!this.room)return null;
  this.room.onPeers(c=>this.crowd(c.peers),()=>{this.room=null;this.near.clear()});this.hello();return this.room}catch(e){return this.room=null}})())},
 // A short card for everyone who has the game open, so friends can see each other and join.
 hello(){if(!this.room||!Accounts.me())return;const c=Accounts.card(),o={i:c.i,n:c.n,l:c.l,o:c.o,w:c.w,k:c.k,p:c.p,b:c.b,r:c.r,m:c.m,d:c.d,f:Accounts.friends().map(f=>f.i).slice(-30),c:this.on&&this.hosting&&this.members().length<this.MAX?this.code:null},s=JSON.stringify(o);if(s===this.said)return;this.said=s;this.room.presence(o).catch(()=>{this.said=''})},
 crowd(list){const was=[...this.near.values()].map(x=>x.i+x.c).join();this.near.clear();for(const p of list){if(p.sameTab||p.kind!=='viewer')continue;const q=p.presence||{};if(typeof q.i==='string'&&/^[a-z0-9]{6,14}$/.test(q.i)){this.near.set(q.i,{i:q.i,c:typeof q.c==='string'&&this.tidy(q.c)?q.c:''});Accounts.meet(q)}}
  if(!App.running&&was!==[...this.near.values()].map(x=>x.i+x.c).join()){Lobby.refresh();Account.fresh()}},
 tidy(c){c=String(c).toUpperCase().replace(/[^A-Z0-9]/g,'');return/^[A-HJ-NP-Z2-9]{5}$/.test(c)?c:''},
 newCode(){const a='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',r=new Uint32Array(5);crypto.getRandomValues(r);const c=[...r].map(x=>a[x%32]).join('');return this.inside?'C'+c.slice(1):c.replace(/^C/,'D')},
 async enter(code,hosting){if(this.crew||this.joining)return'You are already in a party.';this.joining=true;
  try{const room=await Promise.race([this.connect(),new Promise(r=>setTimeout(()=>r(undefined),12000))]);if(!room){this.wait=null;return'Parties work when you are signed in. The connection is not available right now.'}
   let c;try{c=await room.join('party-'+code.toLowerCase(),hosting)}catch(e){return hosting||e?.none===false?'Could not reach the party service. Check your internet and try again.':this.none(code)}
   this.crew=c;this.code=code;this.hosting=hosting;this.host=null;this.srv=null;this.sent='';this.off=null;this.hostGone=0;this.names=null;
   const lost=()=>{if(this.crew!==c)return;const again=!hosting&&!this.race&&!this.inside&&performance.now()-(this.redid||-1e6)>60000;this.leave(again?'Connection lost. Joining again':'The connection to the party was lost.');if(again){this.redid=performance.now();this.enter(code,false).then(e=>{if(e)UI.toast(e)})}};c.onPeers(()=>{if(this.crew===c)this.hear()},lost);
   if(hosting){this.srv={ph:'lobby',id:0,lv:SAVE.run.levels,df:SAVE.run.diff,run:[],res:[],out:[],seat:[]};this.host=null}
   this.timer=setInterval(()=>this.pump(),50);this.pump();
   if(!hosting){const t=performance.now();while(this.crew===c&&!this.srv&&performance.now()-t<8000)await new Promise(r=>setTimeout(r,100));if(this.crew!==c)return this.why||'The party is not available.';if(!this.srv){this.leave();return this.none(code)}}
   this.mode=SAVE.mode;SAVE.mode='deathrun';this.changed();return''}finally{this.joining=false}},
 none(code){const there=code[0]==='C';return there===this.inside?'No party answers to that code. Check it, and ask the host to have the game open on screen.':there?'No party found. If your friend plays inside Claude: that party cannot be joined from here. Both of you have to play on the same page.':'No party found. If your friend plays on itch.io: that party cannot be joined from Claude. Both of you have to play on the same page.'},
 leave(why){const c=this.crew;if(!c)return;this.why=why||'';const was=this.on,racing=!!this.race;clearInterval(this.timer);this.crew=null;this.srv=null;this.host=null;this.hosting=false;this.code='';c.leave().catch(()=>{});if(this.mode){SAVE.mode=this.mode;this.mode=null}
  // Whoever is in the middle of a race may finish it alone.
  if(racing){this.race.alone=true;for(const o of this.others.values()){o.a.removed=true;o.tag.remove()}this.others.clear();$('netrace').hidden=true}
  if(was)this.changed();this.hello();if(why)UI.toast(why)},
 changed(){this.names=null;if(App.running)return;Lobby.crew();if(Lobby.tab==='play')Lobby.closeOver();Lobby.refresh();this.hello()},
 // ---- the host's side: this is the server ----
 step(){const s=this.srv,now=performance.now(),me=this.me();if(!me)return;const here=this.crew.peers().filter(p=>p.kind==='viewer'&&!s.out.includes(p.peer));
  s.seat=[me.peer,...s.seat.filter(id=>id!==me.peer&&here.some(p=>p.peer===id))];for(const p of here)if(!s.seat.includes(p.peer)&&s.seat.length<this.MAX&&p.presence&&p.presence.i)s.seat.push(p.peer);
  s.fps=this.fps;if(s.ph==='lobby'||s.ph==='over'){s.lv=SAVE.run.levels;s.df=SAVE.run.diff}
  const of=id=>here.find(p=>p.peer===id),racers=s.run.filter(id=>of(id));
  if(s.ph==='load'&&(racers.every(id=>id===me.peer?this.race?.ready:of(id).presence.in===s.id)||now-this.since>15000)){s.ph='race';this.t0=now+3400;this.firstIn=0}
  if(s.ph==='race'){s.c=+((now-this.t0)/1000).toFixed(3);
   for(const id of racers){const f=id===me.peer?this.race?.fin||(this.race?null:[s.id,-1,0]):of(id).presence.f;if(Array.isArray(f)&&f[0]===s.id&&!s.res.some(r=>r[0]===id)){const t=this.num(f[1],-1,36000,-1),n=id===me.peer?SAVE.name:Accounts.clean(of(id).presence.n);
     // Nobody can have been faster than the race itself.
     s.res.push([id,n,t<0?-1:Math.max(t,s.c-3),this.num(f[2],0,99999)]);if(t>=0&&!this.firstIn)this.firstIn=now}}
   s.res.sort((a,b)=>(a[2]<0)-(b[2]<0)||a[2]-b[2]);s.left=this.firstIn?Math.max(0,Math.ceil(90-(now-this.firstIn)/1000)):null;
   if(racers.every(id=>s.res.some(r=>r[0]===id))||s.left===0){for(const id of racers)if(!s.res.some(r=>r[0]===id))s.res.push([id,Accounts.clean(id===me.peer?SAVE.name:of(id).presence.n),-1,0]);s.ph='over';if(this.race&&!this.race.fin)this.ended()}}},
 start(){if(!this.hosting||!this.on)return;const s=this.srv;if(s.ph==='load'||s.ph==='race')return UI.toast('Wait for the race to end');if(s.seat.length<2){UI.toast('Waiting for a friend to join');this.page();return}
  Object.assign(s,{ph:'load',id:s.id+1,run:[...s.seat],res:[],left:null,c:null});this.since=performance.now();this.begin()},
 // ---- everyone: talk and listen ----
 pump(){if(!this.crew)return;if(this.hosting)this.step();else this.watch();if(!this.crew)return;
  const now=performance.now();if(now-(this.fpsAt||0)>2000){this.fps=document.hidden?0:Math.round(this.beat*1000/(now-(this.fpsAt||now-2000)));this.beat=0;this.fpsAt=now}
  const c=Accounts.card(),o={i:c.i,n:c.n,o:Styles.of(SAVE.outfit),k:SAVE.skin,l:c.l,e:this.emote||null,srv:this.hosting?this.srv:null,in:this.race&&this.race.ready?this.race.id:null,f:this.race?this.race.fin||null:this.quitted||null,g:null},r=G&&G.run,m=G&&G.me;
  if(this.race&&this.race.ready&&r)o.g=[+m.x.toFixed(2),+m.y.toFixed(2),+m.z.toFixed(2),+G.yaw.toFixed(2),+m.vx.toFixed(1),+m.vy.toFixed(1),+m.vz.toFixed(1),(m.slide>0?1:0)|(m.crouch?2:0)|(m.sprinting?4:0),+m.air.toFixed(2),+this.clock().toFixed(3),r.at,r.deaths,m.emote?m.emote.id:0];
  const s=JSON.stringify(o);if(s!==this.sent){this.sent=s;this.crew.presence(o).catch(()=>{this.sent=''})}
  if(this.on&&!App.running)this.lobby()},
 // The host's word, checked before use.
 hear(){const all=this.crew.peers();if(this.hosting){if(this.race)this.listen(all);return}
  if(!this.host){const h=all.find(p=>!p.sameTab&&p.kind==='viewer'&&p.presence&&p.presence.srv);if(h)this.host=h.peer;else return}
  const h=all.find(p=>p.peer===this.host);if(!h){this.hostGone=this.hostGone||performance.now();return}this.hostGone=0;const x=h.presence.srv;if(!x||typeof x!=='object')return;
  const ids=a=>Array.isArray(a)?a.filter(v=>typeof v==='string').slice(0,16):[],n=this.num,s={ph:['lobby','load','race','over'].includes(x.ph)?x.ph:'lobby',id:n(x.id,0,1e6),lv:Math.round(n(x.lv,10,100,10)/10)*10,df:RUN_DIFF[x.df]?x.df:'normal',run:ids(x.run),seat:ids(x.seat),out:ids(x.out),fps:n(x.fps,0,999),left:x.left===null||x.left===undefined?null:n(x.left,0,90),
   res:Array.isArray(x.res)?x.res.slice(0,this.MAX*2).filter(Array.isArray).map(r=>[String(r[0]),Accounts.clean(r[1])||'Player',n(r[2],-1,36000,-1),n(r[3],0,99999)]):[]},me=this.me()?.peer;
  if(me&&s.out.includes(me)){this.leave('The host removed you from the party.');return}
  if(me&&!s.seat.includes(me)&&s.seat.length>=this.MAX){this.leave('That party is full.');return}
  // Follow the host's clock. A late message only ever looks slow, so trust the quickest ones most.
  if(s.ph==='race'&&Number.isFinite(x.c)&&x.c!==this.lastC){this.lastC=x.c;const est=x.c+.06-performance.now()/1000;this.off=this.off===null||this.offId!==s.id||Math.abs(est-this.off)>3?est:this.off+(est-this.off)*(est>this.off?.5:.02);this.offId=s.id}
  const was=this.srv;this.srv=s;if(!me)return;
  if(s.ph==='load'&&s.run.includes(me)&&(!was||was.id!==s.id)&&(!this.race||this.race.id!==s.id))this.begin();
  if(s.ph==='over'&&this.race&&this.race.id===s.id)this.ended();if(this.race)this.listen(all)},
 watch(){if(this.hostGone&&performance.now()-this.hostGone>8000)this.leave('The host left, so the party is closed.')},
 members(){if(!this.on)return[];return this.srv.seat.map(id=>{const p=this.crew.peers().find(p=>p.peer===id);if(!p)return null;const q=p.sameTab?{...p.presence,n:SAVE.name,o:Styles.of(SAVE.outfit)}:p.presence||{};return{peer:id,me:p.sameTab,host:this.hosting?p.sameTab:id===this.host,i:typeof q.i==='string'?q.i:'',n:Accounts.clean(q.n)||'Player',o:Styles.fit(q.o),k:this.num(q.k,0,0xffffff,0x4b5d78),l:Math.max(1,Math.round(this.num(q.l,1,9999,1))),e:Array.isArray(q.e)&&EMOTES[q.e[0]]?q.e:null}}).filter(Boolean)},
 // ---- the lobby: friends stand on your platforms ----
 lobby(){const list=this.members(),sig=list.map(m=>[m.peer,m.n,m.o,m.k,m.l].join()).join('|')+this.srv.ph+this.srv.lv+this.srv.df+(this.srv.fps<25);if(sig!==this.names){const was=this.roll||[];if(this.names!==null){for(const m of list)if(!m.me&&!was.some(w=>w.peer===m.peer))Lobby.toast(m.n+' joined the party');for(const w of was)if(!w.me&&!list.some(m=>m.peer===w.peer))Lobby.toast(w.n+' left the party')}
   const looks=list.filter(m=>!m.me).map(m=>[m.peer,m.o,m.k].join()).join('|');if(looks!==this.looks||this.names===null){this.looks=looks;Lobby.crew()}this.roll=list;this.names=sig;Lobby.refresh();if(this.showing&&!$('dialog').hidden)this.page();this.hello()}
  for(const m of list){const q=Lobby.mates.find(q=>q.peer===m.peer);if(q&&m.e&&q.e!==m.e[1]){q.e=m.e[1];q.a.emote={id:m.e[0],t:0};q.v.posed=false}}},
 dance(){this.emote=[SAVE.emote,Date.now()];if(G.me)G.me.emote={id:SAVE.emote,t:0};Lobby.closeOver()},
 // ---- a race ----
 // Seconds since the start signal; below zero while everybody waits.
 clock(){const r=this.race;if(!r)return 0;const now=performance.now();if(r.alone)return(now-r.zero)/1000;const s=this.srv;let c=-99;if(s&&s.id===r.id&&(s.ph==='race'||s.ph==='over'))c=this.hosting?(now-this.t0)/1000:this.off!==null&&this.offId===r.id?now/1000+this.off:-99;if(c>-90)r.zero=now-c*1000;return c},
 begin(){const s=this.srv;this.race={id:s.id,levels:s.lv,diff:s.df,ready:false,fin:null,shown:false};this.quitted=null;this.others.forEach(o=>o.tag.remove());this.others.clear();this.off=null;Lobby.starting=false;Lobby.launch()},
 // Called when the course has been built.
 loaded(){const r=this.race;r.ready=true;G.run.net=true;r.last=9;UI.toast('Waiting for everyone');UI.toastT=20;$('netrace').hidden=false;const i=Math.max(0,this.srv?this.srv.run.indexOf(this.me()?.peer):0),l=G.run.levels[0],v=(i-1.5)*1;r.spot={x:l.x+Math.cos(l.yaw)*v,z:l.z-Math.sin(l.yaw)*v,y:l.y};Object.assign(G.me,r.spot)},
 // Runs with the course: hold everyone on the line, then let go together.
 hold(){const r=this.race,c=this.clock(),me=G.me;if(c>=0){if(r.last!==0){r.last=0;UI.toast('GO!');UI.toastT=1;Sound.tone(1047,.4,.25);G.run.started=true}return false}
  Object.assign(me,r.spot,{vx:0,vy:0,vz:0,slide:0,air:0});const n=c>-4?Math.min(3,Math.ceil(-c)):9;if(n!==r.last){r.last=n;if(n<9){UI.toast(String(n));UI.toastT=1.2;Sound.tone(523,.18,.22)}}G.run.clock=0;return true},
 time(dt,t){const c=this.clock(),d=c-t-dt;return Math.abs(d)>.4?c:t+dt+clamp(d,-dt*.2,dt*.2)},
 listen(all){const s=this.srv;if(!s||!G.run||!this.race.ready)return;for(const id of s.run){const p=all.find(p=>p.peer===id);if(p&&p.sameTab)continue;let o=this.others.get(id);if(!p||p.presence.in!==s.id){if(o&&!p){o.a.removed=true;o.tag.remove();this.others.delete(id)}continue}
   if(!o){if(!View.ready)continue;const a=makeActor(Accounts.clean(p.presence.n)||'Player',this.num(p.presence.k,0,0xffffff,0x4b5d78),null);a.outfit=Styles.fit(p.presence.o);a.slots=[null,null,null,null,null,null];a.net=true;const tag=UI.el('div',a.name,'nettag');$('arena').append(tag);o={a,tag,buf:[],at:0,deaths:0,done:null};this.others.set(id,o);G.actors.push(a);View.addActor(a)}
   const g=p.presence.g,f=p.presence.f;if(Array.isArray(f)&&f[0]===s.id)o.done=this.num(f[1],-1,36000,-1);if(!Array.isArray(g)||g.length<12||!g.slice(0,12).every(Number.isFinite))continue;const last=o.buf[o.buf.length-1];if(last&&g[9]<=last[9])continue;const q=g.slice();q[0]=clamp(q[0],-600,600);q[1]=clamp(q[1],-60,120);q[2]=clamp(q[2],-600,600);o.buf.push(q);if(o.buf.length>30)o.buf.shift();o.at=clamp(Math.round(q[10]),0,s.lv-1);o.deaths=q[11]}},
 // Friends are drawn a moment in the past, between two known positions, so they move smoothly.
 frame(){if(!this.race||!G.run)return;const T=this.clock()-.16,r=G.run,cam=View.cam,v=this.v||(this.v=new THREE.Vector3());
  for(const o of this.others.values()){const a=o.a,b=o.buf;let i=b.length-1;if(i<0){a.st='lobby';o.tag.hidden=true;continue}while(i>0&&b[i][9]>T)i--;const p=b[i],n=b[i+1];let x=p[0],y=p[1],z=p[2],yaw=p[3];
   if(n&&n[9]>T&&T>=p[9]){const k=(T-p[9])/Math.max(.001,n[9]-p[9]);if(Math.hypot(n[0]-x,n[1]-y,n[2]-z)<6){x+=(n[0]-x)*k;y+=(n[1]-y)*k;z+=(n[2]-z)*k;yaw=turnTo(yaw,n[3],k)}}else if(!n&&T>p[9]){const k=Math.min(.2,T-p[9]);x+=p[4]*k;z+=p[6]*k}
   const m=p[7]|0,far=o.at<r.at-1||o.at>r.at+3||o.done===-1;Object.assign(a,{x,y,z,yaw,vx:p[4],vy:p[5],vz:p[6],slide:m&1?.3:0,crouch:!!(m&2),sprinting:!!(m&4),air:p[8],st:far?'lobby':null,alive:true});const e=EMOTES[p[12]]?p[12]:null;if(e!==(a.emote?.id||null))a.emote=e?{id:e,t:0}:null;
   const d=Math.hypot(x-cam.position.x,z-cam.position.z);v.set(x,y+2.25,z).project(cam);const show=!far&&v.z<1&&Math.abs(v.x)<1.05&&Math.abs(v.y)<1.05&&d<90;o.tag.hidden=!show;if(show){o.tag.style.transform='translate('+((v.x+1)/2*Fast.w).toFixed(1)+'px,'+((1-v.y)/2*Fast.h).toFixed(1)+'px) translate(-50%,-100%)';o.tag.style.opacity=clamp(1.2-d/90,.35,1)}}
  const t=performance.now();if(t-(this.boardAt||0)<250)return;this.boardAt=t;this.board();if(this.race.shown)this.table()},
 board(){const r=G.run,s=this.srv;if(!s)return;const way=(at,x,z)=>{const a=r.levels[at],b=r.levels[at+1]||r.goal;return at+1-Math.min(1,Math.hypot(b.x-x,b.z-z)/Math.max(1,Math.hypot(b.x-a.x,b.z-a.z)))},list=[{n:SAVE.name,me:true,at:r.at,done:this.race.fin?this.race.fin[1]:null,p:way(r.at,G.me.x,G.me.z)}];
  for(const o of this.others.values())list.push({n:o.a.name,at:o.at,done:o.done,p:way(o.at,o.a.x,o.a.z)});const key=q=>q.done>=0&&q.done!==null?1e6-q.done:q.done===-1?-1:q.p;list.sort((a,b)=>key(b)-key(a));
  const text=JSON.stringify([list.map(q=>[q.n,q.at,q.done]),s.left,s.fps<25]);if(text===this.boardIs)return;this.boardIs=text;const rows=list.map((q,i)=>{const d=UI.el('div','',q.me?'me':'');d.append(UI.el('b',String(i+1)),UI.el('span',q.n),UI.el('i',q.done===-1?'Left':q.done!==null?runTime(q.done):'Lv '+(q.at+1)));return d});
  if(s.left!==null&&s.left!==undefined&&s.ph==='race')rows.push(UI.el('p',s.left+' s left'));if(!this.hosting&&s.fps>0&&s.fps<25)rows.push(UI.el('p','Host is slow: '+s.fps+' FPS'));$('netrace').replaceChildren(...rows)},
 finished(time,deaths,note){const r=this.race;r.fin=[r.id,time,deaths];r.note=note;this.pump();const game=G;setTimeout(()=>{if(G===game&&App.running)this.results('Finished!')},2200)},
 // The host has closed the race.
 ended(){const r=this.race;if(!r||r.fin||!G.run)return;r.fin=[r.id,-1,G.run.deaths];G.run.done=true;r.note='Time is up. You reached level '+(G.run.at+1)+'.';this.results('Race over')},
 results(title){const r=this.race;if(!r||r.shown)return;r.shown=true;G.phase='over';App.finish();$('rtitle').textContent=title;$('rtitle').className='win';$('rmsg').textContent=r.note||'';this.tableIs='';this.table();$('ragain').textContent=r.alone?'Return to lobby':'Back to party';$('rhome').hidden=true;$('results').hidden=false},
 table(){const s=this.srv,r=this.race,list=s&&!r.alone?s.res:[[0,SAVE.name,r.fin[1],r.fin[2]]],me=this.me()?.peer,text=JSON.stringify([list,s?.ph,s?.left]);if(text===this.tableIs)return;this.tableIs=text;const box=$('rstand');box.hidden=false;const first=s&&s.ph==='over'&&list[0]&&list[0][0]===me&&list[0][2]>=0&&list.length>1;if(first)$('rtitle').textContent='You won the race!';
  box.replaceChildren(...list.map((q,i)=>{const d=UI.el('div','',q[0]===me||!me?'me':'');d.append(UI.el('b',String(i+1)),UI.el('span',q[1]),UI.el('i',q[2]<0?'Did not finish':runTime(q[2])+' · ☠ '+q[3]));return d}));if(s&&s.ph==='race')box.append(UI.el('p','Others are still running'+(s.left?': '+s.left+' s left':'')))},
 // Back in the menu, for whatever reason.
 home(){const r=this.race;$('netrace').hidden=$('rstand').hidden=true;$('rhome').hidden=false;$('ragain').textContent='Play again';if(!r)return;if(!r.fin)this.quitted=[r.id,-1,0];else this.quitted=r.fin;this.others.forEach(o=>o.tag.remove());this.others.clear();this.race=null;this.names=null;setTimeout(()=>{if(this.on&&!App.running){this.changed()}},0)},
 // ---- windows ----
 box(...nodes){Lobby.closeOver();const b=UI.el('div','','box');b.append(...nodes);$('dialog').replaceChildren(b);$('dialog').hidden=false;return b},
 btn(t,f,c){const b=UI.el('button',t,c);b.onclick=()=>{Sound.click();f(b)};return b},
 acts(...b){const r=UI.el('div','','acts');r.append(...b);return r},
 warn(){const w=UI.el('div','','warnbox');w.append(UI.el('b','YOUR DEVICE IS THE SERVER'),UI.el('p','If your device is slow or your internet is weak, everyone in your party gets bad performance: lag, jumps and a wrong race clock.'),UI.el('p','Let the friend with the best device and connection host. Keep the game open: if you close it, the party ends.'),UI.el('p',this.inside?'Friends have to play inside Claude too, and you have to share the game with them first. Parties here and on itch.io cannot meet.':'Friends have to play on this same website. Parties inside Claude cannot be joined from here.'));this.box(UI.el('h2','Host a party'),w,this.acts(this.btn('Cancel',()=>Lobby.closeOver(),'ghost'),this.btn('Host anyway',async b=>{b.disabled=true;b.textContent='Opening';const e=await this.enter(this.newCode(),true);if(e){this.fail(e);return}this.page()},'buy go')))},
 fail(e){this.box(UI.el('h2','Party'),UI.el('p',e,'note'),this.acts(this.btn('OK',()=>Lobby.closeOver(),'buy go')))},
 ask(code=''){const f=UI.el('input'),msg=UI.el('p','','note'),go=async()=>{const c=this.tidy(f.value);if(!c){msg.textContent='A party code has 5 letters and numbers.';return}ok.disabled=true;msg.textContent='Looking for the party. This can take 20 seconds.';const e=await this.enter(c,false);if(e){ok.disabled=false;msg.textContent=e;if($('dialog').hidden)UI.toast(e);return}Lobby.go('play')},ok=this.btn('Join',go,'buy go');f.type='text';f.maxLength=7;f.value=code;f.autocomplete='off';f.spellcheck=false;f.autocapitalize='characters';f.placeholder='Party code';f.setAttribute('aria-label','Party code');f.className='pcode';msg.setAttribute('aria-live','polite');f.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter')go();if(e.key==='Escape')Lobby.closeOver()};
  this.box(UI.el('h2','Join a party'),f,msg,this.acts(this.btn('Cancel',()=>Lobby.closeOver(),'ghost'),ok));if(code)go();else f.focus({preventScroll:true})},
 page(){if(!this.on)return;const el=UI.el.bind(UI),s=this.srv,code=el('div','','codebig'),list=el('div','','plist'),out=[];code.append(el('span','Party code'),el('b',this.code),this.btn('Copy',b=>{Clip.copy(this.code).then(ok=>b.textContent=ok?'Copied':'Hold it to copy')},'ghost'));
  for(const m of this.members()){const d=el('div','','pal'),w=el('div','','whois');w.append(el('b',m.n+(m.me?' (you)':'')),el('span',(m.host?'Host · ':'')+'Level '+m.l));d.append(Account.pic(m.o),w);if(this.hosting&&!m.me)d.append(this.btn('Remove',()=>{s.out.push(m.peer);s.seat=s.seat.filter(x=>x!==m.peer)},'ghost'));list.append(d)}
  out.push(el('h2','Party '+this.members().length+' / '+this.MAX),code,list,el('p',this.hosting?'Your device is the server. Keep the game open on this screen.':s.fps>0&&s.fps<25?'The host’s device is struggling ('+s.fps+' FPS), so the race may stutter.':'The host picks the course and starts the race.','note'+(!this.hosting&&s.fps>0&&s.fps<25?' warn':'')));
  out.push(this.acts(this.btn('Leave party',()=>{this.leave();Lobby.closeOver()},'ghost'),this.btn('Emote',()=>this.dance(),'ghost'),this.btn('Done',()=>Lobby.closeOver(),'buy go')));this.box(...out);this.showing=true}
};
// ---- hooks into the lobby ----
{const party=Lobby.party;Lobby.party=function(){if(Online.on){Online.page();return}party.call(this);const b=$('dialog').querySelector('.box'),row=UI.el('div','','realfriends');row.append(UI.el('b','Play with real friends'),UI.el('span','Deathrun races for up to 4. The host’s device is the server.'),Online.btn('Host a party',()=>Online.warn(),'buy go'),Online.btn('Join with a code',()=>Online.ask(),'ghost'));b.prepend(row)};
 const over=Lobby.closeOver;Lobby.closeOver=function(){Online.showing=false;over.call(this)};
 const crew=Lobby.crew;Lobby.crew=function(){if(!Online.on){crew.call(this);return}if(!this.scene)return;for(const m of this.mates)this.scene.remove(m.v.o);const made=View.made;this.mates=Online.members().filter(m=>!m.me).slice(0,3).map((m,i)=>{const a=makeActor(m.n,m.k,null);a.outfit=m.o;View.made=i*2+3;const v=View.fighter(a);v.o.position.set(this.spots[i][0],0,this.spots[i][1]);return{a,v,i,peer:m.peer,e:m.e?m.e[1]:0}});View.made=made};
 const refresh=Lobby.refresh;Lobby.refresh=function(){refresh.call(this);Online.hello();const go=$('go').firstElementChild;if(!Online.on){go.textContent='Play';$('go').disabled=false;return}const s=Online.srv,el=UI.el.bind(UI),list=Online.members().filter(m=>!m.me);
  [...document.querySelectorAll('#card .mate')].forEach((b,i)=>{const m=list[i];b.className='mate'+(m?' in':'');b.setAttribute('aria-label',m?m.n+'. Open party':'Empty slot. Open party');b.replaceChildren(m?el('b',m.n):el('i','+'),el('span',m?(m.host?'Host · ':'')+'Level '+m.l:'Code '+Online.code));b.at=''});
  const busy=s.ph==='load'||s.ph==='race';$('modename').textContent='Deathrun race';$('desc').textContent='First to the finish wins. Everyone runs the same course.';$('modeopts').textContent=s.lv+' levels · '+RUN_DIFF[s.df].n;$('statussub').textContent='Party of '+(list.length+1)+' · code '+Online.code;go.textContent=busy?'Racing':Online.hosting?'Start race':'Waiting';$('go').disabled=!Online.hosting||busy};
 const launch=Lobby.launch;Lobby.launch=function(){if(Online.on&&!Online.race){if(Online.hosting)Online.start();else UI.toast('The host starts the race');return}launch.call(this)};
 const set=Lobby.setMode;Lobby.setMode=function(m){if(Online.on&&m!=='deathrun'){this.toast('Parties play Deathrun races for now');return}set.call(this,m)};
 const pick=Lobby.pickMode;Lobby.pickMode=function(){if(Online.on&&!Online.hosting){this.toast('The host picks the course');return}pick.call(this)};
 const notes=Lobby.notes;Lobby.notes=function(){const n=notes.call(this);if(!Online.crew)for(const f of Accounts.friends()){const c=Online.near.get(f.i)?.c;if(c)n.unshift(['party'+c,f.n+' is hosting a party','Tap to join',()=>Online.ask(c)])}return n};
 const touch=Accounts.publish;Accounts.publish=function(){Online.hello();return touch.call(this)};
 setTimeout(()=>{if(!Online.inside)Online.connect()},1500);
 const con=Accounts.connected;Accounts.connected=function(d,u){Online.connect();return con.call(this,d,u)}}
