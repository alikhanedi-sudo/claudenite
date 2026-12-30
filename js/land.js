'use strict';
// The look of the land. Shape: ridged mountains, trails and tall forests (part of the world: feet, shots and bots follow them).
// Picture: ground with real relief, haze that lies low and glows round the sun, a drawn sky, living water, leaves, mushrooms and drifting things.
const Land={
 // 0 low graphics, 1 low or performance, 2 medium, 3 high
 get level(){return SAVE.potato||Art.plain?0:SAVE.perf||SAVE.quality==='low'?1:SAVE.quality==='high'?3:2},
 get wide(){return!World.sea&&World.mode!=='bomb'},
 get island(){return this.wide&&!World.flat},
 // ---- shape: mountains ----
 // Added after the roads are laid, and only well away from roads, towns and water, so every road stays as it was.
 ridge(x,z){let v=0,a=.62,f=1/34;for(let i=0;i<3;i++){const n=1-Math.abs(noise(x*f+i*17,z*f+i*9));v+=n*n*a;a*=.5;f*=2.1}return v},
 // x, z, radius, height. MOUNTAINS in world.js mostly lie where the rivers run and never rose; these stand on the widest stretches of open land.
 // Ranges, not lone hills: each a ridge line and its highest point, a summit every 40 m or so, lower towards the ends.
 RANGES:[[54,[[-210,-262],[-140,-300],[-60,-296],[-10,-262]]],[50,[[-432,-296],[-400,-232]]],[56,[[-282,-22],[-252,28],[-206,72],[-158,128]]],[48,[[262,22],[290,70],[330,84]]],[44,[[-262,330],[-196,372]]]],
 get PEAKS(){if(this.summits)return this.summits;const out=[];for(const[top,line]of this.RANGES){const len=line.slice(1).map((p,i)=>Math.hypot(p[0]-line[i][0],p[1]-line[i][1])),all=len.reduce((a,b)=>a+b),n=Math.round(all/42);
   for(let k=0;k<=n;k++){let d=all*k/n,i=0;while(i<len.length-1&&d>len[i])d-=len[i++];const[x,z]=line[i],[tx,tz]=line[i+1],t=d/len[i],high=Math.round(top*(.66+.34*Math.sin(Math.PI*(k+.3)/(n+.6))));out.push([Math.round(x+(tx-x)*t),Math.round(z+(tz-z)*t),Math.round(high*.9+6),high])}}
  out.push(VOLCANO);
  // lowest first, so a taller summit is never worn down by its neighbour
  return this.summits=out.sort((a,b)=>a[3]-b[3])},
 ways:[],
 peaks(W){this.ways=[];for(const[mx,mz,r,high]of this.PEAKS){
   // the side with the nearest road gets a shoulder you can walk up
   let best=1e9,way=0;for(const[a]of SEGS){const d=Math.hypot(a[0]-mx,a[1]-mz);if(d<best&&d>r*.6){best=d;way=Math.atan2(a[1]-mz,a[0]-mx)}}this.ways.push([mx,mz,r,way]);
   const R2=r*1.12,i0=Math.max(1,Math.floor((mx-R2+SIZE)/STEP)),i1=Math.min(N-2,Math.ceil((mx+R2+SIZE)/STEP)),j0=Math.max(1,Math.floor((mz-R2+SIZE)/STEP)),j1=Math.min(N-2,Math.ceil((mz+R2+SIZE)/STEP));
   for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const x=i*STEP-SIZE,z=j*STEP-SIZE,dx=x-mx,dz=z-mz,d=Math.hypot(dx,dz)/(R2*(1+noise(x/31,z/31)*.24+noise(x/13,z/13)*.07));if(d>=1)continue;
    let free=smooth((roadDist(x,z)-8)/14)*smooth((waterDist(x,z)-13)/18)*smooth((coastDist(x,z)-6)/14);for(const p of POIS)free*=smooth((Math.hypot(x-p.x,z-p.z)-p.r-7)/20);if(free<=0)continue;
    const off=Math.abs(Math.atan2(Math.sin(Math.atan2(dz,dx)-way),Math.cos(Math.atan2(dz,dx)-way)))*Math.max(.25,d),path=smooth((.46-off)/.24),u=1.075-Math.sqrt(d*d+.0058),rough=this.ridge(x,z),k=j*N+i,h=W.heights[k],base=4;
    // steep under the top and hollow at the foot, cut by ridges and gullies
    const peak=base+high*(Math.pow(u,1.45)*.92+.16*smooth(u*3))*(.5+rough*.86),easy=base+high*.74*u;W.heights[k]=Math.max(mix(h,mix(peak,easy,path*.9),free),mix(h,h*.75,free))}
   // a way up is cut into that side, never steeper than you can climb
   const c=Math.cos(way),s=Math.sin(way),far=R2*1.06,line=[];let y=1e9;for(let t=far;t>=0;t-=2){const q=W.height(mx+c*t,mz+s*t);y=Math.min(q,y+1.44);line.push(y)}
   for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const dx=i*STEP-SIZE-mx,dz=j*STEP-SIZE-mz,t=dx*c+dz*s,lat=Math.abs(dx*s-dz*c);if(t<0||t>far||lat>15)continue;const q=line[Math.min(line.length-1,Math.round((far-t)/2))],k=j*N+i,h=W.heights[k];if(h>q&&roadDist(dx+mx,dz+mz)>9)W.heights[k]=mix(q,h,smooth((lat-6.5)/8))}
   // summits are worn round
   for(let pass=0;pass<2;pass++){const old=W.heights.slice();for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const d=Math.hypot(i*STEP-SIZE-mx,j*STEP-SIZE-mz);if(d>R2*.34)continue;const k=j*N+i;W.heights[k]=mix((old[k-1]+old[k+1]+old[k-N]+old[k+N]+old[k]*2)/6,old[k],smooth((d/R2-.16)/.18))}}}},
 // ---- shape: rough ground ----
 // Humps and hollows across the open country between places: cover on foot, jumps in a car. Roads, towns and water stay as they were.
 rough(W){for(let j=1;j<N-1;j++)for(let i=1;i<N-1;i++){const x=i*STEP-SIZE,z=j*STEP-SIZE;let free=smooth((roadDist(x,z)-7)/14)*smooth((waterDist(x,z)-BANK-6)/16)*smooth((coastDist(x,z)-8)/16);for(const p of POIS)free*=smooth((Math.hypot(x-p.x,z-p.z)-p.r-10)/22);
   if(free>0){const k=j*N+i,h=W.heights[k];/* a hollow never fills with sea water */W.heights[k]=Math.max(Math.min(h,.6),h+free*(noise(x/27+3,z/27)*5.4+noise(x/14,z/14+8)*1.4+(1-Math.abs(noise(x/44,z/44+5)))*3.2-2.2))}}},
 // ---- shape: trails ----
 trails:[],
 wander(x,z,tx,tz,stop){const line=[[x,z]];let a=Math.atan2(tz-z,tx-x),bend=R(-.5,.5);for(let n=0;n<110;n++){const d=Math.hypot(tx-x,tz-z);if(d<5){line.push([tx,tz]);break}bend=clamp(bend+R(-.22,.22),-.75,.75);const to=Math.atan2(tz-z,tx-x),k=Math.min(1,d/40);a=to+bend*k;x+=Math.cos(a)*4;z+=Math.sin(a)*4;if(waterDist(x,z)<BANK+7||coastDist(x,z)<5||POIS.some(p=>p.kind!=='dome'&&Math.hypot(x-p.x,z-p.z)<p.r))break;line.push([x,z]);if(stop&&roadDist(x,z)<ROAD_HALF)break}return line},
 paths(W){this.trails=[];const road=(x,z,skip=[])=>{let b=null,q=1e9;for(const[a]of SEGS){if(a[2])continue;const d=Math.hypot(a[0]-x,a[1]-z);if(d<q&&d>8&&!skip.some(s=>Math.hypot(s[0]-a[0],s[1]-a[1])<70)){q=d;b=a}}return b},add=l=>{if(l.length>4)this.trails.push(l)};
  for(const[x,z,r]of FORESTS){const used=[],c=[x+R(-8,8),z+R(-8,8)];for(let i=0;i<3;i++){const p=road(c[0],c[1],used);if(!p||Math.hypot(p[0]-c[0],p[1]-c[1])>r*2.4)break;used.push(p);add(this.wander(c[0],c[1],p[0],p[1],true))}}
  for(const[x,z,r,way]of this.ways){const p=road(x,z);if(p&&Math.hypot(p[0]-x,p[1]-z)<r*2.6){const fx=x+Math.cos(way)*r*.95,fz=z+Math.sin(way)*r*.95;add(this.wander(fx,fz,p[0],p[1],true));const up=[];for(let i=0;i<=12;i++){const k=.95-i*.075,a=way+Math.sin(i*1.1)*.13;up.push([x+Math.cos(a)*r*k,z+Math.sin(a)*r*k])}add(up)}}
  for(const[x,z]of W.homes||[]){const p=road(x,z);if(p&&Math.hypot(p[0]-x,p[1]-z)<30)this.trails.push([[x-1,z+5],[mix(x,p[0],.5)+R(-2,2),mix(z,p[1],.5)+R(-2,2)],[p[0],p[1]]])}
  // nothing is planted or built in the way
  for(const l of this.trails)for(let i=1;i<l.length;i++){const[a,b]=l[i-1],[c,d]=l[i],n=Math.ceil(Math.hypot(c-a,d-b)/1.8);for(let k=0;k<n;k++){const x=mix(a,c,k/n),z=mix(b,d,k/n);W.claim(x-1,z-1,x+1,z+1)}}},
 // ---- what lies where, one square metre at a time: shade, trail, fallen leaves, and how much the ground may bulge ----
 M:1024,map:null,
 path(x,z){const m=this.map;if(!m)return 0;const i=(x+SIZE)/1000*this.M|0,j=(z+SIZE)/1000*this.M|0;return i<0||j<0||i>=this.M||j>=this.M?0:255-m[(j*this.M+i)*4+1]},
 chart(shadeCanvas){const n=this.M,k=n/(SIZE*2),P=v=>(v+SIZE)*k,layer=(draw,blur)=>{const c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d',{willReadFrequently:true});g.fillStyle='#000';g.fillRect(0,0,n,n);draw(g);return g.getImageData(0,0,n,n).data};
  const S=shadeCanvas.getContext('2d').getImageData(0,0,n,n).data,land=this.island;
  const T=layer(g=>{if(!land)return;g.lineCap=g.lineJoin='round';for(const[w,a]of[[4.4,.22],[3.2,.5],[1.9,1]]){g.strokeStyle='rgba(255,255,255,'+a+')';g.lineWidth=w*k;for(const l of this.trails){g.beginPath();g.moveTo(P(l[0][0]),P(l[0][1]));for(let i=1;i<l.length-1;i++)g.quadraticCurveTo(P(l[i][0]),P(l[i][1]),P((l[i][0]+l[i+1][0])/2),P((l[i][1]+l[i+1][1])/2));g.lineTo(P(l.at(-1)[0]),P(l.at(-1)[1]));g.stroke()}}}),
   dot=document.createElement('canvas');dot.width=dot.height=32;{const q=dot.getContext('2d'),r=q.createRadialGradient(16,16,2,16,16,16);r.addColorStop(0,'rgba(255,255,255,.75)');r.addColorStop(1,'rgba(255,255,255,0)');q.fillStyle=r;q.fillRect(0,0,32,32)}
  const F=layer(g=>{for(const d of World.deco)if(/^oak/.test(d.k)){const e=4.6*(d.sx||1);g.drawImage(dot,P(d.x-e),P(d.z-e),e*2*k,e*2*k)}}),
   // solid floors, roads and yards stay flat
   L=layer(g=>{g.strokeStyle=g.fillStyle='#fff';g.shadowColor='#fff';g.shadowBlur=3;for(const[x,z,w,d]of World.feet)g.fillRect(P(x-1),P(z-1),(w+2)*k,(d+2)*k);g.lineWidth=15*k;g.lineCap='round';for(const l of ROADS){g.beginPath();l.forEach((p,i)=>g[i?'lineTo':'moveTo'](P(p[0]),P(p[1])));g.stroke()}});
  const o=new Uint8Array(n*n*4);for(let i=0;i<o.length;i+=4){o[i]=S[i];o[i+1]=255-T[i];o[i+2]=255-F[i];o[i+3]=255-Math.max(L[i],T[i]*.55)}this.map=o;
  const t=new THREE.DataTexture(o,n,n,THREE.RGBAFormat);t.magFilter=t.minFilter=THREE.LinearFilter;t.generateMipmaps=false;t.needsUpdate=true;return t}
};
// ---- shape: hooks ----
{const works=World.bridgeWorks;World.bridgeWorks=function(){Land.rough(this);Land.peaks(this);works.call(this)};
 const scatter=World.scatter;World.scatter=function(mode){Land.paths(this);scatter.call(this,mode)};
 // Woods are tall, with young trees between the old ones; out in the open they stay smaller.
 World.tree=function(x,z){if(Feel.slope(x,z).s>1.15)return;const f=forestAt(x,z),y=this.height(x,z),cold=snowAt(x,z)>.5,dry=desertAt(x,z)>.5,hot=savannaAt(x,z)>.5,wet=jungleAt(x,z)>.5,q=Math.random();if(ashAt(x,z)>.4){if(q<.35)this.bare(x,z);return}if(hot&&f<.2&&q<.35)return;const s=dry?R(.85,1.45):q<(f>.2?.2:.3)?R(.36,.6):f>.2?R(.85,1.4):R(.62,1),n=hot?5:wet&&Math.random()<.5?4:Math.random()*(wet?3:4)|0,
   leafy=!cold&&!dry&&(hot||wet||noise(x/60,z/60+4)>.05),kind=cold?'pine:'+n:dry?'cactus':leafy?'oak:'+n:'pine~:'+n,b=this.add(x,y,z,.72*s,(dry?2.6:leafy?5.6:7)*s,.72*s,'bark',{hp:dry?60:110,tree:true,hidden:true});this.put(kind,x,z,{y:y-.12,s,ry:R(0,6),owner:b})};
 const shade=Nature.shade;Nature.shade=function(){if(!Land.wide)return shade.call(this);const c=shade.call(this),t=Land.chart(c.image);c.dispose();return this.mask=t};
 const gen=World.generate;World.generate=function(mode){Land.map=null;Land.trails=[];gen.call(this,mode)}}
