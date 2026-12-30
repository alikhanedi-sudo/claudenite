'use strict';
// Procedural PBR texture sets (albedo, normal, roughness), all tiling.
const rng=(s)=>()=>((s=Math.imul(s^s>>>15,s|1)+0x6D2B79F5|0,s^=s+Math.imul(s^s>>>7,s|61),(s^s>>>14)>>>0)/4294967296);
const clamp=(v,a,b)=>v<a?a:v>b?b:v,smooth=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)},lerp=(a,b,t)=>a+(b-a)*t;
function vnoise(x,y,seed,per){const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,h=(i,j)=>{if(per){i=((i%per)+per)%per;j=((j%per)+per)%per}let n=Math.imul(i,374761393)^Math.imul(j,668265263)^Math.imul(seed,1442695041);n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296},u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf);return lerp(lerp(h(xi,yi),h(xi+1,yi),u),lerp(h(xi,yi+1),h(xi+1,yi+1),u),v)}
// Procedural noise on any material: bumps the normal, varies roughness, adds mud, frost and settled snow.
const Surf={add(m,o){o={scale:1,bump:.5,rough:.2,world:0,snow:0,grime:0,...o};m.onBeforeCompile=sh=>{sh.uniforms.nz={value:Sky.n2};
  sh.vertexShader='varying vec3 vP,vPN;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
vP=position;vPN=normal;
#ifdef USE_INSTANCING
${o.world?'vP=(instanceMatrix*vec4(position,1.)).xyz;vPN=mat3(instanceMatrix)*normal;':''}
#endif`);
  sh.fragmentShader=`uniform sampler2D nz;varying vec3 vP,vPN;float gN,gM,gS;
vec4 tri(vec3 p,vec3 w){return texture2D(nz,p.zy)*w.x+texture2D(nz,p.xz)*w.y+texture2D(nz,p.xy)*w.z;}
`+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
vec3 tw=pow(abs(normalize(vPN)),vec3(4.));tw/=tw.x+tw.y+tw.z;vec4 g1=tri(vP*${o.scale.toFixed(3)},tw),g2=tri(vP*${(o.scale*3.7).toFixed(3)}+.3,tw);gN=g1.r*.6+g2.r*.4;
gM=${o.grime.toFixed(2)}*smoothstep(1.05,.3,vP.y)*clamp(smoothstep(.95,.2,vP.y)*1.05-.22+(gN-.5)*1.5,0.,1.);gS=${o.snow.toFixed(2)}*smoothstep(.35,.7,normalize(vPN).y+(gN-.5)*.7);
diffuseColor.rgb=mix(diffuseColor.rgb*(.86+.28*gN),mix(vec3(.10,.062,.038),vec3(.55,.58,.64),smoothstep(.68,.9,g2.a)*.8),gM*.88);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.8,.84,.9),gS);`)
  .replace('#include <roughnessmap_fragment>',`float roughnessFactor=clamp(mix(roughness+(gN-.5)*${o.rough.toFixed(2)},.93,max(gM,gS)),.04,1.);`)
  .replace('#include <metalnessmap_fragment>','float metalnessFactor=metalness*(1.-max(gM,gS));')
  .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
{vec2 gr=((g1.gb-.5)+(g2.gb-.5)*.7)*(${o.bump.toFixed(2)}+gM*.6);vec3 a=normalize(cross(vec3(.31,.9,.27),vPN)),b=cross(normalize(vPN),a);vec3 q=normalize((viewMatrix*vec4(a,0.)).xyz),r=normalize((viewMatrix*vec4(b,0.)).xyz);normal=normalize(normal+q*gr.x+r*gr.y);}`)
  .replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\n#ifdef CLEARCOAT\nmaterial.clearcoat*=1.-gM;\n#endif')};
  m.customProgramCacheKey=()=>'surf'+JSON.stringify(o);return m}};
