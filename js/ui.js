'use strict';
// HUD, inventory, maps, lobby and result screens.
const MODES={br:['Battle Royale','Drop in, loot, build and outlast 39 bots.'],zero:['Zero Build','No building. A recharging overshield and more cover.'],deathrun:['Deathrun','Run, jump and do not touch the lava.'],bomb:['Bomb Defusal','Military against Separatists. Plant or defuse, and watch your money.'],creative:['Creative','Fly, spawn, build and save your own maps.']};
const UI={toastT:0,feedList:[],hurtFrom:null,hurtT:0,mapBase:null,acc:0,icons:{},blips:[],
 el(tag,text,cls){const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;return e},
 toast(t){$('toast').textContent=t;this.toastT=1.8},
 feed(t,mine){this.feedList.push({t,mine,life:5});if(this.feedList.length>4)this.feedList.shift();this.drawFeed()},
 drawFeed(){$('feed').replaceChildren(...this.feedList.map(f=>{const d=this.el('div',typeof f.t==='string'?f.t:'',f.mine?'mine':'');if(typeof f.t!=='string')d.append(f.t);return d}))},
 // ---- hit feedback: a marker on the crosshair and numbers that rise off whoever you hit ----
 pops:[],
 mark(color,life,size){if(!SAVE.hitMarkers)return;const x=$('marker');x.style.color=color;this.markT=this.markMax=life;this.markSize=size},
 pop(q,text,color,big){if(!SAVE.dmgNumbers)return null;if(this.pops.length>9)this.pops.shift().e.remove();const e=this.el('b',text);e.style.color=color;e.style.opacity=0;if(big)e.className='big';$('pops').append(e);const p={e,q,t:0,n:0,x:q.x,y:q.y+tall(q)+.25,z:q.z,side:R(-1,1)};this.pops.push(p);return p},
 hit(q,n,head,shield,broke){const color=head?'#ffd23d':shield?'#6fc3ff':'#ffffff';this.mark(color,head?.28:.2,head?1.25:1);
  // Quick hits on the same rival add up into one number.
  let p=this.pops.find(p=>p.q===q&&p.n&&p.t<.4);if(p){p.n+=n;p.t=0;p.e.textContent=p.n;p.e.style.color=color;if(head)p.e.className='big'}else{p=this.pop(q,String(n),color,head);if(p)p.n=n}
  if(broke){const b=this.pop(q,'SHIELD BROKEN','#6fc3ff');if(b){b.up=.1;b.side=0;b.e.className='small'}}},
 ko(q){this.mark('#ff5a4a',.5,1.6);const quick=G.t-(this.koAt??-99)<8;this.koRun=quick?this.koRun+1:1;this.koAt=G.t;const box=$('kobox'),run=['','','Double KO','Triple KO','Quad KO'][Math.min(4,this.koRun)];
  box.replaceChildren(this.el('b','Eliminated '+q.name),this.el('span',(run?run+' · ':'')+(G.mode==='creative'?'':'◆ +1 token for next match')));this.koT=2.2},
 pulse(dt){const calm=SAVE.lowShake;this.markT-=dt;const k=clamp(this.markT/(this.markMax||1),0,1),m=$('marker').style;m.opacity=Math.min(1,k*2.5);m.transform='translate(-50%,-50%) scale('+(this.markSize||1)*(calm?1:1+k*k*.45)+')';
  this.koT-=dt;$('kobox').style.opacity=clamp(this.koT*3,0,1);
  if(!this.pops.length)return;const a=$('arena'),w=a.clientWidth,h=a.clientHeight,v=this.spot||(this.spot=new THREE.Vector3());
  for(const p of this.pops){p.t+=dt;if(p.q.alive){p.x=p.q.x;p.z=p.q.z}v.set(p.x,p.y,p.z).project(View.cam);const s=p.e.style,seen=v.z<1&&p.t<.95;s.opacity=seen?clamp((.95-p.t)*3.5,0,1):0;
   if(seen)s.transform='translate('+((v.x+1)/2*w+p.side*14+p.t*p.side*16).toFixed(1)+'px,'+((1-v.y)/2*h-(p.t*.09+(p.up||0))*h).toFixed(1)+'px) translate(-50%,-100%) scale('+(calm?1:1+Math.max(0,.14-p.t)*4).toFixed(2)+')'}
  this.pops=this.pops.filter(p=>p.t<.95||(p.e.remove(),false))},
 hurt(by){this.hurtFrom=by;this.hurtT=.8},
 blip(at,kind){const me=G.me,d=dist(at,me);if(d<1.5||d>60||this.blips.length>5)return;const e=this.el('i',kind==='step'?'👣':'✸','blip');const a=(G.yaw-Math.atan2(at.x-me.x,at.z-me.z))*180/Math.PI;e.style.transform='rotate('+a+'deg) translateY(-19cqh)';$('blips').append(e);this.blips.push({e,t:.6})},
 reset(){this.feedList=[];this.drawFeed();this.hurtT=this.toastT=this.markT=this.koT=0;this.koAt=-99;for(const p of this.pops)p.e.remove();this.pops=[];$('marker').style.opacity=$('kobox').style.opacity=0;$('toast').textContent='';this.mapBase=null;this.hotKey=''},
 // ---- icons: each item's own model, drawn once per rarity ----
 icon(id,r){const key=id+r+SAVE.colorblind;if(!(key in this.icons))this.icons[key]=Icons.draw(id,(RARITY[r]||RARITY[0]).c);return this.icons[key]},
 tone(slot){return slot.id==='pickaxe'?RARITY[Rotation.tier(PICKAXES[Shop.tool(G.me)])].c:RARITY[HEALS[slot.id]?{bandage:0,medkit:1,mini:2,big:3}[slot.id]:WEAPONS[slot.id].thrown?WEAPONS[slot.id].tier??1:slot.r].c},
 slotContent(btn,slot){btn.replaceChildren();btn.style.background='';if(!slot)return;const c=this.tone(slot);btn.style.background='radial-gradient(circle at 50% 40%,'+c+' 0%,'+c+'cc 35%,#111a2e 120%)';const img=this.el('img');img.src=this.icon(slot.id==='pickaxe'?Shop.tool(G.me):slot.id,slot.r);img.alt=(WEAPONS[slot.id]||HEALS[slot.id]).n;img.draggable=false;btn.append(img);if(slot.n)btn.append(this.el('em','x'+slot.n));else if(slot.id!=='pickaxe')btn.append(this.el('em',RARITY[slot.r].n[0]))},
 // ---- maps ----
 // Always the real island, even when the first look at the map happens on Spawn Island, which has a ground of its own.
 base(){if(this.mapBase)return this.mapBase;const on=Spawn.on;Spawn.on=false;try{return this.chart()}finally{Spawn.on=on}},
 chart(){const c=document.createElement('canvas');c.width=c.height=640;const g=c.getContext('2d'),k=640/(SIZE*2),P=v=>(v+SIZE)*k;
  // The land itself is the same from match to match, so it is painted once and kept; roads, trees and houses go on top.
  let mark=World.flat?1:0;for(let i=0;i<World.heights.length;i+=97)mark=(mark*31+World.heights[i]*100|0)|0;
  if(this.landKey!==mark){this.landKey=mark;const n=214,land=this.land=document.createElement('canvas');land.width=land.height=n;const lg=land.getContext('2d'),img=lg.createImageData(n,n),d=img.data,GR=[127,163,79],WO=[85,124,62],SA=[220,191,133],SN=[236,242,248];
   for(let y=0;y<n;y++)for(let x=0;x<n;x++){const wx=(x*3+1.5)/k-SIZE,wz=(y*3+1.5)/k-SIZE,o=(y*n+x)*4;let r,q,b;if(World.flat&&World.height(wx,wz)>=WATER){const h=World.height(wx,wz);r=122+h*2;q=154+h*2;b=76+h;if(World.mode==='bomb'){const c=Bomb.map.tint[0];r=parseInt(c.slice(1,3),16);q=parseInt(c.slice(3,5),16);b=parseInt(c.slice(5),16)}}else if(World.height(wx,wz)<WATER){r=44;q=102;b=132}
     else{const f=forestAt(wx,wz),s=Math.max(desertAt(wx,wz),causeway(wx,wz)),w=snowAt(wx,wz),sh=clamp(1+(World.height(wx-4,wz-4)-World.height(wx+4,wz+4))*.045,.65,1.3),at=i=>{let v=GR[i]+(WO[i]-GR[i])*f;v+=(SA[i]-v)*s;v+=(SN[i]-v)*w;return Math.min(255,v*sh)};r=at(0);q=at(1);b=at(2)}
     d[o]=r|0;d[o+1]=q|0;d[o+2]=b|0;d[o+3]=255}lg.putImageData(img,0,0)}
  g.imageSmoothingEnabled=false;g.drawImage(this.land,0,0,642,642);g.imageSmoothingEnabled=true;
  if(!World.flat){g.strokeStyle='#55524d';g.lineWidth=3;g.lineJoin=g.lineCap='round';for(const r of ROADS){g.beginPath();r.forEach(([x,z],i)=>g[i?'lineTo':'moveTo'](P(x),P(z)));g.stroke()}}
  g.fillStyle='#35603f';for(const d of World.deco)if(/^(pine|oak|cactus)/.test(d.k))g.fillRect(P(d.x)-1,P(d.z)-1,2,2);
  for(const[x,z,w,d,tint]of World.feet){g.fillStyle=tint;g.fillRect(P(x),P(z),w*k+1,d*k+1)}
  return this.mapBase=c},
 map(id,full){const c=$(id),g=c.getContext('2d'),n=c.width,me=G.me,s=G.storm,span=full?SIZE*2/MapZoom.z:MapZoom.span(),k=n/span,cx=full?MapZoom.x:me.x,cz=full?MapZoom.y:me.z,X=x=>(x-cx)*k+n/2,Z=z=>(z-cz)*k+n/2;
  g.fillStyle='#2f7390';g.fillRect(0,0,n,n);g.drawImage(this.base(),X(-SIZE),Z(-SIZE),SIZE*2*k,SIZE*2*k);
  if(G.bomb)Bomb.radar(g,X,Z,k,full);if(k>1.3&&!World.flat)MapZoom.detail(g,X,Z,k,n);
  const ring=(x,z,r,color,w)=>{g.strokeStyle=color;g.lineWidth=w;g.beginPath();g.arc(X(x),Z(z),Math.max(0,r*k),0,7);g.stroke()};
  if(s.r<STORM0-10)ring(s.x,s.z,s.r,SAVE.colorblind==='off'?'#a259ff':'#0a84ff',full?5:4);if(s.nr<STORM0-10){g.setLineDash(full?[16,11]:[8,6]);ring(s.nx,s.nz,s.nr,'#fff',full?4:2.5);g.setLineDash([])}
  if(full&&!World.flat){g.textAlign='center';g.font='800 '+Math.round(23+Math.min(5,MapZoom.z*1.5))+'px system-ui';g.lineWidth=6;const used=[];for(const p of POIS){const px=X(p.x),pz=Z(p.z);if(px<-20||px>n+20||pz<0||pz>n+10)continue;const half=g.measureText(p.n).width/2+4,x=clamp(px,half,n-half);let y=pz;for(const[a,b,w]of used)if(Math.abs(y-b)<24&&Math.abs(x-a)<w+half)y=b+(y<b?-25:25);used.push([x,y,half]);g.strokeStyle='#000a';g.strokeText(p.n,x,y);g.fillStyle='#fff';g.fillText(p.n,x,y)}}
  Zip.chart(g,X,Z,full);
  if(!G.run)for(const a of G.actors)if(a.mate&&a.alive&&a.st!=='ship'){g.fillStyle='#5fe07a';g.strokeStyle='#0b1a10';g.lineWidth=2;g.beginPath();g.arc(clamp(X(a.x),6,n-6),clamp(Z(a.z),6,n-6),full?8:6,0,7);g.fill();g.stroke()}
  for(const d of G.drops)if(!d.open){const x=X(d.tx??d.x),y=Z(d.tz??d.z),r=full?9:6;g.fillStyle='#ff8a2a';g.strokeStyle='#111a2e';g.lineWidth=2;g.fillRect(x-r,y-r,r*2,r*2);g.strokeRect(x-r,y-r,r*2,r*2);g.beginPath();g.moveTo(x-r,y);g.lineTo(x+r,y);g.moveTo(x,y-r);g.lineTo(x,y+r);g.stroke()}
  const t=World.trader;if(t){g.fillStyle='#ffc43d';g.strokeStyle='#111a2e';g.lineWidth=2;const x=X(t.x),y=Z(t.z)+(full?20:0),r=full?12:9;g.beginPath();g.moveTo(x,y-r);g.lineTo(x+r,y);g.lineTo(x,y+r);g.lineTo(x-r,y);g.closePath();g.fill();g.stroke()}
  if(me.st==='ship'){const h=G.ship;g.strokeStyle='#fff';g.lineWidth=3;g.setLineDash([10,7]);g.beginPath();g.moveTo(X(-h.dx*SHIP_R),Z(-h.dz*SHIP_R));g.lineTo(X(h.dx*SHIP_R),Z(h.dz*SHIP_R));g.stroke();g.setLineDash([])}
  g.save();g.translate(X(me.x),Z(me.z));g.rotate(-G.yaw);if(full)g.scale(2,2);g.fillStyle='#ffd23d';g.strokeStyle='#111';g.lineWidth=2;g.beginPath();g.moveTo(0,11);g.lineTo(7,-7);g.lineTo(0,-3);g.lineTo(-7,-7);g.closePath();g.fill();g.stroke();g.restore()},
 // The dial is drawn once as a long strip that slides past, which costs one copy instead of eleven texts.
 dialStrip(){if(this.tape)return this.tape;const c=this.tape=document.createElement('canvas');c.width=1224;c.height=30;const g=c.getContext('2d');g.textAlign='center';g.fillStyle='#fff';g.font='800 14px system-ui';for(let i=0;i<=34;i++){const a=(i*15+285)%360,x=i*36,l={0:'N',45:'NE',90:'E',135:'SE',180:'S',225:'SW',270:'W',315:'NW'}[a];if(l)g.fillText(l,x,19);else g.fillRect(x,11,1,7)}return c},
 compass(){const at=Math.round(G.yaw*400);if(at===this.facing)return;this.facing=at;const g=this.dial||(this.dial=$('compass').getContext('2d')),deg=((-G.yaw*180/Math.PI+180)%360+360)%360; // 0 = north (towards -z)
  // Strip position 0 is 285 degrees; the window is 70 degrees either side of straight ahead.
  const from=((deg+5)%360)*2.4;g.clearRect(0,0,360,30);g.drawImage(this.dialStrip(),from,0,336,30,12,0,336,30);g.fillStyle='#ffd23d';g.fillRect(179,22,3,8)},
 hud(dt){const me=G.me,it=held(me),w=spec(me),s=G.storm,creative=G.mode==='creative';
  $('speedo').hidden=!SAVE.speedo;if(SAVE.speedo)$('speedo').textContent=Math.hypot(me.vx,me.vz).toFixed(1)+' m/s';
  this.toastT-=dt;if(this.toastT<=0)$('toast').textContent='';
  this.pulse(dt);Storm.vignette(dt);Party.hud();Quests.tick(dt);
  this.hurtT-=dt;$('hurt').style.opacity=Math.max(0,this.hurtT)*(SAVE.lowFlash?.3:1);const by=this.hurtFrom,show=by&&this.hurtT>0;$('arrow').style.display=show?'block':'none';
  if(show)$('arrow').style.transform='rotate('+((G.yaw-Math.atan2(by.x-me.x,by.z-me.z))*180/Math.PI)+'deg)';
  for(const b of this.blips){b.t-=dt;if(b.t<=0)b.e.remove?.()}this.blips=this.blips.filter(b=>b.t>0);
  for(const f of this.feedList)f.life-=dt;if(this.feedList.length&&this.feedList[0].life<=0){this.feedList.shift();this.drawFeed()}
  const gun=w&&w.spread!==undefined,spread=gun?coneOf(me,w,G.aim)+(G.bomb?Bomb.far({x:me.x,y:me.y+eye(me),z:me.z},dirOf(G.yaw,G.pitch),w,G.aim):0):.008;
  // by default: quadrants for shotguns and a tiny cross for the rest. Snipers except the bolt action get none.
  const cross=$('cross'),cls=gun?classOf(it.id):'',bare=cls==='sniper'&&it.id!=='sniper';Cross.draw(cross,cls==='shotgun',spread,gun?w.spread:.008);
  const scoped=Scope.on(me);$('scope').hidden=!scoped;Zoom.show(scoped);cross.style.display=scoped||bare?'none':'';
  // reload and healing progress
  const rv=me.revive,total=rv?Revive.TIME:me.reload?w.reload*RARITY[it.r].rel:me.use?w.time:0,left=rv?rv.left:me.reload||me.use;$('progress').hidden=!total;if(total){$('pfill').style.width=clamp(100-left/total*100,0,100)+'%';$('plabel').textContent=(rv?'Reviving '+rv.t.name+' ':me.reload?'Reloading ':'Using ')+left.toFixed(1)+'s'}
  this.acc+=dt;if(this.acc<.08)return;this.acc=0;
  $('hpbar').style.width=me.hp+'%';$('shbar').style.width=me.sh+'%';$('osbar').style.width=me.os*2+'%';$('osrow').hidden=!G.rules.overshield;$('stam').style.width=me.stamina+'%';$('hpn').textContent=Math.ceil(me.hp);$('shn').textContent=Math.ceil(me.sh)+(me.helmet?' + helmet':'');$('osn').textContent=Math.ceil(me.os);
  $('ammo').textContent=G.piece?'Placing '+G.piece+' ('+MATS[buildMat(me)].n.toLowerCase()+')':w&&w.mag?it.clip+' / '+(G.rules.infinite?'∞':me.ammo[w.ammo]):it&&it.n?'x'+it.n:'';
  $('stats').textContent=G.run?'':(creative?'Creative':(G.squad>1?'Teams '+(Teams.left()+([me,...Party.mates()].some(a=>a.alive)?1:0))+' · ':'')+'Alive '+G.actors.filter(a=>a.alive).length+' · KOs '+me.kos)+(G.rules.build?' · '+MATS[buildMat(me)].n+' '+(G.rules.infinite?'∞':matCount(me,me.mat)):'');
  if(G.rules.build&&$('matb').textContent!==MATS[me.mat].n)$('matb').textContent=MATS[me.mat].n;
  const out=!creative&&s.r<STORM0-10&&Math.hypot(me.x-s.x,me.z-s.z)>s.r,toSafe=Math.hypot(me.x-s.nx,me.z-s.nz)-s.nr;
  $('timer').textContent=creative||G.run?'':G.phase==='lobby'?Spawn.timer():s.t>1e8?'Final circle':(s.shrinking?'Storm closing ':'Storm in ')+Math.floor(Math.max(0,s.t)/60)+':'+String(Math.ceil(Math.max(0,s.t))%60).padStart(2,'0');
  const safe=$('safe');safe.hidden=creative||G.phase!=='play'||!(toSafe>0&&s.nr<STORM0-10)||!!me.st;if(!safe.hidden){$('safearrow').style.transform='rotate('+((G.yaw-Math.atan2(s.nx-me.x,s.nz-me.z))*180/Math.PI)+'deg)';$('safedist').textContent=(out?'IN STORM · ':'Safe zone ')+Math.ceil(toSafe)+'m'}
  if(PC.on&&me.st==='ship'&&G.ship.d>50){$('toast').textContent='Press '+keyName(SAVE.keys.jump).toUpperCase()+' to drop'}
  const key=JSON.stringify(me.slots.map(s=>s&&[s.id,s.r,s.n]))+me.sel+SAVE.colorblind;if(key!==this.hotKey){this.hotKey=key;[...$('hotbar').children].forEach((b,i)=>{const slot=me.slots[i];this.slotContent(b,slot);b.style.borderBottomColor=slot&&i&&!slot.n?RARITY[slot.r].c:'transparent';b.setAttribute('aria-pressed',me.sel===i)})}
  const u=SAVE.prompts||G.car?Match.usable():null,btn=$('usebtn');btn.hidden=!u;if(u){Glyphs.face('useicon',u.icon);const say=(PC.on?'['+keyName(SAVE.keys.use).toUpperCase()+'] ':'')+(u.hold?'Hold to swap: ':'')+u.label;if($('uselabel').textContent!==say)$('uselabel').textContent=say;btn.style.borderColor=u.color||'#ffc43d'}
  Glyphs.face('jump',me.st==='ship'?'drop':G.rules.fly?'up':'jump');Glyphs.face('crouch',G.rules.fly?'down':App.crouchOn?'stand':'crouch');$('sprintb').classList.toggle('sel',App.autoRun);$('sprintb').hidden=!!G.bomb;$('crouch').classList.toggle('sel',App.crouchOn);$('aim').classList.toggle('sel',!!G.aim);$('aim').hidden=!!G.bomb&&!w?.scope&&!w?.thrown;
  for(const id of['wallb','rampb','floorb','editb','matb'])$(id).hidden=!G.rules.build;$('toolsbtn').hidden=!creative;
  $('buildb').hidden=!G.rules.build&&!G.bomb;Glyphs.face('buildb',G.bomb?'inspect':'build');this.compact();
  for(const t of['wall','ramp','floor'])$(t+'b').classList.toggle('sel',G.piece===t);
  Builds.tick();this.compass();this.map('mini');if(!$('bigmap').hidden)this.map('full',true);
  const inside=!me.st&&World.ray(me.x,me.y+eye(me),me.z,0,1,0,9).box,amb=SAVE.ambience/100;
  Sound.ambient((me.st?.length?(me.st==='ship'?.12:.3):inside?.012:.06)*amb,(out?.16:s.r<STORM0-10?.12/(1+Math.abs(s.r-Math.hypot(me.x-s.x,me.z-s.z))/15):0)*amb*(inside?.45:1)+(Spawn.on?Spawn.roar():0),inside)},
 // ---- sheets ----
 // The devlog fills itself in: every entry comes from comparing two versions of the code.
 devlog(){const el=(t,x,c)=>this.el(t,x,c||''),s=DEVLOG.stats,list=DEVLOG.list,out=[],top=el('div','','stats six');for(const[n,v]of[['Lines of code',s.lines.toLocaleString()],['Files',s.files],['Updates',Math.max(...list.map(e=>e.v))]]){const d=el('div','');d.append(el('b',String(v)),el('span',n));top.append(d)}
  out.push(top,el('p','Written automatically from the code changes in each update. Anything before update 54 comes from the old notes.','note'));const row=(box,n,a)=>{if(a?.length){const p=el('p','','dl');p.append(el('b',n),document.createTextNode(' '+a.join(', ')));box.append(p)}};
  for(const e of list.slice(0,this.devmore?999:8)){const box=el('div','','update dev'),h=el('b',(Version.of[e.v]||'0.0.'+e.v)+' · '+e.t);box.append(h);
   if(e.add!==undefined){const m=el('p','','meta');if(e.d)m.append(el('span',new Date(e.d+'T12:00').toLocaleDateString([],{day:'numeric',month:'short',year:'numeric'})));m.append(el('span','+'+e.add+' lines','plus'),el('span','−'+e.rem+' lines','minus'),el('span',(e.kb<0?'−':'+')+Math.abs(e.kb)+' KB'));box.append(m)}
   row(box,'New:',e.new);row(box,'Changed:',e.ch);for(const n of e.n)box.append(el('p','• '+n));out.push(box)}
  if(!this.devmore&&list.length>8){const b=el('button','Show older updates');b.onclick=()=>{Sound.click();const y=$('page').scrollTop;this.devmore=true;this.page('Updates');$('page').scrollTop=y};out.push(b)}return out},
 sheet(title,nodes){const page=$('page');page.classList.toggle('wide',title==='Settings');const top=page.hidden||$('ptitle').textContent!==title;$('ptitle').textContent=title;$('body').replaceChildren(...nodes);page.hidden=false;if(top)page.scrollTop=0},
 // Tidy layout: build buttons take the place of aim and reload while you build, and rarely used buttons sit behind the dots.
 compact(){const c=$('arena').classList,e=!!App.editing;c.toggle('compact',!!SAVE.compact&&!PC.on);c.toggle('building',e?!!App.editBuild:!!G.piece);c.toggle('more',e||!!App.more);$('buildb').classList.toggle('on',!!G.piece);$('moreb').classList.toggle('on',!!App.more)},
 bag(sel){const me=G.me;sel=sel??me.sel;const grid=this.el('div','','slots'),rows=[grid];
  me.slots.forEach((it,i)=>{const b=this.el('button','','slot');b.dataset.i=i;b.setAttribute('aria-pressed',sel===i);b.setAttribute('aria-label','Slot '+(i+1));this.slotContent(b,it);if(it&&i&&!it.n)b.style.borderBottomColor=RARITY[it.r].c;
   // drag one slot onto another to swap them; a tap just selects
   b.onpointerdown=e=>{this.drag=i;b.releasePointerCapture?.(e.pointerId)};b.onpointerup=()=>{const from=this.drag;this.drag=null;if(from!=null&&from!==i&&from&&i){[me.slots[from],me.slots[i]]=[me.slots[i],me.slots[from]];if(me.sel===from)me.sel=i;else if(me.sel===i)me.sel=from;this.bag(i)}else this.bag(i)};grid.append(b)});
  const it=me.slots[sel];if(it){const w=WEAPONS[it.id]||HEALS[it.id];const info=this.el('b',(sel&&!it.n?RARITY[it.r].n+' ':'')+w.n+(it.n?' x'+it.n:w.mag?' · '+it.clip+'/'+me.ammo[w.ammo]:''));if(sel&&!it.n)info.style.color=RARITY[it.r].c;rows.push(info);
   const acts=this.el('div','','row'),b=(t,fn)=>{const x=this.el('button',t);x.onclick=fn;acts.append(x)};b('Equip',()=>{equip(me,sel);App.close()});if(sel)b('Drop',()=>{dropSlot(me,sel);this.bag(0)});rows.push(acts)}
  rows.push(this.el('p','Ammo: '+Object.entries(me.ammo).map(([k,v])=>AMMO[k]+' '+v).join(' · ')+(G.rules.build?Object.keys(MATS).map(k=>' · '+MATS[k].n+' '+matCount(me,k)).join(''):'')),this.el('p','Drag one slot onto another to swap them.','note'));
  $('items').replaceChildren(...rows);$('bag').hidden=false},
 page(name){const out=[];
  if(name==='Updates'){SAVE.seenUpdate=UPDATES[0][0];store();this.lobby();const tabs=this.el('div','','seg acctabs');for(const t of['What’s new','Devlog']){const b=this.el('button',t);b.setAttribute('aria-pressed',(t==='Devlog')===!!this.dev);b.onclick=()=>{Sound.click();this.dev=t==='Devlog';this.page('Updates')};tabs.append(b)}out.push(tabs);if(this.dev)out.push(...this.devlog());else{out.push(this.el('p','You are playing version '+Version.now,'note'));let small=[];for(const[v,title,list]of UPDATES){const k=Version.size(v),n=Version.of[v];if(k==='small'){for(const t of list)small.push(n+'  '+t);continue}const box=this.el('div','','update '+k);box.append(this.el('b',n+' · '+title));for(const line of list)box.append(this.el('p','• '+line));if(small.length){box.append(this.el('i','Small fixes since'));for(const t of small)box.append(this.el('p',t,'fix'));small=[]}out.push(box)}}}
  else if(name==='Career'){const g=this.el('div','','stats');for(const[t,v]of[['Matches',SAVE.played],['Wins',SAVE.wins],['KOs',SAVE.kos],['Best place',SAVE.best?'#'+SAVE.best:'—']]){const c=this.el('div');c.append(this.el('b',String(v)),this.el('span',t));g.append(c)}out.push(g,this.el('b','Recent matches'));
   if(!SAVE.history.length)out.push(this.el('p','Your finished matches will show up here.'));for(const h of SAVE.history)out.push(this.el('p',(MODES[h.mode]||MODES.br)[0]+(h.team>1?' '+Teams.NAMES[h.team]:'')+' · #'+h.place+' · '+h.kos+' KOs · '+Math.floor(h.time/60)+'m '+h.time%60+'s · '+new Date(h.date).toLocaleDateString()))}
  else if(PC.on){const n=a=>keyName(SAVE.keys[a]).toUpperCase();for(const[h,t]of[['Get in','Pick a mode and press Play. In a match, ride the plane until the ramp opens, press '+n('jump')+' and steer.'],['Move',n('forward')+' '+n('left')+' '+n('back')+' '+n('right')+' to move, '+n('sprint')+' to sprint, '+n('jump')+' to jump, '+n('crouch')+' to crouch or slide. Move the mouse to look. Hold jump to keep hopping without losing speed; hold left or right and turn the same way in the air to gain more. You can surf down steep slopes. Ziplines are the white lines on the map.'],['Fight','Left click to fire, hold right click to aim, '+n('reload')+' to reload. 1-6 or the scroll wheel switches items.'],['Build',n('wall')+' wall, '+n('ramp')+' ramp, '+n('floor')+' floor, then left click to place. Right click puts it away. '+n('edit')+' changes the piece you look at. Builds need support: break the bottom and everything above breaks too.'],['Loot',n('use')+' opens chests and takes items (hold to swap). Ammo and materials come to you. '+n('last')+' goes back to your last item, '+n('drop')+' drops it, '+n('ping')+' marks what you look at. '+n('bag')+' or Tab opens your inventory, '+n('map')+' the map.'],['Vesna','The trader in Dobra Voda, marked with a gold diamond on the map. Every elimination in your last match is one token to spend with her.'],['Creative',n('creative')+' opens the tools: fly, spawn, place objects and save maps.'],['Pause','Esc. Keys can be changed in Settings, under Mouse & keys.']])out.push(this.el('b',h),this.el('p',t))}
  else for(const[h,t]of[['Get in','Pick a mode and press Play. In a match, ride the plane until the ramp opens, tap the parachute and steer.'],['Move','Left thumb moves; push far to sprint. Drag on the right to look. Crouch while sprinting to slide. Jump at ledges to climb; sprint into low cover to vault. Hold jump to keep hopping without losing speed; push sideways and turn the same way in the air to gain more. You can surf down slopes steeper than 45 degrees. Ziplines are the white lines on the map: jump to let go.'],['Fight','Hold FIRE, AIM to zoom, RELOAD. With aim assist and auto shoot on, keeping a rival under the crosshair fires for you.'],['Build','Tap the hammer, pick wall, ramp or floor, then FIRE to place it. Tap the hammer again to go back to your gun. The pencil changes the piece you look at. Builds need support: break the bottom and everything above breaks too.'],['Loot','Press the yellow prompt to open chests or take a gun. Ammo and materials come to you. In the bar, hold an item to drop it or drag it to another slot. The pin marks what you look at, and so does a tap on the big map.'],['Vesna','The trader in Dobra Voda, marked with a gold diamond on the map. Every elimination in your last match is one token to spend with her.'],['Zero Build','No building or harvesting. Your overshield refills after 5 seconds without damage.'],['Creative','Open TOOLS to fly, spawn things, place objects and save maps.'],['Keyboard',Object.entries(SAVE.keys).map(([a,k])=>a+' '+keyName(k)).join(' · ')+' · 1-6 slots · Esc pause. Click the view to capture the mouse; right click aims.']])out.push(this.el('b',h),this.el('p',t));
  this.sheet(name,out)},
 results(place){const me=G.me,game=G;$('rtitle').textContent=place===1?'Victory!':'Defeat';$('rtitle').className=place===1?'win':'';$('rmsg').textContent=MODES[G.mode][0]+(G.squad>1?' '+Teams.name(G.squad):'')+' · place #'+place+' of '+Teams.field()+(G.squad>1?' teams':'')+' · '+me.kos+' KOs'+(G.earned?' · +'+G.earned+' coins':'')+(me.kos?' · ◆ '+me.kos+(me.kos>1?' tokens':' token')+' for Vesna next match':'')+(G.xp?' · +'+G.xp+' XP':'')+(place===1&&SAVE.wins===OUTFITS.champion.wins?' · Champion outfit unlocked!':'');
  const show=()=>{if(G!==game||!App.running)return;App.finish();$('results').hidden=false};
  // A winner gets a moment to celebrate before the result screen.
  if(place===1&&me.alive&&!me.st&&!G.car){Emotes.play(SAVE.emote);this.toast('Victory!');setTimeout(show,3500)}else show()},
 spectate(){App.release();for(const i of['bag','bigmap'])$(i).hidden=true;$('spectate').hidden=false;$('arena').classList.add('spectating');this.toast('You placed #'+G.place+(G.me.kos?' · ◆ '+G.me.kos+' for Vesna next match':''));document.exitPointerLock?.()}};
