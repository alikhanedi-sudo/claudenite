'use strict';
// A tiny modelling kit. Shapes are plain triangle arrays with vertex colours, grouped by surface type.
// DYE: colours to exchange while a skin is built in another style (styles.js)
let DYE=null;
const HEX=new Map(),hex=c=>{if(DYE)c=DYE[c]||c;let v=HEX.get(c);if(!v){const s=typeof c==='string'?c:'#'+c.toString(16).padStart(6,'0'),n=parseInt(s.slice(1),16);v=[(n>>16)/255,((n>>8)&255)/255,(n&255)/255];if(HEX.size>4000)HEX.clear();HEX.set(c,v)}return v};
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
 // Side-view outline [z,y] given a thickness along x. The bevel is the same width all the way round and shades softly from the side into the rim
 // (weighted normals), and gentle bends in the outline (under about 40 degrees) shade as one curve. Real corners stay crisp.
 prism(s,col,pts,thick,x=0,bevel=.008){const h=thick/2;let area=0;for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[(i+1)%pts.length];area+=a[0]*b[1]-b[0]*a[1]}const poly=area<0?[...pts].reverse():pts,n=poly.length;bevel=Math.min(bevel,h);
  const idx=poly.map((_,i)=>i),tris=[],turn=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]),inside=(p,a,b,c)=>turn(a,b,p)>0&&turn(b,c,p)>0&&turn(c,a,p)>0;
  let guard=400;while(idx.length>3&&guard--){let done=false;for(let i=0;i<idx.length;i++){const a=idx[(i+idx.length-1)%idx.length],b=idx[i],c=idx[(i+1)%idx.length],A=poly[a],B=poly[b],C=poly[c];if(turn(A,B,C)<=0)continue;if(idx.some(k=>k!==a&&k!==b&&k!==c&&inside(poly[k],A,B,C)))continue;tris.push([a,b,c]);idx.splice(i,1);done=true;break}if(!done)break}
  if(idx.length===3)tris.push(idx.slice());
  // outward direction and length of each edge, then how far each corner moves in
  const edge=poly.map((a,i)=>{const b=poly[(i+1)%n],z=b[0]-a[0],y=b[1]-a[1],l=Math.hypot(z,y)||1;return[y/l,-z/l,l]}),move=poly.map((_,i)=>{const a=edge[(i+n-1)%n],b=edge[i],k=Math.min(bevel,a[2]*.45,b[2]*.45)/Math.max(.3,1+a[0]*b[0]+a[1]*b[1]);return[-(a[0]+b[0])*k,-(a[1]+b[1])*k]});
  let inset;for(let t=0;t<8;t++){inset=poly.map((p,i)=>[p[0]+move[i][0],p[1]+move[i][1]]);let bad=false;for(const T of tris)if(turn(...T.map(i=>inset[i]))<=turn(...T.map(i=>poly[i]))*.02){bad=true;for(const i of T){move[i][0]*=.6;move[i][1]*=.6}}if(!bad)break}
  const at=(i,q,r)=>[x+q,r[i][1],r[i][0]],rim=(i,e)=>{const a=edge[(e?i:i+n-1)%n],b=edge[(e?i+n-1:i)%n];if(a[0]*b[0]+a[1]*b[1]<.76)return[0,a[1],a[0]];const z=a[0]*a[2]+b[0]*b[2],y=a[1]*a[2]+b[1]*b[2],l=Math.hypot(z,y)||1;return[0,y/l,z/l]};
  for(const[a,b,c]of tris){this.tri(s,col,at(a,h,inset),at(c,h,inset),at(b,h,inset));this.tri(s,col,at(a,-h,inset),at(b,-h,inset),at(c,-h,inset))}
  const from=this.bucket(s).c.length;if(bevel>1e-5)for(const e of[1,-1])for(let i=0;i<n;i++){const k=(i+1)%n,A=at(i,h*e,inset),B=at(k,h*e,inset),C=at(k,(h-bevel)*e,poly),D=at(i,(h-bevel)*e,poly),F=[e,0,0],p=rim(i,1),q=rim(k,0);if(e>0)this.quad(s,col,A,B,C,D,[F,F,q,p]);else this.quad(s,col,D,C,B,A,[p,q,F,F])}
  this.edges=[from,this.bucket(s).c.length]; // where the bevels are, for whoever wants to wear them
  for(let i=0;i<n;i++){const k=(i+1)%n,p=rim(i,1),q=rim(k,0);this.quad(s,col,at(i,h-bevel,poly),at(k,h-bevel,poly),at(k,bevel-h,poly),at(i,bevel-h,poly),[p,q,q,p])}
  return this}
 // Extra points on a smooth curve through the ones given; closed joins the end to the start.
 static curve(p,n=5,closed){const m=p.length,at=i=>closed?p[(i+m)%m]:p[clamp(i,0,m-1)],out=[];if(Geo.lo||Geo.mid)n=Math.min(n,2);for(let i=0;i<(closed?m:m-1);i++){const o=at(i-1),a=at(i),c=at(i+1),d=at(i+2);for(let k=0;k<n;k++){const t=k/n;out.push(a.map((v,j)=>.5*(2*v+(c[j]-o[j])*t+(2*o[j]-5*v+4*c[j]-d[j])*t*t+(3*v-o[j]-3*c[j]+d[j])*t*t*t)))}}if(!closed)out.push(p[m-1]);return out}
 // One forged piece of metal: lines of [z, y, half thickness] running side by side, joined into a single skin on both faces, round the rims and at the ends.
 // It is smooth along the lines. Across them each strip is a ground face with a crisp ridge, or one flowing surface with o.soft.
 // o.n adds points along the lines; o.tone(strip, t) colours it.
 forge(s,col,lines,o={}){const L=lines.map(l=>Geo.curve(l,o.n||4)),R=L.length,N=L[0].length,x=o.x||0,skin=(rows,want,c)=>{const r=rows.length,m=rows[0].length,j=(r-1)>>1,i=(m-1)>>1,P=rows[j],Q=rows[j+1],u=[0,1,2].map(q=>P[i+1][q]-P[i][q]+Q[i+1][q]-Q[i][q]),v=[0,1,2].map(q=>Q[i][q]-P[i][q]+Q[i+1][q]-P[i+1][q]),k=(u[1]*v[2]-u[2]*v[1])*want[0]+(u[2]*v[0]-u[0]*v[2])*want[1]+(u[0]*v[1]-u[1]*v[0])*want[2],at=k<0?(a,b)=>rows[a][m-1-b]:(a,b)=>rows[a][b];this.sheet(s,c||col,r,m,at,o.tone&&!c?{tone:(a,b)=>o.tone(want[0]?a:0,(k<0?m-1-b:b)/(m-1),a)}:{})};
  const pt=(p,e)=>[x+e*p[2],p[1],p[0]];for(const e of[1,-1]){const F=L.map(l=>l.map(p=>pt(p,e)));if(o.soft)skin(F,[e,0,0]);else for(let j=0;j<R-1;j++){const tone=o.tone;if(tone)skin([F[j],F[j+1]],[e,0,0],tone(j,0));else skin([F[j],F[j+1]],[e,0,0])}}
  const out=(a,b)=>{const y=a[1]-b[1],z=a[0]-b[0];return[0,y,z]};for(const[a,b]of[[0,1],[R-1,R-2]])if(L[a].some(p=>p[2]>.0012))skin([L[a].map(p=>pt(p,1)),L[a].map(p=>pt(p,-1))],out(L[a][N>>1],L[b][N>>1]),o.rim||col);
  for(const[a,b]of[[0,1],[N-1,N-2]])if(L.some(l=>l[a][2]>.0012))skin([L.map(l=>pt(l[a],1)),L.map(l=>pt(l[a],-1))],out(L[R>>1][a],L[R>>1][b]),o.rim||col);return this}
 get tris(){return Object.values(this.g).reduce((n,b)=>n+b.p.length/9,0)}
}
