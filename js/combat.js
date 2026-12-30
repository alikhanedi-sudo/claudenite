'use strict';
// Actors, movement physics, inventory, weapons, damage, loot and building.
let G=null; // current match
function makeActor(name,color,bot){return{name,color,bot,x:0,y:0,z:0,vx:0,vy:0,vz:0,yaw:0,pitch:0,hp:100,sh:0,alive:true,st:'lobby',
 slots:[{id:'pickaxe',r:0},null,null,null,null,null],sel:0,ammo:{light:0,medium:0,shells:0,heavy:0,rockets:0},cd:0,reload:0,use:0,bloom:0,
 stamina:100,os:0,calm:0,crouch:false,slide:0,mantle:null,air:0,step:0,mats:30,brick:0,metal:0,kos:0,swing:0,kick:0,flash:0}}
const held=a=>a.slots[a.sel];
const spec=a=>{const it=held(a);return it?WEAPONS[it.id]||HEALS[it.id]:null};
const tall=a=>a.down?.8:a.crouch||a.slide>0?1.2:1.85, eye=a=>tall(a)-.25;
const say=t=>UI.toast(t);

// ---- inventory ----
function equip(a,i){if(a.down||a.sel===i||!a.slots[i])return;a.sel=i;a.reload=0;a.use=0;a.cd=Math.max(a.cd,.3);if(a===G.me){G.aim=false;Sound.click()}}
// Is there room for a stacked item? Some, like gravity bombs, may fill one slot only.
// Is there a place for one more gun? In Bomb Defusal every kind has its own: one main gun, one pistol, three kinds of grenade.
const free=(a,id)=>G.bomb?Bomb.slot(a,id)>0&&!a.slots[Bomb.slot(a,id)]:a.slots.includes(null);
function fits(a,id){const n=WEAPONS[id]?.stack||HEALS[id]?.stack,mine=a.slots.filter(s=>s&&s.id===id);return mine.some(s=>s.n<n)||free(a,id)&&!(mine.length&&WEAPONS[id]?.one)}
function give(a,id,r,count,clip){
 const stack=WEAPONS[id]?.stack||HEALS[id]?.stack;if(stack&&!fits(a,id))return count;
 if(stack){const s=a.slots.find(s=>s&&s.id===id&&s.n<stack);if(s){const k=Math.min(count,stack-s.n);s.n+=k;return count-k}}
 let i=a.slots.indexOf(null);
 if(G.bomb){i=Bomb.slot(a,id);if(a.slots[i])dropSlot(a,i)}else if(a===G.me){const p=SAVE.pref.indexOf(classOf(id));if(p>=0&&!a.slots[p+1])i=p+1}
 if(i<0){if(stack||!a.sel)return count||1;i=a.sel;dropSlot(a,i);i=a.slots.indexOf(null)}
 a.slots[i]=stack?{id,r:0,n:Math.min(count,stack)}:{id,r,clip:clip??WEAPONS[id].mag};
 if(!a.sel||a.sel===i){a.sel=0;equip(a,i)}if(a===G.me&&SAVE.sortItems&&!G.bomb)sortSlots(a);return 0}
function sortSlots(a){const cur=a.slots[a.sel],rest=a.slots.slice(1),g=rest.filter(s=>s&&!s.n),c=rest.filter(s=>s&&s.n);const out=[a.slots[0],...g,...Array(5-g.length-c.length).fill(null),...c];a.slots.splice(0,6,...out);a.sel=Math.max(0,a.slots.indexOf(cur))}
function dropSlot(a,i){const it=a.slots[i];if(!i||!it)return;a.slots[i]=null;if(a.sel===i){a.sel=0;a.reload=a.use=0}
 const s=Math.sin(a.yaw),c=Math.cos(a.yaw),k=World.blocker(a.x+s*.6,a.y+.9,a.z+c*.6,.5,.1)?0:.5;Loose.toss(spawnLoot(a.x+s*k,a.y+1.1,a.z+c*k,{id:it.id,r:it.r,n:it.n,clip:it.clip,wait:1.4},true),s*3.3+a.vx*.5,3,c*3.3+a.vz*.5,0).wait=1.4;G.loot[G.loot.length-1].left=a}
function spawnLoot(x,y,z,item,air){const w=!air&&World.blocker(x,y,z,1,.45);if(w){x=Math.round(x*10)/10;y=Math.max(y,w.y1)}const l={x,y:air?y:World.ground(x,y+.6,z,.6),z,...item,wait:.8};/* no hovering in Bomb Defusal: guns lie where they fell */if(G.bomb)l.flat=R(0,6.28);G.loot.push(l);View.addLoot(l);return l}
function rollRarity(tier){const x=Math.random()+tier*.22;return x>1.36?5:x>1.12?4:x>.93?3:x>.72?2:x>.45?1:0}
function lootGun(x,y,z,tier,from){const put=(X,Y,Z,o)=>from?Loose.lob(o,from.x,from.y+.75,from.z,X,Y,Z,R(4.6,6)):spawnLoot(X,Y,Z,o);const zero=G.mode==='zero',id=Content.gun(tier>1?(zero?['rifle','rifle','rifle','shotgun','smg','sniper']:['rifle','rifle','shotgun','sniper','launcher','smg']):(zero?['pistol','smg','smg','rifle','rifle','shotgun','shotgun']:['pistol','smg','smg','rifle','shotgun','shotgun','sniper']));
 /* guns lying about are Common, Uncommon or Rare, never better; the rest comes from chests, crates, Vesna or other players */let r=from?rollRarity(tier):Math.min(2,Math.floor(Math.random()*2.6+(tier>1?.75:tier?.35:0)-.2));if(r<0)r=0;if(r===5&&tier<2)r=4;if(from&&r>3&&Math.random()<.88)r=Math.random()<.5?2:3; // chests rarely hold Legendary or Mythic
 const gun=id;put(x,y,z,{id:gun,r});const t=WEAPONS[gun].ammo;from?put(x+R(-.6,.6),y,z+R(-.6,.6),{id:'ammo',ammo:t,n:AMMO_PACK[t]*2}):put(x+1,y,z+.5,{id:'ammo',ammo:t,n:AMMO_PACK[t]*2})}
