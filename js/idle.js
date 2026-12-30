'use strict';
// Life while nothing happens. In a match everyone shifts their weight, looks about and fiddles with their gear; in the lobby your
// character has things to do and moves from one stance to the next. Looks only: the first step, shot or sound of trouble ends it.
const Idle={
 // Which little thing someone does right now, and how far into it they are. The clock of each character starts somewhere else.
 KINDS:['look','roll','glance','neck','rock','sigh','look','regrip'],EVERY:6.5,
 now(t){const n=Math.floor(t/this.EVERY),u=(t/this.EVERY-n),k=hash(n,17);return{kind:this.KINDS[k*this.KINDS.length|0],side:hash(n,5)>.5?1:-1,u,k:smooth((u-.18)/.14)*(1-smooth((u-.66)/.2))}},
 // Weight on one leg, then after a while on the other, instead of a pendulum.
 lean(t){const p=t/4.6,n=Math.floor(p),s=q=>hash(q,3)>.5?1:-1,a=s(n-1)*(.55+hash(n-1,8)*.45),b=s(n)*(.55+hash(n,8)*.45);return a+(b-a)*smooth((p-n)/.28)},
 add(P,s,k){if(k<.01)return;const t=s.t,W=this.lean(t)*k,f=this.now(t),q=f.k*k,d=f.side,H=P.hips,b=Math.sin(t*1.9)*k,b2=Math.sin(t*1.9-.7)*k;
  H.x=(H.x||0)+W*.034;H.y-=Math.abs(W)*.011;H.rot[2]-=W*.055;H.rot[1]+=W*.05;P.torso[2]+=W*.05;P.torso[1]-=W*.03;P.chest[2]+=W*.022;P.head[2]-=W*.03;
  P.chest[0]+=b2*.014;P.shL[0]+=b2*.005;P.shR[0]+=b2*.005;P.torso[0]+=b*.006;
  if(f.kind==='look'){const w=Math.sin(f.u*9)*.5+.5;P.head[1]+=d*q*(.35+w*.4);P.chest[1]+=d*q*.13;P.torso[1]+=d*q*.06;P.head[0]-=q*.03}
  else if(f.kind==='roll'){const a=f.u*15;P.shL[0]+=q*(.022+Math.sin(a)*.02);P.shR[0]+=q*(.022+Math.sin(a)*.02);P.shL[1]+=q*Math.cos(a)*.016;P.shR[1]+=q*Math.cos(a)*.016;P.chest[0]-=q*.05;P.head[0]+=q*.04}
  else if(f.kind==='glance'){P.head[0]+=q*.3;P.head[1]+=q*.12;P.chest[0]+=q*.05;P.idle={roll:q*.3*d,up:q*.05,pitch:-q*.16}}
  else if(f.kind==='neck'){P.head[2]+=Math.sin(f.u*12)*q*.2;P.head[0]+=Math.cos(f.u*12)*q*.07}
  else if(f.kind==='rock'){const r=Math.sin(f.u*13);H.y+=Math.max(0,r)*q*.016;H.z=(H.z||0)+r*q*.02;P.torso[0]-=r*q*.03}
  else if(f.kind==='sigh'){const r=Math.sin(Math.min(1,f.u*1.3)*Math.PI);P.chest[0]-=r*k*.07;P.shL[0]+=r*k*.024;P.shR[0]+=r*k*.024;P.head[0]-=r*k*.05}
  else P.idle={roll:Math.sin(f.u*16)*q*.07,up:Math.abs(Math.sin(f.u*16))*q*.018,pitch:q*.06}}
};
{const view=Rig.view;Rig.view=function(s){const P=view.call(this,s),k=(1-clamp(s.speed*2,0,1))*(1-ease(s.aim))*(1-(s.B?.ready||0))*(1-clamp(s.crouch,0,1))*(1-clamp(s.air*3,0,1))*(s.reloadW||s.down>.01||s.hit>0?0:1)*(SAVE.bob??100)/100;if(k<.02||s.st)return P;
  const f=Idle.now(s.t),q=f.k*k,d=f.side,r=f.kind==='glance'?.24*d*q:f.kind==='regrip'?Math.sin(f.u*16)*q*.05:0,p=f.kind==='glance'?-.1*q:f.kind==='roll'?.05*q:0,y=(f.kind==='glance'?.018:f.kind==='sigh'?-.012:0)*q;if(!r&&!p&&!y)return P;
  const g=P.gun,V=this.v,pos=[g.pos[0],g.pos[1]+y,g.pos[2]],rot=[g.rot[0]+p,g.rot[1],g.rot[2]+r];Body.carry(P,pos,rot);return P}}
