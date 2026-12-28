'use strict';
// Moving with empty hands, as in Deathrun: arms that swing against the legs instead of carrying something that is not there.
// An arm is four numbers: th = how far the upper arm points ahead (0 hangs down), el = elbow bend, out = how far it leaves the side,
// cross = how much the forearm turns in across the body.
const Bare={
 limb(P,side,[th,el,out,cross]){const S=Rig.SHOULDER,n=side<0?'R':'L',c=Math.cos(out),up=[side*Math.sin(out),-c*Math.cos(th),c*Math.sin(th)],a=th+el,k=Math.sin(cross),q=Math.cos(cross),fo=Rig.v.norm([side*Math.sin(out)*(1-Math.min(1,el*.5))-side*k,-q*Math.cos(a),q*Math.sin(a)]),e=[side*S[0]+up[0]*Rig.UPPER,S[1]+up[1]*Rig.UPPER,S[2]+up[2]*Rig.UPPER];
  P['arm'+n]={upper:up,fore:fo,elbow:e,end:Rig.v.add(e,Rig.v.mul(fo,Rig.FORE+.04))}},
 mix:(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k),
 pose(P,s){const sin=Math.sin,cos=Math.cos,ph=s.phase,M=this.mix,go=clamp(s.speed/5.5,0,1),run=clamp((s.speed-2.2)/3.6,0,1),sp=s.sprint*run,floor=(1-s.air)*(1-s.slide),back=s.moveF<-1?1:0,side=clamp(Math.abs(s.moveS)/5,0,1)*(1-clamp(Math.abs(s.moveF)/4,0,1)),
   // The left arm comes forward with the right leg.
   f=sin(ph),power=(1-s.crouch*.45)*(1-back*.45)*(1-side*.35),b=sin(s.t*1.8),w=sin(s.t*.55);
  const stand=e=>[.06+e*w*.03+b*.008,.24+b*.015,.13+b*.008,.05],
   stride=e=>{const x=e*f,ahead=Math.max(0,x),behind=Math.max(0,-x);
    const walk=[.02+x*.42,.3+ahead*.28,.11,.08],jog=[-.12+x*(.78+sp*.24)*power,1.38+ahead*.42-behind*.22+sp*.12,.15+behind*.07,.14+ahead*.3];return M(walk,jog,run)};
  let L=M(stand(1),stride(1),go),R=M(stand(-1),stride(-1),go);
  // Low and ready when crouching.
  const c=s.crouch*(1-run*.5);L=M(L,[.42+f*.2*go,1.25,.24,.3],c);R=M(R,[.42-f*.2*go,1.25,.24,.3],c);
  // A jump carries on from the step it started with: whichever leg was in front leads, the opposite arm goes with it, and nothing
  // is thrown about. Only a long drop brings the arms out for balance.
  if(s.air>0){const up=ease(.5+s.vy*.07),fall=clamp((-s.vy-11)/9,0,1),t=s.t*3.4,far=clamp(s.speed/6,0,1),lead=f<0?-1:1,A=s.air*(1-s.slide),
    front=M([.3,.75,.24,.08],M([.42,.95,.18,.1],[.62,1.25,.16,.2],far),up),rear=M([.02,.6,.28,.04],M([.34,.9,.18,.1],[-.42,1.05,.2,.06],far),up),drop=e=>[.22+cos(t+e)*.1,.55,.78+sin(t+e)*.09,0];
   L=M(L,M(lead>0?front:rear,drop(0),fall),s.air);R=M(R,M(lead>0?rear:front,drop(1.4),fall),s.air);
   // Standing: both knees soften together. Running: a long, low stride that reaches for the ground on the way down.
   const ahead=M(M([-.12,.3],[-.3,.55],up),M([-.42,.42],[-.88,1.15],up),far),behind=M(M([-.04,.28],[-.12,.5],up),M([.1,.42],[.34,.62],up),far),hang=e=>[-.16+sin(t+e)*.05,.42];
   for(const[n,e]of[['L',1],['R',-1]]){const q=M(lead*e<0?ahead:behind,hang(e),fall);P['leg'+n][0]+=(q[0]-P['leg'+n][0])*A;P['shin'+n][0]+=(q[1]-P['shin'+n][0])*A;P['foot'+n]=[.28*A*(lead*e<0?.4:1),0,0]}
   P.torso[0]+=(.05+far*.09*up-P.torso[0])*A*.8}
  // Sliding: lean back on one hand, the other out for balance.
  if(s.slide>0){L=M(L,[-1.05,.35,.42,0],s.slide);R=M(R,[1.15,.6,.55,.1],s.slide)}
  if(s.land>0){const k=s.land*(1-s.slide)*(1-run*.6);L=M(L,[.22,.7,.34,.04],k);R=M(R,[.22,.7,.34,.04],k)}
  // Shoulders turn against the hips, the head stays on the road ahead, and both feet leave the ground at a run.
  const tw=f*floor*power,C=P.chest||[0,0,0],lean=(run*.07+sp*.05)*floor*(back?-.4:1);P.chest=[C[0]+lean+(1-go)*b*.018,C[1]-tw*(go*.1+run*.2),C[2]+tw*run*.035];P.torso[1]-=tw*run*.05;P.head[0]-=lean*.9;P.head[1]+=tw*(go*.12+run*.27);
  P.hips.rot[2]+=cos(ph)*.035*go*floor;
  // Knees drive higher and heels kick up; the back foot pushes off its toes.
  if(!back){const d=run*floor*(1-s.crouch)*(1-side*.6);let reach=0;for(const[n,e]of[['L',1],['R',-1]]){
    // q runs through the stride: 0 as the knee passes under the body, a quarter turn later it is at its highest, half a turn later the foot is down.
    const q=ph+(e>0?Math.PI:0),x=sin(q),A=P['leg'+n],B=P['shin'+n],U=Math.max(0,s.grade||0),thigh=-((.6+sp*.2)*(1+U*.45)*x+.16+sp*.1+U*.3),knee=.16+(1.6+sp*.45+U*.35)*Math.pow(Math.max(0,cos(q-.6)),1.15);A[0]+=(thigh-A[0])*d;B[0]+=(knee-B[0])*d;if(d>0)P['foot'+n]=[d*(Math.max(0,-x)*.45-Math.max(0,x)*.2),0,0];reach=Math.max(reach,.02+Rig.THIGH*cos(A[0])+.36*cos(A[0]+B[0])+.125)}
   // Hips ride on the standing leg and float between steps.
   P.hips.y+=(Math.max(reach,.875+Math.abs(f)*(.045+sp*.02))-P.hips.y)*d}
  P.shL=[sp*.012+c*.01,L[0]*.02];P.shR=[sp*.012+c*.01,R[0]*.02];// Palms face the body, thumbs up when the forearm is level.
  P.handL=[.05-f*.08*go,-1.25,.05];P.handR=[.05+f*.08*go,1.25,-.05];
  const wide=s.air*clamp((-s.vy-11)/9,0,1)>.5||s.slide>.5;P.openL=P.openR=wide;this.limb(P,1,L);this.limb(P,-1,R);return P}};
{const state=Anim.state;Anim.state=function(n,a,d){const s=state.call(this,n,a,d);s.bare=!n.item;return s};
 const pose=Rig.pose;Rig.pose=function(s){const P=pose.call(this,s);return s.bare&&!s.emote&&!s.st?Bare.pose(P,s):P};
 // ---- first person: your own fists pumping at the bottom of the view ----
 const fp=View.firstPerson,FIST={R:{up:[.12,.96,.25],palm:[-1,.1,-.12],go:[0,0,1],r:.0105,c:[0,0,0]},L:{up:[-.12,.96,.25],palm:[1,.1,-.12],go:[0,0,1],r:.0105,c:[0,0,0]}};
 View.firstPerson=function(v,a,dt,aspect){if(v.anim.item)return fp.call(this,v,a,dt,aspect);
  const m=this.viewModel(v.look),n=v.anim,s=Anim.state(n,a),turn=m.seen?Math.atan2(Math.sin(G.yaw-m.yaw),Math.cos(G.yaw-m.yaw)):0,tip=m.seen?G.pitch-m.pitch:0,t=Math.max(dt,.001);m.yaw=G.yaw;m.pitch=G.pitch;m.seen=true;
  m.swayX=Anim.damp(m.swayX,clamp(turn/t*.008,-.04,.04),9,dt);m.swayY=Anim.damp(m.swayY,clamp(-tip/t*.007,-.032,.032),9,dt);if(m.gun){m.hand.remove(m.gun);m.gun=null}m.gunKey=v.key;m.flash.visible=false;
  const go=clamp(s.speed/5.5,0,1)*(1-s.air)*(1-s.slide),run=clamp((s.speed-2.2)/3.6,0,1)*(1-s.air)*(1-s.slide),f=Math.sin(s.phase)*(s.moveF<-1?.5:1),fall=s.air*clamp((-s.vy-11)/9,0,1),b=Math.sin(s.t*1.8)*.004;
  m.arms.forEach((arm,i)=>{const e=i===0?1:-1,h=i===0?FIST.L:FIST.R,key='fist'+i,x=e*f,ahead=x*.5+.5;arm.hold.visible=arm.sleeve.visible=true;
   if(arm.shown!==key){if(arm.shown&&arm.meshes[arm.shown])arm.meshes[arm.shown].visible=false;if(!arm.meshes[key])arm.meshes[key]=this.meshes(this.shapes('hd'+key+m.tag,()=>Kit.level(false,()=>Grip.shape(h,m.L))),arm.hold,false);arm.meshes[key].visible=true;arm.shown=key}
   // Low and out of the way when standing, up into view in turn when running, out to the sides in a fall.
   let p=[e*.25,-.47+b,.4],r=[-.25,0,0];const V=Rig.v,to=(q,w,k)=>{p=V.mix(p,q,k);r=V.mix(r,w,k)};to([e*(.235-ahead*.045),-.45+ahead*.1,.37+ahead*.06],[-.3-ahead*.2,0,0],go);to([e*(.25-ahead*.115),-.47+ahead*.265+s.sprint*ahead*.03,.33+ahead*.15],[-.35-ahead*.55,e*-.12*ahead,e*.12*ahead],run);
   {const lead=(f<0?-1:1)*e>0;to(lead?[e*.17,-.265,.46]:[e*.27,-.42,.36],lead?[-.6,0,e*.06]:[-.3,0,0],s.air*(1-fall))}to([e*(.34+Math.cos(s.t*3.4+i*2)*.015),-.27+Math.sin(s.t*3.4+i*2)*.025,.42],[-.3,0,e*-.5],fall);to([e*.3,-.3,.42],[-.3,0,e*-.3],s.slide);
   p[0]+=m.swayX;p[1]+=m.swayY-s.land*.07+s.crouch*.015;arm.hold.position.set(...p);arm.hold.rotation.set(...r);
   Body.arm(this,arm,i===0,Rig.at(p,r,Grip.wrist(h)))});
  m.hemi.intensity=Math.max(.66,this.hemi.intensity);m.sun.intensity=Math.max(.5,this.sun.intensity*.85);m.sun.color.copy(this.sun.color);if(m.cam.aspect!==aspect){m.cam.aspect=aspect;m.cam.updateProjectionMatrix()}return m}}
