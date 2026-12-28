'use strict';
// Original stylised models: people and their gear. A character faces +z; its right hand is on -x.
const Models={
 SKINS:['#f0c29a','#d49a72','#a8714d','#7c4f35','#e8b08a'],
 HAIR:['#2c1d14','#6b4226','#c9964a','#1c1c22','#8a3b22'],
 // The grenade in flight, nose toward +z, fins unfolded.
 rocket(){const g=new Geo(),olive='#55663a',p=(col,z0,z1,r0,r1)=>g.rod('matte',col,[0,0,z0],[0,0,z1],r0,r1,14);p('#6b6f66',-.3,-.06,.026,.026);p(olive,-.06,.04,.034,.08);p(olive,.04,.11,.08,.08);p('#c9a44a',.11,.122,.081,.08);p(olive,.122,.27,.079,.02);p('#b9bec6',.27,.31,.02,.008);for(let i=0;i<4;i++){const a=i*Math.PI/2+.4;g.rod('metal','#8d949e',[0,0,-.22],[Math.cos(a)*.11,Math.sin(a)*.11,-.32],.008,.006,4)}return g},
 // Weapons sit with the pistol grip at the origin and point along +z.
 weapon(id,accent){const b=new Geo(),m=new Geo(),steel='#3a3f47',dark='#22252a',poly='#2d3138',wood='#8a5a32',A=accent||'#b8bcc2',tube=(g,col,z0,z1,r,y,x=0,surf='metal')=>g.rod(surf,col,[x,y,z0],[x,y,z1],r,r,18);
  const grip=(c=poly)=>{b.prism('matte',c,[[-.035,.02],[.028,.02],[0,-.115],[-.068,-.105]],.034);b.rod('metal',dark,[0,-.028,.028],[0,-.055,.075],.006,.006,5);b.rod('metal',dark,[0,-.055,.075],[0,-.012,.095],.006,.006,5);b.rbox('metal','#9aa0a8',0,-.022,.042,.008,.032,.01,.002,[.3,0,0])};
  const pins=(x,y,list)=>{for(const z of list)for(const e of[-x,x])b.rod('metal','#8d949e',[e*.85,y,z],[e,y,z],.0065,.0065,8)};
  const loop=(y,z)=>{b.rod('metal',dark,[0,y,z],[0,y-.03,z+.012],.004,.004,5);b.rod('metal',dark,[0,y-.03,z+.012],[0,y-.03,z-.012],.004,.004,5);b.rod('metal',dark,[0,y-.03,z-.012],[0,y,z],.004,.004,5)};
  const rail=(z0,z1,y)=>{b.rbox('metal',dark,0,y,(z0+z1)/2,.026,.014,z1-z0,.003);for(let z=z0+.01;z<z1;z+=.028)b.rbox('metal',steel,0,y+.01,z,.032,.008,.013,.002)};
  const irons=(y,zr,zf)=>{b.rbox('metal',dark,-.016,y+.02,zr,.01,.035,.02,.002);b.rbox('metal',dark,.016,y+.02,zr,.01,.035,.02,.002);b.prism('metal',dark,[[zf-.018,y],[zf+.012,y],[zf,y+.042]],.01,0,.002)};
  let muzzle=.5,fore=[0,-.01,.28],sight=.13;
  if(id==='pistol'){grip();b.prism('metal',steel,[[-.075,.02],[.17,.02],[.175,.078],[.16,.092],[-.06,.092],[-.08,.07]],.042);b.prism('metal',dark,[[-.02,-.005],[.15,0],[.155,.024],[-.04,.024]],.034);
   for(let z=-.055;z<0;z+=.015)b.rbox('metal',dark,0,.062,z,.047,.05,.006,.001);tube(b,dark,.17,.19,.012,.062);pins(.022,.045,[-.035,.06,.14]);b.rbox('metal','#15171a',.022,.074,.035,.004,.018,.05,.001);b.rbox('metal',dark,0,.085,-.086,.016,.03,.02,.006);b.rbox('matte',A,0,.04,.09,.046,.012,.11,.003);irons(.09,-.045,.15);m.prism('metal',dark,[[-.055,-.1],[.0,-.112],[-.002,-.135],[-.062,-.122]],.038);muzzle=.19;fore=[.02,-.06,-.01];sight=.115}
  else if(id==='smg'){grip();b.prism('metal',steel,[[-.09,.015],[.23,.015],[.235,.085],[.2,.105],[-.09,.105]],.055);b.prism('matte',A,[[.02,.04],[.19,.04],[.2,.07],[.02,.07]],.062);
   tube(b,dark,.23,.33,.027,.062);tube(b,steel,.33,.36,.034,.062);for(let z=.245;z<.32;z+=.022)tube(b,'#15171a',z,z+.008,.029,.062);rail(-.06,.18,.11);pins(.0285,.035,[-.06,.0,.16,.2]);b.rbox('metal','#15171a',.029,.082,.0,.004,.022,.07,.001);loop(.015,.22);b.rbox('metal','#cfd4da',.031,.04,-.04,.008,.012,.026,.003);irons(.118,-.05,.17);
   m.prism('metal',dark,[[.085,.02],[.135,.02],[.145,-.19],[.092,-.19]],.032);m.rbox('metal',steel,0,-.195,.118,.042,.018,.066,.005);b.rod('metal',dark,[0,.085,-.09],[0,.085,-.25],.011,.011,6);b.rod('metal',dark,[0,.02,-.09],[0,.03,-.25],.011,.011,6);b.prism('matte',poly,[[-.27,.1],[-.245,.1],[-.245,0],[-.27,0]],.04);
   b.prism('matte',poly,[[.16,.015],[.2,.015],[.215,-.07],[.18,-.075]],.03);muzzle=.36;fore=[0,-.03,.185];sight=.145}
  else if(id==='rifle'){grip();b.prism('metal',steel,[[-.1,.012],[.22,.012],[.22,.09],[.19,.105],[-.08,.105],[-.1,.08]],.055);b.prism('matte',wood,[[.22,.015],[.43,.028],[.43,.088],[.22,.095]],.058);for(let z=.25;z<.42;z+=.04)b.rbox('matte',shade(wood,.6),0,.058,z,.063,.022,.014,.003);
   tube(b,dark,.43,.62,.016,.058);tube(b,steel,.62,.675,.026,.058);tube(b,dark,.22,.5,.012,.108);b.prism('metal',dark,[[.47,.055],[.5,.055],[.49,.15]],.014);b.rbox('matte',A,0,.06,.06,.061,.03,.13,.006);
   b.prism('matte',wood,[[-.1,.095],[-.1,.02],[-.17,.0],[-.37,-.055],[-.385,.055],[-.2,.085]],.042);b.rbox('matte','#17191c',0,.0,-.383,.047,.125,.018,.006);rail(-.07,.17,.11);pins(.0285,.03,[-.07,.02,.19]);b.rbox('metal','#15171a',.029,.078,.045,.004,.026,.085,.001);b.rbox('metal','#cfd4da',.033,.078,-.015,.012,.012,.03,.004);loop(-.02,-.3);loop(.042,.6);for(const z of[.25,.43])b.rbox('metal',dark,0,.058,z,.064,.082,.014,.005);for(let z=.27;z<.41;z+=.035)for(const x of[-.0295,.0295])b.rbox('matte','#2a1a0e',x,.045,z,.004,.012,.022,.002);irons(.118,-.055,.165);
   m.prism('metal',dark,[[.085,.015],[.158,.015],[.18,-.07],[.225,-.145],[.158,-.17],[.11,-.085]],.036);for(let i=0;i<3;i++)m.rbox('metal',steel,0,-.04-i*.038,.128+i*.022,.042,.008,.05,.002,[-.45,0,0]);muzzle=.675;fore=[0,-.0,.32];sight=.145}
  else if(id==='shotgun'){grip(wood);b.prism('metal',steel,[[-.09,.01],[.17,.01],[.17,.095],[.13,.108],[-.06,.108],[-.09,.07]],.058);tube(b,dark,.17,.69,.024,.078);tube(b,dark,.17,.6,.02,.028);tube(b,steel,.6,.625,.024,.028);tube(b,A,.66,.69,.028,.078);pins(.03,.05,[-.055,.02,.12]);b.rbox('metal','#15171a',.03,.078,.055,.004,.03,.075,.001);for(const z of[.22,.55])b.rbox('metal',steel,0,.053,z,.022,.066,.018,.005);loop(-.045,-.3);
   m.rbox('matte',wood,0,.028,.34,.066,.06,.17,.022);for(let z=.28;z<.41;z+=.026)m.rbox('matte',shade(wood,.6),0,.028,z,.072,.064,.008,.003);b.rbox('matte',A,0,.06,.05,.064,.026,.12,.005);
   b.prism('matte',wood,[[-.08,.075],[-.09,.0],[-.18,-.02],[-.38,-.085],[-.4,.035],[-.17,.07]],.045);b.rbox('matte','#17191c',0,-.025,-.398,.05,.128,.02,.006);for(let i=0;i<3;i++){b.rod('matte','#c23b2e',[.037,.035,-.01+i*.038],[.037,.085,-.01+i*.038],.013,.013,7);b.rod('metal','#c9a44a',[.037,.02,-.01+i*.038],[.037,.037,-.01+i*.038],.0135,.0135,7)}
   b.ball('metal','#e0c060',0,.11,.67,.007,.009,.007,{rows:3,seg:6});muzzle=.69;fore=[0,.0,.34];sight=.125}
  else if(id==='sniper'){grip('#55603a');b.prism('metal',steel,[[-.08,.015],[.24,.015],[.24,.088],[-.08,.095]],.05);b.prism('matte','#55603a',[[-.08,.04],[.44,.028],[.44,.0],[.2,-.02],[.0,.005],[-.08,.0],[-.2,-.035],[-.41,-.08],[-.43,.075],[-.3,.08],[-.2,.055]],.05);
   b.rbox('matte','#20231c',0,.09,-.3,.042,.035,.13,.012);b.rbox('matte','#17191c',0,-.0,-.427,.052,.16,.022,.008);tube(b,dark,.24,.86,.017,.062);pins(.026,.05,[-.05,.1,.2]);loop(-.045,-.33);loop(.0,.4);for(let z=.88;z<.945;z+=.018)tube(b,'#15171a',z,z+.008,.0295,.062);tube(b,steel,.86,.95,.028,.062);
   tube(b,dark,-.02,.27,.028,.17);tube(b,dark,.27,.35,.044,.17);tube(b,dark,-.09,-.02,.037,.17);b.rod('glass','#7fd0ff',[0,.17,.35],[0,.17,.353],.038,.038,12);for(const z of[.03,.2]){b.rbox('metal',steel,0,.122,z,.028,.07,.025,.005);tube(b,A,z-.012,z+.012,.032,.17)}
   tube(b,steel,.11,.14,.013,.208);b.rod('metal',steel,[-.02,.07,.0],[-.085,.045,-.01],.008,.008,6);b.ball('metal',dark,-.09,.043,-.01,.018,.018,.018,{rows:4,seg:7});for(const x of[-.022,.022])b.rod('metal',dark,[x,.03,.42],[x*2.6,.0,.6],.007,.007,5);
   m.prism('metal',dark,[[.08,.015],[.16,.015],[.158,-.07],[.088,-.07]],.034);muzzle=.95;fore=[0,-.015,.3];sight=.17}
  else if(id==='launcher'){ // RPG-7: slim steel tube, wooden heat guards, flared rear venturi, side optic and the fat grenade on its stem
   const steelG='#454b40',guard='#6f4526',y=.085;grip(guard);b.prism('metal',dark,[[-.05,.034],[.14,.034],[.13,.008],[.07,.0],[-.03,.0]],.034,0,.005);for(const x of[-1,1])b.rod('metal','#a8afb8',[x*.014,.016,.02],[x*.019,.016,.02],.005,.0045,8);
   tube(b,steelG,-.45,.5,.04,y);tube(b,dark,.47,.51,.046,y);b.rod('metal',steelG,[0,y,-.45],[0,y,-.6],.04,.098,18);tube(b,dark,-.615,-.6,.102,y);tube(b,'#111317',-.617,-.612,.08,y);
   b.rod('metal',steelG,[0,y,-.4],[0,y,-.36],.04,.056,18);tube(b,steelG,-.36,-.23,.056,y);b.rod('metal',steelG,[0,y,-.23],[0,y,-.19],.056,.04,18);
   for(const[z0,z1]of[[-.19,.005],[.02,.17]]){tube(b,guard,z0,z1,.057,y,0,'wood');for(const z of[z0,z1-.012])tube(b,dark,z,z+.012,.06,y)}
   for(let z=-.17;z<.0;z+=.045)tube(b,shade(guard,.7),z,z+.006,.0585,y,0,'wood');
   b.prism('matte',guard,[[.185,.05],[.235,.05],[.222,-.085],[.172,-.078]],.032);tube(b,dark,.17,.25,.047,y);
   b.rbox('metal',dark,.052,.125,.04,.03,.035,.075,.006);b.rbox('metal','#30352d',.078,.158,.05,.05,.058,.12,.012);b.rod('metal',dark,[.078,.165,-.06],[.078,.165,-.01],.022,.026,12);b.rod('matte','#17191c',[.078,.165,-.085],[.078,.165,-.06],.03,.024,12);b.rod('glass','#e08a4a',[.078,.158,.11],[.078,.158,.114],.022,.022,12);
   b.rbox('metal',dark,0,.14,.39,.01,.04,.014,.002);b.rbox('metal',dark,0,.135,.17,.028,.028,.012,.002);
   const olive='#55663a',nose=(col,z0,z1,r0,r1)=>m.rod('matte',col,[0,y,z0],[0,y,z1],r0,r1,18);
   nose('#6b6f66',.5,.56,.03,.03);nose(olive,.56,.66,.036,.08);nose(olive,.66,.73,.08,.08);nose('#c9a44a',.73,.742,.081,.08);nose(olive,.742,.9,.079,.02);nose('#b9bec6',.9,.945,.02,.012);nose(dark,.945,.96,.012,.004);
   muzzle=.53;fore=[0,-.035,.205];sight=.165}
  else if(id==='grenade'){b.ball('matte','#4f6238',0,0,.02,.062,.078,.062,{rows:8,seg:12});for(const y of[-.028,.022])b.loft('matte','#3b4a2b',[[y,.064,.064],[y+.01,.064,.064]],{z:.02,seg:12});b.rod('metal',steel,[0,.07,.02],[0,.105,.02],.024,.022,8);b.prism('metal','#c9a44a',[[.02,.105],[.06,.1],[.092,.03],[.078,.025],[.05,.085],[.02,.09]],.016);b.rod('metal','#d8d8d8',[.025,.102,.02],[.055,.115,.02],.005,.005,5);muzzle=.08;sight=0}
  else if(id==='gravity'){ // An oval red capsule: a caged glowing core, gimbal rings, a cog and pistons behind the shell.
   const c=.02,brass='#c9a44a',ring=(col,r,y,tilt,t)=>{const n=Geo.lo?6:16,p=i=>{const q=i/n*6.2832,u=Math.cos(q)*r,v=Math.sin(q)*r;return[u,y+v*Math.sin(tilt),c+v*Math.cos(tilt)]};for(let i=0;i<n;i++)b.rod('metal',col,p(i),p(i+1),t,t,5)};
   b.ball('glow','#ffd9c4',0,.004,c,.015,.018,.015,{rows:6,seg:10});ring(brass,.036,.004,.7,.0035);ring('#b9bec6',.029,.004,-.9,.003);ring(brass,.024,.004,1.57,.0025);
   b.rod('metal','#8d949e',[0,-.047,c],[0,-.039,c],.024,.024,12);for(let i=0;i<8;i++){const q=i*.7854;b.rbox('metal','#8d949e',Math.sin(q)*.027,-.043,c+Math.cos(q)*.027,.008,.008,.008,.001,[0,q,0])}
   for(let i=0;i<3;i++){const q=i*2.094+.4,x=Math.sin(q)*.022,z=c+Math.cos(q)*.022;b.rod('metal',brass,[x,.036,z],[x,.062,z],.006,.006,7);b.rod('metal','#d8dce2',[x*.8,.02,c+(z-c)*.8],[x,.04,z],.0025,.0025,5)}b.rod('metal','#d8dce2',[0,-.04,c],[0,-.014,c],.004,.004,6);b.rod('metal','#d8dce2',[0,.022,c],[0,.064,c],.004,.004,6);
   b.ball('shell','#ff2f22',0,0,c,.06,.088,.06,{rows:12,seg:20});
   for(const e of[-1,1])b.loft('metal',dark,e<0?[[-.1,.014,.014],[-.092,.03,.03],[-.078,.036,.036],[-.06,.047,.047],[-.056,.045,.045]]:[[.056,.045,.045],[.06,.047,.047],[.078,.036,.036],[.092,.03,.03],[.1,.014,.014]],{z:c,seg:16});
   const m=Geo.lo?3:8;for(let i=0;i<4;i++){const q=i*Math.PI/2+.6,at=j=>{const h=-.9+1.8*j/m,r=Math.cos(h)*.0615;return[Math.sin(q)*r,Math.sin(h)*.09,c+Math.cos(q)*r]};for(let j=0;j<m;j++)b.rod('metal',steel,at(j),at(j+1),.0045,.0045,5)}
   b.rod('matte','#ff4a3a',[0,.098,c],[0,.11,c],.011,.009,10);muzzle=.1;sight=0}
  else{
   if(id==='bandage'){b.rod('cloth','#f1ead8',[-.075,0,.02],[.075,0,.02],.058,.058,14);b.rod('cloth','#d8ceb4',[-.082,0,.02],[.082,0,.02],.022,.022,9);b.rbox('matte','#d04038',0,.052,.02,.03,.015,.06,.004)}
   else if(id==='medkit'){b.rbox('matte','#d9463c',0,0,.02,.26,.18,.1,.025);b.rbox('matte','#f4f1ea',0,0,.073,.1,.032,.008,.003);b.rbox('matte','#f4f1ea',0,0,.074,.032,.1,.008,.003);b.rod('metal',steel,[-.05,.09,.02],[-.04,.125,.02],.009,.009,6);b.rod('metal',steel,[.05,.09,.02],[.04,.125,.02],.009,.009,6);b.rod('metal',steel,[-.04,.125,.02],[.04,.125,.02],.01,.01,6)}
   else{const big=id==='big',r=big?.07:.048;b.loft('glass','#54b8ff',[[-.09,r*.8,r*.8],[-.07,r,r],[.04,r,r],[.075,r*.45,r*.45],[.11,r*.4,r*.4]],{z:.02,seg:big?6:12});b.loft('metal','#d7dce4',[[.11,r*.5,r*.5],[.14,r*.45,r*.45]],{z:.02,seg:10});b.loft('matte','#f4f1ea',[[-.04,r*1.03,r*1.03],[.015,r*1.03,r*1.03]],{z:.02,seg:big?6:12,cap:false})}
   muzzle=.1;sight=0}
  return{body:b,mag:m,muzzle,fore,sight}}
};
