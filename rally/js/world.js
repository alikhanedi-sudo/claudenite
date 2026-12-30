'use strict';
// Infinite road. Track space: s = distance along (-z), u = sideways offset from the centre line.
const HALF=5.4,WATER=-.085,LEN=32,COUNT=14,TREES=44;
// Switchbacks: two stretches of every lap where the road swings from side to side too sharply to steer round at speed; smooth banked
// walls carry the car through (see twist in height() and drive()). They end on whole swings, so the road joins up.
const TWIST=[900,4470],TLEN=480,SWING=120,AMP=30;
const twist=s=>{const q=((s%5400)+5400)%5400;for(const a of TWIST)if(q>a&&q<a+TLEN)return{e:smooth(a,a+50,q)*smooth(a+TLEN,a+TLEN-50,q),p:(q-a)/SWING*Math.PI*2};return null};
const bend=s=>{const t=twist(s);return t?AMP*t.e*Math.sin(t.p):0};
const roadX=s=>22*Math.sin(s*.0043)+14*Math.sin(s*.011)+7*Math.sin(s*.027+1.3)-6.7+bend(s);
// Across the road is measured square to it (u). Where it runs at a slant that is wider along x, k times; the far country is only pushed out.
let ks=NaN,kv=1;const slant=s=>{if(s!==ks){ks=s;kv=Math.hypot(1,bend(s+.5)-bend(s-.5))}return kv};
const atX=(u,s)=>roadX(s)+u+(slant(s)-1)*clamp(u,-14,14),atU=(x,s)=>{const d=x-roadX(s),k=slant(s);return Math.abs(d)<14*k?d/k:d-Math.sign(d)*14*(k-1)};
// A railway crosses the road about every 1.2 km, wherever the road happens to run straightest.
const LIP=-6.5,jumps={},CYC=5400,WIN=[[540,640],[1610,1760],[3990,4150]];
// The stage repeats every 5.4 km: woods, a rocky pass, woods, the highway, woods, old concrete, woods.
const HWY=[1900,3700],hwy=s=>{const c=Math.floor((s-1000)/CYC)*CYC;return[c+HWY[0],c+HWY[1]]};
let zs=NaN,zv=null;function zone(s){if(s===zs)return zv;const q=((s%CYC)+CYC)%CYC,k=(a,b)=>smooth(a-22,a+22,q)*smooth(b+22,b-22,q),r=k(820,1450),h=k(...HWY),c=k(4400,5020);zs=s;zv={r,h,c,p:Math.max(h,c),t:twist(s)?.e||0};zv.r*=1-zv.t;zv.p=Math.max(zv.p,zv.t);return zv}
function jumpAt(n){if(n<0)return -1e6;if(jumps[n])return jumps[n];const c=Math.floor(n/3)*CYC,[x,y]=WIN[n%3];let b=0,w=1e9;for(let s=c+x;s<c+y;s+=5){let e=0;for(let d=-50;d<=60;d+=10)e+=Math.abs(roadX(s+d+1)-roadX(s+d-1));if(e<w){w=e;b=s}}return jumps[n]=b}
// Ravines: the road climbs onto a shelf, a ramp throws the car over a river gorge, and it comes down again on the far side.
const GORGE=[360,5220],SHELF=8,RLIP=-8,gorge=s=>{const c=Math.round(s/CYC-.5)*CYC;let b=-1e6;for(const n of[-CYC,0,CYC])for(const g of GORGE){const r=c+n+g;if(r>0&&Math.abs(r-s)<Math.abs(b-s))b=r}return b};
const jn={};function jumpNear(s){const k=Math.floor(s/16);if(jn[k])return jn[k];const c=Math.max(0,Math.floor(s/CYC)*3);let b=jumpAt(c);for(let n=Math.max(0,c-1);n<c+4;n++)if(Math.abs(jumpAt(n)-s)<Math.abs(b-s))b=jumpAt(n);return jn[k]=b}
const rampH=d=>d<LIP?(d<-48?0:4.7*Math.pow((d+48)/(48+LIP),1.7)):d>7?3.7*smooth(66,7,d):0;
// Displacement: ruts, gravel, snow banks, drifts and frozen lakes are real geometry.
// What the car is coming up to: the train or a gorge, where its ramp ends, and where it may come down.
const leap=s=>{const j=jumpNear(s),g=gorge(s);return Math.abs(g-s)<Math.abs(j-s)?{J:g,lip:RLIP,land:8.5,gorge:true}:{J:j,lip:LIP,land:7}};
function height(u,s){let h=ground(u,s);const d=s-gorge(s),ad=Math.abs(d);if(ad>100)return h;const a=Math.abs(u),flat=smooth(100,70,ad);
 h=lerp(h,.02,flat*smooth(14,7,a))+SHELF*smooth(95,42,ad);if(d<RLIP+.6)h+=1.7*smooth(-30,RLIP,d)**2;
 return lerp(h,-.9,smooth(8.6,7.4,ad)*smooth(90,60,a))}
