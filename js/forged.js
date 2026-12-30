'use strict';
// First person hands, closed on every gun's own surface by dev/hands and placed by grips.js. Each one is a single skin: palm, thumb and fingers
// flow into each other, and the flesh lies flat where it meets the handle. A hand is modelled round its own bar, then turned on to the gun like the rest.
// Packed: points (16 bit), normals (8 bit), one byte for which part of the glove and how dark, then the triangles.
const Forged={
 get ready(){return typeof HandData!=='undefined'},
 // The shapes are in handdata.js, which loads on its own; until it is here the simpler hands of guns.js are used.
 open(key,s=this.ready&&HandData.hands[HandData.same[key]]){if(!s)return null;const b=Uint8Array.from(atob(s),c=>c.charCodeAt(0)),v=new DataView(b.buffer),n=v.getUint16(0,true),t=v.getUint16(2,true),p=new Float32Array(n*3),m=new Float32Array(n*3),role=new Uint8Array(n),tone=new Float32Array(n),f=new Uint16Array(t*3);let o=4;
  for(let i=0;i<n*3;i++,o+=2)p[i]=v.getInt16(o,true)/32767*.2;for(let i=0;i<n*3;i++,o++)m[i]=v.getInt8(o)/127;for(let i=0;i<n;i++,o++){role[i]=b[o]>>6;tone[i]=(b[o]&63)/63*1.6}
  for(let i=0,q=0;i<t*3;i++){let z=0,k=0,c;do{c=b[o++];z|=(c&127)<<k;k+=7}while(c>127);q+=z>>>1^-(z&1);f[i]=q}return{p,m,role,tone,f}},
 // The same hand in this player's glove, placed on the gun.
 shape(key,o,L,low){const h=this.open(key,low||undefined);if(!h)return null;const g=new Geo(),B=Grip.basis(o),q=g.bucket('leather'),col=[L.glove,L.pad,L.tip||shade(L.pad,1.25),L.accent||shade(L.glove,1.32)].map(hex),turn=(a,i,c)=>Grip.at(B,c,[a[i*3],a[i*3+1],a[i*3+2]]),O=[0,0,0];
  for(let t=0;t<h.f.length;t+=3)for(const k of B.flip?[0,2,1]:[0,1,2]){const i=h.f[t+k],c=col[h.role[i]],d=h.tone[i];q.p.push(...turn(h.p,i,o.c));q.n.push(...turn(h.m,i,O));q.c.push(...c.map(v=>Math.min(1,v*d)));q.u.push(0,0)}return g}};
// Your own hands are the full ones; everybody else, and low graphics, gets the same hands with fewer triangles.
{const hand=Fast.hand;Fast.hand=function(key,h,L,fine){if(!Forged.ready||!HandData.same[key])return hand.call(this,key,h,L,fine);const full=fine&&!SAVE.potato,low=!full&&HandData.hands[HandData.same[key]+'lo'];if(!fine&&!low)return hand.call(this,key,h,L,fine);
 return View.shapes('forged'+(low?'lo':'')+key+'|'+[L.glove,L.pad,L.tip,L.accent].join(),()=>Forged.shape(key,h,L,low)||Grip.shape(h,L))}}
