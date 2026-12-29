'use strict';
// Drawing tools for the film: easing, chunky title letters, the logo in pieces, Clawd, and pictures filmed by plates.js.
const W=1920,H=1080,FPS=60,cv=document.getElementById('c'),main=cv.getContext('2d');let g=main;
const INK='#120d2b',DEEP='#3b1f9e',VIO='#7b3ff2',GOLD='#ffc02e',CLAY='#d97757',PAPER='#f3efff';
const TAU=Math.PI*2,sin=Math.sin,cos=Math.cos,abs=Math.abs,min=Math.min,max=Math.max,floor=Math.floor;
const cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,lerp=(a,b,k)=>a+(b-a)*k,rnd=n=>{const x=sin(n*127.1+311.7)*43758.5453;return x-floor(x)};
const E={lin:k=>k,in:k=>k*k*k,out:k=>1-(1-k)**3,io:k=>k<.5?4*k*k*k:1-(-2*k+2)**3/2,expo:k=>k>=1?1:1-2**(-10*k),xin:k=>k<=0?0:2**(10*k-10),back:k=>1+2.4*(k-1)**3+1.4*(k-1)**2,
 spring:k=>k>=1?1:1-Math.exp(-6.5*k)*cos(k*13)};
// How far t is from a to a+d, eased.
const at=(t,a,d,e='out')=>E[e](cl((t-a)/d)),pulse=(t,a,d)=>{const k=(t-a)/d;return k<0||k>1?0:1-k};
const beat=t=>{const k=(t%.5)/.5;return Math.exp(-5*k)};
const save=f=>{g.save();f();g.restore()};
const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=max(1,Math.ceil(w));c.height=max(1,Math.ceil(h));return c};
const on=(c,f)=>{const was=g;g=c.getContext('2d');f();g=was;return c};
const fill=(c,x=0,y=0,w=W,h=H)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
const poly=(pts,c)=>{g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();if(c){g.fillStyle=c;g.fill()}};
const round=(x,y,w,h,r,c)=>{g.beginPath();g.roundRect(x,y,w,h,r);if(c){g.fillStyle=c;g.fill()}};
const disc=(x,y,r,c)=>{g.beginPath();g.arc(x,y,max(0,r),0,TAU);g.fillStyle=c;g.fill()};
const spot=(x,y,r,a,b)=>{const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,a);q.addColorStop(1,b);fill(q)};
// ---- pictures ---- asked for while drawing; if one is not here yet the frame is drawn again once it is.
const shelf=new Map(),want=new Set(),EXT={skins:'webp',picks:'webp',styles:'webp',wire:'webp',guns:'webp'};
const pic=u=>{const p=shelf.get(u);if(p){shelf.delete(u);shelf.set(u,p);return p}want.add(u);return null};
const frame=(n,t,last=1e9)=>pic('/plates/'+n+'-'+String(cl(Math.round(t*(n==='guns'?1:FPS)),0,last)).padStart(4,'0')+'.'+(EXT[n]||'jpg'));
const load=async()=>{await Promise.all([...want].map(async u=>{want.delete(u);const r=await fetch(u);if(!r.ok)throw Error('No picture '+u);shelf.set(u,await createImageBitmap(await r.blob()))}));while(shelf.size>260){const[k,p]=shelf.entries().next().value;p.close();shelf.delete(k)}};
// A filmed shot across the whole screen, with a slow push in.
const plate=(n,t,{zoom=1,x=0,y=0,last}={})=>{const p=frame(n,t,last);if(p)g.drawImage(p,W/2-W*zoom/2+x,H/2-H*zoom/2+y,W*zoom,H*zoom)};
const image=(p,x,y,h,{rot=0,sx=1,sy=1,alpha=1}={})=>{if(!p)return;const w=h*p.width/p.height;save(()=>{g.translate(x,y);g.rotate(rot);g.scale(sx,sy);g.globalAlpha*=alpha;g.drawImage(p,-w/2,-h/2,w,h)})};
const vignette=(a=.55)=>{const q=g.createRadialGradient(W/2,H/2,H*.45,W/2,H/2,H*1.15);q.addColorStop(0,'#12062b00');q.addColorStop(1,'rgba(18,6,43,'+a+')');fill(q)};
const floorShade=(a=.75,h=520)=>{const q=g.createLinearGradient(0,H-h,0,H);q.addColorStop(0,'rgba(18,13,43,0)');q.addColorStop(1,'rgba(18,13,43,'+a+')');fill(q,0,H-h,W,h)};
// ---- title letters: thick outline, purple side, lit face ----
const glyphs=new Map(),LOOK={w:['#ffffff','#d9d3f5'],g:['#ffe27a','#f58a12'],c:['#ffb08f','#d0603c'],k:['#3a2a78','#1d1147']};
const glyph=(ch,size,look)=>{const key=ch+size+look;let q=glyphs.get(key);if(q)return q;const f='900 '+size+'px Big',pad=size*.28;g.font=f;const w=g.measureText(ch).width*(ch===' '?1.4:1),depth=size*.105;
 const make=fn=>on(canvas(w+pad*2,size*1.25+pad*2+depth),()=>{g.font=f;g.textBaseline='alphabetic';g.lineJoin='round';g.translate(pad,pad+size*.92);fn()});
 q={w,pad,size,out:make(()=>{g.strokeStyle=g.fillStyle=INK;g.lineWidth=size*.15;for(let i=0;i<=4;i++){g.strokeText(ch,0,depth*i/4);}g.fillText(ch,0,0)}),
  face:make(()=>{for(let i=12;i>=0;i--){g.fillStyle=i>5?DEEP:VIO;g.fillText(ch,0,depth*i/12)}const m=g.createLinearGradient(0,-size*.74,0,0);m.addColorStop(0,LOOK[look][0]);m.addColorStop(1,LOOK[look][1]);g.fillStyle=m;g.fillText(ch,0,0)})};glyphs.set(key,q);return q};
