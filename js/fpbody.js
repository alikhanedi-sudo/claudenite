'use strict';
// First person is your own character, seen from its own eyes: the same skeleton, skin and clothes everybody else sees, in the same world.
// Rig.view says where the gun belongs in front of the eyes. The body is then built up to it: the back and chest turn, lean and breathe,
// the hips hang below them, the legs reach for the floor, and each arm is solved from its real shoulder to its place on the gun.
const Body={
 extra:[[0,0,0],[0,0,0]], // how far each elbow is pushed by recoil and running (viewmotion.js)
 yaw:0,pitch:0,at:-9,chest:0,hip:0,tuck:0,off:0,
 M:null,wrap:a=>Math.atan2(Math.sin(a),Math.cos(a)),
 // How far you are looking down: 0 at the horizon, 1 at your feet.
 look:p=>smooth((-p-.2)/.85),
 // How far the left shoulder is turned toward the target. Pistols are held square on.
 BLADE:{rifle:.5,smg:.24,shotgun:.5,sniper:.52,launcher:.3},
 // Everything the pose places in front of the eyes, moved with the gun when the gun itself is turned and shifted.
 carry(P,pos,rot){const V=Rig.v,g=P.gun;for(const n of['left','right','restL','restR'])if(P[n])P[n]=Rig.at(pos,rot,Joints.unturn(V.sub(P[n],g.pos),...g.rot));P.gun={pos,rot}},
 // Up against a wall there is no room for a long gun: it is drawn in and the muzzle dips, unless you are aiming.
 wall(P,u,aim,dt){let want=0;if(u&&u.muzzle>.1){const cam=View.cam.position,p=View.tmp.set(...Rig.at(P.gun.pos,P.gun.rot,[0,u.bore,u.muzzle+.1])).applyMatrix4(this.M.eye),l=p.distanceTo(cam);p.sub(cam).divideScalar(l);want=Math.max(0,l-World.ray(cam.x,cam.y,cam.z,p.x,p.y,p.z,l).t)}
  this.tuck=Anim.damp(this.tuck,want,want>this.tuck?26:11,dt);if(this.tuck<.004)return;
  const back=Math.min(this.tuck,.09),dip=Math.acos(clamp(1-(this.tuck-back)*(1-aim)/Math.max(.2,u?.muzzle||.5),.35,1)),{pos,rot}=P.gun;this.carry(P,[pos[0],pos[1]-dip*.03,pos[2]-back],[rot[0]+dip,rot[1]+dip*.35,rot[2]])},
 // Where the chest is, seen from the feet.
 spine(v){const m=this.M,j=v.j;m.up.identity();for(const o of[j.hips,j.torso,j.mid,j.mid.inner,j.chest,j.chest.inner]){o.updateMatrix();m.up.multiply(o.matrix)}return m.up},
 // The ankle of a leg as posed, so that it can stay there when the hips move.
 ankle(P,side){const V=Rig.v,n=side<0?'R':'L',O=[0,0,0],h=P.hips;return V.add([h.x||0,h.y-.035,h.z||0],Rig.at(O,h.rot,V.add([side*.105,-.02,0],Rig.at(O,P['leg'+n],V.add([0,-Rig.THIGH,0],Rig.at(O,P['shin'+n],[0,-Rig.SHIN,0]))))))},
 pose(v,s,dt){const m=this.M||(this.M={eye:new THREE.Matrix4(),up:new THREE.Matrix4(),body:new THREE.Matrix4(),in:new THREE.Matrix4(),e:new THREE.Euler()}),V=Rig.v,cam=View.cam,u=v.gun?.userData,o=v.o,S=Rig.SHOULDER,item=s.gun||s.id,kind=kin(item);
  // ---- looking round ---- the chest follows the eyes a moment later, and the hips after that
  const on=s.t-this.at<.5&&s.t>=this.at,turn=on?this.wrap(G.yaw-this.yaw):0,tip=on?G.pitch-this.pitch:0,T=Math.max(dt,.001);this.yaw=G.yaw;this.pitch=G.pitch;this.at=s.t;
  this.chest=clamp(Anim.damp((on?this.chest:0)+turn,0,15,dt),-.3,.3);this.hip=clamp(Anim.damp((on?this.hip:0)+turn,0,8,dt),-.55,.55);s.turnX=turn/T;s.turnY=tip/T;s.own=true;
  const P=Rig.pose(s),E=s.bare?Bare.view(s,P):Rig.view(s);// The gun points where the bullets go, not where the eyes do: under automatic fire it climbs and sways through the spray pattern.
  cam.updateMatrixWorld();m.eye.makeRotationFromEuler(m.e.set(-clamp(G.pitch+Recoil.gunUp,-1.3,1.3),G.yaw+Recoil.gunSide,0,'YXZ')).setPosition(cam.position);this.wall(E,u,s.bare?1:ease(s.aim),dt);
  // ---- the upper body ----
  const p=clamp(Math.asin(clamp(-cam.matrixWorld.elements[9],-1,1)),-1.3,1.3),d=this.look(p),up=Math.max(0,p),a=ease(s.aim),load=s.reloadW?ease(s.reloadW):0,ph=s.phase,go=clamp(s.speed/6,0,1.2)*(1-s.air)*(1-s.slide),run=ease(s.sprint)*go*(1-a),R=Motion.s,sw=s.id==='pickaxe'?Rig.curve('view',s,s.fromV).slice(6):[0,0],breath=Math.sin(s.t*1.7)*(1-clamp(go,0,1)),
   blade=E.two?(this.BLADE[kind]||0)*(1-run*.55)*(1-load*.35)*(1-d*.35):0,h=P.hips.rot,
   lean=.07+run*.13+s.crouch*.12*(1-d)+s.land*.13+s.slide*.1-up*.62-d*.3+breath*.008+sw[0]*.13-R.back.x*1.3-R.up.x*.12,yaw=-blade-this.chest+sw[1]*.3+Math.sin(ph)*(.035*go+.09*run)+R.side.x*.6,roll=clamp(-s.moveS*.008,-.05,.05)+Math.sin(ph)*.02*go+R.roll.x*.4;
  const feet=[this.ankle(P,1),this.ankle(P,-1)];h[0]*=.5;h[1]=h[1]*.6-this.hip;h[2]*=.6;P.torso=[lean-h[0],yaw-h[1],roll-h[2]];P.chest=[0,0,0];P.own=true;View.spine(v,P,1);
  // The shoulders hang below and behind the eyes. Looking up the whole back leans with the view; looking down the chin goes out over the chest.
  const C=m.body.copy(this.spine(v)),c=Math.cos(up*.62),q=Math.sin(up*.62),sy=-.205-.03*d-.04*up-Math.abs(Math.sin(ph))*.008*go+breath*.003,sz=-.095-.125*d-.05*up,X=C.elements;o.updateMatrix();m.in.copy(o.matrix).invert().multiply(m.eye);const A=m.in.elements;
  const want=[A[12],A[13]+sy*c+sz*q,A[14]+sz*c-sy*q],mid=[X[4]*S[1]+X[12],X[5]*S[1]+X[13],X[6]*S[1]+X[14]],move=V.sub(want,mid);
  // ---- the hands ---- out of reach, the shoulders lean in a little, and past that the gun comes closer: an arm never grows
  const H=Grip.hold(item);if(!s.bare){const k=this.off=Anim.damp(this.off,E.two||s.reloadW>0?0:1,12,dt);E.off=k;if(!E.two)E.left=V.mix(E.restL,E.left,k)}
  const from=move.slice(),wrist=[[E.left,E.restL,H.L],[E.right,E.restR,H.R]].map(([w,r,h])=>{const b=s.bare?w:V.add(Rig.at(E.gun.pos,E.gun.rot,Grip.wrist(h)),V.sub(w,r));return View.tmp.set(...b).applyMatrix4(m.in).toArray()}),pull=[0,0,0],
   over=(most,k,to)=>{for(let n=0;n<3;n++)for(const i of[0,1]){if(i===0&&E.off>.5)continue;const e=i?-S[0]:S[0],D=[0,1,2].map(r=>wrist[i][r]+pull[r]-X[r]*e-mid[r]-move[r]),l=Math.hypot(...D);if(l>most)for(let r=0;r<3;r++)to[r]+=D[r]/l*(l-most)*k}},reach=Rig.UPPER+Holds.reach(1,item);
  over(reach*.95,.8,move);const push=V.sub(move,from),far=Math.hypot(...push),ok=Math.min(1,.055/(far||1));for(let r=0;r<3;r++)move[r]=from[r]+push[r]*ok;move[1]=Math.min(move[1],from[1]+.012);
  over(reach*1.02,-.8,pull);if(pull.some(v=>v)){const b=View.tmp.set(...pull),l=b.length();b.transformDirection(m.up.copy(m.in).invert()).multiplyScalar(l);const by=b.toArray();E.gun.pos=V.add(E.gun.pos,by);for(const n of['left','right','restL','restR'])if(E[n])E[n]=V.add(E[n],by)}
  P.hips.x=(P.hips.x||0)+move[0];P.hips.y+=move[1];P.hips.z=(P.hips.z||0)+move[2];X[12]+=move[0];X[13]+=move[1];X[14]+=move[2];
  // Feet stay where they were: only the knees and hips give.
  feet.forEach((f,i)=>{const n=i?'footR':'footL',roll=P[n];Rig.reach(P,i?-1:1,f);if(roll)P[n]=roll});
  // ---- from the eyes' space into the chest's ----
  m.in.premultiply(m.up.copy(C).invert());const into=w=>View.tmp.set(...w).applyMatrix4(m.in).toArray(),away=w=>View.tmp.set(...w).transformDirection(m.in).toArray();
  const g=E.gun;m.up.makeRotationFromEuler(m.e.set(...g.rot,'XYZ')).premultiply(m.in);m.e.setFromRotationMatrix(m.up,'XYZ');
  if(!s.bare){Object.assign(P,E);if(E.lev)P.lev=V.mul(away(E.lev),Math.hypot(...E.lev));P.restL=into(E.restL);P.restR=into(E.restR)}
  P.gun={pos:into(g.pos),rot:[m.e.x,m.e.y,m.e.z]};P.left=into(E.left);P.right=into(E.right);P.openL=P.openR=false;Holds.solve(P,s);
  // Recoil and running push the elbows, which swing round the line from shoulder to wrist, so no bone changes length.
  for(const w of P.hold){const sh=[w.left?S[0]:-S[0],S[1],S[2]];w.arm=Rig.ik(sh,w.w,V.sub(V.add(w.arm.elbow,V.mul(this.extra[w.left?0:1],2)),sh),Rig.UPPER,Holds.reach(w.left,item))}
  View.pose(v,P,dt)}
};
{// Closer to the chest than the drawing of the pose itself: an arm is only so long.
 const near={rifle:-.075,shotgun:-.085,sniper:-.055,smg:-.03,pistol:-.11,launcher:-.14},
  // At the hip a pistol sits out to the right where its side shows, and a scoped gun lower so the glass does not fill the view.
  place=s=>WEAPONS[s.gun]?.scope?[0,-.035,.03]:s.id==='pistol'?[-.055,.012,0]:[0,0,0];
 const view=Rig.view;Rig.view=function(s){const P=view.call(this,s),hip=1-ease(s.aim),k=(near[s.id]||0)*(1-ease(s.aim)*.6),off=.008*hip,q=place(s),d=[q[0]*hip-SAVE.vmX*off,q[1]*hip+SAVE.vmY*off,k+q[2]*hip+SAVE.vmZ*off];
  P.gun.pos=this.v.add(P.gun.pos,d);for(const n of['left','right','restL','restR'])P[n]=this.v.add(P[n],d);return P};
 // Your own head is not drawn, but it still throws a shadow.
 View.ownHead=function(v,fp){if(!!v.ghost===fp)return;v.ghost=fp;const g=skin=>this.mats['ghost'+skin]||(this.mats['ghost'+skin]=new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false,skinning:skin}));v.j.neck.traverse(m=>{if(m.isMesh){if(fp){m.userData.worn=m.material;m.material=g(!!m.isSkinnedMesh)}else m.material=m.userData.worn}})}}
