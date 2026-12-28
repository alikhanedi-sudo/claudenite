'use strict';
// Scope zoom, from 1.5x to 5x. The mouse wheel changes it on a computer, the buttons under the crosshair on a phone.
const Zoom={MIN:1.5,MAX:5,el:null,
 get x(){return clamp(+SAVE.zoom||4.5,this.MIN,this.MAX)},
 fov(){return 2*Math.atan(.7/this.x)*180/Math.PI},
 // Aiming slows down with the magnification, so the picture turns at the same pace at every zoom.
 slow(){return 4.5/this.x},
 by(d){const v=clamp(Math.round((this.x+d*.5)*2)/2,this.MIN,this.MAX);if(v!==SAVE.zoom){SAVE.zoom=v;store();Sound.click?.()}this.show(true)},
 show(on){let e=this.el;if(!e){if(!on)return;e=this.el=UI.el('div');e.id='zoompick';const b=(t,d,n)=>{const q=UI.el('button',t);q.setAttribute('aria-label',n);q.onpointerdown=v=>{v.preventDefault();v.stopPropagation();this.by(d)};return q};this.txt=UI.el('b');e.append(b('−',-1,'Zoom out'),this.txt,b('+',1,'Zoom in'));$('scope').after(e)}
  if(e.hidden===on)e.hidden=!on;if(on&&this.was!==this.x){this.was=this.x;this.txt.textContent=this.x+'x'}}};
