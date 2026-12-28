'use strict';
// Island data: the traced coastline and water, biomes, terrain, roads and collision queries.
const SIZE=500, STEP=5, N=SIZE*2/STEP+1, CELL=12, WATER=-1.4, LIMIT=SIZE-8, STORM0=Math.round(SIZE*1.42), SHIP_Y=180, SHIP_R=SIZE-20;
const ROAD_HALF=3.5, BANK=3, DECK=1.6;
const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
const mix=(a,b,t)=>a+(b-a)*t;

// ---- the blueprint: distance fields decoded once ----
const Field={
 bytes(s){const bin=atob(s),a=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)a[i]=bin.charCodeAt(i);return a},
 at(a,x,z){const n=MAPDATA.n,fx=clamp((x+SIZE)/5,0,n-1.001),fz=clamp((z+SIZE)/5,0,n-1.001),i=fx|0,j=fz|0,u=fx-i,v=fz-j,k=j*n+i;return mix(mix(a[k],a[k+1],u),mix(a[k+n],a[k+n+1],u),v)}};
const COAST=Field.bytes(MAPDATA.coast),WATERS=Field.bytes(MAPDATA.water);
const coastDist=(x,z)=>Field.at(COAST,x,z)-40;           // metres inland (negative at sea)
const waterDist=(x,z)=>Field.at(WATERS,x,z);             // metres to a river or the lake

// Repeatable value noise, so the island is the same every match.
const hash=(i,j)=>{let h=Math.imul(i,374761393)^Math.imul(j,668265263);h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296};
function noise(x,z){const i=Math.floor(x),j=Math.floor(z),u=smooth(x-i),v=smooth(z-j);return mix(mix(hash(i,j),hash(i+1,j),u),mix(hash(i,j+1),hash(i+1,j+1),u),v)*2-1}

// ---- land added to the blueprint: a tied island in the north-east and a new south coast ----
// Each piece is a thick line: from, to, half-width. The first is the sand causeway. Bays are scooped out: the harbour, and the fjord where the freighter lies.
const LAND=[[290,-190,345,-300,28],[330,-342,412,-360,62],[405,-372,428,-388,42],[243,-272,243,-272,14],[256,-312,256,-312,13],
 [57,290,20,400,60],[80,330,125,400,34],[10,408,110,420,54],[-195,335,-135,405,46],[-135,405,-30,412,43],[110,425,240,425,36],[235,350,238,418,56]],BAYS=[[294,-296,294,-296,26],[70,520,70,395,19]];
const alongLine=(x,z,[a,b,c,d])=>{const dx=c-a,dz=d-b,t=clamp(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1),0,1);return Math.hypot(x-a-dx*t,z-b-dz*t)};
for(let j=0;j<MAPDATA.n;j++)for(let i=0;i<MAPDATA.n;i++){const x=i*5-SIZE,z=j*5-SIZE,k=j*MAPDATA.n+i;let d=-40;for(const l of LAND)d=Math.max(d,l[4]-alongLine(x,z,l)+(l[4]>40?noise(x/28,z/28)*9:0));
 if(d>-40)COAST[k]=Math.max(COAST[k],clamp(Math.round(40+Math.min(d,...BAYS.map(b=>alongLine(x,z,b)-b[4]))),0,255))}
// 1 on the causeway, which stays low and sandy, 0 away from it.
const causeway=(x,z)=>smooth((34-alongLine(x,z,LAND[0]))/8)*smooth((-212-z)/16)*smooth((z+306)/16);

// ---- biomes: snow in the south-west, desert in the south-east, grass and forest between and north ----
const SNOW_EDGE={x:80,z:50};
function snowAt(x,z){const n=noise(x/70,z/70)*34+noise(x/23,z/23)*9;return smooth(.5+Math.min(z-SNOW_EDGE.z,SNOW_EDGE.x-x+z*.12)/55+n/55)}
// A strip of grassland always separates sand from snow.
function desertAt(x,z){const n=noise(x/65+31,z/65)*30+noise(x/21,z/21+9)*8;return smooth(.5+Math.min(x-60,z+10)/55+n/55)*(1-snowAt(x-28,z+8))}
// Big named woods: centre, radius, trees.
const FORESTS=[[-190,-195,85,528],[-340,-95,70,368],[30,-285,75,336],[245,-55,80,480],[-5,75,70,304],[360,-120,65,288],[-330,60,60,240],
 [-200,120,80,480],[-390,215,70,320],[-70,320,60,240],[20,190,55,240],[395,-328,34,70],[-75,412,48,180],[118,392,36,110]];
