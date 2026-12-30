'use strict';
// The storm's look: a procedural energy wall and a dashed ring on the ground around the next safe zone.
// Everything is computed in the shaders. Nothing here loads an image or allocates while playing.
const Storm={
 HEIGHT:190,LOW:-6,SPAN:70,wall:null,ring:null,key:'',time:0,
 PALETTE:{red:{deep:[.25,.01,.02],mid:[.90,.11,.08],hot:[1,.58,.46]},blue:{deep:[0,.08,.27],mid:[.04,.42,.95],hot:[.60,.88,1]}},
 // ---- energy wall ----
 WALL_V:`
varying vec3 vWorld;
void main(){
 vec4 w = modelMatrix * vec4( position, 1.0 );
 vWorld = w.xyz;
 vec4 p = projectionMatrix * viewMatrix * w;
 // The camera stops drawing the land a little past the fog. The storm has to be seen from anywhere, so it is
 // held just inside that limit instead of being cut off by it.
 p.z = min( p.z, p.w * 0.99995 );
 gl_Position = p;
}`,
 WALL_F:`
uniform float uTime, uSize, uCells, uLow, uSpan, uSea, uHeight;
uniform vec3 uDeep, uMid, uHot;
uniform sampler2D uGround;
varying vec3 vWorld;
float hash( vec2 p ){ p = fract( p * vec2( 0.1031, 0.1030 ) ); p += dot( p, p.yx + 33.33 ); return fract( ( p.x + p.y ) * p.x ); }
float noise( vec2 p ){ vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f );
 return mix( mix( hash( i ), hash( i + vec2( 1.0, 0.0 ) ), f.x ), mix( hash( i + vec2( 0.0, 1.0 ) ), hash( i + vec2( 1.0, 1.0 ) ), f.x ), f.y ); }
void main(){
 // How far this point is above the ground right here: the island's own heights, looked up per pixel.
 vec2 cell = ( ( vWorld.xz + uSize ) / ( 2.0 * uSize ) * ( uCells - 1.0 ) + 0.5 ) / uCells;
 float ground = max( texture2D( uGround, clamp( cell, 0.0, 1.0 ) ).r * uSpan + uLow, uSea );
 float up = vWorld.y - ground;
 if( up < -1.0 || up > uHeight ) discard;
 // Noise is taken from the world position, so the wall has no seam and the pattern never stretches as it shrinks.
 float broad = noise( vWorld.xz * 0.055 );
 #ifdef LITE
  float fine = broad;
 #else
  float fine = noise( vWorld.xz * 0.42 + 17.0 );
 #endif
 // Two sets of waves climbing at different speeds, bent out of line by the noise.
 float slow = 0.5 + 0.5 * sin( up * 0.17 - uTime * 2.1 + broad * 8.0 );
 float quick = 0.5 + 0.5 * sin( up * 0.41 - uTime * 4.6 + fine * 7.0 + broad * 5.0 );
 float energy = slow * slow * 0.65 + quick * quick * quick * 0.45;
 // Thin bright filaments with pulses running up them.
 #ifndef LITE
  float thread = smoothstep( 0.70, 0.96, fine );
  float pulse = fract( up * 0.016 - uTime * 0.55 + broad * 3.0 );
  energy += thread * ( 0.35 + 1.3 * pulse * pulse * pulse );
 #endif
 // The burning line where the storm meets the ground.
 float flicker = 0.86 + 0.14 * sin( uTime * 9.0 + broad * 30.0 );
 float core = exp( -abs( up ) * 1.7 ) * flicker;
 float halo = exp( -max( up, 0.0 ) * 0.17 );
 float sky = clamp( up / uHeight, 0.0, 1.0 );
 float fade = 1.0 - smoothstep( 0.12, 1.0, sky );
 vec3 color = mix( uDeep, uMid, clamp( 0.25 + energy * 0.75, 0.0, 1.0 ) ) + uHot * ( max( energy - 0.55, 0.0 ) * 0.55 + halo * 0.45 );
 color = mix( color, vec3( 1.0, 0.94, 0.90 ), clamp( core, 0.0, 1.0 ) );
 float alpha = clamp( 0.50 + energy * 0.30 + halo * 0.35, 0.0, 0.94 ) * fade * fade;
 gl_FragColor = vec4( color, max( alpha, clamp( core, 0.0, 1.0 ) ) );
}`,
 // ---- dashed ring ----
 RING_V:`
attribute vec2 aRing;
uniform vec3 uMid;
varying vec2 vRing;
varying float vFar;
void main(){
 vRing = aRing;
 // A fine line, widened only as much as distance needs to keep it from breaking up.
 vec3 q = position;
 float away = -( modelViewMatrix * vec4( q, 1.0 ) ).z;
 if( aRing.y <= 1.0 ) q.xz += normalize( q.xz - uMid.xz ) * ( aRing.y - 0.5 ) * ( 0.26 + clamp( away, 0.0, 260.0 ) * 0.004 );
 else q.y += ( aRing.y - 1.0 ) * 0.7;
 vec4 v = modelViewMatrix * vec4( q, 1.0 );
 vFar = -v.z;
 gl_Position = projectionMatrix * v;
}`,
 RING_F:`
uniform float uTime, uDashes;
uniform vec3 uColor;
varying vec2 vRing;
varying float vFar;
void main(){
 float d = abs( fract( vRing.x * uDashes - uTime * 0.06 ) - 0.5 );
 float dash = 1.0 - smoothstep( 0.26, 0.34, d );
 if( dash < 0.01 ) discard;
 // Below 1 is the thin line on the ground, above it a faint knee-high glow so it still shows through grass.
 float glow = vRing.y <= 1.0 ? 0.9 * smoothstep( 0.5, 0.3, abs( vRing.y - 0.5 ) ) : pow( max( 0.0, 2.0 - vRing.y ), 2.0 ) * 0.26 * ( 1.0 - smoothstep( 40.0, 110.0, vFar ) );
 vec3 color = uColor;
 gl_FragColor = vec4( color, dash * glow * ( 1.0 - smoothstep( 90.0, 240.0, vFar ) ) );
}`,
 colours(){return this.PALETTE[SAVE.colorblind==='off'?'red':'blue']},
 // The terrain heights as a small texture: one byte per 5 m square is plenty for a glowing line.
 heights(){const H=World.heights,d=new Uint8Array(N*N*4);for(let i=0;i<N*N;i++){d[i*4]=d[i*4+1]=d[i*4+2]=clamp(Math.round((H[i]-this.LOW)/this.SPAN*255),0,255);d[i*4+3]=255}
  const t=new THREE.DataTexture(d,N,N,THREE.RGBAFormat);t.magFilter=t.minFilter=THREE.LinearFilter;t.generateMipmaps=false;t.needsUpdate=true;return t},
 build(scene){
  if(this.wall){const u=this.wall.material.uniforms;u.uGround.value.dispose?.();for(const m of[this.wall,this.ring]){m.geometry.dispose();m.material.dispose()}}
  const c=this.colours(),lite=SAVE.potato||SAVE.perf||SAVE.quality==='low',top=SHIP_Y,low=this.LOW-2;
  // One ring of quads, just tall enough for the fade; it is stretched to the storm's radius each frame.
  const g=new THREE.CylinderGeometry(1,1,top+40-low,lite?72:128,1,true),m=new THREE.ShaderMaterial({defines:lite?{LITE:1}:{},vertexShader:this.WALL_V,fragmentShader:this.WALL_F,transparent:true,depthWrite:false,side:THREE.DoubleSide,
   uniforms:{uTime:{value:0},uSize:{value:SIZE},uCells:{value:N},uLow:{value:this.LOW},uSpan:{value:this.SPAN},uSea:{value:WATER},uHeight:{value:this.HEIGHT},uDeep:{value:new THREE.Vector3(...c.deep)},uMid:{value:new THREE.Vector3(...c.mid)},uHot:{value:new THREE.Vector3(...c.hot)},uGround:{value:this.heights()}}});
  this.wall=new THREE.Mesh(g,m);this.eye=new THREE.Mesh(g,m);for(const w of[this.wall,this.eye]){w.position.y=(top+40+low)/2;w.renderOrder=3;w.frustumCulled=false;scene.add(w)}this.eye.visible=false;
  this.ring=new THREE.Mesh(new THREE.BufferGeometry(),new THREE.ShaderMaterial({vertexShader:this.RING_V,fragmentShader:this.RING_F,transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{uTime:{value:0},uDashes:{value:1},uMid:{value:new THREE.Vector3()},uColor:{value:new THREE.Vector3(...(SAVE.colorblind==='off'?[.80,.93,1]:[1,.95,.62]))}}}));
  this.ring.frustumCulled=false;this.ring.renderOrder=2;this.ring.visible=false;scene.add(this.ring);this.key='';return this.wall},
 // Lay the ring over the hills. Runs once each time a new safe zone is chosen.
 drape(x,z,r){const n=clamp(Math.round(r*6.283/3),40,720),pos=new Float32Array(n*24*3/2*2),info=new Float32Array(n*24),W=.12;let p=0,q=0;
  const y=(a,b)=>Math.max(World.height(a,b),WATER)+.2,put=(a,h,b,u,v)=>{pos[p++]=a;pos[p++]=h;pos[p++]=b;info[q++]=u;info[q++]=v};
  const at=i=>{const a=i/n*Math.PI*2,c=Math.cos(a),s=Math.sin(a),ix=x+c*(r-W),iz=z+s*(r-W),ox=x+c*(r+W),oz=z+s*(r+W),mx=x+c*r,mz=z+s*r;return[[ix,y(ix,iz),iz],[ox,y(ox,oz),oz],[mx,y(mx,mz),mz],i/n]};
  let A=at(0);for(let i=1;i<=n;i++){const B=at(i),quad=(a,b,c,d,va,vb)=>{put(...a,A[3],va);put(...b,A[3],vb);put(...c,B[3],vb);put(...a,A[3],va);put(...c,B[3],vb);put(...d,B[3],va)},lift=v=>[v[0],v[1],v[2]];
   quad(A[0],A[1],B[1],B[0],0,1);quad(A[2],lift(A[2]),lift(B[2]),B[2],1.001,2);A=B}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos.subarray(0,p),3));g.setAttribute('aRing',new THREE.BufferAttribute(info.subarray(0,q),2));this.ring.geometry.dispose();this.ring.geometry=g;
  this.ring.material.uniforms.uDashes.value=Math.max(8,Math.round(r*6.283/5));const mid=this.ring.material.uniforms.uMid.value;mid.x=x;mid.z=z},
 frame(dt){const s=G.storm,w=this.wall;if(!w)return;const e=this.eye,R=s.roam;e.visible=!!R;if(R){e.position.x=R.x;e.position.z=R.z;e.scale.set(R.r,1,R.r)}this.time=(this.time+Math.min(dt,.1))%3600;w.material.uniforms.uTime.value=this.ring.material.uniforms.uTime.value=this.time;
  w.position.x=s.x;w.position.z=s.z;w.scale.set(s.r,1,s.r);w.visible=s.r<STORM0-10&&s.r>0;
  const show=G.live&&G.mode!=='creative'&&G.phase==='play'&&!World.flat&&s.nr<STORM0-10&&s.nr<s.r-1&&s.nr>0;this.ring.visible=show;
  if(show){const k=s.nx.toFixed(1)+s.nz.toFixed(1)+s.nr;if(k!==this.key){this.key=k;this.drape(s.nx,s.nz,s.nr)}}},
 // ---- the roaming storm ----
 // A second, round storm that circles inside the safe zone, a little faster than anyone can sprint (9.2 m/s). Step aside or drive off.
 SPEED:10,
 roam(dt){const s=G.storm,me=G.me,full=Math.min(30,s.r*.3);if(!(s.i>0||s.t<45)||full<8){s.roam=null;return}
  const orbit=clamp(s.r*.55,40,260);
  if(!s.roam){s.roam={a:Math.atan2(me.z-s.z,me.x-s.x)+Math.PI,age:0,x:0,z:0,r:0};say('A red storm is circling the island')}
  const R=s.roam;R.age+=dt;R.a+=this.SPEED*dt/orbit;R.r=full*Math.min(1,R.age/6);R.x=s.x+Math.cos(R.a)*orbit;R.z=s.z+Math.sin(R.a)*orbit},
 roaming:(x,z,margin=0)=>!!G.storm.roam&&Math.hypot(x-G.storm.roam.x,z-G.storm.roam.z)<G.storm.roam.r+margin,
 // Caught by either one: outside the safe zone, or inside the roaming storm.
 caught(x,z){const s=G.storm;return Math.hypot(x-s.x,z-s.z)>s.r||this.roaming(x,z)},
 // ---- being caught in it ----
 beat:0,level:0,shown:-1,
 hurting(){const me=G.me;return G.mode!=='creative'&&G.phase==='play'&&me.alive&&!me.st&&!App.paused()&&this.caught(me.x,me.z)},
 // Called by the match on the very tick that deals the damage: the picture and the hum swell together.
 tick(dmg){this.beat=1;Sound.humPulse(Math.min(1,.55+dmg*.05))},
 vignette(dt){const on=this.hurting();this.level+=((on?1:0)-this.level)*Math.min(1,dt*5);this.beat=Math.max(0,this.beat-dt*1.15);
  const wave=this.beat*this.beat,depth=SAVE.lowFlash?.14:.55,o=this.level<.01?0:this.level*(1-depth+depth*wave);if(Math.abs(o-this.shown)>.004||!o&&this.shown){this.shown=o;$('stormfx').style.opacity=o.toFixed(3)}
  Sound.hum(on)}};
