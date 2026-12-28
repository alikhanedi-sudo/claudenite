'use strict';
// Item icons drawn from the same 3D models you hold, with a small software renderer so they look alike on every device.
const Icons={
 SIZE:160,
 draw(id,accent){
  const low=Geo.lo;Geo.lo=false;const w=Models.weapon(id,accent);Geo.lo=low;
  // Long items lie on the diagonal so they fill a square slot.
  const gun=!!WEAPONS[id]?.mag,turns=gun?[[1,Math.PI/2-.35],[2,.5],[0,.12]]:id.startsWith('pickaxe')?[[1,Math.PI/2],[2,.85]]:[[1,-.5],[0,.35]];
  const spin=(x,y,z)=>{for(const[axis,a]of turns){const c=Math.cos(a),s=Math.sin(a);if(axis===0){const t=y*c-z*s;z=y*s+z*c;y=t}else if(axis===1){const t=x*c+z*s;z=-x*s+z*c;x=t}else{const t=x*c-y*s;y=x*s+y*c;x=t}}return[x,y,z]};
  // The turn as one matrix, then every corner in one flat list: position, normal, colour.
  const X=spin(1,0,0),Y=spin(0,1,0),Z=spin(0,0,1),parts=[w.body,w.mag,...(w.act?[w.act]:[]),...(w.spin?[w.spin]:[])].flatMap(g=>Object.entries(g.g)).sort((a,b)=>(a[0]==='shell')-(b[0]==='shell')),shell=parts.reduce((n,[k,B])=>n+(k==='shell'?0:B.p.length*3),0),T=new Float64Array(parts.reduce((n,[,B])=>n+B.p.length*3,0)),lo=[9,9,9],hi=[-9,-9,-9];let o=0;
  for(const[,B]of parts){const col=Art.shade(B,false),p=B.p,n=B.n;for(let i=0;i<p.length;i+=3,o+=9)for(let k=0;k<3;k++){const v=T[o+k]=p[i]*X[k]+p[i+1]*Y[k]+p[i+2]*Z[k];if(v<lo[k])lo[k]=v;if(v>hi[k])hi[k]=v;T[o+3+k]=n[i]*X[k]+n[i+1]*Y[k]+n[i+2]*Z[k];T[o+6+k]=col[i+k]}}
  return this.paint(T,lo.map((v,i)=>(v+hi[i])/2),Math.max(hi[0]-lo[0],hi[1]-lo[1])/.9,null,shell)},
 // Head and shoulders of a character standing at rest, for the shop.
 bust(J){const tris=[],c=Math.cos(-.4),s=Math.sin(-.4),turn=(x,y,z)=>[x*c+z*s,y,z*c-x*s],at={hips:[0,.93,0],torso:[0,1.03,0],head:[0,1.55,0],armL:[.245,1.45,0],armR:[-.245,1.45,0],foreL:[.255,1.15,0],foreR:[-.255,1.15,0]};
  for(const[name,o]of Object.entries(at))for(const B of Object.values(J[name].g)){const col=Art.shade(B,false);for(let i=0;i<B.p.length;i+=9)tris.push([0,3,6].map(k=>({p:turn(B.p[i+k]+o[0],B.p[i+k+1]+o[1],B.p[i+k+2]+o[2]),n:turn(B.n[i+k],B.n[i+k+1],B.n[i+k+2]),c:[col[i+k],col[i+k+1],col[i+k+2]]})))}
  return this.paint(tris,[0,1.55,0],1.02)},
 // A silhouette of a fighter caught in the middle of an emote.
 dancer(J,P,colour){
  const euler=([rx,ry,rz])=>([x,y,z])=>{let c=Math.cos(rz),s=Math.sin(rz),t=x*c-y*s;y=x*s+y*c;x=t;c=Math.cos(ry);s=Math.sin(ry);t=x*c+z*s;z=z*c-x*s;x=t;c=Math.cos(rx);s=Math.sin(rx);t=y*c-z*s;z=y*s+z*c;y=t;return[x,y,z]};
  // turn a limb that hangs straight down so that it points along d
  const along=d=>([x,y,z])=>{const cx=-d[2],cz=d[0],k=-d[1],h=1/(1+k+1e-6),dot=cx*x+cz*z;return[x*k-cz*y+cx*dot*h,y*k+cz*x-cx*z,z*k+cx*y+cz*dot*h]};
  const join=(turn,off,next)=>p=>{const q=turn(p),r=[q[0]+off[0],q[1]+off[1],q[2]+off[2]];return next?next(r):r};
  const hips=join(euler(P.hips.rot),[0,P.hips.y,0]),torso=join(euler(P.torso),[0,.1,0],hips),parts=[['hips',hips],['torso',torso],['head',join(euler(P.head),[0,.52,0],torso)]],tris=[];
  for(const[s,n]of[['L',1],['R',-1]]){const leg=join(euler(P['leg'+s]),[n*.105,-.02,0],hips),a=P['arm'+s];parts.push(['leg'+s,leg],['shin'+s,join(euler(P['shin'+s]),[0,-Rig.THIGH,0],leg)],['arm'+s,join(along(a.upper),[n*Rig.SHOULDER[0],Rig.SHOULDER[1],0],torso)],['fore'+s,join(along(a.fore),a.elbow,torso)])}
  for(const[name,put]of parts)for(const B of Object.values(J[name].g))for(let i=0;i<B.p.length;i+=9)tris.push([0,3,6].map(k=>({p:put([B.p[i+k],B.p[i+k+1],B.p[i+k+2]]),n:[0,0,1],c:[1,1,1]})));
  return this.paint(tris,[0,1.2,0],2.25,colour)},
 // Draw triangles seen from the front: mid is the centre of the picture, span how much world it covers. From `shell` on they are see-through: every other dot is left out.
 paint(tris,mid,span,flat,shell=1e9){
  const S=this.SIZE*2,F=S/span,depth=new Float32Array(S*S).fill(-1e9);
  const big=document.createElement('canvas');big.width=big.height=S;const g=big.getContext('2d');if(!g||!g.createImageData)return'';const img=g.createImageData(S,S),out=img.data;
  let T=tris;if(Array.isArray(tris)){T=new Float64Array(tris.length*27);let o=0;for(const t of tris)for(const v of t){T.set(v.p,o);T.set(v.n,o+3);T.set(v.c,o+6);o+=9}}
  const H=S/2,mx=mid[0],my=mid[1];
  for(let t=0;t<T.length;t+=27){const ax=H+(T[t]-mx)*F,ay=H-(T[t+1]-my)*F,bx=H+(T[t+9]-mx)*F,by=H-(T[t+10]-my)*F,cx=H+(T[t+18]-mx)*F,cy=H-(T[t+19]-my)*F,area=(bx-ax)*(cy-ay)-(by-ay)*(cx-ax);if(area<1e-9&&area>-1e-9)continue;
   const az=T[t+2],bz=T[t+11],cz=T[t+20],x0=Math.max(0,Math.floor(Math.min(ax,bx,cx))),x1=Math.min(S-1,Math.ceil(Math.max(ax,bx,cx))),y0=Math.max(0,Math.floor(Math.min(ay,by,cy))),y1=Math.min(S-1,Math.ceil(Math.max(ay,by,cy)));
   for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){if(t>=shell&&(x+y)&1)continue;const u=((bx-x)*(cy-y)-(by-y)*(cx-x))/area;if(u<-1e-4)continue;const v=((cx-x)*(ay-y)-(cy-y)*(ax-x))/area;if(v<-1e-4)continue;const q=1-u-v;if(q<-1e-4)continue;
    const z=u*az+v*bz+q*cz,k=y*S+x;if(z<=depth[k])continue;depth[k]=z;
    const nx=u*T[t+3]+v*T[t+12]+q*T[t+21],ny=u*T[t+4]+v*T[t+13]+q*T[t+22],nz=u*T[t+5]+v*T[t+14]+q*T[t+23],len=Math.sqrt(nx*nx+ny*ny+nz*nz)||1,lit=(.66+.62*Math.max(0,(nx*-.33+ny*.67+nz*.66)/len)+.12*ny/len)*255,o=k*4;
    out[o]=Math.min(255,(u*T[t+6]+v*T[t+15]+q*T[t+24])*lit);out[o+1]=Math.min(255,(u*T[t+7]+v*T[t+16]+q*T[t+25])*lit);out[o+2]=Math.min(255,(u*T[t+8]+v*T[t+17]+q*T[t+26])*lit);out[o+3]=255}}
  g.putImageData(img,0,0);
  if(flat){g.globalCompositeOperation='source-in';g.fillStyle=flat;g.fillRect(0,0,S,S)}
  const small=document.createElement('canvas');small.width=small.height=this.SIZE;const s=small.getContext('2d');s.shadowColor='#000a';s.shadowBlur=7;s.shadowOffsetY=5;s.drawImage(big,0,0,this.SIZE,this.SIZE);
  return small.toDataURL()}
};
