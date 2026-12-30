'use strict';
// Animation clocks. Reads game state and turns it into smooth values shared by first and third person.
// Visual only: fire rate, reload time and switch delay stay where the game logic puts them.
// stow/draw/ads are seconds. z/up: recoil travel and muzzle rise. settle: how fast recoil recovers.
const HANDLING={
 pickaxe:{stow:.07,draw:.17,ads:.15,z:0,up:0,settle:12,sway:.8,bob:1},
 pistol:{stow:.06,draw:.16,ads:.11,z:.045,up:.26,settle:18,sway:.65,bob:.8,reload:'mag'},
 smg:{stow:.08,draw:.2,ads:.13,z:.04,up:.07,settle:22,sway:.85,bob:.9,reload:'mag'},
 rifle:{stow:.1,draw:.26,ads:.17,z:.065,up:.12,settle:15,sway:1,bob:1,reload:'mag'},
 shotgun:{stow:.11,draw:.3,ads:.18,z:.13,up:.3,settle:8,sway:1.1,bob:1.05,reload:'shell',cycle:'pump'},
 sniper:{stow:.13,draw:.38,ads:.24,z:.15,up:.24,settle:6,sway:1.3,bob:1.1,reload:'mag',cycle:'bolt'},
 launcher:{stow:.15,draw:.42,ads:.26,z:.16,up:.16,settle:5,sway:1.45,bob:1.2,reload:'rocket'},
 grenade:{stow:.06,draw:.16,ads:.15,z:0,up:0,settle:12,sway:.7,bob:.9},
 heal:{stow:.07,draw:.18,ads:.15,z:0,up:0,settle:12,sway:.7,bob:.9}};
const handling=id=>HANDLING[id]||HANDLING.heal;
// Where the weight of the body is going. Each spring is pushed by what the feet do; the hips answer first, the chest and shoulders a moment
// later, and the hands and the gun last, so every start, stop, turn, jump and landing runs up through the body and settles.
const Weight={
 KEYS:['surge','sway','whip','bob','surge2','sway2','whip2','bob2','low'],
 create(){const B={ready:0,jump:9,up:0,yaw:null,was:false,tilt:0,lean:0};for(const k of this.KEYS)B[k]={x:0,v:0};return B},
 step(n,a,dt,aiming,fired){const B=n.B,S=(s,to,w,z)=>Motion.spring(s,to,w,z,dt),busy=a.st||a.zip||a.mantle||a.down?0:1,T=Math.max(dt,.004);
  // push and bank are how hard the feet drive ahead and to the left (see Anim.step)
  S(B.surge,n.push*busy,27,.55);S(B.surge2,B.surge.x,18,.48);S(B.sway,n.bank*busy,18,.55);S(B.sway2,B.sway.x,15,.66);
  const spin=B.yaw===null?0:clamp(Math.atan2(Math.sin(a.yaw-B.yaw),Math.cos(a.yaw-B.yaw))/T,-7,7);B.yaw=a.yaw;S(B.whip,-spin*.045*busy,17,.6);S(B.whip2,B.whip.x,13,.52);
  // The first step opens straight into a push off the back foot instead of growing out of a standing pose.
  if(n.speed<.9)B.set=true;else if(B.set&&n.push>.05){B.set=false;if(Math.abs(n.moveF)>.4)n.phase=Math.round(n.phase/Math.PI/2)*Math.PI*2+.5}
  // up and down: the push-off, the float at the top, and the drop into the knees
  const off=!a.st&&a.vy>4.5&&!B.was;if(off){B.jump=0;B.bob.v+=1.5}B.was=a.vy>4.5;B.jump+=dt;if(n.landPeak&&B.hit!==n.landPeak)B.bob.v-=3.1*n.landPeak;B.hit=n.landPeak;
  S(B.bob,clamp(-n.vy*.012,-.12,.14)*n.air,17,.5);S(B.bob2,B.bob.x,15,.5);
  // Gun up while there is a reason to have it up; otherwise it rests low and comes up at once when needed.
  const hot=aiming||fired||n.t-n.shotAt<1.6||a.reload||a.crouch||n.moveF<-1.2||a.bot&&a.bot.target;B.ready=Anim.damp(B.ready,hot?1:0,hot?26:4.5,dt);
  // what the camera feels: a slight tilt into a strafe and a lean into a start
  B.tilt=Anim.damp(B.tilt,busy*clamp(B.sway.x*.6+n.moveS*.035,-1,1),10,dt);B.lean=Anim.damp(B.lean,busy*B.surge.x,10,dt)}};
