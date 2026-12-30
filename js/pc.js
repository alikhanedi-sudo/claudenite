'use strict';
// PC mode: finding out what you play on, mouse capture and everything else a keyboard player needs.
const PC={
 get on(){return SAVE.device==='pc'},
 cv:null,everLocked:false,noLock:false,pausedAt:0,last:null,edge:0,
 // Nobody is asked what they play on: a finger-only screen is a phone or tablet, anything with a mouse is a PC. After that it follows
 // what you really use, so a laptop with a touch screen switches by itself. SAVE.input holds it to one of the two if you want.
 guess(){const m=q=>!!(window.matchMedia&&matchMedia(q).matches),ua=navigator.userAgentData?.mobile||/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent)||/Mac/.test(navigator.platform||'')&&navigator.maxTouchPoints>1;return m('(any-pointer: fine)')&&m('(any-hover: hover)')&&!ua?'pc':m('(pointer: coarse)')||ua?'mobile':'pc'},
 // The very first time, a weak or small device starts with light graphics.
 light(){if(SAVE.savedAt||SAVE.board)return;const c=navigator.hardwareConcurrency||8,m=navigator.deviceMemory||8;if(c<=4||m<=4){SAVE.quality='low';SAVE.weather=50}},
 first(){this.light();this.set(SAVE.input==='auto'?this.guess():SAVE.input,true)},
 // A key, a mouse or a finger was used in the game.
 used(d,e){if(SAVE.input!=='auto'||SAVE.device===d||App.editing)return;if(d==='pc'&&e.type==='keydown'&&(!e.code||/INPUT|SELECT|TEXTAREA/.test(e.target?.tagName||'')||/^(Audio|Volume|Browser|Media|Power)/.test(e.code)))return;this.set(d);UI.toast(d==='pc'?'Mouse and keyboard':'Touch controls')},
 set(d,quiet){const was=SAVE.device;SAVE.device=d;if(was!==d)store();this.apply();App.apply();if(!quiet&&App.running){App.release();UI.hotKey=''}},
 apply(){document.body.classList.toggle('pc',this.on);if(!this.on)document.exitPointerLock?.();this.hints()},
 hints(){const K=SAVE.keys,n=a=>keyName(K[a]).toUpperCase(),build=G&&G.rules&&G.rules.build;
  const e=$('keys');e.classList.remove('seen');clearTimeout(this.fade);this.fade=setTimeout(()=>e.classList.add('seen'),14000);e.textContent=(G&&G.run?[n('sprint')+' sprint',n('jump')+' jump',n('view')+' view','ESC pause']:[n('pickaxe')+(G&&G.bomb?' knife':' pickaxe'),...(build?[n('wall')+' wall',n('ramp')+' ramp',n('floor')+' floor',n('edit')+' edit',n('mat')+' material']:[]),...(G&&G.mode==='creative'?[n('creative')+' tools',n('catalog')+' items']:[]),...(G&&G.bomb?[n('creative')+' buy',n('inspect')+' inspect']:[]),n('bag')+' / TAB bag',n('map')+' map','+/- zoom',n('view')+' view',n('emote')+' emote',n('ping')+' mark',n('last')+' last item',n('drop')+' drop','ESC pause']).join('  ·  ')},
 // ---- mouse ----
 locked(){return document.pointerLockElement===this.cv},
 // Grab the mouse, but only while actually playing.
 lock(){if(!this.on||!App.running||this.noLock||this.locked()||!G.me.alive||App.paused()||!$('bigmap').hidden)return;
  try{this.cv.requestPointerLock?.()?.catch?.(()=>this.refused())}catch(e){this.refused()}},
 // Some embedded pages may not capture the mouse at all. Then moving it over the game looks around instead.
 refused(){if(!this.everLocked){this.noLock=true;say('Mouse capture is blocked here: move the mouse to look')}},
 turn(dx,dy){const z=(G.piece?SAVE.sensBuild:G.aim?(spec(G.me)?.scope?SAVE.sensScope*(Scope.on(G.me)?Zoom.slow():1):SAVE.sensAds):App.seen()==='first'?100:78)/100;G.yaw-=dx*.0025*z*SAVE.sensX/100;G.pitch-=dy*.0025*z*SAVE.sensY/100*(SAVE.invertY?-1:1)},
 playing(){return this.on&&App.running&&G.me.alive&&!App.paused()&&$('bigmap').hidden&&!App.editing},
 // Without capture the cursor stops at the screen edge, so resting it there keeps turning.
 update(dt){if(this.noLock&&this.edge&&this.playing())G.yaw-=this.edge*2.4*dt},
 wheel(dir){if(Scope.on(G.me)){Zoom.by(-dir);return}const s=G.me.slots;for(let k=1;k<=s.length;k++){const i=((G.me.sel+dir*k)%s.length+s.length)%s.length;if(s[i]){App.slot(i);return}}},
 bind(cv){this.cv=cv;
  // Two real mouse moves in a row, because some touch screens send a stray one.
  let moves=0,touchAt=-9e3;addEventListener('pointerdown',e=>{if(e.pointerType==='touch'){touchAt=e.timeStamp;moves=0;this.used('mobile',e)}else if(e.pointerType==='mouse'&&e.timeStamp-touchAt>800)this.used('pc',e)},true);addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||e.timeStamp-touchAt<800){moves=0;return}if(SAVE.device!=='pc'&&++moves>2)this.used('pc',e)},{capture:true,passive:true});
  cv.addEventListener('mousedown',e=>{if(!this.playing())return;e.preventDefault();if(!this.locked()&&!this.noLock){this.lock();return}
   if(e.button===0)App.fire=App.pressed=true;else if(e.button===2){if(G.piece)G.piece=null;else if(!G.aim)App.aim()}else if(e.button===1)Ping.look()});
  addEventListener('mouseup',e=>{if(!this.on)return;if(e.button===0)App.fire=false;else if(e.button===2&&G)G.aim=false});
  addEventListener('mousemove',e=>{if(!this.playing()){this.last=null;this.edge=0;return}
   if(this.locked()){this.turn(e.movementX,e.movementY);return}
   if(!this.noLock)return;if(this.last)this.turn(e.clientX-this.last[0],e.clientY-this.last[1]);this.last=[e.clientX,e.clientY];const r=Fast.box(),x=(e.clientX-r.left)/r.width;this.edge=x<.04?-1:x>.96?1:0});
  cv.addEventListener('mouseleave',()=>this.last=null);
  cv.addEventListener('wheel',e=>{if(!this.playing())return;e.preventDefault();if(e.deltaY&&performance.now()-(this.wheelAt||0)>90){this.wheelAt=performance.now();this.wheel(Math.sign(e.deltaY))}},{passive:false});
  document.addEventListener('pointerlockerror',()=>this.refused());
  // The browser keeps Esc for itself while the mouse is captured, so losing capture is what pauses.
  document.addEventListener('pointerlockchange',()=>{if(this.locked()){this.everLocked=true;return}App.fire=false;
   if(this.playing()){App.release();if(G)G.aim=false;$('paused').hidden=false;this.pausedAt=performance.now()}});
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&SAVE.autoPause&&App.running&&!Online.race&&!App.paused()&&!App.editing){App.release();$('paused').hidden=false}});
  // Closing a menu hands the mouse straight back to the game.
  for(const id of['resume','bagx','mapx','pagex'])$(id).addEventListener('click',()=>this.lock())}
};