function forestAt(x,z){let f=0;for(const[fx,fz,r]of FORESTS){const d=Math.hypot(x-fx,z-fz)/(r*(1+noise(x/40+7,z/40)*.3));if(d<1)f=Math.max(f,smooth((1-d)*3))}return f}

// ---- places ----  (spread out with tools/place.js so each keeps dry, level room)
const POIS=[
 {n:'Leaning Lofts',x:-102,z:24,r:88,h:4,kind:'city'},
 {n:'Spire Square',x:115,z:10,r:46,h:4,kind:'square'},
 {n:'Dobra Voda',x:310,z:-170,r:46,h:2.4,kind:'voda',coastal:true},
 {n:'Windmill Willows',x:94,z:-152,r:44,h:4,kind:'farm'},
 {n:'Gull Gateway',x:-270,z:-140,r:52,h:3,kind:'airfield'},
 {n:'Timber Thicket',x:-365,z:46,r:36,h:4,kind:'sawmill'},
 {n:'Summit Station',x:-20,z:185,r:22,h:9,kind:'dome'},
 {n:'Maple Meadows',x:-200,z:220,r:54,h:3,kind:'maple'},
 {n:'Fort Frost',x:-295,z:127,r:44,h:6,kind:'fort'},
 {n:'Aurora Abode',x:57,z:266,r:36,h:5,kind:'lodge'},
 {n:'Glimmer Glacier',x:-340,z:230,r:36,h:1,kind:'ice'},
 {n:'Cactus Corners',x:180,z:200,r:50,h:3,kind:'gulch'},
 {n:'Rusty Refinery',x:378,z:182,r:50,h:3,kind:'works'},
 {n:'Beacon Bay',x:-440,z:-20,r:30,h:2,kind:'lighthouse',coastal:true},
 {n:'Haddock Harbour',x:352,z:-338,r:36,h:2.6,kind:'harbour',coastal:true},
 {n:'Freighter Fjord',x:10,z:405,r:40,h:2.6,kind:'port',coastal:true},
 {n:'Mirage Market',x:238,z:412,r:46,h:3,kind:'market'},
 {n:'Silverleaf Heights',x:208,z:-118,r:54,h:3,kind:'manor'},
 {n:'Iron Yards',x:160,z:98,r:44,h:3,kind:'depot'}];
// Summits: x, z, radius, height, bare rock. Mesas are flat-topped cliffs with one way up.
const MOUNTAINS=[[-272,36,52,32],[-150,305,60,32],[-395,135,45,26],[-20,-335,50,22],[395,-55,60,32],[-400,-95,45,18],[60,310,45,20],[-150,100,50,22],[95,-260,45,16],[-142,398,42,26],[424,-384,46,22]];
const MESAS=[[75,135,34,15,2.4],[245,120,38,18,3.9],[235,255,30,14,.7],[400,235,32,16,4.6],[255,330,22,10,2.9],[90,275,28,13,5.5]];

let ROADS=[],SEGS=[];
const Roads={
 B:40,buckets:new Map(),
 reset(){ROADS=[];SEGS=[];this.buckets.clear()},
 add(line){ROADS.push(line);for(let i=1;i<line.length;i++){const a=line[i-1],b=line[i];SEGS.push([a,b]);const s=[a[0],a[1],b[0],b[1]],B=this.B;
   for(let i2=Math.floor((Math.min(a[0],b[0])-24)/B);i2<=Math.floor((Math.max(a[0],b[0])+24)/B);i2++)for(let j=Math.floor((Math.min(a[1],b[1])-24)/B);j<=Math.floor((Math.max(a[1],b[1])+24)/B);j++){const k=i2*1000+j;let c=this.buckets.get(k);if(!c)this.buckets.set(k,c=[]);c.push(s)}}}};
