'use strict';
// The two weapons that only come out of supply crates: a silenced M4A1-S and a .50 heavy sniper.
// Each one handles like a cousin (kin), so it shares that gun's grips, reload and aiming, but has its own body, numbers, sound and look.
Object.assign(WEAPONS,{
 m4:{n:'M4A1-S',kin:'rifle',only:true,quiet:true,ammo:'medium',dmg:24,rate:.105,auto:true,mag:25,reload:2.3,spread:.004,bloom:.005,range:150,falloff:[55,125],head:1.7,len:1,recoil:[[.009,.001],[.01,.002],[.01,.003],[.009,-.002],[.008,-.004],[.008,-.003]],snd:[1400,.1,.2]},
 heavysniper:{n:'Heavy sniper',kin:'sniper',only:true,ammo:'heavy',dmg:104,rate:2,mag:4,reload:3.4,spread:.05,adsSpread:.0002,bloom:0,range:400,falloff:[400,401],head:2,len:1.4,scope:true,recoil:[[.13,.012]],snd:[700,.7,.6]},
 // the light bolt rifle: in every mode, and softer in Bomb Defusal's body-part table
 ssg:{n:'SSG 08',kin:'sniper',ammo:'heavy',dmg:70,rate:1.15,mag:10,reload:2.6,spread:.042,adsSpread:.0005,bloom:0,range:320,falloff:[1e4,2e4],head:2,len:1.35,scope:true,recoil:[[.07,.006]],snd:[1100,.45,.5]}});
