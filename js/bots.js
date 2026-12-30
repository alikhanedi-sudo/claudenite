'use strict';
// Bot brains. They only know what they can see or hear, and think a few times a second. How hard they are is a setting; how they like to fight is up to each of them.
const LEVELS={easy:{aim:1.7,react:1.55,dmg:.38,build:.25,wit:.35},normal:{aim:1,react:1,dmg:.5,build:.65,wit:.75},hard:{aim:.62,react:.62,dmg:.66,build:1,wit:1}};
// near: how much closer than usual they like it. push: how weak you must be before they come for you. wait: how often they sit still and watch.
const STYLES={rusher:{near:.55,push:110,flank:.35,wait:0,likes:'shotgun'},hunter:{near:1,push:70,flank:.6,wait:.1,likes:'rifle'},marksman:{near:1.5,push:35,flank:.25,wait:.35,likes:'sniper'},camper:{near:1,push:40,flank:.1,wait:.75,likes:'smg'}};
const Bots={
 get level(){return LEVELS[SAVE.bots]||LEVELS.normal},
 setup(a,i){const L=this.level;a.bot={mode:'drop',goal:null,target:null,seen:0,react:0,last:null,think:Math.random()*.3,err:R(.018,.05)*L.aim,skill:R(.6,1)/L.react,stuck:0,dodge:0,side:1,strafe:1,jumpAt:R(.08,.92),cover:null,hurt:0,
   style:['rusher','hunter','hunter','marksman','camper'][Math.random()*5|0],path:null,pi:0,ask:0,bad:new Map(),landed:0,lost:99,box:null,hold:0,boxed:0};
  a.mats=Math.max(a.mats||0,Math.round(R(60,180)));if(G&&a.bot)G.botDmg=L.dmg;
  let p=i%3===0?null:pick([...POIS,...(World.homes||[]).map(c=>({x:c[0],z:c[1]}))]);for(let t=0;!p&&t<40;t++){const q={x:R(-440,440),z:R(-440,440)};if(World.flat||coastDist(q.x,q.z)>20)p=q}p=p||POIS[0];a.bot.land={x:p.x+R(-20,20),z:p.z+R(-20,20)}},
 hear(src){if(!G)return;const reach=spec(src)?.quiet?20:70;for(const q of G.actors){const b=q.bot;if(!b||q===src||!q.alive||q.st||b.target||b.box)continue;const d=dist(q,src);if(d<reach&&Math.random()<.7){const e=d*.15;b.last={x:src.x+R(-e,e),y:src.y,z:src.z+R(-e,e)};if(b.mode!=='heal'&&(b.style!=='camper'||d<25)){b.mode='investigate';b.via=null}}}},
 alarm(q,by,amount=20){const b=q.bot;b.hurt=4;b.hold=0;if(!b.target){const e=dist(q,by)*.1;b.last={x:by.x+R(-e,e),y:by.y,z:by.z+R(-e,e)};if(!b.box)b.mode='investigate';q.yaw=Math.atan2(by.x-q.x,by.z-q.z)+R(-.4,.4)}
  // One decision for each fight, not one for every pellet: add up the damage, take a moment to react, then stick with it for a while.
  b.pain=(G.t-(b.painAt??-9)>1.5?0:b.pain||0)+amount;b.painAt=G.t;if(b.box||q.st||b.pain<15||G.t<(b.nextReact||0)||G.t<0)return;b.nextReact=G.t+R(4,7);b.reactTo={by,at:G.t+R(.22,.55)/Math.max(.5,b.skill)}},
 // What to do about being shot: keep fighting, use what is there, one quick wall, storm up a ramp, get away, or (rarely) shut yourself in.
 respond(a){const b=a.bot,by=b.reactTo.by;b.reactTo=null;if(!by.alive||a.st||b.box)return;const d=dist(a,by),me=a.hp+a.sh,L=this.level.build,can=G.rules.build&&a.mats>=10?L:0,heal=this.heal(a)>0,S=b.style,face=Math.atan2(by.x-a.x,by.z-a.z);
  const w=d<6?{fight:85,wall:5,run:me<50?20:5}:me>110?(d<25?{fight:42,cover:12,wall:24,ramp:26,run:4}:{fight:25,cover:40,wall:16,ramp:6,run:12}):me>50?{fight:28,cover:20,wall:30,ramp:18,run:9}:heal?{fight:14,cover:32,wall:22,run:20,box:9}:{fight:36,cover:26,wall:9,run:28};
  if(w.wall)w.wall*=can;if(w.ramp)w.ramp*=a.mats>=20?can*(S==='rusher'?2.2:S==='camper'?.4:1):0;if(w.box)w.box*=(S==='camper'?2:S==='rusher'?.2:1)*can*(!b.boxed&&this.canBox(a)&&!G.actors.some(q=>q.bot?.box&&dist(q,a)<40)?1:0);if(w.cover)w.cover*=S==='marksman'?1.5:1;
  let sum=0;for(const k in w)sum+=w[k];let r=Math.random()*sum,pick='fight';for(const k in w){r-=w[k];if(r<=0){pick=k;break}}this.said=(this.said||{});this.said[pick]=(this.said[pick]||0)+1;
  if(pick==='wall'){build(a,'wall',face,0);b.dodge=0}
  else if(pick==='ramp'){b.rush={n:d>16?2:1,t:2.6,x:by.x,z:by.z};build(a,'ramp',face,0)}
  else if(pick==='box')this.startBox(a);
  else if(pick==='cover'){const c=this.findCover(a,by);if(c){b.mode='cover';b.cover=c;b.stay=G.t+R(1.2,2.5)}}
  else if(pick==='run'){const k=Math.random()<.5?1:-1,x=a.x-Math.sin(face)*12+Math.cos(face)*k*11,z=a.z-Math.cos(face)*12-Math.sin(face)*k*11;if(World.flat||coastDist(x,z)>3){b.mode='cover';b.cover={x,z};b.stay=G.t+R(1.6,2.8)}}},
 sees(a,q){if(!q.alive||q.st==='ship'||q.st==='lobby')return false;const d=dist(a,q),range=q.crouch?35:q.flash||q.sprinting?85:60;if(d>range)return false;
  if(d>5){const ang=Math.atan2(q.x-a.x,q.z-a.z)-a.yaw;if(Math.abs(Math.atan2(Math.sin(ang),Math.cos(ang)))>1.15)return false}
  const dx=q.x-a.x,dy=q.y+tall(q)*.7-a.y-eye(a),dz=q.z-a.z,l=Math.hypot(dx,dy,dz);return World.ray(a.x,a.y+eye(a),a.z,dx/l,dy/l,dz/l,l).t>=l-.5},
 bestSlot(a,d,siege){let best=0,score=0;const like=STYLES[a.bot?.style]?.likes;a.slots.forEach((it,i)=>{if(!i||!it||HEALS[it.id])return;const w=WEAPONS[it.id];if(w.thrown)return;if(!it.clip&&!a.ammo[w.ammo])return;
   let s=it.r+2;const k=classOf(it.id);if(k==='shotgun')s+=d<10?5:-3;else if(k==='smg')s+=d<22?3:-1;else if(k==='rifle')s+=3;else if(k==='sniper')s+=d>45?5:-3;else if(k==='launcher')s+=siege&&d>9?9:d>12&&d<50?2:-6;
   if(k===like)s+=1;if(!it.clip)s-=d<12?4:2;if(i===a.sel)s+=.6;if(siege&&(k==='sniper'))s-=4;if(s>score){score=s;best=i}});return best},
 heal(a){return a.slots.findIndex(s=>s&&HEALS[s.id]&&(HEALS[s.id].hp?a.hp<HEALS[s.id].cap:a.sh<HEALS[s.id].cap))},
 // ---- boxing up ----
 canBox(a){if(!G.rules.build||a.mats<50||a.y<WATER+.3||a.st||a.mantle||Spawn.on)return false;const x=cellMid(a.x),z=cellMid(a.z);if(World.near(x,z,2.75).some(b=>!b.built&&b.y1>a.y+.7&&b.y0<a.y+3.3&&b.x1>x-2.5&&b.x0<x+2.5&&b.z1>z-2.5&&b.z0<z+2.5))return false;for(const[i,j]of[[2.4,2.4],[2.4,-2.4],[-2.4,2.4],[-2.4,-2.4]])if(Math.abs(World.height(x+i,z+j)-a.y)>1.2)return false;return true},
 startBox(a){const b=a.bot;b.box={i:0,t:0,age:0,yaw:Math.round(a.yaw/(Math.PI/2))*Math.PI/2};b.mode='box';b.path=null},
 boxing(a,dt){const b=a.bot,o=b.box;o.age+=dt;o.t-=dt;moveActor(a,(cellMid(a.x)-a.x)*.8,(cellMid(a.z)-a.z)*.8,{crouch:false},dt);
  if(o.t<=0){o.t=(o.i<5?.13:.5)/Math.max(.4,this.level.build);
   // Four walls and a roof first. After that, whatever gets shot away is put back, as long as the wood lasts.
   const k=o.i%5;let put=false;for(let n=0;n<5&&!put;n++){const w=(k+n)%5;put=w<4?build(a,'wall',o.yaw+w*Math.PI/2,0):build(a,'floor',o.yaw,1)}o.i++;if(!put&&o.i<5)o.i=5}
  if(o.i>=5&&!a.use){const i=this.heal(a);if(i>0){if(a.sel!==i)equip(a,i);else if(a.cd<=0)attack(a,{x:0,y:0,z:1})}else if(!a.reload){const gun=this.bestSlot(a,15);if(gun)equip(a,gun);const it=held(a);if(it&&WEAPONS[it.id]?.mag&&it.clip<WEAPONS[it.id].mag&&a.ammo[WEAPONS[it.id].ammo])startReload(a);else o.done=true}}
  const s=G.storm,out=G.mode!=='creative'&&Math.hypot(a.x-s.x,a.z-s.z)>s.r;if(o.done&&o.age>1.2||out||o.age>9||o.i>4&&a.mats<10&&cellAt(cellMid(a.x),cellMid(a.z),a.y).walls<3)this.leaveBox(a)},
 // Turn the wall that faces the way out into a doorway.
 leaveBox(a){const b=a.bot,x=cellMid(a.x),z=cellMid(a.z),to=b.last||b.goal||G.storm,c=cellAt(x,z,a.y);let best=null,bd=1e9;for(const k in c.n||{}){const p=c.n[k],d=Math.hypot(p.x*2-x-to.x,p.z*2-z-to.z);if(d<bd){bd=d;best=p}}
  if(best&&best.shape!==530){for(const q of best.boxes)World.remove(q);best.shape=530;makePiece(best)}b.box=null;b.boxed=30;b.path=null;b.mode=b.last?'investigate':'idle';b.think=.1},
 // ---- thinking ----
 think(a){const b=a.bot;if(b.box)return;const L=this.level,S=STYLES[b.style]||STYLES.hunter;
  let target=null,best=1e9,score=1e9;for(const q of G.actors){if(q===a||!q.alive)continue;const d=dist(a,q);if(d>85)continue;const k=d-(q.hp+q.sh<60?10:0)-(b.target===q?6:0)-(a.crew&&a.crew.some(f=>f!==a&&f.alive&&f.bot.target===q)?15:0);if(k<score&&this.sees(a,q)){score=k;best=d;target=q}}
  if(target){if(b.target!==target){b.react=R(.45,1.1)/b.skill;b.landed=0;b.metAt=G.t}b.target=target;b.seen=2.5;b.lost=0;b.hold=0;b.last={x:target.x,y:target.y,z:target.z,vx:target.vx,vz:target.vz}}
  const s=G.storm,out=G.mode!=='creative'&&Math.hypot(a.x-s.x,a.z-s.z)>s.r-Math.min(8,s.r*.25),mine=a.hp+a.sh,armed=this.bestSlot(a,target?best:30),heal=this.heal(a);
  if(Storm.roaming(a.x,a.z,9)&&(a.hp<90||!b.target)){const R=s.roam,d=Math.hypot(a.x-R.x,a.z-R.z)||1,k=(R.r+22)/d;b.mode='rotate';b.goal={x:R.x+(a.x-R.x)*k,z:R.z+(a.z-R.z)*k};return}
  if(out&&(a.hp<60||!b.target)){b.mode='rotate';if(!b.goal||Math.hypot(b.goal.x-s.nx,b.goal.z-s.nz)>s.nr){const e=b.style==='camper'?.35:.7;b.goal={x:s.nx+R(-e,e)*s.nr*.8,z:s.nz+R(-e,e)*s.nr*.8}}return}
  if(b.mode==='cover'&&b.stay>G.t&&b.cover&&(!b.target||best>4)){if(heal>0&&mine<90&&Math.hypot(b.cover.x-a.x,b.cover.z-a.z)<1.4)equip(a,heal);return}
  if((a.hp<55||(a.sh<25&&!b.target))&&heal>0&&(!b.target||mine<48)){
   b.mode=b.target||b.lost<5?'cover':'heal';if(b.mode==='cover')b.cover=this.findCover(a,b.target||b.last);if(b.mode==='cover'&&!b.cover)b.mode='heal';equip(a,heal);return}
  if(b.target&&armed){b.mode='fight';b.siege=null;equip(a,armed);return}
  if(b.target&&best<4){b.mode='fight';equip(a,0);return}
  // They have shut themselves in: shoot the walls down, or lob something over.
  if(b.last&&b.lost<7&&armed&&!b.target){const dx=b.last.x-a.x,dy=b.last.y+1-a.y-eye(a),dz=b.last.z-a.z,l=Math.hypot(dx,dy,dz)||1;if(l<38&&l>2.5&&Math.random()<L.wit){const h=World.ray(a.x,a.y+eye(a),a.z,dx/l,dy/l,dz/l,l);if(h.box&&h.box.built&&l-h.t<4.5){b.mode='siege';b.siege={x:dx/l,y:dy/l,z:dz/l,d:l,t:1.6};equip(a,this.bestSlot(a,l,true));return}}}
  if(b.mode==='siege')b.mode='investigate';
  if(b.mode==='investigate'&&b.last){if(armed)equip(a,armed);if(b.via===undefined||b.via===null)this.plan(a,S,L);return}
  // Loot: what it wants nearby, upstairs too, then chests, then somewhere new.
  const want=l=>l.id==='wood'?a.mats<200:l.id==='ammo'?a.slots.some(it=>it&&WEAPONS[it.id]?.ammo===l.ammo):HEALS[l.id]||WEAPONS[l.id]?.stack?fits(a,l.id):free(a,l.id)||a.slots.some(it=>it&&!it.n&&it.id===l.id&&it.r<l.r);
  let goal=null,gd=armed?24:60;const far=l=>dist(a,l)+Math.abs(l.y-a.y)*2.5,ok=l=>!(b.bad.get(l)>G.t);for(const l of G.loot){if(l.gone||l.fly||Math.abs(l.x-a.x)>gd||Math.abs(l.z-a.z)>gd)continue;const d=far(l);if(d<gd&&ok(l)&&want(l)){gd=d;goal=l}}
  if(!goal||gd>9)for(const c of World.chests){if(c.open||c.falling||Math.abs(c.x-a.x)>gd||Math.abs(c.z-a.z)>gd)continue;const d=far(c)*.8;if(d<gd&&ok(c)){gd=d;goal=c}}
  if(goal){b.mode='loot';b.goal=goal;return}
  if(b.mode==='hold'&&b.hold>0)return;
  if(b.mode!=='patrol'||!b.goal||dist(a,b.goal)<4){
   // Some like to stop in a good spot and watch for a while.
   if(b.mode==='patrol'&&b.goal&&armed&&Math.random()<S.wait){b.mode='hold';b.hold=R(6,18);b.look=a.yaw;return}
   b.mode='patrol';const c=pick([s,...POIS]);const near=Math.hypot(c.x-s.x,c.z-s.z)<s.r&&Math.random()<.5;b.goal=near?{x:c.x+R(-18,18),z:c.z+R(-18,18)}:{x:clamp(a.x+R(-35,35),s.x-s.r*.7,s.x+s.r*.7),z:clamp(a.z+R(-35,35),s.z-s.r*.7,s.z+s.r*.7)}}},
 // Going after someone out of sight: straight in, or round the side where they are not looking.
 plan(a,S,L){const b=a.bot,t=b.last,d=dist(a,t);b.via=false;if(d<9||Math.random()>S.flank*L.wit)return;const k=Math.random()<.5?1:-1,nx=-(t.z-a.z)/d*k,nz=(t.x-a.x)/d*k,w=Math.min(16,d*.6),p={x:(a.x+t.x*2)/3+nx*w,z:(a.z+t.z*2)/3+nz*w};if(World.flat||coastDist(p.x,p.z)>4)b.via=p},
 findCover(a,foe){if(!foe)return null;let best=null,bd=20;for(const x of World.near(a.x,a.z,16)){if(x.y1-a.y<1.2||x.y0>a.y+.6)continue;const cx=(x.x0+x.x1)/2,cz=(x.z0+x.z1)/2,away=Math.hypot(cx-foe.x,cz-foe.z)||1,p={x:cx+(cx-foe.x)/away*(1+(x.x1-x.x0)/2),z:cz+(cz-foe.z)/away*(1+(x.z1-x.z0)/2)},d=Math.hypot(p.x-a.x,p.z-a.z);if(d<bd&&away>4&&!World.blocker(p.x,World.ground(p.x,a.y,p.z,.6),p.z,1.7,.45)){bd=d;best=p}}return best},
 // ---- getting there ----
 // The way to walk right now for a goal: straight when nothing is in between, otherwise along a route through doors and up stairs.
 head(a,g,dt,near=1){const b=a.bot,d=Math.hypot(g.x-a.x,g.z-a.z),gy=g.y,up=gy!==undefined&&Math.abs(gy-a.y)>1.6;b.ask-=dt;b.way=null;
  if(b.path&&b.to&&Math.hypot(b.to.x-g.x,b.to.z-g.z)<3.5&&(gy===undefined||b.to.y===undefined||Math.abs(b.to.y-gy)<2)){while(b.pi<b.path.length){const p=b.path[b.pi],pd=Math.hypot(p.x-a.x,p.z-a.z);if(pd<.3&&Math.abs(p.y-a.y)<.2||pd<.07&&Math.abs(p.y-a.y)<1.2){b.pi++;continue}
     b.way=p;return Math.atan2(p.x-a.x,p.z-a.z)}
   if(!b.pathOk&&d>near+1&&d<30)return null;b.path=null}
  if(b.ask<=0&&dist(a,G.me)<140&&!b.asking){b.ask=R(.5,.9);const far=d>32,t=far?{x:a.x+(g.x-a.x)/d*26,z:a.z+(g.z-a.z)/d*26}:g,ty=far?undefined:gy;
   if(up||Nav.line(a.x,a.y,a.z,t.x,t.z,far?14:34)===null&&(!far||b.stuck>.25)){b.asking=true;const from={x:a.x,y:a.y,z:a.z},to={x:g.x,y:gy,z:g.z};Nav.ask(a,{x:t.x,y:ty,z:t.z},far?4:near,(path,found)=>{b.asking=false;/* it kept walking while the route was worked out: go back to where the route begins if need be */if(path.length&&!Nav.wide(a,path[0]))path.unshift(from);b.path=path.length?path:null;b.pi=0;b.pathOk=found||far;b.to=to;if(!found&&!far&&!path.length&&b.mode==='loot')this.give(b,b.goal)})}}
  return Math.atan2(g.x-a.x,g.z-a.z)},
 give(b,g){if(g){if(b.bad.size>40)b.bad.clear();b.bad.set(g,G.t+25)}b.goal=null;b.path=null;b.mode='idle';b.stuck=0;b.think=.1},
 update(a,dt){const b=a.bot,L=this.level,S=STYLES[b.style]||STYLES.hunter;if(Nav.frame!==G.t){Nav.frame=G.t;Nav.run()}
  b.seen-=dt;b.hurt-=dt;b.react-=dt;b.lost+=dt;b.landed-=dt;b.hold-=dt;if(b.boxed)b.boxed=Math.max(0,b.boxed-dt);
  if(b.seen<=0||b.target&&!b.target.alive){if(b.target&&b.target.alive&&b.mode!=='heal'&&!b.box){b.mode='investigate';b.via=null}else if(b.target&&!b.target.alive)b.last=null;b.target=null}
  if(b.box){this.boxing(a,dt);return}
  if(b.reactTo&&G.t>=b.reactTo.at){this.respond(a);if(b.box)return}
  b.think-=dt;if(b.think<=0){b.think=dist(a,G.me)<80?.25:.6;this.think(a);if(b.box)return}
  let gx=null,gz=null,gy,sprint=false,crouch=false,jump=false,face=null,near=1;const t=b.target;
  if(b.mode==='fight'&&t){const d=dist(a,t),it=held(a),w=spec(a),k=it?classOf(it.id):'',mine=a.hp+a.sh,weak=mine>35&&(b.landed>0&&t.hp+t.sh<S.push||mine>60&&d<30&&(t.reload>.5||t.use>.4)&&S.near<1.2),close=w?.melee?1.5:k==='shotgun'?6:k==='sniper'?50:k==='smg'?13:20,ideal=weak?Math.min(5,close):close*S.near;
   face=Math.atan2(t.x-a.x,t.z-a.z);a.yaw=turnTo(a.yaw,face,Math.min(1,dt*7*b.skill));
   b.dodge-=dt;if(b.dodge<=0){b.dodge=R(.4,1.2);b.strafe=pick([-1,1,Math.random()<L.wit?1:0]);if(Math.random()<(d<14?.3:.1)*L.wit)jump=true;b.duck=d>16&&Math.random()<.3}
   b.steady=1+1.5*Math.max(0,1-(G.t-(b.metAt||0))/1.2)+(b.hurt>3.7?.5:0);
   const fx=(t.x-a.x)/(d||1),fz=(t.z-a.z)/(d||1),dry=a.reload>0&&!w?.perShell&&d>6&&!weak;let adv=d>ideal+(weak?1:5)?1:d<ideal-4?-.7:0;
   if(dry&&Math.random()<L.wit*.2&&!b.cover){b.cover=this.findCover(a,t)}if(!a.reload)b.cover=null;
   if(dry&&b.cover){gx=b.cover.x;gz=b.cover.z;sprint=true}
   else if(b.rush){const q=b.rush;q.t-=dt;gx=a.x+fx*6;gz=a.z+fz*6;sprint=true;if(q.n>1&&q.t<1.9&&a.mats>=10){q.n--;build(a,'ramp',face,0)}if(q.t<=0||d<5)b.rush=null}
   else{gx=a.x+(fx*adv-fz*b.strafe*.8)*4;gz=a.z+(fz*adv+fx*b.strafe*.8)*4;crouch=k==='sniper'||!!b.duck&&!weak;sprint=weak&&d>12&&a.cd<=0&&b.react<=0&&Math.random()<.5;
    // Someone higher up: build a way to them.
    if(t.y-a.y>2.4&&d>5&&d<20&&S.near<=1&&G.rules.build&&a.mats>=20&&G.t>(b.upAt||0)&&Math.random()<dt*3*L.build&&!World.near(a.x,a.z,2.5).some(o=>!o.built&&o.y1>a.y+1)){b.upAt=G.t+5;b.rush={n:2,t:2.6,x:t.x,z:t.z};build(a,'ramp',face,0)}}
   const lx=t.vx||0,lz=t.vz||0,fly=w?.speed?d/w.speed:0,px=t.x+lx*fly,pz=t.z+lz*fly,dy=t.y+tall(t)*(L.wit>.9&&d<25?.78:.65)-a.y-eye(a),l=Math.hypot(px-a.x,dy,pz-a.z);a.pitch=Math.asin(clamp(dy/l,-1,1));
   if(b.react<=0&&d<(w.range||3)&&!(sprint&&d>16)){if(a.reload===0||w.perShell){attack(a,{x:(px-a.x)/l,y:dy/l+(w.lob?d*.0052:0),z:(pz-a.z)/l});if(t.calm===0)b.landed=5;if(!w.auto&&!w.melee&&a.cd>0)a.cd=Math.max(a.cd,R(.35,.8)*(L.wit>.9?.75:1))}
     if(w.auto&&Math.random()<dt*(d>25?2.4:1.3))a.cd=R(.25,.6)}}
  else if(b.mode==='siege'&&b.siege){const q=b.siege;q.t-=dt;face=Math.atan2(q.x,q.z);a.yaw=turnTo(a.yaw,face,Math.min(1,dt*7));const w=spec(a);b.dodge-=dt;if(b.dodge<=0){b.dodge=R(.6,1.4);b.strafe=pick([-1,1])}gx=a.x+q.z*b.strafe*3;gz=a.z-q.x*b.strafe*3;if(w&&!w.melee&&!HEALS[held(a)?.id]&&(a.reload===0||w.perShell))attack(a,{x:q.x,y:q.y+(w.lob?q.d*.0052:0),z:q.z});if(q.t<=0){b.siege=null;b.mode='investigate'}}
  else{a.pitch*=Math.max(0,1-dt*4);
   if(b.mode==='investigate'){const p=b.via||b.last;if(p){gx=p.x;gz=p.z;gy=p.y;const d=Math.hypot(gx-a.x,gz-a.z);crouch=d<14&&S.near>=1&&!b.via;sprint=b.via?d>5:d>26||b.landed>0;near=1.5;
      if(d<2.6&&(gy===undefined||Math.abs(gy-a.y)<2)){if(b.via)b.via=false;else{b.last=null;b.mode='hold';b.hold=R(1.4,3.2);b.look=a.yaw}}}else b.mode='patrol'}
   else if(b.mode==='cover'){const c=b.cover;if(c&&Math.hypot(c.x-a.x,c.z-a.z)>1.1){gx=c.x;gz=c.z;sprint=true}else{crouch=true;const h=held(a);if(!a.use&&h&&HEALS[h.id])attack(a,{x:0,y:0,z:1});if(!a.use&&!(h&&HEALS[h.id]))b.mode='patrol'}}
   else if(b.mode==='heal'){crouch=true;const h=held(a);if(h&&HEALS[h.id]){if(!a.use){const c=HEALS[h.id];if((c.hp?a.hp:a.sh)>=c.cap)b.mode='patrol';else attack(a,{x:0,y:0,z:1})}}else b.mode='patrol'}
   else if(b.mode==='hold'){a.yaw=turnTo(a.yaw,(b.look||0)+Math.sin(G.t*.8+a.x)*1.5,Math.min(1,dt*2.5));crouch=b.style==='camper';if(b.hold<=0){b.mode='idle';b.goal=null}}
   else if(b.goal){const g=b.goal;gx=g.x;gz=g.z;gy=g.y!==undefined&&g!==G.storm?g.y:undefined;near=b.mode==='loot'?1.2:2;sprint=b.mode==='rotate'||b.mode!=='loot'&&Math.hypot(gx-a.x,gz-a.z)>25||b.mode==='loot'&&Math.hypot(gx-a.x,gz-a.z)>14}
   const it=held(a);if(it&&WEAPONS[it.id]?.mag&&it.clip<WEAPONS[it.id].mag*.6&&!a.reload)startReload(a);
   if(b.mode==='loot'&&b.goal){const g=b.goal;if(g.gone||g.open){b.goal=null;b.mode='idle';b.think=.05}else if(dist(a,g)<(g.supply?3:2)&&Math.abs(a.y-g.y)<1.8){if('tier'in g)openChest(a,g);else if(!take(a,g))b.bad.set(g,G.t+25);b.goal=null;b.path=null;b.mode='idle';b.think=.15}}}
  let wx=0,wz=0;const way=gx!==null?Math.hypot(gx-a.x,gz-a.z):0;
  if(gx!==null&&(way>.6||gy!==undefined&&Math.abs(gy-a.y)>1.6)){const direct=b.mode==='fight'||b.mode==='siege';let ang=direct?Math.atan2(gx-a.x,gz-a.z):this.head(a,{x:gx,y:gy,z:gz},dt,near);
   if(ang===null){this.give(b,b.goal);ang=a.yaw}else{
    // Without a worked-out route, feel ahead and steer around walls.
    if(!b.way||direct){const free=r=>!World.blocker(a.x+Math.sin(r)*1.3,a.y,a.z+Math.cos(r)*1.3,1.8,.9)&&World.height(a.x+Math.sin(r)*2,a.z+Math.cos(r)*2)-a.y<1.9;
     if(!free(ang)){for(const off of[.6,1.2,1.9,2.6]){if(free(ang+off*b.side)){ang+=off*b.side;break}if(free(ang-off*b.side)){ang-=off*b.side;break}}}}
    else{const w=Math.hypot(b.way.x-a.x,b.way.z-a.z);if(w<1.8)sprint=false;if(w<.75)b.slow=Math.max(.35,w/.75);else b.slow=1}
    const go=b.way&&!direct?b.slow||1:1;wx=Math.sin(ang)*go;wz=Math.cos(ang)*go;if(face===null)a.yaw=turnTo(a.yaw,ang,Math.min(1,dt*8))}}
  const px=a.x,pz=a.z,hit=moveActor(a,wx,wz,{sprint,crouch,jump},dt);
  if(hit&&hit.y1-a.y<2.4&&(!b.way||b.way.y-a.y>.6||b.stuck>.35))moveActor(a,wx,wz,{jump:true},0);
  if((wx||wz)&&Math.hypot(a.x-px,a.z-pz)<dt*.5){b.stuck+=dt;if(b.stuck>.8&&!b.turned){b.turned=true;b.side*=-1;b.path=null;b.ask=0}
   if(b.stuck>2.4){b.turned=false;if(G.rules.build&&a.mats>=10&&b.mode!=='loot'&&Math.random()<.5)build(a,'ramp',a.yaw,0);this.give(b,b.goal)}}else{b.stuck=Math.max(0,b.stuck-dt);if(!b.stuck)b.turned=false}}};
