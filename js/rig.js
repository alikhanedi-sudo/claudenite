'use strict';
// Skeleton poses. Pure maths: joint rotations for a state, with the arms solved so hands stay on the weapon.
const ease=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
// 0 before a, eases to 1 at b.
const phaseOf=(p,a,b)=>ease((p-a)/(b-a));
const Rig={
 HIP:.93,THIGH:.43,SHIN:.45,UPPER:.3,FORE:.27,SHOULDER:[.245,.42,0],
 v:{sub:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],add:(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],mul:(a,k)=>[a[0]*k,a[1]*k,a[2]*k],mix:(a,b,k)=>[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k],dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],
  norm:a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l]}},
 ik(shoulder,target,pole,a=this.UPPER,b=this.FORE+.04){const V=this.v;let d=V.sub(target,shoulder),l=Math.hypot(...d);const dir=V.norm(d);l=clamp(l,Math.abs(a-b)+.02,a+b-.005);
  const cosA=(a*a+l*l-b*b)/(2*a*l),h=a*Math.sqrt(Math.max(0,1-cosA*cosA));let side=V.sub(pole,V.mul(dir,V.dot(pole,dir)));side=V.norm(side);
  const elbow=V.add(V.add(shoulder,V.mul(dir,a*cosA)),V.mul(side,h)),end=V.add(shoulder,V.mul(dir,l));return{upper:V.norm(V.sub(elbow,shoulder)),fore:V.norm(V.sub(end,elbow)),elbow,end}},
 // Turn a point on the weapon into body space.
 at(pos,rot,o){const[rx,ry,rz]=rot;let[a,b,c]=o,t;t=a*Math.cos(rz)-b*Math.sin(rz);b=a*Math.sin(rz)+b*Math.cos(rz);a=t;t=a*Math.cos(ry)+c*Math.sin(ry);c=-a*Math.sin(ry)+c*Math.cos(ry);a=t;t=b*Math.cos(rx)-c*Math.sin(rx);c=b*Math.sin(rx)+c*Math.cos(rx);b=t;return this.v.add(pos,[a,b,c])},

 // How a pickaxe is held and swung, the same for every skin: the right hand up the handle, the left at its end, over the right shoulder and down through the target.
 // Four poses for each view: ready, wound up, the blow, follow-through. Each is [x, y, z, pitch, yaw, roll] of the tool, then the pitch and turn of the body.
 TOOL:{view:[[-.24,-.33,.42,-.95,-.12,-2.95,0,0],[-.23,-.13,.34,-1.75,-.3,-2.95,-.5,-.45],[-.1,-.17,.43,-.26,.07,-2.95,.5,.15],[.02,-.24,.43,.06,.5,-2.65,.85,.45]],
  body:[[.08,.02,.25,-1.05,-.5,-3,0,0],[-.12,.34,.2,-2.3,-.3,-3,-.7,-.55],[-.07,.2,.3,-.15,.02,-3,.6,.15],[.1,.07,.28,.02,.62,-2.75,.8,.6]]},
 SWEEP:.56,STRIKE:.16, // seconds from the first move to back at rest, and to the blow: the game lands the hit then too (strike in combat.js)
 // When the wind-up, blow, follow-through and rest are reached, in seconds: hips and shoulders first, then the hands, and the tool trails behind.
 BEAT:{body:[0,.075,.15,.21,.5],hands:[0,.085,.155,.22,.53],tool:[0,.095,.16,.235,.56]},
 // A smooth line through the values v(0), v(1).. reached at the times T. It sets off at speed `start` and is at rest from value `still` on.
 flow(T,v,k,start=0,still=T.length-1){const last=T.length-1,slope=n=>{if(!n)return start;if(n>=still)return 0;const a=T[n]-T[n-1],b=T[n+1]-T[n];return((v(n)-v(n-1))/a*b+(v(n+1)-v(n))/b*a)/(a+b)};
  if(k>=T[last])return v(last);let i=1;while(k>T[i])i++;const h=T[i]-T[i-1],u=(k-T[i-1])/h,u2=u*u,u3=u2*u;return(2*u3-3*u2+1)*v(i-1)+(u3-2*u2+u)*h*slope(i-1)+(3*u2-2*u3)*v(i)+(u3-u2)*h*slope(i)},
 // One smooth curve through the poses, carrying on at the pose and speed the last swing left off at (see carry). A blow that lands on something stops there.
 curve(name,s,from){const T=this.TOOL,[rest,wind,blow,far]=T[name+(s.cut||'')]||T[name],k=s.hit*this.SWEEP;if(!(k>0))return rest;
  const P=[from||rest,wind,blow,s.bite?blow.map((v,j)=>v+(far[j]-v)*.12):far,rest];
  return rest.map((_,j)=>this.flow((T.beat||this.BEAT)[j<3?'hands':j<6?'tool':'body'],n=>P[n][j],k,from?from[j+8]:0,s.bite?2:4))},
 // Where a swing is and how fast it is moving, for the next one to carry on from.
 carry(name,s,from){const h=.006,a=this.curve(name,s,from),b=this.curve(name,{...s,hit:Math.max(1e-4,s.hit-h)},from);return[...a,...a.map((v,i)=>(v-b[i])/h/this.SWEEP)]},

 // Weapon actions, shared by both views, are in action.js.

 // ---- first person, in the camera's own space: +z ahead, -x to the right ----
 view(s){const V=this.v,{id}=s,H=handling(id),a=ease(s.aim),free=1-a*.88,small=id==='pistol',item=id==='grenade'||s.heal,melee=id==='pickaxe';
  let pos=small?[-.14,-.14,.52]:id==='launcher'?[-.26,-.2,.62]:[-.15,-.155,.6],rot=[0,small?.36:.07,0],two=true;
  if(melee){const[x,y,z,p,w,r]=this.curve('view',s,s.fromV),calm=s.hit>0?.25:1,t=s.t;
   // Low on the right, head up, with a slow drift as the weight shifts from hand to hand.
   pos=[x+Math.sin(t*.9)*.0035*calm,y+Math.sin(t*1.35+.6)*.004*calm,z];rot=[p+Math.sin(t*1.35)*.012*calm,w+Math.sin(t*.9+.4)*.014*calm,r+Math.sin(t*.7)*.018*calm];two=!this.TOOL.one}
  else if(item){const u=ease(s.use);pos=V.mix([-.15,-.17,.52],[-.03,-.16+Math.sin(s.t*9)*.014*u,.4],u);rot=[-.5*u,.1*Math.sin(s.t*4.5)*u,0];two=u>.5}
  else{pos=V.mix(pos,[0,-s.sight,.5],a);rot=V.mix(rot,[0,0,0],a)}
  // Sprinting: long guns cross the body, the pistol points up, the pickaxe pumps.
  const run=ease(s.sprint)*(1-a);
  if(run>0){const q=this.TOOL.view[0],to=melee?[[q[0]+.025,q[1]-.055,q[2]-.04],[q[3]+.3,q[4]-.05,q[5]+.16]]:small?[[-.19,-.12,.46],[-.75,.1,.1]]:id==='launcher'?[[-.24,-.1,.58],[-.28,.35,.1]]:item?[[-.2,-.22,.48],[.2,0,0]]:[[-.07,-.2,.58],[.24,.75,.12]];
   pos=V.mix(pos,to[0],run*(s.reloadW?1-s.reloadW:1));rot=V.mix(rot,to[1],run*(s.reloadW?1-s.reloadW:1))}
  // Crouch cants the gun.
  pos[1]+=s.crouch*.012*free;rot[2]-=s.crouch*.09*free;pos[0]+=s.crouch*.015*free;
  if(s.slide>0){const k=s.slide*free;rot[2]-=.25*k;pos[0]+=.03*k;pos[1]+=.015*k}
  // Bring the weapon up and inward while it is being loaded, so the hands and magazine stay on screen.
  if(s.reloadW>0){const u=ease(s.reloadW)*ease(s.reload/.16)*(1-phaseOf(s.reload,.84,1));
   if(H.reload==='rocket'){pos[0]+=.1*u;pos[1]-=.02*u;pos[2]+=.2*u;rot[1]+=.3*u}else{pos[0]+=(small?.07:.09)*u;pos[1]+=(small?.045:.075)*u;pos[2]+=(small?.02:.1)*u;rot[1]+=.2*u}}
  const h={right:this.at(pos,rot,[0,-.045,-.02]),left:two?this.at(pos,rot,[s.fore[0]+.015,s.fore[1]-.03,s.fore[2]]):[.34,-.55,.25]};
  const act=this.actions(s,pos,rot,h,two);
  // Hands were placed before the action moved the gun: follow it.
  h.right=s.cycle>0&&H.cycle==='bolt'?h.right:this.at(pos,rot,[0,-.045,-.02]);
  if(two&&!(s.reloadW>0)){h.left=this.at(pos,rot,[s.fore[0]+.015,s.fore[1]-.03,s.fore[2]+act.slide])}
  // Never let the back of the weapon reach the camera.
  const near=Math.min(this.at(pos,rot,[0,0,s.back])[2],this.at(pos,rot,[0,.12,s.back])[2]);
  if(near<.09){const push=.09-near;pos[2]+=push;h.right[2]+=push;if(two&&!(s.reloadW>0))h.left[2]+=push}
  return{gun:{pos,rot},...act,two,left:h.left.slice(),right:h.right.slice(),restL:this.at(pos,rot,[s.fore[0]+.015,s.fore[1]-.03,s.fore[2]]),restR:this.at(pos,rot,[0,-.045,-.02])}},

 // ---- third person ----
 gunPose(s){const V=this.v,{id}=s,a=ease(s.aim),small=id==='pistol',pitch=s.pitch;
  if(id==='pickaxe'){const c=this.curve('body',s,s.fromB);return{pos:c.slice(0,3),rot:c.slice(3,6),two:!this.TOOL.one}}
  if(id==='grenade'||s.heal){const u=ease(s.use);return{pos:V.mix([-.2,.18,.32],[-.06,.5,.27],u),rot:[-.6*u,0,0],two:false}}
  // Long guns: the body turns side-on, so the stock sits in the right shoulder while the barrel still points ahead. Pistols stay out in front.
  let pos=small?V.mix([-.02,.33,.43],[-.01,.52-s.sight*.55,.47],a):V.mix([-.035,.3,.32],[.0,.45-s.sight*.3,.335],a);
  if(id==='launcher')pos=[-.19,.45,.215];
  return{pos,rot:[-pitch,0,0],two:true,blade:small||id==='launcher'?0:this.BLADE}},
 BLADE:.6,
 // The barrel's direction as seen from a chest that is turned away by a.
 across(a,p){const s=Math.sin(a),c=Math.cos(a),q=Math.sin(-p),k=Math.cos(-p);return[Math.atan2(q,c*k),Math.asin(s*k),Math.atan2(-s*q,c)]},
 pose(s){if(s.emote&&!s.ko)return this.emotePose(s);const V=this.v,ground=this.ground(s);
  const lerp=(A,B,k)=>{for(const n in B){if(n==='hips'){A.hips.y+=(B.hips.y-A.hips.y)*k;A.hips.rot=V.mix(A.hips.rot,B.hips.rot,k)}else A[n]=V.mix(A[n],B[n],k)}return A};
  const P=ground,H=this.HIP;
  if(s.slide>0)lerp(P,{hips:{y:.42,rot:[-.45,0,0]},legL:[-1.15,0,.05],legR:[-.55,0,-.08],shinL:[.25,0,0],shinR:[1.5,0,0],torso:[.2,0,0],chest:[.1,.12,.1],head:[.04,0,.06]},s.slide);
  if(s.air>0){const up=ease(.5+s.vy*.09),flail=clamp((-s.vy-9)/10,0,1),w=Math.sin(s.t*11)*.25*flail;
   // Three beats: a snap down and off the back leg, the reach up with the lead knee driving, then legs feeling for the ground.
   const j=s.B?s.B.jump:9,load=1-phaseOf(j,.02,.1),drive=phaseOf(j,.03,.12)*(1-phaseOf(j,.2,.42)),drop=1-ease(.9+s.vy*.12),steady=Math.sin(s.t*5.5)*.05*(1-flail);
   lerp(P,{hips:{y:H-load*.16,rot:[.05+load*.26-drive*.1+drop*.08,.12*drive,steady*.6]},legL:[-.95*up-.2+w-load*.5-drive*.35+drop*.12,0,.06+flail*.1+drop*.04],legR:[-.2*up+.12-w-load*.6+drive*.42-drop*.2,0,-.06-flail*.1-drop*.04],shinL:[1.35*up+.25+load*.7-drop*.1,0,0],shinR:[(.75*up+.3)*(1-drive*.75)+load*.8+drop*.12,0,0],
    torso:[.12*up+load*.26-drive*.16+drop*.14,-.1*drive,-steady],chest:[load*.1-drive*.2+drop*.1,-.12*drive,-steady*.8],head:[-.1*drive+drop*.2,0,steady*.4],shL:[drive*.035+drop*.03,drive*.02],shR:[drive*.03+drop*.03,0]},s.air*(1-s.slide))}
  if(s.zip>0){const w=Math.sin(s.t*2.6)*.09;lerp(P,{hips:{y:H,rot:[.1,0,w*.6]},torso:[-.05,0,-.1],chest:[0,0,0],head:[-.05,0,.05],legL:[-.55+w,0,.05],legR:[-.1-w,0,-.05],shinL:[1.05,0,0],shinR:[.7,0,0]},s.zip)}
  if(s.st==='dive')lerp(P,{hips:{y:H,rot:[1.35,0,0]},torso:[-.15,0,0],chest:[0,0,0],shL:[0,0],shR:[0,0],head:[-.9,0,0],legL:[.15,0,.2],legR:[.15,0,-.2],shinL:[.5,0,0],shinR:[.5,0,0]},1);
  else if(s.st==='glide')lerp(P,{hips:{y:H,rot:[0,0,Math.sin(s.t*1.6)*.06]},torso:[0,0,0],chest:[0,0,0],shL:[0,0],shR:[0,0],head:[0,0,0],legL:[-.35+Math.sin(s.t*3)*.08,0,.06],legR:[.05-Math.sin(s.t*3)*.08,0,-.06],shinL:[.6,0,0],shinR:[.35,0,0]},1);
  else{P.torso[0]-=s.pitch*.3;P.head[0]-=s.pitch*.65}
  const g=this.gunPose(s);let pos=g.pos.slice(),rot=g.rot.slice(),two=g.two&&!(s.zip>.3);
  // Carry pose at a run, with the whole upper body in step.
  const run=ease(s.sprint)*(1-ease(s.aim))*(s.reloadW?1-s.reloadW:1);
  // Whatever the back is doing (leaning, crouching, sliding), the barrel keeps pointing where you look.
  const B=s.B||this.calm,A=ease(s.aim),sn=Math.sin(s.phase),cs=Math.cos(s.phase),tool=s.id==='pickaxe';
  if(!s.st){const sag=(P.torso[0]+P.hips.rot[0])*(1-run);if(g.blade){const k=1-run*.75;P.torso[1]-=g.blade*k;P.head[2]+=A*.2;P.head[0]+=A*.06}
   const R=this.facing(P);
   if(tool){if(g.two)rot[0]-=sag}
   else if(g.two){// Low and easy when nothing is going on; level the moment there is. The gun trails a turn or a hard start by a few degrees and catches up.
    const rest=(1-B.ready)*(1-A)*(1-run)*(1-s.air*.6)*(1-clamp(s.speed/5.8,0,1)*.45)*(s.id==='launcher'?.15:1),free=1-A*.9,jg=clamp((s.speed-3.6)/1.6,0,1)*clamp(s.moveF/3,0,1)*(1-B.ready)*(1-A)*(1-run)*(s.id==='launcher'?0:1),aim=[-s.pitch+rest*.42+clamp(B.surge2.x*-.1-B.bob2.x*.7+s.land*.14,-.15,.15)*free,rest*.2+jg*.24+clamp(B.whip2.x*.5-B.sway2.x*.07,-.15,.15)*free,(clamp(-B.sway2.x*.18,-.12,.12)-clamp(s.moveS*.012,-.07,.07)-s.crouch*.1)*free];
    if(P.idle){aim[2]+=P.idle.roll;aim[0]+=P.idle.pitch;pos[1]+=P.idle.up}rot=this.inside(R,aim);pos[0]-=rest*.015;pos[1]+=Math.sin(s.pitch+sag)*(g.blade?.16:0)-rest*.075-jg*.045;pos[2]-=rest*.03}
   P.head=this.inside(R,P.head)}
  if(run>0&&!tool){// The run: the gun crosses the chest and is worked by both arms, a hard drive to each side and a beat up and down with every step.
   const K=clamp(s.speed/8,0,1.1)*(1-s.air*.8),to=s.id==='pistol'?[[-.25+sn*.02*K,.2+cs*.02*K,.2-sn*.11*K],[-1+sn*.2*K,0,0]]:s.id==='launcher'?[[-.24,.42+Math.abs(cs)*.02*K,.3],[-.35,.2+sn*.06*K,sn*.05*K]]:[[-.1+sn*.085*K,.205+Math.cos(s.phase*2-.7)*.035*K,.265-Math.abs(sn)*.03*K],[.12+Math.cos(s.phase*2-1.1)*.14*K,.86+sn*.27*K,-.3+sn*.18*K]];pos=V.mix(pos,to[0],run);rot=V.mix(rot,to[1],run)}
  const m=clamp(s.speed/6,0,1.25)*(1-s.air);
  pos[0]+=Math.sin(s.phase)*.02*m*(1+s.sprint);pos[1]+=Math.sin(s.t*1.8)*.006*(1-clamp(m,0,1))+Math.cos(s.phase*2-.6)*.014*m*(1-A*.7)-s.land*.05*(1-A*.5)+(B.bob2.x*.28-Math.abs(B.sway2.x)*.012)*(1-A*.8);pos[2]+=(-B.surge2.x*.05-s.recoil*.0)*(1-A*.8);pos[0]-=B.sway2.x*.022*(1-A*.8);
  // elbows swing out under load and trail the shoulders
  P.elbow=[B.sway2.x*.5-B.whip2.x*.8,s.air*.45+B.bob2.x*1.6+run*(.2+sn*.35),s.air*.4+B.bob2.x*1.6+run*(.2-sn*.35),run*.35];
  // A knife leaves the arms free to swing with the steps.
  if(s.id==='pickaxe'&&this.TOOL.one){const k=clamp(s.speed/4,0,1)*(1-s.air)*(1-s.slide)*(1-phaseOf(s.hit,0,.12)*(1-phaseOf(s.hit,.7,1)));pos[0]-=.05*k;pos[1]-=.06*k;pos[2]-=(.12+Math.sin(s.phase)*.2)*k}
  if(s.st){pos=[-.3,.02,.1];rot=[1.1,0,0];two=false}
  const S=this.SHOULDER,hang=[.3+Math.sin(s.phase)*.04*m,-.08,.06+Math.sin(s.phase)*.22*m],guard=s.id==='pickaxe'&&!s.st&&this.TOOL.guard,free=guard?V.mix(guard,hang,clamp(m,0,1)):hang,h={right:this.at(pos,rot,[0,-.04,-.02]),left:two?this.at(pos,rot,[s.fore[0]+.015,s.fore[1]-.02,s.fore[2]]):free};
  if(s.id==='pickaxe'&&!s.st){const[p,w]=this.curve('body',s,s.fromB).slice(6),wind=Math.max(0,-p),drive=Math.max(0,p),planted=1-clamp(s.speed/3,0,1);
   // The swing starts at the feet and travels up: weight shifts, hips turn, then the back, chest and shoulders follow.
   P.hips.rot[1]+=w*.28;P.hips.x=(P.hips.x||0)+w*.05;P.hips.y-=drive*.07+wind*.02;
   P.torso[1]+=w*.5;P.torso[0]+=p*.14;P.torso[2]-=w*.08;P.chest=V.add(P.chest||[0,0,0],[p*.22,w*.32,-w*.1]);P.head[1]-=w*.75;P.head[0]-=p*.28;
   P.shR=[wind*.1-drive*.02,drive*.07-wind*.05];P.shL=[wind*.06,drive*.05-wind*.02];
   // Standing still, the knees give under the blow, the leg on the far side the most.
   for(const[n,e]of[['L',1],['R',-1]]){const bend=(drive*.3+wind*.1)*planted*(1+clamp(w*e,0,.6));P['leg'+n][0]-=bend;P['shin'+n][0]+=bend*1.8}}
  const act=s.st?{magDrop:0,slide:0,magOut:0}:this.actions(s,pos,rot,h,two);
  if(!s.st){h.right=s.cycle>0&&handling(s.id).cycle==='bolt'?h.right:this.at(pos,rot,[0,-.04,-.02]);if(two&&!(s.reloadW>0))h.left=this.at(pos,rot,[s.fore[0]+.015,s.fore[1]-.02,s.fore[2]+act.slide])}
  if(s.st==='glide'){h.right=[-.34,.82,.04];h.left=[.34,.82,.04]}else if(s.st==='dive'){const w=Math.sin(s.t*9)*.04;h.right=[-.55,.3+w,.15];h.left=[.55,.3-w,.15]}
  if(s.zip>0)h.left=V.mix(h.left,[.2,1.02,.05],s.zip);
  // a pistol is run with in one hand, the other arm driving against it
  if(s.id==='pistol'&&run>0&&!s.st){const K=clamp(s.speed/8,0,1.1)*(1-s.air*.8);h.left=V.mix(h.left,[.27-Math.max(0,sn)*.09*K,.04+Math.max(0,sn)*.16*K,.1+sn*.26*K],run);P.off=run}
  P.gun={pos,rot};Object.assign(P,act);P.left=h.left.slice();P.right=h.right.slice();P.two=two;P.restL=this.at(pos,rot,[s.fore[0]+.015,s.fore[1]-.02,s.fore[2]]);P.restR=this.at(pos,rot,[0,-.04,-.02]);
  P.armR=this.ik([-S[0],S[1],S[2]],h.right,[-.7,-.8,-.25]);P.armL=this.ik([S[0],S[1],S[2]],h.left,[.8,-.7,-.1]);
  return s.ko?this.crawl(s,P):P},
 // Downed: on hands and knees, the back level and the head up. Opposite hand and knee move together.
 crawl(s,P){const V=this.v,k=s.ko,S=this.SHOULDER,go=clamp(s.speed/1.2,0,1),w=Math.sin(s.phase*2.2)*go,up=Math.max(0,Math.cos(s.phase*2.2))*go,down=Math.max(0,-Math.cos(s.phase*2.2))*go,breath=Math.sin(s.t*2.4)*.02,
   C={hips:{y:.6+breath*.4,x:0,rot:[1.35,0,w*.06]},torso:[.12+breath,0,-w*.05],head:[-1.15,w*.08,0],legL:[-1.42+w*.3,0,.08],legR:[-1.42-w*.3,0,-.08],shinL:[1.45+down*.3,0,0],shinR:[1.45+up*.3,0,0]};
  for(const n in C)if(n==='hips'){P.hips.y+=(C.hips.y-P.hips.y)*k;P.hips.x=(P.hips.x||0)*(1-k);P.hips.rot=V.mix(P.hips.rot,C.hips.rot,k)}else P[n]=V.mix(P[n],C[n],k);
  // hands are placed in the chest's space, where y runs ahead along the floor and z points down
  P.left=V.mix(P.left,[.24,.46-w*.17,.55-up*.1],k);P.right=V.mix(P.right,[-.24,.46+w*.17,.55-down*.1],k);P.two=false;
  P.armR=this.ik([-S[0],S[1],S[2]],P.right,[-.6,-.6,-.4]);P.armL=this.ik([S[0],S[1],S[2]],P.left,[.6,-.6,-.4]);return P},
 // ---- walking ---- D: the part of each stride a foot spends on the ground. L: how far the body travels over it meanwhile. w: how fast the
 // cycle turns. They belong together: a planted foot moves back under the body exactly as fast as the body moves on, so it never skates.
 gait(s){const v=Math.min(s.speed,9.6),c=clamp(s.crouch,0,1),m=Math.hypot(s.moveF,s.moveS)||1,side=Math.abs(s.moveS)/m,back=clamp(-s.moveF/m,0,1),G=this.G||(this.G={});
  G.D=mix(v<5.8?mix(.6,.31,clamp((v-1.4)/4.4,0,1)):mix(.31,.24,clamp((v-5.8)/3.4,0,1)),.5,c);G.L=mix(clamp(.4+v*.105,.45,1.08),.74,c)*(1-side*.2)*(1-back*.18);G.w=Math.PI*2*v*G.D/G.L;return G},
 // Metres between two footfalls, for their sound.
 stride(a){const s=this.S1||(this.S1={moveS:0});s.speed=s.moveF=Math.hypot(a.vx,a.vz);s.crouch=a.crouch?1:0;const G=this.gait(s);return G.L/G.D/2},
 // Where a foot is in its stride: planted and carried back, heel peeling off, then swung through to land ahead.
 foot(P,s,side,G){const u0=s.phase/(Math.PI*2)-.25+G.D+(side<0?.5:0),u=u0-Math.floor(u0),m=Math.hypot(s.moveF,s.moveS)||1,dx=s.moveS/m,dz=s.moveF/m,sp=s.sprint,c=clamp(s.crouch,0,1),run=clamp((s.speed-2.2)/3.2,0,1),fwd=Math.max(0,dz),A=G.L*.42,B=A-G.L,hy=P.hips.rot[1]*.85,b=(.105-sp*.03-run*.012)*side;
  let a,h,tip;if(u<G.D){const k=u/G.D,peel=smooth((k-.62)/.38);a=A+(B-A)*k;h=peel*(.045+run*.05)*(1-c*.5);tip=peel*(.35+fwd*.45)-(1-smooth(k/.22))*.22*fwd}
  else{const k=(u-G.D)/(1-G.D),v=(B-A)/G.D*(1-G.D),k2=k*k,k3=k2*k,lift=(.07+run*(.03+fwd*.17)+sp*.16)*(1-c*.35);a=(2*k3-3*k2+1)*B+(k3-2*k2+k)*v*.4+(3*k2-2*k3)*A+(k3-k2)*v*.3;h=lift*Math.sin(Math.PI*Math.pow(k,.78))+(.045+run*.05)*(1-c*.5)*(1-smooth(k/.5));tip=(.35+fwd*.45)*(1-smooth(k/.5))-smooth((k-.6)/.4)*.22*fwd}
  a+=Math.max(0,-(s.push||0))*.16-Math.max(0,s.push||0)*.08;const up=clamp(s.grade||0,-.7,.7)*a;
  return[b*Math.cos(hy)+dx*a,h+up,-b*Math.sin(hy)+dz*a,tip,side*(.1-run*.06)]},
 // Idle, walk, jog, sprint, strafe, backpedal and crouch. Each speed has a bearing of its own: walking is upright and loose, jogging leans in and
 // works the shoulders, sprinting throws the whole upper body into it. head is where the face points in the world; pose() turns it into the neck.
 ground(s){const B=s.B||(this.calm||(this.calm=Weight.create())),run=clamp(s.speed/6,0,1.35),ph=s.phase,sn=Math.sin(ph),cs=Math.cos(ph),land=s.land,c=Math.max(s.crouch,land*.85),go=Math.max(0,s.push||0),stop=Math.max(0,-(s.push||0)),still=1-clamp(run*3,0,1),
   walk=clamp(run*2.2,0,1)*(1-clamp((run-.55)/.35,0,1)),jog=clamp((run-.5)/.4,0,1)*(1-s.sprint),sp=s.sprint,back=clamp((-s.moveF-1)/2,0,1),
   up=Math.max(0,s.grade||0),dn=Math.max(0,-(s.grade||0)),calm=1-ease(s.aim)*.7,low=c*.36+back*.055+jog*.02+sp*.035,
   amp=Math.min(run*(1-s.crouch*.3)*.85*(1-back*.32),.94-sp*.12)*(1+up*.6),swing=sn*amp,breath=Math.sin(s.t*2)*(.016+.01*still)*(1-clamp(run,0,1)*.7),shift=Math.sin(s.t*.6)*still,
   // the way you travel, in the body's own axes
   v=Math.max(s.speed,2.5),ahead=clamp(s.moveF/v,-1,1),aside=clamp(s.moveS/v,-1,1);
  // Hips turn toward the way the legs travel; the chest turns back so the aim stays true.
  let turn=0;if(s.speed>.5){const b=s.moveF<-1;turn=clamp(Math.atan2(b?-s.moveS:s.moveS,b?-s.moveF:Math.abs(s.moveF)),-.75,.75)*clamp(s.speed/3,0,1)}
  const lift=.1+sp*.55+up*.75,X=B.surge.x,Y=B.sway.x,X2=B.surge2.x,Y2=B.sway2.x,W=B.whip.x,W2=B.whip2.x,b1=B.bob.x,b2=B.bob2.x,
   // forward pitch of the pelvis, taken back out of the legs so the feet stay under you
   tip=s.crouch*.22+jog*.07+sp*.17+back*.05+land*.12+Math.max(X,0)*.21+Math.min(X,0)*.24,
   twist=sn*(walk*.21+jog*.24+sp*.36)*calm,dip=Math.cos(ph*2-.5)*(jog*.022+sp*.05)*calm,side=cs*(walk*.03+jog*.045+sp*.055),
   lean=(walk*.03+jog*.3*Math.max(.25,ahead)+sp*.52+back*.15)+c*.36+(up*.3-dn*.12)*run+land*.2;
  const Gt=this.gait(s),P={hips:{y:this.HIP-.018*still-low-walk*.03-jog*.075-sp*.1+Math.cos((ph-Math.PI*(.5-Gt.D))*2)*(walk*.012-jog*.026-sp*.034)-stop*.075-go*.045+Math.min(0,b1)*.12,x:cs*.018*clamp(run*2,0,1)+shift*.018+Y*.1+aside*jog*.02,rot:[tip+go*.09-stop*.12,turn+sn*run*.11+W*.35-.16*still,shift*.03+side-Y*.34-aside*run*.08]},
   torso:[lean+breath+Math.max(X,0)*.15-Math.min(X,0)*.16+dip-tip*.45,-turn-sn*run*.11-twist*.55+W*.5+.1*still,-shift*.03-side*1.1-Y*.09-aside*run*.09],
   // the ribs and shoulders come last, and carry on a little after the rest has stopped
   chest:[breath*.8+(Math.max(X2,0)*.14-Math.min(X2,0)*.3)*calm+land*.14+b2*.5-c*.02,-twist*.6+W2*.75,(-Y2*.2-side*.5-aside*(jog*.08+sp*.08))*calm],
   head:[c*.05-sp*.02+land*.16-b2*.5+X2*.1+back*.05-breath*.5,sn*run*.03+Math.sin(s.t*.37)*.09*still*(1-B.ready)+aside*.1*run*(1-ease(s.aim))-W*.45,-Y*.14+side*.25],
   legL:[swing*(1-stop*.7)-c*1.05-sp*.24-up*.3*run-stop*.55-go*.2-tip,0,.03+c*.08+Y*.08],legR:[-swing*(1-stop*.7)-c*1.05-sp*.24-up*.3*run-stop*.05+go*.16-tip,0,-.03-c*.08+Y*.08],
   shinL:[Math.max(0,-cs)*run*(1.25+lift)+c*1.85+.04+go*.25+back*.16+sp*(.12+.5*Math.max(0,-sn)),0,0],shinR:[Math.max(0,cs)*run*(1.25+lift)+c*1.85+.04+stop*.45+back*.16+sp*(.12+.5*Math.max(0,sn)),0,0],
   // shoulders: driven in turn at a run, thrown up by a drop, pulled in when braced
   shL:[breath*.5-land*.02+b2*.12+sp*.012+Math.max(0,sn)*sp*.012,-sn*(jog*.012+sp*.03)*-1+X2*.03],shR:[breath*.5-land*.02+b2*.12+sp*.012+Math.max(0,-sn)*sp*.012,-sn*(jog*.012+sp*.03)-s.recoil*.02+X2*.03]};
  // Standing or crouched on the spot: left foot ahead, right foot back and turned out, knees soft. It fades out with the first step.
  const plant=still*(1-Math.abs(s.air));if(s.t&&!s.own&&typeof Idle!=='undefined')Idle.add(P,s,plant*(1-B.ready)*(1-Math.min(1,s.crouch))*(1-ease(s.aim)));if(plant>.01){const Q={hips:P.hips},k=s.crouch,mix=this.v.mix;this.reach(Q,1,[.125+k*.02,0,.1+k*.11,0,.12]);this.reach(Q,-1,[-.135-k*.03,k*.05,-.1-k*.16,k*.55,-.5]);for(const n of['legL','legR','shinL','shinR'])P[n]=mix(P[n],Q[n],plant);for(const n of['footL','footR'])P[n]=Q[n].map(v=>v*plant)}
  // Under way every foot has its place on the ground, whichever way you go; the knees and hips follow from that.
  const go2=(1-still)*(1-Math.min(1,s.air));if(go2>.01){const Q={hips:P.hips},mix3=this.v.mix;this.reach(Q,1,this.foot(P,s,1,Gt));this.reach(Q,-1,this.foot(P,s,-1,Gt));for(const n of['legL','legR','shinL','shinR'])P[n]=mix3(P[n],Q[n],go2);for(const n of['footL','footR'])P[n]=mix3(P[n]||[0,0,0],Q[n],go2)}
  return P},
 // ---- keeping the eyes and the barrel where you look, whatever the back is doing ----
 mul:(a,b)=>{const o=[];for(let r=0;r<3;r++)for(let c=0;c<3;c++)o.push(a[r*3]*b[c]+a[r*3+1]*b[c+3]+a[r*3+2]*b[c+6]);return o},
 mat(x,y,z){const a=Math.cos(x),b=Math.sin(x),c=Math.cos(y),d=Math.sin(y),e=Math.cos(z),f=Math.sin(z);return[c*e,-c*f,d,a*f+b*d*e,a*e-b*d*f,-b*c,b*f-a*d*e,b*e+a*d*f,a*c]},
 euler(m){const y=Math.asin(clamp(m[2],-1,1));return Math.abs(m[2])<.9999?[Math.atan2(-m[5],m[8]),y,Math.atan2(-m[1],m[0])]:[Math.atan2(m[7],m[4]),y,0]},
 // Which way the chest faces, seen from the feet: the hips and the three bends of the back (the shares are those of View.spine).
 facing(P){const h=P.hips.rot,T=P.torso,C=P.chest||[0,0,0],m=this.mat.bind(this);return this.mul(this.mul(this.mul(m(...h),m(T[0]*.38,T[1]*.34,T[2]*.38)),m(T[0]*.32+C[0]*.45,T[1]*.33+C[1]*.45,T[2]*.32+C[2]*.45)),m(T[0]*.3+C[0]*.55,T[1]*.33+C[1]*.55,T[2]*.3+C[2]*.55))},
 // A direction in the world, as an angle inside something that faces R.
 inside(R,rot){const r=[R[0],R[3],R[6],R[1],R[4],R[7],R[2],R[5],R[8]];return this.euler(this.mul(r,this.mat(...rot)))}
};
