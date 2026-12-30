'use strict';
// Outfits, emotes, the coins that buy them, and the update log. Coins come only from playing: there is no real money.
const PAY={win:100,ko:5};
// price: coins. wins: a trophy unlocked by that many victories, never sold.
const OUTFITS={
 ranger:{n:'Ranger',price:0,about:'The standard kit, in six colours.'},
 denimghost:{n:'Ludwilg',price:0,about:'Nobody has seen his face. Denim veil, aviators and a doodle shirt.',color:'#c28f4c',pants:'#4a5670',boot:'#e6e2d8',gear:'#4a3626',glove:'#f0c29a',noPack:true,noVest:true,
  head(g){const D='#9db7cf',hair='#6a4a30';
   // the veil: tucked under the hair, over the nose and hanging to the chest; its lower end hangs loose
   g.mark('veil',()=>{g.loft('cloth',D,[[-.145,.098,.03,0,.115],[-.09,.108,.038,0,.112],[-.02,.114,.05,0,.1],[.06,.117,.068,0,.08],[.14,.119,.084,0,.062],[.21,.119,.096,0,.046],[.262,.114,.1,0,.034]],{seg:30,sub:3,folds:[.045,46,1]});g.loft('cloth',shade(D,1.05),[[-.14,.012,.03,0,.118],[-.04,.017,.052,0,.103],[.06,.019,.075,0,.08],[.13,.016,.088,0,.066],[.17,.004,.088,0,.062]],{seg:12,sub:2});
   for(let r=0;r<13;r++)for(let i=0;i<9;i++){const y=.135-r*.021,x=(i-4)*.022+(r%2)*.011;if(Math.abs(x)>.092||Math.abs(x)<.018)continue;const z=.1445-clamp((y+.03)*.045,0,.0035)-Math.pow(Math.abs(x)/.118,2.8)*.042;g.box('cloth',(r+i)%3?'#86a3be':'#b6cadc',x,y,z,.013,.004,.005,[0,0,(r%2?.6:-.6)])}});
   // short brown hair, swept to one side
   g.loft('hair',hair,[[.1,.075,.055,0,-.068],[.17,.115,.085,0,-.048],[.235,.128,.122,0,-.02],[.3,.126,.13,0,-.006],[.35,.098,.108,0,.002],[.376,.045,.055,.008,.006]],{seg:26,sub:2,folds:[.05,115,2]});
   for(let i=0;i<11;i++){const x=-.112+i*.0215;g.rod('hair',i%3?hair:'#8a6442',[x-.012,.345-Math.abs(x)*.3,.05],[x+.026,.268+(i%2)*.012,.142-Math.abs(x)*.42],.027,.008,6)}for(let i=0;i<7;i++){const x=-.075+i*.025;g.rod('hair',i%2?'#8a6442':hair,[x,.355,-.05],[x+.03,.388-Math.abs(x)*.4,.045],.024,.007,6)}
   // aviators
   for(const s of[-1,1]){const cx=s*.05,cy=.186,cz=.158;g.ball('glass','#0d0f14',cx,cy,cz,.042,.034,.013,{rows:8,seg:18});g.ball('glass','#3a4150',cx-.012,cy+.012,cz+.0105,.012,.007,.003,{rows:4,seg:8});let p=null;for(let i=0;i<=16;i++){const a=i/16*Math.PI*2,rx=.043+(Math.sin(a)<0?-.003*s*Math.cos(a)*s:0),q=[cx+Math.cos(a)*rx,cy+Math.sin(a)*.035-(Math.cos(a)*s<0&&Math.sin(a)<0?-.004:0),cz+.004];if(p)g.rod('metal','#cfd3d8',p,q,.0028,.0028,5);p=q}
    g.rod('metal','#cfd3d8',[s*.092,.2,.156],[s*.121,.196,.02],.0035,.0035,5)}
   g.rod('metal','#cfd3d8',[-.012,.192,.166],[.012,.192,.166],.003,.003,5);g.rod('metal','#cfd3d8',[-.04,.221,.163],[.04,.221,.163],.0028,.0028,5)},
  extra(J){const t=J.torso,ink='#1d1710',navy='#26365e',R=[[-.01,.16,.113],[.06,.15,.106],[.13,.162,.114],[.28,.203,.142],[.4,.226,.131],[.47,.192,.112]];
   const at=(x,y,back)=>{let i=0;while(i<R.length-2&&y>R[i+1][0])i++;const k=clamp((y-R[i][0])/(R[i+1][0]-R[i][0]),0,1),rx=R[i][1]+(R[i+1][1]-R[i][1])*k,rz=R[i][2]+(R[i+1][2]-R[i][2])*k,z=rz*Math.pow(Math.max(0,1-Math.pow(Math.min(.99,Math.abs(x)/rx),2.35)),1/2.35)+.004;return[x,y,back?-z:z]};
   const draw=(pts,c=ink,w=.0032,back)=>{for(let i=1;i<pts.length;i++)t.rod('matte',c,at(...pts[i-1],back),at(...pts[i],back),w,w,4)};
   const arrow=(x,y,h,fill)=>{draw([[x-.008,y],[x-.008,y+h*.6],[x-.022,y+h*.6],[x,y+h],[x+.022,y+h*.6],[x+.008,y+h*.6],[x+.008,y],[x-.008,y]]);if(fill)draw([[x,y],[x,y+h*.32]],navy,.007)};
   arrow(-.035,.13,.12);arrow(.012,.13,.115,1);for(const[x,y]of[[-.1,.1],[.06,.09],[.1,.115]])draw([[x,y],[x,y+.045]],navy,.0065);draw([[.06,.09],[.085,.09],[.085,.12]],navy,.005);
   for(let i=0;i<6;i++){const y=.36-i*.017;draw(Array.from({length:7},(_,k)=>[-.155+k*.016,y+Math.sin(k*2+i)*.004]),ink,.0022)}
   draw(Array.from({length:26},(_,i)=>[.115+Math.cos(i*1.9)*(.012+i*.0009),.29+Math.sin(i*2.3)*(.012+i*.0011)]),ink,.0028);draw([[.09,.24],[.1,.2],[.13,.21],[.15,.17]],ink,.003);
   for(let i=0;i<4;i++)draw(Array.from({length:6},(_,k)=>[.05+k*.018,.4-i*.014+Math.sin(k*1.7+i*2)*.006]),ink,.0024);draw([[-.13,.2],[-.1,.23],[-.12,.255],[-.085,.245]],ink,.003);
   for(let i=0;i<5;i++)draw(Array.from({length:9},(_,k)=>[-.12+k*.03,.38-i*.055+Math.sin(k*1.5+i)*.012]),i===2?navy:ink,.0032,true);
   for(const n of['armR','armL'])for(let i=0;i<4;i++){const g=J[n];let p=null;for(let k=0;k<8;k++){const a=i*1.5+k*.17,y=-.04-i*.055+Math.sin(k*2.2+i)*.012,r=.071-Math.max(0,-y-.05)*.06,q=[Math.sin(a)*r,y,Math.cos(a)*r];if(p)g.rod('matte',ink,p,q,.0028,.0028,4);p=q}}}},
 specops:{n:'Spec Ops',price:550,until:'2027-01-03',about:'Night raid kit: high-cut helmet, flipped-up night vision and a loaded plate carrier.',color:'#363c45',pants:'#3b4149',boot:'#17191c',gear:'#23282e',glove:'#2f353c',pad:'#15181c',noPack:true,noVest:true},
 champion:{n:'Champion',wins:1,about:'Crown and cape. Only for winners.',color:'#d9a521',pants:'#3b2f63',boot:'#2a2140',gear:'#8a2f3a',noPack:true},
 frostfox:{n:'Frost Fox',price:250,about:'Fur hood, fox ears and a fluffy tail.',color:'#e6edf6',pants:'#5d7aa3',boot:'#c9d6e6',gear:'#8aa3c6',glove:'#e8863a',noPack:true},
 sheriff:{n:'Dusty Sheriff',price:300,about:'Wide hat, red bandana and a tin star.',color:'#b98a4f',pants:'#4b5f86',boot:'#6b4226',gear:'#5a3b24',noPack:true},
 nightglow:{n:'Night Glow',price:350,about:'Masked, quick and lit in teal. Blade on the back.',color:'#232838',pants:'#1b1f2c',boot:'#14161f',gear:'#2b3146',glove:'#14161f',noPack:true,noVest:true},
 starscout:{n:'Star Scout',price:450,about:'A space suit with a gold visor and air tanks.',color:'#eef1f5',pants:'#dfe4ec',boot:'#aeb7c6',gear:'#c7ced9',glove:'#e8702a',noPack:true,noVest:true},
 ironknight:{n:'Iron Knight',price:600,about:'Full plate, a plumed helm and a blue cape.',color:'#8b95a5',pants:'#59616f',boot:'#4a515d',gear:'#6d7686',glove:'#59616f',noPack:true,noVest:true},
 // ---- winter set ----
 shaggy:{n:'Shaggy Horns',price:400,about:'A woolly mountain beast with curly ram horns.',color:'#d9d3c6',pants:'#cfc8b8',boot:'#8d8576',gear:'#bdb5a4',glove:'#5a4636',noPack:true,noVest:true},
 sloperacer:{n:'Slope Racer',price:350,about:'Orange jacket, bobble hat and a board on your back.',color:'#f0742c',pants:'#2e6f78',boot:'#e6e9ee',gear:'#26424c',glove:'#e6e9ee',noPack:true,noVest:true},
 lynx:{n:'Lynx Scout',price:350,about:'Tufted ears, spotted coat and a stubby tail.',color:'#c68a4a',pants:'#8a5f38',boot:'#4a3322',gear:'#6b4a2c',glove:'#f1e3cb',noPack:true,noVest:true},
 emberlord:{n:'Ember Lord',price:700,about:'Crimson armour and a crescent-crested war helm.',color:'#8e2a22',pants:'#2e2224',boot:'#1f1718',gear:'#4a2a26',glove:'#2e2224',noPack:true,noVest:true},
 timberjack:{n:'Timber Jack',price:300,about:'Big beard, plaid shirt and a trusty axe.',color:'#a8332c',pants:'#3f5478',boot:'#6b4226',gear:'#4a3626',glove:'#8a6334',noPack:true,noVest:true},
 frostsage:{n:'Frost Sage',price:700,about:'White robes and a crown of silver antlers.',color:'#e9f4f6',pants:'#4f8f9a',boot:'#2f5f6b',gear:'#8fc4cc',glove:'#2f5f6b',noPack:true,noVest:true},
 penguin:{n:'Penguin Pyjamas',price:250,about:'The cosiest outfit on the island.',color:'#27303f',pants:'#27303f',boot:'#f39a2d',gear:'#27303f',glove:'#27303f',noPack:true,noVest:true},
};
function cape(t,col,trim){t.mark('cape',()=>{for(let i=0;i<6;i++){const y=.45-i*.14,z=-.165-i*.028,w=.34+i*.045;t.rbox('cloth',col,0,y-.07,z,w,.16,.022,.008,[.19,0,0])}t.rbox('cloth',trim,0,-.37,-.33,.585,.035,.028,.008,[.19,0,0]);for(const x of[-.14,.14])t.ball('metal',trim,x,.47,-.12,.028,.028,.022,{rows:4,seg:8})})}
const COLOURS=[['Blue',0x4b5d78],['Ember',0xb5442f],['Moss',0x4f7a3a],['Violet',0x6a4c9c],['Gold',0xc99a2e],['Snow',0xdfe4ea]];
const EMOTES={
 wave:{n:'Wave',pose:.17,price:0},
 cheer:{n:'Big Cheer',pose:.47,price:100},
 groove:{n:'Easy Groove',pose:.31,price:150},
 jacks:{n:'Star Jumps',pose:.39,price:150},
 robot:{n:'Tin Robot',pose:.1,price:200},
 spin:{n:'Whirlwind',pose:.9,price:250}};
