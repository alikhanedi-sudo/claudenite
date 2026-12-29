'use strict';
// The shots: each sets a scene up in the running game, then moves it on one frame at a time. `cam` is where the film camera stands.
const Film={
 cam:null,shot:null,
 open(name,W,H,F){const S=this.shot=SHOTS[name];this.dt=1/F;App.loop=()=>{};PC.refused=()=>{};PC.ask=()=>{};$('device').hidden=true;
  Object.assign(SAVE,{quality:S.quality||'high',renderScale:100,autoRes:false,tips:'off',view:'third',weather:100,device:'pc',fps:0,res:0});Sound.start=()=>{};View.ratio=()=>1;
  document.body.classList.add('full');for(const[k,v]of[['w',W],['h',H]])Object.defineProperty(Fast,k,{get:()=>v,set(){}});View.ren.setPixelRatio(1);const draw=View.ren.render.bind(View.ren);
  View.ren.render=(s,c)=>{const k=this.cam;if(k){c.position.set(...k.p);c.up.set(Math.sin(k.roll||0),Math.cos(k.roll||0),0);c.lookAt(...k.l);c.up.set(0,1,0);c.fov=k.fov||50;c.near=k.near||.1;c.far=k.far||2600;c.updateProjectionMatrix();if(View.sky&&s===View.scene)View.sky.position.copy(c.position)}
   if(!this.quiet)draw(s,c)};const sees=View.sees;View.sees=(...a)=>!!this.cam||sees.apply(View,a);this.draw=draw;
  S.init?.();return{frames:Math.round(S.len*F),type:S.alpha?'webp':'jpg'}},
 // Draw only the frames that are kept: the others still play.
 frame(i,keep){const S=this.shot,dt=this.dt;this.quiet=!keep;window.NOW+=dt*1000;S.step(i*dt,dt,i);if(!keep)return'';const c=View.ren.domElement;return S.alpha?c.toDataURL('image/webp',.93):c.toDataURL('image/jpeg',.93)}};
const mix3=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k);

const ez=t=>{t=clamp(t,0,1);return t*t*(3-2*t)},span=(t,a,b)=>clamp((t-a)/(b-a),0,1);
// ---- Clawd in three dimensions: the terminal mascot, box for box ----
const Clawd={
 make(k=1,glow=0x2a1008,tone=0xdd7c5b){const o=new THREE.Group(),b=new THREE.Group(),skin=new THREE.MeshLambertMaterial({color:tone,emissive:glow}),dark=new THREE.MeshLambertMaterial({color:0x1a1210}),box=(w,h,d,x,y,z,m,p)=>{const q=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);q.position.set(x,y,z);q.castShadow=q.receiveShadow=true;p.add(q);return q},pivot=(x,y,z,p)=>{const g=new THREE.Group();g.position.set(x,y,z);p.add(g);return g};
  const u=.1*k;o.add(b);b.position.y=2*u;const legs=[-4.5,-2.5,2.5,4.5].map(x=>{const g=pivot(x*u,2.05*u,0,o);box(u*.98,2.1*u,2.6*u,0,-1.02*u,0,skin,g);return g});
  box(12*u,8*u,5*u,0,4*u,0,skin,b);const eyes=[-3.5,3.5].map(x=>box(u,2*u,.3*u,x*u,5*u,2.5*u,dark,b)),arms=[-1,1].map(s=>{const g=pivot(s*6*u,3*u,0,b);box(2*u,2*u,2.6*u,s*u,0,0,skin,g);return g});return{o,b,legs,eyes,arms,u}},
 // walk: how far through a step; hop 0..1 height; blink; look -1..1
 pose(c,{walk=0,go=0,squash=0,blink=0,arms=0,lean=0,wave=0,look=0}={}){c.legs.forEach((g,i)=>{const a=Math.sin(walk+(i%2?Math.PI:0));g.rotation.x=a*.7*go;g.position.y=2.05*c.u+Math.max(0,Math.cos(walk+(i%2?Math.PI:0)))*.5*c.u*go});c.b.scale.set(1+squash*.5,1-squash,1+squash*.5);c.b.rotation.z=lean;c.b.position.y=2*c.u+Math.abs(Math.sin(walk))*.6*c.u*go;c.eyes.forEach((e,i)=>{e.scale.y=1-.9*blink;e.position.x=((i?3.5:-3.5)+look)*c.u});c.arms.forEach((g,i)=>g.rotation.z=(i?1:-1)*(arms+(i?wave:0)))}};
