'use strict';
// Player builds. A piece is one thing with one health bar: three pickaxe swings bring it down. What you bump into is a handful of
// simple boxes; what you see is drawn separately, every plank of every piece in a single batch.
const Builds={
 // Shapes are written for a 4 m cell and 3 m storey, then scaled to the grid.
 THICK:.18,STEPS:12,RISE:BSTOREY/BCELL,K:BCELL/4,
 // The choices when you edit, three for each piece. Shape 0 is the whole piece.
 EDITS:{ramp:[[1,'Half ramp'],['turn','Turn right'],['flip','Turn around']]},
 // Walls are 3 by 3 tiles and floors 2 by 2. An edited shape is CUT plus one bit for every tile taken out (bit = row*columns+column).
 CUT:512,GRID:{wall:3,floor:2},
 gone(p){const s=p.shape|0;return s>=this.CUT?s-this.CUT:({wall:[0,16,18,504],floor:[0,12,8,14]}[p.type]||[])[s]||0},
 // the kept tiles of each row, joined into runs: [row, first column, how many]
 runs(p){const n=this.GRID[p.type],gone=this.gone(p),out=[];for(let r=0;r<n;r++)for(let c=0;c<n;c++){if(gone>>(r*n+c)&1)continue;let k=1;while(c+k<n&&!(gone>>(r*n+c+k)&1))k++;out.push([r,c,k]);c+=k}return out},
 // ---- solid parts ---- [along, depth, width, height, bottom, alongOffset], measured from the middle of the piece
 parts(p){const out=[],T=this.THICK,add=(f,dep,wid,h,y,side=0)=>out.push({f,dep,wid,h,y,side}),s=p.shape|0;
  if(p.type==='wall'){if(!this.gone(p))add(0,T,4,3.1,-.1);else for(const[r,c,k]of this.runs(p))add(0,T,k*4/3,3.1/3,-.1+r*3.1/3,(c+k/2)*4/3-2)}
  else if(p.type==='floor'){if(!this.gone(p))add(0,4,4,.2,-.02);else for(const[r,c,k]of this.runs(p))add(r*2-1,2,k*2,.2,-.02,c*2+k-2)}
  // A ramp is a thin sloping board: short treads one after another, with air underneath.
  else{const n=this.STEPS,d=4/n,w=s===1?2:4,side=s===1?-1:0;for(let i=0;i<n;i++)add(-2+(i+.5)*d,d,w,.3,(i+.5)*d*this.RISE-.24,side)}
  for(const q of out)for(const k in q)q[k]*=this.K;
  if(p.type==='wall'&&p.skirt)for(const q of out)if(q.y<0){q.y-=p.skirt;q.h+=p.skirt}return out},
 // ---- what it looks like ---- boxes in the piece's own space: x to the side, z the way it faces; the last number is a tilt
 look(p,plain){const s=p.shape|0,o=[],b=(x,y,z,w,h,d,t=1,tilt=0)=>o.push([x,y,z,w,h,d,t,tilt]),L=1.12,D=.8,low=plain||SAVE.potato,k=(p.skirt||0)/this.K;
  if(p.type==='wall'){const sheet=(x0,x1,y0,y1)=>b((x0+x1)/2,(y0+y1)/2,0,x1-x0,y1-y0,.1),post=(x,y0,y1)=>b(x,(y0+y1)/2,0,.2,y1-y0,.2,L),rail=(y,x0,x1)=>b((x0+x1)/2,y,0,x1-x0,.18,.19,L);
   if(!this.gone(p)){sheet(-2,2,-k,3);if(!low){post(-1.9,-k,3);post(1.9,-k,3);rail(.09-k,-2,2);rail(2.91,-2,2);for(const x of[-.65,.65])for(const z of[-.07,.07])b(x,1.5,z,.14,2.8,.06,D)}}
   else for(const[r,c,n]of this.runs(p)){const x0=-2+c*4/3,x1=x0+n*4/3,y0=r?r:-k,y1=r+1;sheet(x0,x1,y0,y1);if(!low){post(x0+.1,y0,y1);post(x1-.1,y0,y1);rail(y0+.09,x0,x1);rail(y1-.09,x0,x1)}}}
  else if(p.type==='floor'){const slab=(x,z,w,d)=>{b(x,.08,z,w,.1,d);if(!low){for(const e of[-1,1]){b(x+e*(w/2-.09),.07,z,.18,.19,d,L);b(x,.07,z+e*(d/2-.09),w-.36,.19,.18,L)}b(x,0,z,w-.3,.1,.16,D)}};if(!this.gone(p))slab(0,0,4,4);else for(const[r,c,n]of this.runs(p))slab(c*2+n-2,r*2-1,n*2,2)}
  else{const t=-Math.atan(this.RISE),l=Math.hypot(4,3),w=s===1?2:4,x=s===1?-1:0,on=(a,u)=>[1.5+Math.sin(-t)*a+Math.cos(t)*u,Math.cos(t)*a-Math.sin(-t)*u];const put=(dx,a,u,W,H,D2,tone)=>{const[y,z]=on(a,u);b(x+dx,y,z,W,H,D2,tone,t)};
   put(0,0,-.07,w,.1,l,1);if(!low){for(const e of[-1,1])put(e*(w/2-.09),0,-.08,.18,.2,l,L);for(let i=0;i<7;i++)put(0,-l/2+.36+i*.71,-.005,w-.36,.05,.09,D);for(const a of[-1.6,1.6])put(0,a,-.17,w-.3,.12,.14,D)}}
  return o.map(q=>q.map((v,i)=>i<6?v*this.K:v))},
 // ---- going up ---- A new piece is put together in front of you: the boards shoot out of the ground one after another, then the frame snaps on.
 // Only the drawing: it is solid from the moment it is placed.
 RISE_T:.36,
 // The same look with every big sheet cut into boards. Each part gets [axis it grows along, delay, seconds].
 boards(p){const out=[],n=5,wall=p.type==='wall';for(const q of this.look(p)){const[x,y,z,w,h,d,t,tilt]=q,big=t===1&&(wall?w*h:w*d)>2;
   if(!big){const long=w>=h&&w>=d?'w':h>=d?'h':'d';out.push([...q,long,.13+(out.length*37%5)*.014,.1]);continue}
   for(let i=0;i<n;i++)out.push([x+((i+.5)/n-.5)*w,y,z,w/n*.985,h,d,t*(i&1?.95:1.03),tilt,wall?'h':'d',i*.028,.15])}return out},
 // How far out a part is after a while: fast, a touch too far, then settled.
 grown(age,at,len){const u=clamp((age-at)/len,0,1)-1;return Math.max(.001,1+2.2*u*u*u+1.2*u*u)},
 // ---- the batch ----
 // One batch for each material.
 CAP:4096,all:{},batch(k='wood'){const V=View,old=this.all[k];if(old&&old.scene===V.scene)return old;const skin=MATS[k].skin,m=new THREE.InstancedMesh(Fast.share(V.geo.box),V.material(skin,true),this.CAP);m.setColorAt(0,new THREE.Color('#ffffff'));m.count=0;m.frustumCulled=false;m.castShadow=m.receiveShadow=true;m.visible=false;V.scene.add(m);
  return this.all[k]={scene:V.scene,m,free:[],top:0,o:new THREE.Object3D(),c:new THREE.Color(),base:new THREE.Color(V.SKINS[skin][0])}},
 show(p){if(!View.scene||!View.ready&&View.ready!==undefined&&!G.live)return;this.hide(p);const B=this.batch(p.m),fresh=G.live&&G.t-(p.born??-9)<.03&&!p.up,L=fresh?this.boards(p):this.look(p);p.up=fresh;p.slots=L.map(()=>B.free.pop()??(B.top<this.CAP?B.top++:-1));p.looks=L;p.seen=B;this.write(p,1,0,0,fresh?0:9);B.m.count=B.top;B.m.visible=B.top>0},
 write(p,k,dx=0,dz=0,age=9){const B=p.seen,yaw=Math.atan2(p.fx,p.fz),c=Math.cos(yaw),s=Math.sin(yaw),a=B.m.instanceMatrix.array,hurt=.55+.45*clamp((p.hp??MATS[p.m||'wood'].hp)/MATS[p.m||'wood'].hp,0,1);let lo=1e9,hi=-1;
  p.looks.forEach(([x,y,z,w,h,d,t,tilt,grow,at,len],i)=>{const n=p.slots[i];if(n<0)return;if(grow){const e=this.grown(age,at,len);/* boards grow from their foot, the frame from its middle */if(grow==='w')w*=e;else if(grow==='h'){y-=h*(1-e)/2;h*=e}else{const a=d*(1-e)/2;y+=Math.sin(tilt)*a;z-=Math.cos(tilt)*a;d*=e}}/* scale, tilt about x, turn about y, move: written straight into the batch */const C=Math.cos(tilt),S=Math.sin(tilt),q=n*16,X=x*k,Z=z*k,mid=1.5*this.K,Y=mid+(y-mid)*k;w*=k;h*=k;d*=k;
   a[q]=c*w;a[q+1]=0;a[q+2]=-s*w;a[q+3]=0;a[q+4]=s*S*h;a[q+5]=C*h;a[q+6]=c*S*h;a[q+7]=0;a[q+8]=s*C*d;a[q+9]=-S*d;a[q+10]=c*C*d;a[q+11]=0;a[q+12]=p.x+dx+c*X+s*Z;a[q+13]=p.y+Y;a[q+14]=p.z+dz-s*X+c*Z;a[q+15]=1;B.m.setColorAt(n,B.c.copy(B.base).multiplyScalar(t*hurt));if(n<lo)lo=n;if(n>hi)hi=n});
  if(hi>=0){Fast.touch(B.m.instanceMatrix,lo*16,(hi-lo+1)*16);Fast.touch(B.m.instanceColor,lo*3,(hi-lo+1)*3)}},
 hide(p){const B=p.seen;if(!p.slots)return;if(B&&B.scene===View.scene){const a=B.m.instanceMatrix.array;let lo=1e9,hi=-1;for(const n of p.slots)if(n>=0){a.fill(0,n*16,n*16+16);B.free.push(n);if(n<lo)lo=n;if(n>hi)hi=n}if(hi>=0)Fast.touch(B.m.instanceMatrix,lo*16,(hi-lo+1)*16)}p.slots=null},
 // New pieces snap up to size, hit ones shudder.
 moving:new Set(),
 frame(){for(const p of this.moving){if(!p.slots||p.seen.scene!==View.scene){this.moving.delete(p);continue}const age=G.t-(p.born??-9);if(p.up){for(const t of[.07,.15,.24])if(age>=t&&(p.heard||0)<t){p.heard=t;Sound.noise(1500+t*3000,.045,.16,p)}if(age<this.RISE_T)this.write(p,1,0,0,Math.max(0,age));else{p.born=-9;this.show(p);this.moving.delete(p)}continue}const hit=G.t-(p.struck??-9);let k=1,j=0;if(age<.13)k=.72+.28*ease(age/.13);if(hit<.18)j=Math.sin(hit*95)*.045*(1-hit/.18);else if(age>=.13)this.moving.delete(p);this.write(p,k,p.fx*j,p.fz*j)}},
 // ---- damage ----
 hurt(p,n,by){if(p.gone)return;p.hp=(p.hp??MATS[p.m||'wood'].hp)-n;p.struck=G.t;if(p.hp>0){this.moving.add(p);if(p.slots)Sound.noise(520,.09,.22,p);return}
  for(const b of p.boxes)Chips.burst(b,p.boxes.length*(p.type==='ramp'?.6:1));Sound.noise(800,.45,.5,p);removePiece(p)},
 // ---- editing ----
 pick:null,
 mine:p=>!p.by||p.by===G.me||p.by.mate||G.mode==='creative',
 open(p){this.pick=p;const box=$('editpick'),el=UI.el.bind(UI),n=this.GRID[p.type];
  const button=(label,key,svg,fn,cls)=>{const b=el('button','',cls);b.innerHTML=svg;b.append(el('b',label),...(PC.on&&key?[el('i',key)]:[]));b.onpointerdown=e=>{e.preventDefault();e.stopPropagation();fn()};return b};
  if(!n){box.replaceChildren(...this.EDITS[p.type].map(([s,label],i)=>button(label,String(i+1),this.icon(p.type,s),()=>this.choose(i),p.shape===s?'on':'')),button('Whole','4',this.icon(p.type,0),()=>this.choose(3),'whole'));box.hidden=false;Sound.click();return}
  // lay the tiles out the way you see them: left is left, and the top of a floor is the far side
  const right=[-Math.cos(G.yaw),Math.sin(G.yaw)],ahead=[Math.sin(G.yaw),Math.cos(G.yaw)],lx=[p.fz,-p.fx],lf=[p.fx,p.fz],dot=(a,b)=>a[0]*b[0]+a[1]*b[1];
  this.map=Array.from({length:n*n},(_,i)=>{const sx=i%n,sy=i/n|0;if(n===3)return(2-sy)*3+(dot(right,lx)>0?sx:2-sx);
   const u=sx?1:-1,v=sy?-1:1,off=[right[0]*u+ahead[0]*v,right[1]*u+ahead[1]*v];return(dot(off,lf)>0?2:0)+(dot(off,lx)>0?1:0)});
  this.cut=this.gone(p);let paint=null;const grid=el('div','','tiles');grid.style.cssText=`display:grid;grid-template-columns:repeat(${n},${PC.on?6:9}cqh);gap:.8cqh;touch-action:none`;
  this.tiles=this.map.map((bit,i)=>{const t=el('button');t.style.cssText=`width:${PC.on?6:9}cqh;height:${PC.on?6:9}cqh;min-width:0;padding:0`;t.dataset.bit=bit;t.onpointerdown=e=>{e.preventDefault();e.stopPropagation();t.releasePointerCapture?.(e.pointerId);paint=!(this.cut>>bit&1);this.tile(i,paint)};return t});
  grid.append(...this.tiles);grid.onpointermove=e=>{if(!e.buttons){paint=null;return}const t=document.elementFromPoint(e.clientX,e.clientY),i=this.tiles.indexOf(t);if(paint!==null&&i>=0)this.tile(i,paint)};
  box.replaceChildren(grid,button('Confirm',keyName(SAVE.keys.edit).toUpperCase(),'',()=>this.confirm(),'on'),button('Whole','','',()=>{this.cut=0;this.confirm()},''));this.paint();box.hidden=false;Sound.click();if(PC.on)say('Aim at tiles and hold click, then press '+keyName(SAVE.keys.edit).toUpperCase())},
 // With the mouse captured there is no cursor to click the tiles with: look at one on the piece itself and hold fire.
 aim(){const p=this.pick,me=G.me,n=this.GRID[p.type],d=App.aimDir(),ox=me.x-p.x,oy=me.y+eye(me)-p.y,oz=me.z-p.z,wall=p.type==='wall',t=wall?-(ox*p.fx+oz*p.fz)/(d.x*p.fx+d.z*p.fz):(.1-oy)/d.y;if(!(t>0&&t<12))return;
  const x=(ox+d.x*t)/this.K,y=(oy+d.y*t)/this.K,z=(oz+d.z*t)/this.K,side=p.fz!==0?x*p.fz:-z*p.fx,r=Math.floor(wall?(y+.1)/(3.1/3):(x*p.fx+z*p.fz+2)/2),c=Math.floor((side+2)*n/4);
  if(r<0||r>=n||c<0||c>=n)return;const bit=r*n+c;this.paintOff??=!(this.cut>>bit&1);this.tile(this.map.indexOf(bit),this.paintOff)},
 aimed(){return!!this.pick&&PC.on&&!!this.GRID[this.pick.type]},
 tile(i,off){const bit=this.map[i];if(!!(this.cut>>bit&1)===off)return;this.cut^=1<<bit;this.paint();Sound.click()},
 paint(){for(const t of this.tiles){const off=this.cut>>+t.dataset.bit&1;t.style.background=off?'rgba(20,30,50,.35)':'#3ea6ff';t.style.border='.4cqh solid '+(off?'#9fb4cc':'#fff')}},
 confirm(){const p=this.pick,n=this.GRID[p.type],cut=this.cut;this.close();if(p.gone||!G.builds.includes(p))return;if(cut===(1<<n*n)-1){say('Keep at least one tile');return}this.set(p,cut?this.CUT+cut:0)},
 close(){this.pick=null;$('editpick').hidden=true},
 choose(i){const p=this.pick;if(!p)return;if(this.GRID[p.type]){if(i<this.tiles.length)this.tile(i,!(this.cut>>this.map[i]&1));return}this.close();if(!p||p.gone||!G.builds.includes(p))return;const s=i===3?0:this.EDITS[p.type][i]?.[0];if(s===undefined)return;this.set(p,s)},
 set(p,s){let{fx,fz}=p,shape=p.shape|0;if(s==='turn'){[fx,fz]=[-fz,fx]}else if(s==='flip'){fx=-fx;fz=-fz}else shape=s;
  for(const b of p.boxes)World.remove(b);Object.assign(p,{fx,fz,shape});makePiece(p);p.born=G.t;this.moving.add(p);Support.lost({x0:p.x-BCELL/2,x1:p.x+BCELL/2,y0:p.y,y1:p.y+BSTOREY,z0:p.z-BCELL/2,z1:p.z+BCELL/2});Sound.noise(1300,.12,.3,p)},
 tick(){const p=this.pick;if(p&&(p.gone||!G.me.alive||G.me.st||dist(p,G.me)>9.6||!App.running||G.piece))this.close();
  if(this.aimed()&&(App.fire||App.keys[SAVE.keys.fire]))this.aim();else this.paintOff=null},
 // A little picture of each ramp choice.
 icon(type,s){const g=[];const w=s===1?20:40;g.push(`<path d="M4 40V34L${4+w} 8V14Z"/>`);if(s==='turn')g.push('<path d="M30 40a10 10 0 0 0 10-10l4 0-6-7-6 7h4a6 6 0 0 1-6 6Z"/>');if(s==='flip')g.length=0,g.push('<path d="M44 40V34L4 8V14Z"/>')
  return'<svg viewBox="0 0 48 48" fill="currentColor" aria-hidden="true">'+g.join('')+'</svg>'}
};
function pieceParts(p){return Builds.parts(p)}
function partBox(p,s){const along=p.fz!==0,k=along?p.fz:-p.fx,x=p.x+p.fx*s.f+(along?s.side*k:0),z=p.z+p.fz*s.f+(along?0:s.side*k);return{x,y:p.y+s.y,z,w:along?s.wid:s.dep,h:s.h,d:along?s.dep:s.wid}}
function makePiece(p){p.gone=false;const M=MATS[p.m||(p.m='wood')];if(p.hp===undefined)p.hp=M.hp;p.boxes=pieceParts(p).map(s=>{const r=partBox(p,s);return World.add(r.x,r.y,r.z,r.w,r.h,r.d,M.skin,{hp:M.hp,built:true,piece:p})});if(!G.builds.includes(p))G.builds.push(p);Builds.show(p)}
function removePiece(p,quiet){if(p.gone)return;p.gone=true;Builds.hide(p);for(const b of p.boxes){World.remove(b);if(!quiet)Support.lost(b)}const i=G.builds.indexOf(p);if(i>=0)G.builds.splice(i,1)}
// Look at one of your pieces and press edit: three ways to change it, or press edit again to make it whole.
function editPiece(a,aim){if(!G.rules.build)return;if(Builds.pick){Builds.GRID[Builds.pick.type]?Builds.confirm():Builds.choose(3);return}const h=World.ray(a.x,a.y+eye(a),a.z,aim.x,aim.y,aim.z,8.4),p=h.box&&h.box.piece;if(!p){say('Look at something you built to edit it');return}if(!Builds.mine(p)){say('You can only edit your own builds');return}G.piece=null;Builds.open(p)}
{const add=View.addBox;View.addBox=function(b){if(b.piece){if(b===b.piece.boxes?.[0])Builds.show(b.piece);return}add.call(this,b)};
 const cut=View.removeBox;View.removeBox=function(b){if(!b.piece)cut.call(this,b)};
 const fr=View.frame;View.frame=function(...a){if(G&&G.live&&Builds.moving.size)Builds.frame();return fr.apply(this,a)};
 // The outline of what you are about to place, in its real shape.
 View.preview=function(){const g=this.ghost;g.visible=!!G.piece&&!G.me.st&&G.me.alive;if(!g.visible)return;const p=piecePlan(G.me,G.piece,G.yaw,G.pitch),ok=!p.bad&&(G.rules.infinite||matCount(G.me,buildMat(G.me))>=10),thin=p.own&&p.type==='ramp',key=p.type+ok+p.skirt+thin;
  if(key!==this.ghostKey){this.ghostKey=key;while(g.children.length)g.remove(g.children[0]);const mk='gh'+ok+thin,m=this.mats[mk]||(this.mats[mk]=new THREE.MeshBasicMaterial({color:ok?0x6fd0ff:0xff5555,transparent:true,opacity:thin?.12:.35,depthWrite:false}));for(const[x,y,z,w,h,d,,t]of Builds.look(p,true)){const q=this.part('box',m,x,y,z,w,h,d,g);q.rotation.x=t;q.castShadow=false}}
  g.position.set(p.x,p.y,p.z);g.rotation.y=Math.atan2(p.fx,p.fz)}}
