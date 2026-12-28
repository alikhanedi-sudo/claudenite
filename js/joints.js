'use strict';
// A finer skeleton. The body used to be one block with stiff wrists and ankles; now the back bends in three places,
// and the neck, shoulders, wrists, fingers and ankles all move. Poses made for the old skeleton still work unchanged.
const Joints={
 WAIST:.12,CHEST:.24,WRIST:-.19,ANKLE:-.36,
 // Remember where each modelled shape starts, so a body part can be taken apart shape by shape.
 watch(){for(const f of['rbox','loft','rod','ball','prism']){const old=Geo.prototype[f];Geo.prototype[f]=function(s,...a){const B=this.bucket(s);(B.m||(B.m=[])).push(B.p.length);return old.call(this,s,...a)}}},
 // sort(shape) names the piece a shape belongs to, or gives a function that sorts its triangles one by one.
 split(geo,sort){const out={},put=(name,s,B,i)=>{const G=out[name]||(out[name]=new Geo()),b=G.bucket(s);for(const k of['p','n','c'])for(let q=0;q<9;q++)b[k].push(B[k][i+q]);for(let q=0;q<6;q++)b.u.push(B.u[i/3*2+q])};
  for(const[s,B]of Object.entries(geo.g)){const m=[...new Set([0,...(B.m||[]),B.p.length])].sort((a,b)=>a-b);for(let k=0;k<m.length-1;k++){const a=m[k],b=m[k+1];if(b<=a)continue;const lo=[9,9,9],hi=[-9,-9,-9];for(let i=a;i<b;i++){const q=(i-a)%3;if(B.p[i]<lo[q])lo[q]=B.p[i];if(B.p[i]>hi[q])hi[q]=B.p[i]}
   const to=sort({s,lo,hi,x:(lo[0]+hi[0])/2,y:(lo[1]+hi[1])/2,z:(lo[2]+hi[2])/2});for(let i=a;i<b;i+=9){if(typeof to==='string'){put(to,s,B,i);continue}for(const n of to((B.p[i+1]+B.p[i+4]+B.p[i+7])/3))put(n,s,B,i)}}}return out},
 pieces(J,look){const o=OUTFITS[look.outfit]||{},glove=o.glove||'#282b31',P={hips:J.hips,lids:J.lids||new Geo()};
  P.torso=J.torso;
  const h=this.split(J.head,p=>p.s==='skin'&&p.hi[1]<.065&&p.hi[1]-p.lo[1]>.05?'neck':'head');P.neck=h.neck||new Geo();P.head=h.head;
  for(const[side,n]of[[-1,'R'],[1,'L']]){P['arm'+n]=J['arm'+n];
   const f=this.split(J['fore'+n],p=>p.y>-.203?'fore':p.y<-.263||Math.abs(p.x)>.036&&p.y<-.225&&p.hi[0]-p.lo[0]<.05?'grip':'hand');P['fore'+n]=f.fore||new Geo();P['hand'+n]=f.hand||new Geo();P['grip'+n]=f.grip||new Geo();P['hand'+n].ball('leather',glove,0,-.198,0,.0365,.024,.0325,{rows:6,seg:12});
   // The same hand, opened: straight fingers and a thumb held out.
   const g=P['open'+n]=new Geo();for(let i=0;i<4;i++){const x=-.029+i*.0193,l=[.061,.074,.071,.055][side<0?i:3-i],e=x*1.5;g.tube('leather',shade(glove,1.04),[[x,-.262,-.002],[x+(e-x)*.4,-.268-l*.42,.004],[x+(e-x)*.75,-.268-l*.76,.0055],[e,-.268-l,.002]],[[.0108,.0112],[.0106,.0104],[.0096,.0094],[.0066,.0066]],{seg:8,out:[0,0,1]})}
   g.tube('leather',shade(glove,1.04),[[-side*.033,-.213,.011],[-side*.057,-.237,.018],[-side*.0755,-.262,.0225],[-side*.0865,-.283,.0235]],[[.0165,.0165],[.0138,.0135],[.0118,.0115],[.0078,.0078]],{seg:8,out:[0,0,1]});
   P['leg'+n]=J['leg'+n];P['shin'+n]=J['shin'+n]}
  return P},
 // Everything matt shares one material, tiny buckles and studs included, so more joints do not mean more work for the phone.
 geometry(geo){const by={};for(const[s,B]of Object.entries(geo.g)){if(!B.p.length)continue;const k=s==='glass'||s==='shell'||s==='metal'&&B.p.length>9*260?s:'matte',d=by[k]||(by[k]={p:[],n:[],c:[]}),c=Art.shade(B,false);for(const v of B.p)d.p.push(v);for(const v of B.n)d.n.push(v);for(const v of c)d.c.push(v)}
  return Object.entries(by).map(([k,d])=>{return[k,Fast.geometry(d.p,d.n,d.c)]})}};