for(const t of['grab','knob','travel'])Object.assign(ACTION[t],{m4:ACTION[t].rifle,heavysniper:ACTION[t].sniper});
Object.assign(ACTION.grab,{heavysniper:[0,-.112,.165],ssg:[0,-.07,.142]});Object.assign(ACTION.knob,{heavysniper:[-.068,.031,-.043],ssg:ACTION.knob.sniper});ACTION.travel.ssg=ACTION.travel.sniper;
const kin=id=>WEAPONS[id]?.kin||id;
HANDLING.m4={...HANDLING.rifle,draw:.24,ads:.15,z:.045,up:.07,settle:19,sway:.85};
HANDLING.heavysniper={...HANDLING.sniper,draw:.46,ads:.28,z:.19,up:.28,settle:5,sway:1.4};
HANDLING.ssg={...HANDLING.sniper,draw:.28,ads:.18,z:.11,up:.17,settle:8};
Object.assign(View.BORE,{m4:.06,heavysniper:.066,ssg:.074});Object.assign(Foley.LOUD,{m4:.4,heavysniper:1,ssg:.78});
Guns.m4=function(A){const K=this.kit(A),{b,m,a,cut,box,tube}=K,g='#454c54',g2='#353b42',y=.06;K.grip('matte',K.black);K.guard(.024,.088,.014);
 // lower and upper receiver, magazine well, flat rail on top
 cut(b,'metal',g2,[[-.1,.026],[-.085,.014],[.09,.014],[.098,-.03],[.172,-.036],[.18,.014],[.2,.024],[.2,.05],[-.1,.05]],.034,.005);cut(b,'metal',g,[[-.1,.048],[.205,.048],[.205,.088],[.195,.096],[-.092,.096],[-.1,.088]],.037,.007);
 for(const e of[-1,1]){for(const[z,q]of[[-.075,.034],[.075,.03],[.186,.034]])b.rod('metal',K.bright,[e*.0165,q,z],[e*.0195,q,z],.0042,.0036,7);box(b,'matte',K.A,e*.0178,.036,.02,.0016,.006,.08);for(let i=0;i<4;i++)box(b,'metal',g,e*.0172,-.016,.108+i*.017,.002,.028,.006)}
 box(b,'metal',K.black,-.0182,.071,.062,.003,.02,.088);box(a,'metal',K.bright,-.0186,.072,.06,.004,.014,.076);a.rod('metal',K.bright,[-.02,.0815,.08],[-.044,.0845,.08],.0048,.0064,7);b.rod('metal',K.dark,[-.016,.066,-.03],[-.029,.06,-.038],.0075,.0082,9);
 K.rail(-.09,.42,.1);
 // long vented handguard
 cut(b,'matte',K.poly,[[.202,.034],[.216,.0235],[.415,.0235],[.43,.034],[.43,.086],[.415,.096],[.202,.096]],.049,.012);for(let i=0;i<6;i++)for(const e of[-1,1])cut(b,'matte',K.black,[[.226+i*.033,.052],[.248+i*.033,.052],[.252+i*.033,.07],[.23+i*.033,.07]],.002,.0006,e*.0246);for(let i=0;i<5;i++)box(b,'matte',K.black,0,.023,.245+i*.036,.034,.003,.012);
 // barrel and the thick suppressor
 tube(b,K.steel,.42,.5,.0098,y);K.bar(b,'metal','#2c3137',[[.478,.013,.013,y],[.484,.0195,.0195,y],[.695,.0195,.0195,y],[.703,.016,.016,y]],2);for(const z of[.505,.66])K.bar(b,'metal','#59626b',[[z,.0202,.0202,y],[z+.012,.0202,.0202,y]],2);tube(b,K.black,.7,.7045,.0075,y);
 // collapsible stock on its tube
 b.rod('metal',K.dark,[0,.066,-.095],[0,.066,-.3],.0145,.0145,10);tube(b,K.steel,-.112,-.098,.019,.066);cut(b,'matte',K.poly,[[-.17,.086],[-.17,.046],[-.215,.034],[-.32,-.048],[-.352,-.052],[-.352,.09]],.036,.01);cut(b,'matte',K.black,[[-.35,-.056],[-.368,-.05],[-.368,.088],[-.35,.094]],.04,.006);for(const e of[-1,1])cut(b,'matte',K.black,[[-.235,.026],[-.33,-.03],[-.33,.034],[-.24,.044]],.002,.0006,e*.0182);
 // compact red dot sight
 cut(b,'metal',K.dark,[[.0,.106],[.072,.106],[.066,.12],[.006,.12]],.03,.004);for(const e of[-1,1])cut(b,'metal',K.dark,[[.036,.112],[.06,.112],[.06,.156],[.036,.156]],.005,.0008,e*.0195);for(const q of[.1145,.1535])box(b,'metal',K.dark,0,q,.048,.044,.005,.024,.0008);b.ball('glass','#ff2a1c',0,.134,.048,.0026,.0026,.0012,{rows:4,seg:8});
 K.curved(m,.128,.004,.17,.36,.026,.023,'#2f353b',K.steel);return{body:b,mag:m,act:a,travel:.05,muzzle:.705,fore:[0,.018,.315],sight:.134}};
