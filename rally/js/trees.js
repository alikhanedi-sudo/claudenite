'use strict';
// Pine trees: whorls of drooping boughs with painted needles, bark and settled snow. Detailed close up, lighter far away.
const Trees={slots:[],dirty:true,at:-1e9,
 texture(){const S=512,c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d'),R=rng(77),line=(a,b,p,q,w,s)=>{x.strokeStyle=s;x.lineWidth=w;x.beginPath();x.moveTo(a,b);x.lineTo(p,q);x.stroke()};x.lineCap='round';
  const M=192,twigs=[];for(let i=0;i<19;i++){const u=.04+i/19*.93,l=(u<.18?.55+u*2.5:1-Math.pow((u-.18)/.82,1.5)*.86)*172;for(const s of[-1,1]){const a=s*(1.02-u*.34+(R()-.5)*.16);twigs.push([u*500,M,Math.cos(a)*l,Math.sin(a)*l])}}twigs.push([440,M,66,0]);
  const G=['#16301f','#1f4029','#2b5233','#38633a','#4b7443'];
  for(let k=0;k<3;k++)for(const[a,b,p,q]of twigs){const l=Math.hypot(p,q),n=l/2.1;for(let i=0;i<n;i++){const t=i/n,X=a+p*t,Y=b+q*t,an=Math.atan2(q,p)+(i&1?1:-1)*(.45+R()*.6),L=(11+R()*9)*(1-t*.35);line(X,Y,X+Math.cos(an)*L,Y+Math.sin(an)*L,1.5+(2-k)*.5,G[Math.min(4,k+(R()*3|0))])}}
  line(0,M,480,M,6,'#3e2c1f');for(const[a,b,p,q]of twigs)line(a,b,a+p*.7,b+q*.7,2,'#46331f');
  for(const[a,b,p,q]of twigs){const from=.1+R()*.35,to=from+.2+R()*.45;for(let i=0;i<34;i++){const t=from+(to-from)*R(),an=R()*6.3,L=3+R()*8;const X=a+p*t+(R()-.5)*13,Y=b+q*t+(R()-.5)*13;line(X,Y,X+Math.cos(an)*L,Y+Math.sin(an)*L,2.6+R()*3,['#dfe8f3','#f3f7fc','#c3d1e2'][R()*3|0])}}
  const d=x.getImageData(0,0,S,S),D=new Uint8Array(d.data),h=new Float32Array(S*S);
  for(let y=0;y<S;y++)for(let i=0;i<S;i++){const k=(y*S+i)*4;if(y>=392){const n=vnoise(i/S*46,y*.035,9,46)*.6+vnoise(i/S*120,y*.14,10,120)*.4,cr=smooth(.3,.62,n),v=.35+cr*.85;D[k]=96*v;D[k+1]=68*v;D[k+2]=50*v;D[k+3]=255;h[y*S+i]=cr}else{if(D[k+3]<8){D[k]=36;D[k+1]=62;D[k+2]=42}h[y*S+i]=D[k+3]/255*(.4+(D[k]+D[k+1])/510)}}
  const N=new Uint8Array(S*S*4);for(let y=0;y<S;y++)for(let i=0;i<S;i++){const H=(a,b)=>h[clamp(b,0,S-1)*S+(a+S)%S],k=(y*S+i)*4;N[k]=clamp(.5+(H(i-1,y)-H(i+1,y))*.8,0,1)*255;N[k+1]=clamp(.5+(H(i,y-1)-H(i,y+1))*.8,0,1)*255;N[k+2]=255;N[k+3]=255}
  return[Tex.data(S,D,true),Tex.data(S,N)]},
 grow(seed,o,hi){const R=rng(seed),P=[],N=[],U=[],C=[],v=(p,n,u,c)=>{P.push(...p);N.push(...n);U.push(...u);C.push(c,c,c)},tri=(a,b,c)=>{v(...a);v(...b);v(...c)},quad=(a,b,c,d)=>{tri(a,b,c);tri(b,d,c)};
  const sides=hi?8:4,segs=hi?5:2,bend=t=>[Math.sin(t*2.6+seed)*.09*o.h*.1*t,t*o.h,Math.cos(t*2.1+seed)*.08*o.h*.1*t],rad=t=>lerp(o.r,.015,Math.pow(t,.8))+(t<.03?.06:0);
  for(let j=0;j<segs;j++)for(let i=0;i<sides;i++){const q=(i,j)=>{const t=j/segs,a=i/sides*6.2832,b=bend(t),n=[Math.cos(a),0,Math.sin(a)];return[[b[0]+n[0]*rad(t),b[1]-(j?0:.3),b[2]+n[2]*rad(t)],n,[i/sides,.79+((j&1)?.19:0)],.8]};quad(q(i,j),q(i+1,j),q(i,j+1),q(i+1,j+1))}
  const W=hi?o.w:Math.round(o.w*.62),per=hi?o.n:Math.max(4,o.n-2),fat=hi?1:1.35;
  for(let i=0;i<W;i++){const t=i/(W-1),ht=lerp(o.base,.965,Math.pow(t,.92)),L=o.len*o.shape(t),b=bend(ht);
   for(let k=0;k<per;k++){if(R()<o.gap)continue;const az=k/per*6.2832+i*1.17+(R()-.5)*.5,l=L*(.78+R()*.4),up=lerp(o.low,o.high,t)+(R()-.5)*.2,w=l*.40*fat,dx=Math.cos(az),dz=Math.sin(az),sx=-dz,sz=dx,ro=(R()-.5)*.5,sg=hi?3:1,vy=(R()-.5)*.03*o.h;
    const pt=(e,s)=>{const r=l*e,y=b[1]+vy+Math.sin(up)*r-o.droop*l*e*e+(e>.8?.05*l:0)-Math.abs(s)*w*.42+s*ro*w,q=Math.cos(up)*r;return[[b[0]+dx*q+sx*s*w,y,b[2]+dz*q+sz*s*w],(()=>{const n=[dx*.62*(.3+e)+sx*s*.45,.72,dz*.62*(.3+e)+sz*s*.45],m=Math.hypot(...n);return n.map(z=>z/m)})(),[e*.99+.005,.375+s*.365],(.32+.68*e)*(.72+.28*t)]};
    for(let j=0;j<sg;j++)for(const[p,q]of[[-1,0],[0,1]])quad(pt(j/sg,p),pt((j+1)/sg,p),pt(j/sg,q),pt((j+1)/sg,q))}}
  const T=bend(.93);for(const a of[0,1.57]){const c=Math.cos(a),s=Math.sin(a),q=(e,k)=>[[T[0]+c*k*.045*o.h,T[1]+e*.1*o.h,T[2]+s*k*.045*o.h],[c*k*.5,.8,s*k*.5],[.45+e*.54,.375+k*.3],.95];quad(q(0,-1),q(1,-1),q(0,1),q(1,1))}
  const g=new THREE.BufferGeometry();for(const[n,A,z]of[['position',P,3],['normal',N,3],['uv',U,2],['color',C,3]])g.setAttribute(n,new THREE.Float32BufferAttribute(A,z));return g},
 init(scene){const[map,nm]=this.texture(),m=new THREE.MeshStandardMaterial({map,alphaTest:.42,vertexColors:true,roughness:.86,side:THREE.DoubleSide}),dm=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map,alphaTest:.42,side:THREE.DoubleSide});
  m.onBeforeCompile=sh=>{sh.uniforms.nmap={value:nm};sh.uniforms.sD={value:Sky.sunD};sh.fragmentShader='uniform sampler2D nmap;uniform vec3 sD;\n'+sh.fragmentShader.replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);{vec2 q=texture2D(nmap,vUv).xy-.5;normal=normalize(normal+vec3(q*1.1,0.));}vec3 geometryNormal=normal;')
   .replace('#include <lights_fragment_end>','#include <lights_fragment_end>\n/* sunlight glowing through the needles */\n#if NUM_DIR_LIGHTS>0\n{float b=pow(max(dot(normalize(-vViewPosition),normalize((viewMatrix*vec4(sD,0.)).xyz)),0.),5.);reflectedLight.directDiffuse+=directionalLights[0].color*diffuseColor.rgb*b*.10*vColor.r;}\n#endif')};
  // a full, snow-laden pine; a tall one with a bare trunk; a young one
  const K=[{h:9.4,r:.17,base:.10,w:17,n:8,len:2.75,low:-.10,high:.62,droop:.20,gap:.06,shape:t=>(t<.12?.8+t*1.7:1)*(1-Math.pow(t,1.15)*.9)},{h:12,r:.2,base:.36,w:13,n:7,len:2.5,low:.0,high:.6,droop:.14,gap:.16,shape:t=>(.62+Math.sin(Math.min(1,t*1.5)*Math.PI*.75)*.42)*(1-t*t*.78)},{h:4.6,r:.09,base:.05,w:11,n:7,len:1.5,low:.06,high:.7,droop:.13,gap:.05,shape:t=>1-t*.86}];
  this.sets=K.map((o,k)=>[1,0].map(hi=>{const q=new THREE.InstancedMesh(this.grow(k*31+5,o,hi),m,hi?170:TREES*COUNT);q.customDepthMaterial=dm;q.frustumCulled=false;q.castShadow=q.receiveShadow=true;q.count=0;scene.add(q);return q}))},
 put(slot,list){this.slots[slot]=list;this.dirty=true},
 // Only trees the camera can see are drawn. Nearby ones always stay, for their shadows. Only the sides and behind are
 // cut, never above or below, so the mirrored camera of the reflections still finds its trees.
 frustum:new THREE.Frustum(),ball:new THREE.Sphere(),pm:new THREE.Matrix4(),last:new THREE.Matrix4(),
 frame(s,cam){cam.updateMatrixWorld();const pm=this.pm.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse),a=pm.elements,b=this.last.elements;
  if(!this.dirty&&Math.abs(s-this.at)<9&&a.every((v,i)=>Math.abs(v-b[i])<.05))return;this.dirty=false;this.at=s;this.last.copy(pm);const P=this.frustum.setFromProjectionMatrix(pm).planes,sides=[P[0],P[1],P[5]],B=this.ball,c=cam.position,n=this.sets.map(()=>[0,0]),near=S.quality==='low'?34:S.quality==='medium'?52:78;
  for(const L of this.slots)if(L)for(const t of L){const d=t.s-s;if(d<-60)continue;const e=t.m.elements;if(Math.hypot(e[12]-c.x,e[14]-c.z)>45){B.center.set(e[12],e[13]+6,e[14]);B.radius=12;if(sides.some(p=>p.distanceToPoint(B.center)<-B.radius))continue}
   const lo=d>near||d<-30||Math.abs(t.u)>58||n[t.v][0]>=170?1:0,q=this.sets[t.v][lo];q.setMatrixAt(n[t.v][lo]++,t.m)}
  this.sets.forEach((a,v)=>a.forEach((q,i)=>{q.count=n[v][i];q.instanceMatrix.needsUpdate=true}))}
};
