'use strict';
// Tabbed settings, built from a table so every control reads and writes SAVE.
const pct=(k,label,min,max)=>['range',k,label,min,max,5,'%'];
const TABS={
 Video:[['head','Display'],['choice','res','Render resolution',[['Auto',0],['720p',720],['900p',900],['1080p',1080],['1440p',1440]]],pct('renderScale','Resolution scale',50,130),
  ['choice','fps','Frame rate limit',[['30',30],['60',60],['90',90],['120',120],['144',144],['Unlimited',0]]],['toggle','showFps','Show frame rate'],['toggle','speedo','Show running speed'],['toggle','autoHop','Hold jump to keep hopping'],['note','V-Sync is handled by your browser, which always matches frames to the screen, so there is no switch for it.'],['fullscreen'],
  ['head','Graphics'],['choice','quality','Quality preset',[['Low','low'],['Medium','medium'],['High','high']]],['toggle','perf','Performance mode'],['note','No shadows and a short view distance. The art style stays the same.'],['toggle','autoRes','Automatic resolution'],['note','Draws a slightly smaller picture when the game gets slow, and goes back up when it runs well.'],['toggle','potato','Potato graphics'],['note','For very weak phones: low resolution, flat colours, no grass and very simple models.'],pct('viewDist','View distance',50,150),['choice','shadows','Shadows',[['Preset','auto'],['Off','off'],['Low',1024],['High',2048]]],
  ['toggle','textures','Textures'],['toggle','effects','Impact effects'],['choice','weather','Snowfall',[['Off',0],['Light',50],['Full',100]]],['toggle','aa','Anti-aliasing (after reopening)'],
  ['head','Picture'],pct('brightness','Brightness',60,150),pct('contrast','Contrast',70,140),['range','fov3','Field of view, third person',30,80,5,'°'],['range','fov','Field of view, first person',55,100,5,'°'],['choice','view','Camera',[['Third person','third'],['First person','first']]],
  ['head','Weapon position (first person)'],['range','vmX','Left or right',-10,10,1,''],['range','vmY','Down or up',-10,10,1,''],['range','vmZ','Closer or further',-8,12,1,''],['reset','Reset weapon position','vm']],
 Save:[['save']],
 Game:[['head','Device'],['choice','device','Playing on',[['PC','pc'],['Mobile','mobile']]],['head','Controls'],['choice','toggleSprint','Sprint key',[['Hold',false],['Toggle',true]]],['choice','toggleCrouch','Crouch key',[['Hold',false],['Toggle',true]]],['choice','holdAim','Aim',[['Toggle',false],['Hold',true]]],['range','zoom','Scope zoom',1.5,5,.5,'x'],['note','You can also change it while you look through the scope: mouse wheel on PC, the + and − buttons on a phone.'],
  ['toggle','assist','Aim assist'],['toggle','auto','Auto shoot (needs aim assist)'],
  ['head','Opponents'],['choice','bots','How good bots are',[['Easy','easy'],['Normal','normal'],['Hard','hard']]],['note','Changes how fast they react, how well they aim and how much they build. Takes effect in the next match.'],['head','Items and building'],['toggle','magnet','Pull ammo, wood and healing items towards you'],['toggle','autoPickup','Auto-pickup weapons into empty slots'],['toggle','quickDrop','Hold an item in the bar to drop it'],['toggle','holdSwap','Hold to swap weapons'],['toggle','sortItems','Keep consumables on the right'],['toggle','resetPiece','Building always opens on the wall'],['pref']],
 HUD:[pct('hud','HUD text scale',80,140),['toggle','showBar','Inventory bar'],['toggle','showMap','Minimap'],['toggle','showCompass','Compass'],['toggle','showFeed','Elimination feed'],['toggle','prompts','Pickup and chest prompts'],['toggle','hitMarkers','Hit markers'],['toggle','dmgNumbers','Damage numbers']],
 Crosshair:[['custom',(p,el)=>Cross.preview(p,el)],
  ['choice','crossMode','Movement',[['Default','default'],['Static','static'],['Dynamic','dynamic']]],['note','Dynamic opens up as your shots spread. Static never moves. Default moves only the shotgun ring.'],
  ['choice','crossShape','Shape',[['By weapon','auto'],['Cross','cross'],['T','t'],['Circle','circle'],['Dot','dot']]],['note','By weapon: a quarter ring for shotguns, a cross for the rest. Heavy and marksman snipers never show one.'],
  ['range','crossLen','Size',2,20,1,'px'],['range','crossGap','Gap',0,20,1,'px'],['range','crossThick','Thickness',1,6,1,'px'],['range','crossAlpha','Opacity',20,100,5,'%'],['toggle','crossDot','Centre dot'],['toggle','crossEdge','Black outline'],
  ['choice','crossColor','Color',[['White','#ffffff'],['Green','#5dff6a'],['Pink','#ff5cc8'],['Yellow','#ffe23d'],['Cyan','#43e6d8'],['Red','#ff4d4d']]],['custom',(p,el,page)=>Cross.colour(p,el,page)],
  ['custom',(p,el,page)=>Cross.share(p,el,page)],['reset','Reset crosshair','cross']],
 'Mouse & keys':[['head','Sensitivity'],pct('sensX','Look, sideways',20,250),pct('sensY','Look, up and down',20,250),pct('sensAds','Aiming',20,150),pct('sensScope','Scope',10,100),pct('sensBuild','Building',20,250),
  ['keys','Combat and movement',['forward','back','left','right','jump','crouch','sprint','pickaxe','fire','aim','reload','use','last','drop','ping','inspect','bag','map','view']],['keys','Building and creative',['wall','ramp','floor','edit','mat','creative','catalog','emote']],['reset','Restore default keys','keys']],
 Touch:[['button','Edit HUD layout',()=>App.editLayout()],['toggle','compact','Tidy buttons (off shows every button at once)'],pct('touch','All button size',70,130),pct('opacity','All button opacity',30,100),pct('joySize','Joystick size',60,150),['toggle','joyFixed','Fixed joystick (move it in the layout editor)'],
  pct('assistStrength','Aim assist strength',20,100),['reset','Reset touch layout','layout'],['note','Gyroscope aiming is not available: this page is not allowed to read motion sensors.']],
 Audio:[pct('volume','Master',0,100),pct('music','Lobby music',0,100),pct('sfx','Effects',0,100),pct('steps','Footsteps',0,100),pct('ambience','Wind and storm',0,100),pct('uiVol','Interface',0,100),['toggle','soundViz','Show sounds as markers on screen'],['toggle','muteBlur','Mute when the game is not focused']],
 Accessibility:[['choice','colorblind','Colorblind colors',[['Off','off'],['Blue and orange','safe']]],pct('textSize','Menu text size',85,130),['toggle','lowShake','Reduced screen shake'],['toggle','lowFlash','Reduced flashing']]};