Guns.heavysniper=function(A){const K=this.kit(A),{b,m,a,cut,box,tube}=K,u='#3b4047',l='#2e3238',p='#22252a',y=.162;
 // long upper receiver running into the barrel shroud, with its rows of holes
 cut(b,'metal',l,[[-.14,.02],[-.12,.008],[.21,.006],[.23,.022],[.23,.06],[-.14,.06]],.046,.008);cut(b,'metal',u,[[-.16,.058],[.5,.058],[.52,.07],[.52,.1],[.49,.108],[-.15,.108],[-.16,.096]],.052,.009);
 for(const e of[-1,1]){for(let i=0;i<7;i++){const z=.262+i*.034;b.rod('matte',K.black,[e*.0235,.083,z],[e*.0268,.083,z],.0095,.0095,10)}box(b,'metal',l,e*.027,.063,.33,.002,.006,.34);for(const[z,q]of[[-.12,.036],[-.02,.03],[.1,.03],[.2,.038],[.49,.082]])b.rod('metal',K.bright,[e*.022,q,z],[e*.028,q,z],.0046,.004,6);box(b,'matte',K.A,e*.0266,.092,-.04,.0016,.006,.13)}
 box(b,'metal',K.black,-.0245,.082,.05,.004,.026,.11);
 cut(b,'matte',p,[[-.045,.014],[.022,.0],[.008,-.055],[-.008,-.108],[-.06,-.122],[-.05,-.06]],.034,.0095);K.guard(.026,.09,-.006);
 // open framed stock with a thick pad
 cut(b,'metal',u,[[-.155,.104],[-.37,.092],[-.37,.07],[-.155,.064]],.04,.008);cut(b,'metal',l,[[-.14,.03],[-.22,-.004],[-.33,-.07],[-.385,-.07],[-.385,-.042],[-.34,-.042],[-.235,.028],[-.15,.064]],.026,.006);cut(b,'metal',l,[[-.355,.09],[-.385,.092],[-.385,-.06],[-.355,-.06]],.03,.006);cut(b,'matte',K.black,[[-.383,-.076],[-.425,-.068],[-.425,.096],[-.383,.104]],.048,.011);cut(b,'matte',p,[[-.19,.1],[-.31,.098],[-.3,.124],[-.2,.124]],.034,.009);
 // fluted barrel and the big arrowhead brake
 tube(b,K.steel,.5,.6,.0205,.076,.0165);tube(b,K.dark,.6,.985,.0155,.076,.0145);for(let i=0;i<6;i++){const q=i*Math.PI/3;b.rod('metal',K.steel,[Math.cos(q)*.0132,.076+Math.sin(q)*.0132,.61],[Math.cos(q)*.0124,.076+Math.sin(q)*.0124,.95],.0036,.0033,5)}
 tube(b,K.dark,.975,1.0,.02,.076);b.cbox('metal',u,0,.076,1.052,.044,.054,.11,{c:.01});for(const e of[-1,1]){cut(b,'metal',u,[[1.0,.05],[1.035,.05],[1.012,.102],[.99,.102]],.012,.002,e*.03);cut(b,'metal',u,[[1.055,.05],[1.092,.05],[1.066,.102],[1.043,.102]],.012,.002,e*.03);box(b,'metal',K.black,e*.0205,.076,1.045,.002,.026,.018)}tube(b,K.black,1.106,1.111,.0105,.076);
 // bipod set down, and a carry handle
 box(b,'metal',l,0,.048,.47,.042,.022,.04,.004);for(const e of[-1,1]){b.rod('metal',p,[e*.02,.042,.47],[e*.058,-.11,.515],.0068,.0058,8);b.rod('metal',K.bright,[e*.04,-.035,.493],[e*.05,-.078,.506],.0042,.0042,7);box(b,'matte',K.black,e*.06,-.118,.518,.018,.012,.036,.003)}
 for(const z of[.25,.33])b.rod('metal',K.dark,[.024,.096,z],[.052,.122,z],.0055,.0055,8);b.rod('matte',p,[.052,.122,.242],[.052,.122,.338],.0085,.0085,9);
 // big scope high on a rail
 K.rail(-.11,.22,.113);tube(b,p,-.03,.21,.0178,y);tube(b,p,.21,.25,.0178,y,.031);tube(b,p,.25,.33,.031,y);tube(b,K.black,.328,.338,.0322,y);tube(b,p,-.13,-.03,.024,y,.0178);tube(b,K.black,-.14,-.128,.0255,y);b.rod('glass','#7cc8ff',[0,y,.338],[0,y,.341],.0268,.0268,14);b.rod('glass','#274a66',[0,y,-.1385],[0,y,-.141],.0195,.0195,14);box(b,'metal',p,0,y,.09,.044,.044,.05,.008);b.rod('metal',l,[0,y+.018,.09],[0,y+.05,.09],.016,.0148,12);for(const e of[-1,1])b.rod('metal',l,[e*.02,y,.09],[e*.046,y,.09],.0148,.0136,12);tube(b,K.A,.045,.056,.0188,y);
 for(const z of[.0,.17])cut(b,'metal',K.steel,[[z-.014,.114],[z+.014,.114],[z+.014,.182],[z-.014,.182]],.042,.009);
 // bolt
 tube(a,K.bright,-.135,.11,.0112,.08);tube(a,K.dark,-.15,-.128,.0138,.08,.0122);a.rod('metal',K.bright,[-.008,.08,-.03],[-.046,.064,-.036],.0066,.0056,8);a.rod('metal',K.bright,[-.046,.064,-.036],[-.064,.038,-.042],.0056,.0062,8);a.ball('metal',K.dark,-.068,.031,-.043,.0128,.0128,.0128,{rows:7,seg:10});
 // deep box magazine
 cut(m,'metal',K.dark,[[.105,.008],[.212,.008],[.218,-.105],[.115,-.112]],.042,.006);for(const e of[-1,1])for(let i=0;i<3;i++)cut(m,'metal',K.steel,[[.125+i*.03,-.012],[.137+i*.03,-.012],[.141+i*.03,-.094],[.129+i*.03,-.095]],.003,.001,e*.0208);cut(m,'matte',K.black,[[.11,-.106],[.222,-.098],[.224,-.114],[.112,-.122]],.047,.004);m.rod('metal','#d8b04a',[0,.012,.115],[0,.012,.178],.0088,.0084,8);m.rod('metal','#b06a3a',[0,.012,.178],[0,.012,.208],.0075,.0014,8);
 return{body:b,mag:m,act:a,travel:.088,pivot:.08,muzzle:1.112,fore:[0,0,.3],sight:.162}};
