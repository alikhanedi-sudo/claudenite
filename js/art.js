'use strict';
// The art style: hand-painted textures generated at load, shader touches that map them onto the world, the sky and the baked shading.
const Art={
 plain:false,pixels:{},textures:{},
 // ---- painting. Everything wraps, so textures tile without seams. ----
 rand(seed){let s=seed*9301+49297;return()=>(s=(s*16807)%2147483647)/2147483647},
 noise(size,cells,seed){const r=this.rand(seed),g=Array.from({length:cells*cells},r),out=new Float32Array(size*size);
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){const fx=x/size*cells,fy=y/size*cells,i=fx|0,j=fy|0,u=fx-i,v=fy-j,a=u*u*(3-2*u),b=v*v*(3-2*v),at=(p,q)=>g[(q%cells)*cells+(p%cells)];
   out[y*size+x]=(at(i,j)*(1-a)+at(i+1,j)*a)*(1-b)+(at(i,j+1)*(1-a)+at(i+1,j+1)*a)*b}return out},
 // A canvas of brightness values (1 = the material's own colour) that brush strokes are laid onto.
 sheet(size,base){const v=new Float32Array(size*size).fill(base),wrap=n=>((n%size)+size)%size;
  return{v,size,add(x,y,k){v[wrap(y|0)*size+wrap(x|0)]+=k},
   rect(x,y,w,h,k){for(let j=0;j<h;j++)for(let i=0;i<w;i++)this.add(x+i,y+j,k)},
   // A soft tapered stroke, like one pull of a brush.
   stroke(x,y,len,wid,ang,k){const c=Math.cos(ang),s=Math.sin(ang);for(let t=0;t<len;t+=.7){const f=Math.sin((t+.5)/(len+1)*Math.PI),w=Math.max(.6,wid*f);for(let o=-w/2;o<w/2;o+=.7)this.add(x+c*t-s*o,y+s*t+c*o,k*(1-Math.abs(o)/w))}}}},
 material(kind){const S=256,p=this.sheet(S,.9),r=this.rand(kind.length*31+kind.charCodeAt(0)),R2=(a,b)=>a+r()*(b-a);
  const blot=(cells,amp,seed)=>{const n=this.noise(S,cells,seed);for(let i=0;i<n.length;i++)p.v[i]+=(n[i]-.5)*amp};
  const brush=(n,len,wid,ang,spread,k)=>{for(let i=0;i<n;i++)p.stroke(R2(0,S),R2(0,S),R2(len*.5,len),wid,ang+R2(-spread,spread),R2(-k,k))};
  blot(4,.12,7);blot(11,.07,13);
  if(kind==='plank'){for(let y=0;y<S;y+=32){const tone=R2(-.08,.06),cut=R2(0,S);p.rect(0,y,S,32,tone);p.rect(0,y,S,3,-.26);p.rect(0,y+3,S,2,.1);p.rect(cut,y,3,32,-.24);p.rect(cut+3,y,2,32,.08);for(let i=0;i<14;i++)p.stroke(R2(0,S),y+R2(6,29),R2(30,110),R2(1.5,3),R2(-.03,.03),R2(-.13,.09));for(const e of[8,-8]){p.stroke(cut+e,y+9,4,4,0,-.3);p.stroke(cut+e,y+23,4,4,0,-.3)}}}
  else if(kind==='brick'){for(let row=0;row<8;row++){const y=row*32;for(let i=0;i<4;i++){const x=i*64+(row%2)*32,t=R2(-.11,.08);p.rect(x+3,y+3,58,26,t);p.rect(x+4,y+4,56,3,.09);p.rect(x+4,y+25,56,3,-.09);for(let k=0;k<6;k++)p.stroke(x+R2(6,44),y+R2(8,24),R2(8,22),R2(3,6),R2(-.3,.3),R2(-.09,.09))}p.rect(0,y,S,3,.07);for(let i=0;i<4;i++)p.rect(i*64+(row%2)*32-1,y,4,32,.07)}}
  else if(kind==='stone'){for(let y=0;y<S;){const h=r()<.5?40:56,rowH=Math.min(h,S-y);for(let x=R2(0,30),end=x+S;x<end;){const w=Math.min(R2(40,86),end-x);p.rect(x+3,y+3,w-5,rowH-5,R2(-.12,.08));p.rect(x+5,y+4,w-9,3,.1);p.rect(x+5,y+rowH-6,w-9,4,-.11);p.rect(x,y,3,rowH,-.22);p.rect(x,y,w,3,-.22);x+=w}y+=rowH}brush(500,16,5,.4,1.4,.08)}
  else if(kind==='siding'){for(let y=0;y<S;y+=28){p.rect(0,y,S,28,R2(-.035,.035));p.rect(0,y,S,3,-.17);p.rect(0,y+3,S,3,.1)}brush(380,46,3,0,.02,.06)}
  else if(kind==='ridge'){for(let x=0;x<S;x+=32){p.rect(x,0,10,S,-.11);p.rect(x+10,0,3,S,.12);p.rect(x+28,0,4,S,-.18);for(let y=20;y<S;y+=108){p.stroke(x+18,y,4,4,0,-.3);p.stroke(x+18,y-2,3,3,0,.2)}}brush(260,50,3,1.57,.04,.09)}
  else if(kind==='rock'){blot(7,.2,3);brush(420,44,10,.5,.5,.13);for(let i=0;i<34;i++){let x=R2(0,S),y=R2(0,S),a=R2(0,6);for(let k=0;k<4;k++){p.stroke(x,y,R2(10,22),2.4,a,-.22);p.stroke(x+2,y+2,R2(8,16),1.6,a,.12);x+=Math.cos(a)*14;y+=Math.sin(a)*14;a+=R2(-.8,.8)}}}
  else if(kind==='cloth'){for(let y=0;y<S;y+=4)p.rect(0,y,S,1,-.045);for(let x=0;x<S;x+=4)p.rect(x,0,1,S,-.03);brush(150,60,14,1.2,.7,.07)}
  else if(kind==='window'){blot(2,.2,5);for(let i=0;i<9;i++)p.stroke(R2(0,S),R2(0,S),R2(60,150),R2(8,26),-.9,R2(.06,.17))}
  else brush(520,32,10,.7,.9,.048); // painted plaster, concrete and everything else
  return p.v},
 // Fine grain shared by every model: soft dabs, centred on 0.5 so it lightens as much as it darkens.
 paintSheet(){const S=256,p=this.sheet(S,.5),r=this.rand(5);const n=this.noise(S,9,21),m=this.noise(S,37,4);for(let i=0;i<n.length;i++)p.v[i]+=(n[i]-.5)*.09+(m[i]-.5)*.05;for(let i=0;i<900;i++)p.stroke(r()*S,r()*S,8+r()*20,2+r()*6,.9+(r()-.5)*.9,(r()-.5)*.085);return p.v},
 // Ground detail, one pattern per channel: grass blades, sand ripples, drifted snow, cracked rock.
 groundSheet(){const S=256,out=[0,1,2,3].map(()=>this.sheet(S,.5)),[grass,sand,snow,rock]=out,r=this.rand(11),R2=(a,b)=>a+r()*(b-a);
  const blot=(p,cells,amp,seed)=>{const n=this.noise(S,cells,seed);for(let i=0;i<n.length;i++)p.v[i]+=(n[i]-.5)*amp};
  blot(grass,6,.05,1);blot(grass,23,.035,2);for(let i=0;i<2600;i++)grass.stroke(R2(0,S),R2(0,S),R2(5,13),2,R2(-2.1,-1.05),R2(-.13,.16));
  blot(sand,5,.1,3);const warp=this.noise(S,5,9);for(let y=0;y<S;y++)for(let x=0;x<S;x++)sand.v[y*S+x]+=Math.sin((y+warp[y*S+x]*46)/S*Math.PI*2*11)*.05+(r()-.5)*.05;
  blot(snow,4,.09,4);blot(snow,17,.04,5);for(let i=0;i<260;i++)snow.stroke(R2(0,S),R2(0,S),R2(20,60),R2(3,9),R2(-.15,.15),R2(-.03,.04));for(let i=0;i<500;i++)snow.add(R2(0,S),R2(0,S),.12);
  blot(rock,6,.24,6);blot(rock,19,.12,8);for(let i=0;i<420;i++)rock.stroke(R2(0,S),R2(0,S),R2(12,44),R2(2,8),R2(-.2,.2),R2(-.15,.13));
  return out.map(p=>p.v)},
 bytes(channels){const n=channels[0].length,d=new Uint8Array(n*4);for(let i=0;i<n;i++)for(let k=0;k<4;k++){const c=channels[Math.min(k,channels.length-1)][i];d[i*4+k]=k===3&&channels.length<4?255:Math.max(0,Math.min(255,c*255))}return d},
 data(key,make){return this.pixels[key]||(this.pixels[key]=make())},
 texture(key){let t=this.textures[key];if(t)return t;
  const d=this.data(key,()=>key==='paint'?this.bytes([this.paintSheet()]):key==='ground'?this.bytes(this.groundSheet()):key==='water'?this.waterBytes():this.warm(this.material(key))),S=Math.sqrt(d.length/4)|0;
  t=this.textures[key]=new THREE.DataTexture(d,S,S,THREE.RGBAFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t},
 // Painters shade toward blue and light toward yellow.
 warm(v){const d=new Uint8Array(v.length*4);for(let i=0;i<v.length;i++){const k=Math.max(.35,Math.min(1,v[i])),cool=Math.max(0,.9-k);d[i*4]=255*k*(1-cool*.12);d[i*4+1]=255*k;d[i*4+2]=255*Math.min(1,k*(1+cool*.3)-Math.max(0,k-.93)*.5);d[i*4+3]=255}return d},
 waterBytes(){const S=256,a=this.noise(S,6,2),b=this.noise(S,13,3),d=new Uint8Array(S*S*4);for(let i=0;i<S*S;i++){const crest=Math.pow(Math.max(0,1-Math.abs(a[i]+b[i]-1)*5),2),k=.8+(a[i]-.5)*.16+crest*.2;d[i*4]=255*Math.min(1,k+crest*.1);d[i*4+1]=d[i*4+2]=255*Math.min(1,k+.05);d[i*4+3]=255}return d},
 // ---- shaders ----
 // Project textures along the world axes, so a stretched wall keeps square bricks.
 worldVertex:`
#ifdef USE_UV
 vec4 artPos = vec4( transformed, 1.0 );
 #ifdef USE_INSTANCING
  artPos = instanceMatrix * artPos;
 #endif
 artPos = modelMatrix * artPos;
 vec3 artN = abs( objectNormal );
 vUv = ( artN.y > 0.5 ? artPos.xz : ( artN.x > 0.5 ? artPos.zy : artPos.xy ) ) * 0.31;
 vFoot = 9.0;
 #ifdef USE_INSTANCING
  float artTall = length( instanceMatrix[1].xyz ); if( artN.y < 0.5 && artTall > 1.1 ) vFoot = ( position.y + 0.5 ) * artTall;
 #endif
#endif`,
 modelVertex:`
 vec3 artN = abs( objectNormal );
 vec3 artP = transformed;
 #ifdef USE_INSTANCING
  artP = ( instanceMatrix * vec4( transformed, 1.0 ) ).xyz;
 #endif
 vPaintUv = ( artN.y > 0.6 ? artP.xz : ( artN.x > artN.z ? artP.zy : artP.xy ) ) * 0.9;`,
 modelFragment:`
 diffuseColor.rgb *= 0.14 + texture2D( artPaint, vPaintUv ).r * 1.72;`,
 groundFragment:`
 vec4 artNear = texture2D( artGround, vArtWorld / 6.0 );
 vec4 artFar = texture2D( artGround, vArtWorld / 53.0 );
 float artD = dot( artNear, vSplat ) + dot( artFar, vSplat ) - 0.5;
 diffuseColor.rgb *= 0.08 + artD * 1.84;`,
 worldMaterial(m){if(this.plain||!m.map)return m;m.onBeforeCompile=s=>{s.vertexShader='varying float vFoot;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>'+Art.worldVertex);
   // walls darken where they meet the floor, and the worn parts of a texture are smoother than the rest
   s.fragmentShader='varying float vFoot;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n diffuseColor.rgb *= 1.0 - 0.34 * exp( - max( vFoot, 0.0 ) * 1.9 );').replace('#include <roughnessmap_fragment>','float roughnessFactor = clamp( roughness * ( 1.2 - 0.34 * texelColor.g * texelColor.g ), 0.05, 1.0 );')};return m},
 paintMaterial(m){if(this.plain)return m;m.onBeforeCompile=s=>{s.uniforms.artPaint={value:Art.texture('paint')};
   s.vertexShader='varying vec2 vPaintUv;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>'+Art.modelVertex);
   s.fragmentShader='uniform sampler2D artPaint;\nvarying vec2 vPaintUv;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>'+Art.modelFragment).replace('#include <roughnessmap_fragment>','float roughnessFactor = clamp( roughness * ( 0.8 + 0.4 * texture2D( artPaint, vPaintUv * 2.3 ).r ), 0.05, 1.0 );')};return m},
 groundMaterial(m){if(this.plain)return m;m.onBeforeCompile=s=>{s.uniforms.artGround={value:Art.texture('ground')};
   s.vertexShader='attribute vec4 splat;\nvarying vec4 vSplat;\nvarying vec2 vArtWorld;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n vSplat = splat;\n vArtWorld = position.xz;');
   s.fragmentShader='uniform sampler2D artGround;\nvarying vec4 vSplat;\nvarying vec2 vArtWorld;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>'+Art.groundFragment)};return m},
 // If a phone's graphics driver rejects any of the above, fall back to plain materials.
 watch(onFail){const old=console.error;console.error=(...a)=>{old.apply(console,a);if(!Art.plain&&String(a[0]).startsWith('THREE.WebGLProgram')){Art.plain=true;setTimeout(onFail,0)}}},
 // ---- baked shading: warm light from above, cool bounce below, and a soft contact shadow at the foot of scenery ----
 shade(g,ground){const n=g.n,p=g.p,c=new Array(g.c.length);for(let i=0;i<g.c.length;i+=3){const up=n[i+1]*.5+.5,foot=ground?Math.min(1,Math.max(0,.72+p[i+1]*.5)):1,k=(.87+up*.19)*foot;
   c[i]=Math.min(1,g.c[i]*k*(.985+up*.04));c[i+1]=Math.min(1,g.c[i+1]*k);c[i+2]=Math.min(1,g.c[i+2]*k*(1.045-up*.055))}return c},
 // ---- sky: a gradient dome with drifting painted clouds and a sun, coloured by time of day ----
 sky(zenith,horizon,sunColor,sunDir){const W=72,H=24,pos=[],col=[],idx=[],cloud=this.noise(128,9,31),fine=this.noise(128,29,32),rgb=h=>hex(h),z=rgb(zenith),hz=rgb(horizon),sc=rgb(sunColor),sl=Math.hypot(...sunDir),sd=sunDir.map(v=>v/sl);
  for(let j=0;j<=H;j++){const el=-.12+1.12*Math.pow(j/H,1.25),phi=el*Math.PI/2;for(let i=0;i<=W;i++){const a=i/W*Math.PI*2,x=Math.cos(a)*Math.cos(phi),y=Math.sin(phi),zz=Math.sin(a)*Math.cos(phi);pos.push(x,y,zz);
    const k=Math.pow(Math.max(0,y),.6),c=hz.map((v,n)=>v+(z[n]-v)*k),u=(i%W)/W*256|0,v=j*9,at=(t,q)=>t[(q%128)*128+(t===cloud?u%128:(u*3)%128)];
    let cl=Math.max(0,Math.min(1,(at(cloud,v)*.75+at(fine,v)*.35-.56)*3.2))*Math.max(0,Math.min(1,y*7))*Math.max(0,1-Math.max(0,y-.5)*2.4);
    const glow=Math.pow(Math.max(0,x*sd[0]+y*sd[1]+zz*sd[2]),24)*.55;for(let n=0;n<3;n++){let q=c[n];q+=(Math.min(1,hz[n]*.45+sc[n]*.62)-q)*cl;q+=(sc[n]-q)*glow;col.push(q)}}}
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){const a=j*(W+1)+i,b=a+W+1;idx.push(a,a+1,b,a+1,b+1,b)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setIndex(idx);
  const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide,fog:false,depthWrite:false}));m.frustumCulled=false;m.renderOrder=-1;m.userData.own=true;return m}
};
