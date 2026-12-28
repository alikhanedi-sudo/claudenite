'use strict';
// Playing together outside Claude (itch.io or any web host), with the same shape as Claude's live room.
// Parties: browsers talk to each other directly where their networks allow it, and through the relay (relay.js) where they do not.
// The host's browser passes everyone's messages on. PeerJS's free public service only introduces the players to each other.
// Friends: everyone leaves a card at an address made from their account id, so friends see who is online, and a request in the friend's letter box.
const P2P={
 PREFIX:'claudenite-party-',SILENT:45000,FIND:20000,FRESH:100000,server:null, // server: PeerJS options, only set to test against a local one
 load(){return window.Peer?Promise.resolve():this.lib||(this.lib=new Promise((ok,no)=>{const s=document.createElement('script');s.src='js/peerjs.js';s.onload=ok;s.onerror=()=>{this.lib=null;s.remove();no(new Error('no library'))};document.head.append(s)}))},
 // ---- friends ----
 cards:new Map(),subs:new Map(),sent:new Map(),heard:()=>{},
 room(){return{onPeers:cb=>{this.heard=cb},presence:o=>this.presence(o),join:(name,hosting)=>this.join(name,hosting),find:t=>this.find(t)}},
 crowd(){this.heard({peers:[...this.cards.values()].filter(q=>Date.now()-q.at<this.FRESH).map(q=>({kind:'viewer',peer:q.i,presence:q}))})},
 name:(n,tag)=>'name:'+Accounts.plain(n)+'#'+tag,
 async presence(o){this.card=o;clearTimeout(this.again);this.again=setTimeout(()=>this.presence(o),40000);if(SAVE.name==='Player'||!await Relay.open()||this.card!==o)return;
  const card={...o,at:Date.now()},want=new Set(['box:'+o.i,...o.f.map(i=>'card:'+i)]);if(this.i!==o.i){this.i=o.i;this.sent.clear();this.cards.clear()}
  for(const[k,off]of this.subs)if(!want.has(k)){this.subs.delete(k);this.cards.delete(k.slice(5));off.then(f=>f())}
  for(const k of want)if(!this.subs.has(k))this.subs.set(k,Relay.on(k,k[0]==='b'?'+':'card',q=>{q.at=Math.min(+q.at||0,Date.now());if(k[0]==='c'){if(q.i!==k.slice(5)||this.cards.get(q.i)?.at>q.at)return;this.cards.set(q.i,q)}Accounts.meet(q,q.at);this.crowd()}));
  Relay.send('card:'+o.i,'card',card,true);Relay.send(this.name(o.n,Accounts.tag(o.i)),'card',card,true);
  // A request waits in their letter box until they have answered it, then it is taken out again.
  const mine=(await Relay.box('card:'+o.i)).t.slice(5),asked=new Set(Accounts.friends().filter(f=>!Accounts.mutual(f)).map(f=>f.i));
  for(const i of new Set([...o.f,...this.sent.keys()])){const now=asked.has(i);if(this.sent.get(i)!==now){this.sent.set(i,now);Relay.send('box:'+i,mine,now?card:null,true)}}
  this.crowd()},
 // Somebody by name and number, whether they are playing right now or not.
 async find(text){const[,n,tag]=/^(.+?)\s*#\s*(\d{4})\s*$/.exec(text)||[];if(!n||!await Relay.open())return;let off;await Promise.race([new Promise(async ok=>{off=await Relay.on(this.name(n,tag),'card',q=>{Accounts.meet(q,Math.min(+q.at||0,Date.now()));ok()})}),new Promise(r=>setTimeout(r,4000))]);off?.()},
 // ---- parties ----
 async join(name,hosting){const code=name.replace(/^party-/,''),target=this.PREFIX+code,others=new Map(),links=new Map(),self={peer:target,sameTab:true,kind:'viewer',presence:{}};
  let peer=null,heard=()=>{},lost=()=>{},queued=false,over=false,beat=null,stop=()=>{},met=false;
  const changed=()=>{if(queued||over)return;queued=true;queueMicrotask(()=>{queued=false;if(!over)heard()})};
  const send=(c,m)=>{if(c.open)try{c.send(m)}catch(e){}},all=(m,but)=>{for(const c of links.keys())if(c!==but)send(c,m)};
  const close=()=>{if(over)return;over=true;clearInterval(beat);removeEventListener('pagehide',bye);document.removeEventListener('visibilitychange',back);setTimeout(()=>{stop();for(const c of links.keys())c.close();peer?.destroy()},250)};
  const drop=c=>{if(!links.delete(c)||over)return;c.close();if(hosting){if(others.delete(c.peer)){all({gone:c.peer});changed()}}else{close();lost()}};
  const set=(id,p)=>{others.set(id,{peer:id,sameTab:false,kind:'viewer',presence:p});changed()};
  const hear=(c,m)=>{if(over||!links.has(c)||!m||typeof m!=='object')return;links.set(c,Date.now());
    // Someone who had to connect again takes the place of who they were before.
    if(hosting){if(m.p&&typeof m.p==='object'){const{srv,...p}=m.p;if(!others.has(c.peer))for(const o of[...links.keys()])if(o!==c&&p.i&&others.get(o.peer)?.presence.i===p.i)drop(o);set(c.peer,p);all({id:c.peer,p},c)}else if(m.bye)drop(c)}
    else if(m.bye)drop(c);else if(typeof m.gone==='string'){others.delete(m.gone);changed()}else if(typeof m.id==='string'&&m.id!==self.peer&&m.p&&typeof m.p==='object')set(m.id,m.p)};
  const wire=c=>{links.set(c,Date.now());c.on('close',()=>drop(c));c.on('error',()=>drop(c));c.on('data',m=>hear(c,m));for(const m of c.early||[])hear(c,m)};
  const take=c=>{if(over||links.size>=7){c.close();return}wire(c);send(c,{id:target,p:self.presence});for(const o of others.values())send(c,{id:o.peer,p:o.presence})};
  const service=async()=>{await this.load();const p=hosting?new Peer(target,this.server||{}):new Peer(this.server||{});
   try{await new Promise((ok,no)=>{setTimeout(()=>no(new Error('timeout')),10000);p.on('open',ok);p.on('error',no)})}catch(e){p.destroy();throw e}if(over){p.destroy();throw new Error('over')}met=true;return peer=p};
  // Losing the introduction service does not end a party, but the host needs it back so that friends can still join.
  const back=()=>{if(hosting&&!over&&!document.hidden&&peer?.disconnected&&!peer.destroyed)peer.reconnect()},bye=()=>all({bye:1});
  if(hosting)await Promise.any([service().then(p=>{p.on('connection',c=>c.on('open',()=>take(c)));p.on('disconnected',()=>setTimeout(back,3000))}),Relay.host(code,take).then(f=>{if(over)f();else stop=f})]);
  else{let done=false;
   // Knock both ways until the host answers. A direct line is quicker, so it gets a moment's head start.
   const direct=service().then(p=>new Promise(ok=>{const ring=()=>{if(done)return;const c=p.connect(target,{reliable:true,serialization:'json'});c?.on('open',()=>done?c.close():ok({c,id:p.id}))};p.on('error',e=>{if(e.type==='peer-unavailable')setTimeout(ring,2000)});ring()})),
    relay=Relay.dial(code,()=>done).then(async r=>{await new Promise(k=>setTimeout(k,3000));if(done)r.c.close();return r});
   const got=await Promise.race([Promise.any([direct,relay]).catch(()=>null),new Promise(r=>setTimeout(r,this.FIND))]);done=true;
   if(!got){over=true;peer?.destroy();throw Object.assign(new Error('not found'),{none:met||Relay.up()})}
   self.peer=got.id;if(got.c.early){peer?.destroy();peer=null}wire(got.c)}
  // Say everything again now and then, in case something was lost on the way. A page that was asleep has not heard anyone: that is not their fault.
  let tick=Date.now();beat=setInterval(()=>{const now=Date.now(),slept=now-tick>8000;tick=now;all(hosting?{id:target,p:self.presence}:{p:self.presence});if(hosting)for(const c of links.keys())for(const o of others.values())if(o.peer!==c.peer)send(c,{id:o.peer,p:o.presence});
   for(const[c,at]of links)if(slept)links.set(c,now);else if(now-at>this.SILENT)drop(c)},2000);
  addEventListener('pagehide',bye);document.addEventListener('visibilitychange',back);
  return{peers:()=>[self,...others.values()],onPeers(cb,gone){heard=cb;lost=gone||lost;changed()},
   presence(o){self.presence=o;all(hosting?{id:target,p:o}:{p:o});changed();return Promise.resolve()},
   leave(){all({bye:1});close();return Promise.resolve()}}}
};