// The SSG 08: the light bolt rifle of Bomb Defusal. A thin barrel, a slotted fore-end, folded bipod legs and an open stock.
Guns.ssg=function(A){const K=this.kit(A),{b,m,a,cut,box,tube}=K,u='#3d4238',l='#2c302b',p='#1f2220',y=.137;
 // chassis and long slotted fore-end with a rail on top
 cut(b,'metal',l,[[-.11,.058],[-.11,.012],[.0,-.004],[.21,.004],[.21,.062],[-.02,.062]],.044,.007);cut(b,'metal',u,[[.205,.006],[.43,.008],[.448,.022],[.448,.064],[.43,.072],[.205,.072]],.042,.008);
 for(const e of[-1,1]){for(let i=0;i<5;i++)cut(b,'matte',K.black,[[.228+i*.043,.03],[.258+i*.043,.03],[.258+i*.043,.048],[.228+i*.043,.048]],.002,.0006,e*.0214);box(b,'matte',K.A,e*.0222,.045,-.03,.0016,.005,.09)}
 K.rail(.205,.43,.074);
 // pistol grip and guard
 cut(b,'matte',p,[[-.045,.014],[.022,.0],[.008,-.055],[-.008,-.108],[-.06,-.122],[-.05,-.06]],.034,.0095);K.guard(.026,.09,-.006);
 // open stock: two struts, a cheek rest on posts, a thick pad and the little spike under it
 cut(b,'metal',u,[[-.105,.058],[-.39,.054],[-.39,.028],[-.105,.03]],.03,.007);cut(b,'metal',l,[[-.12,.014],[-.2,-.012],[-.33,-.072],[-.39,-.074],[-.39,-.048],[-.335,-.046],[-.215,.014],[-.13,.04]],.024,.005);cut(b,'metal',l,[[-.36,.058],[-.39,.058],[-.39,-.07],[-.36,-.07]],.034,.006);cut(b,'matte',K.black,[[-.388,-.092],[-.424,-.082],[-.424,.07],[-.388,.078]],.044,.01);
 for(const z of[-.23,-.3])b.rod('metal',K.steel,[0,.05,z],[0,.082,z],.006,.006,8);cut(b,'matte',p,[[-.2,.076],[-.325,.076],[-.312,.102],[-.212,.102]],.034,.009);b.rod('metal',K.dark,[0,-.07,-.372],[0,-.122,-.372],.0075,.006,8);
 // receiver, thin barrel and a slotted brake
 cut(b,'metal',K.dark,[[-.1,.058],[.2,.058],[.212,.066],[.212,.082],[.2,.092],[-.085,.092],[-.1,.082]],.036,.01);box(b,'metal',K.black,-.0158,.08,.05,.0075,.018,.09);
 tube(b,l,.21,.3,.0155,.074,.0112);tube(b,l,.3,.875,.0105,.074,.0098);tube(b,p,.868,.96,.0175,.074);for(const z of[.888,.91,.932])for(const e of[-1,1])box(b,'matte',K.black,e*.0168,.074,z,.002,.013,.01);tube(b,K.black,.959,.963,.0072,.074);
 // bipod folded forward under the barrel
 box(b,'metal',p,0,.002,.43,.036,.018,.035,.004);for(const e of[-1,1]){b.rod('metal',p,[e*.019,.0,.43],[e*.024,.012,.6],.0062,.0055,8);b.rod('metal',K.steel,[e*.022,.008,.52],[e*.0235,.011,.575],.0078,.0078,8);b.rod('matte',K.black,[e*.024,.012,.598],[e*.0246,.015,.625],.0095,.0095,8)}
 // black scope with a wide objective and two turrets
 tube(b,p,-.02,.2,.0165,y);tube(b,p,.2,.235,.0165,y,.027);tube(b,p,.235,.31,.027,y);tube(b,K.black,.306,.318,.0285,y);tube(b,p,-.06,-.02,.022,y,.0165);tube(b,p,-.115,-.06,.022,y);tube(b,K.black,-.122,-.11,.0235,y);
 b.rod('glass','#7cc8ff',[0,y,.318],[0,y,.3215],.0245,.0245,14);b.rod('glass','#274a66',[0,y,-.121],[0,y,-.1235],.018,.018,14);box(b,'metal',p,0,y,.085,.038,.038,.042,.008);b.rod('metal',l,[0,y+.016,.085],[0,y+.042,.085],.0125,.0115,12);for(const e of[-1,1])b.rod('metal',l,[e*.016,y,.085],[e*.038,y,.085],.0115,.0105,12);tube(b,K.A,.135,.146,.0174,y);
 for(const z of[.012,.145])cut(b,'metal',l,[[z-.012,.092],[z+.012,.092],[z+.012,.152],[z-.012,.152]],.036,.008);
 // bolt
 tube(a,K.bright,-.13,.11,.0102,.074);tube(a,K.dark,-.145,-.125,.0128,.074,.0115);a.rod('metal',K.bright,[-.008,.074,-.03],[-.044,.058,-.036],.0062,.0052,8);a.rod('metal',K.bright,[-.044,.058,-.036],[-.064,.034,-.042],.0052,.006,8);a.ball('metal',K.dark,-.068,.0285,-.043,.0118,.0118,.0118,{rows:7,seg:10});
 // short box magazine
 cut(m,'metal',K.dark,[[.098,.014],[.18,.014],[.184,-.064],[.106,-.07]],.032,.005);cut(m,'matte',K.black,[[.102,-.066],[.188,-.06],[.189,-.074],[.104,-.08]],.036,.004);
 return{body:b,mag:m,act:a,travel:.088,pivot:.074,muzzle:.963,fore:[0,0,.3],sight:.137}};
