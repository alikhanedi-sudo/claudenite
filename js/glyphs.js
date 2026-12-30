'use strict';
// Button icons: one family of hand-drawn shapes on a 48-unit grid. Solid shapes, round ends, no image files.
const Glyphs={
 // s: thick strokes (limbs, arrows). f: solid shapes. t: thin accents. c: cut-out details in the button's own colour.
 SET:{
  fire:{n:'Fire',turn:45,f:'M17 26V17Q17 7 24 1q7 6 7 16v9ZM17 29h14v11H17ZM15 42.500h18v4H15Z',t:'M8 30v14M40 30v14'},
  aim:{n:'Aim',t:'M24 4v11M24 33v11M4 24h11M33 24h11',s2:'M24 10a14 14 0 1 1 0 28 14 14 0 1 1 0-28',dot:[24,24,2.8]},
  reload:{n:'Reload',s:'M39.5 20A16.5 16.5 0 0 0 9 17.500M8.5 28A16.5 16.5 0 0 0 39 30.5',f:'M3.5 14.5 9 24.5 16 15.500ZM44.5 33.5 39 23.5 32 32.500ZM19 17h9l2.5 14.500h-9Z'},
  jump:{n:'Jump',dot:[24,8.5,5],s:'M24 18V28M24 19 14 11M24 19 34 11M24 28 33 30 31 38M24 28 15 30 17 38',t:'M13 45h22'},
  sprint:{n:'Sprint',dot:[32,8.5,5],s:'M29 17 23 28M29 18 37 22 41 18M28 18 19 17 15 23M23 28 31 32 28 42M23 28 18 36 9 36',t:'M4 14h9M3 22h6M4 29h8'},
  crouch:{n:'Crouch',dot:[32,15,5.2],s:'M27 23 18 31M27 24 37 30M18 31 30 33 29 43M18 31 10 37 17 43',t:'M9 5v12M4 12.5 9 17.5 14 12.5'},
  stand:{n:'Stand up',dot:[29,8.5,5],s:'M29 17V29M29 18 36 26M29 18 22 26M29 29 34 42M29 29 24 42',t:'M10 28V15M4.5 20.5 10 15 15.5 20.5'},
  pickup:{n:'Pick up',f:'M8 27q0-3 2.7-3T13.5 27v4.500h1V19q0-3 2.8-3T20 19v9h1V16q0-3 2.9-3T27 16v12h1v-9q0-3 2.8-3T33.6 19v10h1v-5q0-2.7 2.7-2.700T40 24v9q0 12-13 12-9 0-13-7L9 30q-1-1.5-1-3Z',t:'M24 1.500v7M20 5.5 24 9.5 28 5.5'},
  chest:{n:'Open',f:'M6 20q0-11 11-11h14q11 0 11 11v2H6ZM6 25h13v3q0 3 3 3h4q3 0 3-3v-3h13v15H6ZM22 22h4v6h-4Z'},
  bag:{n:'Inventory',f:'M10 20q0-10 8-11.500V7q0-4 6-4t6 4v1.500Q38 10 38 20v20q0 4-4 4H14q-4 0-4-4ZM21 7.800h6V7q0-1.5-3-1.500T21 7Z',c:'M15 27h18v11H15ZM24 27v5M17 18h14'},
  emote:{n:'Emote',dot:[22,9,5],s:'M22 18 23 29M22 19 31 14 30 6M22 19 12 21 9 13M23 29 31 35 29 43M23 29 16 35 17 43',t:'M39 25v11M39 25l5-1.500v9',dots:[[37,37,2.6],[42,34,2.6]]},
  view:{n:'Camera',f:'M4 16q0-4 4-4h6l3-5h14l3 5h6q4 0 4 4v20q0 4-4 4H8q-4 0-4-4Z',c:'M24 17a8.5 8.5 0 1 1 0 17 8.5 8.5 0 1 1 0-17'},
  pause:{n:'Pause',f:'M12 8h8v32h-8ZM28 8h8v32h-8Z'},
  tools:{n:'Tools',f:'M42 13.5 35.5 20l-6-1.500L28 12.5 34.5 6A11.5 11.5 0 0 0 20.5 20.500L6.5 34.500a5 5 0 0 0 7 7L27.5 27.500A11.5 11.5 0 0 0 42 13.500Z'},
  inspect:{n:'Inspect weapon',f:'M8 18h27l5 3v5H26l-2 4h-5l-3 9H8l3-11-3-2Z',t:'M12 11Q24 3 36 11M36 11l-6 .5M36 11 35 5M38 34Q31 43 21 42.500'},
  build:{n:'Build',f:'M6 15q0-9 9-9h17l7 6-5 6-4-3H20v4H6ZM17 21h8l3 22q0 2-2 2H16q-2 0-2-2Z',t:'M36 26v14M29.500 33h13'},
  zip:{n:'Zipline',t:'M3 9 45 17',s:'M24 14V27M24 27 17 33 21 42M24 27 31 33 29 43',dot:[31,22,4.6]},
  more:{n:'More buttons',dots:[[10,24,5],[24,24,5],[38,24,5]]},
  wall:{n:'Wall',f:'M5 9h18v9H5ZM26 9h17v9H26ZM5 20.500h8v9H5ZM16 20.500h17v9H16ZM36 20.500h7v9h-7ZM5 32h18v9H5ZM26 32h17v9H26Z'},
  ramp:{n:'Ramp',f:'M4 41V34h9v-7h9v-7h9v-7h13v28Z',t:'M5 24 24 8M24 8h-8M24 8v7'},
  floor:{n:'Floor',f:'M24 12 46 24 24 36 2 24Z',c:'M13 18 35 30M35 18 13 30',t:'M4 31 24 42 44 31'},
  edit:{n:'Edit',f:'M7 41 10 30 31 9l8 8L18 38ZM33.5 6.500l2-2q2-2 4 0l4 4q2 2 0 4l-2 2Z',c:'M10 30 18 38'},
  drop:{n:'Drop',f:'M3 21Q4 4 24 4t21 17q-3-3-7 0-3-3-7 0-3.5-3-7 0-3.5-3-7 0-4-3-7 0-4-3-7 0Z',t:'M5 23 22 39M17 23 23 39M31 23 25 39M43 23 26 39',dot:[24,41,4]},
  up:{n:'Up',s:'M24 41V9M10 22 24 8 38 22'},
  down:{n:'Down',s:'M24 7V39M10 26 24 40 38 26'},
  lever:{n:'Pull lever',s:'M12 41h24M24 38L34 15',dot:[35,12,6]},
  talk:{n:'Talk',s2:'M8 9h32a3 3 0 0 1 3 3v18a3 3 0 0 1-3 3H23l-9 8v-8H8a3 3 0 0 1-3-3V12a3 3 0 0 1 3-3z',s:'M13 17h22M13 25h14'},
  car:{n:'Drive',s2:'M24 5a19 19 0 1 1 0 38 19 19 0 1 1 0-38',dot:[24,25,5],s:'M7 21h34M24 27V41'},
  ping:{n:'Mark a spot',f:'M24 45Q8 27 8 17A16 16 0 0 1 40 17Q40 27 24 45Z',c:'M24 11.500a5.5 5.5 0 1 1 0 11 5.5 5.5 0 1 1 0-11'},
  trade:{n:'Trade',f:'M7 17h34l3 23q0 4-4 4H8q-4 0-4-4Z',t:'M15 21v-8q0-9 9-9t9 9v8',c:'M24 23 31 31 24 39 17 31Z'}},
 svg(name){const g=this.SET[name];if(!g)return'';const r=n=>`r="${n}"`,dots=[...(g.dot?[g.dot]:[]),...(g.dots||[])];
  return'<svg class="gl" viewBox="0 0 48 48" aria-hidden="true">'+(g.turn?`<g transform="rotate(${g.turn} 24 24)">`:'')+(g.f?`<path d="${g.f}" fill="currentColor" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" fill-rule="evenodd"/>`:'')+(g.c?`<path class="cut" d="${g.c}" fill="none" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`:'')
   +(g.s?`<path d="${g.s}" fill="none" stroke="currentColor" stroke-width="${g.w||5}" stroke-linecap="round" stroke-linejoin="round"/>`:'')+(g.s2?`<path d="${g.s2}" fill="none" stroke="currentColor" stroke-width="4.2"/>`:'')+(g.t?`<path d="${g.t}" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>`:'')
   +dots.map(d=>`<circle cx="${d[0]}" cy="${d[1]}" ${r(d[2])} fill="currentColor"/>`).join('')+(g.turn?'</g>':'')+'</svg>'},
 // Give a button a face. Cheap to call every frame: it only touches the page when the icon changes.
 face(id,name){const e=$(id);if(!e||e.glyph===name)return;e.glyph=name;e.innerHTML=this.svg(name);e.setAttribute('aria-label',this.SET[name].n)},
 BUTTONS:{fire:'fire',aim:'aim',reload:'reload',jump:'jump',crouch:'crouch',sprintb:'sprint',bagbtn:'bag',pingb:'ping',emotebtn:'emote',viewb:'view',pausebtn:'pause',moreb:'more',buildb:'build',toolsbtn:'tools',wallb:'wall',rampb:'ramp',floorb:'floor',editb:'edit'},
 init(){for(const id in this.BUTTONS)this.face(id,this.BUTTONS[id])}};