function lootHeal(x,y,z,from){const id=Content.heal(G.mode==='zero'?['bandage','medkit','mini','mini','big','big','grenade','grenade','gravity']:['bandage','bandage','medkit','mini','mini','big','grenade','gravity']);const o={id,n:id==='mini'||id==='bandage'?3:WEAPONS[id]?.thrown?2:1};from?Loose.lob(o,from.x,from.y+.75,from.z,x,y,z,R(4.4,5.6)):spawnLoot(x,y,z,o)}
const matCount=(a,k)=>a[MATS[k].f]||0,addMats=(a,k,n)=>a[MATS[k].f]=Math.min(MAXMATS,matCount(a,k)+n);
// The material you build with. When it runs short, the next one with enough takes over.
function buildMat(a){let k=a.mat||'wood';if(matCount(a,k)<10&&!(a===G.me&&G.rules.infinite))k=Object.keys(MATS).find(m=>matCount(a,m)>=10)||k;return a.mat=k}
function take(a,l){
 if(l.id==='ammo')a.ammo[l.ammo]+=l.n;
 else if(l.id==='wood')addMats(a,l.mat||'wood',l.n);
 else{const stack=WEAPONS[l.id]?.stack||HEALS[l.id]?.stack;
  if(stack){const left=give(a,l.id,0,l.n);if(left){l.n=left;return false}}
  else{if(!G.bomb&&a.slots.indexOf(null)<0&&!a.sel)return false;give(a,l.id,l.r,1,l.clip)}}
 l.gone=true;View.removeLoot(l);if(a===G.me){Sound.click();say(l.id==='ammo'?'+'+l.n+' '+AMMO[l.ammo]+' ammo':l.id==='wood'?'+'+l.n+' '+MATS[l.mat||'wood'].n.toLowerCase():(WEAPONS[l.id]||HEALS[l.id]).n)}return true}
function openChest(a,c){if(c.open)return;c.open=true;View.openChest(c);if(c.supply)return;Sound.noise(4500,.5,.4,c,'highpass');Sound.tone(660,.3,a===G.me?.15:0);
 // The loot lands on clear floor in front of the chest, never inside a wall.
 const f=c.ry||0,p=Supply.beside(c,f-.5,1.35),q=Supply.beside(c,f+.6,1.35);lootGun(p.x,p.y,p.z,c.tier,c);lootHeal(q.x,q.y,q.z,c);
 if(G.rules.build)addMats(a,'wood',20)}