// The M249: a slab of a receiver, a rail on the feed cover, a ribbed carry handle, a box of belted rounds and a bipod that stays down.
Guns.lmg=function(A){const K=this.kit(A),{b,m,a,cut,box,tube}=K,g='#33373b',g2='#26292c',p='#1c1f21',y=.07;K.grip('matte',p);K.guard(.024,.088,.012);
 cut(b,'metal',g,[[-.115,.022],[.21,.014],[.225,.026],[.225,.082],[-.115,.082]],.046,.005);cut(b,'metal',g2,[[-.1,.08],[.17,.08],[.2,.086],[.196,.108],[.17,.116],[-.085,.116],[-.1,.106]],.043,.009);K.rail(-.075,.15,.119);
 for(const e of[-1,1]){for(const[z,q]of[[-.09,.036],[.03,.032],[.1,.034],[.2,.036],[.2,.068]])b.rod('metal',K.bright,[e*.022,q,z],[e*.0258,q,z],.0046,.0038,8);cut(b,'metal',g2,[[-.06,.05],[.15,.044],[.15,.066],[-.06,.07]],.002,.0008,e*.0236);box(b,'matte',K.A,e*.0242,.028,.07,.0016,.005,.1)}
 // rear sight with its drum
 box(b,'metal',K.dark,0,.128,-.085,.034,.02,.024,.003);for(const e of[-1,1])box(b,'metal',K.dark,e*.0105,.142,-.085,.005,.022,.014,.001);b.rod('metal',K.bright,[.017,.13,-.085],[.03,.13,-.085],.0088,.0088,10);
 // feed tray, belt and the box it comes from
 box(b,'metal',K.black,-.026,.077,.085,.012,.018,.09,.002);cut(m,'matte','#4a4f3a',[[.03,.012],[.165,.012],[.17,.0],[.17,-.108],[.158,-.12],[.036,-.12],[.026,-.108],[.026,.0]],.078,.012,-.006);cut(m,'matte','#3a3f2e',[[.024,-.028],[.172,-.028],[.172,-.044],[.024,-.044]],.083,.004,-.006);box(m,'matte',K.black,-.006,-.07,.172,.02,.036,.006,.002);
 for(let i=0;i<5;i++){const q=.006+i*.0165,x=-.052+Math.max(0,i-2)*.006;m.rod('metal','#c79a45',[x,q,.056],[x,q,.1],.0062,.0062,8);m.rod('metal','#b5673a',[x,q,.1],[x,q,.118],.0048,.0018,8);box(m,'metal',K.dark,x,q,.07,.0135,.004,.012)}
 // fore-end with rails on three sides, ribbed heat shield on top
 cut(b,'matte',p,[[.222,.026],[.236,.018],[.42,.018],[.432,.028],[.432,.066],[.222,.066]],.05,.009);for(const e of[-1,1]){box(b,'metal',K.dark,e*.0262,.044,.33,.006,.02,.17,.001);for(let i=0;i<11;i++)box(b,'metal',K.steel,e*.0298,.044,.253+i*.0154,.003,.022,.0082)}
 cut(b,'metal',g,[[.215,.066],[.44,.066],[.44,.088],[.428,.1],[.23,.1],[.215,.092]],.04,.011);for(let i=0;i<8;i++)box(b,'matte',K.black,0,.1005,.247+i*.0235,.026,.003,.011);
 // gas tube, barrel, front sight and flash hider
 tube(b,K.dark,.42,.53,.0125,.044);tube(b,g,.42,.5,.0165,y,.014);tube(b,K.steel,.5,.8,.0112,y,.0104);cut(b,'metal',K.dark,[[.505,.032],[.54,.032],[.536,.09],[.51,.09]],.026,.005);
 for(const e of[-1,1])cut(b,'metal',K.dark,[[.513,.088],[.534,.088],[.531,.146],[.517,.146]],.0035,.001,e*.0115);b.rod('metal',K.black,[0,.088,.523],[0,.133,.523],.003,.002,7);
 tube(b,K.dark,.785,.86,.0155,y,.0145);for(const z of[.803,.823,.843])for(const e of[-1,1])box(b,'metal',K.black,e*.0143,y,z,.003,.008,.013);tube(b,K.black,.859,.863,.0074,y);
 // ribbed carry handle, folded off to one side so the sights stay clear
 b.rod('metal',K.dark,[-.016,.092,.232],[-.045,.142,.226],.0065,.0065,8);b.rod('metal',K.dark,[-.045,.142,.226],[-.05,.158,.208],.0065,.0065,8);b.rod('matte',p,[-.05,.158,.212],[-.054,.176,.09],.0115,.0125,10);for(let i=0;i<7;i++){const t=.08+i*.135;b.rod('matte',K.black,[-.05-.004*t,.158+.018*t,.212-.122*t],[-.05-.004*(t+.05),.158+.018*(t+.05),.212-.122*(t+.05)],.0142,.0142,10)}
 // bipod: two flat legs with a foot each
 box(b,'metal',K.dark,0,.026,.497,.044,.022,.03,.004);for(const e of[-1,1]){b.rod('metal',K.dark,[e*.018,.022,.497],[e*.066,-.115,.507],.0085,.0072,8);b.rod('metal',K.steel,[e*.064,-.108,.5065],[e*.09,-.186,.512],.0056,.005,8);box(b,'metal',p,e*.093,-.19,.514,.026,.008,.036,.002)}
 // buffer tube and the collapsing stock
 tube(b,K.dark,-.235,-.11,.0155,.056);cut(b,'matte',p,[[-.18,.082],[-.18,.034],[-.215,.026],[-.335,-.044],[-.36,-.046],[-.36,.086],[-.2,.09]],.036,.01);cut(b,'matte',K.black,[[-.23,.022],[-.32,-.024],[-.32,.02],[-.24,.034]],.038,.003);cut(b,'matte',K.black,[[-.358,-.05],[-.38,-.044],[-.38,.084],[-.358,.092]],.042,.006);
 // charging handle
 box(a,'metal',K.bright,.0245,.062,.05,.004,.01,.06);a.rod('metal',K.dark,[.024,.06,.08],[.05,.056,.082],.0062,.0075,8);
 return{body:b,mag:m,act:a,travel:.06,muzzle:.863,fore:[0,.006,.33],sight:.142}};
