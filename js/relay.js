'use strict';
// Post between players outside Claude, for when their networks do not let them connect directly, or when one of them is not there right now.
// Messages go through free public MQTT services, over two at once in case one is down. Anyone can listen there, so nothing readable is sent:
// the address and the key of every message are made from something only the players involved know (a party code, a friend's account id).
const Relay={
 URLS:['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt'],EVERY:140, // EVERY: ms between two parcels to the same player
 lines:[],subs:new Map(),keys:new Map(),last:new Map(),me:Math.random().toString(36).slice(2,12),n:0,out:Promise.resolve(),in:Promise.resolve(),
 up(){return this.lines.some(l=>l.up)},
 // ---- the MQTT 3.1.1 that is needed here, and no more ----
 str(s){const b=new TextEncoder().encode(s);return[b.length>>8,b.length&255,...b]},
 packet(type,...parts){let n=parts.reduce((s,p)=>s+p.length,0);const head=[type];do{head.push(n%128|(n>127?128:0));n=n>>7}while(n);const b=new Uint8Array(head.length+parts.reduce((s,p)=>s+p.length,0));let at=0;for(const p of[head,...parts]){b.set(p,at);at+=p.length}return b},
 open(){if(!this.lines.length&&window.WebSocket&&crypto.subtle){this.lines=this.URLS.map(url=>({url,wait:2000}));for(const l of this.lines)this.dialUp(l);
   setInterval(()=>{for(const l of this.lines)if(l.up)l.ws.send(this.packet(0xc0))},25000);const now=()=>{if(!document.hidden)for(const l of this.lines)if(!l.ws)this.dialUp(l)};addEventListener('online',now);document.addEventListener('visibilitychange',now)}
  return new Promise(ok=>{const end=performance.now()+8000,look=()=>this.up()||performance.now()>end||!this.lines.length?ok(this.up()):setTimeout(look,60);look()})},
 dialUp(l){clearTimeout(l.again);let ws,buf=new Uint8Array(0);const lost=()=>{if(l.ws!==ws)return;l.ws=null;l.up=false;l.again=setTimeout(()=>this.dialUp(l),l.wait);l.wait=Math.min(60000,l.wait*2)};
  try{ws=l.ws=new WebSocket(l.url,'mqtt')}catch(e){l.ws=ws=undefined;return}ws.binaryType='arraybuffer';ws.onclose=ws.onerror=lost;ws.onopen=()=>ws.send(this.packet(0x10,this.str('MQTT'),[4,2,0,60],this.str('c'+this.me+Math.random().toString(36).slice(2,8))));
  ws.onmessage=e=>{const add=new Uint8Array(e.data),b=new Uint8Array(buf.length+add.length);b.set(buf);b.set(add,buf.length);buf=b;
   for(;;){let n=0,k=1,m=1;while(k<buf.length&&k<5){n+=(buf[k]&127)*m;m*=128;if(!(buf[k++]&128)){m=0;break}}if(m||buf.length<k+n)return;const type=buf[0]>>4,body=buf.slice(k,k+n);buf=buf.slice(k+n);
    if(type===2&&!body[1]){l.up=true;l.wait=2000;for(const t of this.subs.keys())ws.send(this.sub(t))}else if(type===3){const t=body[0]*256+body[1];this.got(new TextDecoder().decode(body.slice(2,2+t)),body.slice(2+t))}}}},
 sub(t,off){return this.packet(off?0xa2:0x82,[0,1],this.str(t),off?[]:[0])},
 all(b){for(const l of this.lines)if(l.up)l.ws.send(b)},
 // ---- addresses and keys ----
 async box(secret){let k=this.keys.get(secret);if(!k){const h=async s=>new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode('claudenite/'+s+'/'+secret)));k={t:'cldn/'+[...(await h('address')).slice(0,16)].map(v=>v.toString(16).padStart(2,'0')).join(''),k:await crypto.subtle.importKey('raw',await h('key'),'AES-GCM',false,['encrypt','decrypt'])};this.keys.set(secret,k)}return k},
 // Send something to an address. keep: it stays there for whoever looks later. null takes it away again.
 send(secret,to,msg,keep){return this.out=this.out.then(async()=>{const b=await this.box(secret);this.n=Math.max(this.n+1,Date.now());let data=new Uint8Array(0);
   if(msg){const iv=crypto.getRandomValues(new Uint8Array(12)),c=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},b.k,new TextEncoder().encode(JSON.stringify([this.me,this.n,msg]))));data=new Uint8Array(12+c.length);data.set(iv);data.set(c,12)}
   this.all(this.packet(keep?0x31:0x30,this.str(b.t+'/'+to),data))}).catch(()=>{})},
 // Listen at an address; + hears everything below it. Gives back the way to stop.
 async on(secret,to,fn){const b=await this.box(secret),t=b.t+'/'+to,s={k:b.k,fn,at:b.t+'/',any:to==='+'};this.subs.set(t,s);this.all(this.sub(t));return()=>{if(this.subs.get(t)===s){this.subs.delete(t);this.all(this.sub(t,true))}}},
 got(t,data){this.in=this.in.then(async()=>{const s=this.subs.get(t)||[...this.subs.values()].find(s=>s.any&&t.startsWith(s.at));if(!s||data.length<13)return;const[who,n,msg]=JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:data.slice(0,12)},s.k,data.slice(12))));
   // Both services bring the same letter: the second one is thrown away.
   if(!(n>(this.last.get(t+who)||0))||!msg||typeof msg!=='object')return;if(this.last.size>500)this.last.clear();this.last.set(t+who,n);s.fn(msg,t.slice(s.at.length))}).catch(()=>{})},
 // ---- parties ---- a line to one player that behaves like a direct connection; only the newest state of each player is worth sending
 link(room,me,to,shut){const on={},q=new Map();let i=0;const l={peer:to,open:true,on(e,f){on[e]=f},send(m){if(l.open)q.set(m.p?m.id||'p':'#'+i++,m)},hear(list){for(const m of Array.isArray(list)?list.slice(0,20):[])if(l.open)on.data?.(m)},
   close(){if(!l.open)return;l.open=false;clearInterval(timer);Relay.send(room,to,{f:me,m:[{bye:1}]});shut?.();on.close?.()}},
   timer=setInterval(()=>{if(q.size){Relay.send(room,to,{f:me,m:[...q.values()]});q.clear()}},Relay.EVERY);return l},
 async host(code,take){if(!await this.open())throw new Error('no relay');const room='party:'+code,links=new Map(),off=await this.on(room,'host',o=>{const f=o.f;if(typeof f!=='string'||!/^r[a-z0-9]{6,20}$/.test(f))return;let l=links.get(f);if(!l&&o.hi&&links.size<7){l=this.link(room,'host',f,()=>links.delete(f));links.set(f,l);take(l)}l?.hear(o.m)});return()=>{off();for(const l of[...links.values()])l.close()}},
 // Knock until the host answers.
 async dial(code,over){if(!await this.open())throw new Error('no relay');const room='party:'+code,id='r'+Math.random().toString(36).slice(2,12).padEnd(8,'0');let off,l;const first=new Promise(async ok=>{off=await this.on(room,id,o=>{if(o.f!=='host')return;if(!l){l=this.link(room,id,'host',off);l.early=[];l.on('data',m=>l.early.push(m));ok({c:l,id})}l.hear(o.m)})});
  const knock=setInterval(()=>{if(l||over()){clearInterval(knock);if(!l)off()}else this.send(room,'host',{f:id,hi:1})},700);return first}
};
