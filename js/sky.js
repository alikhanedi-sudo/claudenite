'use strict';
// The sky: deep blue with thin streaks and scattered cumulus when the match begins, towers in the middle, and by the last circle a full thunderstorm.
// The clouds are real volumes: light is followed through them towards the sun. That is far too slow to do for every pixel, so a round map of the whole sky
// is painted a thin slice per picture, and each finished map melts into the next. What you see costs a few texture reads; what is painted costs the same in any view.
const Sky={
 stage:0,want:0,maps:null,job:null,flash:0,
 size:()=>[0,448,768,1024][Land.level],steps:()=>[0,26,36,46][Land.level],/* a device that struggles paints thinner slices */slices:()=>[0,40,48,56][Land.level]*(View.scale<.8?2:1),
 get able(){return Land.level>0&&View.ren.capabilities.isWebGL2},
 // Follows the storm: nothing before the first circle, everything at the last. Creative can choose.
 target(){if(G.rules?.sky!==undefined)return G.rules.sky;if(G.mode==='creative'||!G.storm||World.mode==='bomb')return .06;const s=G.storm,n=PHASES.length,i=s.i;if(i<0||G.phase==='lobby')return 0;const p=PHASES[Math.min(i,n-1)],q=s.t>1e8?1:s.shrinking?.5+.5*(1-clamp(s.t/(p[1]||1),0,1)):.5*(1-clamp(s.t/(p[0]||1),0,1));return clamp((i+q)/(n-1),0,1)},
 // ---- billows: a small solid block of noise, made once by the graphics chip ----
 noise(){if(this.n3)return this.n3;const S=64,r=View.ren,rt=new THREE.WebGLRenderTarget(S*8,S*8,{minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter,depthBuffer:false}),m=this.pass(`precision highp float;varying vec2 u;
vec3 h3(vec3 p,float c){p=mod(p,c);p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
float cell(vec3 p,float c){p*=c;vec3 i=floor(p),f=p-i;float d=1.;for(int x=-1;x<2;x++)for(int y=-1;y<2;y++)for(int z=-1;z<2;z++){vec3 g=vec3(x,y,z),q=g+h3(i+g,c)-f;d=min(d,dot(q,q));}return 1.-sqrt(d);}
float val(vec3 p,float c){p*=c;vec3 i=floor(p),f=p-i;f=f*f*(3.-2.*f);float a=0.;for(int k=0;k<8;k++){vec3 g=vec3(k&1,(k>>1)&1,(k>>2)&1);vec3 w=mix(1.-f,f,g);a+=w.x*w.y*w.z*h3(i+g,c).x;}return a;}
void main(){vec2 q=floor(u*512.);vec2 t=floor(q/64.);vec3 p=(vec3(mod(q,64.),t.y*8.+t.x)+.5)/64.;
 float w=cell(p,4.)*.6+cell(p,8.)*.27+cell(p,16.)*.13,v=val(p,4.)*.55+val(p,8.)*.3+val(p,16.)*.15;
 gl_FragColor=vec4(clamp((w-.18)*1.15*.72+v*.42,0.,1.),cell(p,8.)*.6+cell(p,16.)*.4,0.,1.);}`,{});
  this.draw(m,rt);const px=new Uint8Array(S*S*64*4),d=new Uint8Array(S*S*S*4);r.readRenderTargetPixels(rt,0,0,S*8,S*8,px);for(let z=0;z<S;z++){const ox=z%8*S,oy=(z>>3)*S;for(let y=0;y<S;y++)for(let x=0;x<S;x++){const a=((oy+y)*S*8+ox+x)*4,b=((z*S+y)*S+x)*4;d[b]=px[a];d[b+1]=px[a+1];d[b+3]=255}}rt.dispose();m.dispose();
  const t=this.n3=new THREE.DataTexture3D(d,S,S,S);t.format=THREE.RGBAFormat;t.type=THREE.UnsignedByteType;t.wrapS=t.wrapT=t.wrapR=THREE.RepeatWrapping;t.minFilter=t.magFilter=THREE.LinearFilter;t.unpackAlignment=1;t.needsUpdate=true;return t},
 pass(fragmentShader,uniforms){return new THREE.ShaderMaterial({uniforms,fragmentShader,vertexShader:'varying vec2 u;void main(){u=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}',depthTest:false,depthWrite:false})},
 draw(mat,rt){if(!this.flat){this.flat=new THREE.Scene();this.flat.add(this.quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2),mat));this.quad.frustumCulled=false;this.eye=new THREE.Camera()}this.quad.material=mat;const r=View.ren,a=r.autoClear;r.autoClear=false;r.setRenderTarget(rt);r.render(this.flat,this.eye);r.setRenderTarget(null);r.autoClear=a},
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
 start(time){const u={n3:{value:this.noise()},n2:{value:Air.noise()},t:{value:0},s:{value:0},steps:{value:this.steps()},roll:{value:0},sunD:{value:new THREE.Vector3()},sunC:{value:new THREE.Color()},hor:{value:new THREE.Color()},zen:{value:new THREE.Color()}};this.cloud?.dispose();this.cloud=this.pass(this.CLOUD,u);
  const S=this.size();if(!this.maps||this.maps[0].width!==S){this.maps?.forEach(m=>m.dispose());this.maps=[0,1,2].map(()=>{const m=new THREE.WebGLRenderTarget(S,S,{minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,depthBuffer:false});m.scissorTest=true;return m})}this.job=null;this.fresh=true},
 aim(){const u=this.cloud.uniforms,c=this.now;u.t.value=Air.time.value+(this.shift||0);u.s.value=this.stage;u.sunD.value.set(Air.sun[0],Air.sun[1],Air.sun[2]);u.sunC.value.copy(c.sun);u.hor.value.copy(c.hor);u.zen.value.copy(c.zen);u.steps.value=this.steps();u.roll.value=(this.turn=((this.turn||0)+1)%64)*5.588},
 // One slice a picture. When a map is done it becomes the one we melt into.
 paint(all){const M=this.maps,S=M[0].width;if(!this.job){this.aim();this.job={i:0,n:all?16:this.slices()}}const n=this.job.n;const r=View.ren,sh=r.shadowMap.enabled;r.shadowMap.enabled=false;
  do{const k=this.job.i++,y0=Math.floor(S*k/n),y1=Math.floor(S*(k+1)/n);M[2].scissor.set(0,y0,S,y1-y0);this.draw(this.cloud,M[2])}while(all&&this.job.i<n);r.shadowMap.enabled=sh;
  if(this.job.i>=n){const[a,b,c]=M;this.maps=[b,c,a];this.job=null;this.melt=0;if(all&&this.fresh){this.fresh=false;this.paint(true)}}},
 // ---- colours of the whole scene, sliding from fair weather to storm ----
 base:null,now:null,
 set(time){const c=v=>new THREE.Color(v),n=Air.now,o=this.base={hor:c(time[0]),sun:c(time[1]),I:time[2],amb:time[3],zen:c(time[6])};o.mid=n==='day'?c('#2478df'):o.zen.clone().lerp(o.hor,.4);const g=o.sun.clone().lerp(c('#ffffff'),.35);
  // what the storm makes of it: slate, still tinted by the hour
  o.S={hor:c('#87929e').lerp(o.hor,.30),zen:c('#26313f').lerp(o.zen,.14),mid:c('#4c5966').lerp(o.mid,.2),sun:g.multiplyScalar(.86)};if(n==='night'){o.S.hor.multiplyScalar(.35);o.S.zen.multiplyScalar(.3);o.S.mid.multiplyScalar(.32)}else if(n==='dusk'){o.S.hor.multiplyScalar(.7);o.S.zen.multiplyScalar(.75);o.S.mid.multiplyScalar(.72)}
  this.now={hor:o.hor.clone(),zen:o.zen.clone(),mid:o.mid.clone(),sun:o.sun.clone()};this.stage=this.want=this.target();this.red=0},
 mesh(time){this.set(time);if(this.able)this.start(time);const N=this.now,m=new THREE.Mesh(new THREE.SphereGeometry(1,32,20),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{hor:{value:N.hor},zen:{value:N.zen},mid:{value:N.mid},sunC:{value:N.sun},sunD:{value:new THREE.Vector3(time[4],time[5],20).normalize()},n:{value:Air.noise()},t:Air.time,peaks:{value:World.mode==='bomb'?0:1},A:{value:null},B:{value:null},f:{value:0},s:{value:0},vol:{value:this.able?1:0},flash:{value:new THREE.Vector4()},hazeTone:{value:Air.tone},stormRed:{value:Air.red}},
  vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position.z=gl_Position.w*.99999;}',
  fragmentShader:`varying vec3 d;uniform vec3 hor,mid,zen,sunC,sunD;uniform sampler2D n,A,B;uniform float t,peaks,f,s,vol;uniform vec4 flash,hazeTone;
`+Air.GRADE+this.MAP+`void main(){vec3 v=normalize(d);float up=max(v.y,0.),q=max(dot(v,sunD),0.);
 vec3 c=mix(mix(hor,mid,smoothstep(0.,.36,up)),zen,smoothstep(.16,.92,up));
 // light scattered round the sun, wide and warm near the horizon
 c=mix(c,mix(hor,sunC,.65),(pow(q,4.)*.30*(1.-up*.6)+pow(q,18.)*.45)*(1.-.55*s));
 // high streaks of ice cloud, combed out by the wind
 vec2 p=v.xz/(v.y+.22);p=mat2(.88,.47,-.47,.88)*p;p.y+=(texture2D(n,p*.045).r-.5)*1.1;
 float w=texture2D(n,vec2(p.x*.035+t*.0006,p.y*.21)).r*.55+texture2D(n,vec2(p.x*.09-t*.0008,p.y*.66+.2)).r*.45,g=texture2D(n,p*.028+.6).r;
 c=mix(c,mix(vec3(1.),sunC,.35),smoothstep(.40,.64,w)*smoothstep(.30,.50,g)*smoothstep(.02,.16,v.y)*.8*(1.-smoothstep(.25,.7,s)));
 float disc=smoothstep(.99915,.99965,q)*1.6+pow(q,900.)*1.1+pow(q,140.)*.40;vec4 k=vec4(0.);
 if(vol>.5){vec2 m=onMap(v);vec2 e=texture2D(n,v.xz/(v.y+.3)*.35+t*.002).gb-.5;m+=e*.0055*smoothstep(0.,.2,v.y);k=mix(texture2D(A,m),texture2D(B,m),f);
  // crisp the edges a little; the map itself is soft
  float a=smoothstep(.02,.94,k.a);k.rgb*=a/max(k.a,.001);k.a=a;
  float l=pow(max(dot(v,flash.xyz),0.),3.)*flash.w;k.rgb+=vec3(.78,.84,1.)*l*k.a*(.35+.9*k.a);}
 c+=sunC*disc*(1.-k.a)*(1.-.5*s);c=c*(1.-k.a)+k.rgb;
 if(peaks>.5&&v.y<.2){float az=atan(v.z,v.x)/6.2831853,warm=pow(q,4.)*.3;
  for(int i=0;i<2;i++){float o=float(i),h=texture2D(n,vec2(az*(3.-o)+o*.37,.31+o*.4)).a*.55+texture2D(n,vec2(az*(9.-o*2.),.7+o*.13)).a*.2;h=max(0.,h-.34)*(.34-o*.13)+.004;
   float in_=smoothstep(h+.0016,h-.0016,v.y),snow=smoothstep(.055,.085,v.y+texture2D(n,vec2(az*31.,v.y*9.)).r*.03-.015);
   vec3 rock=mix(mix(mid*.62,hor,.45-o*.12),mix(hor,vec3(1.),.4),snow*.5*(1.-s*.6));rock=mix(rock,mix(hor,sunC,.6),warm*(1.-s));c=mix(c,mix(hor,rock,smoothstep(-.01,.07,v.y)*(.85-.45*s)+.08),in_);}}
 gl_FragColor=vec4(graded(c),1.);}`}));m.frustumCulled=false;m.renderOrder=2;m.userData.own=true;this.dome=m;return m},
 // ---- the glare: a burst, rays, a ring and a row of ghosts, laid over the picture while the sun is in sight ----
 glare(){this.lens=null;if(Land.level<1||World.sea)return;const pos=[],kind=[],idx=[];[[1,1.25,0],[.45,.07,1],[-.25,.12,1],[-.6,.05,1],[-1.05,.2,2]].forEach(([at,size,k],i)=>{for(const[x,y]of[[-1,-1],[1,-1],[1,1],[-1,1]]){pos.push(x,y,0);kind.push(at,size,k)}const o=i*4;idx.push(o,o+1,o+2,o,o+2,o+3)});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('kind',new THREE.Float32BufferAttribute(kind,3));g.setIndex(idx);
  const m=this.lens=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,blending:THREE.CustomBlending,blendEquation:THREE.AddEquation,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcColorFactor,uniforms:{sunD:{value:new THREE.Vector3()},sunC:{value:new THREE.Color()},k:{value:0},asp:{value:1},A:{value:null},vol:{value:this.able?1:0}},
   vertexShader:`attribute vec3 kind;uniform vec3 sunD;uniform float k,asp,vol;uniform sampler2D A;varying vec2 u;varying float K,o;`+this.MAP+`void main(){u=position.xy;o=kind.z;vec4 c=projectionMatrix*viewMatrix*vec4(cameraPosition+sunD*1000.,1.);vec2 s=c.xy/max(c.w,.001);float cover=0.;if(vol>.5){vec2 m=onMap(sunD);for(int i=0;i<5;i++)cover+=textureLod(A,m+vec2(float(i==1)-float(i==2),float(i==3)-float(i==4))*.004,0.).a*.2;}
 K=k*(1.-.92*smoothstep(.1,.85,cover))*(o<.5?1.:smoothstep(1.5,.4,length(s)));if(c.w<=0.||K<.004||length(s)>2.4){gl_Position=vec4(2.,2.,2.,1.);return;}gl_Position=vec4(s*kind.x+position.xy*kind.y*vec2(1./asp,1.),0.,1.);}`,
   fragmentShader:`varying vec2 u;varying float K,o;uniform vec3 sunC;void main(){float r=length(u);if(r>1.)discard;vec3 c;
 if(o<.5){float a=atan(u.y,u.x),e=1.-r,ray=pow(abs(cos(a*3.+.4)),46.)*.55+pow(abs(cos(a*4.-.9)),30.)*.28+pow(abs(sin(a*7.+1.)),18.)*.12;
  c=sunC*(pow(e,3.2)*.62+exp(-r*r*150.)*1.4+exp(-r*r*22.)*.55+ray*pow(e,2.6)*exp(-r*2.6)*1.25);
  c+=vec3(1.,.72,.45)*smoothstep(.05,0.,abs(r-.60))*.035+vec3(.45,.72,1.)*smoothstep(.05,0.,abs(r-.66))*.035;}
 else if(o<1.5)c=mix(vec3(.4,.8,.6),vec3(1.,.6,.3),fract(K*7.+u.x*.2))*smoothstep(1.,.8,r)*(.35+.65*r)*.10;
 else c=vec3(.45,.6,1.)*smoothstep(1.,.86,r)*smoothstep(.55,1.,r)*.13;
 gl_FragColor=vec4(min(c*K,vec3(.96)),1.);}`}));m.frustumCulled=false;m.renderOrder=20;m.userData.own=true;View.scene.add(m)},
 look(dt,cam){const m=this.lens;if(!m)return;const u=m.material.uniforms,d=Air.sun;u.sunD.value.set(d[0],d[1],d[2]);u.sunC.value.copy(this.now.sun);u.asp.value=cam.aspect;u.A.value=this.maps?.[1].texture||null;
  if((this.tick=(this.tick||0)-1)<=0){this.tick=5;const p=cam.position,hit=World.ray(p.x,p.y,p.z,d[0],d[1],d[2],260);this.open=hit.t<255||Cabin.inside?0:forestAt(p.x,p.z)>.3&&p.y-World.height(p.x,p.z)<9?.4:1}
  const aim=G.aim?.45:1,to=(this.open??1)*(1-.8*this.stage)*aim*(SAVE.lowFlash?.55:1)*({day:1,golden:1.1,sunset:1,dusk:.35,night:.12}[Air.now]||1);u.k.value+=(to-u.k.value)*(1-Math.exp(-dt*7));m.visible=u.k.value>.01},
 // ---- lightning, only when the sky has turned. Reduced flashing keeps it to a faint glow. ----
 bolt(dt){const F=this.F||(this.F=new THREE.Vector4());F.w=0;if(this.stage<.72||G.phase!=='play'||World.mode==='bomb')return F;this.wait=(this.wait??6)-dt;if(this.wait<=0){this.wait=R(7,17)*(1.6-this.stage*.6);this.age=0;const a=R(0,6.28);F.set(Math.cos(a)*.9,R(.2,.5),Math.sin(a)*.9,0);const far=R(.8,3.2),v=SAVE.ambience/100;setTimeout(()=>{if(App.running&&G.phase==='play'){Sound.noise(130,3.2,.55*v/(.6+far*.4),undefined,'lowpass','ui');Sound.noise(420,.8,.20*v/(.6+far*.4),undefined,'lowpass','ui')}},far*1000)}
  if(this.age===undefined||this.age>1)return F;this.age+=dt;const a=this.age,soft=SAVE.lowFlash||SAVE.calm;F.w=soft?.16*Math.sin(Math.min(1,a)*Math.PI):Math.max(0,Math.exp(-a*13)*1.1+(a>.14?Math.exp(-(a-.14)*7)*.8:0));return F},
 // ---- every picture ----
 frame(dt,cam){const b=this.base,N=this.now,V=View;if(!b||V.sky!==this.dome)return;this.want=this.target();this.stage+=clamp(this.want-this.stage,-dt*.06,dt*.022);const s=this.stage,k=smooth(clamp((s-.08)/.86,0,1)),S=b.S;
  for(const c of['hor','zen','mid','sun'])N[c].copy(b[c]).lerp(S[c],k*(c==='sun'?.6:1));
  // the red storm reddens the sun: a slight cast over the island from the first circle, a little more as it closes
  const storm=(G.mode==='br'||G.mode==='zero')&&G.phase!=='lobby'&&G.storm?.i>=0?.55+.45*s:0,red=this.red=(this.red||0)+clamp(storm-(this.red||0),-dt*.2,dt*.08);
  N.sun.g*=1-.25*red;N.sun.b*=1-.35*red;Air.red[0]=red;
  const F=this.bolt(dt),w=F.w*.5;V.scene.background.copy(N.hor);V.scene.fog.color.copy(N.hor);V.sun.color.copy(N.sun);V.sun.intensity=b.I*(1-.62*k);V.hemi.intensity=b.amb*(1-.04*k)+w*.5;
  const off=Air.air[3]/(Air.thick||1);Air.air[3]=(Air.thick||0)*off*(1+1.7*k);Air.sun[3]=(Air.KIND[Air.now]?.[1]||.4)*(1-.7*k)*(Land.wide?1:0);const t=Air.TONE[Air.now]||Air.TONE.day;if(Air.tone[0]>0){Air.tone[0]=t[0]-.10*k;Air.tone[1]=t[1]+.05*k;Air.tone[2]=t[2]*(1-k)-.55*k}
  const h=N.hor,z=N.sun;Air.air[0]=Math.min(1,(z.r*.75+h.r*.25)*1.08);Air.air[1]=Math.min(1,(z.g*.75+h.g*.25)*1.02);Air.air[2]=z.b*.75+h.b*.25;
  const q=Air.sea?.material.uniforms;if(q?.onM){q.hor.value.copy(N.hor);q.zen.value.copy(N.mid).lerp(N.zen,.45);q.sunC.value.copy(N.sun).multiplyScalar(1-.72*k)}if(Air.wisps)Air.wisps.material.uniforms.hor.value.copy(N.hor);
  const u=this.dome.material.uniforms;u.s.value=s;u.flash.value.copy(F);
  if(this.able&&this.maps){this.paint(this.fresh);this.melt=Math.min(1,(this.melt||0)+1/this.slices());u.A.value=this.maps[0].texture;u.B.value=this.maps[1].texture;u.f.value=this.melt}
  this.look(dt,cam)}
};
