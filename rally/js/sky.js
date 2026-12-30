'use strict';
// Volumetric cumulus / cumulonimbus, carried over from Claudenite's sky.js.
const Sky={
 stage:.05,maps:null,job:null,melt:0,quality:2,ren:null,n2:null,
 size(){return[0,448,768,1024][this.quality]},steps(){return[0,26,36,46][this.quality]},slices(){return[0,40,48,56][this.quality]},
 noise(){if(this.n3)return this.n3;const S=64,r=this.ren,rt=new THREE.WebGLRenderTarget(S*8,S*8,{minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter,depthBuffer:false}),m=this.pass(`precision highp float;varying vec2 u;
vec3 h3(vec3 p,float c){p=mod(p,c);p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
float cell(vec3 p,float c){p*=c;vec3 i=floor(p),f=p-i;float d=1.;for(int x=-1;x<2;x++)for(int y=-1;y<2;y++)for(int z=-1;z<2;z++){vec3 g=vec3(x,y,z),q=g+h3(i+g,c)-f;d=min(d,dot(q,q));}return 1.-sqrt(d);}
float val(vec3 p,float c){p*=c;vec3 i=floor(p),f=p-i;f=f*f*(3.-2.*f);float a=0.;for(int k=0;k<8;k++){vec3 g=vec3(k&1,(k>>1)&1,(k>>2)&1);vec3 w=mix(1.-f,f,g);a+=w.x*w.y*w.z*h3(i+g,c).x;}return a;}
void main(){vec2 q=floor(u*512.);vec2 t=floor(q/64.);vec3 p=(vec3(mod(q,64.),t.y*8.+t.x)+.5)/64.;
 float w=cell(p,4.)*.6+cell(p,8.)*.27+cell(p,16.)*.13,v=val(p,4.)*.55+val(p,8.)*.3+val(p,16.)*.15;
 gl_FragColor=vec4(clamp((w-.18)*1.15*.72+v*.42,0.,1.),cell(p,8.)*.6+cell(p,16.)*.4,0.,1.);}`,{});
  this.draw(m,rt);const px=new Uint8Array(S*S*64*4),d=new Uint8Array(S*S*S*4);r.readRenderTargetPixels(rt,0,0,S*8,S*8,px);for(let z=0;z<S;z++){const ox=z%8*S,oy=(z>>3)*S;for(let y=0;y<S;y++)for(let x=0;x<S;x++){const a=((oy+y)*S*8+ox+x)*4,b=((z*S+y)*S+x)*4;d[b]=px[a];d[b+1]=px[a+1];d[b+3]=255}}rt.dispose();m.dispose();
  const t=this.n3=new THREE.DataTexture3D(d,S,S,S);t.format=THREE.RGBAFormat;t.type=THREE.UnsignedByteType;t.wrapS=t.wrapT=t.wrapR=THREE.RepeatWrapping;t.minFilter=t.magFilter=THREE.LinearFilter;t.unpackAlignment=1;t.needsUpdate=true;return t},
 pass(fragmentShader,uniforms){return new THREE.ShaderMaterial({uniforms,fragmentShader,vertexShader:'varying vec2 u;void main(){u=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}',depthTest:false,depthWrite:false})},
 draw(mat,rt){if(!this.flat){this.flat=new THREE.Scene();this.flat.add(this.quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2),mat));this.quad.frustumCulled=false;this.eye=new THREE.Camera()}this.quad.material=mat;const r=this.ren,a=r.autoClear;r.autoClear=false;r.setRenderTarget(rt);r.render(this.flat,this.eye);r.setRenderTarget(null);r.autoClear=a},
 // Where a direction lies on the round map, with most of the room given to the low sky, and back again.
 MAP:`vec2 onMap(vec3 v){float e=asin(clamp(v.y,-1.,1.))/1.5707963,r=1.-pow(clamp((e+.02)/1.02,0.,1.),.62);return .5+normalize(v.xz+1e-5)*r*.49;}
`,
 CLOUD:`precision highp float;precision highp sampler3D;varying vec2 u;uniform sampler3D n3;uniform sampler2D n2;uniform float t,s,steps,roll;uniform vec3 sunD,sunC,hor,zen;
const float R=700.;
float shell(float y,float h){return -R*y+sqrt(R*R*y*y+2.*R*h+h*h);}
float tall,low_;
// How much cloud at p (kilometres). Small heaps early on; later whole towers that spread into an anvil where they hit the ceiling.
float cloud(vec3 p,float h,bool fine){
 vec2 w=p.xz+vec2(.020,.011)*t;w+=h*vec2(.10,.05)*(.4+s);
 float a=texture(n2,w*.021).r,b=texture(n2,w*.0067+.37).r,k=texture(n2,w*.057+.11).r,m=mix(k*.80+b*.20,a*.62+b*.38,smoothstep(.05,.7,s));
 float c=smoothstep(mix(.500,.27,s),mix(.640,.42,s),m);if(c<=.01)return 0.;
 float tower=mix(.20+.55*c,.35+.75*smoothstep(.42,.62,b)*smoothstep(0.,.5,c),s),H=h/(tall*tower);if(H>=1.||H<=0.)return 0.;
 float anvil=s*s*smoothstep(.70,.95,h/tall)*smoothstep(.6,1.,tower);c=min(1.,c+anvil*.35);
 float shape=smoothstep(0.,.07,H)*mix(smoothstep(1.,.35,H),smoothstep(1.,.86,H),max(anvil,s*.55));
 vec3 q=vec3(w.x,h-t*.012*(1.+s),w.y);float n=texture(n3,q*vec3(.21,.25,.21)).r;
 float d=n*shape-(1.-c)*.72;d=d/(1.-(1.-c)*.72+.001);if(d<=0.)return 0.;
 if(fine){float e=texture(n3,q*vec3(.93,1.05,.93)+.3).g;d-=e*mix(.30,.20,s)*(1.-min(1.,d*1.6));}
 return clamp(d*1.7,0.,1.);}
float hg(float c,float g){float k=1.+g*g-2.*g*c;return (1.-g*g)/(k*sqrt(k));}
void main(){vec2 q=(u-.5)/.49;float r=length(q);if(r>1.01){gl_FragColor=vec4(0.);return;}
 float e=pow(max(1.-r,0.),1./.62)*1.02-.02,el=e*1.5707963;vec2 f=r>1e-4?q/r:vec2(1.,0.);vec3 v=vec3(f.x*cos(el),sin(el),f.y*cos(el));
 tall=mix(1.7,8.6,smoothstep(0.,.95,s));low_=mix(1.25,.95,s);float d0=shell(v.y,low_),d1=shell(v.y,low_+tall);d1=min(d1,d0+mix(9.,26.,s)+4.);if(d0>95.){gl_FragColor=vec4(0.);return;}
 float len=(d1-d0)/steps,j=fract(52.9829189*fract(dot(gl_FragCoord.xy+roll,vec2(.06711056,.00583715))));
 float c=dot(v,sunD),phase=mix(hg(c,.72)*.55+hg(c,-.18)*.6,1.,.28)*1.02,T=1.,far=0.,wt=0.;vec3 sum=vec3(0.);float ext=mix(5.2,7.5,s);
 vec3 sky=mix(zen,hor,.55);
 // long strides through clear air; on meeting cloud, one step back and then short ones
 float d=d0+j*len,stride=len*1.35;bool in_=false;float empty=0.;
 for(float i=0.;i<90.;i++){if(i>=steps*1.45||T<.015||d>d1)break;vec3 p=v*d;float h=length(vec3(p.x,p.y+R,p.z))-R-low_,n=cloud(p,h,in_);
  if(!in_){if(n>.004){in_=true;empty=0.;d-=stride*.8;stride=len*.42;d=max(d,d0);}else d+=stride;continue;}
  float at=d;d+=stride;if(n<=.004){empty++;if(empty>5.){in_=false;stride=len*1.35;}continue;}empty=0.;
  // the way to the sun: five longer and longer strides through the same cloud
  float od=0.,st=.10+tall*.012;vec3 l=p;for(int k=0;k<5;k++){l+=sunD*st;float g=length(vec3(l.x,l.y+R,l.z))-R-low_;od+=cloud(l,g,k<2)*st;st*=1.75;}
  float x=od*ext,sunny=exp(-x*1.05)+.42*exp(-x*.26)+.12*exp(-x*.07),edge=1.-.55*exp(-n*5.);
  float up=clamp(h/tall,0.,1.);
  vec3 lit=sunC*sunny*phase*edge*mix(.80,.42,s)+sky*(mix(.40,.22,s)+mix(.34,.40,s)*sqrt(up));
  lit=lit/(1.+lit*.22)*1.12;float a=exp(-n*ext*stride);sum+=T*(1.-a)*lit;far+=T*(1.-a)*at;wt+=T*(1.-a);T*=a;}
 float A=1.-T;if(wt>0.){far/=wt;float k=1.-exp(-max(far-4.,0.)*mix(.020,.030,s));sum=mix(sum,mix(hor,sunC,.18*pow(max(c,0.),4.))*A,k);}
 // where the map ends, the clouds sink into the haze
 A*=smoothstep(-.012,.045,v.y);sum*=smoothstep(-.012,.045,v.y);gl_FragColor=vec4(sum,A);}`,
 start(time){const u={n3:{value:this.noise()},n2:{value:this.n2},t:{value:0},s:{value:0},steps:{value:this.steps()},roll:{value:0},sunD:{value:new THREE.Vector3()},sunC:{value:new THREE.Color()},hor:{value:new THREE.Color()},zen:{value:new THREE.Color()}};this.cloud?.dispose();this.cloud=this.pass(this.CLOUD,u);
  const S=this.size();if(!this.maps||this.maps[0].width!==S){this.maps?.forEach(m=>m.dispose());this.maps=[0,1,2].map(()=>{const m=new THREE.WebGLRenderTarget(S,S,{minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,depthBuffer:false});m.scissorTest=true;return m})}this.job=null;this.fresh=true},
 aim(){const u=this.cloud.uniforms;u.t.value=this.time;u.s.value=this.stage;u.sunD.value.copy(this.sunD);u.sunC.value.copy(this.sunC);u.hor.value.copy(this.hor);u.zen.value.copy(this.zen);u.steps.value=this.steps();u.roll.value=(this.turn=((this.turn||0)+1)%64)*5.588},
 // One slice a picture. When a map is done it becomes the one we melt into.
 paint(all){const M=this.maps,S=M[0].width;if(!this.job){this.aim();this.job={i:0,n:all?16:this.slices()}}const n=this.job.n;const r=this.ren,sh=r.shadowMap.enabled;r.shadowMap.enabled=false;
  do{const k=this.job.i++,y0=Math.floor(S*k/n),y1=Math.floor(S*(k+1)/n);M[2].scissor.set(0,y0,S,y1-y0);this.draw(this.cloud,M[2])}while(all&&this.job.i<n);r.shadowMap.enabled=sh;
  if(this.job.i>=n){const[a,b,c]=M;this.maps=[b,c,a];this.job=null;this.melt=0;if(all&&this.fresh){this.fresh=false;this.paint(true)}}},
 // The hours a day runs through, in order. power: how strong the sun (or the moon) is; day: how light it is; expo: how far the eye opens.
 HOURS:[{id:'golden',hor:'#f6c08e',mid:'#86a6d4',zen:'#2f62b0',sun:'#ffc486',power:1,day:1,expo:1},{id:'sunset',hor:'#ff7d4e',mid:'#a8628c',zen:'#2c3672',sun:'#ff8440',power:.7,day:.75,expo:1},
  {id:'blue',hor:'#6f86c2',mid:'#33508e',zen:'#0f1f52',sun:'#8aa4e6',power:.24,day:.34,expo:1.05},{id:'night',hor:'#141f3c',mid:'#090f26',zen:'#02040f',sun:'#8098c8',power:.1,day:.1,expo:1.15},
  {id:'dawn',hor:'#f6b4aa',mid:'#96a2ce',zen:'#3a5a9c',sun:'#ffbe9c',power:.65,day:.8,expo:.88},{id:'day',hor:'#cfe3f4',mid:'#7fb0e4',zen:'#245fc4',sun:'#fff1da',power:.95,day:1,expo:.8}],STORM:{hor:'#a98f80',mid:'#5a6472',zen:'#2b3644',sun:'#f2b684'},
 init(ren,n2,dir,quality){this.ren=ren;this.n2=n2;this.time=2600;this.sunD=dir;this.quality=quality;const c=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,new THREE.Color(v)]));this.C=this.HOURS.map(h=>c({hor:h.hor,mid:h.mid,zen:h.zen,sun:h.sun}));this.B=c(this.STORM);this.hor=new THREE.Color();this.mid=new THREE.Color();this.zen=new THREE.Color();this.sunC=new THREE.Color();this.hour=0;this.tint();
  const m=this.dome=new THREE.Mesh(new THREE.SphereGeometry(1,32,20),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{hor:{value:this.hor},zen:{value:this.zen},mid:{value:this.mid},sunC:{value:this.sunC},sunD:{value:dir},n:{value:n2},t:{value:0},hdr:{value:1},ground:{value:0},peaks:{value:1},A:{value:null},B:{value:null},f:{value:0},s:{value:0},vol:{value:1},day:{value:1},flash:{value:new THREE.Vector4()},hazeTone:{value:new THREE.Vector4()}},
   vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position.z=gl_Position.w*.99999;}',
   fragmentShader:`varying vec3 d;uniform vec3 hor,mid,zen,sunC,sunD;uniform sampler2D n,A,B;uniform float hdr,ground,t,peaks,f,s,vol,day;uniform vec4 flash,hazeTone;
`+this.MAP+`void main(){vec3 v=normalize(d);float up=max(v.y,0.),q=max(dot(v,sunD),0.);
 vec3 c=mix(mix(hor,mid,smoothstep(0.,.36,up)),zen,smoothstep(.16,.92,up));
 // light scattered round the sun, wide and warm near the horizon
 c=mix(c,mix(hor,sunC,.65),(pow(q,4.)*.30*(1.-up*.6)+pow(q,18.)*.45)*(1.-.55*s));
 // high streaks of ice cloud, combed out by the wind
 vec2 p=v.xz/(max(v.y,0.)+.22);p=mat2(.88,.47,-.47,.88)*p;p.y+=(texture2D(n,p*.045).r-.5)*1.1;
 float w=texture2D(n,vec2(p.x*.035+t*.0006,p.y*.21)).r*.55+texture2D(n,vec2(p.x*.09-t*.0008,p.y*.66+.2)).r*.45,g=texture2D(n,p*.028+.6).r;
 c=mix(c,mix(vec3(1.),sunC,.35)*day,smoothstep(.40,.64,w)*smoothstep(.30,.50,g)*smoothstep(.02,.16,v.y)*.8*(1.-smoothstep(.25,.7,s)));
 float disc=smoothstep(.99915,.99965,q)*1.6+pow(q,900.)*1.1+pow(q,140.)*.40;vec4 k=vec4(0.);
 if(vol>.5){vec2 m=onMap(v);vec2 e=texture2D(n,v.xz/(max(v.y,0.)+.3)*.35+t*.002).gb-.5;m+=e*.0055*smoothstep(0.,.2,v.y);k=mix(texture2D(A,m),texture2D(B,m),f);
  // crisp the edges a little; the map itself is soft
  float a=smoothstep(.02,.94,k.a);k.rgb*=a/max(k.a,.001);k.a=a;
  float l=pow(max(dot(v,flash.xyz),0.),3.)*flash.w;k.rgb+=vec3(.78,.84,1.)*l*k.a*(.35+.9*k.a);}
 // stars come out as the light goes
 if(day<.45&&v.y>0.){vec3 g=v*170.,id=floor(g);float h=fract(sin(dot(id,vec3(12.99,78.23,37.72)))*43758.55);c+=vec3(.85,.9,1.)*step(.985,h)*smoothstep(.45,.05,length(fract(g)-.5))*smoothstep(.45,.12,day)*smoothstep(0.,.2,v.y)*(.4+.6*fract(h*71.));}
 c+=sunC*disc*(1.-k.a)*(1.-.5*s);c=c*(1.-k.a)+k.rgb;
 if(peaks>.5&&v.y<.2){float az=atan(v.z,v.x)/6.2831853,warm=pow(q,4.)*.3;
  for(int i=0;i<2;i++){float o=float(i),h=texture2D(n,vec2(az*(3.-o)+o*.37,.31+o*.4)).a*.55+texture2D(n,vec2(az*(9.-o*2.),.7+o*.13)).a*.2;h=max(0.,h-.34)*(.34-o*.13)+.004;
   float in_=smoothstep(h+.0016,h-.0016,v.y),snow=smoothstep(.055,.085,v.y+texture2D(n,vec2(az*31.,v.y*9.)).r*.03-.015);
   vec3 rock=mix(mix(mid*.62,hor,.45-o*.12),mix(hor,vec3(1.),.4*day),snow*.5*(1.-s*.6));rock=mix(rock,mix(hor,sunC,.6),warm*(1.-s));c=mix(c,mix(hor,rock,smoothstep(-.01,.07,v.y)*(.85-.45*s)+.08),in_);}}
 if(ground>.5)c=mix(c,vec3(.62,.64,.70)*mix(1.,.8,s)*day,smoothstep(0.,-.05,v.y));c=pow(max(c,0.),vec3(2.2))*1.25;if(hdr>.5){float l=dot(c,vec3(.3,.6,.1));c*=1.+1.1*smoothstep(.55,1.5,l);c+=pow(sunC,vec3(2.2))*(smoothstep(.99930,.99970,q)*70.+pow(q,1400.)*7.)*day*day*(1.-k.a)*(1.-.8*s)*step(0.,v.y);}gl_FragColor=vec4(ground>.5?min(c,vec3(hdr>.5?24.:3.)):c,1.);
#include <encodings_fragment>
}`}));m.frustumCulled=false;m.renderOrder=-10;return m},
 tint(){const k=smooth(.08,.95,this.stage),n=this.HOURS.length,h=((this.hour%n)+n)%n,i=Math.floor(h),j=(i+1)%n,f=h-i,A=this.HOURS[i],B=this.HOURS[j];for(const q of['power','day','expo'])this[q]=lerp(A[q],B[q],f);
  for(const[c,m]of[['hor','hor'],['mid','mid'],['zen','zen'],['sunC','sun']]){const s=this.tmp||(this.tmp=new THREE.Color()),w=c==='sunC'?k*.6:k;this[c].copy(this.C[i][m]).lerp(this.C[j][m],f);s.copy(this.B[m]).multiplyScalar(this.day);this[c].lerp(s,w)}// moonlight is a fraction of sunlight, in the clouds and the haze as much as on the ground
  this.sunC.multiplyScalar(lerp(.2,1,smooth(.1,.8,this.day)));if(this.dome)this.dome.material.uniforms.day.value=this.day},
 setQuality(q){this.quality=q;this.dome.material.uniforms.vol.value=q?1:0;if(q)this.start()},
 frame(dt){this.time+=dt;this.tint();const u=this.dome.material.uniforms;u.t.value=this.time;u.s.value=this.stage;if(!this.quality)return;this.paint(this.fresh);this.melt=Math.min(1,this.melt+1/this.slices());u.A.value=this.maps[0].texture;u.B.value=this.maps[1].texture;u.f.value=this.melt}
};
