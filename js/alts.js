'use strict';
// A second gun for every class. Each shares its cousin's grips and reload, but shoots, sounds and looks different.
Object.assign(WEAPONS,{
 deagle:{n:'Deagle',kin:'pistol',cls:'pistol',ammo:'medium',dmg:50,rate:.38,mag:7,reload:1.7,spread:.009,bloom:.022,range:95,falloff:[12,75],head:2.1,len:.45,recoil:[[.062,.008],[.066,-.01]],snd:[1500,.22,.5]},
 uzi:{n:'Uzi',kin:'smg',cls:'smg',ammo:'light',dmg:12,rate:.055,auto:true,mag:40,reload:1.9,spread:.038,bloom:.005,range:50,falloff:[6,32],head:1.5,len:.5,move:.35,recoil:[[.009,.012],[.01,-.013],[.008,.01],[.009,-.009]],snd:[3000,.08,.26]},
 fal:{n:'FAL',kin:'rifle',cls:'rifle',ammo:'medium',dmg:46,rate:.24,mag:20,reload:2.5,spread:.005,bloom:.016,range:170,falloff:[28,150],head:1.8,len:1.1,recoil:[[.03,.004],[.032,-.006],[.03,.007]],snd:[1600,.22,.46]},
 doublebarrel:{n:'Double barrel',kin:'shotgun',cls:'shotgun',brk:true,ammo:'shells',dmg:13,pellets:12,rate:.28,mag:2,reload:.85,perShell:true,spread:.054,bloom:0,range:30,falloff:[6,22],head:1.4,len:.9,recoil:[[.1,.012],[.1,-.014]],snd:[800,.4,.6]},
 svd:{n:'SVD',kin:'rifle',cls:'sniper',ammo:'heavy',dmg:52,rate:.42,mag:10,reload:2.7,spread:.04,adsSpread:.0012,bloom:.006,range:300,falloff:[45,230],head:2.2,len:1.3,scope:true,recoil:[[.045,.006],[.047,-.007]],snd:[1100,.4,.5]},
 m79:{n:'Grenade launcher',kin:'shotgun',cls:'launcher',brk:true,lob:true,ammo:'rockets',dmg:78,splash:5,speed:36,rate:.6,mag:1,reload:2.1,perShell:true,spread:.01,bloom:0,range:140,head:1,len:.8,recoil:[[.06,.01]],snd:[420,.25,.5]}});
const ALTS={pistol:'deagle',smg:'uzi',rifle:'fal',shotgun:'doublebarrel',sniper:'svd',launcher:'m79'};
const classOf=id=>WEAPONS[id]?.cls||kin(id);
// Damage fades with distance: full up to the first number, then steadily down to 30% at the second. Only the two bolt snipers keep all of it.
for(const[id,f]of Object.entries({pistol:[10,58],smg:[8,42],rifle:[20,120],shotgun:[4,24],m4:[24,130],sniper:[1e4,2e4],heavysniper:[1e4,2e4]}))WEAPONS[id].falloff=f;
const fadeOf=(w,d)=>w.falloff?1-.7*clamp((d-w.falloff[0])/(w.falloff[1]-w.falloff[0]),0,1):1;
for(const id of Object.values(ALTS)){const k=WEAPONS[id].kin;for(const t of['grab','knob','travel'])if(ACTION[t][k])ACTION[t][id]=ACTION[t][k]}
// the Uzi kept its shape, so it keeps the old hand positions; the Deagle's grip is its own
Object.assign(ACTION.grab,{uzi:[0,-.12,.132],deagle:[0,-.118,-.012]});ACTION.knob.uzi=[.038,.114,.27];
ACTION.grab.uzi=[0,-.15,-.058];ACTION.knob.uzi=[.05,.098,.175];ACTION.port={doublebarrel:[.07,.045,.09],m79:[.075,.045,.09]};
Object.assign(HANDLING,{deagle:{...HANDLING.pistol,draw:.24,ads:.15,z:.085,up:.5,settle:10,sway:.85},uzi:{...HANDLING.smg,draw:.17,ads:.11,z:.035,up:.06,settle:24},fal:{...HANDLING.rifle,draw:.3,ads:.2,z:.1,up:.2,settle:11,sway:1.15},
 doublebarrel:{...HANDLING.shotgun,cycle:null,z:.16,up:.42,settle:7},svd:{...HANDLING.rifle,draw:.34,ads:.23,z:.11,up:.17,settle:9,sway:1.2},m79:{...HANDLING.shotgun,cycle:null,draw:.34,z:.13,up:.3,settle:7}});