const widthOf=(s,size,gap=0)=>{let w=0;for(const c of s)w+=glyph(c,size,'w').w+gap;return w};
// A title. each(i) gives the letter's own {x,y,rot,s,a}: that is where the animation lives.
const title=(s,x,y,size,{look='w',align='c',gap=size*.02,each=()=>({}),skew=-.1,rot=0,scale=1,split=-1,look2='g'}={})=>{const total=widthOf(s,size,gap);save(()=>{g.translate(x,y);g.rotate(rot);g.scale(scale,scale);g.transform(1,0,skew,1,0,0);let px=align==='c'?-total/2:align==='r'?-total:0;const L=[...s].map((c,i)=>{const q=glyph(c,size,split>=0&&i>=split?look2:look),e=each(i),o={q,e,x:px};px+=q.w+gap;return o});
 for(const k of['out','face'])for(const{q,e,x}of L){const S=e.s??1;if(S<=.001||e.a===0)continue;save(()=>{g.globalAlpha*=e.a??1;g.translate(x+q.w/2+(e.x||0),-size*.36+(e.y||0));g.rotate(e.rot||0);g.scale(S*(e.sx||1),S*(e.sy||1));g.drawImage(q[k],-q.w/2-q.pad,size*.36-q.pad-size*.92)})}})};
