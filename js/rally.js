'use strict';
// Golden Rally, a game mode of its own, picked in the mode list like the others. It builds no match: Play shows the race over the lobby.
// The race is the separate game in rally/, shown in a frame; the two talk with messages (rally/js/link.js is the other end).
const Rally={
 on:false,frame:null,PAY:5,FIRST:5,ESCAPE:10,
 // ---- your character, sitting, as one plain mesh ----
 figure(){const V=View,made=V.made,scene=V.scene,a=makeActor('Driver',0x4b5d78,null);let v;try{a.outfit=SAVE.outfit;Object.assign(a,{x:0,y:0,z:0,st:null,yaw:0});V.made=1e4;v=V.fighter(a);
   v.o.position.set(0,0,0);v.o.rotation.set(0,0,0);v.chute.visible=v.flash.visible=v.far.visible=v.hand.visible=false;v.root.visible=v.j.head.visible=true;v.root.rotation.x=0;v.root.position.set(0,0,0);if(v.gun)v.gun.visible=false;V.ownHead?.(v,false);for(const m of v.j.arms)m.upper.visible=m.fore.visible=true;
   const P=Rig.emotePose({emote:'wave',et:0}),S=Rig.SHOULDER;P.openR=P.openL=false;P.handL=P.handR=[0,0,0];P.hips={y:.5,x:0,z:0,rot:[-.2,0,0]};P.torso=[.04,0,0];P.chest=[.04,0,0];P.head=[.12,0,0];P.shL=P.shR=[0,0];Rig.reach(P,1,[.13,.12,.62,0,.05]);Rig.reach(P,-1,[-.13,.12,.62,0,-.05]);
   P.armR=Rig.ik([-S[0],S[1],S[2]],[-.17,.2,.4],[-1,-.8,-.2]);P.armL=Rig.ik([S[0],S[1],S[2]],[.17,.2,.4],[1,-.8,-.2]);for(let i=0;i<40;i++)V.pose(v,P,.05);
   v.o.updateMatrixWorld(true);const pos=[],nor=[],col=[],p=new THREE.Vector3(),n=new THREE.Vector3(),t=new THREE.Vector3(),m4=new THREE.Matrix4(),nm=new THREE.Matrix3();
   const seen=o=>{for(;o&&o!==v.o;o=o.parent)if(!o.visible)return false;return true};
   v.o.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||!seen(o))return;const g=o.geometry,A=g.attributes,raw=A.position;if(!raw)return;const ix=g.index,count=ix?ix.count:raw.count,base=o.material.color||{r:1,g:1,b:1},start=pos.length;let B=null;if(o.isSkinnedMesh){const s=o.skeleton;B=s.bones.map((b,i)=>new THREE.Matrix4().multiplyMatrices(b.matrixWorld,s.boneInverses[i]))}else nm.getNormalMatrix(o.matrixWorld);
    const W=A.skinWeight,J=A.skinIndex,get=['getX','getY','getZ','getW'],wk=W&&W.normalized&&W.array instanceof Uint8Array?1/255:1;for(let k=0;k<count;k++){const i=ix?ix.getX(k):k;p.fromBufferAttribute(raw,i);n.fromBufferAttribute(A.normal,i);
     if(B){const e=m4.elements;e.fill(0);let sum=0;for(let u=0;u<4;u++){const w=W[get[u]](i)*wk;if(!w)continue;sum+=w;const b=B[J[get[u]](i)].elements;for(let q=0;q<16;q++)e[q]+=b[q]*w}if(sum)for(let q=0;q<16;q++)e[q]/=sum;p.applyMatrix4(m4);const l=n.clone();n.set(e[0]*l.x+e[4]*l.y+e[8]*l.z,e[1]*l.x+e[5]*l.y+e[9]*l.z,e[2]*l.x+e[6]*l.y+e[10]*l.z).normalize()}else{p.applyMatrix4(o.matrixWorld);n.applyMatrix3(nm).normalize()}
     pos.push(p.x,p.y-.5,p.z);nor.push(n.x,n.y,n.z);const c=A.color;col.push((c?c.getX(i):1)*base.r*255,(c?c.getY(i):1)*base.g*255,(c?c.getZ(i):1)*base.b*255)}});
   // the pack would stick through the seat
   const P2=[],N2=[],C2=[];for(let i=0;i<pos.length;i+=9){if(pos[i+2]<-.2&&pos[i+5]<-.2&&pos[i+8]<-.2)continue;for(let k=0;k<9;k++){P2.push(pos[i+k]);N2.push(nor[i+k]);C2.push(Math.max(0,Math.min(255,col[i+k])))}}
   return{pos:new Float32Array(P2),nor:new Float32Array(N2),col:new Uint8Array(C2)}}catch(e){console.warn('Rally driver:',e);return{}}finally{V.made=made;if(v){scene.remove(v.o)}}},
 // ---- the race ----
 open(){if(this.on)return;Lobby.closeOver();Sound.hum?.(false);this.driver=this.figure();this.on=true;this.won=0;this.last=0;document.exitPointerLock?.();Sound.film=true;Sound.muted=true;Sound.volume();
  const b=this.box=UI.el('div','','rallybox'),f=this.frame=document.createElement('iframe');f.title='Golden Rally';f.allow='autoplay; fullscreen; gamepad';f.src='rally/index.html?claudenite=1';b.append(f);document.body.append(b);f.onload=()=>f.focus();
  // if the race cannot start, there is always a way back
  this.late=setTimeout(()=>{const x=UI.el('button','Back to Claudenite','rallyback');x.onclick=()=>this.close();b.append(x)},25000)},
 hear(e){if(!this.on||e.source!==this.frame.contentWindow||!e.data)return;const d=e.data,send=m=>this.frame.contentWindow.postMessage(m,'*');
  if(d.rally==='ready'){clearTimeout(this.late);const o=OUTFITS[SAVE.outfit]||{};send({rally:'hello',coins:SAVE.coins,volume:SAVE.volume,quality:SAVE.potato||SAVE.perf?'low':{low:'low',medium:'medium',high:'high'}[SAVE.quality]||(PC.on?'high':'medium'),glove:o.glove,sleeve:o.color,...this.driver});this.driver=null}
  // a kilometre at the limiter takes 30 seconds, so nothing honest comes faster than this
  else if(d.rally==='km'||d.rally==='escaped'){const t=performance.now(),k=d.rally;this.at=this.at||{};if(t-(this.at[k]||-1e9)<(k==='km'?24000:40000))return;this.at[k]=t;const got=k==='km'?this.PAY+(d.pos===1?this.FIRST:0):this.ESCAPE;SAVE.coins+=got;this.won+=got;Rank.gain(k==='km'?20:30);store();send({rally:'paid',got,coins:SAVE.coins})}
  else if(d.rally==='exit')this.close()},
 close(){if(!this.on)return;clearTimeout(this.late);this.box.remove();this.box=this.frame=null;this.on=false;Sound.film=false;Sound.muted=false;Sound.volume();App.last=performance.now();App.release();window.focus();Lobby.refresh();if(this.won)Lobby.toast('Golden Rally: +'+this.won+' coins');$('go').focus?.({preventScroll:true})}
};
{const play=App.play;App.play=function(){if(SAVE.mode==='rally'&&!Online.race)return Rally.open();return play.apply(this,arguments)};
 const launch=Lobby.launch;Lobby.launch=function(){if(!Rally.on)return launch.apply(this,arguments)};
 const paused=App.paused;App.paused=function(){return Rally.on||paused.call(this)};const frame=App.frame;App.frame=function(dt){if(!Rally.on)frame.call(this,dt)};
 const wake=Sound.wake;if(wake)Sound.wake=function(e){if(Rally.on)return;return wake.call(this,e)};
 addEventListener('message',e=>Rally.hear(e));
 const css=document.createElement('style');css.textContent='.rallybox{position:fixed;inset:0;z-index:60;background:#000}.rallybox iframe{position:absolute;inset:0;width:100%;height:100%;border:0}.rallyback{position:absolute;left:50%;bottom:12%;transform:translateX(-50%);min-height:44px;padding:0 1.4em;font:800 16px system-ui;border-radius:10px}';document.head.append(css)}
