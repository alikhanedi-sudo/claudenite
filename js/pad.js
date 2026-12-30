'use strict';
// Controllers, through the browser's Gamepad API. A controller presses the same buttons and pushes the same stick as everything else (App),
// so there is no second way of moving. Whatever you touched last is in charge: controller, keyboard, mouse or screen.
const Pad={
 ACTIONS:{jump:'Jump',crouch:'Crouch or slide',use:'Interact',reload:'Reload',pickaxe:'Pickaxe or knife',prev:'Previous item',next:'Next item',aim:'Aim',fire:'Shoot',bag:'Backpack',pause:'Pause',sprint:'Sprint',ping:'Mark',view:'Camera, or buy menu in Bomb Defusal',wall:'Wall',ramp:'Ramp',floor:'Floor'},
 // one button may do two jobs when they never clash: interact wins over reload while something is in reach
 DEFAULT:{jump:0,crouch:1,use:2,reload:2,pickaxe:3,prev:4,next:5,aim:6,fire:7,bag:8,pause:9,sprint:10,ping:11,view:12,floor:13,wall:14,ramp:15},
 XBOX:['A','B','X','Y','LB','RB','LT','RT','View','Menu','LS','RS','D-pad up','D-pad down','D-pad left','D-pad right','Guide'],
 SONY:['✕','○','□','△','L1','R1','L2','R2','Create','Options','L3','R3','D-pad up','D-pad down','D-pad left','D-pad right','PS'],
 on:false,index:-1,was:[],now:[],L:[0,0],R:[0,0],calm:[false,false],wait:null,rep:0,id:'',
 names(){return/sony|054c|dualsense|dualshock|playstation/i.test(this.id)?this.SONY:this.XBOX},
 name(act){return this.names()[SAVE.pad[act]]||'not set'},
 get(){let list=[];try{list=navigator.getGamepads?.()||[]}catch(e){}const a=list[this.index];return a&&a.connected?a:[...list].find(p=>p&&p.connected)||null},
 // A round deadzone, and the rest of the throw stretched over the full range. A stick that does not rest in the middle is ignored until it has.
 stick(p,i){const x=p.axes[i*2]||0,y=p.axes[i*2+1]||0,l=Math.hypot(x,y),d=SAVE.padDead/100;if(l<=d){this.calm[i]=true;return[0,0]}if(!this.calm[i])return[0,0];const k=Math.min(1,(l-d)/(.97-d))/l;return[x*k,y*k]},
 mode(on){if(this.on===on)return;this.on=on;document.body.classList.toggle('pad',on);if(!on)this.letGo();if(G)PC.hints();UI.hotKey='';if(typeof Guide!=='undefined'&&Guide.on)Guide.show()},
 // Whatever is still held when something else takes over has to be let go before it counts again.
 letGo(){if(App.move?.id==='pad')App.move=null;if(this.held('fire'))App.fire=false;if(this.held('jump'))App.jumpHeld=false;if(this.held('use'))App.holding=false;if(this.aiming){if(G)G.aim=false;this.aiming=false}this.now=Array(20).fill(true);this.was=this.now;this.calm=[false,false];this.L=[0,0];this.R=[0,0];$('stick').hidden=true},
 held(act){return!!this.now[SAVE.pad[act]]},hit(act){const b=SAVE.pad[act];return!!this.now[b]&&!this.was[b]},gone(act){const b=SAVE.pad[act];return!this.now[b]&&!!this.was[b]},
 poll(dt){if(!SAVE.padOn){if(this.on)this.mode(false);return}const p=this.get();if(!p){if(this.on)this.mode(false);return}
  if(p.index!==this.index||p.id!==this.id){this.index=p.index;this.id=p.id;this.calm=[false,false];this.now=p.buttons.map(()=>true)/* nothing counts until it has been let go once */}
  this.was=this.now;this.now=p.buttons.map((b,i)=>b.pressed||b.value>(this.was[i]?.25:.45));this.L=this.stick(p,0);this.R=this.stick(p,1);
  const fresh=this.now.findIndex((b,i)=>b&&!this.was[i]);if(fresh>=0||Math.hypot(...this.L)>.25||Math.hypot(...this.R)>.25)this.mode(true);if(!this.on)return;
  if(this.wait&&($('page').hidden||Settings.tab!=='Controller'||(this.waitT-=dt)<=0)){this.wait=null;if(!$('page').hidden)Settings.open()}
  if(this.wait){if(fresh>=0){this.bind(this.wait,fresh);this.wait=null;this.now[fresh]=this.was[fresh]=true;Settings.open()}return}
  if(App.editing)return;
  if(App.running&&!App.paused()&&!Buy.on&&$('bigmap').hidden&&G.me.alive&&G.phase!=='over')this.play(dt);else{if(App.move?.id==='pad')App.move=null;this.menu(dt)}},
 bind(act,b){const M=SAVE.pad,both=a=>a==='use'||a==='reload';for(const a in M)if(a!==act&&M[a]===b&&!(both(a)&&both(act)))M[a]=M[act];M[act]=b;store();Sound.click()},
 // ---- playing ----
 play(dt){const me=G.me,[x,y]=this.L,reach=40*SAVE.joySize/100;
  if(x||y){App.move={id:'pad',sx:0,sy:0,x:x*reach,y:y*reach};if(this.hit('sprint'))App.sprintOn=!App.sprintOn}else if(App.move?.id==='pad')App.move=null;
  const[rx,ry]=this.R,l=Math.hypot(rx,ry);if(l){const z=(G.piece?SAVE.sensBuild:G.aim?(spec(me)?.scope?SAVE.sensScope*(Scope.on(me)?Zoom.slow():1):SAVE.sensAds):100)/100,k=(.35+.65*l*l)*z*dt;G.yaw-=rx*k*3.6*SAVE.padX/100;G.pitch-=ry*k*2.4*SAVE.padY/100*(SAVE.padFlip?-1:1)}
  if(this.hit('fire'))App.fire=App.pressed=true;else if(this.gone('fire'))App.fire=false;
  if(this.hit('jump')){App.jumpHeld=true;App.jump()}else if(this.gone('jump'))App.jumpHeld=false;
  if(this.hit('aim')){if(!G.aim)App.aim();this.aiming=G.aim}else if(this.gone('aim')&&this.aiming){G.aim=false;this.aiming=false}
  if(this.hit('crouch')){if(G.rules.fly)App.crouchOn=true;else App.crouchOn=!App.crouchOn}else if(this.gone('crouch')&&G.rules.fly)App.crouchOn=false;
  const can=Match.usable();if(this.hit('use')&&can)App.use();else if(this.hit('reload'))startReload(me);if(this.gone('use'))App.holding=false;
  if(this.hit('pickaxe'))App.slot(0);if(this.hit('ping'))Ping.look();
  // Looking down a scope the shoulder buttons change its magnification.
  for(const[a,d]of[['prev',-1],['next',1]])if(this.hit(a)){if(Scope.on(me))Zoom.by(d);else if(Builds.pick)PC.wheel(d);else PC.wheel(d)}
  if(this.hit('view')){if(G.bomb){if(Bomb.canBuy(me))Buy.open();else App.inspect()}else App.cycle()}
  if(G.rules.build)for(const t of['wall','ramp','floor'])if(this.hit(t))App.piece(t);
  if(this.hit('bag')&&!G.run){App.release();if(G.mode==='creative')Creative.panel();else UI.bag();document.exitPointerLock?.();return}
  if(this.hit('pause')){App.release();$('paused').hidden=false;PC.pausedAt=performance.now();document.exitPointerLock?.()}},
 // ---- menus ----
 root(){for(const s of['#buymenu','#catalog','#bag','#bigmap','#page','#paused','#results','#spectate','#modepick','#drop'])if(this.seen(document.querySelector(s)))return document.querySelector(s);return $('arena')},
 seen(e){if(!e||e.hidden)return false;const r=e.getBoundingClientRect();return r.width>1&&r.height>1&&getComputedStyle(e).visibility!=='hidden'},
 list(root){const all=[...root.querySelectorAll('button,input:not([type=hidden]),select')].filter(e=>!e.disabled&&this.seen(e));return root!==$('arena')?all:all.filter(e=>{const r=e.getBoundingClientRect(),x=clamp(r.left+r.width/2,1,innerWidth-2),y=clamp(r.top+r.height/2,1,innerHeight-2),t=document.elementFromPoint(x,y);return t&&(e.contains(t)||t.contains(e))})},
 menu(dt){const N=this.now,W=this.was,edge=i=>N[i]&&!W[i],root=this.root(),el=document.activeElement,here=el&&root.contains(el)&&this.seen(el)&&el!==document.body?el:null;
  // the right stick scrolls
  if(Math.abs(this.R[1])>.1){let s=here||root;while(s&&s!==document.body&&s.scrollHeight<=s.clientHeight+2)s=s.parentElement;s?.scrollBy?.(0,this.R[1]*dt*900)}
  let dx=(N[15]?1:0)-(N[14]?1:0),dy=(N[13]?1:0)-(N[12]?1:0);if(!dx&&!dy){if(Math.abs(this.L[0])>.55)dx=Math.sign(this.L[0]);else if(Math.abs(this.L[1])>.55)dy=Math.sign(this.L[1])}
  this.rep-=dt;const dir=dx+','+dy;if(!dx&&!dy){this.rep=0;this.dir=''}else if(dir!==this.dir||this.rep<=0){this.rep=dir!==this.dir?.38:.11;this.dir=dir;this.go(root,here,dx,dy)}
  if(edge(0)){if(!here)this.go(root,null,0,1);else if(!(here.tagName==='INPUT'&&here.type!=='range'&&here.type!=='checkbox')){here.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true,pointerId:77,pointerType:'pad'}));here.click()}}
  if(edge(1)||edge(9))this.back(edge(9));
  if(edge(4)||edge(5))this.tab(root,edge(5)?1:-1)},
 go(root,from,dx,dy){if(from&&dx&&from.type==='range'){const v=+from.value+dx*(+from.step||1);from.value=v;from.dispatchEvent(new Event('input'));from.dispatchEvent(new Event('change'));return}if(from&&dx&&from.tagName==='SELECT'){from.selectedIndex=clamp(from.selectedIndex+dx,0,from.length-1);from.dispatchEvent(new Event('change'));return}
  const all=this.list(root);if(!all.length)return;let best=null;if(!from)best=all.find(e=>e.id==='go'||e.id==='resume')||all[0];else{const a=from.getBoundingClientRect(),ax=a.left+a.width/2,ay=a.top+a.height/2;let bd=1e9;for(const e of all){if(e===from)continue;const r=e.getBoundingClientRect(),gapX=Math.max(r.left-a.right,a.left-r.right,0),gapY=Math.max(r.top-a.bottom,a.top-r.bottom,0),x=r.left+r.width/2-ax,y=r.top+r.height/2-ay,ahead=dx?x*dx:y*dy;if(ahead<4||(dx?gapX===0&&gapY>0:gapY===0&&gapX>0))continue;const d=(dx?gapX+gapY*3+Math.abs(y)*.2:gapY+gapX*3+Math.abs(x)*.2);if(d<bd){bd=d;best=e}}}
  if(best){best.focus({preventScroll:true});best.scrollIntoView({block:'nearest',inline:'nearest'});Sound.click?.()}},
 back(menu){if(Buy.on){Buy.close();return}if(!$('catalog').hidden){Catalog.close();return}for(const[id,x]of[['page','pagex'],['bag','bagx'],['bigmap','mapx'],['paused','resume'],['modepick','modex']])if(!$(id).hidden){$(x).click();return}if(!menu&&!App.running)$('brand').click()},
 tab(root,d){const bar=root.id==='page'?root.querySelector('.tabs'):!App.running?$('tabs'):null;if(!bar)return;const b=[...bar.querySelectorAll('button')].filter(e=>this.seen(e)),i=b.findIndex(e=>e.getAttribute('aria-pressed')==='true'||e.getAttribute('aria-current')==='page'||e.classList.contains('on'));b[((i<0?0:i)+d+b.length)%b.length]?.click()},
 // ---- the button names on screen ----
 hints(){const n=a=>this.name(a);return(G&&G.run?[n('jump')+' jump',n('view')+' view',n('pause')+' pause']:[n('fire')+' shoot',n('aim')+' aim',n('jump')+' jump',n('use')+' interact / reload',n('prev')+' '+n('next')+' items',...(G?.bomb?[n('view')+' buy / inspect']:[n('view')+' view']),...(G?.rules?.build?['D-pad build']:[]),n('ping')+' mark',n('bag')+(G?.mode==='creative'?' tools':' bag'),n('pause')+' pause']).join('  ·  ')},
 // ---- the Controller page in Settings ----
 page(panel,el){const p=this.get();panel.append(el('p',p?'Connected: '+p.id.replace(/\s*\(.*$/,''):'No controller found. Connect one by cable or Bluetooth and press any button on it.','note'),el('h3','Buttons'));const g=el('div','','row');
  for(const a in this.ACTIONS){const b=el('button',this.wait===a?this.ACTIONS[a]+': press a button (tap to cancel)':this.ACTIONS[a]+': '+this.name(a));if(this.wait===a)b.setAttribute('aria-pressed',true);b.onclick=()=>{if(!this.get()){UI.toast('Connect a controller first');return}this.wait=this.wait===a?null:a;this.waitT=6;Settings.open()};g.append(b)}panel.append(g,el('p','In menus: D-pad or left stick to move, '+this.names()[0]+' to choose, '+this.names()[1]+' to go back, '+this.names()[4]+' and '+this.names()[5]+' to change tab.','note'))},
 start(){addEventListener('gamepadconnected',e=>{UI.toast('Controller connected');if(!$('page').hidden&&Settings.tab==='Controller')Settings.open()});
  addEventListener('gamepaddisconnected',e=>{if(e.gamepad.index!==this.index)return;const was=this.on;this.mode(false);this.index=-1;this.wait=null;if(was&&App.running&&!App.paused()&&G.me.alive&&!G.run){App.release();$('paused').hidden=false}UI.toast('Controller disconnected')});
  const other=e=>{if(e.pointerType!=='pad'&&e.isTrusted!==false)this.mode(false)};addEventListener('pointerdown',other,true);addEventListener('keydown',other,true);addEventListener('mousemove',e=>{if(Math.abs(e.movementX)+Math.abs(e.movementY)>6)other(e)},true)}
};
{const D={padOn:true,padX:100,padY:100,padDead:15,padFlip:false,pad:{...Pad.DEFAULT}};for(const k in D){DEFAULTS[k]=JSON.parse(JSON.stringify(D[k]));if(SAVE[k]===undefined)SAVE[k]=D[k]}SAVE.pad=Object.assign({...Pad.DEFAULT},SAVE.pad);
 const hints=PC.hints;PC.hints=function(){hints.call(this);if(Pad.on)$('keys').textContent=Pad.hints()};
 const frame=App.frame;App.frame=function(dt){Pad.poll(dt);frame.call(this,dt)}}
Pad.start();
