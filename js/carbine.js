'use strict';
// The lever-action carbine: strong single shots, loaded one round at a time, with the hand riding the lever between them.
WEAPONS.leveraction={n:'Lever carbine',kin:'shotgun',cls:'rifle',lever:true,ammo:'medium',dmg:62,rate:.62,mag:8,reload:.44,perShell:true,scope:true,spread:.016,adsSpread:.001,bloom:.012,range:220,falloff:[45,190],head:2,len:1.05,recoil:[[.042,.005],[.044,-.006]],snd:[1300,.28,.5]};
HANDLING.leveraction={...HANDLING.shotgun,cycle:'lever',draw:.26,ads:.17,z:.12,up:.24,settle:9,sway:1};ACTION.port.leveraction=[-.045,.03,.07];
View.BORE.leveraction=.078;Foley.LOUD.leveraction=.85;Foley.CYCLE.leveraction=[[.06,'lever.open'],[.46,'lever.close']];
const Lever={Y:.016,Z:.078,turn:k=>-k*.98,
 // Where the hand on the lever goes when it swings open.
 hand(k){const t=this.turn(k),y=-.075-this.Y,z=.0-this.Z,c=Math.cos(t),s=Math.sin(t);return[0,y*c-z*s-y,y*s+z*c-z]}};