// Distance to the nearest road centre line; large when there is none within about 24 m.
function roadDist(x,z){const c=Roads.buckets.get(Math.floor(x/Roads.B)*1000+Math.floor(z/Roads.B));if(!c)return 1e9;let d=1e18;for(let i=0;i<c.length;i++){const s=c[i],ax=s[0],az=s[1],dx=s[2]-ax,dz=s[3]-az,px=x-ax,pz=z-az;let t=(px*dx+pz*dz)/(dx*dx+dz*dz||1);t=t<0?0:t>1?1:t;const ex=px-dx*t,ez=pz-dz*t,k=ex*ex+ez*ez;if(k<d)d=k}return d===1e18?1e9:Math.sqrt(d)}

// ---- terrain before roads ----
function natural(x,z){
 const c=coastDist(x,z);if(c<=0)return Math.max(-6,-1.7+c*.22);
 const snow=snowAt(x,z),des=desertAt(x,z),wd=waterDist(x,z);
 let h=4.2+noise(x/150,z/150)*3.2+noise(x/52+5,z/52)*1.5+noise(x/19,z/19+3)*.35+des*(Math.sin(x*.085+noise(x/60,z/60)*3)*.9);
 // Hills stay clear of rivers and towns.
 let rise=0;for(const[mx,mz,r,top]of MOUNTAINS){const d=Math.hypot(x-mx,z-mz)/(r*(1+noise(x/31,z/31)*.18));if(d<1)rise=Math.max(rise,top*smooth((1-d)/.9)*(1+noise(x/14,z/14)*.07))}
 for(const[mx,mz,r,top,ramp]of MESAS){const dx=x-mx,dz=z-mz,d=Math.hypot(dx,dz);if(d<r+top*2.6){const off=Math.abs(Math.atan2(Math.sin(Math.atan2(dz,dx)-ramp),Math.cos(Math.atan2(dz,dx)-ramp))),w=off<.45?top*2.4:3.5;rise=Math.max(rise,top*clamp((r+w-d)/w,0,1))}}
 h+=rise*smooth((wd-18)/30);
 h=mix(-.9,mix(h,1.3+noise(x/19,z/19)*.4,causeway(x,z)),smooth((c-1)/24));
 if(wd<BANK+14)h=mix(h,-3.4,smooth((BANK+14-wd)/13));
 return h}

