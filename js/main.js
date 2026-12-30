'use strict';
// App shell: lobby, input and the frame loop.
const TOUCH_IDS=['sprintb','emotebtn','fire','jump','aim','reload','crouch','wallb','rampb','floorb','editb','matb','bagbtn','pingb','viewb','moreb','buildb','pausebtn','stickhome'];
// Parts of the HUD that only show something. They move and resize in the same editor as the buttons.
const HUD_IDS=['mini','matbar','vitals','ammo','hotbar','stats'],HUD_NAMES={mini:'Map',matbar:'Materials',vitals:'Health and shield',ammo:'Ammo',hotbar:'Item bar',stats:'Players left',stickhome:'Joystick'};
const App={move:null,look:null,fire:false,pressed:false,jumpQ:false,jumpHeld:false,autoRun:false,crouchOn:false,sprintOn:false,keys:{},rebind:null,running:false,last:0,editing:null,holdT:0,holding:false,
 sheets:['catalog','bag','bigmap','paused','page','results','spectate'],
 paused(){return['catalog','bag','paused','page','results'].some(i=>!$(i).hidden)},
 release(){$('emotes').hidden=true;this.keepOn=false;this.move=this.look=null;this.fire=this.jumpHeld=this.holding=false;this.keys={};$('stick').hidden=true},
 close(){for(const i of['catalog','bag','bigmap','paused','page'])$(i).hidden=true;this.rebind=null},
 finish(){Cars.rev=0;Sound.engine(0);Sound.hum(false);this.release();this.close();$('spectate').hidden=true;document.exitPointerLock?.()},
 home(){Online.home();Stances.pick();Saver.settle();this.release();for(const i of this.sheets)$(i).hidden=true;$('shop').hidden=true;$('arena').classList.remove('spectating','building','deathrun','explore');this.running=false;Cars.rev=0;Sound.engine(0);Sound.hum(false);Storm.level=Storm.beat=0;$('stormfx').style.opacity=0;
  $('arena').classList.add('menu');this.scene();Lobby.go('play');document.exitPointerLock?.()},
 scene(){View.q=null;Match.create(true);Object.assign(G.me,{x:0,y:140,z:0});UI.reset()},
 play(){Saver.settle();Sound.start();const mode=Online.race?'deathrun':SAVE.mode;Match.create(false,mode);UI.reset();this.release();for(const i of this.sheets)$(i).hidden=true;$('card').hidden=$('shop').hidden=true;$('arena').classList.remove('menu','spectating','deathrun','explore');this.crouchOn=this.sprintOn=false;
  G.live=true;this.running=true;
  if(mode==='creative'){G.phase='play';const me=G.me;Object.assign(me,{st:null,x:0,z:SAVE.creativeMap==='island'?30:0,mats:500});me.y=World.ground(me.x,60,me.z,0);G.yaw=0;G.pitch=-.1;me.ammo={light:999,medium:999,shells:99,heavy:99,rockets:20};
   if(SAVE.creativeMap==='range'){['rifle','smg','shotgun','sniper','pistol'].forEach((id,i)=>me.slots[i+1]={id,r:2,clip:WEAPONS[id].mag});me.sel=1}Catalog.equip(me)}
  else if(mode==='deathrun')Deathrun.begin();
  else if(mode==='bomb')Bomb.begin();
  else if(mode==='explore')Explore.begin();
  else{Match.stage();if(SAVE.tokens){say('◆ '+SAVE.tokens+(SAVE.tokens>1?' tokens':' token')+' to spend with Vesna in Dobra Voda');UI.toastT=6}}
  View.q=null;View.build();
  UI.base();if(Spawn.on)Spawn.base();
  if(mode==='creative'){if(SAVE.creativeMap==='range')for(const[x,z]of[[-12,12],[0,22],[12,37],[0,57]]){const a=makeActor('Target',0xd9573f,true);Bots.setup(a,0);a.bot.passive=true;Object.assign(a,{x,z,y:2,st:null,yaw:Math.PI,mats:0});G.actors.push(a);View.addActor(a)}if(SAVE.guides.creative)say(PC.on?'Press '+keyName(SAVE.keys.creative).toUpperCase()+' for creative options':'Press TOOLS for creative options')}
  $('go').blur?.();PC.hints();PC.lock()},
 apply(key){const a=$('arena').style;
  a.setProperty('--touch',SAVE.touch/100);a.setProperty('--op',SAVE.opacity/100);a.setProperty('--joy',SAVE.joySize/100);a.setProperty('--hud',SAVE.hud/100);a.setProperty('--text',SAVE.textSize/100);document.body.classList.toggle('calm',!!SAVE.calm);
  for(const[k,id]of[['showMap','mini'],['showCompass','compass'],['showFeed','feed'],['showBar','hotbar']])$(id).classList.toggle('off',!SAVE[k]);$('fps').hidden=!SAVE.showFps;
  RARITY.forEach((r,i)=>r.c=(SAVE.colorblind==='off'?RARITY_DEFAULT:RARITY_SAFE)[i]);UI.icons={};UI.hotKey='';
  if(View.ren.domElement.style)View.ren.domElement.style.filter='brightness('+SAVE.brightness+'%) contrast('+SAVE.contrast+'%)';
  Sound.volume();this.place();
  if((key==='perf'||key==='potato')&&this.running){View.rebuild();return}
  if(['quality','perf','potato','renderScale','res','weather','viewDist','shadows','textures','colorblind'].includes(key)){View.q=null;if(!this.running)this.scene();else if(key==='renderScale'||key==='res')View.ren.setPixelRatio(View.ratio(View.quality()));else if(key!=='colorblind')say('Applies when the next match starts')}},
 // Apply saved button positions, sizes and opacity.
 place(){for(const id of TOUCH_IDS){const e=$(id),p=SAVE.layout[id],b=SAVE.btn[id]||{};e.style.setProperty('--s',(b.s||100)/100);e.style.setProperty('--o',(b.o||100)/100);
   Object.assign(e.style,p?{left:p.x+'%',top:p.y+'%',right:'auto',bottom:'auto',transform:'none'}:{left:'',top:'',right:'',bottom:'',transform:''})}
  for(const id of HUD_IDS){const e=$(id),p=SAVE.layout[id],b=SAVE.btn[id]||{},k=(b.s||100)/100;e.style.opacity=b.o?b.o/100:'';Object.assign(e.style,p?{left:p.x+'%',top:p.y+'%',right:'auto',bottom:'auto',transform:k===1?'none':'scale('+k+')',transformOrigin:'0 0'}:{left:'',top:'',right:'',bottom:'',transform:k===1?'':(/^(hotbar|ammo)$/.test(id)?'translateX(-50%) ':'')+'scale('+k+')',transformOrigin:p||k===1?'':({mini:'0 0',vitals:'0 100%',stats:'100% 0',matbar:'0 100%'}[id]||'50% 100%')})}
  $('arena').classList.toggle('mapmoved',!!(SAVE.layout.mini||SAVE.btn.mini?.s));$('stickhome').hidden=!SAVE.joyFixed&&!this.editing},
 editLayout(){const wasLive=this.running;this.close();this.release();this.editing={id:'fire',wasLive};$('card').hidden=true;$('arena').classList.remove('menu');$('arena').classList.add('editing');$('editbar').hidden=false;this.editBuild=false;for(const i of TOUCH_IDS)$(i).hidden=false;this.undo=[];$('ammo').textContent='30 / 90';$('stats').textContent='Alive 40 · KOs 3';UI.mats(true);$('matbar').hidden=false;this.pickButton('fire');this.place();this.clashes()},
 pickButton(id){this.editing.id=id;UI.compact();for(const i of[...TOUCH_IDS,...HUD_IDS])$(i).classList.toggle('picked',i===id);const b=SAVE.btn[id]||{};$('esize').value=b.s||100;$('eop').value=b.o||100;$('ename').textContent=HUD_NAMES[id]||$(id).getAttribute('aria-label')},
 // Editor steps that can be taken back, and a warning ring round buttons that lie on top of each other.
 keepStep(){const s=JSON.stringify([SAVE.layout,SAVE.btn,SAVE.lefty]);if(this.undo.at(-1)!==s)this.undo.push(s);if(this.undo.length>40)this.undo.shift();$('eundo').disabled=false},
 stepBack(){const s=this.undo.pop();if(!s)return;[SAVE.layout,SAVE.btn,SAVE.lefty]=JSON.parse(s);$('eundo').disabled=!this.undo.length;this.place();this.pickButton(this.editing.id);this.clashes()},
 clashes(){const L=[...TOUCH_IDS,...HUD_IDS].map(i=>[$(i),$(i).getBoundingClientRect()]).filter(q=>q[1].width);for(const[e,r]of L)e.classList.toggle('clash',L.some(([f,q])=>f!==e&&Math.min(r.right,q.right)-Math.max(r.left,q.left)>r.width*.3&&Math.min(r.bottom,q.bottom)-Math.max(r.top,q.top)>r.height*.3))},
 // The whole set of buttons swapped over for left-handed play; the joystick then answers on the right half.
 mirror(on){this.keepStep();SAVE.lefty=on;SAVE.layout={};this.place();if(on){const a=$('arena'),R=a.getBoundingClientRect(),L={};a.classList.add('measure');for(const id of[...TOUCH_IDS,'mini','stats','matbar']){const r=$(id).getBoundingClientRect();if(r.width&&id!=='bagbtn')L[id]={x:+((R.right-r.right)/R.width*100).toFixed(1),y:+((r.top-R.top)/R.height*100).toFixed(1)}}a.classList.remove('measure');SAVE.layout=L}this.place();this.pickButton(this.editing.id);this.clashes()},
 doneLayout(){const live=this.editing.wasLive;this.editing=null;this.more=false;$('arena').classList.remove('editing');$('editbar').hidden=true;for(const i of[...TOUCH_IDS,...HUD_IDS])$(i).classList.remove('picked','clash');UI.hotKey='';UI.acc=1;store();this.place();
  if(live){$('paused').hidden=false}else{$('arena').classList.add('menu');Lobby.go('settings');Settings.open('Touch')}},
 fullscreen(){const on=document.body.classList.toggle('full'),el=document.documentElement;try{const p=on?(el.requestFullscreen||el.webkitRequestFullscreen)?.call(el):document.fullscreenElement&&document.exitFullscreen();p?.catch?.(()=>{})}catch(e){}},
 jump(){if(!this.running)return;if(G.me.st==='ship'){if(G.ship.d>50&&!G.boot?.hit)Match.leap(G.me)}else this.jumpQ=true},
 aim(){const w=spec(G.me);G.piece=null;if(w?.thrown&&!w.push){this.soft=true;attack(G.me,this.aimDir());this.soft=false}/* only snipers have a scope to look through in Bomb Defusal */else if(w&&(!G.bomb||w.scope)&&!w.melee&&w.spread!==undefined)G.aim=!G.aim},
 piece(type){if(!G.rules.build)return;if(G.piece===type){G.piece=null;return}G.piece=type;G.aim=false;this.fire=false},
 slot(i){if(!this.running)return;Emotes.stop();G.piece=null;equip(G.me,i)},
 use(down){if(!this.running)return;const u=Match.usable();if(!u)return;if(u.hold){this.holding=down!==false;this.holdT=0}else if(down!==false)u.run()},
 edit(){editPiece(G.me,this.aimDir())},
 // The next material you have enough of (any of them when building is free).
 material(){if(!G.rules.build)return;const k=Object.keys(MATS),me=G.me,i=k.indexOf(me.mat||'wood');for(let n=1;n<k.length;n++){const m=k[(i+n)%k.length];if(G.rules.infinite||matCount(me,m)>=10){me.mat=m;say('Building with '+MATS[m].n.toLowerCase());return}}say('Break stone or metal to get more materials')},
 // Bomb Defusal: look your weapon over (the poses are in action.js).
 inspect(){if(G.bomb&&G.me.alive)G.me.look=true},
 // Bomb Defusal is played through your own eyes only; the choice you made stays for the other modes.
 seen(){return G?.bomb?'first':SAVE.view},
 cycle(){if(G?.bomb)return;SAVE.view=SAVE.view==='first'?'third':'first';store()},
 // Firing takes you out of a sprint and brings the gun up; you run on by yourself a moment after the last shot.
 shooting(){const me=G.me,it=held(me);return!!it&&WEAPONS[it.id]?.mag>0&&!G.piece&&((this.fire||!!this.keys[SAVE.keys.fire])&&it.clip>0||G.t-me.firedAt<.3)},
 // Your own feet move in even ticks, 120 a second, whatever the frame rate: speeds, jumps and strafes come out the same on every computer.
 // Whole ticks only; what is left over is drawn in between (see frame), so slow and fast screens are equally smooth. Looking around is never delayed.
 TICK:1/120,left:0,was:null,
 walk(wx,wz,sprint,dt){const me=G.me,K=SAVE.keys,k=a=>this.keys[K[a]];
  const tick=dt=>{moveActor(me,wx,wz,{sprint,crouch:SAVE.toggleCrouch&&!G.rules.fly?this.crouchOn:!!k('crouch')||this.crouchOn,jump:G.run?Deathrun.jump(this.jumpQ,dt):Feel.jump(this.jumpQ||SAVE.autoHop&&(this.jumpHeld||!!k('jump'))&&me.air>.12&&!me.zip&&!me.mantle&&me.vy<0&&me.y<World.ground(me.x,me.y,me.z,.45)+.35,dt),up:!!k('jump')||this.jumpHeld},dt);this.jumpQ=false};
  if(G.run)tick(dt);else for(this.left+=dt;this.left>=this.TICK-1e-6;this.left-=this.TICK){const w=this.was||(this.was={});w.who=me;w.x=me.x;w.y=me.y;w.z=me.z;tick(this.TICK)}
  if(me.sprinting&&!(me.slide&&SAVE.toggleCrouch)){G.aim=false;this.crouchOn=false}if(me.slide)this.slid=true;else if(this.slid){this.slid=false;if(SAVE.toggleCrouch&&sprint)this.crouchOn=false}},
 // Draw you between the last two ticks, then put you back.
 draw(dt){const me=G.me,w=this.was,q=clamp(this.left/this.TICK,0,1);if(!w||w.who!==me||G.run||me.st||G.car||!this.running||Math.abs(me.x-w.x)+Math.abs(me.y-w.y)+Math.abs(me.z-w.z)>1.2){View.frame(dt,Fast.w,Fast.h);return}
  const{x,y,z}=me;me.x=w.x+(x-w.x)*q;me.y=w.y+(y-w.y)*q;me.z=w.z+(z-w.z)*q;try{View.frame(dt,Fast.w,Fast.h)}finally{me.x=x;me.y=y;me.z=z}},
 control(dt){PC.update(dt);const me=G.me,K=SAVE.keys,k=a=>this.keys[K[a]];
  if(this.keepOn&&(k('back')||me.st||!me.alive))this.keepOn=false;let f=(k('forward')||this.keepOn?1:0)-(k('back')?1:0),r=(k('right')?1:0)-(k('left')?1:0),sprint=!!k('sprint')||this.sprintOn;
  G.yaw+=((this.keys.arrowleft?1:0)-(this.keys.arrowright?1:0))*2.2*dt;G.pitch+=((this.keys.arrowup?1:0)-(this.keys.arrowdown?1:0))*1.5*dt;
  if(this.move){const m=this.move,reach=40*SAVE.joySize/100;r=(m.x-m.sx)/reach;f=(m.sy-m.y)/reach;const mag=Math.hypot(r,f);if(mag<SAVE.joyDead/100)r=f=0;else if(mag>(G.run?.9:1.45)&&f>0)sprint=true}
  if((this.autoRun||SAVE.autoSprint&&!this.crouchOn&&!k('crouch'))&&f>.15)sprint=true;if(!f&&!r)this.sprintOn=false;G.pitch=clamp(G.pitch,-1.25,1.1);
  if(this.holding){const u=Match.usable();if(!u||!u.hold)this.holding=false;else if((this.holdT+=dt)>.5){u.run();this.holding=false}}
  const s=Math.sin(G.yaw),c=Math.cos(G.yaw),wx=s*f-c*r,wz=c*f+s*r;me.yaw=G.yaw;me.pitch=G.pitch;
  if(me.st==='dive'||me.st==='glide')Match.fly(me,wx,wz,dt);
  else if(Cabin.on)Cabin.move(wx,wz,sprint,dt);
  else if(!me.st)this.walk(wx,wz,sprint&&!G.aim&&!this.shooting(),dt);
  if(me.st)this.jumpQ=false;
  const pressingFire=this.fire||k('fire');
  // The RPG tube would fill a first person view, so it is fired from the hip there.
  if(G.aim&&this.seen()==='first'&&held(me)?.id==='launcher')G.aim=false;
  // Doing anything else ends an emote.
  if(me.emote&&(f||r||me.st||me.air>.2||G.car||G.piece||G.aim||pressingFire||me.reload||me.use))me.emote=null;
  if(G.run){this.pressed=false;return}
  if(G.piece){$('cross').classList.remove('on');if(pressingFire&&!me.st){this.buildT=(this.buildT||0)-dt;if(this.pressed||this.buildT<=0){build(me,G.piece,G.yaw);this.buildT=.18}}this.pressed=false;return}
  this.onTarget=false;if(SAVE.assist&&!PC.on&&!Spawn.on)this.assist(dt);else $('cross').classList.remove('on');
  // Auto shoot: after a short beat on target, pull the trigger. Never for rockets, grenades or the pickaxe.
  const w=spec(me);this.lockT=SAVE.auto&&!PC.on&&this.onTarget?(this.lockT||0)+dt:0;const auto=this.lockT>.15;if(auto)this.pressed=true;
  const firing=pressingFire||auto;
  if((firing||this.pressed)&&w&&!me.st&&!Builds.aimed()&&(w.auto||w.melee||this.pressed))attack(me,this.aimDir());
  // A tap a moment before the gun is ready still counts.
  if(!(me.cd>0&&me.cd<=.1))this.pressed=false},
 // Bullets leave the eye and go where the crosshair points, plus wherever the spray has climbed to (see Recoil).
 aimDir(){const me=G.me,d=dirOf(G.yaw+Recoil.side,clamp(G.pitch+Recoil.up,-1.3,1.3)),c=View.cam.position,o={x:me.x,y:me.y+eye(me),z:me.z};
  const skip=Math.max(0,(o.x-c.x)*d.x+(o.y-c.y)*d.y+(o.z-c.z)*d.z),s={x:c.x+d.x*skip,y:c.y+d.y*skip,z:c.z+d.z*skip},h=trace(s,d,300,me),t={x:s.x+d.x*h.t-o.x,y:s.y+d.y*h.t-o.y,z:s.z+d.z*h.t-o.z},l=Math.hypot(t.x,t.y,t.z)||1;
  return l<.5?d:{x:t.x/l,y:t.y/l,z:t.z/l}},
 // How far aim assist reaches: a sensible distance for the gun, and never past what the haze lets you see.
 ASSIST:{pistol:38,smg:32,shotgun:22,rifle:70,sniper:120,launcher:45,m4:75,heavysniper:120,deagle:42,uzi:28,fal:75,doublebarrel:17,svd:110,m79:40,leveraction:80,ssg:110},
 assistReach(){const id=held(G.me)?.id,f=View.scene.fog,q=View.q||View.quality(),clear=f?f.near+(f.far-f.near)*.6:1e9;return Math.min(this.ASSIST[id]||this.ASSIST[WEAPONS[id]?.like]||40,kin(id)==='sniper'&&!G.aim?50:1e9,q.view*.9,clear)},
 // Gentle pull towards a visible rival near the crosshair.
 assist(dt){const me=G.me,w=spec(me),active=G.aim||this.fire||this.keys[SAVE.keys.fire]||SAVE.auto;$('cross').classList.remove('on');if(me.st||G.car||!w||w.melee||w.spread===undefined)return;
  const c=View.cam.position,f=dirOf(G.yaw+Recoil.side,G.pitch+Recoil.up);let best=null,ba=G.aim?.09:.14,range=0;const limit=this.assistReach();
  for(const q of G.actors){if(q===me||!q.alive||q.st||q.mate||dist(q,me)>limit)continue;const x=q.x-c.x,y=q.y+tall(q)*.7-c.y,z=q.z-c.z,l=Math.hypot(x,y,z);if(l>(w.range||60))continue;const a=Math.acos(clamp((x*f.x+y*f.y+z*f.z)/l,-1,1));
   if(a<ba){const ex=q.x-me.x,ey=q.y+tall(q)*.7-me.y-eye(me),ez=q.z-me.z,el=Math.hypot(ex,ey,ez);if(World.ray(me.x,me.y+eye(me),me.z,ex/el,ey/el,ez/el,el).t>=el-.5&&!Nades.hides(me.x,me.y+eye(me),me.z,q.x,q.y+1.2,q.z)){ba=a;best={x:x/l,y:y/l,z:z/l};range=el}}}
  if(!best)return;$('cross').classList.add('on');
  const reach=w.speed?0:w.pellets?w.falloff[1]:w.range*.9;this.onTarget=ba<(G.aim?.035:.06)&&range<reach;if(!active)return;
  const k=Math.min(1,dt*(G.aim?5:3.5)*SAVE.assistStrength/100*clamp((limit-range)/(limit*.2),.15,1));G.yaw=turnTo(G.yaw,Math.atan2(best.x,best.z)-Recoil.side,k);G.pitch+=(Math.asin(best.y)-Recoil.up-G.pitch)*k},
 // The limiter keeps a schedule rather than a gap, so 60 stays 60 on a 144 Hz screen.
 loop(t){requestAnimationFrame(x=>this.loop(x));Online.beat++;if(SAVE.fps){const step=1000/SAVE.fps;if(t<(this.due||0)-1.5)return;this.due=Math.max((this.due||0)+step,t+step*.5)}const dt=Math.min(.05,(t-this.last)/1000||0);this.last=t;
  this.frames=(this.frames||0)+1;if(t-(this.since||0)>500){if(SAVE.showFps)$('fps').textContent=Math.round(this.frames*1000/(t-this.since))+' FPS';this.since=t;this.frames=0}this.frame(dt)},
 frame(dt){const began=performance.now();Sound.emotes();Sound.lobby();
  if(this.running&&!this.paused()&&!this.editing&&G.phase!=='over'){ // Deathrun moves in small even steps, so a jump reaches just as far at 20 frames a second as at 120
   const n=G.run?Math.max(1,Math.ceil(dt/.0175)):1;for(let i=0;i<n;i++){if(G.me.alive)this.control(dt/n);Match.update(dt/n)}}else if(!this.running)G.t+=dt;
  this.draw(dt);if(this.running&&!this.editing){UI.hud(dt);Fast.step(began);if(G.spec)$('specname').textContent='Spectating '+G.spec.name+' · '+G.actors.filter(q=>q.alive).length+' left'}},
 bind(){const cv=View.ren.domElement,pt=e=>{const r=Fast.box();return{x:e.clientX-r.left,y:e.clientY-r.top,w:r.width,h:r.height}};
  const turn=(dx,dy,mouse)=>{const z=(G.piece?SAVE.sensBuild:G.aim?(spec(G.me)?.scope?SAVE.sensScope*(Scope.on(G.me)?Zoom.slow():1):SAVE.sensAds):App.seen()==='first'?100:78)/100;const k=(mouse?.0025:.0075*SAVE.sensTouch/100)*z;G.yaw-=dx*k*SAVE.sensX/100;G.pitch-=dy*k*SAVE.sensY/100*(SAVE.invertY?-1:1)};
  const stickAt=(x,y)=>{const s=$('stick');s.hidden=false;s.style.left=x+'px';s.style.top=y+'px'};
  cv.onpointerdown=e=>{if(!this.running||!G.me.alive||(PC.on&&e.pointerType==='mouse'))return;this.more=false;
   if(e.pointerType==='mouse'){if(document.pointerLockElement!==cv){try{cv.requestPointerLock?.()?.catch?.(()=>{})}catch(x){}this.look={id:e.pointerId,...pt(e)}}else if(e.button===2){this.aim();this.mouseAim=true}else this.fire=this.pressed=true;return}
   const p=pt(e);cv.setPointerCapture(e.pointerId);if(p.x<p.w/2!==!!SAVE.lefty&&!this.move){let sx=p.x,sy=p.y;if(SAVE.joyFixed){const h=$('stickhome').getBoundingClientRect(),r=$('arena').getBoundingClientRect();sx=h.left+h.width/2-r.left;sy=h.top+h.height/2-r.top}this.move={id:e.pointerId,sx,sy,x:p.x,y:p.y};stickAt(sx,sy)}else this.look={id:e.pointerId,x:p.x,y:p.y}};
  cv.onpointermove=e=>{if(!this.running||(PC.on&&e.pointerType==='mouse'))return;if(document.pointerLockElement===cv){turn(e.movementX,e.movementY,true);return}const p=pt(e);if(this.move?.id===e.pointerId){this.move.x=p.x;this.move.y=p.y}else if(this.look?.id===e.pointerId){turn(p.x-this.look.x,p.y-this.look.y,e.pointerType==='mouse');this.look.x=p.x;this.look.y=p.y}};
  cv.onpointerup=cv.onpointercancel=e=>{if(PC.on&&e.pointerType==='mouse')return;if(e.pointerType==='mouse'){if(e.button===2){if(SAVE.holdAim&&this.mouseAim)G.aim=false;this.mouseAim=false;return}this.fire=false;this.look=null;return}if(this.move?.id===e.pointerId){this.move=null;$('stick').hidden=true}if(this.look?.id===e.pointerId)this.look=null};
  const press=(id,fn,up)=>{const e=$(id);e.onpointerdown=ev=>{ev.preventDefault();if(this.editing)return;if(this.running){e.setPointerCapture?.(ev.pointerId);fn()}};if(up)e.onpointerup=e.onpointercancel=up};
  press('fire',()=>this.fire=this.pressed=true,()=>this.fire=false);press('jump',()=>{this.jumpHeld=true;this.jump()},()=>this.jumpHeld=false);
  press('sprintb',()=>{this.autoRun=!this.autoRun;if(this.autoRun){this.crouchOn=false;G.aim=false}});press('emotebtn',()=>{this.more=false;Emotes.toggle()});press('pingb',()=>Ping.look());press('viewb',()=>this.cycle());press('aim',()=>this.aim());press('reload',()=>startReload(G.me));press('usebtn',()=>this.use(),()=>this.holding=false);press('crouch',()=>{if(!G.rules.fly){this.crouchOn=!this.crouchOn;if(this.crouchOn&&!G.me.sprinting)this.autoRun=false}else this.crouchOn=true},()=>{if(G.rules.fly)this.crouchOn=false});
  press('wallb',()=>this.piece('wall'));press('rampb',()=>this.piece('ramp'));press('floorb',()=>this.piece('floor'));press('buildb',()=>{if(G.bomb)this.inspect();else G.piece?G.piece=null:this.piece('wall')});press('moreb',()=>{this.more=!this.more;if(!this.more)$('emotes').hidden=true});press('editb',()=>this.edit());press('matb',()=>this.material());
  // layout editor dragging
  const arena=$('arena');for(const id of[...TOUCH_IDS,...HUD_IDS])$(id).addEventListener?.('pointerdown',e=>{if(!this.editing)return;e.preventDefault();this.keepStep();if(id==='buildb')this.editBuild=!this.editBuild;this.pickButton(id);const el=$(id),r=arena.getBoundingClientRect(),b=el.getBoundingClientRect(),ox=e.clientX-b.left,oy=e.clientY-b.top;el.setPointerCapture(e.pointerId);
    el.onpointermove=m=>{if(!this.editing)return;SAVE.layout[id]={x:+clamp((m.clientX-ox-r.left)/r.width*100,0,100-b.width/r.width*100).toFixed(1),y:+clamp((m.clientY-oy-r.top)/r.height*100,0,100-b.height/r.height*100).toFixed(1)};this.place()};el.onpointerup=()=>{el.onpointermove=null;this.clashes()}});
  $('esize').onpointerdown=$('eop').onpointerdown=()=>this.keepStep();$('esize').onchange=()=>this.clashes();$('eundo').onclick=()=>this.stepBack();$('elefty').onclick=()=>this.mirror(!SAVE.lefty);
  $('esize').oninput=$('eop').oninput=()=>{SAVE.btn[this.editing.id]={s:+$('esize').value,o:+$('eop').value};this.place()};$('edone').onclick=()=>this.doneLayout();$('ereset').onclick=()=>{this.keepStep();SAVE.layout={};SAVE.btn={};SAVE.lefty=false;this.place();this.clashes();this.pickButton(this.editing.id)};
  for(let i=0;i<6;i++){const b=UI.el('button');b.setAttribute('aria-label','Slot '+(i+1));b.setAttribute('data-key',i+1);b.onpointerdown=e=>Quick.down(e,i,b);$('hotbar').append(b)}
  $('pausebtn').onclick=()=>{if(this.editing)return;this.release();$('paused').hidden=false;document.exitPointerLock?.()};$('resume').onclick=()=>$('paused').hidden=true;
  for(const id of['quit','rhome','shome'])$(id).onclick=()=>this.home();for(const id of['restart','ragain','sagain'])$(id).onclick=()=>{if(Online.race){if(id==='restart')UI.toast('A race with friends cannot be restarted');else this.home();return}this.play()};
  $('snext').onclick=()=>{const list=G.actors.filter(a=>a.alive);G.spec=list[(list.indexOf(G.spec)+1)%list.length]||null};
  $('psettings').onclick=()=>Settings.open();$('playout').onclick=()=>this.editLayout();$('phelp').onclick=()=>UI.page('How to play');
  $('toolsbtn').onclick=()=>{this.release();Creative.panel();document.exitPointerLock?.()};
  $('bagbtn').onclick=()=>{if(this.editing)return;this.release();UI.bag();document.exitPointerLock?.()};$('bagx').onclick=()=>$('bag').hidden=true;
  $('mini').onclick=()=>{if(this.editing)return;if(MapZoom.pinched){MapZoom.pinched=false;return}this.release();$('bigmap').hidden=false;MapZoom.open();document.exitPointerLock?.()};$('mapx').onclick=()=>$('bigmap').hidden=true;$('pagex').onclick=()=>{$('page').hidden=true;this.rebind=null;if(!this.running)Lobby.go('play')};
  Lobby.bind();$('guidex').onclick=()=>{Sound.click();Guide.stop()};
  Deathrun.bind();MapZoom.bind();Ping.bind();Quick.bind();Glyphs.init();arena.oncontextmenu=Clip.menu;PC.bind(cv);
  onkeydown=e=>{const key=Keys.of(e),K=SAVE.keys;PC.used('pc',e);
   if(this.rebind){e.preventDefault();if(key!=='escape'){for(const a in K)if(K[a]===key)K[a]=K[this.rebind];K[this.rebind]=key;store()}this.rebind=null;Settings.open();return}
   if(e.target&&/INPUT|SELECT/.test(e.target.tagName))return;
   if(this.running&&(key===' '||key==='tab'||key.startsWith('arrow')))e.preventDefault();this.keys[key]=true;if(!this.running||e.repeat||!G.me.alive)return;
   if(key==='escape'){if(performance.now()-PC.pausedAt<300||Talk.key(key))return;if(!$('catalog').hidden)Catalog.close();else if(!$('page').hidden)$('page').hidden=true;else if(!$('bag').hidden)$('bag').hidden=true;else if(!$('bigmap').hidden)$('bigmap').hidden=true;else $('paused').hidden=!$('paused').hidden;if(PC.on){if($('paused').hidden)PC.lock();else document.exitPointerLock?.()}return}
   if(G.run&&(key===K.bag||key==='tab'||key===K.map))return;
   if(key===K.bag||key==='tab'&&PC.on){if($('bag').hidden&&!this.paused()){this.release();UI.bag();document.exitPointerLock?.()}else if(!$('bag').hidden){$('bag').hidden=true;PC.lock()}return}
   if(key===K.map){$('bigmap').hidden=!$('bigmap').hidden;if(!$('bigmap').hidden){MapZoom.open();if(PC.on){this.release();document.exitPointerLock?.()}}else PC.lock();return}
   if(key===K.catalog&&G.mode==='creative'){if($('catalog').hidden){if($('page').hidden||$('ptitle').textContent==='Creative tools')Catalog.open()}else Catalog.close();return}
   if(!$('catalog').hidden)return;
   if(key===K.creative&&G.mode==='creative'){if($('page').hidden){this.release();Creative.panel();document.exitPointerLock?.()}else{$('page').hidden=true;PC.lock()}return}
   if(key==='+'||key==='='||key==='-'){if(!$('bigmap').hidden)MapZoom.by(key==='-'?1/1.5:1.5);else MapZoom.mini(key==='-'?1:-1);return}
   if(this.paused())return;if(Talk.key(key))return;/* forward twice quickly: keep going without holding it */if(key===K.forward){const t=performance.now();this.keepOn=SAVE.tapRun&&t-(this.fwdAt||-9e3)<260;this.fwdAt=t}if(key===K.emote){Emotes.toggle();return}if(Emotes.key(key))return;if(key===K.jump)G.me.emote=null;if(key===K.fire)this.pressed=true;if(key===K.jump)this.jump();if(key===K.reload)startReload(G.me);if(key===K.use)this.use();if(key===K.aim)this.aim();if(SAVE.toggleCrouch&&key===K.crouch)this.crouchOn=!this.crouchOn;if(key===K.view)this.cycle();if(key===K.ping)Ping.look();if(key===K.inspect)this.inspect();if(key===K.last)Quick.back();if(key===K.drop)Quick.drop();if(key===K.pickaxe)this.slot(0);
   if(SAVE.toggleSprint&&key===K.sprint)this.sprintOn=!this.sprintOn;
   if(Builds.pick&&key>='1'&&key<=(Builds.GRID[Builds.pick.type]?'9':'4')){Builds.choose(key-1);return}for(const t of['wall','ramp','floor'])if(key===K[t])this.piece(t);if(key===K.edit)this.edit();if(key===K.mat)this.material();if(key>='1'&&key<='6')this.slot(key-1)};
  onkeyup=e=>{const k=Keys.of(e);if(k==='meta')this.keys={};this.keys[k]=false;if(SAVE.holdAim&&k===SAVE.keys.aim&&G)G.aim=false;if(k===SAVE.keys.use)this.holding=false};
  onblur=()=>{this.release();if(SAVE.muteBlur){Sound.muted=true;Sound.volume()}};onfocus=()=>{Sound.muted=false;Sound.volume()}},
 boot(){if(typeof THREE==='undefined'){$('statussub').textContent=$('desc').textContent='The 3D library did not load. Check your connection and reopen the game.';return}
  Rank.start();
  View.init($('arena'));Fast.watch($('arena'));Art.watch(()=>{View.mats={};View.q=null;View.build()});this.bind();PC.apply();this.apply();this.home();PC.first();Login.start();Keys.start();Sound.watch();Saver.start();requestAnimationFrame(x=>this.loop(x))}};
App.boot();
