'use strict';
// Saving. Progress lives in several places at once, and the newest copy wins when the game opens:
// the browser's storage, a second browser database, and (when played inside Claude) the player's own private account storage.
// Save codes move progress between versions of the game or to another device.
const Saver={
 // Each account has its own place; the first one is where progress has always been.
 get KEY(){return Accounts.key()},PROGRESS:['friends','asks','avatar','coins','tokens','pend','owned','styles','played','wins','kos','best','history','outfit','emote','pickaxe','skin','seenUpdate','run','runs','xp','quests','party','name','owner'],
 idb:null,cloud:null,cloudOk:false,busy:false,again:false,timer:0,last:'',at:0,fresh:false,note:'',
 sig(){return JSON.stringify([SAVE.coins,SAVE.tokens,SAVE.pend,SAVE.owned,SAVE.styles,SAVE.played,SAVE.wins,SAVE.kos,SAVE.history.length,SAVE.outfit,SAVE.emote,SAVE.pickaxe,SAVE.skin,SAVE.runs,SAVE.xp,SAVE.quests,SAVE.party,SAVE.name,SAVE.friends,SAVE.asks,SAVE.avatar,SAVE.owner])},
 // Bring a copy found elsewhere into the live save. Nothing earned or bought is ever thrown away.
 merge(o,settings){if(!o||typeof o!=='object'||!Array.isArray(o.owned))return false;const mine=SAVE.progAt||0,theirs=+o.progAt||0,newer=theirs>mine,before=this.sig(),num=v=>Number.isFinite(+v)?Math.max(0,+v):0;
  if(newer)for(const k of['coins','tokens','pend'])if(o[k]!==undefined)SAVE[k]=num(o[k]);
  if(typeof o.owner==='string'&&o.owner&&o.owner.length<40)SAVE.owner=o.owner;
  for(const id of o.owned)if(typeof id==='string'&&id.length<40&&!SAVE.owned.includes(id))SAVE.owned.push(id);
  for(const k of['played','wins','kos','seenUpdate','xp'])SAVE[k]=Math.max(num(SAVE[k]),num(o[k]));
  const best=[num(SAVE.best),num(o.best)].filter(Boolean);SAVE.best=best.length?Math.min(...best):0;
  if(Array.isArray(o.history)){const seen=new Set(SAVE.history.map(h=>h.date));for(const h of o.history)if(h&&h.date&&!seen.has(h.date))SAVE.history.push({mode:String(h.mode),team:clamp(num(h.team)||1,1,4),place:num(h.place),kos:num(h.kos),time:num(h.time),date:num(h.date)});SAVE.history.sort((a,b)=>b.date-a.date);SAVE.history.length=Math.min(SAVE.history.length,15)}
  if(o.runs&&typeof o.runs==='object')for(const k in o.runs){const a=o.runs[k],b=SAVE.runs[k];if(!/^(easy|normal|hard)-\d+$/.test(k)||!(+a?.time>0))continue;const least=Math.min(num(a.least??a.deaths),b?b.least??b.deaths:1e9);SAVE.runs[k]={...(!b||+a.time<b.time?{time:+a.time,deaths:num(a.deaths),date:num(a.date)}:b),least}}
  // Friends from both copies are kept; the latest change to each one counts.
  if(Array.isArray(o.asks)){const l=new Map((SAVE.asks||[]).map(c=>[c.i,c]));for(const q of o.asks.slice(0,20)){const c=Accounts.safe(q);if(c&&!(l.get(c.i)?.at>=c.at))l.set(c.i,c)}SAVE.asks=[...l.values()].slice(-20)}
  if(Array.isArray(o.friends)){if(!Array.isArray(SAVE.friends))SAVE.friends=[];for(const f of o.friends.slice(0,120)){const gone=f&&f.gone&&/^[a-z0-9]{6,14}$/.test(f.i),c=gone?{i:f.i,gone:true}:Accounts.safe(f);if(!c)continue;if(!gone&&f.back)c.back=true;c.on=num(f.on);const i=SAVE.friends.findIndex(x=>x.i===c.i),m=SAVE.friends[i];if(!m)SAVE.friends.push(c);else if(c.on>num(m.on)||c.on===num(m.on)&&num(c.at)>num(m.at))SAVE.friends[i]=c}}
  if(newer&&typeof o.avatar==='string'&&(!o.avatar||OUTFITS[o.avatar]))SAVE.avatar=o.avatar;
  if(newer){if(typeof o.name==='string'&&o.name.trim())SAVE.name=o.name.trim().slice(0,16);if(OUTFITS[o.outfit]&&Shop.owns('outfit',o.outfit))SAVE.outfit=o.outfit;if(EMOTES[o.emote]&&Shop.owns('emote',o.emote))SAVE.emote=o.emote;if(PICKAXES[o.pickaxe]&&Shop.owns('pickaxe',o.pickaxe))SAVE.pickaxe=o.pickaxe;if(Number.isFinite(o.skin))SAVE.skin=o.skin;if(o.styles&&typeof o.styles==='object')SAVE.styles=JSON.parse(JSON.stringify(o.styles));if(o.quests&&typeof o.quests==='object')SAVE.quests=JSON.parse(JSON.stringify(o.quests));if(Array.isArray(o.party))SAVE.party=o.party.filter(x=>typeof x==='string').slice(0,3);SAVE.progAt=theirs}
  // A brand new device also takes over settings, but never the kind of device it is.
  if(settings)for(const k in DEFAULTS)if(!this.PROGRESS.includes(k)&&!['device','input','board','layout','btn','keys'].includes(k)&&typeof o[k]===typeof DEFAULTS[k])SAVE[k]=o[k];
  return this.sig()!==before},
 write(){const s=this.sig();if(this.last&&s!==this.last)SAVE.progAt=Date.now();this.last=s;SAVE.savedAt=Date.now();const json=JSON.stringify(SAVE);let ok=false;
  try{const old=localStorage.getItem(this.KEY);if(old)localStorage.setItem(this.KEY+'-backup',old);localStorage.setItem(this.KEY,json);ok=true}catch(e){}
  this.local=ok;if(ok)this.at=Date.now();this.put(Accounts.store(),json);Accounts.settings();if(Accounts.touch())Accounts.sync();this.later()},
 // ---- second copy in the browser's database ----
 open(){return this.idb||(this.idb=new Promise(done=>{try{const r=indexedDB.open('claudenite',1);r.onupgradeneeded=()=>r.result.createObjectStore('saves');r.onsuccess=()=>done(r.result);r.onerror=r.onblocked=()=>done(null)}catch(e){done(null)}}))},
 async put(key,json){const db=await this.open();if(!db)return;try{db.transaction('saves','readwrite').objectStore('saves').put(json,key);if(!this.local)this.at=Date.now()}catch(e){}},
 async get(key){const db=await this.open();if(!db)return null;return new Promise(done=>{try{const r=db.transaction('saves').objectStore('saves').get(key);r.onsuccess=()=>done(r.result||null);r.onerror=()=>done(null)}catch(e){done(null)}})},
 parse(s){try{return s?JSON.parse(s):null}catch(e){return null}},
 // ---- the player's private storage in their Claude account ----
 later(ms=2500){if(!this.cloud)return;clearTimeout(this.timer);this.timer=setTimeout(()=>this.push(),ms)},
 async push(){if(!this.cloud)return;if(this.busy){this.again=true;return}this.busy=true;clearTimeout(this.timer);if(!navigator.onLine){this.busy=false;this.tell('offline',this.asked);this.asked=false;this.later(20000);return}if(this.state!=='fail')this.state='sync';
  const slot=Accounts.cur;
  try{const doc=this.cloud.doc(Accounts.doc()),snap=await doc.get();if(slot!==Accounts.cur){this.busy=false;return}
   if(snap.metadata?.fromCache){this.tell('offline',this.asked);this.asked=false;this.later(15000)}
   else{if(snap.exists&&this.merge(this.parse(snap.data().json))){this.last=this.sig();this.keep();this.refresh()}
    const json=JSON.stringify(SAVE);await doc.set({json,at:Date.now()});if(slot===Accounts.cur)this.cloudOk=true;Accounts.publish();this.cloudAt=Date.now();this.tell('cloud',this.asked);this.asked=false}}
  catch(e){this.cloudOk=false;this.tell('fail',this.asked);this.asked=false;this.later(30000)}
  this.busy=false;if(this.again){this.again=false;this.later()}},
 // What the player is told. 'cloud' is only ever said after the account's storage has confirmed it.
 SAYS:{local:['Saved on this device'],sync:['Saving to your Claude account…'],cloud:['Saved to your Claude account'],fail:['Cloud save failed. Your progress is safe on this device; trying again soon',1],offline:['Offline. Saved on this device, and to your account when you are back',1],none:['This browser is not keeping saves. Copy your account code in Settings',1]},
 state:'',told:'cloud',tell(k,loud){this.state=k;if(!loud&&(this.told===k||App.running&&!App.paused()||k==='sync'||k==='local'))return;this.told=k;let e=$('savechip');if(!e){e=UI.el('div');e.id='savechip';e.setAttribute('role','status');$('arena').append(e)}e.textContent=(k==='cloud'||k==='local'?'✓ ':k==='sync'?'↻ ':'! ')+this.SAYS[k][0];e.classList.toggle('bad',!!this.SAYS[k][1]);e.classList.add('in');clearTimeout(this.chip);this.chip=setTimeout(()=>e.classList.remove('in'),this.SAYS[k][1]?5000:1800)},
 keep(){try{localStorage.setItem(this.KEY,JSON.stringify(SAVE));this.local=true;this.at=Date.now()}catch(e){}this.put(Accounts.store(),JSON.stringify(SAVE))},
 async connect(){try{if(typeof window.claude?.use!=='function')return;const[db,user]=await Promise.all([claude.use('db'),claude.use('user')]);if(!db||!user)return;const id=await user.id();if(!id)return;DEV=!!await user.isOwner(); // before progress is merged, so an unreleased outfit stays on
   const base='data/users/'+id+'/';this.cloud={doc:n=>db.doc(base+n)};const slot=Accounts.cur,snap=await this.cloud.doc(Accounts.doc()).get();if(slot!==Accounts.cur){Accounts.connected(db,id);return}
   if(snap.exists){this.cloudOk=true;const o=this.parse(snap.data().json);if(this.merge(o,this.fresh)){this.note='Progress restored from your account';UI.toast(this.note);this.refresh()}this.fresh=false;this.last=this.sig();this.keep()}
   if(!snap.metadata?.fromCache)await this.push();Accounts.connected(db,id);
   for(const n of[1,2,3])await this.map(n)}catch(e){}},
 // Creative maps follow the same way: whichever copy is newer.
 async map(n){if(!this.cloud)return;try{const key=Creative.slot(n),raw=localStorage.getItem(key),mine=this.parse(raw),doc=this.cloud.doc('map'+n),snap=await doc.get(),theirs=snap.exists?snap.data():null;
   if(theirs&&(+theirs.at||0)>(mine?.at||0)){if(this.parse(theirs.json))localStorage.setItem(key,theirs.json)}else if(mine&&!snap.metadata?.fromCache&&(mine.at||0)>=(+theirs?.at||0)&&theirs?.json!==raw)await doc.set({json:raw,at:mine.at||1})}catch(e){}},
 refresh(){if(typeof App==='undefined'||App.running||!G)return;App.apply();if(!$('shop').hidden)return;Shop.wear(SAVE.outfit);UI.lobby();if(!$('page').hidden&&$('ptitle').textContent==='Settings')Settings.open()},
 // ---- save codes ----
 sum(s){let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return(h>>>0).toString(36)},
 code(){const o={};for(const k of this.PROGRESS)if(k!=='history')o[k]=SAVE[k];const b=btoa(unescape(encodeURIComponent(JSON.stringify(o))));return'CLAUDENITE-'+this.sum(b)+'-'+b},
 async load(text){const m=/CLAUDENITE-([a-z0-9]+)-([A-Za-z0-9+/=]+)/.exec(String(text).replace(/\s+/g,''));if(!m||this.sum(m[2])!==m[1])return false;let o;try{o=JSON.parse(decodeURIComponent(escape(atob(m[2]))))}catch(e){return false}
  if(!Array.isArray(o.owned))return false;o.coins=Math.max(+o.coins||0,SAVE.coins);o.tokens=Math.max(+o.tokens||0,SAVE.tokens);o.progAt=Date.now();await this.unlock(o.owner);this.merge(o);this.write();this.refresh();return true},
 // The owner's code shows unreleased items outside Claude. Entered on the developer account it becomes part of that account,
 // so its account code unlocks another device by itself. The game holds just the code's fingerprint, never the code.
 OWNER:'3707e6550ce99eee3162738ea9383480232569c46e0da28e26c92be230be0e84',
 async unlock(code){try{let text=code||SAVE.owner;if(!text)try{text=localStorage.getItem('claudenite-owner')}catch(e){}if(!text)return false;
  // Pasting can add spaces or turn hyphens into long dashes.
  text=text.replace(/\s+/g,'').replace(/[\u2010-\u2015\u2212]/g,'-').toUpperCase();const h=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text));
  if([...new Uint8Array(h)].map(b=>b.toString(16).padStart(2,'0')).join('')!==this.OWNER)return false;DEV=DEV||'code';try{localStorage.setItem('claudenite-owner',text)}catch(e){}if(Accounts.dev()&&SAVE.owner!==text){SAVE.owner=text;store()}return true}catch(e){return false}},
 // ---- the Save page in Settings ----
 page(panel,el){const time=t=>new Date(t).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'}),line=(a,b)=>{const d=el('div','','set');d.append(el('span',a,'lab'),el('b',b));panel.append(d)};
  panel.append(el('h3','Your progress'));line('Coins','🪙 '+SAVE.coins);line('Outfits, pickaxes and emotes',String(SAVE.owned.length)+' bought');line('Matches · wins · KOs',SAVE.played+' · '+SAVE.wins+' · '+SAVE.kos);
  panel.append(el('h3','Where it is saved'));line('This device',this.at?'Saved '+time(this.at):'Not saved');line('Claude account',this.state==='offline'?'Offline, will sync later':this.state==='fail'?'Last try failed, trying again':this.busy?'Saving…':this.cloudOk?this.cloudAt?'Saved '+time(this.cloudAt):'Connected':'Not connected');if(this.note)line('Restored',this.note);
  panel.append(el('p',this.cloudOk?'The game saves by itself. Your progress follows you to any device where you open it with this account.':'The game saves by itself on this device. Copy your account code now and then, in case the browser clears its data.','note'));
  const now=el('button','Save now');now.onclick=()=>{this.asked=!!this.cloud;this.write();if(!this.cloud)this.tell(this.local?'local':'none',true);else this.tell('sync',true);this.push().then(()=>Settings.open());Settings.open()};panel.append(now);
  panel.append(el('h3','Account code'),el('p','Use it to move this account to another device or to the itch.io version.','note'));
  const box=el('input','','code'),row=el('div','','row'),copy=el('button','Copy my code'),use=el('button','Load a code'),msg=el('p','','note'),warn=el('div','','warnbox');box.type='text';box.placeholder='Paste an account code here';box.setAttribute('aria-label','Account code');box.autocomplete='off';warn.hidden=true;warn.setAttribute('role','alert');
  // The code is only made, shown and copied after the warning has been accepted.
  copy.onclick=()=>{msg.textContent='';const yes=el('button','I understand, copy it','danger'),no=el('button','Cancel'),r=el('div','','row');r.append(no,yes);warn.replaceChildren(el('b','DO NOT SHARE YOUR ACCOUNT CODE.'),el('p','Anyone who has it can load a copy of your account, with your coins, outfits and progress. Nobody from Claudenite will ever ask for it. To add friends, use your friend code instead.'),r);warn.hidden=false;no.focus();
   no.onclick=()=>{warn.hidden=true;copy.focus()};yes.onclick=()=>{warn.hidden=true;box.value=this.code();const done=()=>msg.textContent='Copied. Keep it private, like a password.',fail=()=>msg.textContent='Your code is in the box: hold it to copy. Keep it private.';Clip.copy(box.value,box).then(ok=>ok?done():fail())}};
  use.onclick=async()=>{if(!box.value.trim()){msg.textContent='Paste a code into the box first.';return}if(await this.unlock(box.value)){Settings.open();Lobby.toast(Accounts.dev()?'Unreleased items unlocked':'Owner code accepted. It works on your InvaderdudeDEV account')}else if(await this.load(box.value)){Settings.open();say('Account code loaded')}else msg.textContent='That code is not complete. Copy the whole thing and try again.'};
  const put=el('button','Paste');put.onclick=()=>Clip.paste(box,msg);row.append(copy,put,use);msg.setAttribute('aria-live','polite');panel.append(box,row,warn,msg)},
 async start(){Accounts.load();let had=null;try{had=localStorage.getItem(this.KEY)}catch(e){}let old=this.parse(had);if(old&&Accounts.cur!=='s1')this.merge({...old,progAt:Math.max(1,old.progAt||0)});
  if(!old){try{old=this.parse(localStorage.getItem(this.KEY+'-backup'))}catch(e){}if(old)this.merge({...old,progAt:Math.max(1,old.progAt||0)},true)}
  if(!SAVE.progAt&&(SAVE.played||SAVE.owned.length||SAVE.coins))SAVE.progAt=1;this.fresh=!old;if(old)this.at=old.savedAt||Date.now();this.last=this.sig();this.settle();
  document.addEventListener('visibilitychange',()=>{if(document.hidden){this.write();this.push()}});addEventListener('pagehide',()=>this.write());
  try{navigator.storage?.persist?.()?.catch?.(()=>{})}catch(e){}
  await this.unlock();const slot=Accounts.cur,second=this.parse(await this.get(Accounts.store()));if(slot!==Accounts.cur){this.connect();return}if(second){if(this.merge(second,this.fresh)){this.note='Progress restored';this.refresh()}this.fresh=false;this.last=this.sig()}
  this.connect();
  addEventListener('online',()=>{if(this.cloud)this.push()});addEventListener('offline',()=>{if(this.cloud)this.tell('offline')})},
 // Tokens earned in a match that was left early still count for the next one.
 settle(){if(SAVE.pend>0){SAVE.tokens=SAVE.pend;SAVE.pend=0;this.write()}}};
