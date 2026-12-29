'use strict';
// The film, scene by scene, cut to 120 beats a minute: a beat is half a second. draw(t) paints any moment by itself.
let CODE=[],FILES=[],NAMES=[];
const SKIN=['ranger','denimghost','specops','champion','frostfox','sheriff','nightglow','starscout','ironknight','shaggy','sloperacer','lynx','emberlord','timberjack','frostsage','penguin','streetrunner','spraycan','whiteout','breacher','dunewalker','neonmedic','nobody','smog','willow'];
const skin=(n,t)=>frame('skins',n+cl(t,0,.983)),pickPic=(n,t=.98)=>frame('picks',n+cl(t,0,.983));
const PICKN=['Standard Issue','Deep Anchor','Icebreaker','Power Chord','Magma Maul','Emergency Exit','Groundbreaker','Overtime','Voltage','Permafrost','Wrong Way','Nightshift','Demolition Unit','Breach Bar','Livewire','Victory Reaper'],PICKC=['#8a5a34','#1f5b63','#4aa8e8','#c8274a','#ff7a2a','#d8352b','#6b7340','#d2452e','#ffc02e','#7db7de','#e23b32','#5b2bb8','#f5b81e','#4c5566','#1aa6c9','#e2a320'];

// ---- 0: a prompt ----
const LINE='build me a battle royale that runs in a browser';
const sPrompt=t=>{fill('#0f0a24');spot(960,620,1100,'#34208066','#0f0a2400');const cw=32.4,x0=230,y=600,typed=floor(cl((t-1.25)/2.75)*LINE.length),hit=t>=5;
 save(()=>{if(hit){const k=pulse(t,5,.5);g.translate((rnd(floor(t*60))-.5)*22*k,(rnd(floor(t*60)+9)-.5)*22*k)}
  mono('>',x0-64,y,54,CLAY);mono(LINE.slice(0,typed),x0,y,54,hit?GOLD:'#fff');if(floor(t*2.4)%2===0||t>1.25&&t<4)fill(CLAY,x0+typed*cw+6,y-44,26,54);
  // the Enter key slides up and waits
  const ky=lerp(1300,800,at(t,3.7,.5,'back')),press=hit?at(t,5,.06)*(1-at(t,5.12,.2))*26:0;save(()=>{g.translate(960,ky);round(-190,0,380,150,26,'#2a1b63');round(-190,press-34,380,150,26,'#5a3cc4');round(-168,press-24,336,118,20,hit?GOLD:'#7b5be6');words('Enter',-60,press+53,52,hit?INK:'#fff',{align:'center'});g.strokeStyle=hit?INK:'#fff';g.lineWidth=9;g.lineCap=g.lineJoin='round';g.beginPath();g.moveTo(116,press+12);g.lineTo(116,press+42);g.lineTo(48,press+42);g.moveTo(68,press+24);g.lineTo(48,press+42);g.lineTo(68,press+60);g.stroke()});
  // Clawd falls in, runs along the letters as they appear, then jumps on the key
  const u=11,top=y-52;let x=x0+40,yy=top,o={blink:blinks(t+.2)};
  if(t<.95){const k=cl((t-.35)/.4);yy=lerp(-260,top,k*k);const q=t>.75?Math.exp(-14*(t-.75))*cos((t-.75)*30)*.45:-.18;Object.assign(o,{squash:q,armL:1.2*(1-at(t,.75,.15)),armR:1.2*(1-at(t,.75,.15))})}
  else if(t<4.1){x=x0+40+max(0,typed-1.5)*cw*cl((t-1.25)*2);const run=t>1.35&&t<4;Object.assign(o,{walk:t*32,go:run?1:0,lean:run?.12:0,look:t<1.25?sin(t*8)*.9:.7,armL:run?sin(t*32)*.5:0,armR:run?-sin(t*32)*.5:0})}
  else if(t<4.45){x=x0+40+(LINE.length-1.5)*cw;Object.assign(o,{squash:at(t,4.1,.3)*.34,look:-1.2,lookY:.6})}
  else{const k=cl((t-4.45)/.55),xa=x0+40+(LINE.length-1.5)*cw;x=lerp(xa,960,k);yy=lerp(top,ky-34,k)-sin(k*Math.PI)*330;if(hit){yy=ky-34+press;o.squash=Math.exp(-9*(t-5))*.5;o.mood='happy'}else Object.assign(o,{rot:-k*TAU,armL:1.3,armR:1.3,shadow:0})}
  if(t>.3)clawd(x,yy,u,o);shock(960,830,t,5,GOLD,1100,80);bits(960,810,t,5,26,[GOLD,CLAY,'#fff',VIO],3)})};

