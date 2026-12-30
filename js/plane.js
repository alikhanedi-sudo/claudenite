'use strict';
// The transport plane: a four-engined military giant. The ramp opens before the drop, and anyone who stays aboard meets the pilot.
OUTFITS.pilot={n:'The Pilot',npc:true,color:'#59633f',pants:'#59633f',boot:'#1d1a17',gear:'#2b2f27',glove:'#3a2a1c',noPack:true,noVest:true};
const Plane={g:null,props:[],step:0,t:0,open:0,HIT:2.15,END:3.05,SEAT:-6.5,EDGE:SHIP_R*2-40,
 // ---- model ---- z is forward, y=0 is the cargo floor
 TAIL:-9,TIP:-26,
 ring(z){if(z>=20){const k=clamp((z-20)/9,0,1),r=Math.sqrt(Math.max(.0004,1-k*k));return[3.4*r,3.4*r*(1-.1*k),2.2-1.0*k]}if(z<=this.TAIL){const k=(this.TAIL-z)/(this.TAIL-this.TIP),ry=3.4-2.7*k;return[3.4-2.2*k,ry,5.6-ry]}return[3.4,3.4,2.2]},
 skin(g,inside){const lo=Geo.lo,S=lo?16:32,zs=inside?(lo?[13,-9,-20]:[13,9,5,1,-3,-7,-9,-12,-16,-20]):lo?[29,26,20,4,-9,-16,-20,-26]:[29,28.7,28,27,25.6,24,22,20,16,12,8,4,0,-4,-9,-12.5,-16,-20,-23,-26],cut=S/8,sub=inside?.16:0;
  const at=(z,i)=>{const[rx,ry,cy]=this.ring(z),a=i/S*Math.PI*2;return[Math.sin(a)*(rx-sub),cy-Math.cos(a)*(ry-sub),z]},nor=(z,i)=>{const a=i/S*Math.PI*2,s=inside?-1:1,k=z>20?(z-20)/9:z<this.TAIL?-.12:0,l=Math.hypot(1,k);return[Math.sin(a)*s/l,-Math.cos(a)*s/l,k*s/l]};
  for(let j=0;j<zs.length-1;j++)for(let i=0;i<S;i++){const z=zs[j],y=zs[j+1],m=Math.min(i,S-1-i);if(z<=this.TAIL&&y>=-20&&m<cut)continue;if(inside&&m<cut)continue;
   const up=m/(S/2),mid=(z+y)/2,n=Math.sin(i*1.7+j*2.3)+Math.sin(i*.6-j*1.1)*.9;let col=up<.3?'#a9b39c':n>.75?'#606d4a':n<-.95?'#6c7955':'#66734f',mat='matte';if(inside)col=up>.8?'#e6eae0':j%2?'#b4beb0':'#bcc6b8';
   else if(mid>24.4&&mid<27.3&&up>.6){col='#132433';mat='glass'}else if(mid>28)col='#23282b';
   const a=at(z,i),b=at(z,i+1),c=at(y,i+1),d=at(y,i),N=[nor(z,i),nor(z,i+1),nor(y,i+1),nor(y,i)];
   if(inside)g.quad(mat,col,a,b,c,d,N);else g.quad(mat,col,a,d,c,b,[N[0],N[3],N[2],N[1]])}},
 star(r,z,y){return Array.from({length:10},(_,i)=>{const a=i*Math.PI/5,q=i%2?r*.45:r;return[z+Math.sin(a)*q,y+Math.cos(a)*q]})},
 shell(){const g=new Geo(),lo=Geo.lo,olive='#66734f',dark='#3f4a35',disc=(r,z,y)=>Array.from({length:lo?8:24},(_,i)=>{const a=i/(lo?8:24)*Math.PI*2;return[z+Math.sin(a)*r,y+Math.cos(a)*r]});this.skin(g,false);
  // Wing, tail and engines.
  g.loft('matte',olive,[[-23,.1,1.1,0,3.6],[-22,.2,1.7,0,4],[-9,.42,2.7,0,4.9],[0,.55,3.1,0,5.2],[9,.42,2.7,0,4.9],[22,.2,1.7,0,4],[23,.1,1.1,0,3.6]],{seg:lo?10:18,rot:[0,0,-Math.PI/2],y:5.75});
  for(const s of[-1,1]){g.rbox('matte',dark,s*13,5.7,2.35,15,.16,.9,.05,[0,s*.045,0]);g.rbox('matte','#f2b632',s*21.4,5.75,4,.7,.46,3.5,.1)}
  g.prism('matte',olive,[[-17.5,5],[-26.4,4.9],[-28.6,14],[-24.6,14]],.5);g.prism('matte','#f2b632',[[-24.9,13],[-28.35,13],[-28.6,14],[-24.6,14]],.56);
  g.loft('matte',olive,[[-9.5,.08,.9,0,-27.6],[-8.6,.16,1.3,0,-27.2],[0,.3,2.1,0,-26.4],[8.6,.16,1.3,0,-27.2],[9.5,.08,.9,0,-27.6]],{seg:lo?8:16,rot:[0,0,-Math.PI/2],y:14.1});
  g.prism('matte','#26314d',disc(1.45,-24.6,9.6),.6);g.prism('matte','#ffd257',this.star(1.2,-24.6,9.6),.68);
  for(const x of[-15,-8,8,15]){const z=5.1-Math.abs(x)*.05;g.loft('matte',olive,[[z-3.4,.12,.16,0,-5.2],[z-2,.62,.7,0,-5.05],[z+1.5,.88,.95,0,-4.95],[z+4,.8,.84,0,-4.95],[z+4.5,.6,.62,0,-4.95]],{seg:lo?8:18,sub:lo?1:2,rot:[Math.PI/2,0,0],x});g.rod('matte',dark,[x,4.95,z+3.9],[x,4.95,z+4.55],.83,.62,lo?6:18);g.rbox('metal','#1b1e20',x+(x>0?.8:-.8),4.75,z-.6,.22,.24,1.1,.06)}
  // Wheel housings, stripe, windows and side markings.
  for(const s of[-1,1]){g.loft('matte','#8b9678',[[-6,.15,.2,0,.4],[-4.4,.8,.95,0,.5],[0,.95,1.15,0,.55],[4.4,.8,.95,0,.5],[6,.15,.2,0,.4]],{seg:lo?8:16,sub:lo?1:3,rot:[Math.PI/2,0,0],x:s*3.15,z:1});
   g.prism('matte','#26314d',disc(1.15,13,3),.1,s*3.36);g.prism('matte','#ffd257',this.star(.95,13,3),.16,s*3.38);if(!lo)for(let i=0;i<5;i++)g.ball('glass','#132433',s*3.3,3.2,9-i*2.6,.12,.24,.24,{rows:5,seg:12});g.rbox('matte','#f2b632',s*2.95,3.9,18.4,.12,1.9,.18,.03)}
  return g},
 hold(){const g=new Geo(),lo=Geo.lo;this.skin(g,true);g.rbox('metal','#5b635f',0,-.1,2,5.3,.2,22,.02);for(const x of[-.85,.85])g.rbox('metal','#444b48',x,.012,2,.14,.03,21.8,.005);for(const x of[-2.05,2.05])g.rbox('matte','#f2b632',x,.012,2,.09,.024,21.8,.004);
  for(let i=0;i<(lo?0:10);i++)g.rbox('matte',i%2?'#1d2230':'#ffc43d',-2.25+.25+i*.5,.018,-8.7,.5,.03,.45,.004);
  // Bulkhead with the cockpit door.
  g.loft('matte','#7e8a7c',[[12.9,3.24,3.24],[13.1,3.24,3.24]],{seg:lo?12:28,rot:[Math.PI/2,0,0],y:2.2});g.rbox('matte','#4c5650',0,1.05,12.86,1.25,2.1,.1,.03);g.rbox('metal','#cfd3d8',.42,1.05,12.78,.08,.24,.06,.02);g.rbox('glass','#ffe2a0',0,1.65,12.8,.45,.35,.04,.02);
  if(!lo)for(let z=-7.6;z<12;z+=2.2)for(let i=8;i<24;i++){const a=i/32*Math.PI*2,b=(i+1)/32*Math.PI*2,r=3.16;g.rod('matte','#6f7a6c',[Math.sin(a)*r,2.2-Math.cos(a)*r,z],[Math.sin(b)*r,2.2-Math.cos(b)*r,z],.085,.085,5)}
  // Webbing seats down both walls, a static line, and cargo up front.
  for(const s of[-1,1]){g.rbox('cloth','#b23a34',s*2.6,.55,1.6,.62,.07,18,.02);g.rbox('cloth','#b23a34',s*2.95,1.2,1.6,.06,.9,18,.02);if(!lo)for(let z=-7;z<=10;z+=1.1){g.rod('metal','#9aa39d',[s*2.32,0,z],[s*2.32,.56,z],.025,.025,5);g.rbox('cloth','#8d2a26',s*2.9,1.2,z,.07,.92,.07,.01)}g.rod('metal','#cfd3d8',[s*1.7,3.75,-8.5],[s*1.7,3.75,12.6],.03,.03,5)}
  g.rbox('wood','#8a6a42',-1.35,.7,10.6,1.5,1.4,1.7,.05);g.rbox('wood','#a97f4e',1.4,.5,10.8,1.3,1,1.4,.05);g.rbox('matte','#4c5a2a',1.4,1.25,10.8,1,.5,1,.05);return g},
 // Ramp and upper door, both closed along the slope of the tail when folded.
 ramp(){const g=new Geo(),L=7.25,w=z=>2.36-z*.075;for(let i=0;i<7;i++){const z=L*(i+.5)/7;g.rbox('metal',i%2?'#5b635f':'#666f6a',0,0,-z,w(z)*2,.16,L/7,.01);if(!Geo.lo)g.rbox('metal','#444b48',0,.1,-z,w(z)*1.7,.05,.1,.01)}g.rbox('matte','#66734f',0,-.12,-L/2,3.9,.1,L,.02);g.rbox('matte','#ffc43d',0,.02,-L+.1,w(L)*2,.2,.2,.02);return g},
 flap(){const g=new Geo();g.rbox('matte','#66734f',0,0,2.05,3.5,.14,4.1,.03);g.rbox('matte','#8f9a8c',0,.09,2.05,3.2,.05,3.8,.02);return g},
 strut(){const g=new Geo();for(const s of[-1,1])g.rod('metal','#cfd3d8',[s*2.25,2.4,0],[s*2.05,-.95,-4.2],.055,.055,6);return g},
 prop(){const g=new Geo();for(let i=0;i<6;i++){const a=i*Math.PI/3,c=Math.cos(a),n=Math.sin(a);g.rbox('matte','#23282b',c*1.15,n*1.15,0,1.9,.3,.07,.03,[0,0,a]);g.rbox('matte','#f2b632',c*2.15,n*2.15,0,.22,.3,.075,.02,[0,0,a])}g.ball('metal','#8b9678',0,0,.1,.34,.34,.55,{rows:6,seg:12});return g},
 build(scene){const s=this.g=new THREE.Group(),V=View,sh=!SAVE.perf&&!SAVE.potato;scene.add(s);const put=(key,parent=s)=>V.meshes(V.shapes('plane-'+key,()=>this[key]()),parent,sh),pivot=(x,y,z)=>{const p=new THREE.Group();p.position.set(x,y,z);s.add(p);return p};
  put('shell');put('hold');this.door=pivot(0,-.16,-9);put('ramp',this.door);this.lid=pivot(0,2.72,-20);put('flap',this.lid);this.arms=pivot(0,0,-9);put('strut',this.arms);
  this.props=[-15,-8,8,15].map(x=>{const p=pivot(x,4.95,9.7-Math.abs(x)*.05);put('prop',p);return p});
  const lamp=c=>{const g=new THREE.Group();s.add(g);for(const x of[-2.35,2.35])V.part('box',V.glow(c),x,3.25,-8.6,.34,.5,.2,g).castShadow=false;return g};this.lamps=[lamp(0xff4a3d),lamp(0x4dff8a)];
  for(const z of[-6,-1,4,9])for(const x of[-.55,.55])V.part('box',V.glow(0xfff0cf),x,5.22,z,.22,.06,2.2,s).castShadow=false;
  const made=V.made;V.made=1;const a=this.captain=makeActor('Pilot',0x59633f,null);Object.assign(a,{outfit:'pilot',st:null});const v=this.pilot=V.fighter(a);V.made=made;v.o.visible=v.chute.visible=v.flash.visible=v.hand.visible=v.far.visible=false;this.step=0;this.open=0;this.shake=0},
 // ---- where things are ---- from plane space to the world
 SPEED:46,
 // Middle of the plane and the way its nose points: x, y, z, and the direction.
 where(){if(Spawn.on){const w=Spawn.world(0,G.takeoff?Spawn.gone||0:0);return[w[0],G.takeoff?this.g.position.y:Spawn.Y+2.25,w[1],Spawn.U[0],Spawn.U[1]]}const h=G.ship;return[h.x,SHIP_Y+Math.sin(G.t*1.1)*.1,h.z,h.dx,h.dz]},
 at(p){const[x,y,z,ux,uz]=this.where();return[x+uz*p[0]+ux*p[2],y+p[1],z-ux*p[0]+uz*p[2]]},
 heading(){const w=this.where();return Math.atan2(w[3],w[4])},
 seat(i){return i?[(i%2?1:-1)*1.5,0,-4.9+((i-1)>>1)*1.45]:[0,0,this.SEAT]},
 aboard(){return SAVE.potato?6:SAVE.perf?9:15},
 // Where someone leaves the plane: off the lip of the ramp, or wherever the boot sent them.
 exit(a){const p=a===G.me&&G.boot&&G.boot.hit?this.flight(G.boot.t):[a===G.me&&Cabin.c?Cabin.c.x:R(-1.4,1.4),-2.2,-17],h=G.ship;a.x=h.x+h.dz*p[0]+h.dx*p[2];a.z=h.z-h.dx*p[0]+h.dz*p[2];a.y=SHIP_Y+p[1]},
 flight(t){const u=Math.max(0,t-this.HIT);return[0,2.6*u-5*u*u,this.SEAT-10*u-9*u*u]},
 // ---- the boot ---- called each match step while you are still aboard; true once you have left
 boot(dt){if(!G.boot){if(G.ship.d<this.EDGE-this.SPEED*this.END)return false;G.boot={t:0,hit:false};say('Pilot: “End of the line, pal.”');Sound.noise(260,.25,.7);return false}
  const b=G.boot,was=b.t;b.t+=dt;for(let k=.3;k<1.4;k+=.36)if(was<k&&b.t>=k)Sound.noise(300,.09,.5);
  if(!b.hit&&b.t>=this.HIT){b.hit=true;this.shake=1;Sound.boot();say('Kicked off the plane!')}return b.t>=this.END},
 // ---- picture ----
 frame(dt){const h=G.ship,s=this.g;if(!s)return;if(Spawn.on){Spawn.plane(dt);return}const on=G.live&&G.phase!=='lobby'&&!G.run&&G.mode!=='creative'&&h.d<SHIP_R*2+400,me=G.me,fly=on?0:Supply.plane(dt),riding=on&&(me.st==='ship'||Cabin.inside);if(on)s.visible=true;if(!on||!G.boot)this.pilot.o.visible=false;
  Sound.engine(App.paused()?0:!on?fly:riding?1:clamp(1-Math.hypot(h.x-me.x,h.z-me.z,SHIP_Y-me.y)/260,0,1)*.8);if(!on)return;
  const t=this.t+=dt;s.position.set(...this.where().slice(0,3));s.rotation.y=this.heading();Cabin.frame(dt);for(const p of this.props)p.rotation.z=t*23;
  const o=this.open=ease((h.d+85)/125);this.door.rotation.x=.265-o*.56;this.lid.rotation.x=.265-o*.9;this.arms.visible=o>.97;const go=h.d>50;this.lamps[0].visible=!go;this.lamps[1].visible=go;
  this.shake=Math.max(0,this.shake-dt*3.2);if(!riding)return;
  if(this.step<1&&h.d>-85){this.step=1;Sound.ramp()}
  if(this.step<2&&go){this.step=2;Sound.buzz();say('Green light! Jump when you like')}
  if(this.step<3&&h.d>this.EDGE-this.SPEED*(this.END+4)){this.step=3;Sound.buzz();say('Last chance to jump on your own')}
  if(G.boot)this.act(dt)},
 // Stand a passenger in the hold, facing the ramp. False when there is no room to draw them.
 stand(v,a,i,dt){if(a!==G.me)return Cabin.seated(v,a,i,dt);if(!G.boot)return false;View.ownHead(v,false);if(i>=this.aboard()||!this.g.visible)return false;const me=a===G.me,b=me&&G.boot,p=b?this.flight(b.t):this.seat(i),u=b?b.t-this.HIT:-1;v.o.position.set(...this.at(p));v.o.rotation.y=this.heading()+Math.PI+(b?0:Math.sin(i*2.7+this.t*.4)*.25);
  v.chute.visible=v.flash.visible=v.far.visible=false;v.root.visible=v.j.head.visible=true;v.hand.visible=!(u>0);for(const m of v.j.arms)m.upper.visible=m.fore.visible=true;
  const s={...a,st:null,air:u>0?1:0,vx:0,vy:u>0?-16:0,vz:0,emote:null};Anim.step(v.anim,s,held(a),dt,false);View.hold(v);const P=Rig.pose({...Anim.state(v.anim,s,v.gun?.userData),pitch:0});
  let spin=0;if(u>0){spin=u*6.4;const S=Rig.SHOULDER,w=Math.sin(u*26);P.armR=Rig.ik([-S[0],S[1],S[2]],[-.5,.65+w*.25,.1-w*.2],[-1,-.4,-.3]);P.armL=Rig.ik([S[0],S[1],S[2]],[.5,.65-w*.25,.1+w*.2],[1,-.4,-.3]);P.legL=[-.5+w*.7,0,.18];P.legR=[-.5-w*.7,0,-.18];P.torso=[-.25,0,0]}
  // Spin about the middle of the body rather than the feet.
  v.root.rotation.x=spin;v.root.position.set(0,1-Math.cos(spin),-Math.sin(spin));View.pose(v,P,dt);return true},
 // The pilot: stomp down the hold, wind up, kick, then a cheerful wave.
 act(dt){const t=G.boot.t,v=this.pilot,walk=clamp(t/1.4,0,1),z=2.4+(this.SEAT+.95-2.4)*walk;v.o.visible=true;v.o.position.set(...this.at([0,0,z]));v.o.rotation.y=this.heading()+Math.PI;
  const P=Rig.emotePose({emote:t>this.HIT+.3?'wave':'stand',et:t}),S=Rig.SHOULDER,arms=(r,l)=>{P.armR=Rig.ik([-S[0],S[1],S[2]],r,[-1,-.6,-.5]);P.armL=Rig.ik([S[0],S[1],S[2]],l,[1,-.6,-.5])};
  if(t<1.4){const p=t*9,a=Math.sin(p)*.75;P.hips={y:Rig.HIP-.04+Math.abs(Math.cos(p))*.05,rot:[.08,0,0]};P.torso=[.12,a*.18,0];P.legL=[-a,0,.03];P.legR=[a,0,-.03];P.shinL=[Math.max(0,Math.cos(p))*1.0+.1,0,0];P.shinR=[Math.max(0,-Math.cos(p))*1.0+.1,0,0];arms([-.34,-.02,.1+a*.3],[.34,-.02,.1-a*.3])}
  else if(t<this.HIT+.3){const wind=ease((t-1.45)/.5)*(1-ease((t-this.HIT+.13)/.13)),kick=ease((t-this.HIT+.13)/.13)*(1-ease((t-this.HIT-.14)/.16));P.hips={y:Rig.HIP-.05*wind,rot:[.22*wind-.42*kick,0,0]};P.torso=[.1*wind-.2*kick,.35*wind-.3*kick,0];P.head=[.1*wind+.3*kick,0,0];
   P.legR=[.95*wind-1.45*kick,0,-.03];P.shinR=[1.5*wind+.06,0,0];P.legL=[-.22*wind+.42*kick,0,.04];P.shinL=[.3*wind+.05,0,0];arms([-.5,.15+.2*kick,.1+.25*wind-.3*kick],[.52,.2+.2*kick,.05-.2*wind+.35*kick])}
  View.pose(v,P,dt)},
 // The camera while aboard: inside for the ramp, behind the plane for the ride, three quick shots for the boot.
 camera(cam,d){const put=(p,l)=>{const q=this.shake*this.shake*.09,j=()=>(Math.random()-.5)*q;cam.position.set(...this.at([p[0]+j(),p[1]+j(),p[2]+j()]));cam.lookAt(...this.at(l))},h=G.ship,b=G.boot;
  if(b){const u=b.t;if(u<1.42){const k=u/1.42;put([.95-.25*k,1.25,-9.1+.35*k],[-.1,1.3,-4])}else if(u<this.HIT+.12)put([2.35,1.25,-7.9],[0,1,-6.1]);else{const p=this.flight(u);put([2.5,.5,-15.5-(u-this.HIT)*7],[p[0],p[1]*.8+.9,p[2]*.85-1.2])}return}
  const flat=Math.hypot(d.x,d.z)||1,back=40;cam.position.set(h.x-d.x/flat*back,SHIP_Y+clamp(1.4-d.y*back*.36,-6,13),h.z-d.z/flat*back);cam.lookAt(cam.position.x+d.x*20,cam.position.y+d.y*20,cam.position.z+d.z*20)}};
