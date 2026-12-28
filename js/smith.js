'use strict';
// The gunsmith: worn bright edges on metal and wood, grips shaped for a hand, and small fittings on each gun.
{const P=Geo.prototype,HI={metal:1.38,wood:1.24,matte:1.2,cloth:1.08};
 // Every bevel is a touch lighter than the face beside it, the way real edges wear. The shapes themselves are unchanged.
 const prism=P.prism;P.prism=function(s,col,pts,thick,x=0,bevel=.008){const B=this.bucket(s),at=B.c.length;prism.call(this,s,col,pts,thick,x,bevel);if(Geo.lo||bevel<.0025||!HI[s])return this;const N=B.n,k=HI[s];for(let i=at;i<B.c.length;i+=3){const nx=Math.abs(N[i]);if(nx>.12&&nx<.985)for(let q=0;q<3;q++)B.c[i+q]=Math.min(1,B.c[i+q]*k+.02)}return this};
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
 const tool=(w,lea,fit,head)=>function(A){const K=this.kit(A),{b,m,a}=K;b.g={};
  const bar=(s,c,r,sq=2.2)=>b.loft(s,c,r.map(([z,x,h])=>[z,x,h,0,0]),{seg:12,sq,rot:[Math.PI/2,0,0]});
  bar('wood',w,[[-.13,.024,.03],[-.09,.0205,.0245],[.05,.0205,.0245],[.2,.019,.0235],[.42,.0195,.026],[.56,.022,.031],[.665,.022,.031]]);bar('metal',fit,[[-.146,.016,.02],[-.14,.027,.033],[-.122,.028,.034],[-.116,.025,.031]]);b.rod('metal','#a8afb8',[0,0,-.146],[0,0,-.152],.009,.007,8);
  for(let i=0;i<9;i++){const z=-.102+i*.0205;bar('matte',i%2?lea:shade(lea,1.35),[[z,.0235,.0275],[z+.004,.0268,.031],[z+.0165,.0268,.031],[z+.0205,.0235,.0275]])}for(const e of[-1,1])b.rbox('wood',shade(w,.62),e*.0198,0,.33,.002,.004,.2);
  head(b,A,a);return{body:b,mag:m,act:a,pivot:0,travel:0,muzzle:.65,fore:[0,0,.09],sight:0}};
 // the socket that holds a head on the handle
 const curve=(p,n=5)=>p.slice(0,-1).flatMap((a,i)=>{const o=p[i-1]||a,c=p[i+1],d=p[i+2]||c,out=[];for(let k=0;k<n;k++){const t=k/n;out.push(a.map((v,j)=>.5*(2*v+(c[j]-o[j])*t+(2*o[j]-5*v+4*c[j]-d[j])*t*t+(3*v-o[j]-3*c[j]+d[j])*t*t*t)))}return out}).concat([p[p.length-1]]);
const socket=(b,col,h=.1)=>b.cbox('metal',col,0,0,.62,.062,h,.092,{c:.012});
 Guns.pickaxe=tool('#7a4a26','#33241b','#4a5059',(b,A)=>{const st='#8d96a1',edge='#e3e8ee';
  b.cbox('metal','#4a5059',0,0,.62,.062,.1,.092,{c:.012});for(const e of[-1,1]){b.cbox('metal','#3a3f47',e*.03,0,.535,.012,.03,.12,{c:.004});for(const z of[.5,.545])b.rod('metal','#c3cad2',[e*.034,0,z],[e*.04,0,z],.0065,.0055,8);b.rod('metal','#c3cad2',[e*.03,0,.62],[e*.037,0,.62],.013,.011,10);b.rbox('matte',A,e*.0318,.036,.62,.002,.006,.06)}
  b.prism('metal',st,[[.582,.045],[.662,.045],[.668,.1],[.66,.17],[.638,.24],[.6,.31],[.548,.372],[.512,.396],[.534,.35],[.566,.285],[.585,.215],[.59,.13]],.036,0,.013);b.prism('metal',edge,[[.548,.372],[.505,.402],[.528,.36],[.552,.318],[.575,.318]],.017,0,.005);
  b.prism('metal',st,[[.586,-.045],[.66,-.045],[.674,-.1],[.7,-.16],[.712,-.205],[.64,-.23],[.55,-.215],[.568,-.17],[.585,-.11]],.032,0,.011);b.prism('metal',edge,[[.712,-.2],[.72,-.222],[.64,-.25],[.54,-.232],[.548,-.212],[.64,-.228]],.012,0,.005);});
 // Deep Anchor: a ship's anchor, both flukes curving back toward the hand
 Guns['pickaxe-anchor']=tool('#5b4a3a','#c9b48a','#2f4a55',b=>{const iron='#35525e',rope='#c9b48a';socket(b,iron);
  b.rod('metal',iron,[0,-.19,.645],[0,.19,.645],.024,.024,10);
  for(const e of[-1,1]){b.prism('metal',iron,[[.67,e*.17],[.645,e*.25],[.585,e*.3],[.5,e*.32],[.545,e*.27],[.6,e*.22],[.62,e*.17]],.034,0,.012);b.prism('metal','#c9d6da',[[.5,e*.32],[.42,e*.335],[.475,e*.27],[.545,e*.27]],.016,0,.005)}
  b.rod('metal','#c9a44a',[0,0,.66],[0,0,.74],.018,.018,10);for(let i=0;i<10;i++){const u=i/10*Math.PI*2,v=(i+1)/10*Math.PI*2;b.rod('metal','#c9a44a',[0,Math.sin(u)*.045,.775+Math.cos(u)*.045],[0,Math.sin(v)*.045,.775+Math.cos(v)*.045],.011,.011,6)}
  for(let i=0;i<5;i++){const z=.44+i*.021;b.rod('matte',i%2?rope:shade(rope,.8),[0,0,z],[0,0,z+.019],.031,.031,9)}});
 // Icebreaker: a long ice spike and a cluster of crystals
 Guns['pickaxe-ice']=tool('#dfe9ef','#2b6f9e','#7fc8e8',b=>{const ice='#8fe0ff',deep='#3f9fd6',white='#effcff';socket(b,'#d7e6ee',.11);
  b.prism('glass',ice,[[.56,.05],[.68,.05],[.66,.16],[.6,.29],[.46,.43],[.54,.27],[.575,.15]],.046,0,.02);b.prism('glass',white,[[.6,.29],[.46,.43],[.54,.3]],.02,0,.008);
  for(const[z,y,l,r]of[[.62,-.05,.19,.035],[.69,-.04,.13,.026],[.55,-.04,.12,.024]]){const e=[0,y-l,z+(z-.62)*1.4];b.rod('glass',deep,[0,y,z],[0,y-l*.45,z+(z-.62)*.6],r*.7,r,6);b.rod('glass',ice,[0,y-l*.45,z+(z-.62)*.6],e,r,.002,6)}
  b.rod('glass',white,[0,0,.65],[0,0,.77],.026,.002,6);for(const e of[-1,1])b.ball('glass',deep,e*.034,0,.62,.012,.022,.022,{rows:4,seg:8})});
 // Power Chord: a solid electric guitar held by its neck
 Guns['pickaxe-guitar']=tool('#c98d4f','#15171a','#c3cad2',(b,A)=>{const body='#d6304a',plate='#f2efe6';
  b.prism('metal',body,[[.46,.02],[.49,.11],[.56,.15],[.63,.11],[.67,.13],[.76,.19],[.8,.11],[.76,.03],[.82,-.05],[.8,-.15],[.71,-.19],[.62,-.13],[.57,-.17],[.5,-.14],[.47,-.05]],.05,0,.016);
  for(const e of[-1,1]){b.prism('matte',plate,[[.52,.07],[.66,.06],[.72,.1],[.7,-.03],[.56,-.08]],.004,e*.027,.001);for(const z of[.58,.65])b.cbox('metal','#15171a',e*.031,0,z,.008,.09,.022,{c:.003});for(const y of[-.11,-.075])b.rod('metal','#c3cad2',[e*.025,y,.74],[e*.04,y,.74],.014,.012,10)
   for(const y of[-.018,0,.018])b.rod('metal','#e3e8ee',[e*.035,y,.3],[e*.035,y,.73],.0016,.0016,4)}});
 // Magma Maul: a block of black stone split by molten cracks
 Guns['pickaxe-magma']=tool('#2b211d','#8a2a12','#1a1614',b=>{const rock='#2e2926',hot='#ff7a1a',core='#ffd04a';
  b.cbox('matte',rock,0,.02,.63,.15,.27,.16,{c:.035});b.cbox('matte',shade(rock,1.25),0,.17,.63,.12,.07,.13,{c:.025});b.cbox('metal','#1a1614',0,0,.53,.07,.09,.05,{c:.01});
  for(const e of[-1,1]){const x=e*.076;for(const[p,q]of[[[-.09,.6],[-.02,.65]],[[-.02,.65],[.05,.61]],[[.05,.61],[.13,.67]],[[-.02,.65],[0,.7]],[[.05,.61],[.07,.56]]])b.rod('glow',hot,[x,p[0],p[1]],[x,q[0],q[1]],.008,.008,5);b.ball('glow',core,x,-.02,.65,.008,.022,.022,{rows:4,seg:8})}
  for(const[y,z,dy]of[[.2,.66,.09],[.2,.59,.07],[-.11,.66,-.06]])b.rod('matte',rock,[0,y,z],[0,y+dy,z+.02],.035,.003,6);b.rod('glow',hot,[0,-.115,.63],[0,-.122,.63],.045,.045,8)});
 // Victory Reaper: a gilded double blade with a star, earned by winning
 Guns['pickaxe-victory']=tool('#2a2036','#6b1f3a','#e0a83a',b=>{const gold='#f0bb3c',pale='#ffe9a8';socket(b,'#b9832a',.11);
  for(const e of[-1,1]){b.prism('metal',gold,[[.57,e*.05],[.67,e*.05],[.74,e*.13],[.82,e*.22],[.7,e*.21],[.62,e*.24],[.54,e*.21],[.42,e*.22],[.5,e*.13]],.03,0,.012);b.prism('metal',pale,[[.82,e*.22],[.7,e*.245],[.62,e*.265],[.54,e*.245],[.42,e*.22],[.54,e*.21],[.62,e*.24],[.7,e*.21]],.012,0,.004)}
  for(const e of[-1,1])b.prism('glow','#fff3c0',[[.67,0],[.632,.012],[.632,.045],[.612,.018],[.575,.028],[.596,0],[.575,-.028],[.612,-.018],[.632,-.045],[.632,-.012]],.004,e*.033,.001);
  b.rod('metal',gold,[0,0,.665],[0,0,.8],.02,.002,8)});
 // Debugger (not released): a black wrench with a green light in the jaws
 Guns['pickaxe-dev']=tool('#1d2026','#14161a','#39ff88',b=>{const steel='#2a2f38',green='#39ff88';socket(b,steel,.09);
  for(const e of[-1,1])b.prism('metal',steel,[[.6,e*.02],[.66,e*.03],[.72,e*.12],[.82,e*.13],[.86,e*.06],[.79,e*.055],[.76,e*.03],[.72,0],[.64,0]],.044,0,.012);
  b.ball('glow',green,0,0,.775,.026,.026,.026,{rows:5,seg:10});for(const e of[-1,1]){for(const z of[.59,.62,.65])b.rbox('glow',green,e*.032,0,z,.003,.05,.008);b.rod('metal',green,[0,e*.1,.77],[0,e*.155,.8],.006,.006,6)}
  b.rod('metal',steel,[0,-.05,.62],[0,-.17,.62],.028,.028,8);b.rod('glow',green,[0,-.17,.62],[0,-.19,.62],.018,.018,8)});
 // Emergency Exit: a broad red fire axe with a spike behind
 Guns['pickaxe-fireaxe']=tool('#c49a5e','#2b2220','#8d939a',b=>{const red='#b3261e',worn='#8a2a22',edge='#d9dee3';socket(b,red,.11);
  b.prism('metal',red,[[.575,.04],[.67,.04],[.71,.12],[.76,.2],[.7,.215],[.62,.225],[.53,.215],[.47,.19],[.54,.12]],.038,0,.01);{const back=curve([[.76,.2],[.7,.215],[.62,.225],[.53,.215],[.47,.19]]),front=curve([[.76,.2],[.72,.252],[.63,.268],[.55,.255],[.47,.19]]);for(let i=0;i<back.length-1;i++)b.prism('metal',edge,[back[i],back[i+1],front[i+1],front[i]],.018,0,0)}
  b.prism('metal',red,[[.59,-.04],[.66,-.04],[.64,-.11],[.622,-.2],[.608,-.11]],.032,0,.008);for(const e of[-1,1])b.rbox('matte',worn,e*.02,.1,.63,.003,.05,.035)});
 // Groundbreaker: a short folding shovel, blade on top
 Guns['pickaxe-shovel']=tool('#5a5f45','#23241d','#6b705a',b=>{const olive='#59603f',dark='#3c412c',edge='#c3c8cc';socket(b,dark,.07);
  b.rod('metal',dark,[0,0,.66],[0,0,.73],.03,.026,10);b.rod('metal',edge,[-.045,0,.69],[.045,0,.69],.012,.012,8);
  b.prism('metal',olive,[[.72,-.09],[.72,.09],[.88,.1],[.96,.055],[.99,0],[.96,-.055],[.88,-.1]],.026,0,.008);b.prism('metal',edge,[[.9,.095],[.96,.055],[.99,0],[.96,-.055],[.9,-.095],[.945,-.045],[.962,0],[.945,.045]],.031,0,.004);b.rbox('metal',dark,0,0,.8,.036,.018,.13,.004)});
 // Overtime: a big pipe wrench with its jaws to the front
 Guns['pickaxe-pipe']=tool('#8a2f22','#1d1e22','#3f444b',b=>{const red='#a83a2a',steel='#7d848c',dark='#3f444b';socket(b,red,.08);
  b.cbox('metal',red,0,.01,.7,.045,.085,.13,{c:.012});b.prism('metal',steel,[[.74,-.035],[.82,-.035],[.84,.05],[.82,.16],[.775,.16],[.775,.03],[.74,.025]],.04,0,.008);b.prism('metal',steel,[[.64,.04],[.7,.04],[.715,.15],[.66,.15]],.036,0,.008);
  for(let i=0;i<4;i++){b.rbox('metal',dark,0,.06+i*.025,.774,.042,.01,.008);b.rbox('metal',dark,0,.06+i*.025,.716,.038,.01,.008)}b.rod('metal',dark,[-.03,-.045,.68],[.03,-.045,.68],.025,.025,10)});
 // Voltage: a hooked crowbar with live wire wound round it
 Guns['pickaxe-crowbar']=tool('#2d3138','#e0b31a','#4a515b',b=>{const bar='#3b424c',zap='#6fe8ff',yellow='#f2c522';socket(b,yellow,.075);
  const p=[[0,0,.62],[0,0,.76],[0,.03,.84],[0,.1,.875],[0,.18,.855],[0,.22,.79]];const h=curve(p),r=i=>.024-.016*Math.max(0,(i/(h.length-1)-.7)/.3);for(let i=0;i<h.length-1;i++){b.rod('metal',bar,h[i],h[i+1],r(i),r(i+1),10);if(i)b.ball('metal',bar,h[i][0],h[i][1],h[i][2],r(i),r(i),r(i),{rows:4,seg:10})}b.rod('metal',bar,[0,0,.62],[0,-.14,.585],.024,.006,8);
  for(const[y,z]of[[0,.66],[0,.71],[0,.76]])b.rod('metal','#c97a3a',[0,y,z],[0,y,z+.022],.033,.033,10);
  const a=[[.035,.02,.66],[.045,.08,.74],[.02,.06,.8],[.035,.16,.8],[.02,.18,.74]];for(const e of[-1,1])for(let i=0;i<a.length-1;i++)b.rod('glow',zap,[a[i][0]*e,a[i][1],a[i][2]],[a[i+1][0]*e,a[i+1][1],a[i+1][2]],.005,.005,5)});
 // Permafrost: a slim climbing pick with a toothed beak, frosted over
 Guns['pickaxe-frost']=tool('#9fb4c2','#1f4a63','#8d96a1',b=>{const st='#aab8c4',frost='#eef8ff',blue='#2f7fb0';socket(b,blue,.09);
  b.prism('metal',st,[[.6,.04],[.665,.04],[.655,.15],[.615,.25],[.54,.34],[.47,.38],[.53,.3],[.575,.21],[.595,.12]],.024,0,.008);for(let i=0;i<5;i++)b.prism('metal',st,[[.59-i*.022,.2+i*.03],[.56-i*.022,.215+i*.03],[.578-i*.022,.232+i*.03]],.014,0,.002);
  b.prism('metal',st,[[.59,-.04],[.67,-.04],[.69,-.1],[.67,-.15],[.565,-.15],[.575,-.09]],.02,0,.006);
  for(const[y,z,l]of[[.06,.668,.045],[.13,.655,.03],[-.08,.678,.038]])b.rod('glass',frost,[0,y,z],[0,y,z+l],.014,.002,6);for(const e of[-1,1])b.ball('glass',frost,e*.034,.01,.63,.008,.035,.04,{rows:4,seg:8})});
 // Wrong Way: a bent street sign on its broken post
 Guns['pickaxe-sign']=tool('#8b929a','#202226','#6b7178',b=>{const red='#c8261e',white='#f4f4f0',post='#9aa1a9';socket(b,post,.06);
  b.rod('metal',post,[0,0,.66],[0,0,.74],.022,.022,8);const oct=(k)=>[[.86-.15*k,-.062*k],[.86-.15*k,.062*k],[.86-.062*k,.15*k],[.86+.062*k,.15*k],[.86+.15*k,.062*k],[.86+.15*k,-.062*k],[.86+.062*k,-.15*k],[.86-.062*k,-.15*k]];
  b.prism('metal',white,oct(1),.018,0,.003);b.prism('matte',red,oct(.87),.026,0,.002);b.rbox('matte',white,0,0,.86,.03,.19,.048,.004);for(const y of[-.09,.09])b.rod('metal',post,[-.016,y,.93],[.016,y,.93],.008,.008,8)});
 // Nightshift: a long black blade with a violet edge
 Guns['pickaxe-night']=tool('#17131f','#3a1c5c','#2a2533',b=>{const black='#1c1a24',violet='#a24bff';socket(b,black,.09);
  // a true scythe curve: out from the socket and hooking back toward the hand, the violet cutting edge inside
  const spine=t=>{const u=1-t;return[u*u*.64+2*u*t*.85+t*t*.43,u*u*.03+2*u*t*.24+t*t*.45]},edge=(t,k)=>{const p=spine(t),q=spine(t+.01),dz=q[0]-p[0],dy=q[1]-p[1],l=Math.hypot(dz,dy),h=k*.056*(1-t*.96);return[p[0]+dy/l*h,p[1]-dz/l*h]};
  for(let i=0;i<14;i++){const a=i/14,c=(i+1)/14;b.prism('metal',black,[edge(a,1),edge(c,1),edge(c,-1),edge(a,-1)],.026,0,0);b.prism('glow',violet,[edge(a,-.7),edge(c,-.7),edge(c,-1.15),edge(a,-1.15)],.03,0,0)}
  b.prism('metal',black,[[.6,-.04],[.66,-.04],[.6,-.16],[.52,-.2],[.57,-.12]],.022,0,.006);for(const e of[-1,1])b.ball('glow',violet,e*.033,0,.62,.008,.018,.018,{rows:4,seg:8})});
 // Livewire: a fighting staff with a live emitter at each end
 Guns['pickaxe-staff']=tool('#1b2130','#0f5f7a','#8d96a1',(b,_,A)=>{const steel='#6d7682',dark='#2a303b',zap='#8ff4ff',arc='#3fb8ff';
  for(const[z,e]of[[.68,1],[-.155,-1]]){b.rod('metal',dark,[0,0,z-e*.09],[0,0,z],.03,.036,10);for(let i=0;i<3;i++)b.rod('metal',steel,[0,0,z-e*(.075-i*.028)],[0,0,z-e*(.063-i*.028)],.042,.042,10);
   for(let k=0;k<3;k++){const u=k*2.094,x=Math.cos(u),y=Math.sin(u);b.rod('metal',steel,[x*.03,y*.03,z],[x*.052,y*.052,z+e*.05],.008,.007,6);b.rod('metal',steel,[x*.052,y*.052,z+e*.05],[x*.022,y*.022,z+e*.095],.007,.003,6)}
   b.ball('glow',zap,0,0,z+e*.05,.026,.026,.026,{rows:5,seg:10});
   // forked sparks, kept apart from the body so they can jump about
   for(let k=0;k<4;k++){const u=k*1.571+e,x=Math.cos(u),y=Math.sin(u),p=[[x*.02,y*.02,z+e*.05],[x*.08-y*.02,y*.08+x*.02,z+e*.085],[x*.07+y*.03,y*.07-x*.03,z+e*.125],[x*.125,y*.125,z+e*(k%2?.17:.11)]];
    for(let i=0;i<3;i++)A.rod('glow',i%2?zap:arc,p[i],p[i+1],.0065-i*.0015,.005-i*.0015,4);A.rod('glow',arc,p[1],[x*.13+y*.04,y*.13-x*.04,z+e*.06],.003,.001,4)}}});
 // Breach Bar: an oversized entry tool, a pointed demolition hammer in front and a crowbar claw behind
 Guns['pickaxe-breach']=tool('#2b3037','#141517','#3a3f46',b=>{const dark='#353b43',steel='#59616b',worn='#c4cad1',yellow='#b79a3c',black='#191a1c';
  socket(b,dark,.085);b.cbox('metal',dark,0,0,.66,.078,.1,.17,{c:.014});
  // hammer: a thick neck into a blunt block with a hard point
  b.cbox('metal',steel,0,.09,.66,.07,.09,.115,{c:.012});b.cbox('metal',dark,0,.168,.66,.105,.075,.16,{c:.018});b.cbox('metal',worn,0,.21,.66,.09,.018,.142,{c:.006});b.rod('metal',steel,[0,.215,.66],[0,.285,.66],.052,.006,4);
  // crowbar: flat bar that hooks down, with a split claw
  {const out=curve([[.7,-.04],[.705,-.13],[.685,-.2],[.635,-.245],[.56,-.265]]),inn=curve([[.62,-.04],[.63,-.12],[.625,-.175],[.6,-.215],[.56,-.265]]);for(let i=0;i<out.length-1;i++)b.prism('metal',steel,[out[i],out[i+1],inn[i+1],inn[i]],.038,0,0)}
  for(const e of[-1,1])b.prism('metal',worn,[[.56,-.265],[.485,-.262],[.53,-.238],[.6,-.215]],.012,e*.013,.002);
  // faded hazard stripes on the block and the collar
  for(const e of[-1,1])for(let i=0;i<3;i++){b.rbox('matte',yellow,e*.054,.146+i*.022,.66,.004,.012,.13,0,[.5,0,0]);b.rbox('matte',yellow,e*.0405,0,.605+i*.046,.004,.075,.016,0,[.6,0,0])}
  b.cbox('matte',yellow,0,0,.53,.056,.064,.035,{c:.006});b.cbox('matte',black,0,0,.53,.058,.066,.01,{c:.002});
  // exposed bolts and scratches
  for(const e of[-1,1]){for(const[y,z]of[[0,.595],[0,.725],[.09,.622],[.09,.698],[-.055,.66]]){b.rod('metal',worn,[e*.033,y,z],[e*.05,y,z],.012,.011,6);b.rod('metal',black,[e*.049,y,z],[e*.052,y,z],.005,.005,6)}
   for(const[y,z,l,r]of[[.17,.72,.05,.7],[.19,.61,.035,-.4],[-.11,.67,.06,1.1],[.02,.71,.04,-.8],[-.19,.65,.035,.5]])b.rbox('metal',worn,e*(y>.13?.0545:y<-.05?.0205:.0405),y,z,.002,.0035,l,0,[r,0,0])}});
 // Demolition Unit: a heavy two-faced sledgehammer
 Guns['pickaxe-demo']=tool('#d9a81e','#1c1d20','#4a4e55',b=>{const iron='#4b5058',edge='#b9bfc6',yellow='#e8b51f',black='#17181b';socket(b,black,.1);
  b.cbox('metal',iron,0,0,.66,.13,.27,.14,{c:.024});for(const e of[-1,1])b.cbox('metal',edge,0,e*.155,.66,.14,.045,.15,{c:.014});for(let i=0;i<4;i++)b.rbox('matte',i%2?black:yellow,0,-.075+i*.05,.66,.134,.05,.05)});
}
// Livewire's sparks jump to a new angle many times a second.
{const gun=View.gun;View.gun=function(id,...r){const g=gun.call(this,id,...r);if(id==='pickaxe-staff'){const sparks=g.children.find(c=>c.type==='Group'&&c.children[0]?.type==='Group')?.children[0];for(const m of sparks?.children||[])m.onBeforeRender=()=>{sparks.rotation.z=Math.floor(performance.now()/60)*2.4}}return g}}
