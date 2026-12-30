'use strict';
// Light and air over the land (see land.js). Everything here is only a picture: nothing in it can be hit, walked on or hidden behind for good.
const Air={
 // Shared by every material by reference, so one write reaches them all. sun: direction and glow. air: glow colour and how thick the haze is.
 // tone: colour strength, depth of the curve, warmth, and mist at height.
 sun:new Float32Array(4),air:new Float32Array(4),tone:new Float32Array(4),red:new Float32Array(1),time:{value:0},
 // How thick, and how strongly it glows round the sun, at each time of day; then the strength of light shafts and which things drift: leaves, motes, fireflies.
 KIND:{day:[.0014,.35,.25,[.5,.5,0]],golden:[.0040,1,1,[.55,1,0]],sunset:[.0034,.85,.7,[.6,.8,0]],dusk:[.0036,.4,.25,[.35,.2,1]],night:[.0030,.2,.12,[.2,.1,1]]},
 now:'day',
 name(time){return Object.keys(View.TIMES).find(k=>View.TIMES[k]===time)||'day'},
 // Golden hour comes up in about a third of the matches.
 pick(){const T=View.TIMES,q=Math.random();return q<.34?T.golden:q<.7?T.day:q<.86?T.sunset:T.dusk},
 // ---- haze: fog that lies low, thins with height and lights up towards the sun, worked out exactly along each line of sight ----
 OLD:null,
 // The colour grade: richer colours, a gentle film curve, cool shadows against warm light. It is the last step of each surface, so it needs no extra pass over the screen.
 GRADE:`uniform float stormRed[1];
vec3 graded( vec3 c ){ c *= mix( vec3( 1.0 ), vec3( 1.06, 0.85, 0.77 ), stormRed[0] ); if( hazeTone.x <= 0.0 ) return c; c = clamp( c, 0.0, 1.0 ); float l = dot( c, vec3( 0.299, 0.587, 0.114 ) );
 c = mix( vec3( l ), c, hazeTone.x ); c = mix( c, c * c * ( 3.0 - 2.0 * c ), hazeTone.y );
 return clamp( c + mix( vec3( -0.012, 0.002, 0.026 ), vec3( 0.030, 0.012, -0.022 ), l ) * ( 0.6 + hazeTone.z ), 0.0, 1.0 ); }
`,
 TONE:{day:[1.0,.22,0,.0016],golden:[1.12,.24,.7,.0022],sunset:[1.12,.24,.5,.0022],dusk:[1.04,.28,-.5,.0024],night:[1,.2,-.6,.002]},
 haze(){const C=THREE.ShaderChunk;this.OLD={v:C.fog_vertex,vp:C.fog_pars_vertex,f:C.fog_fragment,fp:C.fog_pars_fragment};
  C.fog_pars_vertex='#ifdef USE_FOG\n varying float fogDepth;\n varying vec3 vHaze;\n#endif';
  C.fog_vertex='#ifdef USE_FOG\n fogDepth = - mvPosition.z;\n vHaze = ( vec4( mvPosition.xyz, 0.0 ) * viewMatrix ).xyz;\n#endif';
  C.fog_pars_fragment=`#ifdef USE_FOG
 uniform vec3 fogColor; varying float fogDepth; varying vec3 vHaze; uniform vec4 hazeSun, hazeAir, hazeTone;
`+this.GRADE+` #ifdef FOG_EXP2
  uniform float fogDensity;
 #else
  uniform float fogNear, fogFar;
 #endif
 vec3 hazeOver( vec3 c ){
  #ifdef FOG_EXP2
   float f = 1.0 - exp( - fogDensity * fogDensity * fogDepth * fogDepth );
  #else
   float f = smoothstep( fogNear, fogFar, fogDepth );
  #endif
  float len = length( vHaze ), rise = vHaze.y * 0.045, low = exp( - 0.045 * max( cameraPosition.y + 1.4, 0.0 ) );
  float thick = hazeAir.w * len * low * ( abs( rise ) < 0.001 ? 1.0 : ( 1.0 - exp( - rise ) ) / rise );
  float mid = cameraPosition.y + vHaze.y * 0.5; thick += hazeTone.w * len * smoothstep( 20.0, 42.0, mid ) * ( 1.0 - smoothstep( 70.0, 120.0, mid ) );
  float h = min( 1.0 - exp( - thick ), 0.82 ), s = max( dot( vHaze / max( len, 0.001 ), hazeSun.xyz ), 0.0 );
  s = ( 0.35 * s * s + 0.65 * pow( s, 9.0 ) ) * hazeSun.w;
  return graded( mix( c, mix( fogColor, hazeAir.rgb, min( s, 1.0 ) ), 1.0 - ( 1.0 - f ) * ( 1.0 - h * ( 0.8 + 0.4 * s ) ) ) );
 }
#endif`;
  C.fog_fragment='#ifdef USE_FOG\n gl_FragColor.rgb = hazeOver( gl_FragColor.rgb );\n#endif';
  for(const k in THREE.ShaderLib)if(THREE.ShaderLib[k].uniforms?.fogColor)Object.assign(THREE.ShaderLib[k].uniforms,{hazeSun:{value:this.sun},hazeAir:{value:this.air},hazeTone:{value:this.tone},stormRed:{value:this.red}})},
 plain(){if(this.OLD){const C=THREE.ShaderChunk,o=this.OLD;C.fog_vertex=o.v;C.fog_pars_vertex=o.vp;C.fog_fragment=o.f;C.fog_pars_fragment=o.fp;this.OLD=null}},
 // Sets everything above for a time of day.
 set(time){this.red[0]=0;const n=this.now=this.name(time),[thick,glow]=this.KIND[n]||this.KIND.day,c=new THREE.Color(time[1]),h=new THREE.Color(time[0]),l=Math.hypot(time[4],time[5],20),on=Land.wide&&Land.level>0;
  this.thick=on?thick:0;this.sun.set([time[4]/l,time[5]/l,20/l,on?glow:0]);c.lerp(h,.25);this.air.set([Math.min(1,c.r*1.08),Math.min(1,c.g*1.02),c.b,this.thick]);this.tone.set(on?this.TONE[n]||this.TONE.day:[0,0,0,0]);this.mist=this.tone[3]},
 // ---- one soft tiling texture for clouds, waves and distant peaks: billows, two slopes of ripples, sharp ridges ----
 tex:null,
 noise(){if(this.tex)return this.tex;const S=256,mixed=(seeds,p)=>{const o=new Float32Array(S*S);let a=.5,t=0;for(const[c,s]of seeds){const n=Art.noise(S,c,s);for(let i=0;i<o.length;i++)o[i]+=(p?1-Math.abs(n[i]*2-1):n[i])*a;t+=a;a*=.52}for(let i=0;i<o.length;i++)o[i]/=t;return o},
   A=mixed([[4,51],[8,52],[17,53],[35,54],[71,55]]),B=mixed([[7,61],[15,62],[31,63]],1),D=mixed([[5,71],[11,72],[23,73],[47,74]],1),d=new Uint8Array(S*S*4),q=v=>Math.max(0,Math.min(255,v*255));
  for(let y=0;y<S;y++)for(let x=0;x<S;x++){const i=y*S+x;d[i*4]=q(A[i]);d[i*4+1]=q(.5+(B[y*S+(x+1)%S]-B[y*S+(x+S-1)%S])*5);d[i*4+2]=q(.5+(B[(y+1)%S*S+x]-B[(y+S-1)%S*S+x])*5);d[i*4+3]=q(D[i])}
  const t=this.tex=new THREE.DataTexture(d,S,S,THREE.RGBAFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t},
 // ---- the land as pictures the graphics chip can read: heights, slopes, colours, kinds of ground, depth of water ----
 maps(){const H=World.heights,ht=(i,j)=>H[clamp(j,0,N-1)*N+clamp(i,0,N-1)],nor=new Uint8Array(N*N*4),deep=new Uint8Array(N*N*4),tint=this.tintAt,mix=this.splatAt,make=(d,type,linear)=>{const t=new THREE.DataTexture(d,N,N,type?THREE.RedFormat:THREE.RGBAFormat,type||THREE.UnsignedByteType);if(type)t.internalFormat='R32F';t.magFilter=t.minFilter=linear?THREE.LinearFilter:THREE.NearestFilter;t.generateMipmaps=false;t.unpackAlignment=type?4:1;t.needsUpdate=true;return t};
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const k=(j*N+i)*4,x=ht(i-1,j)-ht(i+1,j),z=ht(i,j-1)-ht(i,j+1),l=Math.hypot(x,2*STEP,z);nor[k]=(x/l*.5+.5)*255;nor[k+1]=(2*STEP/l*.5+.5)*255;nor[k+2]=(z/l*.5+.5)*255;deep[k]=clamp((WATER-ht(i,j))/6,0,1)*255}
  this.drop();this.T={deep:make(deep,0,true)};if(View.ren.capabilities.isWebGL2&&tint)Object.assign(this.T,{h:make(H,THREE.FloatType,false),nor:make(nor,0,true),tint:make(tint,0,true),mix:make(mix,0,true)});return this.T},
 drop(){for(const k in this.T||{})this.T[k].dispose();this.T=null},
 // ---- ground: trails, fallen leaves, layered rock and bumps for all of it, and real relief close to you ----
 patch:{value:new THREE.Vector4(0,0,0,0)},
 GROUND:`
 if( uPatch.z > 0.0 && max( abs( vArtWorld.x - uPatch.x ), abs( vArtWorld.y - uPatch.y ) ) < uPatch.z - 1.0 ) CUT;
 vec4 artNear = texture2D( artGround, vArtWorld / 6.0 );
 vec4 artFar = texture2D( artGround, vec2( vArtWorld.x * 0.8 - vArtWorld.y * 0.6, vArtWorld.x * 0.6 + vArtWorld.y * 0.8 ) / 53.0 );
 float landRun = vArtWorld.x * 0.8 + vArtWorld.y * 0.6;
 /* cliff faces take their layers from the smooth noise: the ground picture, stretched down a wall, turns into speckles */
 float landLayer = texture2D( uNoise, vec2( landRun * 0.021, vArtY * 0.11 ) ).r * 0.65 + texture2D( uNoise, vec2( landRun * 0.083 + 0.3, vArtY * 0.27 + landRun * 0.01 ) ).g * 0.35;
 float landSteep = vSplat.w * smoothstep( 0.97, 0.78, vUp );
 artNear.w = mix( artNear.w, clamp( ( landLayer - 0.5 ) * 1.5 + 0.5 + 0.07 * sin( vArtY * 0.9 + landRun * 0.05 ), 0.0, 1.0 ), landSteep );
 artFar = mix( artFar, vec4( 0.5 ), landSteep );
 vec4 artW = vSplat * ( 0.3 + artNear );
 artW = artW * artW * artW;
 artW /= max( dot( artW, vec4( 1.0 ) ), 0.0001 );
 artNear.xyz = mix( artNear.xyz, vec3( 0.5 ), landSteep * 0.85 );
 float artD = dot( artNear, artW ) + dot( artFar, vSplat ) - 0.5;
 vec4 landMap = texture2D( artShade, vArtWorld / 1000.0 + 0.5 );
 diffuseColor.rgb *= 1.0 + ( artD - 0.5 ) * mix( 1.84, 0.95, artW.x );
 // broad patches of drier and richer green
 diffuseColor.rgb *= mix( vec3( 1.0 ), mix( vec3( 0.80, 0.90, 0.74 ), vec3( 1.13, 1.04, 0.86 ), smoothstep( 0.42, 0.58, artFar.x * 0.5 + artFar.y * 0.5 ) ), artW.x );
 // leaves on the forest floor
 float landLeaf = ( 1.0 - landMap.b ) * vSplat.x * smoothstep( 0.40, 0.60, artNear.y * 0.5 + artFar.w * 0.5 + ( 1.0 - landMap.b ) * 0.16 );
 diffuseColor.rgb = mix( diffuseColor.rgb, mix( vec3( 0.23, 0.18, 0.09 ), vec3( 0.46, 0.31, 0.13 ), smoothstep( 0.35, 0.7, artNear.x ) ), landLeaf * 0.72 );
 // trodden earth, its edge broken up by the grass
 float landWay = smoothstep( 0.34, 0.62, ( 1.0 - landMap.g ) + ( artNear.x - 0.5 ) * 0.9 );
 diffuseColor.rgb = mix( diffuseColor.rgb, mix( mix( mix( vec3( 0.42, 0.31, 0.19 ), vec3( 0.66, 0.70, 0.76 ), vSplat.z ), vec3( 0.72, 0.56, 0.36 ), vSplat.y ), vec3( 0.47, 0.44, 0.40 ), vSplat.w ) * ( 0.62 + 0.5 * artNear.w + 0.28 * artFar.y ), landWay * 0.94 );
 // slow procedural noise, so no two fields are the same green, and darker hollows under anything that blocks the sky
 vec4 landN = texture2D( uNoise, vArtWorld * 0.0047 ), landM = texture2D( uNoise, vArtWorld * 0.031 );
 diffuseColor.rgb *= 0.80 + 0.40 * ( landN.r * 0.6 + landM.r * 0.4 );
 float landAO = 0.40 + 0.60 * landMap.r; landAO *= mix( 1.0, 0.72 + 0.56 * dot( artNear, artW ), 0.7 );
 diffuseColor.rgb *= min( landAO, 1.12 );
 // how rough: wet earth by the water and packed trails shine a little, snow glitters, grass does not
 float landWet = smoothstep( 1.6, -0.6, vArtY ) * ( 1.0 - vSplat.z );
 float landRough = clamp( 0.97 - 0.55 * landWet * ( 0.4 + landM.r ) - 0.22 * landWay * landM.r - 0.10 * vSplat.w * artNear.w * ( 1.0 - landSteep ) - 0.34 * vSplat.z * step( 0.62, artNear.z ), 0.2, 1.0 );`,
 BUMP:`
 { float landFar = length( vViewPosition ), bK = mix( 0.17, 0.26, vSplat.w ) * ( 1.0 - 0.72 * landSteep ) * ( 1.0 - smoothstep( 22.0, 60.0, landFar ) );
  vec2 wX = dFdx( vArtWorld ), wY = dFdy( vArtWorld ); float yX = dFdx( vArtY ), yY = dFdy( vArtY );
  if( bK > 0.0 ){ /* very close, neighbouring pixels are nearer than the picture can tell apart: look further and scale back */ float eX = max( 1.0, 0.09 / max( length( vec3( wX, yX ) ), 0.0001 ) ), eY = max( 1.0, 0.09 / max( length( vec3( wY, yY ) ), 0.0001 ) ); float b0 = landBump( vArtWorld, vArtY, artW, landSteep, landWay ), bX = ( landBump( vArtWorld + wX * eX, vArtY + yX * eX, artW, landSteep, landWay ) - b0 ) * bK / eX, bY = ( landBump( vArtWorld + wY * eY, vArtY + yY * eY, artW, landSteep, landWay ) - b0 ) * bK / eY;
  vec3 sX = dFdx( - vViewPosition ), sY = dFdy( - vViewPosition ), r1 = cross( sY, normal ), r2 = cross( normal, sX );
  float det = dot( sX, r1 ); vec3 g = sign( det ) * ( bX * r1 + bY * r2 );
  normal = normalize( abs( det ) * normal - g ); } }`,
 compile(s,near){const T=this.T;Object.assign(s.uniforms,{uPatch:this.patch,uNoise:{value:this.noise()}});
  const body=this.GROUND.replace('CUT',near?'{}':'discard');s.fragmentShader='uniform vec4 uPatch;\nuniform sampler2D uNoise;\nvarying float vArtY, vUp;\n'+s.fragmentShader.replace(Art.groundFragment,body).replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>'+this.BUMP).replace('#include <roughnessmap_fragment>','float roughnessFactor = landRough;').replace('void main() {','float landBump( vec2 w, float y, vec4 k, float steep, float way ){ float r = w.x * 0.8 + w.y * 0.6; return mix( dot( texture2D( artGround, w / 6.0 ), k ), texture2D( artGround, vec2( r * 0.043, y * 0.075 ), 2.6 ).w * 1.1 + texture2D( artGround, vec2( r * 0.147 + 0.3, y * 0.19 + r * 0.02 ), 2.4 ).w * 0.4, steep ) * mix( 1.0, 0.5, way ); }\nvoid main() {');
  s.vertexShader='varying float vArtY, vUp;\n'+s.vertexShader;
  if(!near){s.vertexShader=s.vertexShader.replace('vArtWorld = position.xz;','vArtWorld = position.xz; vArtY = position.y; vUp = normal.y;');return}
  Object.assign(s.uniforms,{uH:{value:T.h},uNor:{value:T.nor},uTint:{value:T.tint},uMix:{value:T.mix},uMap:{value:Nature.mask},uDet:{value:Art.texture('ground')}});
  s.vertexShader=s.vertexShader.replace('attribute vec4 splat;',`uniform sampler2D uH, uNor, uTint, uMix, uMap, uDet; uniform vec4 uPatch; vec4 lSplat; float lY;
float landTop( vec2 w ){ vec2 f = clamp( ( w + 500.0 ) / 5.0, 0.0, 199.999 ), i = floor( f ), q = f - i; ivec2 c = ivec2( i );
 float a = texelFetch( uH, c, 0 ).r, b = texelFetch( uH, c + ivec2( 1, 0 ), 0 ).r, d = texelFetch( uH, c + ivec2( 0, 1 ), 0 ).r, e = texelFetch( uH, c + ivec2( 1, 1 ), 0 ).r;
 return q.x + q.y <= 1.0 ? a + ( b - a ) * q.x + ( d - a ) * q.y : e + ( d - e ) * ( 1.0 - q.x ) + ( b - e ) * ( 1.0 - q.y ); }`)
   .replace('#include <beginnormal_vertex>','vec3 objectNormal = normalize( textureLod( uNor, lUv, 0.0 ).xyz * 2.0 - 1.0 );')
   .replace('#include <color_vertex>','vec2 lW = position.xz + uPatch.xy, lUv = ( lW / 5.0 + 100.5 ) / 201.0;\n vColor = textureLod( uTint, lUv, 0.0 ).rgb;\n lSplat = textureLod( uMix, lUv, 0.0 );')
   // Down more than up: hollows between the tufts, never a hump that swallows your boots.
   .replace('#include <begin_vertex>',`float lEdge = 1.0 - smoothstep( 0.72, 0.95, max( abs( position.x ), abs( position.z ) ) / uPatch.z );
 vec4 lD = textureLod( uDet, lW / 6.0, 4.0 ), lE = textureLod( uDet, lW / 23.0, 2.5 );
 float lA = dot( lD - 0.5, lSplat * vec4( 0.55, 0.9, 0.9, 1.9 ) ) + dot( lE - 0.5, lSplat * vec4( 0.8, 0.8, 0.9, 1.7 ) );
 lA = clamp( lA - 0.05 - 0.10 * lSplat.w, -0.34, 0.03 ) * lEdge * textureLod( uMap, lW / 1000.0 + 0.5, 0.0 ).a;
 vec3 transformed = vec3( lW.x, landTop( lW ) + lA, lW.y );`)
   .replace('vSplat = splat;','vSplat = lSplat;').replace('vArtWorld = position.xz;','vArtWorld = lW; vArtY = transformed.y; vUp = objectNormal.y;')},
 ground(){const n=Land.level===3?128:84,s=Land.level===3?.5:.75;if(!this.T?.h)return;const pos=new Float32Array((n+1)*(n+1)*3),idx=new Uint16Array(n*n*6);let p=0,q=0;for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){pos[p++]=(i-n/2)*s;pos[p++]=0;pos[p++]=(j-n/2)*s}
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i,b=a+1,c=a+n+1,d=c+1;idx.set([a,c,b,c,d,b],q);q+=6}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setIndex(new THREE.BufferAttribute(idx,1));Nature.land=this.near=true;let m;try{m=Art.groundMaterial(View.lit({vertexColors:true,roughness:.96}))}finally{Nature.land=this.near=false}
  const o=this.plot=new THREE.Mesh(g,m);o.frustumCulled=false;o.renderOrder=1;o.receiveShadow=true;o.userData.own=true;o.half=n*s/2;o.snap=Land.level===3?5:15;View.scene.add(o)},
 // ---- water: ripples, shallows, foam on the shore, the sun's track, and on High a true mirror of what stands around it ----
 water(old,time){const[horizon,sunC,,,sx,sy,zenith]=time,c=v=>({value:new THREE.Color(v)}),u=THREE.UniformsUtils.merge([THREE.UniformsLib.fog]);Object.assign(u,{hazeSun:{value:this.sun},hazeAir:{value:this.air},hazeTone:{value:this.tone},stormRed:{value:this.red},hor:c(horizon),zen:c(zenith),sunC:c(sunC),sunD:{value:new THREE.Vector3(sx,sy,20).normalize()},n:{value:this.noise()},deep:{value:this.T.deep},t:this.time,mirror:{value:null},onM:{value:0},mat:{value:new THREE.Matrix4()}});
  old.material=new THREE.ShaderMaterial({uniforms:u,fog:true,transparent:true,vertexShader:`varying vec3 w;varying vec4 q;uniform mat4 mat;
#include <fog_pars_vertex>
void main(){vec4 a=modelMatrix*vec4(position,1.);w=a.xyz;q=mat*a;vec4 mvPosition=viewMatrix*a;gl_Position=projectionMatrix*mvPosition;
#include <fog_vertex>
}`,fragmentShader:`varying vec3 w;varying vec4 q;uniform vec3 hor,zen,sunC,sunD;uniform sampler2D n,deep,mirror;uniform float t,onM;
#include <fog_pars_fragment>
void main(){vec2 p=w.xz;float far=length(w-cameraPosition),calm=1./(1.+far*.018);
 vec2 r=(texture2D(n,p*.05+t*vec2(.012,.007)).gb-.5)+(texture2D(n,p*.13-t*vec2(.009,.016)).gb-.5)*.7+(texture2D(n,p*.41+t*vec2(.02,-.017)).gb-.5)*.35;
 vec3 N=normalize(vec3(r.x*calm*.55,1.,r.y*calm*.55)),V=normalize(cameraPosition-w);
 float d=texture2D(deep,(p/5.+100.5)/201.).r*6.;if(max(abs(p.x),abs(p.y))>500.)d=6.;
 float fr=.03+.97*pow(1.-max(dot(N,V),0.),4.5);vec3 R=reflect(-V,N);R.y=abs(R.y);
 vec3 sky=mix(mix(hor,sunC,pow(max(dot(R,sunD),0.),6.)*.5),zen,pow(R.y,.55));
 if(onM>.5){vec2 m=q.xy/q.w+N.xz*.07;sky=mix(sky,texture2D(mirror,m).rgb,.92);fr=min(1.,fr*1.35+.10);}
 vec3 body=mix(vec3(.36,.66,.62),vec3(.07,.27,.37),smoothstep(.1,3.2,d))*(.45+.55*hor);
 vec3 c=mix(body,sky,fr);
 c+=sunC*pow(max(dot(R,sunD),0.),260.)*1.6+sunC*pow(max(dot(R,sunD),0.),30.)*.12;
 float b=texture2D(n,p*.11+t*.008).r+texture2D(n,p*.47-t*.011).r*.5,edge=d+(b-.75)*1.1;
 float foam=smoothstep(.34,.06,edge)*.75+smoothstep(.07,.0,abs(edge-.55-.18*sin(t*.55+b*4.)))*.35*smoothstep(1.4,.2,d);
 c=mix(c,vec3(.93,.96,.96)*(.4+.6*hor),clamp(foam,0.,1.));
 gl_FragColor=vec4(c,clamp(max(mix(.38,.95,smoothstep(0.,2.4,d)),max(fr,foam)),0.,1.));
#include <fog_fragment>
}`});this.sea=old},
 // The mirror: the same scene from below the surface. Only while water is near, only big things, every other picture.
 mirror(cam,me){const w=this.sea,u=w&&w.material.uniforms;if(!u?.onM)return;const near=Land.level===3&&!Cabin.inside&&!Spawn.on&&cam.position.y-WATER<45&&cam.position.y>WATER+.2&&(waterDist(me.x,me.z)<75||coastDist(me.x,me.z)<95);u.onM.value=near?1:0;if(!near||this.beat++&1)return;
  const r=View.ren,W=Math.min(960,Math.max(256,Math.round(r.domElement.width*.5))),H=Math.max(128,Math.round(W/cam.aspect));let R=this.rt;if(!R||R.width!==W||R.height!==H){R?.dispose();R=this.rt=new THREE.WebGLRenderTarget(W,H,{minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter})}
  const v=this.eye||(this.eye=new THREE.PerspectiveCamera()),d=new THREE.Vector3();cam.updateMatrixWorld();cam.getWorldDirection(d);v.position.set(cam.position.x,2*WATER-cam.position.y,cam.position.z);v.up.set(0,1,0);v.near=cam.near;v.far=Math.min(cam.far,240);v.fov=cam.fov;v.aspect=cam.aspect;v.lookAt(v.position.x+d.x,v.position.y-d.y,v.position.z+d.z);v.updateProjectionMatrix();v.updateMatrixWorld();
  u.mat.value.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(v.projectionMatrix).multiply(v.matrixWorldInverse);
  // nothing below the surface may show: the near plane is laid along the water
  const P=new THREE.Plane(new THREE.Vector3(0,1,0),-WATER+.04).applyMatrix4(v.matrixWorldInverse),C=new THREE.Vector4(P.normal.x,P.normal.y,P.normal.z,P.constant),M=v.projectionMatrix.elements,Q=new THREE.Vector4((Math.sign(C.x)+M[8])/M[0],(Math.sign(C.y)+M[9])/M[5],-1,(1+M[10])/M[14]);C.multiplyScalar(2/C.dot(Q));M[2]=C.x;M[6]=C.y;M[10]=C.z+1;M[14]=C.w;
  const hide=[w,View.tufts,View.blooms,...this.kinds.map(k=>k.m),this.drift,this.shafts,this.dust,this.wisps,Sky.lens,...View.small].filter(o=>o&&o.visible),far=[];for(const o of View.chunks)if(o.visible&&o.userData.x!==undefined&&Math.hypot(o.userData.x-me.x,o.userData.z-me.z)-o.userData.r>170){o.visible=false;far.push(o)}for(const o of hide)o.visible=false;
  const cut=this.patch.value.z,sh=r.shadowMap.autoUpdate,nu=r.shadowMap.needsUpdate;r.shadowMap.autoUpdate=false;r.shadowMap.needsUpdate=false;const sky=View.sky;if(sky){sky.position.copy(v.position);this.keep=sky.scale.x;sky.scale.setScalar(Math.min(this.keep,v.far*.9))}
  r.setRenderTarget(R);r.clear();r.render(View.scene,v);r.setRenderTarget(null);r.shadowMap.autoUpdate=sh;r.shadowMap.needsUpdate=nu;if(sky){sky.position.copy(cam.position);sky.scale.setScalar(this.keep)}for(const o of hide)o.visible=true;for(const o of far)o.visible=true;u.mirror.value=R.texture;this.patch.value.z=cut},
 beat:0,
 // ---- small things on the ground, thousands of them, each kind one instanced draw that follows you ----
 kinds:[],
 // name: model, how many on Medium, size, and whether it grows at a place (0 no) with its colour
 KINDS:{
  leaf:[()=>Scenery.fallen(),700,[.8,1.5],(x,z,y,f,c)=>f>.12&&!c.cold&&!c.dry&&noise(x/7,z/7)>-.45?['#b9772c','#c79a35','#8a5a2a','#a3482a','#7d7a35']:0],
  fern:[()=>Scenery.fern(),190,[.8,1.7],(x,z,y,f,c)=>f>.3&&!c.cold&&!c.dry&&!c.way&&noise(x/9+4,z/9)>-.1?['#4f8a3c','#5f9a42','#447a3a']:0],
  red:[()=>Scenery.shroom(true),46,[.9,1.9],(x,z,y,f,c)=>f>.2&&!c.cold&&!c.dry&&!c.way&&noise(x/12,z/12+7)>.05?1:0],
  brown:[()=>Scenery.shroom(false),90,[.8,1.8],(x,z,y,f,c)=>f>.15&&!c.cold&&!c.dry&&!c.way&&noise(x/10+3,z/10)>-.15?1:0],
  pebble:[()=>Scenery.pebbles(),260,[.6,1.8],(x,z,y,f,c)=>c.way>90||y>13||y<1.6||c.dry||noise(x/14,z/14)>.35?c.dry?['#c79a68','#b9855a','#d8b483']:['#8d9095','#a3a29a','#77797f']:0],
  twig:[()=>Scenery.twig(),110,[.8,1.7],(x,z,y,f,c)=>f>.12&&!c.dry?1:0]},
 litter(){this.kinds=[];const k=[0,.25,1,2.1][Land.level];if(!k||!Land.island)return;const V=View,tint=new THREE.Color();
  for(const id in this.KINDS){const[make,count,size,where]=this.KINDS[id],n=Math.round(count*k);if(n<8)continue;const[part]=V.shapes('land-'+id,make),mat=V.mats.litter||(V.mats.litter=V.painted(V.lit({vertexColors:true,roughness:.95,side:THREE.DoubleSide}))),m=new THREE.InstancedMesh(Fast.share(part[1]),mat,n);m.frustumCulled=false;m.receiveShadow=true;m.castShadow=false;m.userData.own=true;for(let i=0;i<n;i++)m.setColorAt(i,tint.set('#ffffff'));V.scene.add(m);
   const s=[],W=id==='leaf'?34:46;while(s.length<n){const x=R(0,W),z=R(0,W),g=id==='leaf'?5:id==='brown'?3:1;for(let i=0;i<g&&s.length<n;i++)s.push([(x+R(-1.6,1.6)*(g>1)+W)%W,(z+R(-1.6,1.6)*(g>1)+W)%W,R(...size),R(0,6.28),Math.random()])}
   m.count=0;this.kinds.push({id,m,s,W,where,at:0,who:new Int32Array(n)})}},
 sow(x,z){const d=View.dummy||(View.dummy=new THREE.Object3D()),c=this.C||(this.C={}),tint=this.tint||(this.tint=new THREE.Color());for(const k of this.kinds){const n=k.s.length,jump=k.x===undefined||Math.abs(x-k.x)+Math.abs(z-k.z)>12,from=jump?0:k.at,to=jump?n:Math.min(n,from+Math.ceil(n/14));k.x=x;k.z=z;k.at=to>=n?0:to;const W=k.W,wrap=(v,o)=>o+((((v-o)%W)+W*1.5)%W)-W/2;let lo=n,hi=0;
   for(let i=from;i<to;i++){const e=k.s[i],a=wrap(e[0],x),b=wrap(e[1],z);if(e[5]===a&&e[6]===b)continue;e[5]=a;e[6]=b;const y=World.height(a,b);let on=0;
    if(y>.1&&roadDist(a,b)>5.4&&!Stops.paved(a,b)){c.cold=snowAt(a,b)>.4;c.dry=Math.max(desertAt(a,b),savannaAt(a,b),ashAt(a,b))>.5;c.way=Land.path(a,b);on=k.where(a,b,y,forestAt(a,b),c);if(on&&(Feel.slope(a,b).s>.55||Nature.floored(a,y,b)))on=0}
    // Only what grows here takes a place in the draw; the last one moves into any gap.
    const m=k.m;if(!on){if(e[7]>=0){const last=--m.count,p=e[7],o=k.who[last];if(p!==last){m.instanceMatrix.array.copyWithin(p*16,last*16,last*16+16);m.instanceColor.array.copyWithin(p*3,last*3,last*3+3);k.who[p]=o;k.s[o][7]=p;lo=Math.min(lo,p);hi=Math.max(hi,p+1)}e[7]=-1}continue}
    if(!(e[7]>=0)){e[7]=m.count++;k.who[e[7]]=i}const p=e[7];lo=Math.min(lo,p);hi=Math.max(hi,p+1);
    d.position.set(a,y-(k.id==='leaf'?.02:.04),b);d.rotation.set(0,e[3],0);d.scale.setScalar(e[2]);d.updateMatrix();m.setMatrixAt(p,d.matrix);tint.set(on===1?'#ffffff':on[e[4]*on.length|0]);m.setColorAt(p,tint)}
   if(hi>lo){Fast.touch(k.m.instanceMatrix,lo*16,(hi-lo)*16);Fast.touch(k.m.instanceColor,lo*3,(hi-lo)*3)}}},
 // ---- things in the air: falling leaves, motes in the light, fireflies, blown sand. All moved by the graphics chip ----
 drifting(){const n=[0,0,220,460][Land.level];this.drift=null;if(!n||!SAVE.effects||!Land.island)return;const g=new THREE.BufferGeometry(),a=new Float32Array(n*3),b=new Float32Array(n*4);for(let i=0;i<n*3;i++)a[i]=Math.random();for(let i=0;i<n*4;i++)b[i]=Math.random();g.setAttribute('position',new THREE.BufferAttribute(a,3));g.setAttribute('seed',new THREE.BufferAttribute(b,4));
  const m=this.drift=new THREE.Points(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:this.time,eye:{value:new THREE.Vector3()},px:{value:400},mixd:{value:new THREE.Vector4()},sunC:{value:new THREE.Color()}},
   vertexShader:`attribute vec4 seed;uniform float t,px;uniform vec3 eye,sunC;uniform vec4 mixd;varying vec4 c;varying float kind,turn;
void main(){float q=seed.x;vec3 box=vec3(34.,13.,34.),v;float s;kind=-1.;c=vec4(0.);
 // each point is one thing or nothing, by how much of it there is here
 if(q<.4){if(seed.y<mixd.x){kind=0.;v=vec3(.7+.3*sin(t*.3),-.75-.5*seed.z,.35);s=.075+.05*seed.w;vec3 l=seed.w<.35?vec3(.76,.47,.16):seed.w<.7?vec3(.55,.60,.22):vec3(.68,.29,.14);c=vec4(l*(.5+.5*sunC),1.);}}
 else if(q<.8){if(seed.y<mixd.y){kind=1.;v=vec3(.22,.05,.12);s=.02+.022*seed.w;c=vec4(mix(vec3(1.),sunC,.6),.55);}}
 else if(q<.92){if(seed.y<mixd.z){kind=2.;v=vec3(.1,.03,-.08);s=.055;float b=max(0.,sin(t*(1.1+seed.z)+seed.w*40.));c=vec4(.82,1.,.38,b*b);}}
 else if(seed.y<mixd.w){kind=3.;v=vec3(7.,-.1,2.5);s=.05+.05*seed.w;c=vec4(.87,.72,.48,.5);}
 if(kind<0.){gl_Position=vec4(2.,2.,2.,1.);gl_PointSize=1.;return;}
 vec3 p=position*box+v*t+vec3(sin(t*(.8+seed.z)+seed.w*20.),sin(t*.7+seed.y*30.)*.4,cos(t*(.7+seed.w)+seed.z*20.))*(kind==0.?.8:.5);
 p=mod(p-eye+box*.5,box)-box*.5;c.a*=smoothstep(17.,12.,max(abs(p.x),abs(p.z)))*smoothstep(.5,1.6,length(p));p+=eye+vec3(0.,2.6,0.);
 turn=t*(1.5+2.*seed.z)+seed.w*30.;vec4 m=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=min(40.,s*2.*px*projectionMatrix[1][1]/-m.z*(kind==2.?2.6:1.));}`,
   fragmentShader:`varying vec4 c;varying float kind,turn;void main(){vec2 p=gl_PointCoord*2.-1.;float a;
 if(kind<.5){float s=sin(turn),k=cos(turn);p=mat2(k,-s,s,k)*p;p.y/=.25+.75*abs(cos(turn*.7));a=1.-smoothstep(.85,1.,length(vec2(p.x,p.y*(1.7+abs(p.x)))));if(a<.3)discard;gl_FragColor=vec4(c.rgb*(.8+.25*p.x),c.a);return;}
 float r=length(p);if(r>1.)discard;a=kind>1.5&&kind<2.5?pow(1.-r,2.4)+smoothstep(.3,.1,r):1.-r;gl_FragColor=vec4(c.rgb,c.a*a);}`}));m.frustumCulled=false;m.renderOrder=6;m.userData.own=true;View.scene.add(m)},
 // Dust, spray, smoke: soft discs thrown once and then left to the graphics chip.
 dusting(){this.dust=null;if(Land.level<2||!SAVE.effects)return;const N=260,g=new THREE.BufferGeometry();for(const[k,n]of[['position',3],['speed',3],['tint',4],['born',3]])g.setAttribute(k,new THREE.BufferAttribute(new Float32Array(N*n),n));
  const m=this.dust=new THREE.Points(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:this.time,px:{value:400}},vertexShader:'uniform float t,px;attribute vec3 speed,born;attribute vec4 tint;varying vec4 c;void main(){float a=(t-born.x)/max(born.z,.01);c=vec4(tint.rgb,tint.a*(1.-a)*min(1.,a*9.));vec4 m=viewMatrix*vec4(position+speed*(1.-exp(-(t-born.x)*2.2))/2.2,1.);gl_Position=projectionMatrix*m;gl_PointSize=min(260.,born.y*(.45+1.1*a)*px*projectionMatrix[1][1]/-m.z);if(a<0.||a>1.||born.y==0.)gl_Position=vec4(2.,2.,2.,1.);}',fragmentShader:'varying vec4 c;void main(){float r=length(gl_PointCoord*2.-1.);if(r>1.)discard;float a=1.-r*r;gl_FragColor=vec4(c.rgb,c.a*a*a);}'}));m.frustumCulled=false;m.renderOrder=5;m.userData.own=true;m.next=0;View.scene.add(m)},
 throw(x,y,z,vx,vy,vz,color,alpha,size,life){const m=this.dust;if(!m||m.parent!==View.scene)return;const A=m.geometry.attributes,n=m.next=(m.next+1)%A.born.count,c=this.ink||(this.ink=new THREE.Color());c.set(color);A.position.setXYZ(n,x,y,z);A.speed.setXYZ(n,vx,vy,vz);A.tint.setXYZW(n,c.r,c.g,c.b,alpha);A.born.setXYZ(n,this.time.value,size,life);for(const k in A)A[k].needsUpdate=true},
 GRIT:{grass:['#8f8a63',.2],sand:['#d8bd86',.5],snow:['#ffffff',.6],mud:['#6e5a40',.25],road:['#b3aea4',.22],stone:['#b3aea4',.2],wood:['#b09a78',.16],metal:0,water:['#dff1f6',.6]},
 kick(a,k=1){const w=Sound.surface(a),way=w==='grass'&&Land.path(a.x,a.z)>90,q=way?['#a88a62',.45]:this.GRIT[w];if(!q)return;const c=View.cam.position,d=Math.hypot(a.x-c.x,a.z-c.z);if(d>38)return;for(let i=0;i<(k>1?7:1);i++){const r=R(0,6.28),s=k>1?R(.8,2.2):.3;this.throw(a.x+R(-.2,.2),a.y+.08,a.z+R(-.2,.2),-a.vx*.08+Math.cos(r)*s,R(.3,.9),-a.vz*.08+Math.sin(r)*s,q[0],q[1]*Math.min(1,k),R(.22,.42)*k,R(.5,.95))}},
 steps(dt){if(!this.dust)return;for(const a of G.actors){if(!a.alive||a.st||a.zip||a.aboard)continue;const on=a.air<=0||a.air===undefined;if(on){if(a.fell>.35)this.kick(a,Math.min(2,1+a.fell));a.fell=0;const v=Math.hypot(a.vx,a.vz);if(v>5.5||a.slide>0){a.puffed=(a.puffed||0)-dt*v;if(a.puffed<=0){a.puffed=a.slide>0?.5:1.5;this.kick(a,a.slide>0?1.3:.9)}}}else a.fell=a.air}
  // campfires smoke and spit
  if((this.fireAt=(this.fireAt||0)-dt)<=0){this.fireAt=.22;const me=G.me;if(!this.fires||this.firesOf!==World.deco){this.firesOf=World.deco;this.fires=World.deco.filter(d=>/^wild-camp/.test(d.k))}for(const f of this.fires)if(Math.abs(f.x-me.x)<70&&Math.abs(f.z-me.z)<70){this.throw(f.x+R(-.15,.15),f.y+.7,f.z+R(-.15,.15),R(.2,.7),R(1.6,2.6),R(.1,.4),'#8c8a88',.3,R(.7,1.2),R(2.4,3.6));if(Math.random()<.6)this.throw(f.x,f.y+.5,f.z,R(-.5,.5),R(1.5,3),R(-.5,.5),'#ffae4a',1,.07,R(.5,1))}}},
 // ---- shafts of light between the trees ----
 beams(){this.shafts=null;const n=[0,0,10,22][Land.level],k=this.KIND[this.now]?.[2]||0;if(!n||!k||!Land.island)return;const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-1,0,0,1,0,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);const at=new THREE.InstancedBufferAttribute(new Float32Array(n*4),4);g.setAttribute('at',at);g.instanceCount=n;
  const m=this.shafts=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,uniforms:{t:this.time,sunC:{value:new THREE.Color()},sunD:{value:new THREE.Vector3()},k:{value:k}},vertexShader:`attribute vec4 at;uniform vec3 sunD;uniform float t;varying vec2 u;varying float a;
void main(){u=position.xy;vec3 d=normalize(sunD+vec3(0.,.35,0.)),f=at.xyz+d*position.y*17.,e=cameraPosition-f,s=normalize(cross(d,e));float w=abs(at.w);f+=s*position.x*w*(1.+position.y*.35);
 float far=length(cameraPosition.xz-at.xz);a=at.w>0.?smoothstep(2.,8.,far)*smoothstep(38.,20.,far)*(.7+.3*sin(t*.35+at.x)):0.;gl_Position=projectionMatrix*viewMatrix*vec4(f,1.);}`,fragmentShader:'varying vec2 u;varying float a;uniform vec3 sunC;uniform float k;void main(){float e=1.-u.x*u.x;gl_FragColor=vec4(sunC*e*e*smoothstep(0.,.12,u.y)*smoothstep(1.,.35,u.y)*a*k*.17,1.);}'}));m.frustumCulled=false;m.renderOrder=7;m.userData.own=true;m.seeds=Array.from({length:n},()=>[R(0,64),R(0,64),R(.35,1.3)]);View.scene.add(m)},
 beamAt(x,z){const m=this.shafts;if(!m||(this.beamT=(this.beamT||0)-1)>0)return;this.beamT=20;const A=m.geometry.attributes.at,W=64,wrap=(v,c)=>c+((((v-c)%W)+W*1.5)%W)-W/2;m.seeds.forEach((s,i)=>{const a=wrap(s[0],x),b=wrap(s[1],z),on=forestAt(a,b)>.25&&!Nature.floored(a,World.height(a,b),b);A.setXYZW(i,a,World.height(a,b)-.3,b,on?s[2]:-1)});A.needsUpdate=true},
 // ---- thin cloud hanging on the mountains ----
 clouds(){this.wisps=null;const each=[0,0,4,8][Land.level];if(!each||!Land.island)return;const list=[];for(const[x,z,r]of Land.PEAKS){const top=World.height(x,z);if(top<24)continue;for(let i=0;i<each;i++){const a=i/each*6.28+R(-.4,.4),d=r*R(.25,.8);list.push(x+Math.cos(a)*d,Math.max(top*R(.5,.92),World.height(x+Math.cos(a)*d,z+Math.sin(a)*d)+3),z+Math.sin(a)*d,R(9,19))}}const n=list.length/4;if(!n)return;
  const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);g.setAttribute('at',new THREE.InstancedBufferAttribute(new Float32Array(list),4));g.instanceCount=n;
  const m=this.wisps=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:this.time,n:{value:this.noise()},hor:{value:new THREE.Color()},hazeSun:{value:this.sun},hazeAir:{value:this.air},hazeTone:{value:this.tone},stormRed:{value:this.red}},vertexShader:`attribute vec4 at;uniform float t;varying vec2 u,o;varying float a;varying vec3 w;
void main(){u=position.xy;o=at.xz*.013;vec3 c=at.xyz+vec3(sin(t*.05+at.x)*5.,sin(t*.07+at.z)*1.2,cos(t*.045+at.z)*5.);float d=distance(c,cameraPosition);a=smoothstep(4.,22.,d)*smoothstep(330.,220.,d);vec4 m=viewMatrix*vec4(c,1.);m.xy+=position.xy*at.w*vec2(1.7,.62);w=c-cameraPosition;gl_Position=a<=0.?vec4(2.,2.,2.,1.):projectionMatrix*m;}`,fragmentShader:`varying vec2 u,o;varying float a;varying vec3 w;uniform float t;uniform sampler2D n;uniform vec3 hor;uniform vec4 hazeSun,hazeAir,hazeTone;
`+this.GRADE+`void main(){float r=1.-dot(u,u);if(r<=0.)discard;float q=texture2D(n,u*vec2(.21,.1)+o+t*.004).r*.65+texture2D(n,u*vec2(.55,.3)-o-t*.007).r*.35;float d=smoothstep(.36,.74,q)*r*r*a;if(d<.01)discard;float s=pow(max(dot(normalize(w),hazeSun.xyz),0.),4.)*hazeSun.w;gl_FragColor=vec4(graded(mix(hor*1.04+.05,hazeAir.rgb,min(1.,s+.15))),d*.62);}`}));m.frustumCulled=false;m.renderOrder=4;m.userData.own=true;View.scene.add(m)},
 // ---- not drawing what the land hides ----
 // A few pieces a frame: could any of it be seen over the hills? Only what lies well below the skyline is left out, so nothing pops up late.
 turn:0,
 behind(cam,me){const L=View.chunks,n=L.length;if(!n)return;const ex=cam.position.x,ey=cam.position.y,ez=cam.position.z;for(let k=0;k<40;k++){const m=L[this.turn=(this.turn+1)%n],u=m.userData;if(!u.on||u.top===undefined){u.hid=false;continue}const dx=u.x-ex,dz=u.z-ez,d=Math.hypot(dx,dz),near=d-u.r;if(near<30){u.hid=false;continue}
   const far=u.top>ey?near:d+u.r,rise=(u.top-ey)/far,side=u.r/d;let hid=true;for(const q of[-side,-side*.5,0,side*.5,side]){const l=Math.hypot(1,q),x=(dx-dz*q)/d/l,z=(dz+dx*q)/d/l;let cut=false;for(let t=10;t<near;t+=7)if(World.height(ex+x*t,ez+z*t)>ey+rise*t+2.5){cut=true;break}if(!cut){hid=false;break}}u.hid=hid}},
 // ---- each match and each picture ----
 build(time){Sky.glare();this.plot=null;this.patch.value.set(0,0,0,0);this.set(time);this.kinds=[];this.drift=this.dust=this.shafts=this.wisps=null;if(!Land.wide||Land.level<1)return;this.litter();if(Land.level<2)return;if(View.textured&&(Land.island||Nature.isMeadow()))this.ground();this.drifting();this.dusting();this.beams();this.clouds();if(this.wisps)this.wisps.material.uniforms.hor.value.set(time[0])},
 frame(dt,cam,me,high){this.time.value=(performance.now()*.001)%4000;const v=View,off=high||Spawn.on||Cabin.inside;this.air[3]=(this.thick||0)*(off?.12:1);this.tone[3]=(this.mist||0)*(off?.15:1);
  if(this.plot){const p=this.plot,P=this.patch.value,on=!off&&!World.sea;p.visible=on;if(on){const s=p.snap,x=Math.round(me.x/s)*s,z=Math.round(me.z/s)*s;P.set(x,z,p.half,0)}else P.z=0}
  for(const k of this.kinds)k.m.visible=!off;if(!off&&this.kinds.length)this.sow(me.x,me.z);
  if(this.drift||this.dust){const h=v.ren.domElement.height/2;if(this.dust){this.dust.material.uniforms.px.value=h;if(!App.paused?.())this.steps(dt)}if(this.drift){this.drift.visible=!off;const u=this.drift.material.uniforms,[l,m,f]=this.KIND[this.now]?.[3]||[.4,.4,0],w=forestAt(me.x,me.z),cold=snowAt(me.x,me.z),dry=desertAt(me.x,me.z),in_=Cabin.inside||World.blocker(me.x,me.y+2.2,me.z,6,0,.1)?.2:1;u.px.value=h;u.eye.value.copy(cam.position);u.sunC.value.copy(v.sun.color);const q=1-Math.exp(-dt*2),t=u.mixd.value;t.x+=(l*(w>.1?.35+w:.08)*(1-cold)*(1-dry)*in_-t.x)*q;t.y+=(m*(1-cold*.6)*in_-t.y)*q;t.z+=(f*(1-cold)*(1-dry)*in_-t.z)*q;t.w+=(dry*.9*in_-t.w)*q}}
  if(this.shafts){this.shafts.visible=!off;this.beamAt(me.x,me.z);const u=this.shafts.material.uniforms;u.sunC.value.copy(v.sun.color);u.sunD.value.set(this.sun[0],this.sun[1],this.sun[2])}
  Sky.frame(dt,cam);this.mirror(cam,me)}
};
// Subsurface light. Leaves and grass glow when the sun is behind them; skin lets a little red light round the edge of its shadow.
Air.through=(s,k)=>{s.fragmentShader=s.fragmentShader.replace('gl_FragColor = vec4( outgoingLight',`
 #if NUM_DIR_LIGHTS > 0
 { vec3 sL = directionalLights[ 0 ].direction, sV = normalize( vViewPosition ); float sB = max( dot( - sV, normalize( sL + normal * 0.35 ) ), 0.0 );
   float leafy = smoothstep( 0.0, 0.06, diffuseColor.g - max( diffuseColor.r * 0.86, diffuseColor.b * 1.05 ) );
   outgoingLight += directionalLights[ 0 ].color * diffuseColor.rgb * vec3( 1.15, 1.2, 0.45 ) * leafy * ( sB * sB * sB * 0.8 + 0.14 ) * float( ${k} ); }
 #endif
 gl_FragColor = vec4( outgoingLight`)};
