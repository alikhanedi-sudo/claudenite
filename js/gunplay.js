'use strict';
// Every gun's numbers, and the maths of a shot: how far it may stray, which way it goes, what it goes through and how it fades.
// Loads once every gun is registered. Names, looks and sounds stay where each gun is made.
//  dmg, head: body damage and headshot multiplier. pellets, rate (s between shots), mag, reload (s).
//  range (m); falloff: full damage up to the first distance, 30% from the second (Bomb Defusal uses fade instead: what is left after every 10 m).
//  spread: radians the first shot may stray standing still (ads: while aiming). bloom: added per shot, up to max.
//  move, jump: added while running (walking slowly is free) or in the air. recover: seconds to be accurate again.
//  spray: [shots, degrees up, degrees right], a fixed pattern. recoil: [up, right] radians per shot, added up.
//  pen: metres of wood or glass a bullet gets through (Bomb Defusal only; its crates are 1 to 2.5 m). through: share of a hit that goes past a shield.
//  kevlar, soft, hits (Bomb Defusal): share through kevlar, damage scale, fixed [chest, head] damage.
const GUNS=(()=>{
 const gun=o=>({spread:.003,bloom:0,max:.03,move:.04,jump:.08,recover:.25,pen:0,through:0,...o});
 const pistol=gun({dmg:24,head:2,rate:.24,mag:14,reload:1.2,range:70,falloff:[10,58],spread:.0025,bloom:.006,max:.025,recover:.2,move:.03,jump:.06,pen:.75,fade:.9,kevlar:.55,recoil:[[.022,.003],[.022,-.003]]});
 const smg=gun({dmg:14,head:1.5,rate:.075,mag:32,reload:1.8,range:60,falloff:[8,42],spread:.008,bloom:.0016,max:.02,recover:.22,move:.014,jump:.045,pen:.6,fade:.88,kevlar:.62,hits:[13,26],
  spray:[[0,0,0],[1,.35,0],[4,1.6,.3],[9,3.6,-.5],[14,4.6,-1.5],[20,4.9,.6],[26,5,1.7],[32,5.1,.2]]});
 const rifle=gun({dmg:30,head:1.6,rate:.15,mag:30,reload:2.2,range:140,falloff:[20,120],spread:.0022,bloom:.0014,max:.012,recover:.3,move:.045,jump:.09,pen:1.35,through:.1,fade:.965,kevlar:.76,soft:.78,hits:[0,111],
  spray:[[0,0,0],[1,.6,0],[3,2.4,-.1],[6,5.4,.3],[9,7.6,-.4],[12,8.4,-2.1],[15,8.6,-2.6],[19,8.9,.9],[23,9,2.7],[26,8.8,2.2],[30,9.1,-.6]]});
 const shotgun=gun({dmg:11,pellets:9,head:1.5,rate:.95,mag:5,reload:.55,range:32,falloff:[4,24],spread:.052,move:.012,jump:.025,fade:.74,kevlar:.55,soft:.8,hits:[0,13],recoil:[[.07,.008]]});
 const sniper=gun({dmg:96,head:2.4,rate:1.6,mag:10,reload:3.1,range:320,falloff:[1e4,2e4],spread:.045,adsSpread:.0004,recover:.35,move:.06,jump:.12,pen:2.4,through:.25,fade:.99,kevlar:.97,recoil:[[.11,.01]]});
 const launcher=gun({dmg:100,head:1,splash:6,speed:42,rate:1.3,mag:1,reload:2.9,range:250,spread:.006,move:.02,jump:.05,recoil:[[.08,.02]]});
 return{pistol,smg,rifle,shotgun,sniper,launcher,
  deagle:{...pistol,dmg:50,head:2.1,rate:.38,mag:7,reload:1.7,range:95,falloff:[12,75],spread:.003,bloom:.018,max:.045,recover:.45,move:.055,jump:.11,pen:1.2,through:.15,fade:undefined,kevlar:.9,recoil:[[.062,.008],[.066,-.01]]},
  usps:{...pistol,dmg:25,mag:10,reload:1.45,range:110,falloff:[26,80],spread:.002,fade:.96,kevlar:undefined},
  uzi:{...smg,dmg:12,rate:.055,mag:40,reload:1.9,range:50,falloff:[6,32],spread:.013,bloom:.0018,max:.028,move:.01,fade:undefined,kevlar:undefined,hits:[10,26],
   spray:[[0,0,0],[1,.4,.1],[5,2.4,.6],[10,4.6,-.4],[17,5.9,-2.2],[25,6.2,.7],[33,6.3,2.3],[40,6.4,.5]]},
  m4:{...rifle,dmg:24,head:1.7,rate:.105,mag:25,reload:2.3,range:150,falloff:[24,130],spread:.0018,bloom:.0009,max:.009,move:.04,pen:1.2,fade:undefined,kevlar:undefined,soft:undefined,hits:[25,96],
   spray:[[0,0,0],[1,.4,0],[3,1.7,.1],[6,3.9,-.3],[9,5.5,-.7],[12,6.1,.6],[16,6.3,1.9],[20,6.4,.4],[25,6.5,-1.3]]},
  fal:gun({dmg:46,head:1.8,rate:.24,mag:20,reload:2.5,range:170,falloff:[28,150],spread:.0018,bloom:.009,recover:.38,move:.05,jump:.1,pen:1.65,through:.15,soft:.8,recoil:[[.03,.004],[.032,-.006],[.03,.007]]}),
  leveraction:gun({dmg:62,head:2,rate:.62,mag:8,reload:.44,range:220,falloff:[45,190],spread:.004,adsSpread:.001,bloom:.012,recover:.35,pen:1.65,through:.1,recoil:[[.042,.005],[.044,-.006]]}),
  doublebarrel:{...shotgun,dmg:13,pellets:12,head:1.45,rate:1,mag:2,reload:.62,range:28,falloff:[5,20],spread:.062,fade:.62,kevlar:undefined,soft:.92,hits:undefined,recoil:[[.1,.012],[.1,-.014]]},
  autoshotgun:{...shotgun,dmg:8,pellets:8,rate:.28,mag:12,reload:.4,range:28,falloff:[4,20],spread:.066,fade:undefined,kevlar:undefined,soft:undefined,hits:undefined,spray:[[0,0,0],[1,1.5,.2],[4,4.5,-.5],[8,5.8,1],[12,6,-.6]]},
  svd:{...sniper,dmg:52,head:2.2,rate:.42,reload:2.7,range:300,falloff:[45,230],spread:.04,adsSpread:.0012,bloom:.008,pen:2.1,through:.2,fade:undefined,kevlar:undefined,recoil:[[.045,.006],[.047,-.007]]},
  ssg:{...sniper,dmg:70,head:2,rate:1.15,reload:2.6,spread:.042,adsSpread:.0005,move:.03,pen:1.8,through:.2,soft:54/70,recoil:[[.07,.006]]},
  heavysniper:{...sniper,dmg:104,head:2,rate:2,mag:4,reload:3.4,range:400,spread:.05,adsSpread:.0002,move:.07,pen:3,through:.3,recoil:[[.13,.012]]},
  railgun:{...sniper,dmg:104,head:2,rate:2,mag:4,reload:3.4,range:400,spread:.05,adsSpread:.0002,recoil:[[.13,.012]]},
  lmg:gun({dmg:17,head:1.5,rate:.07,mag:70,reload:4.6,range:170,falloff:[25,130],spread:.006,bloom:.0008,max:.012,recover:.4,move:.065,jump:.11,pen:1.65,through:.1,heavy:.78,hits:[17,34],
   spray:[[0,0,0],[1,.7,0],[4,3,.4],[9,6.2,-.8],[15,8,-2.4],[24,8.4,1.4],[34,8.5,2.9],[48,8.6,-1.8],[62,8.6,1.6],[75,8.7,0]]}),
  minigun:gun({dmg:13,head:1.35,rate:.06,mag:120,reload:4.2,range:110,falloff:[25,85],spread:.012,bloom:.0008,max:.016,move:.012,jump:.05,pen:.9,heavy:.86,spray:[[0,0,0],[4,.9,.2],[12,2.2,-.6],[30,2.8,.9],[60,3,-1],[120,3,.6]]}),
  m79:gun({dmg:78,head:1,splash:5,speed:36,rate:.6,mag:1,reload:2.1,range:140,spread:.01,move:.02,jump:.05,recoil:[[.06,.01]]})}})();
