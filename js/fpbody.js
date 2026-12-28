'use strict';
// First person with a body. Your arms start at your own shoulders, and the body under the camera is the same one everybody else sees.
const Body={
 extra:[[0,0,0],[0,0,0]],UP:.33,FORE:.31,sh:{L:[.24,-.2,-.1],R:[-.24,-.2,-.1]},down:0,pitch:0,lean:0,back:0,sink:0,
 // How far you are looking down: 0 at the horizon, 1 at your feet.
 look(p){return smooth((-p-.3)/.85)},
 // Where the shoulders are as the camera sees them. Body space first (feet at 0, z ahead), then turned with the view.
 place(v,a,P,eyeY){this.swing=null;for(const q of this.extra)q.fill(0);const p=clamp(G.pitch+(a.kick||0),-1.3,1.3),d=this.look(p),lean=.1+.3*d,hip=P.hips.y+.1,L=.42,y=hip+Math.cos(lean)*L,back=.09+.15*d;
  // Crouched, the camera is lower than a real back can fold, so the body sinks with it.
  this.sink=Math.min(0,eyeY-.19-y);this.lean=lean;this.back=back;this.down=d;this.pitch=p;const c=Math.cos(p),s=Math.sin(p),Y=y+this.sink-eyeY,Z=-back-Math.sin(lean)*L;
  for(const[n,e]of[['L',1],['R',-1]])this.sh[n]=[e*.235,Y*c-Z*s,Y*s+Z*c]},
 // Straight down as the camera sees it, so elbows hang whichever way you look.
 pole(e){const c=Math.cos(this.pitch),s=Math.sin(this.pitch),y=-1,z=-.25;return[e*.62,y*c-z*s,y*s+z*c]},
 // Posed from the hand, as shooters do it: the forearm runs down and out to a bent elbow, so it is never a straight pole
 // and never points at the eye. Looking down blends to a real shoulder-to-hand solve, so the arms meet the body.
 solve(left,w){const V=Rig.v,e=left?1:-1,U=this.UP,F=this.FORE,sw=this.swing,p=sw?.[0]||0,turn=sw?.[1]||0;
  // The swing moves the elbow: out and up on the wind-up, in and down through the blow.
  let elbow=V.add(w,V.mul(V.norm([e*(.6+Math.max(0,-p)*.35)+turn*.2,-.66+Math.max(0,-p)*.2-Math.max(0,p)*.15,-.45]),F));elbow=V.add(elbow,this.extra[left?0:1]);let S=V.add(elbow,V.mul(V.norm([e*.25,-.8,-.55]),U));
  const k=this.down;if(k>0){const R=this.sh[left?'L':'R'],d=V.sub(w,R),l=Math.hypot(...d),most=(U+F)*.96,at=l>most?V.add(R,V.mul(d,Math.min(.13,l-most)/l)):R,q=Rig.ik(at,w,this.pole(e),U,F);elbow=V.mix(elbow,q.elbow,k);S=V.mix(S,at,k)}
  return{S,e:elbow}},
 arm(view,arm,left,w){const{S,e}=this.solve(left,w),V=Rig.v,a=V.sub(e,w),b=V.sub(S,e),la=Math.hypot(...a)||1,lb=Math.hypot(...b)||1;arm.sleeve.position.set(...w);view.aimBone(arm.sleeve,V.mul(a,1/la));arm.sleeve.scale.y=la/this.FORE;
  arm.upper.visible=arm.sleeve.visible;arm.upper.position.set(...e);view.aimBone(arm.upper,V.mul(b,1/lb));arm.upper.scale.y=lb/this.UP},
 // The part from the elbow to the shoulder, along -y like the forearm.
 shape(L,left){const g=new Geo(),c=L.color;g.ball('cloth',c,0,0,0,.0515,.05,.0505,{rows:7,seg:22});g.loft('cloth',c,[[-.35,.03,.03],[-.335,.062,.062],[-.29,.0735,.071],[-.2,.0665,.0645],[-.1,.058,.0565],[-.02,.0515,.0505],[.012,.045,.045]],{seg:22,sub:2,folds:[.05,40,left?2:5]});g.loft('cloth',L.trim,[[-.075,.0585,.057],[-.068,.0605,.059],[-.02,.055,.054],[-.013,.0525,.0515]],{seg:22});return g}
};
// The forearm now ends in an elbow instead of running off the screen.
Grip.sleeve=function(look,left){const g=new Geo(),{color,trim}=look;
 g.loft('matte',shade(look.glove,.85),[[-.075,.0325,.0305],[-.034,.03,.028],[-.012,.0282,.0258],[.012,.0258,.0232]],{seg:22});g.loft('cloth',trim,[[-.076,.037,.035],[-.072,.0392,.0372],[-.052,.0388,.0366],[-.048,.036,.0338]],{seg:22});
 g.loft('cloth',color,[[-.318,.046,.0455],[-.29,.0505,.0495],[-.23,.0525,.051],[-.16,.049,.0475],[-.11,.0435,.042],[-.066,.038,.036]],{seg:22,sub:2,folds:[.05,46,left?1:3]});if(look.accent)g.loft('cloth',look.accent,[[-.178,.0512,.0495],[-.156,.0498,.0482]],{seg:22,cap:false});g.rbox('matte',shade(color,1.16),left?.028:-.028,-.21,.04,.045,.066,.012,.005);
 if(left){g.loft('matte','#14161a',[[-.03,.0318,.0298],[-.014,.0311,.0291]],{seg:22,sq:2.4});g.rbox('metal','#3a4048',.0,-.022,.0338,.031,.031,.011,.005);g.rbox('glass','#6fe0c8',0,-.022,.0398,.023,.023,.003,.002)}return g};
{const vm=View.viewModel;View.viewModel=function(look){const had=this.vm,m=vm.call(this,look);if(m!==had||!m.arms[0].upper)m.arms.forEach((arm,i)=>{const g=new THREE.Group();m.root.add(g);this.meshes(this.shapes('up'+(i===0)+m.tag,()=>Kit.level(false,()=>Body.shape(m.L,i===0))),g,false);arm.upper=g});return m};
 // Closer to the chest than before: an arm is only so long.
 const near={rifle:-.075,shotgun:-.085,sniper:-.06,smg:-.03,pistol:-.02,pickaxe:-.13,launcher:-.1};
 const view=Rig.view;Rig.view=function(s){Body.swing=s.id==='pickaxe'&&s.hit>0?this.curve('chop',s,s.fromV).slice(6):null;const P=view.call(this,s),k=(near[s.id]||0)*(1-ease(s.aim));if(k){P.gun.pos=[P.gun.pos[0],P.gun.pos[1],P.gun.pos[2]+k];for(const n of['left','right','restL','restR'])if(P[n])P[n]=[P[n][0],P[n][1],P[n][2]+k]}return P};
 View.toElbow=(left,w)=>{const{e}=Body.solve(left,w),d=Rig.v.sub(e,w);return Rig.v.norm(d)};
 const fp=View.firstPerson;View.firstPerson=function(v,a,dt,aspect){const m=fp.call(this,v,a,dt,aspect);
  // The arms and the body share one lens when you look down, so they meet at the shoulder.
  const f=62+(this.cam.fov-62)*Math.max(Body.down,.25)+SAVE.vmFov*(1-ease(v.anim.aim));
  // Your own placement of the arms and gun; aiming goes back to the sights.
  const off=.008*(1-ease(v.anim.aim));m.root.position.set(SAVE.vmX*off,SAVE.vmY*off,-SAVE.vmZ*off);if(Math.abs(m.cam.fov-f)>.05){m.cam.fov=f;m.cam.updateProjectionMatrix()}return m}}
