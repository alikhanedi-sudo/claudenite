'use strict';
// Filling stations and corner shops beside the country roads. The roads never change, but every match picks new spots along them.
// Each is laid out in its own space, front toward the road (+z), then turned in quarter steps to face it.
const Stops={
 LOOKS:[{a:'sign',b:'#f2efe6',c:'#f2c230'},{a:'#2f7d6b',b:'#f2efe6',c:'#ffd27a'},{a:'#e0852b',b:'#2f3b4c',c:'#f2efe6'}],
 SHOPS:[{a:'#c4533f',b:'#f4ead6',i:'bread'},{a:'#3b78a8',b:'#eef2f4',i:'fish'},{a:'#5c8a4a',b:'#f4ead6',i:'leaf'},{a:'#8a5a9c',b:'#f3e6f2',i:'cup'},{a:'#d99a2b',b:'#3a3f47',i:'tool'}],
 // Boxes, models and furniture in the plot's own coordinates.
 plot(x,z,y,q){const turn=(a,b)=>[[a,b],[b,-a],[-a,-b],[-b,a]][q],odd=q%2,W=World,F=[0,1,2,-1];
  const o={y,box(a,h0,b,w,h,d,mat,opt){const[u,v]=turn(a,b);return W.add(x+u,y+h0,z+v,odd?d:w,h,odd?w:d,mat,opt)},trim(a,h0,b,w,h,d,mat){return o.box(a,h0,b,w,h,d,mat,{ghost:true})},
   put(k,a,b,opt={}){const[u,v]=turn(a,b);return W.put(k,x+u,z+v,{...opt,y:y+(opt.h||0),ry:q*Math.PI/2+(opt.ry||0)})},
   prop(k,a,b,w,h,d,hp=150,up=0,ry=0){return o.put(k,a,b,{h:up,ry,owner:o.box(a,up,b,w,h,d,'rock',{hidden:true,hp})})},
   piece(n,a,h0,b,w,h,d,mat,f,hp){const[u,v]=turn(a,b);return W.piece(n,x+u,y+h0,z+v,odd?d:w,h,odd?w:d,mat,hp||60,F[(F.indexOf(f)+q)%4])},
   spot(a,h0,b,t){const[u,v]=turn(a,b);W.spot(x+u,y+h0,z+v,t)},chest(a,h0,b,t){const[u,v]=turn(a,b);W.chest(x+u,y+h0,z+v,t)},
   foot(a,b,w,d,tint){const[u,v]=turn(a,b),p=odd?d:w,r=odd?w:d;W.feet.push([x+u-p/2,z+v-r/2,p,r,tint])}};return o},
 // A small walk-in shop: wide open front, one door at the back, flat roof you can stand on.
 mart(P,cx,cz,w,d,h,L,wall,icon){const x0=cx-w/2,x1=cx+w/2,z0=cz-d/2,z1=cz+d/2,f=.16,T=.3,B=(...a)=>P.box(...a),t=(...a)=>P.trim(...a),door=1.8,dx=cx+w*.2;
  P.foot(cx,cz,w,d,L.a.startsWith('#')?L.a:'#b8463a');B(cx,-1,cz,w,1+f,d,'plank',{hp:1e9});
  // back wall with a service door, side walls with a window each
  const bd=x0+1.5;B(x0+.35,f,z0,.7,h,T,wall);B((bd+.75+x1)/2,f,z0,x1-bd-.75,h,T,wall);B(bd-.02,f+2.4,z0,1.6,h-2.4,T,wall);
  for(const x of[x0,x1]){for(const e of[-1,1])B(x,f,cz+e*(d/4+.45),T,h,d/2-.9,wall);B(x,f,cz,T,1.1,1.8,wall);B(x,f+2.3,cz,T,h-2.3,1.8,wall);t(x,f+1.06,cz,T+.16,.1,2,'trim');t(x,f+1.1,cz,.07,1.2,.07,'trim')}
  // shop front: low sills, slim posts, a gap for the door
  const lw=dx-door/2-x0,rw=x1-dx-door/2;B(x0+lw/2,f,z1,lw,.75,T,L.a);B(x1-rw/2,f,z1,rw,.75,T,L.a);B(cx,f+2.45,z1,w,h-2.45,T,wall);t(x0+lw/2,f+.75,z1,lw,.08,T+.14,'trim');t(x1-rw/2,f+.75,z1,rw,.08,T+.14,'trim');
  for(const x of[x0+.1,dx-door/2,dx+door/2,x1-.1])B(x,f,z1,.16,2.45,.2,'trim',{hp:80});t(x0+lw/2,f+.8,z1,.07,1.65,.07,'trim');
  // roof, coloured band and parapet
  const top=f+h;B(cx,top,cz,w+.5,.24,d+.5,'concrete',{hp:400});for(const[a,b,ww,dd]of[[cx,z0-.16,w+.6,.18],[cx,z1+.16,w+.6,.18],[x0-.16,cz,.18,d+.5],[x1+.16,cz,.18,d+.5]]){B(a,top+.24,b,ww,.45,dd,L.b,{hp:120});t(a,top-.2,b,ww+.04,.5,dd+.04,L.a)}
  if(World.cold(...P.at))t(cx,top+.24,cz,w,.12,d,'snow');B(x1-1.3,top+.24,z0+1.2,1.3,.8,1,'metal',{hp:120});
  // striped awning on the front and the sign above it
  const n=Math.round(w/.75);for(let i=0;i<n;i++)t(x0+(i+.5)*w/n,f+2.42,z1+.7,w/n,.1,1.15,i%2?L.b:L.a);for(let i=0;i<n;i++)t(x0+(i+.5)*w/n,f+2.2,z1+1.26,w/n,.26,.06,i%2?L.b:L.a);P.put('shopsign:'+icon,cx,z1+.3,{h:top+.62});
  // inside
  P.piece('shelf',x0+.5,f,cz-.3,d*.45,1.9,.5,'wood',1);if(w>9)P.piece('shelf',cx-w*.12,f,cz+.1,d*.4,1.5,.55,'wood',1);P.piece('counter',x1-.95,f,cz+.4,1.9,1,.75,'wood',-1);P.piece('fridge',cx+.4,f,z0+.6,.9,2,.75,'appliance',0);P.piece('fridge',cx+1.35,f,z0+.6,.9,2,.75,'appliance',0);
  t(cx,f+h-.12,cz,1.5,.1,.3,'lamp');P.chest(x1-1,f,z0+.95,1);P.spot(cx-.4,f,z1-1.1,1)},
 station(x,z,y,q,L){const P=this.plot(x,z,y,q),B=P.box,t=P.trim,Y=.1;P.at=[x,z];
  B(0,-1.2,0,22,1.2+Y,17,'#8d9094',{hp:1e9});for(const e of[-1,1]){t(e*6.4,-.3,9.3,5,.3+Y*.8,2,'#8d9094');for(let i=0;i<4;i++)t(e*6.4-1.8+i*1.2,Y,8.2,.5,.012,.16,L.c)}P.foot(0,0,22,17,'#7d8086');
  this.mart(P,-3.2,-4.7,12,6.2,3.2,L,'siding','fuel');
  // canopy over two pump islands
  const H=4.5;for(const e of[-1,1]){B(e*3.4,Y,4.3,3.6,.18,1.1,'stone',{hp:1e9});B(e*4.9,Y+.18,4.3,.32,H-.28,.32,'appliance',{hp:500});for(const k of[-1,1])t(e*4.9,Y+.18,4.3+k*.17,.36,.7,.02,L.a);P.prop('pump:'+this.LOOKS.indexOf(L),e*3,4.3,.85,1.75,.6,120,Y+.18);for(const k of[-1,1])t(e*3.4+k*1.7,Y+.18,4.3,.12,.7,.12,L.c)}
  P.foot(0,4.3,13.4,6.6,'#eeeae0');B(0,H,4.3,13.4,.5,6.6,L.b,{hp:600});for(const k of[-1,1]){t(0,H+.1,4.3+k*3.32,13.5,.24,.05,L.a);t(k*6.72,H+.1,4.3,.05,.24,6.7,L.a)}for(const e of[-1,1])for(const k of[-1,1])t(e*3.2,H-.05,4.3+k*1.7,1.3,.06,.5,'lamp');if(World.cold(x,z))t(0,H+.5,4.3,13.2,.12,6.4,'snow');
  // price sign by the road, a car filling up, bits and pieces
  P.prop('pricesign:'+this.LOOKS.indexOf(L),9.7,7.1,1,5.6,.5,300,Y,Math.PI/2);const cold=World.cold(x,z)?'':'~';P.prop((Math.random()<.35?'truck':'car')+cold+':'+(Math.random()*5|0),-3.1,6.1,4,1.6,1.9,250,Y,Math.PI/2);
  P.prop('icebox',-7.4,-1,1.7,1.2,.8,80,Y);P.prop('vending',-9.9,-3.5,.8,1.95,1,120,Y,Math.PI/2);for(const[a,b]of[[5.2,-6.6],[6.2,-6.8],[5.7,-5.7]])P.piece('drum',a,Y,b,.75,1.1,.75,'rust',0,120);
  B(8.7,Y,-6,2.4,1.4,1.5,'#3f6b4a',{hp:250});t(8.7,Y+1.4,-6,2.5,.1,1.6,'dark');P.piece('crate',5.3,Y,-2.6,1,.95,1,'plank',0);P.spot(0,Y,2.2,1);P.spot(8.4,Y,-3.6,0)},
 shop(x,z,y,q,L){const P=this.plot(x,z,y,q),t=P.trim,Y=.08;P.at=[x,z];P.box(0,-1.1,0,10,1.1+Y,10,'#a39a8b',{hp:1e9});t(1.5,-.3,5.8,2.4,.3+Y*.8,1.8,'#a39a8b');
  this.mart(P,0,-1.5,7.4,5.6,2.95,L,L.i==='tool'?'brick':L.i==='fish'?'plank':'siding',L.i);
  for(let i=0;i<2;i++){const c=['#e0683a','#8fbf4a','#e8c23a','#c8483a'][(i+this.SHOPS.indexOf(L))%4];P.piece('crate',-3+i*1.15,Y,2.2,1,.6,.8,'plank',0);for(let k=0;k<3;k++)t(-3.3+i*1.15+k*.3,Y+.6,2.2,.24,.16,.55,c)}
  P.prop('bench',-2.6,4.1,1.8,.95,.6,60,Y);P.box(4.3,Y,2.4,.7,.6,.7,'#8a5a3c',{hp:40});P.put(World.cold(x,z)?'bush':'bush~',4.3,2.4,{h:Y+.45,s:.7});P.spot(3,Y,3.6,0)},
 // Look along the roads for level stretches, well away from the towns and from each other.
 plan(){const W=World,out=[],spots=[];for(const line of ROADS)for(let i=3;i<line.length-3;i++){const a=line[i],b=line[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<.5||a[2]||b[2])continue;const ux=(b[0]-a[0])/l,uz=(b[1]-a[1])/l,ax=Math.abs(ux)>.88;if(!ax&&Math.abs(uz)<.88)continue;
    if(Math.abs(line[i-3][3]-line[i+3][3])> 2||POIS.some(p=>Math.hypot(a[0]-p.x,a[1]-p.z)<p.r+16))continue;for(const s of[-1,1])spots.push({x:a[0],z:a[1],y:a[3],ax,s})}
  for(let i=spots.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[spots[i],spots[j]]=[spots[j],spots[i]]}
  for(const[kind,count,w,d,gap]of[['station',7,22,17,170],['shop',14,10,10,48]]){let n=0;for(const p of spots){if(n>=count)break;const off=ROAD_HALF+1.7+d/2,x=p.ax?p.x:p.x+p.s*off,z=p.ax?p.z+p.s*off:p.z,q=p.ax?(p.s<0?0:2):(p.s<0?1:3),ww=p.ax?w:d,dd=p.ax?d:w,r=Math.hypot(w,d)/2;
    if(out.some(o=>Math.hypot(o.x-x,o.z-z)<(o.kind===kind?gap:40))||POIS.some(o=>Math.hypot(o.x-x,o.z-z)<o.r+r+3)||coastDist(x,z)<r+10||waterDist(x,z)<BANK+r+10||!W.free(x-ww/2,z-dd/2,x+ww/2,z+dd/2,1))continue;
    let rough=0;for(let i=0;i<8;i++)rough=Math.max(rough,Math.abs(W.height(x+Math.cos(i*.785)*r,z+Math.sin(i*.785)*r)-p.y));if(rough>3.4)continue;n++;out.push({kind,x,z,y:p.y,q,w:ww,d:dd,r,n})}}
  for(const o of out)this.level(o);return out},
 // Flatten just the plot, easing back to the land around it and leaving the road as it is.
 level(o){const H=World.heights,m=9;for(let i=Math.ceil((o.x-o.w/2-m+SIZE)/STEP);i<=Math.floor((o.x+o.w/2+m+SIZE)/STEP);i++)for(let j=Math.ceil((o.z-o.d/2-m+SIZE)/STEP);j<=Math.floor((o.z+o.d/2+m+SIZE)/STEP);j++){if(i<0||j<0||i>=N||j>=N)continue;const x=i*STEP-SIZE,z=j*STEP-SIZE,e=Math.max(Math.abs(x-o.x)-o.w/2,Math.abs(z-o.z)-o.d/2),rd=roadDist(x,z),k=smooth((m-e)/(m-STEP*1.05))*smooth((rd-1)/3);H[j*N+i]=mix(H[j*N+i],o.y,k)}},
 // Grass does not grow through the paving.
 paved(x,z){for(const o of World.stops||[])if(Math.abs(x-o.x)<o.w/2+.2&&Math.abs(z-o.z)<o.d/2+.2)return true;return false},
 build(list){for(const o of list)World.lot(o.x,o.z,o.w,o.d,()=>this[o.kind](o.x,o.z,o.y,o.q,o.kind==='shop'?this.SHOPS[o.n%5]:this.LOOKS[o.n%3]))}};
