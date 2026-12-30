'use strict';
// The gunsmith: worn bright edges on metal and wood, grips shaped for a hand, and small fittings on each gun.
{const P=Geo.prototype,HI={metal:1.38,wood:1.24,matte:1.2,cloth:1.08};
 // Every bevel is a touch lighter than the face beside it, the way real edges wear. The shapes themselves are unchanged.
 const prism=P.prism;P.prism=function(s,col,pts,thick,x=0,bevel=.008){const B=this.bucket(s),n=B.c.length;prism.call(this,s,col,pts,thick,x,bevel);if(Geo.lo||bevel<.0025||!HI[s]||B.c.length===n)return this;const k=HI[s];for(let i=this.edges[0];i<this.edges[1];i++)B.c[i]=Math.min(1,B.c[i]*k+.02);return this};
 const cbox=P.cbox;P.cbox=function(s,col,...a){if(a[6]&&a[6].c<=.0035||!a[6]&&Math.min(a[3],a[4],a[5])<.012)a[6]={...a[6],c:0}; // too small for its bevel to show
  const B=this.bucket(s),at=B.p.length;cbox.call(this,s,col,...a);const o=a[6]||{},c=o.c??Math.min(a[3],a[4],a[5])*.2;if(Geo.lo||Geo.mid||c<.004||!HI[s])return this;
  // the six flat sides come first, two triangles each; what follows is bevel
  const k=1+(HI[s]-1)*.75;for(let i=at+6*2*9;i<B.c.length;i++)B.c[i]=Math.min(1,B.c[i]*k+.012);return this}}
{const kit=Guns.kit;Guns.kit=function(accent){const K=kit.call(this,accent),b=K.b,cut=K.cut,box=K.box;
  // A swept grip with a palm swell, finger grooves, a checkered panel and a cap. Wooden ones flow back into the stock.
  K.grip=(surf,col)=>{if(surf==='wood'){cut(b,surf,col,[[.014,.026],[.006,-.018],[-.012,-.06],[-.034,-.098],[-.062,-.105],[-.076,-.09],[-.083,-.056],[-.1,-.026],[-.14,-.006],[-.2,.002],[-.2,.026],[-.08,.034]],.0365,.0125);for(const s of[-1,1])cut(b,surf,shade(col,.62),[[-.018,-.006],[-.022,-.034],[-.042,-.082],[-.062,-.086],[-.068,-.054],[-.086,-.018],[-.06,.004]],.002,.0006,s*.0184);b.rod('metal',K.dark,[0,-.1,-.056],[0,-.112,-.0605],.0145,.0125,10);return}
   cut(b,surf,col,[[-.042,.024],[.026,.024],[.0205,-.006],[.0085,-.024],[.0115,-.04],[.0,-.057],[.003,-.073],[-.011,-.092],[-.012,-.111],[-.062,-.103],[-.058,-.08],[-.049,-.05],[-.0475,-.018],[-.052,.004]],.0355,.0115);
   for(const s of[-1,1]){cut(b,surf,shade(col,.66),[[-.032,-.014],[-.004,-.02],[-.02,-.09],[-.05,-.084],[-.042,-.05]],.0022,.0007,s*.018);if(!Geo.mid)for(let i=0;i<5;i++)box(b,surf,shade(col,1.35),s*.0193,-.026-i*.0135,-.0205-i*.0042,.0012,.0028,.021,0,[.24,0,0]);b.rod('metal',K.bright,[s*.017,-.052,-.0295],[s*.0202,-.052,-.0295],.0042,.0038,8)}cut(b,'metal',K.dark,[[-.066,-.1],[-.008,-.1095],[-.011,-.119],[-.067,-.11]],.039,.004)};
  // a round trigger guard with a hooked trigger inside
  K.guard=(z0,z1,y)=>{const n=9,mz=(z0+z1)/2,rz=(z1-z0)/2,at=i=>{const t=Math.PI*i/n,c=Math.cos(t),q=Math.sin(t);return[0,y+.004-Math.pow(q,.62)*.05,mz+Math.sign(c)*Math.pow(Math.abs(c),.7)*rz]};for(let i=0;i<n;i++)b.rod('metal',K.dark,at(i),at(i+1),.0046,.0046,6);const T=[[y+.006,mz-.002],[y-.012,mz+.002],[y-.024,mz+.0005],[y-.034,mz+.0075]];for(let i=0;i<3;i++)b.rod('metal',K.bright,[0,...T[i]],[0,...T[i+1]],.0046-i*.0006,.004-i*.0006,7)};return K};
 const fit=(id,add)=>{const old=Guns[id];if(old)Guns[id]=function(A){const w=old.call(this,A);add(w,A);return w}},D='#24272c',S='#4a5059',Kk='#15171a',B='#a8afb8',ring=(g,x,y,z)=>{for(let i=0;i<8;i++){const u=i/8*Math.PI*2,v=(i+1)/8*Math.PI*2,q=.009;g.rod('metal',D,[x,y+Math.cos(u)*q,z+Math.sin(u)*q],[x,y+Math.cos(v)*q,z+Math.sin(v)*q],.0021,.0021,4)}};
 // a small lamp under the barrel
 fit('pistol',w=>{const g=w.body;g.prism('metal',D,[[.098,.018],[.158,.018],[.166,.006],[.16,-.012],[.106,-.012],[.098,-.002]],.026,0,.005);g.rod('metal',S,[0,.002,.156],[0,.002,.176],.0118,.0125,12);g.rod('glass','#bfe4ff',[0,.002,.1755],[0,.002,.1775],.0098,.0098,12);g.rod('metal',B,[-.0145,.002,.128],[.0145,.002,.128],.004,.004,8)});
 // sling loops, a folding front handle and a lamp rail for the small ones
 fit('uzi',w=>{const g=w.body;ring(g,.0265,.052,-.125);for(const e of[-1,1])for(let i=0;i<6;i++)g.rbox('metal',Kk,e*.0258,.104,-.1+i*.0125,.002,.02,.005,0,[.2,0,0]);g.prism('metal',D,[[.1,.12],[.15,.12],[.146,.13],[.104,.13]],.018,0,.003);g.rod('metal',B,[0,.128,.125],[0,.142,.125],.0085,.0075,10)});
 // side rail, slanted brake and sling loops
 fit('fal',w=>{const g=w.body;ring(g,-.02,.04,.51);ring(g,0,-.056,-.36);for(const e of[-1,1]){g.rod('metal',B,[e*.018,.05,-.085],[e*.0225,.05,-.085],.008,.007,10);g.prism('metal',D,[[-.09,.052],[-.06,.056],[-.06,.049],[-.088,.045]],.004,e*.022,.001)}});
 fit('m4',w=>{const g=w.body;g.cbox('metal',D,.0,.1145,.29,.034,.016,.06,{c:.005});g.rod('glass','#ff5a4a',[.008,.1145,.319],[.008,.1145,.3215],.005,.005,8);g.rod('glass','#bfe4ff',[-.008,.1145,.319],[-.008,.1145,.3215],.006,.006,8);g.prism('matte','#1c1f23',[[-.3,.075],[-.21,.078],[-.215,.1],[-.29,.098]],.034,0,.009)});
 // a perforated heat shield over the barrel
 fit('shotgun',w=>{const g=w.body;g.rod('metal',D,[0,.079,.182],[0,.079,.5],.0195,.0195,14);for(let i=0;i<8;i++)for(const e of[-1,1])g.rbox('metal',Kk,e*.0186,.084,.208+i*.037,.003,.011,.021,0,[0,0,e*-.25]);g.rod('metal',S,[0,.079,.496],[0,.079,.512],.0205,.0205,14);ring(g,0,-.058,-.34);g.prism('metal',S,[[-.06,.098],[-.03,.098],[-.032,.106],[-.056,.106]],.02,0,.003)});
 fit('doublebarrel',w=>{const g=w.body;g.prism('metal','#c9b06a',[[-.4,-.076],[-.418,-.071],[-.418,.043],[-.4,.049]],.0445,0,.006);for(const e of[-1,1]){g.rod('metal','#8d949b',[e*.024,.056,.085],[e*.0285,.056,.085],.0125,.011,12);g.rod('metal',D,[e*.0288,.06,.085],[e*.0288,.052,.085],.0016,.0016,4)}});
 // folded bipod legs and a ribbed cheek rest
 fit('svd',w=>{const g=w.body;ring(g,0,.03,.55);g.cbox('matte',D,.027,.12,.05,.018,.03,.05,{c:.005});g.rod('metal',B,[.034,.12,.05],[.0385,.12,.05],.0085,.008,10)});
 fit('m79',w=>{const g=w.body;ring(g,0,-.066,-.32);for(let i=0;i<4;i++)w.act.rod('metal','#3b4238',[0,.072,.13+i*.02],[0,.072,.137+i*.02],.0322,.0322,14)})
 // Pickaxes: one shared handle (so every one sits in the hand and swings the same) and a head for each design.
 // In a head, z runs up the handle (the head sits near .62), +y is the striking side and -y the back.
 // Heads are forged from side to side lines (Geo.forge), so blades flow out of the socket in one piece instead of being bolted together from blocks.
 const lean=()=>Geo.lo||Geo.mid,bar=(b,s,c,r,o={})=>b.loft(s,c,r.map(([z,x,h])=>[z,x,h,0,0]),{seg:14,sq:2.3,sub:2,...o,rot:[Math.PI/2,0,0]});
 const tool=(w,lea,fit,head)=>function(A){const K=this.kit(A),{b,m,a}=K;b.g={};
  // the haft: an oval that swells for the hands, narrows at the waist and flares into the head
  bar(b,'wood',w,[[-.13,.0235,.0285],[-.1,.021,.025],[-.03,.0218,.0258],[.06,.0205,.0248],[.13,.0198,.0238],[.2,.0202,.0246],[.29,.0194,.0238],[.42,.0186,.0246],[.52,.0202,.0288],[.6,.0226,.0318],[.672,.0226,.0318]]);b.haft=b.g.wood.p.length;b.grain=w;/* up close Baked puts a hewn one in its place */
  bar(b,'metal',fit,[[-.153,.004,.005],[-.152,.014,.018],[-.146,.0232,.029],[-.136,.0268,.033],[-.124,.0266,.0326],[-.116,.0238,.0288]],{cap:false});
  // leather wound round the lower grip in one long strip
  {const R=lean()?9:36,C=lean()?8:12,z0=-.117,z1=.088,turns=8;b.sheet('matte',lea,R,C,(j,i)=>{const t=j/(R-1),a=i/C*Math.PI*2,p=t*turns-i/C,q=p-Math.floor(p),k=(lean()?.0022:.0034*Math.pow(Math.sin(Math.PI*Math.min(1,q*1.06)),.5))*Math.min(1,t*14,(1-t)*14)+.0009;return[Math.cos(a)*(.0218+k),Math.sin(a)*(.0262+k),z0+(z1-z0)*t]},{wrap:true})}
  bar(b,'metal',fit,[[.084,.0205,.0245],[.087,.0238,.028],[.096,.0238,.028],[.099,.0205,.0245]],{cap:false,sub:1});
  head(b,A,a);return{body:b,mag:m,act:a,pivot:0,travel:0,muzzle:.65,fore:[0,0,.09],sight:0}};
 // the socket that holds a head on the handle: a rounded eye that swells out of the haft and closes over its end
 const socket=(b,col,h=.1)=>{const k=h/.1;bar(b,'metal',col,[[.545,.0215,.0305],[.552,.0268,.0365],[.575,.0288,.04*k],[.6,.0322,.0465*k],[.645,.0322,.0465*k],[.664,.0296,.042*k],[.673,.0235,.034*k],[.6755,.012,.02*k]],{sq:3.4,seg:20})};
 const mirror=(e,l)=>l.map(r=>r.map(([z,y,h])=>[z,y*e,h])),rivet=(b,y,z,r=.0065,x=.03)=>{for(const e of[-1,1])b.ball('metal','#c3cad2',e*x,y,z,r*.55,r,r,{rows:4,seg:10})};
 // Prospector: a drawn-out beak with a raised spine in front, a flared adze behind
 Guns.pickaxe=tool('#7a4a26','#33241b','#4a5059',(b,A)=>{const st='#8d96a1',edge='#e3e8ee',dark='#4a5059';socket(b,dark);
  for(const e of[-1,1]){b.loft('metal','#3a3f47',[[.452,.002,.009,e*.0205],[.458,.0042,.0125,e*.0208],[.5,.0046,.0135,e*.022],[.56,.0046,.015,e*.026]],{seg:12,sq:3,sub:2,rot:[Math.PI/2,0,0]});b.rbox('matte',A,e*.0322,0,.622,.0016,.045,.006)}rivet(b,0,.474,.0058,.0252);rivet(b,0,.518,.0058,.0268);
  b.forge('metal',st,[[[.664,.02,.012],[.667,.08,.007],[.662,.16,.005],[.64,.24,.004],[.602,.315,.003],[.552,.374,.002],[.5,.408,.0008]],[[.622,.02,.029],[.63,.08,.0195],[.627,.16,.0165],[.607,.238,.0135],[.572,.31,.0095],[.532,.365,.005],[.499,.409,.0008]],[[.578,.02,.012],[.592,.08,.007],[.591,.155,.005],[.573,.228,.004],[.543,.297,.003],[.516,.354,.002],[.498,.408,.0008]]]);
  b.forge('metal',edge,[[[.5605,.3655,.0052],[.53,.39,.0036],[.497,.411,.0006]],[[.539,.3565,.0075],[.518,.381,.005],[.496,.4115,.0008]],[[.5195,.3475,.0052],[.508,.372,.0036],[.4955,.4105,.0006]]],{n:3});
  b.forge('metal',st,[[[.582,-.02,.013],[.622,-.02,.029],[.664,-.02,.013]],[[.588,-.075,.0125],[.625,-.076,.019],[.664,-.075,.0125]],[[.578,-.13,.0095],[.629,-.133,.0125],[.68,-.13,.0095]],[[.557,-.182,.0062],[.63,-.192,.008],[.7,-.18,.0062]],[[.546,-.206,.0042],[.63,-.219,.0052],[.711,-.203,.0042]]],{soft:true});
  b.forge('metal',edge,[[[.546,-.206,.0042],[.63,-.219,.0052],[.711,-.203,.0042]],[[.538,-.226,.0006],[.631,-.243,.0006],[.72,-.222,.0006]]])});
 // Deep Anchor: a ship's anchor, both flukes curving back toward the hand
 Guns['pickaxe-anchor']=tool('#5b4a3a','#c9b48a','#2f4a55',b=>{const iron='#35525e',rope='#c9b48a',pale='#c9d6da';socket(b,iron,.09);
  for(const e of[-1,1]){b.forge('metal',iron,mirror(e,[[[.668,0,.012],[.672,.08,.011],[.662,.16,.01],[.632,.232,.0085],[.575,.292,.007],[.5,.322,.004]],[[.645,0,.027],[.646,.08,.0225],[.634,.152,.0205],[.603,.216,.018],[.552,.268,.0145],[.492,.298,.007]],[[.62,0,.012],[.62,.075,.011],[.608,.142,.01],[.578,.198,.0085],[.533,.243,.007],[.485,.272,.004]]]));
   b.forge('metal',pale,mirror(e,[[[.545,.335,.003],[.48,.355,.0025],[.405,.338,.0005]],[[.545,.275,.0125],[.485,.297,.0095],[.402,.335,.0006]],[[.55,.215,.003],[.49,.24,.0025],[.4,.332,.0005]]]))}
  bar(b,'metal','#c9a44a',[[.67,.013,.017],[.68,.018,.018],[.71,.0175,.0175],[.738,.0135,.0135]],{sq:2});b.tube('metal','#c9a44a',Array.from({length:22},(_,i)=>{const u=i/22*Math.PI*2;return[0,Math.sin(u)*.045,.777+Math.cos(u)*.045]}),[.0105,.0105],{seg:10,loop:1,mid:[0,0,.777]});
  b.tube('matte',rope,Array.from({length:lean()?14:44},(_,i,n=lean()?13:43)=>{const u=i/n*Math.PI*2*6;return[Math.cos(u)*.0245,Math.sin(u)*.0305,.438+i/n*.102]}),[.0068,.0062],{seg:7,mid:[0,0,.49],out:(i,p)=>[p[0],p[1],0]})});
 // Icebreaker: a long ice spike and a cluster of crystals
 Guns['pickaxe-ice']=tool('#dfe9ef','#2b6f9e','#7fc8e8',b=>{const ice='#8fe0ff',deep='#3f9fd6',white='#effcff';socket(b,'#d7e6ee',.11);
  b.forge('glass',ice,[[[.678,.03,.006],[.676,.12,.005],[.655,.22,.004],[.6,.32,.003],[.52,.395,.002],[.45,.435,.0005]],[[.622,.03,.03],[.632,.12,.024],[.618,.21,.02],[.575,.295,.015],[.51,.372,.008],[.449,.436,.0006]],[[.564,.03,.006],[.582,.11,.005],[.576,.19,.004],[.546,.268,.003],[.498,.35,.002],[.448,.434,.0005]]]);
  b.forge('glass',white,[[[.572,.352,.0026],[.51,.402,.002],[.446,.438,.0004]],[[.543,.3375,.0118],[.496,.388,.0068],[.445,.4385,.0005]],[[.522,.313,.0026],[.485,.37,.002],[.444,.437,.0004]]],{n:3});
  for(const[z,y,l,r]of[[.62,-.03,.21,.035],[.69,-.03,.14,.026],[.55,-.03,.13,.024]]){const e=[0,y-l,z+(z-.62)*1.4],m=[0,y-l*.45,z+(z-.62)*.6];b.rod('glass',deep,[0,y,z],m,r*.7,r,6);b.rod('glass',ice,m,e,r,.002,6)}
  b.rod('glass',white,[0,0,.655],[0,0,.77],.026,.002,6);for(const e of[-1,1])b.ball('glass',deep,e*.0315,0,.622,.01,.022,.022,{rows:6,seg:14})});
 // Power Chord: a solid electric guitar held by its neck
 Guns['pickaxe-guitar']=tool('#c98d4f','#15171a','#c3cad2',(b,A)=>{const body='#d6304a',plate='#f2efe6',round=(p,n=4)=>Geo.curve(p,n,true);
  b.prism('metal',body,round([[.462,.0],[.482,.09],[.545,.15],[.61,.118],[.655,.112],[.71,.165],[.775,.175],[.795,.115],[.765,.035],[.815,-.045],[.805,-.14],[.72,-.19],[.63,-.14],[.575,-.165],[.505,-.145],[.47,-.07]]),.05,0,.014);
  for(const e of[-1,1]){b.prism('matte',plate,round([[.53,.068],[.655,.058],[.715,.095],[.705,-.025],[.57,-.078]],3),.004,e*.0262,.001);for(const z of[.58,.65])b.cbox('metal','#15171a',e*.031,0,z,.008,.09,.022,{c:.003});for(const y of[-.11,-.075])b.rod('metal','#c3cad2',[e*.024,y,.74],[e*.04,y,.74],.014,.012,16)
   for(const y of[-.018,0,.018])b.rod('metal','#e3e8ee',[e*.036,y,.3],[e*.036,y,.73],.0016,.0016,5)}});
 // Magma Maul: a block of black stone split by molten cracks. Rock keeps its hard faces.
 Guns['pickaxe-magma']=tool('#2b211d','#8a2a12','#1a1614',b=>{const rock='#2e2926',hot='#ff7a1a',core='#ffd04a';socket(b,'#1a1614',.09);
  b.cbox('matte',rock,0,.02,.635,.15,.27,.16,{c:.038});b.cbox('matte',shade(rock,1.25),0,.166,.635,.118,.07,.128,{c:.026});
  for(const e of[-1,1]){const x=e*.0755,crack=(p,r)=>b.tube('glow',hot,Geo.curve(p,3).map(([y,z])=>[x,y,z]),[r,.0055],{seg:6,out:[e,0,0]});crack([[-.09,.6],[-.045,.618],[-.02,.652],[.018,.622],[.05,.614],[.09,.655],[.13,.668]],.0095);crack([[-.02,.652],[-.012,.68],[.004,.705]],.008);crack([[.05,.614],[.066,.588],[.072,.562]],.008);b.ball('glow',core,x,-.02,.652,.006,.019,.019,{rows:5,seg:12})}
  for(const[y,z,dy]of[[.185,.665,.105],[.185,.605,.085],[-.1,.665,-.072]])b.rod('matte',rock,[0,y,z],[0,y+dy,z+.02],.036,.003,6);b.rod('glow',hot,[0,-.113,.625],[0,-.119,.625],.04,.036,14)});
 // Victory Reaper: a gilded double blade with a star, earned by winning
 Guns['pickaxe-victory']=tool('#2a2036','#6b1f3a','#e0a83a',b=>{const gold='#f0bb3c',pale='#ffe9a8';socket(b,'#b9832a',.11);
  for(const e of[-1,1]){const rim=[[.418,.226,.004],[.472,.209,.0055],[.54,.212,.0062],[.62,.226,.0068],[.7,.212,.0062],[.768,.209,.0055],[.824,.226,.004]];
   b.forge('metal',gold,mirror(e,[[[.572,.02,.013],[.588,.02,.02],[.605,.02,.024],[.62,.02,.025],[.635,.02,.024],[.652,.02,.02],[.668,.02,.013]],[[.55,.085,.0085],[.575,.085,.013],[.598,.085,.0165],[.62,.085,.0175],[.642,.085,.0165],[.665,.085,.013],[.69,.085,.0085]],[[.49,.155,.0065],[.532,.15,.009],[.576,.15,.0115],[.62,.152,.0125],[.664,.15,.0115],[.708,.15,.009],[.75,.155,.0065]],rim]),{soft:true});
   b.forge('metal',pale,mirror(e,[rim,[[.412,.231,.0006],[.468,.231,.0006],[.54,.241,.0006],[.62,.262,.0006],[.7,.241,.0006],[.772,.231,.0006],[.83,.231,.0006]]]))}
  for(const e of[-1,1])b.prism('glow','#fff3c0',[[.667,0],[.632,.012],[.632,.043],[.612,.018],[.577,.028],[.596,0],[.577,-.028],[.612,-.018],[.632,-.043],[.632,-.012]],.004,e*.0328,.001);
  b.tube('metal',gold,[[0,0,.665],[0,0,.7],[0,0,.75],[0,0,.81]],[[.02,.02],[.0155,.0155],[.0085,.0085],[.0008,.0008]],{seg:12})});
 // Debugger (not released): a black wrench with a green light in the jaws
 Guns['pickaxe-dev']=tool('#1d2026','#14161a','#39ff88',b=>{const steel='#2a2f38',green='#39ff88';socket(b,steel,.09);
  for(const e of[-1,1])b.prism('metal',steel,Geo.curve([[.6,e*.012],[.655,e*.026],[.695,e*.075],[.735,e*.122],[.79,e*.135],[.838,e*.112],[.862,e*.062],[.832,e*.052],[.795,e*.058],[.768,e*.046],[.748,e*.018],[.738,0],[.66,0]],3),.044,0,.01);
  b.ball('glow',green,0,0,.782,.026,.026,.026,{rows:8,seg:16});for(const e of[-1,1]){for(const z of[.592,.62,.648])b.rbox('glow',green,e*.0318,0,z,.003,.05,.007);b.tube('metal',green,[[0,e*.112,.77],[0,e*.135,.786],[0,e*.158,.8]],[.0062,.0062],{seg:8})}
  b.tube('metal',steel,[-.02,-.05,-.14,-.166,-.172].map(y=>[0,y,.622]),[[.022,.022],[.0275,.0275],[.0265,.0265],[.024,.024],[.017,.017]],{seg:16,out:[1,0,0]});b.rod('glow',green,[0,-.17,.62],[0,-.19,.62],.0165,.0145,14)});
 // Emergency Exit: a broad red fire axe with a spike behind
 Guns['pickaxe-fireaxe']=tool('#c49a5e','#2b2220','#8d939a',b=>{const red='#b3261e',edge='#d9dee3',cheek=[[.474,.196,.0058],[.53,.216,.0072],[.62,.227,.0078],[.7,.217,.0072],[.756,.198,.0058]];socket(b,red,.11);
  b.forge('metal',red,[[[.578,.02,.014],[.598,.02,.025],[.62,.02,.029],[.644,.02,.025],[.666,.02,.014]],[[.572,.08,.0115],[.595,.08,.0165],[.622,.08,.0185],[.65,.08,.0165],[.676,.08,.0115]],[[.54,.14,.009],[.578,.143,.0125],[.622,.145,.0138],[.668,.143,.0125],[.71,.14,.009]],cheek],{soft:true});
  b.forge('metal',edge,[cheek,[[.466,.198,.0006],[.54,.248,.0006],[.625,.268,.0006],[.708,.247,.0006],[.766,.202,.0006]]]);
  b.tube('metal',red,[[0,-.02,.624],[0,-.07,.624],[0,-.12,.622],[0,-.165,.617],[0,-.215,.608]],[[.036,.026],[.0265,.018],[.0185,.0135],[.0105,.0085],[.0008,.0008]],{seg:14,sq:2.8,out:[1,0,0]});});
 // Groundbreaker: a short folding shovel, blade on top
 Guns['pickaxe-shovel']=tool('#5a5f45','#23241d','#6b705a',b=>{const olive='#59603f',dark='#3c412c',edge='#c3c8cc';socket(b,dark,.07);
  bar(b,'metal',dark,[[.66,.026,.026],[.675,.0295,.0295],[.715,.0265,.0265],[.76,.017,.022],[.815,.0075,.012]],{sq:2.2});b.rod('metal',edge,[-.036,0,.69],[.036,0,.69],.0115,.0115,14);
  // a dished blade: the edges sit forward of the middle, so it really scoops
  const rows=[[.722,.082,.0],[.75,.094,.3],[.82,.099,.75],[.885,.095,.9],[.935,.074,.7],[.968,.044,.4],[.985,.014,.12]],P=Geo.curve(rows,3),R=P.length,C=lean()?5:11,at=(k,off)=>(j,i)=>{const[z,w,d]=P[j],u=(i/(C-1)*2-1)*k;return[off+(.004+.02*d)*(u*u)-.012*d+.006,u*w,z+(k>1?.006:0)*j/R]},lay=(off,flip)=>b.sheet('metal',olive,R,C,flip?(j,i)=>at(1,off)(j,C-1-i):at(1,off),{tone:(j)=>j>R*.72?edge:olive});lay(.0055,0);lay(-.0055,1);
  {const f=at(1,0),e=[];for(let j=0;j<R;j++)e.push(f(j,0));for(let i=1;i<C;i++)e.push(f(R-1,i));for(let j=R-2;j>=0;j--)e.push(f(j,C-1));b.tube('metal',edge,e,[.0058,.0052],{seg:6,out:[1,0,0]});b.tube('metal',olive,Array.from({length:C},(_,i)=>f(0,i)),[.0085,.0085],{seg:8,out:[1,0,0]})}});
 // Overtime: a big pipe wrench with its jaws to the front
 Guns['pickaxe-pipe']=tool('#8a2f22','#1d1e22','#3f444b',b=>{const red='#a83a2a',steel='#7d848c',dark='#3f444b';socket(b,red,.08);
  b.forge('metal',red,[[[.655,-.03,.012],[.7,-.036,.014],[.764,-.034,.013]],[[.655,.005,.0215],[.7,.005,.0245],[.768,.005,.0225]],[[.655,.04,.012],[.7,.052,.014],[.764,.05,.013]]],{soft:true});
  b.prism('metal',steel,[[.735,-.03],[.79,-.044],[.825,-.034],[.843,.0],[.846,.055],[.838,.115],[.82,.158],[.775,.16],[.775,.03],[.742,.02]],.04,0,.008);b.prism('metal',steel,[[.642,.03],[.7,.03],[.716,.055],[.716,.15],[.69,.152],[.662,.14]],.036,0,.008);
  for(let i=0;i<5;i++){b.prism('metal',dark,[[.777,.046+i*.022],[.767,.057+i*.022],[.777,.066+i*.022]],.038,0,0);b.prism('metal',dark,[[.714,.05+i*.02],[.7235,.059+i*.02],[.714,.069+i*.02]],.034,0,0)}
  for(let i=0;i<4;i++)b.rod('metal',i%2?dark:'#565c64',[-.027+i*.0135,-.047,.684],[-.0135+i*.0135,-.047,.684],.0245,.0245,16)});
 // Voltage: a hooked crowbar with live wire wound round it
 Guns['pickaxe-crowbar']=tool('#2d3138','#e0b31a','#4a515b',b=>{const steel='#3b424c',zap='#6fe8ff',yellow='#f2c522';socket(b,yellow,.075);
  const h=Geo.curve([[0,0,.62],[0,0,.74],[0,.02,.822],[0,.078,.87],[0,.148,.868],[0,.2,.826],[0,.226,.768]],5),n=h.length-1;b.tube('metal',steel,h,h.map((_,i)=>{const t=Math.max(0,(i/n-.66)/.34);return[.0235-.0205*t,.0235+.006*t*(1-t)*4-.006*t]}),{seg:14,out:[1,0,0]});
  b.tube('metal',steel,[[0,-.01,.622],[0,-.07,.61],[0,-.12,.597],[0,-.158,.583]],[[.023,.021],[.0195,.016],[.0135,.009],[.004,.0015]],{seg:12,out:[1,0,0]});
  b.tube('metal','#c97a3a',Array.from({length:lean()?14:44},(_,i,m=lean()?13:43)=>{const u=i/m*Math.PI*2*6;return[Math.cos(u)*.0275,Math.sin(u)*.0275,.684+i/m*.09]}),[.0056,.0056],{seg:6,out:(i,p)=>[p[0],p[1],0]});
  for(const e of[-1,1])b.tube('glow',zap,Geo.curve([[.035*e,.02,.66],[.045*e,.08,.74],[.02*e,.06,.8],[.035*e,.16,.8],[.02*e,.18,.74]],3),[.0058,.0058],{seg:6})});
 // Permafrost: a slim climbing pick with a toothed beak, frosted over
 Guns['pickaxe-frost']=tool('#9fb4c2','#1f4a63','#8d96a1',b=>{const st='#aab8c4',frost='#eef8ff',blue='#2f7fb0';socket(b,blue,.09);
  const low=[[.594,.02,.004],[.598,.1,.0035],[.588,.18,.003],[.562,.256,.0026],[.516,.326,.002],[.462,.386,.0005]];
  b.forge('metal',st,[[[.662,.02,.006],[.667,.1,.005],[.652,.19,.004],[.613,.268,.0034],[.548,.34,.0024],[.462,.388,.0005]],[[.63,.02,.022],[.635,.1,.0125],[.623,.185,.0108],[.59,.262,.0088],[.533,.333,.0056],[.461,.388,.0006]],low]);
  {const p=Geo.curve(low,4);for(let i=9;i<19;i+=2){const a=p[i],c=p[i+1];if(a&&c)b.prism('metal',st,[[a[0]+.004,a[1]],[(a[0]+c[0])/2-.02,(a[1]+c[1])/2-.004],[c[0]+.004,c[1]]],.009,0,.0015)}}
  b.forge('metal',st,[[[.592,-.02,.01],[.628,-.02,.021],[.664,-.02,.01]],[[.588,-.075,.0085],[.628,-.077,.0115],[.67,-.075,.0085]],[[.574,-.125,.005],[.63,-.133,.0065],[.688,-.124,.005]]],{soft:true});b.forge('metal','#dfe8ee',[[[.574,-.125,.005],[.63,-.133,.0065],[.688,-.124,.005]],[[.566,-.15,.0006],[.63,-.161,.0006],[.697,-.148,.0006]]]);
  for(const[y,z,l]of[[.06,.664,.045],[.13,.658,.03],[-.08,.666,.038]])b.rod('glass',frost,[0,y,z],[0,y,z+l],.014,.002,6);for(const e of[-1,1])b.ball('glass',frost,e*.031,.01,.628,.007,.032,.036,{rows:6,seg:14})});
 // Wrong Way: a bent street sign on its broken post
 Guns['pickaxe-sign']=tool('#8b929a','#202226','#6b7178',b=>{const red='#c8261e',white='#f4f4f0',post='#9aa1a9';socket(b,post,.06);
  bar(b,'metal',post,[[.665,.0215,.0215],[.7,.0215,.0215],[.725,.0085,.0215],[.95,.0085,.0215],[.958,.007,.016]],{sq:2.6,sub:1});const oct=k=>[[.86-.15*k,-.062*k],[.86-.15*k,.062*k],[.86-.062*k,.15*k],[.86+.062*k,.15*k],[.86+.15*k,.062*k],[.86+.15*k,-.062*k],[.86+.062*k,-.15*k],[.86-.062*k,-.15*k]];
  b.prism('metal',white,oct(1),.022,0,.004);b.prism('matte',red,oct(.87),.027,0,.002);for(const e of[-1,1])b.cbox('matte',white,e*.0125,0,.86,.005,.19,.048,{c:.0015});for(const y of[-.09,.09])for(const e of[-1,1])b.ball('metal',post,e*.0135,y,.93,.004,.0085,.0085,{rows:4,seg:12})});
 // Nightshift: a long black blade with a violet edge
 Guns['pickaxe-night']=tool('#17131f','#3a1c5c','#2a2533',b=>{const black='#1c1a24',violet='#a24bff';socket(b,black,.09);
  // a true scythe curve: out from the socket and hooking back toward the hand, the violet cutting edge inside
  const spine=t=>{const u=1-t;return[u*u*.63+2*u*t*.85+t*t*.43,u*u*.02+2*u*t*.24+t*t*.45]},line=(k,h)=>Array.from({length:8},(_,i)=>{const t=i/7,p=spine(t),q=spine(t+.01),dz=q[0]-p[0],dy=q[1]-p[1],l=Math.hypot(dz,dy),w=k*.056*(1-t*.97);return[p[0]+dy/l*w,p[1]-dz/l*w,Math.max(.0005,h*(1-t*.9))]});
  b.forge('metal',black,[line(1,.004),line(.35,.0145),line(-.62,.008)],{n:3});b.forge('glow',violet,[line(-.62,.0082),line(-1.15,.0006)],{n:3});
  b.forge('metal',black,[[[.662,-.02,.01],[.655,-.08,.0085],[.615,-.15,.006],[.53,-.205,.0006]],[[.63,-.02,.021],[.622,-.078,.0145],[.585,-.142,.01],[.528,-.206,.0008]],[[.596,-.02,.01],[.588,-.07,.0085],[.56,-.13,.006],[.526,-.204,.0006]]]);for(const e of[-1,1])b.ball('glow',violet,e*.0315,0,.622,.006,.017,.017,{rows:6,seg:14})});
 // Livewire: a fighting staff with a live emitter at each end
 Guns['pickaxe-staff']=tool('#1b2130','#0f5f7a','#8d96a1',(b,_,A)=>{const steel='#6d7682',dark='#2a303b',zap='#8ff4ff',arc='#3fb8ff';
  for(const[z,e]of[[.68,1],[-.155,-1]]){b.tube('metal',dark,[-.095,-.085,-.04,-.008,0].map(q=>[0,0,z+e*q]),[[.025,.028],[.03,.032],[.0325,.0335],[.036,.036],[.03,.03]],{seg:16});for(let i=0;i<3;i++)b.tube('metal',steel,[0,.0025,.0095,.012].map(q=>[0,0,z-e*(.075-i*.028-q)]),[[.032,.032],[.0415,.0415],[.0415,.0415],[.032,.032]],{seg:16});
   for(let k=0;k<3;k++){const u=k*2.094,x=Math.cos(u),y=Math.sin(u);b.tube('metal',steel,Geo.curve([[.027,-.012],[.044,.018],[.05,.05],[.042,.078],[.022,.099]],3).map(([r,q])=>[x*r,y*r,z+e*q]),Array.from({length:Geo.lo||Geo.mid?9:13},(_,i,n=Geo.lo||Geo.mid?8:12)=>[.0085-.0068*i/n,.0075-.006*i/n]),{seg:8,out:[x,y,0]})}
   b.ball('glow',zap,0,0,z+e*.05,.026,.026,.026,{rows:8,seg:14});
   // forked sparks, kept apart from the body so they can jump about
   for(let k=0;k<4;k++){const u=k*1.571+e,x=Math.cos(u),y=Math.sin(u),p=[[x*.02,y*.02,z+e*.05],[x*.08-y*.02,y*.08+x*.02,z+e*.085],[x*.07+y*.03,y*.07-x*.03,z+e*.125],[x*.125,y*.125,z+e*(k%2?.17:.11)]];
    for(let i=0;i<3;i++)A.rod('glow',i%2?zap:arc,p[i],p[i+1],.0065-i*.0015,.005-i*.0015,4);A.rod('glow',arc,p[1],[x*.13+y*.04,y*.13-x*.04,z+e*.06],.003,.001,4)}}});
 // Breach Bar: an oversized entry tool, a pointed demolition hammer in front and a crowbar claw behind
 Guns['pickaxe-breach']=tool('#2b3037','#141517','#3a3f46',b=>{const dark='#353b43',steel='#59616b',worn='#c4cad1',yellow='#b79a3c',black='#191a1c';
  socket(b,dark,.085);b.cbox('metal',dark,0,0,.66,.078,.1,.17,{c:.016});
  // hammer: a thick neck into a blunt block with a hard point
  b.tube('metal',steel,[[0,.02,.66],[0,.07,.66],[0,.1,.66],[0,.14,.66]],[[.062,.036],[.052,.031],[.052,.031],[.07,.046]],{seg:20,sq:4,out:[1,0,0]});b.cbox('metal',dark,0,.168,.66,.105,.075,.16,{c:.02});b.cbox('metal',worn,0,.21,.66,.09,.018,.142,{c:.007});b.rod('metal',steel,[0,.215,.66],[0,.288,.66],.052,.005,4);
  // crowbar: a flat bar that hooks down into a split claw, all one piece
  b.forge('metal',steel,[[[.702,-.02,.013],[.71,-.1,.0125],[.7,-.17,.0115],[.662,-.228,.0095],[.592,-.262,.007]],[[.66,-.02,.021],[.667,-.098,.0195],[.658,-.158,.0175],[.625,-.208,.014],[.575,-.246,.0095]],[[.618,-.02,.013],[.626,-.095,.0125],[.62,-.146,.0115],[.596,-.19,.0095],[.558,-.23,.007]]]);
  for(const e of[-1,1])b.forge('metal',worn,[[[.605,-.258,.0035],[.55,-.272,.0028],[.48,-.264,.0004]],[[.582,-.246,.0062],[.54,-.258,.0045],[.479,-.2635,.0005]],[[.562,-.232,.0035],[.53,-.244,.0028],[.478,-.263,.0004]]],{n:3,x:e*.0085});
  // faded hazard stripes on the block and the collar
  for(const e of[-1,1])for(let i=0;i<3;i++){b.rbox('matte',yellow,e*.0525,.146+i*.022,.66,.0035,.012,.115,0,[.5,0,0]);b.rbox('matte',yellow,e*.039,0,.605+i*.046,.0035,.062,.016,0,[.6,0,0])}
  bar(b,'matte',yellow,[[.512,.022,.029],[.515,.0275,.034],[.545,.0275,.034],[.548,.022,.03]],{sq:3,sub:1});bar(b,'matte',black,[[.524,.0282,.0347],[.536,.0282,.0347]],{sq:3,sub:1});
  // exposed bolts and scratches
  for(const e of[-1,1]){for(const[y,z,x]of[[0,.595,.039],[0,.725,.039],[.093,.632,.024],[.093,.688,.024],[-.055,.664,.02]]){b.rod('metal',worn,[e*(x-.006),y,z],[e*(x+.009),y,z],.012,.0105,6);b.rod('metal',black,[e*(x+.008),y,z],[e*(x+.0105),y,z],.005,.005,6)}
   for(const[y,z,l,r]of[[.17,.72,.05,.7],[.19,.61,.035,-.4],[.02,.71,.04,-.8]])b.rbox('metal',worn,e*(y>.13?.0528:.0393),y,z,.0016,.0035,l,0,[r,0,0])}});
 // Demolition Unit: a heavy two-faced sledgehammer
 Guns['pickaxe-demo']=tool('#d9a81e','#1c1d20','#4a4e55',b=>{const iron='#4b5058',yellow='#e8b51f',black='#17181b';socket(b,black,.1);
  // one turned block: a waisted middle swelling into two polished faces
  const Y=[-.182,-.178,-.166,-.142,-.128,-.09,0,.09,.128,.142,.166,.178,.182],X=[.05,.062,.069,.069,.058,.0545,.0535,.0545,.058,.069,.069,.062,.05];b.tube('metal',iron,Y.map(y=>[0,y,.66]),X.map(x=>[x*1.07,x]),{seg:24,sq:4.2,out:[1,0,0],tone:t=>t<.3||t>.7?2.3:1});
  for(let i=0;i<4;i++)b.tube('matte',i%2?black:yellow,[-.1+i*.05,-.05+i*.05].map(y=>[0,y,.66]),[.0628,.0592],{seg:24,sq:4.2,out:[1,0,0]})});
}
// Livewire's sparks jump to a new angle many times a second.
{const gun=View.gun;View.gun=function(id,...r){const g=gun.call(this,id,...r);if(id==='pickaxe-staff'){const sparks=g.children.find(c=>c.type==='Group'&&c.children[0]?.type==='Group')?.children[0];for(const m of sparks?.children||[])m.onBeforeRender=()=>{sparks.rotation.z=Math.floor(performance.now()/60)*2.4}}return g}}
