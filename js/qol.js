'use strict';
// Small comforts: marking a spot for your squad, swapping and dropping straight from the bar, and tips for a first match.
// ---------------------------------------------------------------- pings
const Ping={
 at:null,LIFE:16,
 COL:{spot:'#ffd23d',item:'#ffffff',chest:'#ffb21e',enemy:'#ff5a4a'},
 // Mark whatever you are looking at: a rival, an item, a chest or simply a place.
 look(){if(!App.running||G.run||!G.me.alive||G.me.aboard||G.takeoff)return;const me=G.me,d=App.aimDir(),o={x:me.x,y:me.y+eye(me),z:me.z},h=trace(o,d,320,me);let t=h.t;
  if(!h.who&&d.y<0){/* the ground itself */for(let k=2;k<Math.min(t,320);k+=k<60?1:4)if(o.y+d.y*k<=World.height(o.x+d.x*k,o.z+d.z*k)){t=k;break}}
  if(h.who&&!h.who.mate){this.put({kind:'enemy',x:h.who.x,y:h.who.y,z:h.who.z,label:'Enemy'});return}
  let best=null,bd=.075;const near=(q,y,fn)=>{const x=q.x-o.x,Y=q.y+y-o.y,z=q.z-o.z,l=Math.hypot(x,Y,z);if(l>70||l>t+2.5||l<.8)return;const a=Math.acos(clamp((x*d.x+Y*d.y+z*d.z)/l,-1,1)),lim=Math.max(.03,Math.min(.075,.5/l));if(a<lim&&a<bd){bd=a;best=fn}};
  for(const l of G.loot)if(!l.gone&&!l.fly)near(l,.45,()=>{const w=WEAPONS[l.id]||HEALS[l.id],gun=w&&!w.stack&&WEAPONS[l.id];return{kind:'item',x:l.x,y:l.y,z:l.z,item:l,label:l.id==='ammo'?AMMO[l.ammo]+' ammo':l.id==='wood'?MATS[l.mat||'wood'].n:(gun?RARITY[l.r].n+' ':'')+w.n,color:gun?RARITY[l.r].c:undefined}});
  for(const c of World.chests)if(!c.open)near(c,.5,()=>({kind:'chest',x:c.x,y:c.y,z:c.z,item:c,label:c.supply?'Supply crate':'Chest'}));
  if(best){this.put(best());return}if(t>=318&&!h.box){say('Too far away to mark');return}
  this.put({kind:'spot',x:o.x+d.x*t,y:o.y+d.y*t,z:o.z+d.z*t,label:'Go here'})},
 put(p){const old=this.at;if(old&&old.kind===p.kind&&Math.hypot(old.x-p.x,old.z-p.z)<3){this.clear();Sound.click();return}Object.assign(p,{t:this.LIFE,game:G,told:new Set()});this.at=p;Sound.tone(p.kind==='enemy'?520:880,.12,.2*SAVE.uiVol/100);setTimeout(()=>Sound.tone(p.kind==='enemy'?390:1320,.18,.16*SAVE.uiVol/100),90);
  const m=Party.mates().filter(a=>a.alive&&!a.st&&!a.aboard).sort((a,b)=>dist(a,p)-dist(b,p))[0];if(m)UI.feed(m.name+': '+(p.kind==='enemy'?'Going after them':'On my way'),true)},
 clear(){this.at=null;$('ping').hidden=true},
 tick(dt){const e=$('ping'),p=this.at;if(!p){return}if(p.game!==G||(p.t-=dt)<=0||p.item&&(p.item.gone||p.item.open)||p.kind!=='enemy'&&!G.me.st&&dist(p,G.me)<2.2&&Math.abs(p.y-G.me.y)<2.5){this.clear();return}
  const w=Fast.w,h=Fast.h,cam=View.cam,v=this.v||(this.v=new THREE.Vector3());v.set(p.x,p.y+1.1,p.z);const dx=v.x-cam.position.x,dz=v.z-cam.position.z,back=dx*Math.sin(G.yaw)+dz*Math.cos(G.yaw)<0;v.project(cam);let x=v.x,y=v.y;if(back){x=-x*9;y=-.8}const off=Math.abs(x)>.9||Math.abs(y)>.82;if(off){const k=Math.max(Math.abs(x)/.9,Math.abs(y)/.82);x/=k;y/=k}
  e.hidden=App.paused();const c=p.color||this.COL[p.kind],text=p.label+' · '+Math.round(dist(p,G.me))+'m';e.style.setProperty('--c',c);e.classList.toggle('off',off);if(e.firstChild.textContent!==text)e.firstChild.textContent=text;e.style.transform='translate('+((x+1)/2*w).toFixed(1)+'px,'+((1-y)/2*h).toFixed(1)+'px) translate(-50%,-100%)';e.style.opacity=Math.min(1,p.t)},
 draw(id,full){const p=this.at;if(!p||Spawn.on||World.flat&&!full)return;const c=$(id),g=c.getContext('2d'),n=c.width,span=full?SIZE*2/MapZoom.z:MapZoom.span(),k=n/span,cx=full?MapZoom.x:G.me.x,cz=full?MapZoom.y:G.me.z,r=full?11:8,x=clamp((p.x-cx)*k+n/2,r,n-r),y=clamp((p.z-cz)*k+n/2,r*2,n-2);g.fillStyle=p.color||this.COL[p.kind];g.strokeStyle='#0b1226';g.lineWidth=2.5;g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x-r*1.6,y-r*1.5,x-r,y-r*2.6,x,y-r*2.6);g.bezierCurveTo(x+r,y-r*2.6,x+r*1.6,y-r*1.5,x,y);g.fill();g.stroke();g.fillStyle='#0b1226';g.beginPath();g.arc(x,y-r*1.6,r*.38,0,7);g.fill()},
 // A single tap on the big map marks that spot. A second quick tap still zooms.
 bind(){const c=$('full');let at=null,timer=0;c.addEventListener('pointerdown',e=>{clearTimeout(timer);at=MapZoom.points.size>1?null:{x:e.clientX,y:e.clientY,t:performance.now(),second:MapZoom.tapAt===0}});
  c.addEventListener('pointerup',e=>{const s=at;at=null;if(!s||s.second||Math.hypot(e.clientX-s.x,e.clientY-s.y)>9||performance.now()-s.t>400||!App.running||Spawn.on||World.flat)return;const p=MapZoom.at(e),w=SIZE*2/MapZoom.z,x=MapZoom.x+(p.x-.5)*w,z=MapZoom.y+(p.y-.5)*w;timer=setTimeout(()=>{if($('bigmap').hidden)return;this.put({kind:'spot',x,y:Math.max(WATER,World.height(x,z)),z,label:'Go here'});if(this.at)this.at.t=90;MapZoom.draw()},310)})}
};
// ---------------------------------------------------------------- the item bar
const Quick={
 on:null,HOLD:.62,
 down(e,i,b){e.preventDefault?.();if(App.editing)return;App.slot(i);const it=G.me.slots[i];if(!i||!it||!App.running||G.me.st)return;try{b.setPointerCapture?.(e.pointerId)}catch(x){}this.on={i,b,x:e.clientX,y:e.clientY,t:0,id:e.pointerId};if(SAVE.quickDrop)b.classList.add('holding')},
 move(e){const q=this.on;if(!q||e.pointerId!==q.id)return;const dx=e.clientX-q.x,dy=e.clientY-q.y;if(!q.drag&&Math.hypot(dx,dy)>14){q.drag=true;q.b.classList.remove('holding');q.b.classList.add('dragging')}if(!q.drag)return;q.b.style.transform='translate('+dx+'px,'+dy+'px) scale(1.08)';const to=this.under(e);[...$('hotbar').children].forEach((b,i)=>b.classList.toggle('target',i===to&&i!==q.i&&i>0));q.b.classList.toggle('throw',this.away(e))},
 under(e){return[...$('hotbar').children].findIndex(b=>{if(b===this.on.b)return false;const r=b.getBoundingClientRect();return e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top-12&&e.clientY<=r.bottom+12})},
 away(e){const r=$('hotbar').getBoundingClientRect();return e.clientY<r.top-r.height*.9},
 up(e,gone){const q=this.on;if(!q||e.pointerId!==q.id)return;if(q.drag&&!gone){const to=this.under(e);if(to>0)this.swap(q.i,to);else if(this.away(e))this.drop(q.i)}this.end()},
 end(){const q=this.on;this.on=null;if(!q)return;q.b.style.transform='';for(const b of $('hotbar').children)b.classList.remove('holding','dragging','target','throw')},
 tick(dt){const q=this.on;if(!q)return;if(!App.running||App.paused()||!G.me.alive||G.me.st){this.end();return}if(q.drag||!SAVE.quickDrop)return;q.t+=dt;if(q.t>this.HOLD){this.end();this.drop(q.i)}},
 swap(a,b){const me=G.me,s=me.slots;if(!a||!b||a===b)return;[s[a],s[b]]=[s[b],s[a]];if(me.sel===a)me.sel=b;else if(me.sel===b)me.sel=a;if(!s[me.sel])me.sel=0;UI.hotKey='';Sound.click()},
 drop(i=G.me.sel){const me=G.me,it=me.slots[i];if(!i||!it||!me.alive||me.st||G.car||G.phase==='over')return;const n=(WEAPONS[it.id]||HEALS[it.id]).n;dropSlot(me,i);UI.hotKey='';say('Dropped '+n);Sound.noise(1200,.12,.25)},
 // Back to whatever you held before.
 last:0,back(){const me=G.me,i=this.last;if(me.slots[i]&&i!==me.sel)App.slot(i);else PC.wheel(1)},
 bind(){const h=$('hotbar');h.addEventListener('pointermove',e=>this.move(e));h.addEventListener('pointerup',e=>this.up(e));h.addEventListener('pointercancel',e=>this.up(e,true))}
};
{const was=equip;equip=function(a,i){const s=a.sel;was(a,i);if(a===G.me&&a.sel!==s)Quick.last=s}}
// ---------------------------------------------------------------- the first match
const Guide={
 game:null,i:0,t:0,
 get wanted(){return SAVE.tips==='on'||SAVE.tips==='new'&&!SAVE.played},
 k:a=>keyName(SAVE.keys[a]).toUpperCase(),
 gun:()=>G.me.slots.some((s,i)=>i&&s&&!s.n),
 // Where in the match you are: 0 Spawn Island, 1 in the plane, 2 falling, 3 on the island.
 stage(){const st=G.me.st;return Spawn.on&&!G.takeoff?0:Spawn.on||st==='ship'?1:st?2:3},
 // [stage, touch text, PC text, done when, longest time on screen]
 STEPS:[
  [0,()=>'Move with your left thumb. Push it all the way to sprint.',k=>'Move with '+k('forward')+k('left')+k('back')+k('right')+'. Hold '+k('sprint')+' to sprint.',(g,s)=>{const m=G.me;s.x??=m.x;s.z??=m.z;return Math.hypot(m.x-s.x,m.z-s.z)>7}],
  [0,()=>'Drag on the right side to look around, and tap the jumping figure to jump.',k=>'Move the mouse to look around, and press '+k('jump')+' to jump.',()=>G.me.vy>5,14],
  [0,()=>'Take a gun from the tables and try it on the targets. Nothing hurts here.',k=>'Take a gun from the tables with '+k('use')+' and try it. Nothing hurts here.',g=>g.gun(),22],
  [0,()=>'Follow the yellow marker and walk up the ramp into the plane.',()=>'Follow the yellow marker and walk up the ramp into the plane.',()=>!!G.me.aboard],
  [1,()=>'Green light means go. Tap the parachute to jump out over a town.',k=>'Green light means go. Press '+k('jump')+' to jump out over a town.',()=>false],
  [2,()=>'Steer towards houses. That is where the loot is.',()=>'Steer towards houses. That is where the loot is.',()=>false],
  [3,()=>'Open a chest or pick up a gun with the yellow prompt.',k=>'Open a chest or pick up a gun with '+k('use')+'.',g=>g.gun(),75],
  [3,()=>'Ammo and materials fly to you as you walk past. Hold an item in the bar to drop it, or drag it to swap.',k=>'Ammo and materials fly to you as you walk past. '+k('last')+' goes back to your last item, '+k('drop')+' drops it.',()=>false,10],
  [3,()=>'Someone shooting? Tap '+(SAVE.compact?'the HAMMER':'WALL')+', then FIRE. Swing the pickaxe for more wood.',k=>'Someone shooting? Press '+k('wall')+', then click. Swing the pickaxe for more wood.',(g,s)=>{s.n??=G.builds.length;return G.builds.some(p=>Math.hypot(p.x-G.me.x,p.z-G.me.z)<6)},26,()=>G.rules.build],
  [3,()=>'Tap the pin button to mark what you are looking at.',k=>'Press '+k('ping')+' or the middle mouse button to mark what you are looking at.',()=>!!Ping.at,14],
  [3,()=>'The purple storm closes in. Stay inside the white ring on the map.',()=>'The purple storm closes in. Stay inside the white ring on the map.',()=>false,9],
  [3,()=>'Hurt? Pick bandages or a shield in the bar and press FIRE.',()=>'Hurt? Pick bandages or a shield and click to use them.',()=>false,9],
  [3,()=>'That is everything. Good luck out there!',()=>'That is everything. Good luck out there!',()=>false,5]],
 start(){this.game=G;this.i=0;this.t=0;this.s={};this.on=(G.mode==='br'||G.mode==='zero')&&this.wanted;this.show()},
 stop(){this.on=false;SAVE.tips='off';store();this.show()},
 next(){this.i++;this.t=0;this.s={};if(this.i>=this.STEPS.length){this.stop();return}this.show()},
 show(){const e=$('guide'),s=this.on&&this.STEPS[this.i],now=s&&s[0]===this.stage();$('arena').classList.toggle('guiding',!!now);e.hidden=!now;if(!now)return;const text=PC.on?s[2](this.k):s[1]();$('guidetext').textContent=text;$('guidebar').style.width=(this.i+1)/this.STEPS.length*100+'%';e.classList.remove('in');void e.offsetWidth;e.classList.add('in')},
 tick(dt){if(this.game!==G)this.start();if(!this.on)return;if(!G.me.alive||G.phase==='over'){this.stop();return}const s=this.STEPS[this.i],st=this.stage();
  if(st>s[0]||s[5]&&!s[5]()){this.next();return}if($('guide').hidden!==(st<s[0]))this.show();if(st<s[0])return;this.t+=dt;
  const done=s[3](this,this.s);if(this.t>1.6&&done||s[4]&&this.t>s[4]){if(s[4]!==5)Sound.tone(990,.14,.1*SAVE.uiVol/100);this.next()}}
};
// ---- hooks ----
{const hud=UI.hud;UI.hud=function(dt){hud.call(this,dt);Ping.tick(dt);Quick.tick(dt);Guide.tick(dt)};
 const map=UI.map;UI.map=function(id,full){map.call(this,id,full);Ping.draw(id,full)};
 const reset=UI.reset;UI.reset=function(){reset.call(this);Ping.clear();$('guide').hidden=true;$('arena').classList.remove('guiding')};
 // Teammates go and look at what you mark.
 const follow=Party.follow;Party.follow=function(a){const p=Ping.at,b=a.bot;if(!p||p.game!==G||a.st||b.target||['heal','cover','rotate','fight'].includes(b.mode)||dist(a,p)>160)return follow.call(this,a);
  if(p.kind==='enemy'){if(!p.told.has(a)){p.told.add(a);b.last={x:p.x,y:p.y,z:p.z};b.via=null;b.mode='investigate'}return b.mode==='investigate'?undefined:follow.call(this,a)}
  const q=a.slotNo*2.1+.6,d=dist(a,p);if(b.mode==='loot'&&b.goal&&dist(b.goal,p)<9)return;b.mode='patrol';b.last=null;b.goal=d>4.5?{x:p.x+Math.cos(q)*2.8,z:p.z+Math.sin(q)*2.8}:{x:a.x,z:a.z}};
 const page=UI.page;UI.page=function(name){page.call(this,name);if(name!=='How to play')return;const on=SAVE.tips==='on',b=this.el('button',on?'Tips are on for your next match':'Show me the tips in my next match','buy');b.setAttribute('aria-pressed',on);b.onclick=()=>{SAVE.tips=on?'off':'on';store();Sound.click();this.page(name)};$('body').prepend(b)}}