const Tex={
 field(S,cells,seed){const o=new Float32Array(S*S);let amp=.5,tot=0,c=cells;for(let k=0;k<5&&c<=S;k++,c*=2,amp*=.55){for(let y=0;y<S;y++)for(let x=0;x<S;x++)o[y*S+x]+=vnoise(x*c/S+k*.37+.21,y*c/S+k*.61+.43,seed*7+k*13+5,c)*amp;tot+=amp}for(let i=0;i<o.length;i++)o[i]/=tot;return o},
 data(S,d,srgb){const t=new THREE.DataTexture(d,S,S,THREE.RGBAFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;if(srgb)t.encoding=THREE.sRGBEncoding;t.needsUpdate=true;return t},
 // height -> normal map; colour and roughness from callbacks
 set(S,height,bump,color,rough){const a=new Uint8Array(S*S*4),n=new Uint8Array(S*S*4),r=new Uint8Array(S*S*4),H=(x,y)=>height[((y+S)%S)*S+(x+S)%S];
  for(let y=0;y<S;y++)for(let x=0;x<S;x++){const i=y*S+x,k=i*4,dx=(H(x-1,y)-H(x+1,y))*bump,dy=(H(x,y-1)-H(x,y+1))*bump,l=Math.hypot(dx,dy,1),c=color(height[i],i,x,y),q=rough(height[i],i)*255;
   a[k]=c[0];a[k+1]=c[1];a[k+2]=c[2];a[k+3]=255;n[k]=(dx/l*.5+.5)*255;n[k+1]=(dy/l*.5+.5)*255;n[k+2]=(1/l*.5+.5)*255;n[k+3]=255;r[k+1]=r[k+2]=q;r[k]=clamp(1-((H(x-4,y)+H(x+4,y)+H(x,y-4)+H(x,y+4))/4-height[i])*bump*1.1,.25,1)*255;r[k+3]=255}
  return{map:this.data(S,a,true),normal:this.data(S,n),rough:this.data(S,r)}},
 dirt(){const S=512,h=this.field(S,6,11),f=this.field(S,32,21),R=rng(5);
  for(let p=0;p<2600;p++){const cx=R()*S|0,cy=R()*S|0,r=1+R()*R()*7,a=.12+R()*.2;for(let y=-r|0;y<=r;y++)for(let x=-r|0;x<=r;x++){const d=(x*x+y*y)/(r*r);if(d<1){const i=((cy+y+S)%S)*S+(cx+x+S)%S;h[i]=Math.max(h[i],.5+a*Math.sqrt(1-d))}}}
  return this.set(S,h,4.5,(v,i)=>{const t=smooth(.25,.8,v),g=(f[i]-.5)*60;return[clamp(56+t*70+g,0,255),clamp(43+t*60+g,0,255),clamp(34+t*53+g,0,255)]},(v,i)=>clamp(.98-smooth(.5,.25,v)*.4-f[i]*.1,0,1))},
 snow(){const S=512,h=this.field(S,5,31),f=this.field(S,64,41),R=rng(9);for(let i=0;i<h.length;i++)h[i]+=(f[i]-.5)*.12;
  return this.set(S,h,1.5,(v,i)=>{const t=190+v*65;return[clamp(t-6,0,255),clamp(t-1,0,255),clamp(t+8,0,255)]},(v,i)=>R()<.004?.3:.62+f[i]*.2)},
 // albedo+roughness, normal+cavity in two textures
 pair(S,h,bump,color,rough){const a=new Uint8Array(S*S*4),n=new Uint8Array(S*S*4),H=(x,y)=>h[((y+S)%S)*S+(x+S)%S];for(let y=0;y<S;y++)for(let x=0;x<S;x++){const i=y*S+x,k=i*4,dx=(H(x-1,y)-H(x+1,y))*bump,dy=(H(x,y-1)-H(x,y+1))*bump,l=Math.hypot(dx,dy,1),c=color(h[i],i);a[k]=c[0];a[k+1]=c[1];a[k+2]=c[2];a[k+3]=rough(h[i],i)*255;n[k]=(dx/l*.5+.5)*255;n[k+1]=(dy/l*.5+.5)*255;n[k+2]=clamp(1-((H(x-4,y)+H(x+4,y)+H(x,y-4)+H(x,y+4))/4-h[i])*bump*1.2,.2,1)*255;n[k+3]=255}return[this.data(S,a,true),this.data(S,n)]},
 rock(){const S=512,C=9,R=rng(23),P=Array.from({length:C*C},()=>[R(),R(),R()]),f=this.field(S,5,81),g=this.field(S,40,91),h=new Float32Array(S*S),id=new Float32Array(S*S);
  for(let y=0;y<S;y++)for(let x=0;x<S;x++){const i=y*S+x,X=x/S*C+(f[i]-.5)*1.1,Y=y/S*C+(g[i]-.5)*.25+(f[(i+7777)%(S*S)]-.5)*.6,xi=Math.floor(X),yi=Math.floor(Y);let a=9,b=9,q=0;for(let j=-1;j<2;j++)for(let k=-1;k<2;k++){const c=P[((yi+j+C)%C)*C+(xi+k+C)%C],d=Math.hypot(xi+k+c[0]-X,yi+j+c[1]-Y);if(d<a){b=a;a=d;q=c[2]}else if(d<b)b=d}h[i]=smooth(.0,.16,b-a)*(.45+q*.35)+f[i]*.35+g[i]*.12;id[i]=q}
  return this.pair(S,h,6,(v,i)=>{const t=.45+v*.62+(id[i]-.5)*.22,w=smooth(.55,.75,f[i])*14;return[clamp(118*t+w,0,255),clamp(112*t+w*.6,0,255),clamp(108*t,0,255)]},(v,i)=>clamp(.95-v*.22,.4,1))},
 concrete(){const S=512,f=this.field(S,5,101),g=this.field(S,90,111),h=new Float32Array(S*S);for(let y=0;y<S;y++)for(let x=0;x<S;x++){const i=y*S+x,e=Math.min(x,S-1-x,y,S-1-y);h[i]=.62+(g[i]-.5)*.16+(f[i]-.5)*.12+((y%8)<2?-.03:0)-(e<5?.6*(1-e/5):0)-(g[i]>.70?.12:0)}
  return this.pair(S,h,1.9,(v,i)=>{const t=.70+(f[i]-.5)*.5+(g[i]-.5)*.22-(v<.4?.42:0);return[clamp(158*t+8,0,255),clamp(154*t+7,0,255),clamp(146*t+6,0,255)]},(v,i)=>clamp(.86-(f[i]-.5)*.5,.45,1))},
 noise2(){const S=256,d=new Uint8Array(S*S*4),A=this.field(S,4,51),B=this.field(S,7,61),D=this.field(S,5,71),q=v=>clamp((v-.5)*1.6+.5,0,1)*255;
  for(let y=0;y<S;y++)for(let x=0;x<S;x++){const i=y*S+x;d[i*4]=q(A[i]);d[i*4+1]=clamp(.5+(B[y*S+(x+1)%S]-B[y*S+(x+S-1)%S])*5,0,1)*255;d[i*4+2]=clamp(.5+(B[(y+1)%S*S+x]-B[(y+S-1)%S*S+x])*5,0,1)*255;d[i*4+3]=q(D[i])}return this.data(S,d)}
};
