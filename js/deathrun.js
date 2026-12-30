'use strict';
// Deathrun: a floating parkour course over lava. It has its own world, rules, HUD and records, and nothing here runs in other modes.
const RUN_DIFF={easy:{n:'Easy',lo:0,hi:.42},normal:{n:'Normal',lo:.14,hi:.72},hard:{n:'Hard',lo:.34,hi:1}};
const RUN_LAVA=-.5;                    // touching this height is death
const runTime=s=>{const m=Math.floor(s/60),r=s-m*60;return m+':'+(r<10?'0':'')+r.toFixed(2)};
// Every five levels the course enters another zone: its own floors and its own light.
const RUN_ZONES=[{n:'Steelworks',floors:['#8f98ab','#a88f6b','#6f8fa8','#a87a6b','#7f8a6b'],light:[.55,.3,1]},{n:'Frost Vault',floors:['#a9c4d8','#86a7c4','#c4d5e0','#7fb0bd','#98a6c8'],light:[.2,.75,1]},{n:'Toxic Works',floors:['#8a9a5c','#6f8a5a','#a8a262','#5f7f6a','#979a78'],light:[.45,1,.2]},{n:'Neon Deck',floors:['#8a6fb0','#b06f9c','#6f74b8','#a884c0','#7a5f98'],light:[1,.2,.7]},{n:'Gold Hall',floors:['#b89a5c','#c4ac7a','#9c7f4c','#b08860','#d0bd92'],light:[1,.68,.15]}];
const Deathrun={
 get on(){return!!(G&&G.run)},
 // In a race with friends the host picks the course.
 get conf(){return Online.race||SAVE.run},key:()=>Deathrun.conf.diff+'-'+Deathrun.conf.levels,
 // ---- course generator ----
 // How far a sprinting jump carries when landing dy higher or lower. Every gap is cut to a safe share of this.
 reach(dy){return 9.2*(8+Math.sqrt(Math.max(0,64-44*dy)))/22},
 generate(){const diff=RUN_DIFF[this.conf.diff]||RUN_DIFF.normal,total=clamp(Math.round(this.conf.levels/10)*10,10,100);
  let seed=total*7919+this.conf.diff.length*104729+diff.lo*1e4|0;const rnd=(a=0,b=1)=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return a+seed/4294967296*(b-a)};
  // f is the frame being built in: an origin, a heading (hx,hz) and how far along it we are (u) at height y.
  const f={x:-440,z:-420,hx:1,hz:0,u:0,y:8},levels=[],rooms=[];let L=null,h=0;const mix2=(a,b)=>a+(b-a)*h;
  const at=(u,v)=>[f.x+f.hx*u-f.hz*v,f.z+f.hz*u+f.hx*v];
  const box=(u,len,v,wid,y,mat,o)=>{const[x,z]=at(u+len/2,v);const b=World.add(x,y-.6,z,f.hx?len:wid,.6,f.hx?wid:len,mat,Object.assign({hp:1e9},o));(L.slabs||(L.slabs=[])).push(b);return b};
  const go=(u,v,y)=>{const[x,z]=at(u,v);L.path.push(()=>({x,y,z}))},follow=b=>L.path.push(()=>({x:(b.x0+b.x1)/2,y:b.y1,z:(b.z0+b.z1)/2,b}));
  const share=()=>.44+.34*h,rise=(up,down)=>{let d=rnd(-down,up);if(f.y+d>15)d=-Math.abs(d);if(f.y+d<6)d=Math.abs(d);return d};
  const tone=()=>RUN_ZONES[L.zone].floors[(levels.length-1)%5];
  // A solid platform across a gap. slip is the sideways offset.
  const hop=(len,wid,k=1,slip=0,dy=0,mat)=>{const total=share()*k*this.reach(dy),v=slip*rnd(-1,1),gap=Math.max(1.2,Math.sqrt(Math.max(1,total*total-v*v)));f.u+=gap;f.y+=dy;const b=box(f.u,len,v,wid,f.y,mat||tone());go(f.u+Math.min(len/2,1.2),v,f.y);f.u+=len;return b};
  const kill=(u,len,v,wid,y,o)=>{const[x,z]=at(u+len/2,v),k=Object.assign({x,z,y,w:f.hx?len:wid,d:f.hx?wid:len,h:.62,up:1},o);L.kills.push(k);return k};
  const dyn=(b,kind,o)=>{b.hidden=true;const d=Object.assign({b,kind,x:(b.x0+b.x1)/2,y:b.y0,z:(b.z0+b.z1)/2,hx:f.hx,hz:f.hz,solid:true},o);b.dyn=d;L.dyn.push(d);return d};
  // Solid ground to breathe on after floors that will not wait for you.
  const rest=()=>hop(2.6,2.6,.72);
  const TRAPS={
   gaps:['Leap of faith',()=>{const n=3+Math.round(h*2);for(let i=0;i<n;i++)hop(mix2(3.4,1.9),mix2(3.2,1.8),1,mix2(0,1.6),rise(.2+h*.7,.9))}],
   precise:['Stepping stones',()=>{const n=4+Math.round(h*3),s=mix2(1.7,.95);for(let i=0;i<n;i++)hop(s,s,.86,mix2(.6,2),rise(.1+h*.5,.6),'#c9b26b')}],
   spikes:['Spike alley',()=>{const n=2+Math.round(h*2),wid=3.6,len=mix2(1.1,2.5),run=mix2(5,3.6);hop(run,wid,.8);let u=f.u;for(let i=0;i<n;i++){const s=u;box(s,len+run,0,wid,f.y,tone());kill(s,len,0,wid,f.y);u=s+len+run;go(s+len+Math.min(1.3,run/2),0,f.y)}f.u=u}],
   snap:['Snapping spikes',()=>{const n=2+Math.round(h*2),wid=3.6,len=mix2(2,3),run=2.6,T=mix2(3.4,2.2),up=mix2(.42,.56);hop(run+.8,wid,.8);let u=f.u;for(let i=0;i<n;i++){box(u,len+run,0,wid,f.y,tone());kill(u,len,0,wid,f.y,{T,part:up,off:rnd(0,T)});go(u+len+run/2,0,f.y);u+=len+run}f.u=u}],
   beam:['Narrow way',()=>{const n=2+Math.round(h),wid=mix2(1,.5);hop(2.4,2.4,.8);let v=0;for(let i=0;i<n;i++){const len=mix2(5,7);box(f.u,len,v,wid,f.y,'#c98f5a');if(h>.22){const T=mix2(3.6,2.2),[x,z]=at(f.u+len*.55,v);L.kills.push({x,z,y:f.y+.05,w:.9,d:.9,h:1.1,saw:true,hx:f.hx,hz:f.hz,amp:mix2(2.2,3),T,off:rnd(0,T),up:1});go(f.u+len*.55-1.9,v,f.y);go(f.u+len*.55+1.7,v,f.y)}f.u+=len;box(f.u,1.8,v,1.8,f.y,tone());go(f.u+.9,v,f.y);f.u+=1.8}}],
   sliders:['Sliding platforms',()=>{const n=2+Math.round(h*2),s=mix2(3,1.9);for(let i=0;i<n;i++){const gap=share()*.82*this.reach(0);f.u+=gap;const b=box(f.u,s,0,s,f.y,'#3aa0d8');dyn(b,'slide',{amp:mix2(1.6,3.4),T:mix2(5,3),off:rnd(0,6)});follow(b);f.u+=s}rest()}],
   ferry:['The ferry',()=>{const s=mix2(3.2,2.2),span=mix2(9,14);f.u+=1.3;const b=box(f.u,s,0,s,f.y,'#3aa0d8');dyn(b,'ferry',{amp:span,T:mix2(8,6)});L.path.push(()=>({x:(b.x0+b.x1)/2,y:b.y1,z:(b.z0+b.z1)/2,b,ride:true}));f.u+=span+s+1.3;box(f.u,2.6,0,2.8,f.y,tone());go(f.u+1.2,0,f.y);f.u+=2.6}],
   lift:['Going up',()=>{const n=1+Math.round(h);for(let i=0;i<n;i++){const s=mix2(3,2.1),up=f.y>11?-1:1,amp=mix2(2,3);f.u+=share()*.6*this.reach(0);const b=box(f.u,s,0,s,f.y,'#3aa0d8');dyn(b,'lift',{amp:amp*up,T:mix2(5,3.6),off:rnd(0,4)});follow(b);f.u+=s+share()*.62*this.reach(0);f.y+=amp*up*.8;box(f.u,2.8,0,2.8,f.y,tone());go(f.u+1.2,0,f.y);f.u+=2.8}}],
   vanish:['Do not stop',()=>{const n=4+Math.round(h*4),s=mix2(2.5,1.7),hold=mix2(1.25,.6);for(let i=0;i<n;i++){const v=rnd(-1,1)*mix2(.4,1.5);f.u+=mix2(1.6,2.9);const b=box(f.u,s,v,s,f.y,'#e0a23a');dyn(b,'vanish',{hold,back:2.4});follow(b);f.u+=s}rest()}],
   blink:['Now you see it',()=>{const n=4+Math.round(h*2),s=mix2(2.8,2),T=mix2(5,3.2);for(let i=0;i<n;i++){f.u+=mix2(1.7,2.8);const b=box(f.u,s,0,s,f.y,'#b05ad8');dyn(b,'blink',{T,off:i%2*T/2,part:mix2(.68,.6)});follow(b);f.u+=s}rest()}],
   bounce:['Bounce house',()=>{const n=1+Math.round(h*1.6);for(let i=0;i<n;i++){const s=mix2(2.6,1.7),pow=mix2(13,14.5),down=f.y>10;hop(s+1.6,2.4,.7);const pad=box(f.u,s,0,s,f.y,'#4fd06a');dyn(pad,'bounce',{pow});follow(pad);f.u+=s+mix2(3,5.4);f.y+=down?-1.5:mix2(2.2,2.9);const w=mix2(3.6,2.6);box(f.u,w,0,w,f.y,tone());go(f.u+w/2,0,f.y);f.u+=w}}],
   // Bars turning round a post, low enough to jump.
   spin:['Spinning bars',()=>{const n=1+Math.round(h),s=mix2(7.4,6.4);for(let i=0;i<n;i++){hop(s,s,.8);const m=f.u-s/2,[x,z]=at(m,0),T=mix2(5.2,3.5)*(rnd()<.5?-1:1);L.path.pop();World.add(x,f.y,z,.7,1.5,.7,'#ffc43d');L.kills.push({x,z,y:f.y+.12,spin:true,r:s/2-.75,arms:h>.55?2:1,T:h>.55?T*1.55:T,off:rnd(0,5),h:.42});go(m-s*.38,1.5,f.y);go(m,2,f.y);go(m+s*.38,.8,f.y)}}],
   // Spiked balls on chains across a bridge.
   wreck:['Wrecking balls',()=>{const n=2+Math.round(h*2),wid=mix2(2.4,1.5),step=mix2(4,3.6);hop(2.4,2.4,.8);const u=f.u,len=step*n+1;box(u,len,0,wid,f.y,'#c98f5a');for(let i=0;i<n;i++){const m=u+step*(i+.5)+.5,[x,z]=at(m,0),T=mix2(3.6,2.6);L.kills.push({x,z,bx:x,bz:z,y:f.y+7,ball:true,hx:f.hx,hz:f.hz,len:6.1,amp:mix2(.62,.8),T,off:i%2?T/2+rnd(0,.5):rnd(0,.5),R:.62});go(m-step/2+.1,0,f.y)}f.u+=len;go(f.u-.6,0,f.y);rest()}],
   // Curtains of light that switch on and off.
   laser:['Laser gates',()=>{const n=2+Math.round(h*2),wid=3.4,step=mix2(4,3.1),T=mix2(3.2,2.2);hop(2.4,wid,.8);const u=f.u,off=rnd(0,T);box(u,step*n,0,wid,f.y,tone());for(let i=0;i<n;i++){kill(u+step*(i+.5)-.12,.24,0,wid,f.y,{laser:true,h:3,T,part:mix2(.46,.56),off:off+i*T*(h>.5?.5:.36)});go(u+step*(i+.5)-1.3,0,f.y)}f.u+=step*n;go(f.u-.6,0,f.y)}],
   // Low beams that run up and down the floor.
   sweep:['Laser sweep',()=>{const n=h>.45?2:1,len=mix2(9,13),wid=4;hop(len,wid,.8);const m=f.u-len/2,[x,z]=at(m,0),T=mix2(6,4.8);L.path.pop();for(let i=0;i<n;i++)L.kills.push({x,z,bx:x,bz:z,y:f.y+.1,w:f.hx?.24:wid,d:f.hx?wid:.24,h:.5,laser:true,move:[f.hx,f.hz],amp:len/2-.7,T,off:rnd(0,1)+i*T/2});for(let i=1;i<5;i++)go(f.u-len+len*i/4.4,0,f.y)}],
   // Blocks that shake, slam down and creep up again.
   crush:['Crushers',()=>{const n=2+Math.round(h*2),wid=3.2,len=mix2(1.8,2.4),run=mix2(3,2.3),T=mix2(3.6,2.6);hop(run,wid,.8);let u=f.u;const off=rnd(0,T);for(let i=0;i<n;i++){box(u,len+run,0,wid,f.y,tone());kill(u,len,0,wid-.3,f.y,{crush:true,T,off:off+i*T*.4,up:mix2(4.4,3.8)});go(u-1,0,f.y);u+=len+run}go(u-run/2,0,f.y);f.u=u}],
   // Belts that carry you back or towards the edge.
   belt:['Treadmills',()=>{const n=2+Math.round(h*2);for(let i=0;i<n;i++){const len=mix2(5.4,6.4),wid=mix2(3.4,2.5),b=hop(len,wid,.72);b.mat='#4a5162';const side=i%2?(rnd()<.5?-1:1):0,k=side?mix2(1.7,3)*side:-mix2(2.6,4.6);dyn(b,'belt',{push:side?[-f.hz*k,f.hx*k]:[f.hx*k,f.hz*k]});L.path.pop();go(f.u-len*.6,0,f.y);go(f.u-.5,0,f.y)}rest()}],
   // Fired across a gap no jump would clear. You can still steer sideways in the air.
   cannon:['The cannon',()=>{const n=1+Math.round(h*1.5);for(let i=0;i<n;i++){const V=15,pow=mix2(10,11.5),down=f.y>11,dy=down?-1.6:mix2(.4,1.4),fly=V*(pow+Math.sqrt(pow*pow-44*dy))/22,s=mix2(5.4,4),v=rnd(-1,1)*mix2(0,1.6);hop(1.4,2.2,.6);const pad=box(f.u,2,0,2.2,f.y,'#ff8a3a');dyn(pad,'cannon',{pow,V});follow(pad);f.u+=1+fly-s/2;f.y+=dy;box(f.u,s,v,s-.6,f.y,tone());go(f.u+s*.6,v,f.y);f.u+=s}}],
   // Floors with no grip.
   ice:['Black ice',()=>{const n=3+Math.round(h);for(let i=0;i<n;i++){const len=mix2(5.2,4.4),b=hop(len,mix2(3.6,2.7),.74,mix2(.4,1.4),rise(.1,.5));dyn(b,'ice',{});}rest()}],
   // Four seats going round. Get on at the bottom, get off on the far side.
   wheel:['Ferris wheel',()=>{const s=mix2(2.7,2.2),q=3.1,T=mix2(10,8);f.u+=1.5+s/2+q;const seats=[];for(let i=0;i<4;i++){const b=box(f.u-s/2,s,0,s,f.y,'#3aa0d8');dyn(b,'orbit',{R:q,T,off:T*i/4});seats.push(b)}const[x,z]=at(f.u,0),y=f.y;L.wheels=[...(L.wheels||[]),{x,z,y:f.y-.3,R:q,T,w:s/2+.2,hx:f.hx,hz:f.hz}];L.path.push(()=>({seats,x,z,y,ride:true}));f.u+=q+s/2+1.5;box(f.u,3,0,3,f.y,tone());go(f.u+1.3,0,f.y);f.u+=3}],
   // Steps winding up, or down, round a pillar.
   tower:['Winding stairs',()=>{const up=f.y<10?1:-1,s=mix2(1.9,1.45),q=3,n=10,step=.6*up;f.u+=1.3+s/2+q;const m=f.u,[x,z]=at(m,0),lo=Math.min(f.y,f.y+n*step)-2.5,hi=Math.max(f.y,f.y+n*step)+1.6,dir=rnd()<.5?-1:1;World.add(x,lo,z,2,hi-lo,2,'#6b7284');for(let i=0;i<=n;i++){const a=Math.PI+dir*i/n*Math.PI*3,u=m+Math.cos(a)*q,v=Math.sin(a)*q,y=f.y+step*i;box(u-s/2,s,v,s,y,i%2?tone():'#c9b26b');go(u,v,y)}f.y+=step*n;f.u=m+q+s/2;hop(2.8,2.8,.6)}],
   // One safe tile in every row. They light up green now and then: remember them.
   memory:['Memory tiles',()=>{const n=3+Math.round(h*3),s=1.9,T=mix2(3.4,5.4),show=mix2(1.2,.8);let c=1;hop(2.6,5.6,.7);for(let i=0;i<n;i++){f.u+=mix2(1.3,2);c=clamp(c+Math.floor(rnd(-1,2)),0,2);for(let j=0;j<3;j++){const b=box(f.u,s,(j-1)*2.3,s,f.y,'#6a7fd6'),d=dyn(b,j===c?'safe':'fake',{show,cycle:T});if(j!==c)this.solid(d,false);else follow(b)}f.u+=s}hop(2.6,2.8,.55)}],
   // Fire out of the lava between the floors.
   geyser:['Lava geysers',()=>{const n=3+Math.round(h*2),s=mix2(3,2.2),T=mix2(3.4,2.5);for(let i=0;i<n;i++){const was=f.u;hop(s,s,.95);const m=(was+f.u-s)/2,[x,z]=at(m,0);L.kills.push({x,z,y:-1.2,w:f.hx?1.1:3.4,d:f.hx?3.4:1.1,h:f.y+5.4,jet:true,T,part:mix2(.42,.5),off:rnd(0,T)})}}]};
  const early=['gaps','spikes','bounce','laser','sliders','cannon','beam','spin','vanish','belt','snap','wheel','precise','geyser','blink','crush','lift','ice','memory','wreck','ferry','tower','sweep'];let bag=[];
  const draw=()=>{if(!bag.length){bag=[...early];for(let i=bag.length-1;i>0;i--){const j=rnd(0,i+1)|0;[bag[i],bag[j]]=[bag[j],bag[i]]}}return bag.pop()};
  for(let i=0;i<total;i++){const p=total>1?i/(total-1):0;h=diff.lo+(diff.hi-diff.lo)*Math.pow(p,1.15);const level=L={n:i+1,path:[],kills:[],dyn:[],names:[],h,zone:Math.floor(i/5)%RUN_ZONES.length};levels.push(L);
   // checkpoint platform
   const[cx,cz]=at(f.u+2.4,0);Object.assign(level,{x:cx,z:cz,y:f.y,yaw:Math.atan2(f.hx,f.hz)});box(f.u,4.8,0,4.8,f.y,i?'#a3adc4':'#e0a62e');
   for(const s of[-1,1]){const[px,pz]=at(f.u+.5,s*2.2);World.add(px,f.y,pz,.22,3,.22,'#ffc43d',{ghost:true})}{const[px,pz]=at(f.u+.5,0);World.add(px,f.y+3,pz,f.hx?.22:4.6,.22,f.hx?4.6:.22,'#ffc43d',{ghost:true})}f.u+=4.8;
   const count=h<.24?1:h<.62?2:3,first=i<early.length&&total>=20&&diff.lo<.3;for(let c=0;c<count;c++){let t=c===0&&first?early[i]:draw();if(level.names.includes(TRAPS[t][0]))t=draw();level.names.push(TRAPS[t][0]);TRAPS[t][1]()}
   // Near the edge of the map the course turns round and comes back on the next lane.
   const[ex]=at(f.u,0);if(i<total-1&&(f.hx>0?ex>345:ex<-345)){const back=-f.hx,save=h;h=Math.min(h,.3);hop(4,4,.8);let[tx,tz]=at(f.u-2,0);rooms.push([Math.min(f.x,tx),f.z,Math.max(f.x,tx),f.z]);const lane=tz;Object.assign(f,{x:tx,z:tz+2,hx:0,hz:1,u:0});for(let k=0;k<4;k++)hop(3.4,3.4,.95);hop(4,4,.8);[tx,tz]=at(f.u-2,0);rooms.push([tx,lane,tx,tz]);Object.assign(f,{x:tx+back*2,z:tz,hx:back,hz:0,u:0});h=save}
   // one easy hop on to the next checkpoint
   const gap=share()*.8*this.reach(0);f.u+=gap;go(f.u+2.4,0,f.y)}
  L={path:[],kills:[],dyn:[]};const[gx,gz]=at(f.u+4,0);box(f.u,8,0,8,f.y,'#ffc43d');for(const s of[-1,1]){const[px,pz]=at(f.u+2,s*3.4);World.add(px,f.y,pz,.5,5,.5,'#f4f1ea',{ghost:true})}{const[px,pz]=at(f.u+2,0);World.add(px,f.y+5,pz,f.hx?.5:7.3,1,f.hx?7.3:.5,'#c8363a',{ghost:true})}
  {const[ex]=at(f.u+8,0);rooms.push([Math.min(f.x,ex),f.z,Math.max(f.x,ex),f.z])}
  const shell=this.enclose(rooms);
  for(const l of levels)for(const k of l.kills)if(k.saw){k.bx=k.x;k.bz=k.z;k.move=[-k.hz,k.hx]}
  this.course={shell,levels,goal:{x:gx,z:gz,y:f.y},total,diff:this.conf.diff}},
 // Seal the whole course in: walls on both sides, ends capped and a roof, following every corner.
 HALF:7,ROOF:24,
 enclose(lines){const H=this.HALF,R=lines.map(([x0,z0,x1,z1])=>[x0-H,z0-H,x1+H,z1+H]),quads=[],Y0=-4,Y1=this.ROOF;
  // each side of each room, minus the stretches where another room opens on to it
  const side=(room,fixed,a,b,alongX,out)=>{let parts=[[a,b]];const probe=fixed+out*.5;for(const q of R){if(q===room)continue;const inside=alongX?probe>q[1]&&probe<q[3]:probe>q[0]&&probe<q[2];if(!inside)continue;const lo=alongX?q[0]:q[1],hi=alongX?q[2]:q[3];parts=parts.flatMap(([s,e])=>hi<=s||lo>=e?[[s,e]]:[[s,lo],[hi,e]].filter(([m,n])=>n-m>.05))}
   for(const[s,e]of parts){const len=e-s,mid=(s+e)/2;if(alongX)World.add(mid,Y0,fixed+out*.5,len+2,Y1-Y0+1,1,'dark',{hp:1e9,hidden:true});else World.add(fixed+out*.5,Y0,mid,1,Y1-Y0+1,len+2,'dark',{hp:1e9,hidden:true});quads.push(alongX?[[s,Y0,fixed],[e,Y0,fixed],[e,Y1,fixed],[s,Y1,fixed]]:[[fixed,Y0,s],[fixed,Y0,e],[fixed,Y1,e],[fixed,Y1,s]])}};
  for(const r of R){side(r,r[1],r[0],r[2],true,-1);side(r,r[3],r[0],r[2],true,1);side(r,r[0],r[1],r[3],false,-1);side(r,r[2],r[1],r[3],false,1);
   World.add((r[0]+r[2])/2,Y1,(r[1]+r[3])/2,r[2]-r[0],1,r[3]-r[1],'dark',{hp:1e9,hidden:true});quads.push([[r[0],Y1,r[1]],[r[2],Y1,r[1]],[r[2],Y1,r[3]],[r[0],Y1,r[3]]])}
  return{rooms:R,quads}},
 // Steel panels drawn by one small shader: seams, light strips, hazard stripes and the glow of the lava below.
 BOX_V:`
varying vec3 vP;
varying float vD;
void main(){ vP = position; vec4 v = modelViewMatrix * vec4( position, 1.0 ); vD = -v.z; gl_Position = projectionMatrix * v; }`,
 BOX_F:`
uniform float uTime, uRoof;
uniform vec3 uFog, uLight;
varying vec3 vP;
varying float vD;
float hash( vec2 p ){ p = fract( p * vec2( 0.1031, 0.1030 ) ); p += dot( p, p.yx + 33.33 ); return fract( ( p.x + p.y ) * p.x ); }
void main(){
 bool roof = vP.y > uRoof - 0.05;
 // walls run along x or along z: adding both gives one running coordinate for either
 vec2 p = roof ? vP.xz : vec2( vP.x + vP.z, vP.y );
 vec2 size = roof ? vec2( 7.0 ) : vec2( 6.0, 4.0 );
 vec2 cell = floor( p / size ), q = fract( p / size );
 vec2 edge = min( q, 1.0 - q ) * size;
 float seam = 1.0 - smoothstep( 0.05, 0.16, min( edge.x, edge.y ) );
 float bevel = smoothstep( 0.1, 0.55, min( edge.x, edge.y ) );
 float tone = hash( cell );
 vec3 color = mix( vec3( 0.12, 0.13, 0.19 ), vec3( 0.21, 0.22, 0.31 ), tone ) * ( 0.7 + 0.3 * bevel );
 color *= 0.72 + uLight * 0.62;
 color = mix( color, vec3( 0.03, 0.03, 0.05 ), seam );
 // bolts in the corners of each panel
 vec2 bolt = abs( edge - 0.5 );
 color += vec3( 0.16 ) * ( 1.0 - smoothstep( 0.09, 0.13, length( bolt ) ) );
 if( roof ){
  float strip = 1.0 - smoothstep( 0.30, 0.42, abs( q.y - 0.5 ) * size.y );
  float on = 0.75 + 0.25 * step( 0.12, hash( cell + floor( uTime * 7.0 ) ) );
  color = mix( color, vec3( 0.80, 0.86, 1.0 ) * on, strip * step( 0.35, tone ) );
 } else {
  // a light line in the colour of the zone along the walls, hazard stripes just above the lava, and its heat fading upwards
  float line = exp( -abs( vP.y - 19.0 ) * 3.2 );
  color += uLight * line * 1.25 + uLight * 0.38 * exp( -abs( vP.y - 19.0 ) * 0.45 ) * 0.5;
  if( vP.y > 1.2 && vP.y < 2.6 ) color = mix( vec3( 0.06 ), vec3( 0.98, 0.72, 0.12 ), step( 0.5, fract( ( p.x + vP.y ) * 0.42 ) ) ) * 0.85;
  float heat = exp( -max( vP.y + 1.0, 0.0 ) * 0.20 ) * ( 0.88 + 0.12 * sin( uTime * 2.2 + p.x * 0.35 ) );
  color += vec3( 1.0, 0.34, 0.06 ) * heat * 0.95;
 }
 gl_FragColor = vec4( mix( color, uFog, smoothstep( 55.0, 190.0, vD ) ), 1.0 );
}`,
 shell(){const Q=this.course.shell.quads,pos=[];for(const[a,b,c,d]of Q)pos.push(...a,...b,...c,...a,...c,...d);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(pos),3));
  const m=new THREE.Mesh(g,new THREE.ShaderMaterial({vertexShader:this.BOX_V,fragmentShader:this.BOX_F,side:THREE.DoubleSide,uniforms:{uTime:{value:0},uRoof:{value:this.ROOF},uFog:{value:new THREE.Vector3(.16,.06,.07)},uLight:{value:new THREE.Vector3(...RUN_ZONES[0].light)}}}));m.frustumCulled=false;m.userData.own=true;View.scene.add(m);return m},
 // ---- a run ----
 begin(){const c=this.course,me=G.me;G.run={levels:c.levels,goal:c.goal,total:c.total,diff:c.diff,key:this.key(),at:0,t:0,clock:0,started:false,deaths:0,here:0,buf:0,coyote:0,rose:false,view:new Map(),flash:0,hudAt:0,done:false};
  G.phase='play';Object.assign(G.rules,{build:false,overshield:false,infinite:false,god:true,noClimb:true});me.slots=[null,null,null,null,null,null];me.sel=0;me.st=null;me.mats=0;this.spawn();$('arena').classList.add('deathrun');this.hud(true);
  UI.toast(PC.on?'Hold '+keyName(SAVE.keys.sprint).toUpperCase()+' to sprint. The clock starts when you move':'Push the stick all the way to sprint. The clock starts when you move');UI.toastT=5;if(Online.race)Online.loaded()},
 leave(){$('arena').classList.remove('deathrun')},
 spawn(){const r=G.run,l=r.levels[r.at],me=G.me;Object.assign(me,{x:l.x,z:l.z,y:l.y,vx:0,vy:0,vz:0,slide:0,crouch:false,mantle:null,air:0,yaw:l.yaw,hp:100,alive:true});G.yaw=l.yaw;G.pitch=-.22;r.buf=r.coyote=0;r.rose=false;r.push=r.drift=null;r.px=me.x;r.pz=me.z;
  for(const k of[r.at-1,r.at,r.at+1])for(const d of r.levels[k]?.dyn||[])if(d.kind==='vanish'){d.since=0;this.solid(d,true)}},
 die(why){const r=G.run,me=G.me;r.deaths++;r.flash=1;View.puff(me.x,me.y+1,me.z,why==='lava'?0xff7a2a:0xffffff);View.puff(me.x,me.y+.5,me.z,0xff4d3a);Sound.noise(why==='lava'?420:1800,.35,.5);Sound.tone(150,.3,.25);App.jumpQ=false;this.spawn();this.hud(true)},
 // Put a box in or out of the collision grid.
 solid(d,on){if(d.solid===on)return;d.solid=on;const b=d.b;World.cells(b,k=>{let c=World.grid.get(k);if(on){if(!c)World.grid.set(k,c=[]);if(!c.includes(b))c.push(b)}else if(c){const i=c.indexOf(b);if(i>=0)c.splice(i,1)}})},
 shift(d,dx,dy,dz){const b=d.b;if(!dx&&!dy&&!dz)return;const was=d.solid,c=v=>Math.floor(v/CELL),same=c(b.x0)===c(b.x0+dx)&&c(b.x1)===c(b.x1+dx)&&c(b.z0)===c(b.z0+dz)&&c(b.z1)===c(b.z1+dz);if(was&&!same)this.solid(d,false);b.x0+=dx;b.x1+=dx;b.y0+=dy;b.y1+=dy;b.z0+=dz;b.z1+=dz;if(was&&!same)this.solid(d,true)},
 stands(b){const me=G.me;return me.vy<=.01&&Math.abs(me.y-b.y1)<.12&&me.x>b.x0-.32&&me.x<b.x1+.32&&me.z>b.z0-.32&&me.z<b.z1+.32},
 ease:t=>.5-.5*Math.cos(t*Math.PI*2),
 // Where a moving platform is at a moment: a smooth there-and-back.
 offset(d,t){const w=this.ease(((t+(d.off||0))/d.T)%1);if(d.kind==='orbit'){const a=((t+d.off)/d.T%1)*Math.PI*2;return[-d.hx*Math.cos(a)*d.R,Math.sin(a)*d.R,-d.hz*Math.cos(a)*d.R]}return d.kind==='slide'?[-d.hz*d.amp*(w*2-1),0,d.hx*d.amp*(w*2-1)]:d.kind==='lift'?[0,d.amp*w,0]:(()=>{const p=((t+(d.off||0))/d.T)%1,q=p<.5?smooth(clamp((p-.08)/.34,0,1)):1-smooth(clamp((p-.58)/.34,0,1));return[d.hx*d.amp*q,0,d.hz*d.amp*q]})()},
 spikeUp(k,t){if(!k.T||k.move||k.spin||k.ball||k.crush)return 1;const p=((t+k.off)/k.T)%1;return p<k.part?1:0},
 // 0 hidden, 1 fully out, with a short poke as a warning just before they snap up
 spikeShow(k,t){if(!k.T)return 1;const p=((t+k.off)/k.T)%1,warn=.38/k.T;return p<k.part?Math.min(1,p*k.T/.05):p>1-warn?.28:Math.max(0,1-(p-k.part)*k.T/.12)},
 // How high a crusher hangs above the floor: it waits, falls, lies still, then creeps back up.
 crushAt(k,t){const p=((t+k.off)/k.T)%1;return k.up*(p<.5?1:p<.56?1-Math.pow((p-.5)/.06,2):p<.68?0:(p-.68)/.32)},
 ballAt(k,t){const a=Math.sin((t+k.off)/k.T*Math.PI*2)*k.amp,w=Math.sin(a)*k.len;return[k.bx-k.hz*w,k.y-Math.cos(a)*k.len,k.bz+k.hx*w,a]},
 spinAt:(k,t)=>(t+k.off)/k.T*Math.PI*2,
 // Is this trap touching you now? A little smaller than it looks, so near misses count as misses.
 hits(k,me,t){const top=me.y+tall(me);
  if(k.move){const w=Math.sin((t+k.off)/k.T*Math.PI*2)*k.amp;k.x=k.bx+k.move[0]*w;k.z=k.bz+k.move[1]*w}
  else if(k.spin){const dx=me.x-k.x,dz=me.z-k.z,d=Math.hypot(dx,dz);if(d>k.r+.1||me.y>k.y+k.h-.1||top<k.y)return false;const a=this.spinAt(k,t);for(let i=0;i<k.arms;i++){const b=a+i*Math.PI/k.arms;if(Math.abs(dx*Math.sin(b)+dz*Math.cos(b))<.24)return true}return false}
  else if(k.ball){const[x,y,z]=this.ballAt(k,t);return Math.hypot(me.x-x,clamp(y,me.y+.2,top-.2)-y,me.z-z)<k.R+.14}
  else if(k.crush)return Math.abs(me.x-k.x)<k.w/2+.05&&Math.abs(me.z-k.z)<k.d/2+.05&&me.y<k.y+k.up&&top-.12>k.y+this.crushAt(k,t);
  else if(!this.spikeUp(k,t))return false;
  return Math.abs(me.x-k.x)<k.w/2+.1&&Math.abs(me.z-k.z)<k.d/2+.1&&me.y<k.y+k.h-.12&&top>k.y+.1},
 // Carry the player without going through anything.
 carry(dx,dz){const me=G.me;if((dx||dz)&&!World.blocker(me.x+dx,me.y+.05,me.z+dz,tall(me),.45)){me.x+=dx;me.z+=dz}},
 blinkOn(d,t){return((t+d.off)/d.T)%1<d.part},
 update(dt){const r=G.run,me=G.me;if(r.done)return;me.stamina=100;me.hp=100;me.sh=0;if(r.net&&Online.hold())return;r.clock=r.net?Online.time(dt,r.clock):r.clock+dt;const t=r.clock;
  if(!r.started&&Math.hypot(me.x-r.levels[0].x,me.z-r.levels[0].z)>.25)r.started=true;if(r.net)r.t=r.clock;else if(r.started)r.t+=dt;
  let ice=false;const lo=Math.max(0,r.at-1),hi=Math.min(r.total-1,r.at+3);
  for(let i=lo;i<=hi;i++)for(const d of r.levels[i].dyn){const b=d.b;
   if(d.T&&d.kind!=='blink'){const[ox,oy,oz]=this.offset(d,t),nx=d.x+ox-(b.x0+b.x1)/2,ny=d.y+oy-b.y0,nz=d.z+oz-(b.z0+b.z1)/2,ride=this.stands(b);this.shift(d,nx,ny,nz);
    if(ride&&!(r.push)){const wall=World.blocker(me.x+nx,me.y+Math.max(0,ny)+.05,me.z+nz,tall(me),.45);if(!wall||wall===b){me.x+=nx;me.z+=nz}me.y=b.y1;if(me.vy<0)me.vy=0}}
   else if(d.kind==='vanish'){if(!d.since&&this.stands(b)){d.since=t;Sound.noise(2600,.08,.2)}if(d.since){const age=t-d.since;if(age>d.hold+d.back){d.since=0;this.solid(d,true)}else if(age>d.hold&&d.solid){this.solid(d,false);Sound.noise(900,.2,.25)}}}
   else if(d.kind==='blink')this.solid(d,this.blinkOn(d,t));
   else if(d.kind==='bounce'&&this.stands(b)){me.vy=d.pow;me.y+=.06;me.slide=0;d.hit=t;r.rose=true;r.buf=0;Sound.tone(330,.12,.22);Sound.tone(620,.22,.16)}
   else if(d.kind==='cannon'&&this.stands(b)){me.x=d.x;me.z=d.z;r.px=me.x;r.pz=me.z;me.vy=d.pow;me.y+=.06;me.slide=0;d.hit=t;r.rose=true;r.buf=0;r.push={x:d.hx,z:d.hz,V:d.V};Sound.noise(300,.35,.9);Sound.tone(180,.3,.3)}
   else if(d.kind==='belt'&&this.stands(b))this.carry(d.push[0]*dt,d.push[1]*dt);
   else if(d.kind==='ice'&&this.stands(b))ice=true;
   else if(d.kind==='fake'&&!d.since&&me.vy<=0&&me.y<b.y1+.15&&me.y>b.y0-1&&me.x>b.x0-.2&&me.x<b.x1+.2&&me.z>b.z0-.2&&me.z<b.z1+.2){d.since=t;Sound.noise(900,.25,.3)}}
  // In flight from a cannon the way forward is set; you only steer sideways.
  if(r.push){const p=r.push,on=me.vy<=0&&me.y<=World.ground(me.x,me.y,me.z,.45)+.08;if(on)r.push=null;else{const k=p.V*dt-((me.x-r.px)*p.x+(me.z-r.pz)*p.z);this.carry(p.x*k,p.z*k)}}
  // On ice your feet catch up slowly with where you want to go.
  if(ice){const vx=(me.x-r.px)/dt,vz=(me.z-r.pz)/dt,s=r.drift||(r.drift=[vx,vz]),q=1-Math.exp(-dt*2.6);s[0]+=(vx-s[0])*q;s[1]+=(vz-s[1])*q;this.carry(s[0]*dt-(me.x-r.px),s[1]*dt-(me.z-r.pz))}else r.drift=null;
  r.px=me.x;r.pz=me.z;
  tickActor(me,dt);
  if(me.y<RUN_LAVA){this.die('lava');return}
  for(let i=lo;i<=Math.min(hi,r.at+1);i++)for(const k of r.levels[i].kills)if(this.hits(k,me,t)){this.die(k.jet?'lava':'spike');return}
  // checkpoints: any later one counts, so nothing is lost by skipping ahead
  for(let i=Math.min(r.total-1,r.at+2);i>r.at;i--){const l=r.levels[i];if(Math.abs(me.x-l.x)<2.6&&Math.abs(me.z-l.z)<2.6&&Math.abs(me.y-l.y)<.3){r.at=i;Sound.tone(660,.18,.2);setTimeout(()=>Sound.tone(990,.28,.18),80);UI.toast(l.zone!==r.levels[i-1].zone?RUN_ZONES[l.zone].n+' · Level '+l.n:'Checkpoint · Level '+l.n);UI.toastT=1.4;this.hud(true);break}}
  const g=r.goal;if(Math.abs(me.x-g.x)<4&&Math.abs(me.z-g.z)<4&&Math.abs(me.y-g.y)<.3)this.finish()},
 // Jump feel: a press just before landing still counts, and so does one just after running off an edge.
 jump(pressed,dt){const r=G.run,me=G.me,on=me.vy<=0&&me.y<=World.ground(me.x,me.y,me.z,.45)+.08;r.buf=pressed?.13:Math.max(0,r.buf-dt);if(on){r.coyote=.09;r.rose=false}else r.coyote=Math.max(0,r.coyote-dt);if(r.buf<=0)return false;
  if(on){r.buf=0;r.coyote=0;r.rose=true;return true}if(r.coyote>0&&!r.rose){r.buf=r.coyote=0;r.rose=true;me.vy=8;me.slide=0}return false},
 finish(){const r=G.run;r.done=true;const old=SAVE.runs[r.key],time=Math.round(r.t*100)/100,best=!old||time<old.time;
  if(best)SAVE.runs[r.key]={time,deaths:r.deaths,date:Date.now()};SAVE.runs[r.key].least=Math.min(old?.least??r.deaths,r.deaths);store();[523,659,784,1047].forEach((f,i)=>setTimeout(()=>Sound.tone(f,.35,.22),i*110));this.hud(true);Emotes.play(SAVE.emote);
  if(r.net){Online.finished(time,r.deaths,r.total+' levels · '+RUN_DIFF[r.diff].n+(best?' · New personal best!':''));UI.toast('Finished!');UI.toastT=2;return}
  const game=G,now=SAVE.runs[r.key];UI.toast('Finished!');UI.toastT=3;setTimeout(()=>{if(G!==game||!App.running)return;G.phase='over';App.finish();$('rtitle').textContent=best?(old?'New best!':'Finished!'):'Finished!';$('rtitle').className='win';
   $('rmsg').textContent=r.total+' levels · '+RUN_DIFF[r.diff].n+' · Time '+runTime(time)+' · '+r.deaths+(r.deaths===1?' death':' deaths')+(best?(old?' · Old best '+runTime(old.time):' · That is your first record'):' · Personal best '+runTime(now.time))+' · Fewest deaths '+now.least;$('results').hidden=false},2600)},
 // ---- HUD ----
 hud(now){const r=G.run;if(!r)return;const t=performance.now();if(!now&&t-r.hudAt<60)return;r.hudAt=t;$('rlevel').textContent='Level '+(r.at+1)+' / '+r.total;$('rtime').textContent=runTime(r.t);$('rdeaths').textContent='☠ '+r.deaths;$('rbar').style.width=((r.done?r.total:r.at)/r.total*100)+'%'},
 lobby(){const on=SAVE.mode==='deathrun';$('runopts').hidden=!on;if(!on)return;const s=SAVE.run,b=SAVE.runs[this.key()];$('rlevels').value=s.levels;$('rcount').textContent=s.levels+' levels';for(const x of document.querySelectorAll('[data-diff]'))x.setAttribute('aria-pressed',x.dataset.diff===s.diff);
  $('desc').textContent=b?'Personal best '+runTime(b.time)+' · fewest deaths '+(b.least??b.deaths):'Do not touch the lava! No record here yet.'},
 bind(){$('rlevels').oninput=()=>{SAVE.run.levels=+$('rlevels').value;this.lobby()};$('rlevels').onchange=()=>store();for(const b of document.querySelectorAll('[data-diff]'))b.onclick=()=>{SAVE.run.diff=b.dataset.diff;store();this.lobby()}},
 // ---- picture: only the levels around you have models ----
 unview(){if(G&&G.run){G.run.view.clear();G.run.shadow=G.run.box=null}},
 spikes(w,d){const nx=Math.max(2,Math.round(w/.55)),nz=Math.max(2,Math.round(d/.55));return View.shapes('spk'+nx+'x'+nz,()=>{const g=new Geo();for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const x=(i+.5)/nx-.5,z=(j+.5)/nz-.5;g.rod('metal','#dfe5ee',[x*nx*.55,0,z*nz*.55],[x*nx*.55,.68,z*nz*.55],.17,.008,5)}return g})},
 saw(){return View.shapes('spksaw',()=>{const g=new Geo();g.ball('metal','#5b6272',0,.5,0,.34,.34,.34,{rows:6,seg:10});for(let i=0;i<22;i++){const y=1-(i+.5)/11,q=Math.sqrt(Math.max(0,1-y*y)),a=i*2.4,n=[Math.cos(a)*q,y,Math.sin(a)*q];g.rod('metal','#e8ecf4',[n[0]*.3,.5+n[1]*.3,n[2]*.3],[n[0]*.56,.5+n[1]*.56,n[2]*.56],.09,.006,5)}return g})},
 // Noise shared by the lava and the fire.
 NOISE:`
float hash( vec2 p ){ p = fract( p * vec2( 0.1031, 0.1030 ) ); p += dot( p, p.yx + 33.33 ); return fract( ( p.x + p.y ) * p.x ); }
float noise( vec2 p ){ vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f );
 return mix( mix( hash( i ), hash( i + vec2( 1.0, 0.0 ) ), f.x ), mix( hash( i + vec2( 0.0, 1.0 ) ), hash( i + 1.0 ), f.x ), f.y ); }
float fbm( vec2 p ){ return noise( p ) * 0.55 + noise( p * 2.13 + 7.1 ) * 0.3 + noise( p * 4.7 - 3.3 ) * 0.15; }
`,
 // The lava below: plates of dark crust drifting on the melt, bright where they part.
 lava(){return this.lavaMat=new THREE.ShaderMaterial({uniforms:{uTime:{value:0}},vertexShader:`
varying vec3 vP;
varying float vD;
void main(){ vec4 w = modelMatrix * vec4( position, 1.0 ); vP = w.xyz; vec4 v = viewMatrix * w; vD = -v.z; gl_Position = projectionMatrix * v; }`,
  fragmentShader:`uniform float uTime;
varying vec3 vP;
varying float vD;
${this.NOISE}
void main(){
 vec2 p = vP.xz * 0.23, t = vec2( uTime * 0.045, uTime * 0.03 );
 p += vec2( fbm( p * 0.7 + t ), fbm( p * 0.7 - t + 5.2 ) ) * 1.7;
 float n = fbm( p + t ), crack = 1.0 - abs( n - 0.5 ) * 2.0;
 float melt = smoothstep( 0.62, 0.99, crack ), pool = smoothstep( 0.56, 0.74, fbm( p * 0.45 - t * 1.7 ) );
 vec3 color = mix( vec3( 0.13, 0.025, 0.015 ), vec3( 0.34, 0.07, 0.02 ), fbm( p * 3.0 ) );
 color = mix( color, vec3( 0.86, 0.2, 0.01 ), smoothstep( 0.45, 0.9, crack ) );
 color = mix( color, vec3( 1.0, 0.56, 0.05 ), max( melt, pool * 0.85 ) );
 color = mix( color, vec3( 1.0, 0.9, 0.42 ), smoothstep( 0.9, 1.0, melt * ( 0.7 + pool * 0.45 ) + 0.06 * sin( uTime * 2.0 + n * 20.0 ) ) );
 gl_FragColor = vec4( mix( color, vec3( 0.16, 0.06, 0.07 ), smoothstep( 55.0, 190.0, vD ) ), 1.0 );
}`})},
 // A wall of fire out of the lava: tongues that turn to face you, embers above them. Drawn in a unit box and stretched to the jet's length and height.
 fire(){if(!this.jet){const at=[],uv=[],info=[],idx=[],rnd=seeded('fire');
   const quad=(x,w,h,kind)=>{const n=at.length/3,s=rnd()*40;for(const[u,v]of[[-.5,0],[.5,0],[.5,1],[-.5,1]]){at.push(x,0,(rnd()-.5)*.02);uv.push(u,v);info.push(w,h,s,kind)}idx.push(n,n+1,n+2,n,n+2,n+3)};
   for(let i=0;i<9;i++){const x=(i+.5)/9-.5;quad(x*.86,1.4+rnd()*.6,(1.04-x*x*1.3)*(.86+rnd()*.2),0)}
   for(let i=0;i<30;i++)quad((rnd()-.5)*.95,.07+rnd()*.09,.5+rnd()*.8,1);
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(at,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setAttribute('info',new THREE.Float32BufferAttribute(info,4));g.setIndex(idx);
   const m=new THREE.ShaderMaterial({uniforms:{uTime:{value:0}},transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,
    vertexShader:`uniform float uTime;
attribute vec4 info;
varying vec2 vUv;
varying float vSeed, vKind, vLife, vHigh;
void main(){
 vec3 base = ( modelMatrix * vec4( position, 1.0 ) ).xyz;
 float high = length( modelMatrix[1].xyz ), ember = info.w;
 vec3 side = normalize( cross( vec3( 0.0, 1.0, 0.0 ), cameraPosition - base ) );
 vUv = uv; vSeed = info.z; vKind = ember; vHigh = high * info.y;
 vLife = fract( uTime * ( 0.55 + fract( info.z ) * 0.5 ) + info.z );
 vec3 p;
 if( ember > 0.5 ){
  p = base + side * ( uv.x * info.x * ( 1.0 - vLife * 0.6 ) + sin( uTime * 3.0 + info.z ) * 0.35 * vLife );
  p.y += high * ( 0.15 + vLife * info.y ) + ( uv.y - 0.5 ) * info.x * 2.2;
 } else {
  p = base + side * uv.x * info.x;
  p.y += high * uv.y * info.y * ( 0.94 + 0.06 * sin( uTime * 9.0 + info.z ) );
 }
 gl_Position = projectionMatrix * viewMatrix * vec4( p, 1.0 );
}`,
    fragmentShader:`uniform float uTime;
varying vec2 vUv;
varying float vSeed, vKind, vLife, vHigh;
${this.NOISE}
void main(){
 if( vKind > 0.5 ){
  float d = 1.0 - smoothstep( 0.15, 0.5, length( vec2( vUv.x, vUv.y - 0.5 ) ) );
  float a = d * ( 1.0 - vLife );
  gl_FragColor = vec4( vec3( 1.0, 0.62, 0.18 ) * a * 1.4, a * 0.5 ); return;
 }
 float v = vUv.y;
 vec2 p = vec2( vUv.x * 3.0 + vSeed, v * vHigh * 0.85 - uTime * 4.6 );
 float n = fbm( p ), m = fbm( p * 1.9 + vec2( 3.0, -uTime * 2.6 ) );
 // wide at the foot, licking to a point, torn apart higher up
 float x = abs( vUv.x + ( n - 0.5 ) * 0.42 * v ) * 2.0;
 float body = ( 1.0 - smoothstep( 0.35, 1.0, x / max( 0.04, 1.0 - v * 0.82 ) ) ) * ( 1.0 - smoothstep( 0.82, 1.0, v ) );
 float heat = body * ( 0.55 + m * 0.95 ) - smoothstep( 0.35, 1.0, v ) * ( 1.0 - m ) * 0.75;
 float a = smoothstep( 0.1, 0.42, heat ) * smoothstep( 0.0, 0.04, v );
 vec3 color = mix( vec3( 0.55, 0.04, 0.0 ), vec3( 1.0, 0.3, 0.0 ), smoothstep( 0.18, 0.5, heat ) );
 color = mix( color, vec3( 1.0, 0.72, 0.1 ), smoothstep( 0.52, 0.8, heat ) );
 color = mix( color, vec3( 1.0, 0.96, 0.72 ), smoothstep( 0.82, 1.12, heat ) );
 gl_FragColor = vec4( color * a * 1.08, a * 0.82 );
}`});this.jet=[g,m]}return this.jet},
 // Dressing for the platforms of a level, all in one mesh: a lit rim, a keel underneath, and lamp posts at the checkpoint. Looks only.
 dress(l,g){const pos=[],col=[],c=new THREE.Color(),z=RUN_ZONES[l.zone].light,lamp=new THREE.Color(z[0],z[1],z[2]).lerp(new THREE.Color(1,1,1),.35);
  const quad=(P,color,k)=>{c.set(color).multiplyScalar(k);for(const i of[0,1,2,0,2,3]){pos.push(...P[i]);col.push(c.r,c.g,c.b)}};
  const block=(x0,y0,z0,x1,y1,z1,color,in_=0)=>{const a=[x0+in_,y0,z0+in_],b=[x1-in_,y0,z0+in_],d=[x1-in_,y0,z1-in_],e=[x0+in_,y0,z1-in_],A=[x0,y1,z0],B=[x1,y1,z0],D=[x1,y1,z1],E=[x0,y1,z1];
   quad([A,E,D,B],color,1);quad([a,b,d,e],color,.55);quad([a,A,B,b],color,.8);quad([d,D,E,e],color,.8);quad([b,B,D,d],color,.68);quad([e,E,A,a],color,.68)};
  for(const b of l.slabs||[]){if(b.hidden||b.dyn)continue;const{x0,x1,z0,z1,y0,y1}=b,w=x1-x0,d=z1-z0,t=.07;
   for(const[a,e,f,h]of[[x0,z0,x1,z0+t],[x0,z1-t,x1,z1],[x0,z0+t,x0+t,z1-t],[x1-t,z0+t,x1,z1-t]])block(a,y1-.05,e,f,y1+.012,h,lamp);
   const s=Math.min(w,d),deep=Math.min(.7,s*.3),i=Math.min(w,d)*.14;block(x0+i,y0-deep,z0+i,x1-i,y0,z1-i,'#232734',s*.16);
   block((x0+x1)/2-s*.09,y0-deep-.07,(z0+z1)/2-s*.09,(x0+x1)/2+s*.09,y0-deep,(z0+z1)/2+s*.09,lamp)}
  const hx=Math.sin(l.yaw),hz=Math.cos(l.yaw);
  for(const s of[-1,1]){const x=l.x-hz*s*2.2-hx*1.9,y=l.y,zz=l.z+hx*s*2.2-hz*1.9;block(x-.13,y,zz-.13,x+.13,y+.18,zz+.13,'#232734');block(x-.06,y+.18,zz-.06,x+.06,y+2.5,zz+.06,'#3a4152');block(x-.12,y+2.5,zz-.12,x+.12,y+2.78,zz+.12,lamp)}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
  const m=new THREE.Mesh(geo,this.trimMat||(this.trimMat=new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide})));m.userData.own=false;g.add(m);return geo},
 model(l){const g=new THREE.Group(),m={g,dyn:[],kills:[]};View.scene.add(g);const box=(d,c)=>{const b=d.b;return View.part('box',View.flat(c),0,0,0,b.x1-b.x0,b.y1-b.y0,b.z1-b.z0,g)};
  for(const d of l.dyn){const o={d,mesh:box(d,{slide:'#3aa0d8',ferry:'#3aa0d8',lift:'#3aa0d8',vanish:'#e0a23a',blink:'#b05ad8',bounce:'#2f7a45',cannon:'#8a3f1a',belt:'#3c4250',ice:'#bfe8fa',orbit:'#3aa0d8',safe:'#6a7fd6',fake:'#6a7fd6'}[d.kind])};if(d.kind==='bounce'){const s=d.b.x1-d.b.x0;o.top=View.part('cyl',View.glow('#7dff9a'),d.x,d.b.y1+.05,d.z,s*.4,.1,s*.4,g);o.top.castShadow=false}
   // a barrel mouth with an arrow, moving chevrons on a belt, a shine on ice
   const b=d.b,yaw=Math.atan2(d.hx,d.hz),arrow=(col,x,z,turn,size)=>{const q=new THREE.Group();q.position.set(x,b.y1+.02,z);q.rotation.y=turn;g.add(q);for(const s of[-1,1]){const a=View.part('box',View.glow(col),s*.26*size,0,0,.72*size,.03,.17*size,q);a.rotation.y=s*.8;a.castShadow=false}return q};
   if(d.kind==='cannon'){o.top=View.part('cyl',View.glow('#ffb060'),d.x,b.y1+.05,d.z,.8,.1,.8,g);o.top.castShadow=false;for(const k of[.15,.6])arrow('#fff2d8',d.x+d.hx*k,d.z+d.hz*k,yaw,1).position.y=b.y1+.17}
   if(d.kind==='belt'){const[x,z]=d.push,k=Math.hypot(x,z),len=Math.abs(x)>Math.abs(z)?b.x1-b.x0:b.z1-b.z0,n=Math.max(2,Math.round(len/1.3));o.belt={len,k,dir:[x/k,z/k],q:Array.from({length:n},(_,i)=>arrow('#ffc43d',d.x,d.z,Math.atan2(x,z),1.1))}}
   // a pale lip round the top, so the edge you jump from is clear
   {const h=b.y1-b.y0,w=b.x1-b.x0,dp=b.z1-b.z0;for(const[x,z,sx,sz]of[[0,-1,1,.09/dp],[0,1,1,.09/dp],[-1,0,.09/w,1],[1,0,.09/w,1]]){const e=View.part('box',View.glow('#e8f2ff'),x*(.5-sx/2),.5-.02/h,z*(.5-sz/2),sx,.07/h,sz,o.mesh);e.castShadow=false}}
   m.dyn.push(o)}
  m.trim=this.dress(l,g);
  for(const w of l.wheels||[]){const q=new THREE.Group();q.position.set(w.x,w.y,w.z);q.rotation.y=Math.atan2(w.hx,w.hz)-Math.PI/2;g.add(q);const spin=new THREE.Group();q.add(spin);for(const s of[-1,1]){for(let i=0;i<2;i++){const a=View.part('box',View.flat('#5a6478'),0,0,s*w.w,w.R*2,.14,.1,spin);a.rotation.z=i*Math.PI/2}const N=16;for(let i=0;i<N;i++){const a=i/N*Math.PI*2,e=View.part('box',View.flat('#ffc43d'),Math.cos(a)*w.R,Math.sin(a)*w.R,s*w.w,.12,w.R*.4,.1,spin);e.rotation.z=a}}View.part('box',View.flat('#5a6478'),0,0,0,.3,.3,w.w*2+.2,spin);(m.wheels||(m.wheels=[])).push({w,spin})}
  for(const k of l.kills){let o;
   if(k.laser||k.jet||k.spin||k.ball||k.crush){o=new THREE.Group();g.add(o);const P=(geo,mat,...a)=>{const q=View.part(geo,mat,...a,o);q.castShadow=false;return q};
    if(k.laser){const c=k.move?'#ff3d6a':'#ff2f3f',long=Math.max(k.w,k.d),X=k.w>k.d,bar=(y,r)=>P('box',View.glow(c),0,y,0,X?long:r,r,X?r:long);if(k.move)bar(.3,.13);else for(let i=0;i<6;i++)bar(.25+i*.5,.07);
     // the posts stay when the light is off
     const posts=new THREE.Group();g.add(posts);for(const s of[-1,1])View.part('box',View.flat('#3a4152'),X?s*long/2:0,k.move?.25:1.5,X?0:s*long/2,.24,k.move?.7:3.1,.24,posts);posts.position.set(k.x,k.y,k.z);o.posts=k.move?posts:null}
    else if(k.jet){const q=new THREE.Mesh(...this.fire());q.userData.own=false;q.frustumCulled=false;q.renderOrder=3;q.rotation.y=k.w>k.d?0:Math.PI/2;q.scale.set(Math.max(k.w,k.d),k.h,1);o.add(q)}
    else if(k.spin){for(let i=0;i<k.arms;i++){const a=P('box',View.flat('#e23b4a'),0,.21,0,k.r*2,.34,.34);a.rotation.y=i*Math.PI/k.arms;for(const s of[-1,1]){const e=P('box',View.glow('#ffd23d'),Math.cos(i*Math.PI/k.arms)*s*(k.r-.2),.21,-Math.sin(i*Math.PI/k.arms)*s*(k.r-.2),.42,.38,.38);e.rotation.y=i*Math.PI/k.arms}}}
    else if(k.ball){const b=View.meshes(this.saw(),o);b.scale.setScalar(k.R*1.75);b.position.y=-k.len-k.R*.87;P('box',View.flat('#4a5266'),0,-k.len/2,0,.12,k.len,.12);View.part('box',View.flat('#4a5266'),k.x,k.y+.15,k.z,.7,.4,.7,g)}
    else{P('box',View.flat('#6b7284'),0,1,0,k.w,1.7,k.d);P('box',View.flat('#e8b21e'),0,.32,0,k.w+.06,.24,k.d+.06);const sp=View.meshes(this.spikes(k.w,k.d),o);sp.rotation.x=Math.PI;sp.position.y=.2;sp.scale.set(k.w/(Math.max(2,Math.round(k.w/.55))*.55),.3,k.d/(Math.max(2,Math.round(k.d/.55))*.55));P('box',View.flat('#3a4152'),0,5.8,0,.5,8,.5);View.part('box',View.flat('#5a2330'),k.x,k.y+.012,k.z,k.w,.03,k.d,g).castShadow=false}
    o.position.set(k.x,k.y,k.z);m.kills.push({k,o});continue}
   if(k.saw)o=View.meshes(this.saw(),g);else{o=View.meshes(this.spikes(k.w,k.d),g);const nx=Math.max(2,Math.round(k.w/.55)),nz=Math.max(2,Math.round(k.d/.55));o.scale.set(k.w/(nx*.55),1,k.d/(nz*.55));View.part('box',View.flat('#5a2330'),k.x,k.y+.012,k.z,k.w,.03,k.d,g).castShadow=false}o.position.set(k.x,k.y,k.z);m.kills.push({k,o})}
  // level sign
  const c=document.createElement('canvas');c.width=512;c.height=128;const q=c.getContext('2d');q.textAlign='center';q.lineJoin='round';q.strokeStyle='#111a2e';q.lineWidth=14;q.font='900 62px system-ui';q.strokeText('LEVEL '+l.n,256,60);q.fillStyle='#ffc43d';q.fillText('LEVEL '+l.n,256,60);q.lineWidth=9;const name=l.names.join(' + ');q.font='800 '+Math.min(32,Math.floor(900/name.length))+'px system-ui';q.strokeText(name,256,108);q.fillStyle='#fff';q.fillText(name,256,108);
  m.map=new THREE.CanvasTexture(c);const s=new THREE.Sprite(m.mat=new THREE.SpriteMaterial({map:m.map,transparent:true,depthWrite:false}));s.scale.set(4.6,1.15,1);s.position.set(l.x+Math.sin(l.yaw)*-1.9,l.y+4,l.z+Math.cos(l.yaw)*-1.9);g.add(s);return m},
 frame(dt){const r=G.run;if(!r)return;if(r.net)Online.frame();const t=r.clock,lo=Math.max(0,r.at-1),hi=Math.min(r.total-1,r.at+3),now=performance.now()/1000%600;if(this.lavaMat)this.lavaMat.uniforms.uTime.value=now;if(this.jet)this.jet[1].uniforms.uTime.value=now;
  for(const[i,m]of r.view)if(i<lo||i>hi){View.scene.remove(m.g);m.trim.dispose();m.map.dispose?.();m.mat.dispose?.();r.view.delete(i)}
  for(let i=lo;i<=hi;i++){let m=r.view.get(i);if(!m)r.view.set(i,m=this.model(r.levels[i]));
   for(const{w,spin}of m.wheels||[])spin.rotation.z=-(t/w.T)*Math.PI*2;
   for(const{d,mesh,top,belt}of m.dyn){const b=d.b;mesh.position.set((b.x0+b.x1)/2,(b.y0+b.y1)/2,(b.z0+b.z1)/2);
    if(d.kind==='vanish'){const age=d.since?t-d.since:0;mesh.visible=d.solid;mesh.material=View.flat(d.since?'#ff5a3a':'#e0a23a');if(d.since&&d.solid)mesh.position.y+=Math.sin(t*70)*.03*clamp(age/d.hold,0,1)}
    else if(d.kind==='blink'){const p=((t+d.off)/d.T)%1,left=(d.part-p)*d.T;mesh.visible=d.solid&&!(left<.6&&Math.sin(t*34)>.25);mesh.material=View.flat(left<.6?'#ff7ad0':'#b05ad8')}
    else if(d.kind==='safe'||d.kind==='fake'){const p=t%d.cycle,on=p<d.show&&d.kind==='safe';mesh.material=View.flat(on?'#4fe08a':'#6a7fd6');if(d.since){const age=t-d.since;mesh.visible=age<.8;mesh.position.y-=age*age*14}}
    else if(belt)belt.q.forEach((q,i)=>{const w=((i/belt.q.length+t*belt.k/belt.len)%1-.5)*(belt.len-.6);q.position.x=d.x+belt.dir[0]*w;q.position.z=d.z+belt.dir[1]*w})
    else if(top){const k=Math.max(0,1-(t-(d.hit??-9))*4);top.position.y=b.y1+.05+k*.35}}
   for(const{k,o}of m.kills){
    if(k.spin)o.rotation.y=this.spinAt(k,t);
    else if(k.ball)o.rotation.set(0,0,0),k.hx?o.rotation.x=-this.ballAt(k,t)[3]*k.hx:o.rotation.z=-this.ballAt(k,t)[3]*k.hz;
    else if(k.crush){const y=this.crushAt(k,t),p=((t+k.off)/k.T)%1;o.position.set(k.x+(p>.38&&p<.5?Math.sin(t*70)*.05:0),k.y+y,k.z)}
    else if(k.laser&&k.move){o.position.set(k.x,k.y,k.z);if(o.posts)o.posts.position.copy(o.position)}
    else if(k.laser){const p=((t+k.off)/k.T)%1;o.visible=p<k.part||p>1-.45/k.T&&Math.sin(t*50)>.2;const q=p<k.part?1:.3;o.scale.set(k.w>k.d?1:q,1,k.w>k.d?q:1)}
    else if(k.jet){const w=this.spikeShow(k,t);o.visible=w>.02;o.scale.y=Math.max(.02,w)}
    else if(k.saw){o.position.set(k.x,k.y,k.z);o.rotation.y=t*6;o.rotation.x=0}else if(k.T){const w=this.spikeShow(k,t);o.visible=w>.02;o.scale.y=Math.max(.02,w)}}}
  if(!r.box)r.box=this.shell();{const U=r.box.material.uniforms,z=RUN_ZONES[r.levels[r.at].zone].light;U.uTime.value=t%600;(this.tint||(this.tint=new THREE.Vector3())).set(...z);U.uLight.value.lerp(this.tint,1-Math.exp(-dt*1.6))}View.scene.fog.near=40;View.scene.fog.far=190;if(View.sky)View.sky.visible=false;
  // a soft disc right below you, to judge landings by
  const me=G.me,y=World.ground(me.x,me.y,me.z,.45);if(!r.shadow){r.shadow=new THREE.Mesh(View.geo.cyl,new THREE.MeshBasicMaterial({color:0x101522,transparent:true,opacity:.4,depthWrite:false}));r.shadow.userData.own=false;View.scene.add(r.shadow)}
  r.shadow.visible=y>RUN_LAVA;r.shadow.position.set(me.x,y+.03,me.z);const s=clamp(.42-(me.y-y)*.03,.2,.42);r.shadow.scale.set(s,.02,s);
  r.flash=Math.max(0,r.flash-dt*3.2);$('hurt').style.opacity=r.flash*(SAVE.lowFlash?.25:.8);this.hud()}
};
