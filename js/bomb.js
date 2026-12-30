'use strict';
// Bomb Defusal: 6 against 6, Military against Separatists. First to seven rounds, sides swap after six.
// Separatists plant the bomb at A or B, or eliminate everyone. The Military defuse it, eliminate them first, or run the clock down.
// Your money buys everything, and what you survive with you keep. Fighting, movement and most of the bots' thinking are the normal game's.
const Bomb={
 // ---- the numbers ----
 SIZE:6,WIN:7,HALF:6,BUY:15,LATE:20,ROUND:115,FUSE:40,PLANT:3.2,DEFUSE:10,KIT:5,START:800,MAX:16000,
 KILL:{knife:1600,smg:300,shotgun:500,rifle:200,sniper:100,pistol:300,launcher:300},
 PAY:{win:3250,bomb:3500,loss:[1400,1900,2400,2900,3400],plant:800,act:300},
 // id: [price, slot]. Better guns cost more. Nobody can buy a rocket or grenade launcher.
 PRICE:{pistol:[200,2],usps:[200,2],deagle:[700,2],uzi:[1050,1],smg:[1250,1],doublebarrel:[1100,1],shotgun:[1200,1],fal:[2300,1],rifle:[2700,1],m4:[2900,1],svd:[3900,1],ssg:[1700,1],lmg:[3500,1],sniper:[4500,1],flash:[200,3],grenade:[300,3],smoke:[300,3],molotov:[400,3]},
 // Nobody sprints here, and everyone runs this much slower than elsewhere, a long gun slower still.
 PACE:.92,
 // Everything but a pistol, the knife and grenades weighs you down, the long ones most.
 HEAVY:{smg:.94,rifle:.9,shotgun:.9,sniper:.86,launcher:.86},
 heft(a){return this.HEAVY[kin(a.slots[a.sel]?.id)]||1},
 pace(a){return this.PACE*this.heft(a)},
 // Automatic guns and shotguns hit softer here than in other modes. Pistols and snipers hit as hard as ever.
 SOFT:{rifle:.78,fal:.8,shotgun:.8,doublebarrel:.92,ssg:54/70},
 // Set by hand: what one bullet (or pellet) takes up close, through kevlar to the chest and through a helmet to the head. 0 leaves it as above.
 HITS:{lmg:[17,34],m4:[25,96],smg:[13,26],uzi:[10,26],rifle:[0,111],shotgun:[0,13]},
 // What a hit is worth by where it lands. A bolt sniper shot in the foot leaves you exactly 20 health.
 PART:{foot:.8,leg:.85,arm:.9,pelvis:1,belly:1.2,chest:1.3,head:2},
 // Kevlar covers everything but the legs, and the head only with a helmet. This much of a hit still gets through; half of the rest wears it out.
 PIERCE:{pistol:.55,deagle:.9,smg:.62,shotgun:.55,rifle:.76,sniper:.97,knife:.85,blast:.6},
 GEAR:{vest:['Kevlar',600,'Protects body and arms'],full:['Kevlar + helmet',1000,'Protects the head too'],kit:['Defuse kit',400,'Defuses in 5 s, not 10']},
 SIDES:{mil:{n:'Military',c:'#6fb1ff',wear:['mil1','mil2','mil3'],names:['Falcon','Bishop','Atlas','Hawk','Ranger Six','Mason']},sep:{n:'Separatists',c:'#ffb04a',wear:['sep1','sep2','sep3'],names:['Volk','Taras','Miro','Dasha','Koval','Zoran']}},
 other:s=>s==='mil'?'sep':'mil',

 // ---- finding the way for bots: shortest route over the plan, each bot with its own taste in lanes ----
 route(a,to){const[sc,sr]=this.cell(a.x,a.z),[gc,gr]=this.cell(to.x,to.z),W=this.W,n=W*this.H,D=new Float32Array(n).fill(1e9),from=new Int16Array(n).fill(-1),open=new Set(),L=a.lane||[1,1,1],g=gr*W+gc,s=sr*W+sc;
  D[g]=0;open.add(g);while(open.size){let k=-1,m=1e9;for(const q of open)if(D[q]<m){m=D[q];k=q}open.delete(k);if(k===s)break;const c=k%W,r=k/W|0;
   for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){if(!i&&!j||!(this.open(c+i,r+j)||(r+j)*W+c+i===s)||i&&j&&(!this.open(c+i,r)||!this.open(c,r+j)))continue;const n=(r+j)*W+c+i,cost=m+Math.hypot(i,j)*L[Math.min(2,(c+i)/W*3|0)];if(cost<D[n]){D[n]=cost;from[n]=k;open.add(n)}}}
  const out=[];for(let k=from[s],i=0;k>=0&&i<200;i++,k=from[k])out.push(k===g?{x:to.x,z:to.z}:this.at(k%W,k/W|0));return out},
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
 STARTS:{mil:'usps',sep:'pistol'},
 // A new life: the free pistol and the knife. All money starts again at the beginning and at half time.
 fresh(a,money){const gun=this.STARTS[this.side(a)];a.slots=[{id:'pickaxe',r:0},null,{id:gun,r:0,clip:WEAPONS[gun].mag},null,null,null];a.sel=2;a.sh=0;a.helmet=a.kit=false;if(money)a.cash=this.START},
 dress(){const n={mil:0,sep:0};for(const a of G.actors){const s=this.side(a),S=this.SIDES[s],i=n[s]++;a.outfit=S.wear[i%3];a.wearN=100+i%3+(s==='sep'?3:0);if(a.bot)a.name=S.names[i]}},
 round(first){const b=G.bomb;b.round++;b.phase='buy';b.t=this.BUY;b.c4=null;b.blown=false;b.plan=pick(['A','B']);for(const l of G.loot){l.gone=true;View.removeLoot(l)}G.loot=[];G.shots=[];
  const swap=b.round===this.HALF+1;if(swap){b.sides={1:b.sides[2],2:b.sides[1]};b.lost={mil:0,sep:0};this.dress()}
  const face={},site=this.spots(pick(['A','B']))[5];for(const[s,l]of[['mil','M'],['sep','S']]){const p=this.spots(l)[8],way=this.route(p,site),n=way[Math.min(3,way.length-1)];face[s]=Math.atan2(n.x-p.x,n.z-p.z)}
  const place={mil:shuffled(this.spots('M'),Math.random),sep:shuffled(this.spots('S'),Math.random)};
  G.actors.forEach((a,i)=>{const s=this.side(a),p=place[s].pop(),dead=!a.alive;if(dead||swap)this.fresh(a,swap);
   Object.assign(a,{rag:null,x:p.x,z:p.z,y:World.height(p.x,p.z),vx:0,vy:0,vz:0,hp:100,alive:true,st:null,down:false,yaw:face[s],pitch:0,reload:0,use:0,cd:0,bloom:0,task:null,slide:0,mantle:null,crouch:false,emote:null,stamina:100,ammo:{light:120,medium:90,shells:24,heavy:20,rockets:3}});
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
  const mine=this.side(G.me)===s;b.msg=[s,this.SIDES[s].n+' win the round',why];UI.toastT=0;[523,659,784].forEach((f,i)=>setTimeout(()=>Sound.tone(mine?f:f*.6,.3,.18),i*120));for(const a of G.actors)a.task=null;Buy.close()},
 // The score belongs to a team; sides trade places at half time.
 swapScore(){const s=G.bomb.score;[s.mil,s.sep]=[s.sep,s.mil]},
 end(){const b=G.bomb,s=this.side(G.me),won=b.score[s]>b.score[this.other(s)];b.over=true;G.phase='over';SAVE.played++;if(won){SAVE.wins++;SAVE.coins+=PAY.win}Rank.gain((won?400:150)+G.me.kos*20);store();App.finish();$('spectate').hidden=true;
  $('rtitle').textContent=won?'Victory!':'Defeat';$('rtitle').className=won?'win':'';$('rmsg').textContent='Bomb Defusal · '+this.map.n+' · '+b.score[s]+' to '+b.score[this.other(s)]+' · '+G.me.kos+' KOs'+(won?' · +'+PAY.win+' coins':'');$('results').hidden=false},
 update(dt){const b=G.bomb,me=G.me,c=b.c4;if(b.over)return;b.t-=dt;
  for(const a of G.actors){if(!a.alive){Ragdoll.step(a,dt);continue}if(a.bot)Bots.update(a,dt);tickActor(a,dt);if(a.task)this.work(a,dt)}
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
 // ---- where a bullet landed ----
 wound(q,p,id){const h=tall(q),f=(p.y-q.y)/h,off=Math.hypot(p.x-q.x,p.z-q.z),part=p.y-q.y>h-.35?'head':off>.27&&f>.45?'arm':f>.62?'chest':f>.53?'belly':f>.46?'pelvis':f>.08?'leg':'foot';let k=this.PART[part]*(this.SOFT[id]??1)*(id==='sniper'?100/WEAPONS.sniper.dmg:1);const t=this.HITS[id],head=part==='head';if(t&&(head||t[0])){const full=WEAPONS[id].dmg*(this.PIERCE[id]??this.PIERCE[classOf(id)]);k=head?t[1]/full:this.PART[part]/this.PART.chest*t[0]/full}return{part,head,k}},
 // The further away, the weaker the hit (what is left after every 10 m) and the wider the shots.
 FADE:{pistol:.9,usps:.96,smg:.88,shotgun:.74,doublebarrel:.62,rifle:.965,sniper:.99},
 fade(id,d){return Math.pow(this.FADE[id]??this.FADE[classOf(id)]??.95,d/10)},
 far(o,aim,w,aiming){const d=Math.min(w.range,World.ray(o.x,o.y,o.z,aim.x,aim.y,aim.z,120).t);return Math.max(0,d-8)*.00022*(w.scope&&aiming?.05:w.pellets?.5:w.far??1)},
 // What gets through the kevlar.
 armour(q,n,by,part){if(!(q.sh>0)||part==='leg'||part==='foot'||part==='head'&&!q.helmet)return n;const id=held(by)?.id,k=this.PIERCE[this.blast||!part&&id!=='pickaxe'?'blast':id==='pickaxe'?'knife':id]??this.PIERCE[classOf(id)]??.75,out=n*k;q.sh=Math.max(0,q.sh-(n-out)*.5);if(q.sh<1){q.sh=0;q.helmet=false}return out},
 // ---- kills pay by weapon ----
 killed(q,by,head){this.feed(q,by&&by!==q?by:null,head);if(!by||by===q||this.side(by)===this.side(q))return;const id=held(by)?.id,k=this.blast?'launcher':id==='pickaxe'?'knife':classOf(id),n=this.KILL[k]??200;this.pay(by,n);if(by===G.me)UI.feed('+$'+n+' for a '+(k==='launcher'?'grenade':k)+' kill',true)},
 // ---- shopping ----
 canBuy(a){const b=G.bomb;return!!b&&a.alive&&(b.phase==='buy'||b.phase==='live'&&b.t>this.ROUND-this.LATE)&&this.team(this.side(a)).length>0&&this.home(a)},
 home(a){return this.spots(this.side(a)==='mil'?'M':'S').some(p=>dist(p,a)<9)},
 // With whole kevlar on, only the helmet is left to pay for.
 cost(id,a){return this.PRICE[id]?.[0]??this.GEAR[id][1]-(id==='full'&&a?.sh>=100?this.GEAR.vest[1]:0)},
 // Guns only one side can buy. Deagle, SSG 08, AWP and the light machine gun are for both.
 ONLY:{usps:'mil',pistol:'sep',smg:'mil',shotgun:'mil',m4:'mil',fal:'mil',uzi:'sep',doublebarrel:'sep',rifle:'sep',svd:'sep'},
 sells(a,id){return!this.ONLY[id]||this.ONLY[id]===this.side(a)},
 why(a,id){if(!this.sells(a,id))return'Other side only';if(!this.canBuy(a))return'Buy time is over';if(id==='kit'&&this.side(a)!=='mil')return'Military only';if(id==='kit'&&a.kit||id==='vest'&&a.sh>=100||id==='full'&&a.sh>=100&&a.helmet)return'Owned';const g=a.slots.find(s=>s?.id===id);if(WEAPONS[id]?.thrown){if(g?.n>=(Nades.LIMIT[id]||1))return'Carrying '+g.n;if(!g&&!this.room(a))return'3 kinds at most'}else if(g)return'Owned';return a.cash<this.cost(id,a)?'Need '+this.money(this.cost(id,a)-a.cash)+' more':''},
 room:a=>[3,4,5].find(i=>!a.slots[i]),
 // Where something goes: 1 is the main gun, 2 the pistol, 3 to 5 one kind of grenade each. Nothing else fits.
 slot(a,id){return WEAPONS[id]?.thrown?(a.slots.findIndex(s=>s?.id===id)+1||(this.room(a)??-1)+1)-1:this.PRICE[id]?.[1]??1},
 buy(a,id){if(this.why(a,id))return false;a.cash-=this.cost(id,a);if(id==='kit')a.kit=true;else if(id==='vest')a.sh=100;else if(id==='full'){a.sh=100;a.helmet=true}
  else if(WEAPONS[id].thrown){const g=a.slots.find(s=>s?.id===id);if(g)g.n++;else a.slots[this.room(a)]={id,r:0,n:1}}else{const i=this.PRICE[id][1];a.slots[i]={id,r:0,clip:WEAPONS[id].mag};a.sel=i;a.reload=0}
  if(a===G.me)Sound.tone(980,.09,.16);return true},
 // Bots save up after a loss unless they can afford a proper gun with armour.
 botBuy(a){const like={rusher:['shotgun','uzi'],hunter:['rifle','m4','fal','lmg'],marksman:['sniper','svd','ssg'],camper:['m4','smg']}[a.bot.style]||['rifle'],has=Bomb.PRICE[a.slots[1]?.id]?.[1]===1,r=G.bomb.round,pistol=r===1||r===this.HALF+1;
  if(!has&&!pistol){const list=[...like,'rifle','m4','smg','uzi'].filter(id=>this.sells(a,id)&&this.cost(id)+650<=a.cash);if(list.length&&(a.cash>=3000||Math.random()<.55))this.buy(a,list[0])}
  if(a.slots[1]||pistol){this.buy(a,a.cash>2600?'full':'vest');if(this.side(a)==='mil'&&Math.random()<.6)this.buy(a,'kit');if(!pistol||a.cash>=300)for(const id of shuffled(Nades.IDS,Math.random))if(a.cash>(pistol?200:700)&&Math.random()<.5)this.buy(a,id)}},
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
  const g=this.model,p=c?.by,eyes=p===(G.spec?.alive?G.spec:G.me);g.visible=!!c&&!c.gone&&!eyes;if(!g.visible)return;
  if(p){const k=p.crouch?.85:1.12;g.position.set(p.x-Math.sin(p.yaw)*.37,p.y+k,p.z-Math.cos(p.yaw)*.37);g.rotation.set(Math.PI/2,p.yaw,0,'YXZ')}else{g.position.set(c.x,World.ground(c.x,c.y+.5,c.z,.2)+.01,c.z);g.rotation.set(0,.4,0)}this.lamp.visible=!c.set||c.lit>0},
 money:n=>'$'+n.toLocaleString('en-US'),
 // Who, with what, whom. A burst mark stands for a head shot.
 feed(q,by,head){const row=UI.el('span','','kill'),name=a=>UI.el('b',a.name,this.side(a)),id=this.blast||!by?'grenade':held(by)?.id||'pickaxe';if(by)row.append(name(by));if(by||this.blast){const i=UI.el('img');i.src=UI.icon(id,0);i.alt=WEAPONS[id].n;row.append(i)}else row.append(UI.el('i','Bomb'));if(head)row.append(UI.el('i','HS'));row.append(name(q));UI.feed(row,by===G.me||q===G.me)},
 ICON:{hp:'M9 3h6v6h6v6h-6v6H9v-6H3V9h6z',sh:'M12 2l9 3v7c0 5-4 8-9 10-5-2-9-5-9-10V5z',helmet:'M3 15C3 8 7 4 12 4s9 4 9 11l-3 1v3h-4v-4H3z',kit:'M4 20L14 9M8 21L17 12M13 10l5-7 3 3-6 6z',c4:'M4 7h16v12H4zM8 7V4h8v3M8 12h3M14 12h2'},
 icon(k){const s=document.createElementNS('http://www.w3.org/2000/svg','svg'),p=document.createElementNS(s.namespaceURI,'path');s.setAttribute('viewBox','0 0 24 24');s.setAttribute('class',k);p.setAttribute('d',this.ICON[k]);s.append(p);return s},
 hud(){let h=$('bombhud');if(!h){const el=UI.el.bind(UI);h=el('div','','hud');h.id='bombhud';const side=s=>{const d=el('div','','team '+s);for(let i=0;i<this.SIZE;i++)d.append(el('i'));return d},top=el('div','','top'),mid=el('div','','mid'),life=el('div','','life');
   mid.append(el('b','','score mil'),el('span','','time'),el('b','','score sep'),el('small','','round'));top.append(side('mil'),mid,side('sep'));for(const k of['hp','sh']){const d=el('div','',k);d.append(this.icon(k),el('b'),el('u'));life.append(d)}life.lastChild.append(this.icon('helmet'));
   const cash=el('div','','cash');cash.append(el('b'),this.icon('kit'),this.icon('c4'));const end=el('div','','end');end.append(el('b'),el('span'));h.append(top,life,cash,el('span','','task'),end);$('arena').append(h)}
  const b=G.bomb,me=G.me,[top,life,cash,task,end]=h.children,[mil,time,sep,round]=top.children[1].children,put=(e,t)=>{if(e.textContent!==t)e.textContent=t},t=Math.ceil(Math.max(0,b.t)),s=this.side(me);h.className='hud '+s+' '+b.phase;
  put(mil,''+b.score.mil);put(sep,''+b.score.sep);put(round,b.phase==='buy'?'Buy time':'Round '+b.round);
  // One badge for each player: it goes dark when they die.
  for(const l of['mil','sep'])this.team(l).forEach((a,i)=>{const e=top.children[l==='mil'?0:2].children[i];put(e,a.alive?a.name[0]:'✕');const c=(a.alive?'':'dead')+(a===me?' me':l===s?' own':'');if(e.className!==c)e.className=c;if(l===s)e.style.setProperty('--k',a.hp+'%')});
  for(const[i,n]of[[0,me.hp],[1,me.sh]]){const e=life.children[i];put(e.children[1],''+Math.ceil(n));e.children[2].style.setProperty('--k',n+'%');e.classList.toggle('low',!i&&n<=25)}life.classList.toggle('helm',!!me.helmet);life.hidden=!me.alive;
  put(time,b.phase==='planted'?'BOMB '+b.c4.at:b.phase==='end'?'–':(t/60|0)+':'+String(t%60).padStart(2,'0'));
  put(cash.children[0],this.money(me.cash));cash.classList.toggle('kit',!!me.kit);cash.classList.toggle('c4',b.c4?.by===me);end.hidden=b.phase!=='end';if(b.phase==='end'){end.className='end '+b.msg[0];put(end.children[0],b.msg[1]);put(end.children[1],b.msg[2])}const w=me.task;task.hidden=!w;if(w){task.style.setProperty('--k',(100-w.left/w.total*100)+'%');put(task,(w.kind==='plant'?'Planting ':'Defusing ')+Math.max(0,w.left).toFixed(1)+' s')}}
};
// ---- the shop ----
// Whole loadouts at one press. A loadout is bought complete or not at all, and its price is on the button.
const Kits={
 READY:{Full:{mil:['m4','full','flash','smoke','kit'],sep:['rifle','full','flash','smoke']},Light:{mil:['smg','vest','flash'],sep:['uzi','vest','flash']},Saving:{mil:['vest'],sep:['vest']}},
 name:id=>Bomb.GEAR[id]?Bomb.GEAR[id][0]:WEAPONS[id]?.n||id,
 // What you hold now, as a list that can be bought again.
 worn(a){const out=[];for(const s of a.slots)if(s&&s.id!=='pickaxe'&&Bomb.PRICE[s.id]&&s.id!==Bomb.STARTS[Bomb.side(a)])for(let i=0;i<(s.n||1);i++)out.push(s.id);if(a.sh>0)out.push(a.helmet?'full':'vest');if(a.kit)out.push('kit');return out},
 // Tries the whole list on a copy of you: what is missing, what it costs, and the first thing that stands in the way.
 plan(a,ids){const me={...a,slots:a.slots.map(s=>s&&{...s}),cash:1e9},need=[];let no='';const left={};for(const id of ids)left[id]=(left[id]||0)+1;
  for(const id in left){let n=left[id];if(WEAPONS[id]?.thrown)n-=a.slots.find(s=>s?.id===id)?.n||0;for(let i=0;i<n;i++){const w=this.test(me,id);if(w==='Owned')break;if(w){no=no||(w==='Other side only'||w==='Military only'?this.name(id)+': '+w.toLowerCase():w);break}need.push(id)}}
  const cost=1e9-me.cash;if(!no&&!need.length)no='You have it all';if(!no&&cost>a.cash)no='You are '+Bomb.money(cost-a.cash)+' short';const lose=no?[]:[1,2].filter(i=>a.slots[i]&&me.slots[i]?.id!==a.slots[i].id&&a.slots[i].id!==Bomb.STARTS[Bomb.side(a)]).map(i=>this.name(a.slots[i].id));return{need,cost,no,lose}},
 test(me,id){const w=Bomb.why(me,id);if(w)return w;Bomb.buy(me,id);return''},
 buy(a,ids){const p=this.plan(a,ids);if(p.no)return false;if(a===G.me)SAVE.lastKit=[...ids];for(const id of p.need)Bomb.buy(a,id);store();return true},
 row(){const el=UI.el.bind(UI),me=G.me,s=Bomb.side(me),row=el('div','','kits'),add=(t,ids,saved)=>{const p=ids.length?this.plan(me,ids):{no:'Nothing bought yet',cost:0,need:[]},b=el('button'),list=ids.map(this.name).join(', ');b.disabled=!!p.no;b.append(el('b',t),el('span',ids.length&&p.cost?Bomb.money(p.cost):'–'),el('small',p.no||(p.lose?.length?'Replaces your '+p.lose.join(' and '):'Leaves '+Bomb.money(me.cash-p.cost))));b.title=list;b.setAttribute('aria-label',t+': '+(list||'empty')+'. '+(p.no||'Costs '+Bomb.money(p.cost)));b.onclick=()=>{if(p.lose?.length&&!b.sure){b.sure=true;b.classList.add('sure');b.querySelector('small').textContent='Press again: '+p.lose.join(' and ')+' will be gone';return}if(this.buy(me,ids))Buy.show()};row.append(b);return b};
  add('Rebuy last',SAVE.lastKit||[]);for(const n in this.READY)add(n,this.READY[n][s]);
  (SAVE.kits||[]).forEach((k,i)=>{const w=el('span','','kit');row.append(w);w.append(add([...new Set(k)].slice(0,3).map(this.name).join(' + ')||'Loadout '+(i+1),k,true));const x=el('button','✕','drop');x.setAttribute('aria-label','Delete saved loadout '+(i+1));x.onclick=()=>{SAVE.kits.splice(i,1);store();Buy.show()};w.append(x)});
  const now=this.worn(me),b=el('button','','save');b.disabled=!now.length||(SAVE.kits||[]).length>=3;b.append(el('b','＋ Save mine'),el('small',(SAVE.kits||[]).length>=3?'3 saved already':now.length?'Keep what I hold as a loadout':'Buy something first'));b.onclick=()=>{SAVE.kits=[...(SAVE.kits||[]),now];store();Buy.show()};row.append(b);return row}};
const Buy={on:false,
 // the gear has no 3D model, so it gets a drawing
 ART:(()=>{const vest='<path d="M20 5l5-2c1 6 13 6 14 0l5 2c0 8 2 11 6 14l-2 25H16l-2-25c4-3 6-6 6-14z" fill="#6f7650"/><path d="M19 24h26v16H19z" fill="#565c3e"/><path d="M21 27h6v10h-6zM29 27h6v10h-6zM37 27h6v10h-6z" fill="#7f875d"/><path d="M26 14h12v5H26z" fill="#8fb4d8"/>';return{vest,
  full:'<g transform="translate(-9 6) scale(.88)">'+vest+'</g><path d="M36 21c-1-12 6-18 13-18s14 6 13 18l-4 1v5h-4v-6H40z" fill="#7f875d"/><path d="M36 21c8-3 18-3 26 0l-4 1H40z" fill="#4a5036"/>',
  kit:'<g fill="none" stroke-linecap="round" stroke-width="6"><path d="M12 42C16 30 24 26 31 22" stroke="#d8482f"/><path d="M18 46C26 40 28 30 32 23" stroke="#b5371f"/></g><path d="M29 24l14-17c4 1 5 4 4 7L34 27z" fill="#c3cad2"/><path d="M29 20l22-7c3 3 2 6 0 8l-18 5z" fill="#98a2ad"/><circle cx="32" cy="23" r="3" fill="#4a525b"/>'}})(),
 open(){if(!G.bomb||!Bomb.canBuy(G.me))return;this.on=true;App.release();this.show();$('buymenu').hidden=false;document.exitPointerLock?.()},
 close(){if(!this.on)return;this.on=false;$('buymenu').hidden=true;PC.lock()},
 show(){let m=$('buymenu');const el=UI.el.bind(UI),me=G.me;if(!m){m=el('div');m.id='buymenu';m.className='ui';m.hidden=true;$('arena').append(m)}
  const head=el('header'),x=el('button','Done','ghost'),grid=el('div','','buygrid');x.onclick=()=>this.close();head.append(el('h2','Buy'),el('b',Bomb.money(me.cash)),x);
  const card=(id,name,sub)=>{const b=el('button'),no=Bomb.why(me,id),i=el('img');b.disabled=!!no;i.src=this.ART[id]?'data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 48">'+this.ART[id]+'</svg>'):UI.icon(id,0);i.alt='';b.append(i);b.append(el('b',name),el('span',Bomb.money(Bomb.cost(id,me))),el('small',no||sub));if(!no)b.title='Leaves '+Bomb.money(me.cash-Bomb.cost(id,me));b.onclick=()=>{if(Bomb.buy(me,id)){SAVE.lastKit=Kits.worn(me);store();this.show()}};return b};
  const kind=id=>({knife:'knife',smg:'SMG',launcher:'grenade'})[classOf(id)]||classOf(id);
  grid.append(...Object.keys(Bomb.GEAR).map(id=>card(id,Bomb.GEAR[id][0],Bomb.GEAR[id][2])),...Object.keys(Bomb.PRICE).filter(id=>Bomb.sells(me,id)).sort((a,b)=>Bomb.cost(a)-Bomb.cost(b)).map(id=>card(id,WEAPONS[id].n,Nades.SAYS[id]||kind(id)+' · kill pays $'+Bomb.KILL[classOf(id)])));
  m.replaceChildren(head,el('h3','Quick buy'),Kits.row(),el('h3','One by one'),grid)}};

