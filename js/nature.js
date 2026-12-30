'use strict';
// Grass, ground and the Creative island. The grass is real little blades in a patch around you that thins out into the painted ground.
const Nature={
 W:48,wind:{value:0},eye:{value:null},
 // Seven blades of different height that lean out of one root: dark at the foot, light at the tip.
 tuft(){const g=new Geo(),up=[0,1,0];for(let i=0;i<9;i++){const big=i<4,a=i*2.4+.3,c=Math.cos(a),s=Math.sin(a),o=.05+(i*37%11)/11*.3,h=(big?.34:.2)+(i*53%7)/7*.17,w=(big?.021:.018)+(i%3)*.003,lean=.07+(i*29%5)/5*.17,L=k=>[c*(o+lean*k*k),h*k,s*(o+lean*k*k)],e=(p,q)=>[p[0]-s*q,p[1],p[2]+c*q],r=L(0),m=L(.55),t=L(1);
  if(!big){g.tri('matte',i%2?'#c9c9ba':'#b9bdaa',e(r,w),e(r,-w),t,up,up,up);continue}
  g.tri('matte','#a9aea0',e(r,w),e(r,-w),e(m,w*.8),up,up,up);g.tri('matte','#b4b8a8',e(r,-w),e(m,-w*.8),e(m,w*.8),up,up,up);g.tri('matte','#f7f8dc',e(m,w*.8),e(m,-w*.8),t,up,up,up)}return g},
 count(q){return q.grass&&!SAVE.potato?SAVE.perf?900:{low:1000,medium:3200,high:6000}[SAVE.quality]||3200:0},
 // Blades bend in gusts that travel over the field, shrink to nothing at the edge of the patch, and are lit like the ground they stand on.
 sway(m){if(Art.plain)return m;m.onBeforeCompile=s=>{s.uniforms.uWind=Nature.wind;s.uniforms.uEye=Nature.eye;
  s.vertexShader='uniform float uWind;\nuniform vec3 uEye;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 #ifdef USE_INSTANCING
  vec3 gRoot = instanceMatrix[3].xyz;
  float gKeep = 1.0 - smoothstep( 14.0, 23.0, distance( gRoot.xz, uEye.xz ) );
  transformed *= gKeep;
  float gGust = sin( dot( gRoot.xz, vec2( 0.13, 0.08 ) ) + uWind * 1.4 ) * 0.6 + 0.5;
  float gFlut = sin( dot( gRoot.xz, vec2( 1.7, 2.3 ) ) + uWind * 5.0 ) * 0.22;
  transformed.xz += vec2( 0.8, 0.55 ) * ( gGust + gFlut ) * position.y * position.y * 0.9 * gKeep;
 #endif`);
  s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\n normal = normalize( vNormal );');Air.through(s,.4)};return m},
 // ---- the Creative island: a level meadow to build on, hills with trees around it, sea all round ----
 hill(x,z){const d=Math.max(Math.abs(x),Math.abs(z)),r=Math.hypot(x,z),m=Math.max(d,r*.92);if(m<68)return 2;const rise=smooth((m-68)/60)*(9+noise(x/38,z/38)*9+noise(x/90+3,z/90)*10),fall=smooth((m-165)/70);return mix(2+Math.max(0,rise),-9,fall)},
 pasture(){const W=World;for(let j=0;j<N;j++)for(let i=0;i<N;i++)W.heights[j*N+i]=this.hill(i*STEP-SIZE,j*STEP-SIZE);
  // A paved square in the middle, a low fence round the meadow with a gate on every side, trees and rocks outside it.
  const rnd=k=>hash(k*7+3,k*13+5);for(const e of[-1,1])for(let a=-60;a<60;a+=4){if(Math.abs(a+2)<4)continue;for(const[x,z,w,d]of[[a+2,e*62,4,.12],[e*62,a+2,.12,4]]){W.add(x,2,z,w>1?w:.14,1.05,d>1?d:.14,'wood',{hidden:true,hp:1e9});for(const y of[.42,.86])W.add(x,2+y,z,w,.13,d,'wood',{ghost:true});W.add(x-(w>1?2:0),2,z-(d>1?2:0),.17,1.12,.17,'bark',{ghost:true})}}
  for(let i=0;i<230;i++){const a=rnd(i)*6.283,r=74+rnd(i+500)*92,x=Math.cos(a)*r,z=Math.sin(a)*r,y=W.height(x,z);if(y<1.2)continue;const k=rnd(i+900),s=.8+rnd(i+1300)*.7;if(k<.62)W.put((noise(x/50,z/50)>0?'oak:':'pine~:')+(i%3),x,z,{y,s,ry:rnd(i+77)*6});else if(k<.84)W.put('bush~',x,z,{y,s:s*1.1,ry:k*9});else W.put('rock~:'+(i%2),x,z,{y,s:s*1.4,ry:k*20})}},
 isMeadow:()=>World.mode==='flat'||World.mode==='range',
 inside:(x,z)=>Math.max(Math.abs(x),Math.abs(z))<61,
 colour(x,z,h){const V=View,c=V.tmpColor,C=V.tints2||(V.tints2={a:new THREE.Color('#548a3a'),b:new THREE.Color('#689a42'),d:new THREE.Color('#447a38'),s:new THREE.Color('#d8c793'),r:new THREE.Color('#8b8b84')}),m=smooth(.5+noise(x/26,z/26)*.9);V.splat=[1,0,0,0];c.copy(C.a).lerp(C.b,m).lerp(C.d,smooth(.5+noise(x/60+9,z/60)*1.4)*.55);
  if(h<WATER+3){const k=smooth((WATER+3-h)/1.3);c.lerp(C.s.set('#6e5034'),k)}else if(h<1.4+.8){const k=smooth((1.4-h)/1.6);c.lerp(C.s,k);V.splat=[1-k,k,0,0]}const st=Math.hypot(World.height(x+4,z)-World.height(x-4,z),World.height(x,z+4)-World.height(x,z-4))/8;if(st>.55){const k=smooth((st-.55)/.4);c.lerp(C.r,k);V.splat=[1-k,0,0,k]}return c},
 // A floor, drive, dock or wall on this spot: no grass through it.
 // (walks the grid itself: this is asked for hundreds of tufts at once)
 floored(x,y,z){const G=World.grid,i1=Math.floor((x+.25)/CELL),j0=Math.floor((z-.25)/CELL),j1=Math.floor((z+.25)/CELL);for(let i=Math.floor((x-.25)/CELL);i<=i1;i++)for(let j=j0;j<=j1;j++){const c=G.get(i*1000+j);if(c)for(let k=0;k<c.length;k++){const b=c[k];if(x>b.x0-.25&&x<b.x1+.25&&z>b.z0-.25&&z<b.z1+.25&&b.y1>y-.7&&b.y0<y+.5&&!b.built&&!b.tree)return true}}return false},
 // Any other island gets no shade from this one.
 clear(){if(!this.none){const c=document.createElement('canvas');c.width=c.height=2;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,2,2);this.none=new THREE.CanvasTexture(c)}return this.none},
 // ---- soft shade on the ground beside houses and under trees, painted once per match ----
 shade(){const n=1024,c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d'),k=n/(SIZE*2),P=v=>(v+SIZE)*k;g.fillStyle='#fff';g.fillRect(0,0,n,n);const b=document.createElement('canvas');b.width=b.height=32;const q=b.getContext('2d'),r=q.createRadialGradient(16,16,1,16,16,16);r.addColorStop(0,'rgba(0,0,0,.62)');r.addColorStop(.5,'rgba(0,0,0,.3)');r.addColorStop(1,'rgba(0,0,0,0)');q.fillStyle=r;q.fillRect(0,0,32,32);
  for(const d of World.deco){const t=/^(oak|pine)/.test(d.k),e=t?3.1*(d.sx||1):/^(bush|rock|cactus)/.test(d.k)?1.5*(d.sx||1):0;if(e)g.drawImage(b,P(d.x-e),P(d.z-e),e*2*k,e*2*k)}
  g.shadowColor='rgba(0,0,0,.75)';g.shadowBlur=5;g.fillStyle='rgba(0,0,0,.8)';for(const[x,z,w,d]of World.feet)g.fillRect(P(x),P(z),w*k,d*k);
  const t=new THREE.CanvasTexture(c);t.flipY=false;t.generateMipmaps=false;t.minFilter=THREE.LinearFilter;this.mask?.dispose?.();return this.mask=t}
};
Nature.eye.value=new THREE.Vector3();
Scenery.tuft=()=>Nature.tuft();
{const gen=World.generate;World.generate=function(mode){gen.call(this,mode);if(mode!=='flat'&&mode!=='range')return;for(const b of[...this.boxes])if(b.mat==='concrete')this.remove(b);this.boxes=this.boxes.filter(b=>!b.dead);Nature.pasture()};
 // Every patch of grass a little different: straw where it is dry, darker in the hollows, lighter on the crests.
 const col=View.groundColor;View.groundColor=function(x,z,h){if(Nature.isMeadow()){const c=Nature.colour(x,z,h);return c.multiplyScalar(1+noise(x/11,z/11)*.07)}const c=col.call(this,x,z,h);if(World.flat)return c;const s=this.splat,dry=this.dryTint||(this.dryTint=new THREE.Color('#93a94c'));if(s[0]>.4&&forestAt(x,z)<.3)c.lerp(dry,smooth((noise(x/47+20,z/47)-.12)*3)*.3*s[0]);
  const H=(a,b)=>World.height(a,b),bow=(H(x+9,z)+H(x-9,z)+H(x,z+9)+H(x,z-9))/4-h;return c.multiplyScalar(clamp(1-bow*.055,.78,1.1)*(1+noise(x/130,z/130)*.09+noise(x/12+4,z/12)*.05))};
 View.meadow=function(q){this.tufts=this.blooms=null;const n=World.flat&&!Nature.isMeadow()&&!(World.mode==='bomb'&&Bomb.map.ground[1])?0:Nature.count(q);if(!n)return;
  const patch=(key,make,count)=>{const[part]=this.shapes(key,make),mat=this.mats[key]||(this.mats[key]=Nature.sway(new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,side:THREE.DoubleSide}))),m=new THREE.InstancedMesh(Fast.share(part[1]),mat,count);m.frustumCulled=false;m.receiveShadow=!SAVE.perf;m.userData.own=true;this.scene.add(m);return m};
  this.blooms=patch('gbloom',()=>Scenery.bloom(),Math.max(1,Math.round(n/18)));const tint=new THREE.Color('#9dbb5c');const petals=['#ffffff','#ffd84a','#c89bff','#ff8f7a'];for(let i=0;i<this.blooms.count;i++)this.blooms.setColorAt(i,tint.set(petals[i%4]));
  // Tufts stand in loose groups, the way grass grows, instead of evenly like a lawn of pins.
  const W=Nature.W,seeds=this.seeds=[];while(seeds.length<n){const cx=R(0,W),cz=R(0,W),big=R(.75,1.3);for(let k=0,m=3+Math.random()*7|0;k<m&&seeds.length<n;k++){const a=R(0,6.28),d=Math.sqrt(Math.random())*1.5;seeds.push([(cx+Math.cos(a)*d+W)%W,(cz+Math.sin(a)*d+W)%W,R(.85,1.5),R(.7,1.3)*big,R(0,6.28)])}}
  // The patch is cut into sixteen squares, each its own draw, so the grass behind you is left out.
  const S=W/4,by=Array.from({length:16},()=>[]);for(const e of seeds)by[Math.min(3,e[0]/S|0)*4+Math.min(3,e[1]/S|0)].push(e);seeds.length=0;this.tufts=new THREE.Group();this.scene.add(this.tufts);by.forEach((list,k)=>{const q=patch('gtuft',()=>Scenery.tuft(),Math.max(1,list.length));this.scene.remove(q);this.tufts.add(q);q.at=[((k/4|0)+.5)*S,(k%4+.5)*S];list.forEach((e,i)=>{e[7]=q;e[8]=i;q.setColorAt(i,tint.set('#9dbb5c'));seeds.push(e)})});this.meadowAt=null};
 View.squares=function(x,z){const W=Nature.W,f=this.facing;if(!f)return;const c=this.cam.position,see=(a,b)=>{const dx=a-c.x,dz=b-c.z,ahead=dx*f[0]+dz*f[1];return ahead>-9&&Math.abs(dx*f[1]-dz*f[0])<Math.max(0,ahead)*f[2]+11&&Math.hypot(a-x,b-z)<33},wrap=(v,o)=>o+((((v-o)%W)+W*1.5)%W)-W/2;for(const q of this.tufts.children){const a=wrap(q.at[0],x),b=wrap(q.at[1],z),A=a>x?a-W:a+W,B=b>z?b-W:b+W;q.visible=see(a,b)||see(A,b)||see(a,B)||see(A,B)}};
 View.sowMeadow=function(x,z){const m=this.tufts;if(!m)return;this.squares(x,z);Nature.eye.value.set(x,0,z);Nature.wind.value=performance.now()*.001%1000;const W=Nature.W,half=W/2,all=!this.meadowAt||Math.abs(x-this.meadowAt[0])+Math.abs(z-this.meadowAt[1])>14;let changed=false;this.meadowAt=[x,z];
  const d=this.dummy||(this.dummy=new THREE.Object3D()),wrap=(v,c)=>c+((((v-c)%W)+W*1.5)%W)-half,tint=this.tuftTint||(this.tuftTint=new THREE.Color()),own=Nature.isMeadow();if(!this.tints)this.groundColor(0,0,2);const T=this.tints;
  const seeds=this.seeds,from=all||!(this.sown<seeds.length)?0:this.sown,to=all?seeds.length:Math.min(seeds.length,from+Math.ceil(seeds.length/12));this.sown=all?0:to;
  for(let i=from;i<to;i++){const e=seeds[i],px=wrap(e[0],x),pz=wrap(e[1],z);if(e[5]===px&&e[6]===pz)continue;e[5]=px;e[6]=pz;changed=true;const y=World.height(px,pz),show=Spawn.on?Spawn.grassy(px,pz):own?y>1.5&&y<24:y>.2&&y<24&&roadDist(px,pz)>5.6&&!Stops.paved(px,pz)&&snowAt(px,pz)<.4&&desertAt(px,pz)<.4&&ashAt(px,pz)<.3&&!(World.mode==='bomb'&&Paving.at(px,pz))&&!(Land.path(px,pz)>95)&&Feel.slope(px,pz).s<.8&&!Nature.floored(px,y,pz),high=show?e[3]*(own&&Nature.inside(px,pz)?.62:1+noise(px/19,pz/19)*.45):0;
   d.position.set(px,y-.02,pz);d.rotation.set(0,e[4],0);d.scale.set(show?e[2]:0,high,show?e[2]:0);d.updateMatrix();e[7].setMatrixAt(e[8],d.matrix);if(show){if(own)tint.copy(Nature.colour(px,pz,y)).multiplyScalar(1.22);else{tint.copy(T.grass).lerp(T.grass2,smooth(.5+noise(px/34,pz/34))).lerp(T.woods,forestAt(px,pz)*.85).lerp(T.lush,jungleAt(px,pz)*.85).lerp(T.dry,savannaAt(px,pz)*.9);if(this.dryTint)tint.lerp(this.dryTint,smooth((noise(px/47+20,pz/47)-.12)*3)*.3);tint.multiplyScalar(1.1)}e[7].setColorAt(e[8],tint)}
   if(i%18===0&&i/18<this.blooms.count){const bloom=show&&noise(px/9,pz/9+7)>.1;d.scale.setScalar(bloom?e[2]*.8:0);d.updateMatrix();this.blooms.setMatrixAt(i/18,d.matrix)}}
  if(!changed)return;const send=(a,n,k)=>all?Fast.whole(a):n<k&&Fast.touch(a,n*a.itemSize,(k-n)*a.itemSize),b0=Math.ceil(from/18),b1=Math.min(this.blooms.count,Math.ceil(to/18));for(let i=from;i<to;){const q=seeds[i][7],lo=seeds[i][8];let j=i;while(j<to&&seeds[j][7]===q)j++;send(q.instanceMatrix,lo,lo+j-i);if(q.instanceColor)send(q.instanceColor,lo,lo+j-i);i=j}send(this.blooms.instanceMatrix,b0,b1)};
 // The ground shader: crisp edges between grass, sand, snow and rock, and the painted shade on top.
 Art.groundFragment=`
 vec4 artNear = texture2D( artGround, vArtWorld / 6.0 );
 vec4 artFar = texture2D( artGround, vec2( vArtWorld.x * 0.8 - vArtWorld.y * 0.6, vArtWorld.x * 0.6 + vArtWorld.y * 0.8 ) / 53.0 );
 vec4 artW = vSplat * ( 0.3 + artNear );
 artW = artW * artW * artW;
 artW /= max( dot( artW, vec4( 1.0 ) ), 0.0001 );
 float artD = dot( artNear, artW ) + dot( artFar, vSplat ) - 0.5;
 diffuseColor.rgb *= 1.0 + ( artD - 0.5 ) * mix( 1.84, 0.6, artW.x );
 diffuseColor.rgb *= 0.42 + 0.58 * texture2D( artShade, vArtWorld / 1000.0 + 0.5 ).r;`;
 const gm=Art.groundMaterial;Art.groundMaterial=function(m){const r=gm.call(this,m);if(this.plain)return r;const old=r.onBeforeCompile,land=Nature.land;r.onBeforeCompile=s=>{old(s);s.uniforms.artShade={value:land?Nature.mask||Nature.shade():Nature.clear()};s.fragmentShader='uniform sampler2D artShade;\n'+s.fragmentShader};return r};
 const ter=View.terrain;View.terrain=function(){if(this.textured&&!Art.plain)Nature.shade();Nature.land=true;try{return ter.call(this)}finally{Nature.land=false}}}

Object.assign(View.TIMES,{day:['#bdd6ea','#ffedc8',1.16,.56,38,50,'#3d80cc'],sunset:['#efbd98','#ffb06c',1.18,.5,58,26,'#6470b4'],dusk:['#8f9bc2','#d6c0f6',.8,.58,-48,28,'#3a4680']});
