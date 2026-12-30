'use strict';
// The same hands in first and third person, closed round the gun, with the forearms running straight into the wrists.
const Holds={
 // WRIST is how long the forearm shape is; REACH is how far a real one goes: a little less than the upper arm.
 WRIST:.2,REACH:.258,SHORT:.222,TUCK:[.25,-1,-.1],PULL:{rifle:-.06,smg:-.02,sniper:-.04,shotgun:-.07,pickaxe:-.05},
 // Short guns are held close, on a shorter forearm with the elbow tucked under (TUCK): out at full length the arm looked stretched.
 reach(left,id){return left&&kin(id)==='smg'?this.SHORT:this.REACH},
 // Which way an elbow points: out to the side and a little down, so the forearm runs straight into the palm; further out under load (see Rig.pose).
 pole(left,e,out){if(out&&!left)return e?[-1-e[2]+e[0],-.22,-.25-e[3]]:[-1,-.22,-.25];return e?left?[.85+e[1]+e[0],-.8,-.05-e[3]]:[-.85-e[2]+e[0],-.62,-.35-e[3]]:left?[.85,-.8,-.05]:[-.85,-.62,-.35]},
 drop(v){for(const k in v.grips||(v.grips={}))v.grips[k].visible=false;for(const i of[0,1])this.empty(v,i,'relax')},
 // A hand in this player's glove; your own is the full one.
 make(v,key,h,parent){const o=new THREE.Group();View.meshes(Fast.hand(key,h,v.gripLook||(v.gripLook=View.lookOf(v.look)),v===View.actors?.[0]),o);parent.add(o);return o},
 // A hand with nothing in it sits at the end of its forearm, fingers down it, and turns with the wrist. shape: relax, flat or fist.
 empty(v,i,shape){const k=shape+(i?'R':'L'),H=v.grips,m=v.j.arms[i],h=Grip.FREE[i];let o=H['*'+k];m.fore.scale.y=1;
  if(!o){o=H['*'+k]=this.make(v,k,h,m.hand.inner);const e=i?1:-1;o.quaternion.setFromRotationMatrix(this.m.makeBasis(this.x.set(0,0,e),this.v.set(0,-1,0),this.z.set(e,0,0)));o.position.copy(this.v.set(...Grip.wrist(h)).applyQuaternion(o.quaternion)).negate();o.position.y-=this.WRIST}
  o.visible=true},
 // Which grips are in use and where, in the space of the chest. A hand on the gun turns with it; whatever the animation asks for on top
 // (reloading, pumping, working the bolt) is added as a shift. A hand letting go eases from the gun's angle into its own shape.
 solve(P,s){const V=Rig.v,{pos,rot}=P.gun,O=[0,0,0],id=s.gun||s.id,H=Grip.hold(id),out=P.hold=[],style=handling(s.gun).reload,gun=new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot));
  for(const left of[true,false]){const far=left?P.off||0:0,arm=w=>Rig.ik([left?Rig.SHOULDER[0]:-Rig.SHOULDER[0],Rig.SHOULDER[1],Rig.SHOULDER[2]],w,left&&s.own&&this.reach(1,id)<this.REACH?this.TUCK:this.pole(left,s.own?null:P.elbow,GRIPS[id]?.out),Rig.UPPER,this.reach(left,id));
   if(s.bare||far>.5){this.loose(out,left,arm(left?P.left:P.right));continue}if(left&&!P.two&&!(far<1&&s.own))continue;
   const own=left?H.L:H.R,want=left?P.left:P.right,rest=left?P.restL:P.restR,shift=V.sub(want,rest);if(!left&&P.lev)for(let i=0;i<3;i++)shift[i]+=P.lev[i];
   const off=Math.hypot(...shift),free=left?s.reloadW>0&&(style==='mag'||style==='shell')&&off>.004?ease(clamp((off-.004)/.12,0,1))||.001:0:P.rightOn>.03&&s.id!=='smg'?ease(clamp((P.rightOn-.03)/.8,0,1))||.001:0;
   if(free){const h=left?Grip.FIST:Grip.KNOB,B=Grip.basis(own),home=Rig.at(pos,rot,[0,1,2].map(i=>own.c[i]+B.x[i]*(own.r-h.r))),at=[0,1,2].map(i=>home[i]+shift[i]+(want[i]-home[i]-shift[i])*free),q=gun.clone().multiply((own.free||(own.free=Grip.turn(own,h))).clone().slerp(this.none,free)),w=this.v.set(...Grip.wrist(h)).applyQuaternion(q).toArray().map((v,i)=>v+at[i]);
    out.push({left,key:left?'fist':'knob',h,at,q,turn:0,w,arm:arm(w)});continue}
   if(left&&!s.own)for(const[i,v]of Rig.at(O,rot,[0,0,this.PULL[s.id]||0]).entries())shift[i]+=v;
   const at=V.add(pos,shift);let turn=0,w,a;for(let i=own.roll?0:2;i<3;i++){w=V.add(at,Rig.at(O,rot,Grip.wrist(own,turn)));a=arm(w);if(own.roll&&i<2)turn=Grip.follow(a.fore.map(v=>-v),rot)}
   out.push({left,key:(left?'L':'R')+(H.key||id),h:own,at,q:gun,turn,w,arm:a})}
  return P},
 // An empty hand hangs straight from its forearm, thumb up.
 loose(out,left,a){const h=Grip.FREE[left?0:1],m=this.m,y=this.v.set(...a.fore),z=this.z.set(0,1,.25).addScaledVector(y,-(y.y+y.z*.25)).normalize(),q=new THREE.Quaternion().setFromRotationMatrix(m.makeBasis(this.x.crossVectors(y,z),y,z)),o=this.x.set(...Grip.wrist(h)).applyQuaternion(q);
  out.push({left,key:left?'relaxL':'relaxR',h,at:[a.end[0]-o.x,a.end[1]-o.y,a.end[2]-o.z],q,turn:0,w:a.end,arm:a})},
 v:new THREE.Vector3(),x:new THREE.Vector3(),z:new THREE.Vector3(),m:new THREE.Matrix4(),none:new THREE.Quaternion()};
{const pose=Rig.pose;Rig.pose=function(s){const P=pose.call(this,s);return s.own||s.emote||s.st||s.bare||!(WEAPONS[s.gun]?.mag||s.id==='pickaxe')?P:Holds.solve(P,s)};
 const show=View.pose;View.pose=function(v,P,dt){const on=P.hold&&v.hand.visible!==false,H=v.grips||(v.grips={});
  if(on)for(const g of P.hold)P[g.left?'armL':'armR']=g.arm;show.call(this,v,P,dt);
  for(const k in H)H[k].visible=false;
  v.j.arms.forEach((m,i)=>{const g=on&&P.hold.find(g=>g.left===(i===0)),n=i?'R':'L';if(!g){Holds.empty(v,i,P['open'+n]?'flat':P['fist'+n]?'fist':'relax');return}
   const o=H[g.key]||(H[g.key]=Holds.make(v,g.key,g.h,v.hand.parent));
   o.visible=true;o.position.set(...g.at);o.quaternion.copy(g.q);o.children[0].rotation.z=g.turn;
   // The forearm reaches exactly to the wrist.
   const w=g.w,e=[m.fore.position.x,m.fore.position.y,m.fore.position.z],d=Rig.v.sub(w,e),l=Math.hypot(...d)||1;m.fd=d.map(q=>q/l);this.aimBone(m.fore,m.fd);m.fore.scale.y=clamp(l/Holds.WRIST,.85,1.45)})}}
