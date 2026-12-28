'use strict';
// Vesna, the weapon trader of Dobra Voda. She is paid in tokens: one for every elimination in your previous match.
const TOKEN_PRICE=[1,2,3,5,7,10]; // by rarity, Common to Mythic
if(SAVE.tokens<0)SAVE.tokens=SAVE.history[0]?.kos||0; // your last match before this update counts too
OUTFITS.vesna={n:'Vesna',npc:true,color:'#f1e8d6',pants:'#3f6f7a',boot:'#5a3b24',gear:'#8a2f3a',glove:'#e8b08a',noPack:true,noVest:true,
 head(g){g.loft('cloth','#c8363a',[[.05,.1,.075,0,-.07],[.14,.13,.105,0,-.05],[.24,.132,.128,0,-.022],[.32,.108,.112,0,-.012],[.37,.035,.04,0,-.012]],{seg:24,sub:2,folds:[.03,120,0]});
  g.loft('cloth','#f2c53d',[[.262,.134,.14,0,-.006],[.282,.131,.137,0,-.007]],{seg:24,cap:false});for(let i=0;i<7;i++){const a=(i-3)*.32;g.ball('cloth',i%2?'#ffffff':'#ffd257',Math.sin(a)*.127,.3,Math.cos(a)*.124,.013,.013,.008,{rows:4,seg:8})}
  g.rod('cloth','#c8363a',[-.03,.03,.09],[-.075,-.06,.13],.024,.008,6);g.rod('cloth','#c8363a',[.03,.03,.09],[.075,-.06,.13],.024,.008,6);g.ball('cloth','#c8363a',0,.03,.095,.03,.026,.024,{rows:5,seg:10})}};
{const old=Rig.emotePose;Rig.emotePose=function(s){if(s.emote!=='stand')return old.call(this,s);
 const P=old.call(this,{emote:'wave',et:0}),t=s.et||0,S=this.SHOULDER,b=Math.sin(t*1.8)*.012;P.head=[Math.sin(t*.7)*.04,Math.sin(t*.45)*.18,0];P.torso=[.04+b,0,0];
 P.armR=this.ik([-S[0],S[1],S[2]],[-.27,.1+b,.3],[-1,-.6,-.4]);P.armL=this.ik([S[0],S[1],S[2]],[.27,.1+b,.3],[1,-.6,-.4]);return P}}