// The USP-S: a squared slide, a ribbed grip with a flared magazine foot, and a suppressor as long as the gun.
Guns.usps=function(A){const K=this.kit(A),{b,m,a,cut,box,tube}=K,f='#2a2e31',f2='#1e2123',l='#363b3f',y=.07;
 cut(b,'matte',f,[[-.05,.046],[-.07,.04],[-.064,.03],[-.042,.018],[-.041,-.02],[-.066,-.1],[-.012,-.112],[.019,-.03],[.028,.01],[.05,.02],[.15,.022],[.158,.03],[.158,.05],[-.05,.05]],.03,.0065);K.guard(.024,.092,.02);
 for(const e of[-1,1]){for(let i=0;i<7;i++){const q=-.022-i*.0095,z=-.012-i*.0036;box(b,'matte',f2,e*.0152,q,z,.0016,.0045,.034,0,[.28,0,0])}box(b,'matte',f2,e*.0152,.034,.118,.0016,.006,.058);b.rod('metal',K.bright,[e*.0135,.036,.052],[e*.0168,.036,.052],.0046,.0044,8);b.rod('metal',K.dark,[e*.0135,.04,-.038],[e*.0178,.04,-.038],.0075,.007,10);box(b,'metal',K.dark,e*.0172,.041,-.02,.003,.006,.034,.001);box(b,'matte',K.A,e*.0156,.026,.075,.0014,.0035,.03)}
 for(let i=0;i<6;i++)box(b,'matte',f2,0,-.026-i*.0125,.0165-i*.0052,.021,.0045,.006,0,[.3,0,0]);
 // slide: flat sides, bevelled top, wide serrations at the back
 cut(a,'metal',l,[[-.082,.051],[.156,.051],[.16,.056],[.16,.084],[.15,.094],[-.074,.094],[-.082,.086]],.033,.0065);for(const e of[-1,1]){for(let i=0;i<7;i++)box(a,'metal',f2,e*.0165,.071,-.074+i*.0074,.0016,.03,.0034);box(a,'metal',f2,e*.0165,.0565,.055,.0012,.0022,.19)}
 box(a,'metal',K.black,-.0092,.0885,.036,.017,.0125,.05);box(a,'metal',K.bright,-.0074,.087,.036,.0135,.0115,.046);b.rod('metal',K.dark,[0,.072,-.082],[0,.088,-.098],.0055,.0065,8);
 // tall sights to see over the suppressor, white dots
 box(a,'metal',K.black,0,.0985,-.062,.026,.009,.022,.002);for(const e of[-1,1]){box(a,'metal',K.black,e*.0085,.107,-.064,.0072,.0125,.014);box(a,'matte','#f2f5f2',e*.0085,.1085,-.0713,.0034,.0034,.0012)}b.rod('metal',K.dark,[.013,.099,-.062],[.018,.099,-.062],.0042,.0042,8);
 cut(a,'metal',K.black,[[.128,.092],[.15,.092],[.146,.1125],[.138,.1125]],.0046,.0006);box(a,'matte','#f2f5f2',0,.108,.1365,.0032,.0032,.0024);
 // threaded barrel and the suppressor with its rings
 tube(b,K.bright,.1,.17,.0092,y);tube(b,K.dark,.158,.182,.0125,y);tube(b,l,.176,.196,.0195,y,.0212);tube(b,f,.196,.392,.0212,y);tube(b,l,.392,.4,.0212,y,.0188);for(const z of[.2,.262,.33,.386])tube(b,f2,z,z+.0035,.0217,y);for(let i=0;i<10;i++){const q=i*Math.PI/5;box(b,'metal',f2,Math.cos(q)*.0207,y+Math.sin(q)*.0207,.186,.003,.003,.012)}tube(b,K.black,.399,.4012,.0082,y);
 cut(m,'metal',K.steel,[[-.034,.02],[.004,.02],[-.02,-.106],[-.058,-.098]],.02,.003);cut(m,'matte',f2,[[-.074,-.098],[-.008,-.111],[-.004,-.126],[-.012,-.13],[-.08,-.116]],.034,.005);
 return{body:b,mag:m,act:a,travel:.034,muzzle:.401,fore:[.012,-.05,0],sight:.113}};