// ---- movement ----
function moveActor(a,wx,wz,want,dt){
 // wx,wz: desired direction. want: {sprint,crouch,jump}
 if(a.down)want={}; // on all fours: no sprinting, jumping or ducking
 else if(G.bomb)want={...want,sprint:false};
 const me=a===G.me,rule=G.rules,src=me&&!rule.noClimb;/* your own feet follow Source; Deathrun and the bots keep theirs */
 if(a.zip){if(rule.fly||a.st)a.zip=null;else{Zip.ride(a,want,dt);return}}
 if(me&&G.car){Cars.drive(wx,wz,want,dt);return}
 if(me&&rule.fly){const s=rule.flySpeed*(want.sprint?2:1),len=Math.hypot(wx,wz),k=len>1?1/len:1;a.vx=wx*k*s;a.vz=wz*k*s;a.vy=0;a.x=clamp(a.x+a.vx*dt,-LIMIT,LIMIT);a.z=clamp(a.z+a.vz*dt,-LIMIT,LIMIT);a.y=clamp(a.y+((want.up?1:0)-(want.crouch?1:0))*s*dt,World.height(a.x,a.z),160);a.sprinting=false;a.crouch=false;return}
 if(a.mantle){const m=a.mantle;m.t+=dt/.35;const k=Math.min(1,m.t);a.y=m.y0+(m.y1-m.y0)*Math.min(1,k*1.6);a.x=m.x0+(m.x1-m.x0)*smooth((k-.4)/.6);a.z=m.z0+(m.z1-m.z0)*smooth((k-.4)/.6);if(k>=1){a.mantle=null;a.vy=0;if(m.keep){a.vx=m.keep[0];a.vz=m.keep[1]}}return}
 const len=Math.hypot(wx,wz),ground=World.ground(a.x,a.y,a.z,.45),grounded=a.y<=ground+.08&&a.vy<=0,wet=a.y<WATER-.2;
 if(want.crouch&&grounded&&!a.slide&&(a.sprinting&&!a.crouch||src&&Math.hypot(a.vx,a.vz)>7.5)){a.slide=.8;if(src)Source.shove(a);Sound.noise(900,.5,.2,me?null:a)}
 a.slide=Math.max(0,a.slide-dt);if(src&&a.slide&&want.crouch&&Math.hypot(a.vx,a.vz)>6.2)a.slide=Math.max(a.slide,.15);
 const stand=!World.blocker(a.x,a.y,a.z,1.85,.45);a.crouch=(want.crouch&&!a.slide)||(!stand&&!a.slide);
 a.sprinting=!!want.sprint&&len>.5&&!a.crouch&&!a.use&&a.stamina>(a.sprinting?0:15);
 a.stamina=clamp(a.stamina+(a.sprinting?-14:22)*dt,0,100);
 // Downhill you go a tiny bit quicker, and a slide keeps going and picks up speed.
 const y0=a.y,x0=a.x,z0=a.z,hill=rule.noClimb?0:a.grade||0,down=grounded?Math.max(0,-hill):0;if(a.slide&&want.crouch&&down>.12){a.rush=Math.min(5.5,(a.rush||0)+(down*15-1)*dt);a.slide=Math.max(a.slide,.5)}else if(a.rush)a.rush=Math.max(0,a.rush-6*dt);
 const speed=a.slide?11.5*(.45+a.slide*.7)+(a.rush||0):(a.sprinting?9.2:a.crouch?3:5.8)*Feel.pace(hill)*(wet?.6:1)*(a.use?.5:1)*(me&&G.aim?.55:1)*(me?rule.speed:1)*(spec(a)?.heavy||1)*(a.down?.25:1)*(G.bomb?Bomb.pace(a):1);
 // Ground too steep to stand on gives no grip: it carries you down and pushing against it does nothing.
 const steep=!rule.noClimb&&grounded&&!wet&&Feel.land(a)&&Feel.slope(a.x,a.z).s>STEEP;if(steep){const S=Feel.S,up=Math.max(0,wx*S.x+wz*S.z)/S.s;wx-=S.x/S.s*up;wz-=S.z/S.s*up}
 if(src)Source.move(a,wx,wz,speed,grounded,steep,want,down,dt);else{const k=len>1?1/len:1,ease=Math.min(1,dt*(steep?1.5:grounded?(a.slide?3:12):a.soft?.45:2.5));
 a.vx+=(wx*k*speed-a.vx)*ease;a.vz+=(wz*k*speed-a.vz)*ease}
 if(steep&&!src)Feel.slip(a,dt);if(!rule.noClimb&&Feel.turn(a,dt))Feel.turn(a,dt);
 let blocked=null;const H=tall(a);
 for(const ax of['x','z']){const nx=a.x+(ax==='x'?a.vx*dt:0),nz=a.z+(ax==='z'?a.vz*dt:0);
  const b=World.blocker(nx,a.y,nz,H,.45),up=World.height(nx,nz)-a.y;
  // Low, wide things are walked up on to without a jump.
  if(b&&grounded&&!rule.noClimb&&stand&&len>.3&&!b.target&&b.y1-a.y<=.72&&Math.min(b.x1-b.x0,b.z1-b.z0)>.8&&!World.blocker(nx,b.y1+.01,nz,H,.4)){a.y=b.y1+.005;a.x=nx;a.z=nz;continue}
  if(b&&!World.blocker(a.x,a.y,a.z,H,.45)){blocked=b;if(!(a.soft&&a.vy>0))a['v'+ax]=0/* thrown by a gravity bomb, you keep pushing until you are over it */}else if(grounded&&up>Math.hypot(nx-a.x,nz-a.z)*1.5+.05){a['v'+ax]=0}else if(!World.flat&&!Spawn.on&&a.y<WATER+1&&coastDist(nx,nz)<-12&&coastDist(nx,nz)<coastDist(a.x,a.z)){a['v'+ax]=0}else{a.x=Spawn.on?nx:clamp(nx,-LIMIT,LIMIT);a.z=Spawn.on?nz:clamp(nz,-LIMIT,LIMIT)}}
 // Sprinting into something low vaults it without a jump press.
 if(!rule.noClimb&&blocked&&grounded&&a.sprinting&&blocked.y1-a.y<=1.25&&stand)want={...want,jump:true};
 if(want.jump){
  const fx=len?wx/len:Math.sin(a.yaw),fz=len?wz/len:Math.cos(a.yaw),ahead=World.blocker(a.x+fx*.7,a.y,a.z+fz*.7,H,.45);
  if(!rule.noClimb&&ahead&&ahead.y1-a.y<=2.4&&!World.blocker(a.x+fx*.9,ahead.y1+.05,a.z+fz*.9,1.2,.1)){a.mantle={t:0,x0:a.x,y0:a.y,z0:a.z,x1:a.x+fx*.9,y1:ahead.y1,z1:a.z+fz*.9,keep:src&&ahead.y1-a.y<1.35?[a.vx*.75||fx*4,a.vz*.75||fz*4]:null};a.vx=a.vz=0;Sound.step(me?null:a,.25,a);return}
  // Nobody can push off from ground too steep to stand on.
  if(grounded&&stand&&!steep){a.vy=8;a.slide=0}}
 if(a.low>0){a.low-=dt;if(Math.random()<dt*14)View.puff(a.x,a.y+.4,a.z,0xff5a4d)}
 a.vy-=22*rule.gravity*(1-.82*smooth((a.low||0)/FLOAT))*dt;let ny=a.y+a.vy*dt;
 if(a.vy>0){const roof=World.blocker(a.x,ny,a.z,H,H-.2);if(roof&&roof.y0>=a.y+H-.3){a.vy=0;ny=a.y}}
 const g=World.ground(a.x,a.y,a.z,.45);
 if(a.soft&&a.vy>0)ny=Math.max(ny,g); // still on the way up: brushing a ledge is not a landing
 else if(ny<=g||(grounded&&ny-g<.5&&a.vy<=0)){
  if(!a.soft&&!rule.noClimb&&a.vy< -21&&g>WATER&&rule.gravity>=.9){const d=Math.round((-a.vy-21)*4)/*free up to about 10 m, then gentle*/;damage(a,d,null,false,true);if(me)say('Fall damage '+d)}
  if(a.vy<-3&&src&&!wet&&g<World.height(a.x,a.z)+.05)Source.catch(a);if(a.vy<-7&&g>WATER)Feel.thump(a,-a.vy);
  ny=g;a.vy=0;a.low=0;a.soft=false}
 a.y=ny;
 const moved=Math.hypot(a.vx,a.vz),went=Math.hypot(a.x-x0,a.z-z0),rose=a.y-y0;
 // How steep the way under your feet is, going up or down, smoothed so stairs feel like a slope.
 const climb=grounded&&went>.004?clamp(rose/went,-1.1,1.1):0;a.grade=(a.grade||0)+(climb-(a.grade||0))*Math.min(1,dt*7);if(Math.abs(a.grade)<.004)a.grade=0;
 // A step up or down moves the body at once but the eye follows softly.
 if(!rule.noClimb){a.rise=(a.rise||0)*Math.exp(-15*dt);if(grounded&&a.vy<=0&&Math.abs(rose)>went+.07)a.rise=clamp(a.rise-rose,-.75,.6);if(Math.abs(a.rise)<.004)a.rise=0}else a.rise=0;
 if(grounded&&moved>1&&!a.slide){a.step+=moved*dt;if(a.step>Rig.stride(a)){a.step=0;Sound.step(me?null:a,a.crouch?.05:a.sprinting?.35:.2,a);if(!me&&dist(a,G.me)<1)return}}
 return blocked}