// Letters that drop in one after another with a squash.
const drop=(t,a,step=.035,from=-260)=>i=>{const k=(t-a-i*step)/.42;if(k<=0)return{a:0};const y=k<.42?from*(1-(k/.42)**2):0,q=k>=.42?Math.exp(-7*(k-.42))*sin((k-.42)*20)*.3:-.12;return{y:y+q*30,sy:1-q,sx:1+q*.7}};
const pop=(t,a,step=.03)=>i=>{const k=cl((t-a-i*step)/.4);return{s:E.back(k),rot:(1-E.out(k))*.6*(i%2?1:-1)}};
const words=(s,x,y,size,c='#fff',{align='left',font='800 '+size+'px Txt',a=1}={})=>{g.font=font;g.textAlign=align;g.textBaseline='alphabetic';g.fillStyle=c;const was=g.globalAlpha;g.globalAlpha*=a;g.fillText(s,x,y);g.globalAlpha=was};
const mono=(s,x,y,size,c)=>words(s,x,y,size,c,{font:'700 '+size+'px "JetBrains Mono"'});
// A slanted strip with a line of text, wiped open from its left edge.
const tag=(s,x,y,size,t,a,{bg=INK,ink='#fff',align='left',out=1e9}={})=>{const k=at(t,a,.32,'expo')*(1-at(t,out,.2,'in'));if(k<=0)return;g.font='800 '+size+'px Txt';const w=g.measureText(s).width+size*1.3,h=size*1.62,x0=align==='c'?x-w/2:align==='r'?x-w:x;save(()=>{g.beginPath();g.moveTo(x0+h*.16,y);g.lineTo(x0+w*k+h*.16,y);g.lineTo(x0+w*k,y+h);g.lineTo(x0,y+h);g.closePath();g.fillStyle=bg;g.fill();g.clip();words(s,x0+size*.68-(1-k)*60,y+h*.7,size,ink)})};
// ---- the logo in pieces ----
const Logo={
 async load(){const d=this.d=await(await fetch('logo.json')).json();this.sw=d.swirl.map(([p,c])=>[new Path2D(p),c]);this.pl=d.pick.line.map(p=>new Path2D(p));this.pf=d.pick.fill.map(([p,c])=>[new Path2D(p),c]);
  const A={face:new Path2D(d.A.face),side:new Path2D(d.A.side),snow:new Path2D(d.A.snow)};
  this.L=d.letters.map((l,i)=>{const p=new Path2D(l.d),[x0,y0,x1,y1]=l.b,pad=34,w=x1-x0+pad*2,h=y1-y0+pad*2+44,row=i<6?0:1,k=1.5,mk=f=>on(canvas(w*k,h*k),()=>{g.scale(k,k);g.translate(pad-x0,pad-y0);f()});
   return{x0,y0,x1,y1,cx:(x0+x1)/2,cy:(y0+y1)/2,w,h,pad,row,out:mk(()=>{g.lineJoin='round';g.lineWidth=58;g.strokeStyle=g.fillStyle=INK;for(let j=0;j<=40;j+=8)save(()=>{g.translate(0,j);g.stroke(p);g.fill(p)})}),
    face:mk(()=>{for(let j=13;j>=0;j--)save(()=>{g.translate(0,j*3.08);g.fillStyle=j>5?DEEP:VIO;g.fill(p)});const m=g.createLinearGradient(0,y0,0,y1),c=i===2?['#b79bff','#6a35ea']:row?['#ffe27a','#f58a12']:['#ffffff','#d9d3f5'];m.addColorStop(0,c[0]);if(row)m.addColorStop(.55,'#ffc02e');m.addColorStop(1,c[1]);g.fillStyle=m;g.fill(p);
     if(i===2){save(()=>{g.globalAlpha=.55;g.fillStyle=DEEP;g.fill(A.side)});g.fillStyle='#fff';g.fill(A.snow)}else save(()=>{g.clip(p);g.globalAlpha=row?.38:.75;poly(row?[[105,654],[1451,654],[1451,836],[105,886]]:[[110,380],[1557,380],[1557,486],[110,532]],'#fff')})})}})},
 letter(l,k){g.drawImage(l[k],-(l.w)/2,-(l.y1-l.y0)/2-l.pad,l.w,l.h)},
 // ring: 0..1 how far the storm ring has spun in; pick: 0..1 the pickaxe swing; each(i): a letter's own movement
 draw(x,y,s,{ring=1,spin=0,pick=1,each=()=>({})}={}){save(()=>{g.translate(x,y);g.scale(s,s);g.translate(-800,-690);
  if(ring>0)this.sw.forEach(([p,c],i)=>{const k=E.out(cl(ring*1.9-i*.03));if(k>0)save(()=>{g.translate(770,725);g.rotate((1-k)*-3.4+spin*(1+i%5*.25));g.scale(.55+.45*k,.55+.45*k);g.translate(-770,-725);g.globalAlpha*=k;g.fillStyle=c;g.fill(p)})});
  if(pick>0)save(()=>{g.translate(480,1190);g.rotate((1-pick)*-2.3);g.translate(-480,-1190);g.translate(1262,225);g.rotate(39*Math.PI/180);g.lineJoin='round';g.lineWidth=52;g.strokeStyle=g.fillStyle=INK;for(const p of this.pl){g.stroke(p);g.fill(p)}for(const[p,c]of this.pf){g.fillStyle=c;g.fill(p)}});
  g.translate(800,700);g.rotate(-5*Math.PI/180);g.translate(-800,-700);
  const L=this.L.map((l,i)=>[l,each(i)]);for(const k of['out','face'])for(const[l,e]of L){if(e.a===0||e.s===0)continue;save(()=>{g.translate(l.cx+(e.x||0),l.cy+(e.y||0));g.rotate(e.rot||0);g.scale((e.s??1)*(e.sx||1),(e.s??1)*(e.sy||1));this.letter(l,k)})}})}};
