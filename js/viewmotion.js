'use strict';
// First person weapon motion in one place: spring recoil, sway, inertia, walking, running, jumping and landing.
// Drawing only: aim, bullets and mouse input never read any of this.
// The springs are solved exactly, so they move the same at any frame rate, and nothing here is allocated per frame.

// Recoil for each gun. back, lift: metres. up, side, roll: radians. These are what one shot from rest reaches.
// w: stiffness, how fast it kicks and recovers. z: damping, 1 never overshoots. bias: which way it drifts, + is left.
// pivot: where it turns about, behind the gun's origin (a wrist is close, a shoulder far). arm: how much the elbows give.
// weight: how heavy it feels when you turn, move and draw it.
const FEEL={
 pistol:{back:.026,up:.12,side:.016,roll:.03,lift:.006,w:24,z:.8,pivot:-.05,arm:.6,weight:.7},
 deagle:{back:.048,up:.27,side:.03,roll:.065,lift:.012,w:16,z:.76,pivot:-.06,arm:1,weight:.95},
 smg:{back:.02,up:.034,side:.016,roll:.03,lift:.002,w:30,z:.88,pivot:-.12,arm:.5,weight:.75},
 uzi:{back:.016,up:.045,side:.028,roll:.048,lift:.002,w:34,z:.85,pivot:-.08,arm:.5,weight:.65},
 rifle:{back:.034,up:.048,side:.017,roll:.028,lift:.004,bias:-.35,w:22,z:.85,pivot:-.3,arm:.8,weight:1},
 m4:{back:.028,up:.03,side:.01,roll:.017,lift:.002,w:27,z:.9,pivot:-.3,arm:.6,weight:.92},
 fal:{back:.05,up:.085,side:.022,roll:.04,lift:.006,bias:.3,w:18,z:.82,pivot:-.3,arm:1,weight:1.12},
 svd:{back:.038,up:.095,side:.018,roll:.03,lift:.006,w:14,z:.85,pivot:-.32,arm:1,weight:1.2},
 lmg:{back:.03,up:.034,side:.022,roll:.03,lift:.003,w:19,z:.9,pivot:-.3,arm:.8,weight:1.35},
 minigun:{back:.012,up:.008,side:.012,roll:.016,lift:.001,w:30,z:1,pivot:-.2,arm:.4,weight:1.5},
 shotgun:{back:.066,up:.16,side:.022,roll:.06,lift:.016,w:13,z:.76,pivot:-.22,arm:1.3,weight:1.15},
 autoshotgun:{back:.044,up:.085,side:.022,roll:.045,lift:.008,w:17,z:.82,pivot:-.22,arm:1,weight:1.2},
 doublebarrel:{back:.08,up:.21,side:.03,roll:.085,lift:.022,w:12,z:.73,pivot:-.22,arm:1.4,weight:1.15},
 leveraction:{back:.042,up:.13,side:.018,roll:.04,lift:.01,w:14,z:.8,pivot:-.28,arm:1.1,weight:1.05},
 m79:{back:.058,up:.16,side:.02,roll:.05,lift:.014,w:11,z:.82,pivot:-.25,arm:1.2,weight:1.2},
 sniper:{back:.044,up:.125,side:.012,roll:.034,lift:.012,w:10,z:.92,pivot:-.3,arm:1.1,weight:1.35},
 heavysniper:{back:.06,up:.16,side:.014,roll:.045,lift:.018,w:8.5,z:.95,pivot:-.3,arm:1.3,weight:1.6},
 railgun:{back:.042,up:.09,side:.006,roll:.02,lift:.006,w:10,z:.95,pivot:-.3,arm:.9,weight:1.4},
 launcher:{back:.085,up:.085,side:.015,roll:.055,lift:.012,w:9,z:.9,pivot:-.25,arm:1.2,weight:1.5},
 // nothing to fire: only the weight matters
 pickaxe:{weight:1},grenade:{weight:.7},heal:{weight:.7}};