const Anim={
 create(seed){return{t:seed||0,phase:seed||0,item:null,key:'',down:1,aim:0,sprint:0,crouch:0,slide:0,air:0,vy:0,fall:0,land:0,landPeak:0,
  moveF:0,moveS:0,speed:0,B:Weight.create(),kick:0,recoil:0,rush:false,landT:0,swingAt:-9,swung:0,flash:0,shots:0,cd:0,shotAt:-9,throwAt:-9,cycle:0,reload:0,reloadW:0,use:0,ko:0,last:''}},
 // Frame-rate independent approach, and a straight ramp.
 damp(v,to,rate,dt){return v+(to-v)*(1-Math.exp(-rate*dt))},
 ramp(v,to,time,dt){const s=dt/Math.max(.01,time);return v<to?Math.min(to,v+s):Math.max(to,v-s)},
 step(n,a,it,dt,aiming){
  dt=Math.min(dt,.05);n.t+=dt;const D=this.damp,key=it?it.id+':'+it.r:'',fired=a.flash>n.flash+.001||(a.shots||0)>n.shots;n.flash=a.flash;n.shots=a.shots||0;
  // Holster the old item, swap while it is out of sight, then draw the new one. A shot cuts it short.
  if(key!==n.key){const gone=n.item&&!a.slots.includes(n.item.ref);
   if(!n.item||gone||fired)n.down=1;else n.down=this.ramp(n.down,1,handling(n.item.id).stow,dt);
   if(n.down>=1){n.rush=false;n.key=key;n.item=it?{id:it.id,r:it.r,ref:it}:null;n.reload=n.reloadW=n.cycle=0;n.shotAt=-9}}
  else{if(n.item)n.item.ref=it;n.down=this.ramp(n.down,0,n.rush?.045:handling(n.item?.id).draw,dt);if(!n.down)n.rush=false}
  if(fired&&n.key===key&&n.down)n.rush=true;
  // Looking the weapon over. Anything else you do ends it.
  if(a.look){a.look=false;if(!n.looking){n.looking=true;n.lookT=0}}
  if(n.looking){n.lookT+=dt;const id=n.item?.id;if(fired||aiming||n.key!==key||n.down||a.reload||a.swing>0||a.sprinting||a.use||a.task||a.st||a.down||a.emote||!WEAPONS[id]||n.lookT>ACTION.lookOf(kin(id)).at(-1)[0])n.looking=false}else if(n.look<.002)n.look=0;
  n.look=D(n.look||0,n.looking?1:0,n.looking?30:16,dt);
  // Each new swing restarts the clock, carrying on from wherever the last one had got to.
  if(a.swing>n.swung+.05){const was={hit:(n.t-n.swingAt)/Rig.SWEEP,bite:n.bite,cut:n.cut},on=was.hit>0&&was.hit<1,V=on&&Rig.carry('view',was,n.fromV),B=on&&Rig.carry('body',was,n.fromB);n.fromV=V||null;n.fromB=B||null;n.cut=n.cut||n.t-n.swingAt>1?'':2;/* a second move, if the tool has one, takes turns with the first */n.swingAt=n.t}n.bite=!!a.bite;n.swung=a.swing;
  const id=n.item?n.item.id:'pickaxe',h=handling(id),w=WEAPONS[id],own=n.key===key;
  // Movement, in the body's own axes: moveF ahead, moveS to its left.
  const c=Math.cos(a.yaw),s=Math.sin(a.yaw),grounded=!a.st&&a.air<.08;
  n.speed=D(n.speed,Math.hypot(a.vx,a.vz),14,dt);n.moveF=D(n.moveF,a.vx*s+a.vz*c,10,dt);n.moveS=D(n.moveS,a.vx*c-a.vz*s,10,dt);
  // Weight: the body tips into the way it is being pushed, forward when setting off, back when braking, inward through a turn.
  {const t=Math.max(dt,.004),gx=(a.vx-(n.ovx??a.vx))/t,gz=(a.vz-(n.ovz??a.vz))/t,go=a.st||a.zip||a.mantle?0:1,q=clamp(n.speed/5,.25,1);n.ovx=a.vx;n.ovz=a.vz;n.push=D(n.push||0,go*clamp((gx*s+gz*c)/30,-1,1),n.push*(gx*s+gz*c)<0?16:11,dt);n.bank=D(n.bank||0,go*q*clamp((gx*c-gz*s)/26,-1,1),9,dt)}
  n.zip=D(n.zip||0,a.zip?1:0,12,dt);Weight.step(n,a,dt,aiming,fired);
  // Uphill the strides get longer, so there are fewer of them.
  n.grade=D(n.grade||0,a.st||a.slide?0:clamp(a.grade||0,-1,1),7,dt);
  if(grounded&&!a.slide)n.phase+=dt*Rig.gait(n).w; // as fast as the feet need to stay put on the ground
  {const hot=n.t-n.shotAt<.3;n.sprint=D(n.sprint,a.sprinting&&!aiming&&!hot?1:0,hot?30:11,dt)}/* down with a commitment and a small settle, up with a push */Motion.spring(n.B.low,a.crouch?1:0,a.crouch?19:16,a.crouch?.66:.74,dt);n.crouch=clamp(n.B.low.x,0,1.12);n.slide=D(n.slide,a.slide>0?1:0,14,dt);
  // Short hops off kerbs and stairs should not read as jumps.
  const up=!a.st&&(a.air>.1||a.vy>2);n.air=D(n.air,up?1:0,up?16:24,dt);n.vy=D(n.vy,a.vy,18,dt);
  if(!grounded&&!a.st)n.fall=Math.min(n.fall,a.vy);
  else{if(n.fall<-4){n.landPeak=clamp(-n.fall/13,.3,1.35);n.landT=0}n.fall=0}
  if(n.landPeak){n.landT+=dt;const down=.07,back=.22+n.landPeak*.24,t=n.landT;n.land=t<down?n.landPeak*ease(t/down):n.landPeak*(1-ease((t-down)/back));if(t>down+back)n.landPeak=n.land=0}
  n.aim=this.ramp(n.aim,aiming&&own&&!a.reload&&!(h.cycle==='bolt'&&n.cycle>0)&&!(a.sprinting)?1:0,h.ads,dt);
  // Recoil snaps in quickly and settles at the weapon's own pace.
  if(fired){n.kick=Math.min(1.5,n.kick+1);n.shotAt=n.t}n.kick=D(n.kick,0,h.settle,dt);n.recoil=D(n.recoil,n.kick,38,dt);
  if(h.cycle&&w){const k=(n.t-n.shotAt-w.rate*.12)/(w.rate*.62);n.cycle=k>0&&k<1&&!a.reload?k:0}else n.cycle=0;
  if(own&&a.reload&&w&&w.reload){n.reload=clamp(1-a.reload/(w.reload*RARITY[n.item.r].rel),0,1);n.reloadW=this.ramp(n.reloadW,1,.14,dt)}
  else{n.reloadW=this.ramp(n.reloadW,0,.14,dt);if(!n.reloadW)n.reload=0}
  n.use=D(n.use,a.use||a.revive?1:0,12,dt);n.ko=D(n.ko||0,a.down?1:0,9,dt);
  if(it&&WEAPONS[it.id]?.thrown&&a.cd>n.cd+.4)n.throwAt=n.t;n.cd=a.cd;
  return n},
 // Everything a pose needs, as plain numbers.
 state(n,a,d){const id=n.item?n.item.id:'pickaxe',k=(n.t-n.throwAt)/.42,hit=(n.t-n.swingAt)/Rig.SWEEP;
  return{ko:n.ko>.01?n.ko:0,B:n.B,push:n.push||0,bank:n.bank||0,zip:n.zip||0,grade:n.grade||0,t:n.t,phase:n.phase,speed:n.speed,moveF:n.moveF,moveS:n.moveS,sprint:n.sprint,crouch:n.crouch,slide:n.slide,air:n.air,vy:n.vy,land:n.land,aim:n.aim,down:n.down,recoil:n.recoil,shots:n.shots,
   reload:n.reload,reloadW:n.reloadW,cycle:n.cycle,use:n.use,heal:!!HEALS[id],toss:k>0&&k<1?k:0,hit:id==='pickaxe'&&hit>=0&&hit<1?Math.max(hit,1e-4):0,bite:n.bite,cut:n.cut,look:n.look||0,lookT:n.lookT||0,fromV:n.fromV,fromB:n.fromB,st:a.st==='dive'||a.st==='glide'?a.st:null,
   id,sight:d?.sight||0,fore:d?.fore||[0,0,.2],back:d?.back||0}}
};