Guns.leveraction=function(A){const K=this.kit(A),{b,m,a,cut,box,tube}=K,w='#633820',w2='#3f2213',g='#2e3339',g2='#3b4148',hide='#38190f',hide2='#4a2316',brass='#d3a448',y=.141;
 b.loft('metal',K.bright,[[-.022,.0035,.004,0,.05],[-.006,.0036,.0045,0,.042],[.018,.004,.006,0,.046]],{seg:8});
 // walnut stock in one piece: the wrist sweeps down into a curved grip, then back to the butt
 cut(b,'wood',w,[[.012,.026],[.004,-.018],[-.018,-.062],[-.048,-.104],[-.082,-.112],[-.1,-.088],[-.128,-.052],[-.2,-.046],[-.385,-.088],[-.385,.05],[-.2,.066],[-.086,.082],[-.07,.03]],.037,.012);cut(b,'matte',K.black,[[-.383,-.091],[-.398,-.09],[-.398,.052],[-.383,.054]],.039,.006);b.rod('matte',K.black,[0,-.108,-.066],[0,-.1155,-.069],.015,.013,9);
 for(const e of[-1,1]){cut(b,'wood',w2,[[-.026,.0],[-.03,-.03],[-.06,-.086],[-.084,-.088],[-.11,-.05],[-.15,-.028],[-.1,.018]],.002,.0006,e*.0186);cut(b,'wood',w,[[-.07,-.004],[-.056,-.03],[-.078,-.058],[-.092,-.032]],.002,.0006,e*.0194)}
 // blued receiver: side port with the bright bolt behind it, loading gate, screws and a spur hammer
 cut(b,'metal',g,[[-.094,.05],[-.066,.016],[.15,.012],[.17,.024],[.17,.09],[.15,.106],[-.05,.106],[-.094,.084]],.038,.007);box(b,'metal',K.black,-.0186,.083,.055,.002,.02,.09);box(b,'metal',K.bright,-.0192,.082,.05,.002,.013,.074);cut(b,'metal',K.black,[[.04,.034],[.052,.028],[.1,.028],[.112,.036],[.1,.052],[.052,.052]],.002,.0006,-.0192);cut(b,'metal',g2,[[.05,.035],[.1,.033],[.102,.046],[.05,.047]],.002,.0006,-.0202);
 for(const e of[-1,1]){for(const[z,q]of[[-.04,.04],[.0,.032],[.146,.035]])b.rod('metal',g2,[e*.017,q,z],[e*.0202,q,z],.0044,.0038,8);box(b,'matte',K.A,e*.0196,.066,.02,.0014,.004,.12)}
 b.cbox('metal',K.dark,0,.096,-.072,.01,.032,.012,{c:.002,rot:[-.85,0,0]});
 // barrel over a full-length tube, capped forend, hooded front sight
 tube(b,g,.165,.735,.0125,.079,.0112);tube(b,K.black,.7335,.7365,.007,.079);tube(b,K.dark,.165,.705,.0112,.0515);tube(b,g2,.703,.71,.0118,.0515);
 cut(b,'wood',w,[[.17,.032],[.19,.02],[.4,.024],[.412,.032],[.412,.072],[.4,.08],[.17,.09]],.046,.014);for(const e of[-1,1])cut(b,'wood',w2,[[.215,.036],[.23,.03],[.36,.034],[.37,.05],[.36,.064],[.225,.068]],.002,.0006,e*.0232);cut(b,'metal',g,[[.408,.029],[.428,.029],[.428,.09],[.408,.09]],.044,.01);cut(b,'wood',w,[[.428,.033],[.452,.036],[.452,.068],[.428,.07]],.034,.01);
 cut(b,'metal',K.dark,[[.69,.088],[.728,.088],[.724,.098],[.694,.098]],.012,.002);cut(b,'metal',K.dark,[[.706,.096],[.714,.096],[.713,.117],[.707,.117]],.003,.0006);for(let i=0;i<7;i++){const u=-.4+i/7*3.94,v=-.4+(i+1)/7*3.94,q=.011;b.rod('metal',K.dark,[Math.cos(u)*q,.106+Math.sin(u)*q,.71],[Math.cos(v)*q,.106+Math.sin(v)*q,.71],.0024,.0024,5)}
 // scope in two rings on a low rail
 box(b,'metal',K.dark,0,.1085,.06,.018,.008,.17);tube(b,K.black,-.055,.17,.0142,y);tube(b,K.black,.17,.205,.0142,y,.0232);tube(b,K.black,.205,.27,.0232,y);tube(b,K.dark,.266,.273,.0243,y);tube(b,K.black,-.09,-.055,.0205,y,.0142);tube(b,K.black,-.15,-.09,.0212,y);tube(b,K.dark,-.128,-.1,.0226,y);b.rod('glass','#7cc8ff',[0,y,.271],[0,y,.2745],.0208,.0208,14);b.rod('glass','#274a66',[0,y,-.1515],[0,y,-.149],.0182,.0182,14);
 for(const z of[.0,.12]){cut(b,'metal',g2,[[z-.011,.108],[z+.011,.108],[z+.011,.159],[z-.011,.159]],.034,.007);for(const e of[-1,1])b.rod('metal',K.bright,[e*.0165,.141,z],[e*.0195,.141,z],.0034,.003,7)}b.rod('metal',K.dark,[0,y+.012,.06],[0,y+.034,.06],.0128,.0118,11);b.rod('metal',K.dark,[-.012,y,.06],[-.034,y,.06],.0128,.0118,11);
 // laced leather cuff with a cheek pad and spare rounds in loops
 cut(b,'cloth',hide,[[-.205,-.052],[-.372,-.09],[-.372,.058],[-.205,.07]],.045,.014);cut(b,'cloth',hide2,[[-.215,.05],[-.36,.04],[-.352,.086],[-.232,.094]],.044,.014);
 for(const e of[-1,1]){cut(b,'cloth',hide2,[[-.222,-.034],[-.36,-.058],[-.36,.022],[-.222,.034]],.003,.001,e*.0228);for(let i=0;i<5;i++){const z=-.238-i*.0265,q=-.004-i*.0035;b.rod('metal',brass,[e*.028,q-.031,z],[e*.028,q+.014,z],.0068,.0066,8);b.rod('metal','#b9713f',[e*.028,q+.014,z],[e*.028,q+.033,z],.0058,.002,8);b.rod('metal','#a87c30',[e*.028,q-.0345,z],[e*.028,q-.031,z],.0074,.0074,8);box(b,'cloth',hide,e*.0292,q-.006,z,.0145,.013,.0172)}}
 for(let i=0;i<5;i++)b.rod('cloth','#1c1210',[-.012,-.063-i*.0075,-.225-i*.031],[.012,-.067-i*.0075,-.238-i*.031],.0028,.0028,5);
 // leather sling from the forend cap to the butt, hanging on the far side
 {const n=11,P=k=>{const u=k/n;return[-.012-Math.sin(u*Math.PI)*.05,.026-u*.112-Math.sin(u*Math.PI)*.15,.42-u*.77]};for(let k=0;k<n;k++){const p=P(k),q=P(k+1),d=[0,1,2].map(i=>q[i]-p[i]),l=Math.hypot(...d);b.cbox('cloth',k%2?'#7d4a32':'#75452e',(p[0]+q[0])/2,(p[1]+q[1])/2,(p[2]+q[2])/2,.021,.0045,l*1.06,{c:.001,rot:[Math.asin(d[1]/l),0,0]})}for(const p of[P(0),P(n)]){b.rod('metal',K.dark,[p[0]-.012,p[1]+.002,p[2]],[p[0]+.012,p[1]+.002,p[2]],.004,.004,6);b.rod('metal',K.dark,[0,p[1]+.012,p[2]],[p[0],p[1],p[2]],.0035,.0035,6)}}
 // the lever: trigger guard in front, long loop for the hand
 const L=[[.078,.016],[.084,-.026],[.07,-.036],[.022,-.034],[.022,-.05],[.03,-.075],[.016,-.112],[-.014,-.137],[-.046,-.142],[-.058,-.128],[-.034,-.1]];for(let i=1;i<L.length;i++)a.rod('metal',i>3?g2:K.dark,[0,L[i-1][1],L[i-1][0]],[0,L[i][1],L[i][0]],.0054,.0054,7);a.rod('metal',K.dark,[-.012,.016,.078],[.012,.016,.078],.008,.008,9);
 return{body:b,mag:m,act:a,pivot:Lever.Y,travel:0,muzzle:.737,fore:[0,.016,.3],sight:y}};
{const gun=View.gun;View.gun=function(id,...r){const g=gun.call(this,id,...r);if(WEAPONS[id]?.lever)g.userData.lever=true;return g};
 const mag=View.moveMag;View.moveMag=function(g,P){mag.call(this,g,P);const u=g.userData;if(!u.lever)return;const t=Lever.turn(P.back||0),z=Lever.Z;u.act.rotation.set(t,0,0);u.act.position.set(0,Lever.Y+Math.sin(t)*z,z-Math.cos(t)*z)};
 const view=Rig.view;Rig.view=function(s){const P=view.call(this,s);if(P.lev)P.right=P.right.map((v,i)=>v+P.lev[i]);return P}}
Object.assign(Foley.SOUNDS,{
 'leveraction.shot':F=>{const d=F.make(1.2);F.hiss(d,0,.018,2.1,7600,4200,'high').hiss(d,0,.2,2.7,2400,300).thump(d,0,.26,2.2,140,38).hiss(d,.03,1,.7,600,120);return F.echo(d,[[.12,.28],[.25,.18]]).done(d,1,2.1)},
 'lever.open':F=>{const d=F.make(.2);F.clack(d,0,.6,1500,.5).clack(d,.07,.5,2300,.4).ring(d,.07,.09,.1,2600);return F.done(d,.6)},
 'lever.close':F=>{const d=F.make(.2);F.clack(d,0,.45,1900,.4).clack(d,.055,.85,1250,.6).ring(d,.055,.08,.09,2100);return F.done(d,.7)}});
