'use strict';
// The volcano: a crater cut into the top of its mountain, the lava in it (which burns), and the glow and smoke above.
const Volcano={
 R:13,mesh:null,puffs:[],
 // The mountain itself is one of Land.PEAKS, so it has a way up like the others.
 carve(W){W.lava=null;if(!Land.island||W.mode==='bomb')return;const[vx,vz]=VOLCANO,R=this.R,each=(r,fn)=>{for(let j=Math.floor((vz-r+SIZE)/STEP);j<=Math.ceil((vz+r+SIZE)/STEP);j++)for(let i=Math.floor((vx-r+SIZE)/STEP);i<=Math.ceil((vx+r+SIZE)/STEP);i++){const d=Math.hypot(i*STEP-SIZE-vx,j*STEP-SIZE-vz);if(d<=r)fn(j*N+i,d)}};
  // the lake lies below the lowest point of the rim
  let rim=1e9;each(R+9,(k,d)=>{if(d>R+3)rim=Math.min(rim,W.heights[k])});const y=rim-4;each(R+4,(k,d)=>{W.heights[k]=mix(y-3,W.heights[k],smooth((d-R+4)/8))});W.lava={x:vx,z:vz,r:R,y}},
 // Anyone standing in it is burnt twice a second.
 burn(dt){const L=World.lava;if(!L||!G||G.phase!=='play'||Spawn.on||(this.t=(this.t||0)-dt)>0)return;this.t=.5;for(const a of G.actors)if(a.alive&&!a.st&&a.y<L.y+.3&&Math.hypot(a.x-L.x,a.z-L.z)<L.r){damage(a,15,null,false,true);if(a===G.me)say('The lava burns!')}},
 paint(kind){return this[kind]||(this[kind]=(()=>{const c=document.createElement('canvas'),n=c.width=c.height=kind==='lake'?256:64,g=c.getContext('2d');
  if(kind==='lake'){const im=g.createImageData(n,n),wrap=(x,z,f)=>{const u=x/n,v=z/n,at=(a,b)=>noise(a*f+9,b*f+4);return mix(mix(at(u,v),at(u-1,v),u),mix(at(u,v-1),at(u-1,v-1),u),v)};
   for(let j=0;j<n;j++)for(let i=0;i<n;i++){const k=Math.min(1,Math.abs(wrap(i,j,6)+wrap(j,i,13)*.4)*3.4),o=(j*n+i)*4,crust=smooth(k*1.5-.35);im.data[o]=mix(255,92,crust);im.data[o+1]=mix(mix(214,104,k),24,crust);im.data[o+2]=mix(mix(96,16,k),16,crust);im.data[o+3]=255}g.putImageData(im,0,0)}
  else{const r=g.createRadialGradient(32,32,0,32,32,32),col=kind==='glow'?'255,120,40,':'70,60,62,';r.addColorStop(0,'rgba('+col+(kind==='glow'?'.8':'.55')+')');r.addColorStop(1,'rgba('+col+'0)');g.fillStyle=r;g.fillRect(0,0,64,64)}
  const t=new THREE.CanvasTexture(c);if(kind==='lake'){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(1.5,1.5)}return t})())},
 build(scene){this.mesh=null;this.puffs=[];const L=World.lava;if(!L)return;
  this.mesh=new THREE.Mesh(new THREE.CircleGeometry(L.r+3,28),new THREE.MeshBasicMaterial({map:this.paint('lake')}));this.mesh.rotation.x=-Math.PI/2;this.mesh.position.set(L.x,L.y,L.z);this.mesh.userData.own=true;scene.add(this.mesh);
  const sprite=(kind,s,y,o)=>{const m=new THREE.Sprite(new THREE.SpriteMaterial({map:this.paint(kind),transparent:true,depthWrite:false,...o}));m.scale.set(s,s,1);m.position.set(L.x,L.y+y,L.z);m.userData.own=true;scene.add(m);return m};
  sprite('glow',62,5,{blending:THREE.AdditiveBlending,opacity:.4});if(!SAVE.potato)for(let i=0;i<(SAVE.perf?5:9);i++)this.puffs.push(sprite('smoke',20,0,{opacity:0}))},
 frame(dt){if(!this.mesh)return;const L=World.lava,t=this.time=(this.time||0)+dt;this.mesh.material.map.offset.set(t*.012%1,Math.sin(t*.09)*.08);
  // each puff climbs, widens, leans with the wind and fades
  this.puffs.forEach((p,i)=>{const k=(t/26+i/this.puffs.length)%1,s=16+k*46;p.position.set(L.x+k*k*46+Math.sin(i*2.4+k*3)*4,L.y+3+k*88,L.z+k*k*24+Math.cos(i*1.7+k*2)*4);p.scale.set(s,s,1);p.material.opacity=Math.min(1,k*7)*Math.pow(1-k,1.3)*.85})}
};
{const peaks=Land.peaks;Land.peaks=function(W){peaks.call(this,W);Volcano.carve(W)};
 const update=Match.update;Match.update=function(dt){update.call(this,dt);Volcano.burn(dt)}}