const keyName=k=>k===' '?'space':k;
const Settings={tab:'Video',
 changed(k){store();if(k==='device')PC.apply();App.apply(k)},
 open(tab){this.tab=tab||this.tab;const out=[],el=(t,x,c)=>UI.el(t,x,c);
  const tabs=el('div','','tabs');for(const n in TABS){if(PC.on&&n==='Touch')continue;const b=el('button',n);b.setAttribute('aria-pressed',n===this.tab);b.onclick=()=>this.open(n);tabs.append(b)}out.push(tabs);
  const panel=el('div','','panel');out.push(panel);
  const line=(label,...items)=>{const d=el('div','','set'),c=el('div','','ctl');c.append(...items);d.append(el('span',label,'lab'),c);panel.append(d);return d};
  const press=(label,on,fn)=>{const b=el('button',label);if(on!==undefined)b.setAttribute('aria-pressed',on);b.onclick=fn;return b};
  for(const s of TABS[this.tab]){const[type,key,label]=s;
   if(PC.on&&(key==='assist'||key==='auto'))continue;
   if(type==='toggle')line(label,press(SAVE[key]?'On':'Off',SAVE[key],()=>{SAVE[key]=!SAVE[key];this.changed(key);this.open()}));
   else if(type==='choice'){const g=el('div','','row');for(const[t,v]of s[3])g.append(press(t,SAVE[key]===v,()=>{SAVE[key]=v;this.changed(key);this.open()}));line(label,g)}
   else if(type==='range'){const i=el('input'),o=el('b',SAVE[key]+s[6]);i.type='range';i.min=s[3];i.max=s[4];i.step=s[5];i.value=SAVE[key];i.setAttribute('aria-label',label);i.oninput=()=>{SAVE[key]=+i.value;o.textContent=i.value+s[6]};i.onchange=()=>this.changed(key);line(label,i,o)}
   else if(type==='save')Saver.page(panel,el);
   else if(type==='custom')key(panel,el,this);
   else if(type==='head')panel.append(el('h3',key));
   else if(type==='note')panel.append(el('p',key,'note'));
   else if(type==='button')panel.append(press(key,undefined,label));
   else if(type==='fullscreen')panel.append(press(document.body.classList.contains('full')?'Exit fullscreen':'Fullscreen',undefined,()=>{App.fullscreen();this.open()}));
   else if(type==='reset')panel.append(press(key,undefined,()=>{if(label==='keys')SAVE.keys={...DEFAULT_KEYS};else if(label==='vm'){for(const k of['vmX','vmY','vmZ'])SAVE[k]=0}else if(label==='cross'){for(const k in DEFAULTS)if(k.startsWith('cross'))SAVE[k]=DEFAULTS[k]}else{for(const k of['layout','btn','touch','opacity','joySize','joyFixed'])SAVE[k]=JSON.parse(JSON.stringify(DEFAULTS[k]))}this.changed(label);this.open()}));
   else if(type==='keys'){panel.append(el('b',key));const g=el('div','','row');for(const act of label){const b=press(({last:'last item',drop:'drop item',ping:'mark',inspect:'inspect weapon (Bomb Defusal)'}[act]||act)+': '+keyName(SAVE.keys[act]),undefined,()=>{App.rebind=act;b.textContent=act+': press a key (Esc cancels)'});g.append(b)}panel.append(g)}
   else if(type==='pref')for(let n=0;n<5;n++){const sel=el('select');sel.setAttribute('aria-label','Preferred item for slot '+(n+2));for(const[v,t]of[['','Any'],...['rifle','shotgun','smg','sniper','pistol','launcher'].map(i=>[i,WEAPONS[i].n]),...Object.entries(HEALS).map(([i,h])=>[i,h.n])]){const o=el('option',t);o.value=v;sel.append(o)}sel.value=SAVE.pref[n];sel.onchange=()=>{SAVE.pref[n]=sel.value;this.changed('pref')};line('Preferred item, slot '+(n+2),sel)}}
  UI.sheet('Settings',out)}};