// ---- a match with nothing on screen but the world ----
const Set_={
 match(mode,o={}){SAVE.mode=mode;Object.assign(SAVE,o);App.play();if(mode==='br'||mode==='zero'){Spawn.end();Match.leave();G.storm.r=G.storm.nr=4000}},
 // Clear haze, as far as the film camera sees.
 haze(near,far){const f=View.scene.fog;f.near=near;f.far=far},
 me(id,x,z,yaw){const me=G.me;Object.assign(me,{st:null,x,z,yaw,vx:0,vy:0,vz:0,hp:100,sh:100,alive:true});me.y=World.height(x,z);G.yaw=yaw;G.pitch=0;me.outfit=id;View.redress();return me},
 give(ids,sel=1){const me=G.me;ids.forEach((id,i)=>me.slots[i+1]={id,r:4,clip:WEAPONS[id]?.mag||9,n:3});me.sel=sel;me.ammo={light:999,medium:999,shells:99,heavy:99,rockets:20};me.mats=me.brick=me.metal=500},
 away(){for(const a of G.actors)if(a!==G.me){a.alive=false;a.removed=true}},
 show(dt){View.frame(dt,Fast.w,Fast.h)},
 roll(n,dt=1/30,f){Film.quiet=true;for(let i=0;i<n;i++){window.NOW+=dt*1000;f?.();View.frame(dt,Fast.w,Fast.h)}}};
