'use strict';
// Doing the same picture with less work: shared models, merged props, a scene walk that skips what stands still or is out of sight,
// loot drawn in batches, and everything a match will need prepared before it starts. Nothing here changes how the game looks or plays.
const Fast={
 // ---- models: corners that several triangles share are stored, moved and lit once ----
 weld(p,n,c){const N=p.length/3,size=1<<Math.ceil(Math.log2(Math.max(16,N*2))),mask=size-1,table=new Int32Array(size).fill(-1),K=new Int32Array(N*9),P=new Float32Array(N*3),M=new Float32Array(N*3),C=new Float32Array(N*3),ix=N>65535?new Uint32Array(N):new Uint16Array(N);let count=0;
  for(let i=0;i<N;i++){const a=i*3,k=count*9;let h=0;for(let j=0;j<3;j++){h=Math.imul(h^(K[k+j]=Math.round(p[a+j]*1e5)),0x9E3779B1);h^=h>>>15;h=Math.imul(h^(K[k+3+j]=Math.round(n[a+j]*2048)),0x85EBCA6B);h^=h>>>13;h=Math.imul(h^(K[k+6+j]=Math.round(c[a+j]*1020)),0xC2B2AE35);h^=h>>>16}h&=mask;
   let v;while((v=table[h])>=0){const o=v*9;let j=0;while(j<9&&K[o+j]===K[k+j])j++;if(j===9)break;h=(h+1)&mask}
   if(v<0){v=table[h]=count;const o=count*3;P[o]=p[a];P[o+1]=p[a+1];P[o+2]=p[a+2];M[o]=n[a];M[o+1]=n[a+1];M[o+2]=n[a+2];C[o]=c[a];C[o+1]=c[a+1];C[o+2]=c[a+2];count++}ix[i]=v}
  const e=count*3;return{p:P.slice(0,e),n:M.slice(0,e),c:C.slice(0,e),ix}},
 geometry(p,n,c){const w=this.weld(p,n,c),g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(w.p,3));g.setAttribute('normal',new THREE.BufferAttribute(w.n,3));g.setAttribute('color',new THREE.BufferAttribute(w.c,3));g.setIndex(new THREE.BufferAttribute(w.ix,1));g.computeBoundingSphere();return g},
 // Only the numbers that changed go to the graphics chip. Several changes before the next frame are joined up.
 touch(a,from,count){const r=a.updateRange;if(r){if(r.count>0){const lo=Math.min(from,r.offset),hi=Math.max(from+count,r.offset+r.count);r.offset=lo;r.count=hi-lo}else{r.offset=from;r.count=count}}a.needsUpdate=true},
 whole(a){if(a.updateRange){a.updateRange.offset=0;a.updateRange.count=-1}a.needsUpdate=true},
 // The same model with its own bounds: the numbers themselves are shared, in memory and on the graphics chip.
 share(g){const o=new THREE.BufferGeometry();for(const k in g.attributes)o.setAttribute(k,g.attributes[k]);if(g.index)o.setIndex(g.index);o.shared=true;return o},
 free(o){const g=o.geometry;if(!g)return;if(g.shared){g.attributes={};g.index=null}g.dispose();if(o.dispose)o.dispose()},
 // ---- props: every table, shelf, rock and car in one map square becomes a single mesh ----
 merge(list,geoOf,material,shadow,size){const cells=new Map(),out=[];for(const d of list){const k=Math.floor(d.x/size)*100+Math.floor(d.z/size);(cells.get(k)||cells.set(k,[]).get(k)).push(d)}
  for(const items of cells.values()){let nv=0,ni=0,cx=0,cy=0,cz=0,far=0,top=-1e9;for(const d of items){const g=geoOf(d.k);nv+=g.attributes.position.array.length/3;ni+=g.index?g.index.count??g.index.length:g.attributes.position.array.length/3;cx+=d.x/items.length;cy+=d.y/items.length;cz+=d.z/items.length}
   const P=new Float32Array(nv*3),M=new Int16Array(nv*3),C=new Uint8Array(nv*3),X=nv>65535?new Uint32Array(ni):new Uint16Array(ni),part=[];let v=0,e=0;
   for(const d of items){const g=geoOf(d.k),p=g.attributes.position.array,n=g.attributes.normal.array,c=g.attributes.color.array,I=g.index&&(g.index.array||g.index),s=Math.sin(d.ry||0),q=Math.cos(d.ry||0),from=v,cnt=p.length/3;
    for(let i=0;i<cnt;i++){const a=i*3,o=(v+i)*3,x=p[a]*d.sx,y=p[a+1]*d.sy,z=p[a+2]*d.sz;P[o]=x*q+z*s+d.x;P[o+1]=y+d.y;if(P[o+1]>top)top=P[o+1];P[o+2]=z*q-x*s+d.z;
     let nx=n[a]/d.sx,ny=n[a+1]/d.sy,nz=n[a+2]/d.sz;const l=32767/(Math.sqrt(nx*nx+ny*ny+nz*nz)||1);nx*=l;ny*=l;nz*=l;M[o]=nx*q+nz*s;M[o+1]=ny;M[o+2]=nz*q-nx*s;C[o]=c[a]*255+.5;C[o+1]=c[a+1]*255+.5;C[o+2]=c[a+2]*255+.5;const ex=P[o]-cx,ey=P[o+1]-cy,ez=P[o+2]-cz,e2=ex*ex+ey*ey+ez*ez;if(e2>far)far=e2}
    if(I)for(let i=0;i<I.length;i++)X[e++]=I[i]+from;else for(let i=0;i<cnt;i++)X[e++]=from+i;v+=cnt;part.push([d,from,cnt])}
   far=Math.sqrt(far);const g=new THREE.BufferGeometry(),pos=new THREE.BufferAttribute(P,3);g.setAttribute('position',pos);g.setAttribute('normal',new THREE.BufferAttribute(M,3,true));g.setAttribute('color',new THREE.BufferAttribute(C,3,true));g.setIndex(new THREE.BufferAttribute(X,1));g.boundingSphere=new THREE.Sphere(new THREE.Vector3(cx,cy,cz),far);
   // Something that gets destroyed folds up to a point, and only its own few numbers are sent again.
   const gone={setMatrixAt(k){const[,from,cnt]=part[k];for(let i=from*3+3;i<(from+cnt)*3;i++)P[i]=P[i-3];Fast.touch(pos,from*3,cnt*3)},instanceMatrix:{set needsUpdate(x){}}};
   part.forEach(([d],k)=>{if(d.owner)(d.owner.inst||(d.owner.inst=[])).push([gone,k])});
   const m=new THREE.Mesh(g,material);m.castShadow=shadow;m.receiveShadow=true;m.userData={x:cx,z:cz,r:far,top,own:true};m.matrixAutoUpdate=false;View.scene.add(m);View.chunks.push(m);out.push(m)}
  return out},
 // ---- the scene walk: only what is showing and can move gets its position worked out ----
 walk(o,parent){if(!o.visible||o.fixed)return;
  if(o.matrixAutoUpdate){const p=o.position,q=o.quaternion,s=o.scale;
   if(p.x===0&&p.y===0&&p.z===0&&q._x===0&&q._y===0&&q._z===0&&s.x===1&&s.y===1&&s.z===1)o.matrixWorld.copy(parent.matrixWorld);
   else{o.matrix.compose(p,q,s);o.matrixWorld.multiplyMatrices(parent.matrixWorld,o.matrix)}}
  const c=o.children;for(let i=0;i<c.length;i++)Fast.walk(c[i],o)},
 scene(s){s.updateMatrixWorld=function(){const c=this.children;for(let i=0;i<c.length;i++)Fast.walk(c[i],this)}},
 // ---- loot: each gun on the floor is one still model, and all glowing discs, beams of light and ammo boxes are drawn together ----
 flat(id,r){const V=View,key='flat'+id+(RARITY[r]||RARITY[0]).c;let c=V.cache.get(key);if(c)return c;const w=V.weaponInfo(id,r,true);if(w.spin||w.brk)return null;/* the light model is plenty for a gun on the ground */const by={};for(const[s,g]of[...w.body,...w.mag,...(w.act||[])])(by[s]||(by[s]=[])).push(g);
  c=Object.entries(by).map(([s,list])=>{if(list.length===1)return[s,list[0]];const P=[],M=[],C=[],X=[];for(const g of list){const A=g.attributes,from=P.length/3,I=g.index.array||g.index;for(const v of A.position.array)P.push(v);for(const v of A.normal.array)M.push(v);for(const v of A.color.array)C.push(v);for(let i=0;i<I.length;i++)X.push(I[i]+from)}
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(M,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(X);g.computeBoundingSphere();return[s,g]});V.cache.set(key,c);return c},
 CAP:384,batch:null,
 batches(){const V=View;if(this.batch&&this.batch.scene===V.scene)return this.batch;const make=(geo,mat,tint)=>{const m=new THREE.InstancedMesh(this.share(geo),mat,this.CAP);if(tint)m.setColorAt(0,new THREE.Color('#ffffff'));m.count=0;m.frustumCulled=false;m.matrixAutoUpdate=false;m.fixed=true;m.visible=false;V.scene.add(m);return m},mt=V.mats;
  const b=this.batch={scene:V.scene,dirty:true,disc:make(V.geo.cyl,mt.lootdisc||(mt.lootdisc=new THREE.MeshBasicMaterial({color:0xffffff})),true),beam:make(V.geo.cyl,mt.lootbeam||(mt.lootbeam=new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.28,depthWrite:false})),true),
   box:make(V.geo.box,mt.lootbox||(mt.lootbox=V.lit({color:0x4c5a2a,roughness:.8}))),band:make(V.geo.box,mt.lootband||(mt.lootband=V.lit({color:0xffc43d,roughness:.8}))),tint:new THREE.Color()};b.wood=make(V.geo.box,mt.lootwood||(mt.lootwood=V.lit({color:0xb98a52,roughness:.85})));for(const[k,c]of[['brick',0xb0654c],['metal',0x8d9aa6]])b[k]=make(V.geo.box,mt['loot'+k]||(mt['loot'+k]=V.lit({color:c,roughness:.8})));for(const m of[b.box,b.band,b.wood,b.brick,b.metal])m.castShadow=m.receiveShadow=true;return b},
 // Writes one upright box or cylinder straight into a batch.
 put(m,x,y,z,sx,sy,sz,c,s){const i=m.count;if(i>=this.CAP)return -1;const a=m.instanceMatrix.array,k=i*16;a[k]=c*sx;a[k+1]=0;a[k+2]=-s*sx;a[k+3]=0;a[k+4]=0;a[k+5]=sy;a[k+6]=0;a[k+7]=0;a[k+8]=s*sz;a[k+9]=0;a[k+10]=c*sz;a[k+11]=0;a[k+12]=x;a[k+13]=y;a[k+14]=z;a[k+15]=1;m.count++;return i},
 sent(m){if(m.count)this.touch(m.instanceMatrix,0,m.count*16);m.visible=m.count>0},
 loot(list,spin){const B=this.batches(),c=Math.cos(spin),s=Math.sin(spin);B.box.count=B.band.count=B.wood.count=B.brick.count=B.metal.count=0;
  if(B.dirty){B.dirty=false;B.disc.count=B.beam.count=0;for(const[l,g]of list){const col=g.glow;if(!col||l.fly)continue;const y=l.y+.45,k=g.big||1,i=this.put(B.disc,l.x,y-.4*k,l.z,.5*k,.03*k,.5*k,1,0);if(i<0)break;B.disc.setColorAt(i,B.tint.set(col));this.put(B.beam,l.x,y+.6*k,l.z,.07*k,(1.8+l.r*.3)*k,.07*k,1,0);B.beam.setColorAt(i,B.tint)}
   this.sent(B.disc);this.sent(B.beam);B.disc.instanceColor.needsUpdate=B.beam.instanceColor.needsUpdate=true}
  for(const[l,g]of list){const on=View.sees(l.x,l.z);g.visible=on;if(!on)continue;if(l.flat!==undefined){g.position.set(l.x,l.y+(l.fly?.1:.035),l.z);g.rotation.set(l.fly?l.rx:0,l.flat,l.fly?l.rz:Math.PI/2);continue}const hang=l.hang===undefined?.45:l.hang;if(l.hang!==undefined){g.position.set(l.x,l.y+hang,l.z);g.rotation.x=l.fly?l.rx:0;g.rotation.z=l.fly?l.rz:0}
   if(g.wood){const y=l.y+hang;for(const[q,h]of[[-.14,-.06],[.14,-.06],[0,.07]])this.put(B[g.wood],l.x+c*q,y+h,l.z-s*q,.2,.1,.86,c,s)}else if(g.ammo){const y=l.y+hang;this.put(B.box,l.x,y,l.z,.45,.28,.3,c,s);this.put(B.band,l.x,y+.04,l.z,.47,.06,.32,c,s)}else g.rotation.y=spin}
  if(B.box.count||B.box.visible){this.sent(B.box);this.sent(B.band)}for(const m of[B.wood,B.brick,B.metal])if(m.count||m.visible)this.sent(m)},
 // ---- hands: one model per hold and glove, shared by everyone who wears that glove ----
 hand(key,h,L,fine){return View.shapes('hand'+(fine&&!SAVE.potato?1:0)+(fine?1:0)+key+'|'+[L.glove,L.pad,L.tip,L.accent].join(),()=>Kit.level(!fine||SAVE.potato,()=>Grip.shape(h,L)))},
 // ---- made ready ahead of time, so the first shot, the first pickup and the first enemy up close never cause a hitch ----
 // Jobs wait in lines by kind, most wanted first. Each line learns how long its jobs take on this device.
 lines:{},turn:0,
 prepare(){this.lines={mine:[],far:[],grips:[],guns:[],icons:[]};if(!G.live||!G.loot||G.run)return;const V=View,L=this.lines,ids=new Map(),seen=new Set(),me=V.actors[0];
  for(const a of G.actors)for(const it of a.slots)if(it&&!it.n)ids.set(it.id+(it.r||0),[it.id,it.r||0]);for(const l of G.loot)if(l.id!=='ammo')ids.set(l.id+(l.r||0),[l.id,l.r||0]);
  const kinds=[...new Set(['pickaxe',...[...ids.values()].map(v=>v[0])])].filter(id=>WEAPONS[id]&&(WEAPONS[id].mag||id==='pickaxe')),hands=(look,fine,line)=>{const add=(k,h)=>line.push(()=>this.hand(k,h,look,fine));for(const id of kinds){const H=Grip.hold(id);const k=H.key||id;add('R'+k,H.R);add('L'+k,H.L)}add('fist',Grip.FIST);if(fine){add('knob',Grip.KNOB);add('relaxL',Grip.FREE[0]);add('relaxR',Grip.FREE[1])}};
  if(me)hands(V.lookOf(me.look),true,L.mine);for(const v of V.actors)if(v.bot){const o=V.lookOf(v.look),k=[o.glove,o.pad,o.tip,o.accent].join();if(!seen.has(k)){seen.add(k);hands(o,false,L.grips)}}
  for(const[id,r]of ids.values()){L.guns.push(()=>this.flat(id,r));L.icons.push(()=>UI.icon(id,r));if(G.actors.length>1&&WEAPONS[id])L.far.push(()=>V.weaponInfo(id,r,true))}},
 COST:{mine:4,far:1.5,grips:1.5,guns:4,icons:9},
 run(k){const f=this.lines[k].shift(),t=performance.now();try{f()}catch(e){}this.COST[k]+=(performance.now()-t-this.COST[k])*.25},
 // Only time that would otherwise go unused is spent. While everyone waits or flies, one job also slips in now and then, so slow phones get there too.
 spare(ms){for(const k in this.lines)while(this.lines[k].length&&this.COST[k]*1.25<ms){const t=performance.now();this.run(k);ms-=performance.now()-t}},
 step(began){const k=Object.keys(this.lines).find(k=>this.lines[k].length);if(!k)return;this.turn++;const calm=G.phase==='lobby'||G.me.st==='ship';if(calm&&this.turn%40===0){this.run(k);return}
  if(window.requestIdleCallback){if(!this.asked){this.asked=true;requestIdleCallback(d=>{this.asked=false;if(App.running)this.spare(d.timeRemaining()-1.5)})}}else if(calm)this.spare(9-(performance.now()-began))},
 // ---- the size of the game on screen, measured when it changes instead of every frame ----
 w:0,h:0,rect:null,
 watch(el){const read=()=>{this.w=el.clientWidth;this.h=el.clientHeight;this.rect=null};read();addEventListener('resize',read);document.addEventListener('fullscreenchange',()=>setTimeout(read,60));addEventListener('orientationchange',()=>setTimeout(read,250));if(window.ResizeObserver)new ResizeObserver(read).observe(el);else setInterval(read,500);addEventListener('scroll',()=>this.rect=null,true)},
 box(){return this.rect||(this.rect=$('arena').getBoundingClientRect())}
};
