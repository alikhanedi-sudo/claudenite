// Plays a Deathrun course by the real movement rules and reports tries per level (-1: never beaten). Paste into the page, then drRun('easy',30).out
window.drRun=(diff,levels,max=500)=>{SAVE.run={diff,levels};SAVE.mode='deathrun';App.play();const r=G.run,me=G.me,D=Deathrun,out=[],dt=1/60;App.running=false;Sound.muted=true;const T0=performance.now();let nan=0;
 D.die=function(){r.dead=true};const toast=UI.toast;UI.toast=()=>{};
 for(let L=window.TR?TR[0]-1:0;L<(window.TR?TR[0]:r.total);L++){let ok=0,tries=0,far=0;const l=r.levels[L];
  while(!ok&&tries<max){tries++;r.at=L;r.dead=false;for(const d of l.dyn)if(d.kind==='fake')d.since=0;D.spawn();r.clock+=Math.random()*4;let i=0,wait=Math.random()*.6*(tries>1),off=.25+Math.random()*.35,brave=Math.random(),still=0;
   for(let n=0;n<60*45;n++){
    const last=i>=l.path.length,goal=L+1<r.total?r.levels[L+1]:r.goal;let q=last?{x:goal.x,y:goal.y,z:goal.z}:l.path[i]();
    const g=World.ground(me.x,me.y,me.z,.45),on=me.vy<=0&&me.y<=g+.08;let stop=false;
    const hx=Math.sin(l.yaw),hz=Math.cos(l.yaw);
    if(q.seats){// the wheel: get on the seat at the near side while it rises, get off as it comes to the far side
     const mid=b=>[(b.x0+b.x1)/2,(b.z0+b.z1)/2,b.y1],seat=q.seats.find(b=>D.stands(b));if(seat){const[a,c,y]=mid(seat),u=(a-q.x)*hx+(c-q.z)*hz;if(u>2.2&&y<q.y+1.9){i++;continue}q={x:a,z:c,y};if(Math.hypot(me.x-a,me.z-c)<.3)stop=true}else{const near=q.seats.find(b=>{const[a,c,y]=mid(b),u=(a-q.x)*hx+(c-q.z)*hz;return u<-2.2&&y>q.y-1.3&&y<q.y+.5});if(near){const[a,c,y]=mid(near);q={x:a,z:c,y}}else if(on)stop=true}}
    else if(q.ride){const u=(me.x-q.x)*hx+(me.z-q.z)*hz;if(D.stands(q.b)){const d=q.b.dyn,o=D.offset(d,r.clock),s=Math.abs(o[0]+o[2]);if(s>d.amp-.4){i++;continue}if(Math.hypot(me.x-q.x,me.z-q.z)<.3)stop=true}else{const d=q.b.dyn,o=D.offset(d,r.clock);if(Math.abs(o[0]+o[2])>.6)stop=on}}
    const dx=q.x-me.x,dz=q.z-me.z,dd=Math.hypot(dx,dz);
    if(!stop&&!q.ride&&dd<(q.b?.8:.7)&&on&&Math.abs(me.y-q.y)<.6){if(!last){i++;wait=Math.random()<.4?Math.random()*1.2:0;continue}}
    if(on&&wait>0){wait-=dt;const b=l.dyn.find(d=>(d.kind==='vanish'||d.kind==='blink')&&D.stands(d.b));if(!b)stop=true}
    let wx=dd?dx/dd:0,wz=dd?dz/dd:0,jump=false;const v=dd>1.6||!on?9.2:5.8;
    // the floor ahead ends
    const a=World.ground(me.x+wx*off,me.y,me.z+wz*off,.1);const edge=on&&a<me.y-.7;
    // look a moment ahead at anything that hurts
    let air=false,low=false,high=false;for(let k=2;k<34&&on;k+=3){const s=k*dt,p={x:me.x+(stop?0:wx*Math.min(dd,v*s)),y:me.y,z:me.z+(stop?0:wz*Math.min(dd,v*s)),crouch:false,slide:0,down:false};for(const K of l.kills){const B=[K.x,K.z];if(D.hits(K,p,r.clock+s)){if(K.h<1.2&&!K.saw&&(K.spin||K.move)){if(k<20)low=true}else if(!(K.T===undefined))high=true;else if(k*dt*v<off*3+1.1)low=true}if(K.move){K.x=B[0];K.z=B[1]}}}
    if(on&&edge&&!stop){// a jump: is the landing on something that is there, and free of fire on the way?
     const T=.55;let bad=false;for(let k=3;k<44;k+=4){const s=k*dt,p={x:me.x+wx*Math.min(dd,9*s),y:me.y+8*s-11*s*s,z:me.z+wz*Math.min(dd,9*s)};for(const K of l.kills){const B=[K.x,K.z];if(D.hits(K,p,r.clock+s))bad=true;if(K.move){K.x=B[0];K.z=B[1]}}}
     const bd=q.b?.dyn;if(bd?.kind==='blink'&&!(D.blinkOn(bd,r.clock+.5)&&D.blinkOn(bd,r.clock+1.15)))bad=true;if(bd&&bd.kind==='lift'&&q.b.y1>me.y+1)bad=true;if(bd?.kind==='vanish'&&!bd.solid)bad=true;if(bad&&still<(bd?.kind==='blink'&&!l.dyn.some(d=>d.kind==='blink'&&D.stands(d.b))?9:4+brave*3))stop=true;else jump=true}
    if(on&&!edge&&!stop&&q.b?.dyn?.kind==='blink'){const nd=q.b.dyn,e=World.ground(me.x+wx*1.5,me.y,me.z+wz*1.5,.1);if(e<me.y-.7&&!(D.blinkOn(nd,r.clock+.62)&&D.blinkOn(nd,r.clock+1.2)))stop=true}
    if(low&&!stop)jump=true;if(low&&stop&&on)jump=true;if(high&&!jump)stop=true;
    const ice=l.dyn.some(d=>d.kind==='ice'&&D.stands(d.b)),belt=l.dyn.find(d=>d.kind==='belt'&&D.stands(d.b));
    if(stop){still+=dt;wx=wz=0;if(belt){wx=-belt.push[0]/9;wz=-belt.push[1]/9}}else still=0;
    if(!on&&!r.push&&dd>.01){const h=me.y-q.y,tau=(me.vy+Math.sqrt(Math.max(0,me.vy*me.vy+44*h)))/22,need=dd/Math.max(.05,tau),ux=wx,uz=wz;/* pick the push whose easing lands on the spot */const E=1-Math.exp(-2.5*tau),r1=E/2.5;const wantx=(dx-me.vx*r1)/Math.max(.02,tau-r1),wantz=(dz-me.vz*r1)/Math.max(.02,tau-r1),W=Math.hypot(wantx,wantz),k=Math.min(1,9.2/Math.max(.01,W));wx=wantx*k/9.2;wz=wantz*k/9.2;air=true}
    if(r.push){const lat=(q.x-me.x)*-hz+(q.z-me.z)*hx;const nx=l.path[i+1]?l.path[i+1]():q;const w=clamp(((nx.x-me.x)*-hz+(nx.z-me.z)*hx),-1,1);wx=-hz*w;wz=hx*w;}
    if(window.TR&&TR[0]===L+1&&tries===3&&n%8===0)(window.TL||(window.TL=[])).push([n,i,+((me.x-l.x)*hx+(me.z-l.z)*hz).toFixed(1),+me.y.toFixed(1),+dd.toFixed(1),stop,edge,low,high,on,q.b?q.b.dyn?.solid:'']);const sprint=air||(dd>1.5)&&!stop&&!(ice&&dd<2.5);
    moveActor(me,wx,wz,{sprint,crouch:false,jump:D.jump(jump,dt),up:false},dt);D.update(dt);if(!Number.isFinite(me.x+me.y+me.z)){nan++;break}
    if(D.stands&&l.dyn.some(d=>(d.kind==='cannon'||d.kind==='bounce')&&d.hit===r.clock)){const d=l.dyn.find(d=>d.hit===r.clock);i=Math.max(i,l.path.findIndex(f=>f().b===d.b)+1)}
    far=Math.max(far,i);if(r.dead){if(tries<9)(window.LOG||(window.LOG=[])).push([diff,L+1,i,+((me.x-l.x)*hx+(me.z-l.z)*hz).toFixed(1),+((me.x-l.x)*-hz+(me.z-l.z)*hx).toFixed(1),+me.y.toFixed(1),+(l.y).toFixed(1),n]);break}if(r.at>L||r.done){ok=1;break}}}
  out.push([L+1,l.names.join('+'),ok?tries:-1,far+'/'+l.path.length])}
 UI.toast=toast;return{out,nan,ms:performance.now()-T0}};
