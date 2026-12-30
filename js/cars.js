'use strict';
// Cars: civilian cars parked along the roads in Battle Royale and Zero Build, and in Creative. Driving over hills and off crests,
// bogging down in water, fuel, damage and explosion, running rivals over, and how they are drawn. Bots do not drive.
const Cars={
 HP:600,TOP:60/3.6,COUNT:24, // top speed 60 km/h, downhill too
 // half width, half length and height of the body, for walls, bullets and running people over
 W:.98,L:2.2,H:1.05,
 rev:0,shown:'',
 add(x,z,yaw,from){const c={x,z,yaw,y:World.ground(x,from??World.height(x,z)+1,z,.5),v:0,vy:0,hp:this.HP,fuel:100,pitch:0,roll:0,air:false,box:null,kind:Math.random()*this.TYPES.length|0,paint:Math.random()*this.PAINTS.length|0,spin:0,turn:0};G.cars.push(c);this.solid(c);return c},
 // A car is something you can hide behind and shoot at: one box that travels with it.
 lift(c){const b=c.box;if(b)World.cells(b,k=>{const l=World.grid.get(k),i=l?l.indexOf(b):-1;if(i>=0)l.splice(i,1)})},
 solid(c){const s=Math.abs(Math.sin(c.yaw)),k=Math.abs(Math.cos(c.yaw)),hx=k*this.W+s*this.L,hz=s*this.W+k*this.L,b=c.box;
  if(!b){c.box=World.add(c.x,c.y,c.z,hx*2,this.H,hz*2,'metal',{hidden:true,hp:1e9,car:c});return}
  Object.assign(b,{x0:c.x-hx,x1:c.x+hx,y0:c.y,y1:c.y+this.H,z0:c.z-hz,z1:c.z+hz});World.cells(b,q=>{let l=World.grid.get(q);if(!l)World.grid.set(q,l=[]);l.push(b)})},
 // Cars at the start of a match: on the edge of a road, well apart.
 park(){const spots=[];for(const line of ROADS)for(let i=1;i<line.length-1;i++)if(!line[i][2])spots.push([line[i],line[i+1]]);
  for(let i=spots.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[spots[i],spots[j]]=[spots[j],spots[i]]}
  for(const[a,b]of spots){if(G.cars.length>=this.COUNT)break;const yaw=Math.atan2(b[0]-a[0],b[1]-a[1]),x=a[0]+Math.cos(yaw)*1.9,z=a[1]-Math.sin(yaw)*1.9,y=World.height(x,z);
   if(coastDist(x,z)<8||y<WATER+1||Feel.slope(x,z).s>.3||G.cars.some(c=>Math.hypot(c.x-x,c.z-z)<60)||World.blocker(x,y,z,1.6,.3,2))continue;this.add(x,z,yaw)}},
 near(a){return G.cars.find(c=>Math.hypot(c.x-a.x,c.z-a.z)<3.4&&Math.abs(c.y-a.y)<2)},
 enter(c){const me=G.me;G.car=c;G.piece=null;G.aim=false;G.rules.fly=false;me.reload=me.use=0;G.yaw=c.yaw;say(c.fuel>0?'Drive with the move controls':'Out of fuel. Fuel pumps fill it up')},
 // Out of the left door, or the right one, or onto the roof when both sides are walled in.
 exit(){const c=G.car,me=G.me;G.car=null;let y=c.y+this.H,x=c.x,z=c.z;
  for(const e of[-1,1]){const nx=c.x+Math.cos(c.yaw)*2.2*e,nz=c.z-Math.sin(c.yaw)*2.2*e,g=World.ground(nx,c.y+1,nz,.6);if(!World.blocker(nx,g,nz,1.8,.45)){x=nx;y=g;z=nz;break}}
  Object.assign(me,{x,y,z,vx:0,vz:0,vy:0})},
 drive(wx,wz,want,dt){const c=G.car,me=G.me,s=Math.sin(G.yaw),k=Math.cos(G.yaw),gas=wx*s+wz*k,steer=-wx*k+wz*s,before=c.yaw;
  this.move(c,clamp(gas,-.5,1),clamp(steer,-1,1),dt);G.yaw+=c.yaw-before;
  if(G.car!==c)return; // it blew up
  Object.assign(me,{x:c.x,z:c.z,y:c.y+.2,vx:0,vy:0,vz:0,crouch:true,sprinting:false});me.yaw=c.yaw},
 move(c,gas,steer,dt){
  const wet=c.y<WATER-.45,run=c.fuel>0&&!wet;
  if(!c.air){
   // water over the floor drowns the engine; it only crawls, enough to back out
   const want=run?gas*this.TOP:wet?gas*2.5:0;c.v+=(want-c.v)*Math.min(1,dt*(run?(gas?1.6:1):2.5));
   // hills: slower up, faster down
   c.v=clamp(c.v+Math.sin(c.pitch)*9*dt,-this.TOP,this.TOP);
   const turn=-steer*dt*1.9*clamp(c.v/6,-1,1);c.yaw+=turn;
   if(run&&gas&&!G.rules.infinite)c.fuel=Math.max(0,c.fuel-Math.abs(gas)*dt*.8)}
  if(wet&&!c.drowned&&G.car===c)say('The engine is flooding. Back out');c.drowned=wet;
  this.lift(c);
  c.spin=(c.spin+c.v*dt/.35)%(Math.PI*2);c.turn+=(-steer*.4-c.turn)*Math.min(1,dt*10);
  const s=Math.sin(c.yaw),k=Math.cos(c.yaw);
  if(Math.abs(c.v)>.05){const nx=clamp(c.x+s*c.v*dt,-LIMIT,LIMIT),nz=clamp(c.z+k*c.v*dt,-LIMIT,LIMIT),f=c.v>0?this.L:-this.L,hx=nx+s*f,hz=nz+k*f;
   // a wall, a tree, or ground too steep to take
   if(World.blocker(nx,c.y,nz,1.5,.6,.9)||World.blocker(hx,c.y,hz,1.5,.8,.5)||!c.air&&World.height(hx,hz)-c.y>this.L*1.25){const hit=Math.abs(c.v);c.v*=-.3;if(hit>11){Sound.noise(300,.35,.7,c);this.hurt(c,(hit-11)*9)}}
   else{c.x=nx;c.z=nz}}
  if(c.gone)return;
  // up and down: the wheels follow the ground, and leave it when it drops away faster than the car can fall
  const g=World.ground(c.x,c.y+.6,c.z,.6),fall=c.vy-22*G.rules.gravity*dt,free=c.y+fall*dt;
  if(free>g+.06){c.air=true;c.vy=fall;c.y=free}
  else{if(c.air){if(c.vy<-13){Sound.noise(180,.4,.8,c);this.hurt(c,(-c.vy-13)*14)}else if(c.vy<-5)Sound.noise(220,.2,.35,c);c.air=false;c.vy=0}else c.vy=clamp((g-c.y)/dt,-12,11);c.y=g}
  if(c.gone)return;
  this.tilt(c,dt);this.solid(c);
  if(Math.abs(c.v)>6&&G.car===c)this.ram(c)},
 // Sit on the slope: nose and tail, left and right, each read the ground under them.
 tilt(c,dt){let pitch,roll=0;
  if(c.air)pitch=-Math.atan2(c.vy,Math.max(8,Math.abs(c.v)))*.6*Math.sign(c.v||1);
  else{const s=Math.sin(c.yaw),k=Math.cos(c.yaw),at=(f,r)=>World.ground(c.x+s*f+k*r,c.y+.6,c.z+k*f-s*r,.6),L=1.3,W=.8;
   pitch=-Math.atan2(at(L,0)-at(-L,0),L*2);roll=Math.atan2(at(0,W)-at(0,-W),W*2)}
  const q=Math.min(1,dt*(c.air?3:12));c.pitch+=(clamp(pitch,-.75,.75)-c.pitch)*q;c.roll+=(clamp(roll,-.5,.5)-c.roll)*q},
 ram(c){const me=G.me,s=Math.sin(c.yaw),k=Math.cos(c.yaw),v=Math.abs(c.v);
  for(const q of G.actors){if(q===me||!q.alive||q.st||q.team!==undefined&&q.team===me.team||q.struck>G.t-1.2)continue;const dx=q.x-c.x,dz=q.z-c.z;
   if(Math.abs(dx*s+dz*k)>this.L+.4||Math.abs(dx*k-dz*s)>this.W+.4||Math.abs(q.y-c.y)>1.8)continue;
   q.struck=G.t;q.vx=s*c.v*.7;q.vz=k*c.v*.7;q.vy=6;Sound.noise(200,.25,.7,q);damage(q,v*3.4,me,false);c.v*=.85;this.hurt(c,20)}},
 hurt(c,n,by){if(c.gone||!(n>0))return;c.hp-=n;if(by)c.by=by;if(c.hp<=0)this.blow(c)},
 blow(c){c.gone=true;G.cars.splice(G.cars.indexOf(c),1);World.remove(c.box);if(G.car===c)this.exit();explode({x:c.x,y:c.y+.8,z:c.z},90,6.5,c.by||null)},
 step(dt){const me=G.me;if(G.car&&(!me.alive||me.down))G.car=null;
  for(const c of[...G.cars]){
   // left rolling, or left in mid air, it carries on by itself
   if(c!==G.car&&(c.air||Math.abs(c.v)>.05)){this.move(c,0,0,dt);if(!c.air&&Math.abs(c.v)<.3)c.v=0}
   if(c.hp<this.HP*.4&&Math.random()<dt*(c.hp<this.HP*.2?14:5))View.puff(c.x+Math.sin(c.yaw)*1.5,c.y+1.1,c.z+Math.cos(c.yaw)*1.4,c.hp<this.HP*.2?0x222222:0x8a8a8a)}
  const c=G.car;if(c&&c.fuel<100&&Math.abs(c.v)<2&&Stops.pumps.some(b=>!b.dead&&Math.hypot((b.x0+b.x1)/2-c.x,(b.z0+b.z1)/2-c.z)<7)){c.fuel=Math.min(100,c.fuel+dt*30);c.filling=true}else if(c)c.filling=false},
 // ---- drawing: civilian cars made in Blender (dev/blender/cars.py), in paint, glass, chrome and rubber that mirror the sky ----
 TYPES:['hatch','sedan','suv'],PAINTS:['#e9ecef','#9aa1a9','#15171b','#a3141b','#1d4f9e','#2f6b4f','#d9a21b','#6b4a34'],
 MATS:{paint:{metalness:.5,roughness:.34,clearcoat:1,clearcoatRoughness:.05},glass:{color:'#10202b',metalness:.6,roughness:.04,transparent:true,opacity:.86,depthWrite:false},
  trim:{color:'#1a1b1f',roughness:.6},chrome:{color:'#d4d8de',metalness:1,roughness:.16},lamp:{color:'#dfe3e8',emissive:'#fff0cc',emissiveIntensity:.6,roughness:.15},tail:{color:'#6a0806',emissive:'#ff1808',emissiveIntensity:.35,roughness:.18},
  amber:{color:'#c25c00',roughness:.2},interior:{color:'#33353d',roughness:.8},rubber:{color:'#17171a',roughness:.92},alloy:{color:'#b9bec6',metalness:.88,roughness:.3},plate:{color:'#e4e5df',roughness:.45},dark:{color:'#0c0d10',roughness:.85}},
 protos:{},geos:{},mats:new Map(),sky:null,
 // The island is lit for flat colours, so the cars alone do their sums in linear light and convert at the end.
 material(name,paint){const key=name+(name==='paint'?paint:'')+(SAVE.potato?' low':'');let m=this.mats.get(key);if(m)return m;
  const lin=h=>new THREE.Color(h).convertSRGBToLinear(),o={...this.MATS[name],vertexColors:true,side:THREE.DoubleSide};o.color=lin(name==='paint'?this.PAINTS[paint]:o.color);if(o.emissive)o.emissive=lin(o.emissive);
  if(SAVE.potato){for(const k of['metalness','roughness','clearcoat','clearcoatRoughness'])delete o[k];m=new THREE.MeshLambertMaterial(o)}else m=o.clearcoat?new THREE.MeshPhysicalMaterial(o):new THREE.MeshStandardMaterial(o);
  m.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <encodings_fragment>','gl_FragColor=LinearTosRGB(gl_FragColor);')};this.mats.set(key,m);return m},
 // A packed part: counts, positions, normals, baked contact shade, triangles.
 geo(text){const b=Uint8Array.from(atob(text),c=>c.charCodeAt(0)),v=new DataView(b.buffer),n=v.getUint16(0,true),t=v.getUint16(2,true),p=new Float32Array(n*3),nr=new Float32Array(n*3),col=new Float32Array(n*3),ix=new Uint16Array(t*3);let o=4;
  for(let i=0;i<n*3;i++,o+=2)p[i]=v.getInt16(o,true)/8000;for(let i=0;i<n*3;i++,o++)nr[i]=v.getInt8(o)/127;for(let i=0;i<n;i++,o++)col.fill(b[o]/255,i*3,i*3+3);for(let i=0;i<t*3;i++,o+=2)ix[i]=v.getUint16(o,true);
  const g=new THREE.BufferGeometry();for(const[k,a]of[['position',p],['normal',nr],['color',col]])g.setAttribute(k,new THREE.BufferAttribute(a,3));g.setIndex(new THREE.BufferAttribute(ix,1));return g},
 // Every part of one type of car, unpacked once. Past 35 m nothing turns, so there the wheels are baked into one piece a material.
 parts(type){let q=this.geos[type];if(q)return q;const d=CarData[type],read=o=>Object.entries(o).map(([name,text])=>[name,this.geo(text)]),far=new Map(),add=(name,g)=>(far.get(name)||far.set(name,[]).get(name)).push(g);
  for(const[name,g]of read(d.far.body))add(name,g.toNonIndexed());
  for(const[name,g]of read(d.far.wheel))for(const[x,y,z]of d.wheels){const w=g.toNonIndexed();if(x<0)w.rotateY(Math.PI);add(name,w.translate(x,y,z))}
  const join=list=>{const g=new THREE.BufferGeometry();for(const k of['position','normal','color']){const a=new Float32Array(list.reduce((n,q)=>n+q.attributes[k].array.length,0));let o=0;for(const q of list){a.set(q.attributes[k].array,o);o+=q.attributes[k].array.length}g.setAttribute(k,new THREE.BufferAttribute(a,3))}return g};
  return this.geos[type]={body:read(d.near.body),wheel:read(d.near.wheel),far:[...far].map(([name,list])=>[name,join(list)])}},
 // One type in one colour, built once and copied.
 proto(type,paint){const key=type+paint+(SAVE.potato?' low':'');let p=this.protos[key];if(p)return p;const d=CarData[type],q=this.parts(type);
  const fill=(group,list,shadow)=>{for(const[name,g]of list){const m=new THREE.Mesh(g,this.material(name,paint));m.receiveShadow=true;m.castShadow=shadow&&(name==='paint'||name==='rubber'||name==='trim');group.add(m)}return group};
  p=this.protos[key]=new THREE.Group();const near=fill(new THREE.Group(),q.body,true),far=fill(new THREE.Group(),q.far,false);near.name='near';far.name='far';p.add(near,far);
  for(const[x,y,z]of d.wheels){const pivot=new THREE.Group(),w=fill(new THREE.Group(),q.wheel,false);pivot.position.set(x,y,z);if(z>0)pivot.name='steer';w.name='wheel';if(x<0)w.rotation.y=Math.PI;pivot.add(w);near.add(pivot)}
  return p},
 // What paint and glass mirror: the sky's two colours, the sun and the ground.
 env(time){if(this.sky?.time===time)return this.sky.map;const[horizon,sunC,,,sx,sy,zenith]=time,lin=h=>new THREE.Color(h).convertSRGBToLinear(),s=new THREE.Scene(),g=new THREE.SphereGeometry(10,32,16),p=g.attributes.position,col=[];
  const up=lin(zenith),mid=lin(horizon),down=lin('#4a4a38');for(let i=0;i<p.count;i++){const y=p.getY(i)/10,c=mid.clone().lerp(y>0?up:down,smooth(Math.abs(y)*(y>0?1.6:5)));col.push(c.r,c.g,c.b)}
  g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));s.add(new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide})));
  const sun=new THREE.Mesh(new THREE.SphereGeometry(.9,12,8),new THREE.MeshBasicMaterial({color:lin(sunC).multiplyScalar(6)}));sun.position.set(sx,sy,20).setLength(9);s.add(sun);
  const pm=new THREE.PMREMGenerator(View.ren),rt=pm.fromScene(s,.02,.1,100);pm.dispose();s.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});this.sky?.rt.dispose();this.sky={time,rt,map:rt.texture};return rt.texture},
 model(c){const g=this.proto(this.TYPES[c.kind],c.paint).clone(),u=g.userData={near:g.getObjectByName('near'),far:g.getObjectByName('far'),wheels:[],steer:[]};g.rotation.order='YXZ';
  u.near.traverse(o=>{if(o.name==='wheel')u.wheels.push(o);else if(o.name==='steer')u.steer.push(o)});return g},
 draw(V){for(const c of G.cars){let g=V.cars.get(c);if(!g){g=this.model(c);V.scene.add(g);V.cars.set(c,g)}
   const d=Math.hypot(c.x-V.cam.position.x,c.z-V.cam.position.z),u=g.userData;g.position.set(c.x,c.y,c.z);g.rotation.set(c.pitch,c.yaw,c.roll);g.visible=d<300;u.near.visible=d<35&&!SAVE.potato;u.far.visible=!u.near.visible;
   for(const w of u.wheels)w.rotation.x=c.spin;for(const s of u.steer)s.rotation.y=c.turn}
  for(const[c,g]of V.cars)if(!G.cars.includes(c)){V.scene.remove(g);V.cars.delete(c)}
  if(G.cars.length){const env=this.env(V.time);for(const m of this.mats.values())if(m.envMap!==env&&m.isMeshStandardMaterial){m.envMap=env;m.envMapIntensity=.9;m.needsUpdate=true}}},
 // The driver: your own character in the left seat, hands on the wheel. CarData says where each car's seat is.
 seat(v,c,dt){v.seated=true;v.o.rotation.order='YXZ';v.o.rotation.set(c.pitch,c.yaw,c.roll);v.o.position.set(c.x,c.y,c.z);
  v.chute.visible=v.flash.visible=v.far.visible=v.hand.visible=false;v.root.visible=v.j.head.visible=true;v.root.rotation.x=0;const[x,y,z]=CarData[this.TYPES[c.kind]].seat;v.root.scale.setScalar(.8);v.root.position.set(x,y+.08-.665*.8,z+.08);View.ownHead(v,false);for(const m of v.j.arms)m.upper.visible=m.fore.visible=true;
  const P=Rig.emotePose({emote:'wave',et:0}),S=Rig.SHOULDER,t=c.turn*.25;P.openR=P.openL=false;P.handL=P.handR=[0,0,0];P.hips={y:.665,x:0,z:-.05,rot:[-.12,0,0]};P.torso=[.08,0,0];P.chest=[.03,0,0];P.head=[0,c.turn*.6,0];P.shL=P.shR=[0,0];
  Rig.reach(P,1,[.15,0,.43,0,.2]);Rig.reach(P,-1,[-.15,0,.43,0,-.2]);P.armR=Rig.ik([-S[0],S[1],S[2]],[-.17,.14+t,.36],[-1,-.6,-.3]);P.armL=Rig.ik([S[0],S[1],S[2]],[.17,.14-t,.36],[1,-.6,-.3]);View.pose(v,P,dt)},
 // Speed, fuel and body, and the sound of the engine.
 hud(){const c=G.car,on=!!c&&App.running&&!App.paused();this.rev=on?(c.fuel>0?.35+Math.min(1,Math.abs(c.v)/this.TOP)*.65:0):0;
  const text=on?Math.round(Math.abs(c.v)*3.6)+' km/h · '+(c.filling?'filling ':'fuel ')+Math.ceil(c.fuel)+'% · car '+Math.ceil(c.hp/this.HP*100)+'%':'';
  if(text!==this.shown){const stopped=!text;this.shown=text;const e=$('carhud');e.hidden=stopped;e.textContent=text;if(stopped)Sound.engine(0)}
  if(on)Sound.engine(0)}
};
{const make=Match.create;Match.create=function(demo,mode){make.call(this,demo,mode);if(!demo&&(G.mode==='br'||G.mode==='zero'))Cars.park()};
 // the engine is shared with the plane: whichever is louder is heard
 const engine=Sound.engine;Sound.engine=function(k){engine.call(this,Math.max(k>0?k:0,Cars.rev))}}
