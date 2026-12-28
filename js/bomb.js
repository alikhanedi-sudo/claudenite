'use strict';
// Bomb Defusal: 6 against 6, Military against Separatists. First to seven rounds, sides swap after six.
// Separatists plant the bomb at A or B, or eliminate everyone. The Military defuse it, eliminate them first, or run the clock down.
// Your money buys everything, and what you survive with you keep. Fighting, movement and most of the bots' thinking are the normal game's.
const Bomb={
 // ---- the numbers ----
 SIZE:6,WIN:7,HALF:6,BUY:15,LATE:20,ROUND:115,FUSE:40,PLANT:3.2,DEFUSE:10,KIT:5,START:800,MAX:16000,
 KILL:{knife:1600,smg:300,shotgun:500,rifle:200,sniper:100,pistol:300,launcher:300},
 PAY:{win:3250,bomb:3500,loss:[1400,1900,2400,2900,3400],plant:800,act:300},
 // id: [price, slot]. Better guns cost more. Nobody can buy a rocket launcher.
 PRICE:{pistol:[200,2],deagle:[700,2],uzi:[1050,1],smg:[1250,1],doublebarrel:[1100,1],shotgun:[1200,1],leveraction:[1800,1],fal:[2300,1],rifle:[2700,1],m4:[3100,1],svd:[3900,1],sniper:[4750,1],heavysniper:[5600,1],m79:[4200,1],grenade:[300,3]},
 GEAR:{vest:['Body armour',650,'50 shield'],full:['Full armour',1000,'100 shield'],kit:['Defuse kit',400,'Defuses in 5 s, not 10']},
 SIDES:{mil:{n:'Military',c:'#6fb1ff',wear:['mil1','mil2','mil3'],names:['Falcon','Bishop','Atlas','Hawk','Ranger Six','Mason']},sep:{n:'Separatists',c:'#ffb04a',wear:['sep1','sep2','sep3'],names:['Volk','Taras','Miro','Dasha','Koval','Zoran']}},
 other:s=>s==='mil'?'sep':'mil',

 // ---- the map: Saltgate, a walled market town. One letter is 4.5 m. ----
 // Three lanes with a connector to each site: a long one on the east (A), narrow lanes in the west (B) and the middle, which reaches both.
 C:4.5,X:172,Z:140,
 PLAN:['##########################','########MMMMMMMM##########','#####...MMMMMMMM....######','#####...............######','#####..####..####...######','#####..####..####...######','#.......###..###.........#','#.BBBB...........AAAA..c.#','#.BBBBc.###..###.AAAA....#','#.BBBB..###..###.AAAA.c..#','#c......###.c###....c....#',
  '##.#####....########...###','##.####......#######...###','##..###..c...#######...###','###..##......####......###','###..........####..c...###','###..##..###...........###','####....####...........###','#####......SSSSSS....#####','#####......SSSSSS....#####','######...SSSSSSSSS..######','##########################'],
 at(c,r){return{x:this.X+(c+.5)*this.C,z:this.Z+(r+.5)*this.C}},
 cell(x,z){return[clamp(Math.floor((x-this.X)/this.C),0,25),clamp(Math.floor((z-this.Z)/this.C),0,21)]},
 letter(x,z){const[c,r]=this.cell(x,z);return this.PLAN[r][c]},
 open(c,r){const k=this.PLAN[r]?.[c];return!!k&&k!=='#'&&k!=='c'},
 spots(l){const out=[];this.PLAN.forEach((row,r)=>{for(let c=0;c<row.length;c++)if(row[c]===l)out.push(this.at(c,r))});return out},
 generate(){const W=World,C=this.C,used=new Set(),y=2,big={hp:1e9},mats=['sandstone','sandstone','brick','concrete','siding'];
  this.PLAN.forEach((row,r)=>{for(let c=0;c<26;c++){if(row[c]==='c'){const p=this.at(c,r),k=(c+r)%3;
     if(k===0){W.add(p.x,y,p.z,2.6,1.35,2.6,'wood',big);W.add(p.x+.3,y+1.35,p.z-.3,1.2,1,1.2,'plank',big)}else if(k===1)W.vehicle('car',p.x,p.z,c%2);else{W.add(p.x-.7,y,p.z,1.5,1.4,3,'metal',big);W.add(p.x+.9,y,p.z+.4,1.3,1.1,1.8,'rust',big)}continue}
    if(row[c]!=='#'||used.has(r*26+c))continue;
    // one building for each block of wall, as wide and then as deep as it goes, but never a whole street long
    let w=1,d=1;while(w<5&&row[c+w]==='#'&&!used.has(r*26+c+w))w++;while(d<4&&this.PLAN[r+d]&&[...Array(w).keys()].every(i=>this.PLAN[r+d][c+i]==='#'&&!used.has((r+d)*26+c+i)))d++;
    for(let j=0;j<d;j++)for(let i=0;i<w;i++)used.add((r+j)*26+c+i);
    this.house(this.X+c*C,this.Z+r*C,w*C,d*C,5.6+hash(c,r)*3.2,mats[hash(r,c)*mats.length|0],c,r,w,d)}});
  for(const l of['A','B']){const s=this.spots(l),x0=Math.min(...s.map(p=>p.x))-C/2,x1=Math.max(...s.map(p=>p.x))+C/2,z0=Math.min(...s.map(p=>p.z))-C/2,z1=Math.max(...s.map(p=>p.z))+C/2,x=(x0+x1)/2,z=(z0+z1)/2;
   for(const e of[z0,z1])W.trim(x,y,e,x1-x0,.03,.22,'sign');for(const e of[x0,x1])W.trim(e,y,z,.22,.03,z1-z0,'sign');
   // the letter, painted on the ground
   const bar=(a,b,w,d)=>W.trim(x+a,y,z+b,w,.035,d,'#a89c84'),q=2.2;bar(-q,0,.6,6);bar(0,0,q*2,.6);bar(q,l==='A'?0:1.5,.6,l==='A'?6:2.6);if(l==='B'){bar(q,-1.5,.6,2.4);bar(0,2.8,q*2,.6)}bar(0,-2.8,q*2,.6);
   // cover on the site itself, clear of where the bomb goes down
   W.add(x0+1.6,y,z1-1.5,2.2,1.35,1.3,'wood',big);W.add(x1-1.4,y,z0+2,1.3,1.35,2.6,l==='A'?'metal':'plank',big);W.add(x1-1.4,y+1.35,z0+1.4,1.2,1.05,1.2,'wood',big)}},
 house(x,z,w,d,h,mat,c,r,cw,cd){const W=World,y=2,cx=x+w/2,cz=z+d/2,T='trim';W.add(cx,y,cz,w,h,d,mat,{hp:1e9});W.feet.push([x,z,w,d,'#8d7550']);
  for(const e of[-1,1]){W.trim(cx,y+h,cz+e*(d/2-.12),w+.2,.55,.3,mat);W.trim(cx+e*(w/2-.12),y+h,cz,.3,.55,d+.2,mat)}W.trim(cx,y+h,cz,w-.3,.06,d-.3,'roof');
  if(hash(c+3,r)>.6)W.trim(cx+w*.2,y+h,cz-d*.15,1.5,1.3,1.5,'metal');
  // windows, doors and awnings, only on the sides that face a street
  const side=(i,j,px,pz,flat)=>{if(!this.PLAN[r+j]?.[c+i]||this.PLAN[r+j][c+i]==='#')return;const k=hash(c*7+i,r*5+j),out=(o,a,by,W1,H1,D1,m)=>W.trim(px+(flat?0:o),by,pz+(flat?o:0),flat?W1:D1,H1,flat?D1:W1,m),s=flat?(j<0?-1:1):(i<0?-1:1);
   out(s*.03,0,y,this.C,.5,.1,'stone');if(k<.6){out(s*.04,0,y+3.3,1.3,1.4,.1,'dark');out(s*.06,0,y+3.15,1.6,.14,.22,T);out(s*.06,0,y+4.7,1.6,.14,.16,T)}if(k>.74){out(s*.04,0,y,1.5,2.35,.1,k>.87?'teal':'wood');out(s*.06,0,y+2.35,1.8,.16,.18,T)}if(k>.5&&k<.74)out(s*.5,0,y+2.65,2.6,.1,1,k>.62?'sign':'teal')};
  for(let i=0;i<cw;i++){const px=x+(i+.5)*this.C;side(i,-1,px,z,true);side(i,cd,px,z+d,true)}for(let j=0;j<cd;j++){const pz=z+(j+.5)*this.C;side(-1,j,x,pz,false);side(cw,j,x+w,pz,false)}},

 // ---- finding the way for bots: shortest route over the plan, each bot with its own taste in lanes ----
 route(a,to){const[sc,sr]=this.cell(a.x,a.z),[gc,gr]=this.cell(to.x,to.z),D=new Float32Array(572).fill(1e9),from=new Int16Array(572).fill(-1),open=new Set(),L=a.lane||[1,1,1],g=gr*26+gc;let s=sr*26+sc;
  D[g]=0;open.add(g);while(open.size){let k=-1,m=1e9;for(const q of open)if(D[q]<m){m=D[q];k=q}open.delete(k);if(k===s)break;const c=k%26,r=k/26|0;
   for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){if(!i&&!j||!(this.open(c+i,r+j)||(r+j)*26+c+i===s)||i&&j&&(!this.open(c+i,r)||!this.open(c,r+j)))continue;const n=(r+j)*26+c+i,cost=m+Math.hypot(i,j)*L[c+i<9?0:c+i<17?1:2];if(cost<D[n]){D[n]=cost;from[n]=k;open.add(n)}}}
  const out=[];for(let k=from[s],i=0;k>=0&&i<200;i++,k=from[k])out.push(k===g?{x:to.x,z:to.z}:this.at(k%26,k/26|0));return out},
 clear(a,p){const dx=p.x-a.x,dz=p.z-a.z,l=Math.hypot(dx,dz)||1,n=Math.ceil(l),ox=-dz/l*.7,oz=dx/l*.7;for(let i=1;i<=n;i++)for(const s of[-1,1])if(!this.open(...this.cell(a.x+dx*i/n+ox*s,a.z+dz*i/n+oz*s)))return false;return true},
 step(a,to){const path=this.route(a,to);let best=path[0]||to;for(const p of path){if(dist(a,p)>26||!this.clear(a,p))break;best=p}return{x:best.x,z:best.z}},

 // ---- the match ----
 begin(){const me=G.me,b=G.bomb={round:0,score:{mil:0,sep:0},lost:{mil:0,sep:0},phase:'buy',t:0,c4:null,over:false};
  G.phase='play';Object.assign(G.rules,{build:false,overshield:false});me.team=pick([1,2]);me.name=SAVE.name;
  for(let i=0;i<this.SIZE*2-1;i++){const a=makeActor('',0x6a6f58,true);Bots.setup(a,i);a.team=i<this.SIZE-1?me.team:3-me.team;a.mate=a.team===me.team;a.slotNo=i;G.actors.push(a)}
  b.sides={1:'mil',2:'sep'};for(const a of G.actors)this.fresh(a,true);this.dress();this.round(true);$('arena').classList.add('bomb');this.hud(true)},
 side:a=>G.bomb.sides[a.team],
 team:s=>G.actors.filter(a=>G.bomb.sides[a.team]===s),
 up(s){return this.team(s).filter(a=>a.alive)},
 // A new life: the free pistol and the knife. All money starts again at the beginning and at half time.
 fresh(a,money){a.slots=[{id:'pickaxe',r:0},null,{id:'pistol',r:0,clip:WEAPONS.pistol.mag},null,null,null];a.sel=2;a.sh=0;a.kit=false;if(money)a.cash=this.START},
 dress(){const n={mil:0,sep:0};for(const a of G.actors){const s=this.side(a),S=this.SIDES[s],i=n[s]++;a.outfit=S.wear[i%3];a.wearN=100+i%3+(s==='sep'?3:0);if(a.bot)a.name=S.names[i]}},
 round(first){const b=G.bomb;b.round++;b.phase='buy';b.t=this.BUY;b.c4=null;b.blown=false;b.plan=pick(['A','B']);for(const l of G.loot){l.gone=true;View.removeLoot(l)}G.loot=[];G.shots=[];
  const swap=b.round===this.HALF+1;if(swap){b.sides={1:b.sides[2],2:b.sides[1]};b.lost={mil:0,sep:0};this.dress()}
  const place={mil:shuffled(this.spots('M'),Math.random),sep:shuffled(this.spots('S'),Math.random)};
  G.actors.forEach((a,i)=>{const s=this.side(a),p=place[s].pop(),dead=!a.alive;if(dead||swap)this.fresh(a,swap);
   Object.assign(a,{x:p.x,z:p.z,y:2,vx:0,vy:0,vz:0,hp:100,alive:true,st:null,down:false,yaw:s==='mil'?0:Math.PI,pitch:0,reload:0,use:0,cd:0,bloom:0,task:null,slide:0,mantle:null,crouch:false,emote:null,stamina:100,ammo:{light:120,medium:90,shells:24,heavy:20,rockets:3}});
   for(const it of a.slots)if(it&&WEAPONS[it.id]?.mag)it.clip=WEAPONS[it.id].mag;
   if(a.bot){Object.assign(a.bot,{mode:'idle',goal:null,target:null,last:null,path:null,cover:null,hold:0,seen:0,box:null,reactTo:null,rush:null,siege:null});a.lane=[R(.6,1.7),R(.7,1.7),R(.6,1.7)];a.post=i%2?'A':'B';this.botBuy(a)}
   if(!first&&(dead||swap)&&View.actors[i]){const old=View.actors[i],made=View.made;View.scene.remove(old.o);View.made=old.n;View.actors[i]=View.fighter(a);View.made=made}});
  const c=pick(this.team('sep'));b.c4={by:c,x:c.x,y:c.y,z:c.z,set:false};
  const me=G.me;G.yaw=me.yaw;G.pitch=0;G.aim=false;G.spec=null;Recoil.clear();$('spectate').hidden=true;$('arena').classList.remove('spectating');
  if(App.running){say(swap?'Half time. You are now '+this.SIDES[this.side(me)].n:'Round '+b.round+' · You are '+this.SIDES[this.side(me)].n+(c===me?' and carry the bomb':''));UI.toastT=4;Sound.tone(520,.2,.15);if(!Buy.on)Buy.open()}},
 pay(a,n){a.cash=clamp(a.cash+n,0,this.MAX)},
 finish(s,why,sum=this.PAY.win){const b=G.bomb;if(b.phase==='end')return;const l=this.other(s),planted=!!b.c4?.set;b.phase='end';b.t=5;b.score[s]++;b.lost[s]=Math.max(0,b.lost[s]-1);
  // points follow the team, not the side
  const lose=this.PAY.loss[Math.min(4,b.lost[l])];b.lost[l]++;for(const a of G.actors)this.pay(a,this.side(a)===s?sum:lose+(l==='sep'&&planted?this.PAY.plant:0));
  const mine=this.side(G.me)===s;b.msg=(mine?'Round won':'Round lost')+' · '+why;UI.toast(b.msg);UI.toastT=4.5;[523,659,784].forEach((f,i)=>setTimeout(()=>Sound.tone(mine?f:f*.6,.3,.18),i*120));for(const a of G.actors)a.task=null;Buy.close()},
 // The score belongs to a team; sides trade places at half time.
 swapScore(){const s=G.bomb.score;[s.mil,s.sep]=[s.sep,s.mil]},
 end(){const b=G.bomb,s=this.side(G.me),won=b.score[s]>b.score[this.other(s)];b.over=true;G.phase='over';SAVE.played++;if(won){SAVE.wins++;SAVE.coins+=PAY.win}Rank.gain((won?400:150)+G.me.kos*20);store();App.finish();$('spectate').hidden=true;
  $('rtitle').textContent=won?'Victory!':'Defeat';$('rtitle').className=won?'win':'';$('rmsg').textContent='Bomb Defusal · '+b.score[s]+' to '+b.score[this.other(s)]+' · '+G.me.kos+' KOs'+(won?' · +'+PAY.win+' coins':'');$('results').hidden=false},
 update(dt){const b=G.bomb,me=G.me,c=b.c4;if(b.over)return;b.t-=dt;
  for(const a of G.actors){if(!a.alive)continue;if(a.bot)Bots.update(a,dt);tickActor(a,dt);if(a.task)this.work(a,dt)}
  tickShots(dt);Match.pickups(dt);for(const l of G.loot)if(l.id==='ammo'&&!l.gone){l.gone=true;View.removeLoot(l)}
  if(b.phase==='buy'&&b.t<=0){b.phase='live';b.t=this.ROUND;Buy.close();say(this.side(me)==='sep'?'Plant the bomb at A or B, or eliminate the Military':'Hold A and B. Stop the bomb');UI.toastT=3;Sound.tone(700,.25,.18)}
  // the bomb: carried, dropped or ticking
  if(c&&!c.set){if(c.by&&!c.by.alive){c.by=null;UI.feed('The bomb was dropped',false)}if(c.by){c.x=c.by.x;c.y=c.by.y;c.z=c.by.z}else for(const a of this.up('sep'))if(dist(a,c)<1.4){c.by=a;if(a===me)say('You have the bomb');else UI.feed(a.name+' picked up the bomb',false);break}}
  if(b.phase==='planted'){c.beep=(c.beep||0)-dt;if(c.beep<=0){c.beep=Math.max(.11,b.t/this.FUSE*.95+.08);c.lit=.09;const ear=G.spec?.alive?G.spec:me;Sound.tone(1480,.07,.22*clamp(1-dist(ear,c)/60,.06,1)*SAVE.sfx/100)}if(b.t<=0)this.blow()}
  if(c){c.lit=(c.lit||0)-dt;if(c.burn<3)this.burn(c,dt)}
  const mil=this.up('mil').length,sep=this.up('sep').length;
  if(b.phase==='live'||b.phase==='buy'){if(!sep)this.finish('mil','Separatists eliminated');else if(!mil)this.finish('sep','Military eliminated');else if(b.phase==='live'&&b.t<=0)this.finish('mil','time ran out')}
  else if(b.phase==='planted'&&!mil)this.finish('sep','Military eliminated');
  else if(b.phase==='end'&&b.t<=0){if(Math.max(b.score.mil,b.score.sep)>=this.WIN){this.end();return}if(b.round===this.HALF)this.swapScore();this.round()}
  if(!me.alive&&!G.spec?.alive){G.spec=G.actors.find(a=>a.alive&&a.mate)||G.actors.find(a=>a.alive)||null;App.release();$('spectate').hidden=false;$('arena').classList.add('spectating');Buy.close()}
  this.draw();this.hud()},
