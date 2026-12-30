'use strict';
// The keyboard, whatever is printed on it. Keys are read by their place, not by the letter they type, so moving works the same on QWERTY,
// ЙЦУКЕН, AZERTY, QWERTZ or anything else, with Shift or Caps Lock down or not. SAVE.keys names a place by the letter a QWERTY board has there;
// what the player reads on screen is the letter on their own board, learned from the browser or from the first keys they press.
const Keys={
 CODE:{Space:' ',ShiftLeft:'shift',ShiftRight:'shift',ControlLeft:'control',ControlRight:'control',AltLeft:'alt',AltRight:'alt',Escape:'escape',Tab:'tab',Enter:'enter',NumpadEnter:'enter',Backspace:'backspace',CapsLock:'capslock',
  Minus:'-',NumpadSubtract:'-',Equal:'=',NumpadAdd:'=',BracketLeft:'[',BracketRight:']',Backslash:'\\',Semicolon:';',Quote:"'",Backquote:'`',Comma:',',Period:'.',Slash:'/',IntlBackslash:'<',ArrowUp:'arrowup',ArrowDown:'arrowdown',ArrowLeft:'arrowleft',ArrowRight:'arrowright'},
 // The name of the place a key has. Keyboards on a phone screen send no place, so there the letter has to do.
 of(e){const c=e.code||'';if(/^Key[A-Z]$/.test(c))return c[3].toLowerCase();if(/^(Digit|Numpad)\d$/.test(c))return c.slice(-1);return this.CODE[c]||String(e.key||'').toLowerCase()},
 // place -> letter on this board
 map:{},kind:'',
 // Telling boards apart by a few letters that sit somewhere else on each.
 KINDS:[['ЙЦУКЕН',{q:'й'}],['ЙЦУКЕН',{w:'ц'}],['ЙЦУКЕН',{a:'ф'}],['ЙЦУКЕН',{d:'в'}],['AZERTY',{q:'a'}],['AZERTY',{w:'z'}],['AZERTY',{a:'q'}],['QWERTZ',{y:'z'}],['QWERTZ',{z:'y'}],['Dvorak',{s:'o'}],['Dvorak',{d:'e'}],['Colemak',{s:'r'}],['Colemak',{d:'s'}],['Greek',{w:'ς'}],['Greek',{d:'δ'}],['Arabic',{w:'ص'}],['Arabic',{d:'ي'}],['Hebrew',{d:'ג'}],['Hebrew',{a:'ש'}]],
 // The whole row of letters for boards we know, so that one key press is enough to label them all.
 ROWS:{'ЙЦУКЕН':['qwertyuiop[]','йцукенгшщзхъ','asdfghjkl;\'','фывапролджэ','zxcvbnm,.','ячсмитьбю'],AZERTY:['qwertyuiop','azertyuiop','asdfghjkl;','qsdfghjklm','zxcvbnm','wxcvbn,'],QWERTZ:['yz','zy']},
 fill(kind){const R=this.ROWS[kind];if(R)for(let i=0;i<R.length;i+=2)[...R[i]].forEach((c,k)=>{if(R[i+1][k])this.map[c]=R[i+1][k]})},
 guess(){const hit=this.KINDS.find(([,m])=>Object.entries(m).every(([k,v])=>this.map[k]===v));return hit?hit[0]:/^[a-z]$/.test(this.map.w||this.map.a||'')?'QWERTY':''},
 learn(place,ch){if(!/^[a-z;',.[\]]$/.test(place)||!ch||[...ch].length!==1||!/\p{L}/u.test(ch))return;ch=ch.toLowerCase();if(this.map[place]===ch)return;
  // Another alphabet was switched on: what was known about the old one no longer counts.
  this.map[place]=ch;const kind=this.kindOf(place,ch);if(kind&&kind!==this.kind){this.map={[place]:ch};this.fill(kind);this.found(kind)}},
 kindOf(place,ch){const hit=this.KINDS.find(([,m])=>m[place]===ch);if(hit)return hit[0];return/^[a-z]$/.test(place)&&place===ch&&'qwasdz'.includes(place)&&(this.kind!=='QWERTZ'||place==='z')?'QWERTY':''},
 found(kind){const first=!this.kind,was=this.kind;this.kind=kind;this.migrate();SAVE.board=kind;try{localStorage.setItem('claudenite-board',JSON.stringify([kind,this.map]))}catch(e){}
  if(typeof PC==='undefined'||typeof G==='undefined')return;PC.hints();if(!$('page').hidden&&$('ptitle').textContent==='Settings'&&Settings.tab==='Mouse & keys')Settings.open();if(!first&&was!==kind||first&&kind!=='QWERTY')UI.toast('Keyboard found: '+kind)},
 label(k){return k===' '?'space':this.map[k]||k},
 // Keys chosen before update 95 were stored as the letter typed. Letters of another alphabet are turned into their places.
 migrate(){for(const a in SAVE.keys){const v=SAVE.keys[a];if(typeof v!=='string'||/^[ -~]+$/.test(v))continue;const R=this.ROWS['ЙЦУКЕН'];for(let i=1;i<R.length;i+=2){const n=[...R[i]].indexOf(v);if(n>=0)SAVE.keys[a]=R[i-1][n]}if(!/^[ -~]+$/.test(SAVE.keys[a]))SAVE.keys[a]=DEFAULT_KEYS[a]||v}},
 async start(){this.migrate();try{const o=JSON.parse(localStorage.getItem('claudenite-board'));if(Array.isArray(o)&&typeof o[0]==='string'&&o[1]&&typeof o[1]==='object'){this.kind=o[0];for(const k in o[1])if(typeof o[1][k]==='string'&&[...o[1][k]].length===1)this.map[k]=o[1][k]}}catch(e){}
  addEventListener('keydown',e=>{if(!e.ctrlKey&&!e.metaKey&&!e.altKey&&/^Key|^(Semicolon|Quote|Comma|Period|Bracket)/.test(e.code||''))this.learn(this.of(e),e.key)},true);
  // Chrome and Edge can simply be asked, where the page is allowed to.
  try{const m=await navigator.keyboard?.getLayoutMap?.();if(m){const map={};for(const[c,v]of m){const k=this.of({code:c});if(k&&k!==v&&/\p{L}/u.test(v)||/^Key/.test(c))map[k]=v.toLowerCase()}this.map=map;const k=this.guess();if(k&&k!==this.kind)this.found(k)}}catch(e){}}
};
