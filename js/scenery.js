'use strict';
// Scenery models, built once each and drawn instanced. All face +z and stand on y=0.
const Scenery={
 cache:{},
 // The chest sits on y=0 with its front toward +z. The lid's origin is its hinge.
 chestBody(big){const g=new Geo(),m='matte',wood=big?'#2f5f9e':'#7a4a28',dark=big?'#1d3c66':'#5a3418',metal=big?'#d8e2ee':'#f2b632',b=(c,x,y,z,w,h,d,r)=>g.rbox(m,c,x,y,z,w,h,d,r||.02);
  b(wood,0,.31,0,1.08,.46,.72,.05);for(const y of[.22,.39])b(dark,0,y,0,1.1,.025,.74,.005);
  b(metal,0,.54,0,1.14,.07,.78);b(metal,0,.1,0,1.14,.08,.78);for(const x of[-.53,.53])for(const z of[-.35,.35])b(metal,x,.32,z,.1,.52,.1);for(const x of[-.28,.28])b(metal,x,.32,.362,.09,.46,.03,.008);
  b(metal,0,.4,.385,.24,.26,.05,.03);b('#3a2a12',0,.39,.415,.05,.1,.02,.008);b('#24150a',0,.572,0,.98,.012,.62,.004);for(const[x,z]of[[-.3,.05],[-.14,-.12],[.04,.1],[.22,-.06],[.34,.14],[-.02,-.02]])b('#ffd34d',x,.588,z,.15,.035,.15,.015);for(const x of[-.46,.46])for(const z of[-.28,.28])b(dark,x,.04,z,.14,.08,.14,.02);return g},
 chestLid(big){const g=new Geo(),m='matte',wood=big?'#3a74bd':'#8c5830',metal=big?'#d8e2ee':'#f2b632',arch=(c,x,w,grow)=>g.prism(m,c,[[-.02-grow,0],[.78+grow,0],[.77+grow,.11],[.64,.22+grow],[.38,.27+grow],[.12,.22+grow],[-.01-grow,.11]],w,x,.015);
  arch(wood,0,1.08,0);for(const x of[-.52,-.28,.28,.52])arch(metal,x,.1,.018);for(const z of[0,.76])g.rbox(m,metal,0,.02,z,1.14,.05,.07,.01);for(const x of[-.54,.54])g.rbox(m,metal,x,.02,.38,.07,.05,.8,.01);g.rbox(m,metal,0,.04,.79,.2,.14,.05,.03);return g},
 make(k){return this.cache[k]||(this.cache[k]=this.build(k))},
 // A clump of leaves: a shaded core with pointed leaves standing off it, all lit as one soft ball.
 foliage(g,col,x,y,z,r,count,seed){g.ball('matte',shade(col,.82),x,y,z,r*.7,r*.6,r*.7,{rows:5,seg:9});
  if(Geo.lo)count=6;for(let i=0;i<count;i++){const up=1-2*(i+.5)/count,a=i*2.39996+seed,q=Math.sqrt(1-up*up),n=[Math.cos(a)*q,up*.82,Math.sin(a)*q],k=1+jit(i,seed,1)*.34,p=[x+n[0]*r*.82*k,y+n[1]*r*.82*k,z+n[2]*r*.82*k],
    l=Math.hypot(n[2],n[0])||1,t=[-n[2]/l,0,n[0]/l],u=[n[1]*t[2]-n[2]*t[1],n[2]*t[0]-n[0]*t[2],n[0]*t[1]-n[1]*t[0]],sz=r*(.3+jit(seed,i,2)*.12),
    at=(a1,b1,c1)=>[p[0]+t[0]*a1+u[0]*b1+n[0]*c1,p[1]+t[1]*a1+u[1]*b1+n[1]*c1,p[2]+t[2]*a1+u[2]*b1+n[2]*c1],
    tint=shade(col,1+jit(i,seed,3)*.3+up*.12),nn=[n[0],n[1]+.25,n[2]],A=at(0,sz*1.15,sz*.45),B=at(-sz*.62,0,0),C=at(0,-sz*.8,.01),D=at(sz*.62,0,0);
   g.tri('matte',tint,A,B,C,nn,nn,nn);g.tri('matte',tint,A,C,D,nn,nn,nn)}},
 // One tier of a fir: a ragged skirt of drooping branch tips.
 bough(g,col,y,r,h,n,turn){const rim=[],apex=[0,y+h,0];for(let i=0;i<n*2;i++){const a=i/(n*2)*Math.PI*2+turn,tip=i%2===0,k=(tip?1:.66)*r*(1+jit(i,turn,4)*.18);rim.push({p:[Math.cos(a)*k,y+(tip?-.12:.14)+jit(turn,i,5)*.1,Math.sin(a)*k],n:[Math.cos(a)*.8,.6,Math.sin(a)*.8]})}
  for(let i=0;i<rim.length;i++){const a=rim[i],b=rim[(i+1)%rim.length],tint=shade(col,i%2?.9:1.08);g.tri('matte',tint,apex,b.p,a.p,[0,1,0],b.n,a.n);g.tri('matte',shade(col,.62),[0,y+h*.22,0],a.p,b.p)}},
 // A tuft of bent blades, darker at the root.
 tuft(){const g=new Geo(),up=[0,1,0];for(let i=0;i<6;i++){const a=i*1.13,c=Math.cos(a),s=Math.sin(a),o=.08+(i%3)*.05,h=.3+(i%4)*.07,w=.028,bx=c*o,bz=s*o,mx=c*(o+.05),mz=s*(o+.05),tx=c*(o+.17),tz=s*(o+.17),L=[bx-s*w,0,bz+c*w],Rg=[bx+s*w,0,bz-c*w],ML=[mx-s*w*.7,h*.66,mz+c*w*.7],MR=[mx+s*w*.7,h*.66,mz-c*w*.7];
   g.tri('matte','#a9a9a9',L,Rg,MR,up,up,up);g.tri('matte','#c6c6c6',L,MR,ML,up,up,up);g.tri('matte','#ffffff',ML,MR,[tx,h,tz],up,up,up)}return g},
 bloom(){const g=new Geo(),up=[0,1,0];for(const[x,z,h]of[[0,0,.34],[.14,.1,.24],[-.12,.13,.28]]){for(let i=0;i<6;i++){const a=i*1.047,b=a+.7;g.tri('matte','#ffffff',[x,h,z],[x+Math.cos(b)*.075,h+.012,z+Math.sin(b)*.075],[x+Math.cos(a)*.075,h+.012,z+Math.sin(a)*.075],up,up,up)}g.ball('matte','#ffb52e',x,h+.012,z,.022,.016,.022,{rows:3,seg:5});g.rod('matte','#5f8a3a',[x,0,z],[x,h,z],.008,.006,3)}return g},
 // Furniture is modelled in a 1x1x1 box standing on the floor, facing +z, then stretched to fit its collision box.
 furniture(g,kind,variant){const m='matte',b=(c,x,y,z,w,h,d,r)=>g.rbox(m,c,x,y,z,w,h,d,r??.015),cyl=(c,a,bb,r0,r1)=>g.rod(m,c,a,bb,r0,r1??r0,r0>.3?18:10),wood=['#8a5f3c','#a9784a','#6e4a30'][variant],cloth=['#4f7391','#a35147','#5c7a52'][variant],dark=shade(wood,.72),brass='#d9b45a';
  const legs=(y,h,inset,r)=>{for(const x of[-1,1])for(const z of[-1,1])cyl(dark,[x*(.5-inset),y,z*(.5-inset)],[x*(.5-inset),y+h,z*(.5-inset)],r*.7,r)};
  if(kind==='sofa'){legs(0,.14,.07,.03);b(cloth,0,.34,.02,.98,.42,.92,.07);b(cloth,0,.74,-.37,.96,.52,.24,.09);for(const x of[-.44,.44])b(shade(cloth,.9),x,.58,.03,.13,.34,.94,.06);for(const x of[-.19,.19]){b(shade(cloth,1.14),x,.6,.12,.36,.16,.66,.07);b(shade(cloth,1.08),x,.8,-.22,.34,.32,.14,.07)}b(brass,.25,.74,-.1,.18,.22,.1,.05)}
  else if(kind==='table'){legs(0,.86,.08,.05);b(wood,0,.91,0,1,.1,1,.03);b(dark,0,.82,0,.86,.08,.86);b('#efe6d2',0,.965,0,.42,.012,.86);cyl('#4d575e',[.18,.97,.1],[.18,1.22,.1],.055,.04);for(const[x,z]of[[.14,.1],[.22,.06],[.18,.16]])g.ball(m,'#f2c94c',x,1.3,z,.045,.07,.045,{rows:4,seg:7})}
  else if(kind==='cabinet'){b(wood,0,.53,0,.98,.9,.9,.03);b(dark,0,.04,0,.92,.08,.84);b(shade(wood,1.18),0,1,0,1.02,.05,.98,.015);for(const x of[-.245,.245]){b(shade(wood,1.1),x,.55,.455,.44,.74,.03,.01);b(dark,x,.55,.475,.3,.56,.012);g.ball(m,brass,x*.25,.56,.49,.022,.03,.02,{rows:4,seg:7})}}
  else if(kind==='fridge'){const c='#e6ebef';b(c,0,.5,0,.96,.98,.92,.07);b(shade(c,.86),0,.66,.465,.9,.012,.012);for(const[y,h]of[[.84,.2],[.46,.26]]){cyl('#8d949e',[.3,y-h/2,.5],[.3,y+h/2,.5],.022)}b('#f2c94c',-.2,.84,.47,.1,.07,.01);b('#d9574a',-.06,.78,.47,.08,.06,.01);b('#4a4f57',0,.035,.45,.86,.05,.03)}
  else if(kind==='bed'){legs(0,.5,.05,.04);b(wood,0,.42,.02,1,.22,.96,.03);b(wood,0,1,-.48,1.02,1,.06,.03);b(dark,0,1.5,-.48,1.06,.09,.09,.02);b('#f4f1ea',0,.68,0,.94,.3,.92,.1);b(cloth,0,.8,.14,.97,.24,.68,.1);b(shade(cloth,1.2),0,.9,-.17,.98,.07,.1,.03);for(const x of[-.22,.22])b('#ffffff',x,.93,-.34,.36,.18,.2,.08);b(shade(cloth,.82),0,.86,.36,.985,.15,.16,.05)}
  else if(kind==='shelf'){b(dark,0,.5,-.45,1,1,.06);for(const x of[-.48,.48])b(wood,x,.5,0,.05,1,.96);for(const y of[.03,.36,.68,.99])b(wood,0,y,0,1,.035,.98);const tins=['#d9574a','#4f8ac0','#e8c53a','#5c9a5a','#efe6d2'];for(let row=0;row<3;row++)for(let i=0;i<6;i++){const x=-.37+i*.148,h=.15+((i*7+row*3+variant)%4)*.038,c=tins[(i+row*2+variant)%5];if((i+row)%3===0)cyl(c,[x,.05+row*.32,.12],[x,.05+row*.32+h,.12],.055);else b(c,x,.05+row*.32+h/2,.08,.11,h,.6,.012)}}
  else if(kind==='counter'){b(wood,0,.45,0,.96,.88,.9,.03);b('#c9ccd1',0,.93,0,1.02,.08,1,.02);for(let i=-2;i<=2;i++)b(dark,i*.19,.46,.455,.035,.72,.02);b('#2b2f37',-.28,1.05,0,.2,.16,.42,.03);b('#69d0a0',-.28,1.15,.08,.14,.05,.02);cyl('#d9574a',[.26,.97,.1],[.26,1.12,.1],.06,.05)}
  else if(kind==='desk'){for(const x of[-.45,.45])b('#8b929c',x,.43,0,.05,.86,.9);b(wood,0,.9,0,1,.09,1,.02);b(wood,.28,.6,0,.3,.5,.86,.02);for(const y of[.5,.7])b(brass,.28,y,.445,.1,.025,.02)}
  else if(kind==='monitor'){b('#23262c',0,.64,0,.98,.68,.3,.03);b(['#6fc3ff','#8fe0b0','#ffd07a'][variant],0,.65,.17,.86,.54,.04,.01);b('#23262c',0,.2,-.04,.12,.32,.2);b('#23262c',0,.03,0,.46,.06,.9,.02)}
  else if(kind==='chair'){cyl('#3a3f47',[0,.05,0],[0,.5,0],.07);for(let i=0;i<5;i++){const a=i*1.257;cyl('#3a3f47',[0,.14,0],[Math.cos(a)*.42,.03,Math.sin(a)*.42],.045,.03)}b(cloth,0,.55,0,.84,.14,.8,.07);b(cloth,0,.94,.36,.76,.5,.12,.06);cyl('#3a3f47',[0,.55,.36],[0,.75,.38],.04)}
  else if(kind==='lockers'){b('#7d8894',0,.5,0,.98,1,.94,.02);for(const x of[-.32,0,.32]){b('#909ba8',x,.5,.48,.29,.9,.02);for(let i=0;i<3;i++)b('#3a3f47',x,.82+i*.035,.495,.18,.012,.008);b(brass,x+.09,.5,.5,.025,.08,.014)}}
  else if(kind==='crate'){b(wood,0,.5,0,.94,.94,.94,.02);for(const x of[-.44,.44])for(const z of[-.44,.44])b(dark,x,.5,z,.12,1,.12,.012);for(const y of[.06,.94]){b(dark,0,y,.45,.98,.12,.1,.01);b(dark,0,y,-.45,.98,.12,.1,.01);b(dark,.45,y,0,.1,.12,.98,.01);b(dark,-.45,y,0,.1,.12,.98,.01)}for(const z of[-.48,.48])g.rod(m,dark,[-.4,.12,z],[.4,.88,z],.045,.045,4);for(const x of[-.48,.48])g.rod(m,dark,[x,.12,-.4],[x,.88,.4],.045,.045,4)}
  else if(kind==='drum'){cyl(['#b0563a','#3f6f9a','#6b7a48'][variant],[0,.02,0],[0,.965,0],.48);for(const y of[.04,.34,.66,.96])cyl('#4a4f57',[0,y-.02,0],[0,y+.02,0],.505);cyl('#2b2f37',[.2,.98,.1],[.2,1.01,.1],.08)}},
 // A shaped hull. Stations run from stern to bow: [z, half beam, keel, rail]. Red below the water, a stripe, then the paint, a rail and a deck sunk by `well`.
 hull(g,S,paint,stripe,rail,well,wl=.38){const m='matte',ring=([z,b,k,t])=>{const lv=[k,mix(k,Math.max(k,wl),.5),Math.max(k,wl),Math.max(k,wl)+(t-wl)*.12,mix(wl,t,.55),t-(t-wl)*.09,t];return lv.map(y=>[b*Math.pow(clamp((y-k)/(t-k),0,1),.38),y,z])},cols=['#7a2f28','#8a352c',stripe,paint,paint,rail],P=(Geo.lo||well>1?S:Geo.curve(S,3)).map(ring);
  const N=P.length;for(const e of[-1,1])for(let v=0;v<6;v++)g.sheet(m,cols[v],2,N,(j,i)=>{const p=P[e>0?N-1-i:i][v+j];return[p[0]*e,p[1],p[2]]}); // each plank is smooth from bow to stern
  for(let i=1;i<N;i++)for(const e of[-1,1]){const f=p=>[p[0]*e,p[1],p[2]];
    const a=P[i-1][6],b=P[i][6],in_=p=>[Math.max(0,p[0]-.14)*e,p[1],p[2]],low=p=>[Math.max(0,p[0]-.14)*e,p[1]-well,p[2]];g.quad(m,rail,f(a),f(b),in_(b),in_(a));g.quad(m,shade(paint,.8),in_(a),in_(b),low(b),low(a));g.quad(m,'#a98457',low(a),low(b),[0,b[1]-well,b[2]],[0,a[1]-well,a[2]])}
  for(let v=0;v<6;v++){const a=P[0][v],b=P[0][v+1];g.quad(m,cols[v],[-a[0],a[1],a[2]],[a[0],a[1],a[2]],[b[0],b[1],b[2]],[-b[0],b[1],b[2]])}},
 // A fishing boat: wheelhouse, mast and radar, net gantry, winch, nets, crates, rails and tyre fenders.
 trawler(g,box,rod,paint,snow){const dark='#23262c',white='#eef0ee',steel='#8d969e',m='matte',ring=(c,x,y,z,r,t,side)=>{for(let i=0;i<10;i++){const a=i*.6283,b=a+.6283,p=q=>side?[x,y+Math.sin(q)*r,z+Math.cos(q)*r]:[x+Math.cos(q)*r,y+Math.sin(q)*r,z];rod(i%5<2&&c==='#e2562f'?white:c,p(a),p(b),t,t,5)}};
  this.hull(g,[[-7,2.05,-.1,2.35],[-5,2.4,-.5,2.25],[-1,2.55,-.7,2.25],[2.6,2.35,-.7,2.5],[5,1.65,-.6,2.95],[6.8,.75,-.2,3.4],[7.7,.05,.7,3.65]],paint,white,'#6e4a30',.5);
  // Wheelhouse with windows all round.
  box(white,0,2.95,-2.9,2.9,2.4,2.8,.1);box(paint,0,2.1,-2.9,2.96,.5,2.86,.08);for(const x of[-.9,0,.9])box('#2b4a63',x,3.45,-1.48,.74,.72,.05,.02);for(const e of[-1,1]){for(const z of[-3.5,-2.3])box('#2b4a63',e*1.47,3.45,z,.05,.72,.9,.02);box('#e9ecec',e*1.48,3.02,-2.3,.03,.06,1)}box('#6e4a30',.6,2.75,-4.33,.8,1.7,.06,.02);box('#2b4a63',.6,3.2,-4.37,.42,.42,.04);rod('#d9b45a',[.3,2.7,-4.42],[.3,2.85,-4.42],.03);
  box(paint,0,4.24,-2.8,3.3,.16,3.3,.05);box(snow,0,4.36,-2.8,3.2,.1,3.2,.04);rod('#d9b45a',[-1.1,4.3,-1.35],[-1.1,4.55,-1.3],.16,.12,8);
  // Mast, radar, lamps, aerial and funnel.
  rod('#d8a23a',[0,4.3,-3.3],[0,8,-3.3],.11,.07,8);rod('#d8a23a',[-1.1,6.9,-3.3],[1.1,6.9,-3.3],.05);box(white,0,5.55,-2.95,1.5,.14,.2,.04);rod(steel,[0,5.3,-2.95],[0,5.5,-2.95],.12,.12,8);g.ball(m,'#ff5a4d',-1.1,7.02,-3.3,.1,.1,.1);g.ball(m,'#59d185',1.1,7.02,-3.3,.1,.1,.1);g.ball(m,'#fff3c4',0,8.05,-3.3,.12,.12,.12);rod(dark,[1.2,4.3,-3.9],[1.2,6.6,-3.9],.02,.01,4);
  rod(dark,[-.95,4.2,-3.9],[-.95,5.3,-3.95],.26,.24,12);rod('#ffd23d',[-.95,4.75,-3.92],[-.95,5,-3.94],.275,.27,12);
  for(const e of[-1,1]){rod(dark,[0,7.8,-3.3],[e*.25,3.6,6.4],.015,.015,3);rod(dark,[e*.1,7.6,-3.3],[e*1.8,4.9,-6.5],.015,.015,3)}
  // Net gantry over the stern, with the net rolled on its drum.
  for(const e of[-1,1]){rod(steel,[e*1.8,1.8,-6.4],[e*1.5,4.9,-6.6],.1,.08,8);rod(steel,[e*1.75,1.9,-5.2],[e*1.55,4.4,-6.5],.06)}rod(steel,[-1.6,4.9,-6.6],[1.6,4.9,-6.6],.1,.1,8);for(const e of[-.9,.9]){rod(dark,[e,4.85,-6.6],[e,4.4,-6.6],.025);rod('#d8a23a',[e-.08,4.3,-6.6],[e+.08,4.3,-6.6],.16,.16,10)}
  rod('#3f8a72',[-1.1,2.3,-5.5],[1.1,2.3,-5.5],.5,.5,12);for(const e of[-1.15,1.15])rod(steel,[e-.05,2.3,-5.5],[e+.05,2.3,-5.5],.62,.62,12);for(let i=0;i<5;i++)g.ball(m,'#ee8630',-.9+i*.45,2.78,-5.45,.11,.11,.11);
  // Working deck: hatch, winch, fish crates, ropes and a pile of pots.
  box(steel,0,1.95,1.2,1.7,.4,1.7,.05);box('#6e4a30',0,2.18,1.2,1.5,.08,1.5,.02);rod(steel,[-.6,2.3,3.3],[.6,2.3,3.3],.24,.24,10);for(const e of[-.65,.65])box(dark,e,2.15,3.3,.12,.7,.6,.03);
  for(const[x,y,z,c]of[[1.5,1.95,-.6,'#4f8ac0'],[1.5,2.3,-.6,'#e8c53a'],[1.45,1.95,.3,'#4f8ac0']]){box(c,x,y,z,.7,.32,.62,.03);box('#c9d6dd',x,y+.13,z,.58,.08,.5,.02)}
  for(const[x,z]of[[-1.5,-.4],[-1.5,.5]]){box('#86603f',x,1.95,z,.7,.45,.7,.02);for(const k of[-.2,0,.2])box(dark,x+k,1.97,z,.05,.48,.73)}for(const r of[.32,.24])rod('#d8c793',[-1.2,1.78,2],[-1.2,1.78+(.4-r),2],r,r,10);
  // Bow rail, anchor, bollards, lifebuoys and tyres.
  const R=[[2.2,2.5,2.4],[1.55,3,5],[.72,3.45,6.7],[.05,3.7,7.5]];for(const e of[-1,1]){for(let i=0;i<4;i++){const[x,y,z]=R[i];rod(white,[x*e,y-.05,z],[x*e,y+.75,z],.03);if(i)for(const h of[.4,.75])rod(white,[R[i-1][0]*e,R[i-1][1]+h,R[i-1][2]],[x*e,y+h,z],.025)}
   for(const z of[-4.6,-1.6,1.4])ring(dark,e*2.62,1.35,z,.34,.12,true);ring('#e2562f',e*1.52,2.6,-3,.3,.07,true);rod(dark,[e*1.3,2.4,4.6],[e*1.3,2.8,4.6],.1,.12,8);rod(steel,[e*1.05,2.5,6.15],[e*1.15,1.8,6.05],.05);rod(steel,[e*.95,1.8,5.8],[e*1.25,1.8,6.3],.06,.03)}},
 // The freighter is 64 m long and sits on the same waterline as the small boats. The deck is 6.4 above its foot; World.freighter adds what you can stand on.
 FREIGHTER:[[-32,4.9,-2,6.4],[-28,6,-4,6.4],[-18,6.5,-4.5,6.4],[14,6.5,-4.5,6.4],[22,5.6,-4.5,6.4],[27,3.8,-4,6.4],[30.5,1.7,-3,6.4],[32.5,.08,-1,6.4]],
 ship(g,box,rod,snow){const m='matte',white='#eef0ee',steel='#8d969e',dark='#23262c',D=6.4,S=this.FREIGHTER,at=z=>{const i=S.findIndex(s=>s[0]>=z),a=S[Math.max(0,i-1)],b=S[i];return mix(a[1],b[1],(z-a[0])/(b[0]-a[0]||1))};
  this.hull(g,S,'#24435f',white,'#c8ccd0',.02,1.5);box('#5e6b66',0,D-.03,-2,9.6,.06,42);
  for(let z=-14;z<=24;z+=2)for(const e of[-1,1]){const x=e*(at(z)-.15);if(e<0&&[-12,14].some(q=>Math.abs(q-z)<2.1))continue;rod(white,[x,D,z],[x,D+1,z],.035,.035,5);if(z<24&&!(e<0&&[-12,14].some(q=>Math.abs(q-z-2)<2.1)))for(const h of[.5,1])rod(white,[x,D+h,z],[e*(at(z+2)-.15),D+h,z+2],.03,.03,4)}
  // High bow with its bulwark, anchors and windlass; rust streaks and draught marks on the sides.
  for(const e of[-1,1]){for(const[a,b]of[[24,27],[27,30.5],[30.5,32.4]])g.quad(m,'#24435f',[e*at(a),D,a],[e*at(b),D,b],[e*(at(b)+.1),D+1.5,b+.3],[e*(at(a)+.1),D+(a===24?1:1.5),a]);
   rod(steel,[e*2.9,4.6,28.6],[e*3,3,28.5],.14,.14,8);rod(steel,[e*3.3,3,27.8],[e*2.6,3,29.2],.16,.08,8);g.ball(m,dark,e*2.8,4.8,28.5,.4,.4,.4);
   for(const[z,l]of[[-22,2.6],[-8,1.8],[5,3],[17,2.2]])box('#8a5a3c',e*(at(z)+.0),5.6-l/2,z,.06,l,.35);for(let i=0;i<5;i++)box(white,e*(at(20)-.05),1.9+i*.7,20,.08,.3,.5);
   for(const z of[-26,-16,10,22])rod(dark,[e*(at(z)-.7),D,z],[e*(at(z)-.7),D+.6,z],.18,.22,8)}
  rod(steel,[-1.1,D+.7,27],[1.1,D+.7,27],.45,.45,12);for(const e of[-1.3,1.3])box(dark,e,D+.5,27,.3,1,1,.05);
  // Two deck derricks.
  for(const z of[1.5,14.5]){rod('#d8a23a',[0,D,z],[0,D+9,z],.4,.28,10);box(white,0,D+4,z,1.4,1.5,1.4,.1);box('#2b4a63',0,D+4.2,z+.72,1.1,.7,.04);rod('#d8a23a',[0,D+3.4,z+.6],[3.6,D+8.8,z+4],.16,.1,8);rod(dark,[0,D+9,z],[3.6,D+8.8,z+4],.03,.03,4);rod(dark,[3.6,D+8.8,z+4],[3.6,D+6.6,z+4],.03,.03,4);box('#ffd23d',3.6,D+6.4,z+4,.35,.45,.35,.05)}
  // On the bridge: window bands, mast with radar, funnel and lifeboats.
  const y=D+9.6,c=-23.5;for(let f=0;f<3;f++)for(const e of[-1,1])for(const x of[1.9,3])box('#2b4a63',e*(x+.2),D+f*3.1+1.7,c+4.7,.8,.8,.05,.03);rod(white,[0,y,c+1],[0,y+5,c+1],.22,.12,8);rod(white,[-2,y+3.6,c+1],[2,y+3.6,c+1],.06);box(white,0,y+2.4,c+1.5,3,.25,.35,.08);g.ball(m,white,2.8,y+.8,c-1,.8,.8,.8,{rows:7,seg:12});g.ball(m,'#ff5a4d',0,y+5.1,c+1,.16,.16,.16);
  rod('#c8483a',[-2.4,y-.2,c-2.4],[-2.4,y+3.2,c-2.9],1.15,1,14);rod(white,[-2.4,y+1.4,c-2.63],[-2.4,y+2.1,c-2.74],1.12,1.08,14);rod(dark,[-2.4,y+3.1,c-2.89],[-2.4,y+3.5,c-2.95],1.03,.95,14);
  for(const e of[-1,1]){this.lifeboat(g,rod,e*6.1,D+4.4,c);box(snow,e*3,D+.05,-18,2,.1,3)}},
 lifeboat(g,rod,x,y,z){g.ball('matte','#ee6a2e',x,y,z,.95,.8,2.5,{rows:7,seg:12});g.rbox('matte','#ffffff',x,y+.2,z,1.93,.18,3.2,.05);for(const k of[-1.7,1.7]){const e=Math.sign(x);rod('#eef0ee',[x-e*1.2,y-1.2,z+k],[x-e*.5,y+1.6,z+k],.09,.09,6);rod('#eef0ee',[x-e*.5,y+1.6,z+k],[x,y+1.5,z+k],.08,.08,6)}},
 build(k){const g=new Geo(),m='matte',snow='#f3f7fb',bare=k.includes('~'),dark='#23262c',wood='#6e4a30';
  const box=(c,x,y,z,w,h,d,r,rot)=>bare&&c===snow?0:g.rbox(m,c,x,y,z,w,h,d,r||0,rot),rod=(c,a,b,r0,r1,s)=>bare&&c===snow?0:g.rod(m,c,a,b,r0,r1??r0,s||6),
   wheel=(x,z,r,w)=>{rod('#17181c',[x-w/2,r,z],[x+w/2,r,z],r,r,10);rod('#b9c0c8',[x-w/2-.02,r,z],[x+w/2+.02,r,z],r*.45,r*.45,8)},
   cone=(c,y,r,h,seg)=>bare&&c===snow?0:g.loft(m,c,[[y,r,r],[y+h*.45,r*.55,r*.55],[y+h,.03,.03]],{seg:seg||8,flat:true});
  const[full,arg]=k.split(':'),kind=full.replace('~','');
  const green=['#3f7a3a','#4c8a3c','#386c34'],leaf=(c,x,y,z,r,h,seg,rows)=>g.ball(m,c,x,y,z,r,h,r,{rows:rows||4,seg:seg||8,flat:true});
  if(kind==='far-pine'){const tone=['#2f5a43','#3a6b4a','#284c41'][arg|0];rod('#5a3d28',[0,0,0],[0,1.4,0],.2,.18,3);cone(tone,1,1.45,3.6,5);if(!bare)cone(snow,2.6,.85,2,5)}
  else if(kind==='far-oak'){rod('#6a4a30',[0,0,0],[0,2,0],.22,.18,3);leaf(green[arg|0],0,2.9,0,1.6,1.4,5,3)}
  else if(kind==='far-cactus'){rod('#4f8048',[0,0,0],[0,2.7,0],.3,.26,4)}
  else if(kind==='oak'){const tone=green[arg|0];
   rod('#6a4a30',[0,0,0],[.04,1.1,0],.27,.2,10);rod('#6a4a30',[.04,1.1,0],[0,2.3,0],.2,.14,10);for(let i=0;i<5;i++){const a=i*1.26;rod('#5c3f29',[0,.25,0],[Math.cos(a)*.48,-.05,Math.sin(a)*.48],.14,.05,6)}
   for(const[x,y,z]of[[.85,2.6,.2],[-.75,2.75,-.35],[.1,3.6,-.2],[-.2,2.9,.75]])rod('#6a4a30',[0,1.7,0],[x*.85,y,z*.85],.11,.04,6);
   let n=0;for(const[x,y,z,r]of[[0,3.15,0,1.15],[.95,2.65,.25,.78],[-.85,2.8,-.4,.85],[.1,3.95,-.2,.82],[-.25,2.85,.85,.7],[.35,3.1,-.85,.72]])this.foliage(g,tone,x,y,z,r,34,++n)}
  else if(kind==='cactus'){const c='#4f8a4a';rod(c,[0,0,0],[0,2.7,0],.3,.24,12);for(const[sd,y,h]of[[1,1.1,1],[-1,1.55,.75]]){rod(c,[0,y,0],[sd*.7,y,0],.17,.17,10);g.ball(m,c,sd*.7,y,0,.17,.17,.17,{rows:6,seg:10});rod(c,[sd*.7,y,0],[sd*.7,y+h,0],.17,.14,10);g.ball(m,c,sd*.7,y+h,0,.14,.15,.14,{rows:6,seg:10})}
   g.ball(m,c,0,2.7,0,.24,.24,.24,{rows:8,seg:12});for(let i=0;i<8;i++){const a=i*.785;rod('#3c6e39',[Math.cos(a)*.3,.05,Math.sin(a)*.3],[Math.cos(a)*.245,2.68,Math.sin(a)*.245],.02,.015,4)}g.ball(m,'#f08aa8',0,2.95,0,.09,.06,.09,{rows:4,seg:7})}
  else if(kind==='drybush'){for(const[x,z,r]of[[0,0,.4],[.35,.2,.26],[-.3,-.15,.3]])leaf('#9a8550',x,r*.6,z,r,r*.6,6,3)}
  else if(kind==='srock'){g.loft(m,'#b9855a',[[-.3,.8,.8],[.25,1,.95],[.7,.72,.74],[1,.34,.36]],{seg:7,flat:true,rough:[.34,3]});g.loft(m,'#cf9f6e',[[.66,.75,.76],[1.04,.3,.32],[1.1,.05,.05]],{seg:7,flat:true,rough:[.3,3]})}
  else if(kind==='pine'){const tone=['#2f5f45','#3b7049','#29503f'][arg|0];rod('#5a3d28',[0,0,0],[0,2.2,0],.24,.15,10);rod('#4a3222',[0,2.2,0],[0,4.3,0],.14,.05,6);for(let i=0;i<4;i++){const a=i*1.57+.4;rod('#4e3523',[0,.22,0],[Math.cos(a)*.44,-.05,Math.sin(a)*.44],.12,.04,5)}
   let n=0;for(const[y,r,h]of[[.95,1.7,1.15],[1.6,1.48,1.1],[2.25,1.25,1.05],[2.9,1.02,1],[3.52,.78,.95],[4.08,.52,.9]]){n++;this.bough(g,tone,y,r,h,13,n*1.7);if(!bare)this.bough(g,snow,y+h*.3,r*.7,h*.72,13,n*1.7)}}
  else if(kind==='deadtree'){rod('#5b4636',[0,0,0],[0,2.6,0],.2,.11);for(const[a,y,l]of[[0,1.5,1.1],[2.2,2,.9],[4.1,2.4,.8]]){const e=[Math.cos(a)*l,y+l*.7,Math.sin(a)*l];rod('#5b4636',[0,y,0],e,.08,.02);rod(snow,[0,y+.07,0],[e[0],e[1]+.05,e[2]],.04,.01)}}
  else if(kind==='rock'){g.loft(m,'#7f8894',[[-.3,.8,.8],[.25,1,.95],[.7,.7,.72],[.95,.3,.34]],{seg:8,flat:true,rough:[.32,3]});if(!bare)g.loft(m,snow,[[.62,.78,.8],[.92,.55,.57],[1.08,.1,.1]],{seg:8,flat:true,rough:[.3,3]})}
  else if(kind==='bush'){let n=0;for(const[x,z,r]of[[0,0,.55],[.45,.2,.38],[-.4,-.15,.42]]){this.foliage(g,bare?'#47803a':'#3d6b4c',x,r*.72,z,r,22,++n);if(!bare)g.ball(m,snow,x,r*1.2,z,r*.62,r*.3,r*.62,{rows:5,seg:9})}
   if(bare)for(let i=0;i<9;i++){const a=i*2.4;g.ball(m,i%3?'#e8e4f4':'#f2c94c',Math.cos(a)*.5,.5+(i%4)*.09,Math.sin(a)*.42,.045,.045,.045,{rows:3,seg:5})}}
  else if(kind==='car'||kind==='truck'||kind==='bus'||kind==='buggy'){const c=kind==='bus'?'#e2912f':kind==='buggy'?'#d9573f':['#c8483a','#3b78c2','#e0a83a','#4f8a5c','#d8dce2'][arg|0]||'#c8483a',low=shade(c,.72),glass='#353d42',shine='#9aa4ab',trim='#2a2e36',chrome='#c6ccd4';
   const side=(col,pts,w,x=0,bev=.05)=>g.prism(m,col,pts,w,x,bev),pane=(pts,w,x)=>g.prism('glass',glass,pts,w,x||0,0);
   // a wheel with its arch: rounded tyre, rim, hub and spokes
   const axle=(hx,z,r,w)=>{for(const e of[-1,1]){const x=e*hx;rod('#141519',[x-w/2,r,z],[x+w/2,r,z],r,r,18);for(const f of[-1,1])rod('#22242a',[x+f*w/2,r,z],[x+f*(w/2+.03),r,z],r,r*.82,18);
      rod(chrome,[x+e*(w/2+.02),r,z],[x+e*(w/2+.045),r,z],r*.56,r*.52,16);rod(trim,[x+e*(w/2+.04),r,z],[x+e*(w/2+.055),r,z],r*.4,r*.4,8);for(let k=0;k<5;k++){const a=k*1.2566;rod(chrome,[x+e*(w/2+.06),r,z],[x+e*(w/2+.06),r+Math.sin(a)*r*.46,z+Math.cos(a)*r*.46],.028,.022,5)}rod(chrome,[x+e*(w/2+.04),r,z],[x+e*(w/2+.085),r,z],r*.13,r*.08,8);
      const arc=(R,t)=>Array.from({length:7},(_,k)=>[z+Math.cos(k*Math.PI/6)*R,r+Math.sin(k*Math.PI/6)*R,t]);g.forge(m,trim,[arc(r*1.05,.05),arc(r*1.13,.05),arc(r*1.23,.025)],{n:2,x:e*(hx+w*.3)})}};
   const lights=(z,y,x,w,h,col)=>{for(const e of[-1,1]){box(trim,e*x,y,z,w+.06,h+.06,.05,.02);box(col,e*x,y,z+Math.sign(z)*.025,w,h,.04,.02)}};
   if(kind==='buggy'){const tube=(...p)=>g.tube(m,trim,Geo.curve(p,4),[.045,.045],{seg:8,out:[0,0,1]});
    // a tub with a dropped nose, an open cockpit inside a bent roll cage, and the engine showing at the back
    g.forge(m,c,[[[-1.5,.5,.5],[-.6,.42,.66],[.6,.42,.62],[1.72,.52,.32]],[[-1.62,.7,.6],[-.6,.66,.78],[.6,.68,.74],[1.86,.66,.4]],[[-1.55,.92,.56],[-.6,.92,.74],[.6,.96,.68],[1.76,.78,.34]]],{soft:true});box(dark,0,.93,-.42,1.16,.06,1.1,.02);
    for(const x of[-.3,.3]){box('#2b3140',x,1,-.3,.48,.16,.5,.06);box('#2b3140',x,1.3,-.62,.48,.56,.14,.06,[-.18,0,0])}rod(dark,[-.3,1.02,.42],[-.3,1.22,.2],.03);rod(dark,[-.3,1.21,.21],[-.3,1.25,.17],.17,.17,14);
    for(const e of[-1,1]){tube([e*.66,.9,.62],[e*.64,1.3,.36],[e*.6,1.72,.02],[e*.6,1.78,-.5],[e*.62,1.5,-.84],[e*.6,.9,-1.3]);tube([e*.6,1.6,-.76],[e*.66,1.2,-.72],[e*.7,.88,-.7]);for(const z of[1.1,-1.1])rod(dark,[e*.4,.58,z],[e*.95,.46,z],.05,.05);lights(1.72,.98,.34,.2,.16,'#fff3c4')}
    rod(trim,[-.6,1.72,.02],[.6,1.72,.02],.045);rod(trim,[-.6,1.76,-.56],[.6,1.76,-.56],.045);
    box('#8d949c',0,1,-1.2,.56,.3,.5,.05);for(const x of[-.2,.2]){rod(chrome,[x,1.05,-1.3],[x*1.2,1.1,-1.75],.05,.06,10);rod(dark,[x,1.15,-1.15],[x,1.24,-1.15],.07,.07,10)}
    tube([-.5,.5,1.75],[-.42,.62,2],[.42,.62,2],[.5,.5,1.75]);lights(-1.62,.8,.42,.16,.1,'#b32b24');axle(.95,1.1,.45,.35);axle(.95,-1.1,.45,.35)}
   else if(kind==='car'){
    // lower body: sloped nose and tail, darker sill
    side(c,[[-1.95,.5],[1.95,.5],[1.97,.74],[1.82,.9],[.86,1.02],[-1.28,1.04],[-1.9,.94],[-1.97,.72]],1.78,0,.11);box(low,0,.46,0,1.82,.18,2,.05);
    // cabin: glass all round inside painted pillars and a rounded roof
    pane([[-1.22,1.02],[.84,1.0],[.32,1.56],[-.82,1.58]],1.6);side(c,[[-.9,1.54],[.36,1.54],[.22,1.66],[-.74,1.68]],1.56,0,.06);
    for(const e of[-1,1]){const x=e*.8;for(const q of[[[.8,1.0],[.93,1.0],[.38,1.58],[.28,1.56]],[[-1.31,1.02],[-1.14,1.02],[-.78,1.57],[-.9,1.58]],[[-.24,1.02],[-.13,1.02],[-.15,1.57],[-.24,1.57]]])side(c,q,.06,x,.01);
     box(chrome,e*.82,1.015,-.22,.03,.035,2.06,.008);for(const z of[.62,-.26,-1.06])box(low,e*.892,.8,z,.008,.46,.014);for(const z of[.0,-.86])box(chrome,e*.9,.9,z,.02,.035,.16,.008);
     box(trim,e*.93,1.08,.78,.16,.05,.06,.02);box(c,e*1.04,1.11,.74,.14,.14,.2,.05);box(shine,e*1.04,1.11,.637,.11,.1,.012)}
    box(shine,0,1.3,.6,.5,.03,.02,0,[-.82,0,0]);
    lights(1.955,.76,.62,.34,.12,'#fff3c4');lights(-1.96,.8,.66,.28,.13,'#b32b24');box(trim,0,.74,1.97,.66,.16,.04,.02);for(const y of[.7,.76])box(chrome,0,y,1.995,.6,.02,.02,.004);
    for(const z of[-1.97,1.96]){box(trim,0,.52,z,1.84,.2,.14,.07);box('#e8eaee',0,.53,z*1.038,.4,.12,.02,.005)}
    box(snow,0,1.73,-.26,1.4,.08,.95,.04);axle(.84,1.28,.4,.26);axle(.84,-1.3,.4,.26)}
   else if(kind==='truck'){
    // cab with a raked windscreen, cargo box with ribs and rear doors
    side(c,[[.9,.75],[3.0,.75],[3.02,1.45],[2.84,1.65],[.9,1.65]],2.28,0,.12);pane([[.95,1.62],[2.82,1.62],[2.5,2.3],[.95,2.32]],2.14);side(c,[[.86,2.28],[2.54,2.26],[2.36,2.55],[.86,2.57]],2.24,0,.1);
    for(const e of[-1,1]){const x=e*1.09;for(const q of[[[2.78,1.62],[2.92,1.62],[2.58,2.32],[2.45,2.3]],[[.86,1.62],[1.1,1.62],[1.1,2.34],[.86,2.34]],[[1.86,1.62],[1.96,1.62],[1.96,2.32],[1.86,2.32]]])side(c,q,.07,x,.01);
     box(low,e*1.145,1.2,1.92,.008,.8,.014);box(chrome,e*1.155,1.45,1.7,.02,.04,.2,.008);box(trim,e*1.24,1.85,2.72,.2,.05,.05,.015);box(trim,e*1.36,1.8,2.72,.09,.42,.16,.03);box(trim,e*1.12,.62,2.1,.2,.1,.8,.02)}
    box(trim,0,1.1,3.03,1.3,.5,.05,.03);for(let y=.95;y<1.3;y+=.1)box(chrome,0,y,3.06,1.2,.035,.02,.006);lights(3.03,1.1,.9,.26,.2,'#fff3c4');box(trim,0,.72,3.02,2.34,.3,.2,.08);
    box('#d6d9de',0,1.95,-1.05,2.4,2.15,3.55,.1);for(const e of[-1,1]){for(let z=-2.55;z<=.5;z+=.5)box('#bfc4cc',e*1.21,1.95,z,.03,2,.07,.008);box(c,e*1.225,1.55,-1.05,.015,.32,3.4,.004)}
    box(trim,0,1.95,-2.835,.04,2.02,.02);for(const x of[-.55,.55]){box(chrome,x,1.95,-2.845,.04,1.9,.025,.008);box(chrome,x*.8,1.5,-2.855,.2,.04,.02,.008)}lights(-2.84,.72,.95,.22,.16,'#b32b24');box(trim,0,.72,-2.86,2.3,.14,.08,.03);
    box(trim,0,.78,0,1.5,.28,5.4,.04);rod(chrome,[-1.02,.68,.55],[-1.02,.68,1.35],.27,.27,14);box(snow,0,3.07,-1.05,2.3,.08,3.3,.04);box(snow,0,2.62,1.6,1.9,.07,1.2,.03);
    axle(1.06,2.1,.55,.34);axle(1.06,-.75,.55,.34);axle(1.06,-2,.55,.34)}
   else{
    // coach: rounded shell, a band of windows with dark posts, folding door
    side(c,[[-4.2,.6],[4.18,.6],[4.22,1.7],[4.06,2.85],[3.8,3],[-3.95,3],[-4.2,2.8]],2.52,0,.18);box(low,0,.82,0,2.56,.3,8.1,.08);
    for(const e of[-1,1]){box(trim,e*1.262,2.2,-.25,.02,.9,7.3,.008);for(let z=-3.3;z<=2.7;z+=1.0)box(glass,e*1.276,2.2,z,.012,.76,.86,.02);box(chrome,e*1.275,1.62,0,.015,.07,8,.004);box('#1f232b',e*1.275,1.3,0,.012,.14,8,.004);
     box(trim,e*1.36,2.2,4.02,.22,.05,.05,.015);box(trim,e*1.48,2.05,4.02,.08,.45,.18,.03)}
    box(trim,1.272,1.66,3.45,.025,2,.95,.008);for(const z of[3.23,3.67])box(glass,1.29,1.8,z,.012,1.55,.38,.02);
    pane([[4.19,1.62],[4.25,1.62],[4.11,2.66],[4.05,2.66]],2.2);pane([[-4.23,1.9],[-4.2,1.9],[-4.2,2.6],[-4.23,2.6]],2);box(trim,0,2.82,4.11,1.5,.24,.04,.02);box('#ffd36a',0,2.82,4.135,1.1,.1,.02,.005);
    lights(4.22,1.05,.86,.34,.18,'#fff3c4');lights(-4.22,1.15,.95,.22,.3,'#b32b24');box(trim,0,1.1,4.22,.9,.28,.04,.02);for(const z of[-4.22,4.22])box(trim,0,.68,z,2.58,.3,.2,.08);
    box(shade(c,1.12),0,3.04,-.3,1.9,.08,6.6,.04);box('#9aa1a9',0,3.14,-1.8,1.3,.16,1.5,.05);box(snow,0,3.16,1.2,1.9,.08,3,.04);
    axle(1.16,2.55,.55,.34);axle(1.16,-2.65,.55,.34)}}
  else if(kind==='snowman'){for(const[y,r]of[[.45,.55],[1.15,.4],[1.68,.27]])g.ball(m,snow,0,y,0,r,r,r,{rows:9,seg:16});rod('#ee8630',[0,1.68,.24],[0,1.66,.55],.06,.005);for(const x of[-.09,.09])g.ball(m,dark,x,1.77,.23,.035,.035,.035,{rows:3,seg:5});rod(dark,[0,1.9,0],[0,2.2,0],.17,.17,10);rod(dark,[0,1.9,0],[0,1.93,0],.28,.28,10);rod('#c8483a',[0,1.42,0],[0,1.52,0],.3,.28,10);for(const x of[-1,1])rod(wood,[x*.35,1.2,0],[x*.95,1.55,0],.035,.015)}
  else if(kind==='lamp'){rod('#2c333d',[0,0,0],[0,.5,0],.15,.12,10);rod('#2c333d',[0,.5,0],[0,.56,0],.14,.09,10);rod('#2c333d',[0,.5,0],[0,3.9,0],.09,.06,10);g.tube(m,'#2c333d',Geo.curve([[0,3.88,0],[0,4.16,.08],[0,4.32,.3],[0,4.36,.7]],3),[.06,.055],{seg:8,out:[1,0,0]});box('#2c333d',0,4.35,.85,.36,.14,.5,.05);box('#ffe9a8',0,4.24,.85,.28,.1,.4,.03);box(snow,0,4.45,.85,.34,.07,.46,.03)}
  else if(kind==='fence'){for(const x of[-1.45,0,1.45]){box(wood,x,.55,0,.16,1.1,.16,.02);box(snow,x,1.14,0,.2,.08,.2,.03)}for(const y of[.45,.85])box('#86603f',0,y,0,3,.13,.07,.01)}
  else if(kind==='bench'){for(const z of[-.17,0,.17])box('#86603f',0,.46,z,1.8,.06,.15,.02);for(const[y,z]of[[.7,-.27],[.9,-.32]])box('#86603f',0,y,z,1.8,.15,.05,.02,[-.24,0,0]);
   // one bent iron frame at each end: front leg, seat rail, back leg and the post the back is screwed to
   for(const x of[-.72,.72]){g.forge(m,dark,[[[.24,0,.03],[.2,.22,.03],[.22,.42,.03]],[[.18,0,.03],[.14,.2,.03],[.15,.36,.03]]],{x});g.forge(m,dark,[[[-.3,0,.03],[-.22,.2,.03],[-.24,.46,.03],[-.33,.74,.03],[-.39,.98,.03]],[[-.24,0,.03],[-.15,.2,.03],[-.18,.46,.03],[-.28,.74,.03],[-.35,.98,.03]]],{x});box(dark,x,.4,-.01,.06,.05,.46,.01)}box(snow,0,1,-.35,1.75,.06,.08,.02)}
  else if(kind==='festive'){rod(wood,[0,0,0],[0,1.6,0],.5,.4,8);for(const[y,r,h]of[[1,3.6,3.6],[3,2.8,3.2],[5,2,2.8],[6.8,1.3,2.2]]){cone('#2e6345',y,r,h,12);cone(snow,y+h*.55,r*.48,h*.46,12)}
   for(let i=0;i<46;i++){const t=i/46,a=i*2.4,y=1.3+t*6.8,r=3.25*(1-t)+.4;g.ball(m,['#ff5a4d','#ffd23d','#5ab4ff','#ffffff'][i%4],Math.cos(a)*r,y,Math.sin(a)*r,.16,.16,.16,{rows:3,seg:6})}
   for(let i=0;i<5;i++){const a=i*1.2566;rod('#ffd23d',[0,9.1,0],[Math.sin(a)*.6,9.1+Math.cos(a)*.6,0],.16,.01,4)}}
  else if(kind==='stall'){const c=['#c8483a','#3b78c2','#4f8a5c'][arg|0];for(const x of[-1.4,1.4])for(const z of[-.8,.8])box(wood,x,1.15,z,.14,2.3,.14);box('#8a6440',0,.55,.55,3,1.1,.6,.04);for(let i=0;i<6;i++)box(i%2?snow:c,-1.33+i*.533,2.45,0,.533,.14,2.3,.02,[.17,0,0]);for(let i=0;i<5;i++)g.ball(m,['#ee8630','#c8483a','#e8c53a'][i%3],-.9+i*.45,1.24,.55,.14,.14,.14,{rows:3,seg:6})}
  else if(kind==='pole'){rod(wood,[0,0,0],[0,7,0],.16,.11,7);box(wood,0,6.6,0,1.7,.12,.12);for(const x of[-.75,.75])rod(dark,[x,6.65,0],[x,6.85,0],.05)}
  else if(kind==='boat')this.trawler(g,box,rod,['#9e3b32','#2f6690','#2f7a5b','#d08a2e'][arg|0],snow)
  else if(kind==='yacht'){this.hull(g,[[-4.6,1.1,-.1,1.5],[-2.5,1.5,-.5,1.45],[.5,1.55,-.6,1.5],[3,1.05,-.4,1.65],[4.9,.4,.1,1.85],[5.5,.04,.6,1.95]],'#f2f4f5','#2f6690','#b98a55',.12);
   box('#f2f4f5',0,1.75,.4,1.7,.6,3.6,.18);for(const e of[-1,1])box('#2b4a63',e*.86,1.82,.4,.03,.24,2.6);box('#7a4f2c',0,1.5,-2.8,1.5,.1,1.8);rod('#dfe3e6',[0,1.5,.9],[0,11.4,.9],.08,.05,8);rod('#dfe3e6',[0,2.75,.9],[0,2.75,-3.9],.06,.05,6);
   for(const e of[-1,1])rod(dark,[e*1.45,1.5,.7],[0,11,.9],.012,.012,3);rod(dark,[0,1.95,5.3],[0,11.2,.9],.014,.014,3);rod(dark,[0,1.5,-4.5],[0,11.3,.9],.012,.012,3);
   g.prism(m,'#f7f3e8',[[.78,2.9],[.78,11],[-3.7,2.95]],.05);g.prism(m,'#d9574a',[[1.15,9.6],[1.25,2.6],[4.9,2.2]],.04);for(const y of[4.6,6.4,8.2])box('#c9c2ae',0,y,.78-(11-y)*.28,.07,.03,(11-y)*.5);rod('#7a4f2c',[0,1.5,-3.9],[0,2.5,-3.6],.03,.03,5)}
  else if(kind==='dinghy'){const c=['#3f7fa8','#c8483a','#e8e0cc'][arg|0];this.hull(g,[[-1.7,.62,.12,.8],[-.6,.8,0,.76],[.6,.74,0,.8],[1.5,.36,.12,.92],[1.95,.03,.4,1]],c,'#efe6d2',wood,.42);for(const z of[-1.1,0,1])box('#a9784a',0,.66,z,z>.5?.95:1.4,.06,.3,.01);for(const e of[-1,1]){rod('#c59a62',[e*.35,.76,-1.5],[e*.62,.8,1.2],.03,.03,5);box('#c59a62',e*.65,.81,1.4,.14,.03,.5,.01)}rod('#d8c793',[0,.9,1.9],[0,.55,1.2],.03,.03,5)}
  else if(kind==='freighter')this.ship(g,box,rod,snow)
  else if(kind==='logs'){for(const[x,y]of[[-.9,.35],[0,.35],[.9,.35],[-.45,1],[.45,1],[0,1.65]]){rod('#73513a',[x,y,-2],[x,y,2],.37,.37,9);for(const z of[-2.02,2.02])rod('#d6ad7a',[x,y,z],[x,y,z+Math.sign(z)*.02],.3,.3,9)}box(snow,0,2.02,0,.55,.12,3.9,.06)}
  else if(kind==='gable'){ // unit roof: 1 wide, 1 tall, 1 deep; each building stretches it
   const tile=bare?['#b4533a','#5d6b7d','#7a5a3c'][arg|0]||'#b4533a':snow,edge=bare?['#8e3c29','#434f5f','#59402a'][arg|0]||'#8e3c29':'#dde7f0',beam='#efe6d2',rows=6;
   // Overlapping courses of shingle down both slopes.
   for(const e of[1,-1])for(let i=0;i<rows;i++){const t0=i/rows,t1=(i+1)/rows,z0=e*.53*(1-t0),z1=e*.53*(1-t1),y0=t0*1.0-.05,y1=t1*1.0-.05,lip=.035,c=i%2?tile:edge,
     A=[-.52,y0+lip,z0],B=[.52,y0+lip,z0],C=[.52,y1,z1],D=[-.52,y1,z1];
    if(e>0){g.quad(m,c,A,B,C,D);g.quad(m,edge,[-.52,y0,z0],[.52,y0,z0],B,A)}else{g.quad(m,c,B,A,D,C);g.quad(m,edge,[.52,y0,z0],[-.52,y0,z0],A,B)}}
   const wall='#c9b294';g.tri(m,wall,[.47,0,.47],[.47,0,-.47],[.47,.9,0]);g.tri(m,wall,[-.47,0,-.47],[-.47,0,.47],[-.47,.9,0]);
   for(const x of[-.52,.52]){rod(beam,[x,-.04,.53],[x,.96,0],.018,.018,4);rod(beam,[x,-.04,-.53],[x,.96,0],.018,.018,4)}
   for(const x of[-.474,.474]){box(beam,x,.32,0,.012,.3,.15);box('#6f97b5',x*1.012,.32,0,.012,.23,.11);box(beam,x*1.025,.32,0,.008,.23,.012)}
   box(edge,0,.965,0,1.07,.07,.05,.01);g.quad(m,'#4a3428',[-.5,0,-.5],[.5,0,-.5],[.5,0,.5],[-.5,0,.5])}
  else if(kind==='fur')this.furniture(g,arg.split('.')[0],+arg.split('.')[1]||0);
  else if(kind==='dome'){g.ball(m,'#cfd8e2',0,0,0,1,1,1,{rows:10,seg:16});if(!bare)g.loft(m,snow,[[.72,.72,.72],[.92,.44,.44],[1.02,.02,.02]],{seg:16});box(dark,0,.55,.72,.22,.9,.3,.02,[-.75,0,0])}
  else if(kind==='tank'){rod('#8d5a3c',[0,1.2,0],[0,3.4,0],1.3,1.3,20);for(const y of[1.5,2.3,3.1])rod(dark,[0,y,0],[0,y+.07,0],1.325,1.325,20);rod(shade('#8d5a3c',.7),[0,3.4,0],[0,4.05,0],1.42,.06,20);cone(snow,3.44,1.45,.8,20);for(const x of[-.9,.9])for(const z of[-.9,.9])rod(dark,[x,0,z],[x,1.3,z],.09)}
  return g}
};
