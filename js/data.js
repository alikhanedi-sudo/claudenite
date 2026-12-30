'use strict';
// Static tables, saved settings and small helpers.
const $=id=>document.getElementById(id);
const R=(a,b)=>a+Math.random()*(b-a), pick=a=>a[Math.random()*a.length|0];
const clamp=(v,a,b)=>v<a?a:v>b?b:v, dist=(a,b)=>{const x=a.x-b.x,z=a.z-b.z;return Math.sqrt(x*x+z*z)};
const turnTo=(from,to,k)=>from+Math.atan2(Math.sin(to-from),Math.cos(to-from))*k;

const RARITY_DEFAULT=['#b8bcc2','#5fbf4a','#3b9dff','#b066ff','#ffa126','#ffe23d','#43e6d8'],RARITY_SAFE=['#b8bcc2','#56b4e9','#0072b2','#cc79a7','#d55e00','#f0e442','#009e73'];
const RARITY=[
 {n:'Common',c:'#b8bcc2',dmg:1,rel:1},{n:'Uncommon',c:'#5fbf4a',dmg:1.06,rel:.95},{n:'Rare',c:'#3b9dff',dmg:1.12,rel:.9},
 {n:'Epic',c:'#b066ff',dmg:1.19,rel:.85},{n:'Legendary',c:'#ffa126',dmg:1.27,rel:.8},{n:'Mythic',c:'#ffe23d',dmg:1.4,rel:.72},{n:'Exotic',c:'#43e6d8',dmg:1.33,rel:.68}];

// recoil: [up, side] per shot, repeated. falloff: full damage up to [0], 30% at [1] (see alts.js).
const WEAPONS={
 pickaxe:{n:'Pickaxe',melee:true,dmg:22,rate:.45},
 pistol:{n:'Pistol',ammo:'light',dmg:24,rate:.24,mag:14,reload:1.2,spread:.008,bloom:.012,range:70,falloff:[20,55],head:2,len:.4,recoil:[[.022,.003],[.022,-.003]],snd:[2400,.13,.32]},
 smg:{n:'SMG',ammo:'light',dmg:14,rate:.075,auto:true,mag:32,reload:1.8,spread:.028,bloom:.006,range:60,falloff:[12,40],head:1.5,len:.6,move:.5,recoil:[[.008,.009],[.009,-.011],[.007,.006],[.008,-.005]],snd:[3200,.09,.24]},
 rifle:{n:'AKM',ammo:'medium',dmg:30,rate:.15,auto:true,mag:30,reload:2.2,spread:.007,bloom:.009,range:140,falloff:[45,110],head:1.6,len:1,recoil:[[.014,.002],[.016,.004],[.017,.005],[.015,-.003],[.013,-.007],[.012,-.006]],snd:[1900,.17,.36]},
 shotgun:{n:'Pump shotgun',ammo:'shells',dmg:11,pellets:9,rate:.95,mag:5,reload:.55,perShell:true,spread:.052,bloom:0,range:32,falloff:[7,26],head:1.5,len:.9,recoil:[[.07,.008]],snd:[1000,.34,.55]},
 sniper:{n:'AWP',ammo:'heavy',dmg:96,rate:1.6,mag:10,reload:3.1,spread:.045,adsSpread:.0004,bloom:0,range:320,falloff:[200,320],head:2.4,len:1.4,scope:true,recoil:[[.11,.01]],snd:[800,.6,.6]},
 launcher:{n:'RPG-7',ammo:'rockets',dmg:100,splash:6,speed:42,rate:1.3,mag:1,reload:2.9,spread:.006,bloom:0,range:250,head:1,len:1.2,recoil:[[.08,.02]],snd:[500,.5,.55]},
 grenade:{n:'Frag grenade',thrown:true,dmg:85,splash:6.5,rate:1,stack:6},
 gravity:{n:'Gravity bomb',thrown:true,kin:'grenade',dmg:0,push:9,build:15,splash:5.5,rate:.6,stack:4,one:true,tier:2},
 // Bomb Defusal and Creative only; what they do is in nades.js
 smoke:{n:'Smoke grenade',thrown:true,kin:'grenade',pop:'smoke',fuse:1.7,dmg:0,rate:1,stack:4,status:'bomb'},flash:{n:'Flashbang',thrown:true,kin:'grenade',pop:'flash',fuse:1.5,dmg:0,rate:.8,stack:4,status:'bomb'},molotov:{n:'Firebomb',thrown:true,kin:'grenade',pop:'molotov',fuse:4,burst:true,dmg:0,rate:1,stack:4,status:'bomb'}};
const HEALS={
 bandage:{n:'Bandage',hp:20,cap:75,time:2.5,stack:8},medkit:{n:'Medkit',hp:100,cap:100,time:6,stack:3},
 mini:{n:'Small shield',sh:25,cap:50,time:2,stack:6},big:{n:'Shield flask',sh:50,cap:100,time:4,stack:3}};
