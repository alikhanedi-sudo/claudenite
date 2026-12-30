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

// ---- climates ----
// Snow across the north, a volcano in the far north-east, jungle in the south-west, dry savanna in the east, desert with red rock in the south-east, green country between.
// Each answers 0 to 1. A Bomb Defusal map stands on its own ground wherever it is, so there its own mix (grass, sand, snow) counts.
const VOLCANO=[378,-384,66,58];
const edge=(d,x,z,s)=>smooth(.5+(d+noise(x/68+s,z/68)*26+noise(x/22,z/22+s)*8)/50);
const climate=(k,f)=>(x,z)=>World.mode==='bomb'?Bomb.map.ground[k]||0:f(x,z);
const ashAt=climate(9,(x,z)=>edge(118-Math.hypot(x-VOLCANO[0],z-VOLCANO[1]),x,z,3));
const snowAt=climate(3,(x,z)=>edge(-z-232-Math.max(0,x-60)*.18,x,z,0)*(1-ashAt(x,z)));
const desertAt=climate(2,(x,z)=>edge(Math.min(x-108,z-112),x,z,31));
const savannaAt=climate(9,(x,z)=>edge(Math.min(x-222,z+232),x,z,17)*(1-desertAt(x,z))*(1-ashAt(x,z)));
const jungleAt=climate(9,(x,z)=>edge(Math.min((z+34-(x+420)*.62)*.85,-68-x),x,z,47));
// Big named woods: centre, radius, trees.
const FORESTS=[[-385,-60,48,230],[-330,-135,40,170],[-150,-60,52,300],[-215,-15,46,250],[-40,-120,48,270],[210,-250,46,230],[150,-120,38,180],
 [-255,135,62,440],[-180,320,72,520],[-300,330,54,330],[-115,250,46,280],[-335,180,34,170],[60,330,54,280],[70,420,36,110],[0,130,36,170],
 [-380,-300,48,220],[-215,-350,44,200],[0,-380,46,220],[110,-300,42,190],[-60,-235,40,170]];
function forestAt(x,z){if(World.mode==='bomb')return 0;let f=0;for(const[fx,fz,r]of FORESTS){const d=Math.hypot(x-fx,z-fz)/(r*(1+noise(x/40+7,z/40)*.3));if(d<1)f=Math.max(f,smooth((1-d)*3))}return f}

// ---- places ----  (spread out with tools/place.js so each keeps dry, level room)
const POIS=[
 {n:'Leaning Lofts',x:-30,z:20,r:88,h:4,kind:'city'},
 {n:'Spire Square',x:162,z:-28,r:46,h:4,kind:'square'},
 {n:'Dobra Voda',x:172,z:-190,r:46,h:4.4,kind:'voda'},
 {n:'Windmill Willows',x:14,z:-176,r:44,h:4,kind:'farm'},
 {n:'Gull Gateway',x:-200,z:232,r:52,h:3,kind:'airfield'},
 {n:'Timber Thicket',x:-378,z:-118,r:36,h:4,kind:'sawmill'},
 {n:'Maple Meadows',x:-222,z:-102,r:54,h:3,kind:'maple'},
 {n:'Fort Frost',x:-286,z:-272,r:44,h:6,kind:'fort'},
 {n:'Aurora Abode',x:50,z:-338,r:36,h:5,kind:'lodge'},
 {n:'Glimmer Glacier',x:-352,z:-376,r:36,h:1,kind:'ice'},
 {n:'Cactus Corners',x:190,z:206,r:50,h:3,kind:'gulch'},
 {n:'Rusty Refinery',x:278,z:-248,r:50,h:3,kind:'works'},
 {n:'Beacon Bay',x:72,z:436,r:30,h:2,kind:'lighthouse'},
 {n:'Haddock Harbour',x:-350,z:70,r:36,h:2.6,kind:'harbour'},
 {n:'Freighter Fjord',x:-160,z:-392,r:40,h:2.6,kind:'port'},
 {n:'Mirage Market',x:362,z:258,r:46,h:3,kind:'market'},
 {n:'Silverleaf Heights',x:386,z:12,r:54,h:3,kind:'manor'},
 {n:'Iron Yards',x:312,z:-92,r:44,h:3,kind:'depot'}];
// Summits: x, z, radius, height, bare rock. Mesas are flat-topped cliffs with one way up.
const MOUNTAINS=[[-298,128,34,20],[-60,392,34,14],[60,370,36,16],[238,-176,40,20],[168,-112,40,17],[122,-248,34,15],[222,-226,30,14],[-150,160,34,18],[-6,-385,36,20],[240,-300,30,14]];
const MESAS=[[268,164,34,20,2.4],[330,176,24,13,3.9],[262,238,32,17,.7],[430,330,28,15,2.8],[236,352,32,16,4.6],[330,350,26,14,5.2],[160,316,30,18,5.5],[132,146,24,13,1]];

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
 const des=desertAt(x,z),wd=waterDist(x,z);
 let h=4.2+noise(x/150,z/150)*3.2+noise(x/52+5,z/52)*1.5+noise(x/19,z/19+3)*.35+des*(Math.sin(x*.085+noise(x/60,z/60)*3)*.9);
 // Hills stay clear of rivers and towns.
 let rise=0;for(const[mx,mz,r,top]of MOUNTAINS){const d=Math.hypot(x-mx,z-mz)/(r*(1+noise(x/31,z/31)*.18));if(d<1)rise=Math.max(rise,top*smooth((1-d)/.9)*(1+noise(x/14,z/14)*.07))}
 for(const[mx,mz,r,top,ramp]of MESAS){const dx=x-mx,dz=z-mz,d=Math.hypot(dx,dz);if(d<r+top*2.6){const off=Math.abs(Math.atan2(Math.sin(Math.atan2(dz,dx)-ramp),Math.cos(Math.atan2(dz,dx)-ramp))),w=off<.45?top*2.4:3.5;rise=Math.max(rise,top*clamp((r+w-d)/w,0,1))}}
 h+=rise*smooth((wd-18)/30);
 h=mix(-.9,h,smooth((c-1)/24));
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
 ground(x,y,z,step,m=.3){let g=this.height(x,z);const s=++this.stamp,G=this.grid,i1=Math.floor((x+.4)/CELL),j0=Math.floor((z-.4)/CELL),j1=Math.floor((z+.4)/CELL),top=y+step;
  for(let i=Math.floor((x-.4)/CELL);i<=i1;i++)for(let j=j0;j<=j1;j++){const c=G.get(i*1000+j);if(c)for(let k=0;k<c.length;k++){const b=c[k];if(b.y1>g&&b.y1<=top&&b.seen!==s){b.seen=s;if(x>b.x0-m&&x<b.x1+m&&z>b.z0-m&&z<b.z1+m)g=b.y1}}}return g},
 blocker(x,y,z,h,step,m=.38){const G=this.grid,i1=Math.floor((x+.5)/CELL),j0=Math.floor((z-.5)/CELL),j1=Math.floor((z+.5)/CELL),lo=y+step,hi=y+h;
  for(let i=Math.floor((x-.5)/CELL);i<=i1;i++)for(let j=j0;j<=j1;j++){const c=G.get(i*1000+j);if(c)for(let k=0;k<c.length;k++){const b=c[k];if(b.y1>lo&&b.y0<hi&&!(b.door&&this.planning)&&x>b.x0-m&&x<b.x1+m&&z>b.z0-m&&z<b.z1+m)return b}}return null},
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
