'use strict';
// Third person: the same hands you see in first person, closed round the gun, with the forearms running straight into the wrists.
const Holds={
 // WRIST is how long the forearm shape is; REACH is how far a real one goes: a little less than the upper arm.
 WRIST:.2,REACH:.258,PULL:{rifle:-.06,smg:-.02,sniper:-.04,shotgun:-.07,pickaxe:-.05},
 drop(v){for(const k in v.grips||{})v.grips[k].visible=false;for(const m of v.j.arms){m.hand.visible=true;m.fore.scale.y=1}},
 // Which grips are in use and where, in the space of the chest.
 solve(P,s){const{pos,rot}=P.gun,H=Grip.hold(s.gun||s.id),S=Rig.SHOULDER,out=[],style=handling(s.gun).reload,arm=(h,at,left,turn)=>{const w=Rig.v.add(at,Rig.at([0,0,0],rot,Grip.wrist(h,turn)));return Rig.ik([left?S[0]:-S[0],S[1],S[2]],w,left?[.5,-1,-.05]:[-.6,-.95,-.3],Rig.UPPER,this.REACH)};
  const put=(left,key,h,at)=>{let turn=0,a=arm(h,at,left,0);if(h.roll)for(let i=0;i<2;i++){turn=Grip.follow(a.fore.map(v=>-v),rot);a=arm(h,at,left,turn)}out.push({left,key,h,at,turn,arm:a})};
  const knob=P.rightOn>.55&&s.id!=='smg';put(false,knob?'knob':'R'+(s.gun||s.id),knob?Grip.KNOB:H.R,knob?P.right:P.lev?Rig.v.add(pos,P.lev):pos);
  if(P.two){const off=Math.hypot(...[0,1,2].map(q=>P.left[q]-P.restL[q])),fist=s.reloadW>0&&(style==='mag'||style==='shell')&&off>.04,slide=P.slide||0,d=Rig.v.sub(Rig.at([0,0,0],rot,[0,0,(this.PULL[s.id]||0)]),[0,0,0]);
   if(fist)put(true,'fist',Grip.FIST,P.left);else put(true,'L'+(s.gun||s.id),H.L,Rig.v.add(pos,[0,1,2].map(q=>P.left[q]-P.restL[q]+d[q])))}
  P.hold=out;return P}};
{const pose=Rig.pose;Rig.pose=function(s){const P=pose.call(this,s);return s.emote||s.st||s.bare||!(WEAPONS[s.gun]?.mag||s.id==='pickaxe')?P:Holds.solve(P,s)};
 const show=View.pose;View.pose=function(v,P,dt){const on=P.hold&&v.hand.visible!==false,H=v.grips||(v.grips={});
  if(on)for(const g of P.hold)P[g.left?'armL':'armR']=g.arm;show.call(this,v,P,dt);
  for(const k in H)H[k].visible=false;const me=v===this.actors?.[0];
  v.j.arms.forEach((m,i)=>{const g=on&&P.hold.find(g=>g.left===(i===0));m.hand.visible=!g;if(!g){m.fore.scale.y=1;return}
   let o=H[g.key];if(!o){const L=v.gripLook||(v.gripLook=this.lookOf(v.look));o=H[g.key]=new THREE.Group();this.meshes(Fast.hand(g.key,g.h,L,me),o);v.hand.parent.add(o)}
   o.visible=v.hand.visible!==false;o.position.set(...g.at);o.rotation.set(...P.gun.rot);o.children[0].rotation.z=g.turn;
   // The forearm reaches exactly to the wrist.
   const w=Rig.v.add(g.at,Rig.at([0,0,0],P.gun.rot,Grip.wrist(g.h,g.turn))),e=[m.fore.position.x,m.fore.position.y,m.fore.position.z],d=Rig.v.sub(w,e),l=Math.hypot(...d)||1;m.fd=d.map(q=>q/l);this.aimBone(m.fore,m.fd);m.fore.scale.y=clamp(l/Holds.WRIST,.85,1.45)})}}
