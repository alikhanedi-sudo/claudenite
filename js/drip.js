'use strict';
// Two masked operators and four emotes.
{const K=Kit,add=(id,o)=>OUTFITS[id]={noPack:true,noVest:true,until:'2027-01-17',...o};
 // A dress uniform with no face above it. The badge is the storm bolt of the island, not that of any real service.
 add('nobody',{n:'Captain Nobody',price:600,about:'Dress uniform, silver cords, black balaclava. No name on the file.',color:'#23262d',pants:'#1f2228',boot:'#101114',gear:'#17191d',glove:'#e9e9e4',trim:'#1b1d22',accent:'#d5d9de',beltCol:'#141519',cover:'#15161a',top:'#15161a',collar:0,noKnees:true,noHolster:true,
  head(g){const B='#17181c';K.balaclava(g,B);g.loft('cloth',B,[[.2,.12,.127,0,.001],[.25,.117,.125,0,-.002],[.3,.092,.1,0,-.006],[.336,.03,.036,0,-.008]],{seg:18,sq:2.3});g.loft('cloth',shade(B,1.5),[[.198,.123,.13,0,.001],[.207,.1235,.1305,0,.001]],{seg:18,sq:2.3,cap:false});g.loft('cloth',B,[[-.1,.094,.09],[-.05,.086,.085]],{seg:14,cap:false})},
  extra(J){const t=J.torso,S='#d5d9de',C='#262a31',W='#f2f2ee';
   t.loft('cloth',W,[[.47,.112,.104],[.515,.098,.094],[.55,.09,.086]],{seg:14,cap:false});t.cbox('cloth',W,0,.385,.129,.034,.215,.022,{c:.003,top:[4.2,1],rot:[-.17,0,0]});
   t.cbox('cloth','#0f1013',0,.474,.118,.034,.036,.022,{c:.006,top:[1.25,1],rot:[-.17,0,0]});t.cbox('cloth','#0f1013',0,.375,.142,.05,.17,.01,{c:.003,top:[.52,1],rot:[-.15,0,0]});
   for(const s of[-1,1]){t.cbox('cloth','#30353e',s*.062,.385,.1385,.05,.215,.014,{c:.004,rot:[-.17,s*.12,-s*.27]});t.cbox('cloth','#30353e',s*.098,.425,.131,.05,.05,.013,{c:.004,rot:[-.2,s*.2,-s*.95]});t.cbox('cloth',W,s*.045,.497,.099,.06,.04,.014,{c:.004,rot:[-.35,s*.35,s*.5]});
    // the badge: a silver ring with a bolt through it
    const x=s*.082,y=.365,z=.1475;t.ball('metal',S,x,y,z,.0135,.0135,.005,{rows:4,seg:10});t.rod('metal',S,[x-.018,y+.018,z],[x+.018,y-.018,z],.0032,.0032,4);t.rod('metal',S,[x-.018,y-.018,z],[x+.018,y+.018,z],.0032,.0032,4);t.ball('matte','#1a1c20',x,y,z+.004,.0065,.0065,.003,{rows:3,seg:8});
    // shoulder boards with a silver cord round the edge and one star
    const P=(u,v)=>{const X=.105+u*.135;return[s*X,.5485-u*.036+v*-.004,.01+v*.04*(u>.02?1:.55)]};t.cbox('cloth','#1a1c21',s*.166,.519,.01,.145,.022,.088,{c:.006,rot:[.05,0,-s*.26]});const ring=[[0,.6],[.08,1],[1,1],[1,-1],[.08,-1],[0,-.6],[0,.6]];for(let i=1;i<ring.length;i++)t.rod('metal',S,P(...ring[i-1]),P(...ring[i]),.006,.006,5);t.rod('metal',S,P(.18,0),P(.95,0),.003,.003,4);t.ball('metal',S,...P(.1,0),.009,.007,.009,{rows:4,seg:8});t.ball('metal','#f0d58a',...P(.6,0),.011,.006,.011,{rows:4,seg:5});
    const f=J[s<0?'foreR':'foreL'];f.loft('metal',S,[[-.176,.052,.052],[-.17,.055,.055],[-.164,.052,.052]],{seg:12,cap:false})}
   for(let i=0;i<4;i++)t.ball('metal',S,.012,.26-i*.062,[.147,.137,.127,.123][i],.0085,.0085,.005,{rows:4,seg:8});t.rod('cloth','#15171b',[0,.29,.144],[0,.02,.122],.0025,.0025,4);
   // a braid from the right shoulder to the second button
   let p=null;for(let i=0;i<=8;i++){const k=i/8,q=[-.2+k*.19,.455-k*.16-Math.sin(k*3.14)*.075,.1+Math.sin(k*1.7)*.05];if(p)t.rod('metal',i%2?S:'#aeb4bb',p,q,.0062,.0062,5);p=q}
   K.coat(J,C,{len:.15,trim:'#1b1d22'})}});
 // Lives where the storm has already been: brass goggles, twin filters, tanks on the back.
 add('smog',{n:'Smog',price:650,about:'Storm walker. Amber eyes, twin filters and his own air on his back.',color:'#2f6d68',pants:'#5b4c3b',boot:'#2b211a',gear:'#8a6a3c',glove:'#3a2d22',pad:'#8a6a3c',accent:'#ffb23e',trim:'#24544f',beltCol:'#3a2a1c',cover:'#2c2a29',top:'#24544f',buckle:'#d9a441',
  head(g){const M='#33302f',B='#b98a3e';g.loft('matte',M,[[-.03,.07,.074,0,.012],[.03,.088,.1,0,.018],[.09,.108,.12,0,.012],[.15,.118,.129,0,.004],[.21,.12,.13],[.26,.112,.12,0,-.004],[.3,.08,.09,0,-.008]],{seg:18,sq:2.2});
   for(const s of[-1,1]){const x=s*.05,y=.186;g.rod('metal',B,[x*.98,y,.105],[x*1.08,y+.002,.142],.043,.041,16);g.rod('metal',shade(B,.6),[x*1.08,y+.002,.14],[x*1.09,y+.002,.1445],.036,.036,16);g.ball('glass','#ffa62b',x*1.09,y+.002,.143,.031,.031,.009,{rows:6,seg:16});g.ball('matte','#fff0c8',x*1.09-.01,y+.014,.151,.007,.005,.002,{rows:3,seg:6});
    // the filters sit low at the sides and point down and out
    g.rod('matte',M,[s*.04,.075,.115],[s*.085,.055,.125],.026,.03,12);g.rod('metal','#6f7a6a',[s*.082,.057,.124],[s*.122,.036,.134],.037,.037,14);g.rod('metal',B,[s*.12,.037,.1335],[s*.129,.032,.136],.032,.032,14);for(let i=0;i<3;i++)g.rod('matte','#454e42',[s*(.09+i*.011),.053-i*.006,.126+i*.003],[s*(.093+i*.011),.0515-i*.006,.127+i*.003],.0385,.0385,14)}
   g.rod('matte',shade(M,.8),[0,.085,.125],[0,.078,.158],.03,.024,14);g.rod('metal',B,[0,.078,.156],[0,.0775,.163],.02,.02,12);for(let i=-1;i<2;i++)g.cbox('matte','#1c1b1b',i*.011,.0775,.1635,.004,.024,.004,{c:.001});g.cbox('matte',shade(M,1.3),0,.245,.118,.02,.06,.012,{c:.004,rot:[-.2,0,0]});
   K.hood(g,'#24544f',{rim:'#8a6a3c',r:.02});K.wrap(g,'#b5512e')},
  extra(J){const t=J.torso,B='#b98a3e',L='#6b4a2a';K.zip(J,'#2f6d68',{zip:B});K.coat(J,'#2f6d68',{trim:'#24544f',len:.36});K.belt(J,'#3a2a1c',{buckle:'#d9a441'});
   for(const s of[-1,1]){t.cbox('matte',L,s*.105,.32,.138,.034,.3,.014,{c:.004,rot:[-.1,0,s*.06]});t.cbox('metal',B,s*.105,.3,.148,.042,.02,.01,{c:.003});
    // two air tanks
    t.rod('metal','#5f7f7a',[s*.068,.1,-.205],[s*.068,.4,-.205],.058,.058,14);t.ball('metal','#5f7f7a',s*.068,.4,-.205,.058,.045,.058,{rows:5,seg:14});t.ball('metal','#4b6662',s*.068,.1,-.205,.058,.03,.058,{rows:4,seg:14});t.rod('metal',B,[s*.068,.44,-.205],[s*.068,.475,-.205],.016,.016,8);for(const y of[.17,.33])t.rod('metal',B,[s*.068,y,-.205],[s*.068,y+.02,-.205],.061,.061,14)}
   t.cbox('matte',L,0,.25,-.148,.2,.26,.03,{c:.01});let p=[-.068,.47,-.205];for(let i=1;i<=9;i++){const k=i/9,q=[-.068-Math.sin(k*2.4)*.085,.47+Math.sin(k*3.14)*.05,-.205+k*.2];t.rod('matte',i%2?'#2a2827':'#3d3a38',p,q,.0125,.0125,7);p=q}
   K.pouch(t,-.1,.13,.145,.085,.085,.05,L);K.pouch(t,.1,.13,.145,.085,.085,.05,L);t.rod('metal',B,[.105,.235,.146],[.105,.235,.162],.027,.027,14);t.ball('matte','#f1ead6',.105,.235,.162,.022,.022,.003,{rows:3,seg:12});t.rod('matte','#c23b2a',[.105,.235,.166],[.116,.247,.166],.002,.002,4);
   K.elbows(J,L);K.bracer(J,L,B);K.tail(J,'#b5512e',{side:-1})}});
 Object.assign(EMOTES,{salute:{n:'Sharp Salute',pose:1.1,price:100},shrug:{n:'No Idea',pose:.7,price:100},pushup:{n:'Push-ups',pose:.3,price:200},disco:{n:'Mirrorball',pose:.02,price:200},twist:{n:'The Twist',pose:.25,price:150},sprinkler:{n:'Sprinkler',pose:.45,price:150},backslide:{n:'Backslide',pose:.28,price:300},shred:{n:'Rock Out',pose:.2,price:250},flex:{n:'Show-off',pose:.8,price:100},
  kazak:{n:'Lezginka',pose:7,price:300},gopak:{n:'Gopak',pose:.6,price:300}});
 // A pose may bring a prop. It lives beside the hands, in the upper body's space, with its length laid along a direction.
 {const pose=View.pose;View.pose=function(v,P,dt){pose.call(this,v,P,dt);const p=P.prop,id=p?p.id:'';
  if(id!==(v.propId||'')){if(v.prop)v.prop.parent.remove(v.prop);v.propId=id;v.prop=id?this.gun(id,0):null;if(v.prop)v.hand.parent.add(v.prop)}
  if(p){const[x,y]=p.along,V=(a,b,c)=>new THREE.Vector3(a,b,c).normalize();v.prop.position.set(...p.at);v.prop.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(V(0,0,1),V(y,-x,0),V(x,y,0)))}}}
 const old=Rig.emotePose;Rig.emotePose=function(s){const id=s.emote;if(!['salute','shrug','pushup','kazak','disco','twist','sprinkler','backslide','shred','flex','gopak'].includes(id))return old.call(this,s);
  const t=s.et||0,S=this.SHOULDER,H=this.HIP,sin=Math.sin,cos=Math.cos,P=old.call(this,{emote:'wave',et:0});
  let R,L,pr=[-1,-.6,-.4],pl=[1,-.6,-.4],fl=[.1,0,0],fr=[-.1,0,0];P.shL=[0,0];P.shR=[0,0];P.handL=[0,0,0];P.handR=[0,0,0];P.openL=P.openR=false;
  if(id==='salute'){const T=t%3.6,k=ease(clamp(T/.24,0,1))*(1-ease(clamp((T-2.5)/.3,0,1))),snap=Math.exp(-Math.max(0,T-.24)*11)*sin(Math.max(0,T-.24)*40)*.02*(T<2.5?1:0),br=sin(t*2)*.006;
   P.hips={y:H-.012,x:0,z:0,rot:[0,0,0]};P.torso=[-.03,0,0];P.chest=[-.07+br,0,0];P.head=[-.02,0,snap*2];const c=(a,b)=>a.map((v,i)=>v+(b[i]-v)*k);
   R=c([-.27,-.1,.03],[-.225,.655+snap,.15]);R[2]+=sin(k*3.14)*.18;pr=c([-1,-.5,-.35],[-1,.06,-.02]);P.handR=c([0,0,0],[-.1,.9,.05]);P.openR=true;P.shR=[k*.035,0];L=[.265,-.1,.02];fl=[.055,0,0,0,.22];fr=[-.055,0,0,0,-.22]}
  else if(id==='shrug'){const p=t%2.2,k=ease(clamp(p/.3,0,1))*(1-ease(clamp((p-1.25)/.4,0,1))),w=sin(t*9)*.012*k;P.hips={y:H-.03-k*.02,x:sin(t*1.4)*.02,z:0,rot:[0,0,sin(t*1.4)*.03]};P.torso=[-.03*k,0,0];P.chest=[-.05*k,0,0];P.head=[.03*k,sin(t*2.8)*.28*k,.2*k];P.shL=P.shR=[k*.07,0];
   R=[-.31-k*.19,-.06+k*.36+w,.05+k*.22];L=[.31+k*.19,-.06+k*.36+w,.05+k*.22];pr=[-1+k*.6,-.8,-.3];pl=[1-k*.6,-.8,-.3];P.openL=P.openR=k>.2;P.handR=[-.5*k,0,-1.1*k];P.handL=[-.5*k,0,1.1*k];fl=[.14,0,.02,0,.2];fr=[-.14,0,0,0,-.2]}
  else if(id==='pushup'){const c=.5-.5*cos(t*4.6),lean=1.32+c*.13,y=.6-c*.2;
   // flat as a plank from heel to head, all the work in the elbows
   P.hips={y:y-.04,x:0,z:-.18,rot:[lean,0,0]};P.torso=[0,0,0];P.chest=[-.05,0,0];P.head=[-.62+c*.2,0,0];P.legL=[.03,0,.05];P.legR=[.03,0,-.05];P.shinL=[.03,0,0];P.shinR=[.03,0,0];P.footL=[.25,0,0];P.footR=[.25,0,0];fl=fr=null;
   const d=.55-c*.235;R=[-.3-c*.03,.43+c*.04,d];L=[.3+c*.03,.43+c*.04,d];pr=[-1,-.7,-.45];pl=[1,-.7,-.45];P.handR=[-1.35,0,0];P.handL=[-1.35,0,0];P.openL=P.openR=true}
  else if(id==='disco'){const w=t*Math.PI*2,k=ease(clamp((.5-.5*cos(w))*1.8-.4,0,1)),m=(a,b)=>a.map((v,i)=>v+(b[i]-v)*k),b=Math.abs(sin(w));
   // point to the sky, then down across the body, hip swinging the other way; the free hand stays on the hip
   P.hips={y:H-.05-b*.03,x:.06-k*.12,z:0,rot:[0,.12-k*.24,-.09+k*.18]};P.torso=[-.04+k*.1,-.15+k*.4,.05-k*.1];P.chest=[-.08+k*.14,-.12+k*.3,.06-k*.12];P.head=[-.22+k*.34,-.4+k*.75,0];
   R=m([-.5,.93,.08],[.06,-.02,.3]);pr=m([-1,-.4,-.3],[-1,-.5,-.2]);P.openR=false;P.handR=[0,0,.1];L=[.23,.02,.05];pl=[1,.1,-.7];P.handL=[.5,0,.4];fl=[.17,0,0,0,.18];fr=[-.17,k*.035,.03,k*.55,-.18]}
  else if(id==='twist'){const a=sin(t*6.6),dip=.5-.5*cos(t*1.8);
   // hips one way, shoulders the other, sinking down and coming up again
   P.hips={y:H-.09-dip*.13,x:a*.03,z:0,rot:[.08,a*.55,0]};P.torso=[.06+dip*.08,-a*.3,a*.04];P.chest=[0,-a*.42,a*.05];P.head=[-.08,a*.18,0];
   R=[-.28+a*.1,.13,.27+a*.17];L=[.28+a*.1,.13,.27-a*.17];pr=[-1,-.6,-.2];pl=[1,-.6,-.2];fl=[.13,0,.02,0,a*.45+.08];fr=[-.13,0,-.02,0,a*.45-.08]}
  else if(id==='sprinkler'){const p=(t/2.4)%1,n=7,u=clamp(p/.72,0,1)*n,step=Math.min(n,Math.floor(u)+ease(clamp((u%1)*3,0,1))),a=-.5+(p<.72?step/n:1-ease((p-.72)/.28))*1.9,tick=p<.72?Math.exp(-(u%1)*7)*sin(Math.min(1,(u%1)*5)*Math.PI/2):0;
   // one hand behind the head, the other arm ratcheting round, then whipping back
   P.hips={y:H-.04-tick*.045,x:0,z:0,rot:[0,-a*.12,0]};P.torso=[-.02,-a*.24,0];P.chest=[-.05-tick*.04,-a*.3,0];P.head=[-.04+tick*.12,-a*.2,0];
   R=[-.245-sin(a)*.54,.45+tick*.02,cos(a)*.54];pr=[-1,-.5,-.2];P.handR=[0,0,0];P.openR=true;L=[.1,.6,-.1];pl=[1,.5,0];P.handL=[-.4,0,-.3];P.openL=true;P.shL=[.04,0];fl=[.16,0,.03,0,.2];fr=[-.16,0,-.03,0,-.2]}
  else if(id==='backslide'){const foot=(off,x)=>{const p=(t/1.15+off)%1,back=p<.5,q=back?p*2:(p-.5)*2;
     // flat and sliding back, then up on the toes and drawn forward again
     return[x,back?0:sin(q*Math.PI)*.045,back?.2-q*.42:-.22+ease(q)*.42,back?0:sin(Math.min(1,q*1.15)*Math.PI)*.8,0]},a=sin(t/1.15*Math.PI*2);
   P.hips={y:H-.055+Math.abs(a)*.012,x:a*.015,z:0,rot:[.05,1.3+a*.08,0]};P.torso=[.07,-a*.1,0];P.chest=[.03,-a*.14,0];P.head=[.08,-.85,0];
   R=[-.28,-.13+Math.max(0,a)*.09,.02+a*.3];L=[.28,-.13+Math.max(0,-a)*.09,.02-a*.3];pr=[-.3,0,-1];pl=[.3,0,-1];fl=foot(0,.11);fr=foot(.5,-.11)}
  else if(id==='shred'){const beat=Math.max(0,sin(t*8.4)),strum=sin(t*17),big=.5-.5*cos(t*1.3);
   // a guitar across the body: one hand up the neck, the other strumming over it, head banging on the beat
   P.hips={y:H-.09-big*.06-beat*.015,x:0,z:.02,rot:[-.04,-.18,0]};P.torso=[-.04-big*.07,.04,0];P.chest=[-.05-big*.08+beat*.07,.04,0];P.head=[-.08+beat*.45,.12,0];
   L=[.3,.21,.2];pl=[.6,-1,-.2];P.handL=[-.4,0,.5];R=[-.13,.08+strum*.07,.27];pr=[-1,-.1,-.4];P.handR=[strum*.35,0,.3];fl=[.21,0,.09,0,.35];fr=[-.2,beat*.035,-.11,beat*.35,-.3];
   P.prop={id:'pickaxe-guitar',at:[.48,.33,.2],along:[-.89,-.45]}}
  else if(id==='flex'){const p=t%3.6,k=ease(clamp((p-1.7)/.3,0,1))*(1-ease(clamp((p-3.25)/.3,0,1))),m=(a,b)=>a.map((v,i)=>v+(b[i]-v)*k),squeeze=sin(t*13)*.012;
   // both biceps to the front, then a turn side-on for the big chest
   P.hips={y:H-.03-k*.03,x:0,z:0,rot:[0,k*.5,0]};P.torso=[-.04,k*.25,0];P.chest=[-.14+squeeze,k*.2,0];P.head=[-.08,-k*.75,.08*(1-k)];P.shL=P.shR=[.035+squeeze,0];
   R=m([-.37,.66+squeeze,.06],[.04,.2,.27]);L=m([.37,.66+squeeze,.06],[.14,.19,.25]);pr=m([-1,-.55,0],[-1,-.3,0]);pl=m([1,-.55,0],[1,-.6,-.1]);P.fistL=P.fistR=true;P.handR=[-.6*(1-k),0,.5*(1-k)];P.handL=[-.6*(1-k),0,-.5*(1-k)];fl=[.15,0,k*.1,0,.2];fr=[-.15,k*.02,-.02,k*.4,-.2]}
  else if(id==='gopak'){// Gopak. 32 beats of .45s, the length of its music: squat kicks, heel digs, side kicks, a turn, split jumps, fast kicks.
   const b=(t/.45)%32,mix=(a,c,k)=>a.map((v,i)=>v+(c[i]-v)*k),part=b<8?0:b<12?1:b<16?2:b<20?3:b<24?4:b<28?5:b<31?6:7,from=[0,8,12,16,20,24,28,31][part],k=ease(clamp((b-from)/.4,0,1));
   const fold=[[.11,.25,.27],[-.11,.31,.25]],hips=[[-.23,.03,.06],[.23,.03,.06]],wide=[[-.78,.46,.06],[.78,.46,.06]],up=[[-.55,.8,.08],[.55,.8,.08]];
   const arms=[fold,hips,wide,fold,wide,up,fold,wide],was=arms[(part+7)%8],now=arms[part];R=mix(was[0],now[0],k);L=mix(was[1],now[1],k);
   const low=part===0||part===2||part===3||part===6,rate=part===6?2:1,n=Math.floor(b*rate),u=b*rate-n,side=n%2?-1:1,kick=ease(clamp(u/.3,0,1))*(1-ease(clamp((u-.65)/.35,0,1)));
   let x=0,turn=0,y=H-.05,lean=0,f;
   if(low){// down on one foot, the other leg thrown out straight, changing every beat
    const out=part===3;y=.47+Math.sin(u*Math.PI)*.09;lean=out?0:-.06;f=s=>s===side?(out?[s*(.14+kick*.66),.05+kick*.24,.05,-.3*kick,s*(.3+kick*.6)]:[s*.11,.05+kick*.27,.08+kick*.7,-.55*kick,s*.1]):[s*.12,.05,-.02,.6,s*.3]}
   else if(part===1){// up again: heel dug out to one side, then the other
    y=H-.09+Math.sin(u*Math.PI)*.05;x=-side*.06*kick;f=s=>s===side?[s*(.12+kick*.34),kick*.03,kick*.16,-.55*kick,s*.45*kick]:[s*.11,0,0,0,s*.15]}
   else if(part===4){turn=Math.PI*4*ease((b-20)/4);const a=Math.sin(b*Math.PI*2);y=H-.07+Math.abs(a)*.05;const c=Math.cos(turn),d=Math.sin(turn);
    f=s=>{const X=s*.1,Z=Math.cos(b*Math.PI*2)*s*.09;return[X*c+Z*d,Math.max(0,a*s)*.14+.03,Z*c-X*d,.5,turn+s*.15]}}
   else if(part===5){// a leap every two beats, legs flung apart
    const j=(b%2)/2,air=j<.3?0:Math.sin((j-.3)/.7*Math.PI);y=j<.3?H-.12-Math.sin(j/.3*Math.PI)*.2:H-.12+air*.5;f=s=>[s*(.12+air*.5),air*.6,air*.12,air*.7,s*(.2+air*.4)]}
   else{// the finish: low, one heel out, arms thrown wide
    y=H-.09-k*.34;f=s=>s>0?[.12+k*.5,.04*k,k*.3,-.6*k,.6*k]:[-.12,.04*k,-.1*k,.6*k,-.3]}
   const bounce=Math.abs(Math.sin(b*Math.PI));P.hips={y,x,z:0,rot:[0,turn,x*.3]};P.torso=[lean,0,0];P.chest=[-.09,0,0];P.head=[-.08,part===1?side*.2*kick:0,part===1?-side*.14*kick:0];P.shL=P.shR=[.02,0];
   const lift=low?bounce*.02:0;R=[R[0],R[1]+lift,R[2]];L=[L[0],L[1]+lift,L[2]];pr=part===1?[-1,0,-.5]:[-1,-.35,-.2];pl=part===1?[1,0,-.5]:[1,-.35,-.2];P.openL=P.openR=part===4||part===7;fl=f(1);fr=f(-1)}
  else{// Lezginka. 32 beats of .42s, the length of its music: glide one way, glide back, the eagle, sharp changes, two turns, down on a knee, up on the toes.
   const b=(t/.42)%32,mix=(a,c,k)=>a.map((v,i)=>v+(c[i]-v)*k);
   // arms: out is straight to the side at the shoulder; in is bent across the chest; both in fists
   const out=s=>[s*.8,.47,.03],across=s=>[-s*.03,.36,.25],wing=s=>[s*.76,.6,.02],high=s=>[s*.5,.82,.1];
   const RO=[out(-1),across(1),-.55,.3],LO=[across(-1),out(1),.55,-.3],WING=[wing(-1),wing(1),0,0];
   // from this beat on: [beat, right hand, left hand, head turn, body turn]
   const keys=[[0,...RO],[8,...LO],[16,...WING],[20,...RO],[21,...LO],[22,...RO],[23,...LO],[24,...WING],[28,...RO],[30,high(-1),across(1),.25,0]];
   let n=keys.length-1;while(keys[n][0]>b)n--;const A=keys[(n+keys.length-1)%keys.length],B=keys[n],k=ease(clamp((b-B[0])/.35,0,1));
   const hand=mix(A[1],B[1],k),hand2=mix(A[2],B[2],k),look=A[3]+(B[3]-A[3])*k;
   const eagle=b>=16&&b<20,spin=b>=24&&b<28,drop=ease(clamp((b-28)/.3,0,1))*(1-ease(clamp((b-30)/.3,0,1))),tall=ease(clamp((b-30.2)/.4,0,1))*(1-ease(clamp((b-31.6)/.4,0,1)));
   const x=b<8?.4*sin(b*Math.PI/8):b<16?-.4*sin((b-8)*Math.PI/8):0,turn=A[4]+(B[4]-A[4])*k+(spin?Math.PI*4*ease((b-24)/4):0)+(eagle?sin((b-16)*Math.PI/2)*.45:0);
   // three small quick steps to the beat, all of it on the balls of the feet
   const w=b*3*Math.PI,a=sin(w),busy=(1-drop)*(1-tall),lift=(eagle?.13:.075)*busy,q=Math.abs(cos(w));
   P.hips={y:H-.035+q*.014*busy-drop*.37+tall*.055-(eagle?.05:0),x,z:0,rot:[0,turn,-a*.018*busy]};
   P.torso=[-.04,0,0];P.chest=[-.11-tall*.04,A[3]*.0+look*.12,0];P.head=[-.1,look,0];P.shL=P.shR=[.03,0];
   const bob=eagle?sin(b*Math.PI)*.09:sin(w)*.008*busy;R=[hand[0],hand[1]+bob,hand[2]];L=[hand2[0],hand2[1]+bob,hand2[2]];pr=[-1,.2,-.35];pl=[1,.2,-.35];P.handR=[0,0,.12];P.handL=[0,0,-.12];
   const foot=s=>{const up=Math.max(0,a*s),kn=drop*(s<0?1:0),fx=s*(.085+drop*.05),fz=cos(w)*s*.075*busy+drop*(s<0?-.44:.24),c=cos(turn),d=sin(turn);
    return[x+fx*c+fz*d,up*lift+tall*.085+kn*.05+(1-drop)*.03,fz*c-fx*d,(.5+up*.3)*(1-drop)+tall*.45+kn*1.15,turn+s*.12]};
   fl=foot(1);fr=foot(-1)}
  if(fl){delete P.footL;delete P.footR;this.reach(P,1,fl);this.reach(P,-1,fr)}
  P.armR=this.ik([-S[0],S[1]+P.shR[0],S[2]+P.shR[1]],R,pr);P.armL=this.ik([S[0],S[1]+P.shL[0],S[2]+P.shL[1]],L,pl);return P}}
BOTWEAR.push('nobody','smog','');
