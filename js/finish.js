'use strict';
// Finish: what a surface is made of. Skin, cloth, leather, rubber and metal all live in one shared material;
// each corner of a model carries its own numbers, so different stuff costs no extra drawing.
const Finish={
 // roughness, painted grain and cloth sheen, metal, skin warmth (0 to 1)
 OF:{matte:[.86,.3,0,0],cloth:[.97,.42,0,0],knit:[1,.75,0,0],skin:[.72,.0,0,1],hair:[.7,.22,0,0],leather:[.52,.26,0,0],rubber:[.74,.04,0,0],armor:[.5,.1,.08,0],metal:[.4,.05,.42,0],wood:[.66,.7,0,0],glass:[.16,0,.1,0],
  // guns: the last number says polymer (.5) or wood (1), metal shows in the third
  'gun.metal':[.46,0,.5,0],'gun.poly':[.78,0,0,.5],'gun.wood':[.58,0,0,1]},
 list:null,
 id(s){const L=this.list||(this.list=Object.keys(this.OF)),i=L.indexOf(s);return i<0?0:i},
 VERT:`
 vSurf = surf;
 vGrain = vec2( position.x + position.z * 0.73, position.y * 0.92 + ( position.x - position.z ) * 0.31 ) * 1.35;`,
 GRAIN:`
 diffuseColor.rgb *= mix( 1.0, 0.14 + texture2D( artPaint, vGrain ).r * 1.72, vSurf.y );`,
 // Cloth catches light softly at its edges, skin glows a little warm there, and nothing shines all over.
 EDGE:`
 float wfEdge = 1.0 - abs( dot( normal, normalize( vViewPosition ) ) );
 wfEdge *= wfEdge;
 diffuseColor.rgb *= 0.97 + wfEdge * 0.38 * vSurf.y;
 diffuseColor.rgb += vec3( 0.085, 0.018, 0.0 ) * wfEdge * vSurf.w;
`,
 material(m){m.name='worn';if(Art.plain||SAVE.potato)return m;m.onBeforeCompile=s=>{s.uniforms.artPaint={value:Art.texture('paint')};
   s.vertexShader='attribute vec4 surf;\nvarying vec4 vSurf;\nvarying vec2 vGrain;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>'+Finish.VERT);
   s.fragmentShader='uniform sampler2D artPaint;\nvarying vec4 vSurf;\nvarying vec2 vGrain;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>'+Finish.GRAIN).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n roughnessFactor = vSurf.x;').replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\n metalnessFactor = vSurf.z;').replace('#include <lights_physical_fragment>',Finish.EDGE+'#include <lights_physical_fragment>')};return m},
 // Brushed and unevenly polished steel, pebbled polymer, oiled wood with its grain. The room they mirror (sky, horizon, floor, one soft lamp)
 // is worked out in the shader: no texture, and it holds in every view. The fine grain is only worked out up close.
 gun(m){m.name='gun';if(Art.plain||SAVE.potato)return m;m.extensions={derivatives:true};m.onBeforeCompile=s=>{
   s.vertexShader='attribute vec4 surf;\nvarying vec4 vSurf;\nvarying vec3 vGunP;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n vSurf = surf; vGunP = position;');
   s.fragmentShader=Finish.GUN[0]+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>'+Finish.GUN[1]).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n roughnessFactor = clamp( vSurf.x * gunRough, 0.05, 1.0 );').replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\n metalnessFactor = vSurf.z;').replace('#include <tonemapping_fragment>',Finish.GUN[2]+'#include <tonemapping_fragment>')};return m},
 GUN:[`
varying vec4 vSurf;
varying vec3 vGunP;
float gunRough;
float hash3( vec3 p ) { p = fract( p * 0.3183 + vec3( 0.71, 0.113, 0.419 ) ); p *= 17.0; return fract( p.x * p.y * p.z * ( p.x + p.y + p.z ) ); }
float noise3( vec3 p ) { vec3 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f );
 return mix( mix( mix( hash3( i ), hash3( i + vec3( 1, 0, 0 ) ), f.x ), mix( hash3( i + vec3( 0, 1, 0 ) ), hash3( i + vec3( 1, 1, 0 ) ), f.x ), f.y ), mix( mix( hash3( i + vec3( 0, 0, 1 ) ), hash3( i + vec3( 1, 0, 1 ) ), f.x ), mix( hash3( i + vec3( 0, 1, 1 ) ), hash3( i + vec3( 1, 1, 1 ) ), f.x ), f.y ), f.z ); }
`,`
 {
  float near = 1.0 - smoothstep( 0.0008, 0.0028, length( fwidth( vGunP ) ) ), grain = 0.0, smear = noise3( vGunP * vec3( 45.0, 45.0, 22.0 ) ) - 0.5;
  if ( vSurf.w > 0.75 ) { vec3 w = vec3( vGunP.x, vGunP.y + smear * 0.012, vGunP.z ); // broad figure, then dark growth lines, then open pores
   float line = noise3( w * vec3( 150.0, 330.0, 5.0 ) ), pore = noise3( w * vec3( 700.0, 1100.0, 30.0 ) );
   grain = ( noise3( w * vec3( 50.0, 85.0, 4.0 ) ) - 0.5 ) * 0.34 - smoothstep( 0.5, 0.85, line ) * 0.34 + 0.1 - near * smoothstep( 0.62, 0.9, pore ) * 0.3; }
  else if ( near > 0.0 ) grain = near * ( vSurf.w > 0.25 ? ( noise3( vGunP * 780.0 ) - 0.5 ) * 0.24 : ( noise3( vGunP * vec3( 260.0, 520.0, 9.0 ) ) - 0.5 ) * 0.22 );
  diffuseColor.rgb *= 1.0 + grain + smear * 0.16;
  gunRough = clamp( 1.0 + ( smear + grain ) * 0.6, 0.6, 1.4 );
 }`,`{
  // the sun on flat steel is a sheen, not a lamp
  float hot = max( gl_FragColor.r, max( gl_FragColor.g, gl_FragColor.b ) );
  gl_FragColor.rgb *= hot > 0.35 ? ( 0.35 + ( hot - 0.35 ) / ( 1.0 + ( hot - 0.35 ) * 2.2 ) ) / hot : 1.0;
  vec3 gV = normalize( vViewPosition ), gR = inverseTransformDirection( reflect( - gV, normal ), viewMatrix );
  float up = gR.y, edge = pow( 1.0 - clamp( dot( normal, gV ), 0.0, 1.0 ), 4.0 );
  vec3 room = mix( vec3( 0.10, 0.09, 0.08 ), vec3( 0.40, 0.45, 0.53 ), smoothstep( -0.35, 0.5, up ) ) + vec3( 0.34 ) * exp( - up * up * 14.0 ) + vec3( 0.8, 0.77, 0.7 ) * smoothstep( 0.8, 1.0, dot( gR, vec3( 0.40, 0.82, 0.40 ) ) );
  gl_FragColor.rgb += room * ( 1.6 - 0.6 * gunRough ) * ( diffuseColor.rgb * ( 0.04 + vSurf.z ) + ( 0.06 + vSurf.z * 0.14 ) * ( 0.34 + edge ) );
 }
`],
 // Several surface kinds welded into one mesh. c is the shaded colour, k the kind of each corner.
 geometry(p,n,c,k){const N=p.length/3,size=1<<Math.ceil(Math.log2(Math.max(16,N*2))),mask=size-1,table=new Int32Array(size).fill(-1),K=new Int32Array(N*10),P=new Float32Array(N*3),M=new Float32Array(N*3),C=new Float32Array(N*3),S=new Uint8Array(N*4),ix=N>65535?new Uint32Array(N):new Uint16Array(N),T=Object.values(this.OF).map(v=>v.map(q=>Math.round(q*255)));let count=0;
  for(let i=0;i<N;i++){const a=i*3,o=count*10;let h=k[i]*7919;for(let j=0;j<3;j++){h=Math.imul(h^(K[o+j]=Math.round(p[a+j]*1e5)),0x9E3779B1);h^=h>>>15;h=Math.imul(h^(K[o+3+j]=Math.round(n[a+j]*2048)),0x85EBCA6B);h^=h>>>13;h=Math.imul(h^(K[o+6+j]=Math.round(c[a+j]*1020)),0xC2B2AE35);h^=h>>>16}K[o+9]=k[i];h&=mask;
   let v;while((v=table[h])>=0){const q=v*10;let j=0;while(j<10&&K[q+j]===K[o+j])j++;if(j===10)break;h=(h+1)&mask}
   if(v<0){v=table[h]=count;const q=count*3;for(let j=0;j<3;j++){P[q+j]=p[a+j];M[q+j]=n[a+j];C[q+j]=c[a+j]}S.set(T[k[i]],count*4);count++}ix[i]=v}
  // Slivers with no area and faces drawn twice in the same place cost time and flicker: neither gets into the finished mesh.
  let keep=0;const seen=new Set(),spot=i=>Math.round(P[i*3]*2e4)+','+Math.round(P[i*3+1]*2e4)+','+Math.round(P[i*3+2]*2e4);for(let i=0;i<N;i+=3){const a=ix[i],b=ix[i+1],d=ix[i+2],A=a*3,B=b*3,D=d*3,ux=P[B]-P[A],uy=P[B+1]-P[A+1],uz=P[B+2]-P[A+2],vx=P[D]-P[A],vy=P[D+1]-P[A+1],vz=P[D+2]-P[A+2];if(Math.hypot(uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx)<4e-9)continue;let q=[spot(a),spot(b),spot(d)];const low=q[0]<q[1]?(q[0]<q[2]?0:2):(q[1]<q[2]?1:2);q=q[low]+'|'+q[(low+1)%3]+'|'+q[(low+2)%3];if(seen.has(q))continue;seen.add(q);ix[keep++]=a;ix[keep++]=b;ix[keep++]=d}
  const e=count*3,g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P.slice(0,e),3));g.setAttribute('normal',new THREE.BufferAttribute(M.slice(0,e),3));g.setAttribute('color',new THREE.BufferAttribute(C.slice(0,e),3));g.setAttribute('surf',new THREE.BufferAttribute(S.slice(0,count*4),4,true));g.setIndex(new THREE.BufferAttribute(ix.slice(0,keep),1));g.computeBoundingSphere();return g},
 // Everything of one body part in a single mesh; see-through glass keeps its own when all is false.
 join(geo,all){const p=[],n=[],c=[],k=[],out=[];for(const[s,B]of Object.entries(geo.g)){if(!B.p.length)continue;const col=Art.shade(B,false);if((s==='glass'||s==='shell')&&!all){out.push([s,Fast.geometry(B.p,B.n,col)]);continue}const id=this.id(s);for(let i=0;i<B.p.length;i++){p.push(B.p[i]);n.push(B.n[i]);c.push(col[i])}for(let i=0;i<B.p.length/3;i++)k.push(id)}if(p.length)out.unshift([Object.keys(geo.g).some(s=>s.startsWith('gun.'))?'gun':'worn',this.geometry(p,n,c,k)]);return out}};
Joints.geometry=function(geo,one){return Finish.join(geo,one)};
{const surface=View.surface;View.surface=function(name){if(name==='glass'){const k='sglass'+(this.textured?'':'#f');return this.mats[k]||(this.mats[k]=this.lit({vertexColors:true,roughness:.14,metalness:.1,transparent:true,opacity:.84}))}if(name==='gun')return this.mats.sgun||(this.mats.sgun=Finish.gun(this.lit({vertexColors:true,roughness:.6,metalness:0})));if(name!=='worn')return surface.call(this,name);const k='sworn'+(this.textured?'':'#f');return this.mats[k]||(this.mats[k]=this.textured?Finish.material(this.lit({vertexColors:true,roughness:.85,metalness:0})):this.lit({vertexColors:true,roughness:.85,metalness:0}))};
 // Hands and sleeves are part of the same person, so they are finished the same way.
 const shapes=View.shapes;View.shapes=function(key,make){if(!/^(hand|sl(true|false)|up(true|false)|hd)/.test(key))return shapes.call(this,key,make);let c=this.cache.get(key);if(!c)this.cache.set(key,c=Finish.join(make(),false));return c}}
