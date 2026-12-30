'use strict';
// Loose things sway: coats, jacket hems, sleeves, trouser legs, packs, pouches, cords, capes, scarves, hair and tails hang on springs of their own and answer to how the wearer moves.
// Looks only: what can be hit never changes. The models mark their loose parts with Geo.mark; Bend skins them to the bones made here.
const Cloth={
 // A bone: where it turns, measured in the part it hangs from. run/fall/side/turn: how far moving that way pushes it. x: how far it may
 // swing [forward, back]. k: stiffness. A bone after the first hangs from the one before it when chain is set.
 KINDS:{
  // wavy: capes and hair, which keep swinging a little longer and flutter more than the rest
  cape:{wavy:true,from:'chest',at:[0,.1,0],chain:true,bones:[{p:[0,.45,-.19],run:.038,fall:.05,side:.03,turn:.045,x:[-.04,1.2],k:95},{p:[0,.2,-.215],run:.02,fall:.02,side:.02,turn:.03,x:[-.2,.6],k:70},{p:[0,-.07,-.245],run:.016,fall:.02,side:.02,turn:.03,x:[-.25,.6],k:55}]},
  // the loose end of a scarf, down the front: the chest is in the way, so it lifts forward
  scarf:{from:'chest',at:[0,.1,0],chain:true,bones:[{p:[0,.44,.15],run:.012,fall:-.09,side:.05,turn:.06,x:[-.9,.02],k:80,flap:.2},{p:[0,.34,.19],run:.012,fall:-.09,side:.04,turn:.06,x:[-.9,.05],k:55,flap:.3}]},
  coat:{from:'hips',at:[0,0,0],bones:[{p:[0,.05,-.12],run:.042,fall:.05,side:.02,turn:.03,x:[-.03,1],k:85},{p:[.13,.05,.05],run:.012,fall:0,side:.015,turn:.02,x:[-.45,.05],k:85,out:1},{p:[-.13,.05,.05],run:.012,fall:0,side:.015,turn:.02,x:[-.45,.05],k:85,out:-1}]},
  tail:{from:'hips',at:[0,0,0],chain:true,bones:[{p:[0,.01,-.13],run:.012,fall:.05,side:0,turn:0,x:[-.3,.8],k:90,twist:.07,wag:.2},{p:[.03,-.085,-.29],run:.012,fall:.05,side:0,turn:0,x:[-.4,.8],k:60,twist:.09,wag:.3}]},
  plume:{wavy:true,from:'skull',at:[0,.62,0],crest:true,bones:[{p:[0,.345,0],run:-.045,fall:-.04,side:-.05,turn:0,x:[-.6,.35],k:130,twist:.05}]},
  pony:{wavy:true,from:'skull',at:[0,.62,0],crest:true,bones:[{p:[0,.25,-.15],run:.06,fall:.07,side:.05,turn:.07,x:[-.05,1.3],k:85}]},
  // The small things: a weight hangs at `tip` from every bone on a spring of its own and lags behind however that part of the body is flung
  // about. k: stiffness, max: how far it may stray (metres), out: the side the body is not on, on: the part of the figure it is cut from.
  locks:{wavy:true,from:'skull',at:[0,.62,0],crest:true,bones:[{p:[0,.22,-.02],tip:[0,-.15,-.03],k:60,max:.03}]},
  veil:{from:'skull',at:[0,.62,0],crest:true,bones:[{p:[0,.13,.09],run:.008,fall:-.03,side:.025,turn:.035,x:[-.4,.01],k:70,flap:.17}]},
  hem:{from:'hips',at:[0,0,0],on:'hips',bones:[{p:[0,.09,-.13],tip:[0,-.16,-.01],k:75,max:.05,out:[0,0,-1]},{p:[.13,.09,.05],tip:[0,-.16,0],k:75,max:.042,out:[.6,0,.8]},{p:[-.13,.09,.05],tip:[0,-.16,0],k:75,max:.042,out:[-.6,0,.8]}]},
  pack:{from:'chest',at:[0,.1,0],on:'torso',bones:[{p:[0,.44,-.14],tip:[0,-.24,-.08],k:130,max:.028,out:[0,0,-1]}]},
  cord:{from:'chest',at:[0,.1,0],on:'torso',bones:[{p:[0,.48,.11],tip:[0,-.16,.02],k:45,max:.05,out:[0,0,1]}]},
  sleeveL:{from:'foreL',at:'fore',on:'fore',bones:[{p:[0,-.02,0],tip:[0,-.14,0],k:110,max:.011}]},
  sleeveR:{from:'foreR',at:'fore',on:'fore',bones:[{p:[0,-.02,0],tip:[0,-.14,0],k:110,max:.011}]},
  cuffL:{from:'shinL',at:'shin',on:'shin',bones:[{p:[0,-.08,0],tip:[0,-.2,0],k:90,max:.017}]},
  cuffR:{from:'shinR',at:'shin',on:'shin',bones:[{p:[0,-.08,0],tip:[0,-.2,0],k:90,max:.017}]},
  wideL:{from:'shinL',at:'shin',on:'shin',bones:[{p:[0,0,0],tip:[0,-.24,0],k:42,max:.045}]},
  wideR:{from:'shinR',at:'shin',on:'shin',bones:[{p:[0,0,0],tip:[0,-.24,0],k:42,max:.045}]},
  gearL:{from:'legL',at:'leg',on:'leg',bones:[{p:[.1,-.09,0],tip:[.02,-.17,0],k:140,max:.022,out:[1,0,0]}]},
  gearR:{from:'legR',at:'leg',on:'leg',bones:[{p:[-.1,-.09,0],tip:[-.02,-.17,0],k:140,max:.022,out:[-1,0,0]}]}},
 first:22,slot:{},
 // Takes the marked shapes out of a part, as [kind, model] pairs, and leaves the rest where it was.
 take(geo,P){if(!geo.loose)return geo;const rest=new Geo();for(const[s,B]of Object.entries(geo.g)){const cuts=geo.loose.filter(q=>q.s===s),R=rest.bucket(s),b=(B.m||[]);let at=0;
   const copy=(to,a,z)=>{for(const k of['p','n','c'])for(let i=a;i<z;i++)to[k].push(B[k][i]);for(let i=a/3*2;i<z/3*2;i++)to.u.push(B.u[i])},keep=(a,z)=>{const d=R.p.length-a;for(const m of b)if(m>=a&&m<z)(R.m||(R.m=[])).push(m+d);copy(R,a,z)};
   for(const q of cuts){keep(at,q.a);copy((P[q.kind]||(P[q.kind]=new Geo())).bucket(s),q.a,q.z);at=q.z}keep(at,B.p.length)}return rest},
 // Gives this body's loose kinds their places in the skeleton.
 layout(P){const kinds=Object.keys(this.KINDS).filter(k=>P[k]);let n=this.first;this.slot={};if(kinds.some(k=>this.KINDS[k].crest))this.slot.skull=n++;for(const k of kinds){this.slot[k]=n;n+=this.KINDS[k].bones.length}return kinds},
 // How much each bone pulls on a point of a loose part.
 pull(part,x,y,z,w,s){const b=this.slot[part],K=this.KINDS[part],i=part.endsWith('R')?1:0;
  // what is cut from a part keeps that part's own bones and hands a share over to the spring
  if(K.on){Bend.pull(K.on,i,x,y,z);const hem=part==='hem',d=hem?.92*s((.1-y)/.14):part==='pack'?s((-z-.13)/.05):part==='cord'?s((.49-y)/.12):part.startsWith('sleeve')?.9*s((-y-.03)/.1):part.startsWith('wide')?.95*s((.02-y)/.16)*s((y+.31)/.06):part.startsWith('cuff')?.95*s((-y-.1)/.14):s((Math.abs(x)-.1)/.02);
   for(let q=0;q<this.first;q++)w[q]*=1-d;if(!hem){w[b]=d;return}const back=s((.04-z)/.13),L=s((x+.05)/.1);w[b]=d*back;w[b+1]=d*(1-back)*L;w[b+2]=d*(1-back)*(1-L);return}
  if(part==='cape'){const d=s((.47-y)/.12),p=s((.32-y)/.24),q=s((.06-y)/.26);w[3]=1-d;w[b]=d*(1-p);w[b+1]=d*p*(1-q);w[b+2]=d*p*q}
  else if(part==='scarf'){const d=s((.455-y)/.06),p=s((.375-y)/.1);w[3]=1-d;w[b]=d*(1-p);w[b+1]=d*p}
  else if(part==='coat'){const d=s((.06-y)/.17),back=s((.04-z)/.13),L=s((x+.05)/.1),leg=.7*s(-y/.15)*s(Math.abs(x)/.09)*(1-.6*d*back),c=d*(1-leg);w[0]=(1-leg)*(1-d);w[Bend.LEG[x<0?1:0]]=leg;w[b]=c*back;w[b+1]=c*(1-back)*L;w[b+2]=c*(1-back)*(1-L)}
  else if(part==='tail'){const d=s((-z-.12)/.07),q=s((-z-.23)/.13);w[0]=1-d;w[b]=d*(1-q);w[b+1]=d*q}
  else{const d=part==='plume'?Math.max(s((y-.34)/.1),s((-z-.06)/.1)):part==='locks'?s((.21-y)/.1):part==='veil'?s((.13-y)/.22):s((.26-y)/.17);w[this.slot.skull]=1-d;w[b]=d}},
 // The bones themselves, in the order layout gave them.
 bones(j,kinds){const all=[],rest=[],list=[],hung=[];if(!kinds||!kinds.length)return null;if(kinds.some(k=>this.KINDS[k].crest)){all.push(j.skull);rest.push([0,.62,0])}
  for(const kind of kinds){const K=this.KINDS[kind],from={chest:j.chest.inner,hips:j.hips,skull:j.skull,foreL:j.arms[0].fore,foreR:j.arms[1].fore,shinL:j.legs[0].shin,shinR:j.legs[1].shin,legL:j.legs[0].leg,legR:j.legs[1].leg}[K.from],at=typeof K.at==='string'?Bend.at(K.at,kind.endsWith('R')?1:0):K.at;let up=from,o=[0,0,0];for(const q of K.bones){const g=new THREE.Group();g.position.set(q.p[0]-o[0],q.p[1]-o[1],q.p[2]-o[2]);up.add(g);if(K.chain){up=g;o=q.p}all.push(g);rest.push(q.p.map((v,i)=>v+at[i]));if(q.tip)hung.push({g,q,wavy:K.wavy,at:null,v:new THREE.Vector3(),tip:new THREE.Vector3(...q.tip),way:new THREE.Vector3(...q.tip).normalize(),out:q.out&&new THREE.Vector3(...q.out)});else list.push({g,q,kind,wavy:K.wavy,n:list.length,a:[0,0,0],v:[0,0,0]})}}
  return{all,rest,list,hung,at:null,yaw:0,nod:0,vel:[0,0,0],spin:0,t:Math.random()*20}},
 // A weight on a spring, out in the world: where it should hang follows the body, the weight itself comes after.
 hang(L,dt){const g=this.g,d=this.d,m=this.m,t=Math.min(dt,.1),n=Math.ceil(t/.017),e=t/n;for(const b of L.hung){const M=b.g.parent.matrixWorld,soft=b.wavy;g.copy(b.tip).add(b.g.position).applyMatrix4(M);const q=b.at||(b.at=g.clone()),k=b.q.k*(soft?1:1.5),c=(soft?.8:1.5)*Math.sqrt(k),max=b.q.max*(soft?.85:.6);
   // the way the place it hangs from moved since last time is spread over the steps
   const was=b.was||(b.was=g.clone());if(was.distanceToSquared(g)>1){q.copy(g);b.v.set(0,0,0);was.copy(g)}d.subVectors(g,was).divideScalar(n);for(let i=0;i<n;i++){was.add(d);const w=Math.sin(L.t*2.1+q.x*.7)*(soft?.25:.08);b.v.x+=((was.x-q.x)*k-b.v.x*c+w)*e;b.v.y+=((was.y-q.y)*k-b.v.y*c)*e;b.v.z+=((was.z-q.z)*k-b.v.z*c+w*.6)*e;q.addScaledVector(b.v,e)}
   was.copy(g);d.subVectors(q,g);let l=d.length();if(l>max){d.multiplyScalar(max/l);q.addVectors(g,d);b.v.multiplyScalar(.5)}
   d.applyMatrix3(this.r.setFromMatrix4(m.copy(M).invert()));if(b.out){l=d.dot(b.out);if(l<-.004)d.addScaledVector(b.out,-.004-l)}b.g.quaternion.setFromUnitVectors(b.way,d.add(b.tip).normalize())}},
 g:new THREE.Vector3(),d:new THREE.Vector3(),m:new THREE.Matrix4(),r:new THREE.Matrix3(),
 step(v,dt){const L=v.loose;if(!L||!dt||v.level||SAVE.potato)return;const j=v.j,o=v.o.position,h=j.hips.position,yaw=v.o.rotation.y,c=Math.cos(yaw),s=Math.sin(yaw),x=o.x+h.x*c+h.z*s,y=o.y+h.y,z=o.z+h.z*c-h.x*s,face=yaw+j.hips.rotation.y+j.chest.rotation.y,look=j.neck.rotation.y+j.head.rotation.y;L.t+=dt;this.hang(L,dt);
  // How the wearer moves, seen from the body: right, up, forward. A jump in place (a respawn, a new round) is not a movement.
  const was=L.at;L.at=[x,y,z,face,look];if(!was||Math.hypot(x-was[0],y-was[1],z-was[2])>60*dt+.6){L.vel=[0,0,0];return}
  const near=1-Math.exp(-16*dt),dx=(x-was[0])/dt,dy=(y-was[1])/dt,dz=(z-was[2])/dt,wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),V=L.vel;V[0]+=(dx*c-dz*s-V[0])*near;V[1]+=(dy-V[1])*near;V[2]+=(dx*s+dz*c-V[2])*near;L.spin+=(clamp(wrap(face-was[3])/dt,-9,9)-L.spin)*near;L.nod+=(clamp(wrap(look-was[4])/dt,-9,9)-L.nod)*near;
  // a hard start, stop or landing jolts it once, and the springs let it settle
  {const o=L.old||(L.old=V.slice()),T=Math.max(dt,.008),jolt=(i,m)=>clamp((V[i]-o[i])/T*.005,-m,m);for(const b of L.list){const w=.5+b.n*.12;b.v[0]+=(jolt(2,.5)*(b.q.x[1]>.1?1:-.6)+Math.max(0,jolt(1,.7))*(b.q.x[1]>.1?1:-1))*w;b.v[2]-=jolt(0,.45)*w*.7}for(let i=0;i<3;i++)o[i]=V[i]}
  const speed=Math.min(1,Math.hypot(...V)/9),back=Math.max(0,j.legs[0].leg.rotation.x,j.legs[1].leg.rotation.x),steps=Math.ceil(Math.min(dt,.12)/.025),e=Math.min(dt,.12)/steps;
  for(const b of L.list){const{q,kind,n}=b,lean=j.hips.rotation.x+(kind==='cape'||kind==='scarf'?j.torso.rotation.x+j.mid.rotation.x+j.chest.rotation.x:0),C=Math.cos(lean),S=Math.sin(lean),up=V[1]*C+V[2]*S,ahead=V[2]*C-V[1]*S,drop=Math.max(0,-up),wave=Math.sin(L.t*9-n*1.15),turn=L.spin+(kind==='pony'||kind==='plume'?L.nod:0);
   // Air pushes it back, gravity keeps it hanging, and it flutters more the faster you go.
   const top=q.p[1]>.05||kind==='tail',goal=[clamp(ahead*q.run+drop*q.fall-Math.max(0,up)*q.fall*.35-(q.run>0&&top?S*(q.flap?.8:.35):0)-(q.flap||0)*speed*(1+wave*.3)+wave*(b.wavy?.01+.055*speed:.002+.022*speed),q.x[0],q.x[1]),(q.twist?-turn*q.twist:0)+(q.wag?Math.sin(L.t*(3+speed*4)-n*.8)*q.wag*(.15+speed*.45):0),clamp(-V[0]*q.side+turn*q.turn+(q.out||0)*(.1*speed+drop*.05+wave*(b.wavy?.04:.015)*speed),-.6,.6)];
   // Legs push the cloth out from inside.
   const floor=kind==='coat'&&!q.out?back*.7:kind==='cape'&&b.n===1?back*.3:q.x[0];if(kind==='coat'||kind==='cape')goal[0]=Math.max(goal[0],floor);
   const damp=(b.wavy?.9:1.5)*Math.sqrt(q.k);for(let i=0;i<steps;i++)for(let a=0;a<3;a++){b.v[a]+=((goal[a]-b.a[a])*q.k-b.v[a]*damp)*e;b.a[a]+=b.v[a]*e}
   if(b.a[0]<q.x[0]){b.a[0]=q.x[0];b.v[0]=Math.max(0,b.v[0])}else if(b.a[0]>q.x[1]){b.a[0]=q.x[1];b.v[0]=Math.min(0,b.v[0])}b.g.rotation.set(b.a[0],b.a[1],b.a[2])}}
};
// Everything drawn inside make() is a loose part of that kind.
Geo.prototype.mark=function(kind,make){const was={};for(const s in this.g)was[s]=this.g[s].p.length;make();for(const s in this.g){const a=was[s]||0,z=this.g[s].p.length;if(z>a)(this.loose||(this.loose=[])).push({kind,s,a,z})}return this};
{const pieces=Joints.pieces;Joints.pieces=function(J,look){const P={},K={...J};for(const n in J)if(n!=='lids')K[n]=Cloth.take(J[n],P);return Object.assign(pieces.call(this,K,look),P)};
 const pose=View.pose;View.pose=function(v,P,dt){pose.call(this,v,P,dt);Cloth.step(v,dt)}}
