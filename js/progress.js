'use strict';
// Levels, quests, the daily shop and your AI party. Everything here is earned by playing.
const DAY=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const WEEK=()=>{const d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()-(d.getDay()+6)%7);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
// The same day always gives the same picks, on every device.
const seeded=text=>{let h=2166136261;for(let i=0;i<text.length;i++)h=Math.imul(h^text.charCodeAt(i),16777619);return()=>{h=Math.imul(h^(h>>>15),2246822507);h=Math.imul(h^(h>>>13),3266489909);h^=h>>>16;return(h>>>0)/4294967296}};
const shuffled=(list,rnd)=>{const a=[...list];for(let i=a.length-1;i>0;i--){const j=rnd()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const LEVEL_COINS=25;
const Rank={
 need:l=>Math.min(1600,400+(l-1)*50),
 info(xp=SAVE.xp){let l=1,left=Math.max(0,xp|0);while(left>=this.need(l)){left-=this.need(l);l++}return{level:l,into:left,need:this.need(l)}},
 // Players from before levels existed start where their record puts them.
 start(){if(SAVE.xp<0)SAVE.xp=SAVE.played*90+SAVE.wins*400+SAVE.kos*35},
 gain(n){const a=this.info().level;SAVE.xp=Math.max(0,SAVE.xp)+Math.round(n);const b=this.info().level;if(b>a){SAVE.coins+=(b-a)*LEVEL_COINS;SAVE.rankUp=b;if(typeof App!=='undefined'&&App.running)UI.feed('Level '+b+'! +'+(b-a)*LEVEL_COINS+' coins',true)}return b-a}};
// id: [text, event, goal, coins, XP]
const DAILY={
 ko:['Eliminate 3 opponents','ko',3,30,200],damage:['Deal 400 damage','damage',400,25,180],head:['Land 4 headshot hits','head',4,30,200],chest:['Open 4 chests','chest',4,25,180],top:['Finish a match in the top 10','top10',1,30,220],
 play:['Play 2 matches','play',2,25,180],epic:['Pick up 2 Epic or better guns','epic',2,25,180],heal:['Use 3 healing items or shields','heal',3,20,150],emote:['Emote 3 times in a match','emote',3,15,120],target:['Hit 12 targets on the training range','target',12,20,150],run:['Clear 10 Deathrun levels','run',10,30,200],build:['Place 10 building pieces','build',10,20,150]};
const WEEKLY={
 ko:['Eliminate 20 opponents','ko',20,120,900],damage:['Deal 3,000 damage','damage',3000,100,800],win:['Win a match','win',1,120,900],chest:['Open 25 chests','chest',25,100,800],top:['Finish 5 matches in the top 10','top10',5,100,800],run:['Clear 60 Deathrun levels','run',60,100,800],play:['Play 10 matches','play',10,80,700],trade:['Buy 3 weapons from Vesna','trade',3,80,700]};
// name, what is counted, then steps of [goal, coins, XP]
const CAREER={
 kos:['Eliminations',()=>SAVE.kos,[[10,50,300],[50,100,600],[150,200,1000],[500,400,2000]]],wins:['Victories',()=>SAVE.wins,[[1,60,400],[5,150,900],[15,300,1500],[50,600,3000]]],
 played:['Matches played',()=>SAVE.played,[[10,50,300],[50,120,700],[150,250,1500]]],level:['Player level',()=>Rank.info().level,[[5,60,0],[10,120,0],[25,300,0],[50,600,0]]]};
const Quests={
 dirty:false,saveT:0,
 sync(){let q=SAVE.quests;if(!q||typeof q!=='object'||Array.isArray(q))q=SAVE.quests={};if(q.day!==DAY()){q.day=DAY();q.d={};for(const id of shuffled(Object.keys(DAILY),seeded('daily'+q.day)).slice(0,4))q.d[id]=0;this.dirty=true}
  if(q.week!==WEEK()){q.week=WEEK();q.w={};for(const id of shuffled(Object.keys(WEEKLY),seeded('weekly'+q.week)).slice(0,3))q.w[id]=0;this.dirty=true}q.m=q.m||{};return q},
 // Progress is a number; -1 means the reward was collected.
 list(){const q=this.sync(),out=[];for(const[set,table,key]of[['Daily',DAILY,'d'],['Weekly',WEEKLY,'w']])for(const id in q[key]){const t=table[id];if(!t)continue;const n=q[key][id];out.push({set,key,id,text:t[0],n:n<0?t[2]:Math.min(n,t[2]),goal:t[2],coins:t[3],xp:t[4],claimed:n<0,ready:n>=t[2]})}
  for(const id in CAREER){const[text,count,steps]=CAREER[id],k=q.m[id]||0,s=steps[Math.min(k,steps.length-1)],n=count(),done=k>=steps.length;out.push({set:'Career',key:'m',id,text:text+(done?'':' · step '+(k+1)+' of '+steps.length),n:Math.min(n,s[0]),goal:s[0],coins:s[1],xp:s[2],claimed:done,ready:!done&&n>=s[0]})}return out},
 ready(){return this.list().filter(q=>q.ready).length},
 add(ev,n=1){if(!(n>0))return;const q=this.sync();for(const[table,key]of[[DAILY,'d'],[WEEKLY,'w']])for(const id in q[key]){const t=table[id];if(!t||t[1]!==ev||q[key][id]<0)continue;const was=q[key][id];if(was>=t[2])continue;q[key][id]=Math.min(t[2],was+n);this.dirty=true;if(q[key][id]>=t[2]&&App.running){UI.feed('Quest complete: '+t[0],true);Sound.tone(880,.25,.14*SAVE.sfx/100);Sound.tone(1320,.35,.1*SAVE.sfx/100)}}},
 claim(key,id){const o=this.list().find(q=>q.key===key&&q.id===id);if(!o||!o.ready)return null;const q=SAVE.quests;if(key==='m')q.m[id]=(q.m[id]||0)+1;else q[key][id]=-1;SAVE.coins+=o.coins;const up=Rank.gain(o.xp);store();this.dirty=false;return{...o,up}},
 tick(dt){if(!this.dirty)return;this.saveT+=dt;if(this.saveT>8){this.saveT=0;this.dirty=false;store()}},
 left(week){const d=new Date(),e=new Date(d);e.setHours(24,0,0,0);if(week)e.setDate(e.getDate()+(7-(d.getDay()+6)%7)-1);return Math.max(0,e-d)}};
const timeLeft=ms=>{const m=Math.ceil(ms/60000),h=Math.floor(m/60);return h>=24?Math.floor(h/24)+'d '+h%24+'h':h?h+'h '+m%60+'m':m+'m'};
// ---- the shelves change every day at midnight ----
const Rotation={
 tier:it=>it.wins?5:!it.price||it.common?0:it.price<=150?1:it.price<=(it.pose?250:300)?2:it.price<=(it.pose?400:450)?3:4,
 today(){const day=DAY();if(this.day===day)return this.now;this.day=day;const rnd=seeded('shop'+day),fits=shuffled(Object.keys(OUTFITS).filter(id=>OUTFITS[id].price),rnd),moves=shuffled(Object.keys(EMOTES).filter(id=>EMOTES[id].price),rnd),picks=shuffled(Object.keys(PICKAXES).filter(id=>PICKAXES[id].price),rnd);
  const best=fits.findIndex(id=>OUTFITS[id].price>=450),lead=fits.splice(Math.max(0,best),1)[0];
  // New arrivals stay in the window until their date, the newest first.
  const late=Object.keys(OUTFITS).filter(id=>day<=OUTFITS[id].until).sort((a,b)=>OUTFITS[a].until<OUTFITS[b].until?1:OUTFITS[a].until>OUTFITS[b].until?-1:0),fresh=late[0],news=late.filter(id=>id!==lead);
  if(news.length){const rest=fits.filter(id=>!news.includes(id));fits.length=0;fits.push(...news,...rest)}
  return this.now={featured:[lead,fits[0]].sort((a,b)=>(b===fresh)-(a===fresh)).map(id=>['outfit',id]),daily:[...fits.slice(1,7).map(id=>['outfit',id]),...picks.slice(0,2).map(id=>['pickaxe',id]),...moves.slice(0,3).map(id=>['emote',id])]}}};
// ---- your party: AI teammates who drop with you, stay close and never shoot you ----
const CREW={nova:{n:'Nova',o:'nightglow'},brick:{n:'Brick',o:'ironknight'},juno:{n:'Juno',o:'lynx'},moss:{n:'Moss',o:'timberjack'},flake:{n:'Flake',o:'frostsage'},pip:{n:'Pip',o:'penguin'}};
const Party={
 MAX:3,modes:['br','zero'],
 list(){if(!Array.isArray(SAVE.party))SAVE.party=[];return SAVE.party=SAVE.party.filter((id,i,a)=>CREW[id]&&a.indexOf(id)===i).slice(0,this.MAX)},
 add(id){const p=this.list();if(CREW[id]&&!p.includes(id)&&p.length<this.MAX){p.push(id);store();return true}return false},
 remove(id){SAVE.party=this.list().filter(q=>q!==id);store()},
 mates(){return G?G.actors.filter(a=>a.mate):[]},
 friends:(a,b)=>!!(a&&b&&a!==b&&a.team&&a.team===b.team),
 enlist(){G.me.name=SAVE.name;if(!this.modes.includes(G.mode))return;const p=this.list();p.forEach((id,i)=>{const a=G.actors[i+1];if(!a)return;Object.assign(a,{name:CREW[id].n,outfit:CREW[id].o,mate:true,team:1});a.bot.jumpAt=9;a.bot.skill=1.05;a.bot.err=.016;a.slotNo=i});if(p.length)G.me.team=1},
 // They leave the plane right behind you and steer for the same spot.
 update(dt){const me=G.me;for(const a of this.mates()){if(!a.alive)continue;const k=a.slotNo;if(a.st==='ship'){if(me.st!=='ship'&&(a.wait=(a.wait??.35+k*.35)-dt)<=0)Match.leap(a)}else if(a.st){const q=k*2.1+.5;a.bot.land={x:me.x+Math.cos(q)*7,z:me.z+Math.sin(q)*7}}}},
 // With nobody to fight, come back to the player. Looting nearby is fine.
 follow(a){const b=a.bot,me=G.me;if(!me.alive||me.st||b.target||['heal','cover','rotate','fight'].includes(b.mode))return;const d=dist(a,me),far=b.goal?Math.hypot(b.goal.x-me.x,b.goal.z-me.z):99;
  if(b.mode==='loot'&&far<24&&d<34)return;if(b.mode==='investigate'&&d<30)return;const q=a.slotNo*2.1+.6;if(d>9||far>13){b.mode='patrol';b.last=null;b.goal={x:me.x+Math.cos(q)*5,z:me.z+Math.sin(q)*5}}},
 // ---- names over their heads and health in the corner ----
 hud(){const box=$('squad'),mates=App.running&&!G.run?this.mates():[];box.hidden=!mates.length;const tags=$('tags');tags.hidden=!mates.length||G.me.st==='ship'||!!G.takeoff;if(!mates.length)return;
  if(box.childElementCount!==mates.length||box.match!==G){box.match=G;box.replaceChildren(...mates.map(a=>{const d=UI.el('div'),i=UI.el('i');i.append(UI.el('u'));d.append(UI.el('b',a.name),i);return d}));tags.replaceChildren(...mates.map(a=>{const e=UI.el('span',a.name);return e}))}
  const w=Fast.w,h=Fast.h,v=this.v||(this.v=new THREE.Vector3());mates.forEach((a,i)=>{const d=box.children[i],hp=a.alive?a.hp:0,key=Math.ceil(hp)+'|'+Math.ceil(a.sh)+(a.down?'d':'');if(d.key!==key){d.key=key;d.className=a.down?'downed':a.alive?'':'out';d.lastChild.firstChild.style.width=hp+'%';d.lastChild.firstChild.style.background=a.down?'#ff5a4d':a.sh>0?'#4fb6ff':'#5fe07a'}
   const e=tags.children[i],far=dist(a,G.me);v.set(a.x,a.y+tall(a)+.38,a.z).project(View.cam);const on=a.alive&&!a.aboard&&a.st!=='ship'&&v.z<1&&Math.abs(v.x)<1.05&&Math.abs(v.y)<1.05;e.style.opacity=on?1:0;if(on){e.style.transform='translate('+((v.x+1)/2*w).toFixed(1)+'px,'+((1-v.y)/2*h).toFixed(1)+'px) translate(-50%,-100%)';const t=a.name+(a.down?' · DOWN':'')+(far>15?' '+Math.round(far)+'m':'');if(e.textContent!==t)e.textContent=t}})}};
// ---- listening in on the match ----
{const real=()=>G&&(G.mode==='br'||G.mode==='zero')&&G.phase!=='lobby';
 const hit=damage;damage=function(q,amount,by,head,...more){if(Party.friends(q,by))return;const count=by===G.me&&q!==by&&real()&&q.alive,before=q.hp+q.sh+q.os;hit(q,amount,by,head,...more);if(!count)return;const n=before-(q.hp+q.sh+q.os);if(n>0){Quests.add('damage',Math.round(n));if(head)Quests.add('head')}if(!q.alive)Quests.add('ko')};
 const open=openChest;openChest=function(a,c){const was=c.open;open(a,c);if(!was&&a===G.me&&real())Quests.add('chest')};
 const grab=take;take=function(a,l){const ok=grab(a,l);if(ok&&a===G.me&&real()&&WEAPONS[l.id]&&!WEAPONS[l.id].stack&&l.r>=3&&!l.mine){l.mine=true;Quests.add('epic')}return ok};
 const put=build;build=function(a,t,y,...tip){const n=G.builds.length,r=put(a,t,y,...tip);if(a===G.me&&real()&&G.builds.length>n)Quests.add('build');return r};
 const tick=tickActor;tickActor=function(a,dt){const using=a===G.me&&a.use>0&&held(a)&&HEALS[held(a).id];tick(a,dt);if(using&&!a.use&&real())Quests.add('heal')};
 const see=Bots.sees;Bots.sees=function(a,q){return!Party.friends(a,q)&&see.call(this,a,q)};
 const think=Bots.think;Bots.think=function(a){think.call(this,a);if(a.mate)Party.follow(a)};
 const trade=Trader.buy;Trader.buy=function(i){const ok=trade.call(this,i);if(ok&&!this.free())Quests.add('trade');return ok};
 const struck=Spawn.struck;Spawn.struck=function(b,by,n){struck.call(this,b,by,n);if(by===G.me)Quests.add('target')};
 const dance=Emotes.play;Emotes.play=function(id){dance.call(this,id);if(App.running&&G.me.emote&&G.me.alive&&G.phase!=='over')Quests.add('emote')};
 const run=Deathrun.update;Deathrun.update=function(dt){const r=G.run,at=r.at,done=r.done;run.call(this,dt);if(r.at>at){Quests.add('run',r.at-at);Rank.gain((r.at-at)*8*({easy:1,normal:1.5,hard:2}[r.diff]||1))}if(r.done&&!done){Quests.add('run');Rank.gain(60)}};
 const rec=Match.record;Match.record=function(place){rec.call(this,place);if(!this.counts())return;const first=place===1;G.xp=Math.round(300*(1-(place-1)/Teams.field())+G.me.kos*40+Math.min(200,G.t*.35)+(first?500:0));Quests.add('play');if(first)Quests.add('win');if(place<=10)Quests.add('top10');Rank.gain(G.xp);store()};
 Match.counts=()=>G.mode==='br'||G.mode==='zero'}