// ---- pickaxes: looks and sound only; every one hits and harvests the same ----
// ping: the notes that ring when your swing lands.
const PICKAXES={
 pickaxe:{n:'Standard Issue',about:'The ash-handled tool everyone starts with.'},
 'pickaxe-anchor':{n:'Deep Anchor',about:'A ship\'s anchor on a pole. Lands with a deep clang.',price:150,ping:[196]},
 'pickaxe-ice':{n:'Icebreaker',about:'Frozen crystal that chimes on every hit.',price:250,ping:[1760,2637]},
 'pickaxe-guitar':{n:'Power Chord',about:'Every hit is a chord.',price:400,ping:[330,415,494]},
 'pickaxe-magma':{n:'Magma Maul',about:'Black stone with a molten core. Hits with a heavy thump.',price:600,ping:[82,123]},
 'pickaxe-fireaxe':{n:'Emergency Exit',about:'A worn red fire axe.',price:80,common:true,ping:[240,360]},
 'pickaxe-shovel':{n:'Groundbreaker',about:'A soldier\'s entrenching shovel.',price:80,common:true,ping:[294]},
 'pickaxe-pipe':{n:'Overtime',about:'A pipe wrench that has worked too many shifts.',price:100,common:true,ping:[220,277]},
 'pickaxe-crowbar':{n:'Voltage',about:'A crowbar that never lost its charge.',price:150,ping:[1397,2093]},
 'pickaxe-frost':{n:'Permafrost',about:'A steel climbing pick under a layer of frost.',price:250,ping:[1568,2093]},
 'pickaxe-sign':{n:'Wrong Way',about:'A road sign that did not survive the trip.',price:120,ping:[523,554]},
 'pickaxe-night':{n:'Nightshift',about:'A black blade with a violet edge.',price:450,ping:[466,698]},
 'pickaxe-demo':{n:'Demolition Unit',about:'A construction hammer. Mind your toes.',price:300,ping:[98,147]},
 'pickaxe-breach':{n:'Breach Bar',about:'Crowbar behind, demolition hammer in front. Opens anything.',price:300,ping:[185,370]},
 'pickaxe-staff':{n:'Livewire',about:'A staff that spits electricity from both ends.',price:550,ping:[1175,1865,2794]},
 'pickaxe-victory':{n:'Victory Reaper',about:'A gilded double blade for players who keep winning.',wins:5,ping:[784,1047,1568]},
 'pickaxe-dev':{n:'Debugger',about:'Unreleased. A black wrench with a green light.',npc:true,ping:[988,1480]}};
