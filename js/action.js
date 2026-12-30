'use strict';
// Moving gun parts, hand-carried magazines and the bolt: one timeline shared by first and third person, and by the sounds.
// Magazine reload, 0 to 1: .12 hand on the magazine, .3 it is out, .54 the new one is in, .68 to .9 the action is racked.
const ACTION={
 grab:{pistol:[0,-.128,-.038],smg:[0,-.12,.125],rifle:[0,-.125,.158],sniper:[0,-.062,.126]},
 knob:{sniper:[-.068,.0285,-.043],rifle:[-.046,.083,.082],smg:[.038,.106,.222]},
 // the height each bolt turns about
 pivot:{sniper:.074,heavysniper:.08},
 pull:(k,a,b,c,d)=>k<=a||k>=d?0:k<b?ease((k-a)/(b-a)):k<c?1:1-Math.pow((k-c)/(d-c),2),
 // Where a point on the bolt ends up once the bolt is turned and drawn back.
 at(id,lift,back,travel){const[x,y,z]=this.knob[id];if(kin(id)!=='sniper')return[x,y,z-back*travel];const c=Math.cos(-lift),s=Math.sin(-lift),p=this.pivot[id]??this.pivot.sniper,h=y-p;return[x*c-h*s,p+x*s+h*c,z-back*travel]},
 // Looking the weapon over: [seconds, x, y, z, pitch, yaw, roll] away from how it is held. One side, then the other, then back.
 look:{gun:[[0,0,0,0,0,0,0],[.55,.09,.07,.04,-.12,.95,.12],[1.7,.08,.08,.04,-.2,.8,-.2],[2.35,.16,.05,-.02,-.22,-1.05,-.45],[3.5,.17,.07,-.02,-.3,-.9,-.15],[4.1,0,0,0,0,0,0]],
  pistol:[[0,0,0,0,0,0,0],[.45,.03,.04,-.06,-.2,1.1,.15],[1.4,.03,.05,-.06,-.35,.9,-.3],[1.95,.07,.04,-.06,-.2,-1.05,-.35],[2.9,.07,.05,-.06,-.35,-.85,.1],[3.4,0,0,0,0,0,0]],
  knife:[[0,0,0,0,0,0,0],[.45,.08,.07,.02,-.3,0,1.2],[1.4,.08,.08,.02,-.4,.15,1.5],[1.9,.08,.08,.02,-.35,-.1,-1.3],[2.8,.08,.09,.02,-.45,.1,-1.6],[3.3,0,0,0,0,0,0]]},
 lookOf:id=>ACTION.look[id==='pickaxe'?'knife':id==='pistol'?'pistol':'gun'],
 // charging handles that stay forward while the gun fires
 still:{m4:1,uzi:1},
 travel:{pistol:.036,smg:.055,rifle:.07,sniper:.088}};
