'use strict';
// Played from inside Claudenite: your own character takes the wheel, and kilometres pay coins there. Alone, all of this stays quiet.
const Link={on:false,coins:0,fig:null,
 init(){if(parent===self||!/[?&]claudenite/.test(location.search))return;this.on=true;document.documentElement.classList.add('linked');
  addEventListener('message',e=>{if(e.source!==parent||!e.data)return;const d=e.data;if(d.rally==='hello')this.meet(d);else if(d.rally==='paid'){this.coins=d.coins;this.purse();toast('+'+d.got+' coins')}});this.tell({rally:'ready'});this.purse()},
 tell(m){if(this.on)parent.postMessage(m,'*')},
 purse(){$('#purse').textContent=this.coins?this.coins+' coins':''},
 meet(d){this.coins=d.coins||0;this.purse();const lin=c=>new THREE.Color(c).convertSRGBToLinear();if(d.volume!==undefined&&!localStorageHas()){S.volume=d.volume}if(d.quality&&!localStorageHas()&&PRE[d.quality]){const{scale,ao,soft,shadows,reflections,hazeOn,clouds,blur}=PRE[d.quality];Object.assign(S,{quality:d.quality,scale,ao,soft,shadows,reflections,hazeOn,clouds,blur});apply()}
  if(d.glove)Cockpit.mats.glove.color.copy(lin(d.glove));if(d.sleeve)Cockpit.mats.suit.color.copy(lin(d.sleeve));
  if(d.pos){const g=new THREE.BufferGeometry(),c=new Float32Array(d.col.length);for(let i=0;i<c.length;i++)c[i]=Math.pow(d.col[i]/255,2.2);g.setAttribute('position',new THREE.BufferAttribute(d.pos,3));g.setAttribute('normal',new THREE.BufferAttribute(d.nor,3));g.setAttribute('color',new THREE.BufferAttribute(c,3));g.computeBoundingBox();this.fig=new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.75,side:THREE.DoubleSide}));this.fig.castShadow=true;this.seat()}},
 // The figure arrives sitting, hips at the origin, facing +z. Tall hats are made to fit under the roof.
 seat(){if(!this.fig)return;for(const c of G.cars)c.crew.visible=true;const c=G.cars[G.pick],b=this.fig.geometry.boundingBox,room=c.roof-.05-.44,k=Math.min(.92,room/b.max.y);c.crew.visible=false;this.fig.scale.setScalar(k);this.fig.rotation.y=Math.PI;this.fig.position.set(-.32,.44,.16);c.driver.add(this.fig)},
 km(pos){this.tell({rally:'km',pos})},escaped(){this.tell({rally:'escaped'})},exit(){this.tell({rally:'exit',km:(G.km||0)})}
};
const localStorageHas=()=>{try{return!!localStorage.rally_set}catch(e){return false}};
