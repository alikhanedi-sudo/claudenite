'use strict';
// Match flow: waiting area, airship, skydive, storm, supply drops and the result.
const PHASES=[[75,60,340],[50,45,200],[35,32,105],[25,22,48],[15,16,14],[10,14,6]]; // wait, shrink, next radius
const NAMES='Ash Birch Cobalt Dune Ember Flint Gale Harbor Indigo Juniper Kestrel Lark Moss Nettle Onyx Pike Quill Rook Sable Teal Umber Vale Wren'.split(' ');
const Match={
 create(demo,mode){Spawn.end();
  mode=mode||'br';const creative=mode==='creative',alone=creative||mode==='deathrun'||mode==='bomb'||mode==='explore';if(!demo)World.generate(creative?(SAVE.creativeMap==='island'?'br':SAVE.creativeMap):mode);
  // Every flight comes in from somewhere new: at least 60 degrees away from the one before.
  const old=SAVE.route,ang=typeof old==='number'&&isFinite(old)?(old+R(1.05,5.23))%6.283:R(0,6.283);if(!demo&&!alone){SAVE.route=ang;store()}
  const dx=Math.cos(ang),dz=Math.sin(ang);
  G={mode,t:0,phase:'lobby',timer:demo?1e9:8,builds:[],placed:[],cars:[],car:null,piece:null,spec:null,
   rules:{build:mode!=='zero',overshield:mode==='zero',infinite:creative,god:creative,fly:false,flySpeed:14,gravity:1,speed:1,air:1,time:'day'},loot:[],shots:[],actors:[],aim:false,yaw:Math.atan2(dx,dz),pitch:-.2,botDmg:.5,
   ship:{x:-dx*SHIP_R,z:-dz*SHIP_R,dx,dz,d:0},storm:{x:0,z:0,r:STORM0,nx:0,nz:0,nr:STORM0,i:-1,t:0,shrinking:false,fx:0,fz:0,fr:STORM0},drops:[],tick:0};
  Recoil.clear();G.me=makeActor('You',SAVE.skin,null);G.me.outfit=Styles.of(SAVE.outfit);G.actors.push(G.me);
  if(demo){View.build();return}
  View.ready=false;for(let i=0;i<(alone?0:Teams.players(Party.modes.includes(mode)?Teams.size():1)-1);i++){const a=makeActor(NAMES[i%NAMES.length]+(i>=NAMES.length?' '+'I'.repeat(1+(i/NAMES.length|0)):''),[0x8a4b3a,0x56704a,0x6a5a8c,0x8c7a3a,0x3f6f7a,0x7a4a64][i%6],true);Bots.setup(a,i);G.actors.push(a)}
  // Everyone picks a place this flight passes, and a moment to jump that gets them there. So what they tell you in the plane is true.
  if(!alone)for(const a of G.actors)if(a.bot){const b=a.bot;for(let t=0;t<60&&Math.abs(b.land.x*dz-b.land.z*dx)>150;t++){const p=pick([...POIS,...World.homes.map(c=>({x:c[0],z:c[1]}))]);b.land={x:p.x+R(-20,20),z:p.z+R(-20,20)}}b.jumpAt=clamp((b.land.x*dx+b.land.z*dz+SHIP_R-60)/(SHIP_R*2-160)+R(-.02,.02),.03,.95)}
  if(!alone)for(const s of World.spots){if(s.tier>0||Math.random()<.75)lootGun(s.x,s.y,s.z,s.tier);if(Math.random()<.7)lootHeal(s.x-1,s.y,s.z-.6)}
  Party.enlist();Teams.form()},
 // Everyone waits on Spawn Island until they board the plane, or a minute has passed.
 stage(){Spawn.start()},
 // The side of the map the plane comes from, in the same words as the compass and the map.
 origin(){return['north','north-east','east','south-east','south','south-west','west','north-west'][Math.round(((Math.atan2(G.ship.dz,G.ship.dx)*180/Math.PI-90+720)%360)/45)%8]},
 leave(){Spawn.end();G.phase='play';for(const a of G.actors){a.st='ship';a.vx=a.vy=a.vz=0;a.mantle=null}G.pitch=-.2;G.yaw=Math.atan2(G.ship.dx,G.ship.dz);this.nextPhase();say('Flying in from the '+this.origin()+'. The ramp opens soon');for(const[i,a]of G.actors.entries()){a.leaving=0;if(a.bot&&!(a.cab?.sit>.9))a.cab={x:Cabin.spot(i).s*.6,z:Cabin.spot(i).z,k:1,yaw:0,v:0,px:0,sit:1}}if(!Cabin.c)Cabin.c={x:0,z:8.4,vx:0,vz:0,step:0};G.yaw=Math.atan2(G.ship.dx,G.ship.dz)+(Cabin.c.z>2?Math.PI:0);G.pitch=-.06;G.ship.d=-120;G.ship.x=G.ship.dx*(-120-SHIP_R);G.ship.z=G.ship.dz*(-120-SHIP_R)},
 // When a bot gets up from the bench and goes. It takes a few seconds to reach the end of the ramp.
 ready(a,dt){const h=G.ship,b=a.bot,run=Plane.SPEED*((a.cab?.z??0)+17)/6.2;if(a.leaving)return(a.leaving-=dt)<=0&&(a.leaving=0,true);if(h.d<60)return false;
  if(h.d+run>60+b.jumpAt*(SHIP_R*2-160))a.leaving=((a.cab?.z??0)+17)/6.2+.45;return false},
 leap(a){a.leaving=0;a.st='dive';Plane.exit(a);if(a===G.me){G.boot=null;Cabin.c=null;Talk.close()}a.vx=a.vy=a.vz=0;if(a===G.me){say('Steer to your landing spot');Sound.noise(900,.8,.5)}},
 fly(a,wx,wz,dt){const above=a.y-World.ground(a.x,a.y,a.z,0),glide=above<32;a.st=glide?'glide':'dive';
  const len=Math.hypot(wx,wz)||1,speed=glide?13:24;a.x=clamp(a.x+wx/Math.max(1,len)*speed*dt,-LIMIT,LIMIT);a.z=clamp(a.z+wz/Math.max(1,len)*speed*dt,-LIMIT,LIMIT);a.y-=(glide?9:25)*dt;
  const g=World.ground(a.x,a.y+2,a.z,.5);if(a.y<=g){a.y=g;a.st=null;a.vy=0;if(a===G.me)Sound.step(null,.6)}},
 nextPhase(){const s=G.storm;s.i++;if(s.i>=PHASES.length){s.i=PHASES.length-1;s.t=1e9;s.shrinking=false;return}
  const[wait,,radius]=PHASES[s.i],room=Math.max(0,Math.min(s.r,440)-radius)*.8;
  // the next circle is always centred on land
  for(let t=0;t<30;t++){const a=R(0,6.283),d=R(0,room);s.nx=clamp(s.x+Math.cos(a)*d,-340,340);s.nz=clamp(s.z+Math.sin(a)*d,-340,340);if(World.flat||coastDist(s.nx,s.nz)>30)break}s.nr=radius;s.t=wait;s.shrinking=false;
  if(s.i>0&&s.i<4)this.supply()},
 supply(){Supply.call()},
 sandbox(dt){const me=G.me;
  for(const a of G.actors){if(a.bot&&!a.alive){a.gone=(a.gone||0)+dt;continue}if(a.bot){if(a.bot.passive){moveActor(a,0,0,{},dt)}else Bots.update(a,dt)}tickActor(a,dt)}
  if(!me.alive){me.alive=true;me.hp=100;say('Respawned')}
  Supply.step(dt);Cars.step(dt);tickShots(dt);this.pickups(dt)},
 pickups(dt){const me=G.me;Loose.step(dt);Support.step(dt);
  let gone=false;for(const l of G.loot){if(l.wait>0)l.wait-=dt;if(l.gone){gone=true;continue}if(l.fly||l.wait>0||!me.alive||me.down||me.st||G.car)continue;const d=dist(l,me);/* what you put down stays down until you have walked away from it */if(l.left===me){if(d>4.5)l.left=null;continue}if(d>=(SAVE.magnet?3.2:1.6)||Math.abs(l.y-me.y)>=1.5)continue;
   const stack=WEAPONS[l.id]?.stack||HEALS[l.id]?.stack;
   const small=l.id==='ammo'||l.id==='wood'&&matCount(me,l.mat||'wood')<MAXMATS&&G.rules.build||stack&&fits(me,l.id);if(small&&SAVE.magnet&&d>1)Loose.pull(l,me,dt);else if(d<1.6&&(small||SAVE.autoPickup&&WEAPONS[l.id]&&!stack&&free(me,l.id)))take(me,l)}
  if(gone)G.loot=G.loot.filter(l=>!l.gone)},
 update(dt){
  const me=G.me,s=G.storm,h=G.ship;G.t+=dt;
  if(G.run){Deathrun.update(dt);return}
  if(G.bomb){Bomb.update(dt);return}
  if(G.mode==='creative'){this.sandbox(dt);return}
  if(G.mode==='explore'){Explore.update(dt);return}
  if(G.phase==='lobby'){Spawn.update(dt);return}
  if(h.d<SHIP_R*2+420){const v=Plane.SPEED*dt;h.d+=v;h.x=h.dx*(h.d-SHIP_R);h.z=h.dz*(h.d-SHIP_R)}
  Party.update(dt);
  for(const a of G.actors)if(a.st==='ship'){a.x=h.x;a.z=h.z;a.y=SHIP_Y;if(a.bot?this.ready(a,dt):Plane.boot(dt))this.leap(a)}
  // storm
  if(me.st!=='ship'||!me.alive){s.t-=dt;if(s.t<=0){if(!s.shrinking){s.shrinking=true;s.t=PHASES[s.i][1];s.fx=s.x;s.fz=s.z;s.fr=s.r;say('The storm is moving')}else{s.x=s.nx;s.z=s.nz;s.r=s.nr;this.nextPhase()}}
   if(s.shrinking){const k=1-clamp(s.t/PHASES[s.i][1],0,1);s.x=s.fx+(s.nx-s.fx)*k;s.z=s.fz+(s.nz-s.fz)*k;s.r=s.fr+(s.nr-s.fr)*k}
   Storm.roam(dt)}
  G.tick+=dt;if(G.tick>=1){G.tick=0;const dmg=[1,2,4,6,8,10][Math.max(0,s.i)];for(const a of G.actors)if(a.alive&&!a.st&&Storm.caught(a.x,a.z)){const hit=Math.hypot(a.x-s.x,a.z-s.z)>s.r?dmg:Math.max(3,dmg);damage(a,hit,null,false,true);if(a===G.me){UI.hurtT=0;Storm.tick(hit)}}}
  Supply.step(dt);Cars.step(dt);
  for(const a of G.actors){if(!a.alive)continue;
   if(a.bot){if(a.st==='dive'||a.st==='glide')this.fly(a,a.bot.land.x-a.x,a.bot.land.z-a.z,dt),a.yaw=Math.atan2(a.bot.land.x-a.x,a.bot.land.z-a.z);else if(!a.st)Bots.update(a,dt)}
   tickActor(a,dt)}
  tickShots(dt);this.pickups(dt);
  let alive=0;for(const a of G.actors)if(a.alive)alive++;const rivals=Teams.left();
  // Teams share one place, and yours keeps getting better as long as a teammate is standing.
  if(!me.alive&&G.recorded&&G.squad>1&&rivals&&G.place>rivals+1&&Party.mates().some(a=>a.alive)){G.place=rivals+1;if(SAVE.history[0])SAVE.history[0].place=G.place;SAVE.best=Math.min(SAVE.best||99,G.place);store()}
  if(!me.alive&&!G.recorded){this.record(rivals+1);G.spec=G.actors.find(a=>a.alive&&a.mate)||G.actors.find(a=>a.alive);UI.spectate()}
  else if((!rivals||rivals===1&&!me.alive&&!Party.mates().some(a=>a.alive))&&alive&&G.phase!=='over'){if(!me.alive&&Party.mates().some(a=>a.alive)){G.phase='over';this.squadWin();UI.results(1)}else if(!G.recorded){this.record(1);G.phase='over';UI.results(1)}else{G.phase='over';UI.results(G.place)}}
  if(G.spec&&!G.spec.alive)G.spec=G.actors.find(a=>a.alive&&a.mate)||G.actors.find(a=>a.alive)||null},
 // You were out, but your teammates finished the job: that is a win for the whole squad.
 squadWin(){G.place=1;G.earned=(G.earned||0)+PAY.win;SAVE.wins++;SAVE.best=1;SAVE.coins+=PAY.win;if(SAVE.history[0])SAVE.history[0].place=1;G.xp=(G.xp||0)+500;Quests.add('win');Rank.gain(500);store()},
 record(place){G.recorded=true;G.place=place;SAVE.played++;SAVE.wins+=place===1;G.earned=(place===1?PAY.win:0)+G.me.kos*PAY.ko;SAVE.coins+=place===1?PAY.win:0;SAVE.tokens=G.me.kos;SAVE.pend=0;SAVE.best=SAVE.best?Math.min(SAVE.best,place):place;
  SAVE.history.unshift({mode:G.mode,team:G.squad||1,place,kos:G.me.kos,time:Math.round(G.t),date:Date.now()});SAVE.history.length=Math.min(SAVE.history.length,15);store()},
 // What the use button would do right now.
 usable(){const me=G.me;if(me.st||me.down||!me.alive||G.phase==='lobby'&&(!Spawn.on||G.takeoff))return null;
  if(G.car)return{icon:'car',label:'Get out',run:()=>Cars.exit()};
  const down=Revive.near(me);if(down)return{icon:'pickup',label:'Revive '+down.name+(Revive.bandage(me)<0?' (needs a bandage)':''),run:()=>Revive.start(me,down)};
  const car=Cars.near(me);if(car)return{icon:'car',label:'Drive',run:()=>Cars.enter(car)};let c=World.chests.find(c=>!c.open&&dist(c,me)<(c.supply?2.9:2.4)&&Math.abs(c.y-me.y)<1.6);if(c)return{icon:'chest',label:'Open '+(c.supply?'supply drop':'chest'),run:()=>openChest(me,c)};
  let best=null,d=2.4;const shop=Trader.near(me);for(const l of G.loot){if(l.fly)continue;const k=dist(l,me);if(k<d&&Math.abs(l.y-me.y)<1.6&&WEAPONS[l.id]&&!WEAPONS[l.id].stack){d=k;best=l}}
  // A gun right at your feet comes first, otherwise the counter does.
  if(shop<3.4&&(!best||d>1.2))return{icon:'trade',label:'Trade with Vesna',run:()=>Trader.open()};
  return best?{icon:'pickup',label:(G.bomb&&!free(me,best.id)?'Swap for ':'Take ')+(G.bomb?'':RARITY[best.r].n+' ')+WEAPONS[best.id].n,color:RARITY[best.r].c,hold:SAVE.holdSwap&&!free(me,best.id),run:()=>take(me,best)}:null}};