const AMMO={light:'Light',medium:'Medium',shells:'Shells',heavy:'Heavy',rockets:'Rockets'};
const AMMO_PACK={light:36,medium:30,shells:10,heavy:6,rockets:2};

// Building materials: the actor field that counts it, the texture, and the health of a piece made from it.
const MATS={wood:{n:'Wood',f:'mats',skin:'plank',hp:110},brick:{n:'Brick',f:'brick',skin:'brick',hp:150},metal:{n:'Metal',f:'metal',skin:'metal',hp:170}},MAXMATS=500,
 MINED={brick:'brick',concrete:'brick',stone:'brick',sandstone:'brick',rock:'brick',metal:'metal',cobalt:'metal',crimson:'metal',rust:'metal',appliance:'metal',dark:'metal','#8d9094':'brick','#3f6b4a':'metal'}; // anything else gives wood
const DEFAULT_KEYS={forward:'w',back:'s',left:'a',right:'d',jump:' ',crouch:'c',sprint:'shift',reload:'r',use:'e',pickaxe:'f',fire:'l',aim:'v',bag:'i',map:'m',view:'p',wall:'q',ramp:'z',floor:'x',edit:'g',mat:'j',creative:'b',emote:'t',catalog:'o',last:'h',drop:'y',ping:'n',inspect:'k'};
const DEFAULTS={zero:false,magnet:true,quickDrop:true,tips:'new',bots:'normal',friends:[],asks:[],avatar:'',coins:-1,tokens:-1,pend:0,run:{levels:10,diff:'easy'},runs:{},progAt:0,savedAt:0,owned:[],styles:{},outfit:'ranger',emote:'wave',pickaxe:'pickaxe',seenUpdate:0,skin:0x4b5d78,mode:'br',creativeMap:'flat',
 mini:2,bombMap:'any',route:null,quality:'medium',renderScale:100,fps:0,viewDist:100,shadows:'auto',textures:true,effects:true,aa:true,perf:false,autoRes:true,brightness:100,contrast:100,fov:70,fov3:40,view:'third',name:'Player',owner:'',vmX:0,vmY:0,vmZ:0,xp:-1,quests:{},party:[],seenNotes:'',rankUp:0,loadout:[],
 toggleSprint:false,toggleCrouch:false,holdAim:false,res:0,weather:100,showFps:false,showMap:true,showCompass:true,showFeed:true,showBar:true,ambience:80,autoPickup:false,holdSwap:false,sortItems:false,pref:['','','','',''],prompts:true,hud:100,resetPiece:true,
 sensX:100,sensY:100,sensAds:65,sensScope:30,zoom:4.5,sensBuild:100,
 device:'',input:'auto',board:'',lefty:false,invertY:false,bob:100,autoSprint:false,tapRun:true,haptics:true,sensTouch:100,joyDead:20,autoPause:true,potato:false,assist:true,assistStrength:100,auto:true,joySize:100,joyFixed:false,compact:true,autoHop:true,speedo:false,touch:100,opacity:90,btn:{},layout:{},
 volume:80,music:30,sfx:100,steps:100,uiVol:80,soundViz:false,muteBlur:true,
 colorblind:'off',textSize:100,hitMarkers:true,dmgNumbers:true,lowShake:false,lowFlash:false,calm:!!(globalThis.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches),guides:{},kits:[],lastKit:[],
 crossColor:'#ffffff',crossMode:'default',crossShape:'auto',crossLen:6,crossGap:0,crossThick:2,crossDot:false,crossEdge:false,crossAlpha:100,played:0,wins:0,kos:0,best:0,history:[],keys:{...DEFAULT_KEYS}};
const SAVE=JSON.parse(JSON.stringify(DEFAULTS));
try{const s=JSON.parse(localStorage.getItem('storm-save')||'{}');
 if(s.volume<=1)s.volume=Math.round(s.volume*100);if(s.touch<=2)s.touch=Math.round(s.touch*100);if(s.sens){s.sensX=s.sensY=Math.round(s.sens*100)}
 const keys=Object.assign({...DEFAULT_KEYS},s.keys);if(s.keys&&s.keys.ramp==='z'&&!s.keys.floor)keys.floor='x';if(s.keys&&!s.keys.pickaxe&&keys.fire==='f')keys.fire='l';Object.assign(SAVE,s,{keys})}catch(e){}
if(SAVE.coins<0)SAVE.coins=SAVE.wins*100; // victories from before the shop still count
const store=()=>Saver.write();
const QUALITY={low:{ratio:1,shadow:0,view:170,grass:1000,snow:0,detail:30},medium:{ratio:1.35,shadow:1024,view:260,grass:3500,snow:700,detail:45},high:{ratio:1.75,shadow:2048,view:380,grass:9000,snow:1800,detail:70}};
