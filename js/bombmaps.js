'use strict';
// The Bomb Defusal maps and what builds them. A map is a letter plan (one letter is 4.5 m), a few heights, three floors and a style of house.
// '#' house   '.' ',' ':' the floors   '=' roofed passage   A B sites   M S spawns   '~' sea   every other letter is cover or a landmark (Bomb.PROPS).
Object.assign(Bomb,{
 C:4.5,
 MAPS:{
  saltgate:{n:'Saltgate',about:'A walled desert town',X:240,Z:120,time:['#cfdfe8','#ffe9bd',1.2,.55,44,48,'#4a86c8'],
   plan:['##########################','########MMMMMMMM##########','#####..,MMMMMMMM,...######','#####.t,,,,,,,,,,...######','#####..####..####,,,######','#####..####..####.,,######','#.....o.###..###...,,....#','#.BBmB...........AAAm,,c.#','#.BBBBj.###..###.AAAA,,..#','#.mBBB..###..###.mAAA,,c.#','#c......###.c###....c,,..#','##.#####....########.,,###','##=####......#######.,,###','##..###..c...#######.,,###','###..##......####...v,,###','###..........####..c.,,###','###..##..###.....,,,,,,###','####=...####..,,,,,....###','#####......SSSSSS,...#####','#####.j....SSSSSS..t.#####','######...SSSSSSSSS..######','##########################'],
   // [column, row, column, row, metres up, metres of slope]
   hills:[[16,6,21,9,1.5,7],[21,11,23,16,-1.4,9],[1,6,6,10,.9,6]],
   ground:['#a5885a',0,1,0,0],pave:[['slab','#c9ad7c'],['asphalt','#6d675f'],['paver','#b89a72']],floor:{'.':1,',':2,A:1,B:1,M:3,S:3,'=':3},walk:3,kerb:['#b8463a','#e6dcc6'],drift:.42,tread:['sand','stone','road','stone'],
   style:{walls:['#ded0b4','#d8bf92','#cfc3ac','sandstone','#e3d9c4','#c9a878'],band:['#5c8a7c',0,'#b9835a',0,'#7d9c94'],h:[5.6,3.4],max:[4,4],base:'#a8977b',edge:'#e2d5bb',shut:['#4f8a7a','#7a4a34','#3f6f86'],door:['#7a4f34','#4f8a8b','#8a5f3c'],awn:['sign','teal','hay'],arch:0,roof:'flat',ac:.5,peel:.6,sand:.45,merlon:.35},
   tint:['#c9b48c','#5f5138'],names:[[4,8,'B site'],[18.5,8,'A site'],[22,12,'Long'],[21,15,'Pit'],[8,8,'B doors'],[13,8,'Mid'],[9,11,'Kasbah'],[3,14,'Tunnels'],[14.5,16,'Market'],[5,3,'Back alley'],[11,2,'Military spawn'],[13,18,'Separatist spawn'],[16.5,4,'Short']],
   extra(){this.tower('minaret',14.4,8.6);for(const[c,r]of[[-3,5],[28,8],[28,17],[-4,15],[8,-3],[19,-4],[10,25]])this.palm(c,r);this.tower('mast',-5,1);this.tower('dish',25,2.5)},
   vista:(x,z,d)=>smooth((d-40)/120)*(16+noise(x/60,z/60)*12)+smooth(d/20)*noise(x/18,z/18)*1.2},
  belmare:{n:'Belmare',about:'A hill town above the sea',X:-200,Z:-290,time:['#d6e4ee','#ffe2ae',1.2,.56,52,40,'#3f7fcb'],
   plan:['###########################','####t...######......#######','##..BBBm.####..p...MMMM.###','##.BBBBB.......#..,MMMM,###','##.mBBBBc.==..,##.,MMMM,###','##..BBB...####,####.,,,,.##','###......#####,#####.##,,##','####,,p..#####,.####.##,,##','#####,,..######,,###.##,,##','#####,,.######....c..##,,##','####,,,.######.f.,.####,,##','####,,########...,,,,,,,,.#','###.,,.#####.....###.AAAm.#','###.,####.##.#######.AAAAt#','###.,####,##.####.,.cAAAA.#','###,,,,,,,#..####.,..mAAA.#','####.c....,,,,===,,.......#','#####..##..##..######..,c##','#t....###..###.######.,,###','#SSSS..,,,,###,,==,,,,,.###','#SSSSS,.t.#..,,,#####...###','#SSSSSS....########.....###','###########################'],
   hills:[[2,1,9,6,2.6,20],[19,1,25,8,1.6,14],[20,11,25,16,1.2,9],[11,9,17,11,-.8,8]],
   ground:['#6f8c45',1,0,0,0],pave:[['cobble','#b3a48d'],['paver','#a88b72'],['slab','#c2b49b']],floor:{'.':1,',':1,A:3,B:3,M:2,S:2,'=':2},walk:0,drift:.16,tread:['grass','stone','stone','stone'],
   style:{walls:['#d99a5b','#c9654a','#e0c391','#dcd0b6','#cf8a55','#e6d3a8'],h:[5.8,3.2],max:[3,3],base:'#94897a',edge:'#d9ccb2',shut:['#4f7d56','#7a4a34','#54758a'],door:['#7a4f34','#a6402f','#4f6d56'],awn:['sign','#4f8a5c'],arch:1,roof:'gable',flowers:.75,peel:.6,pipes:.3,vine:.3},
   tint:['#cdbd9c','#6d4a36'],names:[[5.5,3,'B site'],[22,13.5,'A site'],[5,10,'Banana'],[14.5,10.5,'Fountain'],[14,6,'Arch lane'],[9,16,'Mid'],[15.5,16,'Underpass'],[23.5,8,'Library'],[21,2.5,'Military spawn'],[3,20,'Separatist spawn'],[16.5,19,'Cellars'],[22,18,'Terrace'],[13,3,'Chapel'],[18.5,8,'Balcony']],
   extra(){this.tower('bell',11.5,1);this.tower('bell',-8,13,.8);for(const[c,r]of[[-2,4],[-3,11],[28.5,4],[29,10],[29,19],[9,-3],[20,-3],[12,26],[-3,19]])this.cypress(c,r)},
   vista:(x,z,d)=>x<-240?mix(0,-11,smooth((-240-x)/40)):smooth((d-25)/110)*(20+noise(x/50,z/50)*14)},
  frostholm:{n:'Frostholm',about:'A castle in the snow',X:-200,Z:180,time:['#e2bccb','#ffc7a2',1.02,.66,-52,30,'#6b66b4'],
   plan:['##########################','########MMMMMM############','####....MMMMMM......######','###..t..MMMMMM..p....#####','###..##..,,,,..####...####','##...#####,,####t##...####','##.BBBmB##==####...,..####','##.BBBBB.c,,.##..AAAAm..##','##.mBBBB..,,.==..AAAAA.c##','##..BBB.##,,,##..AAAAA..##','###....###,f,,##.AmAAA.t##','####==######,,##....,...##','####..######,,######==####','###...##,,,,,.######,,####','###..c##..#####.t###,,####','###....==..####.==..,.####','####..####..##..###...####','####..###..,.....##c..####','###...,,,,,,,########.####','###.t..SSSSSS,,###########','####...SSSSSS..###########','#######SSSSSS..###########','##########################'],
   hills:[[16,6,23,11,2.8,15],[2,14,6,20,-.6,10],[7,1,14,4,1.2,12]],
   ground:['#dfe8f2',0,0,1,0],pave:[['cobble','#8e8f9c'],['slab','#a3a0ab'],['plank','#7d6250']],floor:{'.':1,',':2,A:2,B:2,M:2,S:1,'=':2},walk:0,drift:.62,tread:['snow','stone','stone','wood'],
   style:{walls:['#a58478','#9b8f8d','stone','#b39a86','#8f7a78'],h:[6,3.6],max:[4,3],base:'#6f7078',edge:'#c4b6ae',shut:['#7a3b34','#4a5a78','#5b4636'],door:['#5e4030','#6b3a30'],awn:['cobalt'],arch:2,roof:'gable',timber:.45,banner:.22,snow:true,merlon:.4,peel:.25},
   tint:['#cfd6e2','#59505c'],names:[[5,7.5,'B site'],[19,8,'A site'],[10.5,8,'Courtyard'],[5,14,'Mill lane'],[11,13,'Cellar'],[20,14,'Ramp'],[18.5,11,'Terrace'],[7,3,'Stables'],[19,3,'Rampart'],[11,2,'Military spawn'],[10,20,'Separatist spawn'],[14,17,'Gate'],[14.5,8,'Archway'],[14.5,14.5,'Woodshed']],
   extra(){this.tower('keep',26,4);this.tower('turret',16.5,4.8);this.tower('turret',24.6,12.4);this.tower('turret',.6,5.4)},
   vista:(x,z,d)=>smooth((d-14)/90)*(34+noise(x/42,z/42)*26)},
  kestrel:{n:'Kestrel Yard',about:'Rails, containers and a grey sea',X:41,Z:-310,time:['#a9b8c6','#ffe0b4',.98,.64,50,30,'#56708f'],sea:true,
   plan:['~~##########################','~~############MMMMMM########','~~####........MMMMMM....####','~~#....,###...MMMMMM.....###','~~...c.,###...,,,..####...##','~~.....,###.##,,########..##','~~.mBBB,,...##,,##k........#','~~.BBBB..#..==,,##.wwww....#','~~.BBBm..#.x##,,##.........#','~~.BBBB.c#.x##,,==..AAAmA..#','~~.......##.##,,##..AAAAA.c#','~~..xx.####..,,,##..AAAAA..#','~~.....###...,,,.##.mAAAA..#','~~...x.###.#####.##........#','~~...x.###.#####.##..wwww..#','~~.....###.xx....##........#','~~~###==##.......####...####','~~~###..####..c..####..#####','~~~##...####......==...#####','~~~##...,,SSSSSS,,##########','~~~###..,,SSSSSS,,##########','~~~#######SSSSSS############','~~~#########################'],
   hills:[[18,6,26,15,1.3,8],[13,0,24,4,1.6,12]],
   ground:['#75804f',1,0,0,0],pave:[['panel','#a3a29c'],['asphalt','#5a5d62'],['gravel','#837a6d']],floor:{'.':1,',':2,A:3,B:1,M:1,S:2,'=':1,w:3},walk:1,kerb:['#d9a93a','#33363b'],drift:.14,tread:['stone','stone','road','mud'],
   style:{walls:['#8b9399','brick','#6f8794','#a79f90','#7d6a5c'],h:[6.2,3.6],max:[5,4],base:'#55585c',edge:'#5d656c',shut:['dark'],door:['cobalt','#5d656c','crimson'],awn:['metal'],arch:3,roof:'flat',works:true,pipes:.4,ac:.5,peel:.3},
   tint:['#aab0b4','#3d444b'],names:[[4.5,7.5,'B site'],[22,10.5,'A site'],[4,12.5,'Quay'],[14.5,8,'Main road'],[13.5,11.5,'Checkpoint'],[10,8,'Side door'],[21,6,'North track'],[22,14.5,'South track'],[9,3,'Office'],[23,3,'Upper yard'],[16.5,2,'Military spawn'],[12,20,'Separatist spawn'],[12.5,15.5,'Containers'],[21,18,'Tunnel'],[6,17.5,'Slipway']],
   extra(){this.tower('crane',4.4,1.4);this.tower('chimney',29.5,3);this.tower('chimney',30.2,6.5,.85);this.tower('mast',29,18);World.freighter(this.X-3,this.Z+46);this.rails()},
   vista:(x,z,d)=>smooth((d-30)/120)*(9+noise(x/50,z/50)*7)}},
 // ---- choosing one: the pick in the menu, or any but the last ----
 choose(){const ids=Object.keys(this.MAPS),id=this.MAPS[SAVE.bombMap]?SAVE.bombMap:pick(ids.filter(k=>k!==this.last));return this.next=this.last=id},
 use(id){const m=this.map=this.MAPS[id];Object.assign(this,{id,X:m.X,Z:m.Z,PLAN:m.plan,W:m.plan[0].length,H:m.plan.length});this.floors=null;return m},
 at(c,r){return{x:this.X+(c+.5)*this.C,z:this.Z+(r+.5)*this.C}},
 cell(x,z){return[clamp(Math.floor((x-this.X)/this.C),0,this.W-1),clamp(Math.floor((z-this.Z)/this.C),0,this.H-1)]},
 letter(x,z){const[c,r]=this.cell(x,z);return this.PLAN[r][c]},
 k(c,r){return this.PLAN[r]?.[c]||'#'},
 open(c,r){return'.,:=ABMS'.includes(this.k(c,r))},
 spots(l){const out=[];this.PLAN.forEach((row,r)=>{for(let c=0;c<row.length;c++)if(row[c]===l)out.push(this.at(c,r))});return out},
 place(x,z){const c=(x-this.X)/this.C-.5,r=(z-this.Z)/this.C-.5;let best='',m=1e9;for(const[a,b,n]of this.map.names){const d=Math.hypot(a-c,b-r);if(d<m){m=d;best=n}}return best},

 // ---- the lie of the land ----
 land(){const m=this.map,C=this.C,X=this.X,Z=this.Z,w=this.W*C,d=this.H*C,H=World.heights,out=(v,a,b)=>Math.max(a-v,v-b,0);
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=i*STEP-SIZE,z=j*STEP-SIZE,far=Math.hypot(out(x,X,X+w),out(z,Z,Z+d));let h=2;
   if(m.sea){const r=clamp(Math.floor((z-Z+.1)/C),0,this.H-1);if(x<X+this.PLAN[r].lastIndexOf('~')*C+C-.1){H[j*N+i]=-9;continue}}
   for(const[c0,r0,c1,r1,up,fall]of m.hills)h+=up*smooth(1-Math.hypot(out(x,X+c0*C,X+(c1+1)*C),out(z,Z+r0*C,Z+(r1+1)*C))/fall);
   H[j*N+i]=h+m.vista(x,z,far)}},

 // ---- building it ----
 generate(){const m=this.use(this.next||this.choose()),W=World,C=this.C,used=new Set(),S=m.style,big=this.big={hp:1e9};this.next=null;this.marks=[];this.painted=new Set();this.land();this.signs();
  const block=(c,r,test,mw,md)=>{let w=1,d=1;const free=(i,j)=>test(this.PLAN[j]?.[i])&&!used.has(j*99+i);while(w<mw&&free(c+w,r))w++;while(d<md&&[...Array(w).keys()].every(i=>free(c+i,r+d)))d++;for(let j=0;j<d;j++)for(let i=0;i<w;i++)used.add((r+j)*99+c+i);return[w,d]};
  this.PLAN.forEach((row,r)=>{for(let c=0;c<this.W;c++){const k=row[c],p=this.at(c,r);if(used.has(r*99+c))continue;
   if(k==='#'){const[w,d]=block(c,r,q=>q==='#',...S.max);this.house(this.X+c*C,this.Z+r*C,w*C,d*C,c,r,w,d)}
   else if(k==='='){const[w,d]=block(c,r,q=>q==='=',6,6);this.passage(c,r,w,d)}
   else if(k==='x'||k==='w'){const[w,d]=block(c,r,q=>q===k,k==='w'?4:2,k==='w'?1:2);this.PROPS[k].call(this,this.X+(c+w/2)*C,this.Z+(r+d/2)*C,w,d,c*3+r)}
   else if(k!=='~'&&!this.open(c,r))this.PROPS[k].call(this,p.x,p.z,c,r);
   if(k!=='~'&&m.sea&&(this.k(c-1,r)==='~'||this.k(c,r+1)==='~'&&r<this.H-1))this.quay(c,r)}});
  for(const l of['A','B'])this.target(l);this.streets();this.outskirts();m.extra.call(this);
  // Nobody leaves the map, not even over the roofs.
  const w=this.W*C,d=this.H*C,x=this.X+w/2,z=this.Z+d/2;for(const e of[-1,1]){W.solid(x+e*(w/2+.5),-4,z,1,60,d+2);W.solid(x,-4,z+e*(d/2+.5),w+2,60,1)}},
 y:(x,z)=>World.height(x,z),
 // How a point on a wall is turned into a box: o along the wall, out from it, up from the street.
 wallAt(px,pz,i,j){const W=World,y=this.y(px+i*.6,pz+j*.6),flat=!!j,s=i||j;return{y,flat,i,j,px,pz,
  box:(o,up,w,h,d,m,out=0)=>W.trim(px+(flat?o:s*(out+d/2)),y+up,pz+(flat?s*(out+d/2):o),flat?w:d,h,flat?d:w,m),
  put:(k,o,up,out=0,e={})=>W.put(k,px+(flat?o:s*out),pz+(flat?s*out:o),{y:y+up,ry:Math.atan2(i,j),...e}),
  mark:(n,o,up,w,h,flip)=>this.marks.push({n,x:px+(flat?o:s*.03),y:y+up,z:pz+(flat?s*.03:o),w,h,i,j,flip})}},
 house(x,z,w,d,c,r,cw,cd){const W=World,S=this.map.style,cx=x+w/2,cz=z+d/2,C=this.C,h1=(a,b)=>hash(c*13+a,r*17+b),mat=S.walls[h1(1,2)*S.walls.length|0],hs=[];
  for(let i=0;i<=cw;i++)for(let j=0;j<=cd;j++)hs.push(this.y(x+i*C,z+j*C));const lo=Math.min(...hs),hi=Math.max(...hs),h=S.h[0]+hash(c,r)*S.h[1],top=hi+h;
  W.add(cx,lo-1.2,cz,w,top-lo+1.2,d,mat,this.big);W.feet.push([x,z,w,d,this.map.tint[1]]);
  // the roof
  if(S.roof==='gable'&&h1(3,1)>(S.merlon||0)){const turn=d>w,a=turn?d:w,b=turn?w:d,rise=Math.min(3.6,b*.27);W.trim(cx,top-.35,cz,w+.24,.3,d+.24,S.edge);W.put(S.snow?'gable':'gable~:'+(h1(5,5)*3|0),cx,cz,{y:top-.06,ry:turn?Math.PI/2:0,sx:a+.9,sy:rise,sz:b+.9});if(h1(4,2)>.55)W.trim(cx+w*.22,top,cz-d*.18,.8,rise+.9,.8,'brick')}
  else{for(const e of[-1,1]){W.trim(cx,top,cz+e*(d/2-.15),w+.16,.5,.38,S.edge);W.trim(cx+e*(w/2-.15),top,cz,.38,.5,d+.16,S.edge)}W.trim(cx,top,cz,w-.5,.08,d-.5,S.snow?'#eef3f9':S.works?'#5a5f64':'#a58f6b');
   if(h1(6,1)<(S.merlon||0))for(const e of[-1,1]){for(let i=-w/2+.6;i<w/2;i+=1.5)W.trim(cx+i,top+.5,cz+e*(d/2-.15),.72,.62,.38,S.edge);for(let i=-d/2+.6;i<d/2;i+=1.5)W.trim(cx+e*(w/2-.15),top+.5,cz+i,.38,.62,.72,S.edge)}
   // what lives on a flat roof
   else if(w>4&&d>4){const q=h1(8,3),u=(k,o)=>W.put(k,cx+(h1(9,1)-.5)*(w-3.4),cz+(h1(9,2)-.5)*(d-3.4),{y:top+.08,ry:h1(9,3)*6,...o});if(q<.3)u('d-dish');else if(q<.5)u('d-aerial');else if(q<.62)u('tank~',{s:.7});else if(q<.8){W.trim(cx-w*.2,top,cz+d*.15,2,2.2,2,mat);W.trim(cx-w*.2,top+2.2,cz+d*.15,2.3,.16,2.3,S.edge)}if(h1(9,6)<(S.ac||0))W.put('d-ac',cx+w*.25,cz-d*.2,{y:top+.1,ry:3,s:1.5})}}
  // every side that faces a street, one piece of wall at a time
  const side=(i,j,px,pz)=>{const o=this.k(c+i,r+j);if(o==='#'||o==='~'||o==='=')return;this.face(this.wallAt(px,pz,i&&(i<0?-1:1)&&(px===x?-1:px===x+w?1:0),pz===z?-1:pz===z+d?1:0),hash((c+i)*7+3,(r+j)*5+i),hash(r+j+9,(c+i)*11),h,S,h1,hi,this.painted.has((c+i)+','+(r+j)+','+-i+','+-j))};
  for(let i=0;i<cw;i++){const px=x+(i+.5)*C;side(i,-1,px,z);side(i,cd,px,z+d)}for(let j=0;j<cd;j++){const pz=z+(j+.5)*C;side(-1,j,x,pz);side(cw,j,x+w,pz)}},
 // One window on wall w: o along it, v up it.
 pane(w,S,c,o,v,n=1.2,t=1.4,flowers){const B=w.box,E=S.edge;B(o,v,n,t,.05,'#34424e');B(o,v+.05,.06,t-.1,.08,E);B(o,v+t*.55,n,.06,.08,E);B(o,v-.12,n+.34,.12,.2,E);B(o,v+t,n+.24,.14,.14,E);
  if(S.works){for(const e of[-.25,.25])B(o+e*n,v,.05,t,.07,E);return}if(c)for(const e of[-1,1]){B(o+e*(n/2+.3),v-.02,.5,t+.04,.07,c);for(let i=1;i<5;i++)B(o+e*(n/2+.3),v+i*t/5,.4,.035,.1,c)}
  if(flowers){B(o,v-.32,n+.1,.24,.3,'#8a5136');w.put('d-flowers',o,v-.12,.17,{sx:n})}if(S.snow)B(o,v,n+.3,.09,.22,'snow')},
 // One 4.5 m piece of street front. k and q are its dice; sign: there is paint on it, so nothing else goes there.
 face(w,k,q,h,S,own,hi,sign){const C=this.C,B=w.box,choose=l=>l[q*97%1*l.length|0],band=S.band&&S.band[own(2,7)*S.band.length|0],up2=h+hi-w.y>6.6,E=S.edge,shut=S.shut[own(3,9)*S.shut.length|0],window=(o,v,n,t)=>this.pane(w,S,shut,o,v,n,t,hash(o*9+v*31|0,q*999|0)<(S.flowers||0));let door=false;
  B(0,-.6,C,1.05,.1,S.base);if(band){B(0,.45,C,1.05,.035,band);B(0,1.5,C,.07,.06,E)}
  if(S.timber&&own(7,7)<S.timber){for(const o of[-2.2,0,2.2])B(o,2.9,.2,h-3,.07,'#4c3527');for(const v of[2.8,4.4])B(0,v,C,.2,.08,'#4c3527')}
  else if(up2)B(0,3.72,C,.14,.09,E);
  if(sign){}
  else if(k<.36){window(0,1.15);if(q<.3&&!S.snow)w.put('d-awning:'+(own(1,8)*3|0),0,2.75,0,{sx:2.1});if(S.ac&&q>.62)w.put('d-ac',1.55,2.7,.02);if(S.banner&&q<S.banner*2)w.put('d-banner:'+(q*20%2|0),1.75,3.1,.12)}
  else if(k<.56){door=true;const c=choose(S.door),n=S.works?2:1.35;B(0,0,n,2.3,.07,c);for(const e of[-1,1])B(e*(n/2+.12),0,.24,2.4,.16,E);if(S.works)B(0,2.4,n+.5,.2,.2,E);else{for(const v of[.25,1.25])for(const e of[-.3,.3])B(e,v,.44,.8,.1,c);w.put('d-fan',0,2.3,.02,{s:n+.46});B(n*.4,1.05,.08,.16,.14,'hay')}B(0,-.02,n+.7,.14,.55,S.base);if(q>.5)w.put('d-lantern',n/2+.55,2.35,.02);if(q<.4&&!S.works)w.mark('peel',q<.2?1.65:-1.65,1.5,1.1,1.1)}
  else if(k<.72){door=true;if(S.works){B(0,0,3.2,3,.09,q<.5?'metal':'#4b5a66');for(const e of[-1,1])B(e*1.72,0,.26,3.1,.2,'hay');B(0,3,3.7,.3,.26,'dark');w.mark('hazard',0,.35,3.2,.5)}
   else{B(0,.55,2.7,1.95,.06,'#34424e');B(0,0,2.9,.6,.16,choose(S.door));for(const o of[-.9,0,.9])B(o,.6,.07,1.9,.12,E);B(0,2.5,3,.5,.14,choose(S.shut));w.put('d-awning:'+(own(1,8)*3|0),0,2.95,0,{sx:3.2,sz:1.3});w.put('d-sign:'+(q*17%3|0),2,2.75,.02)}}
  else if(k<.84){w.mark(q<.5?'poster':'poster2',-.9,1.7,1.1,1.5);if(!S.works)window(1.1,1.2,.9,1.2);else w.mark('stain',1.2,2.6,1.6,2.4)}
  else{if(own(4,4)<(S.peel||0))w.mark('peel',.5,q>.5?1.6:2.3,2.6,1.9);else w.mark(S.works?'stain':'crack',.2,2.2,2.2,2.4);if(S.works)w.put('d-bin',-.8,0,.55);else{w.put('d-pot:'+(q*3|0),-1.5,0,.45);if(q>.4)w.put('d-pot:'+(q*5%3|0),-.8,0,.5,{s:.75})}}
  if(up2&&q<.8)for(const o of k>.5?[-1.1,1.1]:[0])window(o,4.5,1,1.3);
  if(S.pipes&&q<S.pipes)w.put('d-pipe',-2.05,0,.12,{sy:(h+hi-w.y)/6});
  if(S.vine&&!sign&&(k>.84||k<.36&&q>1-S.vine))w.put('d-vine',k>.84?1.2:-1.7,0,.03,{sy:.9+q*.5});
  // what the wind left at the foot of the wall
  if((S.snow||S.sand&&q<S.sand)&&!door)w.put('drift:'+(S.snow?0:1),(q-.5)*.6,-.02,.08,{sx:S.snow?C:2.4+q*2,s:S.snow?1:.8})},
 // A way through a building: beams overhead, an arch at each end, the upper floor on top.
 passage(c,r,w,d){const W=World,C=this.C,S=this.map.style,x=this.X+(c+w/2)*C,z=this.Z+(r+d/2)*C,L=w*C,D=d*C,y=Math.max(this.y(x-L/2,z),this.y(x+L/2,z),this.y(x,z-D/2),this.y(x,z+D/2)),along=this.open(c-1,r)||this.open(c+w,r),ceil=3.35,h=S.h[0]+hash(c,r)*S.h[1]*.6,mat=S.walls[hash(c+1,r)*S.walls.length|0];
  W.add(x,y+ceil,z,L,h-ceil,D,mat,this.big);W.trim(x,y+ceil-.02,z,L-.02,.04,D-.02,S.works?'dark':'plank');W.trim(x,y+h,z,L+.1,.4,D+.1,S.edge);W.feet.push([x-L/2,z-D/2,L,D,this.map.tint[1]]);
  for(let o=.7;o<(along?L:D);o+=1.25)W.trim(along?x-L/2+o:x,y+ceil-.24,along?z:z-D/2+o,along?.2:L,.24,along?D:.2,S.works?'#5d656c':'bark');
  for(const e of[-1,1]){W.put('arch:'+S.arch,along?x+e*(L/2-.22):x,along?z:z+e*(D/2-.22),{y,ry:along?0:Math.PI/2,sx:.5,sy:ceil+.02,sz:along?D:L});if(h>5.4){const f=this.wallAt(along?x+e*L/2:x,along?z:z+e*D/2,along?e:0,along?0:e);this.pane(f,S,S.shut[0],0,4.2+y-f.y,1.1,1.2)}}
  W.put('d-lantern',along?x:x-L/2+.05,along?z-D/2+.05:z,{y:y+2.3,ry:along?0:Math.PI/2})},
 // ---- a bomb site: a worn border and the letter in spray paint ----
 target(l){const s=this.spots(l),W=World,C=this.C,xs=s.map(p=>p.x),zs=s.map(p=>p.z),x0=Math.min(...xs)-C/2,x1=Math.max(...xs)+C/2,z0=Math.min(...zs)-C/2,z1=Math.max(...zs)+C/2;
  for(const p of s)for(const[i,j]of[[1,0],[-1,0],[0,1],[0,-1]])if(![l,'m'].includes(this.letter(p.x+i*C,p.z+j*C)))this.marks.push({n:'edge',x:p.x+i*(C/2-.12),z:p.z+j*(C/2-.12),w:j?C:.24,h:j?.24:C,floor:true});
  this.marks.push({n:l,x:(x0+x1)/2,z:(z0+z1)/2,w:5.2,h:5.2,floor:true});},
 // ---- the harbour's edge: a concrete apron, bollards, a chain rail and nothing to fall over ----
 quay(c,r){const p=this.at(c,r),W=World,C=this.C;W.add(p.x,-8,p.z,C,10.03,C,'concrete',this.big);for(const[i,j]of[[-1,0],[0,1]])if(this.k(c+i,r+j)==='~'&&r+j<this.H){const x=p.x+i*(C/2-.15),z=p.z+j*(C/2-.15);W.solid(x+i*.3,2,z+j*.3,i?.3:C,14,j?.3:C);W.trim(x,2,z,i?.3:C,.18,j?.3:C,'hay');for(const v of[.55,1])W.trim(x,2+v,z,i?.06:C,.06,j?.06:C,'#d9dde2');W.trim(x,2,z,.12,1.1,.12,'#d9dde2');if((c+r)%2)W.put('d-bollard',p.x+i*1.4,p.z+j*1.4,{y:2.03})}},
 // ---- cover and landmarks, by letter. (x,z) is the middle of the cell; c and r roll the dice ----
 PROPS:{
  // crates, stacked; the harder edges are at head height so there is something to peek over
  c(x,z,c,r){const W=World,y=Math.min(this.y(x-1.3,z),this.y(x+1.3,z))-.05,k=(c+r)%3,b=this.big;if(k===0){W.add(x,y,z,2.4,1.35,2.4,'wood',b);W.trim(x,y+1.32,z,2.5,.07,2.5,'bark');W.add(x+.4,y+1.38,z-.3,1.25,1.05,1.25,'plank',b);W.add(x-1.75,y,z+.7,.85,.85,.85,'plank',b)}else if(k===1){this.PROPS.ammo.call(this,x-.4,z,c%2);W.put('barrel:'+(c%3),x+1.35,z+1.2,{y,owner:W.solid(x+1.35,y,z+1.2,.8,1.15,.8,{mat:'metal'})})}else{for(const[a,e,q]of[[-1,-.9,0],[0,-1,1],[-.95,.1,2],[.05,.05,0],[1.1,-.7,1]])W.put('barrel:'+((q+c)%3),x+a,z+e,{y,ry:a*4,owner:W.solid(x+a,y,z+e,.84,1.15,.84,{mat:'metal'})});W.put('barrel:1',x-.5,z-.45,{y:y+1.15,owner:W.solid(x-.5,y+1.15,z-.45,.84,1.15,.84,{mat:'metal'})})}},
  ammo(x,z,turn){const y=this.y(x,z)-.03,b=World.solid(x,y,z,turn?1.6:2.5,1.5,turn?2.5:1.6,{mat:'wood'});World.put('ammo',x,z,{y,ry:turn?Math.PI/2:0,owner:b})},
  // what the bomb is meant for
  m(x,z,c,r){this.PROPS.ammo.call(this,x,z-.4,c%2);World.add(x+(c%2?-.1:.7),this.y(x,z)-.05,z+(c%2?1.45:1.05),1.2,1.05,1.1,'wood',this.big)},
  v(x,z,c,r){const k=this.k(c,r-1),q=k==='#'||this.k(c,r+1)==='#'?1:0;World.vehicle(this.map.style.works?'truck':'car',x,z,q)},
  // clay jars
  j(x,z){for(const[a,e,s]of[[-.8,-.5,1.25],[.45,-.7,1],[-.2,.6,1.1],[1.05,.4,.8]]){const y=this.y(x+a,z+e);World.put('jar',x+a,z+e,{y,s,owner:World.solid(x+a,y,z+e,.85*s,1.15*s,.85*s,{mat:'brick'})})}},
  o(x,z,c,r){this.PROPS.c.call(this,x,z,2-r%3+c%3*0,0)},
  // a tree in a stone bed you can shoot over
  t(x,z,c,r){const W=World,y=this.y(x,z),S=this.map.style,m=S.base;for(const e of[-1,1]){W.add(x+e*1.35,y-.4,z,.32,1.15,3,m,this.big);W.add(x,y-.4,z+e*1.35,2.4,1.15,.32,m,this.big);W.trim(x+e*1.35,y+.75,z,.42,.1,3.1,S.edge);W.trim(x,y+.75,z+e*1.35,2.4,.1,.42,S.edge)}W.add(x,y-.4,z,2.4,.95,2.4,S.snow?'snow':'#5d4631',this.big);
   if(W.cold(x,z))W.put('pine:'+(c%3),x,z,{y:y+.5,s:1.35,ry:c});else if(desertAt(x,z)>.5)W.put('palm',x,z,{y:y+.5,ry:c*2});else{W.put('oak:'+(c%3),x,z,{y:y+.5,s:1.3,ry:c});W.put('d-flowers',x,z+.8,{y:y+.55,sx:2})}W.add(x,y,z,.5,4,.5,'bark',this.big)},
  // a long planter
  p(x,z,c){const W=World,y=this.y(x,z),S=this.map.style;W.add(x,y-.4,z,3.4,1.25,1.5,S.base,this.big);W.trim(x,y+.85,z,3.55,.1,1.65,S.edge);W.trim(x,y+.88,z,3,.1,1.1,S.snow?'snow':'#5d4631');for(const o of[-1,0,1])W.put(S.snow?'bush':'bush~',x+o,z,{y:y+.86,s:.72,ry:o+c})},
  // the thing in the middle everyone gives directions by
  f(x,z){const y=this.y(x,z),kind=this.map.style.snow?'statue':'fountain';World.put(kind,x,z,{y});World.solid(x,y,z,3.9,.75,3.9,{mat:'stone'});World.solid(x,y+.7,z,1,3.4,1,{mat:'stone'})},
  // containers fill two cells and stack
  x(x,z,w,d,k){const W=World,y=this.y(x,z),q=w>d;W.container(x,y-.05,z,k,q);W.put('boxend',x,z,{y:y-.05,ry:q?Math.PI/2:0});if(k%3)W.container(x+(q?.4:0),y+2.55,z+(q?0:.4),k+2,q)},
  // a freight wagon
  w(x,z,w,d,k){const y=this.y(x,z);World.put('wagon:'+k%3,x,z,{y,ry:Math.PI/2});World.solid(x,y,z,12.6,3.5,2.7,{mat:'metal'})},
  k(x,z){const y=this.y(x,z);World.put('barrel:1',x-.7,z,{y,owner:World.solid(x-.7,y,z,.84,1.15,.84,{mat:'metal'})});World.put('spool',x+.8,z,{y,owner:World.solid(x+.8,y,z,1.5,1.7,1.1,{mat:'wood'})})}},

 // ---- what hangs over and stands along the streets ----
 streets(){const W=World,S=this.map.style,C=this.C;for(let r=1;r<this.H-1;r++)for(let c=1;c<this.W-1;c++){if(!this.open(c,r)||this.k(c,r)==='=')continue;const p=this.at(c,r),k=hash(c*31,r*17),q=hash(r*7,c*13);
   // cables, washing and bunting from wall to wall
   for(const[i,j]of[[1,0],[0,1]]){if(this.k(c-i,r-j)!=='#')continue;let n=0;while(n<6&&this.open(c+i*n,r+j*n))n++;if(this.k(c+i*n,r+j*n)!=='#'||n>5)continue;const z=hash(c*5+i,r*9),x=p.x+i*(n-1)*C/2,b=p.z+j*(n-1)*C/2,up=Math.max(this.y(p.x,p.z),this.y(p.x+i*(n-1)*C,p.z+j*(n-1)*C))+S.h[0]-1.1,o={ry:i?Math.PI/2:0,sz:n*C};
    if(z<.34)W.put('wire',x+j*1.2,b+i*1.2,{y:up+.5,sy:.5+n*.12,...o});if(z>.8&&n<4&&!S.works)W.put(S.snow?'bunting':S.flowers?'washing':'bunting',x-j*.9,b-i*.9,{y:up,...o});if(z>.55&&z<.68)W.put('wire',x,b,{y:up+.2,sy:.4,...o})}
   if(this.k(c,r-1)==='#'&&k<.1)W.lamp(p.x+1.6,p.z-C/2+.35,0);
   // weeds, litter and drains
   const n=[[0,-1],[0,1],[-1,0],[1,0]].find(([i,j])=>this.k(c+i,r+j)==='#');if(n&&!S.works&&!S.snow&&q>.55){const a=n[0]?n[0]*1.95:(k-.5)*3.4,b=n[1]?n[1]*1.95:(k-.5)*3.4;W.put(desertAt(p.x,p.z)>.5?'drybush~':'bush~',p.x+a,p.z+b,{y:this.y(p.x+a,p.z+b)-.1,s:.32+k*.2,ry:q*6})}
   if(!'AB'.includes(this.k(c,r))){const mark=(l,w,h)=>this.marks.push({n:l,x:p.x+(q-.5)*2.4,z:p.z+(k-.5)*2.4,w,h:h||w,floor:true,turn:q*4|0});if(k<.035)mark('hole',.95);else if(k<.06)mark('drain',1.1,.8);else if(k<.12)mark('oil',2.6);else if(k<.19)mark('litter',2.4);else if(k<.27)mark('crackf',3);else if(S.works&&k<.36)mark('puddle',3.6,2.6);else if(S.snow&&k<.36)mark('puddle',2.6,2)}}
  // a line down the middle of a straight road, and a kerb between road and pavement
  const K=this.map.kerb;if(!K)return;const road=(c,r)=>this.k(c,r)===','||this.k(c,r)==='v';
  for(let r=1;r<this.H-1;r++)for(let c=1;c<this.W-1;c++){if(!road(c,r))continue;const p=this.at(c,r);for(const[i,j]of[[0,-1],[0,1],[-1,0],[1,0]])if(this.k(c+i,r+j)==='#'){const s=1.25;for(let n=0;n<6;n++){const o=(n-2.5)*C/6;let x=p.x+(i?i*(C/2-s):o),z=p.z+(j?j*(C/2-s):o);if(i?this.k(c,r+(o<0?-1:1))==='#'&&Math.abs(o)>C/2-s:this.k(c+(o<0?-1:1),r)==='#'&&Math.abs(o)>C/2-s)continue;W.trim(x,this.y(x,z)-.12,z,i?.16:C/6-.02,.2,j?.16:C/6-.02,K[n%2])}}
   if(road(c,r-1)&&road(c,r+1)&&(road(c+1,r)!==road(c-1,r)))this.marks.push({n:'lane',x:p.x+(road(c+1,r)?C/2:-C/2),z:p.z,w:.2,h:2.2,floor:true})}},
 // Red paint on the walls: which way to A, which way to B. Read off the same routes the bots walk.
 signs(){const seen=[];for(let r=1;r<this.H-1;r++)for(let c=1;c<this.W-1;c++){if('.,:='.indexOf(this.k(c,r))<0)continue;const p=this.at(c,r);for(const[i,j]of[[0,-1],[0,1],[-1,0],[1,0]]){if(this.k(c+i,r+j)!=='#'||hash(c*3+i,r*3+j)>.42||seen.some(s=>Math.hypot(s.x-p.x,s.z-p.z)<15))continue;
   let best=null;for(const l of['A','B']){const s=this.spots(l)[5],way=this.route(p,s),n=way[2]||way[0];if(!n||way.length>16)continue;const dx=Math.sign(Math.round((n.x-p.x)/this.C)),dz=Math.sign(Math.round((n.z-p.z)/this.C)),t=i?dz:dx;if(t&&(!best||way.length<best.n))best={l,n:way.length,t}}
   if(!best)continue;seen.push(p);this.painted.add(c+','+r+','+-i+','+-j);const w=this.wallAt(p.x+i*this.C/2,p.z+j*this.C/2,-i,-j),
    // which way is right for someone looking at this wall
    hand=w.flat?w.j:-w.i,right=best.t*hand>0,side=(right?1:-1)*hand;w.mark(best.l,-side*.75,2.45,1.25,1.25);w.mark('arrow',side*.6,2.4,1.3,.9,!right)}}},
 // ---- the world outside the walls: houses up the hillside and trees between them ----
 outskirts(){const W=World,S=this.map.style,w=this.W*this.C,d=this.H*this.C,X=this.X+w/2,Z=this.Z+d/2;for(let i=0;i<150;i++){const a=i*2.39996,k=hash(i,7),q=hash(i,19),R0=k*95+14,x=X+Math.cos(a)*(w/2+R0),z=Z+Math.sin(a)*(d/2+R0);if(Math.max(Math.abs(x-X)-w/2,Math.abs(z-Z)-d/2)<9)continue;const y=this.y(x,z);if(y<1)continue;
   if(i%3===0&&R0<75){const b=7+q*6,e=7+hash(i,3)*5,h=5+hash(i,5)*6;W.trim(x,y-2,z,b,h+2,e,S.walls[i%S.walls.length]);if(S.roof==='gable')W.put(S.snow?'gable':'gable~:'+i%3,x,z,{y:y+h-.05,sx:b+1,sy:2.4,sz:e+1});else{W.trim(x,y+h,z,b+.3,.4,e+.3,S.edge);if(q>.6)W.put('tank~',x,z,{y:y+h+.4,s:.8})}for(const s of[-1,1])for(let n=-1;n<2;n++)for(let v=1.6;v<h-1.4;v+=2.8){W.trim(x+n*b*.28,y+v,z+s*(e/2+.02),1.1,1.4,.1,'#3a3f47');W.trim(x+s*(b/2+.02),y+v,z+n*e*.28,.1,1.4,1.1,'#3a3f47')}}
   else if(!S.works||q>.6){if(S.snow)W.put('pine:'+i%3,x,z,{y:y-.1,s:1.5+q,ry:i});else if(desertAt(x,z)>.5)W.put(q<.5?'palm':'drybush~',x,z,{y:y-.1,s:q<.5?1:1.6,ry:i});else W.put(q<.4?'cypress':'oak:'+i%3,x,z,{y:y-.1,s:1.1+q*.5,ry:i})}}},
 palm(c,r){const p=this.at(c,r);World.put('palm',p.x,p.z,{s:1.35,ry:c})},
 cypress(c,r){const p=this.at(c,r);World.put('cypress',p.x,p.z,{s:1.5,ry:c})},
 // Rails under the wagons and across the yard.
 rails(){for(let r=0;r<this.H;r++){const a=this.PLAN[r].indexOf('w');if(a<0)continue;let c0=a,c1=a;while(this.open(c0-1,r)||this.k(c0-1,r)==='w')c0--;while(this.open(c1+1,r)||this.k(c1+1,r)==='w')c1++;const p=this.at(c0,r),x0=p.x-this.C/2,x1=this.at(c1,r).x+this.C/2;for(let x=x0+.35;x<x1;x+=.75){const y=this.y(x,p.z);World.trim(x,y-.1,p.z,.24,.15,2.5,'#5b4636');for(const e of[-.72,.72])World.trim(x,y+.03,p.z+e,.76,.12,.09,'#a4a9ad')}}},
 // ---- one tall thing per map that you can see from everywhere ----
 tower(kind,c,r,k=1){const W=World,p=this.at(c,r),{x,z}=p,y=this.y(x,z),S=this.map.style,box=(a,v,b,w,h,d,m)=>W.trim(x+a*k,y+v*k,z+b*k,w*k,h*k,d*k,m);
  if(kind==='bell'){box(0,-1,0,5.4,19,5.4,'#c9b18c');for(const v of[6,11.6,17.6])box(0,v,0,5.9,.45,5.9,'#e3d6bd');for(const a of[-1,1])for(const b of[-1,1]){box(a*2.1,18,b*2.1,1.2,4.2,1.2,'#c9b18c');box(a*2.55,-1,b*2.55,.8,19,.8,'#b59c76')}for(const s of[-1,1]){box(0,8,s*2.72,1.1,2.2,.1,'#3a3230');box(s*2.72,8,0,.1,2.2,1.1,'#3a3230');box(0,13.4,s*2.74,2,2,.1,'#f0e8d4');box(0,14.3,s*2.8,.1,.75,.06,'dark')}box(0,19.2,0,1.1,1.3,1.1,'#b0863a');box(0,22.2,0,6,.5,6,'#e3d6bd');W.put('spire:0',x,z,{y:y+22.7*k,sx:3.3*k,sy:4.6*k,sz:3.3*k})}
  else if(kind==='minaret')W.put('minaret',x,z,{y:y+4,s:1.15*k});
  else if(kind==='keep'){box(0,-1,0,13,21,13,'#8f7f80');box(0,20,0,14,1,14,'#a89a98');for(const e of[-1,1])for(let i=-6;i<=6;i+=2){box(i,21,e*6.6,1.1,1.3,.8,'#a89a98');box(e*6.6,21,i,.8,1.3,1.1,'#a89a98')}for(const a of[-1,1])for(const b of[-1,1])W.put('turret',x+a*6.6*k,z+b*6.6*k,{y:y-1,s:1.35*k});for(const v of[6,11,16])for(const o of[-3.4,0,3.4]){box(-6.53,v,o,.1,2,.8,'#ffcf7a');box(o,v,6.53,.8,2,.1,'#ffcf7a')}W.put('spire:1',x,z,{y:y+21,sx:5.6,sy:10,sz:5.6})}
  else if(kind==='turret')W.put('turret',x,z,{y:y-.5,s:k});
  else if(kind==='chimney')W.put('chimney',x,z,{y,s:k});
  else if(kind==='mast')W.put('mast',x,z,{y,s:k});
  else if(kind==='dish'){W.put('d-dish',x,z,{y:y+7,s:3})}
  else if(kind==='crane'){for(const a of[-4.6,4.6])for(const b of[-3.4,3.4])box(a,0,b,.8,16,.8,'#d9a93a');for(const b of[-3.4,3.4]){box(-7,16,b,30,1.1,.8,'#d9a93a');box(0,7,b,9.4,.6,.6,'#d9a93a')}for(const a of[-4.6,4.6])box(a,15,0,.7,.7,7,'#d9a93a');box(2.4,17.1,0,5,2.8,5,'appliance');box(-14,11,0,.12,5,.12,'dark');box(-14,8.4,0,6,2.6,2.6,'crimson')}}
});