const World={
 boxes:[],grid:new Map(),deco:[],feet:[],chests:[],spots:[],heights:null,stamp:0,mode:'br',flat:false,
 height(x,z){const fx=clamp((x+SIZE)/STEP,0,N-1.001),fz=clamp((z+SIZE)/STEP,0,N-1.001),i=fx|0,j=fz|0,a=fx-i,b=fz-j,h=this.heights;
  const p=h[j*N+i],q=h[j*N+i+1],r=h[(j+1)*N+i],s=h[(j+1)*N+i+1];return a+b<=1?p+(q-p)*a+(r-p)*b:s+(r-s)*(1-a)+(q-s)*(1-b)},
 cells(b,fn){for(let i=Math.floor(b.x0/CELL);i<=Math.floor(b.x1/CELL);i++)for(let j=Math.floor(b.z0/CELL);j<=Math.floor(b.z1/CELL);j++)fn(i*1000+j)},
 add(x,y,z,w,h,d,mat,opt){const b=Object.assign({x0:x-w/2,x1:x+w/2,y0:y,y1:y+h,z0:z-d/2,z1:z+d/2,mat,hp:150,seen:0},opt);this.boxes.push(b);
  if(!b.ghost)this.cells(b,k=>{let c=this.grid.get(k);if(!c)this.grid.set(k,c=[]);c.push(b)});return b},
 remove(b){if(b.dead)return;b.dead=true;this.cells(b,k=>{const c=this.grid.get(k);if(c){const i=c.indexOf(b);if(i>=0)c.splice(i,1)}})},
 near(x,z,r){const out=[],s=++this.stamp;for(let i=Math.floor((x-r)/CELL);i<=Math.floor((x+r)/CELL);i++)for(let j=Math.floor((z-r)/CELL);j<=Math.floor((z+r)/CELL);j++){const c=this.grid.get(i*1000+j);if(c)for(const b of c)if(b.seen!==s){b.seen=s;out.push(b)}}return out},
 // These three run hundreds of times a frame, so they walk the grid directly and never create anything the browser has to clean up later.
 ground(x,y,z,step){let g=this.height(x,z);const s=++this.stamp,G=this.grid,i1=Math.floor((x+.4)/CELL),j0=Math.floor((z-.4)/CELL),j1=Math.floor((z+.4)/CELL),top=y+step;
  for(let i=Math.floor((x-.4)/CELL);i<=i1;i++)for(let j=j0;j<=j1;j++){const c=G.get(i*1000+j);if(c)for(let k=0;k<c.length;k++){const b=c[k];if(b.y1>g&&b.y1<=top&&b.seen!==s){b.seen=s;if(x>b.x0-.3&&x<b.x1+.3&&z>b.z0-.3&&z<b.z1+.3)g=b.y1}}}return g},
 blocker(x,y,z,h,step){const G=this.grid,i1=Math.floor((x+.5)/CELL),j0=Math.floor((z-.5)/CELL),j1=Math.floor((z+.5)/CELL),lo=y+step,hi=y+h;
  for(let i=Math.floor((x-.5)/CELL);i<=i1;i++)for(let j=j0;j<=j1;j++){const c=G.get(i*1000+j);if(c)for(let k=0;k<c.length;k++){const b=c[k];if(b.y1>lo&&b.y0<hi&&!(b.door&&this.planning)&&x>b.x0-.38&&x<b.x1+.38&&z>b.z0-.38&&z<b.z1+.38)return b}}return null},
 ray(ox,oy,oz,dx,dy,dz,max){let best=max,hit=null;const s=++this.stamp,G=this.grid,ax=Math.abs(dx)<1e-8,ay=Math.abs(dy)<1e-8,az=Math.abs(dz)<1e-8;let pi0=1,pi1=0,pj0=1,pj1=0;
  for(let t=0;t<best+6;t+=6){const x=ox+dx*t,z=oz+dz*t,i0=Math.floor((x-4)/CELL),i1=Math.floor((x+4)/CELL),j0=Math.floor((z-4)/CELL),j1=Math.floor((z+4)/CELL);
   for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++){if(i>=pi0&&i<=pi1&&j>=pj0&&j<=pj1)continue;const c=G.get(i*1000+j);if(!c)continue;
    for(let k=0;k<c.length;k++){const b=c[k];if(b.seen===s)continue;b.seen=s;let t0=0,t1=best,p,q;
     if(ax){if(ox<b.x0||ox>b.x1)continue}else{p=(b.x0-ox)/dx;q=(b.x1-ox)/dx;if(p>q){const m=p;p=q;q=m}if(p>t0)t0=p;if(q<t1)t1=q;if(t0>t1)continue}
     if(ay){if(oy<b.y0||oy>b.y1)continue}else{p=(b.y0-oy)/dy;q=(b.y1-oy)/dy;if(p>q){const m=p;p=q;q=m}if(p>t0)t0=p;if(q<t1)t1=q;if(t0>t1)continue}
     if(az){if(oz<b.z0||oz>b.z1)continue}else{p=(b.z0-oz)/dz;q=(b.z1-oz)/dz;if(p>q){const m=p;p=q;q=m}if(p>t0)t0=p;if(q<t1)t1=q;if(t0>t1)continue}
     best=t0;hit=b}}
   pi0=i0;pi1=i1;pj0=j0;pj1=j1}
  for(let t=1.5;t<best;t+=1.5)if(oy+dy*t<this.height(ox+dx*t,oz+dz*t)){best=t;hit=null;break}
  return{t:best,box:hit}},

};
