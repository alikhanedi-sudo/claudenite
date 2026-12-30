'use strict';
// Skin that bends. Back, shoulders, arms and legs are one surface over a skeleton, so a sleeve stays one smooth shape round an elbow
// instead of two rounded pieces pushed into each other. Every joint also has a helper that turns half way, which keeps the bend full.
const Bend={
 // skeleton order; each side: L then R
 HIPS:0,WAIST:1,MID:2,CHEST:3,ARM:[4,8],LEG:[12,17],w:new Float32Array(64),
 s(v){v=v<0?0:v>1?1:v;return v*v*(3-2*v)},
 // Where each part sits when the figure stands straight with its arms down, measured from the hips.
 at(part,i){const K=Cloth.KINDS[part];if(K){if(typeof K.at!=='string')return K.at;i=part.endsWith('R')?1:0;part=K.at}const S=Rig.SHOULDER,e=i?-1:1;return part==='torso'?[0,.1,0]:part==='arm'?[e*S[0],S[1]+.1,S[2]]:part==='fore'?[e*S[0],S[1]+.1-Rig.UPPER,S[2]]:part==='leg'?[e*.105,-.02,0]:part==='shin'||part==='foot'?[e*.105,-.02-Rig.THIGH,0]:[0,0,0]},
 // How much each bone pulls on a point of that part.
 pull(part,i,x,y,z){const w=this.w,s=this.s,e=i?-1:1;w.fill(0);
  if(Cloth.KINDS[part])return Cloth.pull(part,x,y,z,w,s);
  if(part==='hips'){const k=.7*s(-y/.15)*s(Math.abs(x)/.09),L=this.LEG[x<0?1:0];w[0]=1-k;w[L]=k}
  else if(part==='torso'){const a=s((y-.03)/.18),b=s((y-.16)/.16),X=Math.abs(x),k=s((X-.13)/.11)*s((y-.26)/.09);w[1]=1-a;w[2]=a*(1-b);w[3]=a*b*(1-k);w[this.ARM[x<0?1:0]]=a*b*k}
  else if(part==='arm'||part==='fore'){const A=this.ARM[i];if(part==='fore')y-=Rig.UPPER;const out=Rig.SHOULDER[0]+x*e,k=part==='fore'?1:Math.max(s((out-.13)/.11),s((-y-.03)/.09)),t=s((-y+.01)/.13),d=-y-Rig.UPPER,p=s((d+.085)/.085),q=s(d/.085);w[3]=1-k;w[A]=k*(1-t);w[A+1]=k*t*(1-p);w[A+2]=k*t*p*(1-q);w[A+3]=k*t*p*q}
  else{const L=this.LEG[i];if(part!=='leg')y-=Rig.THIGH;const h=part==='leg'?s((.07-y)/.09):1,t=s((.02-y)/.14),d=-y-Rig.THIGH,p=s((d+.1)/.1),q=s(d/.1),f=part==='leg'?0:s((-y-Rig.THIGH-.335)/.05);w[0]=1-h;w[L]=h*(1-t);w[L+1]=h*t*(1-p);w[L+2]=h*t*p*(1-q);w[L+3]=h*t*p*q*(1-f);w[L+4]=h*t*p*q*f}},
 // Several parts welded into one skin. list: [part, side, geometry]
 weld(list){let N=0,I=0;for(const[,,g]of list){N+=g.attributes.position.count??g.attributes.position.array.length/3;I+=this.index(g).length}
  const P=new Float32Array(N*3),M=new Float32Array(N*3),C=new Float32Array(N*3),S=new Uint8Array(N*4),J=new Uint8Array(N*4),W=new Uint8Array(N*4),X=N>65535?new Uint32Array(I):new Uint16Array(I);let v=0,q=0,surf=false;const raw=a=>a.raw||a.array;
  for(const[part,i,g]of list){const A=g.attributes,p=A.position.array,n=p.length/3,o=this.at(part,i),x=this.index(g);M.set(A.normal.array,v*3);C.set(A.color.array,v*3);if(A.surf){S.set(raw(A.surf),v*4);surf=true}for(let k=0;k<x.length;k++)X[q++]=x[k]+v;
   for(let k=0;k<n;k++){const a=p[k*3],b=p[k*3+1],c=p[k*3+2],t=(v+k)*4,w=this.w;P[(v+k)*3]=a+o[0];P[(v+k)*3+1]=b+o[1];P[(v+k)*3+2]=c+o[2];this.pull(part,i,a,b,c);
    let sum=0;for(let r=0;r<4;r++){let m=0;for(let u=1;u<w.length;u++)if(w[u]>w[m])m=u;J[t+r]=m;const z=W[t+r]=Math.round(w[m]*255);w[m]=0;sum+=z}W[t]+=255-sum}v+=n}
  const g=new THREE.BufferGeometry(),B=(n,a,k,u)=>g.setAttribute(n,new THREE.BufferAttribute(a,k,u));B('position',P,3);B('normal',M,3);B('color',C,3);if(surf)B('surf',S,4,true);B('skinIndex',J,4);B('skinWeight',W,4,true);g.setIndex(new THREE.BufferAttribute(X,1));g.computeBoundingSphere();return g},
 index(g){const i=g.index;return i?i.array||i:Uint32Array.from({length:g.attributes.position.array.length/3},(_,k)=>k)},
 // Turns the parts of a body into two skins (arms, and everything else) and leaves glass and hard bits as they are.
 body(P){const j={},kinds=Cloth.layout(P),skin={arms:[],trunk:[],crest:[]},add=(to,part,i,geo,name)=>{for(const[s,g]of Joints.geometry(geo)){if(s==='glass')(j[name]||(j[name]=[])).push([s,g]);else skin[to].push([part,i,g])}};
  add('trunk','hips',0,P.hips,'hips');add('trunk','torso',0,P.torso,'chest');['L','R'].forEach((n,i)=>{add('arms','arm',i,P['arm'+n],'arm'+n);add('arms','fore',i,P['fore'+n],'fore'+n);add('trunk','leg',i,P['leg'+n],'leg'+n);add('trunk','shin',i,P['shin'+n],'shin'+n)});
  for(const n of kinds)add(Cloth.KINDS[n].crest?'crest':Cloth.KINDS[n].on==='fore'?'arms':'trunk',n,0,P[n],n);
  for(const n in P)if(!Cloth.KINDS[n]&&!/^(hips|torso|arm|fore|leg|shin)/.test(n))j[n]=Joints.geometry(P[n]);for(const n in skin)if(skin[n].length)j[n]=this.weld(skin[n]);j.loose=kinds;return j},
 mesh(geo,skel,shadow){const m=new THREE.SkinnedMesh(geo,View.surface('bend'));m.bindMode='detached';m.bind(skel,new THREE.Matrix4());m.castShadow=m.receiveShadow=shadow!==false;m.frustumCulled=false;m.matrixAutoUpdate=false;m.fixed=true;
  // its points are already placed in the world by the bones
  m.updateMatrixWorld=m.updateWorldMatrix=()=>{};return m},
 skeleton(j,half,loose){const b=[j.hips,j.torso,j.mid.inner,j.chest.inner],o=[this.at('hips'),this.at('torso'),this.at('torso'),this.at('torso')];
  for(const i of[0,1]){const a=j.arms[i];b.push(half.arms[i][0],a.upper,half.arms[i][1],a.fore);o.push(this.at('arm',i),this.at('arm',i),this.at('fore',i),this.at('fore',i))}
  for(const i of[0,1]){const l=j.legs[i];b.push(half.legs[i][0],l.leg,half.legs[i][1],l.shin,l.foot.inner);o.push(this.at('leg',i),this.at('leg',i),this.at('shin',i),this.at('shin',i),this.at('shin',i))}
  if(loose){b.push(...loose.all);o.push(...loose.rest)}
  return new THREE.Skeleton(b,o.map(([x,y,z])=>new THREE.Matrix4().makeTranslation(-x,-y,-z)))},
 // The half-way helpers follow once the pose is final.
 follow(v){const h=v.half;if(!h||v.level)return;const j=v.j,aim=(g,a,b,side)=>{const u=(1+(a?a[1]:-1))*.5*side*.4;let x=(a?a[0]:0)+b[0]+u,y=(a?a[1]:-1)+b[1],z=(a?a[2]:0)+b[2];const l=Math.hypot(x,y,z);if(l<.12)return;View.aimBone(g,[x/l,y/l,z/l])};
  for(let i=0;i<2;i++){const m=j.arms[i],[a,e]=h.arms[i],side=i?-1:1;if(m.ud){a.position.copy(m.upper.position);const k=(1+m.ud[1])*.5;aim(a,null,[m.ud[0]+side*k*k*.7,m.ud[1],m.ud[2]],0);e.position.copy(m.fore.position);aim(e,m.ud,m.fd,0)}
   const l=j.legs[i],[t,k]=h.legs[i];t.rotation.set(l.leg.rotation.x*.5,l.leg.rotation.y*.5,l.leg.rotation.z*.5);k.rotation.set(l.shin.rotation.x*.5,l.shin.rotation.y*.5,l.shin.rotation.z*.5)}
  const on=j.arms[0].upper.visible;for(const m of v.sleeves)m.visible=on}
};
{const surface=View.surface;View.surface=function(name){if(name!=='bend')return surface.call(this,name);const k='sbend'+(this.textured?'':'#f'),m=this.mats[k];if(m)return m;const n=this.lit({vertexColors:true,roughness:.85,metalness:0,skinning:true});return this.mats[k]=Air.flesh(this.textured?Finish.material(n):n)};
 const pose=View.pose;View.pose=function(v,P,dt){pose.call(this,v,P,dt);Bend.follow(v)}}
