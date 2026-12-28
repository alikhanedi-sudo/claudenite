'use strict';
// Ziplines from hilltops down to the towns. Every match checks each rope against the buildings that match has, so none goes through a wall.
const Zip={
 lines:[],DROP:2.1,TALL:4.6,
 // Height of the rope at k (0 to 1): a straight line with a little sag.
 rope(L,k){return L.a.y+(L.b.y-L.a.y)*k-L.sag*4*k*(1-k)},
 at(L,t){const k=clamp(t/L.len,0,1);return{x:L.a.x+(L.b.x-L.a.x)*k,y:this.rope(L,k),z:L.a.z+(L.b.z-L.a.z)*k}},
 footing(x,z){if(World.height(x,z)<2||coastDist(x,z)<8)return false;const S=Feel.slope(x,z);return S.s<.75&&!World.near(x,z,1.6).some(b=>!b.ghost&&b.x1>x-1.5&&b.x0<x+1.5&&b.z1>z-1.5&&b.z0<z+1.5)},
 clear(a,b,len,sag){const L={a,b,len,sag};for(let t=2;t<len-2;t+=1.5){const p=this.at(L,t);if(p.y-World.height(p.x,p.z)<(t<9||t>len-9?2:4))return false;for(const o of World.near(p.x,p.z,1))if(!o.ghost&&o.x1>p.x-.8&&o.x0<p.x+.8&&o.z1>p.z-.8&&o.z0<p.z+.8&&o.y1>p.y-2.5&&o.y0<p.y+.4)return false}return true},
 plan(){this.lines=[];if(World.flat)return;const used={},cand=[];
  for(const[mx,mz,mr,mh]of[...MESAS,...MOUNTAINS])for(const p of POIS){const d=Math.hypot(p.x-mx,p.z-mz);if(d>70&&d<230&&mh>p.h+6)cand.push({mx,mz,mr,p,d})}
  cand.sort((a,b)=>a.d-b.d);
  for(const c of cand){if(this.lines.length>=10)break;const key=c.mx+','+c.mz;if(used[key]||(used[c.p.n]||0)>=2)continue;const L=this.fit(c);if(!L)continue;used[key]=1;used[c.p.n]=(used[c.p.n]||0)+1;this.lines.push(L);
   for(const e of[L.a,L.b])World.add(e.x,e.y-this.TALL,e.z,.34,this.TALL+.5,.34,'metal',{hp:1e9})}},
 fit({mx,mz,mr,p,d}){const dx=(p.x-mx)/d,dz=(p.z-mz)/d;
  for(let r=Math.round(mr*.9);r>=0;r-=4)for(const w of[0,.25,-.25]){const c=Math.cos(w),s=Math.sin(w),ax=mx+(dx*c-dz*s)*r,az=mz+(dz*c+dx*s)*r;if(!this.footing(ax,az))continue;
   for(const q of[p.r*.55,p.r*.8,p.r+4,p.r+12])for(const o of[0,9,-9,18,-18]){const bx=p.x-dx*q-dz*o,bz=p.z-dz*q+dx*o;if(!this.footing(bx,bz))continue;const len=Math.hypot(bx-ax,bz-az);if(len<45||len>190)continue;
    const a={x:ax,y:World.height(ax,az)+this.TALL,z:az},b={x:bx,y:World.height(bx,bz)+this.TALL,z:bz},sag=len*.012;if(a.y-b.y<5||!this.clear(a,b,len,sag))continue;return{a,b,len,sag}}}
  return null},
 get on(){return this.lines.length&&!Spawn.on&&G.phase!=='lobby'&&!World.flat},
 // The nearest rope you can reach: from the foot of a mast, or in mid-air as you pass.
 near(a){if(!this.on)return null;let best=null,bd=2.7;for(const L of this.lines){const ux=(L.b.x-L.a.x)/L.len,uz=(L.b.z-L.a.z)/L.len,t=clamp((a.x-L.a.x)*ux+(a.z-L.a.z)*uz,1.2,L.len-1.2),p=this.at(L,t),d=Math.hypot(p.x-a.x,p.z-a.z),up=p.y-this.DROP-a.y;if(d<bd&&up>-2&&up<3.4){bd=d;best={L,t,ux,uz}}}return best},
 grab(a){const n=this.near(a);if(!n||a.mantle)return;const s=n.ux*Math.sin(a.yaw)+n.uz*Math.cos(a.yaw),dir=n.t<4?1:n.t>n.L.len-4?-1:s>=0?1:-1;a.zip={L:n.L,t:n.t,dir,v:clamp((a.vx*n.ux+a.vz*n.uz)*dir,3,20),k:0,ux:n.ux,uz:n.uz,x0:a.x,y0:a.y,z0:a.z,hum:0};a.slide=0;a.emote=null;a.sprinting=a.crouch=false;Sound.noise(2600,.25,.3,a===G.me?null:a)},
 // Letting go keeps your speed, so a rope is also a run-up.
 off(a,hop){const z=a.zip;a.zip=null;a.vy=hop?6:0;if(a===G.me){Feel.buf=Feel.coyote=0;Sound.noise(1500,.12,.25)}},
 ride(a,want,dt){const z=a.zip,L=z.L;z.k=Math.min(1,z.k+dt/.28);const fall=(L.a.y-L.b.y)/L.len*z.dir;z.v+=(clamp(16+fall*14,11,20)-z.v)*Math.min(1,dt*1.7);z.t+=z.dir*z.v*dt;
  const p=this.at(L,z.t),k=smooth(z.k),nx=z.x0+(p.x-z.x0)*k,ny=z.y0+(p.y-this.DROP-z.y0)*k,nz=z.z0+(p.z-z.z0)*k;a.vx=z.ux*z.dir*z.v;a.vz=z.uz*z.dir*z.v;a.vy=0;a.sprinting=false;a.crouch=false;a.slide=0;a.stamina=Math.min(100,a.stamina+22*dt);
  if(z.k>=1&&World.near(nx,nz,.6).some(b=>b.built&&!b.ghost&&b.x1>nx-.35&&b.x0<nx+.35&&b.z1>nz-.35&&b.z0<nz+.35&&b.y1>ny+.3&&b.y0<ny+1.6)){a.vx=a.vz=0;this.off(a);return} // somebody built in the way
  a.x=nx;a.y=Math.max(ny,World.height(nx,nz));a.z=nz;if((z.hum-=dt)<=0){z.hum=.11;Sound.noise(1700+z.v*60,.12,.07,a===G.me?null:a)}
  if(want.jump&&z.k>.5){this.off(a,true);return}
  if(z.t<1.6&&z.dir<0||z.t>L.len-1.6&&z.dir>0){a.vx*=.55;a.vz*=.55;const push=.6;/* step past the mast, not into it */a.x+=-z.uz*push;a.z+=z.ux*push;this.off(a)}},
 // All ropes together are one object.
 build(){this.mesh=null;if(!this.lines.length)return;const N=14,m=new THREE.InstancedMesh(Fast.share(View.geo.box),View.mats.rope||(View.mats.rope=View.lit({color:0x2a2d33,roughness:.7})),this.lines.length*N);let n=0;
  for(const L of this.lines)for(let i=0;i<N;i++){const p=this.at(L,L.len*i/N),q=this.at(L,L.len*(i+1)/N),h=Math.hypot(q.x-p.x,q.z-p.z);/* the box's long side runs from p to q */const l=Math.hypot(h,q.y-p.y),X=(q.x-p.x)/l,Y=(q.y-p.y)/l,Z=(q.z-p.z)/l,w=.07,H=h/l,A=m.instanceMatrix.array;
   [Z/H*w,0,-X/H*w,0,-X*Y/H*w,H*w,-Z*Y/H*w,0,X*(l+.03),Y*(l+.03),Z*(l+.03),0,(p.x+q.x)/2,(p.y+q.y)/2,(p.z+q.z)/2,1].forEach((v,j)=>A[n*16+j]=v);n++}
  m.frustumCulled=false;m.castShadow=false;m.instanceMatrix.needsUpdate=true;View.scene.add(m);this.mesh=m},
 chart(g,X,Z,full){if(!this.lines.length||Spawn.on)return;g.strokeStyle='#ffffffcc';g.lineWidth=full?3:2;g.fillStyle='#fff';for(const L of this.lines){g.beginPath();g.moveTo(X(L.a.x),Z(L.a.z));g.lineTo(X(L.b.x),Z(L.b.z));g.stroke();for(const e of[L.a,L.b]){g.beginPath();g.arc(X(e.x),Z(e.z),full?4.5:3,0,7);g.fill()}}}
};
{const gen=World.generate;World.generate=function(mode){gen.call(this,mode);Zip.plan()};
 const use=Match.usable;Match.usable=function(){const me=G.me;if(me.zip)return{icon:'zip',label:'Let go',run:()=>Zip.off(me)};const u=use.call(this);if(u||me.st||!me.alive||G.car||G.rules.fly)return u;return Zip.near(me)?{icon:'zip',label:'Ride zipline',run:()=>Zip.grab(me)}:null}}