Object.assign(View.BORE,{deagle:.06,uzi:.07,fal:.064,doublebarrel:.072,svd:.064,m79:.072});Object.assign(Foley.LOUD,{deagle:.82,uzi:.44,fal:.8,doublebarrel:.95,svd:.88,m79:.7});
Object.assign(Guns,{
 deagle(A){const K=this.kit(A),{b,m,a,cut,box,tube}=K,w='#eceef2',w2='#d6dae0',ink='#9aa0a8',k=K.black;
  // traced from a side photo: points are photo pixels, muzzle to the left
  const fine=!Geo.lo&&!Geo.mid,u=.00137,Z=x=>(352-x)*u,Y=y=>(161-y)*u,part=(g,col,pts,thick,bev=.003,x=0,surf='matte')=>cut(g,surf,col,pts.map(([x,y])=>[Z(x),Y(y)]),thick,bev,x);
  // tall fixed barrel with its ported muzzle, saw-tooth top rib and front sight
  part(b,w,[[162,97],[196,97],[196,103],[275,103],[288,99],[322,99],[322,138],[173,138],[164,122]],.03,.006);
  for(let i=0;i<8;i++){const x=193+i*11;part(b,w2,[[x,104],[x+2,98],[x+6,98],[x+9,104]],.015,.001)}
  part(b,w,[[164,97],[167,93],[173,93],[181,97]],.008,.001);part(b,k,[[167,93],[168,92],[172,92],[173,93]],.0045,.0003);
  for(const e of[-1,1]){for(let i=0;i<5;i++){const x=165+i*4.6;part(b,k,[[x,102],[x+2.4,102],[x+2.4,113],[x,113]],.0012,.0003,e*.0151)}
   part(b,w2,[[188,108],[275,108],[282,111],[284,116],[278,120],[188,120]],.002,.0007,e*.0157);if(fine)for(const q of[111,116])part(b,ink,[[192,q],[266,q],[266,q+1.2],[192,q+1.2]],.0006,.0002,e*.017);
   part(b,w2,[[197,125],[316,125],[318,136],[197,136]],.0016,.0006,e*.0155);for(let i=0;fine&&i<14;i++){const x=202+i*8;part(b,ink,[[x,129],[x+4,128],[x+6,132],[x+2,133]],.0005,.0002,e*.0166)}
   b.rod('metal',ink,[e*.0155,Y(114),Z(276)],[e*.0182,Y(114),Z(276)],.0046,.0042,10)}
  tube(b,k,Z(163),Z(161.85),.0068,Y(118));
  // frame: dust cover, squared trigger guard, hooked trigger, grip with its beavertail, and the hammer
  part(b,w2,[[190,134],[322,134],[330,145],[402,145],[402,151],[298,151],[281,141],[190,141]],.027,.002);
  part(b,w2,[[287,143],[299,148],[298,168],[302,171],[320,171],[334,167],[336,177],[296,178],[291,173],[291,152]],.02,.002);
  part(b,ink,[[326,148],[333,148],[334,160],[329,169],[321,172],[327,163],[328,155]],.008,.0015);
  part(b,w,[[322,146],[403,146],[404,140],[419,144],[416,151],[397,155],[388,166],[383,176],[390,187],[399,207],[400,222],[396,234],[341,234],[337,192],[332,173],[330,160]],.0275,.005);
  part(b,w2,[[399,113],[413,109],[409,120],[402,127]],.012,.0015);
  for(const e of[-1,1]){part(b,'#121316',[[339,157],[364,157],[365,148],[380,148],[383,173],[390,183],[400,205],[401,222],[397,231],[348,229],[343,205],[339,166]],.004,.0016,e*.0146);
   part(b,w,[[352,191],[356,186],[365,184],[372,188],[376,196],[375,206],[371,202],[370,209],[366,204],[363,208],[362,200],[359,196],[357,193],[353,195]],.001,.0002,e*.0171);b.rod('metal',k,[e*.0172,Y(190),Z(359)],[e*.0178,Y(190),Z(359)],.0012,.0012,6);
   box(b,'matte',K.A,e*.0139,Y(151.5),Z(352),.0008,.0022,.036)}
  part(b,w2,[[320,112],[354,112],[358,147],[320,137]],.022,.002);
  // slide: it kicks back, with the safety lever and rear sight
  part(a,w,[[287,99],[357,99],[363,105],[378,106],[390,110],[401,120],[403,145],[329,145],[319,112],[287,112]],.0325,.0055);
  for(const e of[-1,1]){part(a,w2,[[358,113],[388,115],[392,122],[389,131],[362,133],[358,128]],.0016,.0006,e*.0166);a.rod('metal',ink,[e*.0165,Y(122),Z(382)],[e*.0188,Y(122),Z(382)],.004,.0036,10);
   for(let i=0;fine&&i<7;i++)part(a,ink,[[323+i*4.6,105],[325+i*4.6,104],[327+i*4.6,115],[325+i*4.6,116]],.0005,.0002,e*.0165);
   box(a,'matte',k,e*.0062,(Y(92)+Y(98))/2,Z(381),.0045,Y(92)-Y(98),.011)}
  part(a,w,[[374,106],[377,98],[385,98],[389,109]],.02,.002);
  // the magazine, inside the grip until a reload
  part(m,K.steel,[[343,160],[370,160],[390,232],[347,232]],.019,.002,0,'metal');part(m,w2,[[336,227],[346,229],[386,235],[385,241],[343,240],[336,234]],.03,.003);for(let i=0;i<3;i++)box(m,'matte','#d9a441',-.0097,-.02-i*.024,-.022-i*.006,.001,.004,.005);
  return{body:b,mag:m,act:a,travel:.044,muzzle:.262,fore:[.012,-.05,0],sight:Y(92)}},
 uzi(A){const K=this.kit(A),{b,m,a,cut,box,tube}=K,g='#3f454c';K.guard(.022,.084,.02);
  cut(b,'matte',K.black,[[-.042,.03],[.026,.03],[.018,-.03],[-.004,-.128],[-.062,-.112],[-.046,-.03]],.036,.009);for(const e of[-1,1])for(let i=0;i<5;i++)box(b,'matte',K.dark,e*.0184,-.03-i*.017,-.016-i*.005,.0014,.006,.036);
  cut(b,'metal',g,[[-.14,.034],[.285,.034],[.285,.112],[.272,.12],[-.13,.12],[-.14,.11]],.05,.008);cut(b,'metal',K.dark,[[-.13,.028],[.13,.028],[.13,.036],[-.13,.036]],.04,.003);for(const e of[-1,1]){for(const q of[.052,.095])box(b,'metal','#565e67',e*.0255,q,.07,.003,.007,.38);box(b,'matte',K.A,e*.0262,.073,-.06,.0016,.008,.1);for(let i=0;i<3;i++)box(b,'metal',K.black,e*.0258,.073,.2+i*.026,.002,.02,.012)}
  cut(b,'matte',K.poly,[[.165,.036],[.18,.03],[.27,.03],[.28,.044],[.28,.082],[.165,.082]],.056,.01);box(b,'metal',K.black,-.0255,.082,.045,.003,.022,.06);box(a,'metal',K.bright,-.0252,.082,.04,.0035,.017,.055);
  tube(b,K.steel,.283,.3,.018,.07);tube(b,K.dark,.3,.345,.0105,.07);tube(b,K.black,.343,.347,.0066,.07);
  box(b,'metal',K.black,.0254,.098,.14,.002,.009,.11);a.rod('metal',K.dark,[.024,.098,.175],[.05,.098,.175],.0055,.0075,8);
  cut(b,'metal',K.dark,[[-.125,.118],[-.1,.118],[-.103,.127],[-.122,.127]],.03,.003);for(const e of[-1,1])cut(b,'metal',K.dark,[[-.12,.124],[-.104,.124],[-.107,.151],[-.117,.151]],.005,.001,e*.0115);for(const e of[-1,1])cut(b,'metal',K.dark,[[.242,.118],[.268,.118],[.262,.148],[.25,.148]],.004,.001,e*.012);box(b,'metal',K.black,0,.13,.255,.0034,.024,.004);box(b,'matte','#ffb04a',0,.141,.2525,.003,.003,.001);
  for(const e of[-1,1])b.rod('metal',K.dark,[e*.017,.05,-.138],[e*.017,.036,-.3],.0058,.0058,7);cut(b,'metal',K.dark,[[-.298,-.03],[-.312,-.026],[-.312,.076],[-.298,.08]],.044,.004);
  cut(m,'metal',K.dark,[[-.044,.02],[.002,.02],[-.046,-.226],[-.09,-.214]],.025,.003);for(const e of[-1,1])cut(m,'metal',K.steel,[[-.052,-.13],[-.04,-.133],[-.056,-.21],[-.068,-.207]],.002,.0006,e*.0128);cut(m,'metal',K.black,[[-.094,-.213],[-.042,-.227],[-.044,-.236],[-.097,-.222]],.029,.002);
  return{body:b,mag:m,act:a,travel:.055,muzzle:.348,fore:[0,.03,.225],sight:.142}},
 fal(A){const K=this.kit(A),{b,m,a,cut,box,tube}=K,g='#4b525a',p='#23272b';K.grip('matte',p);K.guard(.024,.088,.012);
  cut(b,'metal',g,[[-.11,.024],[.09,.014],[.19,.014],[.206,.03],[.206,.07],[-.11,.07]],.036,.004);cut(b,'metal','#555d66',[[-.115,.066],[.206,.066],[.206,.1],[.19,.11],[-.09,.11],[-.115,.096]],.034,.009);for(const e of[-1,1]){for(const[z,q]of[[-.085,.04],[.03,.034],[.19,.04]])b.rod('metal',K.bright,[e*.0165,q,z],[e*.0195,q,z],.0044,.0036,7);box(b,'matte',K.A,e*.0186,.052,.03,.0016,.006,.13)}
  box(b,'metal',K.black,-.0172,.086,.06,.003,.02,.085);box(a,'metal',K.bright,-.0176,.086,.055,.004,.014,.075);a.rod('metal',K.bright,[-.018,.084,.08],[-.044,.0845,.08],.005,.0066,7);
  cut(b,'matte',p,[[.206,.03],[.222,.02],[.412,.02],[.43,.034],[.43,.084],[.41,.098],[.206,.098]],.05,.013);for(let i=0;i<8;i++)for(const e of[-1,1])box(b,'matte','#111416',e*.0252,.06,.236+i*.023,.002,.045,.007);
  // folded carry handle, gas block, barrel and long flash hider
  b.rod('matte',p,[-.022,.118,.09],[-.022,.118,.2],.0085,.0085,8);for(const z of[.09,.2])b.rod('metal',K.dark,[0,.108,z],[-.022,.118,z],.004,.004,6);tube(b,K.dark,.42,.5,.0085,.092);cut(b,'metal',K.dark,[[.49,.05],[.525,.05],[.52,.102],[.495,.102]],.022,.004);tube(b,K.steel,.42,.66,.0102,.064,.0096);tube(b,K.dark,.64,.735,.0134,.064,.0122);for(const z of[.665,.69,.715])for(const e of[-1,1])box(b,'metal',K.black,e*.0125,.064,z,.003,.007,.014);tube(b,K.black,.733,.737,.0072,.064);
  for(const e of[-1,1])cut(b,'metal',K.dark,[[.5,.1],[.52,.1],[.516,.138],[.504,.138]],.003,.0008,e*.009);b.rod('metal',K.black,[0,.1,.51],[0,.131,.51],.0028,.0018,6);cut(b,'metal',K.dark,[[-.1,.105],[-.076,.105],[-.08,.128],[-.096,.128]],.022,.003);for(const e of[-1,1])box(b,'metal',K.dark,e*.0078,.132,-.088,.004,.012,.01);
  cut(b,'matte',p,[[-.108,.098],[-.108,.026],[-.16,.016],[-.37,-.05],[-.395,-.05],[-.395,.082],[-.2,.088]],.038,.012);cut(b,'matte',K.black,[[-.393,-.053],[-.412,-.048],[-.412,.08],[-.393,.086]],.041,.006);
  cut(m,'metal',K.dark,[[.106,.01],[.186,.01],[.2,-.135],[.122,-.145]],.029,.004);for(const e of[-1,1])for(let i=0;i<2;i++)cut(m,'metal',K.steel,[[.126+i*.03,-.02],[.137+i*.03,-.02],[.15+i*.03,-.12],[.139+i*.03,-.12]],.002,.0006,e*.0148);cut(m,'metal',K.black,[[.118,-.142],[.204,-.131],[.205,-.14],[.119,-.151]],.033,.002);
  return{body:b,mag:m,act:a,travel:.065,muzzle:.738,fore:[0,.018,.315],sight:.131}},
 doublebarrel(A){const K=this.kit(A),{b,m,a,cut,box,tube}=K,w='#4c2a17';K.grip('wood',w);K.guard(.02,.098,.012);
  cut(b,'metal','#aab0b6',[[-.09,.036],[-.06,.016],[.1,.012],[.122,.024],[.122,.046],[.07,.05],[.066,.096],[-.05,.096],[-.09,.08]],.05,.009);for(const e of[-1,1]){cut(b,'metal','#c9b06a',[[-.05,.034],[.05,.03],[.044,.074],[-.04,.074]],.002,.0006,e*.0256);box(b,'matte',K.A,e*.027,.055,0,.0016,.007,.05);b.rod('metal',K.dark,[e*.012,.09,-.05],[e*.013,.114,-.068],.0055,.0065,7)}b.rod('metal',K.bright,[-.027,.034,.105],[.027,.034,.105],.0075,.0075,9);
  cut(b,'wood',w,[[-.086,.084],[-.086,.028],[-.15,.01],[-.36,-.07],[-.395,-.072],[-.395,.044],[-.2,.066]],.041,.014);cut(b,'matte',K.black,[[-.393,-.075],[-.412,-.07],[-.412,.041],[-.393,.047]],.043,.006);
  // everything in front of the hinge tips down to load
  for(const e of[-1,1]){tube(a,'#515961',.068,.6,.0158,.072,.0138,'metal',e*.0152);tube(a,K.black,.597,.602,.0104,.072,.0104,'metal',e*.0152);tube(a,'#c9a24a',.064,.069,.0116,.072,.0116,'metal',e*.0152)}box(a,'metal',K.dark,0,.0855,.33,.008,.005,.52);a.ball('metal','#e8c35a',0,.0905,.585,.0042,.0042,.0042,{rows:4,seg:7});cut(a,'metal',K.steel,[[.57,.058],[.59,.058],[.59,.086],[.57,.086]],.05,.006);
  cut(a,'wood',w,[[.13,.03],[.15,.014],[.39,.012],[.42,.028],[.415,.058],[.13,.062]],.056,.013);for(const e of[-1,1])box(a,'wood',shade(w,.6),e*.0282,.034,.28,.002,.01,.16);
  return{body:b,mag:m,act:a,brk:[.034,.105],pivot:.034,travel:0,muzzle:.605,fore:[0,.012,.34],sight:.098}},
 svd(A){const K=this.kit(A),{b,m,a,cut,box,tube}=K,w='#56311a',y=.146;K.guard(.024,.088,.014);
  cut(b,'metal',K.steel,[[-.1,.02],[.07,.014],[.19,.014],[.204,.03],[.204,.084],[-.1,.084]],.036,.004);cut(b,'metal','#3d434b',[[-.1,.083],[.15,.083],[.15,.1],[.14,.107],[-.088,.107],[-.1,.098]],.034,.01);for(const e of[-1,1]){box(b,'matte',K.A,e*.0188,.06,.02,.0016,.006,.13);for(const[z,q]of[[-.082,.045],[.186,.05]])b.rod('metal','#5d656f',[e*.017,q,z],[e*.02,q,z],.004,.003,6)}
  box(b,'metal',K.black,-.0176,.083,.052,.003,.019,.09);box(a,'metal',K.bright,-.018,.083,.05,.004,.013,.078);a.rod('metal',K.bright,[-.019,.083,.08],[-.044,.0845,.08],.0048,.0062,7);
  // open wooden stock: grip, lower bar, cheek piece and butt in one frame
  cut(b,'wood',w,[[-.044,.024],[.024,.024],[.016,-.02],[.0,-.066],[-.018,-.114],[-.066,-.104],[-.05,-.056]],.034,.01);cut(b,'wood',w,[[-.04,-.106],[-.066,-.118],[-.33,-.082],[-.33,-.046],[-.2,-.064],[-.07,-.082]],.032,.009);cut(b,'wood',w,[[-.098,.08],[-.098,.036],[-.2,.026],[-.3,-.006],[-.32,-.06],[-.4,-.07],[-.4,.052],[-.2,.07]],.036,.011);cut(b,'matte',K.black,[[-.398,-.073],[-.416,-.068],[-.416,.05],[-.398,.056]],.038,.006);cut(b,'cloth','#2a2320',[[-.17,.066],[-.31,.056],[-.305,.09],[-.18,.096]],.04,.012);
  cut(b,'wood',w,[[.206,.03],[.222,.02],[.42,.024],[.44,.038],[.44,.084],[.42,.098],[.206,.1]],.048,.013);for(let i=0;i<6;i++)for(const e of[-1,1])cut(b,'wood',shade(w,.45),[[.232+i*.032,.05],[.25+i*.032,.05],[.254+i*.032,.08],[.236+i*.032,.08]],.002,.0006,e*.024);
  tube(b,K.dark,.43,.53,.0085,.09);cut(b,'metal',K.dark,[[.52,.05],[.545,.05],[.54,.098],[.525,.098]],.02,.004);tube(b,K.steel,.43,.86,.0098,.064,.0088);cut(b,'metal',K.dark,[[.77,.054],[.8,.054],[.794,.106],[.782,.106]],.012,.002);tube(b,K.dark,.86,.95,.0122,.064,.0132);for(const z of[.88,.905,.93])for(const e of[-1,1])box(b,'metal',K.black,e*.0122,.064,z,.003,.006,.015);tube(b,K.black,.948,.952,.0078,.064);
  // scope on its side bracket
  tube(b,K.dark,-.03,.16,.0155,y);tube(b,K.dark,.16,.19,.0155,y,.024);tube(b,K.dark,.19,.24,.024,y);tube(b,K.dark,-.1,-.03,.021,y,.016);tube(b,K.black,-.13,-.098,.0225,y,.021);b.rod('glass','#7cc8ff',[0,y,.238],[0,y,.2425],.021,.021,14);b.rod('glass','#274a66',[0,y,-.1285],[0,y,-.1315],.018,.018,14);b.rod('metal',K.dark,[0,y+.012,.06],[0,y+.034,.06],.0125,.0115,10);tube(b,K.A,.09,.1,.0166,y);cut(b,'metal',K.dark,[[.0,.05],[.1,.05],[.09,.135],[.01,.135]],.006,.002,.0215);for(const z of[.01,.09])box(b,'metal',K.dark,.01,.132,z,.028,.012,.014);
  K.curved(m,.12,.008,.115,.3,.036,.028,'#343a41','#4b525b');return{body:b,mag:m,act:a,travel:.07,muzzle:.953,fore:[0,.018,.315],sight:y}},
 m79(A){const K=this.kit(A),{b,m,a,cut,box,tube}=K,w='#4a311c',g='#4a5147',disc=(z0,z1,r0,r1,c)=>tube(a,c,z0,z1,r0,.072,r1);K.grip('wood',w);K.guard(.02,.1,.01);
  cut(b,'metal',g,[[-.09,.034],[-.06,.014],[.1,.01],[.122,.022],[.122,.044],[.068,.05],[.062,.104],[-.06,.104],[-.09,.086]],.054,.009);b.rod('metal',K.bright,[-.029,.032,.105],[.029,.032,.105],.008,.008,9);b.rod('metal',K.dark,[0,.1,-.045],[.012,.116,-.07],.0055,.007,7);for(const e of[-1,1])box(b,'matte',K.A,e*.0278,.06,-.01,.0016,.008,.06);
  cut(b,'wood',w,[[-.086,.09],[-.086,.026],[-.15,.008],[-.34,-.072],[-.375,-.074],[-.375,.05],[-.2,.076]],.044,.015);cut(b,'matte','#2a1c1a',[[-.373,-.078],[-.402,-.072],[-.402,.048],[-.373,.054]],.047,.009);
  disc(.066,.44,.0305,.029,g);disc(.066,.09,.034,.034,K.dark);disc(.41,.444,.033,.033,K.dark);disc(.442,.4455,.0245,.0245,K.black);disc(.06,.067,.0235,.0235,'#d8a93a');
  cut(a,'wood',w,[[.15,.03],[.17,.008],[.38,.006],[.4,.024],[.398,.05],[.15,.052]],.06,.014);
  cut(a,'metal',K.dark,[[.19,.1],[.3,.1],[.3,.107],[.19,.107]],.02,.002);for(const e of[-1,1])cut(a,'metal',K.dark,[[.2,.104],[.215,.104],[.213,.15],[.202,.15]],.003,.001,e*.012);box(a,'metal',K.dark,0,.148,.2075,.027,.004,.01);cut(a,'metal',K.black,[[.42,.1],[.436,.1],[.431,.13],[.425,.13]],.004,.0006);
  return{body:b,mag:m,act:a,brk:[.032,.105],pivot:.032,travel:0,muzzle:.447,fore:[0,.012,.34],sight:.13}}});