function ground(u,s){const a=Math.abs(u),z=zone(s),p=z.p,b=Math.max(0,a-z.h*3.9),n=vnoise(u*1.7,s*1.7,3),m=vnoise(u*.3,s*.12,7);
 let h=((n-.5)*.05+(vnoise(u*5,s*5,4)-.5)*.018)*(1-p);
 const rut=Math.exp(-(((a-1.35)/.5)**2));h-=rut*(.075+smooth(.55,.72,m)*.11)*(1-p)*(1-z.r*.75);h+=Math.exp(-((u/.6)**2))*.025*(1-p);
 h-=smooth(.66,.8,vnoise(u*.22+9,s*.06,8))*.07*smooth(5,3.5,a)*(1-p);
 if(z.r>0){h+=z.r*((vnoise(u*.9,s*.9,31)-.5)*.17+(vnoise(u*2.7,s*2.7,32)-.5)*.08);h+=z.r*smooth(9.2,13.5,a)*(2.2+vnoise(s*.045,u>0?2:8,33)*7+(vnoise(u*.45,s*.4,34)-.3)*3.2+Math.floor(vnoise(u*.2,s*.16,35)*5)*.7)}
 h+=p*.07*smooth(5.7,5.1,b);
 h+=Math.exp(-(((b-7.1)/1.15)**2))*(.45+vnoise(s*.22,u>0?3:9,12)*.6)*(1-z.r*.7)*(1-z.h*.45)*(1-z.t);
 const far=smooth(9,24,b);h+=far*(vnoise(u*.07,s*.035,13)*3.4-.9)+smooth(30,110,a)*vnoise(u*.025,s*.014,14)*15;
 const lake=smooth(.56,.68,vnoise(s*.011,u>0?1.5:6.5,15))*smooth(9.5,13,a)*smooth(42,30,a)*(1-z.r)*(1-z.h)*(1-z.t),d=s-jumpNear(s),ad=Math.abs(d);if(z.t>0)h=lerp(h,h*smooth(7,5,a)+6*clamp((a-5.2)/4.6,0,1)**2,z.t*smooth(34,16,a));if(ad>90)return lerp(h,-.7,lake);
 h=lerp(h,-.7,lake*smooth(66,90,ad));h=lerp(h,.02,smooth(10,6.9,ad));return h+rampH(d)*smooth(12.5,8.4,a)}
