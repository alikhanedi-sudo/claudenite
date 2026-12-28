'use strict';
// Smoke, flashbang and firebomb. They fly like the frag grenade (combat.js); what happens when they go off is here.
// Smoke is a real volume: every bullet cuts a thin hole through it that closes again, and a frag grenade blows it open for a moment.
// It hides people from bots and aim assist as well as from you, except through such a hole. All of it is wiped between rounds.
const Nades={
 SMOKE:{r:4.3,life:15},FIRE:{r:3.3,life:7,hurt:9,every:.25},LIMIT:{flash:2},IDS:['grenade','flash','smoke','molotov'],
 SAYS:{grenade:'Explodes after 2 s',flash:'Blinds whoever looks. Carry 2',smoke:'Blocks the view for 15 s',molotov:'Burns the ground for 7 s'},
 clouds:[],fires:[],white:0,
 clear(){this.clouds=[];this.fires=[];this.white=0;for(const a of G?.actors||[]){a.blind=0;if(a.bot)a.bot.nade=null}},
 // ---- going off ----
 smoke(p){const y=World.ground(p.x,p.y+.3,p.z,.3);this.clouds.push({x:p.x,y,z:p.z,t:0,seed:Math.random()*9,holes:[],blown:null});if(this.clouds.length>4)this.clouds.shift();Sound.noise(2600,1.6,.5,p,'highpass');Sound.noise(500,.8,.5,p);
  for(const f of this.fires)if(Math.hypot(f.x-p.x,f.z-p.z)<this.SMOKE.r+1)f.t=Math.max(f.t,this.FIRE.life-.3)},
 flash(p,by){Sound.noise(5200,.14,1.3,p,'highpass');Sound.noise(900,.3,1,p);for(let i=0;i<5;i++)View.puff(p.x+R(-.3,.3),p.y+R(0,.5),p.z+R(-.3,.3),0xffffff);
  for(const q of G.actors){if(!q.alive||q.st)continue;const dx=p.x-q.x,dy=p.y+.25-q.y-eye(q),dz=p.z-q.z,d=Math.hypot(dx,dy,dz)||.1;if(d>34||World.ray(q.x,q.y+eye(q),q.z,dx/d,dy/d,dz/d,d).t<d-.35)continue;
   // looking at it is worst, and with your back to it you hardly notice
   const me=q===G.me,f=dirOf(me?G.yaw:q.yaw,me?G.pitch:q.pitch||0),see=(f.x*dx+f.y*dy+f.z*dz)/d;let k=(1.12-d/38)*(see>.55?1:see>.1?.7:see>-.35?.35:.12);if(this.hides(q.x,q.y+eye(q),q.z,p.x,p.y,p.z))k*=.15;if(q!==by&&Party.friends(q,by))k*=.5;
   const t=k*4.6;if(t<.25)continue;q.blind=Math.max(q.blind||0,t);if(me){this.white=q.blind;Sound.tone(3150,Math.min(2.6,t),.1*SAVE.sfx/100)}}},
 molotov(p,by){const y=World.ground(p.x,p.y+.3,p.z,.3);if(this.hides(p.x,y+1,p.z,p.x,y+1,p.z)){Sound.noise(1800,.4,.5,p);return}this.fires.push({x:p.x,y,z:p.z,t:0,by,wait:0,seed:Math.random()*9});if(this.fires.length>5)this.fires.shift();Sound.noise(4200,.18,.8,p,'highpass');Sound.noise(420,.7,1,p)},
 size(c){const L=this.SMOKE.life;return smooth(c.t/1.1)*smooth((L-c.t)/2)},
 // Is there smoke between two points?
 hides(ax,ay,az,bx,by,bz){for(const c of this.clouds){const r=this.SMOKE.r*.86*this.size(c);if(r<1)continue;const dx=bx-ax,dy=by-ay,dz=bz-az,l=dx*dx+dy*dy+dz*dz||1,cy=c.y+1.5,t=clamp(((c.x-ax)*dx+(cy-ay)*dy+(c.z-az)*dz)/l,0,1);if(Math.hypot(ax+dx*t-c.x,(ay+dy*t-cy)*1.3,az+dz*t-c.z)>=r)continue;
   if(c.blown&&c.blown.w>1.2&&Math.hypot(ax+dx*t-c.blown.x,ay+dy*t-c.blown.y,az+dz*t-c.blown.z)<c.blown.w)continue;
   // a hole helps only somebody looking straight down it
   const w=r/Math.sqrt(l),through=c.holes.some(h=>h.w>.16&&[-.8,0,.8].every(k=>{const u=clamp(t+k*w,0,1),x=ax+dx*u-h.x,y=ay+dy*u-h.y,z=az+dz*u-h.z,q=x*h.dx+y*h.dy+z*h.dz;return Math.hypot(x-h.dx*q,y-h.dy*q,z-h.dz*q)<h.w}));if(!through)return true}return false},
 // A bullet went from o to e.
 pierce(o,e){for(const c of this.clouds){const dx=e.x-o.x,dy=e.y-o.y,dz=e.z-o.z,l=Math.hypot(dx,dy,dz)||1,t=clamp(((c.x-o.x)*dx+(c.y+1.5-o.y)*dy+(c.z-o.z)*dz)/l/l,0,1);if(Math.hypot(o.x+dx*t-c.x,o.y+dy*t-c.y-1.5,o.z+dz*t-c.z)>this.SMOKE.r)continue;c.holes.push({x:o.x,y:o.y,z:o.z,dx:dx/l,dy:dy/l,dz:dz/l,t:0,w:0});if(c.holes.length>8)c.holes.shift()}},
 blow(p,r){for(const c of this.clouds)if(Math.hypot(p.x-c.x,p.z-c.z)<r+this.SMOKE.r*.6)c.blown={x:p.x,y:p.y+.6,z:p.z,t:0,w:0}},
 burning(a,more=0){return this.fires.find(f=>Math.hypot(a.x-f.x,a.z-f.z)<this.FIRE.r+more&&Math.abs(a.y-f.y)<1.6&&f.t<this.FIRE.life-.4)},
 tick(dt){for(const c of this.clouds){c.t+=dt;for(const h of c.holes){h.t+=dt;h.w=.34*Math.min(1,h.t/.05)*smooth((1.9-h.t)/1.2)}c.holes=c.holes.filter(h=>h.t<1.9);const b=c.blown;if(b){b.t+=dt;b.w=3.4*smooth(b.t/.16)*smooth((3.6-b.t)/2.2);if(b.t>3.6)c.blown=null}}this.clouds=this.clouds.filter(c=>c.t<this.SMOKE.life);
  for(const f of this.fires){f.t+=dt;f.wait-=dt;if(f.wait<=0){f.wait=this.FIRE.every;Sound.noise(R(700,2600),.12,.22,f);const was=Bomb.blast;Bomb.blast=true;for(const q of G.actors)if(q.alive&&!q.st&&Math.hypot(q.x-f.x,q.z-f.z)<this.FIRE.r&&Math.abs(q.y-f.y)<1.6)damage(q,this.FIRE.hurt*(q===f.by?.6:1),f.by,false,false,'leg');Bomb.blast=was}}this.fires=this.fires.filter(f=>f.t<this.FIRE.life);
  for(const a of G.actors)if(a.blind>0)a.blind-=dt;this.white=G.me.alive?Math.max(0,G.me.blind||0):0},
 // ---- drawing ----
 draw(){const V=View,S=V.scene;if(!S)return;
  if(!this.flames||this.flames.parent!==S){this.smokes=[];const cone=new THREE.ConeGeometry(.5,1,7,3,true),Q=cone.attributes.position,col=[];cone.translate(0,.5,0);for(let i=0;i<Q.count;i++){const h=Q.getY(i),k=.55+Math.sin(Math.min(1,h*1.6)*Math.PI*.75)*.6;Q.setX(i,Q.getX(i)*k);Q.setZ(i,Q.getZ(i)*k);col.push(1,h<.35?.86-h*.6:h<.7?.56:.26,h<.35?.38-h*.8:.06)}cone.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
   this.flames=new THREE.InstancedMesh(cone,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide}),200);this.glow=[0,1,2,3,4].map(()=>{const m=new THREE.Mesh(new THREE.CircleGeometry(1,28),new THREE.MeshBasicMaterial({color:0xff7a1e,transparent:true,opacity:.4,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-6}));m.rotation.x=-Math.PI/2;S.add(m);return m});
   this.flames.frustumCulled=false;this.flames.count=0;S.add(this.flames)}
  const d=this.dummy||(this.dummy=new THREE.Object3D()),eyeAt=V.cam.position,R0=this.SMOKE.r;
  this.clouds.forEach((c,i)=>{const m=this.smokes[i]||(this.smokes[i]=this.volume(S)),u=m.material.uniforms,g=this.size(c),r=R0*(.3+.7*g),inside=Math.hypot(eyeAt.x-c.x,(eyeAt.y-c.y-1.4)*1.1,eyeAt.z-c.z)<r*1.75;m.visible=true;m.position.set(c.x,c.y+1.5,c.z);m.scale.setScalar(r*2.5);
   u.at.value.set(c.x,c.y+1.5,c.z,r);u.floorY.value=c.y-.25;u.time.value=c.t;u.seed.value=c.seed;u.thick.value=g;const f=S.fog;if(f){u.fogA.value.set(f.near,f.far);u.fogC.value.copy(f.color)}const[a,e]=V.sunAt;u.sun.value.set(a,e,20).normalize();u.warm.value.copy(V.sun.color);
   for(let k=0;k<8;k++){const h=c.holes[k];u.holeP.value[k].set(h?h.x:0,h?h.y:-999,h?h.z:0,h?Math.max(.001,h.w):.001);u.holeD.value[k].set(h?h.dx:0,h?h.dy:0,h?h.dz:1)}const b=c.blown;u.blast.value.set(b?b.x:0,b?b.y:-999,b?b.z:0,b?Math.max(.01,b.w):.01);
   if(m.material.depthTest===inside){m.material.depthTest=!inside;m.material.side=inside?THREE.BackSide:THREE.FrontSide;m.material.needsUpdate=true}});for(let i=this.clouds.length;i<this.smokes.length;i++)this.smokes[i].visible=false;
  let k=0;this.glow.forEach((m,i)=>{const f=this.fires[i];m.visible=!!f;if(!f)return;const g=smooth(f.t/.35)*smooth((this.FIRE.life-f.t)/.8);m.position.set(f.x,f.y+.05,f.z);m.scale.setScalar(this.FIRE.r*g);m.material.opacity=.36+.08*Math.sin(f.t*17);
   for(let j=0;j<40;j++){const a=j*2.39996+f.seed,r=this.FIRE.r*.96*Math.sqrt((j+.5)/40),x=f.x+Math.cos(a)*r*g,z=f.z+Math.sin(a)*r*g,q=.5+.5*Math.sin(f.t*(9+j%5*2)+j*3),s=(.42+(j%4)*.1)*g;d.position.set(x,World.height(x,z)-.03>f.y+1?f.y:World.height(x,z)-.03,z);d.rotation.set(Math.sin(f.t*7+j)*.14,j,Math.cos(f.t*6+j*2)*.14);d.scale.set(s,Math.max(.01,(1.35-r/this.FIRE.r*.6)*(.5+q*.7)*g),s);d.updateMatrix();this.flames.setMatrixAt(k++,d.matrix)}});
  this.flames.count=k;this.flames.instanceMatrix.needsUpdate=true;
  // After a flash there is nothing but light.
  const e=$('flashed'),o=clamp(this.white/1.7,0,1),key=o.toFixed(2);if(key!==this.shown){this.shown=key;e.style.opacity=o;e.style.background=SAVE.lowFlash?'#2b3038':'#fff'}},
 // One cloud: a box whose shader walks through the smoke, adding up how thick it is and how much sun gets in.
 volume(S){const steps=SAVE.potato||SAVE.quality==='low'?11:SAVE.quality==='high'?26:18,v4=()=>new THREE.Vector4(),v3=()=>new THREE.Vector3(),m=new THREE.Mesh(this.cube||(this.cube=new THREE.BoxGeometry(1,1,1)),new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{at:{value:v4()},floorY:{value:0},time:{value:0},seed:{value:0},thick:{value:1},sun:{value:v3()},warm:{value:new THREE.Color()},fogA:{value:new THREE.Vector2(1e3,2e3)},fogC:{value:new THREE.Color()},holeP:{value:Array.from({length:8},v4)},holeD:{value:Array.from({length:8},v3)},blast:{value:v4()}},
  vertexShader:'varying vec3 vAt;void main(){vec4 w=modelMatrix*vec4(position,1.);vAt=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader:`varying vec3 vAt;uniform vec4 at,holeP[8],blast;uniform vec3 holeD[8],sun,warm,fogC;uniform vec2 fogA;uniform float floorY,time,seed,thick;
 float lumps(vec3 p){float a=0.;a+=dot(sin(p*1.25),cos(p.yzx*1.05))*.5;p=p.zxy*2.13+a*.55;a+=dot(sin(p),cos(p.yzx*1.13))*.26;p=p.zxy*2.21+a*.4;a+=dot(sin(p),cos(p.yzx))*.12;return a;}
 float dense(vec3 p){vec3 q=(p-at.xyz)/at.w;q.y*=1.12;float e=1.-length(q);if(e<-.25)return 0.;float n=lumps(p*.95+vec3(seed+time*.13,seed*2.-time*.2,time*.09));return smoothstep(0.,.3,e+n*.17)*thick;}
 float cut(vec3 p){float k=smoothstep(blast.w*.72,blast.w,distance(p,blast.xyz));for(int i=0;i<8;i++){float w=holeP[i].w;if(w<.01)continue;vec3 d=p-holeP[i].xyz;d-=holeD[i]*dot(d,holeD[i]);k*=smoothstep(w*.45,w,length(d));}return k;}
 void main(){vec3 o=cameraPosition,d=normalize(vAt-o),q=o-at.xyz;float R=at.w*1.22,b=dot(q,d),h=b*b-dot(q,q)+R*R;if(h<0.)discard;h=sqrt(h);float t0=max(0.,-b-h),t1=-b+h;if(d.y<-.001)t1=min(t1,(floorY-o.y)/d.y);if(t1<=t0)discard;
  float s=(t1-t0)/float(${steps}),t=t0+s*fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584)))),left=1.;vec3 sum=vec3(0.);
  for(int i=0;i<${steps};i++){vec3 p=o+d*t;float a=dense(p);if(a>.01){a*=cut(p);float lit=exp(-dense(p+sun*.75)*1.1-dense(p+sun*1.7)*.8),up=clamp((p.y-floorY)/(at.w*1.5),0.,1.);vec3 c=mix(vec3(.36,.38,.41),vec3(.6,.62,.65),up)+warm*lit*.5;float k=1.-exp(-a*s*3.6);sum+=c*k*left;left*=1.-k;if(left<.012)break;}t+=s;}
  float A=1.-left;if(A<.004)discard;vec3 c=sum/A;c=mix(c,fogC,smoothstep(fogA.x,fogA.y,distance(o,at.xyz)));gl_FragColor=vec4(c,A>.97?1.:A);
  #include <encodings_fragment>
 }`}));m.frustumCulled=true;m.renderOrder=6;S.add(m);return m},
 // ---- how bots use them ----
 // The throw that lands on p, or null when something is in the way.
 lob(a,p){const y0=a.y+eye(a),yaw=Math.atan2(p.x-a.x,p.z-a.z),d=dist(a,p);for(const pitch of[-.05,.05,.15,.25,.37,.5,.65,.82,1]){const aim=dirOf(yaw,pitch);let x=a.x,y=y0,z=a.z,vy=aim.y*22+4,hit=false;for(let i=0;i<34;i++){const dt=.07,vx=aim.x*22,vz=aim.z*22,s=Math.hypot(vx,vy,vz)*dt;if(World.ray(x,y,z,vx*dt/s,vy*dt/s,vz*dt/s,s).t<s-.01){hit=true;break}x+=vx*dt;y+=vy*dt;z+=vz*dt;vy-=18*dt;if(y<World.height(x,z)+.05)break}const off=Math.hypot(x-a.x,z-a.z)-d*.92;if(!hit&&Math.abs(off)<2.2)return aim}return null},
 bot(a){const b=a.bot,g=G.bomb;if(!g||g.phase!=='live'&&g.phase!=='planted'||b.nade||(b.nadeAt||0)>G.t||a.task||a.reload)return;const at=id=>a.slots.findIndex(s=>s?.id===id);let p=null,id=null;
  if(b.last&&b.lost>.35&&b.lost<4){const d=dist(a,b.last);if(d>9&&d<27){id=pick(['flash','grenade','molotov'].filter(k=>at(k)>0));p=b.last}}
  if(!id&&at('smoke')>0){const c=g.phase==='planted'?g.c4:Bomb.side(a)==='sep'?Bomb.spots(g.plan)[5]:null;if(c&&(g.phase!=='planted'||Bomb.side(a)==='mil')){const d=dist(a,c);if(d>11&&d<28){id='smoke';p=c}}}
  if(!id)return;b.nadeAt=G.t+R(1.5,3);if(G.actors.some(q=>q!==a&&q.alive&&Party.friends(q,a)&&dist(q,p)<(id==='smoke'?0:6)))return;const aim=this.lob(a,p);if(aim){b.nade={i:at(id),aim,t:.45};b.nadeAt=G.t+R(5,13)}},
 // True while a bot is throwing, blind or getting out of a fire, and so does nothing else.
 busy(a,dt){const b=a.bot,n=b.nade,f=this.burning(a,.5);
  if(f){const x=a.x-f.x||.1,z=a.z-f.z,l=Math.hypot(x,z)||1;moveActor(a,x/l*5.8,z/l*5.8,{},dt);return true}
  if(a.blind>.5){b.target=null;b.nade=null;b.react=.5;a.pitch=-.25;moveActor(a,-Math.sin(a.yaw)*2,-Math.cos(a.yaw)*2,{},dt);return true}
  if(n){n.t-=dt;if(!a.slots[n.i]||n.t<-1.5){b.nade=null;return false}if(a.sel!==n.i)equip(a,n.i);a.yaw=turnTo(a.yaw,Math.atan2(n.aim.x,n.aim.z),Math.min(1,dt*14));a.pitch=Math.asin(n.aim.y);moveActor(a,0,0,{},dt);if(n.t<=0&&a.cd<=0){attack(a,n.aim);b.nade=null}return true}
  // wait for a fire ahead to burn out
  if(b.goal&&!b.target){const d=dist(a,b.goal)||1,k={x:a.x+(b.goal.x-a.x)/d*1.2,y:a.y,z:a.z+(b.goal.z-a.z)/d*1.2};if(this.burning(k,.7)){moveActor(a,0,0,{},dt);return true}}
  return false}
};
// ---- models ----
Guns.smoke=()=>{const b=new Geo(),c='#6f7a80';b.loft('matte',c,[[-.075,.03,.03],[-.07,.036,.036],[.055,.036,.036],[.062,.03,.03]],{z:.02,seg:16});b.loft('matte','#c9d2d6',[[-.02,.0366,.0366],[.012,.0366,.0366]],{z:.02,seg:16,cap:false});for(let i=0;i<4;i++){const a=i*1.571+.4;b.rod('matte','#23272b',[Math.sin(a)*.018,.0625,.02+Math.cos(a)*.018],[Math.sin(a)*.018,.0635,.02+Math.cos(a)*.018],.005,.005,8)}Nades.fuse(b);return{body:b,mag:new Geo(),muzzle:.08,sight:0}};
Guns.flash=()=>{const b=new Geo(),c='#aeb6bd';b.loft('metal','#59616a',[[-.07,.026,.026],[-.062,.034,.034],[-.045,.034,.034]],{z:.02,seg:8});b.loft('metal',c,[[-.045,.028,.028],[.04,.028,.028]],{z:.02,seg:16,cap:false});for(let j=0;j<3;j++)for(let i=0;i<6;i++){const a=i*1.047+j*.5;b.rod('matte','#1c2024',[Math.sin(a)*.0275,-.026+j*.025,.02+Math.cos(a)*.0275],[Math.sin(a)*.0288,-.026+j*.025,.02+Math.cos(a)*.0288],.0068,.0068,8)}b.loft('metal','#59616a',[[.04,.034,.034],[.056,.034,.034],[.062,.026,.026]],{z:.02,seg:8});b.loft('matte','#4a86c9',[[.044,.0346,.0346],[.05,.0346,.0346]],{z:.02,seg:8,cap:false});Nades.fuse(b);return{body:b,mag:new Geo(),muzzle:.08,sight:0}};
Nades.fuse=b=>{b.rod('metal','#8d949e',[0,.06,.02],[0,.088,.02],.013,.011,10);b.prism('metal','#b9bec6',[[.02,.09],[.052,.086],[.07,.03],[.066,-.02],[.058,-.02],[.06,.028],[.044,.074],[.02,.08]],.013);b.rod('metal','#d8d8d8',[.02,.08,.02],[.045,.09,.02],.0045,.0045,5);b.tube('metal','#d8d8d8',Array.from({length:9},(_,i)=>[.056+Math.cos(i*.785)*.012,.092+Math.sin(i*.785)*.012,.02]),[.0025,.0025],{seg:5})};
Guns.molotov=()=>{const b=new Geo();b.loft('glass','#7a9a4a',[[-.1,.03,.03],[-.095,.038,.038],[.02,.038,.038],[.05,.03,.03],[.075,.014,.014],[.12,.013,.013]],{z:.02,seg:16});b.loft('matte','#c98a2e',[[-.093,.034,.034],[0,.034,.034]],{z:.02,seg:16});b.loft('cloth','#e6dcc0',[[.112,.016,.016],[.128,.018,.018],[.14,.01,.01]],{z:.02,seg:9});b.rod('cloth','#d9cba6',[0,.13,.02],[.03,.165,.03],.012,.005,7);b.rod('cloth','#d9cba6',[0,.13,.02],[-.02,.1,.045],.011,.006,7);b.ball('glow','#ffb52e',.032,.18,.03,.012,.022,.012,{rows:5,seg:8});b.loft('matte','#b8463a',[[-.06,.0386,.0386],[-.03,.0386,.0386]],{z:.02,seg:16,cap:false});return{body:b,mag:new Geo(),muzzle:.12,sight:0}};
Object.assign(Content.ABOUT,{smoke:'A thick cloud nobody can see through, bots and aim assist included.',flash:'Blinds everyone who sees it go off, you too. Look away.',molotov:'Breaks where it lands and burns the ground for seven seconds.'});
// ---- plugging in ----
{const tick=tickShots;tickShots=function(dt){tick(dt);Nades.tick(dt)};
 const frame=View.frame;View.frame=function(...a){frame.apply(this,a);if(G?.live)Nades.draw();else if($('flashed').style.opacity>0){$('flashed').style.opacity=0;Nades.shown=''}};
 const sees=Bots.sees;Bots.sees=function(a,q){return!(a.blind>.3)&&!Nades.hides(a.x,a.y+eye(a),a.z,q.x,q.y+tall(q)*.7,q.z)&&sees.call(this,a,q)};
 const think=Bomb.think;Bomb.think=function(a){Nades.bot(a);think.call(this,a)};
 const brain=Bots.update;Bots.update=function(a,dt){if(!a.st&&!a.down&&!a.bot.passive&&!(G.bomb?.phase==='buy')&&Nades.busy(a,dt))return;brain.call(this,a,dt)};
 const round=Bomb.round;Bomb.round=function(f){Nades.clear();round.call(this,f)};
 const play=App.play;App.play=function(){play.call(this);Nades.clear()};
 const boom=explode;explode=function(p,dmg,radius,by){boom(p,dmg,radius,by);if(G.live)Nades.blow(p,radius)}}