Air.skin=s=>{s.fragmentShader=s.fragmentShader.replace('gl_FragColor = vec4( outgoingLight',`
 #if NUM_DIR_LIGHTS > 0
 { vec3 c = diffuseColor.rgb; float flesh = smoothstep( 0.06, 0.16, c.r - c.g ) * smoothstep( 0.02, 0.08, c.g - c.b ) * smoothstep( 0.42, 0.62, c.r ) * smoothstep( 0.62, 0.42, ( c.r - c.b ) / max( c.r, 0.01 ) );
   float nl = dot( normal, directionalLights[ 0 ].direction ), band = smoothstep( -0.45, 0.05, nl ) * smoothstep( 0.6, 0.05, nl );
   outgoingLight += directionalLights[ 0 ].color * c * vec3( 0.62, 0.17, 0.09 ) * band * flesh * 0.55; }
 #endif
 gl_FragColor = vec4( outgoingLight`)};
Air.flesh=m=>{if(Land.level<2||Art.plain)return m;const old=m.onBeforeCompile;m.defines={...m.defines,FLESH:1};m.onBeforeCompile=s=>{old?.call(m,s);Air.skin(s)};return m};
Air.haze();
// ---- hooks ----
{View.TIMES.golden=['#f5cf9e','#ffc47c',1.44,.62,62,24,'#2a62b4'];Object.assign(View.TIMES,{day:['#aadffb','#fff1d6',1.2,.58,48,38,'#04286f']});View.TIMES.sunset[6]='#3a4aa6';
 const paint=View.paintSky;View.paintSky=function(time){if(Art.plain)Air.plain();Air.set(time);if(Land.level<1||World.sea||!G.live)return paint.call(this,time);if(this.sky){this.scene.remove(this.sky);this.sky.geometry.dispose();this.sky.material.dispose()}this.sky=Sky.mesh(time);this.sky.scale.setScalar(1200);this.scene.add(this.sky)};
 const gm=Art.groundMaterial;Art.groundMaterial=function(m){const r=gm.call(this,m);if(this.plain||!Nature.land||!Land.wide||Land.level<1)return r;const old=r.onBeforeCompile,near=!!Air.near;r.defines={...r.defines,[near?'LAND_NEAR':'LAND_ALL']:1};r.onBeforeCompile=s=>{old(s);Air.compile(s,near)};return r};
 // the ground's colours are kept as they are worked out, for the relief close by
 const ter=View.terrain;View.terrain=function(){const on=Land.wide&&Land.level>0,n=N*N*4;Air.tintAt=on?new Uint8Array(n):null;Air.splatAt=on?new Uint8Array(n):null;Air.sea=null;
  if(on){const col=this.groundColor,A=Air.tintAt,B=Air.splatAt;this.groundColor=function(x,z,h){const c=col.call(this,x,z,h),k=(Math.round((z+SIZE)/STEP)*N+Math.round((x+SIZE)/STEP))*4,v=(1+noise(x/9,z/9)*.05)*255,s=this.splat;A[k]=Math.min(255,c.r*v);A[k+1]=Math.min(255,c.g*v);A[k+2]=Math.min(255,c.b*v);A[k+3]=255;for(let i=0;i<4;i++)B[k+i]=s[i]*255;return c};try{ter.call(this)}finally{delete this.groundColor;this.groundColor=col}}else ter.call(this);
  if(on&&Land.level>1){Air.maps();const w=this.scene.children.filter(o=>o.isMesh).pop();w.material.dispose();Air.water(w,this.time)}};
 // Trees and bushes move in the wind, more towards the top, each a little out of step.
 const lit=View.painted;View.sway=function(m){if(Land.level<1||Art.plain)return m;const old=m.onBeforeCompile;m.defines={...m.defines,TREE_SWAY:1};m.onBeforeCompile=s=>{old.call(m,s);Air.through(s,.55);s.uniforms.uWind=Air.time;s.vertexShader='uniform float uWind;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 #ifdef USE_INSTANCING
  float tP = instanceMatrix[3].x * 0.37 + instanceMatrix[3].z * 0.23, tH = max( position.y - 0.4, 0.0 );
  transformed.x += ( sin( uWind * 0.9 + tP ) + 0.5 * sin( uWind * 2.1 + tP * 2.0 ) ) * tH * tH * 0.0016 + sin( uWind * 3.1 + position.y * 2.0 + position.x * 3.0 + tP ) * 0.018 * min( tH, 2.0 );
  transformed.z += cos( uWind * 0.8 + tP * 1.3 ) * tH * tH * 0.0011;
 #endif`)};return m};
 const boom=View.boom;View.boom=function(p,radius,color){boom.call(this,p,radius,color);const k=Math.min(1.6,radius/5);for(let i=0;i<9;i++){const a=R(0,6.28),s=R(1,5)*k;Air.throw(p.x+R(-.5,.5),p.y+R(.2,1),p.z+R(-.5,.5),Math.cos(a)*s,R(1.5,4.5)*k,Math.sin(a)*s,i%3?'#6f6a64':'#4d4945',.55,R(1.6,3)*k,R(1.2,2.4))}}}