// ---- damage and weapons ----
function damage(q,amount,by,head,raw){
 if(Spawn.on&&by===G.me&&q!==by)UI.mark('#9fb0c8',.14,.75); // a grey tick: it landed, but nothing hurts on Spawn Island
 if(!q.alive||q.st==='lobby'||q.st==='ship'||G.phase==='lobby'||q===G.me&&G.rules.god)return;amount=Math.round(amount);
 q.calm=0;q.emote=null;const had=q.sh+q.os;const over=raw?0:Math.min(q.os,amount);q.os-=over;const soak=raw?0:Math.min(q.sh,amount-over);q.sh-=soak;q.hp-=amount-over-soak;
 if(by&&by!==q){if(by===G.me){const broke=had>0&&q.sh+q.os<=0&&q.hp>0;UI.hit(q,amount,head,soak+over>0,broke);Sound.hit(head,soak+over>0);if(q.hp<=0){const v=SAVE.sfx/100;Sound.tone(660,.12,.22*v);setTimeout(()=>Sound.tone(990,.14,.24*v),80);setTimeout(()=>Sound.tone(1320,.22,.2*v),170)}if(broke)Sound.crack()}if(q===G.me)UI.hurt(by);if(q.bot)Bots.alarm(q,by,amount)}else if(q===G.me)UI.hurt(null);
 if(q.down)by=by||q.downBy;
 if(q.hp<=0&&Revive.can(q)){Revive.knock(q,by);return}
 if(q.hp<=0){q.hp=0;q.alive=false;q.down=false;q.revive=null;if(by&&by!==q){by.kos++;if(by===G.me){UI.ko(q);Sound.ko();if(G.mode!=='creative'){SAVE.coins+=PAY.ko;SAVE.kos++;SAVE.pend=by.kos;store()}}}if(!G.bomb)UI.feed((by&&by!==q?by.name:'The storm')+' eliminated '+q.name,by===G.me||q===G.me);
  // Everything they carried bursts out in a ring, or in Bomb Defusal just drops from their hands.
  let k=0;const soft=!!G.bomb,burst=o=>{const w=k++*2.4+q.x,v=soft?R(.5,1.3):R(2,3.6);Loose.toss(spawnLoot(q.x,q.y+1,q.z,o,true),Math.cos(w)*v+(soft?q.vx*.6:0),soft?R(.4,1.4):R(3.6,5.6),Math.sin(w)*v+(soft?q.vz*.6:0),0)};
  q.slots.slice(1).forEach(it=>{if(it)burst({id:it.id,r:it.r,n:it.n,clip:it.clip})});for(const t in q.ammo)if(!soft&&q.ammo[t]>0)burst({id:'ammo',ammo:t,n:q.ammo[t]});if(G.rules.build&&!G.rules.infinite)for(const k in MATS){const n=matCount(q,k);if(n>=10)burst({id:'wood',mat:k,n:Math.min(100,Math.round(n*.6/10)*10||10)})}View.dropActor(q);Revive.wipe(q)}}
function hurtBox(b,n,by,real){if(b&&b.target&&!b.dead){Spawn.struck(b,by,real??n);return}if(b&&b.car){Cars.hurt(b.car,real??n,by);return}if(!b||b.dead||b.hp>=1e8)return;if(b.fuel){Stops.hit(b,real??n,by);return}if(b.piece){Builds.hurt(b.piece,n,by);return}b.hp-=n;if(b.hp<=0){World.remove(b);View.removeBox(b);Support.lost(b);dropWith(b);Sound.noise(800,.45,.5,{x:(b.x0+b.x1)/2,z:(b.z0+b.z1)/2})}}
// Whatever stood on a broken piece of furniture goes with it, so nothing is left hanging.
function dropWith(b){const w=b.x1-b.x0,d=b.z1-b.z0;if(w>2.5||d>2.5||b.y1-b.y0>2.2)return;
 for(const o of[...World.near((b.x0+b.x1)/2,(b.z0+b.z1)/2,1.5)]){const x=(o.x0+o.x1)/2,z=(o.z0+o.z1)/2;
  if(o.dead||o.built||o.y1-o.y0>1||o.y0<b.y1-.12||o.y0>b.y1+.15||x<b.x0||x>b.x1||z<b.z0||z>b.z1||o.x1-o.x0>w+.1||o.z1-o.z0>d+.1)continue;
  World.remove(o);View.removeBox(o);dropWith(o)}}
function actorHit(ox,oy,oz,dx,dy,dz,max,skip){let best=max,who=null,head=false;const flat=dx*dx+dz*dz;if(flat<1e-6)return{t:max};
 for(const q of G.actors){if(q===skip||!q.alive||q.st==='ship'||q.st==='lobby')continue;const t=((q.x-ox)*dx+(q.z-oz)*dz)/flat;if(t<0||t>=best)continue;
  const y=oy+dy*t-q.y,h=tall(q);if(y<0||y>h+.25)continue;if(Math.hypot(ox+dx*t-q.x,oz+dz*t-q.z)<.45){best=t;who=q;head=y>h-.35}}
 return{t:best,who,head}}