const SHOTS={
 // The plane crosses the island at sunset; the logo lands on this.
 fly:{len:7,init(){Set_.match('br');G.ship.dx=.9;G.ship.dz=-.436;G.ship.d=250;Match.update(.01);Film.cam={p:[-300,230,-330],l:[0,40,40],fov:46};Set_.roll(60);View.setTime('sunset')},
  step(t,dt){G.ship.d+=30*dt;G.ship.x=G.ship.dx*(G.ship.d-SHIP_R);G.ship.z=G.ship.dz*(G.ship.d-SHIP_R);G.me.x=G.ship.x;G.me.z=G.ship.z;G.me.y=SHIP_Y;const k=t/7;Film.cam={p:[-190+60*k,214-6*k,-330+30*k],l:[-60+70*k,128-14*k,-60],fov:48,roll:-.05+.07*k};if(View.snow)View.snow.geometry.setDrawRange(0,0);Set_.show(dt)}},
 // Out of the plane and down: a skydiver, and Clawd without a parachute.
 dive:{len:6,init(){Set_.match('br');const me=G.me;me.outfit='streetrunner';View.redress();Object.assign(me,{st:'dive',x:60,z:-70,y:170});this.c=Clawd.make(1.15);View.scene.add(this.c.o);this.mates=G.actors.slice(1,6);this.mates.forEach((a,i)=>{Object.assign(a,{st:'dive',x:60+[-9,8,-15,16,3][i],z:-70+[9,14,24,30,40][i],y:166-i*5});a.bot.land={x:120+i*10,z:30}});G.yaw=.8;Set_.roll(50,1/30,()=>{me.st='dive'})},
  step(t,dt){const me=G.me,all=[me,...this.mates];for(const a of all){a.st=a.y<70?'glide':'dive';const s=a.st==='dive'?25:9;a.y-=s*dt;a.x+=Math.sin(.8)*(a.st==='dive'?9:13)*dt;a.z+=Math.cos(.8)*(a.st==='dive'?9:13)*dt;a.yaw=.8;a.pitch=-.3}
   const c=this.c;c.o.position.set(me.x+1.9+Math.sin(t*1.7)*.35,me.y+.75+Math.sin(t*2.3)*.3,me.z+.4);c.o.rotation.set(-.35+Math.sin(t*3)*.25,2.75+Math.sin(t*1.3)*.4,Math.sin(t*2.1)*.5);Clawd.pose(c,{walk:t*30,go:1,arms:1.1+Math.sin(t*40)*.35});
   Film.cam={p:[me.x+3.2-t*.3,me.y+2.1-t*.05,me.z-4.3],l:[me.x+.9,me.y+.65+(me.st==='glide'?.7:0),me.z+1],fov:60,roll:Math.sin(t*1.1)*.08};Set_.show(dt)}},
 // The first versions are not saved anywhere, so this is a stand-in built from the update log: boxes on a flat field, seen like `spray` below.
 raw:{len:3.5,init(){const s=this.s=new THREE.Scene();s.background=new THREE.Color(0x87c5ee);s.add(new THREE.HemisphereLight(0xffffff,0x8a9a70,.95));const sun=new THREE.DirectionalLight(0xffffff,.55);sun.position.set(-3,6,-4);s.add(sun);
   const box=(w,h,d,x,y,z,c,p=s)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshLambertMaterial({color:c}));m.position.set(x,y,z);p.add(m);return m};
   box(400,1,400,0,-.5,0,0x5fae4a);box(7,.04,200,0,.02,60,0x6b6b6b);for(const[x,z,h,c]of[[-13,16,9,0xb5523c],[12,20,11,0xc9c2b4],[-12,38,7,0xd9b04a],[13,44,8,0x5b86c4],[-14,62,12,0xc9c2b4],[12,70,7,0xb5523c]])box(10,h,12,x,h/2,z,c);
   for(let i=0;i<14;i++){const x=(i%2?-1:1)*(6+i%3*1.4),z=9+i*7;box(.5,2,.5,x,1,z,0x7a4a24);box(2.4,2.6,2.4,x,3.2,z,0x2f7d32)}
   this.foes=[[-3,9,0xd94a3a],[2.5,11,0x3a78d9],[-.5,14,0xe0a83a],[3.5,17,0x8a4fd0]].map(([x,z,c])=>{const g=new THREE.Group();g.position.set(x,0,z);s.add(g);box(.55,.75,.32,0,1.1,0,c,g);box(.36,.36,.36,0,1.7,0,0xe8b48a,g);g.legs=[-1,1].map(k=>{const p=new THREE.Group();p.position.set(k*.15,.75,0);g.add(p);box(.2,.75,.24,0,-.37,0,0x33415c,p);return p});box(.16,.16,.7,-.36,1.25,-.35,c,g);box(.1,.16,.75,-.2,1.32,-.65,0x222222,g);return g});
   const h=this.hand=new THREE.Group();s.add(h);box(.09,.13,.75,0,0,0,0x2b2b2b,h);box(.07,.2,.1,0,-.13,.02,0x2b2b2b,h);box(.07,.22,.08,0,-.15,-.12,0x444444,h);box(.13,.13,.5,.05,-.2,.3,0xe23f9a,h).rotation.x=.3;box(.12,.12,.12,.02,-.15,.06,0xe8b48a,h);
   this.fire=new THREE.Mesh(new THREE.BoxGeometry(.16,.16,.16),new THREE.MeshBasicMaterial({color:0xffe14a}));h.add(this.fire);this.fire.position.z=-.48;this.c=new THREE.PerspectiveCamera(66,16/9,.05,500);s.add(this.c)},
  step(t){this.foes.forEach((g,i)=>{const dead=t>.9+i*.62?Math.min(1,(t-.9-i*.62)*5):0;g.position.z-=dead?0:.012;if(!dead)g.position.x+=Math.sin(t*3+i*2)*.02;g.rotation.x=dead*1.57;g.visible=t<2+i*.62;g.legs.forEach((l,k)=>l.rotation.x=dead?0:Math.sin(t*9+k*Math.PI+i)*.6)});
   const live=this.foes.findIndex((g,i)=>t<.9+i*.62),f=this.foes[Math.max(0,live)],shot=live>=0&&t>.45&&Math.floor(t*10)%2;this.x=(this.x??0)+((f.position.x)-(this.x??0))*.12;this.c.position.set(0,1.6,0);this.c.lookAt(this.x,1.25,f.position.z);this.c.updateMatrixWorld();
   this.hand.position.copy(this.c.localToWorld(new THREE.Vector3(.24,-.2,-.55+(shot?.05:0))));this.hand.quaternion.copy(this.c.quaternion);this.fire.visible=!!shot;View.ren.shadowMap.needsUpdate=false;Film.cam=null;Film.draw(this.s,this.c)}},
 // First person, full spray down a street.
 spray:{len:3,init(){Set_.match('br');Set_.away();SAVE.view='first';SAVE.fov=66;Set_.me('streetrunner',-102,-32,0);Set_.give(['rifle']);this.foes=[];['starscout','sheriff','breacher','neonmedic'].forEach((id,i)=>{const a=makeActor('Foe',0x8a4b3a,true);Bots.setup(a,i);a.bot.passive=true;a.outfit=id;Object.assign(a,{st:null,x:-102+[-3,2.5,-.5,3.5][i],z:-32+[5.5,7,8.5,10][i],yaw:Math.PI,hp:70,mats:0});a.y=World.height(a.x,a.z);a.slots[1]={id:'smg',r:2,clip:30};a.sel=1;G.actors.push(a);View.addActor(a);this.foes.push(a)});Set_.roll(40)},
  step(t,dt){const me=G.me,live=this.foes.find(a=>a.alive);for(const a of this.foes){if(a.alive){a.x+=Math.sin(t*3+a.z)*2.2*dt;a.vx=Math.sin(t*3+a.z)*2.2;a.vz=-1.5;a.z-=1.5*dt}tickActor(a,dt)}
   if(live){const dx=live.x-me.x,dz=live.z-me.z,dy=live.y+1.25-me.y-1.6;G.yaw=turnTo(G.yaw,Math.atan2(dx,dz)-Recoil.side,Math.min(1,dt*13));G.pitch+=(Math.atan2(dy,Math.hypot(dx,dz))-Recoil.up-G.pitch)*Math.min(1,dt*13)}
   App.fire=t>.35&&!!live;if(App.fire)App.pressed=true;G.t+=dt;App.control(dt);tickActor(me,dt);tickShots(dt);Film.cam=null;App.draw(dt)}},

 // Ramps and walls thrown up at a run, up into the sky.
 build:{len:3.5,init(){Set_.match('br');Set_.away();Set_.me('nightglow',60,-60,0);Set_.give(['shotgun']);G.rules.infinite=true;this.c=Clawd.make(1);View.scene.add(this.c.o);this.n=0;Set_.roll(30)},
  step(t,dt){const me=G.me,run=8.6,z0=-60;me.z=z0+t*run;const want=Math.max(0,(me.z-z0))*BSTOREY/BCELL;me.y=World.height(60,-60)+want;me.vz=run;me.vx=0;me.air=0;me.sprinting=true;G.yaw=me.yaw=0;
   const n=Math.floor((me.z-z0+4.5)/BCELL);while(this.n<=n){const z=z0+2.4+this.n*BCELL,y=World.height(60,-60)+this.n*BSTOREY;for(const p of[{type:'ramp',x:60,z,y,dx:0,dz:1,yaw:0},...(this.n%2?[{type:'wall',x:60-2.4,z,y,yaw:Math.PI/2}]:[])]){const k={...p,...this.plan(p.type,z,y,p)};k.by=me;k.m=['wood','brick','metal'][this.n>>1&1?1:this.n%3===2?2:0];k.born=G.t;try{makePiece(k);Builds.moving.add(k)}catch(e){console.log(e.message)}}this.n++}
   G.t+=dt;Support.step?.(0);const c=this.c;c.o.position.set(61.3,me.y-1.65,me.z-2.2);c.o.rotation.set(0,0,0);Clawd.pose(c,{walk:t*34,go:1,arms:.2,lean:Math.sin(t*17)*.08});
   Film.cam={p:[60+4.6-t*.4,me.y+2.7-t*.1,me.z-5.6+t*.3],l:[59.6,me.y+1.5,me.z+2.2],fov:60,roll:.05};Set_.show(dt)},
  // Ask the game for the plan of a piece as if standing just before it.
  plan(type,z,y,p){const a={x:type==='wall'?60:60,z:z-BCELL*.9,y,yaw:0,vx:0,vz:0};const q=piecePlan(a,type,type==='wall'?(p.x<60?-Math.PI/2:Math.PI/2):0,0);return{...q,z,y,x:type==='wall'?p.x:60,mx:undefined}}},
 // The storm wall coming down the road.
 storm:{len:3.5,init(){Set_.match('br');Set_.away();Set_.me('emberlord',-102,-20,Math.PI);G.me.sprinting=true;Object.assign(G.storm,{x:-102,z:-260,r:262,i:2});Set_.roll(40)},
  step(t,dt){const me=G.me;me.z-=8.4*dt;me.vz=-8.4;me.y=World.height(me.x,me.z);G.yaw=me.yaw=Math.PI;G.storm.r=256-t*9.6;G.storm.nr=30;G.t+=dt;Film.cam={p:[-102+2.4,me.y+1+t*.25,me.z-5],l:[-102.4,me.y+1.9,me.z+3],fov:56,roll:-.05};Set_.show(dt)}},
 // Deathrun: along the course's own path, hop by hop, with Clawd one jump behind.
 run:{len:5,init(){SAVE.run={levels:20,diff:'easy'};Set_.match('deathrun');G.me.outfit='sloperacer';View.redress();const P=[];for(const l of G.run.levels.slice(0,5)){P.push({x:l.x,y:l.y,z:l.z});for(const f of l.path){const q=f();P.push({x:q.x,y:q.y,z:q.z})}}
   // One line through it all: a hop wherever the ground stops.
   this.T=[];let t=0;for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],d=Math.hypot(b.x-a.x,b.z-a.z);if(d<.5)continue;const T=d/8.2;this.T.push({a,b,t0:t,t1:t+T,hop:d>3});t+=T}this.c=Clawd.make(.72);View.scene.add(this.c.o);Set_.roll(20)},
  at(t){const s=this.T.find(s=>t<s.t1)||this.T[this.T.length-1],k=span(t,s.t0,s.t1),h=s.hop?1.25*4*k*(1-k):0;return{x:s.a.x+(s.b.x-s.a.x)*k,y:s.a.y+(s.b.y-s.a.y)*k+h,z:s.a.z+(s.b.z-s.a.z)*k,vy:s.hop?(1-2*k)*8:0,air:s.hop?.3:0,yaw:Math.atan2(s.b.x-s.a.x,s.b.z-s.a.z),k}},
  step(t,dt){const me=G.me,p=this.at(t+1.2),q=this.at(t+.75),v={x:Math.sin(p.yaw),z:Math.cos(p.yaw)};Object.assign(me,{x:p.x,y:p.y,z:p.z,vx:v.x*8.2,vz:v.z*8.2,vy:p.vy,air:p.air,yaw:p.yaw,sprinting:true});G.yaw=turnTo(G.yaw,p.yaw,.3);G.run.clock+=dt;G.t+=dt;
   const c=this.c;c.o.position.set(q.x,q.y,q.z);c.o.rotation.y=q.yaw+Math.sin(t*2)*.3;Clawd.pose(c,{walk:t*30,go:1,arms:q.air?1.2:.2,squash:q.air?-.12:.06});
   const e=this.e||(this.e={x:p.x,y:p.y,z:p.z}),u=1-Math.exp(-7*dt);e.x+=(p.x-e.x)*u;e.y+=(p.y-e.y)*u;e.z+=(p.z-e.z)*u;Film.cam={p:[e.x-5.4+t*.3,e.y+2.7,e.z+3.6],l:[e.x+2.6,e.y+.7,e.z-.4],fov:62,roll:-.05};Set_.show(dt)}},
 ...Object.fromEntries(['saltgate','belmare','frostholm','kestrel'].map((id,i)=>['map'+i,{len:2,init(){Set_.match('bomb',{bombMap:id});Set_.away();G.me.y=-40;const m=Bomb;this.o=[m.X+m.W*m.C/2,m.Z+m.H*m.C/2];Object.assign(G.me,{x:this.o[0],z:this.o[1]});View.actors.forEach(v=>v.o.visible=false);Film.cam={p:[this.o[0],90,this.o[1]-90],l:[this.o[0],0,this.o[1]]};Set_.roll(30)},
  step(t,dt){const a=[.6,2.4,-.7,3.6][i]+t*.22,r=86-t*7,[x,z]=this.o;Film.cam={p:[x+Math.sin(a)*r,World.height(x,z)+50-t*4,z+Math.cos(a)*r],l:[x,World.height(x,z)+2,z],fov:44};G.t+=dt;Set_.show(dt);}}])),
 // Bomb Defusal: a Separatist plants at A while two others hold the angles.
 plant:{len:3,init(){Set_.match('bomb',{bombMap:'saltgate'});const b=G.bomb,sep=Bomb.team('sep'),A=Bomb.spots('A'),o=A[Math.floor(A.length/2)];Buy.close?.();b.phase='live';b.t=60;this.a=sep.find(a=>a.bot);this.o=o;sep.filter(a=>a!==this.a).slice(0,2).forEach((a,i)=>{Object.assign(a,{x:o.x+[-2.6,2.9][i],z:o.z+[1.6,2.2][i],yaw:[-1,1][i]*.7});a.y=World.height(a.x,a.z);a.slots[1]={id:'rifle',r:0,clip:30};a.sel=1;a.ok=1});for(const a of G.actors)if(a!==this.a&&!a.ok){a.removed=true;a.alive=a===G.me}
   Object.assign(this.a,{x:o.x,z:o.z,y:World.height(o.x,o.z),yaw:Math.PI,sel:0});b.c4.by=this.a;Object.assign(G.me,{x:o.x+20,z:o.z+20});Bomb.start(this.a);Set_.roll(30)},
  step(t,dt){const a=this.a,o=this.o;G.t+=dt;if(a.task&&Bomb.work)Bomb.work(a,dt);for(const q of G.actors)if(q.ok)moveActor(q,0,0,{},dt);if(a.task)moveActor(a,0,0,{crouch:true},dt);a.pitch=-.9;const y=World.height(o.x,o.z);Film.cam={p:[o.x+2.6-t*.9,y+.75+t*.18,o.z-3.4-t*.25],l:[o.x,y+.95,o.z+.4],fov:46,roll:.04};G.me.removed=true;Set_.show(dt)}},
 // ... and the bomb goes off.
 blast:{len:2.4,init(){SHOTS.plant.init.call(this);const c=G.bomb.c4;Object.assign(c,{set:true,by:null,x:this.o.x,y:World.height(this.o.x,this.o.z),z:this.o.z});G.bomb.phase='planted';G.bomb.t=5;for(const a of G.actors)a.removed=true},
  step(t,dt){const o=this.o,c=G.bomb.c4,y=World.height(o.x,o.z);G.t+=dt;if(t>.3&&!this.b){this.b=1;Bomb.blow()}if(c.burn<3)Bomb.burn(c,dt);const k=this.b?Math.max(0,1-(t-.3)*1.3):0;Film.cam={p:[o.x-9+Math.sin(t*90)*.35*k,y+17+Math.cos(t*77)*.35*k,o.z-27-t],l:[o.x,y+3,o.z],fov:58};Set_.show(dt)}},
 // Two guards go down with body physics.
 fall:{len:2,init(){SHOTS.plant.init.call(this);const o=this.o,L=this.L=G.actors.filter(a=>a.ok);L.forEach((a,i)=>{Object.assign(a,{x:o.x+[-1.5,1.3][i],z:o.z+[0,.9][i],yaw:Math.PI+[-.3,.25][i]});a.y=World.height(a.x,a.z)});Object.assign(this.a,{removed:true,alive:false});this.by={x:o.x,z:o.z-12,y:0,name:''};Set_.roll(20)},
  step(t,dt){const o=this.o,y=World.height(o.x,o.z);G.t+=dt;this.L.forEach((a,i)=>{if(a.alive){moveActor(a,0,0,{},dt);if(t>.25+i*.4){a.alive=false;Ragdoll.add(a,this.by,i?'arm':'head')}}else Ragdoll.step(a,dt)});G.me.removed=true;Film.cam={p:[o.x+.5-t*.35,y+1.25,o.z-3.6+t*.2],l:[o.x,y+.8,o.z+.6],fov:52,roll:.03};Set_.show(dt)}},
 // A teammate with a bandage gets a downed one up.
 revive:{len:2,init(){Set_.match('br');Set_.away();const me=Set_.me('shaggy',-102,-26,-1.57),a=this.q=makeActor('Mate',0x8a4b3a,true);Bots.setup(a,1);a.outfit='neonmedic';Object.assign(a,{st:null,x:-103.3,z:-26,yaw:1.57,hp:80,down:true,team:me.team||1});a.y=World.height(a.x,a.z);G.actors.push(a);View.addActor(a);me.slots[1]={id:'bandage',r:0,n:3};me.sel=1;Set_.roll(30)},
  step(t,dt){const me=G.me,q=this.q;G.t+=dt;if(t<1.15){moveActor(me,0,0,{crouch:true},dt);me.revive={t:q,left:1};if(t<.5)moveActor(q,.5,0,{},dt);else moveActor(q,0,0,{},dt)}else{if(q.down){q.down=false;q.hp=45;me.revive=null}moveActor(me,0,0,{},dt);moveActor(q,0,0,{},dt)}
   Film.cam={p:[-102.6+t*.3,me.y+1.25,-29.4],l:[-102.6,me.y+.75,-26],fov:46};Set_.show(dt)}},
 // Creative: a buggy off a ramp, in a field where anything can be put down.
 creative:{len:3.5,init(){Set_.match('creative',{creativeMap:'flat'});const me=Set_.me('penguin',0,0,0);G.cars.push({x:0,z:-26,y:0,yaw:0,v:0});this.car=G.cars[0];this.n=0;this.c=Clawd.make(1.3);View.scene.add(this.c.o);me.removed=true;Set_.roll(30)},
  // A fort goes up piece by piece while the buggy circles it.
  PLAN:(()=>{const o=[];for(let f=0;f<3;f++)for(const[i,j]of[[0,0],[1,0],[1,1],[0,1]]){for(const[t,dx,dz,yaw]of[['wall',i?1:-1,0,i?Math.PI/2:-Math.PI/2],['wall',0,j?1:-1,j?0:Math.PI]])o.push([t,i,j,f,yaw]);o.push(['floor',i,j,f+1,0])}return o})(),
  step(t,dt){const B=BCELL,want=Math.floor(span(t,.1,2.7)*this.PLAN.length);while(this.n<want){const[type,i,j,f,yaw]=this.PLAN[this.n++],cx=B*(i+.5),cz=B*(j+.5)+B*2,y=World.height(cx,cz)+f*BSTOREY,q=piecePlan({x:cx,z:cz,y:type==='floor'?y-BSTOREY:y,yaw,vx:0,vz:0},type,yaw,0),k={...q,y};if(type==='floor'){k.x=cx;k.z=cz}k.by=G.me;k.m=['wood','brick','metal'][f];k.born=G.t;makePiece(k);Builds.moving.add(k)}
   const a=-2.4+t*.9,r=15,ox=B,oz=B*3,c=this.car;c.x=ox+Math.sin(a)*r;c.z=oz+Math.cos(a)*r;c.yaw=a+Math.PI/2;c.y=World.height(c.x,c.z);const d=this.c;d.o.position.set(c.x,c.y+1.05,c.z);d.o.rotation.y=c.yaw;Clawd.pose(d,{arms:.9+Math.sin(t*20)*.3,squash:Math.sin(t*22)*.04});
   G.t+=dt;{const b=a-.42,R=r+7.5;Film.cam={p:[ox+Math.sin(b)*R,c.y+2.3,oz+Math.cos(b)*R],l:[ox+(c.x-ox)*.72,c.y+2.1+t*.4,oz+(c.z-oz)*.72],fov:56,roll:-.03}};Set_.show(dt)}},
};
// ---- the studio: characters and gear alone, on nothing, for the film to put on its own colours ----
const Studio={
 open(){const V=View,s=this.scene=V.scene=new THREE.Scene();V.ren.setClearColor(0,0);V.ren.shadowMap.enabled=true;s.add(new THREE.HemisphereLight(0xdfe6ff,0x4a3a78,.85));const key=new THREE.DirectionalLight(0xfff0dc,1.1);key.position.set(2.6,4.6,5);key.castShadow=true;key.shadow.mapSize.set(2048,2048);key.shadow.bias=-.0006;key.shadow.normalBias=.02;Object.assign(key.shadow.camera,{left:-3.6,right:3.6,top:3.6,bottom:-3.6,near:1,far:16});s.add(key,key.target);const rim=new THREE.DirectionalLight(0xc9a6ff,1.3);rim.position.set(-3.4,3.2,-4.5);s.add(rim);return s},
 who(id,n=0){const a=makeActor('x',0x4b5d78,null);a.outfit=id;View.made=n*2;const v=View.fighter(a);this.bare(v);return{a,v}},
 bare(v){v.o.visible=v.root.visible=v.j.head.visible=true;v.hand.visible=v.far.visible=v.chute.visible=v.flash.visible=false;for(const a of v.j.arms)a.upper.visible=a.fore.visible=true}};