for(const id in GUNS)if(WEAPONS[id])Object.assign(WEAPONS[id],GUNS[id]);

const Gunplay={
 // What a bullet can get through: thin wood and glass of the world. Never terrain, anything built by a player, cars, pumps or targets.
 SOFT:{wood:1,plank:1,siding:1,teal:1,glass:1},THROUGH:.55,CROUCH:.65,
 // What moving or being in the air adds right now.
 unsteady(a,w){const v=Math.hypot(a.vx,a.vz)/(G.bomb?Bomb.pace(a)/.78:1)/* a faster mode's run is no wilder */,walk=clamp((v/5.8-.34)/.61,0,1),run=clamp((v-6)/3.2,0,1);
  return w.move*(walk+run*1.8)+(a.air>.05?w.jump*(a.vy< -2?1.3:1):0)},
 // Once a tick for everyone: bloom holds while the trigger works, then it and the unsteadiness die away over the gun's recovery time.
 settle(a,w,dt){if(!w?.spread)return;const k=Math.exp(-3*dt/w.recover);a.quiet=(a.quiet||0)+dt;if(a.quiet>w.rate+.06)a.bloom*=k;a.unsteady=Math.max(this.unsteady(a,w),(a.unsteady||0)*k)},
 // How far the next shot may stray, in radians. The crosshair draws this same number. Bots mind moving less: their aim has errors of its own.
 cone(a,w,aiming){aiming=aiming||!!G.bomb&&a===G.me&&!w.scope;/* nobody aims there, so the gun is steady without it */
  const still=(aiming?w.adsSpread??w.spread*.45:w.spread)+a.bloom*(aiming?.5:1),moving=Math.max(this.unsteady(a,w),a.unsteady||0);
  return still*(a.crouch&&!(a.air>.05)?this.CROUCH:1)+moving*(a===G.me?aiming&&!w.scope?.6:1:.35)},
 // The aim bent off by an angle, `turn` of the way round it.
 bend(aim,angle,turn){const h=Math.hypot(aim.x,aim.z)||1,k=Math.tan(angle),c=Math.cos(turn)*k/h,s=Math.sin(turn)*k/h,x=aim.x-aim.z*c-aim.x*aim.y*s,y=aim.y+h*h*s,z=aim.z+aim.x*c-aim.z*aim.y*s,l=Math.hypot(x,y,z);return{x:x/l,y:y/l,z:z/l}},
 // One bullet falls anywhere inside the cone, most often near the middle. Pellets keep an even pattern, only nudged.
 aimed(aim,cone,i,n){return n>1?this.bend(aim,cone*Math.sqrt((i+.5)/n)*R(.85,1.15),i*2.39996+R(-.25,.25)):this.bend(aim,cone*Math.random(),R(0,6.2832))},
 // Where a bullet ends up. In Bomb Defusal only, through one thin enough piece of wood or glass it carries on, weaker.
 shot(o,d,w,by){const h=trace(o,d,w.range,by),b=h.box;h.k=1;if(!G.bomb||!b||!w.pen||!this.SOFT[b.mat]||b.built||b.piece||b.car||b.fuel||b.target)return h;
  let out=1e9;for(const k of['x','y','z'])if(Math.abs(d[k])>1e-8)out=Math.min(out,Math.max((b[k+'0']-o[k])/d[k],(b[k+'1']-o[k])/d[k]));
  if(out-h.t>w.pen||out>=w.range)return h;out+=.02;const next=trace({x:o.x+d.x*out,y:o.y+d.y*out,z:o.z+d.z*out},d,w.range-out,by);next.t+=out;next.k=this.THROUGH;next.wall=b;return next},
 fade(id,w,d){return G.bomb?Bomb.fade(id,d):w.falloff?1-.7*clamp((d-w.falloff[0])/(w.falloff[1]-w.falloff[0]),0,1):1}};
