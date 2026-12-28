'use strict';
// Doors: shut until someone walks up, then they swing open and close again behind. They stop bullets and can be broken.
// All of them are drawn as one batch.
const Doors={list:[],mesh:null,scene:null,wait:0,
 add(x,y,z,w,h){const d={x,y,z,w,h,a:0,open:false,gone:false};this.solid(d);this.list.push(d)},
 solid(d){d.box=World.add(d.x,d.y,d.z,d.w,d.h,.16,'wood',{hp:150,hidden:true,door:true})},
 near(d,r){return G.actors.some(a=>a.alive&&!a.st&&Math.abs(a.x-d.x)<d.w/2+r*.4&&Math.abs(a.z-d.z)<r&&Math.abs(a.y-d.y)<2)},
 frame(dt){if(!this.list.length||!View.scene||!G.actors)return;
  if(this.scene!==View.scene||this.count!==this.list.length){this.scene=View.scene;this.count=this.list.length;const m=this.mesh=new THREE.InstancedMesh(Fast.share(View.geo.box),View.material('wood',true),this.count*2),slab=new THREE.Color('#8c5a34'),knob=new THREE.Color('#e8c65a');
   m.frustumCulled=false;m.matrixAutoUpdate=false;m.fixed=true;m.castShadow=false;m.receiveShadow=true;this.list.forEach((d,i)=>{m.setColorAt(i*2,slab);m.setColorAt(i*2+1,knob);this.write(d,i)});View.scene.add(m)}
  const think=(this.wait-=dt)<=0;if(think)this.wait=.1;
  this.list.forEach((d,i)=>{if(d.gone)return;
   if(!d.open&&d.box.dead){d.gone=true;Chips.burst(d.box,1);this.write(d,i);return}
   if(think){if(!d.open&&this.near(d,2)){d.open=true;d.hp=d.box.hp;World.remove(d.box);Sound.noise(380,.14,.22,d)}else if(d.open&&!this.near(d,2.7)){d.open=false;this.solid(d);d.box.hp=d.hp;Sound.noise(260,.1,.25,d)}}
   const to=d.open?1.75:0;if(d.a!==to){d.a=to>d.a?Math.min(to,d.a+dt*7):Math.max(to,d.a-dt*5);this.write(d,i)}})},
 // swung about its left edge
 write(d,i){const m=this.mesh,o=this.o||(this.o=new THREE.Object3D()),c=Math.cos(d.a),s=Math.sin(d.a),hx=d.x-d.w/2;
  for(const[k,u,sx,sy,sz,up]of[[0,d.w/2,d.w,d.h,.12,d.h/2],[1,d.w-.2,.09,.09,.26,1.1]]){o.position.set(hx+c*u,d.y+up,d.z+s*u);o.rotation.set(0,-d.a,0);o.scale.set(d.gone?0:sx,d.gone?0:sy,d.gone?0:sz);o.updateMatrix();m.setMatrixAt(i*2+k,o.matrix)}
  Fast.touch(m.instanceMatrix,i*32,32)}
};
{const gen=World.generate;World.generate=function(...a){Doors.list=[];Doors.scene=null;return gen.apply(this,a)};
 const frame=View.frame;View.frame=function(dt,...a){if(G&&G.live)Doors.frame(dt);return frame.call(this,dt,...a)};
 // bots plan their route straight through a shut door: it opens when they get there
 for(const f of['run','line']){const fn=Nav[f];Nav[f]=function(...a){const was=World.planning;World.planning=true;try{return fn.apply(this,a)}finally{World.planning=was}}}}
