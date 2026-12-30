'use strict';
// Solo, duo, trio and squad. Everyone on the island plays in teams of the size you pick: they land together, stay together and come when one of them finds a fight.
const Teams={
 NAMES:['','Solo','Duo','Trio','Squad'],
 size(){return Party.list().length+1},
 name(n=this.size()){return this.NAMES[n]},
 // Picking a size fills the empty places with AI teammates, or sends the last ones home.
 set(n){const p=Party.list();while(p.length>n-1)p.pop();const free=Object.keys(CREW).filter(id=>!p.includes(id));while(p.length<n-1)p.push(free.splice(Math.random()*free.length|0,1)[0]);SAVE.party=p;store()},
 // How many play: as close to 40 as whole teams allow.
 players(n){return 60-60%n},
 form(){const n=G.squad=Party.modes.includes(G.mode)?this.size():1;G.crews=[];if(n<2)return;const others=G.actors.filter(a=>a!==G.me&&!a.mate);
  for(let i=0;i<others.length;i+=n){const crew=others.slice(i,i+n),lead=crew[0];G.crews.push(crew);crew.forEach((a,k)=>{a.team=2+i/n;a.crew=crew;a.place=k;if(k){a.bot.jumpAt=Math.min(.94,lead.bot.jumpAt+k*.004);a.bot.land={x:lead.bot.land.x+Math.cos(k*2.1)*9,z:lead.bot.land.z+Math.sin(k*2.1)*9}}})}},
 // Teams, other than yours, that still have somebody standing.
 left(){return G.squad>1?G.crews.reduce((n,c)=>n+(c.some(a=>a.alive)?1:0),0):G.actors.reduce((n,a)=>n+(a.alive&&a!==G.me&&!a.mate?1:0),0)},
 field(){return G.squad>1?G.crews.length+1:G.actors.length},
 // With nothing better to do, a bot helps a teammate who is fighting, or closes up to whoever leads.
 follow(a){const b=a.bot;if(a.st||b.box||b.target||['heal','cover','rotate','fight','siege'].includes(b.mode))return;let help=null,hd=70;for(const q of a.crew)if(q!==a&&q.alive&&q.bot.target?.alive){const d=dist(a,q);if(d<hd){hd=d;help=q}}
  if(help&&Bots.bestSlot(a,30)){const t=help.bot.target;b.last={x:t.x+R(-3,3),y:t.y,z:t.z+R(-3,3)};b.lost=0;if(b.mode!=='investigate')b.via=null;b.mode='investigate';return}
  const lead=a.crew.find(q=>q.alive);if(lead===a||lead.st||b.mode==='investigate')return;const d=dist(a,lead),far=b.goal?dist(b.goal,lead):99;if(b.mode==='loot'&&far<26&&d<36)return;
  if(d>13||b.mode!=='loot'&&far>16){const k=a.place*2.1+.6;b.mode='patrol';b.goal={x:lead.x+Math.cos(k)*6,z:lead.z+Math.sin(k)*6}}}
};
{const think=Bots.think;Bots.think=function(a){think.call(this,a);if(a.crew)Teams.follow(a)};
 const hear=Bots.hear;Bots.hear=function(src){if(!src.team)return hear.call(this,src);const was=[];for(const q of G.actors)if(q.bot&&Party.friends(q,src)&&q.alive){was.push(q);q.alive=false}try{hear.call(this,src)}finally{for(const q of was)q.alive=true}};
 const modes=Lobby.modes;Lobby.modes=function(){modes.call(this);const on=Party.modes.includes(SAVE.mode),box=$('teamopts');box.hidden=!on;if(!box.firstChild)for(let n=1;n<5;n++){const b=UI.el('button',Teams.NAMES[n]);b.dataset.team=n;b.onclick=()=>{Sound.click();Teams.set(n);Lobby.crew();Lobby.refresh()};box.append(b)}
  for(const b of box.children)b.setAttribute('aria-pressed',+b.dataset.team===Teams.size())};
 const fresh=Lobby.refresh;Lobby.refresh=function(){fresh.call(this);if(Online.on||!Party.modes.includes(SAVE.mode))return;const n=Teams.size(),p=Party.list();$('modeopts').textContent=Teams.name()+' · '+(n>1?Teams.players(n)/n+' teams of '+n:Teams.players(n)+' players');$('statussub').textContent=n>1?Teams.name()+' · you, '+p.map(id=>CREW[id].n).join(', '):'Solo · tap a + to add teammates'}}
