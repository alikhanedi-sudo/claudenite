'use strict';
// Weapon sounds, all made here from noise and tones: every gun has its own shot and its own handling sounds.
// They are worked out once, one at a time while nothing else is going on, and then just played back.
const Foley={
 RATE:32000,bank:{},queue:null,
 // ---- a small workshop: each call adds a layer to d, starting at t seconds ----
 make(sec){return new Float32Array(this.RATE*sec|0)},
 // Filtered noise. f0 slides to f1; kind is low, high or band.
 hiss(d,t,len,vol,f0,f1=f0,kind='low',att=.0006,curve=5){const R=this.RATE,a=t*R|0,n=Math.min(len*R|0,d.length-a);let lo=0,bd=0;for(let i=0;i<n;i++){const k=i/n,f=2*Math.sin(Math.PI*Math.min(.24,f0*Math.pow(f1/f0,k)/R)),x=Math.random()*2-1;lo+=f*bd;const hi=x-lo-(kind==='band'?.35:.9)*bd;bd+=f*hi;d[a+i]+=(kind==='low'?lo:kind==='high'?hi:bd)*vol*Math.exp(-curve*k)*Math.min(1,i/(att*R))*(1-k)}return this},
 thump(d,t,len,vol,f0,f1,curve=5){const R=this.RATE,a=t*R|0,n=Math.min(len*R|0,d.length-a);let ph=0;for(let i=0;i<n;i++){const k=i/n;ph+=2*Math.PI*(f1+(f0-f1)*Math.exp(-k*9))/R;d[a+i]+=Math.sin(ph)*vol*Math.exp(-curve*k)*(1-k)}return this},
 // Struck steel: a few ringing tones that do not line up.
 ring(d,t,len,vol,f,parts=[1,1.52,2.31,3.47]){const R=this.RATE,a=t*R|0,n=Math.min(len*R|0,d.length-a);parts.forEach((m,q)=>{const w=2*Math.PI*f*m/R,p=q*1.7;if(f*m<R*.47)for(let i=0;i<n;i++)d[a+i]+=Math.sin(w*i+p)*vol/(1+q*.7)*Math.exp(-(6+q*3)*i/n)});return this},
 // Two hard surfaces meeting: a tick, a knock and a short ring.
 clack(d,t,vol,f,body=.5){return this.hiss(d,t,.012,vol,f*2.2,f*1.5,'high').hiss(d,t,.035,vol*.8,f,f*.7,'band').ring(d,t,.07,vol*.24,f*.9).thump(d,t,.05,vol*body,f*.16,f*.09)},
 scrape(d,t,len,vol,f0,f1){return this.hiss(d,t,len,vol,f0,f1,'band',len*.3,1.6)},
 echo(d,list){const s=d.slice();for(const[t,k]of list){const o=t*this.RATE|0;let y=0;for(let i=o;i<d.length;i++){y+=(s[i-o]-y)*.22;d[i]+=y*k}}return this},
 done(d,peak=.95,drive=1.6){let m=0;for(let i=0;i<d.length;i++){d[i]=Math.tanh(d[i]*drive);m=Math.max(m,Math.abs(d[i]))}const k=peak/(m||1),n=d.length,f=Math.min(n,400);for(let i=0;i<n;i++)d[i]*=k*(i>n-f?(n-i)/f:1);return d},
 // ---- recipes ----
 SOUNDS:{
  'pistol.shot':F=>{const d=F.make(.5);F.hiss(d,0,.02,1.3,9000,5000,'high').hiss(d,0,.11,1.9,3400,700).thump(d,0,.12,1.1,210,70).hiss(d,.02,.42,.42,900,240).clack(d,.045,.22,2600,.1);return F.echo(d,[[.07,.18],[.13,.1]]).done(d)},
  'smg.shot':F=>{const d=F.make(.32);F.hiss(d,0,.014,1.1,9500,6000,'high').hiss(d,0,.075,1.8,4200,1000).thump(d,0,.08,.9,190,85).hiss(d,.015,.26,.3,1100,300).clack(d,.032,.3,3100,.1);return F.done(d,.85)},
  'rifle.shot':F=>{const d=F.make(.75);F.hiss(d,0,.022,1.6,8000,3800,'high').hiss(d,0,.15,2.3,2900,420).thump(d,0,.17,1.6,165,48).hiss(d,.03,.68,.55,760,170).clack(d,.052,.26,1900,.2);return F.echo(d,[[.09,.22],[.19,.13]]).done(d,.97,1.9)},
  'shotgun.shot':F=>{const d=F.make(1);F.hiss(d,0,.03,1.4,6500,2500,'high').hiss(d,0,.26,2.6,2100,240).thump(d,0,.27,2.1,130,38).hiss(d,.04,.9,.7,560,120);return F.echo(d,[[.11,.25],[.24,.14]]).done(d,1,2)},
  'sniper.shot':F=>{const d=F.make(1.9);F.hiss(d,0,.012,2.4,11000,8000,'high').hiss(d,0,.2,2.8,3600,300).thump(d,0,.34,2.4,150,32).hiss(d,.05,1.75,.8,620,85).hiss(d,.09,.5,.35,2400,500,'band');return F.echo(d,[[.16,.34],[.33,.24],[.58,.15]]).done(d,1,2.1)},
  'launcher.shot':F=>{const d=F.make(1.3);F.thump(d,0,.25,2,120,40).hiss(d,0,.09,1.8,1500,500).hiss(d,.03,1.2,1.3,2600,480,'band',.05,2.6).hiss(d,.05,1.1,.6,420,130);return F.done(d,.95)},
  far:F=>{const d=F.make(1.1);F.hiss(d,0,.12,1.3,900,220).thump(d,0,.2,1,95,38).hiss(d,.05,1,.55,420,90);return F.echo(d,[[.18,.4],[.36,.25]]).done(d,.8)},
  // magazines
  'pistol.out':F=>{const d=F.make(.24);F.clack(d,0,.5,3400,.15).scrape(d,.03,.16,.4,2600,4200);return F.done(d,.5)},
  'pistol.in':F=>{const d=F.make(.22);F.scrape(d,0,.07,.35,4200,2400).clack(d,.075,1,2300,.6);return F.done(d,.62)},
  'pistol.rack':F=>{const d=F.make(.2);F.scrape(d,0,.03,.4,3000,5200).clack(d,.032,1.1,2800,.35);return F.done(d,.62)},
  'smg.out':F=>{const d=F.make(.26);F.clack(d,0,.6,2700,.2).scrape(d,.035,.18,.45,2200,3600);return F.done(d,.5)},
  'smg.in':F=>{const d=F.make(.26);F.scrape(d,0,.08,.4,3600,2000).clack(d,.085,1,1900,.6).ring(d,.085,.13,.1,2500);return F.done(d,.62)},
  'smg.back':F=>{const d=F.make(.2);F.scrape(d,0,.12,.55,1700,3300).clack(d,.11,.7,2300,.2);return F.done(d,.52)},
  'smg.rack':F=>{const d=F.make(.24);F.clack(d,0,1.2,2500,.4).ring(d,.004,.2,.18,3100);return F.done(d,.66)},
  'rifle.out':F=>{const d=F.make(.32);F.clack(d,0,.75,1700,.45).scrape(d,.05,.2,.5,1400,2400).ring(d,.01,.12,.1,1500);return F.done(d,.55)},
  'rifle.in':F=>{const d=F.make(.34);F.clack(d,0,.45,1500,.3).scrape(d,.03,.07,.35,2000,1300).clack(d,.11,1.2,1250,.8);return F.done(d,.68)},
  'rifle.back':F=>{const d=F.make(.24);F.scrape(d,0,.13,.7,1100,2300).clack(d,.12,.9,1500,.4);return F.done(d,.6)},
  'rifle.rack':F=>{const d=F.make(.28);F.scrape(d,0,.035,.5,2400,1500).clack(d,.036,1.4,1450,.7).ring(d,.04,.2,.16,1900);return F.done(d,.72)},
  'shotgun.shell':F=>{const d=F.make(.24);F.scrape(d,0,.09,.4,1500,2500).clack(d,.085,.8,1350,.5).clack(d,.14,.35,2600,.1);return F.done(d,.55)},
  'shotgun.back':F=>{const d=F.make(.24);F.scrape(d,0,.12,.8,900,1900).clack(d,.11,1.1,1150,.7);return F.done(d,.72)},
  'shotgun.rack':F=>{const d=F.make(.26);F.scrape(d,0,.09,.7,1900,1000).clack(d,.09,1.3,980,.9).ring(d,.095,.14,.1,1500);return F.done(d,.78)},
  // the big one: lift, long pull, snap shut, lock
  'sniper.lift':F=>{const d=F.make(.16);F.clack(d,0,.8,1900,.35).scrape(d,.02,.07,.35,1700,2300);return F.done(d,.55)},
  'sniper.back':F=>{const d=F.make(.36);F.scrape(d,0,.17,.75,1200,2700).clack(d,.16,1.1,1550,.5).ring(d,.165,.19,.2,2100);return F.done(d,.72)},
  'sniper.rack':F=>{const d=F.make(.4);F.scrape(d,0,.085,.7,2700,1300).clack(d,.085,1.5,1250,.95).clack(d,.17,.95,1750,.4).ring(d,.09,.26,.18,1650);return F.done(d,.84)},
  'sniper.out':F=>{const d=F.make(.42);F.clack(d,0,.8,1400,.6).scrape(d,.06,.26,.55,900,1700).ring(d,.01,.16,.12,1200);return F.done(d,.6)},
  'sniper.in':F=>{const d=F.make(.42);F.clack(d,0,.5,1200,.5).scrape(d,.04,.09,.4,1600,1000).clack(d,.14,1.4,880,1.1).ring(d,.145,.2,.1,1100);return F.done(d,.76)},
  'sniper.case':F=>{const d=F.make(.5);for(const[t,v]of[[0,.5],[.13,.3],[.22,.2],[.28,.12]])F.ring(d,t,.16,v,4100+t*900,[1,1.41,2.09]);return F.done(d,.2)},
  'launcher.out':F=>{const d=F.make(.4);F.scrape(d,0,.3,.6,500,1100);return F.done(d,.45)},
  'launcher.in':F=>{const d=F.make(.5);F.scrape(d,0,.2,.6,1000,550).clack(d,.2,1.2,620,1.2).clack(d,.33,.6,1500,.3);return F.done(d,.68)},
  draw:F=>{const d=F.make(.26);F.hiss(d,0,.2,.6,1400,2600,'band',.05,2).clack(d,.12,.4,1900,.3);return F.done(d,.36)},
  dry:F=>{const d=F.make(.08);F.clack(d,0,.8,3000,.2);return F.done(d,.45)}},
 // ---- what every gunshot gets on top of its own recipe: the snap of the bullet, a punch, and the shot coming back off the land ----
 // k is how big the gun is. A silenced one keeps only a little of the room.
 master(dry,k,quiet){const R=this.RATE,d=this.make(Math.max(dry.length/R,quiet?.5:.8+k));d.set(dry);
  if(!quiet){this.hiss(d,0,.006,1.3,13000,9000,'high',.00003,3).hiss(d,.001,.075,.75*k,1300,550,'band').thump(d,.002,.2,.75*k,105,40).hiss(d,.04,.5+k*.95,.14+.11*k,950,110,'low',.035,3.5)}
  // three slaps, each duller and fainter than the last
  [[.093,.24,.3],[.187,.15,.18],[.331,.1,.1]].forEach(([t,v,dull])=>{const o=(t+Math.random()*.012)*R|0,g=v*(quiet?.3:k);let y=0;for(let i=o;i<d.length&&i-o<dry.length+600;i++){y+=((dry[i-o]||0)-y)*dull;d[i]+=y*g}});
  return this.done(d,quiet?.72:.98,1.25)},
 // Three takes of each shot, so a burst is not one sound stamped again and again.
 TAKES:3,
 warm(){if(this.queue||!Sound.ctx)return;this.queue=Object.keys(this.SOUNDS).sort((a,b)=>b.endsWith('shot')-a.endsWith('shot'));for(const k of Object.keys(this.SOUNDS))if(k.endsWith('shot'))for(let i=2;i<=this.TAKES;i++)this.queue.push(k+'#'+i);const next=()=>{const k=this.queue.shift();if(!k)return;this.get(k);setTimeout(next,App.running&&G.phase!=='lobby'?90:12)};setTimeout(next,60)},
 get(name){if(this.bank[name])return this.bank[name];const base=name.split('#')[0],id=base.split('.')[0];let d=this.SOUNDS[base](this);if(base.endsWith('.shot'))d=this.master(d,(this.LOUD[id]||this.LOUD[WEAPONS[id]?.like]||.6)*1.15,!!WEAPONS[id]?.quiet||id==='m4');const b=Sound.ctx.createBuffer(1,d.length,this.RATE);b.getChannelData(0).set(d);return this.bank[name]=b},
 play(name,at,vol=1,bend=.03){const c=Sound.ctx;if(!c||!this.SOUNDS[name.split('#')[0]])return false;const buf=this.bank[name];if(!buf){if(!at)this.get(name);return false}
  let v=vol*SAVE.sfx/100,pan=0,cut=0;if(at&&G){const me=G.me,dx=at.x-me.x,dz=at.z-me.z,d=Math.hypot(dx,dz);v*=1/(1+d/16);if(d>1)pan=clamp((-Math.cos(G.yaw)*dx+Math.sin(G.yaw)*dz)/d,-1,1);if(d>12)cut=14000/(1+d/22)}if(v<.012||!Sound.room(!at,v))return true;
  const s=c.createBufferSource(),g=c.createGain();s.buffer=buf;s.playbackRate.value=1+(Math.random()-.5)*2*bend;g.gain.value=v;let end=s;if(cut){const f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=cut;end.connect(f);end=f}end.connect(g);end=g;if(pan&&c.createStereoPanner){const p=c.createStereoPanner();p.pan.value=pan;end.connect(p);end=p}end.connect(Sound.out);Sound.voices++;s.onended=()=>Sound.voices--;s.start();return true},
 LOUD:{pistol:.62,smg:.46,rifle:.68,shotgun:.86,sniper:1,launcher:.85},
 // ---- handling sounds follow the animation, so they always land on the movement ----
 CUES:{mag:id=>[[.13,id+'.out'],[id==='sniper'?.5:.51,id+'.in'],...(id==='pistol'?[[.735,'pistol.rack']]:[...(id==='sniper'?[[.7,'sniper.lift']]:[]),[id==='sniper'?.74:.71,id+'.back'],[.81,id+'.rack']])],shell:()=>[[.42,'shotgun.shell']],rocket:()=>[[.12,'launcher.out'],[.46,'launcher.in']]},
 CYCLE:{shotgun:[[.1,'shotgun.back'],[.5,'shotgun.rack']],sniper:[[.16,'sniper.lift'],[.27,'sniper.back'],[.5,'sniper.case'],[.54,'sniper.rack']]},
 follow(n,a,r0,c0){const id=n.item?.id,h=id&&handling(id);if(!h)return;const me=a===G.me,at=me?null:a;if(!me&&dist(a,G.me)>26)return;const cross=(list,p0,p1,vol)=>{for(const[t,s]of list)if(p0<t&&p1>=t)this.play(s,at,vol,.02)};
  if(n.reload>0&&h.reload&&a.reload)cross(this.CUES[h.reload](kin(id)),n.reload<r0?0:r0,n.reload,.8);const Y=this.CYCLE[id]||this.CYCLE[kin(id)];if(n.cycle>0&&Y)cross(Y,n.cycle<c0?0:c0,n.cycle,.85)}};
{const step=Anim.step;Anim.step=function(n,a,it,dt,aiming){const r=n.reload,c=n.cycle,k=n.key,o=step.call(this,n,a,it,dt,aiming);if(G&&G.live){Foley.follow(n,a,r,c);if(a===G.me&&n.key!==k&&n.item&&WEAPONS[n.item.id]?.mag)Foley.play('draw',null,.7)}return o};
 const start=Sound.start;Sound.start=function(){start.call(this);Foley.warm()};const shot=Sound.shot;
 Sound.shot=function(w,at){if(w.quiet&&at&&dist(at,G.me)>38)return;const id=Object.keys(WEAPONS).find(k=>WEAPONS[k]===w);if(at&&SAVE.soundViz&&G&&G.live)UI.blip(at,'fire');const d=at?dist(at,G.me):0;if(d>55&&Foley.bank.far){Foley.play('far',at,(Foley.LOUD[id]||.6)*2.2,.08);return}let name=(Foley.SOUNDS[id+'.shot']?id:w.like)+'.shot';const take=name+'#'+(1+(Math.random()*Foley.TAKES|0));if(Foley.bank[take])name=take;if(!Foley.play(name,at,Foley.LOUD[id]||.6,.035)){const s=SAVE.soundViz;SAVE.soundViz=false;shot.call(this,w,at);SAVE.soundViz=s}};
 Sound.reload=function(){}}
