'use strict';
// Clothes with real folds. A sleeve, a trouser leg and a jacket were draped over a body in Blender (dev/blender/wardrobe.py);
// Folds keeps how far each fold stands out and how deep in shadow it lies, and every outfit's own cut wears them.
const Folds={A:48,Y:72,maps:{},
 load(d){for(const k in d){const[y0,y1,mm,a,b]=d[k],u=t=>new Int8Array(Uint8Array.from(atob(t),c=>c.charCodeAt(0)).buffer);this.maps[k]={y0,y1,k:mm/127,d:u(a),t:u(b)}}},
 read(m,L,a,y){const v=(y-m.y0)/(m.y1-m.y0)*this.Y-.5,j=clamp(Math.floor(v),0,this.Y-2),f=clamp(v-j,0,1),u=((a/(Math.PI*2))%1+1)%1*this.A,i=Math.floor(u)%this.A,g=u-Math.floor(u),n=(i+1)%this.A,A=this.A;return(L[j*A+i]*(1-g)+L[j*A+n]*g)*(1-f)+(L[j*A+A+i]*(1-g)+L[j*A+A+n]*g)*f},
 out(name,a,y){const m=this.maps[name];return m?this.read(m,m.d,a,y)*m.k:0},
 tone(name,a,y){const m=this.maps[name];if(!m)return 1;const t=this.read(m,m.t,a,y)/127;return 1+(t<0?.42:.16)*t},
 at(rings,y){let a=rings[0],b=a;for(let i=1;i<rings.length;i++){a=rings[i-1];b=rings[i];if(y<=b[0])break}const k=clamp((y-a[0])/((b[0]-a[0])||1),0,1);return[1,2,3,4].map(q=>(a[q]||0)+((b[q]||0)-(a[q]||0))*k)}};
{const P=Geo.prototype,cloth=P.cloth,strap=P.strap,fine=()=>!Geo.lo&&!Geo.mid;
 P.cloth=function(s,col,rings,o={}){if(!o.drape||!fine()||!Folds.maps[o.drape[0]])return cloth.call(this,s,col,rings,o);
  const[map,off,amt,side]=o.drape,turn=a=>side<0?-a:a,big=map==='jacket',span=rings[rings.length-1][0]-rings[0][0],R=this.smoothRings(rings,clamp(Math.ceil(span/(rings.length-1)/(big?.027:.021)),1,6)),mold=o.mold,e=2/(o.sq||2.4),B=this.bucket(s),from=B.p.length;
  const seg=big?32:20;cloth.call(this,s,col,R,{...o,sub:0,folds:null,seg,mold:(a,y,q)=>{const[rx,rz]=Folds.at(R,y),t=q<0?Math.PI*2-a:a;return(mold?mold(a,y,q):1)+amt*Folds.out(map,turn(t),y+off)/Math.hypot(rx*Math.sin(t),rz*Math.cos(t))}});
  const to=Math.min(B.p.length,from+(R.length-1)*seg*18),pw=(v,r)=>Math.sign(v)*Math.pow(Math.min(1,Math.abs(v)/r),1/e);for(let i=from;i<to;i+=3){const y=B.p[i+1],[rx,rz,ox,oz]=Folds.at(R,y),k=Folds.tone(map,turn(Math.atan2(pw(B.p[i]-ox,rx),pw(B.p[i+2]-oz,rz))),y+off);for(let q=0;q<3;q++)B.c[i+q]=Math.min(1,B.c[i+q]*k)}return this};
 // Webbing, lapels and piping: a soft-edged band that curves instead of kinking from point to point.
 P.strap=function(s,col,pts,w,t=.008,mid=[0,.3,0]){if(!fine()||pts.length<3)return strap.call(this,s,col,pts,w,t,mid);const B=this.bucket(s);(B.m||(B.m=[])).push(B.p.length);
  const n=pts.length,at=i=>pts[clamp(i,0,n-1)],reach=pts.reduce((a,p,i)=>i?a+Math.hypot(p[0]-pts[i-1][0],p[1]-pts[i-1][1],p[2]-pts[i-1][2]):0,0)/(n-1),sub=reach<.045?1:w<.013?2:reach<.075?2:3,L=[];for(let j=0;j<n-1;j++)for(let k=0;k<sub;k++){const u=k/sub,a=at(j-1),b=at(j),c=at(j+1),d=at(j+2);L.push([0,1,2].map(q=>.5*(2*b[q]+(c[q]-a[q])*u+(2*a[q]-5*b[q]+4*c[q]-d[q])*u*u+(3*b[q]-a[q]-3*c[q]+d[q])*u*u*u)))}L.push(pts[n-1]);
  const U=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l)},X=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],m=L.length,b=Math.min(t*.55,w*.2),F=L.map((p,i)=>{const q=L[Math.min(i+1,m-1)],r=L[Math.max(0,i-1)],d=U(q.map((v,e)=>v-r[e]));let o=p.map((v,e)=>v-mid[e]);const k=o[0]*d[0]+o[1]*d[1]+o[2]*d[2];o=U(o.map((v,e)=>v-d[e]*k));return[d,o]});
  // the way it faces changes gently along its length
  for(let z=0;z<2;z++){const O=F.map(f=>f[1]);F.forEach((f,i)=>{const a=O[Math.max(0,i-1)],c=O[Math.min(m-1,i+1)];f[1]=U(f[1].map((v,e)=>v*2+a[e]+c[e]))})}
  const S=L.map((p,i)=>{const[d,o]=F[i],x=U(X(d,o)),v=(a,h)=>p.map((q,e)=>q+x[e]*a+o[e]*h),N=(a,h)=>U(x.map((q,e)=>q*a+o[e]*h));return{p:[v(w/2,-t*.5),v(w/2,t-b),v(w/2-b,t),v(-w/2+b,t),v(-w/2,t-b),v(-w/2,-t*.5)],n:[N(1,0),N(.8,.6),N(.2,1),N(-.2,1),N(-.8,.6),N(-1,0)]}}),C=[shade(col,.74),shade(col,1.08),col,shade(col,1.08),shade(col,.74)];
  for(let i=0;i<m-1;i++)for(let k=t<.003?1:0;k<(t<.003?4:5);k++){if(w<.013&&(k===1||k===3))continue;const a=S[i],c=S[i+1];this.quad(s,C[k],a.p[k],c.p[k],c.p[k+1],a.p[k+1],[a.n[k],c.n[k],c.n[k+1],a.n[k+1]])}
  const E=(q,f)=>{const z=[q.p[0],q.p[1],q.p[4],q.p[5]],y=[q.p[1],q.p[2],q.p[3],q.p[4]];if(f){this.quad(s,C[0],...z);this.quad(s,C[0],...y)}else{this.quad(s,C[0],...z.reverse());this.quad(s,C[0],...y.reverse())}};E(S[0],1);E(S[m-1],0);return this}}
