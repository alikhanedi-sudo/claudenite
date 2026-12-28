'use strict';
// Drawing less: a full model up close, a light one further off, nothing for what the camera cannot see,
// and a picture size that follows how fast the phone really is.
{const geometry=Joints.geometry;Joints.geometry=function(geo,one){if(!one)return geometry.call(this,geo);const all=new Geo(),B=all.bucket('matte');B.p=[];B.n=[];B.c=[];for(const[s,q]of Object.entries(geo.g)){if(!q.p.length)continue;const c=Art.shade(q,false);for(const v of q.p)B.p.push(v);for(const v of q.n)B.n.push(v);for(const v of c)B.c.push(v)}
  return B.p.length?[['matte',Fast.geometry(B.p,B.n,B.c)]]:[]};
 const body=View.body;View.body=function(...a){return Kit.level(SAVE.potato,()=>body.apply(this,a))};
 View.bodyFar=function(color,skin,hair,style,outfit){const key='f'+[color,skin,hair,style,outfit].join();let j=this.cache.get(key);if(!j){const J=Kit.level(true,()=>Models.character({color,skin,hair,style,outfit}));j={};for(const n in J)j[n]=Joints.geometry(J[n],true);this.cache.set(key,j)}return j};
 const fighter=View.fighter;View.fighter=function(a){let v;if(a.bot){const n=this.made;if(a.outfit===undefined){const k=(n+(G.wear??(G.wear=Math.random()*BOTWEAR.length|0)))%BOTWEAR.length;a.outfit=BOTWEAR[k];a.wearN=k;if(!a.outfit)a.color=COLOURS[k%COLOURS.length][1]}
   // Everyone in the same outfit shares one model.
   this.made=a.wearN??Object.keys(OUTFITS).indexOf(a.outfit);v=fighter.call(this,a);this.made=n+1;v.n=n;v.bot=true}else v=fighter.call(this,a);
  v.owner=a;const near=[],mid=[],j=v.j,L=v.look,walk=o=>{if(o===v.hand)return;for(const c of o.children){if(c.geometry)near.push(c);walk(c)}};walk(v.root);if(!v.bot&&a!==G.me){v.near=near;v.level=0;return v}
  const J=this.bodyFar(L.color,L.skin,L.hair,L.style,L.outfit),put=(n,p,y=0)=>{const g=this.meshes(J[n],p);g.position.y=y;for(const m of g.children){m.visible=false;mid.push(m)}};put('hips',j.hips);put('torso',j.mid.inner||j.mid);put('head',j.head,-.045);for(const[i,s]of[[0,'L'],[1,'R']]){put('leg'+s,j.legs[i].leg);put('shin'+s,j.legs[i].shin);put('arm'+s,j.arms[i].upper);put('fore'+s,j.arms[i].fore)}
  // Fingers and feet are too small to be worth a shadow of their own.
  for(const m of j.arms)for(const g of[m.grip,m.open])for(const c of g.children)c.castShadow=false;v.near=near;v.mid=mid;v.level=0;return v};
 // 0 = full model, 1 = light one.
 View.detail=function(v,level){if(v.level===level||!v.mid)return;v.level=level;for(const m of v.near)m.visible=!level;for(const m of v.mid)m.visible=!!level};
 View.hold=function(v){const n=v.anim,id=n.item&&(n.item.id==='pickaxe'?Shop.tool(v.owner):n.item.id),key=id?id+n.item.r:'';if(key===v.key)return;v.key=key;v.model=id;if(v.gun)v.hand.remove(v.gun);v.gun=id?this.gun(id,n.item.r,undefined,v.bot):null;if(v.gun)v.hand.add(v.gun)};
 // Is a person-sized thing at this spot in front of the camera?
 View.sees=function(x,z){const c=this.cam,f=this.facing,dx=x-c.position.x,dz=z-c.position.z,ahead=dx*f[0]+dz*f[1],side=Math.abs(dx*f[1]-dz*f[0]);return ahead>-4&&side<Math.max(0,ahead)*f[2]+4};
 const frame=View.frame;View.beat=0;View.scale=1;View.slow=0;View.fast=0;View.pace=1/60;
 View.frame=function(dt,w,h){const yaw=G.spec&&G.spec.alive?G.spec.yaw:G.yaw,sm=this.ren.shadowMap;this.beat++;this.facing=[Math.sin(yaw),Math.cos(yaw),Math.tan(this.cam.fov*Math.PI/360)*this.cam.aspect*1.12];
  // The sun barely moves between two frames, so its shadows are drawn on every other one.
  sm.autoUpdate=!G.live||SAVE.quality==='high';if(this.beat&1)sm.needsUpdate=true;if(G.live&&dt>0)this.pacing(dt);return frame.call(this,dt,w,h)};
 // Too slow for a second: draw a slightly smaller picture. Smooth for a good while: go back up.
 View.pacing=function(dt){if(!SAVE.autoRes){if(this.scale!==1){this.scale=1;this.ren.setPixelRatio(this.ratio(this.quality()))}return}
  this.pace+=(dt-this.pace)*.06;const goal=1/Math.min(SAVE.fps||60,60);if(this.pace>goal*1.42){this.slow+=dt;this.fast=0}else if(this.pace<goal*1.12){this.fast+=dt;this.slow=0}else this.slow=Math.max(0,this.slow-dt);
  const to=this.slow>1.1?Math.max(.6,this.scale*.88):this.fast>9?Math.min(1,this.scale*1.09):this.scale;if(to!==this.scale){this.scale=to;this.slow=this.fast=0;this.ren.setPixelRatio(this.ratio(this.quality()))}};
 const ratio=View.ratio;View.ratio=function(q){return ratio.call(this,q)*(this.scale||1)}}