// The fireball: solid cartoon puffs that burst out, climb and turn from white hot to orange to smoke, then shrink away.
 burn(c,dt){const V=View;c.burn+=dt;let g=this.fire;if(!g||g.parent!==V.scene){g=this.fire=new THREE.Group();for(let i=0;i<34;i++)g.add(new THREE.Mesh(V.geo.ball,new THREE.MeshBasicMaterial()));V.scene.add(g)}
  g.visible=c.burn<2.6;g.position.set(c.x,c.y,c.z);const hot=[[1,.97,.8],[1,.74,.22],[.95,.36,.08],[.3,.24,.21],[.17,.16,.16]];
  g.children.forEach((m,i)=>{const ring=i%2,t=(c.burn-i*.012)/(1.25+(i%7)*.19),k=clamp(t,0,1),o=1-Math.pow(1-k,4),q=i*2.4,r=(ring?8.5:3.2)*o*(.7+.3*Math.sin(i*7)),z=(k<.12?k/.12:1)*(1-Math.pow(k,3)),h=Math.min(3.99,k*(ring?6.5:5)),n=h|0,u=h-n;
   m.visible=t>0&&t<1;m.position.set(Math.cos(q)*r,(ring?.8+k*3:1.5+o*(3+i*.28)+k*2),Math.sin(q)*r);m.scale.setScalar(Math.max(.01,z*(ring?2.3:3.3)*(.8+.35*Math.sin(i*5))));m.material.color.setRGB(...hot[n].map((v,e)=>v+(hot[n+1][e]-v)*u))})},
 blow(){const c=G.bomb.c4;c.gone=true;Sound.boom(c);Sound.noise(120,1.8,1.6);c.burn=0;this.finish('sep','the bomb went off',this.PAY.bomb);
  // It goes through walls and fades out over 44 m; armour takes half.
  for(const a of G.actors){const d=dist(a,c);if(a.alive&&d<44)damage(a,500*Math.pow(1-d/44,2)*(a.sh>0?.5:1),null,false,true)}},
 // ---- planting and defusing: stand still until it is done ----
 site:a=>/[AB]/.test(Bomb.letter(a.x,a.z)),
 canPlant(a){const b=G.bomb;return b.phase==='live'&&b.c4.by===a&&!a.air&&this.site(a)},
 canDefuse(a){const b=G.bomb;return b.phase==='planted'&&this.side(a)==='mil'&&dist(a,b.c4)<1.9},
 start(a){if(a.task)return;const kind=this.canPlant(a)?'plant':this.canDefuse(a)?'defuse':null;if(!kind)return;const T=kind==='plant'?this.PLANT:a.kit?this.KIT:this.DEFUSE;a.task={kind,left:T,total:T};a.reload=a.use=0;a.vx=a.vz=0;if(a===G.me)G.aim=false;Sound.noise(2600,.12,.3,a===G.me?null:a)},
 work(a,dt){const t=a.task,b=G.bomb,c=b.c4;if(!(t.kind==='plant'?this.canPlant(a):this.canDefuse(a))){a.task=null;return}
  if((t.left-=dt)>0){if(Math.floor(t.left*2.5)!==Math.floor((t.left+dt)*2.5))Sound.noise(3200,.03,.12,a===G.me?null:a);return}a.task=null;this.pay(a,this.PAY.act);
  if(t.kind==='plant'){Object.assign(c,{by:null,set:true,x:a.x+Math.sin(a.yaw)*.5,z:a.z+Math.cos(a.yaw)*.5,y:a.y,at:this.letter(a.x,a.z)});b.phase='planted';b.t=this.FUSE;UI.toast('The bomb is planted at '+c.at);UI.toastT=3.5;Sound.tone(880,.3,.2);for(const q of G.actors)if(q.bot){q.bot.hold=0;q.bot.goal=null;q.bot.think=R(.1,.6)}}
  else{c.gone=true;this.finish('mil','bomb defused',this.PAY.bomb)}},
 // ---- kills pay by weapon ----
 killed(q,by){if(!by||by===q||this.side(by)===this.side(q))return;const id=held(by)?.id,k=this.blast?'launcher':id==='pickaxe'?'knife':classOf(id),n=this.KILL[k]??200;this.pay(by,n);if(by===G.me)UI.feed('+$'+n+' for a '+(k==='launcher'?'grenade':k)+' kill',true)},
 // ---- shopping ----
 canBuy(a){const b=G.bomb;return!!b&&a.alive&&(b.phase==='buy'||b.phase==='live'&&b.t>this.ROUND-this.LATE)&&this.team(this.side(a)).length>0&&this.home(a)},
 home(a){const[,r]=this.cell(a.x,a.z);return this.side(a)==='mil'?r<4:r>16},
 cost(id){return this.PRICE[id]?.[0]??this.GEAR[id][1]},
 why(a,id){if(!this.canBuy(a))return'Buy time is over';if(id==='kit'&&this.side(a)!=='mil')return'Military only';if(id==='kit'&&a.kit||id==='vest'&&a.sh>=50||id==='full'&&a.sh>=100)return'Owned';const g=a.slots[3];if(id==='grenade'?g?.id===id&&g.n>=2:a.slots.some(s=>s?.id===id))return id==='grenade'?'Carrying 2':'Owned';return a.cash<this.cost(id)?'Too expensive':''},
 buy(a,id){if(this.why(a,id))return false;a.cash-=this.cost(id);if(id==='kit')a.kit=true;else if(id==='vest')a.sh=50;else if(id==='full')a.sh=100;
  else if(id==='grenade'){if(a.slots[3]?.id===id)a.slots[3].n++;else a.slots[3]={id,r:0,n:1}}else{const i=this.PRICE[id][1];a.slots[i]={id,r:0,clip:WEAPONS[id].mag};a.sel=i;a.reload=0}
  if(a===G.me)Sound.tone(980,.09,.16);return true},
 // Bots save up after a loss unless they can afford a proper gun with armour.
 botBuy(a){const like={rusher:['shotgun','uzi'],hunter:['rifle','m4','fal'],marksman:['sniper','svd','leveraction'],camper:['m4','smg']}[a.bot.style]||['rifle'],has=Bomb.PRICE[a.slots[1]?.id]?.[1]===1,r=G.bomb.round,pistol=r===1||r===this.HALF+1;
  if(!has&&!pistol){const list=[...like,'rifle','smg','uzi'].filter(id=>this.cost(id)+650<=a.cash);if(list.length&&(a.cash>=3000||Math.random()<.55))this.buy(a,list[0])}
  if(a.slots[1]||pistol){this.buy(a,a.cash>2600?'full':'vest');if(this.side(a)==='mil'&&Math.random()<.6)this.buy(a,'kit');if(a.cash>1500&&Math.random()<.5)this.buy(a,'grenade')}},
 // ---- what a bot is here to do ----
 aim(a){const b=G.bomb,c=b.c4,at=(l,k)=>{const s=this.spots(l);return s[(a.slotNo*5+b.round*3+k)%s.length]};
  if(b.phase==='planted'){if(this.side(a)==='mil'){const near=this.up('mil').filter(q=>q.bot).sort((p,q)=>dist(p,c)-dist(q,c))[0];return near===a?{x:c.x,z:c.z,work:true}:this.around(a,c,5)}return this.around(a,c,8)}
  if(this.side(a)==='mil'){// A site under attack calls for help: all but one from the other site come over.
   const o=a.post==='A'?'B':'A',mid=this.spots(o)[5],pushed=this.up('mil').some(q=>q.bot?.target&&dist(q,mid)<30&&dist(q.bot.target,mid)<34),stay=this.up('mil').find(q=>q.bot&&q.post===a.post);return at(pushed&&stay!==a?o:a.post,b.t/14|0)}
  if(!c.by){const near=this.up('sep').filter(q=>q.bot).sort((p,q)=>dist(p,c)-dist(q,c))[0];return near===a?{x:c.x,z:c.z,work:true}:this.around(a,c,6)}
  if(c.by===a){const s=this.spots(b.plan),p=s[(b.round*7)%s.length];return{...p,work:true}}
  // Late in the round, or with the bomb close by, everyone goes in together. Until then one of them watches the other lane.
  return a.slotNo%5===3&&b.t>45?at(b.plan==='A'?'B':'A',0):c.by===G.me&&dist(G.me,a)<40&&b.t>40?this.around(a,G.me,6):at(b.plan,1)},
 around(a,p,r){for(let k=0;k<8;k++){const q=a.slotNo*2.1+k*.8,x=p.x+Math.cos(q)*r,z=p.z+Math.sin(q)*r;if(this.open(...this.cell(x,z)))return{x,z}}return p},
 think(a){const b=a.bot,g=G.bomb;if(a.task)return;const to=this.aim(a),d=dist(a,to);
  // Whoever has the bomb to see to fights only what is close; the rest give up a chase once the enemy is out of sight or far from their post.
  if(b.target){const far=dist(a,b.target);if(to.work?b.lost>.8||far>(g.phase==='planted'?12:18)&&b.hurt<=0:b.lost>2||this.side(a)==='sep'&&far>30&&d>25&&b.hurt<=0){b.target=null;b.mode='patrol';b.last=null}else return}
  if(['cover','siege'].includes(b.mode)&&!to.work)return;
  if(b.mode==='loot'&&!to.work&&b.goal&&dist(a,b.goal)<8&&!a.slots[1])return;if(b.mode==='investigate'&&b.last&&!to.work&&b.lost<6&&dist(a,b.last)<30)return;
  if(d<(to.work?1:2.6)){b.goal=null;if(to.work)this.start(a);else{b.mode='hold';if(b.hold<=0){b.hold=R(3,7);const foe=pick(this.spots(this.side(a)==='mil'?'S':'M')),n=this.step(a,g.phase==='planted'&&this.side(a)==='mil'?g.c4:foe);b.look=Math.atan2(n.x-a.x,n.z-a.z)}return}}
  b.mode=d<1&&to.work?'hold':'patrol';b.last=null;const n=d<6&&this.clear(a,to)?{x:to.x,z:to.z}:this.step(a,to);if(!b.goal||Math.hypot(b.goal.x-n.x,b.goal.z-n.z)>.5)b.goal=n},

 // ---- the bomb itself, and the numbers on screen ----
 draw(){const b=G.bomb,c=b.c4,V=View;if(!V.scene)return;if(!this.model||this.model.parent!==V.scene){const g=this.model=new THREE.Group(),box=(col,x,y,z,w,h,d)=>V.part('box',V.flat(col),x,y,z,w,h,d,g);V.scene.add(g);box('#3c4035',0,.07,0,.42,.14,.28);for(const x of[-.13,0,.13])box('#b5452f',x,.15,0,.1,.06,.26);box('#1a1d22',.02,.19,.02,.18,.05,.14);this.lamp=box('#ff3b30',-.12,.2,.07,.05,.05,.05);box('#e8c53a',.12,.19,-.05,.02,.02,.2)}
  const g=this.model,p=c?.by,eyes=p===G.me&&(SAVE.view==='first');g.visible=!!c&&!c.gone&&!eyes;if(!g.visible)return;
  if(p){const k=p.crouch?.85:1.12;g.position.set(p.x-Math.sin(p.yaw)*.37,p.y+k,p.z-Math.cos(p.yaw)*.37);g.rotation.set(Math.PI/2,p.yaw,0,'YXZ')}else{g.position.set(c.x,World.ground(c.x,c.y+.5,c.z,.2)+.01,c.z);g.rotation.set(0,.4,0)}this.lamp.visible=!c.set||c.lit>0},
 money:n=>'$'+n.toLocaleString('en-US'),
 hud(make){let h=$('bombhud');if(!h){h=UI.el('div');h.id='bombhud';h.className='hud';for(const k of['mil','time','sep','cash','task']){const s=UI.el(k==='mil'||k==='sep'?'b':'span');s.className=k;h.append(s)}$('arena').append(h)}
  const b=G.bomb,me=G.me,[mil,time,sep,cash,task]=h.children,put=(e,t)=>{if(e.textContent!==t)e.textContent=t},t=Math.ceil(Math.max(0,b.t)),s=this.side(me);h.className='hud '+s+' '+b.phase;
  put(mil,'MIL '+this.up('mil').length+' · '+b.score.mil);put(sep,b.score.sep+' · '+this.up('sep').length+' SEP');put(time,b.phase==='planted'?'BOMB '+b.c4.at:b.phase==='end'?'–':(b.phase==='buy'?'BUY ':'')+(t/60|0)+':'+String(t%60).padStart(2,'0'));
  put(cash,this.money(me.cash)+(me.kit?' · kit':'')+(b.c4?.by===me?' · you have the bomb':''));const w=me.task;task.hidden=!w;if(w){task.style.setProperty('--k',(100-w.left/w.total*100)+'%');put(task,(w.kind==='plant'?'Planting ':'Defusing ')+Math.max(0,w.left).toFixed(1)+' s')}}
};
// ---- the shop ----
const Buy={on:false,
 // the gear has no 3D model, so it gets a drawing
 ART:(()=>{const vest='<path d="M20 5l5-2c1 6 13 6 14 0l5 2c0 8 2 11 6 14l-2 25H16l-2-25c4-3 6-6 6-14z" fill="#6f7650"/><path d="M19 24h26v16H19z" fill="#565c3e"/><path d="M21 27h6v10h-6zM29 27h6v10h-6zM37 27h6v10h-6z" fill="#7f875d"/><path d="M26 14h12v5H26z" fill="#8fb4d8"/>';return{vest,
  full:'<g transform="translate(-9 6) scale(.88)">'+vest+'</g><path d="M36 21c-1-12 6-18 13-18s14 6 13 18l-4 1v5h-4v-6H40z" fill="#7f875d"/><path d="M36 21c8-3 18-3 26 0l-4 1H40z" fill="#4a5036"/>',
  kit:'<g fill="none" stroke-linecap="round" stroke-width="6"><path d="M12 42C16 30 24 26 31 22" stroke="#d8482f"/><path d="M18 46C26 40 28 30 32 23" stroke="#b5371f"/></g><path d="M29 24l14-17c4 1 5 4 4 7L34 27z" fill="#c3cad2"/><path d="M29 20l22-7c3 3 2 6 0 8l-18 5z" fill="#98a2ad"/><circle cx="32" cy="23" r="3" fill="#4a525b"/>'}})(),
 open(){if(!G.bomb||!Bomb.canBuy(G.me))return;this.on=true;App.release();this.show();$('buymenu').hidden=false;document.exitPointerLock?.()},
 close(){if(!this.on)return;this.on=false;$('buymenu').hidden=true;PC.lock()},
 show(){let m=$('buymenu');const el=UI.el.bind(UI),me=G.me;if(!m){m=el('div');m.id='buymenu';m.className='ui';m.hidden=true;$('arena').append(m)}
  const head=el('header'),x=el('button','Done','ghost'),grid=el('div','','buygrid');x.onclick=()=>this.close();head.append(el('h2','Buy'),el('b',Bomb.money(me.cash)),x);
  const card=(id,name,sub)=>{const b=el('button'),no=Bomb.why(me,id),i=el('img');b.disabled=!!no;i.src=this.ART[id]?'data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 48">'+this.ART[id]+'</svg>'):UI.icon(id,0);i.alt='';b.append(i);b.append(el('b',name),el('span',Bomb.money(Bomb.cost(id))),el('small',no||sub));b.onclick=()=>{if(Bomb.buy(me,id))this.show()};return b};
  const kind=id=>({knife:'knife',smg:'SMG',launcher:'grenade'})[classOf(id)]||classOf(id);
  grid.append(...Object.keys(Bomb.GEAR).map(id=>card(id,Bomb.GEAR[id][0],Bomb.GEAR[id][2])),...Object.keys(Bomb.PRICE).sort((a,b)=>Bomb.cost(a)-Bomb.cost(b)).map(id=>card(id,WEAPONS[id].n,id==='grenade'?'Carry up to 2':kind(id)+' · kill pays $'+Bomb.KILL[classOf(id)])));
  m.replaceChildren(head,grid)}};

