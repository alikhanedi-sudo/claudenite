'use strict';
// Rendering only. Static scenery is instanced per material and map chunk so it culls cheaply.
const View={
 tmpColor:null,tmpB:null,ren:null,cam:null,scene:null,mats:{},geo:null,pool:{},made:0,down:null,tmp:null,vm:null,
 init(holder){this.ren=new THREE.WebGLRenderer({antialias:SAVE.aa&&!SAVE.potato,powerPreference:'high-performance'});this.ren.shadowMap.type=THREE.PCFSoftShadowMap;holder.prepend(this.ren.domElement);
  this.cam=new THREE.PerspectiveCamera(70,16/9,.15,2600);this.down=new THREE.Vector3(0,-1,0);this.tmpColor=new THREE.Color();this.tmpB=new THREE.Color();this.tmp=new THREE.Vector3();this.geo={box:new THREE.BoxGeometry(1,1,1),ball:new THREE.SphereGeometry(1,10,8),cyl:new THREE.CylinderGeometry(1,1,1,10),cone:new THREE.ConeGeometry(1,1,8),rock:new THREE.DodecahedronGeometry(1),blade:new THREE.ConeGeometry(.12,.55,3)}},
 SKINS:{wood:['#9b7148','plank'],plank:['#c59a62','plank'],siding:['#d9d2bd','plank'],brick:['#b0654c','brick'],concrete:['#b3b4b0','noise'],stone:['#9aa0a8','stone'],sandstone:['#d9b67c','stone'],cobalt:['#2f6390','ridge'],crimson:['#a63c30','ridge'],metal:['#7e8b96','ridge'],rust:['#a06038','ridge'],camo:['#6b7048','noise'],roof:['#6a4a42','ridge'],cloth:['#46647a','noise'],glass:['#59636a','window'],bark:['#63462e','plank'],rock:['#8b8a85','rock'],
  grass:['#8a9a78','noise'],snow:['#f1f5fa','noise'],trim:['#efe7d6','noise'],teal:['#4f8a8b','plank'],sign:['#b8463a','plank'],dark:['#2b2f37','noise'],rug:['#a8453f','noise'],fabric:['#5a7390','noise'],appliance:['#dfe4e8','noise'],picture:['#d9b45a','noise'],lamp:['#ffe9a8','noise'],hay:['#d6b45c','noise']},
 skinTexture(k){return Art.texture(k)},
 get textured(){return SAVE.textures&&!SAVE.potato},
 // The one place lit materials are made: potato mode swaps in the cheapest kind.
 lit(o){if(!SAVE.potato)return new THREE.MeshStandardMaterial(o);const{roughness,metalness,...plain}=o;return new THREE.MeshLambertMaterial(plain)},
 // Instanced scenery shares one material per texture and carries its colour per instance.
 material(name,inst){const[c,k]=this.SKINS[name]||[name,'noise'],key=(inst?'i'+k:'m'+name)+(this.textured?'':'#f');if(this.mats[key])return this.mats[key];
  const mat=this.mats[key]=Art.worldMaterial(this.lit({color:new THREE.Color(inst?'#ffffff':c),map:this.textured?this.skinTexture(k):null,roughness:.92}));if(k==='window')Object.assign(mat,{transparent:true,opacity:.5,depthWrite:false});return mat},
 flat(color){const k='f'+color;return this.mats[k]||(this.mats[k]=this.lit({color,roughness:.8}))},
 glow(color){const k='g'+color;return this.mats[k]||(this.mats[k]=new THREE.MeshBasicMaterial({color}))},
 part(geo,mat,x,y,z,sx,sy,sz,parent){const m=new THREE.Mesh(this.geo[geo],mat);m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.castShadow=m.receiveShadow=true;(parent||this.scene).add(m);return m},
 // list items: {x,y,z,sx,sy,sz,ry,owner,color}. One instanced mesh per map chunk.
 instances(list,geometry,material,shadow,size=125){
  const chunks=new Map();for(const i of list){const k=Math.floor(i.x/size)*100+Math.floor(i.z/size);(chunks.get(k)||chunks.set(k,[]).get(k)).push(i)}
  const dummy=new THREE.Object3D(),tint=new THREE.Color(),out=[];
  for(const items of chunks.values()){const g=Fast.share(geometry),mesh=new THREE.InstancedMesh(g,material,items.length);let cx=0,cy=0,cz=0,far=0;for(const i of items){cx+=i.x/items.length;cy+=i.y/items.length;cz+=i.z/items.length}
   items.forEach((i,n)=>{dummy.position.set(i.x,i.y,i.z);dummy.rotation.set(0,i.ry||0,0);dummy.scale.set(i.sx,i.sy,i.sz);dummy.updateMatrix();mesh.setMatrixAt(n,dummy.matrix);if(i.color)mesh.setColorAt(n,tint.set(i.color));far=Math.max(far,Math.hypot(i.x-cx,i.y-cy,i.z-cz)+Math.max(i.sx,i.sy,i.sz)*8);if(i.owner)(i.owner.inst||(i.owner.inst=[])).push([mesh,n])});
   if(!geometry.boundingSphere)geometry.computeBoundingSphere();const own=geometry.boundingSphere,all=own.center.length()+own.radius;
   // This three.js leaves culling off for instanced models. The sphere must hold every whole model, or one would vanish at the screen edge.
   g.boundingSphere=new THREE.Sphere(new THREE.Vector3(cx,cy,cz),items.reduce((r,i)=>Math.max(r,Math.hypot(i.x-cx,i.y-cy,i.z-cz)+all*Math.max(i.sx,i.sy,i.sz)),0));mesh.frustumCulled=true;mesh.userData.culled=true;mesh.castShadow=shadow!==false;mesh.receiveShadow=true;Object.assign(mesh.userData,{x:cx,z:cz,r:far});mesh.matrixAutoUpdate=false;this.scene.add(mesh);this.chunks.push(mesh);out.push(mesh)}
  return out},
 // Ground colour: biome, then forest floor, beach, cliffs and roadside, all blended.
 groundColor(x,z,h){this.splat=[0,0,0,1];if(World.flat)return this.tmpColor.set((Math.floor(x/6)+Math.floor(z/6))%2?'#6f7f8c':'#67757f');
  const C=this.tints||(this.tints=Object.fromEntries(Object.entries({grass:'#548a3a',grass2:'#689a42',woods:'#3f7436',sand:'#dcbf85',sand2:'#cfa86c',snow:'#eef3f9',snow2:'#d4e0e8',beach:'#d8c793',bed:'#5a4c3a',mud:'#6e5034',rock:'#8b8b88',redrock:'#a8754e',road:'#b9ad95',ice:'#a9d6ea'}).map(([k,v])=>[k,new THREE.Color(v)]))),c=this.tmpColor;
  const snow=snowAt(x,z),des=desertAt(x,z),m=smooth(.5+noise(x/34,z/34)),wood=forestAt(x,z);
  let sand=des*(1-snow),stone=0;
  c.copy(C.grass).lerp(C.grass2,m).lerp(C.woods,wood*.85).lerp(this.tmpB.copy(C.sand).lerp(C.sand2,m),des).lerp(this.tmpB.copy(C.snow).lerp(C.snow2,Math.max(m*.5,wood*.8)),snow);
  if(coastDist(x,z)<12&&h<1.6||causeway(x,z)>.5){c.lerp(snow>.5?C.snow2:C.beach,.85);sand=Math.max(sand,1-snow)}
  const steep=Math.hypot(World.height(x+4,z)-World.height(x-4,z),World.height(x,z+4)-World.height(x,z-4))/8;
  if(steep>.62){stone=smooth((steep-.62)/.4);c.lerp(des>.5?C.redrock:C.rock,stone)}else if(h>26&&des<.5)c.lerp(C.snow,smooth((h-26)/10));
  if(h<WATER+.5)c.lerp(C.bed,smooth((WATER+.5-h)*1.4));
  // wet, trodden mud along every waterline
  if(h<WATER+3&&snow<.5){const k=smooth((WATER+3-h)/1.3);c.lerp(C.mud,k*.95);sand=Math.max(sand,k*.6);stone*=1-k}
  const rd=roadDist(x,z);if(rd<7){const k=smooth((7-rd)/3);c.lerp(snow>.5?C.snow2:C.road,.6*k);sand=Math.max(sand,k*.3*(1-snow))}
  const ice=World.iceAt;if(ice&&Math.hypot(x-ice.x,z-ice.z)<ice.r)c.copy(C.ice);
  const sw=snow*(1-stone),aw=Math.min(sand,1-sw)*(1-stone);this.splat=[Math.max(0,1-sw-aw-stone),aw,sw,stone];
  return c},
 // The ground is cut into tiles so anything off screen is skipped.
 terrain(){const T=25,base=this.lit({vertexColors:true,roughness:.96}),mat=this.textured?Art.groundMaterial(base):base,H=World.heights,ht=(i,j)=>H[clamp(j,0,N-1)*N+clamp(i,0,N-1)];
  for(let tj=0;tj<N-1;tj+=T)for(let ti=0;ti<N-1;ti+=T){const w=Math.min(T,N-1-ti),d=Math.min(T,N-1-tj);
   // open sea needs no ground at all
   let dry=false;for(let j=0;j<=d&&!dry;j++)for(let i=0;i<=w;i++)if(ht(ti+i,tj+j)>-5.5){dry=true;break}if(!dry&&(!World.flat||World.sea))continue;
   const pos=[],nor=[],col=[],splat=[],idx=[];
   for(let j=0;j<=d;j++)for(let i=0;i<=w;i++){const gi=ti+i,gj=tj+j,x=gi*STEP-SIZE,z=gj*STEP-SIZE,h=ht(gi,gj);pos.push(x,h,z);const nx=ht(gi-1,gj)-ht(gi+1,gj),nz=ht(gi,gj-1)-ht(gi,gj+1),l=Math.hypot(nx,2*STEP,nz);nor.push(nx/l,2*STEP/l,nz/l);
    const c=this.groundColor(x,z,h),v=1+noise(x/9,z/9)*.05;col.push(c.r*v,c.g*v,c.b*v);splat.push(...this.splat)}
   for(let j=0;j<d;j++)for(let i=0;i<w;i++){const p=j*(w+1)+i,q=p+1,r=p+w+1,s=r+1;idx.push(p,r,q,r,s,q)}
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setAttribute('splat',new THREE.Float32BufferAttribute(splat,4));g.setIndex(idx);g.computeBoundingSphere();
   const m=new THREE.Mesh(g,mat);m.receiveShadow=true;m.userData.own=true;m.matrixAutoUpdate=false;this.scene.add(m)}
  const ripple=this.textured?Art.texture('water'):null;if(ripple)ripple.repeat.set(420,420);this.ripple=ripple;const water=new THREE.Mesh(new THREE.PlaneGeometry(6000,6000),World.sea?new THREE.MeshBasicMaterial({color:0xff6a1e,map:ripple}):this.lit({color:0x3484a6,map:ripple,transparent:!SAVE.potato,opacity:SAVE.potato?1:.86,roughness:.2,metalness:.15}));water.rotation.x=-Math.PI/2;water.position.y=WATER;water.userData.own=true;this.scene.add(water)},
 // Road ribbons, grouped by map square. Bridges get a plank deck with sides.
 roads(){if(World.flat)return;const tiles=new Map(),c=new THREE.Color();
  const tile=(x,z)=>{const k=Math.floor(x/160)+','+Math.floor(z/160);let t=tiles.get(k);if(!t)tiles.set(k,t={pos:[],col:[]});return t};
  const quad=(t,color,a,b,d,e)=>{c.set(color);for(const v of[a,b,d,a,d,e]){t.pos.push(v[0],v[1],v[2]);t.col.push(c.r,c.g,c.b)}};
  // Laid in layers by height: verge, pavement, asphalt, paint. Where roads meet, the asphalt of one simply covers the other's pavement, so junctions have no seams.
  const VERGE=.07,PAVE=.11,TAR=.16,PAINT=.19;
  ROADS.forEach(line=>{
   const side=line.map((p,i)=>{const a=line[Math.max(0,i-1)],b=line[Math.min(line.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[-(b[1]-a[1])/l,(b[0]-a[0])/l]});
   const inTown=p=>POIS.some(q=>!/lighthouse|dome|ice/.test(q.kind)&&Math.hypot(p[0]-q.x,p[1]-q.z)<q.r+6);
   // another road within reach of a stretch's verge means a junction: no paint runs across it
   const cross=k=>{const u=line[k-1],v=line[k];if(!u||!v)return false;const mx=(u[0]+v[0])/2,mz=(u[1]+v[1])/2;return[-1,1].some(e=>roadDist(mx+side[k][0]*e*(ROAD_HALF+1.4),mz+side[k][1]*e*(ROAD_HALF+1.4))<ROAD_HALF)};
   // round off each end of a road so two that meet leave no notch
   for(const p of[line[0],line[line.length-1]]){if(p[2])continue;const cold=snowAt(p[0],p[1])>.5,t=tile(p[0],p[1]),town=inTown(p);
    for(const[r,color,up]of[[ROAD_HALF+(town?2:.4),town?(cold?'#dfe6ee':'#aeaba4'):cold?'#f4f7fb':'#b9ad95',town?PAVE:VERGE],[ROAD_HALF,'#555b65',TAR]])
     for(let k=0;k<16;k++){const v=q=>{const x=p[0]+Math.cos(q)*r,z=p[1]+Math.sin(q)*r;return[x,World.height(x,z)+up,z]},o=[p[0],World.height(p[0],p[1])+up,p[1]];quad(t,color,o,v(k*.3927),v((k+1)*.3927),o)}}
   for(let i=1;i<line.length;i++){const a=line[i-1],b=line[i],br=a[2]||b[2],t=tile(a[0],a[1]),cold=snowAt(a[0],a[1])>.5;
    const at=(f,off,up)=>{const x=mix(a[0],b[0],f)+mix(side[i-1][0],side[i][0],f)*off,z=mix(a[1],b[1],f)+mix(side[i-1][1],side[i][1],f)*off;return[x,(br?DECK+.03:World.height(x,z))+(up||0),z]};
    // each stretch is halved along its length so it hugs the ground instead of letting it poke through
    const strip=(o0,o1,color,up,f0=0,f1=1)=>{const m=(f0+f1)/2;for(const[u,v]of[[f0,m],[m,f1]])quad(t,color,at(u,o0,up),at(u,o1,up),at(v,o1,up),at(v,o0,up))};
    if(br){strip(-ROAD_HALF-.3,ROAD_HALF+.3,i%2?'#8a6844':'#7d5d3c',TAR);for(const s of[-ROAD_HALF-.3,ROAD_HALF+.3]){quad(t,'#5b432c',at(0,s,TAR),at(0,s,-.55),at(1,s,-.55),at(1,s,TAR));quad(t,'#6e5237',at(0,s,.9),at(0,s,1.02),at(1,s,1.02),at(1,s,.9))}continue}
    for(let k=-2;k<2;k++)strip(k*ROAD_HALF/2,(k+1)*ROAD_HALF/2,'#555b65',TAR);
    const town=inTown(a),edge=cold?'#f4f7fb':'#e4e0d4';
    for(const e of[-1,1]){if(town){strip(e*ROAD_HALF,e*(ROAD_HALF+1),cold?'#dfe6ee':'#aeaba4',PAVE);strip(e*(ROAD_HALF+1),e*(ROAD_HALF+2),cold?'#dfe6ee':'#aeaba4',PAVE);strip(e*ROAD_HALF,e*(ROAD_HALF+.22),'#d9d6cc',PAVE+.02)}
     else strip(e*ROAD_HALF,e*(ROAD_HALF+.45),cold?'#f4f7fb':'#b9ad95',VERGE)}
    if(cross(i))continue;for(const e of[-1,1])strip(e*(ROAD_HALF-.45),e*(ROAD_HALF-.25),edge,PAINT);
    if(town&&(cross(i-1)||cross(i+1)))for(let k=-3;k<=2;k++)strip(k+.2,k+.75,edge,PAINT,.1,.9);else if(i%2)strip(-.12,.12,'#f0c94a',PAINT)}});
  const mat=Art.worldMaterial(this.lit({vertexColors:true,map:this.textured?Art.texture('noise'):null,roughness:.96,side:THREE.DoubleSide}));
  for(const t of tiles.values()){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(t.pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(t.col,3));g.computeVertexNormals();g.computeBoundingSphere();const m=new THREE.Mesh(g,mat);m.receiveShadow=true;m.userData.own=true;m.matrixAutoUpdate=false;this.scene.add(m)}},
 // Grass clumps and flowers live in a patch that follows the camera, so a huge map costs no more than a small one.
 meadow(q){this.tufts=this.blooms=null;const n=World.flat?0:Math.min(2600,Math.round(q.grass*.55));if(!n)return;
  const patch=(key,make,count)=>{const[part]=this.shapes(key,make),mat=this.mats[key]||(this.mats[key]=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95,side:THREE.DoubleSide})),m=new THREE.InstancedMesh(Fast.share(part[1]),mat,count);m.frustumCulled=false;m.receiveShadow=true;m.userData.own=true;this.scene.add(m);return m};
  this.tufts=patch('gtuft',()=>Scenery.tuft(),n);this.blooms=patch('gbloom',()=>Scenery.bloom(),Math.round(n/11));
  const tint=new THREE.Color('#9dbb5c');for(let i=0;i<n;i++)this.tufts.setColorAt(i,tint);const petals=['#ffffff','#ffd84a','#c89bff','#ff8f7a'];for(let i=0;i<this.blooms.count;i++)this.blooms.setColorAt(i,tint.set(petals[i%4]));
  this.seeds=Array.from({length:n},()=>[R(0,64),R(0,64),R(.7,1.35),R(.65,1.25),R(0,6)]);this.meadowAt=null},
 sowMeadow(x,z){const m=this.tufts;if(!m)return;const all=!this.meadowAt||Math.abs(x-this.meadowAt[0])+Math.abs(z-this.meadowAt[1])>16;let changed=false;this.meadowAt=[x,z];const d=this.dummy||(this.dummy=new THREE.Object3D()),wrap=(v,c)=>c+((((v-c)%64)+96)%64)-32,tint=this.tuftTint||(this.tuftTint=new THREE.Color()),white=this.white||(this.white=new THREE.Color('#ffffff'));
  // A slice of the patch is looked at each frame, and only tufts that came round to the other side are planted again.
  const seeds=this.seeds,from=all||!(this.sown<seeds.length)?0:this.sown,to=all?seeds.length:Math.min(seeds.length,from+Math.ceil(seeds.length/11));this.sown=all?0:to;for(let i=from;i<to;i++){const e=seeds[i],[sx,sz,w,h,ry]=e,px=wrap(sx,x),pz=wrap(sz,z);if(e[5]===px&&e[6]===pz)continue;e[5]=px;e[6]=pz;changed=true;const y=World.height(px,pz),show=Spawn.on?Spawn.grassy(px,pz):y>.2&&y<20&&roadDist(px,pz)>4.4&&!Stops.paved(px,pz)&&snowAt(px,pz)<.4&&desertAt(px,pz)<.4;
   d.position.set(px,y-.02,pz);d.rotation.set(0,ry,0);d.scale.set(show?w:0,show?h:0,show?w:0);d.updateMatrix();m.setMatrixAt(i,d.matrix);if(show)m.setColorAt(i,tint.copy(this.tints.grass).lerp(this.tints.grass2,smooth(.5+noise(px/34,pz/34))).lerp(this.tints.woods,forestAt(px,pz)*.85).lerp(white,.13));
   if(i%11===0&&i/11<this.blooms.count){const bloom=show&&noise(px/9,pz/9+7)>.12;d.scale.setScalar(bloom?w:0);d.updateMatrix();this.blooms.setMatrixAt(i/11,d.matrix)}}
  if(!changed)return;const send=(a,n,k)=>all?Fast.whole(a):n<k&&Fast.touch(a,n*a.itemSize,(k-n)*a.itemSize),b0=Math.ceil(from/11),b1=Math.min(this.blooms.count,Math.ceil(to/11));send(m.instanceMatrix,from,to);if(m.instanceColor)send(m.instanceColor,from,to);send(this.blooms.instanceMatrix,b0,b1)},
 snowfall(q){this.snow=null;if(!SAVE.weather||!q.snow||World.flat)return;const n=Math.round(q.snow*SAVE.weather/100),pos=new Float32Array(n*3);for(let i=0;i<n*3;i+=3){pos[i]=R(-30,30);pos[i+1]=R(0,24);pos[i+2]=R(-30,30)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));const m=this.snow=new THREE.Points(g,new THREE.PointsMaterial({color:0xffffff,size:.11,transparent:true,opacity:.85,depthWrite:false}));m.frustumCulled=false;m.userData.own=true;this.scene.add(m)},
 weather(dt){const m=this.snow;if(!m)return;const p=m.geometry.attributes.position,a=p.array,c=this.cam.position,t=performance.now()*.001;
  for(let i=0;i<a.length;i+=3){a[i+1]-=dt*(1.6+(i%7)*.18);a[i]+=Math.sin(t+i)*dt*.35;if(a[i+1]<0){a[i+1]+=24;a[i]=R(-30,30);a[i+2]=R(-30,30)}}
  p.needsUpdate=true;m.position.set(c.x,c.y-10,c.z)},
 // horizon, sun colour, sun strength, sky light, sun x and height, zenith
 TIMES:{day:['#c4dcf0','#fff0cf',1.02,.64,30,55,'#3f86d8'],sunset:['#f0c3a0','#ffb574',1.08,.56,55,28,'#6a74bc'],dusk:['#94a0c8','#d3bdff',.74,.64,-45,30,'#3a4680'],night:['#1c2646','#9db4ff',.4,.46,-30,50,'#080d22'],box:['#290f12','#ffe6d0',.55,.66,14,55,'#290f12']},
 paintSky(time){if(SAVE.potato)return;const[horizon,sunC,,,sx,sy,zenith]=time;if(this.sky){this.scene.remove(this.sky);this.sky.geometry.dispose()}this.sky=Art.sky(zenith,horizon,sunC,[sx,sy,20]);this.sky.scale.setScalar(1200);this.scene.add(this.sky)},
 setTime(name){const[sky,sunC,sunI,amb,sx,sy]=this.TIMES[name];this.scene.background.set(sky);this.scene.fog.color.set(sky);this.sun.color.set(sunC);this.sun.intensity=sunI;this.hemi.intensity=amb;this.sunAt=[sx,sy];this.paintSky(this.TIMES[name])},
 quality(){const q={...QUALITY[SAVE.quality]};q.view*=SAVE.viewDist/100;if(SAVE.shadows==='off')q.shadow=0;else if(SAVE.shadows!=='auto')q.shadow=+SAVE.shadows;// Performance mode: no shadows and a short view, same art. Potato graphics also strips the art down.
  if(SAVE.perf){q.shadow=0;q.view=Math.min(q.view*.5,130);q.detail=Math.min(q.detail,30)}if(SAVE.potato){q.ratio=.6;q.shadow=0;q.grass=0;q.snow=0;q.detail=34;q.view=Math.min(q.view,130)}q.close=SAVE.potato?7:SAVE.perf?11:{low:12,medium:17,high:28}[SAVE.quality]||15;return q},
 // Pixels per CSS pixel: from the chosen render height, or the quality preset.
 ratio(q){if(SAVE.potato)return q.ratio;const h=$('arena').clientHeight||720,dpr=devicePixelRatio||1,base=SAVE.res?Math.min(SAVE.res/h,Math.max(dpr,2)):Math.min(q.ratio,dpr);return base*SAVE.renderScale/100},
 // Rebuilds the picture around a match in progress.
 rebuild(){this.q=null;this.build(this.time)},
 build(keep){
  if(!G.live){Lobby.build();return}
  Deathrun.unview();
  this.sky=null;
  if(Geo.lo!==!!SAVE.potato){Geo.lo=!!SAVE.potato;this.cache.clear();Scenery.cache={};this.mats={};this.vm=null}
  $('arena').classList.toggle('potato',Geo.lo);
  if(this.scene){this.scene.traverse(o=>{if(o.isInstancedMesh||o.userData.own)Fast.free(o);if(o.isLight)o.shadow?.map?.dispose?.();if(o.skeleton)o.skeleton.dispose?.()})}
  const scene=this.scene=new THREE.Scene(),q=this.quality();Fast.scene(scene);this.chunkAt=null;
  this.ren.setPixelRatio(this.ratio(q));this.ren.shadowMap.enabled=q.shadow>0;
  const time=this.time=keep||(World.sea?this.TIMES.box:G.mode==='creative'||!G.live?this.TIMES.day:pick(Object.values(this.TIMES).slice(0,3))),[sky,sunC,sunI,amb,sx,sy]=time;
  scene.background=new THREE.Color(sky);scene.fog=new THREE.Fog(new THREE.Color(sky),q.view*.35,q.view*1.25);
  this.hemi=new THREE.HemisphereLight(World.sea?0xe2dcff:0xcfe4ff,World.sea?0xff7a3a:0x8b7a5e,amb);scene.add(this.hemi);this.paintSky(time);
  const sun=this.sun=new THREE.DirectionalLight(sunC,sunI);this.sunAt=[sx,sy];sun.castShadow=q.shadow>0;sun.shadow.mapSize.set(q.shadow||512,q.shadow||512);sun.shadow.bias=-.0006;sun.shadow.normalBias=.03;const c=sun.shadow.camera;c.left=c.bottom=-35;c.right=c.top=35;c.far=160;scene.add(sun,sun.target);
  const fill=new THREE.DirectionalLight(0x9fc4ff,.2);fill.position.set(-sx,30,-40);if(!SAVE.potato)scene.add(fill);
  this.chunks=[];this.terrain();this.roads();
  // scenery
  const byKind={},fine={},cell=SAVE.quality==='high'&&!SAVE.perf?90:62;for(const b of World.boxes){b.inst=null;if(b.hidden||b.built||b.dead||SAVE.potato&&b.ghost&&(b.x1-b.x0)*(b.y1-b.y0)*(b.z1-b.z0)<1.2)continue;const[color,kind]=this.SKINS[b.mat]||[b.mat,'noise'],set=b.ghost&&(b.x1-b.x0)*(b.y1-b.y0)*(b.z1-b.z0)<1.2?fine:byKind;(set[kind]||(set[kind]=[])).push({x:(b.x0+b.x1)/2,y:(b.y0+b.y1)/2,z:(b.z0+b.z1)/2,sx:b.x1-b.x0,sy:b.y1-b.y0,sz:b.z1-b.z0,color,owner:b})}
  const skinOf=k=>this.material(Object.keys(this.SKINS).find(n=>this.SKINS[n][1]===k),true),details=[];for(const k in byKind)this.instances(byKind[k],this.geo.box,skinOf(k),true,125);for(const k in fine)for(const m of this.instances(fine[k],this.geo.box,skinOf(k),false,62)){m.userData.range=40;details.push(m)}
  const byModel={};for(const d of World.deco){if(d.owner&&d.owner.dead||SAVE.potato&&/bush/.test(d.k))continue;(byModel[d.k]||(byModel[d.k]=[])).push(d)}
  const small=[],indoors=[],paint=this.mats.scenery||(this.mats.scenery=this.painted(this.lit({vertexColors:true,roughness:.9,side:THREE.DoubleSide})));const props=[],posts=[],model=k=>this.shapes('v'+k,()=>Scenery.make(k))[0][1];for(const k in byModel){if(SAVE.potato&&/^(pine|oak|cactus)/.test(k)){this.instances(byModel[k],this.shapes('v'+'far-'+k,()=>Scenery.make('far-'+k))[0][1],paint,false);continue}const bushy=/bush/.test(k),veg=/^(pine|oak|cactus)/.test(k);if(!bushy&&!veg){(/^fur:/.test(k)?indoors:/^(fence|pole|bench|lamp)/.test(k)?posts:props).push(...byModel[k]);continue}const part=[0,model(k)],made=this.instances(byModel[k],part[1],paint,!bushy,veg?70:cell);if(bushy)small.push(...made);
   // Trees get a much lighter stand-in for the distance.
   if(veg){for(const m of made)m.userData.lod=1;for(const m of this.instances(byModel[k],this.shapes('v'+'far-'+k,()=>Scenery.make('far-'+k))[0][1],paint,false,70))m.userData.lod=2}}
  // Batched and single models each keep a material of their own, so the graphics driver never has to swap between two versions of one.
  const solid=this.mats.props||(this.mats.props=this.painted(this.lit({vertexColors:true,roughness:.9,side:THREE.DoubleSide})));Fast.merge(props,model,solid,true,cell);small.push(...Fast.merge(posts,model,solid,true,cell));
  // furniture is under a roof: no shadow to work out, and nothing to draw once the walls hide it
  for(const m of Fast.merge(indoors,model,solid,false,cell)){m.userData.range=75;small.push(m)}
  this.small=small.concat(details);this.meadow(q);
  this.snowfall(q);
  // chests, airship, storm, lobby deck
  for(const ch of World.chests)if(!ch.supply)this.chest(ch);
  this.stormWall=Storm.build(scene);
  this.made=0;this.actors=G.actors.map(a=>this.fighter(a));Plane.build(scene);this.ready=true;
  this.lootMeshes=new Map();this.lootAt=0;this.opening=new Set();
  this.ghost=new THREE.Group();scene.add(this.ghost);this.ghostKey='';this.cars=new Map();
  this.supplies=new Map();this.fx=[];this.pool={};this.proj=[];this.pending=[];
  Trader.build();Zip.build();
  this.compile();Fast.prepare();
  // Anything added during the match: player builds and supply drops.
  for(const b of World.boxes)if(b.built&&!b.dead&&!b.hidden)this.addBox(b);for(const c of G.drops){this.addSupply(c)}},
 // Every kind of surface and effect this match can show is handed to the graphics chip while the screen is still loading.
 compile(){const r=this.ren;if(!r.compile)return;const hid=[new THREE.Mesh(this.geo.box,new THREE.MeshBasicMaterial({color:0xffedb0,transparent:true,opacity:.8})),new THREE.Mesh(this.geo.ball,new THREE.MeshBasicMaterial({color:0xffa53a,transparent:true,opacity:.8,depthWrite:false})),new THREE.Mesh(this.geo.box,this.glow(0xffffff)),new THREE.Mesh(this.geo.box,this.flat(0x3c4a22))];
  for(const n of['matte','metal','glass','shell','worn','glow'])hid.push(new THREE.Mesh(this.geo.box,this.surface(n)));{const k=new THREE.SkinnedMesh(this.geo.box,this.surface('bend'));k.bind(new THREE.Skeleton([new THREE.Object3D()],[new THREE.Matrix4()]),new THREE.Matrix4());hid.push(k)}for(const m of hid){m.visible=false;m.receiveShadow=true;this.scene.add(m)}Fast.batches();try{r.compile(this.scene,this.cam)}catch(e){}for(const m of hid)this.scene.remove(m)},
 // A banded treasure chest with a domed lid on a rear hinge; supply drops are the big blue version.
 chest(c){const g=new THREE.Group();g.position.set(c.x,c.y,c.z);g.rotation.y=c.ry||0;this.scene.add(g);const tag=c.supply?'s':'w';
  this.meshes(this.shapes('chest-b'+tag,()=>Scenery.chestBody(c.supply)),g);const lid=this.meshes(this.shapes('chest-l'+tag,()=>Scenery.chestLid(c.supply)),g);lid.position.set(0,.56,-.38);
  const seam=this.part('box',this.glow(0xffe28a),0,.4,.425,.07,.12,.02,g);seam.castShadow=seam.receiveShadow=false;if(c.supply)g.scale.setScalar(1.45);c.view={g,lid};if(c.open){lid.rotation.x=-1.9}},
 openChest(c){if(c.view)this.opening.add(c.view.lid)},
 swingLids(dt){for(const lid of this.opening){lid.rotation.x+=(-1.9-lid.rotation.x)*Math.min(1,dt*9);if(lid.rotation.x<-1.88){lid.rotation.x=-1.9;this.opening.delete(lid)}}},
 addSupply(c){this.chest(c);const balloon=this.part('ball',this.flat(0x3b9dff),0,5,0,2,2.3,2,c.view.g);c.view.balloon=balloon;const beam=new THREE.Mesh(this.geo.cyl,new THREE.MeshBasicMaterial({color:0x6fc3ff,transparent:true,opacity:.3,depthWrite:false}));beam.scale.set(.5,120,.5);beam.position.y=60;c.view.g.add(beam);c.view.beam=beam;this.supplies.set(c,c.view)},
 landSupply(c){if(c.view){c.view.g.remove(c.view.balloon)}},
 // ---- models ----
 cache:new Map(),
 painted(m){return this.textured?Art.paintMaterial(m):m},
 surface(name){const k='s'+name+(this.textured?'':'#f');if(this.mats[k])return this.mats[k];if(name==='glow')return this.mats[k]=new THREE.MeshBasicMaterial({vertexColors:true});const[rough,metal]={matte:[.88,0],cloth:[.97,0],skin:[.72,0],hair:[.8,0],metal:[.42,.45],wood:[.72,0],glass:[.12,.1],shell:[.12,.1]}[name]||[.85,0];
  return this.mats[k]=this.painted(this.lit({vertexColors:true,roughness:rough,metalness:metal,transparent:name==='glass'||name==='shell',opacity:{glass:.82,shell:.32}[name]||1}))},
 // Geometry is built once per look and shared by every mesh that uses it.
 shapes(key,make){let c=this.cache.get(key);if(c)return c;const geo=make();c=[];for(const[name,B]of Object.entries(geo.g)){c.push([name,Fast.geometry(B.p,B.n,Art.shade(B,key[0]==='v'))])}this.cache.set(key,c);return c},
 meshes(parts,parent,shadow){const out=new THREE.Group();for(const[name,g]of parts){const m=new THREE.Mesh(g,this.surface(name));m.castShadow=m.receiveShadow=shadow!==false;m.matrixAutoUpdate=false;m.matrixWorld=out.matrixWorld;m.fixed=true;out.add(m)}if(parent)parent.add(out);return out},
 BORE:{pistol:.062,smg:.062,rifle:.058,shotgun:.078,sniper:.062,launcher:.085},
 weaponInfo(id,r){const key='w'+id+(RARITY[r]||RARITY[0]).c;let w=this.cache.get(key+'i');if(!w){const src=Models.weapon(id,(RARITY[r]||RARITY[0]).c);w={muzzle:src.muzzle,fore:src.fore,sight:src.sight,back:[src.body,src.mag].flatMap(g=>Object.values(g.g)).reduce((m,B)=>{for(let i=2;i<B.p.length;i+=3)m=Math.min(m,B.p[i]);return m},0),body:this.shapes(key+'b',()=>src.body),mag:this.shapes(key+'m',()=>src.mag)};this.cache.set(key+'i',w)}return w},
 gun(id,r,shadow){const w=this.weaponInfo(id,r),g=new THREE.Group();this.meshes(w.body,g,shadow);g.userData={mag:this.meshes(w.mag,g,shadow),bore:this.BORE[id]||0,muzzle:w.muzzle,fore:w.fore,sight:w.sight,back:w.back};return g},
 // Swap your own character for a freshly dressed one, for trying things on in the lobby.
 redress(){const old=this.actors[0];if(!old)return;const made=this.made;this.made=old.n;this.scene.remove(old.o);this.actors[0]=this.fighter(G.me);this.made=made},
 // Swap the mesh only when the animator says the old item is out of sight.
 aimBone(bone,d){bone.quaternion.setFromUnitVectors(this.down,this.tmp.set(d[0],d[1],d[2]))},
 moveMag(gun,P){const m=gun.userData.mag;m.visible=!P.magOut;m.position.set(0,-P.magDrop,P.slide)},
 // Legs, hips, chest and head ease toward their targets so no pose ever snaps.
 pose(v,P,dt){const j=v.j,k=v.posed&&dt?1-Math.exp(-28*dt):1;v.posed=true;
  const turn=(o,t)=>{const r=o.rotation;r.set(r.x+(t[0]-r.x)*k,r.y+(t[1]-r.y)*k,r.z+(t[2]-r.z)*k)};
  j.hips.position.y+=(P.hips.y-j.hips.position.y)*k;turn(j.hips,P.hips.rot);turn(j.torso,P.torso);turn(j.head,P.head);
  j.legs.forEach((l,i)=>{turn(l.leg,P[i?'legR':'legL']);turn(l.shin,P[i?'shinR':'shinL'])});
  j.arms.forEach((m,i)=>{const s=P[i?'armR':'armL'];this.aimBone(m.upper,s.upper);this.aimBone(m.fore,s.fore);m.fore.position.set(...s.elbow)});
  v.hand.position.set(...P.gun.pos);v.hand.rotation.set(...P.gun.rot);if(v.gun)this.moveMag(v.gun,P)},
 // ---- first person: its own little scene, drawn over the world so nothing can clip through it ----
 viewModel(look){const key=JSON.stringify(look)+this.quality().shadow;if(this.vm&&this.vm.key===key)return this.vm;
  const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(58,16/9,.02,8),root=new THREE.Group();root.rotation.y=Math.PI;scene.add(root);
  const hemi=new THREE.HemisphereLight(0xdfeeff,0x55503f,.8),sun=new THREE.DirectionalLight(0xfff1d6,.9);sun.position.set(-.6,1,.5);scene.add(hemi,sun);
  const J=this.body(look.color,look.skin,look.hair,look.style,look.outfit),arms=[];
  for(const[s]of[['L'],['R']]){const upper=this.meshes(J['arm'+s],root,false),fore=this.meshes(J['fore'+s],root,false);upper.scale.y=Rig.ARM[0]/Rig.UPPER;fore.scale.y=Rig.ARM[1]/(Rig.FORE+.04);arms.push({upper,fore})}
  const hand=new THREE.Group();root.add(hand);const flash=this.part('ball',this.glow(0xffd27a),0,0,0,.035,.035,.08,hand);flash.castShadow=flash.receiveShadow=false;
  return this.vm={key,scene,cam,root,arms,hand,flash,hemi,sun,gun:null,gunKey:'',seen:false,yaw:0,pitch:0,swayX:0,swayY:0}},
 firstPerson(v,a,dt,aspect){const m=this.viewModel(v.look),n=v.anim;
  if(m.gunKey!==v.key){m.gunKey=v.key;if(m.gun)m.hand.remove(m.gun);m.gun=n.item?this.gun(n.item.id,n.item.r,false):null;if(m.gun)m.hand.add(m.gun)}
  const turn=m.seen?Math.atan2(Math.sin(G.yaw-m.yaw),Math.cos(G.yaw-m.yaw)):0,tip=m.seen?G.pitch-m.pitch:0,rate=turn/Math.max(dt,.001),lift=tip/Math.max(dt,.001);m.yaw=G.yaw;m.pitch=G.pitch;m.seen=true;
  // Sway follows how fast you are turning, so it feels the same at any frame rate.
  m.swayX=Anim.damp(m.swayX,clamp(rate*.008,-.04,.04),9,dt);m.swayY=Anim.damp(m.swayY,clamp(-lift*.007,-.032,.032),9,dt);
  const now=Anim.state(n,a,v.gun?.userData);now.swayX=m.swayX;now.swayY=m.swayY;const P=Rig.view(now);
  m.arms.forEach((arm,i)=>{const s=P[i?'armR':'armL'],L=Rig.ARM[0];this.aimBone(arm.upper,s.upper);arm.upper.position.set(s.elbow[0]-s.upper[0]*L,s.elbow[1]-s.upper[1]*L,s.elbow[2]-s.upper[2]*L);this.aimBone(arm.fore,s.fore);arm.fore.position.set(...s.elbow)});
  m.hand.position.set(...P.gun.pos);m.hand.rotation.set(...P.gun.rot);if(m.gun)this.moveMag(m.gun,P);
  m.flash.visible=a.flash>0&&!!m.gun;if(m.gun)m.flash.position.set(0,m.gun.userData.bore,m.gun.userData.muzzle+.04);
  m.hemi.intensity=Math.max(.6,this.hemi.intensity);m.sun.intensity=Math.max(.45,this.sun.intensity*.85);m.sun.color.copy(this.sun.color);
  if(m.cam.aspect!==aspect){m.cam.aspect=aspect;m.cam.updateProjectionMatrix()}return m},
 addLoot(l){if(!this.ready||!this.scene||!this.lootMeshes||this.lootMeshes.has(l))return;const g=new THREE.Group();g.position.set(l.x,l.y+.45,l.z);
  if(l.id==='ammo')g.ammo=true;else if(l.id==='wood')g.wood=l.mat||'wood';
  else{const flat=Fast.flat(l.id,l.r||0),m=flat?this.meshes(flat,null,false):this.gun(l.id,l.r||0,false);m.position.z=-.2;m.scale.setScalar(1.15);g.add(m);this.scene.add(g);if(!HEALS[l.id]&&!WEAPONS[l.id]?.thrown)g.glow=RARITY[l.r].c}
  this.lootMeshes.set(l,g);Fast.batches().dirty=true},
 removeLoot(l){const g=this.lootMeshes&&this.lootMeshes.get(l);if(g){this.scene.remove(g);this.lootMeshes.delete(l);Fast.batches().dirty=true}},
 removeBox(b){if(b.mesh)this.scene.remove(b.mesh);if(b.inst){const m=new THREE.Matrix4().makeScale(0,0,0);for(const[mesh,n]of b.inst){mesh.setMatrixAt(n,m);if(mesh.isInstancedMesh)Fast.touch(mesh.instanceMatrix,n*16,16)}}},
 addBox(b){b.mesh=this.part('box',this.material(b.mat),(b.x0+b.x1)/2,(b.y0+b.y1)/2,(b.z0+b.z1)/2,b.x1-b.x0,b.y1-b.y0,b.z1-b.z0)},
 // short-lived effects come from pools so firing never allocates meshes
 spawn(kind,make,life){if((!SAVE.effects||SAVE.potato)&&kind[0]==='p')return null;const free=this.pool[kind]||(this.pool[kind]=[]);let m=free.pop();if(!m){if(this.fx.length>140)return null;m=make();this.scene.add(m)}m.visible=true;this.fx.push({m,kind,life,max:life});return m},
 tracer(by,end,r){const m=this.spawn('t',()=>new THREE.Mesh(this.geo.box,new THREE.MeshBasicMaterial({color:0xffedb0,transparent:true,opacity:.8})),.06);if(!m)return;m.visible=false;this.pending.push({m,by,end})},
 placeTracers(hands){for(const{m,by,end}of this.pending){const a=this.muzzle(by,hands),dx=end.x-a.x,dy=end.y-a.y,dz=end.z-a.z,l=Math.hypot(dx,dy,dz);m.position.set((a.x+end.x)/2,(a.y+end.y)/2,(a.z+end.z)/2);m.scale.set(.025,.025,l);m.lookAt(end.x,end.y,end.z);m.visible=true}this.pending.length=0},
 // Where a fighter's muzzle is in the world.
 muzzle(a,hands){const p=this.spare||(this.spare=new THREE.Vector3()),v=this.actors[G.actors.indexOf(a)],cam=this.cam;
  if(a===G.me&&hands&&hands.gun){ // first person: the gun lives in its own scene, so find the same spot on screen
   const u=hands.gun.userData;hands.gun.updateWorldMatrix(true,false);hands.gun.localToWorld(p.set(0,u.bore,u.muzzle));const depth=Math.max(.2,-p.z),k=Math.tan(cam.fov*Math.PI/360)/Math.tan(hands.cam.fov*Math.PI/360);
   cam.updateMatrixWorld();cam.localToWorld(p.set(p.x*k*cam.aspect/hands.cam.aspect,p.y*k,-depth));return{x:p.x,y:p.y,z:p.z}}
  if(v&&v.gun&&v.o.visible&&v.root.visible&&v.hand.visible){const u=v.gun.userData;v.gun.updateWorldMatrix(true,false);v.gun.localToWorld(p.set(0,u.bore,u.muzzle));return{x:p.x,y:p.y,z:p.z}}
  // too far away to have a posed gun, or looking down a scope: about chest height, just ahead
  return{x:a.x+Math.sin(a.yaw)*.8-Math.cos(a.yaw)*.15,y:a.y+eye(a)-.35,z:a.z+Math.cos(a.yaw)*.8+Math.sin(a.yaw)*.15}},
 puff(x,y,z,color){for(let i=0;i<3;i++){const m=this.spawn('p'+color,()=>new THREE.Mesh(this.geo.box,this.glow(color)),.22);if(!m)return;m.position.set(x+R(-.15,.15),y+R(-.1,.2),z+R(-.15,.15));m.scale.setScalar(R(.05,.13))}},
 boom(p,radius,color=0xffa53a){const m=this.spawn('boom'+color,()=>new THREE.Mesh(this.geo.ball,new THREE.MeshBasicMaterial({color,transparent:true,opacity:.8,depthWrite:false})),.4);if(m){m.position.set(p.x,p.y,p.z);m.userData.r=radius}for(let i=0;i<5;i++)this.puff(p.x+R(-2,2),p.y+R(0,2),p.z+R(-2,2),0x55504a)},
 dropActor(a){this.puff(a.x,a.y+1,a.z,0x8fd8ff);this.puff(a.x,a.y+1.6,a.z,0xffffff)},
 addActor(a){this.actors.push(this.fighter(a))},
 frame(dt,w,h){
  if(!G.live){Lobby.frame(dt,w,h);return}
  const you=G.me,me=G.spec&&G.spec.alive?G.spec:you,look=me===you?G.yaw:me.yaw,tip=me===you?G.pitch:-.1,q=this.q||(this.q=this.quality()),cam=this.cam,el=this.ren.domElement,pr=this.ren.getPixelRatio();
  if(el.width!==Math.floor(w*pr)||el.height!==Math.floor(h*pr)){this.ren.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}
  const scoped=me===you&&Scope.on(me),eyes=SAVE.view==='first'&&me===you,base=me.st==='ship'?64:me.st||G.car&&me===you?Math.max(56,SAVE.fov3):eyes?SAVE.fov:SAVE.fov3,fov=me===you&&G.aim?(scoped?Zoom.fov():eyes?SAVE.fov*.7:base*.8):base+(me.sprinting||me.slide||me.zip?(eyes?7:4):0)+(me===you&&!me.st&&!G.car?clamp((Math.hypot(me.vx,me.vz)-9.6)*.9,0,6):0)+(scoped?0:(this.punch=(this.punch||0)*Math.exp(-11*dt)));if(Math.abs(cam.fov-fov)>.1){cam.fov+=(fov-cam.fov)*Math.min(1,dt*13);cam.updateProjectionMatrix()}
  const d=dirOf(look,clamp(tip+me.kick,-1.3,1.3)),first=(SAVE.view==='first'||scoped)&&!me.st&&!me.down&&me===you&&!G.car&&!me.emote;
  const ground=me.y+(me.st?0:me.rise||0);this.eyeY=this.eyeY===undefined?eye(me):this.eyeY+(eye(me)-this.eyeY)*Math.min(1,dt*12);
  let tight=false;
  Plane.frame(dt);
  {let px=me.x,py=ground+this.eyeY+(first?0:.55),pz=me.z,back=first?0:G.aim&&me===you?2.7:me.st==='ship'?43:me.st?9:G.car&&me===you?8:4.6;
   if(!first&&!me.st){px-=Math.cos(look)*.75;pz+=Math.sin(look)*.75}
   if(back&&me.st!=='ship'){const hit=World.ray(px,py,pz,-d.x,-d.y,-d.z,back+.3);back=Math.max(.3,Math.min(back,hit.t-.3))}
   tight=!first&&!me.st&&back<1.15;if(!me.st&&me===you&&this.actors[0])py-=this.actors[0].anim.land*(first?.13:.17);
   cam.position.set(px-d.x*back,Math.max(py-d.y*back,World.height(px-d.x*back,pz-d.z*back)+.25),pz-d.z*back);
   if(me.st==='ship'&&me===G.me)Plane.camera(cam,d);
   else cam.lookAt(px+d.x*20,py+d.y*20,pz+d.z*20)}
  if(Spawn.on)Spawn.camera(cam);
  // In a crowd only the three nearest people in view get the full model. The extra metre stops two of them trading places back and forth.
  const full=Math.min(q.close,G.actors.filter(a=>a!==you&&a.alive&&!a.removed&&this.sees(a.x,a.z)).map(a=>dist(a,me)*(scoped?Math.min(1,cam.fov/60):1)).sort((a,b)=>a-b)[3]??q.close);
  let hands=null;
  G.actors.forEach((a,i)=>{const v=this.actors[i],d=dist(a,me)*(scoped?Math.min(1,cam.fov/60):1);if(a.removed){v.o.visible=false;return}const rides=a.st==='ship'&&G.live;v.o.visible=a.st!=='lobby'&&dist(a,me)<q.view&&(a.alive||v.fall<1.6)&&(a.st!=='ship'||rides);if(!v.o.visible)return;
   if(a!==you&&d>6&&!rides&&!this.sees(a.x,a.z)){v.o.visible=false;return}
   if(rides){if(!Plane.stand(v,a,i,dt))v.o.visible=false;else if(a!==you)this.detail(v,1);return}
   v.o.position.set(a.x,a.y+(a.st?0:a.rise||0),a.z);v.o.rotation.y=a.emote&&a.emote.face!==undefined?a.emote.face:a===you?G.yaw:a.yaw;if(a.emote&&G.live)a.emote.t+=dt;v.chute.visible=a.st==='glide'&&a.alive;
   const near=a===you||d<Math.min(q.detail||45,Spawn.on?26:999);v.far.visible=!near;v.root.visible=near;
   if(!a.alive){v.fall+=dt;Holds.drop(v);const k=Math.min(1,v.fall*v.fall*3.5),fallen=near?v.root:v.far;fallen.rotation.x=-1.5*k;fallen.position.y=.16*k;
    if(near){v.j.legs[0].shin.rotation.x=.7*k;v.j.legs[1].leg.rotation.x=-.4*k;v.j.head.rotation.x=-.3*k;for(const[n,m]of v.j.arms.entries())m.upper.rotation.set(-.4*k,0,(n?-1:1)*1.1*k);v.flash.visible=false}return}
   v.root.rotation.x=v.far.rotation.x=0;v.root.position.set(0,0,0);v.far.position.y=0;
   const fp=a===you&&first;v.j.head.visible=!fp;if(v.j.neck)v.j.neck.visible=!fp;v.hand.visible=!fp&&!a.emote&&!a.down;for(const m of v.j.arms)m.upper.visible=m.fore.visible=!fp;
   if(near)this.detail(v,a===you||d<full+(v.level?0:1)?0:1);
   // Further away, thirty or twenty poses a second are plenty.
   let dts=dt;if(a!==you&&d>20){v.wait=(v.wait||0)+dt;if((this.beat+i)%(d>38?3:2))return;dts=v.wait;v.wait=0}
   const aiming=a===you?!!G.aim:!!(a.bot&&a.bot.target&&!a.sprinting);
   Anim.step(v.anim,a,held(a),dts,aiming);this.hold(v);
   if(!near){v.posed=false;v.far.scale.y=a.down?.45:1-v.anim.crouch*.34;return}
   const now=Anim.state(v.anim,a,v.gun?.userData);now.pitch=a===you?G.pitch:a.pitch||0;now.emote=a.emote?.id;now.et=a.emote?.t;const P=Rig.pose(now);if(fp){Body.place(v,a,P,this.eyeY+(a.st?0:a.rise||0)*0);const L=-Body.lean;P.torso=[L,0,0];P.chest=[0,0,0];P.hips.rot=[0,P.hips.rot[1]*.6,P.hips.rot[2]*.5]}this.pose(v,P,dts);
   if(fp){v.root.position.z=-Body.back;v.root.position.y=Body.sink;v.o.visible=!scoped;if(!scoped&&a.alive)hands=this.firstPerson(v,a,dt,cam.aspect)}
   // A wall behind you pulls the camera in close: hide your own body rather than look through it.
   if(a===you&&!first&&tight)v.o.visible=false;
   v.flash.visible=a.flash>0&&!!v.gun&&!fp&&!spec(a)?.quiet;if(v.gun)v.flash.position.set(0,v.gun.userData.bore,v.gun.userData.muzzle+.08)});
  Storm.frame(dt);
  Supply.frame(dt);
  // Loot models only exist for items near you.
  this.lootAt-=dt;if(this.lootAt<=0){this.lootAt=.3;for(const[l,g]of this.lootMeshes)if(l.gone||Math.abs(l.x-me.x)>80||Math.abs(l.z-me.z)>80){this.scene.remove(g);this.lootMeshes.delete(l);Fast.batches().dirty=true}
   // A few at a time, nearest band first, so running into a town never means building a whole street of loot in one frame.
   let room=this.lootMeshes.size?6:999;for(const reach of[25,65])for(const l of G.loot)if(room&&!l.gone&&Math.abs(l.x-me.x)<reach&&Math.abs(l.z-me.z)<reach&&!this.lootMeshes.has(l)){this.addLoot(l);room--}if(!room)this.lootAt=0}
  Fast.loot(this.lootMeshes,performance.now()*.0015);
  // In the air you can see much further: thin out the haze and keep towns and woods visible.
  const high=G.live&&(!!me.st||Spawn.on),short=SAVE.perf&&!high,reach=high?q.view*2.6:q.view*(short?1:1.2),fog=this.scene.fog,near=high?q.view*1.4:q.view*(short?.45:.35),far=high?q.view*4.2:q.view*(short?1.05:1.25);fog.near+=(near-fog.near)*Math.min(1,dt*3);fog.far+=(far-fog.far)*Math.min(1,dt*3);
  // The camera itself stops at the fog, so ground and roads beyond it are never drawn.
  const clip=high?2600:Math.max(reach,fog.far)+25;if(cam.far!==clip){cam.far=clip;cam.updateProjectionMatrix();if(this.sky)this.sky.scale.setScalar(Math.min(1200,clip*.9))}
  const at=this.chunkAt;if(!at||at.n!==this.chunks.length||at.high!==high||at.reach!==reach||Math.abs(at.x-me.x)+Math.abs(at.z-me.z)>1){this.chunkAt={x:me.x,z:me.z,high,reach,n:this.chunks.length};
   for(const m of this.chunks){const u=m.userData,d=Math.hypot(u.x-me.x,u.z-me.z)-u.r;m.visible=d<reach&&(!u.lod||(u.lod===1)===(!high&&d<q.view*.3))}
   for(const m of this.small){const u=m.userData;if(high||Math.hypot(u.x-me.x,u.z-me.z)-u.r>(u.range||q.view*.45))m.visible=false}
   for(const c of World.chests)if(c.view&&!c.supply)c.view.g.visible=Math.abs(c.x-me.x)<90&&Math.abs(c.z-me.z)<90}
  if(this.tufts){this.tufts.visible=this.blooms.visible=!high;if(!high&&G.live)this.sowMeadow(me.x,me.z)}
  if(Spawn.on)Spawn.frame(dt,cam);
  Trader.frame(dt);Stops.frame(dt);Deathrun.frame(dt);this.swingLids(dt);this.weather(dt);if(this.snow&&G.live)this.snow.visible=snowAt(me.x,me.z)>.4;
  this.placeTracers(hands);
  while(this.proj.length<G.shots.length){const g=new THREE.Group();this.scene.add(g);g.userData={ball:this.part('ball',this.flat(0x3c4a22),0,0,0,.16,.16,.16,g),rocket:this.meshes(this.shapes('rocket',()=>Models.rocket()),g),gravity:this.meshes(this.shapes('gravity',()=>Models.weapon('gravity').body),g)};g.userData.gravity.scale.setScalar(1.7);this.proj.push(g)}
  this.proj.forEach((m,i)=>{const s=G.shots[i];m.visible=!!s;if(!s)return;m.userData.ball.visible=!s.rocket&&!s.hurl;m.userData.gravity.visible=!!s.hurl;m.userData.gravity.rotation.set(s.fuse*11,0,s.fuse*7);m.userData.gravity.scale.setScalar(s.armed===undefined?1.7:1.7+s.armed*2.6);m.userData.rocket.visible=!!s.rocket;let x=s.x,y=s.y,z=s.z;
   if(s.rocket||s.lob){if(!s.off){const from=this.muzzle(s.by,hands);s.off=[from.x-s.by.x,from.y-s.by.y-eye(s.by),from.z-s.by.z];s.age=0}s.age+=dt;const k=Math.max(0,1-s.age/.3);x+=s.off[0]*k;y+=s.off[1]*k;z+=s.off[2]*k}
   m.position.set(x,y,z);if(s.rocket){m.lookAt(x+s.vx,y+s.vy,z+s.vz);if(Math.random()<.5)this.puff(x,y,z,0xbbbbbb)}});
  for(const e of this.fx){e.life-=dt;if(e.kind.startsWith('boom')){const k=1-e.life/e.max;e.m.scale.setScalar(Math.max(.1,e.m.userData.r*k*.8));e.m.material.opacity=.8*(1-k)}if(e.life<=0){e.m.visible=false;this.pool[e.kind].push(e.m)}}
  {const f=this.fx;let n=0;for(let i=0;i<f.length;i++)if(f[i].life>0)f[n++]=f[i];f.length=n}
  const[sx,sy]=this.sunAt,snap=v=>Math.round(v*8)/8,px=snap(me.x),py=snap(me.y),pz=snap(me.z);this.sun.position.set(px+sx,py+sy,pz+20);this.sun.target.position.set(px,py,pz);
  if(this.sky)this.sky.position.set(cam.position.x,cam.position.y,cam.position.z);if(this.ripple){const t=performance.now()*.000006;this.ripple.offset.set(t%1,(t*.6)%1)}
  this.preview();
  for(const c of G.cars){let g=this.cars.get(c);if(!g){g=this.carMesh();this.cars.set(c,g)}g.position.set(c.x,c.y,c.z);g.rotation.y=c.yaw}
  for(const[c,g]of this.cars)if(!G.cars.includes(c)){this.scene.remove(g);this.cars.delete(c)}
  this.ren.render(this.scene,cam);
  if(hands){this.ren.autoClear=false;this.ren.clearDepth();this.ren.render(hands.scene,hands.cam);this.ren.autoClear=true}},
 carMesh(){const g=new THREE.Group();this.scene.add(g);this.part('box',this.flat(0xd9573f),0,.8,0,1.9,.6,3.2,g);this.part('box',this.flat(0x26314d),0,1.3,-.5,1.7,.5,1.2,g);for(const x of[-1,1])for(const z of[-1.1,1.1]){const w=this.part('cyl',this.flat(0x17181c),x,.45,z,.45,.35,.45,g);w.rotation.z=Math.PI/2}return g},
 // See-through outline of the piece you are about to place.
 preview(){const g=this.ghost;g.visible=!!G.piece&&!G.me.st&&G.me.alive;if(!g.visible)return;const p=piecePlan(G.me,G.piece,G.yaw,G.pitch),ok=!p.bad&&(G.rules.infinite||G.me.mats>=10),key=p.type+p.fx+p.fz+ok+p.skirt+(p.own&&p.type==='ramp');
  if(key!==this.ghostKey){this.ghostKey=key;while(g.children.length)g.remove(g.children[0]);const thin=p.own&&p.type==='ramp',mk='gh'+ok+thin,m=this.mats[mk]||(this.mats[mk]=new THREE.MeshBasicMaterial({color:ok?0x6fd0ff:0xff5555,transparent:true,opacity:thin?.07:.35,depthWrite:false}));
   for(const s of pieceParts(p)){const r=partBox({...p,x:0,y:0,z:0},s);this.part('box',m,r.x,r.y+r.h/2,r.z,r.w,r.h,r.d,g).castShadow=false}}
  g.position.set(p.x,p.y,p.z)}};
