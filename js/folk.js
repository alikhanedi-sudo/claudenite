'use strict';
// Traditional dress. Kozak: vyshyvanka, sharovary, a wide sash and red boots. Nokhcho: chokha with gazyrs over a beshmet, kinzhal and papakha.
{const K=Kit,T=Tailor,S=Skull,lean=()=>Geo.lo||Geo.mid,add=(id,o)=>OUTFITS[id]={noPack:true,noVest:true,plain:true,patch:0,until:'2027-01-24',price:500,...o},
 ring=(n,f)=>Array.from({length:n},(_,i)=>f(i/n*Math.PI*2,i)),flat=[0,0,0],
 // a little cross-stitch diamond with a light heart, lying on the chest
 stitch=(g,c,x,y,r,off,o={})=>{T.pad(g,'cloth',c,x,y,r,r*1.25,off,{sq:1.25,n:8,...o});if(r>.012)T.pad(g,'cloth','#f6f2e6',x,y,r*.42,r*.52,off+.0016,{sq:1.25,n:8,...o})},
 // the same row of diamonds round an arm
 cuffs=(g,y,rx,rz,R,B)=>{for(const[q,c]of[[-.019,R],[.019,R],[-.026,B],[.026,B]])g.cloth('cloth',c,[[y+q-.0025,rx+.0012,rz+.0012],[y+q+.0025,rx+.0012,rz+.0012]],{seg:18,sq:2.15});if(!lean())for(let i=0;i<10;i++){const a=i/10*Math.PI*2,u=[Math.sin(a),Math.cos(a)],P=[[0,.013],[.011,0],[0,-.013],[-.011,0]].map(([d,h])=>[u[0]*(rx+.003)+u[1]*d,y+h,u[1]*(rz+.003)-u[0]*d]);g.quad('cloth',i%2?B:R,P[3],P[2],P[1],P[0],Array(4).fill([u[0],0,u[1]]))}},
 whiskers=(g,col,down)=>{for(const s of[-1,1])for(let i=0;i<3;i++)g.tube('hair',shade(col,[1,1.18,.86][i]),[[.003,.103-i*.003],[.02,.103-i*.0035],[.038,.093-i*.004],[.05,.075-i*.003],[.054+i*.002,.052-down*.3],[.052+i*.003,.045-down]].map(([x,y],k)=>[s*x,y,S.z(x,Math.max(.04,y),.0095-i*.0015)+(k>3?.004:0)]),[[.005,.005],[.0088,.008],[.0085,.0075],[.0068,.006],[.0045,.004],[.0008,.0008]],{seg:7})};
 // soft leather boots to the knee: no laces, a narrow foot, creases round the ankle, a low heel
 Kit.softBoots=(J,col,toe=0)=>{for(const n of['shinL','shinR']){const g=J[n],D=shade(col,.7),bar=(c,r,sq=2.3)=>g.loft('leather',c,r.map(([z,w,h,y])=>[z,w,h,0,-y]),{seg:14,sq,sub:2,rot:[Math.PI/2,0,0]});
  g.cloth('leather',col,[[-.425,.05,.062,0,-.004],[-.395,.0525,.064,0,-.002],[-.37,.057,.066],[-.35,.0555,.0645],[-.33,.0605,.069],[-.31,.0595,.068],[-.26,.066,.0755],[-.19,.0745,.085,0,-.006],[-.13,.0785,.0895,0,-.007],[-.09,.0795,.088,0,-.004]],{seg:20,sq:2.1,sub:2,lip:1,t:.007,folds:[.03,62,n==='shinL'?1:4],env:y=>clamp((-.24-y)*8,0,1)});
  g.cloth('leather',shade(col,1.25),[[-.1,.0808,.0898,0,-.005],[-.087,.0812,.0898,0,-.004]],{seg:20,sq:2.1,lip:1,hem:1,t:.006});
  bar(col,[[-.08,.022,.024,-.425],[-.07,.044,.044,-.42],[-.02,.05,.06,-.41],[.03,.053,.056,-.414],[.08,.0555,.042,-.43],[.125,.051,.031,-.438+toe*.2],[.165,.036,.022,-.442+toe*.6],[.19,.012,.01,-.436+toe]]);
  bar(D,[[-.084,.028,.012,-.463],[-.07,.047,.013,-.464],[-.03,.05,.012,-.464],[.03,.052,.009,-.466],[.09,.058,.009,-.468],[.14,.05,.008,-.468+toe*.25],[.178,.03,.006,-.462+toe*.7]],2.8);g.cbox('leather',shade(col,.5),0,-.474,-.052,.082,.018,.056,{c:.005})}};
 add('kozak',{n:'Kozak',about:'A Cossack in Ukrainian dress: embroidered vyshyvanka, wide sharovary, red sash and boots, and the oseledets lock. Born to dance the Gopak.',
  color:'#f1ede1',pants:'#274a96',boot:'#a3222a',skin:'#dba47c',glove:'#dba47c',pad:'#cf9770',trim:'#f1ede1',accent:'#b8232c',wear:'tuck',belt:0,top:'#dba47c',feet:J=>K.softBoots(J,'#a3222a',.022),
  face:{jaw:1.12,chin:1.12,cheek:1.05,nose:1.18,brow:[.16,-.002,1.45],brows:'#2e2019',lid:.24,smile:.25,eye:'#4a7396'},
  head(g){const H='#33241b';
   // the oseledets: one long lock from a shaven crown, thrown over to the left ear
   for(let i=0;i<5;i++)g.tube('hair',shade(H,[1,1.2,.85,1.1,.92][i]),[[.012,.336,.035-i*.016],[.05,.341,.045-i*.015],[.092,.312,.04-i*.013],[.126,.25,.03-i*.011],[.136,.185,.026-i*.009],[.131,.125+i*.006,.03-i*.008]],[[.008,.005],[.013,.009],[.0135,.009],[.012,.0085],[.009,.007],[.001,.001]],{seg:7,out:[1,.6,0]});
   whiskers(g,H,.035);g.tube('metal','#f0c14a',ring(12,a=>[.121,.112+Math.cos(a)*.013,-.004+Math.sin(a)*.013]),[.0026,.0026],{seg:5,loop:1,mid:[.121,.112,-.004]})},
  extra(J){const t=J.torso,h=J.hips,R='#b8232c',B='#22222a',P='#274a96';
   // the embroidered front, collar and cuffs
   for(const s of[-1,1]){T.band(t,'cloth',R,[[s*.052,.13],[s*.052,.28],[s*.05,.44]],.007,.0045);T.band(t,'cloth',B,[[s*.06,.13],[s*.06,.28],[s*.058,.44]],.004,.0045)}
   if(!Geo.lo)for(let i=0;i<8;i++){const y=.15+i*.039;stitch(t,i%2?B:R,0,y,.0165,.0065);for(const s of[-1,1])stitch(t,i%2?R:B,s*.031,y+.0195*(i<7?1:0),.0085,.0065)}
   t.cloth('cloth','#f6f2e6',[[.485,.104,.101],[.52,.106,.102],[.55,.099,.094]],{seg:18,sq:2.1,lip:1,t:.011});for(const[y,c]of[[.5,R],[.518,B],[.536,R]])t.cloth('cloth',c,[[y-.004,.107,.1035],[y+.004,.107,.1035]],{seg:18,sq:2.1});
   for(const s of[-1,1])t.tube('cloth',R,[[s*.006,.49,.112],[s*.016,.45,.13],[s*.02,.4,.146]],[[.003,.003],[.003,.003],[.006,.006]],{seg:5});
   for(const n of['armL','armR'])cuffs(J[n],-.2,.0622,.0648,R,B);for(const n of['foreL','foreR'])cuffs(J[n],-.108,lean()?.0535:.0495,lean()?.0555:.0512,R,B);
   // sharovary: as wide as they come, falling over the boots
   for(const[s,n]of[[1,'L'],[-1,'R']]){J['leg'+n].cloth('matte',P,[[-.47,.112,.124],[-.42,.128,.138],[-.3,.134,.143],[-.16,.128,.136],[-.04,.114,.12],[.04,.084,.09]],{seg:22,sq:2.1,sub:2,folds:[.085,9,s*3],env:y=>clamp((y+.42)*7,0,1),loose:true});
    J['shin'+n].mark('wide'+n,()=>J['shin'+n].cloth('matte',P,[[-.3,.084,.09],[-.285,.108,.116],[-.25,.134,.143],[-.17,.142,.151],[-.06,.134,.144],[.03,.122,.13],[.06,.1,.106]],{seg:22,sq:2.1,sub:2,hem:1,t:.013,folds:[.1,9,s*3],env:y=>clamp((-.02-y)*8,0,1),loose:true}))}
   // the sash, wound three times, with its ends hanging at the hip
   for(let i=0;i<3;i++)h.cloth('cloth',[R,shade(R,.88),shade(R,1.1)][i],[[.012+i*.034,.196,.14],[.018+i*.034,.206,.15],[.034+i*.034,.21,.154],[.048+i*.034,.204,.148],[.054+i*.034,.194,.138]],{seg:22,sq:2.4,sub:2,folds:[.018,40,i*2],loose:true});
   h.ball('cloth',shade(R,1.05),.12,.06,.146,.032,.034,.024,{rows:6,seg:10});h.mark('coat',()=>{for(let i=0;i<2;i++){const x=.118+i*.034,e=-.3+i*.055;h.sheet('cloth',i?shade(R,.86):R,7,5,(j,k)=>{const q=j/6;return[x+(k/4-.5)*(.05+q*.022)+q*.018,.055+(e-.055)*q,.164+q*.052-i*.012+Math.sin(k*1.6+q*3)*.004]},{back:shade(R,.6),t:.004});h.sheet('cloth','#f0c14a',2,5,(j,k)=>[x+(k/4-.5)*.074+.018,e+.006-j*.035,.218-i*.012+Math.sin(k*1.6+3)*.004],{back:'#c99a2e',t:.005})}})}});
 add('nokhcho',{n:'Nokhcho',about:'A Chechen in traditional dress: long black chokha with silver gazyrs, ivory beshmet, a kinzhal on the belt and a tall papakha. Born to dance the Lezginka.',
  color:'#24262c',pants:'#1c1e23',boot:'#141416',skin:'#d3a07c',glove:'#d3a07c',pad:'#c69370',trim:'#ece5d3',accent:'#c9ced6',wear:'suit',belt:0,top:'#3a3533',feet:J=>K.softBoots(J,'#141416'),
  face:{jaw:1.08,chin:1.1,cheek:.98,nose:1.16,brow:[.2,-.002,1.4],brows:'#1d1512',lid:.26,eye:'#5a4630'},
  head(g){K.hair(g,'#1d1512','under');K.beard(g,'#1d1512',{len:.045});whiskers(g,'#1d1512',-.012);K.papakha(g,'#3a3533',1.3)},
  extra(J){const t=J.torso,h=J.hips,C='#24262c',V='#ece5d3',M='#c9ced6',D='#141416',L=lean();
   // the beshmet shows in the open neck: a standing collar and a row of small knots
   const W=y=>.008+clamp((y-.19)/.27,0,1)*.058;t.sheet('cloth',V,L?4:9,L?3:7,(j,i)=>{const y=.19+j/(L?3:8)*.285,x=(i/(L?2:6)*2-1)*W(y);return[x,y,T.z(x,y)+.0055]},{});
   t.cloth('cloth',V,[[.475,.108,.105],[.52,.107,.103],[.556,.1,.095]],{seg:20,sq:2.1,lip:1,t:.012});for(const s of[-1,1])T.band(t,'metal',M,[[s*.009,.185],[s*W(.27),.27],[s*W(.36),.36],[s*W(.45),.45]],.008,.008,{t:.004});
   if(!L)for(let i=0;i<8;i++)t.ball('metal',M,0,.22+i*.038,i<7?T.z(0,.22+i*.038)+.009:.108,.0055,.0055,.004,{rows:4,seg:8});
   // gazyrs: a row of silver-capped cartridge tubes on each side of the chest
   for(const s of[-1,1]){T.pad(t,'cloth',shade(C,1.5),s*.112,.334,.052,.036,.009,{sq:6});T.band(t,'metal',M,[[s*.062,.312],[s*.112,.314],[s*.16,.316]],.006,.0205,{t:.003});if(Geo.lo)continue;
    for(let i=0;i<7;i++){const x=s*(.07+i*.0142),y=.337+i*.0008,z=q=>T.z(x,q)+.014;t.rod('leather',D,[x,y-.036,z(y-.036)],[x,y+.03,z(y+.03)],.0062,.0062,7);t.rod('metal',M,[x,y+.028,z(y+.028)],[x,y+.05,z(y+.05)],.0066,.0058,8);t.ball('metal',M,x,y+.052,z(y+.052),.0052,.005,.0052,{rows:4,seg:7})}}
   // the skirt of the chokha: tight at the waist, wide at the knee, open down the front
   h.mark('coat',()=>{const gap=y=>.012+Math.max(0,.05-y)*.17,F={seg:26,sq:2.3,gap,loose:true,folds:[.055,7,1],env:y=>clamp((.06-y)*4,0,1)};
    h.cloth('cloth',C,[[-.4,.292,.232,0,-.012],[-.3,.274,.212,0,-.01],[-.18,.25,.186,0,-.006],[-.06,.226,.162],[.03,.208,.146],[.115,.194,.136]],{...F,sub:2,hem:1,t:.012,lining:'#15161a'});
    h.cloth('metal',shade(M,.8),[[-.396,.2935,.2335,0,-.012],[-.388,.2925,.2325,0,-.012]],F)});
   // wide sleeves over the beshmet's cuffs
   for(const n of['foreL','foreR']){J[n].cloth('cloth',C,[[-.138,.066,.068],[-.1,.0635,.0655],[-.04,.0615,.064],[.01,.0585,.061],[.035,.048,.05]],{seg:18,sub:2,hem:1,t:.009,lining:'#8f8a7d'});J[n].cloth('metal',shade(M,.8),[[-.136,.0668,.0688],[-.13,.0668,.0688]],{seg:18})}
   // the belt with its silver plates, and the kinzhal across the front
   K.belt(J,D,{buckle:M,pouches:0});if(!L)for(const s of[-1,1])for(let i=0;i<4;i++){const a=s*(.42+i*.3);h.cbox('metal',M,Math.sin(a)*.214,.069,Math.cos(a)*.164,.022,.036,.007,{c:.003,rot:[0,a,0]})}
   const q=-.42,c=Math.cos(q),d=Math.sin(q),at=(u,y)=>[.035+u*c-y*d,.075+u*d+y*c,.196-y*.09*(y<0?1:0)],bar=(s,col,y,w,l,z,o={})=>{const p=at(0,y);h.cbox(s,col,p[0],p[1],p[2],w,l,z,{c:.004,rot:[y<0?-.08:0,0,q],...o})};
   for(const s of[-1,1])h.strap('leather',D,[[.03+s*.03,.075,.17],[.045+s*.012,.045,.19],[.03,.03,.195]],.012,.004,[0,.07,0]);
   bar('leather',D,-.13,.046,.26,.018,{top:[1.15,1]});for(const[y,l]of[[-.012,.034],[-.09,.014],[-.235,.05]])bar('metal',M,y,y<-.2?.044:.056,l,.023);{const p=at(0,-.268);h.ball('metal',M,p[0],p[1],p[2],.009,.009,.009,{rows:5,seg:8})}
   bar('leather','#1f1a18',.055,.022,.075,.02);bar('metal',M,.015,.05,.018,.024);bar('leather','#1f1a18',.1,.044,.03,.02,{top:[.6,1]});for(const y of[.04,.092]){const p=at(0,y);h.ball('metal',M,p[0],p[1],p[2]+.011,.008,.008,.005,{rows:4,seg:8})}}});
 BOTWEAR.push('kozak','nokhcho')}