const Motion={
 t:-9,gun:null,shots:0,n:0,mf:0,ms:0,down:0,
 // each spring is a position and a speed
 s:Object.fromEntries(['back','hold','lift','up','side','roll','arm','swayX','swayY','inX','inZ','drop','draw','run'].map(k=>[k,{x:0,v:0}])),
 // Move a spring toward `to`.
 spring(s,to,w,z,dt){const x=s.x-to,v=s.v;
  if(z>=1){const e=Math.exp(-w*dt),c=v+w*x;s.x=to+(x+c*dt)*e;s.v=(v-w*c*dt)*e;return}
  const d=w*Math.sqrt(1-z*z),e=Math.exp(-z*w*dt),C=Math.cos(d*dt),S=Math.sin(d*dt);s.x=to+(x*C+(v+z*w*x)/d*S)*e;s.v=(v*C-(z*w*v+w*w*x)/d*S)*e},
 // Push a spring hard enough to reach `peak` from rest. Pushes add up under automatic fire, but less the further it already is,
 // so a long burst settles into one steady push back instead of climbing away.
 push(s,peak,w,z){if(!peak)return;const d=z<1?Math.sqrt(1-z*z):0,t=d?Math.atan2(d,z)/d:1,k=Math.exp(-z*t)*(d?Math.sin(d*t)/d:1);s.v+=peak*w/k*clamp(1-s.x/(peak*2.2),0,1)},
 // a repeatable stand-in for chance, so a burst looks the same at any frame rate
 noise(n){const v=Math.sin(n*12.9898)*43758.5453;return(v-Math.floor(v))*2-1},
 reset(){for(const k in this.s)this.s[k].x=this.s[k].v=0;this.mf=this.ms=this.down=0;this.gun=null},
 // Add the motion to a first person pose: s is the animation state, P the pose to move.
 // Before the pose: holstering and sprinting ease in as well as out, so they never start at full speed.
 lead(s){const S=this.s,dt=s.t-this.t;if(dt<0||dt>.5){this.reset();S.draw.x=s.down;S.run.x=s.sprint}else{this.spring(S.draw,s.down,75,1,dt);this.spring(S.run,s.sprint,30,1,dt)}s.sprung=true;s.down=clamp(S.draw.x,0,1);s.sprint=clamp(S.run.x,0,1)},
 apply(s,P){const S=this.s,F=FEEL[s.gun]||FEEL[s.id]||FEEL.heal,H=handling(s.id),weight=F.weight*(G?.bomb&&Bomb.heft(G.me)<1?1.35:1);
  let dt=s.t-this.t;this.t=s.t;if(dt<0||dt>.5)dt=0;dt=Math.min(dt,.05);
  // ---- recoil ----
  if(s.gun!==this.gun){this.gun=s.gun;this.shots=s.shots;this.mf=s.moveF;this.ms=s.moveS}
  const fired=clamp(s.shots-this.shots,0,2);this.shots=s.shots;
  if(F.w)for(let i=0;i<fired;i++){const n=++this.n,side=this.noise(n)*.75+(F.bias||0);
   this.push(S.back,F.back,F.w,F.z);this.push(S.lift,F.lift,F.w,F.z);this.push(S.up,F.up,F.w*.9,F.z);
   this.push(S.side,F.side*side,F.w*.8,F.z*.85);this.push(S.roll,F.roll*this.noise(n+.5),F.w*.75,F.z*.8);this.push(S.arm,F.back*F.arm,F.w*.62,.9);
   // a slower push underneath: it carries a burst from one shot to the next, and lets go gently at the end
   this.push(S.hold,.42,F.w*.36,1)}
  const w=F.w||20,z=F.z||1;
  if(dt){this.spring(S.back,0,w,z,dt);this.spring(S.hold,0,w*.36,1,dt);this.spring(S.lift,0,w,z,dt);this.spring(S.up,0,w*.9,z,dt);this.spring(S.side,0,w*.8,z*.85,dt);this.spring(S.roll,0,w*.75,z*.8,dt);this.spring(S.arm,0,w*.62,.9,dt);
   // ---- the weapon's weight ----
   const slow=Math.sqrt(weight),af=(s.moveF-this.mf)/dt,as=(s.moveS-this.ms)/dt;this.mf=s.moveF;this.ms=s.moveS;
   // it trails behind a turn and swings in a little after you stop
   this.spring(S.swayX,clamp((s.turnX||0)*.0065,-.036,.036),17/slow,.78,dt);this.spring(S.swayY,clamp(-(s.turnY||0)*.0058,-.029,.029),17/slow,.82,dt);
   // left behind as you set off, carried on as you stop
   this.spring(S.inX,clamp(-as*.0009,-.018,.018)*weight,14/slow,.72,dt);this.spring(S.inZ,clamp(-af*.001,-.02,.02)*weight,14/slow,.72,dt);
   // hangs back through a jump, floats in a fall, dips when you land
   this.spring(S.drop,clamp(-s.vy*.0045,-.032,.044)*s.air-s.land*.07,15/slow,.62,dt)}
  // the last bit of a draw carries on past rest and comes back
  if(this.down>.12&&s.down<=.12){S.drop.v-=.11*weight;S.up.v-=.22*weight}this.down=s.down;
  const a=ease(s.aim),free=1-a*.88,turn=H.sway*free,ph=s.phase,sn=Math.sin(ph),two=Math.sin(ph*2),dip=Math.abs(Math.cos(ph)),
   loading=s.reloadW?ease(s.reloadW):0,ground=(1-s.air)*(1-s.slide),quiet=(SAVE.calm?.35:1)*SAVE.bob/100,m=clamp(s.speed/6,0,1.2)*ground*H.bob*free*quiet,
   run=ease(s.sprint)*ground*clamp(s.speed/5,0,1)*(1-a)*(1-loading)*quiet,walk=m*(1-run*.7),still=(1-clamp(s.speed/3,0,1))*free*H.sway;
  const sx=S.swayX.x*turn,sy=S.swayY.x*turn,kick=1-a*.7,back=(S.back.x*.8+S.hold.x*(F.back||0))*(1-a*.35),up=(S.up.x*.85+S.hold.x*(F.up||0)*.15)*kick,side=S.side.x*kick,pivot=F.pivot||0;
  // ---- where it goes: breathing, then steps, then the run, then weight, then recoil ----
  const x=Math.sin(s.t*.85)*.004*still+sn*.009*walk+sn*.022*run+sx+S.inX.x*free-side*pivot+(s.B?-s.B.sway2.x*.012*free:0),
   y=Math.sin(s.t*1.7)*.005*still+(.0055-dip*.011)*walk+(.012-dip*.024)*run+sy+S.drop.x*(1-a*.6)+S.lift.x*kick-up*pivot,
   zz=two*.011*run+S.inZ.x*free-back-(s.B?s.B.surge2.x*.02*free:0),
   // turning about x is nose down when positive
   pitch=Math.sin(s.t*1.7+1)*.007*still+two*.004*walk+two*.032*run-sy*1.3-S.drop.x*1.4*(1-a*.6)-up+(s.B?s.B.surge2.x*.05*free:0),
   yaw=Math.sin(s.t*.85)*.009*still+sn*.085*run+sx*1.5+side,
   roll=sn*.015*walk+sn*.06*run+sx*1.2-S.inX.x*1.6*free+clamp(s.moveS*.014,-.085,.085)*free+(s.B?s.B.sway2.x*.12*free:0)+S.roll.x*(1-a*.5);
  const g=P.gun;g.rot[0]+=pitch;g.rot[1]+=yaw;g.rot[2]+=roll;
  for(const v of[g.pos,P.left,P.right,P.restL,P.restR]){v[0]+=x;v[1]+=y;v[2]+=zz}
  // ---- the arms ---- elbows pump in turn at a run, and give under each shot a moment after the gun does
  const give=S.arm.x*(1-a*.6),c=Math.cos(ph);
  for(let i=0;i<2;i++){const e=i?-1:1,v=Body.extra[i];v[0]=e*give*.35;v[1]=e*sn*.022*run-give*.2;v[2]=e*c*.05*run-give*.9}
  return P}};
{const view=Rig.view;Rig.view=function(s){Motion.lead(s);return Motion.apply(s,view.call(this,s))}}
