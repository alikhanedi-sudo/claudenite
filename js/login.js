'use strict';
// Username and password accounts, inside Claude and on any other site such as itch.io.
// There is no Claudenite server, so nobody is asked to trust one: the password never leaves this device and is never stored. It is stretched
// into a key (PBKDF2), and only a locked copy of the progress is put online, at an address nobody can guess without the password.
// Inside Claude the locked copy lies in the game's own database, everywhere else with the relay's post service (relay.js), which keeps the last letter.
// A device that has signed in keeps the key, so from then on it signs in by itself.
const Login={
 ROUNDS:210000,busy:false,at:0,state:'',
 name:u=>Accounts.plain(Accounts.clean(u)).replace(/\s+/g,' '),
 b64:b=>btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''),
 async key(user,pass){const T=new TextEncoder(),k=await crypto.subtle.importKey('raw',T.encode(pass),'PBKDF2',false,['deriveBits']);return this.b64(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:T.encode('claudenite/login/'+this.name(user)),iterations:this.ROUNDS},k,256))},
 get me(){return Accounts.me()?.login||null},
 // ---- where locked copies are kept ----
 get claude(){return!!window.claude?.use},
 async ready(){if(!this.claude)return await Relay.open()?'':'You seem to be offline, or this network blocks online saving. Try again in a moment.';for(let i=0;i<20&&!Accounts.db;i++)await new Promise(r=>setTimeout(r,400));return Accounts.db?'':'Online saving is not available in this view.'},
 async lock(key,o){const b=await Relay.box('vault:'+key),iv=crypto.getRandomValues(new Uint8Array(12)),c=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},b.k,new TextEncoder().encode(JSON.stringify(o)))),d=new Uint8Array(12+c.length);d.set(iv);d.set(c,12);return[b.t.slice(5),this.b64(d)]},
 async unlock(key,s){const b=await Relay.box('vault:'+key),d=Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:d.slice(0,12)},b.k,d.slice(12))))},
 async put(kind,secret,o){if(this.claude){const[at,data]=await this.lock(kind+secret,o||{});const d=Accounts.db.doc('logins/'+at);return o?d.set({d:data,at:Date.now()}):d.delete()}await Relay.send(kind+secret,'vault',o,true);if(!Relay.up())throw new Error('offline')},
 // Both post services may hold a copy; the newest one counts. Nothing after a few seconds means there is nothing.
 async get(kind,secret){if(this.claude){const[at]=await this.lock(kind+secret,{}),snap=await Accounts.db.doc('logins/'+at).get();if(!snap.exists){if(snap.metadata?.fromCache)throw new Error('offline');return null}return this.unlock(kind+secret,snap.data().d)}
  let best=null;const off=await Relay.on(kind+secret,'vault',o=>{if(!best||(+o.at||0)>(+best.at||0))best=o});for(let i=0;i<22&&!best;i++)await new Promise(r=>setTimeout(r,200));if(best)await new Promise(r=>setTimeout(r,900));off();return best},
 pack(){const o={at:Date.now(),u:this.me.u,i:Accounts.me().id,made:Accounts.me().made,progAt:SAVE.progAt||1};for(const k of Saver.PROGRESS)o[k]=SAVE[k];return o},
 // ---- signing up, in and out ----
 async up(user,pass){const u=this.name(user);if(u.length<3)return'Use at least 3 letters or numbers for the username.';if(pass.length<8)return'Use at least 8 characters for the password.';if(this.name(pass)===u)return'The password cannot be the same as the username.';const no=await this.ready();if(no)return no;
  const[taken,k]=await Promise.all([this.get('name:',u),this.key(user,pass)]);if(taken&&taken.i!==Accounts.me().id)return'That username is taken. Try another one, or sign in if it is yours.';
  if(this.me||SAVE.name!=='Player'&&Accounts.me().asked==='own'){if(!await Accounts.create(Accounts.clean(user)))return'You have the most accounts this device can hold.'}
  const a=Accounts.me();a.login={u:Accounts.clean(user),k};a.asked=true;SAVE.name=Accounts.clean(user);Accounts.touch();a.at=Date.now();Accounts.keep();store();await this.put('name:',u,{at:Date.now(),i:a.id});await this.push(true);return''},
 async in(user,pass){const no=await this.ready();if(no)return no;const u=this.name(user),k=await this.key(user,pass),[o,there]=await Promise.all([this.get('',k),this.get('name:',u)]);
  if(!o||!Array.isArray(o.owned))return there?'Wrong password for that username.':'No account with that username and password was found.';
  const known=Accounts.all().find(a=>a.id===o.i);if(known){known.login={u:o.u||user,k};if(known.s!==Accounts.cur&&!await Accounts.to(known.s))return'Finish what you are doing first, then sign in.'}
  else{// A device nobody has played on yet simply becomes this account; otherwise it gets a place of its own beside the others.
   const fresh=!SAVE.played&&!SAVE.owned.length&&!SAVE.xp&&!this.me;if(!fresh&&!await Accounts.create(Accounts.clean(o.name||user)))return'This device already holds '+Accounts.MAX+' accounts. Remove one first.';if(!fresh)Accounts.blank();const a=Accounts.me();if(/^[a-z0-9]{6,14}$/.test(o.i))a.id=o.i;if(+o.made)a.made=+o.made;a.login={u:o.u||user,k}}
  this.take({...o,progAt:Math.max(o.progAt||1,(SAVE.progAt||0)+1)});const a=Accounts.me();a.asked=true;a.name=SAVE.name;Accounts.keep();Accounts.sync();this.at=Date.now();this.state='ok';return''},
 take(o){Saver.merge(o);Saver.last=Saver.sig();Saver.write();Saver.refresh();Lobby.refresh()},
 async out(){const a=Accounts.me();if(!a.login)return;await this.push(true).catch(()=>{});delete a.login;a.asked='own';this.state='';Accounts.keep();Accounts.sync()},
 async change(pass){if(pass.length<8)return'Use at least 8 characters.';const no=await this.ready();if(no)return no;const a=Accounts.me(),old=a.login.k,k=await this.key(a.login.u,pass);a.login={...a.login,k};Accounts.keep();Accounts.sync();await this.push(true);await this.put('',old,null).catch(()=>{});return''},
 // ---- keeping up ---- every save is followed by a new locked copy, not more than one every few seconds
 later(ms=6000){if(!this.me)return;clearTimeout(this.timer);this.timer=setTimeout(()=>this.push().catch(()=>{}),ms)},
 async push(now){const a=Accounts.me();if(!a?.login||this.busy&&!now)return;this.busy=true;try{const bad=await this.ready();if(bad){this.state='off';this.later(30000);return}await this.put('',a.login.k,this.pack());this.state='ok';this.at=Date.now()}catch(e){this.state='off';this.later(30000);if(now)throw e}finally{this.busy=false}},
 // On opening the game: this device has the key, so fetch what was played elsewhere in the meantime.
 async auto(){const a=Accounts.me();if(!a?.login)return false;Lobby.toast('Signed in as '+a.login.u);try{if(await this.ready()){this.state='off';this.later(30000);return true}const o=await this.get('',a.login.k);if(a!==Accounts.me())return true;if(o&&(+o.progAt||0)>(SAVE.progAt||0)&&!App.running){this.take(o);Lobby.toast('Progress brought up to date')}await this.put('name:',this.name(a.login.u),{at:Date.now(),i:a.id});await this.push()}catch(e){this.state='off';this.later(30000)}return true},
 // ---- the form ----
 open(mode='in',first=false){const el=(t,x,c)=>UI.el(t,x??'',c||''),box=el('form','','box'),u=el('input'),p=el('input'),msg=el('p','','note'),acts=el('div','','acts'),up=mode==='up';Lobby.closeOver();msg.setAttribute('aria-live','polite');box.noValidate=true;
  u.type='text';u.name='username';u.maxLength=16;u.placeholder='Username';u.setAttribute('aria-label','Username');u.autocomplete='username';u.autocapitalize='off';u.spellcheck=false;if(up&&SAVE.name!=='Player')u.value=SAVE.name;
  p.type='password';p.name='password';p.maxLength=64;p.placeholder=up?'Password, 8 characters or more':'Password';p.setAttribute('aria-label','Password');p.autocomplete=up?'new-password':'current-password';
  const btn=(t,f,c='')=>{const b=el('button',t,c);b.type='button';b.onclick=()=>{Sound.click();f(b)};return b},show=btn('Show',b=>{const on=p.type==='password';p.type=on?'text':'password';b.textContent=on?'Hide':'Show'},'ghost peek'),line=el('div','','pass'),go=el('button',up?'Create account':'Sign in','buy go');go.type='submit';line.append(p,show);
  box.onsubmit=async e=>{e.preventDefault();if(go.disabled)return;const user=u.value.trim(),pass=p.value;if(!user||!pass){msg.textContent='Fill in both boxes.';return}go.disabled=true;msg.textContent=up?'Making your account…':'Signing in…';let bad;try{bad=up?await this.up(user,pass):await this.in(user,pass)}catch(x){bad='That did not work. Check your connection and try again.'}if(!box.isConnected)return;go.disabled=false;if(bad){msg.textContent=bad;return}Lobby.closeOver();Lobby.refresh();Lobby.toast((up?'Welcome, ':'Welcome back, ')+SAVE.name);if(!$('page').hidden&&$('ptitle').textContent==='Account')Account.draw()};
  for(const i of[u,p])i.onkeydown=e=>{e.stopPropagation();if(e.key==='Escape')Lobby.closeOver()};
  acts.append(btn(first?'Play as guest':'Cancel',()=>{if(first){Accounts.me().asked=true;Accounts.keep()}Lobby.closeOver()},'ghost'),go);
  box.append(el('h2',up?'Create your account':'Sign in'),el('p',up?'You keep everything you have. After this, this device signs in by itself.':this.where(),'note'),u,line,msg,...(!up?[el('p','Played here before but never made a password? Tap “I need an account” and keep your username. Your progress stays.','note')]:[]),...(up?[el('p','There is no email, so nobody can reset a lost password. Write it down, and do not reuse one from another site.','note warn')]:[]),acts,btn(up?'I already have an account':'I need an account',()=>this.open(up?'in':'up',first),'link'));
  $('dialog').replaceChildren(box);$('dialog').hidden=false;if(PC.on)u.focus({preventScroll:true})},
 // A page inside Claude cannot reach the post service, so the two versions keep separate accounts. The account code carries progress across.
 where(){return this.claude?'Works on every device where you open the game in Claude. The itch.io version has accounts of its own: carry progress over with your account code.':'Works on every device where you play this version. The one inside Claude has accounts of its own: carry progress over with your account code.'},
 // The part of the Account page about signing in.
 panel(){const el=Account.el,out=[],me=this.me,row=el('div','','row');out.push(el('b','Username and password','acch'));if(!me){out.push(el('p','Sign in to have the same coins, outfits and levels everywhere. '+this.where(),'note'));row.append(Account.btn('Create account',()=>this.open('up'),'go'),Account.btn('Sign in',()=>this.open('in')));out.push(row);return out}
  out.push(el('p',(this.state==='off'?'○ ':'● ')+'Signed in as '+me.u+'. '+(this.state==='off'?'Not reachable right now; it will sync later.':this.at?'Synced '+new Date(this.at).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})+'.':'This device signs in by itself.'),'note'+(this.state==='off'?'':' ok')));
  const p=el('input','','code'),msg=el('p','','note');p.type='password';p.autocomplete='new-password';p.placeholder='New password';p.setAttribute('aria-label','New password');p.maxLength=64;p.hidden=true;p.onkeydown=e=>e.stopPropagation();
  row.append(Account.btn('Sync now',async b=>{b.disabled=true;await this.auto();Account.draw()}),Account.btn('Change password',async b=>{if(p.hidden){p.hidden=false;p.focus();b.textContent='Save password';return}b.disabled=true;msg.textContent='Saving…';let bad;try{bad=await this.change(p.value)}catch(e){bad='That did not work. Try again in a moment.'}b.disabled=false;if(bad){msg.textContent=bad;return}Lobby.toast('Password changed. Other devices have to sign in again.');Account.draw()}),Account.btn('Sign out',async b=>{b.disabled=true;await this.out();Lobby.toast('Signed out. Your progress is still on this device.');Account.draw()},'danger'));out.push(row,p,msg);return out},
 start(){const go=async()=>{if(await this.auto())return;const a=Accounts.me();if(a&&!a.asked&&!App.running&&$('dialog').hidden){if(SAVE.name!=='Player'){a.asked=true;Accounts.keep();return}this.open('up',true)}};
  // Inside Claude the player's own Claude account may still bring a name along; give it a moment.
  setTimeout(go,this.claude?5000:700)}
};
{const w=Saver.write;Saver.write=function(){const s=this.last;w.call(this);if(s!==this.last)Login.later()};
 const p=Account.Profile;Account.Profile=function(){const l=p.call(this);l.splice(3,0,...Login.panel());return l};
 addEventListener('pagehide',()=>{if(Login.me&&Login.timer)Login.push().catch(()=>{})})}
