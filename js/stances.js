'use strict';
// How the hero stands in the lobby. One stance is drawn at random each time the lobby loads and kept until the next time.
// Arm targets are palms, in the chest's own space: y .42 is the shoulder line, y 0 the belt, +z the front, the right hand is on -x.
const Stances={
 now:'standard',last:'',
 pick(){const all=Object.keys(this.list).filter(k=>k!==this.last);this.last=this.now=all[Math.random()*all.length|0];return this.now},
 // A small movement that comes round every so often: 0 most of the time, easing up to 1 and back.
 now_and_then(t,every,len,at=0){const k=((t+at)%every)/len;return k<1?Math.pow(Math.sin(Math.PI*k),2):0},
 // How far the chest sticks out in this outfit, so hands rest on a vest instead of sinking into it or floating before a shirt.
 chests:{},
 depth(){const L=View.actors[0]?.look;if(!L)return.2;const k=L.outfit+'/'+L.style;if(this.chests[k])return this.chests[k];let z=.14;for(const n of['chest','mid'])for(const[,g]of View.body(L.color,L.skin,L.hair,L.style,L.outfit)[n]||[]){const p=g.attributes.position.array;for(let i=0;i<p.length;i+=3)if(p[i+1]>.17&&p[i+1]<.33&&Math.abs(p[i])<.15&&p[i+2]>z)z=p[i+2]}return this.chests[k]=Math.min(z,.215)},
 // The parts all stances share: breathing, a slow drift of weight, wandering eyes.
 body(t,o){const P=Rig.emotePose({emote:'wave',et:0}),b=Math.sin(t*1.75),c=Math.sin(t*1.75-.6),w=Math.sin(t*.4)*.7+Math.sin(t*.23+1)*.3,gaze=Math.sin(t*.29+2)*Math.sin(t*.16)*(o.gaze??.45),m=o.sway??.02,lean=o.lean||0,x=(o.x||0)+w*m;
  P.openL=P.openR=false;P.fistL=P.fistR=!!o.fists;P.handL=[0,0,0];P.handR=[0,0,0];P.hips={y:Rig.HIP-(o.low||.012)+b*.0035,x,z:o.z||0,rot:[o.tilt||0,(o.turn||0)+w*.03,-lean-w*m]};
  P.torso=[(o.bend||0)+b*.006,-(o.turn||0)*.5-w*.02,lean*.9+w*m*.8];P.chest=[(o.chest||0)+c*.02,-(o.turn||0)*.4+gaze*.12,lean*.45];P.head=[(o.chin||0)+Math.sin(t*.47)*.025-c*.01,gaze+(o.face||0),(o.cock||0)-lean*.3-w*m*.5];
  const lift=c*.006+(o.shrug||0);P.shL=[lift+(o.dropL||0),o.fwd||0];P.shR=[lift+(o.dropR||0),o.fwd||0];return Object.assign(P,{c,w,b})},
 feet(P,l,r){Rig.reach(P,1,l);Rig.reach(P,-1,r)},
 arm(P,side,at,pole,hand){const S=Rig.SHOULDER,n=side<0?'R':'L';P['arm'+n]=Rig.ik([side*S[0],S[1],S[2]],[at[0],at[1]+P.c*.007,at[2]+P.c*.003],pole);if(hand)P['hand'+n]=hand},
 list:{
  standard(t){return Lobby.stand(t,0)},
  // Fists on the hips, chest out, chin up.
  confident(t){const S=Stances,nod=S.now_and_then(t,11,1.5,4),P=S.body(t,{low:.03,chest:-.1,chin:-.07+nod*.12,sway:.014,gaze:.4,shrug:.004,fists:true});S.feet(P,[.2,0,.03,0,.36],[-.2,0,.0,0,-.36]);
   S.arm(P,-1,[-.225,.0,.055],[-1,.1,-.55],[-.25,0,.25]);S.arm(P,1,[.225,.0,.055],[1,.1,-.55],[-.25,0,-.25]);return P},
  // Weight on one leg, a hand hooked in the belt, the other arm just hanging.
  relaxed(t){const S=Stances,roll=S.now_and_then(t,13,2.2,6),P=S.body(t,{low:.028,x:-.055,lean:-.085,bend:.02,chest:.0,chin:.02,cock:.09,dropL:-.004+roll*.022,dropR:.004+roll*.022,sway:.012,turn:.1,gaze:.5});S.feet(P,[.2,0,.13,0,.5],[-.1,0,-.02,0,-.18]);
   S.arm(P,-1,[-.215,-.005,.1],[-1,.0,-.6],[-.2,0,.2]);S.arm(P,1,[.325+P.w*.006,-.15,.05+P.w*.012],[1,-.35,-.9],[-.08,0,.06]);return P},
  // Bladed feet, soft knees, hands resting on the top of the vest, eyes sweeping.
  tactical(t){const S=Stances,D=S.depth(),sweep=Math.sin(t*.5)*.3+Math.sin(t*.21)*.12,P=S.body(t,{low:.05,turn:-.2,bend:.07,chest:.03,chin:-.05,sway:.012,gaze:0,face:sweep,fwd:.012,z:.01});S.feet(P,[.15,0,.17,0,.12],[-.17,0,-.13,0,-.62]);P.chest[1]+=sweep*.12;
   const tap=S.now_and_then(t,9,.9,3)*.012;S.arm(P,-1,[-.085,.235-tap,D+.035],[-1,-.55,.05],[-.12,0,.1]);S.arm(P,1,[.075,.285,D+.03],[1,-.55,.05],[-.12,0,-.1]);return P},
  // Slouched, thumbs in the front of the belt, tapping a toe.
  casual(t){const S=Stances,on=S.now_and_then(t,8,3.2,1),tap=on*Math.max(0,Math.sin(t*9)),P=S.body(t,{low:.026,x:.045,lean:.055,bend:.05,chest:.05,chin:-.03,cock:-.07,shrug:-.006,sway:.014,turn:-.08,gaze:.55});S.feet(P,[.1,0,-.01,0,.2],[-.19,0,.12,-.3*tap,-.42]);
   P.head[0]+=on*Math.sin(t*4.5)*.03;S.arm(P,-1,[-.145,-.035,.17],[-1,-.15,-.5],[-.15,0,.2]);S.arm(P,1,[.145,-.035,.17],[1,-.15,-.5],[-.15,0,-.2]);return P},
  crossed(t){const S=Stances,D=S.depth(),shift=S.now_and_then(t,12,2,5),P=S.body(t,{low:.02,x:-.02,lean:-.03,bend:-.02,chest:-.03+shift*.03,chin:-.02,cock:.05,sway:.018,gaze:.45,fwd:.014,shrug:shift*.012});S.feet(P,[.17,0,.06,0,.34],[-.14,0,-.01,0,-.26]);
   S.arm(P,-1,[.13,.195,D+.045],[-1,-.75,.25],[-.3,0,.1]);S.arm(P,1,[-.115,.25,D+.085],[1,-.6,.3],[-.35,0,-.1]);return P}}};
Lobby.stance=function(t){return Stances.list[Stances.now](t)};