// ---- the lobby ----
{const L=Stances.list,mixv=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k),RR=[-.315,-.145,.075],RL=[.315,-.145,.055],PR=[-1,-.35,-.9],PL=[1,-.35,-.9],
  // k of the way from hanging down to a place, for either arm
  arm=(S,P,side,at,pole,k,hand,open)=>{const r=side<0;S.arm(P,side,mixv(r?RR:RL,at,k),mixv(r?PR:PL,pole,k),mixv([-.08,0,side*.06],hand||[0,0,0],k));if(open&&k>.3)P[r?'openR':'openL']=true},
  turn=(t,every,len,at=0)=>{const u=((t+at)%every)/len;return u<1?smooth(u/.22)*(1-smooth((u-.74)/.26)):0};
 Object.assign(L,{
  // A long stretch, both arms up, then loose again.
  stretch(t){const S=Stances,k=turn(t,9,4.2,8),w=Math.sin(t*1.6)*k,P=S.body(t,{low:.016-k*.02,chest:-.02-k*.2,bend:-k*.07,chin:-k*.26,sway:.02,lean:w*.09});S.feet(P,[.15,0,.02,0,.28],[-.15,0,0,0,-.26]);for(const s of[-1,1]){arm(S,P,s,[s*(.12+Math.abs(w)*.03)+w*.08,.98,.02],[s,.2,-.3],k,[-.4,0,s*-.2]);P[s<0?'shR':'shL'][0]+=k*.05}return P},
  // A hand above the eyes, looking out over the crowd.
  lookout(t){const S=Stances,k=turn(t,11,5.5,10),far=Math.sin(t*.8)*.55*k,P=S.body(t,{low:.022,x:-.03,lean:-.04,turn:.08,chin:-.05*k,gaze:.35*(1-k),face:far});S.feet(P,[.17,0,.08,0,.4],[-.12,0,-.02,0,-.2]);P.chest[1]+=far*.35;arm(S,P,-1,[-.125,.75,.22],[-1,.1,.05],k,[0,0,.1],true);P.thumbR=[0,k>.02?1-k*1.3:1,.25-k*1.2];P.fistL=true;arm(S,P,1,[.225,0,.055],[1,.1,-.55],1,[-.25,0,-.25]);return P},
  // Warming up: bouncing on the toes, shaking out the arms, a few punches.
  warmup(t){const S=Stances,j=turn(t,10,4,3),b=Math.abs(Math.sin(t*5.6)),P=S.body(t,{low:.045-b*.035,bend:.06,chest:.04,chin:-.02,sway:.014,gaze:.3,fists:true}),h=b*.5,x=Math.max(0,Math.sin(t*5.6))*j,y=Math.max(0,-Math.sin(t*5.6))*j;S.feet(P,[.16,b*.012,.1,h*.45,.2],[-.16,b*.012,-.08,h*.45,-.4]);
   P.chest[1]+=(y-x)*.28;P.torso[1]+=(y-x)*.12;const g=.5+j*.5;arm(S,P,-1,[-.17+x*.1,.34+x*.05,.27+x*.24],[-1,-.7,-.1],g,[0,0,0]);arm(S,P,1,[.17-y*.1,.34+y*.05,.27+y*.24],[1,-.7,-.1],g,[0,0,0]);return P},
  // Checks the watch, shakes the head, looks for whoever is late.
  waiting(t){const S=Stances,k=turn(t,8.5,3,7),n=turn(t,8.5,1.8,3.8),P=S.body(t,{low:.026,x:.05,lean:.07,chin:k*.36,face:k*.22+n*Math.sin(t*7)*.16,turn:-.06,gaze:.4*(1-k)}),tap=Math.max(0,Math.sin(t*8))*(1-k);S.feet(P,[.1,0,-.01,0,.2],[-.2,0,.12,-.28*tap,-.4]);arm(S,P,1,[.03,.27,.3],[1,-.5,.05],k,[-.1,0,0]);arm(S,P,-1,[-.215,-.005,.1],[-1,0,-.6],1,[-.2,0,.2]);return P},
  // Brushes off one shoulder, then the other.
  dust(t){const S=Stances,a=turn(t,9,2,8),b=turn(t,9,2,5.6),sw=Math.sin(t*13)*.03,P=S.body(t,{low:.02,chest:-.05,chin:.02,cock:(a-b)*.1,face:(b-a)*-.45,sway:.018,gaze:.35*(1-Math.max(a,b))});S.feet(P,[.15,0,.05,0,.3],[-.15,0,-.01,0,-.3]);arm(S,P,-1,[.17+sw,.47,.17],[-1,-.55,.3],a,[-.2,0,.1],true);arm(S,P,1,[-.17-sw,.47,.17],[1,-.55,.3],b,[-.2,0,-.1],true);P.thumbL=P.thumbR=Joints.THUMB;return P}});
 // One stance flows into the next every so often, so a lobby left open keeps living.
 const HOLD=17,blend=(A,B,k)=>{if(typeof A==='number')return A+(((typeof B==='number'?B:A)-A)*k);if(Array.isArray(A))return A.map((v,i)=>blend(v,B?.[i]??v,k));if(A&&typeof A==='object'&&B){const o={};for(const n in B)o[n]=n in A?blend(A[n],B[n],k):B[n];return o}return k<.5?A:B};
 Lobby.stance=function(t){const S=Stances;if(S.from===undefined||t<S.since)S.since=t,S.from=null;if(t-S.since>HOLD){S.from=S.now;S.pick();S.since=t}const P=S.list[S.now](t),u=(t-S.since)/1.1;return S.from&&u<1?blend(S.list[S.from](t),P,smooth(u)):P};
 // Teammates each do their own thing as well.
 const stand=Lobby.stand;Lobby.stand=function(t,k){if(!k)return stand.call(this,t,k);const N=['relaxed','lookout','waiting','stretch','casual','dust','warmup'],p=(t+k*31)/21,n=Math.floor(p),at=q=>L[N[hash(q,k*10|0)*N.length|0]](t),u=(p-n)*21/1.2;return u<1?blend(at(n-1),at(n),smooth(u)):at(n)}}
