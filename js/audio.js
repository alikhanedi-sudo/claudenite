'use strict';
// All sounds are synthesised here, so there are no asset files or licences to manage.
const Sound={ctx:null,out:null,buf:null,wind:null,storm:null,voices:0,
 start(){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;
  if(!this.ctx){const c=this.ctx=new A();this.music();this.out=c.createGain();this.out.connect(c.destination);
   this.buf=c.createBuffer(1,c.sampleRate,c.sampleRate);const d=this.buf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
   const loop=(type,freq)=>{const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();if(freq===380)this.windTone=f;s.buffer=this.buf;s.loop=true;f.type=type;f.frequency.value=freq;g.gain.value=0;s.connect(f);f.connect(g);g.connect(this.out);s.start();return g};
   // The storm's hum: low tones (with overtones that small phone speakers can still play) and wind through a slow filter.
   const hum=this.humGain=c.createGain(),swell=this.humSwell=c.createGain();hum.gain.value=0;swell.gain.value=.35;swell.connect(hum);hum.connect(this.out);
   for(const[type,f,v]of[['sine',55,.42],['sine',55.2,.36],['triangle',110,.3],['triangle',165.3,.09]]){const o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.value=f;g.gain.value=v;o.connect(g);g.connect(swell);o.start()}
   {const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain(),lfo=c.createOscillator(),sweep=c.createGain();s.buffer=this.buf;s.loop=true;f.type='lowpass';f.frequency.value=210;f.Q.value=5;g.gain.value=.55;lfo.frequency.value=.23;sweep.gain.value=90;lfo.connect(sweep);sweep.connect(f.frequency);s.connect(f);f.connect(g);g.connect(swell);s.start();lfo.start()}
   this.wind=loop('lowpass',380);this.storm=loop('bandpass',140)}
  this.ctx.resume();this.volume()},
 volume(){if(this.out)this.out.gain.value=this.muted?0:SAVE.volume/100},
 // A small original lobby loop, only while the menu is up.
 music(){const notes=[220,277,330,440,330,277,196,247,294,392,294,247];let i=0;setInterval(()=>{if(SAVE.music&&!this.muted&&typeof App!=='undefined'&&!App.running){const n=notes[i++%notes.length];this.tone(n,.5,.12*SAVE.music/100);if(i%4===1)this.tone(n/2,1.2,.1*SAVE.music/100)}},320)},
 // Position relative to the listener gives stereo pan, distance fade and muffling.
 noise(freq,dur,vol,at,type,cat){if(at&&SAVE.soundViz&&G&&G.live&&vol>.08&&typeof UI!=='undefined')UI.blip(at,cat||'fire');
  const c=this.ctx;if(!c||this.voices>24)return;let pan=0,v=vol*(cat==='step'?SAVE.steps:cat==='ui'?SAVE.uiVol:SAVE.sfx)/100,f=freq;
  if(at&&G){const me=G.me,dx=at.x-me.x,dz=at.z-me.z,d=Math.hypot(dx,dz);v*=1/(1+d/14);if(d>1)pan=clamp((-Math.cos(G.yaw)*dx+Math.sin(G.yaw)*dz)/d,-1,1);f=freq/(1+d/90)}
  if(v<.008)return;const s=c.createBufferSource(),fl=c.createBiquadFilter(),g=c.createGain(),t=c.currentTime;s.buffer=this.buf;fl.type=type||'lowpass';fl.frequency.value=f;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);
  s.connect(fl);fl.connect(g);let end=g;if(c.createStereoPanner){const p=c.createStereoPanner();p.pan.value=pan;g.connect(p);end=p}end.connect(this.out);this.voices++;s.onended=()=>this.voices--;s.start(t,Math.random()*.5);s.stop(t+dur)},
 tone(freq,dur,vol){const c=this.ctx;if(!c)return;const o=c.createOscillator(),g=c.createGain(),t=c.currentTime;o.type='triangle';o.frequency.value=freq;g.gain.setValueAtTime(vol||.001,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g);g.connect(this.out);o.start(t);o.stop(t+dur)},
 shot(w,at){const[f,d,v]=w.snd;this.noise(f,d,v,at);this.noise(f/6,d*1.4,v*.7,at);if(!at){this.noise(110,.13,v*.9);this.noise(6200,.03,v*.35,undefined,'highpass')}},
 // filter, length, loudness, filter kind, and a knock or ring on top for hard floors
 STEPS:{grass:[520,.07,1],wood:[900,.06,1.1,'bandpass',150],stone:[2400,.04,.8,'bandpass',95],road:[1500,.05,.8,'bandpass'],metal:[1800,.05,.8,'bandpass',420],snow:[3600,.13,.7,'highpass'],sand:[1300,.11,.55],mud:[240,.16,1.4],water:[1500,.2,1,'bandpass']},
 surface(a){const h=World.height(a.x,a.z);for(const b of World.near(a.x,a.z,.3))if(Math.abs(b.y1-a.y)<.25&&a.x>b.x0-.3&&a.x<b.x1+.3&&a.z>b.z0-.3&&a.z<b.z1+.3&&b.y1>h+.01){const m=b.piece?b.piece.m:b.mat;return/wood|plank|siding|fabric|rug|bark/.test(m)?'wood':/metal|rust|cobalt|crimson|appliance/.test(m)?'metal':'stone'}
  return a.y<WATER+.15?'water':a.y<WATER+1.8?'mud':!World.flat&&roadDist(a.x,a.z)<ROAD_HALF+.3?'road':!World.flat&&snowAt(a.x,a.z)>.5?'snow':!World.flat&&desertAt(a.x,a.z)>.5?'sand':'grass'},
 step(at,loud,who){const a=who||at||G&&G.me,[f,d,v,type,knock]=this.STEPS[a?this.surface(a):'grass'],jit=.9+Math.random()*.2;this.noise(f*jit,d,loud*v,at,type,'step');if(knock)this.noise(knock*jit,d*1.3,loud*.7,at,undefined,'step')},
 click(at){this.noise(3500,.035,.18,at,'highpass',at?undefined:'ui')},
 reload(at){this.click(at);setTimeout(()=>this.click(at),180)},
 // One tick per shot, not one per shotgun pellet. A headshot rings higher and a shield sounds glassy.
 hit(head,shield){const t=performance.now();if(t-(this.hitAt||0)<35)return;this.hitAt=t;const v=SAVE.sfx/100;this.tone(head?1500:shield?1150:850,.08,.2*v);if(head)this.tone(2250,.12,.1*v);this.noise(shield?5200:2600,.04,.16,undefined,'highpass')},
 crack(){this.noise(4200,.28,.34,undefined,'highpass');this.tone(1900,.16,.12*SAVE.sfx/100)},
 ko(){const v=SAVE.sfx/100;this.noise(500,.16,.4);[523,784,1047].forEach((f,i)=>setTimeout(()=>this.tone(f,.28,.2*v),i*70))},
 boom(at){this.noise(380,1.1,1.6,at);this.noise(1600,.35,.8,at)},
 // Fade the hum in and out. The gain is only touched when that changes, so the ramps stay smooth.
 hum(on){if(!this.ctx||!this.humGain)return;const v=on?.5*SAVE.ambience/100:0;if(v===this.humAt)return;this.humAt=v;this.humGain.gain.setTargetAtTime(v,this.ctx.currentTime,on?.25:.18)},
 // One swell for each damage tick: up in a twentieth of a second, then easing away before the next.
 humPulse(k){if(!this.ctx||!this.humSwell)return;const g=this.humSwell.gain,t=this.ctx.currentTime;g.cancelScheduledValues(t);g.setTargetAtTime(.35+k*1.1,t,.045);g.setTargetAtTime(.35,t+.16,.22)},
 // The transport plane: droning turboprops that fade with distance, the ramp, the jump buzzer and the boot.
 engine(k){const c=this.ctx;if(!c)return;if(!(k>0))k=0;const v=k*.16*SAVE.ambience/100;if(!this.motor){if(!v)return;const g=this.motor=c.createGain(),chug=c.createGain(),f=c.createBiquadFilter(),lfo=c.createOscillator(),depth=c.createGain();g.gain.value=0;chug.gain.value=.6;f.type='lowpass';f.frequency.value=480;lfo.type='sine';lfo.frequency.value=17;depth.gain.value=.35;lfo.connect(depth);depth.connect(chug.gain);for(const[n,a]of[[82,.45],[83.1,.4],[164.7,.25],[246.5,.12]]){const o=c.createOscillator(),q=c.createGain();o.type='sawtooth';o.frequency.value=n;q.gain.value=a;o.connect(q);q.connect(f);o.start()}f.connect(chug);chug.connect(g);g.connect(this.out);lfo.start()}
  if(Math.abs(v-(this.motorAt||0))<.002&&(v||!this.motorAt))return;this.motorAt=v;this.motor.gain.setTargetAtTime(v,c.currentTime,.25)},
 glide(type,f0,f1,dur,vol,late=0){const c=this.ctx;if(!c)return;const o=c.createOscillator(),g=c.createGain(),t=c.currentTime+late,v=vol*SAVE.sfx/100;o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+dur);g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(Math.max(.001,v),t+.04);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g);g.connect(this.out);o.start(t);o.stop(t+dur+.02)},
 ramp(){this.glide('sawtooth',95,190,2.2,.07);this.noise(1100,2.4,.35,undefined,'bandpass');this.noise(500,2.8,.4)},
 buzz(){for(const l of[0,.28])for(const f of[392,398])this.glide('square',f,f,.2,.06,l)},
 boot(){this.noise(240,.3,1.4);this.noise(1900,.09,.7);this.glide('sine',170,45,.25,.6);this.glide('triangle',1050,190,1.5,.16,.08)},
 // Indoors the wind drops and loses its top end.
 ambient(wind,storm,inside){if(!this.ctx)return;this.wind.gain.value=wind;this.storm.gain.value=storm;if(this.windTone)this.windTone.frequency.value=inside?190:380}};