// The shapes came in after somebody was already drawn: let go of the simple hands, the next frame builds the real ones.
Forged.hands=function(){if(typeof View==='undefined')return;for(const v of View.actors||[]){for(const k in v.grips||{})v.grips[k].parent?.remove(v.grips[k]);v.grips={}}};
// ---- the guns ----
Forged.arrived=function(){if(typeof View==='undefined'||!View.cache)return;for(const k of[...View.cache.keys()])if(/^(w|flat|rocket)/.test(k)||/rocket/.test(k))View.cache.delete(k);for(const v of View.actors||[])v.key='';/* guns already lying on the ground are laid out again */for(const l of[...(View.lootMeshes||new Map()).keys()])if(WEAPONS[l.id])View.removeLoot(l);if(typeof UI!=='undefined'){UI.icons={};UI.hotKey=''}};
// One part of a gun as shapes the game can colour and draw. 'A' in the palette is the rarity colour.
// Guns are finished on their own terms: see `Finish.gun`.
Forged.SURF={metal:'gun.metal',matte:'gun.poly',rubber:'gun.poly',wood:'gun.wood'};
Forged.part=function(text,pal,A,gun){const g=new Geo();if(!text)return g;const b=Uint8Array.from(atob(text),c=>c.charCodeAt(0)),v=new DataView(b.buffer),n=v.getUint16(0,true),t=v.getUint16(2,true),P=4,N=P+n*6,C=N+n*3,T=C+n,col=pal.map(([,c])=>hex(c==='A'?A:c)),box=pal.map(([s])=>g.bucket(Forged.SURF[s]&&gun?Forged.SURF[s]:s));let o=T+n,q=0;const f=[0,0,0];
 for(let i=0;i<t;i++){for(let k=0;k<3;k++){let z=0,s=0,c;do{c=b[o++];z|=(c&127)<<s;s+=7}while(c>127);q+=z>>>1^-(z&1);f[k]=q}const B=box[b[C+f[0]]];for(const i of f){const c=col[b[C+i]],d=b[T+i]/255*1.5;for(let j=0;j<3;j++){B.p.push(v.getInt16(P+(i*3+j)*2,true)/32767*1.2);B.n.push(v.getInt8(N+i*3+j)/127);B.c.push(Math.min(1,c[j]*d))}B.u.push(0,0)}}for(const s in g.g)if(!g.g[s].p.length)delete g.g[s];return g};
// Where the muzzle, sights and moving parts are still comes from the gun's own code, so animation and aiming are untouched.
Forged.guns=function(){const swap=(id,make,me,A)=>{const d=typeof GunData!=='undefined'&&GunData[id];if(!d)return make.call(me,A);const lo=Geo.lo,far=Geo.lo||Geo.mid;Geo.lo=true;let w;try{w=make.call(me,A)}finally{Geo.lo=lo}const q=far?d.lod:d.full,a=A||'#b8bcc2';w.body=Forged.part(q.body,d.pal,a,1);w.mag=Forged.part(q.mag,d.pal,a,1);if(id==='lmg')for(const k in w.mag.g)for(let p=w.mag.g[k].p,i=2;i<p.length;i+=3)p[i]+=.05;/* the box sat on the trigger */if(q.act||w.act)w.act=Forged.part(q.act,d.pal,a,1);return w};
 for(const id of['shotgun','doublebarrel','m79','leveraction','rifle','m4','fal','svd','lmg','smg','uzi','pistol','usps','deagle','sniper','ssg','heavysniper']){const make=Guns[id];if(make)Guns[id]=function(A){return swap(id,make,this,A)}}
 // the RPG has no entry in Guns, and its rocket flies with the same warhead that sits in the tube
 const weapon=Models.weapon,rocket=Models.rocket;Models.weapon=function(id,A){return id==='launcher'?swap(id,a=>weapon.call(this,id,a),this,A):weapon.call(this,id,A)};
 Models.rocket=function(){const d=typeof GunData!=='undefined'&&GunData.launcher,g=rocket.call(this);if(!d)return g;const w=Forged.part(d.lod.mag,d.pal,'#b8bcc2',1);for(const s in g.g){const B=g.g[s],p=B.p,keep=[];for(let i=0;i<p.length;i+=9)if(Math.max(p[i+2],p[i+5],p[i+8])<-.05)keep.push(i);const n=w.bucket(s);for(const i of keep)for(const[k,z]of[['p',9],['n',9],['c',9],['u',6]])for(let j=0;j<z;j++)n[k].push(k==='p'?B.p[i+j]+(j%3===1?.085:j%3===2?.68:0):B[k][i/9*z+j])}for(const s in w.g){const p=w.g[s].p;for(let i=0;i<p.length;i+=3){p[i+1]-=.085;p[i+2]-=.68}}return w}};