Joints.watch();
View.body=function(color,skin,hair,style,outfit){const key='c'+[color,skin,hair,style,outfit].join();let j=this.cache.get(key);if(!j){const look={color,skin,hair,style,outfit},P=Joints.pieces(Models.character(look),look);j=Bend.body(P);this.cache.set(key,j)}return j};
View.fighter=function(a){const n=this.made++,kit=OUTFITS[a.outfit]||{},look={color:kit.color||'#'+a.color.toString(16).padStart(6,'0'),skin:Models.SKINS[n%5],hair:Models.HAIR[(n*3)%5],style:n%4,outfit:a.outfit&&a.outfit!=='ranger'?a.outfit:''},J=this.body(look.color,look.skin,look.hair,look.style,look.outfit);
 const group=(parent,x=0,y=0,z=0)=>{const g=new THREE.Group();g.position.set(x,y,z);parent.add(g);return g},joint=(name,parent,x,y,z)=>{const g=group(parent,x,y,z);if(J[name])this.meshes(J[name],g);return g},
  // A joint that turns about height y while its shape keeps the coordinates of the part it was cut from.
  hinge=(name,parent,y)=>{const g=group(parent,0,y,0),inner=group(g,0,-y,0);if(J[name])this.meshes(J[name],inner);g.inner=inner;return g};
 const o=new THREE.Group();this.scene.add(o);const root=group(o),hips=joint('hips',root,0,Rig.HIP,0),torso=joint('waist',hips,0,.1,0),mid=hinge('mid',torso,Joints.WAIST),chest=hinge('chest',mid.inner,Joints.CHEST),up=chest.inner,neck=joint('neck',up,0,.52,0),head=group(neck,0,.045,0);const skull=group(head,0,-.045,0);this.meshes(J.head,skull);const lids=J.lids&&J.lids.length?this.meshes(J.lids,skull):null;if(lids)lids.visible=false;
 const j={hips,torso,mid,chest,neck,head,skull,arms:[],legs:[]};
 for(const[s,x]of[['L',.105],['R',-.105]]){const leg=joint('leg'+s,hips,x,-.02,0),shin=joint('shin'+s,leg,0,-Rig.THIGH,0);j.legs.push({leg,shin,foot:hinge('foot'+s,shin,Joints.ANKLE)})}
 for(const[s,x]of[['L',1],['R',-1]]){const upper=joint('arm'+s,up,x*Rig.SHOULDER[0],Rig.SHOULDER[1],0),fore=joint('fore'+s,up),hand=hinge('hand'+s,fore,Joints.WRIST),grip=this.meshes(J['grip'+s],hand.inner),open=this.meshes(J['open'+s],hand.inner);open.visible=false;j.arms.push({upper,fore,hand,grip,open,...(()=>{return{cap:group(up)}})()})}
 // the bending skin, its skeleton, and the helpers that turn half way
 const half={arms:[0,1].map(()=>[group(up),group(up)]),legs:j.legs.map((l,i)=>[group(hips,i?-.105:.105,-.02,0),group(l.leg,0,-Rig.THIGH,0)])},loose=Cloth.bones(j,J.loose),skel=Bend.skeleton(j,half,loose),sleeves=[Bend.mesh(J.arms,skel)];root.add(sleeves[0],Bend.mesh(J.trunk,skel));if(J.crest)skull.add(Bend.mesh(J.crest,skel));
 const hand=group(up),far=this.meshes(this.shapes('d'+look.color+look.skin,()=>Models.distant(look)),o,false);far.visible=false;
 const chute=group(o);for(const x of[-1,1]){const w=this.part('box',this.flat(a.color),x*.95,3.1,0,1.9,.07,1.1,chute);w.rotation.z=-x*.25;const l=this.part('box',this.flat(0x23262b),x*.55,2.25,0,.03,1.9,.03,chute);l.rotation.z=-x*.45}
 const flash=this.part('ball',this.glow(0xffd27a),0,0,0,.07,.07,.14,hand);flash.castShadow=false;
 return{o,n,root,j,half,loose,sleeves,lids,wink:1+Math.random()*3,hand,far,chute,flash,look,key:'',gun:null,fall:0,posed:false,anim:Anim.create(Math.random()*6)}};
