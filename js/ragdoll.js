'use strict';
// Bodies in Bomb Defusal: thirteen points joined by sticks fall, bump into walls and steps, and the character is posed to match.
// Looks only: nobody can be hit, blocked or hidden by a body.
const Ragdoll={
 LIFE:5,SINK:.6,
 // hips, shoulders, head, elbows, wrists, knees, ankles; left (+x) first
 R:[.12,.12,.13,.13,.12,.06,.06,.05,.05,.07,.07,.06,.06],
 STICKS:(()=>{const s=Rig.SHOULDER[0],t=.12+Rig.SHOULDER[1],h=(x,y)=>Math.hypot(x,y),d=h(s-.105,t),c=h(s+.105,t),L=[[0,1,.21],[2,3,s*2],[0,2,d],[1,3,d],[0,3,c],[1,2,c],[4,2,h(s,.3)],[4,3,h(s,.3)]];
  for(const i of[0,1])L.push([2+i,5+i,Rig.UPPER],[5+i,7+i,Rig.FORE],[i,9+i,Rig.THIGH],[9+i,11+i,Rig.SHIN-.07]);
  // these only push apart: the neck does not fold, knees and arms stay out of the body
  for(const[a,b,l]of[[4,0,t+.14],[4,1,t+.14],[9,10,.17],[11,12,.15],[5,6,.42],[7,8,.16],[0,11,.42],[1,12,.42],[2,9,.42],[3,10,.42],[2,7,.2],[3,8,.2],[7,1,.2],[8,0,.2],[5,0,.24],[6,1,.24]])L.push([a,b,l,true]);return L})(),
 // Whoever just died: takes over their speed, and the shot that did it pushes the part it hit.
 add(a,from,part,force=2.6){const s=Math.sin(a.yaw),c=Math.cos(a.yaw),hip=a.crouch?.56:.9,sh=hip+.12+Rig.SHOULDER[1],k=Math.sqrt(Math.max(.002,Rig.THIGH**2-((hip-.08)/2)**2)),S=Rig.SHOULDER[0];
  const at=[[.105,hip,0],[-.105,hip,0],[S,sh,0],[-S,sh,0],[0,sh+.3,.02],[S+.06,sh-.26,.13],[-S-.06,sh-.26,.1],[.08,sh-.14,.36],[-.1,sh-.16,.26],[.11,(hip+.08)/2,k],[-.12,(hip+.08)/2,k],[.12,.08,0],[-.13,.08,-.03]];
  let x=a.x-(from?.x??a.x),z=a.z-(from?.z??a.z);const d=Math.hypot(x,z)||1;x/=d;z/=d;const hit={head:[4,2,3],leg:[9,10,11,12],foot:[11,12],arm:[2,3,5]}[part]||[0,1,2,3],up=force>3?force*.8:.5,h=1/60;
  const P=at.map(([px,py,pz])=>({x:a.x+px*c+pz*s,y:a.y+py,z:a.z-px*s+pz*c}));
  // Settle the joints first, so the pose they start in holds no spring.
  for(const p of P){p.ox=p.x;p.oy=p.y;p.oz=p.z}for(let n=0;n<14;n++)this.joints(P,true);
  P.forEach((p,i)=>{const n=force*(hit.includes(i)?1:.35);p.ox=p.x-(a.vx*.8+x*n)*h;p.oy=p.y-(clamp(a.vy||0,-8,4)+up)*h;p.oz=p.z-(a.vz*.8+z*n)*h});a.rag={t:0,h,still:0,p:P}},
 step(a,dt){const g=a.rag;if(!g||g.t>this.LIFE)return;g.t+=dt;if(g.still>.4)return;const n=clamp(Math.ceil(dt*60),1,4),h=Math.min(dt,.066)/n;for(let i=0;i<n;i++)this.move(g,h)},
 move(g,h){const P=g.p,k=h/g.h,N=P.length,top=8*h;g.h=h;let fast=0,X=0,Y=0,Z=0;for(const p of P){X+=(p.x-p.ox)*k/N;Y+=(p.y-p.oy)*k/N;Z+=(p.z-p.oz)*k/N}
  // Limbs lose a little of the speed they have against the rest of the body, and nothing is ever thrown upwards by its own joints.
  Y=Math.min(Y,5*h);const calm=(v,m)=>clamp(m+(v*k-m)*.94,-top,top);
  for(const p of P){const x=calm(p.x-p.ox,X),y=calm(p.y-p.oy,Y),z=calm(p.z-p.oz,Z);fast=Math.max(fast,Math.abs(x)+Math.abs(y)+Math.abs(z));p.ox=p.x;p.oy=p.y;p.oz=p.z;p.x+=x;p.y+=y-15*h*h;p.z+=z}
  for(let n=0;n<8;n++){this.joints(P);P.forEach((p,i)=>this.floor(p,this.R[i]))}
  g.still=fast<.35*h?g.still+h:0},
 joints(P,quiet){for(const[i,j,l,min]of this.STICKS){const a=P[i],b=P[j],x=b.x-a.x,y=b.y-a.y,z=b.z-a.z,d=Math.hypot(x,y,z)||1e-4;if(min&&d>=l)continue;const f=(d-l)/d*.5;this.shift(a,x*f,y*f,z*f,min||quiet);this.shift(b,-x*f,-y*f,-z*f,min||quiet)}
   // Knees only bend one way: never behind the line from hip to ankle.
   const F=this.axes(P).f;for(const i of[0,1]){const H=P[i],K=P[9+i],A=P[11+i],b=(K.x-(H.x+A.x)/2)*F.x+(K.y-(H.y+A.y)/2)*F.y+(K.z-(H.z+A.z)/2)*F.z;if(b<.02){const m=(.02-b)*.5;this.shift(K,F.x*m,F.y*m,F.z*m,true);this.shift(A,-F.x*m,-F.y*m,-F.z*m,true)}}},
 // Moving a point also gives it speed, unless its last place moves along.
 shift(p,x,y,z,quiet){p.x+=x;p.y+=y;p.z+=z;if(quiet){p.ox+=x;p.oy+=y;p.oz+=z}},
 floor(p,r){const walls=(x,z)=>World.blocker(x,p.y,z,.05,.03,r);
  if(walls(p.x,p.z)&&!walls(p.ox,p.oz)){const x=!walls(p.x,p.oz),z=!x&&!walls(p.ox,p.z);if(!x)p.x=p.ox;if(!z)p.z=p.oz}
  const y=World.ground(p.x,p.oy-r,p.z,.12,.02)+r;if(p.y<y){p.y=y;if(p.oy<y-.02||p.oy>y)p.oy=y;p.ox+=(p.x-p.ox)*.12;p.oz+=(p.z-p.oz)*.12}},
 // Which way the chest faces: right to left, hips to shoulders, and out of the front.
 axes(P){const V=this.V||(this.V={x:new THREE.Vector3(),y:new THREE.Vector3(),f:new THREE.Vector3(),h:new THREE.Vector3(),m:new THREE.Matrix4()}),[a,b,c,d]=P;
  V.h.set((a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2);V.y.set((c.x+d.x)/2,(c.y+d.y)/2,(c.z+d.z)/2).sub(V.h).normalize();V.x.set(a.x-b.x+c.x-d.x,a.y-b.y+c.y-d.y,a.z-b.z+c.z-d.z);V.f.crossVectors(V.x,V.y).normalize();V.x.crossVectors(V.y,V.f);return V},
 // Put the character on the points. Called by View for everyone who is down for good.
 show(view,v,a,near,dt){const g=a.rag,V=this.axes(g.p),q=v.o.quaternion,back=this.back||(this.back=new THREE.Quaternion()),hip=Rig.HIP-.02;q.setFromRotationMatrix(V.m.makeBasis(V.x,V.y,V.f));v.o.position.copy(V.h);v.o.position.y-=Math.max(0,g.t-this.LIFE+this.SINK)*.8;back.copy(q).invert();
  v.root.rotation.set(0,0,0);v.far.rotation.set(0,0,0);v.root.position.set(0,-hip,0);v.far.position.set(0,-hip,0);v.far.scale.y=1;v.hand.visible=v.flash.visible=v.chute.visible=false;view.ownHead(v,false);v.j.head.visible=true;for(const m of v.j.arms)m.upper.visible=m.fore.visible=true;if(!near)return;
  const to=(i,j)=>{const A=g.p[i],B=g.p[j];return new THREE.Vector3(B.x-A.x,B.y-A.y,B.z-A.z).normalize().applyQuaternion(back)},H=g.p[4],n=new THREE.Vector3(H.x,H.y,H.z).sub(V.h).applyQuaternion(back);n.y-=.12+Rig.SHOULDER[1];
  const P={hips:{y:Rig.HIP,rot:[0,0,0]},torso:[0,0,0],head:[clamp(Math.atan2(n.z,n.y),-.7,.7),0,clamp(-Math.atan2(n.x,n.y),-.6,.6)],gun:{pos:[0,0,0],rot:[0,0,0]},magOut:0,magDrop:0,slide:0},e=new THREE.Euler();
  for(const i of[0,1]){const s=i?'R':'L',up=to(2+i,5+i),fore=to(5+i,7+i),w=(i?-1:1)*Rig.SHOULDER[0];P['arm'+s]={upper:up.toArray(),fore:fore.toArray(),elbow:[w+up.x*Rig.UPPER,Rig.SHOULDER[1]+up.y*Rig.UPPER,up.z*Rig.UPPER]};P['open'+s]=true;
   // The thigh points at the knee and turns so that the shin can reach the ankle by bending alone.
   const y=to(i,9+i).negate(),sh=to(9+i,11+i),bend=Math.acos(clamp(-sh.dot(y),-1,1)),z=sh.addScaledVector(y,-sh.dot(y)).negate();if(z.lengthSq()<.004)z.set(0,0,1).addScaledVector(y,-y.z);z.normalize();
   e.setFromRotationMatrix(V.m.makeBasis(new THREE.Vector3().crossVectors(y,z),y,z));P['leg'+s]=[e.x,e.y,e.z];P['shin'+s]=[bend,0,0];P['foot'+s]=[.35,0,0]}
  view.pose(v,P,g.t<.12?dt:0);if(v.lids)v.lids.visible=true}};