Rig.actions=function(s,pos,rot,h,two){const V=this.v,H=handling(s.id),id=s.id,at=o=>this.at(pos,rot,o);
 if(s.down>0){const d=ease(s.down),far=s.sprung?.8:1;pos[1]-=d*.34*far;pos[2]-=d*.06;rot[0]+=d*1.05*far;rot[2]+=d*(id==='pistol'?-.5:.35)}
 if(s.recoil>0&&!s.sprung){const r=s.recoil,aim=1-s.aim*.45;pos[2]-=r*H.z*(1-s.aim*.3);pos[1]+=r*H.z*.12*aim;rot[0]-=r*H.up*aim;rot[2]+=Math.sin(s.t*47)*r*H.up*.12*aim}
 if(s.look>.002){const K=ACTION.lookOf(id),T=K.map(k=>k[0]),to=i=>this.flow(T,n=>K[n][i+1],s.lookT)*s.look;for(let i=0;i<3;i++){pos[i]+=to(i);rot[i]+=to(i+3)}}
 if(s.toss){const k=s.toss,wind=Math.sin(Math.min(1,k/.35)*Math.PI/2),fly=phaseOf(k,.3,.55),back=phaseOf(k,.6,1);pos[1]+=wind*.2*(1-back);pos[2]+=(-wind*.22+fly*.5)*(1-back);rot[0]+=(-wind*.8+fly*1.9)*(1-back)}
 let magDrop=0,slide=0,magOut=0,back=0,lift=0,rightOn=0,carry=0,lev=null;const belt=()=>V.add(pos,[.2,-.32,-.08]);
 // Pistol slides and rifle bolts jump with each shot.
 if(ACTION.travel[id]&&id!=='sniper'&&!ACTION.still[s.gun])back=clamp(s.recoil*1.5-.25,0,1);
 if(s.reloadW>0){const w=ease(s.reloadW),p=s.reload,style=H.reload;
  if(style==='shell'){rot[0]-=.12*w;rot[2]+=.6*w;pos[1]+=.02*w;const port=at(ACTION.port[s.gun]||[.03,-.075,.075]),feed=p<.55?V.mix(belt(),port,ease(p/.55)):V.mix(port,s.last?h.left:belt(),phaseOf(p,.62,s.last?.84:1));pos[2]-=Math.max(0,1-Math.abs(p-.6)/.1)*.018*w;h.left=V.mix(h.left,feed,w)}
  else if(style==='rocket'){const env=Math.sin(Math.PI*clamp(p,0,1));rot[0]+=.5*env;rot[2]-=.15*env;pos[1]-=.05*env;const nose=at([0,.085,.68]),hand=p<.2?V.mix(h.left,belt(),ease(p/.2)):p<.5?V.mix(belt(),nose,phaseOf(p,.2,.5)):p<.75?nose:V.mix(nose,h.left,phaseOf(p,.75,.95));magOut=p>.08&&p<.45?1:0;magDrop=p>=.45?(1-phaseOf(p,.45,.7))*-.22:0;h.left=V.mix(h.left,hand,w)}
  else if(style){const env=ease(p/.13)*(1-phaseOf(p,.88,1)),small=id==='pistol',rack=phaseOf(p,.6,.68)*(1-phaseOf(p,.9,.97));
   rot[0]-=(small?.22:.16)*env;rot[2]+=(small?.45:.6)*env*(1-rack*(id==='smg'?.4:1.15));pos[1]+=(small?.03:.01)*env;
   const g=at(ACTION.grab[s.gun]||ACTION.grab[id]),down=V.sub(at([0,-1,0]),pos),low=belt(),slip=k=>V.add(g,V.mul(down,k)),hand=p<.12?V.mix(h.left,g,ease(p/.12)):p<.2?slip(phaseOf(p,.12,.2)*.09):p<.31?V.mix(slip(.09),low,phaseOf(p,.2,.31)):p<.47?V.mix(low,slip(.07),phaseOf(p,.31,.47)):p<.55?slip(.07*(1-phaseOf(p,.47,.55))):p<.6?g:V.mix(g,h.left,phaseOf(p,.6,.7));
   carry=p>.12&&p<.55?1:0;magDrop=p<.12?0:p<.31?phaseOf(p,.12,.31)*.32:p<.55?(1-phaseOf(p,.35,.55))*.32:0;magOut=p>.27&&p<.36?1:0;const slap=Math.max(0,1-Math.abs(p-.57)/.05);pos[1]+=slap*.02*env;rot[0]-=slap*.06;h.left=V.mix(h.left,hand,w);
   // Rack it: the bolt for the sniper and rifle, the lever for the SMG, the slide for the pistol.
   if(small)back=Math.max(back,p>.04&&p<.74?ease((p-.04)/.05):0);
   else{back=Math.max(back,ACTION.pull(p,id==='sniper'?.74:.71,.79,.81,.86));if(id==='sniper')lift=phaseOf(p,.7,.745)*(1-phaseOf(p,.855,.9));const k=at(ACTION.at(s.gun||id,lift*1.05,back,ACTION.travel[id])),on=phaseOf(p,.61,.7)*(1-phaseOf(p,.88,.96));if(id==='smg')h.left=V.mix(h.left,k,on);else{rightOn=on;h.right=V.mix(h.right,k,on)}}}}
 if(s.cycle>0){const k=s.cycle;
  if(H.cycle==='pump'){const pull=ACTION.pull(k,.08,.4,.5,.82);back=pull;slide=-pull*.11;if(two)h.left=V.add(h.left,V.sub(at([0,0,slide]),at([0,0,0])));rot[0]+=pull*.06;rot[2]-=pull*.1}
  else if(H.cycle==='lever'){const pull=ACTION.pull(k,.04,.4,.47,.84);back=pull;const m=pull*(1-ease(s.aim)*.65);rot[0]-=m*.2;rot[2]+=m*.42;pos[1]+=m*.075;const d=Lever.hand(pull);lev=V.sub(at(d),at([0,0,0]))}
  // Up, back, a beat while the case flies out, then snapped forward and locked.
  else{lift=phaseOf(k,.16,.27)*(1-phaseOf(k,.72,.8));back=ACTION.pull(k,.27,.44,.54,.7);const on=phaseOf(k,0,.16)*(1-phaseOf(k,.82,1)),snap=Math.max(0,1-Math.abs(k-.71)/.07),yank=Math.max(0,1-Math.abs(k-.44)/.09);rot[2]+=on*.3;rot[0]-=on*.05+yank*.05-snap*.05;pos[1]-=on*.015;pos[2]+=snap*.018-yank*.022;rightOn=on;h.right=V.mix(h.right,at(ACTION.at(s.gun||id,lift*1.05,back,ACTION.travel.sniper)),on)}}
 return{magDrop,slide,magOut,back,lift:lift*1.05,rightOn,carry,lev}};