// ---- plugging into the game ----
{const on=()=>!!(G&&G.bomb),busy=a=>on()&&(G.bomb.phase==='buy'||!!a.task);
 const move=moveActor;moveActor=function(a,wx,wz,o,dt){if(on()){if(a.task&&a===G.me&&(Math.hypot(wx,wz)>.3||o.jump))a.task=null;if(busy(a)){a.vx=a.vz=0;return move(a,0,0,{crouch:!!a.task},dt)}}return move(a,wx,wz,o,dt)};
 const fire=attack;attack=function(a,aim){if(on()&&(busy(a)||a===G.me&&Buy.on))return;return fire(a,aim)};
 const hit=damage;damage=function(q,n,by,head,raw){if(!on())return hit(q,n,by,head,raw);if(G.bomb.phase==='buy')return;
  // The knife: a slash hurts, one in the back finishes it.
  if(by&&by!==q&&!Bomb.blast&&held(by)?.id==='pickaxe'){const d=Math.atan2(q.x-by.x,q.z-by.z)-q.yaw;n=Math.cos(d)>.35?180:45}
  const was=q.alive;hit(q,n,by,head,raw);if(was&&!q.alive)Bomb.killed(q,by)};
 const boom=explode;explode=function(...a){Bomb.blast=true;try{return boom(...a)}finally{Bomb.blast=false}};
 const can=Revive.can;Revive.can=function(a){return!on()&&can.call(this,a)};
 const follow=Party.follow;Party.follow=function(a){if(!on())return follow.call(this,a)};
 const think=Bots.think;Bots.think=function(a){think.call(this,a);if(on())Bomb.think(a)};
 const brain=Bots.update;Bots.update=function(a,dt){if(on()){if(G.bomb.phase==='buy'){moveActor(a,0,0,{},dt);return}
   // Someone in the middle of planting or defusing looks up only when shot at with time to spare.
   if(a.task){if(a.bot.hurt>3.6&&a.task.left>1.5&&(G.bomb.phase!=='planted'||G.bomb.t-a.task.left>4))a.task=null;else{moveActor(a,0,0,{crouch:true},dt);a.pitch=-.9;return}}}brain.call(this,a,dt)};
 const usable=Match.usable;Match.usable=function(){if(!on())return usable.call(this);const me=G.me;if(!me.alive||Buy.on||me.task)return null;if(Bomb.canPlant(me))return{icon:'pickup',label:'Plant the bomb',run:()=>Bomb.start(me)};if(Bomb.canDefuse(me))return{icon:'pickup',label:'Defuse ('+(me.kit?Bomb.KIT:Bomb.DEFUSE)+' s)',run:()=>Bomb.start(me)};
  return usable.call(this)||(Bomb.canBuy(me)?{icon:'trade',label:'Buy weapons',run:()=>Buy.open()}:null)};
 const tool=Shop.tool;Shop.tool=function(a){return on()&&App.running?'pickaxe-knife':tool.call(this,a)};
 const playing=PC.playing;PC.playing=function(){return!Buy.on&&playing.call(this)};
 const lock=PC.lock;PC.lock=function(){if(!Buy.on)lock.call(this)};
 const home=App.home;App.home=function(){Buy.close();$('arena').classList.remove('bomb');home.call(this)};
 const play=App.play;App.play=function(){Buy.close();$('arena').classList.remove('bomb');play.call(this)};
 // One hand is enough for a knife; the other stays ready by the chest.
 {const tool=Rig.TOOL,knife={one:true,view:[[-.225,-.115,.37,-.9,.6,0,0,0],[-.3,-.05,.33,-1.35,-.1,.4,-.3,-.4],[-.12,-.1,.47,-.5,.75,.5,.3,.15],[.02,-.2,.42,-.1,1.25,.7,.6,.4]],body:[[-.2,.17,.29,-.95,.5,0,0,0],[-.34,.36,.12,-1.5,-.2,.4,-.4,-.5],[-.13,.3,.42,-.4,.6,.5,.3,.15],[.05,.1,.36,.2,1.1,.7,.7,.5]]};Object.defineProperty(Rig,'TOOL',{get:()=>on()&&App.running?knife:tool});
  const hold=Grip.hold;let grip;Grip.hold=function(id){const H=hold.call(this,id);return id==='pickaxe'&&Rig.TOOL.one?grip||(grip={...H,R:{...H.R,c:H.L.c}}):H}}
 addEventListener('keydown',e=>{if(!on()||!App.running||e.repeat)return;const k=e.key.toLowerCase();if(Buy.on&&(k==='escape'||k===SAVE.keys.creative||k===SAVE.keys.use)){Buy.close();e.stopImmediatePropagation();e.preventDefault()}else if(!Buy.on&&k===SAVE.keys.creative&&!App.paused())Buy.open()},true);
 // The knife is the pickaxe slot with another model. It is not for sale.
 PICKAXES['pickaxe-knife']={n:'Combat knife',npc:true,about:'Issued in Bomb Defusal.'};
 Guns['pickaxe-knife']=A=>{const g=new Geo(),S='#c9d0d8',D='#23272c';g.rod('matte',D,[0,0,-.105],[0,0,.03],.0165,.015,12);for(let i=0;i<5;i++)g.rod('matte','#30363d',[0,0,-.09+i*.024],[0,0,-.081+i*.024],.0182,.0182,12);g.ball('metal',S,0,0,-.108,.017,.02,.01,{rows:6,seg:12});
  g.cbox('metal','#4a5058',0,0,.037,.014,.075,.012,{c:.004});g.prism('metal',S,[[.042,-.019],[.2,-.019],[.226,-.012],[.25,.012],[.19,.017],[.042,.017]],.0055,0,.002);g.cbox('matte','#8d959e',0,.006,.115,.0062,.005,.12,{c:.001});return{body:g,mag:new Geo(),act:new Geo(),muzzle:.24,fore:[0,0,.2],sight:.06}};
}