// ---- 1: the code, very fast ----
const KEY=/^(const|let|return|function|if|else|for|of|in|new|while|this|true|false|null|continue|break|typeof|async|await|try|catch)$/;
const tokens=s=>{const out=[];let x=0;for(const m of s.matchAll(/(\/\/.*$)|('[^']*'?|`[^`]*`?)|(\b\d[\d.]*\b|#\w+)|([A-Za-z_$][\w$]*)|(\s+)|([^\sA-Za-z_$'`\d]+)/g)){const w=m[0];if(!m[5])out.push([w,x,m[1]?'#8d80c9':m[2]?'#ffd27a':m[3]?'#ff9d7a':m[4]?KEY.test(w)?'#b79bff':'#e9e4ff':'#8f86c4']);x+=w.length}return out};
const K_=7.2,T_=7,lineAt=t=>7580*(Math.exp(K_*cl(t/T_))-1)/(Math.exp(K_)-1);
const sCode=t=>{const v=t/T_,rush=cl((t-3)/4),shake=rush*rush*9,n=lineAt(t),fly=cl((t-7)/1);fill('#140d30');
 save(()=>{g.translate((rnd(floor(t*60))-.5)*shake,(rnd(floor(t*60)+5)-.5)*shake);
  if(fly>0){g.translate(1000,540);const z=1+E.in(fly)*9;g.scale(z,z);g.rotate(fly*fly*.5);g.translate(-1000,-540)}
  const lh=38,first=floor(n),off=(n-first)*lh,speed=(lineAt(t+1/60)-n)*lh;g.font='500 25px "JetBrains Mono"';g.textBaseline='alphabetic';g.textAlign='left';
  const smear=speed>46?cl(speed/900,.12,1):0;
  if(speed<300)for(let i=-1;i<30;i++){const L=CODE[(first+i+CODE.length)%CODE.length];if(!L)continue;const y=i*lh-off+30;g.globalAlpha=1-smear*.4;g.fillStyle='#4a3f86';g.fillText(String(first+i+1).padStart(4),36,y);for(const[w,x,c]of L){g.fillStyle=c;g.fillText(w,130+x*15,y)}}
  // too fast to read: every line becomes a streak of its own colours
  if(speed>=46){const a=cl((speed-46)/260);for(let i=0;i<150;i++){const L=CODE[floor(rnd(i+floor(t*30)*31)*CODE.length)];if(!L?.length)continue;const q=L[floor(rnd(i*5)*L.length)],len=60+speed*.55*rnd(i+3),y=((rnd(i*9)*1500+t*-9000*(.4+rnd(i)))%1500+1500)%1500-220;g.globalAlpha=a*(.16+.5*rnd(i*2));fill(q[2],(rnd(i*13)*W+q[1]*15)%W,y,3+rnd(i)*(8+rush*10),len)}}g.globalAlpha=1;
  // the tab with the file's name
  fill('#0d0823',0,0,W,64);const f=FILES.filter(([,a])=>a<=n+2).pop()||FILES[0];round(28,12,440,60,14,'#2a1b63');mono(f[0],56,50,27,'#fff')});
 // the scroll wheel he runs on
 const wx=1560,wy=1130,R=430,turn=n*.55,jolt=rush*sin(t*70)*4;
 if(t<7.05){save(()=>{g.translate(wx,wy+jolt);disc(0,0,R+26,INK);disc(0,0,R,'#4b2fb0');disc(0,0,R-46,'#2a1b63');const q=min(speedOf(t)*.004,.13);for(let k=0;k<3;k++){g.globalAlpha=k?.35:1;for(let i=0;i<30;i++){const a=i/30*TAU-turn%(TAU/30)-k*q;save(()=>{g.rotate(a);round(-12,-R-14,24,62,10,i%5?'#7b5be6':GOLD)})}}g.globalAlpha=1;disc(0,0,120,GOLD);disc(0,0,70,INK)});
  const slip=at(t,6.45,.55,'in');clawd(wx-20-slip*520,wy-R-12+jolt-slip*430,19,{walk:t*(14+rush*46),go:t>.25?.5+rush*.9:0,lean:.05+rush*.32-slip*.6,armL:sin(t*(20+rush*50))*(.4+rush*.7),armR:-sin(t*(20+rush*50))*(.4+rush*.7),rot:-slip*9,mood:slip>0?'dizzy':rush>.75?'':'',look:-.7-rush*.6,squash:sin(t*40)*.03*rush,shadow:0,blink:blinks(t+1.2)});if(rush>.25&&!slip)drops(wx-120,wy-R-170,19,t,3)}
 // how far through
 if(t>1.2&&t<7.3){const k=at(t,1.2,.4,'back'),b=1+beat(t)*.03;title(floor(n+1).toLocaleString('en'),90,H-178+(1-k)*400,190*1,{align:'l',look:'g',scale:b});tag('lines of game code, 84 files',96,H-150+(1-k)*400,44,t,1.5)}
 flash(t,7.62,.5,'#fff');if(t>7.4){g.globalAlpha=at(t,7.4,.22);fill('#fff');g.globalAlpha=1}};
const speedOf=t=>(lineAt(t+1/60)-lineAt(t))*38;

// ---- 2: the name ---- letters of the real logo set in one line
const inline=i=>Logo.L[i].cx-161,NITE=.622;
const sName=t=>{fill('#5a2bd0');save(()=>rays(960,540,18,t*.12,'#6a39e4'));spot(960,540,1200,'#8f5cff55','#5a2bd000');
 const push=at(t,3.95,.55,'io'),z=lerp(.98,.8,push),LX=lerp(330,112,push),LY=lerp(330,500,push);
 // NITE waits after FORT and lands after CLAUDE
 const nx=[1090,1262,1400,1590],lx=i=>112+(1346-20+(Logo.L[6+i].cx-155)*NITE)*.8;
 const cr=t>3.25?pulse(t,3.25,.35):0;save(()=>{g.translate((rnd(floor(t*60))-.5)*30*cr,(rnd(floor(t*60)+3)-.5)*30*cr);
  const L=[],put=(i,x,y,e,s=1,skin)=>L.push([Logo.L[i],x,y,e,s,skin]);
  for(let i=0;i<6;i++){const e=drop(t,.12,.06,-700)(i),bump=t>4.42?Math.exp(-9*(t-4.42))*sin((t-4.42)*26)*(-22)*(i+1)/6:0;put(i,LX+inline(i)*z+bump,LY+(e.y||0),e)}
  for(let i=0;i<4;i++){const a=1.75+.24+i*.05,k=at(t,a,.45,'back'),h=cl((t-3.85-i*.05)/.5),e=E.io(h),land=t-4.42-i*.05,q=land>0?Math.exp(-8*land)*sin(land*24)*.25:0;put(6+i,lerp(nx[i]+(1-k)*1500,lx(i),e),lerp(770,LY,e)-sin(h*Math.PI)*230,{a:t<a?0:1,rot:sin(h*Math.PI)*(.5-i*.1),sx:1+q*.5,sy:1-q},NITE)}
  // F O R T, until the pickaxe arrives
  const ft=t-3.25;if(t>1.7&&ft<1.2){const word='FORT';if(ft<0)title(word,1000,868,300,{align:'r',each:i=>{const k=at(t,1.75+i*.06,.45,'back');return{x:(1-k)*1500,a:t<1.75+i*.06?0:1}}});
   else save(()=>{const src=shatter();src.forEach((s,i)=>{const vx=(rnd(i)-.62)*1300,vy=-300-rnd(i+4)*800,x=s.x+vx*ft,y=s.y+vy*ft+2300*ft*ft;save(()=>{g.globalAlpha*=1-cl((ft-.8)/.4);g.translate(x,y);g.rotate((rnd(i+7)-.5)*11*ft);g.drawImage(src.img,s.x-s.w/2-src.ox,s.y-s.h/2-src.oy,s.w,s.h,-s.w/2,-s.h/2,s.w,s.h)})})})}
  for(const k of['out','face'])for(const[l,x,y,e,s]of L){if(e.a===0)continue;save(()=>{g.translate(x,y);g.transform(1,0,0,1,0,0);g.rotate(e.rot||0);g.scale(z*s*(e.sx||1),z*s*(e.sy||1));Logo.letter(l,k)})}
  // plus
  const p=at(t,1.35,.3,'back')*(1-at(t,3.7,.2));if(p>0)title('+',222,850,230,{look:'g',scale:p,rot:(1-p)*2});
  // the swing
  if(t>2.75&&t<4){const k=E.in(cl((t-2.9)/.35)),out=at(t,3.45,.5,'in');save(()=>{g.translate(1180+out*900,1180+out*500);g.rotate(lerp(.75,-.62,k)-(1-at(t,2.75,.2))*-.6);image(pickPic(0),-60,-430,1100)})}
  shock(760,760,t,3.25,'#fff',800,90);bits(720,760,t,3.25,34,['#fff',GOLD,VIO,'#d9d3f5'],11,1300,34);shock(960,500,t,4.45,GOLD,1100,60)});
 tag('the AI that wrote it',330,478,46,t,.95,{bg:CLAY,ink:INK,out:3.6});tag('the game that inspired it',1660,905,46,t,2.35,{align:'r',out:3.1});
 tag('Claude + nite.  Fort not included.',960,690,56,t,4.75,{align:'c',bg:INK})};
let shards;const shatter=()=>{if(shards)return shards;const ox=250,oy=520,img=on(canvas(1000,460),()=>{g.translate(-ox,-oy);title('FORT',1000,868,300,{align:'r'})}),s=[];for(let i=0;i<10;i++)for(let j=0;j<4;j++)s.push({x:ox+50+i*88,y:oy+70+j*96,w:92+rnd(i*j)*10,h:100});s.img=img;s.ox=ox;s.oy=oy;return shards=s};

// ---- 3: the logo over the island ----
const sLogo=t=>{plate('fly',t+.3,{zoom:1.02+t*.012,last:419});fill('#1a0d4533');vignette(.75);const out=at(t,5.05,.5,'xin'),hitT=1.5,k=pulse(t,hitT,.4);
 const each=i=>{const a=.35+i*.085,q=cl((t-a)/.36);if(q<=0)return{a:0};const land=t-a-.24,sq=land>0?Math.exp(-9*land)*sin(land*26)*.22:0;return{s:1+(1-E.out(q))*2.6,a:q,rot:(1-E.out(q))*(i%2?.5:-.5),sy:1-sq,sx:1+sq}};
 save(()=>{g.translate(960+(rnd(floor(t*60))-.5)*26*k,488+(rnd(floor(t*60)+2)-.5)*26*k);const s=1+beat(t)*.012*(t>2?1:0)+out*7;g.scale(s,s);g.globalAlpha=1-cl((out-.55)/.45);Logo.draw(0,0,.69,{ring:at(t,.05,1.1,'lin'),spin:(t-1)*.05,pick:at(t,1.12,.38,'in'),each})});
 shock(1150,240,t,hitT,'#fff',1300,70);bits(1150,240,t,hitT,40,[GOLD,'#fff','#d3b4ff'],5,1200,28);flash(t,hitT,.18);
 tag('A 3D battle royale in a browser tab',960,950,60,t,2.35,{align:'c',out:4.9})};

// ---- 4: why Claude ----
const ART_={};
const bubble=(s,x,y,t,a,out)=>{const k=at(t,a,.35,'back');if(t<a)return;const e=at(t,out,.42,'in');if(e>=1)return;g.font='700 44px "JetBrains Mono"';const w=g.measureText(s).width+80;save(()=>{g.translate(lerp(x+w/2,1000,e),lerp(y,600,e));g.scale(k*(1-e*.85),k*(1-e*.85));round(-w/2,-52,w,104,30,'#fff');poly([[-w/2+34,48],[-w/2+38,88],[-w/2+90,48]],'#fff');mono(s,-w/2+40,15,44,INK)})};
const sWhyA=t=>{fill('#4a22c4');poly([[0,0],[860,0],[600,H],[0,H]],'#5a31d8');title('Why Claude?',90,196,150,{align:'l',each:drop(t,.1,.03)});
 const ideas=[['guns that kick',.75,1.35],['a plane drop',1.25,1.85],['a floor of lava',1.75,2.35]];ideas.forEach(([s,a,o],i)=>bubble(s,96,330+i*140,t,a,o));
 // each idea is one hammer blow, and a piece of the game comes out
 const hits=[1.75,2.25,2.75];let sw=0;for(const h of hits){const k=t-h;if(k>-.22&&k<.2)sw=k<0?E.io((k+.22)/.1)*-1.5*(1-cl((k+.1)/.1))+(k>-.1?.9*cl((k+.1)/.1):0):.9*(1-k/.2)}
 save(()=>{poly([[900,760],[1240,760],[1185,835],[1185,890],[1245,940],[880,940],[940,890],[940,835]],INK);poly([[922,772],[1218,772],[1206,792],[934,792]],'#7b5be6')});
 clawd(590,935,21,{armR:.5-sw,squash:abs(sw)*.06,look:.8,hold:()=>save(()=>{g.rotate(1.25);image(pickPic(12),0,-170,540)}),mood:t>2.8?'happy':''});
 hits.forEach((h,i)=>{shock(1100,755,t,h,'#fff',260,26);bits(1100,755,t,h,14,[GOLD,'#fff',INK],i*9,620,20);const k=at(t,h+.02,.5,'back');if(t>h)save(()=>{g.translate(lerp(1100,1500+[0,120,20][i],k),lerp(700,215+i*318,k));g.rotate(lerp(1,[-.05,.04,-.03][i],k));g.scale(k,k);round(-250,-140,500,280,24,INK);g.beginPath();g.roundRect(-236,-126,472,252,14);g.clip();const p=[()=>{fill(GOLD,-250,-140,500,280);image(frame('guns',2),0,0,500)},()=>{const p=pic('/img/br.jpg');p&&g.drawImage(p,-250,-141,500,282)},()=>{const p=pic('/img/deathrun.jpg');p&&g.drawImage(p,-250,-141,500,282)}][i];p()})});
 tag('An idea goes in. A game comes out.',90,985,50,t,2.95,{bg:CLAY,ink:INK})};
const sWhyB=t=>{fill('#1b1147');g.strokeStyle='#2d1e6e';g.lineWidth=2;for(let i=0;i<34;i++){g.beginPath();g.moveTo(i*64-(t*20)%64,0);g.lineTo(i*64-(t*20)%64,H);g.moveTo(0,i*64);g.lineTo(W,i*64);g.stroke()}spot(1430,560,700,'#7b3ff277','#1b114700');
 image(frame('wire',t*.86,179),1430,560,1180);const y=lerp(0,1,cl((t-.05)/1.25));if(t<1.4){const yy=1000-y*900;fill(CLAY,1080,yy,700,4);g.globalAlpha=.25;fill(CLAY,1080,yy,700,26);g.globalAlpha=1}
 title('It is all code',90,240,150,{align:'l',each:drop(t,.1,.025)});[['0','model files'],['0','sound files'],['84','files of code']].forEach(([a,b],i)=>{const k=at(t,.75+i*.5,.35,'back');if(t>.75+i*.5)save(()=>{g.translate(100,470+i*175);g.scale(k,k);title(a,0,0,150,{align:'l',look:i===2?'c':'g'});words(b,i===2?225:140,-18,56,'#fff')})})};
const sWhyC=t=>{fill('#efe9ff');poly([[1100,0],[W,0],[W,H],[860,H]],'#d9cdfd');title('Made in Claude. Played in Claude.',960,170,104,{each:drop(t,.08,.014)});
 const k=at(t,.35,.5,'back');save(()=>{g.translate(960,600);g.scale(k,k);round(-760,-350,1520,700,34,INK);round(-744,-334,1488,668,24,'#fbf9ff');save(()=>{g.beginPath();g.roundRect(-744,-334,1488,668,24);g.clip();fill('#f0eaff',-744,-334,520,668);
   const say=(s,y,a,me)=>{const q=at(t,a,.3,'back');if(t<a)return;g.font='800 27px Txt';const w=g.measureText(s).width+48;save(()=>{g.translate(me?-254:-714,y);g.scale(q,q);round(me?-w:0,-32,w,64,20,me?CLAY:'#fff');words(s,me?-w+24:24,9,27,me?'#fff':INK)})};
   say('Add the new gun models.',-250,.6,1);say('Done. Reload to play.',-160,1.05);say('New pistols to add',-60,1.5,1);say('Done. Reload to play.',30,1.95);
   save(()=>{g.beginPath();g.rect(-224,-334,970,668);g.clip();const p=t<1.05?frame('map0',t,119):t<1.95?frame('spray',t-.7,179):frame('plant',t-1.95,179);p&&g.drawImage(p,-224-110,-334,1188,668);const f=max(pulse(t,1.05,.25),pulse(t,1.95,.25));if(f>0){g.globalAlpha=f;fill('#fff',-224,-334,970,668)}})});
   clawd(-484,322,13,{walk:t*9,go:.0,armL:abs(sin(t*18))*.7,armR:abs(cos(t*18))*.7,look:.8,mood:t>2.05?'happy':'',hop:abs(sin(t*TAU))*14})})};

// ---- 4b: how raw it was, and the prompts that changed it ----
const PAST=[[0,'raw',209],[4.5,'old',179],[6,'spray',179]];
// The owner's own prompts, word for word (a line out of each).
const ASK=[['Add a revive system','revive',0,119],['Add the LMG to battle royale too'],['add body physics when people die in bomb defusal','fall',.1,119],['I wanna add online to the itch io version','run',2.2,299]];
const sPast=t=>{const wipe=(name,o,last,k)=>{if(k<=0)return;save(()=>{const x=lerp(-260,W+20,k);g.beginPath();g.moveTo(0,0);g.lineTo(x+240,0);g.lineTo(x,H);g.lineTo(0,H);g.clip();plate(name,o,{last,zoom:1.02})});if(k<1){const x=lerp(-260,W+20,k);poly([[x+232,0],[x+250,0],[x+10,H],[x-8,H]],'#fff')}};
 plate('raw',min(t,3.4),{last:209});wipe('old',t-4.5+.35,179,at(t,4.5,.45,'io'));wipe('spray',t-6+.35,179,at(t,6,.45,'io'));floorShade();
 if(t<2.5){title('It started raw',90,900,190,{align:'l',each:drop(t,.15,.03,-340)});tag('a remake of the early days: the first version is not on GitHub',96,940,40,t,.9)}
 else if(t<4.5){// every update since, by its real name, too fast to read
  const u=(t-2.5)/2,n=min(NAMES.length-1,floor(E.io(u)*NAMES.length)),jit=(rnd(floor(t*60))-.5)*14;fill('#120d2b99');for(let i=-4;i<5;i++){const m=NAMES[n+i];if(!m)continue;const y=590+i*112-((E.io(u)*NAMES.length)%1)*112*.6;g.globalAlpha=i?.42-abs(i)*.07:1;words(m[1],780+jit*(i?0:1),y,i?58:86,i?'#cbbdff':'#fff')}g.globalAlpha=1;title(String(NAMES[n][0]),690,625,300,{align:'r',look:'g'});tag('update',150,310,54,t,2.5,{bg:CLAY,ink:INK})}
 else if(t<6.2){title('Version 3.6',90,900,190,{align:'l',each:pop(t,4.6,.02)});tag('real footage of the oldest saved copy',96,940,46,t,4.8)}
 else{title('Version 3.18',90,900,190,{align:'l',look:'g',each:pop(t,6.15,.02)});tag('new hands, new body, recoil that follows a pattern',96,940,46,t,6.4,{bg:GOLD,ink:INK})}
 flash(t,2.5,.12);flash(t,4.5,.12);flash(t,6,.12)};
const sAsk=t=>{const i=min(3,floor(t/2)),u=t-i*2,[line,name,o,last]=ASK[i],go=.75,on_=u>=go,typed=floor(cl((u-.05)/.6)*line.length);
 if(name)plate(name,o+max(0,u-go)*1.3,{last,zoom:1.03+pulse(u,go,.3)*.05});else{fill(GOLD);save(()=>rays(960,430,16,t*.2,'#ffd15c'));const k=at(u,go,.35,'back');image(frame('guns',16),960,440+sin(t*3)*8,980*(on_?k:0),{rot:-.05*k})}
 if(!on_){g.globalCompositeOperation='saturation';fill('#808080');g.globalCompositeOperation='source-over';fill('#0f0a24aa')}flash(u,go,.2);
 title(i||u>1.6?'Prompt by prompt':'Then I kept asking',90,175,120,{align:'l',each:i?()=>({}):u>1.6?()=>({}):drop(t,.05,.02)});
 // the terminal
 fill('#0f0a24',0,H-190,W,190);fill(on_?GOLD:CLAY,0,H-196,W,8);mono('>',90,H-78,54,CLAY);mono(line.slice(0,typed),154,H-78,54,on_?GOLD:'#fff');if(!on_)fill(CLAY,154+typed*32.4+6,H-122,26,54);
 const jump=u<go?cl((u-.45)/.3):0;clawd(1740,H-196-sin(jump*Math.PI)*150,12,{look:-1,mood:on_?'happy':'',squash:on_?Math.exp(-9*(u-go))*.5:0,armR:on_?1.1+sin(t*18)*.4:jump*1.2,armL:on_?.5:jump*1.2,blink:blinks(t)});if(on_)bits(1740,H-200,u,go,14,[GOLD,CLAY,'#fff'],i*3)};

// ---- 5: ways to play ----
const STRIP=[['dive',.4],['build',.4],['plant',.2],['run',.3],['creative',.5]];
const sStrips=t=>{fill(INK);STRIP.forEach(([n,o],i)=>{const k=at(t,.05+i*.09,.45,'expo'),grow=i===0?at(t,1.62,.38,'io'):0,x=i*W/5-60,w=W/5+8,sl=170;save(()=>{g.translate(0,(1-k)*(i%2?1:-1)*H*1.1);poly([[lerp(x+sl,-400,grow),0],[lerp(x+w+sl,W+400,grow),0],[lerp(x+w-sl*.35,W+400,grow),H],[lerp(x-sl*.35,-400,grow),H]]);g.clip();plate(n,t+o,{zoom:1.05,x:lerp((i-2)*W/5+60,0,grow)*(1-grow)})});if(!grow&&i)save(()=>{g.translate(0,(1-k)*(i%2?1:-1)*H*1.1);poly([[x+sl-7,0],[x+sl+7,0],[x-sl*.35+7,H],[x-sl*.35-7,H]],'#fff')})});
 const o=1-at(t,1.55,.25);if(o>0){fill('#120d2b66');title('5 ways to play',960,610,230,{each:pop(t,.45,.022),scale:o,rot:-.05})}};
const lower=(name,sub,t,{c='w',out=1e9}={})=>{floorShade();title(name,90,930-at(t,out,.2,'in')*-400,170,{align:'l',look:c,each:drop(t,.06,.02,-340)});tag(sub,96,956,46,t,.38,{bg:GOLD,ink:INK,out})};
const sBR=t=>{plate('dive',2+t);lower('Battle Royale','40 players on one island',t,{c:'w'});};
const sBuild=t=>{plate('build',.35+t,{zoom:1.01+t*.01});floorShade();title('Build',90,930,190,{align:'l',each:pop(t,.02,.03)});tag('wood, brick, metal',96,960,46,t,.25,{bg:GOLD,ink:INK})};
const sStorm=t=>{plate('storm',.4+t);floorShade(.6);title('Outrun the storm',90,930,170,{align:'l',each:pop(t,.02,.02)});tag('towns, deserts and snow inside a closing ring',96,956,46,t,.25,{bg:VIO})};
const sZero=t=>{plate('spray',.35+t,{last:179});lower('Zero Build','no walls, just aim',t)};
const sBombA=t=>{plate('plant',.5+t);lower('Bomb Defusal','6 against 6. Plant it or stop it',t,{c:'c'})};
const MAPN=['Saltgate','Belmare','Frostholm','Kestrel Yard'];
const sMaps=t=>{const i=min(3,floor(t/.5)),u=t-i*.5;plate('map'+i,u+.3,{zoom:1.12-E.out(cl(u/.5))*.1});floorShade(.6);title(MAPN[i],960,600,230,{each:k=>({s:1+pulse(u,0,.16)*.5}),rot:-.04});flash(u,0,.12)};
const sBlast=t=>{const k=t>.3?pulse(t,.3,1.2):0;plate('blast',t,{zoom:1.02+k*.05});flash(t,.3,.25,'#ffe9b0')};
const sRun=t=>{plate('run',.2+t);lower('Deathrun','10 to 100 levels. The floor is lava',t,{c:'g'});if(t>1.6)tag('race up to 3 friends',96,1036-440,46,t,1.9,{bg:INK})};
const sCreative=t=>{plate('creative',.35+t);lower('Creative','fly, build, save your own maps',t)};

// ---- 6: skins ----
const HERO=[[3,'Champion','win a match','#5b2bb8','#ffc02e'],[16,'Street Runner','400 coins','#d92a86','#2bc4d9'],[14,'Frost Sage','700 coins','#2f8f9e','#d8fbff'],[12,'Ember Lord','700 coins','#3a0f12','#ff6a2a'],[15,'Penguin Pyjamas','250 coins','#f5a11e','#27303f'],[1,'Ludwilg','free','#4f7fb0','#f0c69a'],[22,'Captain Nobody','600 coins','#b3242e','#15161a'],[7,'Star Scout','450 coins','#1b1f5c','#ffa24a']];
const sSkinsIn=t=>{const n=floor(t*12),c=['#7b3ff2','#d92a86','#ffb41f','#1aa6c9','#e2512e'][n%5];fill(c);const p=skin((n*7)%25,.6);if(p)image(silhouette(p,(n*7)%25),960+((n%3)-1)*430,560,1250,{rot:((n%3)-1)*.06});title('25 skins',960,640,360,{each:pop(t,.05,.04),scale:1+beat(t)*.03})};
const dark=new Map(),silhouette=(p,id)=>{if(!dark.has(id))dark.set(id,on(canvas(p.width,p.height),()=>{g.drawImage(p,0,0);g.globalCompositeOperation='source-in';fill(INK,0,0,p.width,p.height)}));return dark.get(id)};
const sHero=t=>{const i=min(7,floor(t)),u=t-i,[id,name,cost,a,b]=HERO[i],k=at(u,0,.3,'expo'),dir=i%2?-1:1;fill(a);poly([[W*.5-900*k,0],[W*.5+380*k+400,0],[W*.5+380*k-100,H],[W*.5-900*k-500,H]],b+'33');
 // the name, as big as fits beside them, one line a word
 const nm=name.split(' '),size=min(330,...nm.map(w=>1090/widthOf(w,100,2)*100)),X=dir>0?1430:490,tx=dir>0?80:1850,y0=nm.length>1?500:620;
 nm.forEach((w,j)=>title(w,tx-dir*(1-k)*1500+u*18*dir,y0+j*size*.95,size,{align:dir>0?'l':'r'}));
 save(()=>{g.globalAlpha=.4;g.fillStyle=INK;g.beginPath();g.ellipse(X,1015,250*k,34*k,0,0,TAU);g.fill()});image(skin(id,u),X,548+(1-at(u,0,.22,'expo'))*200,1240);
 tag(cost,dir>0?100:1810,y0+(nm.length-1)*size*.95+60,64,u,.18,{align:dir>0?'left':'r',bg:b,ink:b==='#15161a'||b==='#27303f'?'#fff':INK});flash(u,0,.1)};
const sStyles=t=>{const i=min(11,floor(t/(2/12)));fill(['#6f4fd0','#f07a30','#2bc4d9','#d43f8d','#a4d835','#30323b'][i%6]);g.fillStyle='#ffffff18';for(let k=0;k<9;k++)poly([[k*300-200+t*90,0],[k*300-50+t*90,0],[k*300-350+t*90,H],[k*300-500+t*90,H]],'#ffffff14');image(frame('styles',t,119),1330,560,1260);title('Recolour',90,500,220,{align:'l',each:pop(t,.02,.025)});title('any of them',90,690,150,{align:'l',each:pop(t,.2,.02),look:'g'});tag('styles come free with the skin',98,760,46,t,.5)};
const GRID=['#7b3ff2','#d92a86','#1aa6c9','#e2512e','#f5a11e','#2f8f5e','#3b1f9e'];
const sGrid=t=>{fill(INK);const cw=W/9+6,pan=t*18;for(let i=0;i<27;i++){const c=i%9,r=floor(i/9),n=(i*7+3)%25,a=.02+(c+r)*.035,k=at(t,a,.3,'back');if(t<a)continue;save(()=>{g.translate(c*cw+cw/2-26+(r-1)*-54+(r%2?-pan:pan)*.6,r*H/3+H/6);g.scale(k,k);poly([[-cw/2+34,-H/6+7],[cw/2+22,-H/6+7],[cw/2-34,H/6-7],[-cw/2-22,H/6-7]],GRID[(i*3+r)%7]);g.clip();image(skin(n,.75),0,235,980)})}
 const k=at(t,.75,.3,'expo');fill('rgba(18,13,43,'+.45*k+')');title('Earned by playing',960,560,190,{each:pop(t,.75,.02),rot:-.03});tag('coins only come from matches. No real money, no advantage',960,620,50,t,1.05,{align:'c',bg:GOLD,ink:INK})};

// ---- 7: pickaxes ----
const sPicks=t=>{const i=min(15,floor(t/.25)),u=(t-i*.25)/.25;fill(PICKC[i]);save(()=>rays(960,1300,16,i*.2,'#ffffff16'));const k=E.out(cl(u*1.7)),side=i%2?-1:1;
 for(let q=3;q>=0;q--)save(()=>{const kk=E.out(cl(u*1.7-q*.13));g.globalAlpha=q?.16:1;g.translate(960,1240);g.rotate(side*lerp(1.5,0,kk));image(pickPic(i,.8),0,-700,1120)});
 title(PICKN[i],960,1000,120,{each:()=>({s:1+(1-k)*.3}),skew:-.1});title(String(i+1),1800,190,150,{align:'r',look:'g'})};
const sPickRing=t=>{fill('#4a22c4');save(()=>rays(960,560,20,-t*.2,'#5a31d8'));const inK=at(t,0,.6,'back'),spin=t*.55+(1-inK)*3;for(let i=0;i<16;i++){const a=i/16*TAU+spin,r=430*inK;image(pickPic(i),960+cos(a)*r*1.62,545+sin(a)*r*.98,320*(.8+.2*sin(a)+(floor(t*8)%16===i?.25:0)),{rot:a+Math.PI/2})}
 const s=t*7;clawd(960,690,17,{hop:abs(sin(t*TAU))*50,squash:.12*cos(t*TAU*2),mood:'happy',armL:1+sin(t*12)*.3,armR:1.2,hold:()=>save(()=>{g.rotate(s);image(pickPic(3),0,0,330)})});
 title('16 pickaxes',960,905,150,{each:pop(t,.25,.025)});tag('they look and sound different, and hit the same',960,945,46,t,.7,{align:'c',bg:GOLD,ink:INK})};

// ---- 8: guns, then everybody dances ----
const sGuns=t=>{fill(GOLD);for(let r=0;r<3;r++){const d=r%2?-1:1,y=185+r*355;poly([[0,y-165],[W,y-165-26],[W,y+165-26],[0,y+165]],r===1?'#ff9a1f':'#ffd15c');for(let i=0;i<8;i++){const n=(r*6+i)%18,x=((i*620+t*520*d+r*200)%4960+4960)%4960-620;image(frame('guns',n),x,y-10,470*(1),{rot:-.02})}}
 title('18 guns',960,640,330,{each:pop(t,.1,.04),rot:-.04});tag('each with its own recoil to learn',960,730,52,t,.8,{align:'c'})};
const sCrew=t=>{plate('crew',t+.2);vignette(.5);const o=at(t,4.1,.3,'in');title('16 emotes',960,215-o*400,190,{each:i=>{const k=pop(t,.1,.03)(i);return{...k,y:sin(t*TAU+i*.6)*16}}});tag('Clawd knows all of them',960,250,46,t,.8,{align:'c',bg:CLAY,ink:INK,out:3.9})};

// ---- 9: where, and on what ----
const card=(x,y,rot,k,bg,f)=>{if(k<=0)return;save(()=>{g.translate(x,y);g.rotate(rot);g.scale(k,k);round(-265,-290,530,600,38,INK);round(-250,-290,500,580,30,bg);g.beginPath();g.roundRect(-250,-290,500,580,30);g.clip();f()})};
const sWhere=t=>{fill('#1aa6c9');poly([[0,0],[980,0],[640,H],[0,H]],'#35bfe0');title('Where to play',960,215,170,{each:drop(t,.05,.02)});const bob=i=>sin(t*2.4+i)*8,k=i=>at(t,.4+i*.35,.45,'back')*(t>.4+i*.35?1:0);
 card(400,640+bob(0),-.05,k(0),GOLD,()=>{clawd(0,40,21,{hop:abs(sin(t*TAU))*26,mood:'happy',armR:1.1+sin(t*14)*.4,squash:.1*cos(t*TAU*2)});title('Claude',0,170,112,{});words('play it as an artifact',0,236,36,INK,{align:'center'})});
 card(960,650+bob(2),.02,k(1),'#fff',()=>{save(()=>{g.beginPath();g.rect(-250,-290,500,330);g.clip();const p=frame('dive',1+t);p&&g.drawImage(p,-310,-300,620,349)});title('itch.io',0,170,112,{look:'g'});words('play it in any browser',0,236,36,INK,{align:'center'})});
 card(1520,640+bob(4),.05,k(2),'#2a1b63',()=>{g.font='700 22px "JetBrains Mono"';for(let i=0;i<9;i++){const L=CODE[(200+i+floor(t*14))%CODE.length]||[];for(const[w,x,c]of L){g.fillStyle=c;g.fillText(w,-225+x*13.2,-245+i*33)}}title('GitHub',0,170,112,{});words('read all of the code',0,236,36,'#fff',{align:'center'})})};
const sRunsOn=t=>{fill('#ffb41f');poly([[W,0],[900,0],[1240,H],[W,H]],'#ffc84f');const a=at(t,.1,.45,'back'),b=at(t,.5,.45,'back');title('Runs on',90,205,170,{align:'l',each:drop(t,.02,.03)});
 if(a>0)save(()=>{g.translate(610,650);g.scale(a,a);round(-440,-330,880,560,30,INK);save(()=>{g.beginPath();g.roundRect(-416,-306,832,468,10);g.clip();const p=frame('build',.4+t*.8);p&&g.drawImage(p,-416,-306,832,468)});poly([[-500,230],[500,230],[560,282],[-560,282]],'#2a1b63');round(-90,240,180,16,8,DEEP)});
 if(t>.5)save(()=>{g.translate(1290,680);g.scale(b,b);g.rotate(.05);round(-330,-168,660,336,46,INK);save(()=>{g.beginPath();g.roundRect(-306,-146,612,292,26);g.clip();const p=frame('run',.5+t);p&&g.drawImage(p,-306,-172,612,344);g.globalAlpha=.55;g.strokeStyle='#fff';g.lineWidth=5;g.beginPath();g.arc(-215,65,48,0,TAU);g.stroke();disc(-215+sin(t*5)*16,65-14,22,'#fff');disc(222,60,38,GOLD);g.beginPath();g.arc(150,95,24,0,TAU);g.stroke()})});
 tag('PC: mouse and keyboard',300,960,46,t,.7);tag('Phone: touch',1130,880,46,t,1);[['three.js and WebGL',1.3],['plain JavaScript',1.6],['nothing to install',1.9]].forEach(([s,a],i)=>tag(s,1290+i*24*-1,240+i*88,50,t,a,{bg:i===2?CLAY:DEEP}))};

// ---- 10: the cons ----
const CONS=['Mostly bots. Friends can only join Deathrun.','The host’s device is the server. Slow device, laggy party.','Old phones struggle. That is why Potato graphics exists.','Claude and itch.io players cannot join each other.','No controller support.'];
const sCons=t=>{fill('#e9e2ff');poly([[1360,0],[W,0],[W,H],[1240,H]],'#cdbcff');title('The cons',90,220,190,{align:'l',look:'c',each:drop(t,.1,.04)});
 CONS.forEach((s,i)=>{const a=1.25+i*1.35,k=at(t,a,.28,'back');if(t<a)return;const y=370+i*138,jit=pulse(t,a+.05,.2)*8;save(()=>{g.translate(100+jit,y);g.scale(k,k);disc(34,-18,34,CLAY);round(16,-23,36,10,4,'#fff');words(s,92,2,46,INK)})});
 const n=CONS.filter((_,i)=>t>1.25+i*1.35).length,since=t-(1.25+(n-1)*1.35),sag=n*.035,shr=at(t,8.35,.3,'back')*(1-at(t,9.5,.3));
 // Clawd shrinks a little with every point, then shrugs
 clawd(1610,860,25,{squash:sag+(n?Math.exp(-7*since)*.16*cos(since*20):0)-shr*.12,look:-1+(shr?1:0),lookY:shr?-.3:.35+n*.05,armL:-.45+shr*1.6,armR:-.45+shr*1.6,blink:n&&since<.12?1:blinks(t),lean:-.03});if(n&&t<8.3)drops(1480,640+n*8,25,t,min(3,n));
 tag('Still worth the drop.',1610,925,50,t,8.4,{align:'c',bg:GOLD,ink:INK})};

// ---- 10b: and what happens with them ----
const heart=(x,y,s,c,rot=0)=>save(()=>{g.translate(x,y);g.rotate(rot);g.scale(s,s);g.beginPath();g.moveTo(0,34);g.bezierCurveTo(-62,-8,-34,-52,0,-22);g.bezierCurveTo(34,-52,62,-8,0,34);g.fillStyle=c;g.fill()});
const sCares=t=>{fill('#c9237c');save(()=>rays(1500,620,18,t*.15,'#d93a90'));const k=pulse(t,.5,.35);save(()=>{g.translate((rnd(floor(t*60))-.5)*22*k,(rnd(floor(t*60)+4)-.5)*22*k);
 title('The developer',90,270,150,{align:'l',each:drop(t,.02,.02)});const c=at(t,.5,.22,'expo');if(t>.5)title('CARES',80,650,430*1,{align:'l',look:'g',each:()=>({s:1+(1-c)*1.4,a:c}),rot:-.03+sin(t*TAU)*.006});title('about your criticism!',90,860,130,{align:'l',each:pop(t,.95,.018)});
 for(let i=0;i<9;i++){const a=.55+i*.22,q=(t-a)/1.5;if(q>0&&q<1)heart(1540+(rnd(i)-.5)*420+sin(t*4+i)*24,640-q*560,(.8+rnd(i+2))*E.back(cl(q*4))*(1-q*q),i%3?'#fff':GOLD,sin(t*5+i)*.25)}
 clawd(1540,930,24,{mood:t>.5?'happy':'',hop:t>.5?abs(sin((t-.5)*TAU))*44:0,squash:.08*cos(t*TAU*2),armL:t>.5?.9+sin(t*12)*.25:0,armR:t>.5?.9-sin(t*12)*.25:0,blink:blinks(t)})});flash(t,.5,.12)};

// ---- 11: goodbye ----
const sEnd=t=>{fill('#3b1f9e');save(()=>rays(960,500,18,t*.1,'#4a2bb8'));spot(960,480,1000,'#a06bff66','#3b1f9e00');Logo.draw(960,430,.6*(1+beat(t)*.012),{ring:at(t,0,.7,'lin'),spin:t*.06,pick:at(t,.35,.35,'in'),each:i=>{const k=at(t,.05+i*.045,.35,'back');return{s:k,a:k>0?1:0}}});flash(t,.7,.15);shock(1130,220,t,.7,'#fff',1100,60);
 // the cast runs past along the bottom
 [16,3,15,7,1].forEach((n,i)=>{const k=at(t,.9+i*.1,.4,'back');image(skin(n,.9),lerp(-300,[150,390,1470,1640,1830][i]-20,1),1120+(1-k)*700,760-(i===1||i===2?60:0))});
 title('Drop in.',960,985,170,{look:'g',each:pop(t,1.3,.04)})};
const CREDIT='Made by InvaderdudeDEV and Claude';
const sCredit=t=>{fill('#0f0a24');spot(960,560,1000,'#34208077','#0f0a2400');const n=floor(cl((t-.35)/1.5)*CREDIT.length),size=64,cw=size*.6,x0=960-CREDIT.length*cw/2;mono('>',x0-66,600,size,CLAY);const s=CREDIT.slice(0,n),a='Made by ',b='InvaderdudeDEV';let x=x0;for(const[w,c]of[[a,'#fff'],[b,GOLD],[' and ','#fff'],['Claude',CLAY]]){const from=CREDIT.indexOf(w,Math.round((x-x0)/cw)),part=s.slice(from,from+w.length);if(s.length>from)mono(part,x,600,size,c);x+=w.length*cw}
 if(floor(t*2.4)%2===0||n<CREDIT.length&&t>.35)fill(CLAY,x0+n*cw+8,600-52,30,64);const done=t>2,bow=at(t,2.35,.3)*(1-at(t,2.95,.3));
 clawd(done?lerp(x0+n*cw-60,960,at(t,1.95,.45,'io')):x0+max(30,n*cw-60),530,13,{walk:t*32,go:!done&&t>.35||t<2.4&&t>1.95?1:0,look:done?0:.7,hop:t>3.1?abs(sin((t-3.1)*TAU))*46*(t<4.1?1:0):0,squash:bow*.42,mood:t>2.9?'happy':'',armR:t>3.1?1.25+sin(t*16)*.4:0,armL:t>3.1?.6:0});
 words('A fan project. Not affiliated with Anthropic or Epic Games.',960,1000,28,'#8d80c9',{align:'center',a:at(t,2.6,.5)});const k=at(t,4.75,.55,'lin');if(k>0){g.globalAlpha=k;fill('#000');g.globalAlpha=1}};

// ---- the cut ---- [start, scene]
const CUT=[[0,sPrompt],[5.5,sCode],[13.5,sName],[20.5,sLogo],[26,sWhyA],[30,sWhyB],[33,sWhyC],[36,sPast],[44,sAsk],[52,sStrips],[54,sBR],[57,sBuild],[59,sStorm],[61,sZero],[63,sBombA],[65,sMaps],[67,sBlast],[69,sRun],[73,sCreative],[76,sSkinsIn],[78,sHero],[86,sStyles],[88,sGrid],[90.5,sPicks],[94.5,sPickRing],[98,sGuns],[101,sCrew],[106,sWhere],[109.5,sRunsOn],[113,sCons],[123,sCares],[126,sEnd],[130,sCredit]],END=135.5;
const SWEEPS=[[30,['#fff',CLAY,INK]],[33,[GOLD,VIO,INK],-1],[36,[CLAY,GOLD,INK]],[44,[VIO,GOLD,INK],-1],[52,[CLAY,'#fff',INK]],[69,['#ff6a2a',GOLD,INK]],[73,['#6fcf4a',GOLD,INK],-1],[76,[VIO,'#d92a86',INK]],[86,['#fff','#d43f8d',INK],-1],[90.5,[GOLD,VIO,INK]],[106,['#fff','#1aa6c9',INK]],[109.5,[CLAY,GOLD,INK],-1],[113,[VIO,'#fff',INK]],[123,[GOLD,VIO,INK],-1],[126,[GOLD,CLAY,INK]]];
const draw=t=>{g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;fill('#000');let i=CUT.length-1;while(CUT[i][0]>t+1e-6)i--;save(()=>CUT[i][1](t-CUT[i][0]));
 flash(t,5.5,.3,GOLD);flash(t,13.5,.35);flash(t,26,.3);for(const b of[57,59,61,63,88])flash(t,b,.12);for(const[a,c,d]of SWEEPS)sweep(t,a,c,d);if(t>=129.7&&t<130.4){const k=1-abs(t-130.05)/.35;save(()=>{const r=lerp(1200,0,E.io(cl(k*1.2)));g.beginPath();g.rect(0,0,W,H);g.arc(960,540,r,0,TAU,true);g.fillStyle='#0f0a24';g.fill()})}};
// A finished frame: draw, fetch what was missing, draw again.
const paint=async t=>{for(let n=0;n<6;n++){draw(t);if(!want.size)return;await load()}};
const ready=(async()=>{await Promise.all(['900 40px Big','800 40px Txt','700 40px "JetBrains Mono"','500 40px "JetBrains Mono"'].map(f=>document.fonts.load(f,'Aa')));await Logo.load();NAMES=await(await fetch('/names.json')).json();const list=await(await fetch('/code.json')).json();for(const[f,s]of list){FILES.push([f,CODE.length]);for(const l of s.replace(/\n$/,'').split('\n'))CODE.push(tokens(l.slice(0,92)))}})();