// ---- plugging into the game ----
{const on=()=>!!(G&&G.bomb),busy=a=>on()&&(G.bomb.phase==='buy'||!!a.task);
 const move=moveActor;moveActor=function(a,wx,wz,o,dt){if(on()){if(a.task&&a===G.me&&(Math.hypot(wx,wz)>.3||o.jump))a.task=null;if(busy(a)){a.vx=a.vz=0;return move(a,0,0,{crouch:!!a.task},dt)}}return move(a,wx,wz,o,dt)};
 const fire=attack;attack=function(a,aim){if(on()&&(busy(a)||a===G.me&&Buy.on))return;return fire(a,aim)};
 const hit=damage;damage=function(q,n,by,head,raw,part){if(!on())return hit(q,n,by,head,raw);if(G.bomb.phase==='buy')return;
  // The knife: a slash hurts, one in the back finishes it.
  if(by&&by!==q&&!Bomb.blast&&held(by)?.id==='pickaxe'){const d=Math.atan2(q.x-by.x,q.z-by.z)-q.yaw;n=Math.cos(d)>.35?180:45}
  if(!raw)n=Bomb.armour(q,n,by,part);const was=q.alive;hit(q,n,by,head,true);if(was&&!q.alive){Bomb.killed(q,by,head);Ragdoll.add(q,by&&by!==q?by:G.bomb.c4,part,Bomb.blast||!by?6:undefined)}};
 const boom=explode;explode=function(...a){Bomb.blast=true;try{return boom(...a)}finally{Bomb.blast=false}};
 const can=Revive.can;Revive.can=function(a){return!on()&&can.call(this,a)};
 const follow=Party.follow;Party.follow=function(a){if(!on())return follow.call(this,a)};
 const think=Bots.think;Bots.think=function(a){think.call(this,a);if(on())Bomb.think(a)};
 const brain=Bots.update;Bots.update=function(a,dt){if(on()){if(G.bomb.phase==='buy'){moveActor(a,0,0,{},dt);return}
   // Someone in the middle of planting or defusing looks up only when shot at with time to spare.
   if(a.task){if(a.bot.hurt>3.6&&a.task.left>1.5&&(G.bomb.phase!=='planted'||G.bomb.t-a.task.left>4))a.task=null;else{moveActor(a,0,0,{crouch:true},dt);a.pitch=-.9;return}}}brain.call(this,a,dt)};
 const usable=Match.usable;Match.usable=function(){if(!on())return usable.call(this);const me=G.me;if(!me.alive||Buy.on||me.task)return null;if(Bomb.canPlant(me))return{icon:'pickup',label:'Plant the bomb',run:()=>Bomb.start(me)};if(Bomb.canDefuse(me))return{icon:'pickup',label:'Defuse ('+(me.kit?Bomb.KIT:Bomb.DEFUSE)+' s)',run:()=>Bomb.start(me)};
  return usable.call(this)||(Bomb.canBuy(me)?{icon:'trade',label:'Buy weapons',run:()=>Buy.open()}:null)};
 // Emoting would show you from outside.
 const emote=Emotes.play,wheel=Emotes.toggle;Emotes.play=function(id){if(!on())emote.call(this,id)};Emotes.toggle=function(){if(!on())wheel.call(this)};
 const tool=Shop.tool;Shop.tool=function(a){return on()&&App.running?'pickaxe-knife':tool.call(this,a)};
 const playing=PC.playing;PC.playing=function(){return!Buy.on&&playing.call(this)};
 const lock=PC.lock;PC.lock=function(){if(!Buy.on)lock.call(this)};
 const home=App.home;App.home=function(){Buy.close();$('arena').classList.remove('bomb');home.call(this)};
 const play=App.play;App.play=function(){Buy.close();$('arena').classList.remove('bomb');play.call(this)};
 // The knife has moves of its own (see Rig.TOOL for what the numbers mean): one hand, the other up in front of the chest. Two cuts take turns:
 // from high on the right down across to the left, palm up, then back from the left to the right, palm down. The edge always leads.
 {const tool=Rig.TOOL,knife={one:true,guard:[.13,.27,.27],beat:{body:[0,.06,.14,.2,.46],hands:[0,.07,.15,.21,.5],tool:[0,.085,.16,.225,.54]},
   view:[[-.19,-.16,.4,-1.15,.25,1.3,0,0],[-.27,-.06,.36,-.95,-.35,1.05,-.1,-.4],[-.1,-.12,.47,-.5,.5,1.3,.12,.15],[.1,-.165,.44,-.25,1.05,1.3,.2,.45]],
   view2:[[-.19,-.16,.4,-1.15,.25,1.3,0,0],[.06,-.19,.4,-.95,1.0,-.7,.05,.4],[-.07,-.17,.5,-1.0,.7,-.55,.1,0],[-.26,-.15,.46,-1.15,-.1,-.6,0,-.4]],
   body:[[-.2,.16,.3,-.7,.45,.25,0,0],[-.42,.36,.12,-.9,-.6,1.05,-.15,-.65],[-.12,.28,.44,-.2,.2,1.35,.2,.2],[.14,.12,.34,.05,.95,1.5,.3,.7]],
   body2:[[-.2,.16,.3,-.7,.45,.25,0,0],[.1,.24,.27,-.3,1.1,-1.05,.1,.6],[-.1,.27,.45,-.2,.5,-1.35,.15,0],[-.46,.34,.26,-.3,-.5,-1.5,0,-.6]]};Object.defineProperty(Rig,'TOOL',{get:()=>on()&&App.running?knife:tool});
  const hold=Grip.hold;Grip.hold=function(id){return hold.call(this,id==='pickaxe'&&Rig.TOOL.one?'knife':id)}}
 addEventListener('keydown',e=>{if(!on()||!App.running||e.repeat)return;const k=Keys.of(e);if(Buy.on&&(k==='escape'||k===SAVE.keys.creative||k===SAVE.keys.use)){Buy.close();e.stopImmediatePropagation();e.preventDefault()}else if(!Buy.on&&k===SAVE.keys.creative&&!App.paused())Buy.open()},true);
 // The knife is the pickaxe slot with another model. It is not for sale.
 PICKAXES['pickaxe-knife']={n:'Combat knife',npc:true,about:'Issued in Bomb Defusal.'};
 Guns['pickaxe-knife']=A=>{const g=new Geo(),S='#c9d0d8',D='#23272c';g.rod('matte',D,[0,0,-.105],[0,0,.03],.0165,.015,12);for(let i=0;i<5;i++)g.rod('matte','#30363d',[0,0,-.09+i*.024],[0,0,-.081+i*.024],.0182,.0182,12);g.ball('metal',S,0,0,-.108,.017,.02,.01,{rows:6,seg:12});
  g.cbox('metal','#4a5058',0,0,.037,.014,.075,.012,{c:.004});g.prism('metal',S,[[.042,-.019],[.2,-.019],[.226,-.012],[.25,.012],[.19,.017],[.042,.017]],.0055,0,.002);g.cbox('matte','#8d959e',0,.006,.115,.0062,.005,.12,{c:.001});return{body:g,mag:new Geo(),act:new Geo(),muzzle:.24,fore:[0,0,.2],sight:.06}};
}
