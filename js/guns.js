'use strict';
// First person hands that really hold the weapon, closer view models, and more detailed guns.
// ---------------------------------------------------------------- guns, all pointing along +z with the pistol grip at the origin; the right side is -x
const Guns={
 kit(accent){const b=new Geo(),m=new Geo(),a=new Geo(),K={b,m,a,A:accent||'#b8bcc2',steel:'#4a5059',dark:'#24272c',black:'#15171a',bright:'#a8afb8',poly:'#2b2f35',wood:'#573722',red:'#43241a'};
  // A rounded bar along the gun: rings of [z, half width, half height, centre height].
  K.bar=(g,surf,col,rings,sq=4,o={})=>g.loft(surf,col,rings.map(([z,w,h,y=0,x=0])=>[z,w,h,x,-y]),{seg:14,sq,rot:[Math.PI/2,0,0],...o});
  K.tube=(g,col,z0,z1,r0,y,r1=r0,surf='metal',x=0)=>g.rod(surf,col,[x,y,z0],[x,y,z1],r0,r1,12);K.box=(g,surf,col,x,y,z,w,h,d,r=0,rot)=>r?g.cbox(surf,col,x,y,z,w,h,d,{c:r,rot}):g.rbox(surf,col,x,y,z,w,h,d,0,rot);K.cut=(g,surf,col,pts,thick,bevel=.004,x=0)=>g.prism(surf,col,pts,thick,x,bevel);
  // A curved box magazine: bend is the total turn in radians, w half the length along the gun.
  K.curved=(g,z0,y0,len,bend,w,thick,col,rib)=>{const n=6,mid=[],R=len/bend;for(let i=0;i<=n;i++){const t=i/n*bend;mid.push([z0+R*(1-Math.cos(t)),y0-R*Math.sin(t),t])}const side=(k,e=0)=>mid.map(([z,y,t])=>[z+Math.cos(t)*k,y+Math.sin(t)*k]);K.cut(g,'metal',col,[...side(-w),...side(w).reverse()],thick,.004);
   for(const s of[-1,1])for(const k of[-.35,.3]){const l=mid.slice(1,-1).map(([z,y,t])=>[z+Math.cos(t)*(w*k-.004),y+Math.sin(t)*(w*k-.004)]),r=mid.slice(1,-1).map(([z,y,t])=>[z+Math.cos(t)*(w*k+.004),y+Math.sin(t)*(w*k+.004)]).reverse();K.cut(g,'metal',rib,[...l,...r],.002,.0006,s*thick*.5)}
   const[z,y,t]=mid[n];K.box(g,'metal',K.black,0,y-.003*Math.cos(t),z+.003*Math.sin(t),thick+.004,.009,w*2.12,.003,[-t,0,0])};
  K.pins=(x,list)=>{for(const[y,z,r=.005]of list)for(const e of[-x,x])b.rod('metal',K.bright,[e*.8,y,z],[e,y,z],r,r*.8,10)};
  K.guard=(z0,z1,y)=>{for(const[p,q]of[[[0,y,z0],[0,y-.04,z0+.006]],[[0,y-.04,z0+.006],[0,y-.047,z1-.018]],[[0,y-.047,z1-.018],[0,y-.03,z1]],[[0,y-.03,z1],[0,y,z1]]])b.rod('metal',K.dark,p,q,.0042,.0042,6);b.loft('metal',K.bright,[[y-.034,.0035,.004,0,(z0+z1)/2+.004],[y-.02,.0036,.0045,0,(z0+z1)/2-.004],[y+.004,.004,.006,0,(z0+z1)/2]],{seg:8})};
  K.grip=(surf,col)=>{K.cut(b,surf,col,[[-.04,.022],[.026,.022],[.018,-.02],[.004,-.06],[-.014,-.112],[-.064,-.102],[-.046,-.056],[-.034,-.018]],.034,.0105);for(const s of[-1,1])K.cut(b,surf,shade(col,.7),[[-.024,-.02],[.004,-.026],[-.018,-.094],[-.046,-.086]],.002,.0007,s*.0172);K.box(b,'metal',K.black,0,-.108,-.04,.03,.006,.048,.002,[-.2,0,0])};
  K.rail=(z0,z1,y)=>{K.box(b,'metal',K.dark,0,y,(z0+z1)/2,.02,.008,z1-z0,.001);for(let z=z0+.007;z<z1;z+=.0145)K.box(b,'metal',K.steel,0,y+.0062,z,.0225,.0055,.0082,.0012)};return K},
 // Side-view outlines with chamfered edges give each gun its real silhouette for very few triangles.
 pistol(A){const K=this.kit(A),{b,m,a,cut,box,tube}=K,G='#3a3e45';
  cut(b,'matte',G,[[-.05,.044],[-.066,.034],[-.04,.018],[-.04,-.02],[-.068,-.108],[-.012,-.12],[.02,-.03],[.03,.012],[.158,.024],[.164,.05],[-.05,.05]],.029,.0065);for(const s of[-1,1]){cut(b,'matte',K.black,[[-.034,-.02],[-.056,-.094],[-.02,-.102],[.008,-.026]],.0025,.001,s*.0152);box(b,'matte',K.dark,s*.0148,.034,.12,.002,.004,.07);b.rod('metal',K.bright,[s*.013,.036,.07],[s*.0158,.036,.07],.0042,.0042,6)}
  K.guard(.022,.086,.024);box(b,'metal',K.dark,.0165,.049,-.004,.004,.006,.034);for(const z of[.112,.13])box(b,'matte',K.black,0,.0215,z,.024,.004,.007);
  // The slide is its own part: it kicks back with every shot.
  cut(a,'metal',K.steel,[[-.08,.051],[.172,.051],[.176,.058],[.17,.088],[.16,.092],[-.07,.092],[-.08,.082]],.0315,.006);for(let i=0;i<6;i++)for(const s of[-1,1])box(a,'metal',K.dark,s*.0157,.071,-.066+i*.0085,.0018,.028,.0035,0,[.2,0,0]);for(let i=0;i<3;i++)for(const s of[-1,1])box(a,'metal',K.dark,s*.0157,.068,.128+i*.0085,.0018,.022,.0035,0,[.2,0,0]);
  box(a,'metal',K.black,-.0085,.0868,.04,.0165,.012,.046);box(a,'metal',K.bright,-.0065,.085,.04,.013,.0115,.042);tube(b,K.bright,.1,.179,.0092,.07);tube(b,K.black,.1775,.1805,.0062,.07);tube(b,K.dark,.16,.174,.005,.043);
  for(const s of[-1,1]){box(a,'metal',K.black,s*.0068,.0975,-.064,.0058,.0115,.011);box(a,'matte','#e9fff0',s*.0068,.0985,-.0702,.003,.003,.0012)}cut(a,'metal',K.black,[[.146,.091],[.164,.091],[.16,.1035],[.156,.1035]],.0042,.0005);box(a,'matte','#ff5a3a',0,.1,.1535,.003,.003,.003);
  for(const s of[-1,1])box(b,'matte',K.A,s*.0148,.0395,.03,.0016,.005,.09);
  // A long magazine you can see when it comes out.
  cut(m,'metal',K.steel,[[-.034,.02],[.006,.02],[-.018,-.114],[-.06,-.106]],.02,.003);cut(m,'matte',K.black,[[-.07,-.108],[-.012,-.121],[-.014,-.132],[-.074,-.119]],.031,.004);for(let i=0;i<3;i++)box(m,'matte','#d9a441',-.0102,-.02-i*.024,-.022-i*.006,.001,.004,.004);
  return{body:b,mag:m,act:a,travel:.036,muzzle:.184,fore:[.012,-.05,.0],sight:.1035}},
 smg(A){const K=this.kit(A),{b,m,a,cut,box,tube}=K,p='#393e45',p2='#2b2f35',hi='#474d55',k=K.black;K.grip('matte',p2);K.guard(.022,.084,.016);
  // polymer lower and the long flat-sided upper
  cut(b,'matte',p2,[[-.085,.012],[.062,.01],[.08,-.014],[.142,-.012],[.152,.04],[.16,.052],[-.085,.052]],.034,.004);cut(b,'matte',p,[[-.11,.048],[.27,.048],[.285,.056],[.285,.105],[.27,.11],[-.1,.11],[-.11,.1]],.04,.006);
  for(const e of[-1,1]){box(b,'matte',p2,e*.0204,.076,.05,.0016,.034,.085,.0006);for(const[z,y]of[[-.072,.035],[.005,.03],[.165,.066],[.255,.066]])b.rod('metal',K.bright,[e*.017,y,z],[e*.0222,y,z],.004,.0035,8);box(b,'matte',K.A,e*.0206,.092,-.045,.0014,.005,.07)}
  box(a,'metal',K.bright,-.0208,.076,.05,.002,.018,.06);a.rod('metal',K.dark,[.012,.1,.22],[.038,.106,.222],.0055,.0065,8);
  // short top rail, hooded front sight and flip rear sight
  K.rail(-.04,.13,.114);for(const e of[-1,1]){box(b,'metal',k,e*.0075,.133,-.078,.005,.018,.014);box(b,'metal',k,e*.009,.132,.262,.004,.03,.012)}box(b,'metal',k,0,.1165,-.078,.024,.017,.022,.001);cut(b,'matte',p,[[.245,.11],[.282,.11],[.275,.122],[.25,.122]],.026,.003);box(b,'metal',k,0,.133,.262,.0028,.022,.004);box(b,'metal',k,0,.148,.262,.022,.004,.012,.001);
  // handguard with rails on both sides and underneath
  cut(b,'matte',p,[[.162,.038],[.285,.038],[.285,.052],[.162,.052]],.036,.004);for(const e of[-1,1]){box(b,'metal',p2,e*.0222,.066,.226,.006,.022,.105,.001);for(let i=0;i<6;i++)box(b,'metal',hi,e*.0262,.066,.182+i*.017,.003,.024,.008)}K.rail(.18,.28,.02);for(const z of[.19,.27])box(b,'metal',k,0,.031,z,.018,.018,.012);
  tube(b,K.steel,.285,.335,.0095,.076);tube(b,K.dark,.318,.338,.0125,.076);tube(b,k,.337,.3405,.0062,.076);
  // skeleton folding stock: two open triangles and a butt plate
  box(b,'metal',k,0,.078,-.118,.03,.05,.022,.003);cut(b,'matte',p2,[[-.125,.103],[-.3,.092],[-.3,.074],[-.125,.084]],.024,.005);cut(b,'matte',p2,[[-.125,.05],[-.22,-.03],[-.27,-.038],[-.272,-.02],[-.228,-.012],[-.14,.064]],.022,.005);cut(b,'matte',p2,[[-.2,.082],[-.216,.082],[-.228,-.02],[-.212,-.02]],.02,.004);cut(b,'matte',p2,[[-.262,-.038],[-.3,-.046],[-.3,.09],[-.284,.09],[-.284,-.022]],.024,.005);cut(b,'matte',k,[[-.298,-.052],[-.316,-.046],[-.316,.092],[-.298,.098]],.032,.006);
  // long straight magazine
  cut(m,'matte',p2,[[.092,.014],[.143,.014],[.152,-.19],[.101,-.192]],.022,.003);for(const e of[-1,1])cut(m,'matte',hi,[[.112,-.01],[.122,-.01],[.131,-.17],[.121,-.17]],.002,.0006,e*.0118);box(m,'matte',k,0,-.193,.126,.028,.01,.058,.002);
  return{body:b,mag:m,act:a,travel:.055,muzzle:.342,fore:[0,.03,.225],sight:.142}},
 rifle(A){const K=this.kit(A),{b,m,a,cut,box,tube}=K,st='#565a60',st2='#646a71',w='#5c2418',w2='#3f170f',g='#74351a';K.grip('matte',g);K.guard(.024,.088,.014);
  // stamped receiver with its ribbed dust cover
  cut(b,'metal',st,[[-.1,.022],[.06,.02],[.07,.012],[.17,.012],[.198,.03],[.198,.082],[-.1,.082]],.038,.0035);cut(b,'metal',st2,[[-.095,.082],[.125,.082],[.125,.1],[.112,.108],[-.075,.108],[-.095,.098]],.035,.01);for(let i=0;i<4;i++)box(b,'metal',st,0,.108,-.052+i*.04,.024,.0025,.008,.0008);
  for(const e of[-1,1]){for(const[z,y]of[[-.082,.038],[-.082,.066],[.182,.042],[.182,.07],[.06,.028],[.02,.04]])b.rod('metal','#6a727c',[e*.017,y,z],[e*.0206,y,z],.0036,.003,6);cut(b,'metal','#353a41',[[.09,.028],[.15,.028],[.15,.05],[.1,.05]],.0016,.0006,e*.0192)}
  box(b,'metal',K.black,-.018,.078,.052,.004,.018,.088);cut(b,'metal',K.bright,[[-.064,.056],[.05,.052],[.054,.044],[.02,.046],[-.05,.046],[-.068,.05]],.0026,.0008,-.0204);
  box(a,'metal',K.bright,-.0186,.079,.05,.004,.012,.076);a.rod('metal',K.bright,[-.02,.079,.082],[-.046,.083,.082],.0048,.0064,8);
  box(b,'matte',K.A,.0196,.066,.0,.0016,.006,.1);
  // rear tangent sight
  cut(b,'metal',K.dark,[[.14,.082],[.215,.082],[.215,.104],[.19,.116],[.14,.114]],.028,.004);for(const e of[-1,1])box(b,'metal',K.black,e*.0058,.1185,.148,.0046,.01,.008);
  // two wooden handguards with a vented upper
  cut(b,'wood',w,[[.214,.03],[.232,.016],[.37,.02],[.392,.036],[.392,.064],[.214,.064]],.048,.013);cut(b,'wood',w,[[.224,.064],[.37,.064],[.362,.108],[.236,.11]],.04,.012);for(const e of[-1,1]){for(const z of[.268,.316]){b.rod('metal',K.black,[e*.0196,.094,z-.012],[e*.0196,.094,z+.012],.0052,.0052,8)}cut(b,'wood',w2,[[.25,.032],[.36,.034],[.36,.048],[.25,.046]],.002,.0007,e*.0244)}
  for(const[z0,z1,h]of[[.198,.214,.05],[.39,.402,.048]])cut(b,'metal',K.dark,[[z0,.028],[z1,.028],[z1,.084],[z0,.084]],h,.004);
  // barrel, gas tube, gas block, front sight tower and slanted brake
  tube(b,K.dark,.37,.45,.0112,.096,.0104);cut(b,'metal',K.dark,[[.426,.046],[.452,.046],[.474,.104],[.446,.11]],.022,.004);
  tube(b,K.steel,.2,.63,.0102,.06,.0095);b.rod('metal',K.steel,[0,.04,.39],[0,.04,.64],.0028,.0028,6);
  cut(b,'metal',K.dark,[[.556,.048],[.598,.048],[.592,.08],[.582,.1],[.57,.1],[.562,.08]],.019,.004);for(const e of[-1,1])cut(b,'metal',K.dark,[[.566,.095],[.584,.095],[.58,.128],[.573,.128]],.0042,.001,e*.0085);b.rod('metal',K.black,[0,.095,.575],[0,.1215,.575],.0028,.0018,6);
  tube(b,K.steel,.625,.672,.0136,.06,.0132);cut(b,'metal',K.dark,[[.655,.07],[.68,.07],[.69,.05],[.672,.047]],.024,.003);tube(b,K.black,.671,.675,.007,.059);
  // long dropping wooden stock with a steel butt plate
  cut(b,'wood',w,[[-.098,.078],[-.098,.024],[-.15,.012],[-.36,-.08],[-.39,-.08],[-.39,.052],[-.2,.068]],.036,.012);for(const e of[-1,1]){cut(b,'wood',w2,[[-.16,.05],[-.16,.026],[-.35,-.054],[-.368,-.048],[-.368,.038]],.0026,.0012,e*.018);b.rod('metal',K.dark,[e*.017,-.004,-.31],[e*.0216,-.004,-.31],.009,.009,8)}
  cut(b,'metal',K.dark,[[-.388,-.084],[-.402,-.078],[-.402,.05],[-.388,.056]],.04,.004);cut(b,'metal',K.dark,[[-.09,.082],[-.116,.074],[-.116,.026],[-.09,.022]],.037,.004);
  K.curved(m,.122,.012,.22,.92,.035,.027,'#565c64','#858d97');return{body:b,mag:m,act:a,travel:.07,muzzle:.678,fore:[0,.016,.31],sight:.1225}},
 shotgun(A){const K=this.kit(A),{b,m,a,cut,box,tube}=K;K.grip('wood',K.wood);K.guard(.024,.09,.012);
  cut(b,'metal',K.dark,[[-.096,.034],[-.07,.015],[.14,.015],[.168,.028],[.168,.096],[.15,.1],[-.055,.1],[-.096,.082]],.041,.009);box(b,'metal',K.black,-.0202,.072,.045,.003,.024,.078);box(a,'metal',K.bright,-.0198,.072,.045,.0035,.018,.072);for(const s of[-1,1])for(const[y,z]of[[.03,-.05],[.03,.07],[.05,.13]])b.rod('metal',K.bright,[s*.019,y,z],[s*.0215,y,z],.0042,.0036,6);
  tube(b,K.steel,.16,.69,.0145,.077,.0132);tube(b,K.dark,.16,.6,.0138,.041);tube(b,K.steel,.592,.622,.0165,.041,.015);tube(b,K.black,.686,.6925,.0104,.077);cut(b,'metal',K.steel,[[.55,.034],[.578,.034],[.574,.084],[.556,.084]],.014,.003);
  box(b,'metal',K.dark,0,.0975,.42,.0085,.0045,.5);for(let z=.2;z<.67;z+=.075)box(b,'metal',K.dark,0,.093,z,.0055,.007,.01);b.ball('metal','#e8c35a',0,.1035,.665,.0042,.0042,.0042,{rows:4,seg:7});tube(b,K.A,.656,.67,.0154,.077);box(b,'matte',K.A,.0208,.082,-.02,.0016,.006,.09);
  cut(b,'wood',K.wood,[[-.092,.082],[-.092,.03],[-.15,.012],[-.36,-.068],[-.392,-.07],[-.392,.048],[-.2,.066]],.039,.013);cut(b,'matte',K.black,[[-.39,-.073],[-.41,-.068],[-.41,.045],[-.39,.051]],.041,.006);
  box(b,'matte',K.black,.0225,.052,.012,.005,.03,.13);for(let i=0;i<4;i++){const z=-.035+i*.031;b.rod('matte','#b8332a',[.0325,.036,z],[.0325,.084,z],.0098,.0098,8);b.rod('metal','#d8b04a',[.0325,.022,z],[.0325,.038,z],.0103,.0103,8)}
  cut(m,'wood',K.wood,[[.262,.024],[.278,.011],[.402,.011],[.418,.024],[.418,.058],[.404,.064],[.276,.064],[.262,.058]],.053,.012);for(let i=0;i<6;i++)cut(m,'wood',shade(K.wood,.6),[[.288+i*.02,.0095],[.294+i*.02,.0095],[.294+i*.02,.062],[.288+i*.02,.062]],.0555,.008);return{body:b,mag:m,act:a,travel:0,muzzle:.693,fore:[0,.012,.34],sight:.1105}},
 sniper(A){const K=this.kit(A),{b,m,a,cut,box,tube}=K,g='#7f9a73',g2='#667f5d',sc='#6a675a',sc2='#4c4a42',br='#453c31',y=.137;
  // green chassis: long flat fore-end, grip, and a squared thumbhole butt
  cut(b,'matte',g,[[-.09,.058],[-.09,.008],[.0,-.01],[.07,-.002],[.39,.0],[.405,.014],[.405,.05],[.39,.062],[-.02,.062]],.048,.009);
  cut(b,'matte',g,[[-.04,.018],[.022,.0],[.008,-.055],[-.008,-.108],[-.062,-.122],[-.05,-.06]],.036,.009);
  // above, below and behind the thumb hole, with the corners filled so it reads as round
  cut(b,'matte',g,[[-.04,.058],[-.04,.012],[-.175,.012],[-.175,.058]],.042,.006);cut(b,'matte',g,[[-.035,-.062],[-.06,-.122],[-.175,-.108],[-.175,-.058]],.04,.008);cut(b,'matte',g,[[-.148,.06],[-.148,-.11],[-.392,-.102],[-.392,.062]],.044,.008);
  for(const p of[[[-.148,.012],[-.118,.012],[-.148,-.018]],[[-.148,-.06],[-.12,-.062],[-.148,-.032]],[[-.045,.012],[-.072,.012],[-.047,-.014]]])cut(b,'matte',g,p,.04,.002);
  cut(b,'matte',g2,[[-.23,.06],[-.38,.062],[-.372,.084],[-.245,.084]],.034,.009);cut(b,'metal',br,[[-.385,-.11],[-.42,-.104],[-.42,.064],[-.385,.07]],.048,.007);K.guard(.026,.09,-.006);
  for(const e of[-1,1]){for(const[z,q]of[[-.34,.03],[-.34,-.07],[-.19,-.085],[-.055,.036],[.05,.036],[.17,.036],[.29,.036],[.375,.044]])b.rod('metal',br,[e*.018,q,z],[e*.0255,q,z],.0055,.0048,8);cut(b,'matte',g2,[[.06,.024],[.36,.03],[.36,.052],[.06,.05]],.002,.0007,e*.0246);box(b,'matte',K.A,e*.0232,-.02,-.33,.0014,.006,.08)}
  // receiver, and a long plain barrel with a small thread cap
  cut(b,'metal',K.dark,[[-.1,.058],[.2,.058],[.212,.066],[.212,.082],[.2,.092],[-.085,.092],[-.1,.082]],.036,.01);box(b,'metal',K.black,-.0158,.08,.05,.0075,.018,.09);
  tube(b,br,.21,.3,.0165,.074,.0128);tube(b,br,.3,.9,.0122,.074,.0106);tube(b,K.dark,.895,.945,.0155,.074);for(const z of[.906,.922])tube(b,br,z,z+.006,.0165,.074);tube(b,K.black,.944,.9485,.0075,.074);
  // weathered scope with a wide objective and three turrets
  tube(b,sc,-.02,.2,.0175,y);tube(b,sc,.2,.235,.0175,y,.0285);tube(b,sc,.235,.31,.0285,y);tube(b,sc2,.306,.318,.03,y);tube(b,sc,-.06,-.02,.023,y,.0175);tube(b,sc,-.115,-.06,.023,y);tube(b,sc2,-.122,-.11,.0245,y);
  b.rod('glass','#7cc8ff',[0,y,.318],[0,y,.3215],.026,.026,14);b.rod('glass','#274a66',[0,y,-.121],[0,y,-.1235],.019,.019,14);box(b,'metal',sc,0,y,.085,.042,.042,.045,.008);b.rod('metal',sc2,[0,y+.018,.085],[0,y+.046,.085],.0135,.0125,12);for(const e of[-1,1])b.rod('metal',sc2,[e*.018,y,.085],[e*.042,y,.085],.0125,.0115,12);tube(b,K.A,.135,.146,.0184,y);
  cut(b,'metal',sc2,[[-.03,.09],[.15,.09],[.15,.102],[-.03,.102]],.024,.002);for(const z of[.012,.145])cut(b,'metal',sc,[[z-.012,.1],[z+.012,.1],[z+.012,.156],[z-.012,.156]],.038,.008);
  // bolt with a swept handle, kept apart so it can turn and slide
  tube(a,K.bright,-.13,.11,.0102,.074);tube(a,K.dark,-.145,-.125,.0128,.074,.0115);a.rod('metal',K.bright,[-.008,.074,-.03],[-.044,.058,-.036],.0062,.0052,8);a.rod('metal',K.bright,[-.044,.058,-.036],[-.064,.034,-.042],.0052,.006,8);a.ball('metal',K.dark,-.068,.0285,-.043,.0118,.0118,.0118,{rows:7,seg:10});
  // short box magazine
  cut(m,'metal',K.dark,[[.078,.014],[.17,.014],[.172,-.056],[.084,-.06]],.032,.005);cut(m,'matte',K.black,[[.08,-.056],[.175,-.052],[.176,-.066],[.082,-.07]],.036,.004);
  return{body:b,mag:m,act:a,travel:.088,pivot:.074,muzzle:.95,fore:[0,0,.3],sight:.137}}};
{const old=Models.weapon;Models.weapon=function(id,accent){return!Guns[id]||id==='kit'?old.call(this,id,accent):Guns[id](accent)}}
View.BORE={pistol:.07,smg:.07,rifle:.058,shotgun:.077,sniper:.07,launcher:.085};
// ---------------------------------------------------------------- hands
// A hand is modelled closed around an upright rod: x points from the rod to the palm, y is the way the fingers set off, z runs along the rod with the index finger on top.
// Then it is turned into place: c = middle of the rod, up = along it, palm = the side the palm is on, r = how thick the thing is.
const Grip={
 V:{dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],norm:a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l)}},
 basis(o){const V=this.V,z=V.norm(o.up),k=V.dot(o.palm,z),x=V.norm(o.palm.map((v,i)=>v-z[i]*k)),c=[z[1]*x[2]-z[2]*x[1],z[2]*x[0]-z[0]*x[2],z[0]*x[1]-z[1]*x[0]],y=V.dot(c,o.go)<0?c.map(v=>-v):c;return{x,y,z,flip:V.dot(c,y)<0}},
 at:(B,c,p)=>[0,1,2].map(i=>c[i]+B.x[i]*p[0]+B.y[i]*p[1]+B.z[i]*p[2]),
 // One gloved hand, modelled as if closed round a bar of radius r that runs along z, with the back of the hand facing +x.
 // Palm, knuckles and the ball of the thumb are a single skin; each finger is one tapered shape from inside the palm to its tip.
 shape(o,look){const g=new Geo(),r=o.r,glove=look.glove,deep=shade(glove,.8),pad=look.pad,lean=Geo.lo||Geo.mid,F=.0097,m='matte',tip=look.tip||shade(look.pad,1.25),fall=(v,w)=>Math.exp(-v*v/(w*w)),mix=(a,b,t)=>a.map((v,q)=>v+(b[q]-v)*t),on=(a,k,z)=>[Math.cos(a)*k,Math.sin(a)*k,z];
  const D=[.0015,.0055,.002,-.0075],Z=i=>(1.5-i)*.0202,Y=i=>D[i]+Z(i)*(o.shear||0), // middle knuckle furthest out, little finger furthest back
   slant=(y,z)=>y+(o.shear?z*o.shear*clamp((y+.045)/.07,0,1):0); // the palm slants with the fingers, so every knuckle sits on it
  // half thickness, half width and centre at each height from the wrist to the knuckles
  const rows=g.smoothRings([[-.064,.0205,.0245,.0236],[-.05,.02,.027,.0226],[-.03,.0196,.0332,.0207],[-.006,.0192,.0388,.0203],[.008,.0182,.0405,.0198],[.018,.0152,.0405,.0192],[.0265,.0112,.0392,.0182],[.0325,.0065,.0365,.0172],[.0345,.001,.032,.0168]],lean?1:2);
  const lump=(y,z)=>{let v=0;for(let i=0;i<4;i++)v+=.0026*fall(z-Z(i)*.92,.0068)*fall(y-.013-D[i]*.7,.016);return v+.0012*fall(z,.03)*fall(y+.006,.03)};
  {const C=lean?12:28;g.sheet(m,glove,rows.length,C,(j,i)=>{const[y,a,b,ox]=rows[j],t=-i/C*Math.PI*2,c=Math.cos(t),s=Math.sin(t),q=2/2.2,px=Math.sign(c)*Math.pow(Math.abs(c),q),pz=Math.sign(s)*Math.pow(Math.abs(s),q);let x=r+ox+px*a,z=pz*b;
    if(c>0)x+=lump(y,z)*c;const inner=clamp(.55-c,0,1);const ball=fall(y+.026,.021)*fall(z-.031,.019)*inner,heel=fall(y+.028,.023)*fall(z+.024,.016)*inner;x-=ball*.0085+heel*.0035;z+=ball*.0075-heel*.002;return[x,slant(y,z),z]},{wrap:true});
   const e=rows[0];g.sheet(m,deep,2,C,(j,i)=>{const t=-i/C*Math.PI*2;return[r+e[3]+Math.cos(t)*e[1]*j,e[0],Math.sin(t)*e[2]*j]},{wrap:true})}
  // What is sewn on to the back follows its shape.
  const back=(y,z)=>{let k=0;while(k<rows.length-2&&rows[k+1][0]<y)k++;const a=rows[k],b=rows[k+1],t=clamp((y-a[0])/(b[0]-a[0]),0,1),q=mix(a,b,t);return r+q[3]+q[1]*Math.pow(Math.max(0,1-Math.pow(Math.abs(z)/q[2],2.2)),1/2.2)+lump(y,z)},
   sewn=(col,y0,y1,w0,w1,h,R,C)=>g.sheet(m,col,R,C,(j,i)=>{const v=j/(R-1)*2-1,u=1-i/(C-1)*2,k=1-Math.pow(Math.max(Math.abs(u),Math.abs(v)),6),t=(v+1)/2,z=u*(w0+(w1-w0)*t)*(1-.08*v*v),y=y0+(y1-y0)*t;return[back(y,z)+(k>0?h*Math.sqrt(k):-.0012),slant(y,z),z]});
  if(!lean||Geo.mid)sewn(shade(glove,1.2),-.043,.0005,.0165,.0258,.0021,lean?4:8,lean?5:11);
  // cuff and strap
  g.loft(m,pad,[[-.0675,.0215,.0255,r+.0238],[-.0665,.0262,.0305,r+.0238],[-.062,.0274,.0318,r+.0236],[-.053,.0268,.0318,r+.0229],[-.0485,.0252,.0308,r+.0226],[-.0475,.021,.0275,r+.0224]],{seg:lean?14:24,sq:2.4});g.cbox(m,look.accent||shade(glove,1.32),r+.0508,-.0575,.003,.0045,.0095,.028,{c:.0017});
  // a finger: path from inside the palm to the last joint, half widths along it, and where the finger tip panel starts
  const digit=(path,rad,from,out)=>{const n=path.length,a=path[n-2],b=path[n-1],l=Math.hypot(...b.map((v,q)=>v-a[q]))||1,d=b.map((v,q)=>(v-a[q])/l),R=rad[n-1];for(const[s,k]of lean?[[.75,.6]]:[[.38,.93],[.7,.72],[.92,.4],[1,.06]]){path.push(b.map((v,q)=>v+d[q]*R*s));rad.push(R*k)}
   g.tube(m,glove,path,rad.map(v=>[v,v*.95]),{seg:lean?8:12,out:out||((i,p)=>[p[0],p[1],0]),tone:(t,i)=>i>=from?tip:1})};
  const reach=[.094,.104,.099,.082],start=.66,J=[.42,.74];for(let i=0;i<4;i++){const z=Z(i),dy=Y(i),thick=F*(i===3?.88:i===1?1.03:1),k=r+thick+.0008,span=Math.min(2.75,reach[i]/(k+.004)),
    at=t=>{const a=start+span*t,joint=.0017*(fall(t-J[0],.1)+fall(t-J[1],.08)),d=k+joint+.0155*Math.pow(Math.max(0,1-t/.52),1.15);return[Math.cos(a)*d,Math.sin(a)*d+dy,z*(1-.13*t)+(o.slant||0)*t]},wide=t=>thick*(1.16-.36*t+.1*fall(t,.1)+.075*fall(t-J[0],.07)+.06*fall(t-J[1],.055)),root=[r+.0225,-.004+dy,z*.88];
   // a moulded guard over each knuckle
   if(!lean)g.tube(m,shade(glove,.86),[-.34,-.3,-.16,.0,.12,.16].map(q=>{const a=start+q,d=r+.0265+thick*.6-(q<-.2?.0012:0);return[Math.cos(a)*d,Math.sin(a)*d+dy,z*(q<0?.97:1)]}),[[.003,.0008],[.0068,.004],[.0088,.0056],[.0088,.0056],[.0066,.004],[.003,.0008]],{seg:12,sq:2.5,out:(j,p)=>[p[0],p[1]-dy,0]});
   if(i===0&&o.trigger){// the trigger finger bends at its real joints: how far it bows out depends on how close the trigger is
    const T=o.trigger,A=at(0),gap=Math.hypot(...T.map((v,q)=>v-A[q])),bow=Math.min(.013,Math.sqrt(Math.max(0,.0445*.0445-gap*gap/4))),off=k=>[.6*k*bow,0,.8*k*bow],pip=mix(A,T,.47).map((v,q)=>v+off(1)[q]),dip=mix(A,T,.79).map((v,q)=>v+off(.62)[q]),P=[root,A,mix(A,pip,.5),pip,mix(pip,dip,.5),dip,T],path=Geo.curve(P,lean?1:2),N=path.length;
    digit(path,path.map((_,j)=>{const t=j/(N-1)*6;return thick*(t<1?1.16+.06*t:1.16-.062*(t-1)+.07*fall(t-3,.5)+.05*fall(t-5,.45))}),Math.round((N-1)*4.5/6));continue}
   const steps=lean?[0,.42,.74,1]:[0,.1,.2,.3,.37,.42,.48,.58,.67,.735,.755,.84,.92,1];digit([root,...steps.map(at)],[thick*1.16,...steps.map(t=>wide(t)*(t>.75&&t<.8?1.045:1))],steps.findIndex(t=>t>.74)+1);
   if(!lean){const q=[.15,.17,.24,.31,.33];g.tube(m,pad,q.map(t=>{const p=at(t),a=Math.atan2(p[1]-dy,p[0]),h=wide(t)*.77;return[p[0]+Math.cos(a)*h,p[1]+Math.sin(a)*h,p[2]]}),[[.003,.0008],[.0062,.0033],[.0068,.0038],[.006,.0033],[.003,.0008]],{seg:10,sq:2.8,out:(j,p)=>[p[0],p[1]-dy,0]})}}
  // thumb: round the other way, or resting forward along the frame
  const t0=[r+.013,-.024,.034],t=o.thumb==='forward'?[[r*.55+.012,.004,.052],[r*.4+.0105,.036,.058],[r*.3+.01,.062,.057]]:Array.isArray(o.thumb)?o.thumb.map(p=>this.finger(o,p)) /* given on the gun itself, so it lies along it */:o.thumb==='up'?[[r+.004,-.03,.056],[r*.75,-.026,.082],[r*.5,-.018,.1]]:[-.95,-1.62,-2.2].map((t,q)=>on(t*Math.min(1,.036/(r+.012))-(r>.036?.12:0),r+[.0145,.0128,.0118][q],[.046,.046,.04][q]));
  {const P=Geo.curve([[r+.019,-.048,.017],t0,...t],lean?1:4),n=P.length-1;digit(P,P.map((_,i)=>{const u=i/n*4;return u<1?.0135+.0032*u:u<2?.0167-.0036*(u-1):.0131-.0021*(u-2)+.0009*fall(u-3,.35)-.0003*(u>3?u-3:0)}),Math.ceil(n*.8),(i,p)=>[p[0],p[1],p[2]-.02])}
  // turn it into place
  const B=this.basis(o);for(const q of Object.values(g.g)){for(let i=0;i<q.p.length;i+=3){const p=this.at(B,o.c,[q.p[i],q.p[i+1],q.p[i+2]]),n=this.at(B,[0,0,0],[q.n[i],q.n[i+1],q.n[i+2]]);for(let j=0;j<3;j++){q.p[i+j]=p[j];q.n[i+j]=n[j]}}if(B.flip)for(let i=0;i<q.p.length;i+=9)for(const k of['p','n','c'])for(let j=0;j<3;j++){const t=q[k][i+3+j];q[k][i+3+j]=q[k][i+6+j];q[k][i+6+j]=t}}return g},
 wrist(o,turn=0){const w=this.at(this.basis(o),o.c,[o.r+.024,-.062,0]);if(!turn)return w;const c=Math.cos(turn),s=Math.sin(turn);return[w[0]*c-w[1]*s,w[0]*s+w[1]*c,w[2]]},
 // A hand on a round handle can turn about it. Find the turn that lines the back of the hand up with the forearm, so the wrist stays straight:
 // arm is the way from the wrist to the elbow, rot the way the handle points. As modelled, the wrist hangs straight down from the handle.
 follow(arm,rot){const X=Rig.at([0,0,0],rot,[1,0,0]),Y=Rig.at([0,0,0],rot,[0,1,0]),V=this.V;return Math.atan2(V.dot(arm,X),-V.dot(arm,Y))},
 // where each hand goes on each weapon
 under:(y,z,r,a=.52)=>({up:[Math.sin(a),0,Math.cos(a)],palm:[.1,-1,0],go:[-1,0,.5],r:r*1.05,c:[0,y,z],slant:.004,shear:Math.tan(a)*.62,thumb:[[r+.017,y-r*.45,z+.024],[r+.0135,y+r*.42,z+.036],[r*.86+.006,y+r*1.12,z+.045]]}),
 side:(c,r,up=[0,1,0],o={})=>({up,palm:[1,0,-.12],go:[0,0,1],r,c,...o}),
 // The firing hand on a pistol grip: how low and far back it sits, how far the grip rakes back, how thick it is,
 // and which way the palm faces (the wrist turns with it). t is where the index finger finds the trigger.
 grip(y,z,rake,r,palm=[-.94,0,-.34],o={}){const g={up:[0,Math.cos(rake),Math.sin(rake)],palm,go:[0,0,1],r,c:[0,y,z],...o};return{...g,trigger:this.finger(g,o.t||[-.002,-.012,.05])}},
 // one entry per gun, fitted to its own model: R fires, L supports
 HOLDS:{
  // pistols: both hands round the grip, thumbs forward
  pistol:G=>({R:G.grip(-.038,-.02,.27,.0175,[-.78,0,-.62],{thumb:'forward',t:[-.002,-.004,.048]}),L:{up:[-.2,.93,.3],palm:[.95,-.2,-.12],go:[0,-.1,1],r:.031,c:[.006,-.07,-.006],thumb:'forward'}}),
  deagle:G=>({R:G.grip(-.047,-.024,.2,.0198,[-.7,0,-.71],{thumb:'forward',t:[-.002,-.006,.05]}),L:{up:[-.28,.9,.33],palm:[.93,-.26,-.14],go:[0,-.1,1],r:.0315,c:[.006,-.078,-.014],thumb:'forward'}}),
  // submachine guns: tucked in close, high on the grip, support hand not far ahead
  smg:G=>({R:G.grip(-.045,-.019,.24,.0182,[-.88,0,-.47]),L:G.under(.056,.214,.0285,.66)}),
  uzi:G=>({R:G.grip(-.056,-.023,.19,.019,[-.97,0,-.24]),L:G.under(.052,.168,.029,.34)}),
  // rifles: firm on the grip, support hand out along the handguard
  rifle:G=>({R:G.grip(-.052,-.026,.3,.02),L:G.under(.043,.312,.0295,.52)}),
  m4:G=>({R:G.grip(-.047,-.022,.29,.0193,[-.87,0,-.49]),L:G.under(.047,.342,.029,.26)}),
  fal:G=>({R:G.grip(-.056,-.029,.32,.0198,[-.96,0,-.28]),L:G.under(.046,.272,.03,.6)}),
  svd:G=>({R:G.grip(-.054,-.024,.36,.019,[-.89,0,-.46],{t:[-.002,-.018,.052]}),L:G.under(.047,.252,.031,.72)}),
  lmg:G=>({R:G.grip(-.056,-.029,.32,.02,[-.95,0,-.31]),L:G.under(.046,.262,.031,.3)}),
  minigun:G=>({R:G.grip(-.05,-.026,.3,.019),L:G.under(.042,.33,.033,.62)}),
  // shotguns and the lever carbine: a raked wooden wrist, hands wide apart
  shotgun:G=>({R:G.grip(-.047,-.044,.66,.0205,[-.93,0,-.37]),L:G.under(.037,.368,.032,.5)}),
  autoshotgun:G=>({R:G.grip(-.049,-.046,.64,.0211,[-.9,0,-.44]),L:G.under(.037,.322,.032,.4)}),
  doublebarrel:G=>({R:G.grip(-.05,-.047,.62,.0215,[-.96,0,-.28]),L:G.under(.04,.3,.035,.42)}),
  leveraction:G=>({R:G.grip(-.048,-.041,.56,.0198,[-.88,0,-.47]),L:G.under(.041,.284,.03,.58)}),
  m79:G=>({R:G.grip(-.052,-.048,.58,.0215,[-.92,0,-.39]),L:G.under(.036,.214,.037,.28)}),
  // sniper rifles: a relaxed, deep hand with the thumb over the top, support hand flat under the fore-end
  sniper:G=>({R:G.grip(-.058,-.024,.22,.023,[-.82,0,-.57],{thumb:'up',t:[-.002,-.02,.052]}),L:G.under(.026,.262,.0295,.16)}),
  heavysniper:G=>({R:G.grip(-.061,-.027,.26,.0227,[-.85,0,-.53],{thumb:'up',t:[-.002,-.02,.052]}),L:G.under(.07,.305,.033,.14)}),
  railgun:G=>({R:G.grip(-.058,-.024,.24,.0215,[-.86,0,-.5],{thumb:'up',t:[-.002,-.02,.052]}),L:G.under(.022,.286,.03,.42)}),
  launcher:G=>({R:G.grip(-.05,-.023,.1,.021,[-.94,0,-.34]),L:G.side([0,-.02,.203],.0245)}),
  // the tool: both hands round one handle, free to turn about it
  pickaxe:()=>({R:{up:[0,-.2,.98],palm:[1,0,0],go:[0,1,.2],r:.027,c:[0,0,-.035],roll:true},L:{up:[0,-.2,.98],palm:[-1,0,0],go:[0,1,.2],r:.025,c:[0,0,.2],roll:true}}),
  grenade:G=>({R:{up:[0,1,0],palm:[-1,0,-.25],go:[0,0,1],r:.057,c:[0,-.004,.02]},L:G.side([0,0,.02],.058)}),
  bandage:()=>({R:{up:[-1,0,0],palm:[0,-1,-.3],go:[0,0,1],r:.055,c:[-.03,0,.02]},L:{up:[1,0,0],palm:[0,-1,-.3],go:[0,0,1],r:.055,c:[.04,0,.02]}})},
 // what is left: medicine and flasks, held from below on each side
 flask(id){const r={medkit:.05,mini:.045,big:.066}[id]||.05,med=id==='medkit';return{R:{up:[0,1,0],palm:[-1,-.1,-.25],go:[0,0,1],r,c:[med?-.075:0,-.02,.02]},L:this.side([med?.075:0,-.02,.02],r)}},
 cache:{},
 hold(id){const make=this.HOLDS[id]||this.HOLDS[kin(id)];return this.cache[id]||(this.cache[id]=make?make(this):this.flask(id))},
 // a loose fist, for a hand on its way somewhere
 FIST:{up:[.1,.94,.3],palm:[.92,-.1,-.36],go:[0,0,1],r:.0125,c:[0,0,0]},
 // The turn that lines hand b up with hand a, so one can grow into the other instead of jumping.
 turn(a,b){const m=o=>{const B=this.basis(o);return new THREE.Matrix4().makeBasis(...[B.x,B.y,B.z].map(v=>new THREE.Vector3(...v)))};return new THREE.Quaternion().setFromRotationMatrix(m(a).multiply(m(b).transpose()))},
 // round the knob of a bolt
 KNOB:{up:[.35,.75,.55],palm:[-.92,-.1,-.38],go:[0,0,1],r:.0135,c:[0,0,0]},
 // the trigger, in the hand's own space
 finger(o,p){const B=this.basis(o),d=p.map((v,i)=>v-o.c[i]),V=this.V;return[V.dot(d,B.x),V.dot(d,B.y),V.dot(d,B.z)]},
 sleeve(look,left){const g=new Geo(),{color,trim,skin,pad}=look;// from the wrist down to the elbow, along -y
  g.loft('matte',shade(look.glove,.85),[[-.075,.0335,.0315],[-.034,.0308,.0288],[-.012,.0288,.0262],[.012,.0262,.0235]],{seg:22});g.loft('cloth',trim,[[-.074,.0395,.037],[-.07,.0415,.039],[-.052,.041,.0385],[-.048,.0385,.036]],{seg:22});
  g.loft('cloth',color,[[-.56,.066,.066],[-.42,.0625,.061],[-.3,.0585,.0565],[-.2,.053,.051],[-.12,.0465,.0445],[-.066,.0405,.038]],{seg:22,sub:3,folds:[.055,58,left?1:3]});if(look.accent)g.loft('cloth',look.accent,[[-.175,.0525,.0505],[-.15,.0505,.0485]],{seg:22,cap:false});g.rbox('matte',shade(color,1.16),left?.03:-.03,-.24,.044,.05,.075,.012,.005);
  if(left){g.loft('matte','#14161a',[[-.03,.0325,.0305],[-.014,.0318,.0298]],{seg:22,sq:2.4});g.rbox('metal','#3a4048',.0,-.022,.0345,.031,.031,.011,.005);g.rbox('glass','#6fe0c8',0,-.022,.0405,.023,.023,.003,.002)}return g}};
