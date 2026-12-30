'use strict';
// Inside the transport plane. You walk up the ramp and are really in there: benches full of the people you are about to meet again, a red
// lever at the front that sends the plane off. The pilot does the flying. Everyone aboard can be talked to.
// c is where you are in the plane's own space (x across, z toward the nose); the plane carries it along.
const Cabin={
 c:null,pull:0,LEVER:[1.15,12.25],
 // Walking around inside, before the plane rolls or while it flies.
 get on(){const me=G?.me;return!!(this.c&&G.live&&me.alive&&(me.st==='lobby'&&Spawn.on&&me.aboard&&(!G.takeoff||G.takeoff.t<1.1)||me.st==='ship'&&!G.boot))},
 // ---- plane space and the world ----
 local(x,z){const[bx,,bz,ux,uz]=Plane.where(),dx=x-bx,dz=z-bz;return[dx*uz-dz*ux,dx*ux+dz*uz]},
 floor(z){return z<-9?(z+9)*.305:0},
 enter(){const me=G.me,[x,z]=this.local(me.x,me.z);this.c={x:clamp(x,-1.7,1.7),z,vx:0,vz:0,step:0,air:0};G.piece=null;G.aim=false},
 leave(){const me=G.me,p=Plane.at([this.c.x,this.floor(this.c.z),this.c.z]);me.st=null;me.aboard=false;me.x=p[0];me.y=p[1]+.02;me.z=p[2];me.vx=me.vy=me.vz=0;this.c=null;Talk.close()},
 // Benches, crates and the lever's stand. The ramp is only a way out while it is down.
 solid(x,z){if(Math.abs(x)>(z>10.6?2:1.75)||z>12.35||z<(Plane.open>.95?-16.6:-8.6))return true;for(const[a,b,w,d]of[[-1.35,10.6,1.5,1.7],[1.4,10.8,1.3,1.4],[1.15,12.55,.5,.4]])if(Math.abs(x-a)<w/2+.28&&Math.abs(z-b)<d/2+.28)return true;return false},
 move(wx,wz,sprint,dt){const c=this.c,me=G.me,[,,,ux,uz]=Plane.where(),l=Math.hypot(wx,wz),k=l>1?1/l:1,s=sprint?5.6:3.7,tx=(wx*uz-wz*ux)*k*s,tz=(wx*ux+wz*uz)*k*s,e=1-Math.exp(-11*dt);
  c.vx+=(tx-c.vx)*e;c.vz+=(tz-c.vz)*e;for(const a of['x','z']){const n=c[a]+c['v'+a]*dt,x=a==='x'?n:c.x,z=a==='z'?n:c.z;if(this.solid(x,z)&&!this.solid(c.x,c.z))c['v'+a]=0;else c[a]=n}
  if(this.solid(c.x,c.z)){c.x*=.9;c.z=clamp(c.z,Plane.open>.95?-16.5:-8.5,12.3)}
  me.sprinting=sprint&&l>.5;me.crouch=false;me.slide=0;c.step+=Math.hypot(c.vx,c.vz)*dt;if(c.step>1.25){c.step=0;const v=.13+(me.sprinting?.08:0);Sound.noise(1500+Math.random()*300,.05,v,null,'bandpass','step');Sound.noise(170,.08,v*.8,null,undefined,'step')}
  if(Talk.with&&Math.hypot(Talk.with.cab?.x-c.x||0,Talk.with.cab?.z-c.z||0)>3.4)Talk.close();
  if(Spawn.on){if(!G.takeoff&&c.z<-13.2){this.leave();return}}
  // One step too many: off the end of the ramp.
  else if(c.z<-15.7&&G.ship.d>50)Match.leap(me)},
 // Puts you, for the length of one picture, where you stand in the plane.
 place(){const me=G.me,c=this.c,[,,,ux,uz]=Plane.where(),p=Plane.at([c.x,this.floor(c.z),c.z]);me.x=p[0];me.y=p[1];me.z=p[2];me.vx=c.vx*uz+c.vz*ux;me.vz=-c.vx*ux+c.vz*uz;me.vy=0;me.air=0;me.rise=0;me.grade=0},
 // The camera never leaves the hold.
 hold(cam){const p=cam.position,[x,z]=this.local(p.x,p.z),y=p.y-Plane.where()[1],q=Plane.at([clamp(x,-2.2,2.2),clamp(y,this.floor(z)+.5,4.4),clamp(z,-14.5,12.4)]);p.set(q[0],q[1],q[2])},
 // ---- what the use button does ----
 usable(){if(!this.on)return null;const c=this.c,near=(p,r)=>Math.hypot(c.x-p[0],c.z-p[1])<r;
  if(Spawn.on&&!G.takeoff&&near(this.LEVER,1.35))return{icon:'lever',label:'Pull the release lever',color:'#ff5a4a',run:()=>this.release()};
  if(Talk.with)return{icon:'talk',label:'Say goodbye',run:()=>Talk.close()};
  const a=Talk.near();return a?{icon:'talk',label:'Talk to '+a.name,run:()=>Talk.open(a)}:null},
 release(){if(G.takeoff||!Spawn.on)return;this.pull=1;Sound.noise(900,.09,.9);Sound.noise(190,.3,1.3);Sound.tone(150,.35,.4*SAVE.sfx/100);setTimeout(()=>Sound.buzz(),180);Talk.close();Spawn.board('Lever down. Hold on!');G.takeoff.by=1},
 // ---- the people on the benches ----
 // Twenty a side, facing each other. They walk in, sit down, and get up again shortly before they jump.
 spot(i){const k=i-1,s=k%2?1:-1,row=k>>1;return{x:s*2.5,z:-6.9+row*.9,s}},
 LANE:.62,
 body(a,i,dt){const b=a.cab||(a.cab={x:R(-.5,.5),z:Spawn.on?-9:this.spot(i).z,k:Spawn.on?0:1,yaw:0,v:0}),p=this.spot(i),out=a.leaving;let tx=p.s*this.LANE,tz=out?-17:p.z,sit=0;
  if(out)b.k=Math.max(0,b.k-dt*2.6);const d=tz-b.z;
  if(!out&&Math.abs(d)<.12){b.k=Math.min(1,b.k+dt*1.7);b.z+=(tz-b.z)*Math.min(1,dt*6);b.v=0;sit=1}else if(b.k<=0){const v=out?6.2:2.7;b.v=v;b.z+=Math.sign(d)*Math.min(Math.abs(d),v*dt);b.x+=(tx-b.x)*Math.min(1,dt*4)}else if(!out){b.k=Math.max(0,b.k-dt*3)}
  const e=ease(b.k),face=p.s>0?-Math.PI/2:Math.PI/2,walk=d>0?0:Math.PI;b.want=e>.02?face:walk;b.yaw=turnTo(b.yaw,b.want,Math.min(1,dt*9));b.px=b.x+(p.x-b.x)*e;b.sit=e;return b},
 // True when somebody aboard has been drawn.
 seated(v,a,i,dt){if(!Plane.g.visible)return false;const b=this.body(a,i,dt),at=Plane.at([b.px,this.floor(b.z),b.z]);a.x=at[0];a.y=at[1];a.z=at[2];const near=Math.hypot(at[0]-View.cam.position.x,at[2]-View.cam.position.z);if(near>(SAVE.potato?14:60))return false;
  v.o.position.set(...at);v.o.rotation.y=Plane.heading()+b.yaw;v.chute.visible=v.flash.visible=v.far.visible=v.hand.visible=false;v.root.visible=v.j.head.visible=true;v.root.rotation.x=0;v.root.position.set(0,0,0);View.ownHead(v,false);for(const m of v.j.arms)m.upper.visible=m.fore.visible=true;
  // Far down the bench a few pictures a second will do.
  v.wait=(v.wait||0)+dt;if(near>7&&v.posed&&(View.beat+i)%(near>12?4:2)&&b.sit>.98)return true;dt=v.wait;v.wait=0;View.pose(v,b.sit>.02?this.sitting(a,i,b,near):this.stroll(a,b,dt),dt);return true},
 stroll(a,b,dt){b.ph=(b.ph||0)+dt*b.v*1.9;const s={t:G.t+1,phase:b.ph,speed:b.v,moveF:b.v,moveS:0,sprint:0,crouch:0,slide:0,air:0,vy:0,land:0,aim:0,grade:0,B:Rig.calm,own:true},P=Object.assign(Rig.emotePose({emote:'wave',et:0}),Rig.ground(s)),S=Rig.SHOULDER,w=Math.sin(b.ph)*.24;P.openR=P.openL=false;P.handL=P.handR=[0,0,0];P.armR=Rig.ik([-S[0],S[1],S[2]],[-.32,-.05,.08+w],[-1,-.4,-.9]);P.armL=Rig.ik([S[0],S[1],S[2]],[.32,-.05,.08-w],[1,-.4,-.9]);return P},
 // Sitting: hips on the canvas, feet on the floor, and every one of them doing something else with the time.
 sitting(a,i,b,near){const t=G.t+i*3.71,k=b.sit,P=Rig.emotePose({emote:'wave',et:0}),S=Rig.SHOULDER,q=a===Talk.with?9:(i*7)%6,br=Math.sin(t*1.8)*.012,shake=Math.sin(G.t*13+i)*.0025*(Spawn.on?0:1);P.openR=P.openL=false;P.handL=P.handR=[0,0,0];
  P.hips={y:Rig.HIP+(.665-Rig.HIP)*k+shake,x:0,z:-.05*k,rot:[-.12*k,0,0]};P.torso=[.1*k+br,0,0];P.chest=[.04*k,0,0];P.head=[.02,0,0];P.shL=P.shR=[0,0];const bob=q===1?Math.max(0,Math.sin(t*11))*.045:0;Rig.reach(P,1,[.15,bob,.43*k,bob*5,.2]);Rig.reach(P,-1,[-.15,0,.43*k,0,-.2]);
  let Rt=[-.2,.0,.33],Lt=[.2,.0,.33],pr=[-1,-.3,-.5],pl=[1,-.3,-.5],look=Math.sin(t*.37)*Math.sin(t*.21)*.7;
  if(q===2){Rt=[.12,.2,.25];Lt=[-.11,.25,.28];pr=[-1,-.75,.25];pl=[1,-.6,.3];P.chest[0]-=.05}           // arms crossed
  else if(q===3){P.torso[0]+=.34;P.head[0]-=.12;Rt=[-.05,-.02,.36];Lt=[.05,-.02,.36]}                    // leaning on the knees
  else if(q===4){P.head=[.42+br*2,.0,.16];look*=.1;Rt=[-.09,.03,.24];Lt=[.09,.03,.24]}                   // dozing off
  else if(q===5){const g=Math.max(0,Math.sin(t*.9)),m=Math.sin(t*6);Rt=[-.24,.16+g*.1+m*.03*g,.36];look=(i%4<2?-1:1)*.75;P.openR=g>.2;P.handR=[-.3*g,0,-.4*g]} // telling a story
  else if(q===9){const g=Talk.busy?1:.15,m=Math.sin(t*7);Rt=[-.22,.13+.1*g+m*.035*g,.35];P.openR=Talk.busy;P.handR=[-.4*g,0,-.3*g];P.torso[0]+=.08}
  // They look up at whoever stands in front of them.
  const c=this.c;if(c&&this.on&&q!==4&&near<(q===9?6:2.7)){const x=c.x-b.px,z=c.z-b.z,to=Math.atan2(x,z)-b.yaw;look=clamp(Math.atan2(Math.sin(to),Math.cos(to)),-1.15,1.15);P.head[0]-=.24;if(q===9)P.head[0]+=Math.sin(t*5)*.05*(Talk.busy?1:0)}
  P.chest[1]+=look*.18;b.look=(b.look??look)+(look-(b.look??look))*.14;P.head[1]+=b.look*.8;const hang=(s,h)=>h.map((v,n)=>[s*.32,-.05,.06][n]+(v-[s*.32,-.05,.06][n])*k);
  P.armR=Rig.ik([-S[0],S[1],S[2]],hang(-1,Rt),pr);P.armL=Rig.ik([S[0],S[1],S[2]],hang(1,Lt),pl);return P},
 // ---- the lever and the end of the tail ---- both are part of the plane
 stand(){const g=new Geo();g.rbox('metal','#3b423f',1.15,.42,12.6,.46,.84,.34,.03);g.rbox('matte','#f2b632',1.15,.86,12.55,.5,.05,.42,.01);for(let i=0;i<5;i++)g.rbox('matte',i%2?'#1d2230':'#f2b632',.95+i*.1,.62,12.42,.1,.1,.02,.002);g.rbox('matte','#1d2230',1.15,.9,12.55,.08,.04,.36,.005);g.rbox('matte','#b23a34',1.15,1.72,12.84,.62,.24,.05,.02);g.rbox('matte','#f4efe2',1.15,1.72,12.81,.5,.05,.02,.004);for(const s of[-1,1])g.rod('metal','#8d968f',[1.15+s*.2,.8,12.72],[1.15+s*.2,1.62,12.84],.018,.018,6);
  // the yoke's little lamp over the cockpit door
  g.rbox('matte','#2b312e',0,2.32,12.84,.5,.2,.08,.03);return g},
 arm(){const g=new Geo();g.rod('metal','#cfd3d8',[0,0,0],[0,.62,0],.028,.024,10);g.rod('matte','#e03a2f',[-.13,.64,0],[.13,.64,0],.05,.05,12);for(const s of[-1,1])g.ball('matte','#e03a2f',s*.13,.64,0,.05,.05,.05,{rows:5,seg:10});return g},
 tail(){const g=new Geo(),S=Geo.lo?12:32,zs=[-26,-26.7,-27.4,-28,-28.35,-28.5],r=[[1.2,.7,4.9],[1.1,.66,4.95],[.92,.57,5.03],[.64,.42,5.12],[.34,.23,5.18],[.02,.02,5.2]];
  for(let j=0;j<5;j++)for(let i=0;i<S;i++){const p=(n,q)=>{const a=q/S*Math.PI*2;return[Math.sin(a)*r[n][0],r[n][2]-Math.cos(a)*r[n][1],zs[n]]},N=(n,q)=>{const a=q/S*Math.PI*2,b=-n/6;return[Math.sin(a)*(1+b*.9),-Math.cos(a)*(1+b*.9),b]};g.quad('matte',j>3?'#3f4a35':(i+j)%7?'#66734f':'#5f6c4a',p(j,i),p(j+1,i),p(j+1,i+1),p(j,i+1),[N(j,i),N(j+1,i),N(j+1,i+1),N(j,i+1)])}
  g.ball('matte','#ffffff',0,5.2,-28.5,.12,.12,.12,{rows:5,seg:10});
  // a frame round the opening, so the hull has a thickness where the ramp folds away
  for(const s of[-1,1]){let p=null;for(let i=0;i<=8;i++){const z=-9-i*1.38,[rx,ry,cy]=Plane.ring(z),a=Math.PI*2*.125,q=[s*Math.sin(a)*(rx-.05),cy-Math.cos(a)*(ry-.05),z];if(p)g.rod('matte','#3f4a35',p,q,.13,.13,Geo.lo?5:8);p=q}}return g},
 build(){const V=View,s=Plane.g,sh=!SAVE.perf&&!SAVE.potato;V.meshes(V.shapes('plane-tail',()=>this.tail()),s,sh);V.meshes(V.shapes('plane-lever',()=>this.stand()),s,sh);const a=this.lever=new THREE.Group();a.position.set(1.15,.88,12.55);s.add(a);V.meshes(V.shapes('plane-lever-arm',()=>this.arm()),a,sh);this.glow=V.part('box',V.glow(0xff4a3d),0,2.32,12.79,.36,.1,.03,s);this.glow.castShadow=false},
 frame(dt){if(!this.lever)return;const down=Spawn.on&&!G.takeoff?0:1;this.pull=Anim.damp(this.pull||0,down,G.takeoff?9:30,dt);this.lever.rotation.x=.75-this.pull*1.5}
};
// ---------------------------------------------------------------- talking
const Talk={
 with:null,busy:0,said:'',nameBusy:'',
 KIND:['calm','cocky','nervous','joker','quiet'],
 kind(a){let h=0;for(const c of a.name)h=h*31+c.charCodeAt(0)|0;return this.KIND[Math.abs(h)%5]},
 near(){const c=Cabin.c,yaw=G.yaw-Plane.heading();let best=null,bd=2.5;for(const a of G.actors){const b=a.cab;if(!a.bot||!a.aboard&&a.st!=='ship'||!b||b.sit<.9||a.leaving)continue;const x=b.px-c.x,z=b.z-c.z,d=Math.hypot(x,z);if(d>2.5)continue;const off=Math.abs(Math.atan2(Math.sin(Math.atan2(x,z)-yaw),Math.cos(Math.atan2(x,z)-yaw))),s=d+off*1.1;if(off<1.1&&s<bd+1){if(!best||s<best[1])best=[a,s]}}return best?.[0]||null},
 // Where they really mean to land.
 place(a){const l=a.bot.land;if(a.mate)return null;let n='',d=1e9;for(const p of POIS){const k=Math.hypot(p.x-l.x,p.z-l.z);if(k<d){d=k;n=p.n}}return{n,on:d<70}},
 ASK:[['good','What’s good?'],['where','Where will you go?'],['live','Can you survive?'],['tip','Got a tip for me?'],['team','Truce when we land?']],
 LINES:{
  good:{calm:['All good. Nice and quiet up here.','Can’t complain. The seat is hard, that’s all.'],cocky:['Me. I’m what’s good.','Winning. You should try it.'],nervous:['Is the plane supposed to shake like that?','Not my stomach, that’s for sure.'],joker:['My parachute, I hope. It was half price.','The snacks. Wait, you got no snacks?'],quiet:['...Hey.','Mm. You?']},
  live:{calm:['I take it one circle at a time.','Long enough. Then we’ll see.'],cocky:['Can I? Ask the thirty-nine others if THEY can.','Top one. Every time. Mostly.'],nervous:['Last time I lasted eleven seconds. New record today, maybe twelve.','I’ll find a bush. The bush will survive.'],joker:['I survived the food on Spawn Island. I can survive anything.','Statistically? No. Spiritually? Also no.'],quiet:['Yes.','Watch me.']},
  tip:{calm:['Guns on the floor are common to rare. For the good ones, open chests.','Look where the storm goes before you pick a fight.'],cocky:['Yeah. Don’t land where I land.','Aim for the head. Works for me.'],nervous:['There are camps and ruins out there with chests. Nobody looks there. I look there.','Crouch when you shoot. My hands shake less that way.'],joker:['The ground is hard. Use the parachute.','If you hear footsteps and they’re not yours: run.'],quiet:['Lookout towers. Chest on top.','Build first. Shoot second.']},
  team:{calm:['For the first minute. After that, sorry.','You leave me alone, I leave you alone.'],cocky:['You need it more than I do. No.','Ha! Cute.'],nervous:['Yes. Yes! Please. Tell the others too.','Deal! ...You mean it, right?'],joker:['Sure. My lawyer will jump after us.','Truce until I find a shotgun.'],quiet:['No.','We’ll see.']},
  hi:{calm:['Hey, take a seat.'],cocky:['Oh look, my first elimination came to say hello.'],nervous:['Ah! Don’t sneak up on me.'],joker:['Tickets, please.'],quiet:['...']},
  bye:{calm:['See you down there.'],cocky:['Enjoy your last flight.'],nervous:['Good luck. To me, I mean. And you.'],joker:['Mind the gap!'],quiet:['Bye.']},
  thanks:{calm:['Thanks. Same to you.'],cocky:['I know.'],nervous:['Really? Nobody ever says that.'],joker:['Stop it, I’m blushing. You can’t see it, but I am.'],quiet:['Thanks.']},
  rude:{calm:['Save it for the island.'],cocky:['I’ll remember that when I find you.'],nervous:['Hey, that’s mean...'],joker:['I’ve heard worse from my own parachute.'],quiet:['Noted.']},
  what:{calm:['Hard to hear you over the engines. Say that again?','Maybe. Let’s talk about it on the ground.'],cocky:['Cool story. Does it have an ending?'],nervous:['What? The engines are so loud!'],joker:['I understood every word except the words.'],quiet:['Hm.']}},
 WHERE:{calm:p=>p.n+'. I know the houses there.',cocky:p=>p.n+'. Come too, I need the practice.',nervous:p=>'Don’t tell anyone. '+p.n+'.',joker:p=>'Wherever I fall. But I’m aiming for '+p.n+'.',quiet:p=>p.n+'.'},
 // What a typed line is about.
 read(t){t=t.toLowerCase();return/where|land|drop|jump|go(ing)?\b|куда|wohin|où/.test(t)?'where':/surviv|win|die|live|last|scared|afraid|выжив/.test(t)?'live':/tip|help|advice|best|gun|weapon|chest|loot|совет/.test(t)?'tip':/team|truce|friend|ally|together|peace|мир|дру/.test(t)?'team':/bye|later|see (you|ya)|пока/.test(t)?'bye':/thank|nice|cool|love|good luck|gl\b|great|спасибо/.test(t)?'thanks':/noob|bad|stupid|trash|suck|idiot|ez\b|loser/.test(t)?'rude':/good|sup|up\b|how|hey|hi\b|hello|yo\b|привет|как|salam|hallo|salut/.test(t)?'good':'what'},
 answer(a,k){if(k==='where'){if(a.mate)return'Wherever you go. I’m on your team, remember?';const p=this.place(a);return p.on?this.WHERE[this.kind(a)](p):'Somewhere out in the country, not far from '+p.n+'. Fewer people.'}if(a.mate&&k==='team')return'We’re on the same team already!';const l=this.LINES[k][this.kind(a)],n=(a.saidN||0);a.saidN=n+1;return l[n%l.length]},
 open(a){this.with=a;this.turnT=.7;this.say(this.answer(a,'hi'));this.draw();Sound.click()},
 close(){if(!this.with)return;this.with=null;this.busy=0;const e=$('talk');if(e){if(e.contains(document.activeElement))document.activeElement.blur();e.hidden=true}},
 say(t){this.said=t;this.shown=0;this.busy=.4+t.length*.035;if(this.line)this.line.textContent=''},
 ask(k,text){const a=this.with;if(!a)return;const l=this.answer(a,k);if(text)this.you.textContent='You: '+text;Sound.click();setTimeout(()=>{if(this.with===a){this.say(l);if(k==='bye')setTimeout(()=>this.with===a&&this.close(),1600)}},260)},
 draw(){const el=(t,x,c)=>UI.el(t,x??'',c||'');let e=$('talk');if(!e){e=el('div');e.id='talk';e.setAttribute('role','dialog');e.setAttribute('aria-label','Conversation');$('arena').append(e)}const a=this.with,row=el('div','','asks'),f=el('form'),i=el('input');this.line=el('p','','says');this.line.setAttribute('aria-live','polite');this.you=el('p','','you');
  this.ASK.forEach(([k,t],n)=>{const b=el('button',t);b.type='button';if(PC.on&&!Pad.on)b.prepend(el('i',String(n+1)));b.onclick=()=>this.ask(k,t);row.append(b)});
  i.type='text';i.maxLength=80;i.placeholder=PC.on?'Press Enter to type your own':'Type your own';i.setAttribute('aria-label','Say something of your own');i.autocomplete='off';i.onkeydown=e=>{e.stopPropagation();if(e.key==='Escape'){i.blur();PC.lock()}};i.onfocus=()=>{App.keys={}};const go=el('button','Say');go.type='submit';f.onsubmit=e=>{e.preventDefault();const t=i.value.trim();i.value='';i.blur();if(t)this.ask(this.read(t),t);PC.lock()};f.append(i,go);this.box=i;
  const x=el('button','×','x');x.type='button';x.setAttribute('aria-label','Stop talking');x.onclick=()=>{this.close();PC.lock()};const h=el('b',a.name);h.append(el('span',a.mate?'Your teammate':{calm:'Easy-going',cocky:'Very sure of it',nervous:'A bit nervous',joker:'Never serious',quiet:'Few words'}[this.kind(a)]));e.replaceChildren(h,x,this.line,this.you,row,f);e.hidden=false},
 // Number keys pick a question, Enter goes to the box.
 key(k){if(!this.with)return false;if(k>='1'&&k<='5'){const q=this.ASK[k-1];this.ask(...q);return true}if(k==='enter'){document.exitPointerLock?.();this.box.focus();return true}if(k==='escape'){this.close();return true}return false},
 // ---- chatter between the others ---- one line at a time, over the head of somebody near you
 BANTER:['Is this your first drop?','Who took my seat?','I call the shotgun.','My ears are popping.','Did you see the football match on the island?','Nobody follow me, okay?','I packed the parachute myself. I think.','I hope the pilot had his coffee.','Last one out buys dinner.','I left the stove on.','You look like you know what you’re doing.','Wake me up when it’s green.','The pilot winked at me.','I heard there’s a helicopter wreck out there.','Nice jacket.'],
 AIR:['Is it me or is the pilot singing?','Whoa. Look at that view.','Stand clear of the ramp!','I can see my house from here.','See you all in the circle.'],
 face(dt){const a=this.with,c=Cabin.c,b=a?.cab;if(!b||!c||!(this.turnT>0))return;this.turnT-=dt;const k=1-Math.exp(-9*dt);G.yaw=turnTo(G.yaw,Plane.heading()+Math.atan2(b.px-c.x,b.z-c.z),k);G.pitch+=((App.seen()==='first'?-.42:-.3)-G.pitch)*k},
 tick(dt){this.face(dt);let e=$('bubble');if(!Cabin.on||G.takeoff){if(e)e.hidden=true;this.chat=null;if(this.with)this.close();return}
  if(this.with){const a=this.with;if(!a.alive||a.leaving||a.st!=='ship'&&!a.aboard){this.close();return}this.busy=Math.max(0,this.busy-dt);if(this.shown<this.said.length){const n=this.shown|0;this.shown=Math.min(this.said.length,this.shown+dt*42);if((this.shown|0)!==n){this.line.textContent=this.said.slice(0,this.shown|0);if((this.shown|0)%3===0)Sound.tone(({calm:170,cocky:200,nervous:290,joker:240,quiet:130})[this.kind(a)]*(1+Math.random()*.25),.05,.05*SAVE.sfx/100)}}if(e)e.hidden=true;return}
  this.gap=(this.gap??2)-dt;if(!this.chat&&this.gap<0){const c=Cabin.c,l=G.actors.filter(a=>a.bot&&a.cab&&a.cab.sit>.95&&!a.leaving&&(a.aboard||a.st==='ship')&&Math.hypot(a.cab.px-c.x,a.cab.z-c.z)<6);if(!l.length){this.gap=1;return}this.chat={a:pick(l),text:pick(Spawn.on?this.BANTER:[...this.BANTER,...this.AIR,...this.AIR]),t:3.4}}
  const b=this.chat;if(!b)return;b.t-=dt;if(b.t<=0||b.a.leaving){this.chat=null;this.gap=R(2.5,6);if(e)e.hidden=true;return}if(!e){e=UI.el('div');e.id='bubble';$('arena').append(e)}const v=this.v||(this.v=new THREE.Vector3());v.set(b.a.x,b.a.y+1.62,b.a.z).project(View.cam);const on=v.z<1&&Math.abs(v.x)<.95&&Math.abs(v.y)<.95&&!App.paused();e.hidden=!on;if(on){if(e.textContent!==b.text)e.textContent=b.text;e.style.transform='translate('+((v.x+1)/2*Fast.w).toFixed(1)+'px,'+((1-v.y)/2*Fast.h).toFixed(1)+'px) translate(-50%,-100%)'}}
};
// ---- hooks ----
{const usable=Match.usable;Match.usable=function(){return G.me.alive&&Cabin.on?Cabin.usable():usable.call(this)};
 // One picture from inside: for that moment you simply stand somewhere, and everything that draws people works as it always does.
 const frame=View.frame;View.frame=function(dt,w,h){const me=G.me;if(!G.live||!Cabin.on||G.spec){frame.call(this,dt,w,h);Talk.tick(dt);return}const k={st:me.st,x:me.x,y:me.y,z:me.z,vx:me.vx,vz:me.vz,ab:me.aboard};Cabin.place();me.st=null;Cabin.inside=true;/* the hold has its own lamps */const lamp=this.hemi,was=lamp?.intensity;if(lamp)lamp.intensity=was*1.9;try{frame.call(this,dt,w,h)}finally{Cabin.inside=false;if(lamp)lamp.intensity=was;me.st=k.st;me.x=k.x;me.y=k.y;me.z=k.z;me.vx=k.vx;me.vz=k.vz}Talk.tick(dt)};
 const build=Plane.build;Plane.build=function(scene){build.call(this,scene);Cabin.build()};
 const hud=UI.hud;UI.hud=function(dt){hud.call(this,dt);$('arena').classList.toggle('inplane',!!Cabin.on)}}