function trace(o,d,max,skip){const w=World.ray(o.x,o.y,o.z,d.x,d.y,d.z,max),a=actorHit(o.x,o.y,o.z,d.x,d.y,d.z,w.t,skip);return a.who?a:{t:w.t,box:w.box}}
const dirOf=(yaw,pitch)=>({x:Math.sin(yaw)*Math.cos(pitch),y:Math.sin(pitch),z:Math.cos(yaw)*Math.cos(pitch)});
// how wide the next shot can land; the dynamic crosshair shows the same number
// How far a shot may stray. Standing or crouched it is tight. Moving opens it, as in CS:GO: up to about a third of walking speed costs nothing,
// so stop (or tap the opposite key) before you fire. Running and jumping shots go wide. Bots keep a simpler rule: their aim has errors of its own.
function coneOf(a,w,aiming){aiming=aiming||!!G.bomb&&a===G.me&&!w.scope;/* nobody aims there, so the gun is steady without it */const speed=Math.hypot(a.vx,a.vz)/(G.bomb?Bomb.pace(a)/.78:1)/* running is no wilder for being faster */,still=((aiming&&w.adsSpread!==undefined?w.adsSpread:w.spread*(aiming?.45:1))+a.bloom*(aiming?.5:1))*(a.crouch?.7:1);
 if(a!==G.me)return still*(a.air>0?2.2:speed>2?1+(w.move??1)*.6:1);
 const walk=clamp((speed/5.8-.34)/.61,0,1),run=clamp((speed-6)/3.2,0,1);return still+(w.move??1)*(w.pellets?.35:1)*(aiming&&!w.scope?.6:1)*(walk*.028+run*.05+(a.air>.05?.06:0))}
function startReload(a){const it=held(a),w=spec(a);if(a.down||!it||!w||!w.mag||a.reload||it.clip>=w.mag||!a.ammo[w.ammo])return;a.reload=w.reload*RARITY[it.r].rel;Sound.reload(a===G.me?null:a)}
const boxGap=(p,b)=>Math.hypot(clamp(p.x,b.x0,b.x1)-p.x,clamp(p.y,b.y0,b.y1)-p.y,clamp(p.z,b.z0,b.z1)-p.z);
function explode(p,dmg,radius,by){Sound.boom(p);View.boom(p,radius);
 for(const q of G.actors){if(!q.alive)continue;const d=Math.hypot(q.x-p.x,q.y+1-p.y,q.z-p.z);if(d<radius){const dir={x:(q.x-p.x)/d,y:(q.y+1-p.y)/d,z:(q.z-p.z)/d};if(d<1.5||World.ray(p.x,p.y+.3,p.z,dir.x,dir.y,dir.z,d-.5).t>=d-.6)damage(q,dmg*(1-d/radius*.7)*(q===by?.5:1),by)}}
 for(const b of World.near(p.x,p.z,radius)){const d=boxGap(p,b);if(d<radius)hurtBox(b,300*(1-d/radius),by,dmg*(1-d/radius*.7))}}
// A gravity bomb hurts nobody. Everyone caught flies the way they are looking, light at first and heavier with time, and lands safely (see moveActor).
const FLOAT=2,BIPS=[0,.12,.2,.255,.285]; // seconds of light gravity; when a bomb beeps in its last 0.3 s
function hurl(p,w,by){Sound.noise(420,.7,1.1,p);Sound.noise(2400,.3,.4,p);View.boom(p,w.splash,0xff3b30);
 for(const q of G.actors){if(!q.alive||q.st||q===G.me&&G.car||Math.hypot(q.x-p.x,q.y+1-p.y,q.z-p.z)>w.splash)continue;q.zip=q.mantle=null;q.slide=0;q.vx=Math.sin(q.yaw)*w.push;q.vz=Math.cos(q.yaw)*w.push;q.vy=9+(q===G.me?Math.max(0,G.pitch)*5:0);q.low=FLOAT;q.soft=true}
 for(const piece of new Set(World.near(p.x,p.z,w.splash).filter(b=>b.piece&&boxGap(p,b)<w.splash).map(b=>b.piece)))Builds.hurt(piece,w.build,by)}
// A swing lands when the tool does, a moment after the button, wherever you are looking by then.
function strike(a,aim){const w=WEAPONS[held(a)?.id],me=a===G.me;if(!w?.melee||!a.alive||a.down||a.st)return;if(me)aim=App.aimDir();const o={x:a.x,y:a.y+eye(a),z:a.z},h=trace(o,aim,2.6,a);a.bite=!!(h.who||h.box);
  if(me&&(h.who||h.box))for(const f of PICKAXES[SAVE.pickaxe]?.ping||[])Sound.tone(f,.16,.09*SAVE.sfx/100);
  if(h.who)damage(h.who,w.dmg,a);else if(h.box){if(G.rules.build)addMats(a,a.bot?'wood':MINED[h.box.mat]||'wood',h.box.built?0:8);hurtBox(h.box,30,a,w.dmg);View.puff(o.x+aim.x*h.t,o.y+aim.y*h.t,o.z+aim.z*h.t,0xc9a36b);Sound.noise(1500,.1,.4,me?null:a)}}