// ---------------------------------------------------------------- the first person view model
{const POS={pistol:[-.055,-.108,.45],smg:[-.13,-.15,.4],rifle:[-.13,-.155,.385],shotgun:[-.13,-.155,.395],sniper:[-.125,-.17,.4],launcher:[-.17,-.185,.5]},AIM={pistol:.42,smg:.33,rifle:.33,shotgun:.36,sniper:.34,launcher:.44};
 // Closer to the eye and lower, so the stock passes under the view instead of filling it.
 const view=Rig.view;Rig.view=function(s){const P=view.call(this,s);if(!POS[s.id])return P;const a=ease(s.aim),run=ease(s.sprint)*(1-a)*(s.reloadW?1-s.reloadW:1),q=POS[s.id],base=s.id==='pistol'?[-.14,-.14,.52]:s.id==='launcher'?[-.26,-.2,.62]:[-.15,-.155,.6],k=(1-a)*(1-run),lift=s.reloadW?ease(s.reloadW)*(1-phaseOf(s.reload,.84,1)):0,d=[0,1,2].map(i=>(q[i]-base[i])*k);d[2]+=(AIM[s.id]-.5)*a;if(s.cycle>0&&s.id==='sniper'){const o=P.rightOn;d[0]+=.045*o;d[1]+=.035*o;d[2]+=.2*o}d[1]+=lift*.03;d[2]+=lift*.17;
  const g=P.gun.pos,push=v=>[v[0]+d[0],v[1]+d[1],v[2]+d[2]];P.gun.pos=push(g);for(const n of['left','right','restL','restR'])P[n]=push(P[n]);return P};
 const lookOf=View.lookOf=l=>{const o=OUTFITS[l.outfit]||{},glove=o.glove||'#33373d';return{color:l.color,trim:shade(l.color,.66),skin:l.skin,glove:o.glove||'#5a5d50',pad:o.pad||shade(o.glove||'#4a4c42',.74),accent:o.accent}};
 View.viewModel=function(look){const key=JSON.stringify(look)+this.quality().shadow+Geo.lo;if(this.vm&&this.vm.key===key)return this.vm;const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(56,16/9,.02,8),root=new THREE.Group();root.rotation.y=Math.PI;scene.add(root);
  const hemi=new THREE.HemisphereLight(0xdfeeff,0x55503f,.8),sun=new THREE.DirectionalLight(0xfff1d6,.9);sun.position.set(-.6,1,.5);scene.add(hemi,sun);const group=()=>{const g=new THREE.Group();root.add(g);return g},hand=group(),L=lookOf(look),tag=JSON.stringify(L)+Geo.lo;
  const arms=[true,false].map(left=>{const o=group(),sleeve=group();this.meshes(this.shapes('sl'+left+tag,()=>Kit.level(false,()=>Grip.sleeve(L,left))),sleeve,false);return{hold:o,sleeve,shown:null,meshes:{}}});const flash=this.part('ball',this.glow(0xffd27a),0,0,0,.035,.035,.08,hand);flash.castShadow=flash.receiveShadow=false;
  return this.vm={key,scene,cam,root,arms,hand,flash,hemi,sun,L,tag,gun:null,gunKey:'',seen:false,yaw:0,pitch:0,swayX:0,swayY:0}};
 // From a hand towards its elbow, for tools that are not aimed: the shoulder sits below and beside the eyes, and the elbow hangs a little.
 // The elbow also swings out of the way when the handle would otherwise fold the wrist.
 View.toElbow=(left,w,rot)=>{const N=Grip.V.norm,d=N([(left?.24:-.06)-w[0],(left?-.52:-.4)-w[1],-.08-w[2]]),h=Rig.at([0,0,0],rot,[0,0,1]),k=Grip.V.dot(d,h)*(left?.2:.4);return N(d.map((v,i)=>v-h[i]*k))};
 Object.assign(View,{easeQ:new THREE.Quaternion(),noQ:new THREE.Quaternion(),easeV:new THREE.Vector3()});
 View.firstPerson=function(v,a,dt,aspect){const m=this.viewModel(v.look),n=v.anim,item=n.item?n.item.id:'pickaxe';if(m.gunKey!==v.key){m.gunKey=v.key;if(m.gun)m.hand.remove(m.gun);m.gun=n.item?this.gun(v.model,n.item.r,false):null;if(m.gun)m.hand.add(m.gun)}
  const turn=m.seen?Math.atan2(Math.sin(G.yaw-m.yaw),Math.cos(G.yaw-m.yaw)):0,tip=m.seen?G.pitch-m.pitch:0,rate=turn/Math.max(dt,.001),up=tip/Math.max(dt,.001);m.yaw=G.yaw;m.pitch=G.pitch;m.seen=true;
  const s=Anim.state(n,a,v.gun?.userData);s.turnX=rate;s.turnY=up;const P=Rig.view(s),pos=P.gun.pos,rot=P.gun.rot,H=Grip.hold(item);
  m.hand.position.set(...pos);m.hand.rotation.set(...rot);if(m.gun)this.moveMag(m.gun,P);
  const two=!!P.two||s.reloadW>0,knob=P.rightOn>.03&&kin(item)!=='smg'?ease(clamp((P.rightOn-.03)/.8,0,1))||.001:0;
  // Away from its place on the gun the left hand closes into a loose fist. It leaves and comes back smoothly, so only the fingers change.
  const off=Math.hypot(...[0,1,2].map(q=>P.left[q]-P.restL[q])),style=handling(n.item?.id).reload,fist=s.reloadW>0&&(style==='mag'||style==='shell')&&off>.004?ease(clamp((off-.004)/.12,0,1))||.001:0;
  m.arms.forEach((arm,i)=>{const left=i===0,on=!left||two,h=left?fist?Grip.FIST:H.L:knob?Grip.KNOB:H.R,key=left&&fist?'fist':(left?'L':knob?'knob':'R')+item;arm.hold.visible=arm.sleeve.visible=arm.upper.visible=on;if(!on)return;
   if(arm.shown!==key){if(arm.shown&&arm.meshes[arm.shown])arm.meshes[arm.shown].visible=false;if(!arm.meshes[key])arm.meshes[key]=this.meshes(Fast.hand(key,h,m.L,true),arm.hold,false);arm.meshes[key].visible=true;arm.shown=key}
   // The hand rides on the gun; whatever the animation asks for on top of that (reloading, pumping, working the bolt) is added as a shift.
   // A hand letting go (free, 0 to 1) starts out turned exactly as it was on the gun and eases into its own shape, so nothing jumps.
   const turn=h.roll?Grip.follow(this.toElbow(left,Rig.at(pos,rot,h.c),rot),rot):0;arm.meshes[key].rotation.z=turn;const want=left?P.left:P.right,rest=left?P.restL:P.restR,free=left?fist:knob,shift=[0,1,2].map(q=>want[q]-rest[q]);
   arm.hold.rotation.set(...rot);let w;
   if(free){const own=left?H.L:H.R,B=Grip.basis(own),home=Rig.at(pos,rot,[0,1,2].map(q=>own.c[q]+B.x[q]*(own.r-h.r))),at=[0,1,2].map(q=>home[q]+shift[q]+(want[q]-home[q]-shift[q])*free),q=own.free||(own.free=Grip.turn(own,h));
    arm.hold.position.set(...at);arm.hold.quaternion.multiply(this.easeQ.copy(q).slerp(this.noQ,free));w=this.easeV.set(...Grip.wrist(h)).applyQuaternion(arm.hold.quaternion).toArray().map((v,q)=>v+at[q])}
   else{arm.hold.position.set(pos[0]+shift[0],pos[1]+shift[1],pos[2]+shift[2]);w=Rig.at(pos,rot,Grip.wrist(h,turn)).map((v,q)=>v+shift[q])}
   Body.arm(this,arm,left,w)});
  m.flash.visible=(a.flash>0||n.shotAt===n.t)&&!!m.gun&&!WEAPONS[n.item?.id]?.quiet;if(m.gun)m.flash.position.set(0,m.gun.userData.bore,m.gun.userData.muzzle+.04);m.hemi.intensity=Math.max(.66,this.hemi.intensity);m.sun.intensity=Math.max(.5,this.sun.intensity*.85);m.sun.color.copy(this.sun.color);if(m.cam.aspect!==aspect){m.cam.aspect=aspect;m.cam.updateProjectionMatrix()}return m}}
