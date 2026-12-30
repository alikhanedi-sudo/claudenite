'use strict';
// All sounds are synthesised here, so there are no asset files or licences to manage.
const Sound={ctx:null,out:null,buf:null,wind:null,storm:null,voices:0,
 start(){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;
  if(!this.ctx){const c=this.ctx=new A();this.out=c.createGain();
   // A limiter at the end: twenty guns at once get squeezed together instead of crackling and dropping out.
   {const l=this.limit=c.createDynamicsCompressor();l.threshold.value=-9;l.knee.value=9;l.ratio.value=12;l.attack.value=.003;l.release.value=.18;this.out.connect(l);l.connect(c.destination)}
   this.music();
   this.buf=c.createBuffer(1,c.sampleRate,c.sampleRate);const d=this.buf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
   const loop=(type,freq)=>{const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();if(freq===380)this.windTone=f;s.buffer=this.buf;s.loop=true;f.type=type;f.frequency.value=freq;g.gain.value=0;s.connect(f);f.connect(g);g.connect(this.out);s.start();return g};
   // The storm's hum: low tones (with overtones that small phone speakers can still play) and wind through a slow filter.
   const hum=this.humGain=c.createGain(),swell=this.humSwell=c.createGain();hum.gain.value=0;swell.gain.value=.35;swell.connect(hum);hum.connect(this.out);
   for(const[type,f,v]of[['sine',55,.42],['sine',55.2,.36],['triangle',110,.3],['triangle',165.3,.09]]){const o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.value=f;g.gain.value=v;o.connect(g);g.connect(swell);o.start()}
   {const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain(),lfo=c.createOscillator(),sweep=c.createGain();s.buffer=this.buf;s.loop=true;f.type='lowpass';f.frequency.value=210;f.Q.value=5;g.gain.value=.55;lfo.frequency.value=.23;sweep.gain.value=90;lfo.connect(sweep);sweep.connect(f.frequency);s.connect(f);f.connect(g);g.connect(swell);s.start();lfo.start()}
   this.wind=loop('lowpass',380);this.storm=loop('bandpass',140)}
  this.wake();this.volume()},
 // Browsers put the sound to sleep when you switch tab, take a call or lock the phone, and not all of them wake it again. Any sign of you does.
 wake(e){if(!this.ctx&&e&&e.type!=='visibilitychange')this.start();const c=this.ctx;if(!c)return;if(c.state!=='running')c.resume?.()?.catch?.(()=>{});if(this.muted&&!this.film&&!document.hidden){this.muted=false;this.volume()}},
 watch(){for(const n of['pointerdown','keydown','touchend'])addEventListener(n,e=>{/* a click in a frame does not always give it the keyboard */if(!document.hasFocus())window.focus();this.wake(e)},true);document.addEventListener('visibilitychange',()=>{if(!document.hidden)this.wake()});addEventListener('pageshow',()=>this.wake())},
 // Room for one more sound? Your own always play; those far away give way first.
 room(own,v){return this.voices<(own?64:v>.12?44:26)},
 volume(){if(this.out)this.out.gain.value=this.muted?0:SAVE.volume/100},
 // The lobby song (audio/lobby.mp3): plucked strings, frame drums and a soft beat, made for the game. It is 40 bars at 96 beats a minute, 100
 // seconds exactly, with a little of its own end and beginning on either side, so that it goes round without a seam.
 SONG:'audio/lobby.mp3',LAP:.2,BARS:100,
 async music(){const c=this.ctx,g=this.songGain=c.createGain();g.gain.value=0;g.connect(this.out);try{const r=await fetch(this.SONG);if(!r.ok)throw 0;const d=await r.arrayBuffer(),b=await new Promise((ok,no)=>{const p=c.decodeAudioData(d,ok,no);p?.catch?.(no)});this.song=b}
  // Where the page may not read the file itself, the browser plays it.
  catch(e){try{const a=new Audio(this.SONG);a.loop=true;c.createMediaElementSource(a).connect(g);this.tape=a}catch(x){}}},
 // Called with every picture: it fades in with the menu and out as the match begins, and starts from the top when you come back.
 lobby(){const c=this.ctx,g=this.songGain;if(!g||c.state!=='running')return;const on=!App.running&&SAVE.music>0,t=c.currentTime,v=on?SAVE.music/100*(this.ducked?.1:1.5):0;if(v!==this.songAt){this.songAt=v;g.gain.cancelScheduledValues(t);g.gain.setTargetAtTime(v,t,on?.5:.35);if(!on)this.songOff=t+2}
  if(on&&!this.reel&&this.song){const s=this.reel=c.createBufferSource();s.buffer=this.song;s.loop=true;s.loopStart=this.LAP;s.loopEnd=this.LAP+this.BARS;s.connect(g);s.start(0,this.LAP)}
  else if(!on&&this.reel&&t>this.songOff){this.reel.stop();this.reel.disconnect();this.reel=null}
  if(this.tape){if(on&&this.tape.paused)this.tape.play().catch(()=>{});else if(!on&&!this.tape.paused&&t>this.songOff)this.tape.pause()}},
 // Every emote has its own loop in audio/emote (made by dev/song/emotes.py). The numbers are their lengths in seconds.
 TUNES:{kazak:13.44,gopak:14.4,wave:4.2857,cheer:3.4286,groove:5,jacks:3.2,robot:4,spin:3.8095,salute:4.6154,shrug:2.8571,pushup:3.6923,disco:4,twist:3,sprinkler:4.1379,backslide:4.3636,shred:3.3103,flex:5.2174},
 // How long an emote lasts in the lobby: whole loops of its music.
 emoteTime(id){const n=this.TUNES[id]||3.4;return n*Math.max(1,Math.ceil(3.4/n))},
 tunes:{},playing:new Map(),ducked:false,
 tune(id){if(!(id in this.tunes)){this.tunes[id]=null;const url='audio/emote/'+id+'.mp3';fetch(url).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(d=>new Promise((ok,no)=>{this.ctx.decodeAudioData(d,ok,no)?.catch?.(no)})).then(b=>this.tunes[id]=b,()=>this.tunes[id]=url)}return this.tunes[id]},
 // Called with every picture. Whoever is dancing near you is heard, your own loudest, three at the most; the music keeps step with the dance.
 emotes(){const c=this.ctx;this.ducked=false;if(!c||c.state!=='running'||typeof G==='undefined'||!G?.me)return;const me=G.me,want=new Map();
  if(SAVE.music>0&&!this.muted&&!(App.running&&App.paused())){const who=App.running?G.actors:[me,...Lobby.mates.map(q=>q.a)];
   who.filter(a=>a.emote&&this.TUNES[a.emote.id]&&a.alive!==false).map(a=>[a,a===me?0:App.running?Math.hypot(a.x-me.x,a.z-me.z):4]).filter(p=>p[1]<35).sort((a,b)=>a[1]-b[1]).slice(0,3).forEach(([a,d])=>want.set(a,SAVE.music/100*(a===me?1.1:.8/(1+d/7))))}
  for(const[a,p]of this.playing)if(!want.has(a)||a.emote!==p.of){p.g.gain.setTargetAtTime(0,c.currentTime,.05);if(p.s)p.s.stop(c.currentTime+.3);else setTimeout(()=>p.tape.pause(),200);this.playing.delete(a)}
  for(const[a,v]of want){let p=this.playing.get(a);if(!p){const id=a.emote.id,b=this.tune(id);if(!b)continue;const g=c.createGain(),len=this.TUNES[id],at=(a.emote.t||0)%len;g.gain.value=0;g.connect(this.out);p={of:a.emote,g};
     if(typeof b==='string'){const t=p.tape=new Audio(b);t.loop=true;t.currentTime=at;c.createMediaElementSource(t).connect(g);t.play().catch(()=>{})}else{const s=p.s=c.createBufferSource();s.buffer=b;s.loop=true;s.loopStart=.1;s.loopEnd=.1+len;s.connect(g);s.start(0,.1+at)}this.playing.set(a,p)}
   p.g.gain.setTargetAtTime(v,c.currentTime,.06);if(a===me)this.ducked=true}},
 // Position relative to the listener gives stereo pan, distance fade and muffling.
 noise(freq,dur,vol,at,type,cat){if(at&&SAVE.soundViz&&G&&G.live&&vol>.08&&typeof UI!=='undefined')UI.blip(at,cat||'fire');
  const c=this.ctx;if(!c)return;let pan=0,v=vol*(cat==='step'?SAVE.steps:cat==='ui'?SAVE.uiVol:SAVE.sfx)/100,f=freq;
  if(at&&G){const me=G.me,dx=at.x-me.x,dz=at.z-me.z,d=Math.hypot(dx,dz);v*=1/(1+d/14);if(d>1)pan=clamp((-Math.cos(G.yaw)*dx+Math.sin(G.yaw)*dz)/d,-1,1);f=freq/(1+d/90)}
  if(v<.008||!this.room(!at||at===G?.me,v))return;const s=c.createBufferSource(),fl=c.createBiquadFilter(),g=c.createGain(),t=c.currentTime;s.buffer=this.buf;s.loop=true;/* the noise is a second long and some sounds are longer */fl.type=type||'lowpass';fl.frequency.value=f;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);
  s.connect(fl);fl.connect(g);let end=g;if(c.createStereoPanner){const p=c.createStereoPanner();p.pan.value=pan;g.connect(p);end=p}end.connect(this.out);this.voices++;s.onended=()=>this.voices--;s.start(t,Math.random()*.5);s.stop(t+dur)},
 tone(freq,dur,vol){const c=this.ctx;if(!c)return;const o=c.createOscillator(),g=c.createGain(),t=c.currentTime;o.type='triangle';o.frequency.value=freq;g.gain.setValueAtTime(vol||.001,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g);g.connect(this.out);o.start(t);o.stop(t+dur)},
 shot(w,at){const[f,d,v]=w.snd;this.noise(f,d,v,at);this.noise(f/6,d*1.4,v*.7,at);if(!at){this.noise(110,.13,v*.9);this.noise(6200,.03,v*.35,undefined,'highpass')}},
 // filter, length, loudness, filter kind, and a knock or ring on top for hard floors
 STEPS:{grass:[520,.07,1],wood:[900,.06,1.1,'bandpass',150],stone:[2400,.04,.8,'bandpass',95],road:[1500,.05,.8,'bandpass'],metal:[1800,.05,.8,'bandpass',420],snow:[3600,.13,.7,'highpass'],sand:[1300,.11,.55],mud:[240,.16,1.4],water:[1500,.2,1,'bandpass']},
 surface(a){const h=World.height(a.x,a.z);for(const b of World.near(a.x,a.z,.3))if(Math.abs(b.y1-a.y)<.25&&a.x>b.x0-.3&&a.x<b.x1+.3&&a.z>b.z0-.3&&a.z<b.z1+.3&&b.y1>h+.01){const m=b.piece?b.piece.m:b.mat;return/wood|plank|siding|fabric|rug|bark/.test(m)?'wood':/metal|rust|cobalt|crimson|appliance/.test(m)?'metal':'stone'}
  return World.mode==='bomb'?Bomb.map.tread[Paving.at(a.x,a.z)]:a.y<WATER+.15?'water':a.y<WATER+1.8?'mud':!World.flat&&roadDist(a.x,a.z)<ROAD_HALF+.3?'road':!World.flat&&snowAt(a.x,a.z)>.5?'snow':!World.flat&&desertAt(a.x,a.z)>.5?'sand':'grass'},
 step(at,loud,who){const a=who||at||G&&G.me,[f,d,v,type,knock]=this.STEPS[a?this.surface(a):'grass'],jit=.9+Math.random()*.2;this.noise(f*jit,d,loud*v,at,type,'step');if(knock)this.noise(knock*jit,d*1.3,loud*.7,at,undefined,'step')},
 click(at){this.noise(3500,.035,.18,at,'highpass',at?undefined:'ui')},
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