// ---- borrow the cousin's handling ----
{const state=Anim.state;Anim.state=function(n,a,d){const s=state.call(this,n,a,d);s.gun=s.id;s.id=kin(s.id);const w=WEAPONS[s.gun],it=n.item?.ref;s.last=!!(w&&w.perShell&&it&&(it.clip+1>=w.mag||a.ammo[w.ammo]<=1));return s};
 const pose=Rig.actions;Rig.actions=function(s,...r){const id=s.gun;if(!id||id===s.id)return pose.call(this,s,...r);const h=HANDLING[s.id];HANDLING[s.id]=HANDLING[id];try{return pose.call(this,s,...r)}finally{HANDLING[s.id]=h}};}
// ---- sounds ----
Object.assign(Foley.SOUNDS,{
 // suppressed: a flat puff and the clatter of the bolt, no crack
 'm4.shot':F=>{const d=F.make(.34);F.hiss(d,0,.05,1.5,1900,700,'band',.002).hiss(d,0,.16,1,1000,240).thump(d,0,.09,1.1,135,60).clack(d,.03,.5,2100,.25).clack(d,.062,.32,1600,.3);return F.done(d,.7)},
 'heavysniper.shot':F=>{const d=F.make(2.3);F.hiss(d,0,.014,2.6,8000,5400,'high').hiss(d,0,.28,3.2,2900,220).thump(d,0,.5,3.1,125,25).hiss(d,.05,2.1,1,520,70).clack(d,.06,.4,900,1);return F.echo(d,[[.19,.38],[.4,.27],[.7,.17]]).done(d,1,2.4)},
 'crate.latch':F=>{const d=F.make(.5);F.clack(d,0,1,1300,.7).clack(d,.09,1.1,1100,.8).clack(d,.19,1.3,900,1).ring(d,.19,.3,.25,700);return F.done(d,.85)},
 'crate.hiss':F=>{const d=F.make(2.6);F.hiss(d,0,.05,1.2,5000,3000,'high').hiss(d,.0,2.5,1.5,5200,1500,'band',.05,2.4).hiss(d,.02,1.4,.7,2400,500);return F.done(d,.8)},
 'crate.slam':F=>{const d=F.make(1.1);F.thump(d,0,.4,2.2,92,34).clack(d,0,1,620,1.2).hiss(d,0,.3,1.4,900,200).ring(d,.01,.8,.3,310).clack(d,.12,.5,720,.6).ring(d,.12,.4,.15,420);return F.done(d,.95,1.9)},
 'crate.land':F=>{const d=F.make(1.3);F.thump(d,0,.55,2.8,78,26).hiss(d,0,.5,1.6,620,130).clack(d,.02,.7,480,1).ring(d,.02,.7,.2,240);return F.echo(d,[[.14,.25]]).done(d,1,2)},
 'crate.chute':F=>{const d=F.make(.9);F.hiss(d,0,.8,1.2,700,300,'band',.12,3).thump(d,.13,.16,1.6,110,50).hiss(d,.13,.12,1.6,2200,600);return F.done(d,.75)}});
