'use strict';
// Supply drops: the transport plane flies over, a big steel crate slides off its ramp, and a parachute sets it down in orange smoke.
// Also keeps ordinary chests out of walls and furniture.
const Supply={
 W:2.4,H:1.95,SPEED:38,DRAG:1.1,SLIDE:1,flight:null,
 // ---- the drop ----
 // A flat, clear patch inside the next circle; it settles for less room if the circle is crowded.
 site(){const s=G.storm;for(const[room,flat]of[[4.6,.45],[3.4,.8],[2.2,1.4]])for(let t=0;t<60;t++){const a=R(0,6.283),d=R(0,s.nr*.8),x=clamp(s.nx+Math.cos(a)*d,-440,440),z=clamp(s.nz+Math.sin(a)*d,-440,440);if(World.flat)return{x,z};if(!World.free(x-room,z-room,x+room,z+room,2))continue;const h=[[0,0],[2.6,0],[-2.6,0],[0,2.6],[0,-2.6]].map(p=>World.height(x+p[0],z+p[1]));if(Math.max(...h)-Math.min(...h)<flat)return{x,z}}return{x:s.nx,z:s.nz}},
 call(at){const p=at||this.site(),a=R(0,6.283),c={x:p.x,z:p.z,tx:p.x,tz:p.z,y:0,tier:4,supply:true,falling:true,state:'plane',t:0,vy:0,turn:0};
  this.flight={c,dx:Math.sin(a),dz:Math.cos(a),d:-340,y:World.height(p.x,p.z)+68};c.y=this.flight.y;this.carry(c);G.drops.push(c);View.addSupply(c);say('Supply plane inbound');Sound.tone(330,.7,.25);return c},
 // Where the crate sits in the hold, and how far it has slid down the ramp.
 carry(c){const f=this.flight,k=clamp((f.d+this.SPEED/this.DRAG-17+this.SPEED*this.SLIDE)/(this.SPEED*this.SLIDE),0,1),z=-1-16*k*k,d=f.d+z;c.x=c.tx+f.dx*d;c.z=c.tz+f.dz*d;c.y=f.y+.05-Math.max(0,-z-9)*.3;c.turn=Math.atan2(f.dx,f.dz);return k},
 step(dt){const f=this.flight;if(f){f.d+=this.SPEED*dt;if(f.c.state==='plane'&&this.carry(f.c)>=1)Object.assign(f.c,{state:'drop',t:0,vy:-3,dx:f.dx,dz:f.dz});if(f.d>340)this.flight=null}
  for(const c of G.drops){if(!c.supply)continue;
   if(c.state==='drop'){c.t+=dt;const run=-this.SPEED/this.DRAG*Math.exp(-this.DRAG*c.t);c.x=c.tx+c.dx*run;c.z=c.tz+c.dz*run;
    if(c.t<1.1)c.vy-=16*dt;else{if(!c.chute){c.chute=true;Foley.play('crate.chute',c,1)}c.vy+=(-8.5-c.vy)*Math.min(1,dt*2.6)}
    c.y+=c.vy*dt;const g=World.ground(c.x,c.y,c.z,.5);if(c.y<=g&&c.t>2)this.land(c,g)}
   else if(c.open){c.t+=dt;if(!c.low&&c.t>.5){c.low=true;World.remove(c.box);c.box=this.solid(c,.26)}if(c.t>1&&!c.out)this.spill(c)}}},
 solid(c,h){return World.add(c.x,c.y,c.z,this.W,h,this.W,'metal',{hidden:true,hp:1e9})},
 land(c,g){Object.assign(c,{x:c.tx,z:c.tz,y:g,state:'down',falling:false,t:0});c.box=this.solid(c,this.H+.2);World.chests.push(c);View.landSupply(c);Foley.play('crate.land',c,1.3);if(dist(c,G.me)<120)say('Supply crate down. Follow the orange smoke')},
 open(c){c.t=0;Foley.play('crate.latch',c,.9);setTimeout(()=>Foley.play('crate.hiss',c,.9),240);setTimeout(()=>Foley.play('crate.slam',c,1),900)},
 // Each crate rolls its M4, its heavy sniper and an Exotic on their own; the Exotic is the likely one, and no crate comes up empty.
 loot(){const out=[],add=(p,id,r)=>{if(Math.random()<p&&!Content.has(id))out.push({id,r})};add(.5,'m4',5);add(.5,'heavysniper',5);
  if(Math.random()<.75||!out.length){const list=['pistol','smg','rifle','shotgun','sniper'];if(G.mode!=='zero')list.push('launcher');out.push({id:Math.random()<.15&&!Content.has('ghostdeagle')?'ghostdeagle':Content.gun(list),r:6})}return out},
 spill(c){c.out=true;const y=c.y+.3,guns=this.loot();[[-.6,.5],[.6,-.5],[.1,.9]].slice(0,guns.length).forEach(([x,z],i)=>{const l=spawnLoot(c.x+x,y,c.z+z,guns[i]),g=l.y;l.y=g+.1;Loose.toss(l,0,4.2,0,9).wait=1});
  const low=(a,o)=>{const q=Supply.beside(c,a,2.1);Loose.lob(o,c.x,c.y+.5,c.z,q.x,q.y,q.z,R(5,6.4))};// ammunition for whatever came out
  [...new Set(guns.map(g=>WEAPONS[g.id].ammo))].forEach((t,i)=>low(.6+i*.75,{id:'ammo',ammo:t,n:AMMO_PACK[t]*(t==='heavy'?2:5)}));low(3.8,{id:'big',n:2});if(G.rules.build)Object.keys(MATS).forEach((mat,i)=>low(.2+i*2.1,{id:'wood',mat,n:500}));low(5.4,{id:'medkit',n:1})},
 // A clear spot around something, at angle a or the nearest angle that is not inside a wall.
 beside(c,a,r,rise=.6){for(let i=0;i<16;i++){const u=a+(i%2?1:-1)*Math.ceil(i/2)*.39,x=c.x+Math.sin(u)*r,z=c.z+Math.cos(u)*r,y=World.ground(x,c.y+rise,z,.1);if(Math.abs(y-c.y)<.9&&!World.blocker(x,y,z,1,.3)&&!this.wall(c,x,z))return{x,y,z}}return{x:c.x+Math.sin(a)*.7,y:c.y,z:c.z+Math.cos(a)*.7}},
 wall(c,x,z){const y=c.y+1,dx=x-c.x,dz=z-c.z,l=Math.hypot(dx,dz)||1;for(const b of World.near(c.x,c.z,l+1)){if(b.ghost||b.y0>y||b.y1<y||c.x>b.x0&&c.x<b.x1&&c.z>b.z0&&c.z<b.z1)continue;for(let t=.1;t<l;t+=.1){const p=c.x+dx*t/l,q=c.z+dz*t/l;if(p>b.x0&&p<b.x1&&q>b.z0&&q<b.z1)return true}}return false},
 // ---- chests that ended up inside something move to the nearest clear bit of floor ----
 tidy(){this.flight=null;for(const c of World.chests)if(!c.supply)this.settle(c)},
 settle(c){const N=World.near(c.x,c.z,6.5).filter(b=>!b.ghost&&b.y1>c.y-.6&&b.y0<c.y+1.6);
  // Room for the box itself plus the lid that swings up behind it.
  const over=(x,y,z,q)=>{const s=[0,1,0,-1][q],k=[1,0,-1,0][q],f=.44,bk=-.68,cx=x+s*(f+bk)/2,cz=z+k*(f+bk)/2,hx=k?.58:.56,hz=k?.56:.58;let v=0;for(const b of N){const dx=Math.min(cx+hx,b.x1)-Math.max(cx-hx,b.x0),dy=Math.min(y+1.15,b.y1)-Math.max(y+.05,b.y0),dz=Math.min(cz+hz,b.z1)-Math.max(cz-hz,b.z0);if(dx>.005&&dy>.01&&dz>.005)v+=dx*dy*dz}return v};
  const floor=(x,z)=>{let g=World.height(x,z);for(const b of N)if(x>b.x0&&x<b.x1&&z>b.z0&&z<b.z1&&b.y1<=c.y+.45&&b.y1>g)g=b.y1;return g};
  const fit=(x,z,q)=>{const y=floor(x,z);if(Math.abs(y-c.y)>.4)return null;for(const[a,b]of[[.5,.4],[.5,-.4],[-.5,.4],[-.5,-.4]])if(Math.abs(floor(x+a,z+b)-y)>.09)return null;return{y,v:over(x,y,z,q)}};
  let best=null,least=null;const from={x:c.x,y:c.y,z:c.z};for(let r=0;r<=4.2;r+=.3){if(best&&r>best.s+.9)break;const n=r?Math.ceil(r*7):1;for(let i=0;i<n;i++){const a=i/n*6.2832,x=c.x+Math.sin(a)*r,z=c.z+Math.cos(a)*r;if(r>.5&&this.wall(from,x,z))continue;for(let q=0;q<4;q++){const t=fit(x,z,q);if(!t)continue;if(t.v>0){if(!least||t.v+r*.02<least.s)least={x,z,y:t.y,q,s:t.v+r*.02};continue}
     // Best with its back to something and open floor in front.
     const s=[0,1,0,-1][q],k=[1,0,-1,0][q],hit=(d,h)=>N.some(b=>b.y1>t.y+.5&&b.y0<t.y+h&&x+s*d>b.x0&&x+s*d<b.x1&&z+k*d>b.z0&&z+k*d<b.z1),score=r+(hit(1.1,1)?1.2:0)+(hit(.7,1)?2:0)+(hit(-.95,1)||hit(-1.3,1)?0:.8)+(q?.05:0);if(!best||score<best.s)best={x,z,y:t.y,q,s:score}}}}
  const b=best||least;if(b){c.x=b.x;c.z=b.z;c.y=b.y;c.ry=[0,Math.PI/2,Math.PI,-Math.PI/2][b.q]}},
 // ---- the crate ---- walls lean out on hinges along the bottom edge; each is built facing +x
 part:{
  base(){const g=new Geo(),m='metal',W=Supply.W;g.cbox(m,'#5a646d',0,.17,0,W,.18,W,{c:.03});for(const z of[-.8,0,.8])g.cbox('matte','#23282e',0,.05,z,W-.1,.1,.24,{c:.02});g.cbox('matte','#1c2025',0,.265,0,W-.3,.02,W-.3,{c:.005});
   for(const x of[-.55,.55]){g.cbox('matte','#2b3138',x,.29,0,.5,.05,1.5,{c:.012});for(const z of[-.5,.5])g.cbox('matte','#ff8a2a',x,.33,z,.34,.04,.1,{c:.012})}for(const x of[-1,1])g.cbox('matte','#ffe0a0',x*.98,.282,0,.05,.02,1.7,{c:.005});return g},
  wall(){const g=new Geo(),m='metal',W=Supply.W,H=Supply.H-.26,c='#8f9aa4',f='#66717b',o='#f0862c';g.cbox(m,c,-.05,H/2,0,.06,H-.04,W-.06,{c:.008});
   for(let i=0;i<7;i++){const z=-.87+i*.29;if(!Geo.lo||i%2)g.cbox(m,'#a9b4bd',-.005,H/2,z,.05,H-.34,.13,{c:.018})}
   for(const y of[.08,H-.08])g.cbox(m,f,.005,y,0,.1,.16,W,{c:.022});for(const z of[-W/2+.09,W/2-.09])g.cbox(m,f,.008,H/2,z,.108,H,.18,{c:.022});
   // hazard band, corner plates, latches and handles
   for(let i=0;i<(Geo.lo?6:12);i++){const n=Geo.lo?6:12,w=(W-.44)/n;g.cbox('matte',i%2?'#1d2125':'#ffc02e',.036,.36,-W/2+.22+w*(i+.5),.03,.13,w,{c:.003})}
   for(const z of[-1,1])for(const y of[.13,H-.13]){g.cbox('matte',o,.05,y,z*(W/2-.13),.05,.24,.24,{c:.03});g.rod(m,'#c9d0d6',[.07,y,z*(W/2-.13)],[.092,y,z*(W/2-.13)],.035,.028,8)}
   for(const z of[-.6,.6]){g.cbox(m,'#c9d0d6',.075,H-.06,z,.06,.24,.16,{c:.014});g.cbox('matte','#1d2125',.105,H-.1,z,.03,.1,.08,{c:.008})}for(const z of[-.35,.35])g.rod(m,'#23282e',[.05,H*.5-.16,z*.72],[.05,H*.5+.0,z*.72],.001,.001,4);
   // painted badge
   const disc=(r,n)=>Array.from({length:n},(_,i)=>{const a=i/n*Math.PI*2;return[Math.sin(a)*r,H*.6+Math.cos(a)*r]});g.prism('matte','#26314d',disc(.36,Geo.lo?8:22),.075,-.0,.004);g.prism('matte','#ffd257',Plane.star(.29,0,H*.6),.1,-.0,.003);
   // padded inside
   g.cbox('cloth','#22272c',-.1,H/2,0,.05,H-.26,W-.36,{c:.02});for(let i=0;i<3;i++)g.cbox('cloth','#2e353b',-.13,H*.24+i*H*.25,0,.04,.3,W-.5,{c:.02});return g},
  lid(){const g=new Geo(),m='metal',W=Supply.W;g.cbox(m,'#7c8791',0,.09,0,W+.08,.18,W+.08,{c:.045});for(const x of[-.72,0,.72])g.cbox(m,'#a9b4bd',x,.195,0,.34,.05,W-.4,{c:.02});for(const x of[-1,1])for(const z of[-1,1]){g.cbox('matte','#f0862c',x*(W/2-.1),.14,z*(W/2-.1),.3,.16,.3,{c:.04});g.rod(m,'#c9d0d6',[x*.98,.2,z*.98],[x*.98,.34,z*.98],.05,.05,8)}
   for(const z of[-1,1])for(let i=0;i<8;i++)g.cbox('matte',i%2?'#1d2125':'#ffc02e',-.77+i*.22,.09,z*(W/2+.036),.22,.09,.02,{c:.003});g.rod('matte','#ff7a22',[0,.2,0],[0,.36,0],.12,.1,10);g.cbox('cloth','#22272c',0,-.01,0,W-.3,.04,W-.3,{c:.01});return g},
  chute(){const g=new Geo(),n=Geo.lo?10:20,rows=Geo.lo?3:6,Rr=3.7,P=(i,j)=>{const a=i/n*Math.PI*2,t=j/rows*1.42,puff=1+.035*Math.cos(a*n/2*2)*Math.sin(t),r=Math.sin(t)*Rr*puff;return[Math.sin(a)*r,6.2+Math.cos(t)*2.5,Math.cos(a)*r]},nor=p=>{const v=[p[0]/Rr,(p[1]-6.2)/2,p[2]/Rr],l=Math.hypot(...v)||1;return v.map(q=>q/l)};
   for(let i=0;i<n;i++)for(let j=0;j<rows;j++){const col=(i>>1)%2?'#f2ede0':'#f0762a',a=P(i,j),b=P(i,j+1),c=P(i+1,j+1),d=P(i+1,j),N=[a,b,c,d].map(nor);g.quad('cloth',col,a,b,c,d,N);const k=q=>q.map(v=>-v);g.quad('cloth',shade(col,.72),a,d,c,b,[k(N[0]),k(N[3]),k(N[2]),k(N[1])])}
   for(let i=0;i<n;i+=2){const p=P(i,rows),a=Math.atan2(p[0],p[2]),x=Math.sign(Math.sin(a+.01))*.98,z=Math.sign(Math.cos(a+.01))*.98;g.rod('matte','#d8d2c2',p,[x*.35,3.1,z*.35],.014,.014,4)}for(const x of[-1,1])for(const z of[-1,1])g.rod('matte','#23282e',[x*.35,3.1,z*.35],[x*.98,2.25,z*.98],.03,.03,5);return g}},
 cloud(){return this.tex||(this.tex=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');for(let i=0;i<9;i++){const a=i*2.4,r=i?13:0,x=32+Math.sin(a)*r,y=32+Math.cos(a)*r,s=i?16:26,q=g.createRadialGradient(x,y,0,x,y,s);q.addColorStop(0,'rgba(255,255,255,.34)');q.addColorStop(.5,'rgba(255,255,255,.15)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,64,64)}return new THREE.CanvasTexture(c)})())},
 build(c){const V=View,s=V.scene,g=new THREE.Group(),put=(k,p)=>V.meshes(V.shapes('crate-'+k,()=>Supply.part[k]()),p,!SAVE.potato),v={g,walls:[],puffs:[]};s.add(g);put('base',g);
  for(let i=0;i<4;i++){const turn=new THREE.Group(),h=new THREE.Group();turn.rotation.y=i*Math.PI/2;g.add(turn);turn.add(h);h.position.set(this.W/2-.03,.26,0);put('wall',h);v.walls.push(h)}
  v.lid=new THREE.Group();g.add(v.lid);put('lid',v.lid);v.chute=new THREE.Group();g.add(v.chute);put('chute',v.chute);
  const n=SAVE.potato?8:SAVE.perf?14:26;for(let i=0;i<n;i++){const p=new THREE.Sprite(new THREE.SpriteMaterial({map:this.cloud(),transparent:true,opacity:0,depthWrite:false}));p.visible=false;s.add(p);v.puffs.push({p,k:(i+.5)/n,a:i*2.399,r:Math.sin(i*12.9)*.5+.5})}
  const beam=v.beam=new THREE.Mesh(V.geo.cyl,new THREE.MeshBasicMaterial({color:0xffa04a,transparent:true,opacity:.22,depthWrite:false}));beam.scale.set(.16,110,.16);s.add(beam);c.view=v;c.seen=G.tick;V.supplies.set(c,v);this.pose(c,0)},
 // ---- picture ----
 pose(c,dt){const v=c.view,g=v.g,t=c.open?c.t:0,me=G.me,E=ease,hang=c.state==='drop'&&c.chute;g.visible=c.state!=='plane'||Plane.g&&Plane.g.visible;v.time=(v.time||0)+dt;
  const sway=c.state==='drop'?Math.min(1,c.t/2):0,T=v.time;g.position.set(c.x,c.y,c.z);g.rotation.set(Math.sin(T*1.5)*.09*sway,c.state==='down'?0:c.turn+(c.state==='drop'?Math.sin(T*.5)*.4:0),Math.cos(T*1.2)*.09*sway);
  if(c.state==='down'){v.fall=(v.fall||0)+dt;const q=Math.exp(-v.fall*7)*Math.sin(v.fall*26)*.05;g.position.y+=v.fall<.6?q:0}
  // the canopy pops open, and folds away sideways after landing
  const ch=v.chute;if(hang){const k=clamp((c.t-1.1)/.55,0,1),o=1+Math.sin(k*Math.PI)*.18;ch.visible=true;ch.scale.set(E(k)*o+.02,.55+.45*E(k),E(k)*o+.02);v.fold=0}else if(c.state==='down'&&(v.fold===0||v.fold>0)&&v.fold<1.6){v.fold+=dt;const k=clamp(v.fold/1.5,0,1);ch.visible=k<1;ch.scale.set(1-k*.15,Math.max(.03,1-E(k)*.97),1-k*.15);ch.position.set(k*3.4,0,k*1.2)}else ch.visible=false;
  // walls crash down with a small bounce; the lid is blown up and over the back
  const u=clamp((t-.5)/.42,0,1),b=t>.92?Math.exp(-(t-.92)*7)*Math.abs(Math.sin((t-.92)*13))*.2:0;v.walls.forEach((h,i)=>{const w=clamp((t-.5-i*.035)/.42,0,1);h.rotation.z=-(w*w*1.62-(w>=1?b:0))});
  const L=v.lid,top=this.H-.02,j=clamp((t-.3)/1.05,0,1);if(!t)L.position.set(0,top,0);else if(!j){L.position.set(Math.sin(t*90)*.012,top+t*.06,0)}else{L.position.set(.25*j,top+5.6*j-(5.6+top-.34)*j*j,-3.75*j)}L.rotation.set(-Math.PI*j,j*.35,0);
  v.beam.visible=!c.open&&c.state!=='plane';v.beam.position.set(c.x,c.y+57.5,c.z);v.beam.material.opacity=.16+.06*Math.sin(T*3);this.smoke(c,v,dt,T,me)},
 smoke(c,v,dt,T,me){const far=Math.hypot(c.x-me.x,c.z-me.z)>260,on=!far&&c.state!=='plane',white=c.open,t=c.t,fade=white?clamp((t-.28)/.35,0,1)*clamp((15-t)/6,0,1):1,fall=c.state==='drop',thick=white?clamp(1.15-t/14,.35,1):1;
  for(const q of v.puffs){const p=q.p;if(!on||fade<=0){p.visible=false;continue}
   const life=white?2.6+q.r*1.6:4.2,u=white?(t-.28)/life-q.k*.4:T/life+q.k,k=u%1,m=p.material;if(u<0){p.visible=false;continue}
   p.visible=true;let x,y,z,s;const a=q.a+T*.12;
   if(white){const e=1-Math.pow(1-k,2.4),r=.35+e*(2.3+q.r*1.5);x=Math.sin(a)*r;z=Math.cos(a)*r;y=.35+e*(.4+q.r*2.3)+(q.k>.6?k*1.8:0);s=1.3+e*3;m.opacity=Math.min(1,k*14)*Math.pow(1-k,.8)*1.0*fade*thick;const w=.72+q.r*.2;m.color.setRGB(w,w*1.01,w*1.03)}
   else{const h=fall?-1:1;y=fall?2.4+k*7:2.45+k*9.5;x=Math.sin(a*1.7+k*3)*(.12+k*.9)+k*k*2.6;z=Math.cos(a*1.3+k*2.4)*(.12+k*.9);s=1.1+k*3.6;m.opacity=Math.min(1,k*10)*Math.pow(1-k,1.2)*.9*(h<0?.7:1);const w=1-k*.12+q.r*.05;m.color.setRGB(w,.42+k*.2,.12+k*.22)}
   p.position.set(c.x+x,c.y+y,c.z+z);p.scale.set(s,s,1)}},
 frame(dt){for(const c of View.supplies.keys())this.pose(c,dt)},
 // The same plane that brought you in, passing over with its ramp down.
 plane(dt){const f=this.flight,s=Plane.g,me=G.me;s.visible=!!f&&G.live;if(!f||!G.live)return 0;Plane.pilot.o.visible=false;const x=f.c.tx+f.dx*f.d,z=f.c.tz+f.dz*f.d;s.position.set(x,f.y,z);s.rotation.y=Math.atan2(f.dx,f.dz);const t=Plane.t+=dt;for(const p of Plane.props)p.rotation.z=t*23;
  const o=ease((f.d+260)/110)*(1-ease((f.d-40)/110));Plane.door.rotation.x=.265-o*.56;Plane.lid.rotation.x=.265-o*.9;Plane.arms.visible=o>.97;Plane.lamps[0].visible=o<.97;Plane.lamps[1].visible=o>=.97;return clamp(1-Math.hypot(x-me.x,z-me.z,f.y-me.y)/330,0,1)*.9}};
{const gen=World.generate;World.generate=function(...a){const r=gen.apply(this,a);if(!this.flat)Supply.tidy();return r};
 const loot=View.addLoot;View.addLoot=function(l){loot.call(this,l);const g=WEAPONS[l.id]?.only&&this.lootMeshes&&this.lootMeshes.get(l);if(g){g.scale.setScalar(1.45);g.big=1.45}};
 View.addSupply=c=>Supply.build(c);View.landSupply=()=>{};
 const open=View.openChest;View.openChest=function(c){if(c.supply)Supply.open(c);else open.call(this,c)}}
