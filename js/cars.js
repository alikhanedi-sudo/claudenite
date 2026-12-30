'use strict';
// Cars: parked along the roads in Battle Royale and Zero Build, and the Creative buggy. Driving over hills and off crests,
// bogging down in water, fuel, damage and explosion, and running rivals over. Bots do not drive.
const Cars={
 HP:600,TOP:17,FAST:24,COUNT:24,
 // half width, half length and height of the body, for walls, bullets and running people over
 W:1.05,L:1.9,H:1.05,
 rev:0,shown:'',
 add(x,z,yaw,from){const c={x,z,yaw,y:World.ground(x,from??World.height(x,z)+1,z,.5),v:0,vy:0,hp:this.HP,fuel:100,pitch:0,roll:0,air:false,box:null};G.cars.push(c);this.solid(c);return c},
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
  this.move(c,clamp(gas,-.5,1),clamp(steer,-1,1),want.sprint,dt);G.yaw+=c.yaw-before;
  if(G.car!==c)return; // it blew up
  Object.assign(me,{x:c.x,z:c.z,y:c.y+.2,vx:0,vy:0,vz:0,crouch:true,sprinting:false});me.yaw=c.yaw},
 move(c,gas,steer,boost,dt){
  const wet=c.y<WATER-.45,run=c.fuel>0&&!wet;
  if(!c.air){
   // water over the floor drowns the engine; it only crawls, enough to back out
   const want=run?gas*(boost?this.FAST:this.TOP):wet?gas*2.5:0;c.v+=(want-c.v)*Math.min(1,dt*(run?(gas?1.6:1):2.5));
   // hills: slower up, faster down
   c.v+=Math.sin(c.pitch)*9*dt;
   const turn=-steer*dt*1.9*clamp(c.v/6,-1,1)*(Math.abs(c.v)>18?.75:1);c.yaw+=turn;
   if(run&&gas&&!G.rules.infinite)c.fuel=Math.max(0,c.fuel-Math.abs(gas)*dt*(boost?1.2:.8))}
  if(wet&&!c.drowned&&G.car===c)say('The engine is flooding. Back out');c.drowned=wet;
  this.lift(c);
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
  else{const s=Math.sin(c.yaw),k=Math.cos(c.yaw),at=(f,r)=>World.ground(c.x+s*f+k*r,c.y+.6,c.z+k*f-s*r,.6),L=1.4,W=.95;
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
   if(c!==G.car&&(c.air||Math.abs(c.v)>.05)){this.move(c,0,0,false,dt);if(!c.air&&Math.abs(c.v)<.3)c.v=0}
   if(c.hp<this.HP*.4&&Math.random()<dt*(c.hp<this.HP*.2?14:5))View.puff(c.x+Math.sin(c.yaw)*1.4,c.y+1.1,c.z+Math.cos(c.yaw)*1.4,c.hp<this.HP*.2?0x222222:0x8a8a8a)}
  const c=G.car;if(c&&c.fuel<100&&Math.abs(c.v)<2&&Stops.pumps.some(b=>!b.dead&&Math.hypot((b.x0+b.x1)/2-c.x,(b.z0+b.z1)/2-c.z)<7)){c.fuel=Math.min(100,c.fuel+dt*30);c.filling=true}else if(c)c.filling=false},
 // Speed, fuel and body, and the sound of the engine.
 hud(){const c=G.car,on=!!c&&App.running&&!App.paused();this.rev=on?(c.fuel>0?.35+Math.min(1,Math.abs(c.v)/this.FAST)*.65:0):0;
  const text=on?Math.round(Math.abs(c.v)*3.6)+' km/h · '+(c.filling?'filling ':'fuel ')+Math.ceil(c.fuel)+'% · car '+Math.ceil(c.hp/this.HP*100)+'%':'';
  if(text!==this.shown){const stopped=!text;this.shown=text;const e=$('carhud');e.hidden=stopped;e.textContent=text;if(stopped)Sound.engine(0)}
  if(on)Sound.engine(0)}
};
{const make=Match.create;Match.create=function(demo,mode){make.call(this,demo,mode);if(!demo&&(G.mode==='br'||G.mode==='zero'))Cars.park()};
 // the engine is shared with the plane: whichever is louder is heard
 const engine=Sound.engine;Sound.engine=function(k){engine.call(this,Math.max(k>0?k:0,Cars.rev))}}