// ---- the models that go with them ----
{const old=Scenery.build;Scenery.build=function(k){const[kind,arg]=k.split(':'),L=Stops.LOOKS[arg|0]||Stops.LOOKS[0],hue=c=>c==='sign'?'#c8483a':c,g=new Geo(),m='matte',D='#23262c',W='#eef0f1',b=(c,x,y,z,w,h,d,r=.02,rot)=>g.rbox(m,c,x,y,z,w,h,d,r,rot),rod=(c,a,e,r0,r1=r0,s=8)=>g.rod(m,c,a,e,r0,r1,s);
 if(kind==='pump'){const A=hue(L.a);b(D,0,.06,0,.84,.12,.6);b(W,0,.62,0,.74,1.02,.5,.04);b(A,0,1.4,0,.78,.56,.54,.05);b(A,0,.3,0,.76,.2,.52);for(const s of[-1,1]){b(D,0,1.45,s*.275,.54,.32,.02);b('#8fe0b0',-.08,1.51,s*.288,.3,.09,.01,.002);b('#ffd27a',-.08,1.4,s*.288,.3,.07,.01,.002);for(let i=0;i<3;i++)b(hue([L.c,A,'#3b78c2'][i]),-.2+i*.2,.92,s*.257,.13,.13,.02);b(D,.41*s,.98,0,.08,.26,.16);let p=[s*.42,.8,.0];for(let i=1;i<=6;i++){const t=i/6,e=[s*(.42+Math.sin(t*Math.PI)*.14),.8-Math.sin(t*Math.PI)*.55+t*.35,.12*t];rod('#17181c',p,e,.022,.022,5);p=e}b(A,s*.45,1.17,.1,.06,.14,.07,.015)}b(L.c,0,1.71,0,.5,.08,.34,.03);return g}
 if(kind==='pricesign'){const A=hue(L.a);for(const x of[-.75,.75])rod('#c9ced4',[x,0,0],[x,4.2,0],.09);b(D,0,.1,0,2,.2,.5);b(W,0,3.3,0,2.1,2.1,.26,.05);b(A,0,4.85,0,2.3,1.3,.34,.1);
  // seven-segment style prices, both sides
  const seg=(x,y,s,n)=>{const on=[[1,1,1,0,1,1,1],[0,0,1,0,0,1,0],[1,0,1,1,1,0,1],[1,0,1,1,0,1,1],[0,1,1,1,0,1,0],[1,1,0,1,0,1,1],[1,1,0,1,1,1,1],[1,0,1,0,0,1,0],[1,1,1,1,1,1,1],[1,1,1,1,0,1,1]][n];[[0,.16,1],[-.075,.08,0],[.075,.08,0],[0,0,1],[-.075,-.08,0],[.075,-.08,0],[0,-.16,1]].forEach(([dx,dy,flat],i)=>{if(on[i])b('#ffcf5a',x+dx*s,y+dy,s*.172,flat?.12:.035,flat?.035:.13,.01,0)})};
  for(const s of[-1,1]){for(let r=0;r<3;r++){b(D,.22,3.95-r*.62,s*.135,1.4,.5,.04,.02);b([hue(L.c),A,'#3b78c2'][r],-.76,3.95-r*.62,s*.14,.36,.42,.04,.06);[1+r%2,(4+r*3+(arg|0))%10,9].forEach((n,i)=>seg((-.14+i*.36)*s+.22,3.95-r*.62,s,n))}
   // a drop of fuel
   g.ball(m,L.c,0,4.72,s*.17,.27,.27,.05,{rows:7,seg:12});g.prism(m,L.c,[[s*.14,4.8],[s*.21,4.8],[s*.19,5.25],[s*.16,5.25]],.03,0,0);for(let i=0;i<4;i++)b(L.c,0,4.86+i*.09,s*.18,.42-i*.105,.1,.05,.02)}return g}
 if(kind==='icebox'){b('#dfe9f1',0,.62,0,1.66,1.12,.76,.05);b('#3b78a8',0,.42,.385,1.5,.5,.02);for(const x of[-.4,.4]){b('#f7fbff',x,1.19,.02,.76,.07,.72);b(D,x+.24,1.24,.3,.16,.03,.05)}for(let i=0;i<3;i++)for(let a=0;a<3;a++)b('#ffffff',-.45+i*.45,.42,.4,.24,.035,.012,0,[0,0,a*1.047]);return g}
 if(kind==='vending'){b('#c8392e',0,.98,0,.96,1.94,.76,.05);b('#13161b',-.1,1.14,.375,.64,1.34,.03);for(let r=0;r<4;r++)for(let i=0;i<4;i++)rod(['#e0683a','#8fbf4a','#4aa8e8','#f2c230'][(r+i)%4],[-.34+i*.16,.62+r*.31,.4],[-.34+i*.16,.8+r*.31,.4],.05,.05,7);b(D,.34,1.2,.385,.16,.5,.02);b('#8fe0b0',.34,1.36,.4,.11,.08,.01,0);b(D,-.1,.28,.385,.5,.18,.03);return g}
 if(kind==='shopsign'){const S=Stops.SHOPS.find(s=>s.i===arg),A=S?S.a:'#c8483a',P=S?S.b:'#f2efe6',z=.09,on=S&&P[1]<'5'?'#f2efe6':'#f7f2e4';b(D,-.6,.05,0,.08,.4,.08);b(D,.6,.05,0,.08,.4,.08);b(P,0,.62,0,2.3,.96,.14,.05);b(A,0,.62,.02,2.14,.8,.15,.04);const I=(c,x,y,w,h,r,rot)=>b(c,x,.62+y,z+.02,w,h,.07,r??.02,rot);
  if(arg==='bread'){g.ball(m,'#e0a95a',0,.6,z+.01,.52,.24,.09,{rows:7,seg:14});for(const x of[-.24,0,.24])I('#f6dfb0',x,.05,.05,.26,.01,[0,0,-.4])}
  else if(arg==='fish'){g.ball(m,on,-.08,.62,z,.44,.21,.08,{rows:7,seg:14});g.prism(m,on,[[z-.02,.62],[z+.05,.62],[z+.05,.64],[z-.02,.64]],.4,.3,0);I(on,.42,.11,.12,.24,.01,[0,0,-.7]);I(on,.42,-.11,.12,.24,.01,[0,0,.7]);g.ball(m,D,-.32,.67,z+.06,.04,.04,.03,{rows:4,seg:7})}
  else if(arg==='leaf'){g.ball(m,'#e4f5bd',0,.76,z+.03,.1,.2,.06,{rows:6,seg:10});for(const x of[-.24,.24])g.ball(m,'#cfeaa0',x,.66,z+.03,.2,.1,.06,{rows:6,seg:10});I('#e4f5bd',0,-.16,.06,.3)}
  else if(arg==='cup'){I(on,-.05,-.06,.44,.36,.05);I(on,.25,-.05,.16,.24,.05);I(A,.24,-.05,.07,.13,.01);for(const x of[-.18,-.04,.1])I(on,x,.24,.035,.16,.01,[0,0,.2])}
  else if(arg==='tool'){I('#f7f2e4',0,-.05,.09,.52,.02,[0,0,-.7]);I('#cfd4da',.2,.16,.34,.16,.03,[0,0,-.7]);I('#f7f2e4',0,-.05,.1,.5,.02,[0,0,.7]);I('#cfd4da',-.18,.15,.2,.2,.05,[0,0,.7])}
  else{I(P,-.1,-.02,.42,.58,.05);I(D,-.1,.12,.28,.18,.01);I(P,.22,.02,.07,.42,.02);I(P,.16,-.18,.18,.07,.02);I(P,.17,.24,.16,.07,.02,[0,0,-.6]);I(P,-.1,-.32,.54,.07,.01)}return g}
 return old.call(this,k)}}
