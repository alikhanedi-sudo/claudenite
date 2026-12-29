'use strict';
// PC mode: the device question, mouse capture and everything else a keyboard player needs.
const PC={
 get on(){return SAVE.device==='pc'},
 cv:null,everLocked:false,noLock:false,pausedAt:0,last:null,edge:0,
 // Asked every time the game opens. The likely answer is focused, so Enter accepts it.
 ask(){const touch=!!(window.matchMedia&&matchMedia('(pointer: coarse)').matches),guess=SAVE.device||(touch?'mobile':'pc'),page=$('device');
  page.hidden=false;for(const d of['pc','mobile']){const b=$('dev-'+d);b.setAttribute('aria-pressed',d===guess);b.onclick=()=>{Sound.start();this.set(d);page.hidden=true}}$('dev-'+guess).focus?.()},
 set(d){SAVE.device=d;store();this.apply();App.apply()},
 apply(){document.body.classList.toggle('pc',this.on);if(!this.on)document.exitPointerLock?.();this.hints()},
 hints(){const K=SAVE.keys,n=a=>keyName(K[a]).toUpperCase(),build=G&&G.rules&&G.rules.build;
  $('keys').textContent=(G&&G.run?[n('sprint')+' sprint',n('jump')+' jump',n('view')+' view','ESC pause']:[n('pickaxe')+(G&&G.bomb?' knife':' pickaxe'),...(build?[n('wall')+' wall',n('ramp')+' ramp',n('floor')+' floor',n('edit')+' edit',n('mat')+' material']:[]),...(G&&G.mode==='creative'?[n('creative')+' tools',n('catalog')+' items']:[]),...(G&&G.bomb?[n('creative')+' buy',n('inspect')+' inspect']:[]),n('bag')+' / TAB bag',n('map')+' map','+/- zoom',n('view')+' view',n('emote')+' emote',n('ping')+' mark',n('last')+' last item',n('drop')+' drop','ESC pause']).join('  ·  ')},
 // ---- mouse ----
 locked(){return document.pointerLockElement===this.cv},
 // Grab the mouse, but only while actually playing.
 lock(){if(!this.on||!App.running||this.noLock||this.locked()||!G.me.alive||App.paused()||!$('bigmap').hidden)return;
  try{this.cv.requestPointerLock?.()?.catch?.(()=>this.refused())}catch(e){this.refused()}},
 // Some embedded pages may not capture the mouse at all. Then moving it over the game looks around instead.
 refused(){if(!this.everLocked){this.noLock=true;say('Mouse capture is blocked here: move the mouse to look')}},
 turn(dx,dy){const z=(G.piece?SAVE.sensBuild:G.aim?(spec(G.me)?.scope?SAVE.sensScope*(Scope.on(G.me)?Zoom.slow():1):SAVE.sensAds):App.seen()==='first'?100:78)/100;G.yaw-=dx*.0025*z*SAVE.sensX/100;G.pitch-=dy*.0025*z*SAVE.sensY/100},
 playing(){return this.on&&App.running&&G.me.alive&&!App.paused()&&$('bigmap').hidden&&!App.editing},
 // Without capture the cursor stops at the screen edge, so resting it there keeps turning.
 update(dt){if(this.noLock&&this.edge&&this.playing())G.yaw-=this.edge*2.4*dt},
 wheel(dir){if(Scope.on(G.me)){Zoom.by(-dir);return}const s=G.me.slots;for(let k=1;k<=s.length;k++){const i=((G.me.sel+dir*k)%s.length+s.length)%s.length;if(s[i]){App.slot(i);return}}},
 bind(cv){this.cv=cv;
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
  // Closing a menu hands the mouse straight back to the game.
  for(const id of['resume','bagx','mapx','pagex'])$(id).addEventListener('click',()=>this.lock())}
};
