// Parties outside Claude (itch.io or any web host): browsers talk to each other directly, with the same shape as Claude's live room.
// The host's browser passes everyone's messages on. PeerJS's free public service only introduces the players to each other.
const P2P={
 PREFIX:'claudenite-party-',SILENT:10000,server:null, // server: PeerJS options, only set to test against a local one
 load(){return window.Peer?Promise.resolve():this.lib||(this.lib=new Promise((ok,no)=>{const s=document.createElement('script');s.src='js/peerjs.js';s.onload=ok;s.onerror=()=>{this.lib=null;s.remove();no(new Error('no library'))};document.head.append(s)}))},
 room(){const none=()=>{};return{onPeers:none,presence:()=>Promise.resolve(),join:(name,hosting)=>this.join(name,hosting)}},
 async join(name,hosting){await this.load();const code=this.PREFIX+name.replace(/^party-/,''),peer=hosting?new Peer(code,this.server||{}):new Peer(this.server||{});
  const fail=(t,p)=>new Promise((ok,no)=>{const timer=setTimeout(()=>no(new Error('timeout')),t);p(v=>{clearTimeout(timer);ok(v)},e=>{clearTimeout(timer);no(e)})});
  try{await fail(10000,(ok,no)=>{peer.on('open',ok);peer.on('error',no)})}catch(e){peer.destroy();throw e}
  const id=peer.id,others=new Map(),links=new Map(),self={peer:id,sameTab:true,kind:'viewer',presence:{}};let heard=()=>{},lost=()=>{},queued=false,over=false,beat=null;
  const changed=()=>{if(queued||over)return;queued=true;queueMicrotask(()=>{queued=false;if(!over)heard()})};
  const send=(c,m)=>{if(c.open)try{c.send(m)}catch(e){}},all=(m,but)=>{for(const c of links.keys())if(c!==but)send(c,m)};
  const close=()=>{if(over)return;over=true;clearInterval(beat);setTimeout(()=>peer.destroy(),200)};
  const drop=c=>{if(!links.delete(c)||over)return;c.close();if(hosting){if(others.delete(c.peer)){all({gone:c.peer});changed()}}else{close();lost()}};
  const set=(id,p)=>{others.set(id,{peer:id,sameTab:false,kind:'viewer',presence:p});changed()};
  const wire=c=>{links.set(c,Date.now());c.on('close',()=>drop(c));c.on('error',()=>drop(c));c.on('data',m=>{if(over||!links.has(c)||!m||typeof m!=='object')return;links.set(c,Date.now());
    if(hosting){if(m.p&&typeof m.p==='object'){const{srv,...p}=m.p;set(c.peer,p);all({id:c.peer,p},c)}else if(m.bye)drop(c)}
    else if(m.bye)drop(c);else if(typeof m.gone==='string'){others.delete(m.gone);changed()}else if(typeof m.id==='string'&&m.id!==id&&m.p&&typeof m.p==='object')set(m.id,m.p)})};
  if(hosting)peer.on('connection',c=>{if(links.size>=7){c.close();return}c.on('open',()=>{wire(c);send(c,{id,p:self.presence});for(const o of others.values())send(c,{id:o.peer,p:o.presence})})});
  else{const c=peer.connect(code,{reliable:true,serialization:'json'});try{await fail(12000,(ok,no)=>{c.on('open',ok);c.on('error',no);peer.on('error',no)});wire(c)}
    // No such party: hand back an empty one, so the game can say the code was not found.
    catch(e){if(e?.type!=='peer-unavailable'){peer.destroy();throw e}}}
  // Losing the introduction service does not end a party, but the host needs it back so that friends can still join.
  peer.on('disconnected',()=>{if(hosting&&!over)setTimeout(()=>{if(!over&&peer.disconnected&&!peer.destroyed)peer.reconnect()},3000)});
  beat=setInterval(()=>{const now=Date.now();all({beat:1});for(const[c,at]of links)if(now-at>this.SILENT)drop(c)},2000);
  addEventListener('pagehide',()=>all({bye:1}),{once:true});
  return{peers:()=>[self,...others.values()],onPeers(cb,gone){heard=cb;lost=gone||lost;changed()},
   presence(o){self.presence=o;all(hosting?{id,p:o}:{p:o});changed();return Promise.resolve()},
   leave(){all({bye:1});close();return Promise.resolve()}}}
};