// ---- fuel pumps go up in flames ----
// A pump takes 200 points of weapon damage. Half way it smokes; with 80 left it catches fire and burns down by itself.
Object.assign(Stops,{
 HP:200,FIRE:80,BURN:30,pumps:[],flames:[],scene:null,
 hit(b,n,by){if(b.dead||b.hp<=0)return;b.hp-=n;if(by)b.by=by;const at={x:(b.x0+b.x1)/2,z:(b.z0+b.z1)/2};if(b.hp<=this.FIRE&&!b.lit){b.lit=true;Sound.noise(900,.7,.7,at)}},
 // Blasts happen here, one frame after the hit, so one pump can set off the next.
 tick(dt){for(const b of this.pumps){if(b.dead)continue;if(b.lit)b.hp-=this.BURN*dt;if(b.hp<=0)this.blow(b)}},
 blow(b){const p={x:(b.x0+b.x1)/2,y:b.y0+.9,z:(b.z0+b.z1)/2};World.remove(b);View.removeBox(b);b.after=7;explode(p,110,7.5,b.by||null);for(const o of this.pumps)if(!o.dead&&Math.hypot((o.x0+o.x1)/2-p.x,(o.z0+o.z1)/2-p.z)<9)this.hit(o,80,b.by);if(G.live){View.boom({x:p.x,y:p.y+2.2,z:p.z},4.5);const d=dist(p,G.me);if(d<30&&!SAVE.lowShake)G.me.kick+=.05*(1-d/30)}},
 // Fire and scorch marks: a handful of balls of light per pump, only near you.
 frame(dt){const S=View.scene;if(this.scene!==S){this.scene=S;this.flames=[]}const me=G.me;for(const b of this.pumps){if(b.after>0)b.after-=dt;const x=(b.x0+b.x1)/2,z=(b.z0+b.z1)/2,near=Math.hypot(x-me.x,z-me.z)<95;let f=b.flame&&this.flames.includes(b.flame)?b.flame:null;const on=near&&(b.dead?true:b.hp<this.HP*.5);if(!f&&on){const g=new THREE.Group(),haze=(c,o)=>{const k='haze'+c;return View.mats[k]||(View.mats[k]=new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false}))};g.position.set(x,b.y0,z);S.add(g);f=b.flame={g,t:Math.random()*9,balls:[]};
    for(let i=0;i<11;i++){const m=new THREE.Mesh(View.geo.ball,i<5?haze([0xff7a1f,0xffb52e,0xff5a14,0xffe07a,0xff8f2a][i],.82):haze(0x4a4a4e,.3));g.add(m);f.balls.push(m)}const s=f.scorch=new THREE.Mesh(View.geo.ball,haze(0x1d1b1a,.6));s.position.y=.01;s.scale.set(1.6,.03,1.6);g.add(s);this.flames.push(f)}
   if(!f)continue;f.g.visible=on;if(!on)continue;f.t+=dt;const fire=b.dead?clamp(b.after/2,0,1):b.lit?1:0,smoke=b.dead?clamp(b.after/3,0,1):.7;f.scorch.visible=!!b.dead;const up=b.dead?.1:1;
   f.balls.forEach((m,i)=>{const hot=i<5,k=hot?fire:smoke,c=(f.t*(hot?1.5:.45)+i*(hot?.2:.1667))%1,r=hot?(.34-.26*c)*(b.dead?1.5:1):.14+c*.5,w=Math.sin(f.t*5+i*2.1);m.visible=k>.02;m.position.set(w*.16+(i%2?.12:-.12),up+c*(hot?1.25:3.2),Math.cos(f.t*4+i*1.7)*.16);m.scale.set(r*k,r*k*(hot?1.5:1),r*k)})}}});
{const build=Stops.build;Stops.build=function(list){this.pumps=[];this.flames=[];build.call(this,list);for(const d of World.deco)if(d.k.startsWith('pump:')&&d.owner){d.owner.fuel=true;d.owner.hp=this.HP;this.pumps.push(d.owner)}}}
