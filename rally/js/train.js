'use strict';
// The railway crossing: rails, timber ramp faces and a steam train that times itself to the player's jump.
const Rail={n:-1,front:-999,v:16,
 init(scene){const g=this.g=new THREE.Group();scene.add(g);const B=(w,h,d,x,y,z,c)=>[Cars.box(w,h,d,Math.min(.03,w/4,h/4,d/4)).translate(x,y,z),c],cyl=(r,l,x,y,z,c,r2)=>[new THREE.CylinderGeometry(r2||r,r,l,20).rotateZ(-Math.PI/2).translate(x,y,z),c],up=(r,h,x,y,z,c,r2)=>[new THREE.CylinderGeometry(r2||r,r,h,18).translate(x,y,z),c];
  const wood=Surf.add(new THREE.MeshStandardMaterial({vertexColors:true,roughness:.85}),{scale:.6,bump:1.2,rough:.3}),iron=Surf.add(new THREE.MeshStandardMaterial({vertexColors:true,roughness:.46,metalness:.45}),{scale:.35,bump:.35,rough:.5,grime:.6});
  const put=(geo,m,p=g)=>{const q=new THREE.Mesh(geo,m);q.castShadow=q.receiveShadow=true;p.add(q);return q};
  const tr=[];for(let x=-120;x<120;x+=.8)tr.push(B(.26,.12,2.5,x,.06,0,'#4b3829'));put(World.merge(tr),wood);put(World.merge([B(250,.14,.08,0,.19,.75,'#8d8078'),B(250,.14,.08,0,.19,-.75,'#8d8078')]),iron);
  // timber retaining walls and marker boards
  const w=[];for(const[z,h]of[[6.2,4.55],[-6.7,3.55]]){for(let i=0;i<10;i++)w.push(B(17.4,h/10-.03,.28,0,h/10*(i+.5),z,i%2?'#6b4a31':'#5c3f2a'));for(let x=-8;x<=8;x+=2.66)w.push(B(.3,h+.1,.4,x,h/2,z*.985,'#46301f'))}
  for(const x of[-7.6,7.6])for(let i=0;i<4;i++)w.push(B(.14,.32,.5,x,4.95+i*.32,6.6,i%2?'#f2efe8':'#d4351c'));put(World.merge(w),wood);
  // locomotive, nose towards +x, front buffer at x=0
  const T=this.train=new THREE.Group();g.add(T);const k='#1b1d20',d='#2b2e33',r='#8f2015',b='#b58a3a',L=[B(11.4,.28,2.1,-6,1.08,0,k),cyl(.98,6.2,-4.6,2.2,0,d),cyl(1.04,1.3,-1.4,2.2,0,k),cyl(.9,.1,-.72,2.2,0,'#3a3d42'),cyl(.2,.12,-.64,2.2,0,b),up(.24,.95,-1.45,3.45,0,k,.36),up(.36,.5,-3.6,3.3,0,b,.28),up(.33,.42,-5.4,3.25,0,d,.24),
   B(2.7,2.1,2.7,-9,2.3,0,r),B(3.3,.14,3,-9,3.46,0,k),B(1.5,.7,2.74,-9,2.85,0,'#14171a'),B(.35,.4,2.5,-.2,1.05,0,r),B(6.6,.1,2.7,-4.4,1.45,0,r),cyl(.3,1.5,-1.6,.85,1.12,k),cyl(.3,1.5,-1.6,.85,-1.12,k)];
  for(const x of[-2.9,-4.6,-6.3])L.push(cyl(1.02,.07,x,2.2,0,b));
  const cow=new THREE.ConeGeometry(1.25,1,4,1).rotateY(Math.PI/4).rotateZ(-Math.PI/2).scale(1,.75,1).translate(.3,.55,0);L.push([cow,r]);
  for(const x of[-3.6,-5.3,-7])for(const z of[-.8,.8]){L.push([new THREE.TorusGeometry(.66,.08,8,26).translate(x,.92,z),k]);for(let i=0;i<5;i++)L.push([Cars.box(.07,1.3,.06,.01).rotateZ(i*Math.PI/5).translate(x,.92,z),r])}for(const x of[-1.1,-9,-10.4])for(const z of[-.8,.8])L.push([new THREE.CylinderGeometry(.42,.42,.12,18).rotateX(Math.PI/2).translate(x,.62,z),k]);
  for(const z of[-1,1])L.push(B(4.6,.12,.08,-4.4,.8,z*1.0,'#9a9da2'));
  // tender
  L.push(B(5.4,.25,2.2,-14,1,0,k),B(5.2,1.5,2.5,-14,1.9,0,d),B(4.4,.5,2,-14,2.75,0,'#111214'),B(5.24,.08,2.56,-14,2.5,0,b));for(const x of[-12.4,-13.4,-14.8,-15.8])for(const z of[-.8,.8])L.push([new THREE.CylinderGeometry(.45,.45,.12,18).rotateX(Math.PI/2).translate(x,.65,z),k]);put(World.merge(L),iron,T);
  this.glow=new THREE.MeshStandardMaterial({color:0x221808,emissive:new THREE.Color(1,.52,.2),emissiveIntensity:1.3,roughness:.3});put(World.merge([cyl(.24,.2,-.55,3.12,0,'#fff')]),this.glow,T);
  // coaches
  const c='#22433a',C=[B(13,.3,2.3,0,.95,0,k),B(13,1.05,2.7,0,1.6,0,c),B(13,.4,2.7,0,3,0,c),B(13.1,.07,2.76,0,2.12,0,b),B(12.8,.9,2.45,0,2.45,0,'#0d1013'),[new THREE.CylinderGeometry(1.5,1.5,13.3,18,1,false,0,Math.PI).rotateZ(Math.PI/2).rotateX(0).scale(1,.42,.95).translate(0,3.18,0),'#e6ebf2']];for(let x=-6.3;x<=6.4;x+=1.575)C.push(B(.36,.9,2.7,x,2.45,0,c));for(const x of[-5,-3.8,3.8,5])for(const z of[-.8,.8])C.push([new THREE.CylinderGeometry(.45,.45,.12,18).rotateX(Math.PI/2).translate(x,.65,z),k]);
  const W=[];for(let i=0;i<8;i++)W.push(B(1.1,.62,2.54,-5.51+i*1.575,2.46,0,'#fff'));const N=8,cg=new THREE.InstancedMesh(World.merge(C),iron,N),wg=new THREE.InstancedMesh(World.merge(W),this.glow,N),m=new THREE.Matrix4();for(let i=0;i<N;i++){m.setPosition(-23.8-i*13.9,0,0);cg.setMatrixAt(i,m);wg.setMatrixAt(i,m)}for(const q of[cg,wg]){q.frustumCulled=false;q.castShadow=q.receiveShadow=true;T.add(q)}
  T.position.y=.26;this.len=23.8+N*13.9;g.visible=false},
 frame(dt,p,mode){let n=0;while(jumpAt(n)+110<p.s)n++;const J=jumpAt(n),d=J-p.s;if(n!==this.n){this.n=n;this.front=-999;this.called=false;this.dir=n&1?-1:1;this.g.position.set(roadX(J),0,-J);this.train.rotation.y=this.dir<0?Math.PI:0}
  this.g.visible=d<420;if(!this.g.visible)return;
  // aim to have the middle of the train under the car; it speeds up or eases off to stay on time
  const vt=17,want=clamp(48-(d/Math.max(p.speed,14))*vt,-140,48);if(this.front<-900)this.front=want;if(d>0)this.v+=(clamp(vt+(want-this.front)*.7,mode==='race'?5:0,34)-this.v)*Math.min(1,dt*3);else this.v+=(vt-this.v)*Math.min(1,dt);this.front+=this.v*dt;
  this.train.position.x=this.front*this.dir;this.train.visible=this.front<this.len+130;if(!this.called&&d<230&&mode==='race'){this.called=true;toast('TRAIN AHEAD');Snd.horn()}
  if(S.particles&&this.train.visible&&d<300){this.em=(this.em||0)+dt*24;while(this.em>1){this.em--;const R=Math.random;FX.spawn(this.g.position.x+(this.front-1.45)*this.dir,4.3,-J+(R()-.5)*.3,this.v*this.dir*.45+(R()-.5),4+R()*2,(R()-.5)*1.2,1+R()*.7,2+R()*1.2,1,false)}}}
};