View.pose=function(v,P,dt){const j=v.j,k=v.posed&&dt?1-Math.exp(-28*dt):1;v.posed=true;if(v.lids&&dt){v.wink-=dt;if(v.wink<-.13)v.wink=1.8+Math.random()*3.6;v.lids.visible=v.wink<0}const O=[0,0,0],T=P.torso,C=P.chest||O,N=P.head;
 const turn=(o,x,y,z)=>{const r=o.rotation;r.set(r.x+(x-r.x)*k,r.y+(y-r.y)*k,r.z+(z-r.z)*k)},hp=j.hips.position,hr=P.hips.rot;
 hp.y+=(P.hips.y-hp.y)*k;hp.x+=((P.hips.x||0)-hp.x)*k;hp.z+=((P.hips.z||0)-hp.z)*k;turn(j.hips,hr[0],hr[1],hr[2]);
 // One bend of the back is shared by three joints, so it curves instead of folding.
 turn(j.torso,T[0]*.38,T[1]*.34,T[2]*.38);turn(j.mid,T[0]*.32+C[0]*.45,T[1]*.33+C[1]*.45,T[2]*.32+C[2]*.45);turn(j.chest,T[0]*.3+C[0]*.55,T[1]*.33+C[1]*.55,T[2]*.3+C[2]*.55);turn(j.neck,N[0]*.42,N[1]*.4,N[2]*.45);turn(j.head,N[0]*.58,N[1]*.6,N[2]*.55);
 for(let i=0;i<2;i++){const l=j.legs[i],A=P[i?'legR':'legL'],B=P[i?'shinR':'shinL'],F=P[i?'footR':'footL'];turn(l.leg,A[0],A[1],A[2]);turn(l.shin,B[0],B[1],B[2]);
  // Soles stay flat on the ground unless a pose says otherwise; in the air the toes point.
  const tip=hr[0]+A[0]+B[0],flat=hr[0]>1?.55:clamp(-tip*.82,-.62,.7);turn(l.foot,flat+(F?F[0]:0),F?F[1]:0,clamp(-(A[2]+hr[2])*.8,-.35,.35)+(F?F[2]||0:0))}
 for(let i=0;i<2;i++){const m=j.arms[i],s=P[i?'armR':'armL'],side=i?-1:1,S=Rig.SHOULDER,e=s.elbow,sh=P[i?'shR':'shL']||O,H=P[i?'handR':'handL']||O;
  // Shoulders rise and roll with the arm.
  const lift=Math.max(0,s.upper[1]+.35)*.042+sh[0],fwd=clamp(s.upper[2],-.8,1)*.022+sh[1],x=side*(S[0]-Math.max(0,s.upper[1])*.022),y=S[1]+lift,z=S[2]+fwd,c=m.cap.position;c.x+=(x-side*S[0]-c.x)*k;c.y+=(lift-c.y)*k;c.z+=(fwd-c.z)*k;m.upper.position.set(side*S[0]+c.x,S[1]+c.y,S[2]+c.z);
  const dx=e[0]-m.upper.position.x,dy=e[1]-m.upper.position.y,dz=e[2]-m.upper.position.z,d=Math.hypot(dx,dy,dz)||1;m.ud=[dx/d,dy/d,dz/d];m.fd=s.fore;this.aimBone(m.upper,m.ud);m.upper.scale.y=clamp(d/Rig.UPPER,.8,1.2);this.aimBone(m.fore,s.fore);m.fore.position.set(e[0],e[1],e[2]);turn(m.hand,H[0],H[1],H[2]);const wide=!!(i?P.openR:P.openL);m.open.visible=wide;m.grip.visible=!wide}
 v.hand.position.set(...P.gun.pos);v.hand.rotation.set(...P.gun.rot);if(v.gun)this.moveMag(v.gun,P)};