// ---- the trees themselves ----
Object.assign(Scenery,{
 // A clump of small leaves round a dark heart. Lit as one soft ball, so it reads as a crown and not as confetti.
 crown(g,col,x,y,z,r,flat,count,seed,size=.3){g.ball('matte',shade(col,.62),x,y,z,r*.74,r*flat*.7,r*.74,{rows:Geo.mid?3:4,seg:7});
  for(let i=0;i<count;i++){const v=1-2*(i+.5)/count,a=i*2.39996+seed*1.7,q=Math.sqrt(1-v*v),n=[Math.cos(a)*q,v,Math.sin(a)*q],k=.86+jit(i,seed,1)*.42,p=[x+n[0]*r*k,y+n[1]*r*flat*k,z+n[2]*r*k],
    e=Math.hypot(n[0],n[2])||1,t=[-n[2]/e,0,n[0]/e],w=[-n[0]*n[1]/e,e,-n[2]*n[1]/e],roll=jit(seed,i,7)*6.2,c=Math.cos(roll),s=Math.sin(roll),U=t.map((o,j)=>o*c+w[j]*s),V=t.map((o,j)=>w[j]*c-o*s),sz=r*size*(1+jit(i,seed,3)*.7),
    at=(a1,b1,l)=>[p[0]+U[0]*a1*sz+V[0]*b1*sz+n[0]*l*sz,p[1]+U[1]*a1*sz+V[1]*b1*sz+n[1]*l*sz,p[2]+U[2]*a1*sz+V[2]*b1*sz+n[2]*l*sz],tint=shade(col,1+jit(i,seed,5)*.34+v*.2),nn=[n[0]*.8,n[1]*.8+.35,n[2]*.8],A=at(0,1.1,-.1),B=at(-.6,0,.25),C=at(0,-1,-.1),D=at(.6,0,.25);
   g.tri('matte',tint,A,B,C,nn,nn,nn);g.tri('matte',shade(tint,.93),A,C,D,nn,nn,nn)}},
 OAKS:[['#3f7a3a','#66492f'],['#548c3a','#6b4c32'],['#386c34','#5d432d'],['#86a63f','#d9d6cb']],PINES:['#2f5f45','#3b7049','#29503f','#34614f'],
 // level 0 close by, 1 in the middle distance, 2 far away
 tallOak(g,n,level){const[leaf,bark]=this.OAKS[n],birch=n===3,m='matte',seg=[9,6,3][level],T=birch?.2:.34,top=birch?6.2:5.2,C=birch?[[0,8.6,0,1.35,1.25],[.7,7.3,.3,1.2,1],[-.75,7.5,-.35,1.15,1],[.1,9.7,-.1,.95,1.2],[-.25,6.6,.75,.95,.9]]:[[0,7.6,0,2.05,.86],[1.75,6.6,.5,1.5,.8],[-1.6,6.9,-.8,1.6,.82],[.2,8.9,-.35,1.5,.84],[-.55,6.5,1.7,1.35,.8],[.7,7.1,-1.75,1.4,.8],[-1.2,8.2,.75,1.15,.85]];
  g.tube(m,bark,[[0,-.2,0],[.04,1,0],[birch?.12:-.1,3,.08],[.05,top,0],[0,top+1.6,0]],[[T*1.25,T*1.25],[T,T],[T*.84,T*.84],[T*.66,T*.66],[T*.3,T*.3]],{seg,out:[0,0,1]});
  if(level<2){if(birch&&!level)for(let i=0;i<9;i++){const y=.6+i*.62,a=i*2.4;g.ball(m,'#3a3632',Math.cos(a)*T*.86,y,Math.sin(a)*T*.86,.09,.035,.09,{rows:3,seg:5})}
   if(!birch)for(let i=0;i<5;i++){const a=i*1.257+.3;g.rod(m,shade(bark,.88),[Math.cos(a)*.12,.55,Math.sin(a)*.12],[Math.cos(a)*.78,-.12,Math.sin(a)*.78],.2,.06,level?4:6)}
   for(const[x,y,z]of C.slice(1,level?4:7))g.rod(m,shade(bark,.92),[0,top-1.2+x*.15,0],[x*.82,y-.2,z*.82],T*.42,T*.16,level?4:6);
   C.forEach(([x,y,z,r,f],i)=>this.crown(g,leaf,x,y,z,r,f,level?20:birch?44:54,i+n*7,level?.46:birch?.23:.265))}
  else C.slice(0,3).forEach(([x,y,z,r,f],i)=>g.ball(m,shade(leaf,[.8,.95,.88,1.05][i]),x,y,z,r*1.12,r*f*1.1,r*1.2,{rows:3,seg:5}))},
 tallPine(g,n,level,snow){const tone=this.PINES[n],m='matte',slim=n===3,H=slim?14.5:12.6,low=slim?1.7:2.5,N0=[slim?12:10,7,2][level],wide=slim?1.75:2.45,bark='#573c2a',white='#f3f7fb';
  g.tube(m,bark,[[0,-.2,0],[0,1,0],[.05,H*.4,0],[0,H*.8,0],[0,H-.3,0]],[[.4,.4],[.29,.29],[.21,.21],[.1,.1],[.02,.02]],{seg:[9,6,3][level],out:[0,0,1]});
  if(!level){for(let i=0;i<5;i++){const a=i*1.257;g.rod(m,shade(bark,.85),[Math.cos(a)*.1,.45,Math.sin(a)*.1],[Math.cos(a)*.66,-.12,Math.sin(a)*.66],.16,.05,5)}
   for(let i=0;i<7;i++){const a=i*2.4,y=1.3+i*.28;g.rod(m,shade(bark,.8),[0,y,0],[Math.cos(a)*(.55+i%3*.2),y-.12,Math.sin(a)*(.55+i%3*.2)],.035,.01,4)}}
  for(let i=0;i<N0;i++){const k=i/(N0-1||1),r=wide*Math.pow(1-k*.86,.9)*(1+jit(i,n,2)*.16),h=(H-low)/N0*(level===2?1.15:1.75),y=low+(H-low-h*.75)*k;if(level===2){g.loft(m,shade(tone,.9+k*.25),[[y,r,r],[y+h*1.5,.03,.03]],{seg:5,flat:true,cap:false});if(snow)g.loft(m,white,[[y+h*.62,r*.6,r*.6],[y+h*1.52,.03,.03]],{seg:5,flat:true,cap:false});continue}
   this.bough(g,shade(tone,.86+k*.3),y,r,h,level?7:12,i*1.9+n);if(snow)this.bough(g,white,y+h*.26,r*.72,h*.76,level?7:12,i*1.9+n)}},
 // Kinds 4 and 5 of oak: the jungle's palm and the savanna's flat-topped acacia.
 tallPalm(g,level){const m='matte',n=level?7:5,p=[.72,7.4,.1];g.tube(m,'#80694a',[[0,-.2,0],[.12,2.2,0],[.4,5,.05],p],[[.27,.27],[.2,.2],[.16,.16],[.13,.13]],{seg:level?4:3,out:[0,0,1]});
  for(let i=0;i<n;i++){const a=i*6.283/n,c=Math.cos(a),s=Math.sin(a),L=3.3,at=(t,o)=>[p[0]+c*t*L-s*o,p[1]+.1+Math.sin(t*2.4)*.7-t*t*1.7-Math.abs(o)*.35,p[2]+s*t*L+c*o],T=['#4f7d3a','#5f8f42','#456f35'][i%3];for(const e of[-1,1]){g.quad(m,e>0?T:shade(T,.85),at(0,0),at(.5,0),at(.55,e*.62),at(.1,e*.2));g.tri(m,shade(T,.92),at(.5,0),at(1,0),at(.55,e*.62))}}},
 acacia(g,level){const m='matte',seg=[8,5,3][level],bark='#6f5a41',tops=[[1.9,5.3,.4,1.9],[-1.7,5.7,-.7,2.1],[.2,6.3,1.5,1.7],[.3,5.9,-1.7,1.6]];g.tube(m,bark,[[0,-.2,0],[.1,1.3,0],[-.05,2.7,.05]],[[.36,.36],[.27,.27],[.22,.22]],{seg,out:[0,0,1]});
  tops.forEach(([x,y,z,r],i)=>{g.rod(m,shade(bark,.92),[0,2.5,0],[x*.9,y-.15,z*.9],.16,.06,level?3:6);const c=['#7d8b3f','#8a9445','#74823a','#828f42'][i];if(level<2)this.crown(g,c,x,y,z,r,.3,level?14:34,i+40,level?.42:.24);else g.ball(m,c,x,y,z,r*1.15,r*.34,r*1.15,{rows:3,seg:5})})},
 shroom(red){const g=new Geo(),m='matte',up=[0,1,0];for(const[x,z,h,r]of red?[[0,0,.17,.085],[.12,.05,.11,.055]]:[[0,0,.1,.07],[.09,.07,.13,.06],[-.1,.03,.07,.05]]){g.loft(m,'#e9e0cc',[[-.03,r*.34,r*.34,x,z],[h,r*.26,r*.26,x,z]],{seg:4,cap:false});g.loft(m,red?'#c4342a':'#a9713f',[[h-.012,r,r,x,z],[h+r*.42,r*.8,r*.8,x,z],[h+r*.76,r*.12,r*.12,x,z]],{seg:7});if(red)for(let i=0;i<4;i++){const a=i*1.57+x*9,q=r*.56,X=x+Math.cos(a)*q,Z=z+Math.sin(a)*q,w=r*.17,y=h+r*.62;g.quad(m,'#f6efe2',[X-w,y,Z],[X,y-.002,Z+w],[X+w,y,Z],[X,y-.002,Z-w],[up,up,up,up])}}return g},
 fern(){const g=new Geo(),up=[0,1,0];for(let i=0;i<7;i++){const a=i*.898+(i%2)*.2,c=Math.cos(a),s=Math.sin(a),L=.62+(i%3)*.12,at=(k,o,d=0)=>[c*L*k-s*o,.06+Math.sin(k*2.3)*.42*(1-(i%3)*.15)-d,s*L*k+c*o];for(let j=0;j<5;j++){const k=.12+j*.18,w=.17*Math.sin((1-j/6.5)*2.4)+.02,col=i%2?'#c2cba4':'#a4b387';for(const e of[-1,1])g.tri('matte',col,at(k,0),at(k+.17,e*w,.05),at(k+.13,0),up,up,up)}}return g},
 fallen(){const g=new Geo(),up=[0,1,0];for(let i=0;i<5;i++){const a=i*2.4+.5,r=.1+i*.085,x=Math.cos(a)*r,z=Math.sin(a)*r,q=i*1.9,c=Math.cos(q)*.075,s=Math.sin(q)*.075,y=.018+i*.006,t=['#ffffff','#e2d5c4','#fff2d8','#cfc0ae','#f3e2c6'][i];g.tri('matte',t,[x-c,y,z-s],[x-s*.55,y+.02,z+c*.55],[x+c,y+.01,z+s],up,up,up);g.tri('matte',shade(t,.9),[x-c,y,z-s],[x+c,y+.01,z+s],[x+s*.55,y+.022,z-c*.55],up,up,up)}return g},
 pebbles(){const g=new Geo();for(const[x,z,r]of[[0,0,.1],[.17,.07,.06],[-.13,.12,.075]])g.loft('matte','#ffffff',[[-.02,r,r*.85,x,z],[r*.5,r*.72,r*.62,x,z]],{seg:5,flat:true});return g},
 twig(){const g=new Geo();g.rod('matte','#6a4e36',[-.34,.03,0],[.3,.05,.08],.022,.012,4);g.rod('matte','#5d4430',[.02,.04,.03],[.2,.1,.24],.012,.005,3);g.rod('matte','#6a4e36',[-.12,.035,.02],[-.2,.09,-.17],.011,.004,3);return g}});
{const build=Scenery.build;Scenery.build=function(k){const[full,arg]=k.split(':'),bare=full.includes('~'),kind=full.replace('~',''),hit=/^(far-|mid-)?(oak|pine)$/.exec(kind);if(!hit)return build.call(this,k);const g=new Geo(),level=hit[1]==='far-'?2:hit[1]==='mid-'||Geo.lo?1:0,n=(arg|0)%4;if(arg>3){if(arg>4)this.acacia(g,level);else if(level)this.tallPalm(g,level);else return this.build('palm')/* bombart.js */;return g}hit[2]==='oak'?this.tallOak(g,n,level):this.tallPine(g,n,level,!bare);return g}}
// A bot that has stood on a steep slope for a few seconds has lost its way: it walks down and thinks again.
{const update=Match.update;Match.update=function(dt){update.call(this,dt);if(World.flat||!G||G.phase!=='play'||Spawn.on)return;if((Land.look=(Land.look||0)-dt)<=0){Land.look=1;for(const a of G.actors){if(!a.bot||!a.alive||a.st||a.down)continue;const q=a.stood;if(q&&Math.hypot(a.x-q[0],a.z-q[1])<.8&&Feel.slope(a.x,a.z).s>.72){if(++q[2]>=3){a.descend=3.5;q[2]=0;a.bot.goal=null;a.bot.path=null}}else a.stood=[a.x,a.z,0]}}
  for(const a of G.actors)if(a.descend>0&&a.alive&&!a.st){a.descend-=dt;const S=Feel.slope(a.x,a.z);if(S.s<.3){a.descend=0;continue}const x=S.x/S.s,z=S.z/S.s;moveActor(a,-x,-z,{sprint:false,crouch:false,jump:false,up:false},dt)}}}
