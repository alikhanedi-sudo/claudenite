'use strict';
// Weight: slopes you can and cannot climb, jumps that forgive, loot that flies and rolls, and builds that fall when nothing holds them up.
const STEEP=1;                          // the steepest ground anyone can walk up: 45 degrees
const Feel={
 S:{x:0,z:0,s:0},
 // Which way the ground rises here, and how fast (1 = 45 degrees).
 slope(x,z){const S=this.S;if(World.flat){S.x=S.z=S.s=0;return S}const e=.35;S.x=(World.height(x+e,z)-World.height(x-e,z))/(2*e);S.z=(World.height(x,z+e)-World.height(x,z-e))/(2*e);S.s=Math.hypot(S.x,S.z);return S},
 land:(a,y)=>a.y-World.height(a.x,a.z)<(y??.06),
 // Walking at a cliff takes you along its foot, never up it. True when the way was turned aside.
 turn(a,dt){const nx=a.x+a.vx*dt,nz=a.z+a.vz*dt,h=World.height(nx,nz);if(h<=a.y+.004||h>a.y+.004&&World.ground(nx,a.y,nz,.45)>h+.02)return false;const S=this.slope(nx,nz);if(S.s<=STEEP)return false;const ux=S.x/S.s,uz=S.z/S.s,up=a.vx*ux+a.vz*uz;if(up<=0)return false;a.vx-=ux*up;a.vz-=uz*up;return true},
 // Standing on something too steep: it carries you back down.
 slip(a,dt){const S=this.slope(a.x,a.z);if(S.s<=STEEP)return false;const ux=S.x/S.s,uz=S.z/S.s,up=a.vx*ux+a.vz*uz,want=-Math.min(8,2.5+(S.s-STEEP)*7);if(up>want){const d=Math.max(up,0)+Math.min(Math.min(up,0)-want,16*dt);a.vx-=ux*d;a.vz-=uz*d}
  if(a===G.me&&(this.dust=(this.dust||0)-dt)<=0){this.dust=.28;Sound.noise(700,.3,.14);View.puff(a.x,a.y+.1,a.z,0xb9a98a)}return true},
 // How much quicker you are going downhill: a tiny bit, ten per cent at the very most.
 pace:g=>g<0?1+Math.min(.1,-g*.17):1,
 // A jump pressed just before landing still counts, and so does one just after running off an edge.
 buf:0,coyote:0,rose:false,
 jump(pressed,dt){const me=G.me;if(G.rules.fly||G.car||me.st||me.mantle){this.buf=this.coyote=0;return pressed}
  const on=me.vy<=0&&me.y<=World.ground(me.x,me.y,me.z,.45)+.08;this.buf=pressed?.14:Math.max(0,this.buf-dt);
  if(on){this.coyote=!World.flat&&Feel.land(me)&&this.slope(me.x,me.z).s>STEEP?0:.1;this.rose=false}else this.coyote=Math.max(0,this.coyote-dt);
  if(on&&this.buf>0){this.buf=this.coyote=0;this.rose=true;return true}
  if(pressed&&!on&&this.coyote>0&&!this.rose){this.buf=this.coyote=0;this.rose=true;me.vy=8;me.slide=0;return false}
  return pressed}
};
// ---------------------------------------------------------------- your own movement, after the classic Source shooters
// Speed is something you build and keep. The ground pushes you up to speed and rubs it off again; the air does neither.
// Turning while you strafe in the air gains a little, and a jump the moment you land loses nothing.
const Source={
 RUB:5.2,GRIP:7.5,STRAFE:.9,HOP:13.5,TOP:20,
 // Push towards a direction, but only up to the speed asked for in that direction.
 push(a,x,z,wish,max){const add=wish-(a.vx*x+a.vz*z);if(add<=0)return;const v=Math.min(add,max);a.vx+=x*v;a.vz+=z*v},
 cap(a,top){const s=Math.hypot(a.vx,a.vz);if(s>top){a.vx*=top/s;a.vz*=top/s}},
 // A slide starts with a shove, once every second and a half.
 shove(a){const s=Math.hypot(a.vx,a.vz);if(s<1||s>11.8||a.shoved>G.t-1.5&&a.shoved<=G.t)return;const k=Math.min(11.8,s+2.6)/s;a.vx*=k;a.vz*=k;a.shoved=G.t},
 move(a,wx,wz,speed,on,steep,want,down,dt){const len=Math.hypot(wx,wz),x=len?wx/len:0,z=len?wz/len:0,k=Math.min(1,len),s0=Math.hypot(a.vx,a.vz);
  a.touch=on&&!steep?(a.touch||0)+dt:0;
  if(on&&!steep){
   if(a.slide){const s=Math.max(0,s0-s0*.75*dt+(want.crouch&&down>.12?(down*13+s0*.6)*dt:0)),q=s0?Math.min(s,Math.max(s0,15))/s0:1;a.vx*=q;a.vz*=q;if(len)this.steer(a,x,z,k,9*dt);return}
   // The first moment after landing does not rub, so a hop that is a touch late still keeps its speed.
   if(!want.jump&&a.touch>.05&&s0>0){const q=Math.max(0,s0-Math.max(s0,3.2)*this.RUB*dt)/s0;a.vx*=q;a.vz*=q}
   if(len)this.push(a,x,z,speed*k,this.GRIP*Math.max(speed,2)*dt);return}
  if(steep){const S=Feel.slope(a.x,a.z),g=22*G.rules.gravity*dt/(1+S.s*S.s);a.vx-=S.x*g;a.vz-=S.z*g;if((Feel.dust=(Feel.dust||0)-dt)<=0){Feel.dust=.2;Sound.noise(700,.25,.12);View.puff(a.x,a.y+.1,a.z,0xb9a98a)}}
  if(len){if(!steep)this.steer(a,x,z,k,10*(G.rules.air??1)*dt);this.push(a,x,z,this.STRAFE*k,14*(G.rules.air??1)*dt)}
  this.cap(a,Math.max(s0,steep?this.TOP:this.HOP))},
 // Bend the way you travel towards where you push: no speed gained past a walk, and pulling back brakes.
 steer(a,x,z,k,max){const s=Math.hypot(a.vx,a.vz),top=Math.max(s,5.8),dx=x*top*k-a.vx,dz=z*top*k-a.vz,d=Math.hypot(dx,dz);if(d<1e-4)return;const q=Math.min(1,max/d);const turn=a.vx*x+a.vz*z>-.3*s;a.vx+=dx*q;a.vz+=dz*q;const n=Math.hypot(a.vx,a.vz);if(n>top||turn&&n<s&&n>.01){const f=(n>top?top:s)/n;a.vx*=f;a.vz*=f}},
 // Coming down on a steep face turns the fall into speed along it.
 catch(a){const S=Feel.slope(a.x,a.z);if(S.s<=STEEP||!Feel.land(a,.4))return;const k=a.vy/(1+S.s*S.s);a.vx+=S.x*k;a.vz+=S.z*k;this.cap(a,this.TOP)}
};
// Feet hitting the ground: a thud and dust, both bigger the further you fell.
Feel.thump=(a,v)=>{const me=a===G.me;if(!me&&dist(a,G.me)>35)return;const k=clamp((v-7)/14,0,1);Sound.noise(240-k*90,.12+k*.16,(me?.16:.12)+k*.3,me?null:a);if(v>9&&!World.flat)for(let i=0,n=SAVE.potato||SAVE.perf?1:2+Math.round(k*3);i<n;i++){const w=i*2.1+a.x;View.puff(a.x+Math.sin(w)*.5,a.y+.08,a.z+Math.cos(w)*.5,0xc9bda0)}};
// ---------------------------------------------------------------- loot with weight
const Loose={
 list:[],
 toss(l,vx,vy,vz,free=.22){Object.assign(l,{vx,vy,vz,fly:true,free,air:0,wait:Math.max(l.wait||0,.55),hang:.16,rx:R(-.4,.4),rz:R(-.4,.4),wx:R(-9,9),wz:R(-9,9)});this.list.push(l);return l},
 // Throw something so that it comes down around a spot.
 lob(item,x,y,z,tx,ty,tz,up=5){const l=spawnLoot(x,y,z,item,true),t=(up+Math.sqrt(Math.max(1,up*up+40*Math.max(-.6,y-ty))))/20;return this.toss(l,(tx-x)/t,up,(tz-z)/t,t*.8)},
 step(dt){if(!this.list.length)return;if(this.game!==G){this.game=G;this.list=this.list.filter(l=>G.loot.includes(l))}
  const n=Math.max(1,Math.ceil(dt/.025)),h=dt/n;for(const l of this.list)for(let i=0;i<n&&l.fly&&!l.gone;i++)this.move(l,h);
  for(const l of this.list)if(!l.fly&&!l.gone)l.hang=Math.min(.45,l.hang+dt*.9);
  this.list=this.list.filter(l=>{if(l.gone)return false;if(l.fly||l.hang<.45)return true;delete l.hang;return false})},
 move(l,dt){l.air+=dt;l.free-=dt;l.vy-=20*dt;l.rx+=l.wx*dt;l.rz+=l.wz*dt;
  for(const k of['x','z']){const nx=l.x+(k==='x'?l.vx*dt:0),nz=l.z+(k==='z'?l.vz*dt:0),lift=World.flat?0:World.height(nx,nz)-l.y;if(l.free<=0&&(World.blocker(nx,l.y,nz,.4,.16)||lift>.35)){l['v'+k]*=-.42;l.wx*=.6;l.wz*=.6}else{l.x=clamp(nx,-LIMIT,LIMIT);l.z=clamp(nz,-LIMIT,LIMIT)}}
  const g=World.ground(l.x,l.y+.05,l.z,.2);l.y+=l.vy*dt;if(l.y>g)return;l.y=g;
  if(l.vy<-2.4&&l.air<3){l.vy*=-.36;l.vx*=.6;l.vz*=.6;l.wx=R(-7,7);l.wz=R(-7,7);if(dist(l,G.me)<26)Sound.noise(l.id==='ammo'||l.id==='wood'?900:2300,.07,.13,l)}
  else{l.vy=0;const f=Math.exp(-3.4*dt);l.vx*=f;l.vz*=f;l.wx*=f;l.wz*=f;l.rx*=1-6*dt;l.rz*=1-6*dt;const S=l.y-World.height(l.x,l.z)<.06?Feel.slope(l.x,l.z):null;
   // On a hillside it keeps rolling until the ground levels out.
   if(S&&S.s>.3){l.vx-=S.x*11*dt;l.vz-=S.z*11*dt}
   if(Math.hypot(l.vx,l.vz)<.4&&!(S&&S.s>.6)||l.air>4.5)this.rest(l)}},
 // Come to rest, a little apart from whatever is already lying there.
 rest(l){if((l.nudged||0)<3&&l.air<4)for(const o of G.loot)if(o!==l&&!o.gone&&!o.fly&&Math.abs(o.x-l.x)<.6&&Math.abs(o.z-l.z)<.6&&Math.abs(o.y-l.y)<1){const a=R(0,6.283);l.nudged=(l.nudged||0)+1;l.vx=Math.sin(a)*2.4;l.vz=Math.cos(a)*2.4;l.vy=2.2;return}
  l.fly=false;l.vx=l.vy=l.vz=0;const w=World.blocker(l.x,l.y,l.z,.6,.45);if(w)l.y=Math.max(l.y,w.y1-l.y<1.6?w.y1:l.y);Fast.batches().dirty=true},
 // Ammunition, wood and the like drift over to whoever wants them.
 pull(l,me,dt){const dx=me.x-l.x,dy=me.y+.5-l.y,dz=me.z-l.z,d=Math.hypot(dx,dz)||1;if(!l.drawn){if(World.ray(me.x,me.y+1,me.z,-dx/d,(l.y+.4-me.y-1)/d,-dz/d,d).t<d-.35)return;l.drawn=1}l.drawn=Math.min(3,l.drawn+dt*7);const k=Math.min(1,dt*(3+l.drawn*3));l.x+=dx*k;l.z+=dz*k;l.y+=dy*k;l.hang=.3}
};
// ---------------------------------------------------------------- builds need something to stand on
const Support={
 queue:new Set(),doomed:[],
 get on(){return!!(G&&G.rules&&G.rules.build&&(G.rules.fall??G.mode!=='creative'))},
 // Two pieces hold each other when any of their parts touch.
 touch(A,B){for(const a of A)for(const b of B)if(a.x0<b.x1+.14&&a.x1>b.x0-.14&&a.z0<b.z1+.14&&a.z1>b.z0-.14&&a.y0<b.y1+.14&&a.y1>b.y0-.14)return true;return false},
 // Standing on the ground, or on something that is not a build: a house, a rock, a car.
 rooted(p,boxes){for(const b of boxes){for(const[x,z]of[[b.x0,b.z0],[b.x1,b.z0],[b.x0,b.z1],[b.x1,b.z1],[(b.x0+b.x1)/2,(b.z0+b.z1)/2]])if(b.y0-World.height(x,z)<1.55)return true}
  const x=p.x,z=p.z;for(const w of World.near(x,z,4)){if(w.built||w.ghost||w.dead)continue;for(const b of boxes)if(b.x0<w.x1+.12&&b.x1>w.x0-.12&&b.z0<w.z1+.12&&b.z1>w.z0-.12&&b.y0<w.y1+.35&&b.y1>w.y0-.12)return true}return false},
 near(p){return G.builds.filter(o=>o!==p&&!o.doom&&Math.abs(o.x-p.x)<BCELL*1.2&&Math.abs(o.z-p.z)<BCELL*1.2&&Math.abs(o.y-p.y)<BSTOREY+1)},
 // Follow the touching pieces until one of them stands on something. Gives the whole loose group when none does.
 hang(p,boxes=p.boxes){const seen=new Set([p]),line=[[p,boxes]];while(line.length){let i=0;for(let k=1;k<line.length;k++)if(line[k][0].y<line[i][0].y)i=k;/* lowest first: that is where the ground is */const[q,b]=line.splice(i,1)[0];if(this.rooted(q,b))return null;for(const o of this.near(q))if(!seen.has(o)&&this.touch(b,o.boxes)){seen.add(o);line.push([o,o.boxes])}}return[...seen]},
 // Would a planned piece be held up?
 fits(p){return!this.on||!this.hang(p,pieceParts(p).map(s=>{const r=partBox(p,s);return{x0:r.x-r.w/2,x1:r.x+r.w/2,y0:r.y,y1:r.y+r.h,z0:r.z-r.d/2,z1:r.z+r.d/2}}))},
 // Something broke here: everything around it has to prove it still stands.
 lost(b){if(!this.on)return;const x=(b.x0+b.x1)/2,z=(b.z0+b.z1)/2,r=3+Math.max(b.x1-b.x0,b.z1-b.z0)/2;for(const o of G.builds)if(!o.doom&&Math.abs(o.x-x)<r+2.4&&Math.abs(o.z-z)<r+2.4&&o.y>b.y0-BSTOREY-1&&o.y<b.y1+BSTOREY+1)this.queue.add(o)},
 step(dt){if(this.game!==G){this.game=G;this.queue.clear();this.doomed=[];Chips.list=[]}
  if(this.queue.size){let n=0;for(const p of this.queue){this.queue.delete(p);if(p.doom||!G.builds.includes(p))continue;const all=this.hang(p);if(all)all.sort((a,b)=>a.y-b.y||dist(a,p)-dist(b,p)).forEach((q,i)=>{q.doom=.07+Math.min(.9,i*.05);this.doomed.push(q)});if(++n>=3)break}}
  if(this.doomed.length){for(const p of this.doomed)if((p.doom-=dt)<=0){this.crack(p);p.fell=true}this.doomed=this.doomed.filter(p=>!p.fell)}
  Chips.step(dt)},
 // One piece lets go: it breaks right where it is, and only chips are left for a moment.
 crack(p){const boxes=p.boxes.slice();removePiece(p,true);if(!boxes.length||dist(p,G.me)>90)return;for(const b of boxes)Chips.burst(b,boxes.length);if((this.snap||0)<G.t-.06||this.snap>G.t){this.snap=G.t;Sound.noise(760+R(-120,160),.3,.42,p)}}
};
// Wood chips: they pop outwards from a broken build, slow down in the air and shrink to nothing. All drawn as one object.
const Chips={list:[],mesh:null,
 burst(b,parts=1){if(dist({x:(b.x0+b.x1)/2,z:(b.z0+b.z1)/2},G.me)>90)return;const low=SAVE.potato||SAVE.perf,most=low?70:240,n=Math.max(low?1:2,Math.round((low?6:18)/parts)),cx=(b.x0+b.x1)/2,cy=(b.y0+b.y1)/2,cz=(b.z0+b.z1)/2;
  for(let i=0;i<n;i++){if(this.list.length>=most)this.list.shift();const x=R(b.x0,b.x1),y=R(b.y0,b.y1),z=R(b.z0,b.z1),k=R(.14,.34);this.list.push({x,y,z,vx:(x-cx)*.7+R(-1.3,1.3),vy:(y-cy)*.6+R(-.6,1.2),vz:(z-cz)*.7+R(-1.3,1.3),a:R(0,6.3),b:R(0,6.3),w:R(-7,7),k,l:k*R(1.4,3.2),t:0,life:R(.4,.75)})}},
 make(){const m=this.mesh=new THREE.InstancedMesh(Fast.share(View.geo.box),Fast.batches().wood.material/* ready from the start, so the first break costs nothing */,240);m.frustumCulled=false;m.matrixAutoUpdate=false;m.fixed=true;m.count=0;m.castShadow=false;m.receiveShadow=true;this.scene=View.scene;View.scene.add(m);this.d=this.d||new THREE.Object3D();return m},
 step(dt){if(!this.list.length){if(this.mesh&&this.scene===View.scene&&this.mesh.count){this.mesh.count=0;this.mesh.visible=false}return}
  const m=this.scene===View.scene&&this.mesh||this.make(),d=this.d,drag=Math.exp(-3.2*dt);let n=0;this.list=this.list.filter(c=>(c.t+=dt)<c.life);
  for(const c of this.list){c.x+=c.vx*dt;c.y+=c.vy*dt;c.z+=c.vz*dt;c.vx*=drag;c.vy*=drag;c.vz*=drag;c.a+=c.w*dt;const u=c.t/c.life,s=u<.35?1:1-(u-.35)/.65;d.position.set(c.x,c.y,c.z);d.rotation.set(c.a,c.b,0);d.scale.set(c.l*s,c.k*.35*s,c.k*s);d.updateMatrix();m.setMatrixAt(n++,d.matrix)}
  m.count=n;m.visible=n>0;if(n)Fast.touch(m.instanceMatrix,0,n*16)}
};