const Trader={
 view:null,
 // One gun of every rarity, different each match.
 stock(){if(G.stock)return G.stock;const ids=['smg','rifle','shotgun','sniper','launcher'];for(let i=ids.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[ids[i],ids[j]]=[ids[j],ids[i]]}ids.splice(Math.random()*3|0,0,'pistol');
  return G.stock=ids.map((id,r)=>({id:Content.variant(id)||Content.gun(['rifle']),r,price:TOKEN_PRICE[r],sold:false}))},
 free(){return G.rules.infinite},
 // The stall goes beside the spring. If a road or the shore is in the way, the next clear spot is used.
 place(p){const W=World;for(const[dx,dz]of[[-10,11],[-12,12],[-14,14],[-11,20],[-20,11],[11,-12],[14,-14],[-12,-12],[24,12],[-24,-14],[14,26]])if(W.lot(p.x+dx,p.z+dz,4.6,5.2,(x,z)=>{const y=W.height(x,z);
   W.trader={x,y,z};W.put('stall:0',x,z,{y,ry:Math.PI});W.solid(x,y,z-.55,3,1.1,.6);W.solid(x,y,z+.35,.7,1.8,.6);W.solid(x,y,z+1,3,2.3,.12);W.trim(x,y+.35,z+1,2.9,1.75,.1,'wood')}))return true;return false},
 near(me){const t=World.trader;return t&&Math.abs(me.y-t.y)<2?Math.hypot(me.x-t.x,me.z-t.z):1e9},
 // ---- picture ----
 build(){this.view=null;const t=World.trader;if(!t||!G.live)return;const made=View.made,npc=this.npc=makeActor('Vesna',0xf1e8d6,null);Object.assign(npc,{x:t.x,y:t.y,z:t.z+.35,yaw:Math.PI,st:null,outfit:'vesna'});View.made=4;const v=View.fighter(npc);View.made=made;
  v.o.position.set(npc.x,npc.y,npc.z);v.chute.visible=v.flash.visible=v.hand.visible=v.far.visible=false;
  const extra=new THREE.Group();extra.position.set(t.x,t.y,t.z);View.scene.add(extra);
  this.guns=this.stock().map((o,i)=>{const g=View.gun(o.id,o.r,false);g.scale.setScalar(.68);g.rotation.y=Math.PI/2;g.position.set(i%2?-1.2:.55,.85+(i>>1)*.5,.88);extra.add(g);g.visible=!o.sold;return g});
  const c=document.createElement('canvas');c.width=512;c.height=128;const q=c.getContext('2d');q.textAlign='center';q.lineJoin='round';q.strokeStyle='#111a2e';q.lineWidth=14;q.font='900 60px system-ui';q.strokeText('VESNA',256,58);q.fillStyle='#ffc43d';q.fillText('VESNA',256,58);q.font='800 34px system-ui';q.lineWidth=10;q.strokeText('Weapons for tokens',256,108);q.fillStyle='#fff';q.fillText('Weapons for tokens',256,108);
  const sign=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false}));sign.scale.set(3.2,.8,1);sign.position.set(0,3.3,0);extra.add(sign);
  this.view={v,extra,t:0,hello:0,met:false}},
 frame(dt){const w=this.view;if(!w)return;const me=G.spec&&G.spec.alive?G.spec:G.me,d=dist(this.npc,me),show=d<90&&me.st!=='ship';w.v.o.visible=w.extra.visible=show;if(!show)return;
  w.t+=dt;w.hello-=dt;if(d>30)w.met=false;else if(d<13&&!w.met&&!me.st){w.met=true;w.hello=2.2}
  // She turns to whoever is at the counter, but never her back to it.
  const face=d<13?Math.PI+clamp(Math.atan2(Math.sin(Math.atan2(me.x-this.npc.x,me.z-this.npc.z)-Math.PI),Math.cos(Math.atan2(me.x-this.npc.x,me.z-this.npc.z)-Math.PI)),-.9,.9):Math.PI;
  this.npc.yaw=turnTo(this.npc.yaw,face,Math.min(1,dt*5));w.v.o.rotation.y=this.npc.yaw;View.pose(w.v,Rig.emotePose({emote:w.hello>0?'wave':'stand',et:w.t}),dt)},
 // ---- buying ----
 buy(i){const o=this.stock()[i],me=G.me,free=this.free();if(!o||o.sold||!me.alive||!free&&SAVE.tokens<o.price)return false;
  if(!free){SAVE.tokens-=o.price;store()}o.sold=true;if(this.guns&&this.guns[i])this.guns[i].visible=false;
  const ammo=WEAPONS[o.id].ammo;me.ammo[ammo]+=AMMO_PACK[ammo]*2;
  if(give(me,o.id,o.r,1)){spawnLoot(me.x,me.y,me.z,{id:o.id,r:o.r});this.note='Your bag is full, so it is on the ground beside you.'}else this.note='Yours! It comes with '+AMMO_PACK[ammo]*2+' '+AMMO[ammo].toLowerCase()+' ammo.';
  Sound.tone(660,.25,.22);setTimeout(()=>Sound.tone(990,.35,.2),90);return true},
 open(){App.release();this.note='';this.draw();document.exitPointerLock?.()},
 draw(){const free=this.free(),head=UI.el('div','','shophead'),grid=UI.el('div','','items wares');head.style.width='100%';head.append(UI.el('b','Tokens to spend'),UI.el('span',free?'Free in Creative':'◆ '+SAVE.tokens));
  this.stock().forEach((o,i)=>{const b=UI.el('button','','item'),img=UI.el('img'),r=RARITY[o.r],poor=!free&&SAVE.tokens<o.price;img.src=UI.icon(o.id,o.r);img.alt='';b.style.borderColor=r.c;b.style.background='linear-gradient('+r.c+'55,#1d2945 75%)';
   const kind=UI.el('span',r.n);kind.style.color=r.c;b.append(img,UI.el('b',WEAPONS[o.id].n),kind,UI.el('span',o.sold?'Sold':free?'Take it':'◆ '+o.price+(poor?' · need '+(o.price-SAVE.tokens)+' more':'')));b.disabled=o.sold||poor;b.onclick=()=>{if(this.buy(i))this.draw()};grid.append(b)});
  UI.sheet('Vesna’s stall',[head,UI.el('p',this.note||(free?'Help yourself.':SAVE.tokens?'One token for every elimination in your last match. Spend them now: they are replaced when this match ends.':'No tokens left. Every elimination this match is a token for your next one.'),'note'),grid])}};
