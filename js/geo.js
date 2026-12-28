'use strict';
// A tiny modelling kit. Shapes are plain triangle arrays with vertex colours, grouped by surface type.
const HEX=new Map(),hex=c=>{let v=HEX.get(c);if(!v){const s=typeof c==='string'?c:'#'+c.toString(16).padStart(6,'0'),n=parseInt(s.slice(1),16);v=[(n>>16)/255,((n>>8)&255)/255,(n&255)/255];if(HEX.size>4000)HEX.clear();HEX.set(c,v)}return v};
const shade=(c,k)=>{const[r,g,b]=hex(c),f=v=>Math.round(clamp(v*k,0,1)*255).toString(16).padStart(2,'0');return'#'+f(r)+f(g)+f(b)};
const jit=(a,b,c)=>{const s=Math.sin(a*127.1+b*311.7+c*74.7)*43758.5453;return s-Math.floor(s)-.5};
class Geo{
 // Potato mode: every shape is built from as few triangles as will still read.
 static lo=false;
 constructor(){this.g={}}
 bucket(s){return this.g[s]||(this.g[s]={p:[],n:[],c:[],u:[]})}
 tri(s,col,a,b,c,na,nb,nc){const B=this.bucket(s),x1=b[0]-a[0],y1=b[1]-a[1],z1=b[2]-a[2],x2=c[0]-a[0],y2=c[1]-a[1],z2=c[2]-a[2];let fx=y1*z2-z1*y2,fy=z1*x2-x1*z2,fz=x1*y2-y1*x2;const l=Math.hypot(fx,fy,fz);if(l<1e-10)return;fx/=l;fy/=l;fz/=l;
  const ax=Math.abs(fx),ay=Math.abs(fy),az=Math.abs(fz),rgb=hex(col),side=ay>=ax&&ay>=az?0:ax>=az?1:2,P=B.p,N=B.n,C=B.c,U=B.u;
  for(let i=0;i<3;i++){const v=i?i<2?b:c:a,n=i?i<2?nb:nc:na;P.push(v[0],v[1],v[2]);if(n)N.push(n[0],n[1],n[2]);else N.push(fx,fy,fz);C.push(rgb[0],rgb[1],rgb[2]);if(side===0)U.push(v[0]*.5,v[2]*.5);else if(side===1)U.push(v[2]*.5,v[1]*.5);else U.push(v[0]*.5,v[1]*.5)}}
 quad(s,col,a,b,c,d,n){this.tri(s,col,a,b,c,n&&n[0],n&&n[1],n&&n[2]);this.tri(s,col,a,c,d,n&&n[0],n&&n[2],n&&n[3])}
 box(s,col,x,y,z,w,h,d,rot){return this.rbox(s,col,x,y,z,w,h,d,0,rot)}
 rbox(s,col,x,y,z,w,h,d,r,rot){if(Geo.lo)r=0;r=Math.min(r??Math.min(w,h,d)*.18,w/2,h/2,d/2);const half=[w/2,h/2,d/2],place=this.placer(x,y,z,rot);
  const axis=i=>{const a=half[i]-r;return r>1e-4?[-half[i],-a,a,half[i]]:[-half[i],half[i]]};
  const vert=q=>{const core=q.map((v,i)=>clamp(v,-(half[i]-r),half[i]-r)),dv=q.map((v,i)=>v-core[i]),l=Math.hypot(...dv);const n=l>1e-6?dv.map(v=>v/l):null;return{p:n?core.map((v,i)=>v+n[i]*r):q,n}};
  for(let f=0;f<6;f++){const k=f>>1,sign=f&1?1:-1,u=(k+1)%3,v=(k+2)%3,U=axis(u),V=axis(v);
   for(let i=0;i<U.length-1;i++)for(let j=0;j<V.length-1;j++){const pts=[[U[i],V[j]],[U[i+1],V[j]],[U[i+1],V[j+1]],[U[i],V[j+1]]].map(([a,b])=>{const q=[0,0,0];q[k]=sign*half[k];q[u]=a;q[v]=b;const o=vert(q),fn=[0,0,0];fn[k]=sign;return{p:place.p(o.p),n:place.n(o.n||fn)}});
    const o=sign>0?pts:[pts[0],pts[3],pts[2],pts[1]];this.tri(s,col,o[0].p,o[1].p,o[2].p,o[0].n,o[1].n,o[2].n);this.tri(s,col,o[0].p,o[2].p,o[3].p,o[0].n,o[2].n,o[3].n)}}
  return this}
 placer(x,y,z,rot){const[rx,ry,rz]=rot||[0,0,0],cx=Math.cos(rx),sx=Math.sin(rx),cy=Math.cos(ry),sy=Math.sin(ry),cz=Math.cos(rz),sz=Math.sin(rz);
  const turn=([a,b,c])=>{let t;t=b*cx-c*sx;c=b*sx+c*cx;b=t;t=a*cy+c*sy;c=-a*sy+c*cy;a=t;t=a*cz-b*sz;b=a*sz+b*cz;a=t;return[a,b,c]};
  return{p:v=>{const r=turn(v);return[r[0]+x,r[1]+y,r[2]+z]},n:turn}}
 // Extra rings on a smooth curve through the ones given.
 smoothRings(rings,sub){const out=[],at=i=>rings[Math.max(0,Math.min(rings.length-1,i))];for(let j=0;j<rings.length-1;j++)for(let k=0;k<sub;k++){const t=k/sub,a=at(j-1),b=at(j),c=at(j+1),d=at(j+2);
   out.push([0,1,2,3,4].map(n=>{const p0=a[n]||0,p1=b[n]||0,p2=c[n]||0,p3=d[n]||0;if(n===0)return p1+(p2-p1)*t;const v=.5*(2*p1+(p2-p0)*t+(2*p0-5*p1+4*p2-p3)*t*t+(3*p1-p0-3*p2+p3)*t*t*t);return n<3?Math.max(.001,v):v}))}out.push(rings[rings.length-1]);return out}
 // Smooth skin through elliptical rings [y, rx, rz, offsetX, offsetZ]. o.sub adds in-between rings, o.folds [depth, per metre, phase] creases cloth.
 loft(s,col,rings,o={}){if(Geo.lo){o={...o,seg:Math.max(5,Math.round((o.seg||10)*.35)),sub:1,folds:null};if(rings.length>4)rings=rings.filter((r,i)=>i%2===0||i===rings.length-1)}if(o.sub>1)rings=this.smoothRings(rings,o.sub);const fold=(y,a,j,n)=>{const f=o.folds;if(!f||j===0||j===n-1)return 1;return 1+f[0]*Math.sin(y*f[1]+a*2+1.6*Math.sin(a*3+f[2])+f[2])*(.55+.45*Math.sin(a+y*f[1]*.37+f[2]*2))};const seg=o.seg||10,sq=o.sq||2,place=this.placer(o.x||0,o.y||0,o.z||0,o.rot),rows=rings.map(([y,rx,rz,ox=0,oz=0],j)=>{const row=[];for(let i=0;i<seg;i++){const a=i/seg*Math.PI*2,c=Math.cos(a),n=Math.sin(a),e=2/sq,px=Math.sign(c)*Math.pow(Math.abs(c),e),pz=Math.sign(n)*Math.pow(Math.abs(n),e),k=(o.rough?1+jit(i,j,o.rough[1]||0)*o.rough[0]:1)*fold(y,a,j,rings.length);row.push([ox+px*rx*k,y,oz+pz*rz*k])}return row});
  const nor=(j,i)=>{const row=rows[j],a=row[(i+1)%seg],b=row[(i+seg-1)%seg],up=rows[Math.min(j+1,rows.length-1)][i],dn=rows[Math.max(j-1,0)][i];const t=[a[0]-b[0],a[1]-b[1],a[2]-b[2]],v=[up[0]-dn[0],up[1]-dn[1],up[2]-dn[2]];const n=[v[1]*t[2]-v[2]*t[1],v[2]*t[0]-v[0]*t[2],v[0]*t[1]-v[1]*t[0]],l=Math.hypot(...n)||1;return n.map(q=>q/l)};
  for(let j=0;j<rows.length-1;j++)for(let i=0;i<seg;i++){const k=(i+1)%seg,P=(a,b)=>place.p(rows[a][b]),N=(a,b)=>o.flat?null:place.n(nor(a,b));
   this.tri(s,col,P(j,i),P(j+1,i),P(j+1,k),N(j,i),N(j+1,i),N(j+1,k));this.tri(s,col,P(j,i),P(j+1,k),P(j,k),N(j,i),N(j+1,k),N(j,k))}
  if(o.cap!==false)for(const[j,up]of[[0,false],[rows.length-1,true]]){const r=rings[j],mid=place.p([r[3]||0,r[0],r[4]||0]);for(let i=0;i<seg;i++){const a=place.p(rows[j][i]),b=place.p(rows[j][(i+1)%seg]);if(up)this.tri(s,col,mid,b,a);else this.tri(s,col,mid,a,b)}}
  return this}
 rod(s,col,a,b,r0,r1,seg=8){if(Geo.lo)seg=Math.min(seg,4);const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=Math.hypot(...d)||1e-5,u=d.map(v=>v/l),ref=Math.abs(u[1])<.95?[0,1,0]:[1,0,0];
  let s1=[u[1]*ref[2]-u[2]*ref[1],u[2]*ref[0]-u[0]*ref[2],u[0]*ref[1]-u[1]*ref[0]];const sl=Math.hypot(...s1);s1=s1.map(v=>v/sl);const s2=[u[1]*s1[2]-u[2]*s1[1],u[2]*s1[0]-u[0]*s1[2],u[0]*s1[1]-u[1]*s1[0]];
  const ring=(c,r,i)=>{const t=i/seg*Math.PI*2,n=s1.map((v,k)=>v*Math.cos(t)+s2[k]*Math.sin(t));return{p:c.map((v,k)=>v+n[k]*r),n}};
  for(let i=0;i<seg;i++){const A=ring(a,r0,i),B=ring(a,r0,i+1),C=ring(b,r1,i+1),D=ring(b,r1,i);this.quad(s,col,A.p,B.p,C.p,D.p,[A.n,B.n,C.n,D.n]);this.tri(s,col,a,B.p,A.p);this.tri(s,col,b,D.p,C.p)}
  return this}
 ball(s,col,x,y,z,rx,ry,rz,o={}){if(Geo.lo)o={...o,rows:3,seg:6};const rows=o.rows||6,rings=[];for(let j=0;j<=rows;j++){const t=-Math.PI/2+Math.PI*j/rows,c=Math.max(.02,Math.cos(t));rings.push([Math.sin(t)*ry,c*rx,c*rz])}return this.loft(s,col,rings,{...o,x,y,z,cap:false})}
 // Side-view outline [z,y] given a thickness along x.
 prism(s,col,pts,thick,x=0,bevel=.008){const h=thick/2;let area=0;for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[(i+1)%pts.length];area+=a[0]*b[1]-b[0]*a[1]}const poly=area<0?[...pts].reverse():pts;
  const mid=poly.reduce((m,p)=>[m[0]+p[0]/poly.length,m[1]+p[1]/poly.length],[0,0]),inset=poly.map(([z,y])=>{const dz=mid[0]-z,dy=mid[1]-y,l=Math.hypot(dz,dy)||1,k=Math.min(bevel,l*.3)/l;return[z+dz*k,y+dy*k]});
  const idx=poly.map((_,i)=>i),tris=[],inside=(p,a,b,c)=>{const f=(u,v)=>(v[0]-u[0])*(p[1]-u[1])-(v[1]-u[1])*(p[0]-u[0]);return f(a,b)>0&&f(b,c)>0&&f(c,a)>0};
  let guard=200;while(idx.length>3&&guard--){let done=false;for(let i=0;i<idx.length;i++){const a=idx[(i+idx.length-1)%idx.length],b=idx[i],c=idx[(i+1)%idx.length],A=poly[a],B=poly[b],C=poly[c];if((B[0]-A[0])*(C[1]-A[1])-(B[1]-A[1])*(C[0]-A[0])<=0)continue;if(idx.some(k=>k!==a&&k!==b&&k!==c&&inside(poly[k],A,B,C)))continue;tris.push([a,b,c]);idx.splice(i,1);done=true;break}if(!done)break}
  if(idx.length===3)tris.push(idx.slice());
  const L=i=>[x-h,inset[i][1],inset[i][0]],Rg=i=>[x+h,inset[i][1],inset[i][0]],l2=i=>[x-h+bevel,poly[i][1],poly[i][0]],r2=i=>[x+h-bevel,poly[i][1],poly[i][0]];
  for(const[a,b,c]of tris){this.tri(s,col,Rg(a),Rg(c),Rg(b));this.tri(s,col,L(a),L(b),L(c))}
  for(let i=0;i<poly.length;i++){const k=(i+1)%poly.length;this.quad(s,col,Rg(i),Rg(k),r2(k),r2(i));this.quad(s,col,r2(i),r2(k),l2(k),l2(i));this.quad(s,col,l2(i),l2(k),L(k),L(i))}
  return this}
 get tris(){return Object.values(this.g).reduce((n,b)=>n+b.p.length/9,0)}
}
