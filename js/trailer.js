'use strict';
// The trailer, watched inside the game: a button on the lobby, an entry in its menu, and video/trailer.mp4 in the dialog box.
// Nothing of the video is loaded until it is opened. tools/trailer/ makes the film.
const Trailer={
 open(){Lobby.closeOver();const el=UI.el.bind(UI),box=el('div','','box film'),v=el('video'),note=el('p','','note'),row=el('div','','acts'),x=el('button','Close','ghost');
  v.controls=true;v.playsInline=true;v.poster='img/trailer.jpg';v.src='video/trailer.mp4';note.setAttribute('role','status');
  // the game keeps quiet while the film plays
  v.onplay=()=>this.quiet(true);v.onpause=()=>this.quiet(false);v.onerror=()=>{note.textContent='The video did not load. Check your connection, close this and try again.'};
  x.onclick=()=>{Sound.click();Lobby.closeOver()};row.append(x);box.append(v,note,row);$('dialog').replaceChildren(box);$('dialog').hidden=false;x.focus();v.play().catch(()=>{})},
 quiet(on){Sound.film=on;Sound.muted=on;Sound.volume()},
 // closing the dialog stops the film and its download. Unloading drops the pause event, so the sound comes back here.
 stop(){const v=$('dialog').querySelector('video');if(!v)return;v.onpause=null;v.pause();v.removeAttribute('src');v.load();v.remove();this.quiet(false)}};
{const close=Lobby.closeOver;Lobby.closeOver=function(){Trailer.stop();close.call(this)};
 const more=Lobby.more;Lobby.more=function(){more.call(this);if($('drop').hidden)return;const b=UI.el('button');b.append(UI.el('b','Watch the trailer'));b.onclick=()=>{Sound.click();Trailer.open()};$('drop').prepend(b)};
 const b=UI.el('button');b.id='trailerb';b.innerHTML='<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l12-7.5z" fill="currentColor"/></svg>';b.append('Watch the trailer');b.onclick=()=>{Sound.start();Sound.click();Trailer.open()};$('card').append(b)}
