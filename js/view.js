'use strict';
// Rendering only. Static scenery is instanced per material and map chunk so it culls cheaply.
const View={
 tmpColor:null,tmpB:null,ren:null,cam:null,scene:null,mats:{},geo:null,pool:{},made:0,down:null,tmp:null,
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
  const mat=this.mats[key]=Art.worldMaterial(this.lit({color:new THREE.Color(inst?'#ffffff':c),map:this.textured?this.skinTexture(k):null,roughness:.92}));if(k==='window')Object.assign(mat,{roughness:.16,transparent:true,opacity:.5,depthWrite:false});return mat},
 flat(color){const k='f'+color;return this.mats[k]||(this.mats[k]=this.lit({color,roughness:.8}))},
 glow(color){const k='g'+color;return this.mats[k]||(this.mats[k]=new THREE.MeshBasicMaterial({color}))},
 part(geo,mat,x,y,z,sx,sy,sz,parent){const m=new THREE.Mesh(this.geo[geo],mat);m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.castShadow=m.receiveShadow=true;(parent||this.scene).add(m);return m},
 // list items: {x,y,z,sx,sy,sz,ry,owner,color}. One instanced mesh per map chunk.
 instances(list,geometry,material,shadow,size=125){
  const chunks=new Map();for(const i of list){const k=Math.floor(i.x/size)*100+Math.floor(i.z/size);(chunks.get(k)||chunks.set(k,[]).get(k)).push(i)}
  const dummy=new THREE.Object3D(),tint=new THREE.Color(),out=[];
  for(const items of chunks.values()){const g=Fast.share(geometry),mesh=new THREE.InstancedMesh(g,material,items.length);let cx=0,cy=0,cz=0,far=0,top=-1e9;if(!geometry.boundingBox)geometry.computeBoundingBox();for(const i of items){cx+=i.x/items.length;cy+=i.y/items.length;cz+=i.z/items.length}
   items.forEach((i,n)=>{dummy.position.set(i.x,i.y,i.z);dummy.rotation.set(0,i.ry||0,0);dummy.scale.set(i.sx,i.sy,i.sz);dummy.updateMatrix();mesh.setMatrixAt(n,dummy.matrix);if(i.color)mesh.setColorAt(n,tint.set(i.color));top=Math.max(top,i.y+i.sy*geometry.boundingBox.max.y);far=Math.max(far,Math.hypot(i.x-cx,i.y-cy,i.z-cz)+Math.max(i.sx,i.sy,i.sz)*8);if(i.owner)(i.owner.inst||(i.owner.inst=[])).push([mesh,n])});
   if(!geometry.boundingSphere)geometry.computeBoundingSphere();const own=geometry.boundingSphere,all=own.center.length()+own.radius;
   // This three.js leaves culling off for instanced models. The sphere must hold every whole model, or one would vanish at the screen edge.
   g.boundingSphere=new THREE.Sphere(new THREE.Vector3(cx,cy,cz),items.reduce((r,i)=>Math.max(r,Math.hypot(i.x-cx,i.y-cy,i.z-cz)+all*Math.max(i.sx,i.sy,i.sz)),0));mesh.frustumCulled=true;mesh.userData.culled=true;mesh.castShadow=shadow!==false;mesh.receiveShadow=true;Object.assign(mesh.userData,{x:cx,z:cz,r:far,top});mesh.matrixAutoUpdate=false;this.scene.add(mesh);this.chunks.push(mesh);out.push(mesh)}
  return out},
 // Ground colour: biome, then forest floor, beach, cliffs and roadside, all blended.
 groundColor(x,z,h){this.splat=[0,0,0,1];
  const C=this.tints||(this.tints=Object.fromEntries(Object.entries({grass:'#548a3a',grass2:'#689a42',woods:'#3f7436',sand:'#dcbf85',sand2:'#cfa86c',snow:'#eef3f9',snow2:'#d4e0e8',beach:'#d8c793',bed:'#5a4c3a',mud:'#6e5034',dry:'#a89a48',dry2:'#8d8a3c',lush:'#3c8a2c',lush2:'#2f7327',ash:'#37333a',ash2:'#4a4246',clay:'#c07a45',rock:'#8b8b88',redrock:'#a8754e',road:'#b9ad95',ice:'#a9d6ea'}).map(([k,v])=>[k,new THREE.Color(v)]))),c=this.tmpColor;
  if(World.flat)return c.set((Math.floor(x/6)+Math.floor(z/6))%2?'#6f7f8c':'#67757f');
  const snow=snowAt(x,z),des=desertAt(x,z),ash=ashAt(x,z),m=smooth(.5+noise(x/34,z/34)),wood=forestAt(x,z);
  let sand=des*(1-snow),stone=0;
  c.copy(C.grass).lerp(C.grass2,m).lerp(C.woods,wood*.85).lerp(this.tmpB.copy(C.lush).lerp(C.lush2,Math.max(m*.6,wood)),jungleAt(x,z)*.9).lerp(this.tmpB.copy(C.dry).lerp(C.dry2,m),savannaAt(x,z)*.9).lerp(this.tmpB.copy(C.sand).lerp(C.sand2,m),des).lerp(this.tmpB.copy(C.snow).lerp(C.snow2,Math.max(m*.5,wood*.8)),snow);
  // red clay where the desert's rocks are
  const clay=des*smooth((noise(x/80+11,z/80)*60+262-z)/40);if(clay)c.lerp(C.clay,clay*.75);
  if(coastDist(x,z)<12&&h<1.6){c.lerp(snow>.5?C.snow2:C.beach,.85);sand=Math.max(sand,1-snow)}
  const steep=Math.hypot(World.height(x+4,z)-World.height(x-4,z),World.height(x,z+4)-World.height(x,z-4))/8;
  if(steep>.62){stone=smooth((steep-.62)/.4);c.lerp(des>.5?C.redrock:C.rock,stone)}else if(h>26&&des<.5&&ash<.3)c.lerp(C.snow,smooth((h-26)/10));
  if(ash){c.lerp(this.tmpB.copy(C.ash).lerp(C.ash2,m),ash*.96);stone=Math.max(stone,ash*.9);sand*=1-ash}
  if(h<WATER+.5)c.lerp(ash>.5?C.ash:C.bed,smooth((WATER+.5-h)*1.4));
  // wet, trodden mud along every waterline
  if(h<WATER+3&&snow<.5){const k=smooth((WATER+3-h)/1.3);c.lerp(C.mud,k*.95*(1-ash));sand=Math.max(sand,k*.6);stone*=1-k}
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
   const m=new THREE.Mesh(g,mat);m.renderOrder=1;/* after everything that stands on it */m.receiveShadow=true;m.userData.own=true;m.matrixAutoUpdate=false;this.scene.add(m)}
  const ripple=this.textured?Art.texture('water'):null;if(ripple)ripple.repeat.set(420,420);this.ripple=ripple;const water=new THREE.Mesh(new THREE.PlaneGeometry(6000,6000),World.sea?Deathrun.lava():this.lit({color:0x3484a6,map:ripple,transparent:!SAVE.potato,opacity:SAVE.potato?1:.86,roughness:.2,metalness:.15}));water.rotation.x=-Math.PI/2;water.position.y=WATER;water.userData.own=true;this.scene.add(water)},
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
  if(Geo.lo!==!!SAVE.potato){Geo.lo=!!SAVE.potato;this.cache.clear();Scenery.cache={};this.mats={}}
  $('arena').classList.toggle('potato',Geo.lo);
  if(this.scene){this.scene.traverse(o=>{if(o.isInstancedMesh||o.userData.own)Fast.free(o);if(o.isLight)o.shadow?.map?.dispose?.();if(o.skeleton)o.skeleton.dispose?.()})}
  const scene=this.scene=new THREE.Scene(),q=this.quality();Fast.scene(scene);this.chunkAt=null;
  this.ren.setPixelRatio(this.ratio(q));this.ren.shadowMap.enabled=q.shadow>0;
  const time=this.time=keep||(World.sea?this.TIMES.box:G.mode==='creative'||!G.live?this.TIMES.day:World.mode==='bomb'?Bomb.map.time:Air.pick()),[sky,sunC,sunI,amb,sx,sy]=time;
  scene.background=new THREE.Color(sky);scene.fog=new THREE.Fog(new THREE.Color(sky),q.view*.35,q.view*1.25);
  this.hemi=new THREE.HemisphereLight(World.sea?0xe2dcff:0xcfe4ff,World.sea?0xff7a3a:0x8b7a5e,amb);scene.add(this.hemi);this.paintSky(time);
  const sun=this.sun=new THREE.DirectionalLight(sunC,sunI);this.sunAt=[sx,sy];sun.castShadow=q.shadow>0;sun.shadow.mapSize.set(q.shadow||512,q.shadow||512);sun.shadow.bias=-.0006;sun.shadow.normalBias=.03;const c=sun.shadow.camera;c.left=c.bottom=-35;c.right=c.top=35;c.far=160;scene.add(sun,sun.target);
  const fill=new THREE.DirectionalLight(0x9fc4ff,.2);fill.position.set(-sx,30,-40);if(!SAVE.potato)scene.add(fill);
  this.chunks=[];this.terrain();this.roads();
  // scenery
  const byKind={},fine={},rooms={},near=SAVE.potato?14:26,cell=SAVE.quality==='high'&&!SAVE.perf?90:62;for(const b of World.boxes){b.inst=null;if(b.hidden||b.built||b.dead||SAVE.potato&&b.ghost&&(b.x1-b.x0)*(b.y1-b.y0)*(b.z1-b.z0)<1.2)continue;const[color,kind]=this.SKINS[b.mat]||[b.mat,'noise'],set=b.inside?rooms[Math.round((b.y0-1)/4)]||(rooms[Math.round((b.y0-1)/4)]={}):b.ghost&&(b.x1-b.x0)*(b.y1-b.y0)*(b.z1-b.z0)<1.2?fine:byKind;(set[kind]||(set[kind]=[])).push({x:(b.x0+b.x1)/2,y:(b.y0+b.y1)/2,z:(b.z0+b.z1)/2,sx:b.x1-b.x0,sy:b.y1-b.y0,sz:b.z1-b.z0,color,owner:b})}
  const skinOf=k=>this.material(Object.keys(this.SKINS).find(n=>this.SKINS[n][1]===k),true),details=[];for(const k in byKind)this.instances(byKind[k],this.geo.box,skinOf(k),true,125);for(const k in fine)for(const m of this.instances(fine[k],this.geo.box,skinOf(k),false,62)){m.userData.range=40;details.push(m)}
  // What is inside a building is kept storey by storey, so that a tower does not draw ten floors of furniture for somebody in the street.
  for(const f in rooms)for(const k in rooms[f])for(const m of this.instances(rooms[f][k],this.geo.box,skinOf(k),false,30)){m.userData.range=near;m.userData.floor=f*4+1;details.push(m)}
  const byModel={};for(const d of World.deco){if(d.owner&&d.owner.dead||SAVE.potato&&/bush/.test(d.k))continue;(byModel[d.k]||(byModel[d.k]=[])).push(d)}
  const small=[],indoors=[],paint=this.mats.scenery||(this.mats.scenery=this.sway(this.painted(this.lit({vertexColors:true,roughness:.9,side:THREE.DoubleSide}))));const props=[],posts=[],model=k=>this.shapes('v'+k,()=>Scenery.make(k))[0][1];for(const k in byModel){if(SAVE.potato&&/^(pine|oak|cactus)/.test(k)){this.instances(byModel[k],this.shapes('v'+'far-'+k,()=>Scenery.make('far-'+k))[0][1],paint,false);continue}const bushy=/bush/.test(k),veg=/^(pine|oak|cactus)/.test(k);if(!bushy&&!veg){(/^fur:/.test(k)?indoors:/^(fence|pole|bench|lamp|d-)/.test(k)?posts:props).push(...byModel[k]);continue}const part=[0,model(k)],made=this.instances(byModel[k],part[1],paint,!bushy,veg?48:cell);if(bushy)small.push(...made);
   // Trees get a lighter stand-in in the middle distance and a very light one beyond. band: from and to how many metres it shows.
   if(veg){const tall=/^(oak|pine)/.test(k),near=tall?[0,14,24,34][Land.level]:q.view*.3,mid=q.view*.3;for(const m of made)m.userData.band=[0,near];const more=(pre,a,b)=>{for(const m of this.instances(byModel[k],this.shapes('v'+pre+k,()=>pre==='mid-'?Kit.level(true,()=>Scenery.make(pre+k)):Scenery.make(pre+k))[0][1],paint,false,48))m.userData.band=[a,b]};if(tall)more('mid-',near,mid);more('far-',tall?mid:near,1e9)}}
  // Batched and single models each keep a material of their own, so the graphics driver never has to swap between two versions of one.
  const solid=this.mats.props||(this.mats.props=this.painted(this.lit({vertexColors:true,roughness:.9,side:THREE.DoubleSide})));for(const m of Fast.merge(props,model,solid,true,cell))m.userData.far=q.view*.62;small.push(...Fast.merge(posts,model,solid,true,cell));
  // furniture is under a roof: no shadow to work out, and nothing to draw once the walls hide it
  {const by=new Map();for(const d of indoors){const f=Math.round((d.y-1)/4);(by.get(f)||by.set(f,[]).get(f)).push(d)}for(const[f,list]of by)for(const m of Fast.merge(list,model,solid,false,30)){m.userData.range=near;m.userData.floor=f*4+1;small.push(m)}}
  this.small=small.concat(details);this.meadow(q);
  this.snowfall(q);Air.build(time);
  // chests, airship, storm, lobby deck
  for(const ch of World.chests)if(!ch.supply)this.chest(ch);
  this.stormWall=Storm.build(scene);
  this.made=0;this.actors=G.actors.map(a=>this.fighter(a));Plane.build(scene);this.ready=true;
  this.lootMeshes=new Map();this.lootAt=0;this.opening=new Set();
  this.ghost=new THREE.Group();scene.add(this.ghost);this.ghostKey='';this.cars=new Map();
  this.supplies=new Map();this.fx=[];this.pool={};this.proj=[];this.pending=[];
  Trader.build();Zip.build();Volcano.build(scene);
  this.compile();Fast.prepare();
  // Anything added during the match: player builds and supply drops.
  for(const b of World.boxes)if(b.built&&!b.dead&&!b.hidden)this.addBox(b);for(const c of G.drops){this.addSupply(c)}},
 // Every kind of surface and effect this match can show is handed to the graphics chip while the screen is still loading.
 compile(){const r=this.ren;if(!r.compile)return;const hid=[new THREE.Mesh(this.geo.box,new THREE.MeshBasicMaterial({color:0xffedb0,transparent:true,opacity:.8})),new THREE.Mesh(this.geo.ball,new THREE.MeshBasicMaterial({color:0xffa53a,transparent:true,opacity:.8,depthWrite:false})),new THREE.Mesh(this.geo.box,this.glow(0xffffff)),new THREE.Mesh(this.geo.box,this.flat(0x3c4a22))];
  for(const n of['matte','metal','glass','shell','worn','gun','glow'])hid.push(new THREE.Mesh(this.geo.box,this.surface(n)));{const k=new THREE.SkinnedMesh(this.geo.box,this.surface('bend'));k.bind(new THREE.Skeleton([new THREE.Object3D()],[new THREE.Matrix4()]),new THREE.Matrix4());hid.push(k)}for(const m of hid){m.visible=false;m.receiveShadow=true;this.scene.add(m)}Fast.batches();try{r.compile(this.scene,this.cam)}catch(e){}for(const m of hid)this.scene.remove(m)},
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
 shapes(key,make){let c=this.cache.get(key);if(c)return c;const geo=make();c=[];for(const[name,B]of Object.entries(geo.g)){c.push([name,Fast.geometry(B.p,B.n,Art.shade(B,key[0]==='v'&&!geo.hang))])}this.cache.set(key,c);return c},
 meshes(parts,parent,shadow){const out=new THREE.Group();for(const[name,g]of parts){const m=new THREE.Mesh(g,this.surface(name));m.castShadow=m.receiveShadow=shadow!==false;m.matrixAutoUpdate=false;m.matrixWorld=out.matrixWorld;m.fixed=true;out.add(m)}if(parent)parent.add(out);return out},
 BORE:{pistol:.062,smg:.062,rifle:.058,shotgun:.078,sniper:.062,launcher:.085},
 // Swap your own character for a freshly dressed one, for trying things on in the lobby.
 redress(){const old=this.actors[0];if(!old)return;const made=this.made;this.made=old.n;this.scene.remove(old.o);this.actors[0]=this.fighter(G.me);this.made=made},
 // Swap the mesh only when the animator says the old item is out of sight.
 aimBone(bone,d){bone.quaternion.setFromUnitVectors(this.down,this.tmp.set(d[0],d[1],d[2]))},
 // ---- first person: its own little scene, drawn over the world so nothing can clip through it ----
 // The first person view model and its pose are in guns.js.
 addLoot(l){if(!this.ready||!this.scene||!this.lootMeshes||this.lootMeshes.has(l))return;const g=new THREE.Group();g.position.set(l.x,l.y+.45,l.z);
  if(l.id==='ammo')g.ammo=true;else if(l.id==='wood')g.wood=l.mat||'wood';
  else{const flat=Fast.flat(l.id,l.r||0),m=flat?this.meshes(flat,null,false):this.gun(l.id,l.r||0,false,true);m.position.z=-.2;m.scale.setScalar(1.15);g.add(m);this.scene.add(g);if(!HEALS[l.id]&&!WEAPONS[l.id]?.thrown&&l.flat===undefined)g.glow=RARITY[l.r].c}
  this.lootMeshes.set(l,g);Fast.batches().dirty=true},
 removeLoot(l){const g=this.lootMeshes&&this.lootMeshes.get(l);if(g){this.scene.remove(g);this.lootMeshes.delete(l);Fast.batches().dirty=true}},
 removeBox(b){if(b.mesh)this.scene.remove(b.mesh);if(b.inst){const m=new THREE.Matrix4().makeScale(0,0,0);for(const[mesh,n]of b.inst){mesh.setMatrixAt(n,m);if(mesh.isInstancedMesh)Fast.touch(mesh.instanceMatrix,n*16,16)}}},
 addBox(b){b.mesh=this.part('box',this.material(b.mat),(b.x0+b.x1)/2,(b.y0+b.y1)/2,(b.z0+b.z1)/2,b.x1-b.x0,b.y1-b.y0,b.z1-b.z0)},
 // short-lived effects come from pools so firing never allocates meshes
 spawn(kind,make,life){if((!SAVE.effects||SAVE.potato)&&kind[0]==='p')return null;const free=this.pool[kind]||(this.pool[kind]=[]);let m=free.pop();if(!m){if(this.fx.length>140)return null;m=make();this.scene.add(m)}m.visible=true;this.fx.push({m,kind,life,max:life});return m},
 // A tracer is a short streak that flies from the muzzle to where the shot landed: bright at the head, fading behind. Looks only; the hit is already done.
 SPEED:260,STREAK:{pistol:[.026,5],smg:[.022,5],rifle:[.034,8],shotgun:[.018,3],sniper:[.052,14]},
 streak(){if(!this.streakKit){const at=[],col=[],idx=[],rows=[[-1,.15,[1,.45,.08,0]],[-.45,.6,[1,.55,.12,.55]],[-.07,1,[1,.82,.38,.95]],[0,.25,[1,.98,.9,1]]];
   for(const[x,y]of[[1,0],[0,1]]){const n=at.length/3;for(const[z,w,c]of rows)for(const s of[-1,0,1]){at.push(x*w*s,y*w*s,z);col.push(...(s?[c[0],c[1],c[2],c[3]*.25]:[1,Math.min(1,c[1]+.2),Math.min(1,c[2]+.25),c[3]]))}
    for(let i=0;i<rows.length-1;i++)for(let j=0;j<2;j++){const p=n+i*3+j;idx.push(p,p+1,p+4,p,p+4,p+3)}}
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(at,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,4));g.setIndex(idx);
   this.streakKit=[g,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:THREE.DoubleSide,fog:false})]}
  const m=new THREE.Mesh(...this.streakKit);m.frustumCulled=false;return m},
 tracer(by,end,r){const m=this.spawn('t',()=>this.streak(),.1);if(!m)return;m.visible=false;this.pending.push({m,by,end,e:this.fx[this.fx.length-1]})},
 placeTracers(){for(const{m,by,end,e}of this.pending){const a=this.muzzle(by),dx=end.x-a.x,dy=end.y-a.y,dz=end.z-a.z,l=Math.hypot(dx,dy,dz)||1;m.visible=true;
   // a beam gun's rail spans the whole way at once
   if(m.userData.wide){m.position.set((a.x+end.x)/2,(a.y+end.y)/2,(a.z+end.z)/2);m.scale.set(.025,.025,l);m.lookAt(end.x,end.y,end.z);continue}
   const[wide,long]=this.STREAK[kin(by.slots?.[by.sel]?.id)]||this.STREAK.rifle;m.position.set(a.x,a.y,a.z);m.lookAt(end.x,end.y,end.z);m.scale.set(wide,wide,.01);
   Object.assign(m.userData,{from:[a.x,a.y,a.z],dir:[dx/l,dy/l,dz/l],len:l,long});e.life=e.max=Math.max(.06,(l+long)/this.SPEED)}this.pending.length=0},
 flyTracer(e){const u=e.m.userData,p=Math.min((e.max-e.life)*this.SPEED,u.len+u.long*.5),head=Math.min(p,u.len),tail=Math.max(0,Math.min(p-u.long,u.len));
  e.m.position.set(u.from[0]+u.dir[0]*head,u.from[1]+u.dir[1]*head,u.from[2]+u.dir[2]*head);e.m.scale.z=Math.max(.01,head-tail)},
 // The flash at a muzzle: a ragged star seen from behind, and tongues of flame seen from the side.
 muzzleFlash(parent){if(!this.flashKit){const paint=draw=>{const c=document.createElement('canvas');c.width=c.height=128;draw(c.getContext('2d'));const map=new THREE.CanvasTexture(c);map.premultiplyAlpha=true;/* solid where the flame is thick, only light where it thins, so it shows on snow and in the dark alike */return new THREE.MeshBasicMaterial({map,transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,side:THREE.DoubleSide,fog:false})},
    glow=(q,x,y,r,stops)=>{const g=q.createRadialGradient(x,y,0,x,y,r);stops.forEach(([t,c])=>g.addColorStop(t,c));q.fillStyle=g;q.fillRect(0,0,128,128)},
    spike=(q,a,len,w)=>{q.save();q.translate(64,64);q.rotate(a);const g=q.createLinearGradient(0,0,len,0);g.addColorStop(0,'rgba(255,240,190,.95)');g.addColorStop(.55,'rgba(255,150,40,.7)');g.addColorStop(1,'rgba(255,90,0,0)');q.fillStyle=g;q.beginPath();q.moveTo(0,-w);q.quadraticCurveTo(len*.4,-w*.6,len,0);q.quadraticCurveTo(len*.4,w*.6,0,w);q.fill();q.restore()};
   const star=paint(q=>{glow(q,64,64,46,[[0,'rgba(255,196,70,1)'],[.5,'rgba(255,110,10,.6)'],[1,'rgba(255,90,0,0)']]);[62,38,55,30,60,44,34].forEach((n,i)=>spike(q,i*.898+(i%2)*.2,n,i%2?6:10));glow(q,64,64,17,[[0,'#fff'],[.55,'rgba(255,236,180,.9)'],[1,'rgba(255,200,90,0)']])});
   const side=paint(q=>{q.globalCompositeOperation='lighter';q.translate(-58,0);spike(q,0,122,19);spike(q,.34,70,9);spike(q,-.3,80,8);glow(q,70,64,16,[[0,'#fff'],[1,'rgba(255,200,90,0)']])});
   const front=new THREE.PlaneGeometry(2,2),flat=new THREE.PlaneGeometry(2.4,1.2);flat.rotateY(-Math.PI/2);flat.translate(0,0,1.1);this.flashKit={star,side,front,flat,up:flat.clone().rotateZ(Math.PI/2)}}
  const K=this.flashKit,g=new THREE.Group();for(const[geo,mat]of[[K.front,K.star],[K.flat,K.side],[K.up,K.side]]){const m=new THREE.Mesh(geo,mat);m.renderOrder=4;g.add(m)}g.visible=false;parent.add(g);return g},
 // How big, by gun; every shot gets its own roll and size.
 FLASH:{pistol:.75,smg:.8,rifle:1,shotgun:1.45,sniper:1.5,launcher:1.6},
 showFlash(v,a,fp){const f=v.flash,id=a.slots?.[a.sel]?.id;if(a.flash>(v.lit||0)){f.rotation.z=R(0,6.28);v.flashK=R(.8,1.2)}v.lit=a.flash;
  f.scale.setScalar((this.FLASH[kin(id)]||1)*(v.flashK||1)*(fp?.16*(G.aim?.5:1):.25));if(v.gun)f.position.set(0,v.gun.userData.bore,v.gun.userData.muzzle+.015)},
 // Where a fighter's muzzle is in the world.
 muzzle(a){const p=this.spare||(this.spare=new THREE.Vector3()),v=this.actors[G.actors.indexOf(a)];
  if(v&&v.gun&&v.o.visible&&v.root.visible&&v.hand.visible){const u=v.gun.userData;v.gun.updateWorldMatrix(true,false);v.gun.localToWorld(p.set(0,u.bore,u.muzzle));return{x:p.x,y:p.y,z:p.z}}
  // too far away to have a posed gun, or looking down a scope: about chest height, just ahead
  return{x:a.x+Math.sin(a.yaw)*.8-Math.cos(a.yaw)*.15,y:a.y+eye(a)-.35,z:a.z+Math.cos(a.yaw)*.8+Math.sin(a.yaw)*.15}},
 // Impact and trail bits live on the graphics card: one draw call for all of them, and nothing to move here after they are thrown.
 sparks(){let P=this.bits;if(P&&P.parent===this.scene)return P;const N=600,g=new THREE.BufferGeometry(),u={t:{value:0},px:{value:400}},size=new THREE.Vector2();
  for(const[k,n]of[['position',3],['speed',3],['tint',3],['born',2]])g.setAttribute(k,new THREE.BufferAttribute(new Float32Array(N*n),n));
  P=this.bits=new THREE.Points(g,new THREE.ShaderMaterial({uniforms:u,vertexShader:'uniform float t,px;attribute vec3 speed,tint;attribute vec2 born;varying vec3 c;void main(){float a=t-born.x;c=tint;vec4 m=modelViewMatrix*vec4(position+speed*a-vec3(0.,4.*a*a,0.),1.);gl_Position=projectionMatrix*m;gl_PointSize=born.y*px*projectionMatrix[1][1]/-m.z;if(a>.22||born.y==0.)gl_Position=vec4(2.,2.,2.,1.);}',fragmentShader:'varying vec3 c;void main(){gl_FragColor=vec4(c,1.);}'}));
  P.onBeforeRender=r=>{u.t.value=performance.now()/1000;u.px.value=r.getDrawingBufferSize(size).y/2};P.frustumCulled=false;P.userData={own:true,next:0};this.scene.add(P);return P},
 puff(x,y,z,color){const P=this.sparks(),A=P.geometry.attributes,c=this.tmpColor.set(color),now=performance.now()/1000;for(let i=0;i<6;i++){const n=P.userData.next=(P.userData.next+1)%A.born.count;A.position.setXYZ(n,x+R(-.12,.12),y+R(-.08,.15),z+R(-.12,.12));A.speed.setXYZ(n,R(-1.2,1.2),R(-.3,1.8),R(-1.2,1.2));A.tint.setXYZ(n,c.r,c.g,c.b);A.born.setXY(n,now,R(.04,.11))}for(const k in A)A[k].needsUpdate=true},
 boom(p,radius,color=0xffa53a){const m=this.spawn('boom'+color,()=>new THREE.Mesh(this.geo.ball,new THREE.MeshBasicMaterial({color,transparent:true,opacity:.8,depthWrite:false})),.4);if(m){m.position.set(p.x,p.y,p.z);m.userData.r=radius}for(let i=0;i<5;i++)this.puff(p.x+R(-2,2),p.y+R(0,2),p.z+R(-2,2),0x55504a)},
 dropActor(a){this.puff(a.x,a.y+1,a.z,0x8fd8ff);this.puff(a.x,a.y+1.6,a.z,0xffffff)},
 addActor(a){this.actors.push(this.fighter(a))},
 frame(dt,w,h){
  if(!G.live){Lobby.frame(dt,w,h);return}
  const you=G.me,me=G.spec&&G.spec.alive?G.spec:you,look=me===you?G.yaw:me.yaw,tip=me===you?G.pitch:-.1,q=this.q||(this.q=this.quality()),cam=this.cam,el=this.ren.domElement,pr=this.ren.getPixelRatio();
  if(el.width!==Math.floor(w*pr)||el.height!==Math.floor(h*pr)){this.ren.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}
  const scoped=me===you&&Scope.on(me),seen=App.seen(),eyes=seen==='first'&&(me===you||!!G.bomb),base=me.st==='ship'?64:me.st||G.car&&me===you?Math.max(56,SAVE.fov3):eyes?SAVE.fov:SAVE.fov3,fov=me===you&&G.aim?(scoped?Zoom.fov():eyes?SAVE.fov*.7:base*.8):base+(me.sprinting||me.slide||me.zip?(eyes?7:4)*(SAVE.calm?.4:1):0)+(me===you&&!SAVE.calm&&this.actors[0]?clamp(this.actors[0].anim.B.lean,-.6,.8)*2.2:0)+(me===you&&!me.st&&!G.car?clamp((Math.hypot(me.vx,me.vz)-9.6)*.9,0,6):0)+(scoped?0:(this.punch=(this.punch||0)*Math.exp(-11*dt)));if(Math.abs(cam.fov-fov)>.1){cam.fov+=(fov-cam.fov)*Math.min(1,dt*13);cam.updateProjectionMatrix()}
  const d=dirOf(look+(me.kickX||0),clamp(tip+me.kick,-1.3,1.3)),first=(seen==='first'||scoped)&&!me.st&&!me.down&&(me===you||!!G.bomb)&&!G.car&&!me.emote;
  const ground=me.y+(me.st?0:me.rise||0);this.eyeY=this.eyeY===undefined?eye(me):this.eyeY+(eye(me)-this.eyeY)*Math.min(1,dt*12);
  let tight=false;
  Plane.frame(dt);
  {let px=me.x,py=ground+this.eyeY+(first?0:.55),pz=me.z,back=first?0:Cabin.inside?2.5:G.aim&&me===you?2.7:me.st==='ship'?43:me.st?9:G.car&&me===you?8:4.6;
   if(!first&&!me.st){px-=Math.cos(look)*.75;pz+=Math.sin(look)*.75}
   if(back&&me.st!=='ship'){const hit=World.ray(px,py,pz,-d.x,-d.y,-d.z,back+.3);back=Math.max(.3,Math.min(back,hit.t-.3))}
   tight=!first&&!me.st&&back<1.15;if(!me.st&&me===you&&this.actors[0])py-=this.actors[0].anim.land*(SAVE.calm?.05:first?.13:.17);
   cam.position.set(px-d.x*back,Math.max(py-d.y*back,World.height(px-d.x*back,pz-d.z*back)+.25),pz-d.z*back);
   if(me.st==='ship'&&me===G.me)Plane.camera(cam,d);
   else{cam.lookAt(px+d.x*20,py+d.y*20,pz+d.z*20);
    // The body's weight in the camera: it tilts a degree or so into a strafe and round the crosshair, so aim is never touched. None while aiming.
    const B=me===you&&!me.st&&!SAVE.calm&&this.actors[0]?.anim.B;if(B)cam.rotateZ(-B.tilt*SAVE.bob/100*(first?.02:.012)*(1-ease(this.actors[0].anim.aim)))}}
  // Your own gun and chest are closer to the eye than anything else ever is.
  {const near=first?.06:.15;if(cam.near!==near){cam.near=near;cam.updateProjectionMatrix()}}
  if(Cabin.inside)Cabin.hold(cam);if(Spawn.on)Spawn.camera(cam);
  // In a crowd only the three nearest people in view get the full model. The extra metre stops two of them trading places back and forth.
  const full=Math.min(q.close,G.actors.filter(a=>a!==you&&a.alive&&!a.removed&&this.sees(a.x,a.z)).map(a=>dist(a,me)*(scoped?Math.min(1,cam.fov/60):1)).sort((a,b)=>a-b)[3]??q.close);
  G.actors.forEach((a,i)=>{const v=this.actors[i],d=dist(a,me)*(scoped?Math.min(1,cam.fov/60):1);if(a.removed){v.o.visible=false;return}const rides=(a.st==='ship'||!!a.aboard&&a!==me&&a.st==='lobby')&&G.live;v.o.visible=(a.st!=='lobby'||rides&&!G.takeoff?.gone)&&dist(a,me)<q.view&&(a.alive||(a.rag?a.rag.t<Ragdoll.LIFE:v.fall<1.6))&&(a.st!=='ship'||rides);if(rides&&a!==you)v.o.visible=true;if(!v.o.visible)return;
   if(a!==you&&d>6&&!rides&&!this.sees(a.x,a.z)){v.o.visible=false;return}
   if(rides){if(!Plane.stand(v,a,i,dt))v.o.visible=false;else if(a!==you)this.detail(v,1);return}
   if(a===me&&G.car&&a.alive){Cars.seat(v,G.car,dt);return}
   if(v.seated){v.seated=false;v.root.scale.setScalar(1);v.o.rotation.set(0,0,0,'XYZ')}
   v.o.position.set(a.x,a.y+(a.st?0:a.rise||0),a.z);v.o.rotation.y=a.emote&&a.emote.face!==undefined?a.emote.face:a===you?G.yaw:a.yaw;if(a.emote&&G.live)a.emote.t+=dt;v.chute.visible=a.st==='glide'&&a.alive;
   const near=a===you||d<Math.min(q.detail||45,Spawn.on?26:999);v.far.visible=!near;v.root.visible=near;
   if(!a.alive)this.ownHead(v,false); // a body keeps its head, whoever was looking out of it
   if(!a.alive&&a.rag){Holds.drop(v);Ragdoll.show(this,v,a,near,dt);return}
   if(!a.alive){v.fall+=dt;Holds.drop(v);const k=Math.min(1,v.fall*v.fall*3.5),fallen=near?v.root:v.far;fallen.rotation.x=-1.5*k;fallen.position.y=.16*k;
    if(near){v.j.legs[0].shin.rotation.x=.7*k;v.j.legs[1].leg.rotation.x=-.4*k;v.j.head.rotation.x=-.3*k;for(const[n,m]of v.j.arms.entries())m.upper.rotation.set(-.4*k,0,(n?-1:1)*1.1*k);v.flash.visible=false}return}
   v.root.rotation.x=v.far.rotation.x=0;v.root.position.set(0,0,0);v.far.position.y=0;
   const fp=a===me&&first;v.j.head.visible=true;this.ownHead(v,fp);v.hand.visible=!a.emote&&!a.down;for(const m of v.j.arms)m.upper.visible=m.fore.visible=true;
   if(near)this.detail(v,a===you||d<full+(v.level?0:1)?0:1);
   // Further away, thirty or twenty poses a second are plenty.
   let dts=dt;if(a!==you&&d>20){v.wait=(v.wait||0)+dt;if((this.beat+i)%(d>38?3:2))return;dts=v.wait;v.wait=0}
   const aiming=a===you?!!G.aim:!!(a.bot&&a.bot.target&&!a.sprinting);
   Anim.step(v.anim,a,held(a),dts,aiming);this.hold(v);
   if(!near){v.posed=false;v.far.scale.y=a.down?.45:1-v.anim.crouch*.34;return}
   const now=Anim.state(v.anim,a,v.gun?.userData);now.pitch=a===you?G.pitch+Recoil.gunUp:a.pitch||0;now.emote=a.emote?.id;now.et=a.emote?.t;if(fp){v.o.visible=!scoped;/* a teammate you watch is seen through their own eyes */const at=[G.yaw,G.pitch];if(a!==you){G.yaw=a.yaw;G.pitch=now.pitch}Body.pose(v,now,dts);[G.yaw,G.pitch]=at}else this.pose(v,Rig.pose(now),dts);
   // A wall behind you pulls the camera in close: hide your own body rather than look through it.
   if(a===you&&!first&&tight)v.o.visible=false;
   v.flash.visible=a.flash>0&&!!v.gun&&!spec(a)?.quiet;this.showFlash(v,a,fp)});
  Storm.frame(dt);
  Supply.frame(dt);
  // Loot models only exist for items near you.
  this.lootAt-=dt;if(this.lootAt<=0){this.lootAt=.3;for(const[l,g]of this.lootMeshes)if(l.gone||Math.abs(l.x-me.x)>80||Math.abs(l.z-me.z)>80){this.scene.remove(g);this.lootMeshes.delete(l);Fast.batches().dirty=true}
   // A few at a time, nearest band first, so running into a town never means building a whole street of loot in one frame.
   let room=this.lootMeshes.size?6:999;for(const reach of[25,65])for(const l of G.loot)if(room&&!l.gone&&Math.abs(l.x-me.x)<reach&&Math.abs(l.z-me.z)<reach&&!this.lootMeshes.has(l)){this.addLoot(l);room--}if(!room)this.lootAt=0}
  Fast.loot(this.lootMeshes,performance.now()*.0015);
  // In the air you can see much further: thin out the haze and keep towns and woods visible.
  const high=G.live&&(!!me.st||Spawn.on||Cabin.inside),short=SAVE.perf&&!high,reach=high?q.view*2.6:q.view*(short?1:1.2),fog=this.scene.fog,near=high?q.view*1.4:q.view*(short?.45:.35),far=high?q.view*4.2:q.view*(short?1.05:1.25);fog.near+=(near-fog.near)*Math.min(1,dt*3);fog.far+=(far-fog.far)*Math.min(1,dt*3);
  // The camera itself stops at the fog, so ground and roads beyond it are never drawn.
  const clip=high?2600:Math.max(reach,fog.far)+25;if(cam.far!==clip){cam.far=clip;cam.updateProjectionMatrix();if(this.sky)this.sky.scale.setScalar(Math.min(1200,clip*.9))}
  const at=this.chunkAt;if(!at||at.n!==this.chunks.length||at.high!==high||at.reach!==reach||Math.abs(at.x-me.x)+Math.abs(at.z-me.z)>1){this.chunkAt={x:me.x,z:me.z,high,reach,n:this.chunks.length};
   for(const m of this.chunks){const u=m.userData,d=Math.hypot(u.x-me.x,u.z-me.z)-u.r;u.on=d<(u.far&&!high?Math.min(reach,u.far):reach)&&(!u.band||(high?u.band[1]===1e9:Math.max(0,d)>=u.band[0]&&Math.max(0,d)<u.band[1]))}
   for(const m of this.small){const u=m.userData;if(high||Math.hypot(u.x-me.x,u.z-me.z)-u.r>(u.range||q.view*.4)||u.floor!==undefined&&Math.abs(me.y+.5-u.floor)>5.5)u.on=false}
   for(const c of World.chests)if(c.view&&!c.supply)c.view.g.visible=Math.abs(c.x-me.x)<90&&Math.abs(c.z-me.z)<90}
  if(!high&&Land.island)Air.behind(cam,me);for(const m of this.chunks){const u=m.userData;m.visible=u.on&&(high||!u.hid)}
  if(this.tufts){this.tufts.visible=this.blooms.visible=!high;if(!high&&G.live)this.sowMeadow(me.x,me.z)}
  if(Spawn.on)Spawn.frame(dt,cam);
  Trader.frame(dt);Stops.frame(dt);Volcano.frame(dt);Deathrun.frame(dt);this.swingLids(dt);this.weather(dt);if(this.snow&&G.live)this.snow.visible=snowAt(me.x,me.z)>.4;
  this.placeTracers();
  while(this.proj.length<G.shots.length){const g=new THREE.Group();this.scene.add(g);g.userData={ball:this.part('ball',this.flat(0x3c4a22),0,0,0,.16,.16,.16,g),rocket:this.meshes(this.shapes('rocket',()=>Models.rocket()),g),gravity:this.meshes(this.shapes('gravity',()=>Models.weapon('gravity').body),g)};g.userData.gravity.scale.setScalar(1.7);this.proj.push(g)}
  this.proj.forEach((m,i)=>{const s=G.shots[i];m.visible=!!s;if(!s)return;const own=s.id&&!s.hurl?m.userData[s.id]||(m.userData[s.id]=this.meshes(this.shapes('nade'+s.id,()=>Models.weapon(s.id).body),m)):null;for(const k of Nades.IDS)if(m.userData[k])m.userData[k].visible=m.userData[k]===own;if(own){own.scale.setScalar(1.5);own.rotation.set(s.fuse*9,0,s.fuse*6)}m.userData.ball.visible=!s.rocket&&!s.hurl&&!own;m.userData.gravity.visible=!!s.hurl;m.userData.gravity.rotation.set(s.fuse*11,0,s.fuse*7);m.userData.gravity.scale.setScalar(s.armed===undefined?1.7:1.7+s.armed*2.6);m.userData.rocket.visible=!!s.rocket;let x=s.x,y=s.y,z=s.z;
   if(s.rocket||s.lob){if(!s.off){const from=this.muzzle(s.by);s.off=[from.x-s.by.x,from.y-s.by.y-eye(s.by),from.z-s.by.z];s.age=0}s.age+=dt;const k=Math.max(0,1-s.age/.3);x+=s.off[0]*k;y+=s.off[1]*k;z+=s.off[2]*k}
   m.position.set(x,y,z);if(s.rocket){m.lookAt(x+s.vx,y+s.vy,z+s.vz);if(Math.random()<.5)this.puff(x,y,z,0xbbbbbb)}});
  for(const e of this.fx){e.life-=dt;if(e.m.userData.from&&e.kind==='t')this.flyTracer(e);if(e.kind.startsWith('boom')){const k=1-e.life/e.max;e.m.scale.setScalar(Math.max(.1,e.m.userData.r*k*.8));e.m.material.opacity=.8*(1-k)}if(e.life<=0){e.m.visible=false;this.pool[e.kind].push(e.m)}}
  {const f=this.fx;let n=0;for(let i=0;i<f.length;i++)if(f[i].life>0)f[n++]=f[i];f.length=n}
  const[sx,sy]=this.sunAt,snap=v=>Math.round(v*8)/8,px=snap(me.x),py=snap(me.y),pz=snap(me.z);this.sun.position.set(px+sx,py+sy,pz+20);this.sun.target.position.set(px,py,pz);
  if(this.sky)this.sky.position.set(cam.position.x,cam.position.y,cam.position.z);if(this.ripple){const t=performance.now()*.000006;this.ripple.offset.set(t%1,(t*.6)%1)}
  this.preview();
  Cars.draw(this);
  Air.frame(dt,cam,me,high);this.ren.render(this.scene,cam);},
 // See-through outline of the piece you are about to place.
 };
