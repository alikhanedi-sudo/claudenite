'use strict';
// Everything that stands on the island: builders, road network, then each location.
Object.assign(World,{
 cold(x,z){return snowAt(x,z)>.5},
 put(k,x,z,o={}){const y=o.y??this.height(x,z),s=o.s||1;const it={k,x,y,z,ry:o.ry||0,sx:o.sx||s,sy:o.sy||s,sz:o.sz||s,owner:o.owner};
  // No two crates, barrels or pots quite alike: a little size and turn from where each stands. Looks only, the same every time; hitboxes stay.
  if(/^(barrel|crate|d-pot|d-bin)/.test(k)){const n=q=>{const v=Math.sin(x*12.9898+z*78.233+y*37.7+q)*43758.5453;return(v-Math.floor(v))*2-1},w=1+n(1)*.07;it.sx*=w;it.sz*=w;it.sy*=1+n(2)*.08;it.ry+=n(3)*.14}
  // Invisible blocks default to stone; one under a prop takes the prop's material instead.
  if(o.owner&&o.owner.mat==='rock'&&!/rock/.test(k))o.owner.mat=/bench/.test(k)?'wood':'metal';this.deco.push(it);return it},
 solid(x,y,z,w,h,d,opt){return this.add(x,y,z,w,h,d,'rock',Object.assign({hidden:true,hp:1e9},opt))},
 // Any upright pane of glass gets a frame and glazing bars, so it reads as a window.
 trim(x,y,z,w,h,d,mat){if(mat==='snow'&&!this.cold(x,z))return;
  if(mat==='glass'&&h>.8&&Math.min(w,d)<.1&&Math.max(w,d)<3){const flat=d<w,L=Math.max(w,d),T=Math.min(w,d)+.04,bar=(o,by,l,bh)=>this.add(flat?x+o:x,by,flat?z:z+o,flat?l:T,bh,flat?T:l,'trim',{ghost:true});
   for(const e of[-.5,.5])bar(e*L,y,.08,h);bar(0,y,.05,h);for(const by of[y-.03,y+h*.62,y+h-.05])bar(0,by,L+.08,.07)}
  return this.add(x,y,z,w,h,d,mat,{ghost:true})},
 wall(x1,z1,x2,z2,y,h,mat,opt){const len=Math.hypot(x2-x1,z2-z1),n=Math.max(1,Math.ceil(len/3.2)),ax=Math.abs(x2-x1)>Math.abs(z2-z1);
  for(let i=0;i<n;i++){const t=(i+.5)/n,s=len/n;this.add(x1+(x2-x1)*t,y,z1+(z2-z1)*t,ax?s:.35,h,ax?.35:s,mat,opt)}},
 chest(x,y,z,tier){this.chests.push({x,y,z,tier})},
 spot(x,y,z,tier){this.spots.push({x,y,z,tier:tier||0})},
 // A piece of furniture: an invisible collision box with a model on it, which breaks along with it.
 // face: 0 looks toward +z, 1 toward +x, -1 toward -x, 2 toward -z.
 piece(name,cx,y,cz,w,h,d,mat,hp,face=0){const b=this.add(cx,y,cz,w,h,d,mat,{hp,hidden:true}),side=Math.abs(face)===1;this.put('fur:'+name+'.'+(Math.abs(Math.round(cx*3+cz))%3),cx,cz,{y,sx:side?d:w,sy:h,sz:side?w:d,ry:face*Math.PI/2,owner:b});return b},
 // Furniture sets. (x,z) is the room centre, w and d its inner size.
 furnish(kind,x,y,z,w,d,open){const L=x-w/2,Rt=x+w/2,B=z-d/2,F=z+d/2,a=(name,px,py,pz,sx,sy,sz,m,face,hp)=>this.piece(name,px,y+py,pz,sx,sy,sz,m,hp||60,face),t=(px,py,pz,sx,sy,sz,m)=>this.trim(px,y+py,pz,sx,sy,sz,m),
   rug=(px,pz,sx,sz)=>{t(px,.005,pz,sx,.02,sz,'rug');t(px,.012,pz,sx-.3,.02,sz-.3,'fabric');t(px,.018,pz,sx-.6,.02,sz-.6,'rug')},art=(px,py,pz)=>{if(open)return;t(px,py,pz,.05,.82,1.06,'wood');t(px+.02,py+.08,pz,.05,.66,.9,'picture');t(px+.035,py+.08,pz+.12,.04,.3,.36,'teal')};
  if(kind==='home'){rug(x,z,w*.45,d*.42);a('sofa',L+1.2,0,B+.6,2,1,.9,'fabric',0);a('table',x,0,z,1.2,.55,.7,'wood',0);
   a('cabinet',Rt-.45,0,z,.55,.6,1.4,'wood',-1);a('monitor',Rt-.4,.62,z,.14,.72,1.2,'dark',-1,30);
   a('fridge',Rt-.55,0,F-.8,.8,2,.8,'appliance',2);a('cabinet',Rt-1.7,0,F-.6,1.4,.95,.6,'wood',2);t(Rt-1.7,.96,F-.6,1.45,.07,.65,'stone');art(L-.05,1.2,z+d/2-.9)}
  else if(kind==='bed'){a('bed',L+1.1,0,B+1.2,1.6,.62,2.1,'wood',0);a('cabinet',Rt-.5,0,B+.9,.7,2,1.4,'wood',-1);a('cabinet',L+2.3,0,B+.4,.5,.55,.5,'wood',0);t(L+2.3,.56,B+.4,.08,.24,.08,'dark');t(L+2.3,.78,B+.4,.3,.24,.3,'lamp');rug(x,z+.6,1.8,1.4);art(L-.05,1.3,z+d/2-.9)}
  else if(kind==='shop'){for(const[px,f]of[[L+.45,1],[Rt-.45,-1]])a('shelf',px,0,z,.6,1.9,d*.55,'wood',f);a('counter',x,0,B+1,w*.4,1,.8,'wood',0);a('table',x,0,z+.6,1.6,.9,.8,'plank',0);for(let i=-1;i<=1;i++)t(x+i*.45,.92,z+.6,.3,.2,.3,['sign','teal','hay'][i+1])}
  else if(kind==='office'){for(const px of[x-w*.22,x+w*.22]){a('desk',px,0,B+1,1.6,.8,.8,'plank',0);a('monitor',px,.8,B+.85,.7,.5,.2,'dark',0,30);t(px,.81,B+1.2,.55,.04,.18,'dark');a('chair',px,0,B+1.8,.6,.95,.6,'fabric',0)}a('lockers',Rt-.35,0,z+.5,.5,1.7,2,'metal',-1)}
  else if(kind==='store'){for(const px of[L+.7,Rt-.7])for(let i=0;i<2;i++){const pz=B+1.4+i*(d-2.8);a('crate',px,0,pz,1,.95,1.6,'plank',0);a('crate',px,.95,pz,.9,.8,.9,'wood',0)}for(let i=0;i<3;i++)a('drum',x-.8+i*.8,0,B+.8,.75,1.1,.75,'rust',0,120)}},
 // A walk-in building with a doorway front and back, windows, furniture and a snowy roof.
 building(cx,cz,w,d,h,mat,o={}){const y=this.height(cx,cz),x0=cx-w/2,x1=cx+w/2,z0=cz-d/2,z1=cz+d/2,door=o.door||2.2;
  this.add(cx,y-1.2,cz,w,1.26,d,o.floor||'plank',{hp:1e9});this.trim(cx,y-.6,cz,w+.3,.6,d+.3,'stone');this.feet.push([x0,z0,w,d,o.tint||'#d8c6a8']);
  for(const z of[z0,z1]){const s=z===z0?-1:1;this.wall(x0,z,cx-door/2,z,y,h,mat);this.wall(cx+door/2,z,x1,z,y,h,mat);this.add(cx,y+2.6,z,door,h-2.6,.35,mat);
   for(const e of[-1,1])this.trim(cx+e*(door/2+.07),y,z+s*.2,.16,2.6,.1,'trim');this.trim(cx,y+2.55,z+s*.2,door+.4,.18,.14,'trim')}
  for(const x of[x0,x1]){const s=x===x0?-1:1;this.wall(x,z0,x,cz-1,y,h,mat);this.wall(x,cz+1,x,z1,y,h,mat);this.add(x,y,cz,.35,1,2,mat);this.add(x,y+1,cz,.05,1.3,2,'glass',{hp:1});this.add(x,y+2.3,cz,.35,h-2.3,2,mat);
   this.trim(x+s*.12,y+.98,cz,.34,.12,2.2,'trim');this.trim(x+s*.2,y+2.28,cz,.14,.14,2.2,'trim');this.trim(x,y+1,cz,.08,1.3,.08,'trim')}
  for(const x of[x0,x1])for(const z of[z0,z1])this.trim(x,y,z,.5,h,.5,'trim');
  // Dressing: shuttered side windows, glazed panes beside each door, flower boxes, a doorstep and fascia boards.
  for(const x of[x0,x1]){const s=x===x0?-1:1;for(const e of[-1,1]){this.trim(x+s*.21,y+.98,cz+e*1.32,.08,1.38,.52,'teal');for(const k of[.3,.65,1])this.trim(x+s*.26,y+.98+k,cz+e*1.32,.03,.07,.44,'trim')}this.trim(x+s*.32,y+.78,cz,.24,.2,1.7,'wood');for(let i=-2;i<=2;i++)this.trim(x+s*.33,y+.96,cz+i*.32,.14,.14,.14,i%2?'sign':'hay')}
  const side=(w-door)/2;if(side>1.9)for(const z of[z0,z1]){const s=z===z0?-1:1;for(const e of[-1,1]){const px=cx+e*(door/2+side/2),ww=Math.min(1.3,side-.8);
    this.trim(px,y+.95,z+s*.19,ww+.22,1.42,.07,'trim');this.trim(px,y+1.06,z+s*.23,ww,1.2,.04,'glass');this.trim(px,y+.86,z+s*.27,ww+.36,.11,.22,'trim');this.trim(px,y+2.4,z+s*.24,ww+.36,.12,.16,'trim')}}
  for(const z of[z0,z1]){const s=z===z0?-1:1;this.trim(cx,y-.1,z+s*.55,door+.6,.16,.75,'stone');this.trim(cx,y+h-.22,z+s*.2,w+.5,.22,.14,'trim');this.trim(cx,y,z+s*.19,w+.1,.34,.08,'stone')}
  for(const x of[x0,x1])this.trim(x+(x===x0?-.2:.2),y+h-.22,cz,.14,.22,d+.5,'trim');
  this.add(cx,y+h,cz,w+.7,.25,d+.7,o.roof||'roof',{hp:400});
  if(o.gable!==false){const rise=Math.min(2.6,d*.26),top=y+h+.25;this.put(this.cold(cx,cz)?'gable':'gable~:'+(Math.abs(Math.round(cx+cz))%3),cx,cz,{y:top,sx:w+1,sy:rise,sz:d+1});for(let i=0;i<4;i++)this.solid(cx,top+i*rise/4,cz,w+.7,rise/4,(d+.7)*(1-(i+.5)/4),{mat:'roof'});
   if(o.chimney!==false){this.add(x0+1.4,top,cz-d*.22,.8,rise+.4,.8,'brick',{hp:1e9});this.trim(x0+1.4,top+rise+.4,cz-d*.22,1,.16,1,'snow')}}
  else this.trim(cx,y+h+.25,cz,w+.3,.08,d+.3,'snow');
  // Inside: skirting, ceiling beams, a hanging lamp and curtains. Outside: corner stones, rafter ends and a door left open.
  for(const x of[x0,x1]){const s=x===x0?1:-1;this.trim(x+s*.2,y+.06,cz,.06,.2,d-.4,'wood');for(const e of[-1,1])this.trim(x+s*.24,y+.95,cz+e*1.22,.09,1.55,.3,'rug');this.trim(x+s*.26,y+2.42,cz,.07,.07,2.9,'dark')}
  for(const z of[z0,z1]){const s=z===z0?1:-1;for(const e of[-1,1])this.trim(cx+e*(door+w)/4,y+.06,z+s*.2,(w-door)/2,.2,.06,'wood')}
  for(let bz=z0+d/4;bz<z1-.5;bz+=d/4)this.trim(cx,y+h-.2,bz,w-.35,.2,.2,'bark');
  this.trim(cx,y+h-.55,cz,.04,.36,.04,'dark');this.trim(cx,y+h-.78,cz,.5,.14,.5,'sign');this.trim(cx,y+h-.86,cz,.26,.1,.26,'lamp');
  for(const x of[x0,x1])for(const z of[z0,z1])for(let k=0;k*.52<h-.5;k++)this.trim(x,y+.2+k*.52,z,k%2?.72:.58,.3,k%2?.58:.72,mat==='stone'||mat==='brick'?'trim':'wood');
  for(let rx=x0+.5;rx<x1;rx+=1.5)for(const z of[z0,z1])this.trim(rx,y+h-.18,z+(z===z0?-.34:.34),.16,.18,.34,'bark');
  if(door<=3.5)for(const z of[z0,z1])Doors.add(cx,y+.06,z,door-.04,2.52);
  if(o.porch){for(const e of[-1,1])this.add(cx+e*(door/2+.9),y,z1+1.5,.18,2.8,.18,'trim',{hp:60});this.add(cx,y+2.8,z1+.9,door+2.4,.16,1.9,'roof',{hp:100});this.trim(cx,y+2.96,z1+.9,door+2.3,.07,1.8,'snow')}
  if(o.furnish!==false)this.furnish(o.furnish||'home',cx,y+.06,cz,w-.5,d-.5);
  if(o.stairs){for(let i=1;i<=Math.ceil((h+.25)/.4);i++)this.add(x1+1,y,z1-i*.7+.35,1.4,Math.min(h+.25,i*.4),.7,'stone',{hp:400})}
  if(o.chest!==false)this.chest(x0+1.2,y+.06,cz+.9,o.tier||0);
  this.spot(cx+R(-.5,.5),y+.06,cz+d*.28,o.tier)},
 // Several storeys with a real staircase inside, window bays, balconies and a walkable roof.
 block(cx,cz,w,d,floors,mat,o={}){const y=this.height(cx,cz),x0=cx-w/2,x1=cx+w/2,z0=cz-d/2,z1=cz+d/2,S=4,steps=11,rise=S/steps,run=.45,L=steps*run,bays=Math.max(3,Math.round(w/3.4)),bw=w/bays;
  this.add(cx,y-1.2,cz,w,1.26,d,'stone',{hp:1e9});this.feet.push([x0,z0,w,d,o.tint||'#c9a89a']);
  const slab=(ly,hx0,hx1,hz0,hz1)=>{const a=(ax,bx,az,bz)=>{if(bx-ax>.05&&bz-az>.05)this.add((ax+bx)/2,ly-.22,(az+bz)/2,bx-ax,.22,bz-az,ly>y+floors*S-.1?(this.cold(cx,cz)?'snow':'concrete'):'plank',{hp:1e9})};a(x0,x1,z0,hz0);a(x0,x1,hz1,z1);a(x0,hx0,hz0,hz1);a(hx1,x1,hz0,hz1)};
  for(let f=0;f<floors;f++){const fy=y+f*S,odd=f%2,sz=z0+(odd?1.95:.35),front=f===0&&o.shop;
   for(let i=0;i<steps;i++){const px=odd?x0+1.2+L-(i+.5)*run:x0+1.2+(i+.5)*run;this.add(px,fy,sz+.75,run,(i+1)*rise,1.5,'stone',{hp:1e9})}
   slab(fy+S,x0+(odd?1.2:.35),x0+(odd?1.7:1.2)+L,sz,sz+1.5);
   for(const[z,s]of[[z0,-1],[z1,1]])for(let b=0;b<bays;b++){const bx=x0+(b+.5)*bw,mid=b===(bays>>1),door=mid&&(f===0||s>0&&o.balcony!==false),gap=front&&s>0?bw-.5:door?1.7:1.5,side=(bw-gap)/2;
    for(const e of[-1,1])this.add(bx+e*(gap+side)/2,fy,z,side,S-.22,.35,mat,{hp:400});
    if(!door&&!(front&&s>0)){this.add(bx,fy,z,gap,1,.35,mat,{hp:200});this.add(bx,fy+1,z,gap,1.45,.05,'glass',{hp:1});this.trim(bx,fy+.98,z+s*.14,gap+.2,.12,.3,'trim');this.trim(bx,fy+1,z,.07,1.45,.07,'trim')}
    if(door&&!(front&&s>0))Doors.add(bx,fy,z,gap-.04,2.45);
    this.add(bx,fy+2.45,z,gap,S-.22-2.45,.35,mat,{hp:200});this.trim(bx,fy+2.43,z+s*.2,gap+.2,.14,.12,'trim');
    if(mid&&f&&s>0&&o.balcony!==false){this.add(bx,fy-.2,z+.95,bw+.4,.2,1.5,'stone',{hp:500});this.add(bx,fy,z+1.66,bw+.4,.9,.09,'dark',{hp:80});for(const e of[-1,1])this.add(bx+e*(bw+.3)/2,fy,z+.95,.09,.9,1.4,'dark',{hp:80});this.trim(bx,fy+.9,z+1.66,bw+.5,.07,.18,'snow')}}
   for(const[x,s]of[[x0,-1],[x1,1]]){for(const[az,bz]of[[z0,cz-.9],[cz+.9,z1]])this.wall(x,az,x,bz,fy,S-.22,mat,{hp:400});this.add(x,fy,cz,.35,1,1.8,mat,{hp:200});this.add(x,fy+1,cz,.05,1.45,1.8,'glass',{hp:1});this.trim(x,fy+1,cz,.09,1.45,.07,'trim');this.add(x,fy+2.45,cz,.35,S-.22-2.45,1.8,mat,{hp:200});this.trim(x+s*.14,fy+.98,cz,.3,.12,2,'trim')}
   for(const[z,s]of[[z0,-1],[z1,1]])this.trim(cx,fy+S-.3,z+s*.2,w+.3,.22,.1,'trim');
   const kind=o.shop&&f===0?'shop':o.rooms?o.rooms[f%o.rooms.length]:['home','bed','office'][f%3];
   this.furnish(kind,cx+2.6,fy+.03,cz+1.2,w-6,d-4,true);
   if(f>0&&w>13){this.add(cx+.2,fy,cz+2.4,.25,S-.22,d/2-2.6,'siding',{hp:150})}
   this.spot(cx+R(1,3),fy+.05,cz+R(0,2),o.tier);if(f===floors-1||f===1&&o.tier)this.chest(x1-1,fy+.05,cz-1.6,o.tier||1)}
  const top=y+floors*S;for(const[z]of[[z0],[z1]])this.wall(x0,z,x1,z,top,.9,mat,{hp:300});for(const x of[x0,x1])this.wall(x,z0,x,z1,top,.9,mat,{hp:300});
  for(const z of[z0,z1])this.trim(cx,top+.9,z,w+.5,.12,.6,'snow');for(const x of[x0,x1])this.trim(x,top+.9,cz,.6,.12,d+.5,'snow');
  this.add(x1-2.2,top,z1-2.2,2,1.1,1.6,'metal',{hp:200});this.trim(x1-2.2,top+1.1,z1-2.2,2.05,.12,1.65,'snow');
  if(o.tank){this.put(this.cold(cx,cz)?'tank':'tank~',x1-2.4,z0+4.6,{y:top});this.solid(x1-2.4,top+1.2,z0+4.6,2.4,2.6,2.4,{mat:'metal'})}
  if(o.shop){this.add(cx,y+3,z1+.75,w*.8,.14,1.5,o.shop,{ghost:true});this.trim(cx,y+3.14,z1+.75,w*.78,.08,1.4,'snow');this.trim(cx,y+2.55,z1+.3,w*.45,.5,.08,o.shop);for(let i=-3;i<=3;i++)this.trim(cx+i*.55,y+2.68,z1+.36,.3,.24,.04,'snow')}},
 // Trees and scrub follow the biome.
 tree(x,z){const s=R(.85,1.45),y=this.height(x,z),cold=snowAt(x,z)>.5,dry=desertAt(x,z)>.5,n=Math.random()*3|0;
  const kind=cold?'pine:'+n:dry?'cactus':noise(x/60,z/60+4)>.05?'oak:'+n:'pine~:'+n,b=this.add(x,y,z,.7*s,(dry?2.6:3.6)*s,.7*s,'bark',{hp:dry?60:90,tree:true,hidden:true});this.put(kind,x,z,{y:y-.1,s,ry:R(0,6),owner:b})},
 bare(x,z){const b=this.solid(x,this.height(x,z),z,.45,2.6,.45,{mat:'bark',hp:60,tree:true});this.put(this.cold(x,z)?'deadtree':'deadtree~',x,z,{ry:R(0,6),s:R(.8,1.2),owner:b})},
 rock(x,z,s){const y=this.height(x,z),b=this.add(x,y-.4,z,s*1.5,s*1.25,s*1.5,'rock',{hp:220,hidden:true});this.put(this.cold(x,z)?'rock':desertAt(x,z)>.5?'srock~':'rock~',x,z,{y,s,ry:R(0,6),owner:b})},
 bush(x,z){this.put(this.cold(x,z)?'bush':desertAt(x,z)>.5?'drybush~':'bush~',x,z,{s:R(.8,1.3),ry:R(0,6)})},
 // Vehicles and street furniture. ry is a quarter turn count so the collision box matches.
 vehicle(kind,x,z,q){const[w,h,l]=kind==='bus'?[2.6,3,8.4]:kind==='truck'?[2.45,3,6.2]:[1.9,1.6,3.9],y=this.height(x,z),b=this.solid(x,y,z,q%2?l:w,h,q%2?w:l,{mat:'metal',hp:kind==='car'?250:600});const tail=this.cold(x,z)?'':'~';this.put(kind==='bus'?'bus'+tail:kind+tail+':'+(Math.random()*5|0),x,z,{y,ry:q*Math.PI/2,owner:b})},
 lamp(x,z,ry){const b=this.solid(x,this.height(x,z),z,.3,4.3,.3,{mat:'metal',hp:120});this.put(this.cold(x,z)?'lamp':'lamp~',x,z,{ry,owner:b})},
 fence(x1,z1,x2,z2){const len=Math.hypot(x2-x1,z2-z1),n=Math.max(1,Math.round(len/3)),along=Math.abs(x2-x1)>Math.abs(z2-z1);for(let i=0;i<n;i++){const t=(i+.5)/n,x=x1+(x2-x1)*t,z=z1+(z2-z1)*t,b=this.solid(x,this.height(x,z),z,along?len/n:.2,1.05,along?.2:len/n,{mat:'wood',hp:40});this.put(this.cold(x,z)?'fence':'fence~',x,z,{ry:along?0:Math.PI/2,sx:len/n/3,owner:b})}},
 snowman(x,z,ry){const b=this.solid(x,this.height(x,z),z,.9,1.9,.9,{mat:'cloth',hp:40});this.put('snowman',x,z,{ry,owner:b})},

 // ---- nothing may overlap: every footprint is claimed, and roads are kept clear ----
 claims:new Map(),bridges:[],
 buckets(x0,z0,x1,z1,fn){for(let i=Math.floor(x0/20);i<=Math.floor(x1/20);i++)for(let j=Math.floor(z0/20);j<=Math.floor(z1/20);j++)if(fn(i*1000+j)===false)return false;return true},
 claim(x0,z0,x1,z1){const r=[x0,z0,x1,z1];this.buckets(x0,z0,x1,z1,k=>{let c=this.claims.get(k);if(!c)this.claims.set(k,c=[]);c.push(r)})},
 free(x0,z0,x1,z1,gap=1){if(!this.buckets(x0,z0,x1,z1,k=>{const c=this.claims.get(k);return!c||!c.some(r=>x0<r[2]&&x1>r[0]&&z0<r[3]&&z1>r[1])}))return false;
  const nx=Math.max(1,Math.ceil((x1-x0)/2.5)),nz=Math.max(1,Math.ceil((z1-z0)/2.5));
  for(let i=0;i<=nx;i++)for(let j=0;j<=nz;j++){const x=x0+(x1-x0)*i/nx,z=z0+(z1-z0)*j/nz;if(roadDist(x,z)<ROAD_HALF+gap||coastDist(x,z)<4||waterDist(x,z)<BANK+8)return false}return true},
 // Claim a w by d footprint centred on (x,z) if it is clear, then build on it.
 lot(x,z,w,d,fn,gap){const a=x-w/2,b=z-d/2,c=x+w/2,e=z+d/2;if(!this.free(a,b,c,e,gap))return false;this.claim(a,b,c,e);if(fn)fn(x,z);return true},
 // Fill a town: each plot goes in the first clear lot, streets first.
 town(p,list){const spots=[];for(let dx=-p.r;dx<=p.r;dx+=3.5)for(let dz=-p.r;dz<=p.r;dz+=3.5)if(Math.hypot(dx,dz)<p.r)spots.push([p.x+dx,p.z+dz,Math.min(Math.abs(dx),Math.abs(dz))+Math.hypot(dx,dz)*.45+hash(dx*7|0,dz*13|0)*7]);
  spots.sort((a,b)=>a[2]-b[2]);for(const[w,d,fn]of list)for(const[x,z]of spots)if(this.lot(x,z,w,d,fn))break},
 // A modern two-storey house: flat roof, glazed front, attached garage, driveway and front garden. Built on block().
 villa(p,mat,o={}){const w=o.w||11,d=o.d||9,g=4.4,W=w+g+2.4,D=d+7.5;return[W,D,(x,z)=>{const cx=x-g/2,cz=z-2.6,y=this.height(cx,cz),gx=cx+w/2+g/2,front=cz+d/2;
  this.block(cx,cz,w,d,2,mat,{tier:1,...o});
  // glazing in the upper front windows and a canopy over the door
  for(const e of[-1,1])this.trim(cx+e*w/3,y+5.02,front,1.66,1.38,.05,'glass');this.add(cx,y+2.9,front+.75,3,.16,1.3,'dark',{hp:100});
  // garage: open to the drive, with a walkable flat roof
  this.add(gx,y-1.2,cz,g,1.25,d-1,'stone',{hp:1e9});this.wall(cx+w/2+g,cz-d/2+.5,cx+w/2+g,front-.5,y,3,mat);this.wall(cx+w/2+.2,cz-d/2+.5,cx+w/2+g,cz-d/2+.5,y,3,mat);
  this.add(gx,y+3,cz,g+.3,.22,d-.7,'concrete',{hp:400});this.trim(gx,y+2.55,front-.5,g,.45,.2,'trim');this.trim(gx,y+3.22,front-.5,g+.3,.12,.3,'dark');
  if(o.car!==false)this.vehicle('car',gx,cz,0);
  // driveway, front path, hedges and a low fence along the pavement side
  const end=front+5.2;this.trim(gx,y+.01,(front-.5+end)/2,g-.6,.06,end-front+.5,'concrete');this.trim(cx,y+.01,(front+end)/2,1.5,.06,end-front,'stone');
  for(const e of[-1,1])if(e>0||!o.pool){this.bush(cx+e*3,front+1.1);this.bush(cx+e*4.6,front+1.1)}
  if(o.pool){const px=cx-w/4-.6,pz=front+2.9;this.trim(px,y+.02,pz,5.6,.1,3.4,'stone');this.trim(px,y+.07,pz,4.8,.08,2.6,'cobalt');for(const e of[-1.4,1.4])this.add(px+e,y,pz+2,.7,.35,1.3,'trim',{hp:50})}
  this.fence(cx-w/2,end,cx-1.2,end);this.fence(cx+1.2,end,cx+w/2,end);this.fence(cx-w/2-.6,cz-d/2,cx-w/2-.6,end)}]},
 house(p,w,d,h,mat,o){w*=1.3;d*=1.3;h*=1.18;return[w+4,d+5,(x,z)=>{this.building(x,z,w,d,h,mat,o);this.bush(x-w/2-1.2,z+d/2+1)}]},
 // A jetty from a coastal town out to deep enough water.
 pier(p){let best=null;for(let i=0;i<32;i++){const a=i/32*6.283,c=Math.cos(a),s=Math.sin(a);for(let d=10;d<200;d+=3)if(coastDist(p.x+c*d,p.z+s*d)<1){if(!best||d<best.d)best={d,c,s};break}}
  if(!best)return;const{d,c,s}=best;for(let k=d-10;k<d+22;k+=2){const x=p.x+c*k,z=p.z+s*k;if(roadDist(x,z)<ROAD_HALF+2)continue;const top=Math.max(.2,this.height(x,z)+.15);this.add(x,top-.4,z,3,.4,3,'plank',{hp:1e9});if(k%6<2)this.add(x,-4.5,z,.5,top+4.1,.5,'bark',{hp:1e9})}
  const ex=p.x+c*(d+20),ez=p.z+s*(d+20);this.chest(ex,.2,ez,1);this.boat(p.x+c*(d+20)-s*8,p.z+s*(d+20)+c*8,Math.atan2(c,s),'boat',Math.abs(p.x|0)%4)},
 // A moored boat you can jump aboard: the deck and the cabin are solid.
 boat(x,z,ry,kind='boat',paint=0){const[reach,wide,deck]={boat:[5,3.6,1.7],yacht:[3.4,2.2,1.2],dinghy:[.9,1.3,.5]}[kind],s=Math.sin(ry),c=Math.cos(ry);this.put(kind+(this.cold(x,z)?'':'~')+':'+paint,x,z,{y:WATER-.3,ry});
  for(let k=-2;k<=2;k++)this.solid(x+s*k*reach/2,WATER-.5,z+c*k*reach/2,wide,deck+.5,wide,{mat:'wood'});if(kind==='boat')this.solid(x-s*2.9,WATER,z-c*2.9,2.9,4.4,2.9)},

 // ---- roads ----
 gates(p){return[[p.r+10,0],[-p.r-10,0],[0,p.r+10],[0,-p.r-10]].map(([dx,dz])=>[p.x+dx,p.z+dz]).filter(([x,z])=>coastDist(x,z)>12&&waterDist(x,z)>BANK+10)},
 LINKS:[['Leaning Lofts','Spire Square'],['Leaning Lofts','Gull Gateway'],['Leaning Lofts','Summit Station'],['Leaning Lofts','Fort Frost'],['Leaning Lofts','Maple Meadows'],['Gull Gateway','Timber Thicket'],['Timber Thicket','Beacon Bay'],['Timber Thicket','Fort Frost'],
  ['Fort Frost','Glimmer Glacier'],['Glimmer Glacier','Maple Meadows'],['Maple Meadows','Summit Station'],['Summit Station','Aurora Abode'],['Aurora Abode','Cactus Corners'],['Spire Square','Cactus Corners'],['Spire Square','Rusty Refinery'],['Cactus Corners','Rusty Refinery'],
  ['Spire Square','Dobra Voda'],['Dobra Voda','Rusty Refinery'],['Dobra Voda','Windmill Willows'],['Windmill Willows','Gull Gateway'],['Spire Square','Windmill Willows'],['Spire Square','Summit Station'],['Dobra Voda','Haddock Harbour'],['Silverleaf Heights','Spire Square'],['Iron Yards','Spire Square'],['Iron Yards','Cactus Corners'],['Iron Yards','Rusty Refinery'],['Silverleaf Heights','Dobra Voda'],['Silverleaf Heights','Windmill Willows'],
  ['Aurora Abode','Freighter Fjord'],['Maple Meadows','Freighter Fjord'],['Cactus Corners','Mirage Market'],['Freighter Fjord','Mirage Market']],
 // Places whose middle is built on: how far from it the streets stop.
 STUB:{dome:10,lighthouse:8},
 // Shortest sensible route on a 10 m grid. Water costs extra (so bridges are short) and existing roads are preferred.
 route(from,to,used){const G=10,W=101,id=(i,j)=>j*W+i,at=i=>i*G-SIZE;
  if(!this.navCost){this.navCost=new Float32Array(W*W);this.navH=new Float32Array(W*W);for(let j=0;j<W;j++)for(let i=0;i<W;i++){const x=at(i),z=at(j),k=id(i,j);this.navH[k]=natural(x,z);const wd=waterDist(x,z);
     this.navCost[k]=coastDist(x,z)<13||POIS.some(p=>Math.hypot(x-p.x,z-p.z)<p.r+7)?0:1+(wd<BANK+9?5:0)+Math.max(0,this.navH[k]-10)*.5}}
  const near=([x,z])=>{let best=-1,d=1e9;for(let j=0;j<W;j++)for(let i=0;i<W;i++){const k=Math.hypot(at(i)-x,at(j)-z);if(this.navCost[id(i,j)]&&k<d){d=k;best=id(i,j)}}return best};
  const start=near(from),goal=near(to),g=new Float32Array(W*W).fill(1e9),came=new Int32Array(W*W).fill(-1),heap=[],push=(f,k)=>{heap.push([f,k]);let n=heap.length-1;while(n){const m=(n-1)>>1;if(heap[m][0]<=heap[n][0])break;[heap[m],heap[n]]=[heap[n],heap[m]];n=m}},
   pop=()=>{const top=heap[0],last=heap.pop();if(heap.length){heap[0]=last;let n=0;for(;;){let a=n*2+1;if(a>=heap.length)break;if(a+1<heap.length&&heap[a+1][0]<heap[a][0])a++;if(heap[n][0]<=heap[a][0])break;[heap[a],heap[n]]=[heap[n],heap[a]];n=a}}return top};
  g[start]=0;push(0,start);
  while(heap.length){const[,k]=pop();if(k===goal)break;const i=k%W,j=k/W|0;
   for(const[di,dj]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const a=i+di,b=j+dj;if(a<0||b<0||a>=W||b>=W)continue;const n=id(a,b);if(!this.navCost[n])continue;
    const len=Math.hypot(di,dj),climb=Math.max(0,Math.abs(this.navH[n]-this.navH[k])-1.5),reuse=used.has(Math.min(k,n)*20000+Math.max(k,n));
    const cost=g[k]+len*(this.navCost[n]+climb*1.4)*(reuse?.45:1);if(cost<g[n]){g[n]=cost;came[n]=k;push(cost+Math.hypot(a-goal%W,b-(goal/W|0))*.45,n)}}}
  if(came[goal]<0)return null;const path=[goal];for(let k=goal;k!==start;k=came[k])path.push(came[k]);return path.reverse()},
 // Lay out every road, then level the ground to it.
 roads(){
  this.navCost=null;const W=101,pos=k=>[(k%W)*10-SIZE,(k/W|0)*10-SIZE],adj=new Map(),pts=new Map(),used=new Set(),streets=[];
  const link=(a,b)=>{if(a===b)return;for(const[u,v]of[[a,b],[b,a]]){let s=adj.get(u);if(!s)adj.set(u,s=new Set());s.add(v)}};
  const POI=n=>POIS.find(p=>p.n===n),gateKey=(p,i)=>'g'+POIS.indexOf(p)+'.'+i,arms=new Map();
  for(const[an,bn]of this.LINKS){const A=POI(an),B=POI(bn),ga=this.gates(A),gb=this.gates(B);let best=null;ga.forEach((a,i)=>gb.forEach((b,j)=>{const d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(!best||d<best.d)best={d,a,b,i,j}}));
   if(!best)continue;const path=this.route(best.a,best.b,used);if(!path){this.unrouted.push(an+' - '+bn);continue}
   const ka=gateKey(A,best.i),kb=gateKey(B,best.j);pts.set(ka,{p:best.a,poi:A});pts.set(kb,{p:best.b,poi:B});arms.set(ka,[A,best.a]);arms.set(kb,[B,best.b]);
   for(let i=1;i<path.length;i++){used.add(Math.min(path[i-1],path[i])*20000+Math.max(path[i-1],path[i]));link(path[i-1],path[i])}link(ka,path[0]);link(path[path.length-1],kb)}
  const nodeAt=k=>pts.get(k)||{p:pos(k)};
  // Walk the graph into chains between junctions, so shared stretches are laid only once.
  const done=new Set(),chains=[],edge=(a,b)=>String(a)<String(b)?a+'|'+b:b+'|'+a;
  const walk=(a,b)=>{const c=[a,b];done.add(edge(a,b));while(typeof b==='number'&&adj.get(b).size===2){const next=[...adj.get(b)].find(n=>n!==a);if(done.has(edge(b,next)))break;done.add(edge(b,next));c.push(next);a=b;b=next}chains.push(c)};
  for(const[k,s]of adj)if(s.size!==2||typeof k!=='number')for(const n of s)if(!done.has(edge(k,n)))walk(k,n);
  for(const[k,s]of adj)for(const n of s)if(!done.has(edge(k,n)))walk(k,n);
  const nodeHeight=k=>{const n=nodeAt(k);if(n.poi)return n.poi.h;return waterDist(...n.p)<BANK+9?DECK:Math.max(.8,natural(...n.p))};
  const lay=(line,y0,y1)=>{
   // resample every 4 m, then ease the gradient
   const out=[];for(let i=1;i<line.length;i++){const[ax,az]=line[i-1],[bx,bz]=line[i],n=Math.max(1,Math.ceil(Math.hypot(bx-ax,bz-az)/4));for(let k=0;k<n;k++)out.push([mix(ax,bx,k/n),mix(az,bz,k/n)])}out.push(line[line.length-1].slice(0,2));
   const wet=out.map(([x,z])=>waterDist(x,z)<BANK+9),y=out.map(([x,z],i)=>wet[i]?DECK:Math.max(.8,natural(x,z))),n=out.length-1;y[0]=y0;y[n]=y1;
   for(let it=0;it<60;it++)for(let i=1;i<n;i++)if(!wet[i])y[i]=(y[i-1]+y[i]*2+y[i+1])/4;
   for(let i=1;i<n;i++){const s=Math.hypot(out[i][0]-out[i-1][0],out[i][1]-out[i-1][1])*.38;y[i]=clamp(y[i],y[i-1]-s,y[i-1]+s)}for(let i=n-1;i>0;i--){const s=Math.hypot(out[i][0]-out[i+1][0],out[i][1]-out[i+1][1])*.38;y[i]=clamp(y[i],y[i+1]-s,y[i+1]+s)}
   return out.map(([x,z],i)=>[x,z,wet[i]?1:0,wet[i]?DECK:y[i]])};
  for(const c of chains){let line=c.map(k=>nodeAt(k).p.slice());
   for(let it=0;it<3;it++)for(let i=1;i<line.length-1;i++)line[i]=[(line[i-1][0]+line[i][0]*2+line[i+1][0])/4,(line[i-1][1]+line[i][1]*2+line[i+1][1])/4];
   for(let it=0;it<2&&line.length>2;it++){const o=[line[0]];for(let i=0;i<line.length-1;i++){const[a,b]=line[i],[d,e]=line[i+1];o.push([mix(a,d,.25),mix(b,e,.25)],[mix(a,d,.75),mix(b,e,.75)])}o.push(line[line.length-1]);line=o}
   streets.push(lay(line,nodeHeight(c[0]),nodeHeight(c[c.length-1])))}
  // Town streets: a crossroads in each place, plus the city grid.
  const flat=(p,x0,z0,x1,z1)=>streets.push([[x0,z0,0,p.h],[x1,z1,0,p.h]]);
  const open=new Set([...arms.values()].map(([p,g])=>p.n+g.join()));
  for(const p of POIS){for(const g of this.gates(p))if(!this.STUB[p.kind]||open.has(p.n+g.join())){const short=this.STUB[p.kind]||0,dx=Math.sign(g[0]-p.x),dz=Math.sign(g[1]-p.z);flat(p,p.x+dx*short,p.z+dz*short,g[0],g[1])}
   if(p.kind==='city')for(const o of[-42,42]){flat(p,p.x+o,p.z-76,p.x+o,p.z+76);flat(p,p.x-76,p.z+o,p.x+76,p.z+o)}}
  for(const line of streets){const cut=[];for(let i=1;i<line.length;i++){const[ax,az,aw,ay]=line[i-1],[bx,bz,bw,by]=line[i],n=Math.max(1,Math.ceil(Math.hypot(bx-ax,bz-az)/4));for(let k=0;k<n;k++)cut.push([mix(ax,bx,k/n),mix(az,bz,k/n),aw&&bw?1:k<n/2?aw:bw,mix(ay,by,k/n)])}cut.push(line[line.length-1]);Roads.add(cut)}},
 // Blend the terrain grid toward the road heights so roads run smoothly.
 grade(){const H=this.heights,D=new Float32Array(N*N).fill(99),Y=new Float32Array(N*N),Wt=new Float32Array(N*N);
  for(const[a,b]of SEGS){if(a[2]&&b[2])continue;const dx=b[0]-a[0],dz=b[1]-a[1],l=dx*dx+dz*dz||1;
   for(let i=Math.max(0,Math.ceil((Math.min(a[0],b[0])-16+SIZE)/STEP));i<=Math.min(N-1,Math.floor((Math.max(a[0],b[0])+16+SIZE)/STEP));i++)for(let j=Math.max(0,Math.ceil((Math.min(a[1],b[1])-16+SIZE)/STEP));j<=Math.min(N-1,Math.floor((Math.max(a[1],b[1])+16+SIZE)/STEP));j++){
    const x=i*STEP-SIZE,z=j*STEP-SIZE,t=clamp(((x-a[0])*dx+(z-a[1])*dz)/l,0,1),d=Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t),k=j*N+i;if(d<16){const w=1/(d*d*d+4);Y[k]+=mix(a[3],b[3],t)*w;Wt[k]+=w;if(d<D[k])D[k]=d}}}
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const k=j*N+i;if(D[k]<16&&waterDist(i*STEP-SIZE,j*STEP-SIZE)>BANK+5)H[k]=mix(H[k],Y[k]/Wt[k],smooth((16-D[k])/8.5))}},
 // Level a small plot, for homesteads out in the country.
 pad(x,z,r,y){for(let i=Math.ceil((x-r-8+SIZE)/STEP);i<=Math.floor((x+r+8+SIZE)/STEP);i++)for(let j=Math.ceil((z-r-8+SIZE)/STEP);j<=Math.floor((z+r+8+SIZE)/STEP);j++){if(i<0||j<0||i>=N||j>=N)continue;const d=Math.hypot(i*STEP-SIZE-x,j*STEP-SIZE-z);this.heights[j*N+i]=mix(this.heights[j*N+i],y,smooth((r+8-d)/8))}},
 bridgeWorks(){this.bridges=[];for(const line of ROADS){let run=0;for(let i=1;i<line.length;i++){const a=line[i-1],b=line[i];if(!(a[2]||b[2])){run=0;continue}
   const len=Math.hypot(b[0]-a[0],b[1]-a[1]);if(len<.1)continue;const ux=(b[0]-a[0])/len,uz=(b[1]-a[1])/len;this.bridges.push([a,b]);
   for(let d=0;d<=len;d+=2){const x=a[0]+ux*d,z=a[1]+uz*d;this.add(x,DECK-.5,z,6,.52,6,'plank',{hp:1e9,hidden:true})}
   for(const s of[-1,1]){const x=a[0]-uz*s*(ROAD_HALF+.15),z=a[1]+ux*s*(ROAD_HALF+.15);this.trim(x,DECK,z,.3,1,.3,'wood')}
   if(run++%3===1)this.add(a[0],-4.6,a[1],1.6,DECK+4.1,1.6,'stone',{hp:1e9})}}},

 generate(mode){
  this.trader=null;this.stops=[];Stops.pumps=[];
  this.mode=mode;this.flat=mode==='flat'||mode==='range'||mode==='deathrun'||mode==='bomb';this.sea=mode==='deathrun';
  this.boxes=[];this.grid.clear();this.deco=[];this.feet=[];this.chests=[];this.spots=[];this.claims.clear();this.bridges=[];this.unrouted=[];Roads.reset();
  this.heights=new Float32Array(N*N);
  if(this.sea){this.heights.fill(-30);this.homes=[];Deathrun.generate();return}
  if(this.flat){this.heights.fill(2);if(mode==='bomb'){this.homes=[];Bomb.generate();return}for(const d of[-60,60]){this.wall(-60,d,60,d,2,1.2,'concrete',{hp:1e9});this.wall(d,-60,d,60,2,1.2,'concrete',{hp:1e9})}
   if(mode==='range'){for(const x of[-12,0,12])for(const z of[10,20,35,55])this.add(x,2,z,.2,.05,1.5,'rust',{hp:1e9});this.wall(-18,4,18,4,2,1,'wood',{hp:1e9})}return}
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=i*STEP-SIZE,z=j*STEP-SIZE;let h=natural(x,z);
   for(const p of POIS){const d=Math.hypot(x-p.x,z-p.z);if(d<p.r+28)h=mix(h,p.h,smooth((p.r+28-d)/26)*smooth((waterDist(x,z)-BANK-4)/10)*smooth((coastDist(x,z)+2)/10))}
   this.heights[j*N+i]=h}
  this.roads();this.grade();this.bridgeWorks();
  const stops=this.stops=Stops.plan();
  // Homestead plots beside the roads are levelled before anything is built.
  const homes=[];for(let t=0;t<200000&&homes.length<48;t++){const x=R(-SIZE+30,SIZE-30),z=R(-SIZE+30,SIZE-30),rd=roadDist(x,z);
   if(rd<16||rd>24||coastDist(x,z)<22||waterDist(x,z)<30||POIS.some(p=>Math.hypot(x-p.x,z-p.z)<p.r+32)||homes.some(h=>Math.hypot(x-h[0],z-h[1])<48)||stops.some(o=>Math.hypot(x-o.x,z-o.z)<o.r+26))continue;
   const y=this.height(x,z);if(Math.abs(this.height(x+9,z)-y)+Math.abs(this.height(x,z+9)-y)>5)continue;this.pad(x,z,9,y);homes.push([x,z])}
  this.homes=homes;
  for(const p of POIS)this.places[p.kind].call(this,p);
  Stops.build(stops);
  homes.forEach(([x,z],i)=>this.lot(x,z,14,13,()=>{const mat=desertAt(x,z)>.5?'brick':i%2?'wood':'siding';this.building(x-1,z,8,6.5,3,mat,{chest:i%3!==2,furnish:i%2?'bed':'home'});this.add(x+5.4,this.height(x,z),z+3,1.3,1.1,1.3,'wood',{hp:60});this.spot(x+1,this.height(x,z),z+5.4)}));
  // Poles and the odd abandoned vehicle, on the verge and never on the tarmac.
  let n=0;for(const line of ROADS)for(let i=4;i<line.length-2;i+=7){const a=line[i],b=line[i+1],len=Math.hypot(b[0]-a[0],b[1]-a[1])||1,ux=(b[0]-a[0])/len,uz=(b[1]-a[1])/len;if(a[2]||b[2])continue;n++;
   this.lot(a[0]-uz*5.6,a[1]+ux*5.6,1,1,(x,z)=>{const y=this.height(x,z),p=this.solid(x,y,z,.4,7,.4,{mat:'wood',hp:200});this.put(this.cold(x,z)?'pole':'pole~',x,z,{y,ry:Math.atan2(ux,uz),owner:p})},.8);
   if(n%5===0){const q=Math.abs(ux)>Math.abs(uz)?1:0;this.lot(a[0]+uz*7,a[1]-ux*7,q?7:3.4,q?3.4:7,(x,z)=>{this.vehicle(n%10?'car':'truck',x,z,q);this.spot(x+uz*3,this.height(x+uz*3,z-ux*3),z-ux*3)})}}
  this.scatter(mode)},

 scatter(mode){
  const clear=(x,z,fn,size=1.8,gap=1.6)=>this.lot(x,z,size,size,fn,gap);
  const many=(n,ok,fn,size,gap)=>{n*=1.2;for(let i=0,t=0;i<n&&t<n*25;t++){const x=R(-SIZE+12,SIZE-12),z=R(-SIZE+12,SIZE-12);if(coastDist(x,z)>5&&ok(x,z)&&clear(x,z,fn,size,gap))i++}};
  const cold=(x,z)=>snowAt(x,z)>.5,dry=(x,z)=>desertAt(x,z)>.5,green=(x,z)=>!cold(x,z)&&!dry(x,z),any=()=>true;
  // Woods first, then a loose ring round each place, then open country.
  for(const[fx,fz,r,n]of FORESTS)for(let i=0,t=0;i<n&&t<n*5;t++){const a=R(0,6.283),d=Math.sqrt(Math.random())*r*1.1,x=fx+Math.cos(a)*d,z=fz+Math.sin(a)*d;if(forestAt(x,z)>.2&&!dry(x,z)&&clear(x,z,(x,z)=>this.tree(x,z)))i++}
  for(const p of POIS)for(let i=0;i<16;i++){const a=R(0,6.283),d=p.r+R(5,20);clear(p.x+Math.cos(a)*d,p.z+Math.sin(a)*d,(x,z)=>this.tree(x,z))}
  many(420,green,(x,z)=>this.tree(x,z));many(330,cold,(x,z)=>this.tree(x,z));many(330,dry,(x,z)=>this.tree(x,z));many(110,any,(x,z)=>this.bare(x,z));
  many(520,any,(x,z)=>this.rock(x,z,R(.8,this.height(x,z)>12?3.4:1.8)),3.4);many(420,dry,(x,z)=>this.bush(x,z),1.4);many(600,green,(x,z)=>this.bush(x,z),1.4);many(220,cold,(x,z)=>this.bush(x,z),1.4);
  many(110,green,(x,z)=>this.add(x,this.height(x,z),z,R(2,5),.7,.7,'bark',{hp:60}),5);many(60,green,(x,z)=>this.add(x,this.height(x,z),z,1.8,1.2,1.2,'hay',{hp:80}),2.4);
  many(230,any,(x,z)=>this.spot(x,this.height(x,z),z),1.6,2);
  // Zero Build has no walls of your own, so the open ground gets extra cover.
  if(mode==='zero'){many(420,any,(x,z)=>this.rock(x,z,R(1,1.9)),3);many(260,any,(x,z)=>this.add(x,this.height(x,z),z,R(2,4),R(1,1.3),R(.6,1),pick(['wood','concrete','rust']),{hp:250}),4)}}
});