// Pull the trigger once. aim is a unit vector from the actor's eye.
function attack(a,aim){
 if(a.down)return;a.revive=null;
 const it=held(a);if(!it||a.cd>0||a.st||a.mantle||a===G.me&&G.car)return;const free=a===G.me&&G.rules.infinite;
 const w=WEAPONS[it.id],me=a===G.me,o={x:a.x,y:a.y+eye(a),z:a.z};
 if(HEALS[it.id]){const h=HEALS[it.id],have=h.hp?a.hp:a.sh;if(a.use)return;if(have>=h.cap){if(me){say('Already at '+h.cap);a.cd=.8}return}a.use=h.time;return}
 if(w.melee){a.cd=w.rate;a.swing=.3;a.strike={t:Rig.STRIKE,aim};a.bite=false;Sound.noise(700,.12,.2,me?null:a);return}
 if(w.thrown){a.cd=w.rate;/* the aim button makes it a short, soft throw */const v=me&&App.soft?10:22;G.shots.push({x:o.x,y:o.y,z:o.z,vx:aim.x*v,vy:aim.y*v+(v>10?4:2.5),vz:aim.z*v,by:a,id:it.id,dmg:w.dmg,splash:w.splash,...w.push?{fuse:5,hurl:w}:{fuse:w.fuse||2.2,bounce:!w.burst,pop:w.pop}});if(!free&&--it.n<=0){a.slots[a.sel]=null;a.sel=0}Sound.click(me?null:a);return}
 if(it.clip<=0){startReload(a);a.cd=.25;return}
 if(a.reload){if(w.perShell&&it.clip>0)a.reload=0;else return}
 if(!free)it.clip--;a.cd=w.rate+Math.min(0,a.cd);/* what a slow frame overshot counts towards the next shot */a.flash=.06;Sound.shot(w,me?null:a);if(!Spawn.on)Bots.hear(a);
 const aiming=me&&G.aim,rar=RARITY[it.r];
 let spread=coneOf(a,w,aiming)+(G.bomb?Bomb.far(o,aim,w,aiming):0);
 if(a.bot)spread+=a.bot.err*(a.bot.steady||1);
 a.bloom=Math.min(.05,a.bloom+w.bloom);
 if(w.speed){G.shots.push({x:o.x,y:o.y,z:o.z,vx:aim.x*w.speed,vy:aim.y*w.speed,vz:aim.z*w.speed,by:a,dmg:w.dmg*rar.dmg,splash:w.splash,fuse:5,rocket:!w.lob,lob:!!w.lob})}
 else{
  for(let i=0;i<(w.pellets||1);i++){const d={x:aim.x+R(-spread,spread),y:aim.y+R(-spread,spread),z:aim.z+R(-spread,spread)},l=Math.hypot(d.x,d.y,d.z);d.x/=l;d.y/=l;d.z/=l;
   const h=trace(o,d,w.range,a),end={x:o.x+d.x*h.t,y:o.y+d.y*h.t,z:o.z+d.z*h.t},fall=G.bomb?Bomb.fade(it.id,h.t):fadeOf(w,h.t);
   View.tracer(a,end,it.r);Nades.pierce(o,end);
   if(h.who){const at=G.bomb?Bomb.wound(h.who,end,it.id):{k:h.head?w.head:1,head:h.head};damage(h.who,w.dmg*rar.dmg*fall*at.k*(a.bot?G.botDmg:1),a,at.head,false,at.part);View.puff(end.x,end.y,end.z,0xb3261e)}else if(h.t<w.range){View.puff(end.x,end.y,end.z,h.box?0xd9c8a0:0x8a7a55);if(me&&Chips.list.length<60)for(let k=0;k<3;k++)Chips.list.push({x:end.x,y:end.y,z:end.z,vx:-d.x*R(1,3)+R(-1.5,1.5),vy:-d.y*2+R(.3,2),vz:-d.z*R(1,3)+R(-1.5,1.5),a:R(0,6),b:R(0,6),w:R(-9,9),k:.05,l:.09,t:0,life:R(.2,.4)});if(h.box)hurtBox(h.box,w.dmg*.35,a,w.dmg*rar.dmg*fall)}}}
 if(me){if(!SAVE.lowShake)View.punch=Math.min(3.5,(View.punch||0)+.5+w.dmg*(w.pellets||1)*.012);
  // a brass casing flicks out to the right
  if(!SAVE.potato&&Chips.list.length<60){const rx=-Math.cos(G.yaw),rz=Math.sin(G.yaw);Chips.list.push({x:o.x+rx*.22+aim.x*.55,y:o.y-.2,z:o.z+rz*.22+aim.z*.55,vx:rx*R(1.8,2.6),vy:R(.6,1.4),vz:rz*R(1.8,2.6),a:R(0,6),b:R(0,6),w:R(9,16),k:.035,l:.075,t:0,life:.4})}}
 if(me){a.shots=(a.shots||0)+1;a.firedAt=G.t;Recoil.shot(it.id)}
 if(it.clip<=0)startReload(a)}
// Gameplay recoil, after CS:GO. Every automatic gun has one fixed spray you can learn: straight up first, then side to side.
// Bullets follow the spray exactly, the view follows less than half of it, so shots land above the crosshair until you pull down.
// It never turns your aim: stop firing and the gun settles back by itself. The first shot always goes where you point.
const Recoil={
 // [shots fired, degrees up, degrees right], with a smooth line between. Other guns add up the kicks of their own recoil list.
 SPRAY:{rifle:[[0,0,0],[1,.6,0],[3,2.4,-.1],[6,5.4,.3],[9,7.6,-.4],[12,8.4,-2.1],[15,8.6,-2.6],[19,8.9,.9],[23,9,2.7],[26,8.8,2.2],[30,9.1,-.6]],
  m4:[[0,0,0],[1,.4,0],[3,1.7,.1],[6,3.9,-.3],[9,5.5,-.7],[12,6.1,.6],[16,6.3,1.9],[20,6.4,.4],[25,6.5,-1.3]],
  smg:[[0,0,0],[1,.35,0],[4,1.6,.3],[9,3.6,-.5],[14,4.6,-1.5],[20,4.9,.6],[26,5,1.7],[32,5.1,.2]],
  uzi:[[0,0,0],[1,.4,.1],[5,2.4,.6],[10,4.6,-.4],[17,5.9,-2.2],[25,6.2,.7],[33,6.3,2.3],[40,6.4,.5]],
  lmg:[[0,0,0],[1,.7,0],[4,3,.4],[9,6.2,-.8],[15,8,-2.4],[24,8.4,1.4],[34,8.5,2.9],[48,8.6,-1.8],[62,8.6,1.6],[75,8.7,0]],
  minigun:[[0,0,0],[4,.9,.2],[12,2.2,-.6],[30,2.8,.9],[60,3,-1],[120,3,.6]],
  autoshotgun:[[0,0,0],[1,1.5,.2],[4,4.5,-.5],[8,5.8,1],[12,6,-.6]]},
 VIEW:.45,n:0,ease:1,rest:0,up:0,side:0,gunUp:0,gunSide:0,id:'',
 // where the spray points after n shots, in radians (up, and left as yaw counts it)
 at(id,n,out){const w=WEAPONS[id],S=this.SPRAY[id];let u=0,r=0;if(S){n=Math.min(n,S[S.length-1][0]);let i=1;while(i<S.length-1&&S[i][0]<n)i++;const a=S[i-1],b=S[i],t=(n-a[0])/(b[0]-a[0]);u=(a[1]+(b[1]-a[1])*t)*Math.PI/180;r=(a[2]+(b[2]-a[2])*t)*Math.PI/180}
  else if(w?.recoil)for(let i=0,k=1;i<n&&i<30;i++,k*=.8){const q=w.recoil[i%w.recoil.length],part=Math.min(1,n-i)*k;u+=q[0]*part;r+=q[1]*part}out.up=u;out.side=-r},
 shot(id){const w=WEAPONS[id];if(this.id!==id){this.id=id;this.n=0}this.n++;this.rest=w.auto?w.rate+.06/* longer than one slow frame */:.05},
 tick(a,dt){const w=WEAPONS[this.id];this.rest-=dt;
  // Letting go: an automatic is steady again in under half a second. Single shots take nearly twice their own pace, so spamming a big pistol climbs.
  if(this.rest<=0&&this.n>0){const c=w?.auto?1:.12/Math.min(.7,(w?.rate||.3)*1.8);this.n=Math.max(0,(this.n+1.2)*Math.exp(-6.5*c*(a.crouch?1.25:1)*dt)-1.2)}
  this.ease+=((a.crouch?.8:1)*(G.aim?.85:1)-this.ease)*(1-Math.exp(-12*dt));this.at(this.id,this.n,this);this.up*=this.ease;this.side*=this.ease;
  const k=1-Math.exp(-28*dt),v=this.VIEW*(SAVE.lowShake?.4:1);a.kick+=(this.up*v-a.kick)*k;a.kickX=(a.kickX||0)+(this.side*v-(a.kickX||0))*k;
  // The barrel climbs the whole way with the bullets, while the eyes only follow part of it.
  const g=1-Math.exp(-45*dt);this.gunUp+=(this.up-this.gunUp)*g;this.gunSide+=(this.side-this.gunSide)*g},
 clear(){this.n=this.rest=this.up=this.side=this.gunUp=this.gunSide=0;this.ease=1}};
