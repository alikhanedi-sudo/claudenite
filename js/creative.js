'use strict';
// Creative mode: flight, spawning, object editing, buggies and saved maps.
const PROPS={crate:{n:'Crate',w:1.4,h:1.3,d:1.4,m:'wood'},wall:{n:'Brick wall',w:4,h:3,d:.4,m:'brick'},barrier:{n:'Barrier',w:3,h:1.1,d:.8,m:'concrete'},
 block:{n:'Metal block',w:3,h:3,d:3,m:'metal'},platform:{n:'Platform',w:6,h:.4,d:6,m:'plank'},pillar:{n:'Pillar',w:.9,h:7,d:.9,m:'concrete'}};
const Creative={sel:'crate',rarity:2,
 aimed(){const a=G.me,d=App.aimDir(),h=World.ray(a.x,a.y+eye(a),a.z,d.x,d.y,d.z,30);return h.box&&G.placed.find(o=>o.box===h.box)},
 front(dist){return{x:G.me.x+Math.sin(G.yaw)*dist,z:G.me.z+Math.cos(G.yaw)*dist}},
 make(o){const p=PROPS[o.type],turn=o.rot%2,b=World.add(o.x,o.y,o.z,turn?p.d:p.w,p.h,turn?p.w:p.d,p.m,{hp:1e9,built:true});View.addBox(b);o.box=b;G.placed.push(o)},
 drop(o){World.remove(o.box);View.removeBox(o.box);G.placed.splice(G.placed.indexOf(o),1)},
 place(){if(G.placed.length>=300)return say('Object limit reached (300)');const p=this.front(5),x=Math.round(p.x),z=Math.round(p.z);this.make({type:this.sel,x,z,y:World.ground(x,G.me.y+1,z,.5),rot:0});say(PROPS[this.sel].n+' placed')},
 rotate(){const o=this.aimed();if(!o)return say('Look at an object you placed');this.drop(o);o.rot=(o.rot+1)%2;this.make(o)},
 duplicate(){const o=this.aimed();if(!o)return say('Look at an object you placed');this.make({type:o.type,x:o.x,z:o.z,y:o.box.y1,rot:o.rot})},
 remove(){const o=this.aimed();if(o){this.drop(o);return}const d=App.aimDir(),h=World.ray(G.me.x,G.me.y+eye(G.me),G.me.z,d.x,d.y,d.z,30);if(h.box&&h.box.piece)removePiece(h.box.piece);else say('Look at something you made')},
 clear(){for(const o of[...G.placed])this.drop(o);for(const p of[...G.builds])removePiece(p);say('All builds cleared')},
 weapon(id){const p=this.front(2.5),stack=WEAPONS[id]?.stack||HEALS[id]?.stack;spawnLoot(p.x,G.me.y,p.z,{id,r:stack?0:this.rarity,n:stack?stack:undefined});if(WEAPONS[id]?.ammo)G.me.ammo[WEAPONS[id].ammo]+=AMMO_PACK[WEAPONS[id].ammo]*3},
 bot(passive){if(G.actors.filter(a=>a.bot&&a.alive).length>=15)return say('Bot limit reached (15)');const p=this.front(10),a=makeActor(passive?'Target':'Bot',passive?0xd9573f:0x6a5a8c,true);Bots.setup(a,G.actors.length);a.bot.passive=passive;Object.assign(a,{x:p.x,z:p.z,y:World.ground(p.x,G.me.y+2,p.z,.5),st:null,yaw:G.yaw+Math.PI});
  if(!passive){a.slots[1]={id:pick(['pistol','smg','rifle']),r:1,clip:14};a.ammo={light:200,medium:200,shells:20,heavy:10,rockets:0}}G.actors.push(a);View.addActor(a)},
 clearBots(){for(const a of G.actors)if(a.bot){a.alive=false;a.removed=true}say('Bots removed')},
 car(){if(G.cars.length>=4)return say('Buggy limit reached (4)');const p=this.front(4);G.cars.push({x:p.x,z:p.z,y:World.ground(p.x,G.me.y+1,p.z,.5),yaw:G.yaw,v:0})},
 enter(c){G.car=c;G.piece=null;G.aim=false;G.rules.fly=false;say('Stick to drive and steer')},
 exit(){const c=G.car;G.car=null;const me=G.me;me.x=c.x-Math.cos(c.yaw)*2;me.z=c.z+Math.sin(c.yaw)*2;me.y=World.ground(me.x,c.y+1,me.z,1);me.vx=me.vz=me.vy=0},
 drive(wx,wz,want,dt){const c=G.car,me=G.me,s=Math.sin(G.yaw),cs=Math.cos(G.yaw),gas=wx*s+wz*cs,steer=-wx*cs+wz*s;
  c.v+=(clamp(gas,-.5,1)*(want.sprint?24:17)-c.v)*Math.min(1,dt*2);const turn=-clamp(steer,-1,1)*dt*2*clamp(c.v/6,-1,1);c.yaw+=turn;G.yaw+=turn;
  const nx=clamp(c.x+Math.sin(c.yaw)*c.v*dt,-LIMIT,LIMIT),nz=clamp(c.z+Math.cos(c.yaw)*c.v*dt,-LIMIT,LIMIT);if(World.blocker(nx,c.y,nz,1.5,.6))c.v*=-.3;else{c.x=nx;c.z=nz}c.y=World.ground(c.x,c.y+.3,c.z,.6);
  Object.assign(me,{x:c.x,z:c.z,y:c.y+.2,vx:0,vy:0,vz:0,crouch:true,sprinting:false})},
 // ---- saved maps ----
 slot:n=>'claudenite-map-'+n,
 save(n){const data={at:Date.now(),map:SAVE.creativeMap,rules:G.rules,grid:BCELL,placed:G.placed.map(({type,x,y,z,rot})=>({type,x,y,z,rot})),builds:G.builds.map(({type,fx,fz,x,y,z,shape,skirt,m})=>({type,fx,fz,x,y,z,shape,skirt,m}))};
  try{localStorage.setItem(this.slot(n),JSON.stringify(data));Saver.map(n);say('Saved to slot '+n)}catch(e){say('This browser would not save the map')}},
 read(n){try{return JSON.parse(localStorage.getItem(this.slot(n)))}catch(e){return null}},
 load(n){const d=this.read(n);if(!d)return say('Slot '+n+' is empty');SAVE.creativeMap=d.map;App.play();Object.assign(G.rules,d.rules,{fly:false});View.setTime(G.rules.time);for(const o of d.placed)if(PROPS[o.type])this.make({...o});// Maps saved on the 4 m grid are stretched about their first piece so the pieces still meet.
  const o=d.builds[0],cx=o&&Math.floor(o.x/4)*4+2,cz=o&&Math.floor(o.z/4)*4+2,s=BCELL/4;
  for(const p of d.builds)makePiece(d.grid?{...p}:{...p,x:cellMid(cx)+(p.x-cx)*s,z:cellMid(cz)+(p.z-cz)*s,y:o.y+(p.y-o.y)*s});say('Loaded slot '+n)},
 // ---- panel ----
 panel(){const out=[],r=G.rules,el=(t,x,c)=>UI.el(t,x,c);
  const row=(label,...items)=>{const d=el('div','','row');if(label)d.append(el('span',label,'lab'));d.append(...items);out.push(d)};
  const btn=(t,fn,on,close)=>{const b=el('button',t);if(on!==undefined)b.setAttribute('aria-pressed',on);b.onclick=()=>{fn();if(close)App.close();else this.panel()};return b};
  const set=(label,key,list)=>row(label,...list.map(([t,v])=>btn(t,()=>{r[key]=v;if(key==='time')View.setTime(v)},r[key]===v)));
  row('Player',btn('Fly',()=>{r.fly=!r.fly;if(G.car)this.exit()},r.fly),btn('Invincible',()=>r.god=!r.god,r.god),btn('Infinite ammo and wood',()=>r.infinite=!r.infinite,r.infinite),btn('Builds need support',()=>r.fall=!r.fall,!!r.fall));
  set('Fly speed','flySpeed',[['Slow',7],['Normal',14],['Fast',30]]);set('Run speed','speed',[['0.5×',.5],['1×',1],['2×',2]]);set('Air control','air',[['Low',.4],['Normal',1],['Surf',4]]);set('Gravity','gravity',[['Moon',.3],['Normal',1],['Heavy',1.8]]);set('Time','time',[['Day','day'],['Golden hour','golden'],['Sunset','sunset'],['Dusk','dusk'],['Night','night']]);set('Sky','sky',[['Clear',0],['Towers',.45],['Massive',.75],['Storm',1]]);
  row('Health',...[1,50,100].map(v=>btn(String(v),()=>G.me.hp=v,G.me.hp===v)),btn('Full shield',()=>G.me.sh=100));
  row('Rarity',...RARITY.map((x,i)=>btn(x.n,()=>this.rarity=i,this.rarity===i)));
  row('Spawn weapon',...['pistol','smg','rifle','shotgun','sniper','launcher','grenade',...Object.values(ALTS),'leveraction','m4','heavysniper','ssg','usps'].map(id=>btn(WEAPONS[id].n,()=>this.weapon(id),undefined,true)));
  row('Spawn item',...Object.keys(HEALS).map(id=>btn(HEALS[id].n,()=>this.weapon(id),undefined,true)));
  row('Spawn',btn('Target dummy',()=>this.bot(true),undefined,true),btn('Fighting bot',()=>this.bot(false),undefined,true),btn('Buggy',()=>this.car(),undefined,true),btn('Remove bots',()=>this.clearBots()));
  row('Object',...Object.entries(PROPS).map(([k,p])=>btn(p.n,()=>this.sel=k,this.sel===k)));
  row('Edit (aim first)',btn('Place',()=>this.place(),undefined,true),btn('Rotate',()=>this.rotate(),undefined,true),btn('Duplicate',()=>this.duplicate(),undefined,true),btn('Delete',()=>this.remove(),undefined,true),btn('Clear all builds',()=>this.clear()));
  for(const n of[1,2,3])row('Slot '+n+(this.read(n)?' (used)':' (empty)'),btn('Save',()=>this.save(n)),btn('Load',()=>this.load(n),undefined,true));
  row('',btn('Restart session',()=>App.play(),undefined,true));
  UI.sheet('Creative tools',out)}};