const GOODS={outfit:OUTFITS,emote:EMOTES,pickaxe:PICKAXES};
// ---- what you own ----
// True only for the game's owner, and only counts on the InvaderdudeDEV account (Accounts.dev): shows what is not released (marked npc). Cosmetic only; the checks are in save.js.
// 'code' means unlocked with the owner's code outside Claude, where Vesna stays a trader only.
let DEV=false;
const Shop={
 key:(kind,id)=>kind[0]+':'+id,
 open:it=>!it.npc||!!DEV&&Accounts.dev()&&(DEV===true||it!==OUTFITS.vesna),
 owns(kind,id){const it=GOODS[kind][id];return!!it&&this.open(it)&&(it.npc||(it.wins?SAVE.wins>=it.wins:!it.price||SAVE.owned.includes(this.key(kind,id))))},
 buy(kind,id){const it=GOODS[kind][id];if(!it||it.wins||this.owns(kind,id)||SAVE.coins<it.price)return false;SAVE.coins-=it.price;SAVE.owned.push(this.key(kind,id));store();return true},
 equip(kind,id){if(!this.owns(kind,id))return false;SAVE[kind]=id;store();return true},
 // Puts a skin on in its chosen style. Models of styles only tried on are not kept: there are thousands of mixes.
 wear(id){id=Styles.of(id);const was=G.me.outfit;if(was===id&&G.me.color===SAVE.skin)return;G.me.outfit=id;G.me.color=SAVE.skin;View.redress();
  if(was!==id&&was?.includes('~')){const free=o=>{if(o?.isBufferGeometry)o.dispose();else if(o&&typeof o==='object')Object.values(o).forEach(free)};for(const[k,made]of View.cache)if(k.endsWith(was)){View.cache.delete(k);free(made)}}},
 shapes:{},
 // The silhouette on an emote's card: the character frozen halfway through the move.
 shape(id){if(!(id in this.shapes)){const low=Geo.lo;Geo.lo=true;const J=Models.character({color:'#4b5d78',skin:Models.SKINS[0],hair:Models.HAIR[0],style:1});Geo.lo=low;this.shapes[id]=Icons.dancer(J,Rig.emotePose({emote:id,et:EMOTES[id].pose}),'#f6f4ee')}return this.shapes[id]},
 thumbs:{},
 thumbKey:id=>id+(OUTFITS[id].color?'':SAVE.skin),
 thumb(id){const key=this.thumbKey(id);if(!(key in this.thumbs)){const o=OUTFITS[id],low=Geo.lo;Geo.lo=false;const J=Models.character({color:o.color||'#'+SAVE.skin.toString(16).padStart(6,'0'),skin:Models.SKINS[0],hair:Models.HAIR[0],style:0,outfit:id});Geo.lo=low;this.thumbs[key]=Icons.bust(J)}return this.thumbs[key]},
 // The pickaxe someone is holding. Yours is the one you are trying on in the Locker, outside a match.
 trying:null,
 tool(a){const id=a===G.me&&((!App.running&&this.trying)||SAVE.pickaxe);return PICKAXES[id]?id:'pickaxe'}};