function tickActor(a,dt){
 if(a===G.me)Recoil.tick(a,dt);
 a.cd=Math.max(-dt,a.cd-dt);a.swing=Math.max(0,a.swing-dt);if(a.strike&&(a.strike.t-=dt)<=0){const{aim}=a.strike;a.strike=null;strike(a,aim)}a.flash=Math.max(0,a.flash-dt);a.bloom=Math.max(0,a.bloom-dt*.07);
 a.air=a.y>World.ground(a.x,a.y,a.z,.45)+.2?a.air+dt:0;
 Revive.tick(a,dt);
 a.calm+=dt;if(G.rules.overshield&&a.alive&&!a.down&&a.calm>5&&a.os<50)a.os=Math.min(50,a.os+14*dt);
 const it=held(a),w=spec(a);if(!it)return;
 if(a.reload){a.reload-=dt;if(a.reload<=0){a.reload=0;const n=Math.min(w.perShell?1:w.mag-it.clip,a.ammo[w.ammo]);it.clip+=n;a.ammo[w.ammo]-=n;if(w.perShell&&it.clip<w.mag&&a.ammo[w.ammo])a.reload=w.reload*RARITY[it.r].rel}}
 if(a.use){if(!HEALS[it.id]){a.use=0;return}a.use-=dt;if(a.use<=0){a.use=0;const h=HEALS[it.id];if(h.hp)a.hp=Math.max(a.hp,Math.min(h.cap,a.hp+h.hp));else a.sh=Math.max(a.sh,Math.min(h.cap,a.sh+h.sh));Sound.tone(520,.25,a===G.me?.2:0);if(--it.n<=0){a.slots[a.sel]=null;a.sel=0}}}}
function tickShots(dt){
 Stops.tick(dt);
 for(const s of G.shots){
  // A gravity bomb stays where it lands and beeps faster and faster before it goes off.
  if(s.armed!==undefined){s.armed+=dt;if(s.armed>=BIPS[s.bip||0]){s.bip=(s.bip||0)+1;Sound.tone(1300+s.bip*170,.045,.24*SAVE.sfx/100*clamp(1-dist(s,G.me)/45,0,1))}if(s.armed>=.3){s.done=true;hurl(s,s.hurl,s.by)}continue}
  s.fuse-=dt;if(!s.rocket)s.vy-=(s.lob?13:18)*dt;const sp=Math.hypot(s.vx,s.vy,s.vz)||1,d={x:s.vx/sp,y:s.vy/sp,z:s.vz/sp},h=trace(s,d,sp*dt+.1,s.fuse>4.9||s.bounce||s.hurl?s.by:null);
  if(h.t<sp*dt){if(s.bounce){s.vx*=-.35;s.vz*=-.35;s.vy=Math.abs(s.vy)*.35}else{s.x+=d.x*h.t;s.y+=d.y*h.t;s.z+=d.z*h.t;s.fuse=0}}
  else{s.x+=s.vx*dt;s.y+=s.vy*dt;s.z+=s.vz*dt;
   // Rays skip the first bit of open ground, so check it here. A gravity bomb goes off on water too.
   const g=Math.max(World.height(s.x,s.z),s.hurl?WATER:-1e9);if(s.y<g){s.y=g+.05;if(s.bounce){s.vx*=.5;s.vz*=.5;s.vy=Math.abs(s.vy)*.35}else s.fuse=0}}
  if(s.fuse<=0){if(s.hurl)s.armed=0;else{s.done=true;s.pop?Nades[s.pop](s,s.by):explode(s,s.dmg,s.splash,s.by)}}}
 G.shots=G.shots.filter(s=>!s.done)}
