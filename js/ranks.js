'use strict';
// Leaderboards, made from the same saved profiles that friends see. Your own row is always live.
const Ranks={
 by:'Wins',who:'Everyone',run:null,
 BOARDS:{Wins:[c=>c.w,c=>c.w.toLocaleString()],Eliminations:[c=>c.k,c=>c.k.toLocaleString()],Level:[c=>c.l,c=>'Level '+c.l],'KOs a match':[c=>c.p>=3?c.k/c.p:0,c=>(c.k/c.p).toFixed(1)]},
 // Everybody we know of: saved players, friends, and you.
 people(){const a=Accounts,all=new Map(),me={...a.card(),me:true};for(const c of a.cards.values())if(!c.own&&(c.p||c.w||c.l>1||Object.keys(c.t||{}).length))all.set(c.i,c);for(const f of a.friends())if(!all.has(f.i))all.set(f.i,f);all.set(me.i,me);let l=[...all.values()];if(this.who==='Friends'){const f=new Set(a.friends().map(x=>x.i));l=l.filter(c=>c.me||f.has(c.i))}return l},
 list(){const run=this.by==='Deathrun',k=this.run,[val]=run?[c=>c.t?.[k]?-c.t[k]:0]:this.BOARDS[this.by];const l=this.people().map(c=>({c,v:val(c)||0})).filter(x=>x.v||x.c.me).sort((a,b)=>(!!b.v-!!a.v)||b.v-a.v||b.c.k-a.c.k||a.c.m-b.c.m);
  // Equal scores share a place.
  l.forEach((x,i)=>x.n=!x.v?0:i&&l[i-1].v===x.v?l[i-1].n:i+1);return l},
 open(){Lobby.go('more');this.run=this.run||SAVE.run.diff+'-'+SAVE.run.levels;this.draw();if(Accounts.db)Accounts.look().then(()=>{if(!$('page').hidden&&$('ptitle').textContent==='Leaderboard')this.draw()})},
 seg(names,on,set,cls){const d=UI.el('div','','seg '+(cls||''));for(const n of names){const b=UI.el('button',n);b.setAttribute('aria-pressed',n===on);b.onclick=()=>{Sound.click();set(n);this.draw()};d.append(b)}return d},
 row({c,v,n}){const d=UI.el('div','','pal rk'+(c.me?' on':'')+(n&&n<4?' m'+n:'')),who=UI.el('div','','whois'),b=UI.el('b',c.n);if(!c.me)b.append(UI.el('i','#'+Accounts.tag(c.i)));who.append(b,UI.el('span',(c.me?'You · ':'')+'Level '+c.l));
  d.append(UI.el('em',n?String(n):'–'),Account.pic(c.o),who,UI.el('strong',!v?'–':this.by==='Deathrun'?runTime(-v):this.BOARDS[this.by][1](c)));return d},
 draw(){const el=UI.el.bind(UI),top=el('div','','rktop'),out=[top],l=this.list(),mine=l.findIndex(x=>x.c.me),max=50;top.append(this.seg([...Object.keys(this.BOARDS),'Deathrun'],this.by,n=>this.by=n),this.seg(['Everyone','Friends'],this.who,n=>this.who=n));
  if(this.by==='Deathrun'){const[df,lv]=this.run.split('-'),pick=el('div','','row rkrun'),s=el('select'),q=el('select');for(let n=10;n<101;n+=10){const o=el('option',n+' levels');o.value=n;o.selected=+lv===n;s.append(o)}for(const d in RUN_DIFF){const o=el('option',RUN_DIFF[d].n);o.value=d;o.selected=df===d;q.append(o)}s.setAttribute('aria-label','Number of levels');q.setAttribute('aria-label','Difficulty');s.onchange=q.onchange=()=>{this.run=q.value+'-'+s.value;this.draw()};pick.append(s,q);out.push(pick)}
  const box=el('div','','rklist');box.append(...l.slice(0,max).map(x=>this.row(x)));if(mine>=max)box.append(el('span','···','rkgap'),this.row(l[mine]));out.push(box);
  if(l.length<2)out.push(el('p',this.who==='Friends'?'Add friends to race them up this list.':'You are the first one here. Others appear once they have played.','note'));
  out.push(el('p',Accounts.db?(this.by==='KOs a match'?'Needs at least 3 matches. ':'')+'Shows players whose profile is saved online.':'Shows you and your friends. Paste a newer friend code to update a friend.','note'));UI.sheet('Leaderboard',out)}
};
{const more=Lobby.more;Lobby.more=function(){more.call(this);if($('drop').hidden)return;const b=UI.el('button');b.append(UI.el('b','Leaderboard'));b.onclick=()=>{Sound.click();Ranks.open()};$('drop').children[0].after(b)};
 const bind=Lobby.bind;Lobby.bind=function(){bind.call(this);$('ranks').onclick=()=>{Sound.start();Sound.click();Ranks.open()}}}