// ---- emoting in a match ----
const Emotes={
 toggle(){const box=$('emotes');if(!box.hidden){box.hidden=true;return}const me=G&&G.me;if(!App.running||!me.alive||me.st||G.car||App.paused())return;
  box.replaceChildren(...Object.keys(EMOTES).filter(id=>Shop.owns('emote',id)).map((id,i)=>{const b=UI.el('button'),img=UI.el('img');img.src=Shop.shape(id);img.alt='';b.append(img,UI.el('span',(PC.on&&i<9?i+1+'  ':'')+EMOTES[id].n));b.dataset.id=id;b.onpointerdown=e=>{e.preventDefault();this.play(id)};return b}));box.hidden=false},
 play(id){$('emotes').hidden=true;const me=G.me;if(!me.alive||me.st||G.car)return;G.piece=null;G.aim=false;App.fire=false;me.emote={id,t:0,face:G.yaw+Math.PI}},
 // number keys pick while the list is open
 key(k){const box=$('emotes');if(box.hidden)return false;const b=box.children[+k-1];if(!b)return false;this.play(b.dataset.id);return true},
 stop(){$('emotes').hidden=true;if(G&&G.me)G.me.emote=null}};
// ---- what changed, newest first ----
// Only what players notice, newest first. Small fixes do not get a line.
const UPDATES=[
 [111,'Guns: tracers, flash and sound',['Tracers fly from the muzzle to where the shot lands','A new muzzle flash, bigger on shotguns and snipers, different on every shot','Fuller gunshots: a sharper crack, more punch and an echo off the land. Silenced guns stay quiet']],
 [110,'Deathrun: real fire',['The geysers are walls of flickering flame with flying embers','The lava moves: dark crust with glowing cracks','Platforms have lit edges and a keel underneath, and each checkpoint has lamp posts']],
 [109,'Golden Rally: walls, jumps and night',['Two stretches of switchbacks, too sharp to steer: ride the banked walls round them','Two ravines to jump, with a river at the bottom','The day turns as you drive: golden hour, sunset, blue hour, night with headlights, dawn and midday. Or pick one in Settings']],
 [108,'Looser clothes, better hands',['Jacket hems, sleeves, trouser legs, packs, pouches, hood strings and locks now swing as you move','New resting hands and fists in the lobby and emotes, and a closer hold on short guns','Sharper jaws and noses','The Deagle sits straight, and the crosshair hides while you aim in first person']],
 [107,'A new island',['A whole new map: snow in the north, jungle in the west, dry savanna in the east and a desert with red rocks in the south','A volcano in the far corner. You can climb to the top, but the lava burns','Every town has a new place, joined by new roads and bridges','Dobra Voda is now a village in the hills, with red roofs, a church and a plum orchard. Vesna is still there']],
 [106,'New rally cars',['Golden Rally has three new cars: wide arches, big double wings, bonnet vents, gravel wheels and full racing colours','The police drive a new car too','A clearer view from the driver\'s seat']],
 [105,'Rebuilt guns',['Eleven guns have new models with truer proportions: both pistols, Desert Eagle, AK, M4, UMP, Uzi, FAL, both bolt-action snipers and the RPG','Brushed steel, matte polymer and real wood grain on every gun, and no more bright stripes','The M4 has a round red dot sight and a charging handle that moves when you reload']],
 [104,'Skill gunplay',['Your first shot lands where you aim when you stand still. Running, jumping and long sprays open it up, and stopping settles it quickly','The crosshair is now exactly as wide as your shots and climbs with the spray','Heavy rounds drive part of a hit past a shield','Bomb Defusal: rifles and snipers shoot through wooden crates','Mountains stand in ranges and Summit Station is gone']],
 [103,'Cars, rough country and the red storm',['Hatchbacks, saloons and SUVs are parked along the roads in Battle Royale and Zero Build: up to 60 km/h over hills and off crests. Run rivals down, and watch your fuel. Fuel pumps fill you up','Cars take damage and explode, and water floods the engine','The open country between towns is humps and hollows now','Matches have 60 players','The storm is red: your screen turns red inside it, and the sun reddens over the island','A second, round red storm circles inside the safe zone, a little faster than you can sprint. Step aside or drive away']],
 [102,'Golden Rally',['A new mode under Fun: an endless snowy rally, picked in the mode list like the others','You drive as your own character through snowy woods, a rocky pass and a highway with police, and jump over a train','Every kilometre pays coins, with more for being first and for escaping the police']],
 [101,'Exploration mode',['A new mode under Fun: the island with no towns, roads or anything built','No rivals, no storm, no clock, and nothing in your hands','Thicker woods, with footpaths from wood to wood and to the foot of the mountains']],
 [100,'A new world to look at',['A living sky: scattered clouds and deep blue at the start, growing towers in the middle, and a thunderstorm by the last circle','A real sun with a big glare. Some matches are played in golden hour','Tall forests with oaks, birches, pines and young trees, trails through the woods, 17 new mountains with a way up each, ferns, mushrooms, fallen leaves and pebbles','Ground with real bumps, low haze, light through leaves, mist on the peaks, falling leaves, fireflies, dust under your feet','New water with waves and foam, and mirror reflections on the High preset','What you cannot see is no longer drawn, so most places run lighter than before']],
 [99,'Deathrun: 12 new obstacles',['New: spinning bars, wrecking balls, laser gates, laser sweeps, crushers, treadmills, the cannon, black ice, a Ferris wheel, winding stairs, memory tiles and lava geysers','Five zones with their own colours and light: Steelworks, Frost Vault, Toxic Works, Neon Deck and Gold Hall','All courses are new, so your old best times were set on the old ones']],
 [98,'Kozak and Nokhcho',['Kozak: a Cossack in Ukrainian dress, with an embroidered vyshyvanka, wide sharovary, a red sash and the oseledets lock','Nokhcho: a Chechen in traditional dress, with a long chokha, silver gazyrs, a beshmet, a kinzhal and a tall papakha','Both are in the shop, with other colours under More styles']],
 [97,'Lezginka and emote music',['Mountain Dance is now Lezginka, with a new dance: gliding toe steps, sharp arm changes, the eagle, two turns, a knee drop and a rise onto the toes','Lezginka music with garmon, drum and claps','New emote: Gopak, with squat kicks, a turn and split jumps to a fast accordion tune','Every emote has its own music, and you can hear the dancers near you']],
 [96,'Get in the plane',['Walk up the ramp and you are really inside: look around, meet the others and pull the red lever to take off','Everyone sits on the benches, and you can talk to all of them. They really land where they say','A new lobby song','Guns on the ground are Common, Uncommon or Rare, never better','Your head and the end of the plane\'s tail are back']],
 [95,'Comfort, accounts and bigger apartments',['Feet now land and push off properly in every direction instead of sliding, and characters do more while they stand around','Make an account with a username and password: the same progress on every device, and each device signs in by itself','The game finds out by itself what you play on and which keyboard you have (QWERTY, ЙЦУКЕН, AZERTY, QWERTZ and more)','Buttons and menus fit the size of your screen, and on a phone you can move and resize the whole HUD','Pictures show how much wood, brick and metal you have','A new Comfort page in Settings','Apartments are bigger, with real rooms, and every staircase is new','Camps, ruins, lookouts, wells, wrecks and more all over the island','Guns lying on the ground are never better than Rare; the rest comes from chests','Up to nine colours for every part of a skin, and you can take off backpacks, vests, pads and more','Sounds no longer cut off in big fights, after long explosions or when you come back to the game']],
 [94,'Hands that really hold the gun',['Every finger now closes on the gun it holds, with its own grip for each of the 18 guns','The new hands are in low graphics too, and on every other player','No more square bands at the wrists in low graphics','The machine gun\'s ammo box moved forward, off the trigger']],
 [93,'Every gun remade, and better clothes',['All 18 guns are new models made in Blender, the RPG and its rocket too. The pump shotgun, double barrel, SVD and FAL follow real ones','Clothes crease at the elbows, knees, waist and boots, and straps and collars curve round the body','Breastplates, vests, badges and the astronaut\'s control panel were built inside out and never showed. Now they do','A stronger jaw on every face']],
 [92,'New hands, made in Blender',['Your hands are sculpted from scratch: real knuckles, thumbs and folds, fitted to the grip of every gun and pickaxe','Sleeves taper to the wrist and crease like cloth','Pickaxes have a hewn wooden haft with grain, and guns and pickaxes have soft shadows where their parts meet']],
 [91,'Bodies with weight, controllers, quick buy',['The upper body moves at last: chest, shoulders, head and gun answer every start, stop, turn, jump and landing. Walking, jogging and sprinting each have their own bearing','The scope zoom is a dial on the rim. No more buttons over your target','Controller support, with buttons you can change in Settings','Bomb Defusal: Quick buy, saved loadouts and rebuy, with the full price shown first','Short tutorials for Bomb Defusal, Deathrun and Creative','Settings can be searched, and there is a Reduced motion switch','The game remembers whether you play on PC or mobile and tells you when progress is saved']],
 [90,'Bomb Defusal: first person, heavier guns',['Bomb Defusal is played in first person only, and after you fall you watch through a teammate\'s eyes','Everyone runs faster. Every gun but a pistol weighs you down, long ones most; pistols and the knife are quickest','The knife sits properly in the hand']],
 [89,'Bomb Defusal skins and a new knife',['Six new skins in the shop: Rifleman, Point Man and Field Medic, and the Militia Fighter, Scout and Veteran. Each has its own styles','The combat knife has its own animation: two cuts that take turns, and a proper grip','The loose end of a scarf now sways as you run, jump and turn','The newest skins come first in the shop']],
 [88,'Watch the trailer',['A new button in the lobby plays the trailer: how Claudenite was made, its modes, skins and guns']],
 [87,'Bomb Defusal: maps, grenades, kevlar',['Three new maps: Belmare, Frostholm and Kestrel Yard. Saltgate is rebuilt','Smoke grenades, flashbangs and firebombs. Bullets punch holes in smoke','Damage depends on the body part and drops with distance','Kevlar and a helmet instead of shields. Only snipers can aim','Each side has its own guns. No grenade launcher','No sprinting and a slower run. The double barrel hits hardest up close, and is weaker at everything else','New: the SSG 08 for $1700, and the AWP for both sides. It replaces the lever carbine and the heavy sniper','Rifles, SMGs and shotguns do less damage. The M4A1-S costs $2900','Only the AKM, snipers and close shotguns kill with one head shot through a helmet. SMGs need four','The SSG 08 now turns up in Battle Royale too. The Ghost Deagle is gone','The light machine gun joins Battle Royale and Bomb Defusal ($3500), with its own model','Bomb Defusal: bodies fall with real physics and are gone after 5 seconds, and guns drop to the ground where their owner fell','Bomb Defusal: you carry one main gun, one pistol and 3 kinds of grenade. Pick up another gun to swap','Bomb Defusal has its own HUD: team badges, health and kevlar, a kill feed with weapons, and a round result','The Military now starts with the USP-S: silenced, 10 bullets and better far away']],
 [86,'Inspect your weapon',['Bomb Defusal: press K, or the new button on a phone, to look over your gun or knife from both sides','Shooting, aiming, reloading or switching stops it at once. You can change the key in Settings']],
 [85,'Play together',['Joining a party with a code works on more networks: if two devices cannot connect directly, the game now goes through a relay','The host can leave the game for a moment to send the code without the party falling apart','New Notifications tab under Account: accept or decline friend requests, and join friends who are hosting','Outside Claude, add friends by name and number. A request waits until your friend opens the game','New pickaxe swing: both hands sit right on the handle, and the hit lands when the pickaxe does']],
 [84,'Skin styles',['Own a skin? Press More styles in the Locker to change its colours: jacket, scarf, trousers, goggles and more','Some skins can also change their jacket cut or take a piece off','Styles come free with the skin and never change how you play']],
 [83,'Pick your kind of game',['The mode menu now has sections: Battle, Fun and Creative','Zero Build is a switch on Battle Royale, right next to Bomb Defusal','Bomb Defusal: a proper fireball when the bomb goes off, pictures for armour and the defuse kit, and players look down while they plant or defuse','New pictures for Battle Royale, Bomb Defusal, Deathrun and Creative','No more hole in the top of helmets, caps and headscarves, hair stays under caps, and soldiers have a full face']],
 [82,'Proper scarves',['Dune Walker has a real folded scarf and a sharp stare instead of goggles','The Separatists in Bomb Defusal now dress like him, one of them in sunglasses','Scarves on the other skins got the same new cloth']],
 [81,'Bomb Defusal',['New mode: 6 against 6, Military against Separatists, first to 7 rounds','Plant the bomb at A or B, or defuse it before it blows. Sides swap after round 6','Earn money from kills and rounds, and buy your guns, armour and defuse kit','A new desert town map with two bomb sites','Six new uniforms and a combat knife for this mode']],
 [80,'Your own body',['First person is now your real character: look down and you see your own chest, clothes, arms and legs','Your shoulders, elbows and wrists follow the gun, and your body leans, turns and lands with you','The gun climbs with its bullets when you spray, like in CS:GO','Long guns tuck in when you stand against a wall','New builds shoot up board by board']],
 [79,'The polish update',['Recoil now works like CS:GO: every automatic gun has its own spray pattern to learn, and your aim itself is never moved','Shots go wide while you walk, run or jump. Stand still, crouch or counter-strafe to hit','Firing makes you stop sprinting, so running shots no longer go straight to the crosshair','Movement is the same at every frame rate, with sharper stops and air strafing. Creative has an air control setting','New hands with real knuckles, joints and tapered fingers, on every gun and tool','Every pickaxe is rebuilt as one smooth, solid tool','Goggles, brows, hoods, scarves and helmet stripes no longer look hollow','A proper buggy, and smoother boats, wheels, benches and lamps']],
 [78,'New weapon handling',['Every gun has its own recoil, weight and grip in first person','Guns sway, lag and settle smoothly as you turn, run, jump and land','Hands move smoothly to the magazine and the bolt']],
 [77,'Arms and loadouts',['First person arms keep a natural bend at the elbow, also through pickaxe swings','Creative: pick the weapons you start with under Weapon loadout','The Kalash is now called the AKM']],
 [76,'Recoil, viewmodel and swings',['Guns now kick the camera up while you fire and settle back when you stop','New viewmodel settings under Video: move your gun and change its field of view','The pickaxe swing uses the hips, knees, chest and shoulders','The RPG can no longer be aimed in first person']],
 [75,'Bigger world and new gear',['Doors open when you get close, close behind you, stop bullets and can break; bots walk through them','Coats, capes, plumes, ponytails and tails sway and flutter as you move, run, stop and turn','Grass no longer grows inside buildings, and mud shows up near the water','Tiles can be edited: aim at a wall or floor and hold click, then press G to confirm','Footsteps sound different on each surface, and shots have a heavier sound and camera kick','Pickaxe swings alternate sides so every second swing mirrors the first','Cities, manors and fields have 12 to 18 percent fewer triangles, with no visible change','Pickaxes come in rarities that glow in the inventory; they change looks and sound only, never damage','Swings are smoother and copy the Fortnite feel, and every second swing mirrors the first','New dances and emotes, with the air guitar pose fixed','Gravity bombs count down 0.3 seconds with beeps that speed up, and look like mechanical ovals','The pyramid is gone, replaced by a shop building','The map is bigger, with more detailed boats and room to the south','Buildings are 20 percent bigger, with two-storey houses in the rich neighbourhood and a new industrial area','Glass windows look like glass, roads are smoothed, and furniture stays inside houses','Trees have 110 health and give paired amounts of wood, up to 500','Supply drops give lots of materials, including brick and metal, and more exotic weapons','Legendary weapons are rarer in chests, and the airdrop plane flies again']],
 [74,'New characters',['Every skin remade: new heads, hair, hoods, helmets, armour and gear, with a face of its own','Arms, legs and backs bend as one smooth surface, so no more pillows at the elbows, knees and shoulders','Skin, cloth, leather, rubber and metal each look like themselves','No more mouths: eyes and brows do the talking, and characters blink','Fewer things to draw per character than before']],
 [73,'Dressed properly',['Every character now wears real clothes: open jackets over shirts, hems, collars, cuffs and trousers over boots','Vests, straps, pouches and belts sit on top instead of being part of the body','Simpler, friendlier faces and rounded boots','Guns touched up: shaped grips, worn edges and small fittings, plus a new pickaxe']],
 [72,'Version numbers',['Updates now have version numbers like 3.3.2, and small fixes no longer count as new updates']],
 [71,'Copy and paste',['Copying and pasting friend codes, party codes and account codes works again','A Paste button beside the friend code box']],
 [70,'Get a grip',['Every player and bot now really grips their gun, near and far','The front hand closes its thumb over the gun','Rivals stay detailed when you look through a scope']],
 [69,'Walnut and leather',['The lever carbine is remade: a real scope, walnut stock, leather sling and spare rounds']],
 [68,'Lever and lens',['New gun: the lever carbine, strong single shots at range','Scope zoom from 1.5x to 5x: mouse wheel on PC, + and − on a phone, or in settings','PC: F takes out the pickaxe and cancels building']],
 [67,'Double barrel fixed',['The double barrel shoots a tighter blast that stays strong a few metres further','The assault rifle is now called KALASH']],
 [66,'Fresh ground',['Leaderboards: wins, eliminations, level, KOs a match and Deathrun times','Bots fight, push and ramp instead of boxing themselves in','Three pickaxe swings break a build, ramps are thin boards, and every piece has three edits','First person: your arms belong to your body and hold the gun','New grass, ground and light, a green Creative island, 2 skins and 4 emotes']],
 [65,'One name, one player',['Usernames are unique now: nobody else can take yours','If two players already share a name, the one who had it first keeps it']],
 [64,'Find your friends',['Search players by name in Account, Friends, even when they are not playing','Tap Add to send a request. They see it the next time they open the game']],
 [63,'Duos and trios',['Pick Solo, Duo, Trio or Squad for Battle Royale and Zero Build','Enemies come in teams of the same size: they land together and help each other','Your team shares one place, and it wins if anyone is left standing']],
 [62,'Good hands',['Hands and arms redrawn: real knuckles, thumbs along the gun, elbows that bend','Friend requests now show up for both of you, and stay until you answer','You can find a friend by name and number while you both have the game open','The minimap shows the island again']],
 [61,'Momentum',['Movement inspired by the classic Source shooters: build up speed and keep it','Jump the moment you land to keep your speed. Strafe and turn in the air to gain more','Surf down slopes too steep to climb, and jump out of slides','Ziplines run from hilltops down to towns. White lines on the map show where','Your character leans into turns, brakes with a heel and lands with weight']],
 [60,'Room for your thumbs',['Far fewer buttons on phones: tap the hammer to build, and the bag sits next to your items','Emotes and the camera are behind the three dots. Pinch the minimap to zoom it','Want them all back? Settings, Touch, turn off Tidy buttons']],
 [59,'Things have weight',['Loot jumps out of chests and rolls. Ammo, wood and healing items come to you','Break the bottom of a build and everything it held up breaks too','Too steep to climb now: anything over 45 degrees','Mark places for your team, drag to swap items, hold to drop','New players get short tips in their first match']],
 [58,'Race your friends',['Host a party and race up to three friends through Deathrun, live','Join with a party code, or from your friends list','The host’s device is the server, so let the friend with the best device host']],
 [57,'Devlog',['See what changed in the code of every update, next to What’s new']],
 [56,'Accounts and friends',['Tap your name in the lobby for your profile, stats and badges','Add friends with a friend code and compare stats','Up to five accounts, each with its own progress']],
 [55,'Smarter bots',['Bots flank, box up, climb stairs and break your walls','Choose how good they are in Settings, under Game','Build a full box around yourself, with ramps, floors and roofs']],
 [54,'Smoother game',['Runs much lighter on phones and old computers, with the same graphics']],
 [49,'Item catalogue',['Browse every item in the game and try them in Creative']],
 [47,'Better guns and hands',['New shoulder aiming, reloads and pickaxe swings']],
 [44,'Six new guns',['Deagle, Uzi, FAL, double barrel, SVD and a grenade launcher','Damage now fades with distance']],
 [43,'Supply drops',['A plane drops a crate with two Mythic guns found nowhere else']],
 [37,'Filling stations',['New stops beside the roads, with fuel pumps that explode','The storm closes in faster']],
 [35,'Operators',['Every outfit redrawn, seven new ones in the shop, and new gun sounds']],
 [32,'New lobby',['Quests, levels, a daily shop and AI teammates']],
 [30,'Spawn Island',['Warm up before the match, then fly in on a giant transport plane','Matches now have 40 players']],
 [26,'Deathrun',['Parkour over lava with 10 to 100 levels and your best times']],
 [25,'New storm',['A new storm wall, and a ring that shows the next safe zone']],
 [23,'Vesna the trader',['Spend your eliminations on guns in Dobra Voda']],
 [20,'Item shop',['Outfits and emotes to buy with coins you earn in matches']],
 [12,'The big island',['A much larger map with towns, rivers and mountains']]];
// Versions read big.regular.small. The number in the list above is only an order; anything not named here is a regular update.
const Version={BIG:[12,58,66,95,100],SMALL:[67,71,72,88],of:{},
 size(v){return this.BIG.includes(v)?'big':this.SMALL.includes(v)?'small':'regular'},
 // The newest one worth telling people about: small fixes never light up the bell.
 get news(){return UPDATES.find(u=>this.size(u[0])!=='small')},get now(){return this.of[Math.max(...Object.keys(this.of))]}};
{let a=0,b=0,c=0;for(const[v]of UPDATES.slice().reverse()){const k=Version.size(v);if(k==='big'){a++;b=c=0}else if(k==='small')c++;else{b++;c=0}Version.of[v]=a+'.'+b+'.'+c}}