// Building snaps to a world grid: 4 m cells, 3 m storeys. Walls stand on cell edges; floors and ramps fill a cell.
const BCELL=4.8,BSTOREY=3.6,cellMid=v=>Math.floor(v/BCELL)*BCELL+BCELL/2;
// The storey a new piece belongs to. Nearby builds set the levels, so neighbouring pieces always line up.
function pieceBase(a,type,fx,fz){
 const ramp=G.builds.find(o=>o.type==='ramp'&&o.fx===fx&&o.fz===fz&&Math.abs(o.x-cellMid(a.x))<.5&&Math.abs(o.z-cellMid(a.z))<.5&&a.y>o.y-.5&&a.y<o.y+BSTOREY+.6);
 if(ramp&&type==='ramp')return{y:ramp.y+BSTOREY,onRamp:true}; // walking up a ramp: the next one carries on from its top
 let near=null,best=12;for(const o of G.builds){const d=Math.hypot(o.x-a.x,o.z-a.z);if(d<best){best=d;near=o}}
 return{y:near?near.y+Math.floor((a.y-near.y+1.2)/BSTOREY)*BSTOREY:a.y}}
// What already stands in one cell on one storey: the four walls (by the way they face from the middle), and whether there is a roof, a floor or a ramp.
function cellAt(x,z,y){const c={walls:0,n:null,roof:null,floor:null,ramp:null};for(const o of G.builds){const dx=o.x-x,dz=o.z-z;if(Math.abs(dx)>BCELL*.55||Math.abs(dz)>BCELL*.55)continue;const dy=o.y-y;
  if(o.type==='wall'){if(Math.abs(dy)<1&&Math.abs(dx)+Math.abs(dz)>BCELL*.375&&Math.abs(dx)+Math.abs(dz)<BCELL*.625){const k=Math.round(dx*2/BCELL)+','+Math.round(dz*2/BCELL);(c.n||(c.n={}))[k]=o;c.walls++}}
  else if(Math.abs(dx)<.5&&Math.abs(dz)<.5){if(o.type==='ramp'){if(Math.abs(dy)<1)c.ramp=o}else if(Math.abs(dy)<1)c.floor=o;else if(Math.abs(dy-BSTOREY)<1)c.roof=o}}return c}
// tip is how far you look up or down. With walls around you, pieces belong to your own cell: that is what boxing up means.
function piecePlan(a,type,yaw,tip=0){const q=Math.round(yaw/(Math.PI/2)),fx=Math.round(Math.sin(q*Math.PI/2)),fz=Math.round(Math.cos(q*Math.PI/2));
 let x=cellMid(a.x),z=cellMid(a.z),skirt=0;const base=pieceBase(a,type,fx,fz),{onRamp}=base;let y=base.y;const mx=x,mz=z,cell=cellAt(x,z,y),ahead=cell.n&&cell.n[fx+','+fz],boxed=cell.walls>=2,plan={type,fx,fz,shape:0,own:false};
 // how far the player is into the current cell, measured along the way they face
 const into=fx?(a.x-x)*fx+BCELL/2:(a.z-z)*fz+BCELL/2;
 if(type==='wall'){const own=boxed||cell.walls===1&&!ahead,k=!own&&BCELL-into<.6?1.5:.5;x+=fx*BCELL*k;z+=fz*BCELL*k;plan.own=own||k===.5;
  // Looking up at a wall that is already there puts the next one on top of it.
  if(ahead&&k===.5&&tip>.3)y+=BSTOREY;
  const low=Math.min(World.height(x-fz*BCELL/2,z-fx*BCELL/2),World.height(x,z),World.height(x+fz*BCELL/2,z+fx*BCELL/2)),gap=y-.3-low;if(gap>0&&gap<1.5)skirt=Math.ceil(gap*10)/10} // reach down to sloping ground
 else if(type==='ramp'){if(boxed&&!cell.ramp&&!onRamp){plan.own=true;if(cell.roof)plan.bad='No room for a ramp under the roof'}else if(into>.35||onRamp){x+=fx*BCELL;z+=fz*BCELL}}
 else if(cell.walls&&tip>.22){y+=BSTOREY;plan.own=true}
 else if(boxed||tip<-.75)plan.own=true;
 else{x=cellMid(a.x+fx*BCELL*.65);z=cellMid(a.z+fz*BCELL*.65)}
 Object.assign(plan,{x,y,z,skirt,mx,mz});if(!plan.bad&&!Support.fits(plan))plan.bad='Needs something to hold it up';return plan}
// Make room for a piece in your own cell: a wall nudges you off its line, a ramp or a floor lifts you onto it.
function settleOn(a,p){if(!p.own)return;const keep=BCELL/2-.6;
 if(p.type==='wall'){if(p.fx){const d=(a.x-p.mx)*p.fx;if(d>keep)a.x=p.mx+p.fx*keep}else{const d=(a.z-p.mz)*p.fz;if(d>keep)a.z=p.mz+p.fz*keep}return}
 if(Math.abs(p.x-p.mx)>1||Math.abs(p.z-p.mz)>1||a.y<p.y-1.5)return;
 let top=a.y;for(const b of p.boxes)if(a.x>b.x0-.32&&a.x<b.x1+.32&&a.z>b.z0-.32&&a.z<b.z1+.32&&b.y1>top&&b.y1<a.y+BSTOREY-.05)top=b.y1;if(top>a.y&&p.y<=a.y+1){a.y=top;a.vy=0}}
function build(a,type,yaw,tip=a===G.me?G.pitch:0){
 if(a.down||a.st||a.mantle||G.phase==='lobby'||!G.rules.build||a===G.me&&G.car)return false;const free=a===G.me&&G.rules.infinite;
 const m=a.bot?'wood':buildMat(a);if(!free&&matCount(a,m)<10){if(a===G.me)say('Need 10 '+MATS[m].n.toLowerCase()+': swing your pickaxe');return false}
 const p=piecePlan(a,type,yaw,tip);if(p.bad){if(a===G.me)say(p.bad);return false}if(G.builds.some(o=>o.type===type&&Math.hypot(o.x-p.x,o.z-p.z)<.8&&Math.abs(o.y-p.y)<1))return false;
 p.by=a;p.m=m;p.born=G.t;makePiece(p);Builds.moving.add(p);settleOn(a,p);if(!free)a[MATS[m].f]-=10;Sound.noise(1100,.22,.35,a===G.me?null:a);return true}