const World={chunks:[],
 columns(){const c=[];for(let u=-9;u<9.01;u+=.25)c.push(u);let u=9,d=.6;while(u<125){u+=d;d*=1.22;c.push(Math.min(u,125));c.unshift(-Math.min(u,125))}return c},
 material(dirt,snow){const m=new THREE.MeshStandardMaterial({map:dirt.map,normalMap:dirt.normal,roughnessMap:dirt.rough,roughness:1,metalness:0});
  m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,{snowMap:{value:snow.map},snowNormal:{value:snow.normal},snowRough:{value:snow.rough},big:{value:Sky.n2},rkA:{value:this.T.rock[0]},rkN:{value:this.T.rock[1]},cnA:{value:this.T.conc[0]},cnN:{value:this.T.conc[1]}});
   sh.vertexShader='attribute float snow;attribute vec3 zn;attribute vec2 trk;varying float vSnow;varying vec3 vZ;varying vec2 vT;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvSnow=snow;vZ=zn;vT=trk;');
   sh.fragmentShader='varying vec3 vZ;varying vec2 vT;vec4 rk,ck;vec3 rn,cn;uniform sampler2D rkA,rkN,cnA,cnN,big,snowMap,snowNormal,snowRough;varying float vSnow;float sw;\n'+sh.fragmentShader
    .replace('#include <map_fragment>',`sw=clamp((vSnow-.5)*2.6+.5+(texture2D(map,vUv*.13).r-.18)*1.4*(1.-abs(vSnow*2.-1.)),0.,1.);
     vec2 sl=vec2(vT.x/4.5,vT.y/6.);rk=mapTexelToLinear(texture2D(rkA,vUv*.62));rn=texture2D(rkN,vUv*.62).xyz;ck=mapTexelToLinear(texture2D(cnA,sl));cn=texture2D(cnN,sl).xyz;
     {float w=texture2D(big,vT*.031).r,w2=texture2D(big,vT*.23).a,old=1.-vZ.z;ck.rgb*=.72+w*.5;float cr=smoothstep(.016,.004,abs(texture2D(big,vT*.047+.2).r-.5))*(.35+.65*old);ck.rgb*=1.-cr*.7;ck.rgb*=1.-.22*exp(-pow((abs(abs(vT.x)-2.25)-.8)/.4,2.))*vZ.z;
      float x=abs(vT.x),e=fwidth(vT.x)+.012,wr=smoothstep(.30,.52,w2+.12)*vZ.z,ln=(1.-smoothstep(.07,.07+e,abs(x-4.5)))*step(fract(vT.y/12.),.42)+(1.-smoothstep(.09,.09+e,abs(x-8.55))),yl=1.-smoothstep(.055,.055+e,abs(x-.17));ck.rgb=mix(ck.rgb,vec3(.78),clamp(ln,0.,1.)*wr*.9);ck.rgb=mix(ck.rgb,vec3(.72,.42,.05),yl*wr*.9);}
     vec4 ground=mix(mix(mapTexelToLinear(texture2D(map,vUv)),vec4(rk.rgb,1.),vZ.x),vec4(ck.rgb,1.),vZ.y);
     diffuseColor*=mix(ground,mapTexelToLinear(texture2D(snowMap,vUv*.7)),sw);
     {float g=texture2D(big,vUv*.045).r*.6+texture2D(big,vUv*.19+.4).a*.4;diffuseColor.rgb*=mix(.62+g*.76,.86+g*.24,sw);}`)
    .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(mix(mix(texture2D(roughnessMap,vUv).g,rk.a,vZ.x),ck.a,vZ.y),texture2D(snowRough,vUv*.7).g,sw);roughnessFactor=clamp(roughnessFactor*(.78+.44*texture2D(big,vUv*.11).r),.05,1.);')
    .replace('vec3 mapN = texture2D( normalMap, vUv ).xyz * 2.0 - 1.0;','vec3 mapN = mix(mix(mix(texture2D(normalMap,vUv).xyz,vec3(rn.xy,.95),vZ.x),vec3(cn.xy,.98),vZ.y),texture2D(snowNormal,vUv*.7).xyz,sw)*2.0-1.0;').replace('#include <aomap_fragment>','{float ao=mix(mix(mix(texture2D(roughnessMap,vUv).r,rn.z,vZ.x),cn.z,vZ.y),texture2D(snowRough,vUv*.7).r,sw);reflectedLight.indirectDiffuse*=ao;reflectedLight.indirectSpecular*=ao*ao;}')};
  return m},
 // A piece of road is worked out a few rows per picture, so driving never hitches.
 heights(c,rows){const U=this.U,nu=U.length,j=this.job,d=LEN/64;for(;rows>0&&j.r<67;rows--,j.r++){const s=j.i*LEN+(j.r-1)*d,o=j.r*nu;for(let q=0;q<nu;q++)this.H[o+q]=height(U[q],s)}if(j.r>=67){this.job=null;this.build(c,j.i)}},
 build(c,i){const U=this.U,H=this.H,nu=U.length,ns=65,A=c.geo.attributes,P=A.position.array,N=A.normal.array,V=A.uv.array,W=A.snow.array,Q=A.zn.array,K=A.trk.array,s0=i*LEN,ds=LEN/64;
  for(let r=0;r<ns;r++){const s=s0+r*ds,z=zone(s),k2=slant(s),gd=Math.abs(s-gorge(s)),dc=roadX(s+.5)-roadX(s-.5),o=(r+1)*nu;
   for(let q=0;q<nu;q++){const u=U[q],k=r*nu+q,x=atX(u,s),q0=Math.max(0,q-1),q1=Math.min(nu-1,q+1),hu=(H[o+q1]-H[o+q0])/(U[q1]-U[q0])/(Math.abs(u)<14?k2:1),hs=(H[o+q+nu]-H[o+q-nu])/(2*ds);
    P[k*3]=x;P[k*3+1]=H[o+q];P[k*3+2]=-s;const gs=hs-hu*dc,l=Math.hypot(hu,1,gs);N[k*3]=-hu/l;N[k*3+1]=1/l;N[k*3+2]=gs/l;V[k*2]=x*.22;V[k*2+1]=(s+(gd<9.5&&H[o+q]<SHELF-.6?H[o+q]*1.6:0))*.22;const a=Math.abs(u);
    const b=Math.max(0,a-z.h*3.9),st=1/l;K[k*2]=u;K[k*2+1]=s;Q[k*3]=z.r;Q[k*3+1]=z.p*Math.max(smooth(5.35,5.15,b),z.t*smooth(10,9.6,a));Q[k*3+2]=z.h;
    let w=a>13?1:clamp(smooth(3.9,6.3,b-z.p*.9+(vnoise(u*.8,s*.25,21)-.5)*(2.4-z.p*1.2))+smooth(.62,.8,vnoise(u*.5,s*.11,22))*.55*(1-Math.exp(-(((a-1.35)/.7)**2)))*(1-z.h*.85)*(1-z.r*.5)+Math.exp(-((u/.55)**2))*.45*vnoise(1,s*.3,23)*1.6*(1-z.p)*(1-z.r*.6),0,1);
    if(z.r>0)w*=1-z.r*clamp((.93-st)*3.2+(a<9?.25:0),0,1);if(z.t>0&&a<10)w*=1-z.t;if(gd<9.5&&H[o+q]<SHELF-.6){w*=.15;Q[k*3]=1;Q[k*3+1]=0}W[k]=w}}
  for(const k in A)A[k].needsUpdate=true;c.geo.computeBoundingSphere();c.mesh.visible=true;c.i=i;this.plant(c,i)},
 plant(c,i){const R=rng(i*7919+17),o=new THREE.Object3D(),slot=c.slot;
  const L=[];for(let t=0;t<TREES;t++){const side=t&1?1:-1,u=side*(11.5+R()*R()*58),s=i*LEN+R()*LEN,h=height(u,s),jd=Math.abs(s-jumpNear(s)),r=R(),zz=zone(s),v=r<.52?0:r<.78?1:2,k=.72+R()*.62;if((zz.t>.2&&Math.abs(u)<17)||Math.abs(s-gorge(s))<15||(zz.r>.3&&(R()<.6||Math.abs(u)<17))||(zz.h>.2&&Math.abs(u)<17)||h<WATER||jd<13||(jd<62&&Math.abs(u)<30))continue;
   o.position.set(atX(u,s),h-.05,-s);o.rotation.set((R()-.5)*.07,R()*6.3,(R()-.5)*.07);o.scale.set(k,k*(.88+R()*.26),k);o.updateMatrix();L.push({s,u,v,m:o.matrix.clone()})}Trees.put(slot,L);
  for(let t=0;t<10;t++){const side=R()<.5?1:-1,s=i*LEN+R()*LEN,z=zone(s),k=Math.abs(s-jumpNear(s))<62||z.h>.1||z.t>.1||Math.abs(s-gorge(s))<30?0:(.25+R()*R()*1.1)*(1+z.r*1.7),u=side*(8.6+R()*14+z.r*k*1.2);o.position.set(atX(u,s),height(u,s),-s);o.rotation.set(R(),R()*6,R());o.scale.set(k*1.3,k*.8,k);o.updateMatrix();this.rocks.setMatrixAt(slot*10+t,o.matrix)}
  for(let t=0;t<16;t++){const side=t&1?1:-1,s=i*LEN+(t>>1)*4+2,on=zone(s).h>.6?1:0,u=side*9.75;o.position.set(atX(u,s),height(u,s)-.03,-s);o.rotation.set(0,-Math.atan(roadX(s+.5)-roadX(s-.5)),0);o.scale.set(on*-side,on,on);o.updateMatrix();this.rails.setMatrixAt(slot*16+t,o.matrix);if(t===4){o.scale.setScalar(on);if(i&1)o.rotation.y+=Math.PI;const q=(i&1?1:-1)*10.3;o.position.x=atX(q,s);o.updateMatrix();this.lamps.setMatrixAt(slot,o.matrix);this.heads.setMatrixAt(slot,o.matrix)}}
  for(let t=0;t<4;t++){const side=t&1?1:-1,u=side*6.2,s=i*LEN+(t>>1)*LEN/2+4;o.position.set(atX(u,s),height(u,s),-s);o.rotation.set(0,0,0);o.scale.setScalar(Math.abs(s-jumpNear(s))<9||Math.abs(s-gorge(s))<12||zone(s).h>.1||zone(s).r>.5||zone(s).t>.1?0:1);o.updateMatrix();this.posts.setMatrixAt(slot*4+t,o.matrix)}
  this.rails.instanceMatrix.needsUpdate=this.lamps.instanceMatrix.needsUpdate=this.heads.instanceMatrix.needsUpdate=this.rocks.instanceMatrix.needsUpdate=this.posts.instanceMatrix.needsUpdate=true},
 // merge parts into one vertex-coloured geometry
 merge(parts){const p=[],n=[],c=[];for(const[g,col]of parts){const q=g.index?g.toNonIndexed():g,k=new THREE.Color(col||'#fff').convertSRGBToLinear();p.push(...q.attributes.position.array);n.push(...q.attributes.normal.array);if(!col)c.push(...q.attributes.color.array);else for(let i=0;i<q.attributes.position.count;i++)c.push(k.r,k.g,k.b)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));return g},
 init(scene,dirt,snow){this.T={rock:Tex.rock(),conc:Tex.concrete()};this.U=this.columns();const nu=this.U.length;this.H=new Float32Array(nu*67);const ns=65,mat=this.material(dirt,snow),idx=[];
  for(let r=0;r<ns-1;r++)for(let q=0;q<nu-1;q++){const a=r*nu+q,b=a+1,d=a+nu,e=d+1;idx.push(a,b,d,b,e,d)}
  const soft=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.85,side:THREE.DoubleSide});Surf.add(soft,{scale:.5,bump:.8,rough:.3,world:1});
  Trees.init(scene);
  const rg=new THREE.IcosahedronGeometry(1,2),a=rg.attributes.position;for(let i=0;i<a.count;i++){const x=a.getX(i),y=a.getY(i),z=a.getZ(i),k=.7+vnoise(x*2+z,y*2,6)*.6;a.setXYZ(i,x*k,y*k,z*k)}rg.computeVertexNormals();
  this.rocks=new THREE.InstancedMesh(rg,Surf.add(new THREE.MeshStandardMaterial({color:new THREE.Color('#5d5a5c').convertSRGBToLinear(),roughness:.88}),{scale:.45,bump:1.6,rough:.4,world:1,snow:1}),10*COUNT);
  this.posts=new THREE.InstancedMesh(this.merge([[new THREE.BoxGeometry(.12,1,.08).translate(0,.5,0),'#5a3b28'],[new THREE.BoxGeometry(.13,.18,.09).translate(0,.86,0),'#e8481c']]),soft,4*COUNT);
  const zinc='#9aa0a8',steel=Surf.add(new THREE.MeshStandardMaterial({vertexColors:true,roughness:.42,metalness:.7,side:THREE.DoubleSide}),{scale:.5,bump:.2,rough:.5,grime:.4});
  const W=[[0,.42],[.05,.47],[.05,.53],[0,.58],[0,.62],[.05,.67],[.05,.73],[0,.78]],gr=Cars.grid([-2.02,2.02],W.map((_,i)=>i),(z,i)=>[W[i][0],W[i][1],z]);this.rails=new THREE.InstancedMesh(this.merge([[gr,zinc],[Cars.box(.1,.85,.07).translate(-.07,.36,-1),'#7e848c'],[Cars.box(.1,.85,.07).translate(-.07,.36,1),'#7e848c']]),steel,16*COUNT);
  this.lamps=new THREE.InstancedMesh(this.merge([[new THREE.CylinderGeometry(.06,.1,8.4,10).translate(0,4.2,0),'#6f757d'],[Cars.bar([0,8.3,0],[2.6,8.9,0],.045),'#6f757d'],[Cars.box(.75,.1,.26).translate(2.7,8.9,0),'#4c5158'],[Cars.box(.3,.5,.3).translate(0,.25,0),'#8f9296']]),steel,COUNT);this.heads=new THREE.InstancedMesh(new THREE.BoxGeometry(.6,.03,.2).translate(2.7,8.84,0),new THREE.MeshStandardMaterial({color:0,emissive:new THREE.Color(1,.62,.28),emissiveIntensity:5}),COUNT);
  for(const m of[this.rails,this.lamps,this.heads,this.rocks,this.posts]){m.frustumCulled=false;m.castShadow=m.receiveShadow=true;scene.add(m)}
  for(let k=0;k<COUNT;k++){const g=new THREE.BufferGeometry();g.setIndex(idx);for(const[n,z]of[['position',3],['normal',3],['uv',2],['snow',1],['zn',3],['trk',2]])g.setAttribute(n,new THREE.BufferAttribute(new Float32Array(nu*ns*z),z));
   const m=new THREE.Mesh(g,mat);m.receiveShadow=true;m.frustumCulled=true;scene.add(m);this.chunks.push({geo:g,mesh:m,slot:k,i:null})}},
 update(s,all){const first=Math.floor(s/LEN)-2;for(;;){if(!this.job){let i=first;while(i<first+COUNT&&this.chunks.some(c=>c.i===i))i++;if(i>=first+COUNT)return;const c=this.chunks.find(c=>c.i===null||c.i<first||c.i>=first+COUNT);c.i=null;c.mesh.visible=false;this.job={c,i,r:0}}this.heights(this.job.c,all?99:8);if(!all)return}}
};
