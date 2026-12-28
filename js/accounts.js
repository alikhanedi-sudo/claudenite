'use strict';
// Accounts. Signing in is done by Claude itself, so there is no password to forget or steal; here live the player accounts on top of that:
// a username with a tag, an avatar, a profile, friends, and switching between several accounts that each keep their own progress.
const Accounts={
 MAX:5,LIST:'claudenite-accounts',cur:'s1',list:[],uid:null,db:null,live:null,cards:new Map(),busy:false,note:'',
 clean:n=>String(n||'').replace(/[^\p{L}\p{N} _.\-]/gu,'').replace(/\s+/g,' ').trim().slice(0,16),
 fresh(){const a=new Uint32Array(2);try{crypto.getRandomValues(a)}catch(e){a[0]=Math.random()*4294967296;a[1]=Math.random()*4294967296}return(a[0].toString(36)+a[1].toString(36)).slice(0,10).padEnd(10,'0')},
 tag:id=>{let h=2166136261;for(const c of String(id))h=Math.imul(h^c.charCodeAt(0),16777619);return String(1000+(h>>>0)%9000)},
 // ---- where each account keeps its things ---- the first account stays exactly where progress always was
 key(s=this.cur){return s==='s1'?'storm-save':'storm-save-'+s},store(s=this.cur){return s==='s1'?'main':'main-'+s},doc(s=this.cur){return s==='s1'?'progress':'progress-'+s},
 me(){return this.list.find(a=>a.s===this.cur)},all(){return this.list.filter(a=>!a.gone)},
 load(){let o=null;try{o=JSON.parse(localStorage.getItem(this.LIST))}catch(e){}
  if(o&&Array.isArray(o.list))this.list=o.list.filter(a=>a&&typeof a.s==='string'&&/^(s1|x[a-z0-9]{4,12})$/.test(a.s)&&typeof a.id==='string');
  if(!this.list.some(a=>a.s==='s1'))this.list.unshift({s:'s1',id:this.fresh(),name:SAVE.name,made:Date.now(),at:0});
  this.cur=o&&this.all().some(a=>a.s===o.cur)?o.cur:this.all()[0]?.s||'s1';if(!this.me()||this.me().gone){const m=this.list.find(a=>a.s==='s1');delete m.gone;this.cur='s1'}
  if(this.cur!=='s1'){this.blank()}this.keep()},
 keep(){try{localStorage.setItem(this.LIST,JSON.stringify({cur:this.cur,list:this.list}))}catch(e){}},
 blank(){for(const k of Saver.PROGRESS)SAVE[k]=JSON.parse(JSON.stringify(DEFAULTS[k]));SAVE.coins=0;SAVE.tokens=0;SAVE.xp=0;SAVE.progAt=0;SAVE.savedAt=0},
 // Controls and graphics belong to the device, so every account shares them.
 settings(){if(this.cur==='s1')return;try{const o=JSON.parse(localStorage.getItem('storm-save'))||{};for(const k in SAVE)if(!Saver.PROGRESS.includes(k)&&k!=='progAt'&&k!=='savedAt')o[k]=SAVE[k];localStorage.setItem('storm-save',JSON.stringify(o))}catch(e){}},
 touch(){const a=this.me();if(a&&a.name!==SAVE.name){a.name=SAVE.name;a.at=Date.now();this.keep();return true}return false},
 raw(s){try{return localStorage.getItem(this.key(s))}catch(e){return null}},
 // ---- changing account ----
 async to(s,made){if(this.busy||App.running||s===this.cur||!this.all().some(a=>a.s===s))return false;this.busy=true;
  try{// An account made on another device has to be fetched first; without it we stay where we are.
   if(!made&&!Saver.parse(this.raw(s))&&!Saver.parse(await Saver.get(this.store(s)))){let ok=false;if(Saver.cloud)try{const snap=await Promise.race([Saver.cloud.doc(this.doc(s)).get(),new Promise(r=>setTimeout(r,8000))]);ok=!!snap&&(snap.exists||!snap.metadata?.fromCache)}catch(e){}if(!ok){Lobby.toast('Could not reach that account. Try again when you are online.');return false}}
   Saver.write();await Promise.race([Saver.push(),new Promise(r=>setTimeout(r,2500))]);clearTimeout(Saver.timer);this.cur=s;this.keep();this.blank();Saver.last='';const o=Saver.parse(this.raw(s))||Saver.parse(await Saver.get(this.store()));if(o)Saver.merge({...o,progAt:Math.max(1,o.progAt||0)});else{SAVE.name=this.me().name;SAVE.progAt=1}
   Saver.last=Saver.sig();Saver.cloudOk=false;Saver.write();if(Saver.cloud)await Promise.race([Saver.push(),new Promise(r=>setTimeout(r,4000))]);
   if(!OUTFITS[SAVE.outfit])SAVE.outfit='ranger';if(!PICKAXES[SAVE.pickaxe])SAVE.pickaxe='pickaxe';SAVE.rankUp=0;Shop.sure=false;Shop.wear(SAVE.outfit);App.apply();Lobby.refresh();return true}
  finally{this.busy=false}},
 async create(name,avatar){name=this.clean(name);if(name.length<3||this.all().length>=this.MAX)return false;const s='x'+this.fresh();this.list.push({s,id:this.fresh(),name,made:Date.now(),at:Date.now()});this.keep();if(!await this.to(s,true)){this.list=this.list.filter(a=>a.s!==s);this.keep();return false}SAVE.name=name;SAVE.avatar=avatar||'';store();this.sync();return true},
 async remove(s){const a=this.list.find(a=>a.s===s);if(!a||s===this.cur||this.all().length<2)return false;a.gone=true;a.at=Date.now();this.keep();try{localStorage.removeItem(this.key(s));localStorage.removeItem(this.key(s)+'-backup')}catch(e){}Saver.put(this.store(s),'');this.settings();
  if(Saver.cloud)try{await Saver.cloud.doc(this.doc(s)).delete()}catch(e){}await this.sync();return true},
 // ---- the same list on every device, and a public card for friends ----
 async sync(){if(!Saver.cloud||this.syncing)return;this.syncing=true;
  try{const d=Saver.cloud.doc('accounts'),snap=await d.get();if(snap.metadata?.fromCache)return;const theirs=snap.exists&&Array.isArray(snap.data().list)?snap.data().list:[],before=JSON.stringify(theirs);let dead=false;
   for(const t of theirs){if(!t||typeof t.s!=='string'||!/^(s1|x[a-z0-9]{4,12})$/.test(t.s)||typeof t.id!=='string')continue;const m=this.list.find(a=>a.s===t.s);if(!m){this.list.push({...t});continue}if((+t.made||0)<m.made){m.id=t.id;m.made=+t.made||m.made}if((+t.at||0)>(m.at||0)){m.name=t.name;m.at=+t.at;if(t.gone){if(t.s!==this.cur)m.gone=true;else if(!SAVE.played&&!SAVE.coins&&!SAVE.owned.length)dead=true;else m.at=Date.now()}}if(t.asked)m.asked=true}
   // This device woke up in an account that was deleted elsewhere: move to one that still exists.
   if(dead){const next=this.all().find(a=>a.s!==this.cur);if(next&&!App.running){const old=this.me();if(await this.to(next.s))old.gone=true}}
   this.keep();if(JSON.stringify(this.list)!==before)await d.set({list:this.list});await this.publish()}catch(e){}finally{this.syncing=false}},
 card(){const a=this.me(),r=Rank.info(),runs=Object.values(SAVE.runs||{});return{i:a.id,n:this.clean(SAVE.name)||'Player',o:this.avatar(),l:r.level,w:SAVE.wins,k:SAVE.kos,p:SAVE.played,b:SAVE.best||0,r:runs.length,t:this.times(SAVE.runs),m:a.made,at:Date.now(),d:this.badges().filter(b=>b.got).map(b=>b.id)}},
 // Best Deathrun times, course by course, checked the same way for you and for others.
 times(o){const t={};if(o&&typeof o==='object')for(const k of Object.keys(o).slice(0,60)){const v=+(o[k]?.time??o[k]);if(/^(easy|normal|hard)-(?:[1-9]0|100)$/.test(k)&&v>1&&v<1e5)t[k]=Math.round(v*100)/100}return t},
 avatar(){return OUTFITS[SAVE.avatar]&&Shop.owns('outfit',SAVE.avatar)?SAVE.avatar:SAVE.outfit},
 // Whatever comes from outside is checked field by field before it is shown or kept.
 safe(c){if(!c||typeof c!=='object'||typeof c.i!=='string'||!/^[a-z0-9]{6,14}$/.test(c.i))return null;const n=(v,max=1e7)=>Number.isFinite(+v)?clamp(Math.round(+v),0,max):0;return{i:c.i,n:this.clean(c.n)||'Player',o:OUTFITS[c.o]?c.o:'ranger',l:Math.max(1,n(c.l,9999)),w:n(c.w),k:n(c.k),p:n(c.p),b:n(c.b,99),r:n(c.r,999),t:this.times(c.t),m:n(c.m,1e14),at:n(c.at,1e14),d:Array.isArray(c.d)?c.d.filter(x=>BADGES[x]):[]}},
 async publish(){if(!this.db||!this.uid||this.live===false)return;const c=this.card(),sig=JSON.stringify({...c,at:0})+this.friends().map(f=>f.i)+[...this.seen.values()].map(q=>q.i+q.n+q.f);if(sig===this.sent)return;
  try{const d=this.db.doc('players/'+this.uid),snap=await d.get();if(snap.metadata?.fromCache)return;const cards={...(snap.exists&&snap.data().cards||{})};for(const k in cards)if(!this.all().some(a=>a.id===k))delete cards[k];cards[c.i]={...c,f:this.friends().map(f=>f.i).slice(0,60)};await d.set({cards,met:this.met(snap.exists&&snap.data().met)});this.sent=sig;this.live=true}catch(e){this.live=false}},
 async connected(db,uid){this.db=db;this.uid=uid;await this.sync();await this.look();if(!App.running)Lobby.refresh();Account.greet();this.clash()},
 // Read everyone's public cards once in a while, and bring friends up to date.
 async look(now){if(!this.db||!now&&Date.now()-(this.looked||0)<20000)return;try{const snap=await this.db.collection('players').limit(500).get();this.looked=Date.now();this.cards.clear();for(const d of snap.docs){const o=d.data();if(!o||typeof o.cards!=='object')continue;for(const k in o.cards){const c=this.safe(o.cards[k]);if(c&&c.i===k){c.f=Array.isArray(o.cards[k].f)?o.cards[k].f.filter(x=>typeof x==='string'):[];c.own=d.id===this.uid;c.saved=true;this.cards.set(c.i,c)}}}
   for(const d of snap.docs)for(const q of Array.isArray(d.data()?.met)?d.data().met.slice(0,60):[]){const c=this.safe(q);if(!c||this.list.some(a=>a.id===c.i))continue;const was=this.cards.get(c.i);if(was&&(was.saved||was.at>=c.at))continue;c.f=Array.isArray(q.f)?q.f.filter(x=>typeof x==='string'):[];this.cards.set(c.i,c)}
   for(const c of this.seen.values())if(!(this.cards.get(c.i)?.at>c.at))this.cards.set(c.i,c);
   let ch=false;for(const f of this.friends()){const c=this.cards.get(f.i);if(c&&c.at>f.at){const{f:_,own:__,...rest}=c;Object.assign(f,rest);ch=true}}if(ch)store()}catch(e){}},
 // Someone who has the game open right now shows their profile directly. This also works for people who cannot save anything online.
 seen:new Map(),
 meet(q,at=Date.now()){const c=this.safe({...q,at});if(!c||typeof q.n!=='string'||this.list.some(a=>a.id===c.i))return;c.f=Array.isArray(q.f)?q.f.filter(x=>typeof x==='string').slice(0,60):[];if(this.cards.get(c.i)?.saved)c.saved=true;this.seen.set(c.i,c);this.cards.set(c.i,c);clearTimeout(this.soon);this.soon=setTimeout(()=>this.publish(),2500);
  const f=SAVE.friends?.find(f=>f.i===c.i&&!f.gone),me=this.me()?.id;let ch=false;if(f){const{f:_,...rest}=c;Object.assign(f,rest);ch=true}
  // Remember a request, so it is still there after they close the game.
  if(c.f.includes(me)){if(f){if(!f.back){f.back=true;f.yes=Date.now();if(!App.running)Lobby.toast(c.n+' accepted your friend request')}}else if(!SAVE.friends?.some(x=>x.i===c.i)){if(!App.running&&!SAVE.asks?.some(x=>x.i===c.i))Lobby.toast(c.n+' sent you a friend request');SAVE.asks=(SAVE.asks||[]).filter(x=>x.i!==c.i);const{f:_,...rest}=c;SAVE.asks.push(rest);SAVE.asks=SAVE.asks.slice(-20);ch=true}}
  if(ch){store();if(!App.running){Lobby.refresh();Account.fresh()}}},
 // ---- finding people by name ---- everyone whose profile is saved online, playing right now or not
 plain:t=>String(t).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim(),
 search(text){const[,n,tag]=/^(.*?)\s*(?:#\s*(\d{0,4}))?$/.exec(this.plain(text))||[];if(!n||n.length<2)return[];const mine=this.me()?.id,rank=c=>{const p=this.plain(c.n);return p===n?0:p.startsWith(n)?1:2};
  return[...this.cards.values()].filter(c=>!c.own&&c.i!==mine&&this.plain(c.n).includes(n)&&(!tag||this.tag(c.i).startsWith(tag))).sort((a,b)=>rank(a)-rank(b)||b.at-a.at).slice(0,8)},
 // The developer's account. The name alone unlocks nothing: anyone can type a name, so Shop.open also needs DEV.
 dev(){return this.plain(SAVE.name)==='invaderdudedev'},
 // One name, one player. Capitals, accents and extra spaces do not make a name different.
 owner(name,id=this.me()?.id){const n=this.plain(this.clean(name));if(this.list.some(a=>!a.gone&&a.id!==id&&this.plain(a.name||'')===n))return{own:true};return[...this.cards.values()].find(c=>c.i!==id&&!this.list.some(a=>a.id===c.i)&&this.plain(c.n)===n)||null},
 async free(name,id){const n=this.plain(this.clean(name));if(n==='player')return'Pick a name of your own.';if(this.db)await Promise.race([this.look(true),new Promise(r=>setTimeout(r,5000))]);const o=this.owner(name,id);return!o?'':o.own?'You already use that name on another account.':'That name is taken. Try another one.'},
 // Two people picked the same name while one was offline: whoever had it first keeps it, the other picks again.
 clash(){const a=this.me(),o=a&&SAVE.name!=='Player'&&this.owner(SAVE.name,a.id);if(!o||o.own||App.running||!$('dialog').hidden||!$('device').hidden)return;if((o.m||0)<a.made||(o.m||0)===a.made&&o.i<a.id){const was=SAVE.name;Lobby.rename();Lobby.toast('Another player had the name '+was+' first. Pick a new one.')}},
 // People who may only view the game cannot save a profile. Whoever met them keeps a copy next to their own, so they can still be found later.
 met(old){const l=new Map();for(const c of Array.isArray(old)?old:[]){const s=this.safe(c);if(s)l.set(s.i,{...s,f:Array.isArray(c.f)?c.f.filter(x=>typeof x==='string').slice(0,30):[]})}for(const c of this.seen.values()){const own=this.cards.get(c.i);if(own?.saved)l.delete(c.i);else l.set(c.i,{...c,f:c.f.slice(0,30)})}return[...l.values()].sort((a,b)=>b.at-a.at).slice(0,60)},
 // ---- friends ----
 friends(){if(!Array.isArray(SAVE.friends))SAVE.friends=[];return SAVE.friends.filter(f=>!f.gone)},
 asking(){this.friends();const mine=new Set(SAVE.friends.map(f=>f.i)),id=this.me()?.id,all=new Map((SAVE.asks||[]).map(c=>[c.i,this.safe(c)]).filter(x=>x[1]));for(const c of this.cards.values())if(c.f.includes(id))all.set(c.i,c);return[...all.values()].filter(c=>!mine.has(c.i)&&c.i!==id)},
 // Did they add you too?
 mutual(f){return!!(f.back||this.cards.get(f.i)?.f.includes(this.me()?.id))},
 befriend(c){c=this.safe(c);if(!c)return'That friend code is not complete. Ask for it again and paste the whole thing.';if(c.i===this.me().id)return'That is your own code. Send it to a friend instead.';this.friends();const old=SAVE.friends.find(f=>f.i===c.i);if(old&&!old.gone){if(c.at>old.at)Object.assign(old,c);store();return c.n+' is already your friend. Stats updated.'}
  if(this.friends().length>=50)return'Your friends list is full (50).';if(old)SAVE.friends.splice(SAVE.friends.indexOf(old),1);SAVE.friends.push({...c,on:Date.now(),...(this.asking().some(x=>x.i===c.i)?{back:true}:{})});if(SAVE.asks)SAVE.asks=SAVE.asks.filter(x=>x.i!==c.i);store();this.publish();Online.hello();return''},
 unfriend(i){const f=SAVE.friends.find(f=>f.i===i);if(f){for(const k in f)if(k!=='i')delete f[k];f.gone=true;f.on=Date.now();store();this.publish();Online.hello()}},
 // A request turned down is remembered, so it does not come back every day.
 decline(i){SAVE.friends.push({i});this.unfriend(i);SAVE.asks=(SAVE.asks||[]).filter(x=>x.i!==i);store()},
 // Everything on the Notifications tab: who wants to be friends, who said yes this week, and friends you can play with now.
 news(){const f=this.friends();return{asks:this.asking(),yes:f.filter(f=>Date.now()-(f.yes||0)<6048e5),play:Online.crew?[]:f.filter(f=>Online.near.get(f.i)?.c)}},
 count(){const n=this.news();return n.asks.length+n.play.length},
 code(){const b=btoa(unescape(encodeURIComponent(JSON.stringify(this.card()))));return'FRIEND-'+Saver.sum(b)+'-'+b},
 read(text){const t=String(text).trim(),m=/FRIEND-([a-z0-9]+)-([A-Za-z0-9+/=]+)/.exec(t.replace(/\s+/g,''));if(m){if(Saver.sum(m[2])!==m[1])return null;try{return JSON.parse(decodeURIComponent(escape(atob(m[2]))))}catch(e){return null}}
  const q=/^(.+?)\s*#\s*(\d{4})$/.exec(t);if(q){const n=this.clean(q[1]).toLowerCase();return[...this.cards.values()].find(c=>c.n.toLowerCase()===n&&this.tag(c.i)===q[2])||null}return null},
 badges(){const s=SAVE,l=Rank.info().level,runs=Object.keys(s.runs||{}).length;return Object.entries(BADGES).map(([id,[n,t,f]])=>({id,n,t,got:!!f(s,l,runs)}))}
};
const BADGES={win:['First win','Win a match',s=>s.wins>0],five:['Champion','Win 5 matches',s=>s.wins>=5],ko10:['Sharp','Get 10 eliminations',s=>s.kos>=10],ko100:['Feared','Get 100 eliminations',s=>s.kos>=100],vet:['Veteran','Play 25 matches',s=>s.played>=25],lv10:['Level 10','Reach level 10',(s,l)=>l>=10],run:['Runner','Finish a Deathrun course',(s,l,r)=>r>0],rich:['Collector','Own 10 outfits and emotes',s=>s.owned.length>=10]};
// ---------------------------------------------------------------- the pages
const Account={
 tab:'Profile',el:(t,x,c)=>UI.el(t,x??'',c||''),
 open(tab){if(tab)this.tab=tab;Lobby.go('more');this.draw();if(Accounts.db)Accounts.look().then(()=>{if(!$('page').hidden&&$('ptitle').textContent==='Account'&&!$('page').contains(document.activeElement?.matches?.('input')?document.activeElement:null))this.draw()})},
 draw(){const el=this.el,tabs=el('div','','seg acctabs'),n=Accounts.count();for(const t of['Profile','Friends','Notifications','Accounts']){const b=el('button',t);if(t==='Notifications'&&n)b.append(el('i',String(n),'count'));b.setAttribute('aria-pressed',t===this.tab);b.onclick=()=>{Sound.click();this.tab=t;this.draw()};tabs.append(b)}
  UI.sheet('Account',[tabs,...this[this.tab]()])},
 pic(o,cls='avatar'){const i=this.el('img','',cls);i.alt='';i.src=Shop.thumb(OUTFITS[o]?o:'ranger');return i},
 btn(t,f,cls=''){const b=this.el('button',t,cls);b.onclick=()=>{Sound.click();f(b)};return b},
 when:t=>{const d=Math.floor((Date.now()-t)/864e5);return!t?'':d<1?'today':d<2?'yesterday':d<30?d+' days ago':new Date(t).toLocaleDateString()},
 nums(list,c0){const g=this.el('div','','stats '+c0);for(const[t,v]of list){const c=this.el('div');c.append(this.el('b',String(v)),this.el('span',t));g.append(c)}return g},
 name(c,sub){const d=this.el('div','','whois'),b=this.el('b',c.n);b.append(this.el('i','#'+Accounts.tag(c.i)));d.append(b,this.el('span',sub));return d},
 Profile(){const el=this.el,a=Accounts,c=a.card(),r=Rank.info(),hero=el('div','','rank acc'),bar=el('i'),u=el('u'),lv=el('span','','lv'),who=this.name(c,r.into.toLocaleString()+' / '+r.need.toLocaleString()+' XP to level '+(r.level+1));u.style.width=r.into/r.need*100+'%';bar.append(u);who.append(bar);lv.append(el('b',String(r.level)));hero.append(this.pic(c.o),who,lv);
  const signed=Saver.cloudOk,line=el('p',(signed?'● Signed in with Claude. This account is saved online.':'○ Saved on this device only.')+' Playing since '+new Date(a.me().made).toLocaleDateString()+'.','note'+(signed?' ok':'')),row=el('div','','row');row.append(this.btn('Change name',()=>Lobby.rename()),this.btn('Change picture',()=>this.picture()),this.btn('Account code',()=>{Lobby.go('settings');Settings.open('Save')}));
  const bs=el('div','','badges');for(const b of a.badges()){const d=el('div','',b.got?'got':'');d.append(el('b',b.n),el('span',b.got?'Earned':b.t));bs.append(d)}
  return[hero,line,row,this.nums([['Matches',c.p],['Wins',c.w],['Win rate',c.p?Math.round(c.w/c.p*100)+'%':'—'],['Eliminations',c.k],['KOs per match',c.p?(c.k/c.p).toFixed(1):'—'],['Best place',c.b?'#'+c.b:'—']],'six'),el('b','Badges','acch'),bs]},
 picture(){const el=this.el,box=el('div','','box wide'),g=el('div','','crew'),row=el('div','','acts');for(const id of Object.keys(OUTFITS).filter(id=>!OUTFITS[id].npc&&Shop.owns('outfit',id))){const b=el('button','',Accounts.avatar()===id?'on':''),img=el('img');img.alt='';Lobby.thumb(img,'outfit',id);b.append(img,el('b',OUTFITS[id].n));b.onclick=()=>{SAVE.avatar=id;store();Accounts.publish();Lobby.closeOver();this.draw();Lobby.refresh()};g.append(b)}
  row.append(this.btn('Close',()=>Lobby.closeOver(),'ghost'));box.append(el('h2','Profile picture'),el('p','Pick any outfit you own.','note'),g,row);$('dialog').replaceChildren(box);$('dialog').hidden=false},
 // Drawn again when something changes, unless you are in the middle of typing.
 fresh(){if(!App.running&&!$('page').hidden&&$('ptitle').textContent==='Account'&&/^(Friends|Notifications)$/.test(this.tab)&&!/INPUT/.test(document.activeElement?.tagName))this.draw()},
 Notifications(){const el=this.el,a=Accounts,{asks,yes,play}=a.news(),out=[],row=(c,sub,...b)=>{const d=el('div','','pal'+(b.length?' ask':''));d.append(this.pic(c.o),this.name(c,sub),...b);return d};
  if(asks.length)out.push(el('b','Friend requests ('+asks.length+')','acch'),...asks.map(c=>row(c,'Level '+c.l+' · wants to be your friend',this.btn('Decline',()=>{a.decline(c.i);this.draw();Lobby.refresh()},'ghost'),this.btn('Accept',()=>{const bad=a.befriend(c);Lobby.toast(bad||'You and '+c.n+' are friends');this.draw();Lobby.refresh()},'go'))));
  if(play.length)out.push(el('b','Play now','acch'),...play.map(f=>row(f,'is hosting a party',this.btn('Join party',()=>{Lobby.go('play');Online.ask(Online.near.get(f.i)?.c||'')},'go'))));
  if(yes.length)out.push(el('b','Accepted','acch'),...yes.map(f=>row(f,'accepted your friend request '+this.when(f.yes))));
  if(!out.length)out.push(el('p','Nothing new. Friend requests and parties you can join show up here.','note'),this.btn('Add a friend',()=>{this.tab='Friends';this.draw()},'go'));return out},
 Friends(){const el=this.el,a=Accounts,out=[],list=a.friends().sort((x,y)=>y.at-x.at),box=el('input','','code'),msg=el('p','','note'),row=el('div','','row'),share=el('div','','row');msg.setAttribute('aria-live','polite');box.type='text';box.autocomplete='off';box.placeholder=a.db?'Search a name, or paste a friend code':'Name #1234, or a friend code';box.setAttribute('aria-label',a.db?'Search players by name, or friend code':'Friend code');box.spellcheck=false;box.autocapitalize='off';const found=el('div','','found');
  const show=()=>{const t=box.value,hits=a.db&&!/FRIEND-/.test(t)?a.search(t):[],mine=new Set(a.friends().map(f=>f.i));found.replaceChildren(...hits.map(c=>{const d=el('div','','pal');d.append(this.pic(c.o),this.name(c,'Level '+c.l+' · '+(Online.near.has(c.i)?'online now':'seen '+this.when(c.at))),mine.has(c.i)?el('span','Friend','isf'):this.btn('Add',()=>{const bad=a.befriend(c);if(bad){msg.textContent=bad;return}Sound.tone(780,.2,.15*SAVE.uiVol/100);Lobby.toast(a.mutual(a.friends().find(f=>f.i===c.i))?'You and '+c.n+' are friends':'Request sent to '+c.n);this.draw()},'go'));return d}));
   msg.textContent=!a.db||/FRIEND-/.test(t)||a.plain(t).length<2||hits.length?'':'No player found with that name yet.'};
  box.oninput=()=>{show();if(a.db&&a.plain(box.value).length>1)a.look().then(()=>{if(box.isConnected)show()})};
  const add=async()=>{if(!box.value.trim()||this.busy)return;let c=a.read(box.value);if(!c&&/#\s*\d{4}\s*$/.test(box.value)){this.busy=true;msg.textContent='Looking for them…';try{await Promise.race([Promise.all([a.look(true),Online.room?.find?.(box.value)]),new Promise(r=>setTimeout(r,9000))])}finally{this.busy=false}c=a.read(box.value)}const bad=c?a.befriend(c):/#\s*\d{4}\s*$/.test(box.value)?'No player with that name and number yet. They need to open the game once, or you can paste their friend code.':a.db&&!/FRIEND/i.test(box.value)?(found.childElementCount?'Tap Add next to the player you mean.':'No player found with that name yet.'):'That friend code is not complete. Ask for it again and paste the whole thing.';if(bad){msg.textContent=bad;return}Sound.tone(780,.2,.15*SAVE.uiVol/100);const n=a.safe(c).n,f=a.friends().find(f=>f.i===a.safe(c).i);Lobby.toast(f&&a.mutual(f)?'You and '+n+' are friends':'Request sent to '+n);this.draw()};
  box.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter')add()};row.append(box,this.btn('Paste',()=>Clip.paste(box,msg)),this.btn('Add friend',add,'go'));
  const mine=el('input','','code');mine.type='text';mine.readOnly=true;mine.value=a.code();mine.setAttribute('aria-label','Your friend code');mine.onfocus=()=>mine.select();const cm=el('p',(a.db?'':'Friends can also find you as '+a.clean(SAVE.name)+' #'+a.tag(a.me().id)+'. ')+'Safe to share. It only shows your name, picture, level and stats.','note ok');
  share.append(mine,this.btn('Copy',()=>{mine.value=a.code();Clip.copy(mine.value,mine).then(ok=>cm.textContent=ok?'Copied. Send it to your friend.':'Hold the code, then tap Copy.')}));
  out.push(el('b','Add a friend','acch'),row,found,msg,...(a.db&&a.live===false?[el('p','You can only view this game, so your profile cannot be saved online. People can find you once they have been online with you. Ask the owner for Contributor access to be found by everyone.','note')]:[]),el('b','Your friend code','acch'),share,cm,el('b','Friends'+(list.length?' ('+list.length+')':''),'acch'));
  if(!list.length)out.push(el('p','No friends yet. Type a friend’s name with the number behind it, or paste their friend code. They get a request and accept it.','note'));
  for(const f of list){const d=el('div','','pal'),open=this.open1===f.i;d.append(this.pic(f.o),this.name(f,'Level '+f.l+' · '+f.w+' wins · '+(Online.near.has(f.i)?'online now':'seen '+this.when(f.at))+(a.mutual(f)?'':' · request sent')),...(Online.near.get(f.i)?.c&&!Online.crew?[this.btn('Join party',()=>{Lobby.go('play');Online.ask(Online.near.get(f.i)?.c||'')},'go')]:[]),this.btn(open?'Close':'Compare',()=>{this.open1=open?null:f.i;this.draw()}));out.push(d);if(open)out.push(this.versus(f))}
  if(list.length)out.push(el('p','Stats update by themselves when your friend plays.','note'));return out},
 versus(f){const el=this.el,me=Accounts.card(),t=el('div','','versus'),rows=[['Level',me.l,f.l],['Wins',me.w,f.w],['Eliminations',me.k,f.k],['Matches',me.p,f.p],['KOs per match',me.p?me.k/me.p:0,f.p?f.k/f.p:0],['Best place',me.b,f.b,true],['Badges',me.d.length,f.d.length]];t.append(el('b','You'),el('span',''),el('b',f.n));
  for(const[n,x,y,low]of rows){const show=v=>low?v?'#'+v:'—':Number.isInteger(v)?v.toLocaleString():v.toFixed(1),win=(p,q)=>low?p&&(!q||p<q):p>q;t.append(el('b',show(x),win(x,y)?'up':''),el('span',n),el('b',show(y),win(y,x)?'up':''))}
  const sure=this.sure===f.i,b=this.btn(sure?'Tap again to remove':'Remove friend',()=>{if(!sure){this.sure=f.i;this.draw();return}this.sure=null;this.open1=null;Accounts.unfriend(f.i);this.draw()},'danger');t.append(b);return t},
 Accounts(){const el=this.el,a=Accounts,out=[],list=a.all();out.push(el('p','Each account has its own coins, outfits, levels, quests and friends. Settings and Creative maps are shared.','note'));
  for(const x of list){const on=x.s===a.cur,d=el('div','','pal'+(on?' on':'')),n={n:on?SAVE.name:x.name||'Player',i:x.id};let o='ranger';if(on)o=a.avatar();else{const s=Saver.parse((()=>{try{return localStorage.getItem(a.key(x.s))}catch(e){return null}})());o=s&&(OUTFITS[s.avatar]?s.avatar:s.outfit)||'ranger'}
   d.append(this.pic(o),this.name(n,on?'Playing now':'Made '+new Date(x.made).toLocaleDateString()));if(!on){d.append(this.btn('Switch',async b=>{b.disabled=true;b.textContent='Switching';if(await a.to(x.s)){Lobby.toast('Playing as '+SAVE.name);this.tab='Profile'}this.draw()},'go'));const sure=this.sure===x.s;d.append(this.btn(sure?'Delete for good':'Delete',async b=>{if(!sure){this.sure=x.s;this.draw();return}b.disabled=true;this.sure=null;await a.remove(x.s);Lobby.toast('Account deleted');this.draw()},'danger'))}out.push(d);
   if(!on&&this.sure===x.s)out.push(el('p','Deleting '+(x.name||'this account')+' removes its coins, outfits and progress everywhere. It cannot be undone.','note warn'))}
  if(list.length<a.MAX)out.push(this.btn('+ New account',()=>this.make(false),'claimall'));else out.push(el('p','You have the most accounts possible ('+a.MAX+').','note'));return out},
 // First visit, or a new account: just a name and a picture.
 make(first){const el=this.el,box=el('div','','box'),f=el('input'),msg=el('p','','note'),row=el('div','','acts');Lobby.closeOver();f.type='text';f.maxLength=16;f.autocomplete='off';f.spellcheck=false;f.placeholder='Username';f.setAttribute('aria-label','Username');f.value=first&&SAVE.name!=='Player'?SAVE.name:'';msg.setAttribute('aria-live','polite');
  const done=async()=>{const n=Accounts.clean(f.value);if(n.length<3){msg.textContent='Use at least 3 letters or numbers.';f.focus();return}ok.disabled=true;msg.textContent=Accounts.db?'Checking the name…':'';const no=await Accounts.free(n,first?undefined:'');if(no){msg.textContent=no;ok.disabled=false;f.focus();return}msg.textContent='';if(first){SAVE.name=n;Accounts.me().asked=true;Accounts.touch();store();Accounts.keep();Accounts.sync()}else if(!await Accounts.create(n)){msg.textContent='That did not work. Try again in a moment.';ok.disabled=false;return}
    Lobby.closeOver();Lobby.refresh();Lobby.toast('Welcome, '+n+' #'+Accounts.tag(Accounts.me().id));if(!first){this.tab='Profile';this.draw()}},ok=this.btn(first?'Create account':'Create',done,'buy go');
  f.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter')done();if(e.key==='Escape')Lobby.closeOver()};
  row.append(this.btn(first?'Not now':'Cancel',()=>{if(first){Accounts.me().asked=true;Accounts.keep()}Lobby.closeOver()},'ghost'),ok);
  box.append(el('h2',first?'Create your account':'New account'),el('p',first?'Pick a username. You keep everything you already have, and there is no password'+(window.claude?.use?': Claude signs you in.':'.'):'It starts fresh, with its own coins, outfits and levels.','note'),f,msg,row);$('dialog').replaceChildren(box);$('dialog').hidden=false;f.focus({preventScroll:true})},
 greet(){const a=Accounts.me();if(a&&!a.asked&&!App.running&&$('device').hidden&&$('dialog').hidden){if(SAVE.name!=='Player'){a.asked=true;Accounts.keep();return}this.make(true)}}
};
// ---- hooks ----
{const rename=Lobby.rename;Lobby.rename=function(){rename.call(this);const f=$('dialog').querySelector('input'),go=$('dialog').querySelector('.go');if(!f||!go)return;const old=go.onclick;go.onclick=async e=>{const n=Accounts.clean(f.value);if(n.length<3){Lobby.toast('Use at least 3 letters or numbers');return}go.disabled=true;let no='';try{no=n===SAVE.name&&!Accounts.owner(n)?'':await Accounts.free(n)}finally{go.disabled=false}if(no){Lobby.toast(no);f.focus();return}if(!go.isConnected)return;f.value=n;old?.call(go,e);Accounts.touch();Accounts.sync();if(!$('page').hidden&&$('ptitle').textContent==='Account')Account.draw()};f.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter')go.onclick(e);if(e.key==='Escape')this.closeOver()}};
 const page=Lobby.page;Lobby.page=function(n){if(n==='Account')Account.open();else page.call(this,n)};
 const notes=Lobby.notes;Lobby.notes=function(){const n=notes.call(this);for(const c of Accounts.asking().slice(0,3))n.unshift(['friend'+c.i,c.n+' sent you a friend request','Tap to accept or decline',()=>Account.open('Notifications')]);return n};
 const more=Lobby.more;Lobby.more=function(){more.call(this);if($('drop').hidden)return;const b=UI.el('button');const n=Accounts.count();b.append(UI.el('b','Account and friends'));if(n)b.append(UI.el('i',String(n),'count'));b.onclick=()=>{Sound.click();Account.open()};$('drop').prepend(b)};
 const bind=Lobby.bind;Lobby.bind=function(){bind.call(this);$('nametag').onclick=()=>{Sound.start();Sound.click();Account.open('Profile')};$('nametag').setAttribute('aria-label','Open your account')};
 const set=PC.set;PC.set=function(d){set.call(this,d);setTimeout(()=>{if(!window.claude?.use||Accounts.uid)Account.greet()},350);setTimeout(()=>Account.greet(),9000)}}