const SKINS=Object.keys(OUTFITS).filter(k=>!OUTFITS[k].npc&&!k.includes('~')),PICKS=Object.keys(PICKAXES).filter(k=>!PICKAXES[k].npc),spinIn=t=>{const k=1-Math.pow(1-clamp(t/.42,0,1),3);return -4.6*(1-k)+.28-t*.32};
Object.assign(SHOTS,{
 // One second for each skin: whips round, lands in a pose.
 skins:{len:SKINS.length,alpha:true,init(){Studio.open();this.L=SKINS.map((id,i)=>Studio.who(id,i));this.L.forEach(q=>q.v.o.visible=false)},
  POSE:['confident','crossed','tactical','relaxed','casual'],
  step(t,dt,i){const F=Math.round(1/dt),n=Math.floor(i/F),u=(i%F)*dt,q=this.L[n];if(!q)return;this.L.forEach((o,k)=>o.v.o.visible=k===n);View.actors=[q.v];const act={champion:'flex',nobody:'salute',streetrunner:'groove',sloperacer:'cheer',penguin:'shrug',denimghost:'shred'}[SKINS[n]],P=act&&u>.3?Rig.emotePose({emote:act,et:u-.3+.4}):Stances.list[this.POSE[n%5]](u*1.5+n);q.v.o.rotation.y=spinIn(u);View.pose(q.v,P,dt);
   Film.cam={p:[0,1.12,5.4-u*.25],l:[0,1.0,0],fov:24};View.ren.render(View.scene,View.cam)}},
 // The same skin in other colours, a new one every few frames.
 styles:{len:2,alpha:true,init(){Studio.open();const id='streetrunner',R=Styles.rows(id);this.L=[];for(let k=0;k<12;k++){const c=R.map((r,j)=>k?(k*(j+1)+j)%(r.length-1):0).join('');this.L.push(Studio.who(Styles.fit(id+(k?'~'+c:''))))}},
  step(t,dt,i){const n=Math.min(11,Math.floor(t/(2/12)));this.L.forEach((q,k)=>{q.v.o.visible=k===n;q.v.o.rotation.y=.35-t*.35});View.actors=[this.L[n].v];View.pose(this.L[n].v,Stances.list.crossed(t*1.4),dt);Film.cam={p:[0,1.12,5.4],l:[0,1,0],fov:24};View.ren.render(View.scene,View.cam)}},
 // One second for each pickaxe, turning.
 picks:{len:PICKS.length,alpha:true,init(){Studio.open();this.L=PICKS.map(id=>{const g=new THREE.Group(),m=new THREE.Group();View.scene.add(g);g.add(m);View.meshes(View.shapes('film'+id,()=>Models.weapon(id,'#ffc43d').body),m);const b=new THREE.Box3().setFromObject(m),c=b.getCenter(new THREE.Vector3()),z=b.getSize(new THREE.Vector3());m.position.set(-c.x,-c.y,-c.z);g.scale.setScalar(1.75/Math.max(z.x,z.y,z.z));g.visible=false;this.z=z;return g})},
  step(t,dt,i){const F=Math.round(1/dt),n=Math.floor(i/F),u=(i%F)*dt;this.L.forEach((g,k)=>g.visible=k===n);const g=this.L[n];g.rotation.set(-Math.PI/2,0,0);g.rotation.order='YXZ';g.rotation.y=Math.PI/2+spinIn(u)*1.0+.25;Film.cam={p:[0,0,5],l:[0,0,0],fov:24};View.ren.render(View.scene,View.cam)}},
 // One still of each gun from the side.
 guns:{len:GUNS().length/30,alpha:true,init(){Studio.open();this.L=GUNS().map(id=>{const g=new THREE.Group(),m=new THREE.Group();View.scene.add(g);g.add(m);m.add(View.gun(id,4));const b=new THREE.Box3().setFromObject(m),c=b.getCenter(new THREE.Vector3()),z=b.getSize(new THREE.Vector3());m.position.set(-c.x,-c.y,-c.z);g.scale.setScalar(1.9/Math.max(z.z,z.y*2));g.rotation.y=-Math.PI/2+.22;g.rotation.x=.0;return g})},
  step(t,dt,i){this.L.forEach((g,k)=>g.visible=k===i);Film.cam={p:[0,.35,5],l:[0,0,0],fov:24};View.ren.render(View.scene,View.cam)}},
 // A character drawn as wire from the ground up, then made solid.
 wire:{len:3,alpha:true,init(){Studio.open();View.ren.localClippingEnabled=true;this.q=Studio.who('ironknight',3);this.lo=new THREE.Plane(new THREE.Vector3(0,-1,0),0);this.hi=new THREE.Plane(new THREE.Vector3(0,1,0),0);this.top=new THREE.Plane(new THREE.Vector3(0,-1,0),0);this.M=new Set();this.q.v.o.traverse(o=>{if(o.material)for(const m of[].concat(o.material))this.M.add(m)})},
  step(t,dt){const v=this.q.v,W=span(t,.05,1.25)*2.3,Y=ez(span(t,1.15,2.25))*2.4;View.actors=[v];v.o.rotation.y=-.9+t*.45;View.pose(v,Stances.list.confident(t+1),dt);Film.cam={p:[0,1.12,5.4],l:[0,1.05,0],fov:24};const R=View.ren;this.lo.constant=Y;this.hi.constant=-Y;this.top.constant=W;
   R.autoClear=false;R.clear();for(const m of this.M){m.clippingPlanes=[this.hi,this.top];m.wireframe=true;m.needsUpdate=!this.on}R.render(View.scene,View.cam);for(const m of this.M){m.wireframe=false;m.clippingPlanes=[this.lo];m.needsUpdate=false}R.render(View.scene,View.cam);this.on=1}},
 // Everybody, dancing the same dance.
 crew:{len:6,init(){Lobby.build();this.s=View.scene;Lobby.main.g.visible=false;Lobby.pads.forEach(p=>{p.g.visible=false;if(p.beam)p.beam.visible=false});this.s.children.filter(o=>o.isMesh&&o.geometry.type==='CylinderGeometry').forEach(o=>o.visible=false);View.actors.forEach(v=>v.o.visible=false);
   const rows=[4,5,6,5,5];let n=0;this.L=[];rows.forEach((c,r)=>{for(let i=0;i<c&&n<SKINS.length;i++,n++){const q=Studio.who(SKINS[(n*7)%SKINS.length],n);q.v.o.position.set((i-(c-1)/2)*1.42,-.33,-r*1.2-.9);this.L.push(q)}});this.c=Clawd.make(.6,0,0xb95f42);this.s.add(this.c.o);this.c.o.position.set(0,-.33,.75)},
  step(t,dt){const D=['disco','groove','kazak'][Math.min(2,Math.floor(t/2))],u=t%2;Lobby.time.value=t;const m=Lobby.mood.value;m.set(.42,.26,1);View.actors=[];this.L.forEach((q,i)=>{View.pose(q.v,Rig.emotePose({emote:D,et:t*1.0}),dt)});const c=this.c,b=t*Math.PI*2;c.o.position.y=-.33+Math.abs(Math.sin(b))*.42;c.o.rotation.y=Math.sin(b/2)*.5;Clawd.pose(c,{squash:.16*Math.max(0,Math.cos(b*2)),arms:.6+Math.sin(b*2)*.6,lean:Math.sin(b)*.12,blink:u<.1?1:0});
   Lobby.sky.a.value=16/9;Film.cam={p:[-1.7+t*.55,1.55-t*.05,5.1-t*.12],l:[0,.72,-1.4],fov:44};View.ren.render(this.s,View.cam)}},
});
function GUNS(){return Object.entries(WEAPONS).filter(([k,w])=>w.mag&&!['removed','experimental'].includes(w.status)).map(([k])=>k)}
