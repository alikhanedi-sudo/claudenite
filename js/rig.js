'use strict';
// Skeleton poses. Pure maths: joint rotations for a state, with the arms solved so hands stay on the weapon.
const ease=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
// 0 before a, eases to 1 at b.
const phaseOf=(p,a,b)=>ease((p-a)/(b-a));
const Rig={
 HIP:.93,THIGH:.43,SHIN:.45,UPPER:.3,FORE:.27,SHOULDER:[.245,.42,0],ARM:[.44,.42],
 v:{sub:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],add:(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],mul:(a,k)=>[a[0]*k,a[1]*k,a[2]*k],mix:(a,b,k)=>[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k],dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],
  norm:a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l]}},
 ik(shoulder,target,pole,a=this.UPPER,b=this.FORE+.04){const V=this.v;let d=V.sub(target,shoulder),l=Math.hypot(...d);const dir=V.norm(d);l=clamp(l,Math.abs(a-b)+.02,a+b-.005);
  const cosA=(a*a+l*l-b*b)/(2*a*l),h=a*Math.sqrt(Math.max(0,1-cosA*cosA));let side=V.sub(pole,V.mul(dir,V.dot(pole,dir)));side=V.norm(side);
  const elbow=V.add(V.add(shoulder,V.mul(dir,a*cosA)),V.mul(side,h)),end=V.add(shoulder,V.mul(dir,l));return{upper:V.norm(V.sub(elbow,shoulder)),fore:V.norm(V.sub(end,elbow)),elbow,end}},
 // Turn a point on the weapon into body space.
 at(pos,rot,o){const[rx,ry,rz]=rot;let[a,b,c]=o,t;t=a*Math.cos(rz)-b*Math.sin(rz);b=a*Math.sin(rz)+b*Math.cos(rz);a=t;t=a*Math.cos(ry)+c*Math.sin(ry);c=-a*Math.sin(ry)+c*Math.cos(ry);a=t;t=b*Math.cos(rx)-c*Math.sin(rx);c=b*Math.sin(rx)+c*Math.cos(rx);b=t;return this.v.add(pos,[a,b,c])},

 // How a pickaxe is held and swung, the same for every skin. view1 and body1 are the ready stance, [x, y, z, pitch, yaw, roll], in first and third person.
 // chop and swing are the diagonal chop for each, from high right to low left, as offsets from the ready stance: wound up, halfway through the hit,
 // follow-through. Every second swing is the very same one mirrored over to the other side. Between them the tool lifts towards the next wind-up,
 // so held swings run into each other.
 view1:[-.375,-.265,.64,-.6,.37,-2.8],body1:[-.13,.17,.29,-.95,.5,-3.02],
 chop:[[-.03,.12,-.05,-.5,-.35,.4],[.1,.06,.06,.3,.2,.6],[.2,-.04,.05,.85,.65,.7]],
 swing:[[-.08,.26,-.22,-.6,-.5,.4],[.06,.17,.2,.4,.1,.6],[.16,-.04,.15,1.15,.55,.7]],
 SWEEP:.95, // seconds from the first move to back at rest; the hit itself lands where the game puts it
 // When each pose is reached: hips and shoulders first, then the hands, and the tool trails behind.
 BEAT:{body:[0,.09,.17,.28,.474,1],hands:[0,.11,.195,.3,.474,1],tool:[0,.14,.225,.33,.474,1]},
 // One smooth curve through the poses, carrying on at the pose and speed the last swing left off at (see carry).
 // Gives the six numbers of the pose, then the pitch and yaw the body turns with.
 curve(name,s,from){const k=s.hit,out=[0,0,0,0,0,0,0,0];if(!(k>0))return out;
  // mirrored: across, turn and roll flip about the middle of the body, not about the ready stance (the body's own turn, j 6 and 7, has no stance)
  const q=this[name==='chop'?'view1':'body1'],pose=(i,j,left)=>{const c=j<6?j:j-3,a=this[name][i][c];return!left||c!==0&&c<4?a:j>5?-a:-2*q[c]-a-(c===5?2*Math.PI:0)},left=s.side<0;
  return out.map((_,j)=>{const T=this.BEAT[j<3?'hands':j<6?'tool':'body'],last=pose(2,j,left),v=[from?from[j]:0,pose(0,j,left),pose(1,j,left),last,last+(pose(0,j,!left)-last)*.55,0];
   const slope=i=>{if(!i)return from?from[j+8]:0;if(i>4)return 0;const a=T[i]-T[i-1],b=T[i+1]-T[i];return((v[i]-v[i-1])/a*b+(v[i+1]-v[i])/b*a)/(a+b)};
   let i=1;while(i<5&&k>T[i])i++;const h=T[i]-T[i-1],u=(k-T[i-1])/h,u2=u*u,u3=u2*u;
   return(2*u3-3*u2+1)*v[i-1]+(u3-2*u2+u)*h*slope(i-1)+(3*u2-2*u3)*v[i]+(u3-u2)*h*slope(i)})},
 // Where a swing is and how fast it is moving, for the next one to carry on from.
 carry(name,s,from){const h=.004,a=this.curve(name,s,from),b=this.curve(name,{...s,hit:Math.max(1e-4,s.hit-h)},from);return[...a,...a.map((v,i)=>(v-b[i])/h)]},

 // Weapon actions shared by both views, so a reload or a pump looks the same from outside and inside.
 // Changes pos and rot, and says where the two hands go.
 actions(s,pos,rot,h,two){const V=this.v,H=handling(s.id);
  // Holster and draw: dips down and rolls in from the side.
  if(s.down>0){const d=ease(s.down);pos[1]-=d*.34;pos[2]-=d*.06;rot[0]+=d*1.05;rot[2]+=d*(s.id==='pistol'?-.5:.35)}
  // Recoil: travel back, muzzle up, a little roll that alternates between shots.
  if(s.recoil>0){const r=s.recoil,aim=1-s.aim*.45;pos[2]-=r*H.z*(1-s.aim*.3);pos[1]+=r*H.z*.12*aim;rot[0]-=r*H.up*aim;rot[2]+=Math.sin(s.t*47)*r*H.up*.12*aim}
  if(s.toss){const k=s.toss,wind=Math.sin(Math.min(1,k/.35)*Math.PI/2),fly=phaseOf(k,.3,.55),back=phaseOf(k,.6,1);
   pos[1]+=wind*.2*(1-back);pos[2]+=(-wind*.22+fly*.5)*(1-back);rot[0]+=(-wind*.8+fly*1.9)*(1-back)}
  let magDrop=0,slide=0,magOut=0;
  const port=()=>this.at(pos,rot,[.01,-.07,.09]),belt=()=>V.add(pos,[.2,-.3,-.08]);
  if(s.reloadW>0){const w=ease(s.reloadW),p=s.reload,style=H.reload;
   if(style==='shell'){rot[0]-=.12*w;rot[2]+=.6*w;pos[1]+=.02*w;
    const feed=p<.55?V.mix(belt(),port(),ease(p/.55)):V.mix(port(),belt(),phaseOf(p,.62,1));
    pos[2]-=Math.max(0,1-Math.abs(p-.6)/.1)*.018*w;h.left=V.mix(h.left,feed,w)}
   else if(style==='rocket'){const env=Math.sin(Math.PI*clamp(p,0,1));rot[0]+=.5*env;rot[2]-=.15*env;pos[1]-=.05*env;
    const nose=this.at(pos,rot,[0,.085,.68]);let hand=p<.2?V.mix(h.left,belt(),ease(p/.2)):p<.5?V.mix(belt(),nose,phaseOf(p,.2,.5)):p<.75?nose:V.mix(nose,h.left,phaseOf(p,.75,.95));
    magOut=p>.08&&p<.45?1:0;magDrop=p>=.45?(1-phaseOf(p,.45,.7))*-.22:0;h.left=V.mix(h.left,hand,w)}
   else if(style){const env=ease(p/.16)*(1-phaseOf(p,.84,1)),small=s.id==='pistol';rot[0]-=(small?.22:.16)*env;rot[2]+=(small?.45:.6)*env;pos[1]+=(small?.03:.01)*env;
    const grab=this.at(pos,rot,small?[0,-.14,-.03]:[0,-.16,.11]),low=belt();
    const hand=p<.18?V.mix(h.left,grab,ease(p/.18)):p<.42?V.mix(grab,low,phaseOf(p,.18,.42)):p<.68?V.mix(low,grab,phaseOf(p,.42,.68)):p<.82?grab:V.mix(grab,h.left,phaseOf(p,.82,1));
    magDrop=p<.18?0:p<.34?phaseOf(p,.18,.34)*.3:p<.56?.3:(1-phaseOf(p,.56,.7))*.3;magOut=p>.34&&p<.54?1:0;
    // The new magazine gets a firm slap home.
    const slap=Math.max(0,1-Math.abs(p-.74)/.06);pos[1]+=slap*.022*env;rot[0]-=slap*.07;h.left=V.mix(h.left,hand,w)}}
  if(s.cycle>0){const k=s.cycle,pull=k<.45?ease(k/.45):1-ease((k-.45)/.55);
   if(H.cycle==='pump'){slide=-pull*.11;if(two){h.left=V.add(h.left,this.v.sub(this.at(pos,rot,[0,0,slide]),this.at(pos,rot,[0,0,0])))}rot[0]+=pull*.06;rot[2]-=pull*.1}
   else{const reach=Math.sin(Math.PI*k),bolt=this.at(pos,rot,[-.085,.07+pull*.03,-.02-pull*.12]);h.right=V.mix(h.right,bolt,ease(Math.min(1,reach*1.8)));rot[2]+=reach*.28;pos[1]-=reach*.02}}
  return{magDrop,slide,magOut}},

 // ---- first person, in the camera's own space: +z ahead, -x to the right ----
 view(s){const V=this.v,{id}=s,H=handling(id),a=ease(s.aim),free=1-a*.88,small=id==='pistol',item=id==='grenade'||s.heal,melee=id==='pickaxe';
  let pos=small?[-.14,-.14,.52]:id==='launcher'?[-.26,-.2,.62]:[-.15,-.155,.6],rot=[0,.07,0],two=true;
  if(melee){const q=this.view1,[x,y,z,p,w,r]=this.curve('chop',s,s.fromV),calm=s.hit>0?.25:1,t=s.t;
   // Low on the right, head forward and up, with a slow drift as the weight shifts from hand to hand.
   pos=[q[0]+x+Math.sin(t*.9)*.0035*calm,q[1]+y+Math.sin(t*1.35+.6)*.004*calm,q[2]+z];rot=[q[3]+p+Math.sin(t*1.35)*.012*calm,q[4]+w+Math.sin(t*.9+.4)*.014*calm,q[5]+r+Math.sin(t*.7)*.018*calm];two=true}
  else if(item){const u=ease(s.use);pos=V.mix([-.15,-.17,.52],[-.03,-.16+Math.sin(s.t*9)*.014*u,.4],u);rot=[-.5*u,.1*Math.sin(s.t*4.5)*u,0];two=u>.5}
  else{pos=V.mix(pos,[0,-s.sight,.5],a);rot=V.mix(rot,[0,0,0],a)}
  // Sprinting: long guns cross the body, the pistol points up, the pickaxe pumps.
  const run=ease(s.sprint)*(1-a);
  if(run>0){const q=this.view1,to=melee?[[q[0]+.025,q[1]-.055,q[2]-.04],[q[3]+.3,q[4]-.05,q[5]+.16]]:small?[[-.19,-.12,.46],[-.75,.1,.1]]:id==='launcher'?[[-.24,-.1,.58],[-.28,.35,.1]]:item?[[-.2,-.22,.48],[.2,0,0]]:[[-.07,-.2,.58],[.24,.75,.12]];
   pos=V.mix(pos,to[0],run*(s.reloadW?1-s.reloadW:1));rot=V.mix(rot,to[1],run*(s.reloadW?1-s.reloadW:1))}
  // Breathing when still, a figure-of-eight when moving.
  const still=(1-clamp(s.speed/3,0,1))*free*H.sway,m=clamp(s.speed/6,0,1.25)*(1-s.air)*(1-s.slide)*free*H.bob,amp=1+s.sprint*.9;
  pos[0]+=Math.sin(s.t*.85)*.005*still+Math.sin(s.phase)*.013*m*amp;pos[1]+=Math.sin(s.t*1.7)*.006*still-Math.abs(Math.cos(s.phase))*.016*m*amp+.008*m;
  rot[0]+=Math.sin(s.t*1.7+1)*.008*still;rot[1]+=Math.sin(s.t*.85)*.01*still+Math.sin(s.phase)*.02*m*s.sprint;rot[2]+=Math.sin(s.phase)*.022*m*amp;
  // The weapon trails behind the look direction and leans into a strafe.
  pos[0]+=s.swayX*free*H.sway;pos[1]+=s.swayY*free*H.sway;rot[1]+=s.swayX*1.5*free;rot[0]-=s.swayY*1.3*free;rot[2]+=(clamp(s.moveS*.012,-.07,.07)+s.swayX*1.2)*free;
  // Crouch cants the gun; landing and falling move it against the body.
  pos[1]+=s.crouch*.012*free;rot[2]-=s.crouch*.09*free;pos[0]+=s.crouch*.015*free;
  const soft=1-a*.6;pos[1]+=(-s.land*.075+clamp(-s.vy*.0055,-.045,.055)*s.air)*soft;rot[0]+=(s.land*.11+clamp(s.vy*.008,-.07,.07)*s.air)*soft;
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
  const[up,fore]=this.ARM;return{gun:{pos,rot},...act,two,left:h.left.slice(),right:h.right.slice(),restL:this.at(pos,rot,[s.fore[0]+.015,s.fore[1]-.03,s.fore[2]]),restR:this.at(pos,rot,[0,-.045,-.02]),armR:this.ik([-.3,-.42,.16],h.right,[-1,-.55,-.2],up,fore),armL:this.ik([.14,-.44,.24],h.left,[1,-.7,0],up,fore)}},

 // ---- third person ----
 gunPose(s){const V=this.v,{id}=s,a=ease(s.aim),small=id==='pistol',pitch=s.pitch;
  if(id==='pickaxe'){const q=this.body1,[x,y,z,p,w,r]=this.curve('swing',s,s.fromB);return{pos:[q[0]+x*.8,q[1]+y*.9,q[2]+z*.35],rot:[q[3]+p*1.05,q[4]+w,q[5]+r],two:true}}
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
  if(s.slide>0)lerp(P,{hips:{y:.42,rot:[-.45,0,0]},legL:[-1.15,0,.05],legR:[-.55,0,-.08],shinL:[.25,0,0],shinR:[1.5,0,0],torso:[.2,0,0],head:[.2,0,0]},s.slide);
  if(s.air>0){const up=ease(.5+s.vy*.09),flail=clamp((-s.vy-9)/10,0,1),w=Math.sin(s.t*11)*.25*flail;
   lerp(P,{hips:{y:H,rot:[0,0,0]},legL:[-.95*up-.2+w,0,.05+flail*.1],legR:[-.2*up+.12-w,0,-.05-flail*.1],shinL:[1.35*up+.25,0,0],shinR:[.75*up+.3,0,0],torso:[.16*up-.06,0,0],head:[-.08,0,0]},s.air*(1-s.slide))}
  if(s.zip>0){const w=Math.sin(s.t*2.6)*.09;lerp(P,{hips:{y:H,rot:[.1,0,w*.6]},torso:[-.05,0,-.1],head:[-.05,0,.05],legL:[-.55+w,0,.05],legR:[-.1-w,0,-.05],shinL:[1.05,0,0],shinR:[.7,0,0]},s.zip)}
  if(s.st==='dive')lerp(P,{hips:{y:H,rot:[1.35,0,0]},torso:[-.15,0,0],head:[-.9,0,0],legL:[.15,0,.2],legR:[.15,0,-.2],shinL:[.5,0,0],shinR:[.5,0,0]},1);
  else if(s.st==='glide')lerp(P,{hips:{y:H,rot:[0,0,Math.sin(s.t*1.6)*.06]},torso:[0,0,0],head:[0,0,0],legL:[-.35+Math.sin(s.t*3)*.08,0,.06],legR:[.05-Math.sin(s.t*3)*.08,0,-.06],shinL:[.6,0,0],shinR:[.35,0,0]},1);
  else{P.torso[0]-=s.pitch*.3;P.head[0]-=s.pitch*.35}
  const g=this.gunPose(s);let pos=g.pos.slice(),rot=g.rot.slice(),two=g.two&&!(s.zip>.3);
  // Carry pose at a run, with the whole upper body in step.
  const run=ease(s.sprint)*(1-ease(s.aim))*(s.reloadW?1-s.reloadW:1);
  // Whatever the back is doing (leaning, crouching, sliding), the barrel keeps pointing where you look.
  const lean=(P.torso[0]+P.hips.rot[0])*(1-run);if(g.two&&!g.blade&&!s.st)rot[0]-=lean;
  if(g.blade&&!s.st){const k=1-run,b=g.blade*k,A=ease(s.aim)*k;rot=run>.98?rot:V.mix(this.across(b,s.pitch+lean),rot,run);pos[1]+=Math.sin(s.pitch+lean)*.16;P.torso[1]-=b;P.head[1]+=b*.95;P.head[2]+=A*.2;P.head[0]+=A*.06;}
  if(run>0&&s.id!=='pickaxe'){const to=s.id==='pistol'?[[-.24,.2,.22],[-1,0,0]]:s.id==='launcher'?[[-.24,.42,.3],[-.35,.2,0]]:[[-.13,.17,.25],[.35,.75,0]];pos=V.mix(pos,to[0],run);rot=V.mix(rot,to[1],run)}
  const m=clamp(s.speed/6,0,1.25)*(1-s.air);
  pos[0]+=Math.sin(s.phase)*.02*m*(1+s.sprint);pos[1]+=Math.sin(s.t*1.8)*.006*(1-clamp(m,0,1))+Math.abs(Math.cos(s.phase))*.025*m-s.land*.05;
  if(s.st){pos=[-.3,.02,.1];rot=[1.1,0,0];two=false}
  const S=this.SHOULDER,h={right:this.at(pos,rot,[0,-.04,-.02]),left:two?this.at(pos,rot,[s.fore[0]+.015,s.fore[1]-.02,s.fore[2]]):[.3+Math.sin(s.phase)*.04*m,-.08,.06+Math.sin(s.phase)*.22*m]};
  if(s.id==='pickaxe'&&!s.st){const[p,w]=this.curve('swing',s,s.fromB).slice(6),wind=Math.max(0,-p),drive=Math.max(0,p),planted=1-clamp(s.speed/3,0,1);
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
  P.gun={pos,rot};Object.assign(P,act);P.left=h.left.slice();P.right=h.right.slice();P.two=two;P.restL=this.at(pos,rot,[s.fore[0]+.015,s.fore[1]-.02,s.fore[2]]);
  P.armR=this.ik([-S[0],S[1],S[2]],h.right,[-.7,-.8,-.25]);P.armL=this.ik([S[0],S[1],S[2]],h.left,[.8,-.7,-.1]);
  return s.ko?this.crawl(s,P):P},
 // Downed: on hands and knees, the back level and the head up. Opposite hand and knee move together.
 crawl(s,P){const V=this.v,k=s.ko,S=this.SHOULDER,go=clamp(s.speed/1.2,0,1),w=Math.sin(s.phase*2.2)*go,up=Math.max(0,Math.cos(s.phase*2.2))*go,down=Math.max(0,-Math.cos(s.phase*2.2))*go,breath=Math.sin(s.t*2.4)*.02,
   C={hips:{y:.6+breath*.4,x:0,rot:[1.35,0,w*.06]},torso:[.12+breath,0,-w*.05],head:[-1.15,w*.08,0],legL:[-1.42+w*.3,0,.08],legR:[-1.42-w*.3,0,-.08],shinL:[1.45+down*.3,0,0],shinR:[1.45+up*.3,0,0]};
  for(const n in C)if(n==='hips'){P.hips.y+=(C.hips.y-P.hips.y)*k;P.hips.x=(P.hips.x||0)*(1-k);P.hips.rot=V.mix(P.hips.rot,C.hips.rot,k)}else P[n]=V.mix(P[n],C[n],k);
  // hands are placed in the chest's space, where y runs ahead along the floor and z points down
  P.left=V.mix(P.left,[.24,.46-w*.17,.55-up*.1],k);P.right=V.mix(P.right,[-.24,.46+w*.17,.55-down*.1],k);P.two=false;
  P.armR=this.ik([-S[0],S[1],S[2]],P.right,[-.6,-.6,-.4]);P.armL=this.ik([S[0],S[1],S[2]],P.left,[.6,-.6,-.4]);return P},
 // Idle, walk, run, strafe, backpedal and crouch.
 ground(s){const run=clamp(s.speed/6,0,1.35),ph=s.phase,c=Math.max(s.crouch,s.land*.85),P=s.push||0,go=Math.max(0,P),stop=Math.max(0,-P),B=s.bank||0,still=1-clamp(run*3,0,1),up=Math.max(0,s.grade||0),dn=Math.max(0,-(s.grade||0)),amp=run*(1-s.crouch*.3)*.85*(1+up*.6),swing=Math.sin(ph)*amp,
  breath=Math.sin(s.t*2)*.014*still,shift=Math.sin(s.t*.6)*still;
  // Hips turn toward the way the legs travel; the chest turns back so the aim stays true.
  let turn=0;if(s.speed>.5){const back=s.moveF<-1;turn=clamp(Math.atan2(back?-s.moveS:s.moveS,back?-s.moveF:Math.abs(s.moveF)),-.75,.75)*clamp(s.speed/3,0,1)}
  const lift=.1+s.sprint*.45+up*.75;
  return{hips:{y:this.HIP-c*.36+Math.abs(Math.cos(ph))*run*(.045+s.sprint*.025)-run*.03-stop*.07-go*.03,x:B*.11,rot:[go*.13-stop*.17,turn+Math.sin(ph)*run*.09,shift*.025-B*.34]},
   torso:[c*.28+run*.08+s.sprint*.2+(up*.3-dn*.12)*run+breath+s.land*.2+go*.17-stop*.06,-turn-Math.sin(ph)*run*.15,-shift*.02-clamp(s.moveS*.008,-.05,.05)-B*.1],
   head:[-(c*.22+s.sprint*.2+s.land*.1+go*.24-stop*.2),Math.sin(ph)*run*.04+Math.sin(s.t*.37)*.06*still,B*.36],
   legL:[swing*(1-stop*.7)-c*1.05-s.sprint*.15-up*.3*run-stop*.55-go*.2,0,.03+c*.08+shift*.02+B*.08],legR:[-swing*(1-stop*.7)-c*1.05-s.sprint*.15-up*.3*run-stop*.05+go*.12,0,-.03-c*.08+shift*.02+B*.08],
   shinL:[Math.max(0,-Math.cos(ph))*run*(1.25+lift)+c*1.85+.04+go*.25,0,0],shinR:[Math.max(0,Math.cos(ph))*run*(1.25+lift)+c*1.85+.04+stop*.45,0,0]}}
};