// ---- guns that fold open in the middle ----
{const pose=Rig.actions;Rig.actions=function(s,...r){const o=pose.call(this,s,...r);if(WEAPONS[s.gun]?.brk)o.brk=ease(s.reloadW)*(s.last?1-phaseOf(s.reload,.84,.97):1);return o};
 const gun=View.gun;View.gun=function(id,...r){const g=gun.call(this,id,...r);if(WEAPONS[id]?.brk)g.userData.brk=[.033,.105];return g};
 const mag=View.moveMag;View.moveMag=function(g,P){mag.call(this,g,P);const u=g.userData;if(!u.brk)return;const t=(P.brk||0)*.6,[y,z]=u.brk;u.act.rotation.set(t,0,0);u.act.position.set(0,y+Math.sin(t)*z,z-Math.cos(t)*z)}}
Object.assign(Foley.SOUNDS,{
 'deagle.shot':F=>{const d=F.make(.9);F.hiss(d,0,.02,1.9,8000,4000,'high').hiss(d,0,.17,2.6,2700,380).thump(d,0,.22,2,165,45).hiss(d,.03,.8,.62,720,160).clack(d,.06,.3,2100,.3);return F.echo(d,[[.09,.24],[.2,.14]]).done(d,1,2)},
 'uzi.shot':F=>{const d=F.make(.26);F.hiss(d,0,.012,1.1,7800,5200,'high').hiss(d,0,.06,1.9,3300,800).thump(d,0,.07,1.2,175,80).clack(d,.02,.55,2000,.4).ring(d,.022,.12,.12,1700);return F.done(d,.85)},
 'fal.shot':F=>{const d=F.make(1);F.hiss(d,0,.02,2,8200,3600,'high').hiss(d,0,.18,2.6,2500,330).thump(d,0,.22,2.1,150,40).hiss(d,.03,.9,.7,640,140).clack(d,.055,.3,1600,.4);return F.echo(d,[[.11,.26],[.23,.17]]).done(d,1,2.1)},
 'doublebarrel.shot':F=>{const d=F.make(1.2);F.hiss(d,0,.03,1.6,5600,2000,'high').hiss(d,0,.3,3,1700,190).thump(d,0,.34,2.7,112,32).hiss(d,.04,1.1,.8,470,95);return F.echo(d,[[.12,.27],[.27,.16]]).done(d,1,2.2)},
 'svd.shot':F=>{const d=F.make(1.4);F.hiss(d,0,.014,2.3,8200,5600,'high').hiss(d,0,.17,2.6,3300,320).thump(d,0,.26,2,158,36).hiss(d,.04,1.3,.68,640,100).clack(d,.06,.28,1500,.3);return F.echo(d,[[.14,.3],[.29,.2]]).done(d,1,2)},
 'm79.shot':F=>{const d=F.make(.6);F.thump(d,0,.2,2.6,210,62).hiss(d,0,.1,1.3,1100,260).hiss(d,.02,.45,.4,480,150).ring(d,0,.18,.16,340);return F.done(d,.9,1.7)}});
