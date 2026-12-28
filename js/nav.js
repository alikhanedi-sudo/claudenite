'use strict';
// Finding a way on foot: through doors, round corners, up stairs. Routes are worked out a little at a time, so many bots can ask at once.
const Nav={
 G:.7,LIMIT:6000,jobs:[],frame:-1,
 // One step of a walk with the same rules real movement uses. Returns the new height, or null when the way is shut.
 half(x,y,z,nx,nz){let g=World.ground(nx,y,nz,.45);const h=World.height(nx,nz);if(h>y+.03&&g<=h+.01&&Feel.slope(nx,nz).s>STEEP)return null;if(h-y>Math.hypot(nx-x,nz-z)*1.5+.05&&g<=h+.01)return null;if(y-g>3.4)return null;return World.blocker(nx,g,nz,1.8,.45)?null:g},
 step(x,y,z,nx,nz){const mx=(x+nx)/2,mz=(z+nz)/2,m=this.half(x,y,z,mx,mz);return m===null?null:this.half(mx,m,mz,nx,nz)},
 // Can you simply walk straight there? Gives the height you would arrive at.
 line(x,y,z,tx,tz,max=16){const d=Math.hypot(tx-x,tz-z);if(d>max)return null;const n=Math.max(1,Math.ceil(d/.42)),dx=(tx-x)/n,dz=(tz-z)/n;for(let i=0;i<n;i++){const g=this.half(x,y,z,x+dx,z+dz);if(g===null)return null;x+=dx;z+=dz;y=g}return y},
 // near: how close counts as there. done(path) gets the corners to walk to, or the way to the closest spot it could reach.
 ask(a,to,near,done){for(const j of this.jobs)if(j.a===a){j.dead=true}const j={pull:to.y!==undefined&&Math.abs(to.y-a.y)>1.6?1:1.25,a,to:{x:to.x,y:to.y??World.height(to.x,to.z),z:to.z},near:near||1,done,heap:[],seen:new Map(),n:0,ox:a.x,oz:a.z,best:null};
  const s={i:0,j:0,x:a.x,y:a.y,z:a.z,g:0,from:null};s.h=this.guess(j,s);j.best=s;j.seen.set(this.key(0,0,s.y),s);this.push(j.heap,s.h,s);this.jobs.push(j);return j},
 key(i,j,y){return(i+200)*400+(j+200)+Math.round(y/1.3+20)*160000},
 guess(j,n){return Math.hypot(n.x-j.to.x,n.z-j.to.z)+Math.abs(n.y-j.to.y)*1.6},
 push(h,f,n){let i=h.length;h.push([f,n]);while(i){const p=(i-1)>>1;if(h[p][0]<=h[i][0])break;const t=h[p];h[p]=h[i];h[i]=t;i=p}},
 pop(h){const top=h[0],last=h.pop();if(h.length){h[0]=last;let i=0;for(;;){let a=i*2+1;if(a>=h.length)break;if(a+1<h.length&&h[a+1][0]<h[a][0])a++;if(h[i][0]<=h[a][0])break;const t=h[a];h[a]=h[i];h[i]=t;i=a}}return top[1]},
 // Look at one more square of a search. True when it is finished.
 grow(j){if(!j.heap.length||j.n++>this.LIMIT)return true;const c=this.pop(j.heap);if(c.shut)return false;c.shut=true;const flat=Math.hypot(c.x-j.to.x,c.z-j.to.z);if(c.h<j.best.h)j.best=c;if(flat<j.near&&Math.abs(c.y-j.to.y)<1.3){j.best=c;j.found=true;return true}
  for(let k=0;k<4;k++){const di=k===0?1:k===1?-1:0,dj=k===2?1:k===3?-1:0,i=c.i+di,q=c.j+dj;if(i<-190||i>190||q<-190||q>190)continue;const x=j.ox+i*this.G,z=j.oz+q*this.G,y=this.step(c.x,c.y,c.z,x,z);if(y===null)continue;
   const g=c.g+this.G+Math.max(0,c.y-y-1)*2+(y<WATER-.2?1.5:0),id=this.key(i,q,y),o=j.seen.get(id);if(o&&o.g<=g)continue;const n={i,j:q,x,y,z,g,from:c};n.h=this.guess(j,n);j.seen.set(id,n);this.push(j.heap,g+n.h*j.pull,n)}
  return false},
 // Pull the string tight: skip every corner you can walk straight past.
 tidy(j){const p=[];for(let n=j.best;n;n=n.from)p.push(n);p.reverse();const out=[];let i=0;while(i<p.length-1){let k=Math.min(p.length-1,i+12);while(k>i+1){if(this.wide(p[i],p[k]))break;k--}out.push({x:p[k].x,y:p[k].y,z:p[k].z});i=k}return out},
 // A straight walk with a hand's breadth to spare on both sides.
 wide(a,b){const d=Math.hypot(b.x-a.x,b.z-a.z)||1,w=Math.abs(b.y-a.y)>.4?.3:.13,nx=-(b.z-a.z)/d*w,nz=(b.x-a.x)/d*w;for(const s of[0,1,-1]){const y=this.line(a.x+nx*s,a.y,a.z+nz*s,b.x+nx*s,b.z+nz*s,9);if(y===null||Math.abs(y-b.y)>.5)return false}return true},
 // About a millisecond a frame, shared by everyone who is waiting. Whoever is closest to you goes first.
 run(){if(!this.jobs.length)return;const t=performance.now(),me=G.me;let live=this.jobs.filter(j=>!j.dead&&j.a.alive);if(live.length>1)live.sort((a,b)=>dist(a.a,me)-dist(b.a,me));this.jobs=live;let n=0;
  while(live.length){const j=live[0];let end=false;for(let k=0;k<6&&!end;k++){end=this.grow(j);n++}if(end){live.shift();j.done(this.tidy(j),!!j.found)}if(n>=150||performance.now()-t>.9)break}}
};
