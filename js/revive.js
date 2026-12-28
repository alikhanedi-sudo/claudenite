'use strict';
// Downed teammates: instead of being eliminated they crawl and slowly bleed out, and a teammate with a bandage can get them back up.
const Revive={
 HP:45,TIME:2.5,REACH:2.2,BLEED:2,
 standing:(q,a)=>q!==a&&q.alive&&!q.down&&Party.friends(q,a),
 // Somebody must still be on their feet to help. Online players are left as they were.
 can(a){return!a.down&&!a.st&&!a.net&&!Online.on&&!!a.team&&G.actors.some(q=>this.standing(q,a))},
 knock(a,by){Object.assign(a,{down:true,downBy:by&&by!==a?by:null,hp:100,sh:0,os:0,sel:0,reload:0,use:0,slide:0,crouch:false,emote:null,zip:null,mantle:null,revive:null});
  if(a===G.me){G.aim=false;G.piece=null;if(G.car)Creative.exit();say('You are down. A teammate with a bandage can revive you')}
  UI.feed((a.downBy?a.downBy.name:'The storm')+' knocked down '+a.name,by===G.me||a===G.me)},
 // Once nobody in a team is standing, everyone lying in it is out.
 wipe(dead){if(!dead.team||G.actors.some(q=>this.standing(q,dead)))return;for(const q of G.actors)if(q.alive&&q.down&&Party.friends(q,dead))damage(q,999,q.downBy,false,true)},
 near(a){let best=null,d=this.REACH;for(const q of G.actors){if(!q.alive||!q.down||!Party.friends(q,a))continue;const k=dist(a,q);if(k<d&&Math.abs(q.y-a.y)<1.6){d=k;best=q}}return best},
 bandage:a=>a.slots.findIndex(s=>s&&s.id==='bandage'),
 start(a,t){if(a.down||a.revive?.t===t)return;if(this.bandage(a)<0){if(a===G.me)say('You need a bandage to revive');return}a.revive={t,left:this.TIME};a.use=a.reload=0;a.emote=null},
 tick(a,dt){
  if(a.down){a.hp-=this.BLEED*dt;a.revive=null;if(a.hp<=0){a.hp=0;damage(a,1,a.downBy,false,true)}return}
  const r=a.revive;if(!r)return;const i=this.bandage(a);if(!a.alive||!r.t.alive||!r.t.down||i<0||dist(a,r.t)>this.REACH+.4){a.revive=null;return}
  if((r.left-=dt)>0)return;a.revive=null;if(--a.slots[i].n<=0){a.slots[i]=null;if(a.sel===i)a.sel=0}
  Object.assign(r.t,{down:false,downBy:null,hp:this.HP,calm:0});Sound.tone(520,.25,a===G.me||r.t===G.me?.2:0);if(a===G.me)say(r.t.name+' is back up');else if(r.t===G.me)say(a.name+' revived you')},
 // AI teammates: a downed one crawls to a friend; one with a bandage goes to revive whoever is close and not under their nose an enemy.
 bot(a,dt){const b=a.bot;let to=null,hold=false;
  if(a.down){let d=60;for(const q of G.actors)if(this.standing(q,a)&&dist(a,q)<d){d=dist(a,q);to=q}hold=!to||d<1.2}
  else{if(!a.team||a.st||this.bandage(a)<0||b.target&&dist(a,b.target)<18){a.revive=null;return false}
   let d=40;for(const q of G.actors)if(q.alive&&q.down&&Party.friends(q,a)&&dist(a,q)<d){d=dist(a,q);to=q}if(!to)return false;hold=d<this.REACH-.4;if(hold)this.start(a,to)}
  const x=to?to.x-a.x:0,z=to?to.z-a.z:0,l=Math.hypot(x,z)||1;if(to)a.yaw=turnTo(a.yaw,Math.atan2(x,z),Math.min(1,dt*7));
  const hit=moveActor(a,hold?0:x/l,hold?0:z/l,{sprint:!a.down&&l>8,crouch:!a.down&&hold,jump:!!b.bump},dt);b.bump=!!hit&&!hold&&!a.down;return true}
};
{const think=Bots.update;Bots.update=function(a,dt){if(!Revive.bot(a,dt))think.call(this,a,dt)}}
