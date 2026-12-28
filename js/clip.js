'use strict';
// Copy and paste that also work inside an app's page, where the newer clipboard is often switched off.
const Clip={
 // The old way needs a selected box but no permission, so it goes first; the new way backs it up.
 copy(text,box){let ok=false;const own=!box,at=document.activeElement;if(own){box=document.createElement('textarea');box.value=text;box.readOnly=true;box.style.cssText='position:fixed;left:0;top:0;width:2em;height:2em;opacity:0;font-size:16px;user-select:text;-webkit-user-select:text';(document.getElementById('arena')||document.body).append(box)}
  try{box.focus({preventScroll:true});box.select();box.setSelectionRange(0,text.length);ok=document.execCommand('copy')}catch(e){}if(own){box.remove();at?.focus?.({preventScroll:true})}
  if(ok)return Promise.resolve(true);try{return navigator.clipboard.writeText(text).then(()=>true,()=>false)}catch(e){return Promise.resolve(false)}},
 // Reads the clipboard into a box. Where that is not allowed the box is made ready to paste by hand.
 async paste(box,msg){let t='';try{t=await Promise.race([navigator.clipboard.readText(),new Promise((_,no)=>setTimeout(no,6000))])}catch(e){}if(!box.isConnected)return;if(t&&t.trim()){box.value=t.trim();box.dispatchEvent(new Event('input'));if(msg)msg.textContent='Pasted.';return}
  box.focus();box.select();if(msg)msg.textContent=PC.on?'Click the box and press Ctrl+V.':'Hold your finger on the box, then tap Paste.'},
 // Holding or right-clicking a text box may open the phone's own menu. Everywhere else it stays off, for the game's sake.
 menu(e){if(!e.target.closest?.('input,textarea,.codebig'))e.preventDefault()}};