// ---- guns with a separate moving action ----
{View.weaponInfo=function(id,r,far){const key='w'+(far?'far':'')+id+(RARITY[r]||RARITY[0]).c;let w=this.cache.get(key+'i');if(!w){const src=Kit.level(far||SAVE.potato,()=>Models.weapon(id,(RARITY[r]||RARITY[0]).c)),make=(k,g)=>{let c=this.cache.get(key+k);if(!c){c=g?Joints.geometry(g):[];this.cache.set(key+k,c)}return c};
  w={muzzle:src.muzzle,fore:src.fore,sight:src.sight,travel:src.travel||0,pivot:src.pivot||0,back:[src.body,src.mag].flatMap(g=>Object.values(g.g)).reduce((m,B)=>{for(let i=2;i<B.p.length;i+=3)m=Math.min(m,B.p[i]);return m},0),body:make('b',src.body),mag:make('m',src.mag),act:make('a',src.act),spin:src.spin?make('s',src.spin):null,axis:src.axis||0};this.cache.set(key+'i',w)}return w};
 View.gun=function(id,r,shadow,far){const w=this.weaponInfo(id,r,far),g=new THREE.Group();this.meshes(w.body,g,shadow);const act=new THREE.Group(),inner=this.meshes(w.act,act,shadow);act.position.y=w.pivot;inner.position.y=-w.pivot;g.add(act);g.userData={mag:this.meshes(w.mag,g,shadow),act,travel:w.travel,pivot:w.pivot,bore:this.BORE[id]||0,muzzle:w.muzzle,fore:w.fore,sight:w.sight,back:w.back};return g};
 View.moveMag=function(gun,P){const u=gun.userData;u.mag.visible=!P.magOut&&!(P.magDrop>.03);u.mag.position.set(0,-P.magDrop,P.slide||0);if(u.act){u.act.position.set(0,u.pivot,-(P.back||0)*u.travel);u.act.rotation.set(0,0,-(P.lift||0))}}}
// The scope comes off your eye while you work the bolt or reload, so you see it happen.
const Scope={on(a){if(!(G.aim&&a===G.me&&spec(a)?.scope))return false;const n=View.actors[0]?.anim;return!(a.reload||n&&(kin(n.item?.id)==='sniper'||WEAPONS[n.item?.id]?.lever)&&n.cycle>.02&&n.cycle<.97)}};
