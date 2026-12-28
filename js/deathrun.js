'use strict';
// Deathrun: a floating parkour course over lava. It has its own world, rules, HUD and records, and nothing here runs in other modes.
const RUN_DIFF={easy:{n:'Easy',lo:0,hi:.42},normal:{n:'Normal',lo:.14,hi:.72},hard:{n:'Hard',lo:.34,hi:1}};
const RUN_LAVA=-.5;                    // touching this height is death
const runTime=s=>{const m=Math.floor(s/60),r=s-m*60;return m+':'+(r<10?'0':'')+r.toFixed(2)};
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
  const box=(u,len,v,wid,y,mat,o)=>{const[x,z]=at(u+len/2,v);return World.add(x,y-.6,z,f.hx?len:wid,.6,f.hx?wid:len,mat,Object.assign({hp:1e9},o))};
  const go=(u,v,y)=>{const[x,z]=at(u,v);L.path.push(()=>({x,y,z}))},follow=b=>L.path.push(()=>({x:(b.x0+b.x1)/2,y:b.y1,z:(b.z0+b.z1)/2,b}));
  const share=()=>.44+.34*h,rise=(up,down)=>{let d=rnd(-down,up);if(f.y+d>15)d=-Math.abs(d);if(f.y+d<6)d=Math.abs(d);return d};
  const SOLID=['#8f98ab','#a88f6b','#6f8fa8','#a87a6b','#7f8a6b'],tone=()=>SOLID[(levels.length-1)%SOLID.length];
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
   bounce:['Bounce house',()=>{const n=1+Math.round(h*1.6);for(let i=0;i<n;i++){const s=mix2(2.6,1.7),pow=mix2(13,14.5),down=f.y>10;hop(s+1.6,2.4,.7);const pad=box(f.u,s,0,s,f.y,'#4fd06a');dyn(pad,'bounce',{pow});follow(pad);f.u+=s+mix2(3,5.4);f.y+=down?-1.5:mix2(2.2,2.9);const w=mix2(3.6,2.6);box(f.u,w,0,w,f.y,tone());go(f.u+w/2,0,f.y);f.u+=w}}]};
  const early=['gaps','spikes','bounce','sliders','beam','vanish','snap','precise','blink','lift','ferry'];let bag=[];
  const draw=()=>{if(!bag.length){bag=[...early];for(let i=bag.length-1;i>0;i--){const j=rnd(0,i+1)|0;[bag[i],bag[j]]=[bag[j],bag[i]]}}return bag.pop()};
  for(let i=0;i<total;i++){const p=total>1?i/(total-1):0;h=diff.lo+(diff.hi-diff.lo)*Math.pow(p,1.15);const level=L={n:i+1,path:[],kills:[],dyn:[],names:[],h};levels.push(L);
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
  for(const l of levels)for(const k of l.kills)if(k.saw){k.bx=k.x;k.bz=k.z}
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
uniform vec3 uFog;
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
 color = mix( color, vec3( 0.03, 0.03, 0.05 ), seam );
 // bolts in the corners of each panel
 vec2 bolt = abs( edge - 0.5 );
 color += vec3( 0.16 ) * ( 1.0 - smoothstep( 0.09, 0.13, length( bolt ) ) );
 if( roof ){
  float strip = 1.0 - smoothstep( 0.30, 0.42, abs( q.y - 0.5 ) * size.y );
  float on = 0.75 + 0.25 * step( 0.12, hash( cell + floor( uTime * 7.0 ) ) );
  color = mix( color, vec3( 0.80, 0.86, 1.0 ) * on, strip * step( 0.35, tone ) );
 } else {
  // violet light line along the walls, hazard stripes just above the lava, and its heat fading upwards
  float line = exp( -abs( vP.y - 19.0 ) * 3.2 );
  color += vec3( 0.55, 0.30, 1.0 ) * line * 1.25 + vec3( 0.20, 0.10, 0.42 ) * exp( -abs( vP.y - 19.0 ) * 0.45 ) * 0.5;
  if( vP.y > 1.2 && vP.y < 2.6 ) color = mix( vec3( 0.06 ), vec3( 0.98, 0.72, 0.12 ), step( 0.5, fract( ( p.x + vP.y ) * 0.42 ) ) ) * 0.85;
  float heat = exp( -max( vP.y + 1.0, 0.0 ) * 0.20 ) * ( 0.88 + 0.12 * sin( uTime * 2.2 + p.x * 0.35 ) );
  color += vec3( 1.0, 0.34, 0.06 ) * heat * 0.95;
 }
 gl_FragColor = vec4( mix( color, uFog, smoothstep( 55.0, 190.0, vD ) ), 1.0 );
}`,
 shell(){const Q=this.course.shell.quads,pos=[];for(const[a,b,c,d]of Q)pos.push(...a,...b,...c,...a,...c,...d);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(pos),3));
  const m=new THREE.Mesh(g,new THREE.ShaderMaterial({vertexShader:this.BOX_V,fragmentShader:this.BOX_F,side:THREE.DoubleSide,uniforms:{uTime:{value:0},uRoof:{value:this.ROOF},uFog:{value:new THREE.Vector3(.16,.06,.07)}}}));m.frustumCulled=false;m.userData.own=true;View.scene.add(m);return m},
 // ---- a run ----
 begin(){const c=this.course,me=G.me;G.run={levels:c.levels,goal:c.goal,total:c.total,diff:c.diff,key:this.key(),at:0,t:0,clock:0,started:false,deaths:0,here:0,buf:0,coyote:0,rose:false,view:new Map(),flash:0,hudAt:0,done:false};
  G.phase='play';Object.assign(G.rules,{build:false,overshield:false,infinite:false,god:true,noClimb:true});me.slots=[null,null,null,null,null,null];me.sel=0;me.st=null;me.mats=0;this.spawn();$('arena').classList.add('deathrun');this.hud(true);
  UI.toast(PC.on?'Hold '+keyName(SAVE.keys.sprint).toUpperCase()+' to sprint. The clock starts when you move':'Push the stick all the way to sprint. The clock starts when you move');UI.toastT=5;if(Online.race)Online.loaded()},
 leave(){$('arena').classList.remove('deathrun')},
 spawn(){const r=G.run,l=r.levels[r.at],me=G.me;Object.assign(me,{x:l.x,z:l.z,y:l.y,vx:0,vy:0,vz:0,slide:0,crouch:false,mantle:null,air:0,yaw:l.yaw,hp:100,alive:true});G.yaw=l.yaw;G.pitch=-.22;r.buf=r.coyote=0;r.rose=false;
  for(const k of[r.at-1,r.at,r.at+1])for(const d of r.levels[k]?.dyn||[])if(d.kind==='vanish'){d.since=0;this.solid(d,true)}},
 die(why){const r=G.run,me=G.me;r.deaths++;r.flash=1;View.puff(me.x,me.y+1,me.z,why==='lava'?0xff7a2a:0xffffff);View.puff(me.x,me.y+.5,me.z,0xff4d3a);Sound.noise(why==='lava'?420:1800,.35,.5);Sound.tone(150,.3,.25);App.jumpQ=false;this.spawn();this.hud(true)},
 // Put a box in or out of the collision grid.
 solid(d,on){if(d.solid===on)return;d.solid=on;const b=d.b;World.cells(b,k=>{let c=World.grid.get(k);if(on){if(!c)World.grid.set(k,c=[]);if(!c.includes(b))c.push(b)}else if(c){const i=c.indexOf(b);if(i>=0)c.splice(i,1)}})},
 shift(d,dx,dy,dz){const b=d.b;if(!dx&&!dy&&!dz)return;const was=d.solid,c=v=>Math.floor(v/CELL),same=c(b.x0)===c(b.x0+dx)&&c(b.x1)===c(b.x1+dx)&&c(b.z0)===c(b.z0+dz)&&c(b.z1)===c(b.z1+dz);if(was&&!same)this.solid(d,false);b.x0+=dx;b.x1+=dx;b.y0+=dy;b.y1+=dy;b.z0+=dz;b.z1+=dz;if(was&&!same)this.solid(d,true)},
 stands(b){const me=G.me;return me.vy<=.01&&Math.abs(me.y-b.y1)<.12&&me.x>b.x0-.32&&me.x<b.x1+.32&&me.z>b.z0-.32&&me.z<b.z1+.32},
 ease:t=>.5-.5*Math.cos(t*Math.PI*2),
 // Where a moving platform is at a moment: a smooth there-and-back.
 offset(d,t){const w=this.ease(((t+(d.off||0))/d.T)%1);return d.kind==='slide'?[-d.hz*d.amp*(w*2-1),0,d.hx*d.amp*(w*2-1)]:d.kind==='lift'?[0,d.amp*w,0]:(()=>{const p=((t+(d.off||0))/d.T)%1,q=p<.5?smooth(clamp((p-.08)/.34,0,1)):1-smooth(clamp((p-.58)/.34,0,1));return[d.hx*d.amp*q,0,d.hz*d.amp*q]})()},
 spikeUp(k,t){if(!k.T||k.saw)return 1;const p=((t+k.off)/k.T)%1;return p<k.part?1:0},
 // 0 hidden, 1 fully out, with a short poke as a warning just before they snap up
 spikeShow(k,t){if(!k.T)return 1;const p=((t+k.off)/k.T)%1,warn=.38/k.T;return p<k.part?Math.min(1,p*k.T/.05):p>1-warn?.28:Math.max(0,1-(p-k.part)*k.T/.12)},
 blinkOn(d,t){return((t+d.off)/d.T)%1<d.part},
 update(dt){const r=G.run,me=G.me;if(r.done)return;me.stamina=100;me.hp=100;me.sh=0;if(r.net&&Online.hold())return;r.clock=r.net?Online.time(dt,r.clock):r.clock+dt;const t=r.clock;
  if(!r.started&&Math.hypot(me.x-r.levels[0].x,me.z-r.levels[0].z)>.25)r.started=true;if(r.net)r.t=r.clock;else if(r.started)r.t+=dt;
  const lo=Math.max(0,r.at-1),hi=Math.min(r.total-1,r.at+3);
  for(let i=lo;i<=hi;i++)for(const d of r.levels[i].dyn){const b=d.b;
   if(d.T&&d.kind!=='blink'){const[ox,oy,oz]=this.offset(d,t),nx=d.x+ox-(b.x0+b.x1)/2,ny=d.y+oy-b.y0,nz=d.z+oz-(b.z0+b.z1)/2,ride=this.stands(b);this.shift(d,nx,ny,nz);
    if(ride){const wall=World.blocker(me.x+nx,me.y+Math.max(0,ny)+.05,me.z+nz,tall(me),.45);if(!wall||wall===b){me.x+=nx;me.z+=nz}me.y=b.y1;if(me.vy<0)me.vy=0}}
   else if(d.kind==='vanish'){if(!d.since&&this.stands(b)){d.since=t;Sound.noise(2600,.08,.2)}if(d.since){const age=t-d.since;if(age>d.hold+d.back){d.since=0;this.solid(d,true)}else if(age>d.hold&&d.solid){this.solid(d,false);Sound.noise(900,.2,.25)}}}
   else if(d.kind==='blink')this.solid(d,this.blinkOn(d,t));
   else if(d.kind==='bounce'&&this.stands(b)){me.vy=d.pow;me.y+=.06;me.slide=0;d.hit=t;r.rose=true;r.buf=0;Sound.tone(330,.12,.22);Sound.tone(620,.22,.16)}}
  tickActor(me,dt);
  if(me.y<RUN_LAVA){this.die('lava');return}
  for(let i=lo;i<=Math.min(hi,r.at+1);i++)for(const k of r.levels[i].kills){if(k.saw){const w=Math.sin((t+k.off)/k.T*Math.PI*2)*k.amp;k.x=k.bx-k.hz*w;k.z=k.bz+k.hx*w}else if(!this.spikeUp(k,t))continue;
   // a little smaller than it looks, so near misses count as misses
   if(Math.abs(me.x-k.x)<k.w/2+.1&&Math.abs(me.z-k.z)<k.d/2+.1&&me.y<k.y+k.h-.12&&me.y+tall(me)>k.y+.1){this.die('spike');return}}
  // checkpoints: any later one counts, so nothing is lost by skipping ahead
  for(let i=Math.min(r.total-1,r.at+2);i>r.at;i--){const l=r.levels[i];if(Math.abs(me.x-l.x)<2.6&&Math.abs(me.z-l.z)<2.6&&Math.abs(me.y-l.y)<.3){r.at=i;Sound.tone(660,.18,.2);setTimeout(()=>Sound.tone(990,.28,.18),80);UI.toast('Checkpoint · Level '+l.n);UI.toastT=1.4;this.hud(true);break}}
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
 model(l){const g=new THREE.Group(),m={g,dyn:[],kills:[]};View.scene.add(g);const box=(d,c)=>{const b=d.b;return View.part('box',View.flat(c),0,0,0,b.x1-b.x0,b.y1-b.y0,b.z1-b.z0,g)};
  for(const d of l.dyn){const o={d,mesh:box(d,{slide:'#3aa0d8',ferry:'#3aa0d8',lift:'#3aa0d8',vanish:'#e0a23a',blink:'#b05ad8',bounce:'#2f7a45'}[d.kind])};if(d.kind==='bounce'){const s=d.b.x1-d.b.x0;o.top=View.part('cyl',View.glow('#7dff9a'),d.x,d.b.y1+.05,d.z,s*.4,.1,s*.4,g);o.top.castShadow=false}m.dyn.push(o)}
  for(const k of l.kills){let o;if(k.saw)o=View.meshes(this.saw(),g);else{o=View.meshes(this.spikes(k.w,k.d),g);const nx=Math.max(2,Math.round(k.w/.55)),nz=Math.max(2,Math.round(k.d/.55));o.scale.set(k.w/(nx*.55),1,k.d/(nz*.55));View.part('box',View.flat('#5a2330'),k.x,k.y+.012,k.z,k.w,.03,k.d,g).castShadow=false}o.position.set(k.x,k.y,k.z);m.kills.push({k,o})}
  // level sign
  const c=document.createElement('canvas');c.width=512;c.height=128;const q=c.getContext('2d');q.textAlign='center';q.lineJoin='round';q.strokeStyle='#111a2e';q.lineWidth=14;q.font='900 62px system-ui';q.strokeText('LEVEL '+l.n,256,60);q.fillStyle='#ffc43d';q.fillText('LEVEL '+l.n,256,60);q.lineWidth=9;const name=l.names.join(' + ');q.font='800 '+Math.min(32,Math.floor(900/name.length))+'px system-ui';q.strokeText(name,256,108);q.fillStyle='#fff';q.fillText(name,256,108);
  m.map=new THREE.CanvasTexture(c);const s=new THREE.Sprite(m.mat=new THREE.SpriteMaterial({map:m.map,transparent:true,depthWrite:false}));s.scale.set(4.6,1.15,1);s.position.set(l.x+Math.sin(l.yaw)*-1.9,l.y+4,l.z+Math.cos(l.yaw)*-1.9);g.add(s);return m},
 frame(dt){const r=G.run;if(!r)return;if(r.net)Online.frame();const t=r.clock,lo=Math.max(0,r.at-1),hi=Math.min(r.total-1,r.at+3);
  for(const[i,m]of r.view)if(i<lo||i>hi){View.scene.remove(m.g);m.map.dispose?.();m.mat.dispose?.();r.view.delete(i)}
  for(let i=lo;i<=hi;i++){let m=r.view.get(i);if(!m)r.view.set(i,m=this.model(r.levels[i]));
   for(const{d,mesh,top}of m.dyn){const b=d.b;mesh.position.set((b.x0+b.x1)/2,(b.y0+b.y1)/2,(b.z0+b.z1)/2);
    if(d.kind==='vanish'){const age=d.since?t-d.since:0;mesh.visible=d.solid;mesh.material=View.flat(d.since?'#ff5a3a':'#e0a23a');if(d.since&&d.solid)mesh.position.y+=Math.sin(t*70)*.03*clamp(age/d.hold,0,1)}
    else if(d.kind==='blink'){const p=((t+d.off)/d.T)%1,left=(d.part-p)*d.T;mesh.visible=d.solid&&!(left<.6&&Math.sin(t*34)>.25);mesh.material=View.flat(left<.6?'#ff7ad0':'#b05ad8')}
    else if(top){const k=Math.max(0,1-(t-(d.hit??-9))*4);top.position.y=b.y1+.05+k*.35}}
   for(const{k,o}of m.kills){if(k.saw){o.position.set(k.x,k.y,k.z);o.rotation.y=t*6;o.rotation.x=0}else if(k.T){const w=this.spikeShow(k,t);o.visible=w>.02;o.scale.y=Math.max(.02,w)}}}
  if(!r.box)r.box=this.shell();r.box.material.uniforms.uTime.value=t%600;View.scene.fog.near=40;View.scene.fog.far=190;if(View.sky)View.sky.visible=false;
  // a soft disc right below you, to judge landings by
  const me=G.me,y=World.ground(me.x,me.y,me.z,.45);if(!r.shadow){r.shadow=new THREE.Mesh(View.geo.cyl,new THREE.MeshBasicMaterial({color:0x101522,transparent:true,opacity:.4,depthWrite:false}));r.shadow.userData.own=false;View.scene.add(r.shadow)}
  r.shadow.visible=y>RUN_LAVA;r.shadow.position.set(me.x,y+.03,me.z);const s=clamp(.42-(me.y-y)*.03,.2,.42);r.shadow.scale.set(s,.02,s);
  r.flash=Math.max(0,r.flash-dt*3.2);$('hurt').style.opacity=r.flash*(SAVE.lowFlash?.25:.8);this.hud()}
};
