'use strict';
// The named places. Each sits on level ground with its streets already laid; everything claims its own lot.
World.places={
 // Big two-storey homes on wide lots, with garages and pools.
 manor(p){const{x,z}=p;
  const list=[];for(let i=0;i<10;i++)list.push(this.villa(p,['siding','concrete','siding','sandstone'][i%4],{w:17.5,d:13,pool:i%2===0,tier:2,balcony:true,rooms:i%3?['home','bed']:['office','bed']}));this.town(p,list);
  for(const[dx,dz]of[[-30,5.4],[-10,-5.4],[10,5.4],[30,-5.4]])this.lot(x+dx,z+dz,1,1,(a,b)=>this.lamp(a,b,dz>0?Math.PI:0),.6)},
 city(p){const{x,z}=p;
  // Twelve towers on a street grid, with a clock tower and a park between them.
  const towers=[[-21,-21,15,11,6,'concrete',{tank:true,tier:2,rooms:['office','office','home']}],[21,-21,17,11,4,'brick',{shop:'teal',tier:1,tint:'#c9786a'}],[21,21,13,12,5,'siding',{tank:true,tier:2,rooms:['home','bed','office']}],
   [-62,-21,14,11,3,'teal',{rooms:['home','bed','office']}],[-62,21,15,10,4,'siding',{shop:'rust',tier:1}],[62,-21,14,11,3,'siding',{rooms:['home','bed','home']}],[62,21,17,11,2,'brick',{shop:'sign',balcony:false,rooms:['shop','home']}],
   [-21,-62,13,11,4,'brick',{tier:1}],[21,-62,15,10,2,'concrete',{shop:'teal',balcony:false,rooms:['shop','office']}],[-21,62,17,11,3,'brick',{shop:'sign',balcony:false,rooms:['shop','home']}],[21,62,13,12,5,'teal',{tank:true,tier:1}],[-62,-62,13,11,2,'brick',{balcony:false,rooms:['home','bed']}],[62,62,14,10,3,'concrete',{tier:1,rooms:['office','home','bed']}]];
  for(let[dx,dz,w,d,f,mat,o]of towers)w=Math.min(28.5,w*1.9),d=Math.min(23,d*1.85),f++,this.lot(x+dx,z+dz,w+1.6,d+4.4,(px,pz)=>this.block(px,pz,w,d,f,mat,o));
  this.lot(x-21,z+21,16,16,(px,pz)=>this.clockTower(px,pz));
  for(const[dx,dz,m]of[[62,-62,'siding'],[-62,62,'concrete']])this.lot(x+dx,z+dz,28,26,(px,pz)=>this.block(px,pz,26,21,4,m,{tier:1,rooms:['home','bed','office']}));
  for(const s of[-1,1])for(let i=-66;i<=66;i+=22){this.lot(x+i,z+s*5.4,1,1,(a,b)=>this.lamp(a,b,s>0?Math.PI:0),.6);this.lot(x+s*5.4,z+i+11,1,1,(a,b)=>this.lamp(a,b,s>0?-Math.PI/2:Math.PI/2),.6)}
  for(const[dx,dz,q,k]of[[-13,6.6,1,'car'],[14,-6.6,1,'bus'],[-6.6,-58,0,'car'],[35.5,28,0,'car'],[-35.5,-30,0,'truck'],[55,35.5,1,'car']])this.lot(x+dx,z+dz,q?(k==='bus'?9:4.5):2.6,q?2.6:(k==='bus'?9:k==='truck'?6.6:4.5),(a,b)=>this.vehicle(k,a,b,q),.3)},
 clockTower(x,z){const y=this.height(x,z),base=4.85;this.building(x,z,12,11,4.6,'brick',{gable:false,furnish:'office',tier:2,door:3,chest:false,stairs:true});const top=y+base;
  for(let f=0;f<2;f++){const fy=top+f*4;for(const[dx,dz]of[[-2.4,-2.4],[2.4,-2.4],[-2.4,2.4],[2.4,2.4]])this.add(x+dx,fy,z+dz,.6,3.75,.6,'stone',{hp:1e9});this.add(x,fy+3.75,z,6,.25,6,'stone',{hp:1e9})}
  for(let i=1;i<=11;i++)this.add(x-3.9,top,z+3.8-i*.6,1.2,i*.364,.6,'stone',{hp:1e9});
  for(const s of[-1,1]){this.trim(x,top+4.9,z+s*2.95,2.2,2.2,.15,'appliance');this.trim(x,top+5.9,z+s*3.05,.14,.95,.06,'dark');this.trim(x+.35,top+5.9,z+s*3.05,.7,.14,.06,'dark')}
  this.put(this.cold(x,z)?'gable':'gable~',x,z,{y:top+8,sx:6.6,sy:3.4,sz:6.6});this.chest(x,top+4,z,2);this.chest(x+2,top,z-2,2)},
 square(p){const{x,z}=p;
  this.lot(x-20,z-20,17,16,(a,b)=>this.clockTower(a,b));
  this.lot(x+17,z-17,9,9,(a,b)=>{const y=this.height(a,b),s=this.solid(a,y,b,1.4,8,1.4,{mat:'wood'});this.put('festive',a,b,{y,owner:s})});
  for(const[dx,dz]of[[9,9],[16,8],[9,17],[17,17]])this.stall(x+dx,z+dz,(dx+dz)%3);
  this.town(p,[this.house(p,11,9,3.4,'siding',{furnish:'shop',porch:true,tier:1}),this.house(p,11,9,3.4,'wood',{furnish:'shop',porch:true,tier:1}),this.house(p,10,8,3.2,'brick',{tier:1}),this.house(p,10,8,3.2,'siding',{furnish:'bed',tier:1}),this.house(p,9,7,3.1,'brick',{})]);
  for(const[dx,dz]of[[-6,-12],[6,12],[-12,6],[12,-6],[-6,26],[26,6]])this.lot(x+dx,z+dz,1,1,(a,b)=>this.lamp(a,b,Math.atan2(x-a,z-b)),.5)},
 voda(p){const{x,z}=p;
  // A small Serbian village in the hills: white and stone houses under red tiles around the spring it is named for ("good water"), a church, a plum orchard and haystacks.
  this.lot(x+12,z+12,11,11,(a,b)=>{const y=this.height(a,b);for(let i=0;i<10;i++){const g=i*.628;this.add(a+Math.cos(g)*3,y,b+Math.sin(g)*3,1.3,.8,1.3,'stone',{hp:1e9})}this.trim(a,y+.25,b,5,.12,5,'glass');this.add(a,y,b,.9,2.1,.9,'stone',{hp:1e9});this.trim(a,y+2.1,b,1.3,.25,1.3,'glass');this.chest(a+4.4,y,b,1);this.put('bench',a,b+4.6,{ry:Math.PI})});
  Trader.place(p);
  this.lot(x-24,z-22,17,18,(a,b)=>{const y=this.height(a,b),tx=a-5,tz=b+4;this.building(a+2.4,b,8.5,14,5.4,'trim',{red:true,furnish:false,chimney:false,tier:2,tint:'#f4efe2'});
   this.add(tx,y-1,tz,3.6,10,3.6,'trim',{hp:1e9});for(const e of[-1,1])for(const f of[-1,1])this.add(tx+e*1.45,y+9,tz+f*1.45,.6,2.4,.6,'trim',{hp:1e9});this.trim(tx,y+8.9,tz,4,.25,4,'stone');this.trim(tx,y+9.9,tz,.9,1,.9,'hay');
   for(let i=0;i<5;i++)this.add(tx,y+11.4+i*.55,tz,4.2-i*.85,.55,4.2-i*.85,'brick',{hp:1e9});this.trim(tx,y+14.1,tz,.14,1.7,.14,'hay');this.trim(tx,y+15,tz,.9,.14,.14,'hay');this.chest(tx,y+9,tz+.9,1)});
  const h=(w,d,mat,o)=>this.house(p,w,d,3.2,mat,{red:true,...o});
  this.town(p,[h(10,8,'trim',{porch:true,tier:1}),h(9,8,'stone',{furnish:'bed'}),h(11,8,'trim',{furnish:'shop',tier:1}),h(8,7,'stone'),h(9,7,'trim',{furnish:'bed'}),h(10,8,'stone',{porch:true}),h(8,7,'trim'),h(8,7,'wood',{furnish:'store'})]);
  // plum trees in rows, haystacks round a pole, a cart track of fence
  for(let i=0;i<6;i++)for(let j=0;j<4;j++)this.lot(x+16+i*5,z+30+j*5,2,2,(a,b)=>{const y=this.height(a,b),t=this.add(a,y,b,.5,2,.5,'bark',{hp:60,tree:true,hidden:true});this.put('oak:0',a,b,{y:y-.1,s:.46+((i*3+j)%4)*.03,ry:i+j,owner:t})});
  for(const[a,b]of[[-34,16],[-30,24],[-38,24],[36,-24],[40,-16]])this.lot(x+a,z+b,3,3,(a,b)=>{const y=this.height(a,b);for(const[r,h,w]of[[2.6,0,1.3],[2.1,1.3,1],[1.2,2.3,.7]])this.add(a,y+h,b,r,w,r,'hay',{hp:80});this.trim(a,y+3,b,.12,.9,.12,'bark')});
  for(let i=0;i<9;i++){this.lot(x+14+i*3.6,z+26,3.6,.4,(a,b)=>this.fence(a-1.8,b,a+1.8,b),0);this.lot(x-40+i*3,z+12,3,.4,(a,b)=>this.fence(a-1.5,b,a+1.5,b),0)}},
 farm(p){const{x,z}=p;
  this.lot(x-18,z-16,27.5,21,(a,b)=>this.building(a,b,23.5,17,5.4,'sign',{door:4,furnish:'store',tier:1,chimney:false}));
  this.lot(x+16,z+16,17,15.5,(a,b)=>this.building(a,b,13,11.5,3.9,'siding',{porch:true}));this.lot(x+18,z-18,14.5,13,(a,b)=>this.building(a,b,10.5,9,3.5,'wood',{furnish:'store'}));
  for(const[dx,dz]of[[-30,10],[34,-4]])this.lot(x+dx,z+dz,11,6,(a,b)=>{const y=this.height(a,b);this.add(a,y,b,2.4,12,2.4,'wood',{hp:1e9});this.add(a,y+11,b+1.4,10,.7,.3,'siding',{hp:1e9});this.add(a,y+6.6,b+1.4,.7,9.4,.3,'siding',{hp:1e9})});
  for(let i=0;i<22;i++)this.lot(x+R(-30,-6),z+R(8,32),2.2,1.6,(a,b)=>this.add(a,this.height(a,b),b,1.8,1.2,1.2,'hay',{hp:80}));
  for(let i=-36;i<=36;i+=3){this.lot(x+i,z+36,3,.4,(a,b)=>this.fence(a-1.5,b,a+1.5,b),0);this.lot(x+i,z-33,3,.4,(a,b)=>this.fence(a-1.5,b,a+1.5,b),0)}
  this.lot(x+12,z+32,7,3,(a,b)=>this.vehicle('truck',a,b,1))},
 airfield(p){const{x,z}=p;
  for(const dx of[-19,19])this.lot(x+dx,z-19,29,22,(a,b)=>this.building(a,b,26,18,7.1,'metal',{door:8,furnish:'store',tier:1,gable:false}));
  // Runway markings south of the cross street.
  for(let i=-5;i<=5;i++){const a=x+i*8;if(Math.abs(a-x)<6)continue;this.trim(a,this.height(a,z+16)+.04,z+16,4,.05,.6,'appliance');for(const dz of[10,22])this.lot(a,z+dz,.6,.6,(c,d)=>this.add(c,this.height(c,d),d,.4,.5,.4,'sign',{hp:40}),.3)}
  this.claim(x-46,z+9,x-5,z+23);this.claim(x+5,z+9,x+46,z+23);
  this.lot(x+22,z+35,16.5,14.5,(a,b)=>this.building(a,b,10.5,10.5,7.1,'concrete',{stairs:true,tier:2,gable:false,furnish:'office'}));
  this.lot(x-22,z+33,14.5,12,(a,b)=>this.building(a,b,11.5,9,3.8,'metal',{furnish:'store',gable:false}));this.lot(x-8,z-8,7,3,(a,b)=>this.vehicle('truck',a,b,1));this.lot(x+10,z-8,4.5,2.6,(a,b)=>this.vehicle('car',a,b,1))},
 sawmill(p){const{x,z}=p;this.lot(x-14,z-13,20,15,(a,b)=>this.building(a,b,16,11,5.2,'wood',{door:4,furnish:'store',tier:1}));this.lot(x+13,z+13,14.5,13,(a,b)=>this.building(a,b,10.5,9,3.5,'wood',{}));
  for(const[dx,dz]of[[12,-14],[20,-7],[-14,12],[-7,20],[-21,9],[10,-23]])this.lot(x+dx,z+dz,3.4,4.6,(a,b)=>{const s=this.solid(a,this.height(a,b),b,2.6,1.9,4,{mat:'wood',hp:400});this.put(this.cold(a,b)?'logs':'logs~',a,b,{owner:s})},.6);
  this.lot(x+22,z+6,3,7,(a,b)=>this.vehicle('truck',a,b,0));this.chest(x+6,this.height(x+6,z-6),z-6,1)},
 maple(p){const{x,z}=p;
  this.lot(x-21,z-22,29,23,(a,b)=>this.block(a,b,26,17.5,2,'brick',{shop:'sign',balcony:false,rooms:['shop','home'],tint:'#d99a7a'}));this.lot(x+21,z+22,28,23,(a,b)=>this.block(a,b,25,17.5,2,'siding',{shop:'teal',balcony:false,rooms:['shop','office']}));
  // a modern suburb, not village cottages
  const list=[];for(let i=0;i<10;i++)list.push(this.villa(p,['siding','teal','concrete','brick'][i%4],{balcony:i%2===0,rooms:i%3?['home','bed']:['office','bed'],car:i%3!==1}));this.town(p,list);
  for(let i=0;i<12;i++){const a=R(0,6.283),d=R(8,p.r);this.lot(x+Math.cos(a)*d,z+Math.sin(a)*d,1.8,1.8,(c,e)=>this.snowman(c,e,R(0,6)))}
  for(let i=-40;i<=40;i+=20){this.lot(x+i,z-5.4,1,1,(a,b)=>this.lamp(a,b,0),.6);this.lot(x+i+10,z+5.4,1,1,(a,b)=>this.lamp(a,b,Math.PI),.6)}
  this.lot(x-14,z+6.6,9,2.6,(a,b)=>this.vehicle('bus',a,b,1),.3);this.lot(x+16,z-6.6,4.5,2.6,(a,b)=>this.vehicle('car',a,b,1),.3)},
 fort(p){const{x,z}=p,y=this.height(x,z),s=32;
  for(const d of[-s,s])for(const[a,b]of[[-s,-6],[6,s]]){this.wall(x+a,z+d,x+b,z+d,y,3.4,'stone',{hp:450});this.wall(x+d,z+a,x+d,z+b,y,3.4,'stone',{hp:450});this.trim(x+(a+b)/2,y+3.4,z+d,b-a,.14,.55,'snow');this.trim(x+d,y+3.4,z+(a+b)/2,.55,.14,b-a,'snow');this.claim(x+a,z+d-1,x+b,z+d+1);this.claim(x+d-1,z+a,x+d+1,z+b)}
  for(const[dx,dz,w,d,o]of[[-16,-15,14,9,{furnish:'bed',tier:2}],[16,15,14,9,{furnish:'store',tier:1}],[16,-16,9,9,{furnish:'office',tier:2,stairs:true,gable:false}],[-16,16,9,8,{furnish:'store'}]])this.lot(x+dx,z+dz,w*1.3+3,d*1.3+3,(a,b)=>this.building(a,b,w*1.3,d*1.3,4,'camo',o));
  for(const[dx,dz]of[[-27,26],[27,-27]]){for(let i=1;i<=13;i++)this.add(x+dx+(dx<0?i*.7:-i*.7),y,z+dz,.7,i*.4,1.6,'wood',{hp:200});this.add(x+dx,y+5,z+dz,4,.3,4,'wood',{hp:300});this.trim(x+dx,y+5.3,z+dz-1.9,4,.8,.15,'wood');this.chest(x+dx,y+5.3,z+dz,1);this.claim(x+dx-11,z+dz-2,x+dx+11,z+dz+2)}
  for(let i=0;i<10;i++)this.lot(x+R(-25,25),z+R(-25,25),2.8,1.4,(a,b)=>this.add(a,y,b,2.4,1,1,'camo',{hp:180}))},
 lodge(p){const{x,z}=p;this.lot(x-21,z-17,31.5,21,(a,b)=>this.building(a,b,28.5,17,5.0,'wood',{porch:true,door:3.4,furnish:'home',tier:2}));this.lot(x+13,z+13,15.5,15.5,(a,b)=>this.building(a,b,11.5,10.5,3.8,'wood',{furnish:'shop',tier:1,porch:true}));this.lot(x-15,z+15,13,12,(a,b)=>this.building(a,b,9,8,3.5,'wood',{furnish:'store'}));
  let last=null;for(let i=0;i<6;i++){const a=x+9+i*9,b=z-12-i*9;this.lot(a,b,1.4,1.4,()=>{const y=this.height(a,b);this.add(a,y,b,.5,9,.5,'metal',{hp:1e9});this.trim(a,y+9,b,.4,.3,3.6,'metal');if(last){const mx=(a+last[0])/2,mz=(b+last[1])/2,h=(y+last[2])/2+6.2;this.trim(mx,h,mz,1.6,.12,.7,'sign');this.trim(mx,h,mz,.08,2.6,.08,'dark')}last=[a,b,y]})}
  for(const dx of[-24,-8,8,24])this.lot(x+dx,z+5.4,1,1,(a,b)=>this.lamp(a,b,Math.PI),.6)},
 ice(p){const{x,z}=p;this.iceAt={x:x+17,z:z+17,r:13};this.claim(x+5,z+5,x+29,z+29);
  for(const[dx,dz,m]of[[-14,-13,'sign'],[13,-14,'teal'],[-15,14,'wood']])this.lot(x+dx,z+dz,9.5,9.5,(a,b)=>{this.building(a,b,6.5,6.5,3.2,m,{door:1.8,furnish:false,chimney:false});this.spot(a+3.3,this.height(a+3.3,b),b)});
  for(let i=0;i<4;i++)this.add(x+6+i*2.2,this.height(x+17,z+17)+.02,z+17,2,.3,3,'plank',{hp:1e9});this.chest(x+17,this.height(x+17,z+17),z+22,1)},
 gulch(p){const{x,z}=p;
  const h=(w,d,mat,o)=>this.house(p,w,d,3.3,mat,o||{});
  this.lot(x+19,z-19,27,23,(a,b)=>this.block(a,b,24,17,2,'brick',{shop:'rust',balcony:false,rooms:['shop','home'],tank:true}));
  this.town(p,[h(12,9,'wood',{porch:true,furnish:'shop',tier:1}),h(10,8,'brick',{furnish:'bed'}),h(9,8,'wood',{porch:true}),h(11,8,'brick',{furnish:'store',tier:1,gable:false}),h(9,7,'wood'),h(8,7,'brick',{gable:false}),h(10,8,'siding',{porch:true}),h(9,8,'rust',{furnish:'office',gable:false})]);
  this.lot(x-18,z-18,6,6,(a,b)=>{const y=this.height(a,b);this.put('tank~',a,b,{y});this.solid(a,y+1.2,b,2.4,2.6,2.4,{mat:'metal'})});
  this.lot(x-10,z+6.6,4.5,2.6,(a,b)=>this.vehicle('car',a,b,1),.3);for(const[dx,dz]of[[-30,30],[34,20],[-34,-8],[26,34]])this.lot(x+dx,z+dz,2,2,(a,b)=>this.tree(a,b))},
 // Warehouses with loading docks, parked trucks and a container yard.
 depot(p){const{x,z}=p;
  for(const[dx,dz,m]of[[-18,-19,'metal'],[18,-19,'rust'],[-18,20,'concrete']])this.lot(x+dx,z+dz,24,26,(a,b)=>{const cz=b-3,y=this.height(a,cz),f=cz+7;
   this.building(a,cz,20,14,6,m,{door:6,furnish:'store',tier:1,gable:false,chimney:false});
   // the dock: a low platform with a striped lip, rubber bumpers, a canopy and a shutter rolled up over the door
   this.add(a,y-1.2,f+1.6,18,1.6,3,'concrete',{hp:1e9});for(let i=-8;i<=8;i++)this.trim(a+i,y+.3,f+3.12,1,.12,.06,i%2?'dark':'sign');for(const e of[-6,-3.4,3.4,6])this.add(a+e,y,f+3.2,.5,.55,.22,'dark',{hp:200});
   this.add(a,y+4.2,f+1.4,12,.18,2.6,'metal',{hp:200});for(const e of[-5.8,5.8])this.trim(a+e,y+.4,f+2.6,.14,3.8,.14,'dark');this.trim(a,y+2.6,f+.25,6.2,.55,.18,'dark');for(let k=0;k<3;k++)this.trim(a,y+2.72+k*.14,f+.36,6,.04,.04,'metal');
   for(const e of[-6,0,6])this.trim(a+e,y+6.25,cz,2.2,.3,1.6,'dark');this.add(a-7.5,y+.4,f+1.4,1.2,1,1.2,'wood',{hp:80});this.add(a+7.5,y+.4,f+1.2,1,1.1,1,'rust',{hp:120});
   this.vehicle('truck',a+(dx<0?-3:3),f+7,0)});
  this.lot(x+18,z+18,24,22,(a,b)=>{for(let i=0;i<8;i++){const cx=a-7+(i%3)*7,cz=b-6+(i/3|0)*6,y=this.height(cx,cz);this.container(cx,y,cz,i,1);if(i%3===0){this.container(cx,y+2.6,cz,i+1,1);this.chest(cx,y+5.2,cz,1)}}});
  for(const[dx,dz]of[[-6,-4],[6,4],[-6,30],[6,-30]])this.lot(x+dx,z+dz,1,1,(a,b)=>this.lamp(a,b,Math.atan2(x-a,z-b)),.5)},
 works(p){const{x,z}=p;this.lot(x-24,z-19,32.5,23.5,(a,b)=>this.building(a,b,28.5,19.5,6.6,'metal',{door:4,furnish:'store',tier:1,stairs:true,gable:false}));this.lot(x+19,z+17,30,22,(a,b)=>this.building(a,b,26,18,6.4,'brick',{door:4,furnish:'store',tier:1,chimney:false}));
  for(let i=0;i<12;i++)this.lot(x+11+(i%3)*9,z-28+(i/3|0)*6,7.4,3.8,(a,b)=>{const y=this.height(a,b);this.container(a,y,b,i,1);if(i%4===0){this.container(a,y+2.6,b,0,1);this.chest(a,y+5.2,b,1)}},.6);
  this.lot(x-32,z+14,6,6,(a,b)=>{const y=this.height(a,b);this.add(a,y,b,4,22,4,'brick',{hp:1e9});this.trim(a,y+22,b,4.6,.6,4.6,'dark')});
  this.lot(x-14,z+22,24,3,(a,b)=>{const y=this.height(a,b);this.add(a-9,y,b,1,13,1,'sign',{hp:1e9});this.add(a,y+13,b,22,.6,.8,'sign',{hp:1e9});this.trim(a+8,y+8,b,.12,5,.12,'dark');this.add(a+8,y+6.4,b,2.6,1.6,1.6,'teal',{hp:300})});
  this.lot(x-10,z+9,3,7,(a,b)=>this.vehicle('truck',a,b,0))},
 lighthouse(p){const{x,z}=p;this.lot(x-10,z-10,8,8,(a,b)=>{const y=this.height(a,b);this.beacon(a,y,b,7);this.chest(a+4,y,b,1)});
  this.lot(x+14,z+13,15.5,13.5,(a,b)=>this.building(a,b,11.5,10.5,3.5,'siding',{tier:1}));this.lot(x+11,z-11,18.5,15.5,(a,b)=>this.building(a,b,15.5,11.5,4.2,'wood',{furnish:'store',tier:1}));
  for(let i=0;i<7;i++)this.lot(x+R(-18,18),z+R(-18,18),1.8,1.8,(a,b)=>this.add(a,this.height(a,b),b,1.4,1.3,1.4,['wood','teal','rust'][i%3],{hp:60}));this.pier(p)},
 // A fishing village on a sheltered bay: boat sheds by the water, a breakwater with a light, a lookout on the hill.
 harbour(p){const{x,z}=p;
  const mole=[[x-73,z+16],[x-83,z+36],[x-80,z+60]];for(let i=1;i<mole.length;i++){const[a,b]=mole[i-1],[c,d]=mole[i],n=Math.ceil(Math.hypot(c-a,d-b)/2);for(let k=0;k<=n;k++)this.add(mix(a,c,k/n),-5,mix(b,d,k/n),5,5.4,5,'stone',{hp:1e9})}
  this.beacon(x-80,.4,z+60,3,.6);this.chest(x-81,.4,z+55,1);
  for(const[dx,dz]of[[-24,12],[-12,27]])this.lot(x+dx,z+dz,13.5,14.5,(a,b)=>this.building(a,b,10.5,11,4.6,dz>20?'teal':'wood',{door:4,furnish:'store',tier:1,chimney:false}));
  this.lot(x+18,z+15,22,16,(a,b)=>this.building(a,b,18,12,5,'sign',{door:4,furnish:'shop',tier:1,chimney:false}));
  const h=(w,d,mat,o)=>this.house(p,w,d,3.2,mat,o||{});
  this.town(p,[h(9,8,'siding',{porch:true,tier:1}),h(8,7,'teal',{furnish:'bed'}),h(9,7,'brick',{furnish:'shop'}),h(8,7,'stone',{furnish:'bed'}),h(8,7,'siding'),h(8,7,'wood',{furnish:'store'}),h(8,7,'teal')]);
  for(let i=0;i<14;i++)this.lot(x+R(-36,-4),z+R(4,38),1.8,1.8,(a,b)=>this.add(a,this.height(a,b),b,1.4,1.3,1.4,['wood','teal','rust'][i%3],{hp:60}));
  for(const b of[[-68,51,.4,'boat',1],[-62,68,2.2,'boat',2],[-49,55,.9,'yacht',0],[-46,35,2.4,'dinghy',1],[-69,29,-.6,'dinghy',0]])this.boat(x+b[0],z+b[1],...b.slice(2));
  const[hx,hz]=MOUNTAINS[0];this.pad(hx,hz,6,this.height(hx,hz));this.lot(hx,hz,9,9,(a,b)=>this.building(a,b,7,7,3.2,'stone',{tier:2,furnish:'office'}));
  this.pier(p)},
 // A snowbound port: a cargo ship lies in the fjord beside the quay, with holds of loot on deck and three floors to climb.
 port(p){const{x,z}=p,Q=p.h,qx=x+41,ship=x+60,sz=z+23;
  this.claim(qx-13,z-21,qx+13,z+51);this.add(qx,-6,z+15,23,Q+6,70,'concrete',{hp:1e9});this.trim(qx+11.2,Q,z+15,.5,.12,70,'hay');
  for(let i=0;i<9;i++){const a=qx-7+(i%3)*4,b=z-11+(i/3|0)*22;this.container(a,Q,b,i);if(i%4===1)this.container(a,Q+2.6,b,i+1);if(i%3===0)this.chest(a,Q+2.6+(i%4===1?2.6:0),b,1);else this.spot(a+2,Q,b+3.6,1)}
  for(let k=-15;k<=45;k+=12)this.add(qx+10,Q,z+k,.7,.8,.7,'dark',{hp:1e9});
  // The quay crane reaches over the ship.
  for(const a of[qx-9.5,qx+8])for(const b of[z+17,z+25])this.add(a,Q,b,.9,17,.9,'hay',{hp:1e9});for(const b of[z+17,z+25])this.add(qx+7,Q+17,b,42,1.1,.9,'hay',{hp:1e9});this.add(qx+4,Q+18.1,z+21,5,2.6,5,'appliance',{hp:1e9});this.trim(ship-3,Q+12,z+21,.12,5,.12,'dark');this.container(ship-3,Q+9.4,z+21,2);
  this.freighter(ship,sz);
  this.lot(x-22,z-19,25,20,(a,b)=>this.building(a,b,21,15,6,'metal',{door:4,furnish:'store',tier:1,stairs:true,gable:false}));
  this.lot(x-21,z+19,24,18,(a,b)=>this.building(a,b,20,13,5.4,'brick',{door:4,furnish:'store',tier:1,chimney:false}));
  const h=(w,d,mat,o)=>this.house(p,w,d,3.2,mat,o||{});this.town(p,[h(9,8,'siding',{furnish:'office',tier:1}),h(9,7,'teal',{furnish:'bed'}),h(8,7,'brick',{furnish:'shop'}),h(8,7,'wood')]);
  this.lot(x+8,z-6.6,9,3,(a,b)=>this.vehicle('truck',a,b,1),.3);for(const o of[-26,-10,14])this.lot(x+o,z+5.4,1,1,(a,b)=>this.lamp(a,b,Math.PI),.6);
  this.boat(x+56,z-62,1.4,'boat',3)},
 container(x,y,z,i,q){this.add(x,y,z,q?6:2.6,2.6,q?2.6:6,['rust','metal','cobalt','crimson'][i%4],{hp:500})},
 freighter(x,z){const D=WATER+6.1,S=Scenery.FREIGHTER,beam=k=>{const i=S.findIndex(s=>s[0]>=k),a=S[Math.max(0,i-1)],b=S[i];return mix(a[1],b[1],(k-a[0])/(b[0]-a[0]||1))};
  this.put(this.cold(x,z)?'freighter':'freighter~',x,z,{y:WATER-.3});
  for(let k=-30;k<=30;k+=4)this.solid(x,WATER-5,z+k,beam(k)*2-.3,D-WATER+5,4);
  // Rails on both sides, open where the gangways land.
  const gates=[-12,14];for(let k=-14;k<=24;k+=2)for(const s of[-1,1])if(s>0||!gates.some(g=>Math.abs(g-k)<2.1))this.solid(x+s*(beam(k)-.12),D,z+k,.14,1,2);
  for(const g of gates){for(let i=0;i<7;i++)this.add(x-8.9,2.6,z+g-5.4+i*.65,1.6,(i+1)*.3,.65,'metal',{hp:1e9});this.add(x-7.6,D-.3,z+g,4.2,.3,2.4,'plank',{hp:1e9})}
  // Cargo on deck, with lanes to move between.
  for(const[a,b,n,m]of[[-4,-5.5,1,0],[0,-5.5,2,1],[4,-5.5,1,2],[-1.9,8,1,3],[1.9,8,2,0],[-4,20,1,2],[0,20,1,1]])for(let i=0;i<n;i++)this.container(x+a,D+i*2.6,z+b,m+i);
  this.chest(x,D+5.2,z-5.5,2);this.chest(x+4.2,D,z+20,1);this.chest(x,D,z+25,1);for(const b of[-10,2,14])this.spot(x+3,D,z+b,1);
  // The bridge: three floors, with stairs up the front.
  const w=10,d=9,c=z-23.5,F=c+d/2;for(let f=0;f<3;f++){const y=D+f*3.1;
   for(const e of[-1,1]){this.wall(x+e*1.2,F,x+e*w/2,F,y,2.9,'appliance',{hp:400});this.wall(x+e*w/2,c-d/2,x+e*w/2,F,y,1,'appliance',{hp:400});this.wall(x+e*w/2,c-d/2,x+e*w/2,F,y+2.3,.6,'appliance',{hp:400})}
   this.wall(x-w/2,c-d/2,x+w/2,c-d/2,y,2.9,'appliance',{hp:400});this.add(x,y+2.9,c+1,w+.6,.2,d+2.6,'concrete',{hp:1e9});this.trim(x,y+2.2,F+.2,w,.12,.1,'teal');
   const s=f%2?1:-1;for(let i=0;i<8;i++)this.add(x+s*(4.6-i*.5),y+i*.3875,F+2.95,.5,.3875,1.2,'metal',{hp:1e9});
   this.furnish(['home','bed','office'][f],x,y,c,w-.6,d-.6);this.spot(x+1,y,c+1,1)}
  this.chest(x-3,D+6.2,c-3,2);this.chest(x+3.4,D+9.3,c+2,2)},
 // A shopping street in the desert: a big supermarket with a car park, a row of little shops and market stalls. Only for show: Vesna is the one who sells.
 market(p){const{x,z}=p,M='sandstone';
  this.lot(x-23,z-20,31,23,(a,b)=>this.supermarket(a,b),1);this.claim(x-25.5,z-9,x-20.5,z-3);
  // The car park.
  this.lot(x+22,z-20,28,20,(a,b)=>{const y=this.height(a,b);this.add(a,y-.5,b,27,.56,19,'dark',{hp:1e9});for(let i=0;i<=6;i++)for(const s of[-1,1])this.trim(a-11.4+i*3.8,y+.06,b+s*6.6,.14,.02,5,'trim');
   for(const[i,s,k]of[[0,-1,'car'],[2,-1,'car'],[3,1,'car'],[5,1,'car'],[4,-1,'truck']])this.vehicle(k,a-9.5+i*3.8,b+s*6.4,0);this.spot(a-3,y+.06,b,1);this.spot(a+8,y+.06,b+1,1);for(const s of[-1,1])this.lamp(a+s*12.6,b,s<0?Math.PI/2:-Math.PI/2)},.5);
  // Little shops with striped awnings.
  ['sign','teal','hay'].forEach((c,i)=>this.lot(x+12+i*13,z+13,11.4,11,(a,b)=>{const y=this.height(a,b);this.building(a,b-.4,10,8.4,4,M,{furnish:'shop',gable:false,roof:M,tier:i&1});for(let k=0;k<8;k++)this.trim(a-4.2+k*1.2,y+2.95,b-5.4,1.2,.12,1.6,k%2?'trim':c);this.trim(a,y+3.3,b-4.86,5,.7,.14,c)},.4));
  for(const[dx,dz,n]of[[-10,10,0],[-17,10,1],[-24,10,2],[-10,18,2],[-17,18,0],[-24,18,1]])this.stall(x+dx,z+dz,n);
  const h=(w,d,mat,o)=>this.house(p,w,d,3.2,mat,{gable:false,roof:M,...o});this.town(p,[h(8,7,M,{tier:1}),h(8,7,M,{furnish:'bed'}),h(8,6,'brick',{furnish:'store'}),h(7,6,M,{furnish:'office'})]);
  for(const[dx,dz]of[[-7,6.4],[8,6.4],[-7,-6.4],[30,6.4]])this.lot(x+dx,z+dz,1,1,(a,b)=>this.lamp(a,b,dz>0?Math.PI:0),.5)},
 stall(x,z,n){this.lot(x,z,3.4,3.4,(a,b)=>{const y=this.height(a,b);this.put('stall:'+n,a,b,{ry:Math.PI});this.solid(a,y,b,2.2,1.1,2.2,{mat:'wood',hp:100});this.spot(a+1.9,y,b,1)},.5)},
 // The front, all glass, looks toward +z.
 supermarket(x,z){const w=29,d=20,h=5.6,y=this.height(x,z),F=z+d/2,B=z-d/2,f=y+.06,o={hp:400},M='sandstone';
  this.add(x,y-1.2,z,w,1.26,d,'concrete',{hp:1e9});this.feet.push([x-w/2,B,w,d,'#e0b0a0']);
  this.wall(x-w/2,B,x-2,B,y,h,M,o);this.wall(x+2,B,x+w/2,B,y,h,M,o);this.add(x,y+2.6,B,4,h-2.6,.35,M,o);for(const e of[-1,1])this.wall(x+e*w/2,B,x+e*w/2,F,y,h,M,o);
  for(const e of[-1,1]){for(let i=0;i<4;i++){const a=x+e*(4.1+i*3);this.add(a,f,F,2.7,.95,.35,M,o);this.trim(a,f+.95,F,2.75,.1,.6,'wood');for(let k=-3;k<=3;k++)this.trim(a+k*.36,f+1.05,F,.28,.24,.4,['hay','sign','teal','lamp'][(i+k+4)%4]);this.trim(a,f+2.7,F,2.7,.45,.08,'glass')}for(let i=0;i<5;i++)this.add(x+e*(2.6+i*3),y,F,.35,h,.4,'trim',o)}this.add(x,y+3.2,F,w,h-3.2,.35,M,o);
  this.add(x,y+h,z,w+.6,.3,d+.6,'concrete',{hp:1e9});for(const e of[-1,1])this.add(x,y+h+.3,z+e*d/2,w,.9,.35,M,o);this.add(x-w/2,y+h+.3,z,.35,.9,d,M,o);for(const[a,b]of[[B,z+.6],[z+3,F]])this.add(x+w/2,y+h+.3,(a+b)/2,.35,.9,b-a,M,o);
  for(let i=0;i<14;i++)this.trim(x-13.5+i*2.08,y+3.3,F+1,2.08,.14,1.9,i%2?'trim':'sign');
  this.add(x,y+h+.3,F-.6,15,3.4,.4,'sign',o);for(const[u,v,l]of Spawn.letters('MART'))this.trim(x+u*.58,y+h+.62+v*.56,F-.36,l*.58,.57,.12,'trim');
  // Aisles, fridges along the back and the tills by the doors.
  for(let i=0;i<5;i++)for(const k of[-4.4,-.6]){const a=x-9.6+i*4.8;for(const e of[-1,1])this.piece('shelf',a+e*.32,f,z+k,.6,1.9,3.4,'wood',60,e);if(k<0)this.spot(a+2.4,f,z+k+1.9,i&1)}
  for(let i=0;i<11;i++)if(Math.abs(i-5)>1)this.piece('fridge',x-12.5+i*2.5,f,B+.75,1.1,2,.8,'appliance',60,0);
  for(const e of[-9,-5.4,5.4,9]){this.piece('counter',x+e,f,F-3.4,.9,1,2.6,'wood',60,1);this.trim(x+e,f+1,F-2.8,.5,.4,.12,'dark')}
  for(let i=-1;i<=1;i++)for(const k of[-5,2])this.trim(x+i*8,y+h-.3,z+k,4,.1,.4,'lamp');
  this.chest(x-12.6,f,z+3.6,1);this.chest(x+12.6,f,B+2.6,1);this.chest(x-3,y+h+.3,z-3,2);
  for(const[a,b]of[[-8,-5],[8,2]])this.add(x+a,y+h+.3,z+b,2.4,1.4,2,'metal',{hp:300});
  for(let i=1;i<=15;i++)this.add(x+w/2+1,y,B+1+i*.75,1.4,i*.393,.75,'concrete',{hp:400})}
};
// Builders shared between places.
for(const k of['container','freighter','stall','supermarket'])World[k]=World.places[k];
World.clockTower=World.places.clockTower;
// A striped light tower, n sections tall.
World.beacon=function(x,y,z,n,k=1){for(let i=0;i<n;i++){const w=(5-i*.35)*k;this.add(x,y+i*3,z,w,3,w,i%2?'appliance':'sign',{hp:1e9})}this.add(x,y+n*3,z,4*k,1.6,4*k,'glass',{hp:1e9});this.put(this.cold(x,z)?'gable':'gable~',x,z,{y:y+n*3+1.6,sx:4.6*k,sy:1.6,sz:4.6*k})};
