'use strict';
// Zooming for both maps: the round-the-clock minimap in steps, the big map freely with fingers, wheel or buttons.
const MapZoom={
 z:1,x:0,y:0,MAX:8,SPANS:[70,110,170,260,400],points:new Map(),from:null,tapAt:0,queued:false,
 span(){return this.SPANS[clamp(SAVE.mini|0,0,4)]},
 mini(step){SAVE.mini=clamp((SAVE.mini|0)+step,0,4);store();UI.map('mini');this.buttons()},
 buttons(){$('miniin').disabled=SAVE.mini<=0;$('miniout').disabled=SAVE.mini>=4;$('zin').disabled=this.z>=this.MAX-.01;$('zout').disabled=this.z<=1.01;$('zlabel').textContent=(Math.round(this.z*10)/10)+'×'},
 keep(){const room=SIZE-SIZE/this.z;this.x=clamp(this.x,-room,room);this.y=clamp(this.y,-room,room)},
 draw(){if(this.queued)return;this.queued=true;requestAnimationFrame(()=>{this.queued=false;if(!$('bigmap').hidden)UI.map('full',true)});this.buttons()},
 open(){this.points.clear();this.from=null;if(this.z>1)this.centre();this.keep();UI.map('full',true);this.buttons()},
 // Zoom by a factor and keep the spot at (fx,fy), given as fractions of the map, where it is on screen.
 by(f,fx=.5,fy=.5){const old=SIZE*2/this.z,wx=this.x+(fx-.5)*old,wy=this.y+(fy-.5)*old;this.z=clamp(this.z*f,1,this.MAX);const now=SIZE*2/this.z;this.x=wx-(fx-.5)*now;this.y=wy-(fy-.5)*now;this.keep();this.draw()},
 me(){this.z=Math.max(this.z,4);this.centre();this.keep();this.draw()},
 centre(){const s=Spawn.on;this.x=s?(G.me.x-OFF[0])*4:G.me.x;this.y=s?(G.me.z-OFF[1])*4:G.me.z},
 at(e){const r=$('full').getBoundingClientRect();return{x:(e.clientX-r.left)/r.width,y:(e.clientY-r.top)/r.height}},
 bind(){const c=$('full'),list=()=>[...this.points.values()];
  c.onpointerdown=e=>{e.preventDefault();c.setPointerCapture?.(e.pointerId);const p=this.at(e);this.points.set(e.pointerId,p);this.moved=0;
   // a quick second tap jumps in, or back out when already close
   if(this.points.size===1){const t=performance.now();if(t-this.tapAt<300&&Math.hypot(p.x-this.tapX,p.y-this.tapY)<.08){this.z>3?this.by(1/this.MAX):this.by(3,p.x,p.y);this.tapAt=0}else{this.tapAt=t;this.tapX=p.x;this.tapY=p.y}}};
  c.onpointermove=e=>{const old=this.points.get(e.pointerId);if(!old)return;const now=this.at(e),w=SIZE*2/this.z;
   if(this.points.size===1){this.x-=(now.x-old.x)*w;this.y-=(now.y-old.y)*w;this.points.set(e.pointerId,now);this.keep();this.draw()}
   else{const[a,b]=list(),d0=Math.hypot(a.x-b.x,a.y-b.y),m0=[(a.x+b.x)/2,(a.y+b.y)/2];this.points.set(e.pointerId,now);const[p,q]=list(),d1=Math.hypot(p.x-q.x,p.y-q.y),m1=[(p.x+q.x)/2,(p.y+q.y)/2];this.x-=(m1[0]-m0[0])*w;this.y-=(m1[1]-m0[1])*w;if(d0>.01)this.by(d1/d0,m1[0],m1[1]);this.tapAt=0}};
  c.onpointerup=c.onpointercancel=e=>this.points.delete(e.pointerId);
  c.addEventListener('wheel',e=>{e.preventDefault();const p=this.at(e);this.by(e.deltaY<0?1.25:.8,p.x,p.y)},{passive:false});
  $('zin').onclick=()=>this.by(1.6);$('zout').onclick=()=>this.by(1/1.6);$('zme').onclick=()=>this.me();
  // Pinch the minimap to zoom it.
  const M=$('mini'),two=new Map();let d0=0;const gap=()=>{const[a,b]=[...two.values()];return Math.hypot(a[0]-b[0],a[1]-b[1])};
  M.addEventListener('pointerdown',e=>{if(!two.size)this.pinched=false;two.set(e.pointerId,[e.clientX,e.clientY]);if(two.size===2)d0=gap()});
  M.addEventListener('pointermove',e=>{if(!two.has(e.pointerId))return;two.set(e.pointerId,[e.clientX,e.clientY]);if(two.size!==2)return;const k=gap()/Math.max(1,d0);if(k>1.3||k<.77){this.pinched=true;this.mini(k>1?-1:1);d0=gap()}});
  for(const t of['pointerup','pointercancel','pointerleave'])M.addEventListener(t,e=>two.delete(e.pointerId));
  for(const[id,s]of[['miniin',-1],['miniout',1]])$(id).onpointerdown=e=>{e.preventDefault();e.stopPropagation();this.mini(s)};this.buttons()},
 // Close up, roads, trees and buildings are drawn fresh so they stay sharp.
 detail(g,X,Z,k,n){const see=(x,z,m)=>{const a=X(x),b=Z(z);return a>-m&&a<n+m&&b>-m&&b<n+m};
  g.lineJoin=g.lineCap='round';for(const[w,c]of[[ROAD_HALF*2.5,'#d8d2c0'],[ROAD_HALF*2,'#5d5a56']]){g.strokeStyle=c;g.lineWidth=w*k;g.beginPath();for(const r of ROADS){let on=false;for(let i=1;i<r.length;i++){const a=r[i-1],b=r[i];if(see(a[0],a[1],40*k)||see(b[0],b[1],40*k)){if(!on)g.moveTo(X(a[0]),Z(a[1]));g.lineTo(X(b[0]),Z(b[1]));on=true}else on=false}}g.stroke()}
  g.fillStyle='#2f5a3a';for(const d of World.deco)if(d.tree??(d.tree=/^(pine|oak|cactus)/.test(d.k))){if(see(d.x,d.z,4)){const r=Math.min(7,1.5*k);g.beginPath();g.arc(X(d.x),Z(d.z),r,0,7);g.fill()}}
  for(const[x,z,w,d,tint]of World.feet)if(see(x+w/2,z+d/2,20*k)){g.fillStyle='#0005';g.fillRect(X(x)+k*.8,Z(z)+k*.8,w*k,d*k);g.fillStyle=tint;g.fillRect(X(x),Z(z),w*k,d*k);g.strokeStyle='#0006';g.lineWidth=1;g.strokeRect(X(x),Z(z),w*k,d*k)}}
};
