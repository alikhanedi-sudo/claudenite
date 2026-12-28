'use strict';
// The crosshair: drawn from the player's settings, both in a match and in the Settings preview, and shared as a short code.
const Cross={
 MODES:{n:'default',s:'static',d:'dynamic'},SHAPES:{a:'auto',c:'cross',t:'t',o:'circle',p:'dot'},
 // the numbers in a code, in order, with the range each may take
 NUMS:[['crossLen',2,20],['crossGap',0,20],['crossThick',1,6],['crossDot',0,1],['crossEdge',0,1],['crossAlpha',20,100]],
 // live is the cone the next shot really has, base is the gun's own. "Default" mode only lets the shotgun ring breathe.
 draw(el,shotgun,live,base){const s=SAVE,shape=s.crossShape==='auto'?(shotgun?'ring':'cross'):s.crossShape,dyn=s.crossMode==='dynamic'||s.crossMode!=='static'&&shape==='ring',
   t=s.crossThick,len=s.crossLen,grow=dyn?Math.round(live*260):0,gap=s.crossGap+grow,rects=[],o=Math.floor(t/2);let r=0,dash='';
  if(shape==='cross'||shape==='t'){rects.push([-gap-len,-o,len,t],[gap,-o,len,t],[-o,gap,t,len]);if(shape==='cross')rects.push([-o,-gap-len,t,len])}
  else if(shape==='circle')r=len+gap;
  else if(shape==='ring'){r=9+s.crossGap+(dyn?grow:Math.round(base*260));const c=2*Math.PI*r;dash=` stroke-dasharray="${c*50/360} ${c*40/360}" transform="rotate(-70)"`}
  if(shape==='dot'||s.crossDot){const d=shape==='dot'?Math.max(4,t*2+1):t;rects.push([-Math.floor(d/2),-Math.floor(d/2),d,d])}
  const half=Math.max(r,gap+len,8)+t+3,key=[shape,t,r,half,s.crossEdge,rects].join();
  el.style.color=s.crossColor;el.style.opacity=s.crossAlpha/100;if(el.drawn===key)return;el.drawn=key;
  const layer=(paint,extra)=>rects.map(([x,y,w,h])=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${paint}"${extra}/>`).join('')+(r?`<circle r="${r}" fill="none" stroke="${paint}" stroke-width="${t+(shape==='ring')+(extra?2:0)}"${dash}/>`:'');
  el.innerHTML=`<svg width="${2*half}" height="${2*half}" viewBox="${-half} ${-half} ${2*half} ${2*half}">${s.crossEdge?layer('#000',' stroke="#000" stroke-width="2"'):''}${layer('currentColor','')}</svg>`},
 code(){const letter=(map,v)=>Object.keys(map).find(k=>map[k]===v)||Object.keys(map)[0];return['CN1',letter(this.MODES,SAVE.crossMode),letter(this.SHAPES,SAVE.crossShape),...this.NUMS.map(([k])=>+SAVE[k]),SAVE.crossColor.slice(1)].join('-')},
 // A pasted code is someone else's text: every part is checked before anything changes.
 load(text){const p=String(text).trim().split('-'),n=p.slice(3,-1),colour=p[p.length-1].toLowerCase();
  if(p.length!==this.NUMS.length+4||p[0].toUpperCase()!=='CN1'||!Object.hasOwn(this.MODES,p[1])||!Object.hasOwn(this.SHAPES,p[2])||!/^[0-9a-f]{6}$/.test(colour)||!n.every((v,i)=>/^\d{1,3}$/.test(v)&&+v>=this.NUMS[i][1]&&+v<=this.NUMS[i][2]))return false;
  SAVE.crossMode=this.MODES[p[1]];SAVE.crossShape=this.SHAPES[p[2]];this.NUMS.forEach(([k],i)=>SAVE[k]=typeof DEFAULTS[k]==='boolean'?n[i]==='1':+n[i]);SAVE.crossColor='#'+colour;return true},
 // ---- the Settings tab: preview, own colour and the code ----
 preview(panel,el){const row=el('div','','crossview'),views=[['Still',false,.007],['Running and firing',false,.06],['Shotgun',true,.052]].map(([name,shotgun,live])=>{const box=el('figure'),x=el('div');box.append(x,el('figcaption',name));row.append(box);return()=>this.draw(x,shotgun,live,shotgun?.052:.007)});
  const paint=()=>views.forEach(f=>f());paint();panel.append(row);panel.addEventListener('input',paint)},
 colour(panel,el,page){const d=el('div','','set'),i=el('input');i.type='color';i.value=SAVE.crossColor;i.setAttribute('aria-label','Own crosshair color');i.oninput=()=>SAVE.crossColor=i.value;i.onchange=()=>{page.changed('crossColor');page.open()};d.append(el('span','Own color','lab'),i);panel.append(d)},
 share(panel,el,page){const mine=el('input','','code'),theirs=el('input','','code'),msg=el('p','','note'),row=el('div','','row'),press=(label,fn)=>{const b=el('button',label);b.onclick=fn;row.append(b)};msg.setAttribute('aria-live','polite');
  mine.readOnly=true;mine.value=this.code();mine.setAttribute('aria-label','Your crosshair code');mine.onfocus=()=>mine.select();panel.addEventListener('input',()=>mine.value=this.code());
  theirs.placeholder="Paste a friend's crosshair code";theirs.setAttribute('aria-label',"A friend's crosshair code");theirs.autocomplete='off';theirs.spellcheck=false;
  press('Copy my code',()=>Clip.copy(mine.value,mine).then(ok=>msg.textContent=ok?'Copied. Send it to a friend.':'Select the code and copy it.'));
  press('Paste',()=>Clip.paste(theirs,msg));
  press('Use this code',()=>{if(!this.load(theirs.value)){msg.textContent='That is not a crosshair code. It starts with CN1-.';return}page.changed('crossMode');page.open()});
  panel.append(el('h3','Crosshair code'),mine,theirs,row,msg)}};
