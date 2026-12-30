'use strict';
// Exploration: the island as it would be with nobody on it. No towns, roads or anything built, no rivals, storm or clock, and empty hands.
const TOWNS=POIS.slice();
const Explore={
 // Woods first and far thicker, then open country with room to walk.
 plant(){Land.paths(this);Explore.trails(this);
  const clear=(x,z,fn,size=1.8,gap=1.6)=>this.lot(x,z,size,size,fn,gap);
  const many=(n,ok,fn,size,gap)=>{for(let i=0,t=0;i<n&&t<n*25;t++){const x=R(-SIZE+12,SIZE-12),z=R(-SIZE+12,SIZE-12);if(coastDist(x,z)>5&&ok(x,z)&&clear(x,z,fn,size,gap))i++}};
  const cold=(x,z)=>snowAt(x,z)>.5,dry=(x,z)=>desertAt(x,z)>.5,green=(x,z)=>!cold(x,z)&&!dry(x,z)&&ashAt(x,z)<.4,any=()=>true,tree=(x,z)=>this.tree(x,z),bush=(x,z)=>this.bush(x,z);
  for(const[fx,fz,r,n]of FORESTS)for(let i=0,t=0;i<n*1.2&&t<n*6;t++){const a=R(0,6.283),d=Math.sqrt(Math.random())*r*1.2,x=fx+Math.cos(a)*d,z=fz+Math.sin(a)*d;if(!dry(x,z)&&clear(x,z,tree))i++}
  many(1000,green,tree);many(450,cold,tree);many(320,dry,tree);many(130,any,(x,z)=>this.bare(x,z));
  many(700,any,(x,z)=>this.rock(x,z,R(.8,this.height(x,z)>12?3.4:2.2)),3.4);many(420,dry,bush,1.4);many(900,green,bush,1.4);many(280,cold,bush,1.4);
  many(160,green,(x,z)=>this.add(x,this.height(x,z),z,R(2,5),.7,.7,'bark',{hp:60}),5)},
 // Footpaths from wood to wood, and from the woods to the foot of the mountains.
 trails(W){const near=(x,z,list)=>list.filter(q=>Math.hypot(q[0]-x,q[1]-z)>60).sort((a,b)=>Math.hypot(a[0]-x,a[1]-z)-Math.hypot(b[0]-x,b[1]-z)),from=Land.trails.length;
  const add=(x,z,q)=>{const l=Land.wander(x,z,q[0],q[1]);if(l.length>6)Land.trails.push(l)};
  for(const[x,z]of FORESTS)for(const q of near(x,z,FORESTS).slice(0,3))add(x,z,q);
  for(const[x,z,r,way]of Land.ways){const q=near(x,z,FORESTS)[0];add(x+Math.cos(way)*r*.95,z+Math.sin(way)*r*.95,q)}
  for(const l of Land.trails.slice(from))for(let i=1;i<l.length;i++){const[a,b]=l[i-1],[c,d]=l[i];for(let k=0;k<3;k++){const x=mix(a,c,k/3),z=mix(b,d,k/3);W.claim(x-1,z-1,x+1,z+1)}}},
 // You wake up somewhere on a path.
 begin(){const me=G.me,l=pick(Land.trails.filter(l=>l.length>12))||[[0,0],[0,4]],i=l.length>>1,[x,z]=l[i],q=l[i+1]||l[i-1];
  G.phase='play';G.rules.build=false;G.rules.god=true;Object.assign(me,{st:null,x,z,sel:0,slots:[null,null,null,null,null,null],mats:0});me.y=World.ground(x,World.height(x,z)+1,z,.5);
  G.yaw=me.yaw=Math.atan2(q[0]-x,q[1]-z);G.pitch=-.05;$('arena').classList.add('explore');this.from=R(0,6.283);say('No rivals and no storm. Walk wherever you like');UI.toastT=6},
 // Nothing can hurt you and you never tire. The clouds slowly gather and clear again.
 update(dt){const me=G.me;me.alive=true;me.hp=100;me.stamina=100;G.rules.sky=.06+.3*(.5-.5*Math.cos(G.t/200+this.from));tickActor(me,dt)}
};
{const gen=World.generate;World.generate=function(mode){POIS.length=0;if(mode!=='explore'){POIS.push(...TOWNS);return gen.apply(this,arguments)}
  // the same land, with the towns, the roads and everything beside them left out
  const roads=this.roads,scatter=this.scatter,plan=Stops.plan;this.roads=()=>{};this.scatter=Explore.plant;Stops.plan=()=>[];
  try{return gen.apply(this,arguments)}finally{this.roads=roads;this.scatter=scatter;Stops.plan=plan}};
 const hints=PC.hints;PC.hints=function(){hints.call(this);if(G?.mode!=='explore')return;const n=a=>keyName(SAVE.keys[a]).toUpperCase();$('keys').textContent=[n('sprint')+' sprint',n('jump')+' jump',n('crouch')+' crouch or slide',n('map')+' map',n('view')+' view',n('emote')+' emote','ESC pause'].join('  ·  ')};
 const css=document.createElement('style');css.textContent='#arena.explore :is(#hotbar,#ammo,#stats,#timer,#vitals,#matbar,#safe,#fire,#aim,#reload,#bagbtn,#pingb,#buildb,#cross,#marker){display:none!important}';document.head.append(css)}