// ---- legs that reach for a spot on the floor ---- target: [x, height, z, toe pitch, toe turn], in front of the character
Rig.reach=function(P,side,f){const n=side<0?'R':'L',A=this.THIGH,B=this.SHIN,[rx,ry,rz]=P.hips.rot,un=Joints.unturn([f[0]-(P.hips.x||0),f[1]+.035-P.hips.y,f[2]-(P.hips.z||0)],rx,ry,rz),d=[un[0]-side*.105,un[1]+.02,un[2]],l=clamp(Math.hypot(...d),.3,A+B-.004),q=Math.hypot(...d)||1,alpha=Math.acos(clamp((A*A+l*l-B*B)/(2*A*l),-1,1)),beta=Math.acos(clamp((B*B+l*l-A*A)/(2*B*l),-1,1));
 P['leg'+n]=[Math.atan2(-d[2],-d[1])-alpha,0,Math.asin(clamp(d[0]/q,-.95,.95))];P['shin'+n]=[alpha+beta,0,0];P['foot'+n]=[f[3]||0,f[4]??side*.16,0]};
Joints.unturn=(p,rx,ry,rz)=>{let[a,b,c]=p,t,C=Math.cos(rx),S=Math.sin(rx);t=b*C+c*S;c=c*C-b*S;b=t;C=Math.cos(ry);S=Math.sin(ry);t=a*C-c*S;c=c*C+a*S;a=t;C=Math.cos(rz);S=Math.sin(rz);t=a*C+b*S;b=b*C-a*S;return[t,b,c]};
// ---- the emotes, animated from the ground up ----
Rig.emotePose=function(s){const t=s.et||0,S=this.SHOULDER,H=this.HIP,sin=Math.sin,cos=Math.cos,id=s.emote,TAU=Math.PI*2;
 const P={hips:{y:H-.02,x:0,z:0,rot:[0,0,0]},torso:[0,0,0],chest:[0,0,0],head:[0,0,0],legL:[0,0,.04],legR:[0,0,-.04],shinL:[0,0,0],shinR:[0,0,0],handL:[0,0,0],handR:[0,0,0],shL:[0,0],shR:[0,0],gun:{pos:[0,0,0],rot:[0,0,0]},magOut:0,magDrop:0,slide:0};
 let R=[-.32,-.08,.03],L=[.32,-.08,.03],pr=[-1,-.6,-.4],pl=[1,-.6,-.4],fl=[.125,0,.02],fr=[-.125,0,-.01]; // hands: right is -x
 if(id==='wave'){const b=sin(t*4),w=sin(t*8.5),lag=sin(t*8.5-.95);P.hips={y:H-.035+b*.008,x:.035,z:0,rot:[0,.1,.06]};P.torso=[-.02,.03,-.1];P.chest=[-.05+b*.02,.1,-.07+w*.02];P.head=[-.05,-.06,.13+b*.05];
  R=[-.43+w*.085,.73-Math.abs(w)*.02,.13];pr=[-1,-.15,-.25];P.handR=[-.1,0,-lag*.55];P.openR=true;P.shR=[.03,0];L=[.285,.03,.05+b*.006];pl=[1,.05,-.75];P.handL=[.5,0,.5];fl=[.12,0,-.02];fr=[-.2,0,.09,0,-.42]}
 else if(id==='cheer'){const p=(t/.86)%1,down=phaseOf(p,0,.24)*(1-phaseOf(p,.24,.36)),air=clamp((p-.32)/.44,0,1),h=air>0&&air<1?4*air*(1-air):0,land=phaseOf(p,.76,.84)*(1-phaseOf(p,.84,1)),up=phaseOf(p,.22,.42)*(1-phaseOf(p,.8,1)),c=down+land*.8;
  P.hips={y:H-.03-c*.17+h*.27,x:0,z:-c*.05,rot:[c*.32-h*.1,sin(t*3.6)*.12,0]};P.torso=[c*.34-up*.12,0,0];P.chest=[c*.18-up*.3,0,sin(t*7.3)*.05];P.head=[-c*.35-up*.22,0,sin(t*7.3)*.06];
  const q=.02+up*.76,sway=sin(t*7.3)*.06*up;R=[-.33-up*.02+sway,q+h*.05,.2-up*.06];L=[.33+up*.02+sway,q+h*.05,.2-up*.06];pr=[-1,-.3,-.2-c];pl=[1,-.3,-.2-c];P.handR=[-.35*up+c*.4,0,.18];P.handL=[-.35*up+c*.4,0,-.18];P.shL=P.shR=[up*.045-c*.01,0];
  fl=[.15,h*.24,-h*.2,h*.75+up*.0,.2];fr=[-.15,h*.27,-h*.06,h*.75,-.2]}
 else if(id==='groove'){const w=t*4.9,a=sin(w),d=sin(w-.55),e=sin(w-1.15),b=Math.abs(cos(w)),n=.5-.5*cos(w*2);
  // The move starts in the hips and travels up: hips, ribs, shoulders, head.
  P.hips={y:H-.07-n*.035,x:a*.085,z:cos(w*2)*.012,rot:[.04,a*.16,-a*.13]};P.torso=[.05,-d*.2,d*.2];P.chest=[-.05+n*.12,-d*.26,d*.14];P.head=[-.06+(.5-.5*cos(w*2-.7))*.2,e*.2,-e*.12];P.shL=[Math.max(0,d)*.05,d*.03];P.shR=[Math.max(0,-d)*.05,-d*.03];
  R=[-.34-d*.1,.14-d*.2,.27+a*.07];L=[.34-d*.1,.14+d*.2,.27-a*.07];pr=[-1,-.5,-.55];pl=[1,-.5,-.55];P.handR=[.15-e*.5,0,-.2-e*.25];P.handL=[.15+e*.5,0,.2-e*.25];
  const step=k=>Math.max(0,k);fl=[.15+step(-a)*-.05,step(-cos(w+.5))*step(-a)*.12,.03,step(-a)*.5,.24];fr=[-.15+step(a)*.05,step(cos(w+.5))*step(a)*.12,-.02,step(a)*.5,-.24]}
 else if(id==='jacks'){const p=(t/.62)%2,k=p<1?ease(p):1-ease(p-1),q=p%1,h=4*clamp(q/.82,0,1)*(1-clamp(q/.82,0,1)),soft=1-phaseOf(q,0,.16)+phaseOf(q,.84,1),lag=p<1?ease(p-.12):1-ease(p-1.12);
  P.hips={y:H-.03-k*.045-soft*.055+h*.13,x:0,z:0,rot:[soft*.08,0,0]};P.torso=[soft*.07-k*.05,0,0];P.chest=[-.14*k+soft*.05,0,0];P.head=[-.12*k+soft*.1,0,0];P.shL=P.shR=[k*.05,0];
  R=[-.33-sin(k*Math.PI)*.3-k*-.16,-.04+k*.93,.05];L=[.33+sin(k*Math.PI)*.3+k*-.16,-.04+k*.93,.05];pr=[-1,.15-k*.5,-.25];pl=[1,.15-k*.5,-.25];P.handR=[0,0,(lag-k)*1.5+.12];P.handL=[0,0,(k-lag)*1.5-.12];P.openL=P.openR=k>.28;
  fl=[.12+k*.27,h*.085,0,h*.5,.12+k*.2];fr=[-.12-k*.27,h*.085,0,h*.5,-.12-k*.2]}
 else if(id==='robot'){const T=t*2.6,i=Math.floor(T),u=T-i,snap=1-Math.exp(-u*13)*cos(u*30),tick=Math.exp(-u*9)*sin(u*44)*.035;
  // Each beat snaps to a pose, overshoots a touch, then holds dead still.
  const K=[[.42,.5,.3,.34,-.5,.45,0,1,0],[-.36,.02,.62,.4,.45,.2,.12,0,1],[.08,.55,.55,.44,0,-.3,-.1,1,1],[-.42,.24,.02,.36,-.2,-.55,.07,0,0],[.3,-.02,.5,.4,.55,.0,-.12,0,1],[0,.4,.18,.42,-.45,.35,0,1,0]],A=K[((i-1)%6+6)%6],B=K[i%6],g=n=>A[n]+(B[n]-A[n])*snap;
  P.hips={y:H-.03-(i%2)*.035*snap,x:g(6)*.45,z:0,rot:[0,g(0)*-.25,-g(6)*.5]};P.torso=[.02,g(0)*.45,g(6)*.4];P.chest=[tick,g(0)*.65+tick,g(6)*.5];P.head=[tick*2+(i%3===1?.16*snap:0),g(4)+tick*2,(i%4===2?.2:0)*snap];P.shL=[B[7]?.045*snap:0,0];P.shR=[B[8]?.045*snap:0,0];
  R=[-.36,g(1),g(3)-.04];L=[.36,g(2),g(3)-.04];pr=[-1,.1,-.15];pl=[1,.1,-.15];P.handR=[g(5)*1.3+tick*6,0,0];P.handL=[-g(5)*1.3+tick*6,0,0];P.openR=!!B[7];P.openL=!!B[8];fl=[.15,0,.02,0,.14];fr=[-.15,0,-.02,0,-.14]}
 else{const w=t*6.4,turnAt=w%TAU,b=sin(w*2),big=.5+.5*sin(t*1.3),spot=Math.sin(turnAt)*.5;
  // A real turn: up on one foot, the other knee drawn in, head whipping round to the front.
  P.hips={y:H+.015+b*.018,x:.03,z:0,rot:[0,w,.05]};P.torso=[-.03,.12,-.07];P.chest=[-.1,.16+sin(w)*.06,-.05+b*.02];P.head=[-.08,-spot,.06];R=[-.62+big*.34,.36+big*.44,.12+big*.02];L=[.62-big*.34,.36+big*.44,.12+big*.02];pr=[-1,-.2,-.5];pl=[1,-.2,-.5];P.handR=[-.2,0,-.35-b*.18];P.handL=[-.2,0,.35-b*.18];P.openL=P.openR=true;P.shL=P.shR=[big*.03,0];
  P.legL=[.02,0,-.05];P.shinL=[.05,0,0];P.footL=[.38+b*.06,.1,0];P.legR=[-.62-b*.04,-.5,-.34];P.shinR=[1.42+b*.05,0,0];P.footR=[.85,0,0];fl=fr=null}
 if(fl){this.reach(P,1,fl);this.reach(P,-1,fr)}
 P.armR=this.ik([-S[0],S[1]+P.shR[0],S[2]+P.shR[1]],R,pr);P.armL=this.ik([S[0],S[1]+P.shL[0],S[2]+P.shL[1]],L,pl);return P};