// ---- Clawd: eighteen squares across, each twice as tall as it is wide, just as in the terminal ----
// x,y is where he stands; u the width of one square.
const clawd=(x,y,u,{walk=0,go=0,squash=0,blink=0,look=0,lookY=0,armL=0,armR=0,lean=0,hop=0,mood='',flip=1,rot=0,tone=CLAY,shadow=.35,hold}={})=>{const dark='#a9503a';
 if(shadow)save(()=>{g.globalAlpha*=shadow*cl(1-hop/(u*30));g.fillStyle='#07041a';g.beginPath();g.ellipse(x,y+u*.2,u*8*(1+squash*.4)*cl(1-hop/(u*60)),u*1.1,0,0,TAU);g.fill()});
 save(()=>{g.translate(x,y-hop);if(rot){g.translate(0,-u*5);g.rotate(rot);g.translate(0,u*5)}g.scale(flip*(1+squash*.55),1-squash);
  [-4.5,-2.5,2.5,4.5].forEach((lx,i)=>{const a=walk+(i%2?Math.PI:0),up=max(0,sin(a))*u*1.3*go,dx=cos(a)*u*1.1*go;g.fillStyle=i%2?dark:tone;g.fillRect(lx*u-u/2+dx,-2.3*u-up,u,2.3*u)});
  const b=abs(sin(walk))*u*.55*go;g.translate(0,-b-2*u);g.transform(1,0,-lean,1,0,0);
  // arms swing from the shoulder
  for(const s of[-1,1])save(()=>{g.translate(s*6*u,-3*u);g.rotate(-(s<0?-armL:armR)*1);g.fillStyle=tone;g.fillRect(s<0?-2*u:0,-u,2*u,2*u);if(hold&&s>0){g.translate(2*u,0);hold()}});
  g.fillStyle=tone;g.fillRect(-6*u,-8*u,12*u,8*u);g.fillStyle='#ffffff22';g.fillRect(-6*u,-8*u,12*u,u*.5);g.fillStyle='#7a2f1c33';g.fillRect(-6*u,-u*.8,12*u,u*.8);
  for(const s of[-1,1]){const ex=(s*3.5+look)*u,ey=(-5+lookY)*u;g.fillStyle='#1c100c';if(mood==='happy'){g.lineWidth=u*.62;g.strokeStyle='#1c100c';g.lineJoin='miter';g.beginPath();g.moveTo(ex-u*.95,ey+u*.6);g.lineTo(ex,ey-u*.7);g.lineTo(ex+u*.95,ey+u*.6);g.stroke()}else if(mood==='dizzy'){g.lineWidth=u*.5;g.strokeStyle='#1c100c';g.beginPath();g.moveTo(ex-u*.8,ey-u*.8);g.lineTo(ex+u*.8,ey+u*.8);g.moveTo(ex+u*.8,ey-u*.8);g.lineTo(ex-u*.8,ey+u*.8);g.stroke()}else{const h=2*u*(1-.88*blink);g.fillRect(ex-u/2,ey-h/2,u,h)}}})};
const blinks=t=>[1.7,1.95,4.3,7.1,7.35,9.6].some(b=>{const k=(t%10)-b;return k>0&&k<.1})?1:0;
const drops=(x,y,u,t,n=3)=>{for(let i=0;i<n;i++){const k=(t*1.9+i/n)%1;save(()=>{g.globalAlpha*=1-k;g.fillStyle='#8fd8ff';g.beginPath();g.ellipse(x-(i-1)*u*2.4-k*u*6,y-sin(k*Math.PI)*u*3+k*u*2,u*.42,u*.75,.7,0,TAU);g.fill()})}};
// ---- shapes that move the film along ----
const rays=(x,y,n,t,c)=>{g.fillStyle=c;for(let i=0;i<n;i++){const a=i/n*TAU+t,b=a+TAU/n/2;g.beginPath();g.moveTo(x,y);g.lineTo(x+cos(a)*2400,y+sin(a)*2400);g.lineTo(x+cos(b)*2400,y+sin(b)*2400);g.fill()}};
const shock=(x,y,t,a,c='#fff',r=900,w=60)=>{const k=cl((t-a)/.5);if(t<a||k>=1)return;save(()=>{g.globalAlpha*=1-k;g.strokeStyle=c;g.lineWidth=w*(1-k)+1;g.beginPath();g.arc(x,y,r*E.out(k),0,TAU);g.stroke()})};
const bits=(x,y,t,a,n,cols,seed=1,power=900,size=26)=>{const k=t-a;if(k<0||k>1.3)return;for(let i=0;i<n;i++){const an=rnd(i+seed)*TAU,v=power*(.35+rnd(i*3+seed)),px=x+cos(an)*v*k,py=y+sin(an)*v*k+900*k*k,s=size*(.4+rnd(i*7+seed))*(1-k/1.3);save(()=>{g.translate(px,py);g.rotate(k*9*(rnd(i+9)-.5)*2);fill(cols[i%cols.length],-s/2,-s/2,s,s)})}};
const flash=(t,a,d=.22,c='#fff')=>{const k=pulse(t,a,d);if(k>0)save(()=>{g.globalAlpha=k*k;fill(c)})};
// Three slanted bands sweep across; the cut is hidden at the middle of the sweep, at time a.
const sweep=(t,a,cols=[VIO,GOLD,INK],dir=1)=>{const T=.62;if(t<a-T/2||t>a+T/2+.1)return;cols.forEach((c,i)=>{const k=(t-a+T/2-i*.045)/T,x=lerp(-W*1.85,W*1.35,E.io(cl(k)));save(()=>{if(dir<0){g.translate(W,0);g.scale(-1,1)}poly([[x+300,-10],[x+W*1.32+300,-10],[x+W*1.32,H+10],[x,H+10]],c)})})};
