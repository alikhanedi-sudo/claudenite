'use strict';
// Scope zoom, from 1.5x to 5x, set on a dial engraved round the left rim of the scope, outside the lens so nothing covers the view.
// PC: mouse wheel. Phone: slide a thumb up or down along the rim. Controller: LB and RB.
const Zoom={MIN:1.5,MAX:5,el:null,
 get x(){return clamp(+SAVE.zoom||4.5,this.MIN,this.MAX)},
 fov(){return 2*Math.atan(.7/this.x)*180/Math.PI},
 // Aiming slows down with the magnification, so the picture turns at the same pace at every zoom.
 slow(){return 4.5/this.x},
 set(v){v=clamp(Math.round(v*2)/2,this.MIN,this.MAX);if(v!==this.x){SAVE.zoom=v;store();Sound.click?.()}this.show(true)},
 by(d){this.set(this.x+d*.5)},
 // the dial runs from the lower left (least) to the upper left (most); the lens has a radius of 44
 SPAN:.62,angle(v){return Math.PI-this.SPAN+(v-this.MIN)/(this.MAX-this.MIN)*this.SPAN*2},
 make(){const e=this.el=UI.el('div');e.id='zoompick';e.setAttribute('role','slider');e.setAttribute('aria-label','Scope zoom');e.setAttribute('aria-valuemin',this.MIN);e.setAttribute('aria-valuemax',this.MAX);
  const P=(a,r)=>(Math.cos(a)*r).toFixed(2)+' '+(Math.sin(a)*r).toFixed(2);let d='';for(let v=this.MIN;v<=this.MAX;v+=.5){const a=this.angle(v);d+='M'+P(a,45.6)+'L'+P(a,Number.isInteger(v)?48.4:47.2)}
  e.innerHTML='<svg viewBox="-56 -50 56 100" aria-hidden="true"><path class="arc" d="M'+P(this.angle(this.MIN),45.6)+'A45.6 45.6 0 0 1 '+P(this.angle(this.MAX),45.6)+'"/><path class="ticks" d="'+d+'"/>'+[2,3,4,5].map(v=>'<text x="'+(Math.cos(this.angle(v))*50.6).toFixed(1)+'" y="'+(Math.sin(this.angle(v))*50.6+1).toFixed(1)+'" data-v="'+v+'">'+v+'</text>').join('')+'<g class="mark"><path d="M-45.2 0l-4.2-1.9v3.8z"/></g></svg><b></b>';
  let id=null;const at=v=>{const r=e.getBoundingClientRect(),y=((v.clientY-r.top)/r.height-.5)*100;return this.MIN+(1-(Math.asin(clamp(y/46,-1,1))/this.SPAN+1)/2)*(this.MAX-this.MIN)};
  e.onpointerdown=v=>{v.preventDefault();v.stopPropagation();id=v.pointerId;e.setPointerCapture?.(id);e.classList.add('held');this.set(at(v))};e.onpointermove=v=>{if(v.pointerId===id)this.set(at(v))};e.onpointerup=e.onpointercancel=v=>{if(v.pointerId===id){id=null;e.classList.remove('held')}};
  this.mark=e.querySelector('.mark');this.txt=e.querySelector('b');$('scope').after(e);return e},
 show(on){let e=this.el;if(!e){if(!on)return;e=this.make()}
  if(e.hidden===on)e.hidden=!on;if(on&&this.was!==this.x){this.was=this.x;const a=this.angle(this.x);this.txt.textContent=this.x+'x';for(const t of e.querySelectorAll('text'))t.style.opacity=Math.abs(t.dataset.v-this.x)<.8?0:'';e.setAttribute('aria-valuenow',this.x);this.mark.setAttribute('transform','rotate('+((a-Math.PI)*180/Math.PI).toFixed(1)+')');this.txt.style.left=((56+Math.cos(a)*52)/56*100).toFixed(1)+'%';this.txt.style.top=(50+Math.sin(a)*52).toFixed(1)+'%'}}};
