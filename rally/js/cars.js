'use strict';
// Rally cars: bodies, wings and wheels are made in Blender (cardata.js); the livery is painted here on one sheet and laid over the body from the side, top and ends.
// The cage, seats and crew are built here. Model faces -z.
const Cars={
 lin:h=>new THREE.Color(h).convertSRGBToLinear(),
 box(w,h,d,b=.025){const s=new THREE.Shape(),x=w/2-b,y=h/2-b;s.moveTo(-x,-y);s.lineTo(x,-y);s.lineTo(x,y);s.lineTo(-x,y);s.closePath();const g=new THREE.ExtrudeGeometry(s,{depth:Math.max(.001,d-b*2),bevelThickness:b,bevelSize:b,bevelSegments:1});g.translate(0,0,-(d-b*2)/2);return g},
 bar(a,b,r){const v=new THREE.Vector3(...b).sub(new THREE.Vector3(...a)),g=new THREE.CylinderGeometry(r,r,v.length(),8);g.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),v.clone().normalize())));g.translate((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);return g},
 // smooth surface from a function; cells can be sent to different materials
 grid(us,vs,fn,pick){const P=[],T=[],I={},nu=us.length;for(const v of vs)for(const u of us){P.push(...fn(u,v));T.push(u,v)}for(let j=0;j<vs.length-1;j++)for(let i=0;i<nu-1;i++){const k=pick?pick((us[i]+us[i+1])/2,(vs[j]+vs[j+1])/2):0;if(k===null)continue;const p=j*nu+i;(I[k]=I[k]||[]).push(p,p+1,p+nu,p+1,p+nu+1,p+nu)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(T,2));g.setIndex(Object.values(I).flat());g.computeVertexNormals();if(!pick)return g;const o={};for(const k in I){const q=o[k]=g.clone();q.setIndex(I[k])}return o},
 span:(a,b,n)=>Array.from({length:n+1},(_,i)=>a+(b-a)*i/n),
 // one mesh per material, so a detailed car costs few draw calls
 weld(group){const by=new Map();group.updateMatrixWorld(true);const inv=group.matrixWorld.clone().invert();for(const m of[...group.children]){const g=(m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone()).applyMatrix4(inv.clone().multiply(m.matrixWorld));if(!by.has(m.material))by.set(m.material,[]);by.get(m.material).push(g);group.remove(m)}
  for(const[mat,gs]of by){const g=new THREE.BufferGeometry();for(const[k,z]of[['position',3],['normal',3],['uv',2]]){const n=gs.reduce((a,q)=>a+q.attributes.position.count*z,0),A=new Float32Array(n);let o=0;for(const q of gs){if(q.attributes[k])A.set(q.attributes[k].array,o);o+=q.attributes.position.count*z}g.setAttribute(k,new THREE.BufferAttribute(A,z))}const m=new THREE.Mesh(g,mat);m.castShadow=!mat.transparent;m.receiveShadow=true;group.add(m)}return group},
 // rim: wheel colour; livery: see below; gl: roof width, screen top and roof end (metres ahead of the middle), roof height
 KINDS:[
  {name:'Borealis',num:'7',model:'borealis',paint:'#0b37b4',a:'#ffd21a',rim:'#b98a2c',gl:{w1:.55,f1:.14,b1:-.94,y:1.43}},
  {name:'Ember',num:'23',model:'ember',paint:'#101114',a:'#e3141b',rim:'#1b1c1f',gl:{w1:.555,f1:.18,b1:-1.36,y:1.45}},
  {name:'Frostbite',num:'41',model:'frostbite',paint:'#8fb4ee',a:'#ff3d1f',rim:'#16171a',gl:{w1:.56,f1:.20,b1:-1.14,y:1.44}}],
 POLICE:{name:'Police',num:'POLICE',police:1,model:'borealis',paint:'#e6e9ee',a:'#16306e',rim:'#3a3d42',gl:{w1:.55,f1:.14,b1:-.94,y:1.43}},
 // ---- livery: a 2048 sheet, 380 to the metre. Both sides, the top and the two ends each have their own place on it ----
 // Shapes are given as [metres ahead of the middle, height or distance to the left]; words always read the right way round.
 PX:380,
 livery(K){const c=document.createElement('canvas'),n=touch?1024:2048,k=this.PX;c.width=c.height=n;const x=c.getContext('2d');x.scale(n/2048,n/2048);x.fillStyle=K.paint;x.fillRect(0,0,2048,2048);x.textAlign='center';x.textBaseline='middle';
  const area=(X,Y,W,H,to,draw)=>{x.save();x.beginPath();x.rect(X,Y,W,H);x.clip();x.translate(X,Y);draw({
    fill:(col,...pts)=>{x.fillStyle=col;x.beginPath();pts.forEach((p,i)=>x[i?'lineTo':'moveTo'](...to(...p)));x.closePath();x.fill()},
    text:(t,f,y,h,col,o={})=>{x.save();x.translate(...to(f,y));if(o.up)x.rotate(o.up);if(o.lean)x.transform(1,0,-o.lean,1,0,0);x.font=(o.font||'italic 900')+' '+h*k+'px "Arial Narrow",system-ui,sans-serif';const w=x.measureText(t).width,m=(o.max||9)*k;if(w>m)x.scale(m/w,1);if(o.line){x.strokeStyle=o.line;x.lineWidth=h*k*.16;x.lineJoin='round';x.strokeText(t,0,0)}x.fillStyle=col;x.fillText(t,0,0);x.restore()}});x.restore()};
  const L=this.LOOK[K.name],q=Math.PI/2;
  for(const s of[1,-1])area(0,s>0?0:540,1672,540,(f,y)=>[(2.2+s*f)*k,(1.5-y)*k],p=>L.side(p,K,s));
  area(0,1080,1672,722,(f,l)=>[(2.2-f)*k,(.95+l)*k],p=>L.top({...p,text:(t,f,l,h,col,o={})=>p.text(t,f,l,h,col,{up:o.back?-q:q,...o})},K));
  area(1672,1024,376,722,(l,y)=>[(y-.15)*k,(.95-l)*k],p=>L.tail({...p,text:(t,l,y,h,col,o)=>p.text(t,l,y,h,col,{up:q,...o})},K));
  const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=8;return t},
 LOOK:{
  // northern lights: yellow peaks breaking over the blue, white behind them
  Borealis:{side(p,K){const Y=K.a,W='#f3f5f9';p.fill('#071f6b',[2.2,.1],[-2.2,.1],[-2.2,.42],[.2,.36],[2.2,.5]);
    p.fill(W,[.86,.1],[.70,.62],[.36,.40],[.02,.86],[-.34,.47],[-.72,1.0],[-1.08,.62],[-1.5,1.12],[-2.2,.86],[-2.2,.70],[-1.5,.90],[-1.06,.42],[-.74,.76],[-.36,.22],[-.02,.60],[.34,.18],[.60,.36],[.66,.1]);
    p.fill(Y,[.80,.1],[.66,.54],[.35,.31],[.02,.77],[-.35,.38],[-.72,.92],[-1.08,.54],[-1.5,1.03],[-2.2,.80],[-2.2,.62],[-1.5,.82],[-1.06,.34],[-.74,.68],[-.36,.14],[-.02,.52],[.34,.10]);
    plateOf(p,K,.40,.68);p.text('KESTREL',-1.86,.62,.08,'#fff',{max:.24});p.text('TAIGA FM',1.84,.56,.06,'#fff',{max:.22})},
   top(p,K){const Y=K.a;p.fill('#071f6b',[2.2,-.95],[1.84,-.95],[1.70,0],[1.84,.95],[2.2,.95]);p.fill('#f3f5f9',[1.10,-.95],[1.46,-.48],[1.20,-.30],[1.52,0],[1.20,.30],[1.46,.48],[1.10,.95],[.98,.95],[1.22,.5],[1.02,.3],[1.32,0],[1.02,-.3],[1.22,-.5],[.98,-.95]);p.text('KESTREL',1.635,0,.15,'#fff',{max:.8});
    p.fill('#0a0c12',[.33,-.8],[.33,.8],[.12,.8],[.12,-.8]);p.text(K.num,.215,.40,.11,Y);p.text('TAIGA FM',.215,-.08,.095,'#fff');
    p.fill(Y,[-.10,-.8],[-.34,-.2],[-.20,0],[-.34,.2],[-.10,.8],[-.26,.8],[-.52,.2],[-.38,0],[-.52,-.2],[-.26,-.8]);p.text(K.num,-.66,0,.26,'#fff',{back:1});p.text('BELMARE',-1.80,0,.12,'#fff',{back:1})},
   tail(p,K){p.text('BOREALIS',0,.79,.075,K.a,{max:.6})}},
  // black, with a white and a red blade cut across the flank
  Ember:{side(p,K){const R=K.a,W='#f2f2f0';p.fill(W,[-.20,1.2],[-.62,.1],[-1.0,.1],[-.72,.70],[-1.9,.78],[-2.2,1.02],[-2.2,1.2]);p.fill(K.paint,[-.86,1.2],[-1.0,.90],[-1.72,.94],[-1.9,1.2]);p.fill(R,[.42,1.2],[-.06,.1],[-.52,.1],[-.10,1.2]);p.fill(R,[.70,1.2],[.22,.1],[.12,.1],[.58,1.2]);
    p.fill(R,[2.2,.62],[1.2,.98],[1.2,1.04],[2.2,.72]);plateOf(p,K,.40,.68,'#c5161b');p.text('SALTGATE',-1.42,.865,.085,'#111',{max:.55,font:'900'});p.text('KESTREL',1.80,.57,.06,'#fff',{max:.22});p.text('TAIGA FM',-.31,.42,.08,'#fff',{max:.34})},
   top(p,K){const R=K.a,W='#f2f2f0';p.fill(W,[2.2,.10],[1.0,.62],[1.0,.34],[2.2,-.10]);p.fill(R,[2.2,-.16],[1.0,.26],[1.0,-.02],[2.2,-.38]);
    p.fill('#0a0a0c',[.37,-.8],[.37,.8],[.16,.8],[.16,-.8]);p.text('KESTREL TYRES',.255,0,.09,'#fff');
    p.fill(W,[.16,.62],[-1.3,.62],[-1.3,.30],[.16,.30]);p.fill(R,[.16,.24],[-1.3,.24],[-1.3,-.06],[.16,-.06]);p.text(K.num,-.72,-.32,.26,'#ff9a1f',{back:1})},
   tail(p,K){p.fill(K.a,[-.95,.70],[.95,.80],[.95,.74],[-.95,.64]);p.text('EMBER',0,.86,.07,'#fff')}},
  // ice blue, black and hot orange, broken into facets
  Frostbite:{side(p,K){const O=K.a,B='#0e1016';p.fill(B,[2.2,.1],[2.2,.60],[1.72,.74],[1.40,.30],[.90,.34],[.40,.1]);p.fill(O,[2.2,.62],[1.72,.78],[1.52,.92],[2.2,.74]);
    p.fill(O,[-.30,1.2],[-.74,.1],[-1.50,.1],[-1.18,.80],[-1.55,1.2]);p.fill(B,[-.74,.1],[-.60,.46],[-1.34,.42],[-1.50,.1]);p.fill('#dfeaff',[-.12,1.2],[-.58,.1],[-.68,.1],[-.24,1.2]);p.fill(B,[-1.55,1.2],[-1.42,1.0],[-2.2,.86],[-2.2,1.2]);
    plateOf(p,K,.40,.68);p.text('FROSTHOLM',-.16,.44,.10,'#fff',{max:.62,line:B});p.text('KESTREL',-1.80,.66,.07,B,{max:.2});p.text('TAIGA FM',1.82,.585,.055,'#fff',{max:.22})},
   top(p,K){const O=K.a,B='#0e1016';p.fill(B,[2.2,-.40],[1.0,-.66],[1.0,.66],[2.2,.40]);p.fill(O,[1.48,-.95],[1.36,-.12],[1.60,.10],[1.42,.95],[1.0,.95],[1.0,-.95]);p.text('FROSTHOLM',1.64,0,.13,'#fff',{max:.8,line:B});
    p.fill('#0a0c12',[.39,-.8],[.39,.8],[.18,.8],[.18,-.8]);p.text(K.num,.275,.42,.10,O);p.text('TAIGA FM',.275,-.06,.09,'#fff');
    p.fill(O,[.18,-.8],[-.42,-.8],[-.16,-.15],[-.40,.1],[-.10,.8],[.18,.8]);p.fill(B,[-1.0,-.8],[-.86,0],[-1.02,.8],[-2.2,.8],[-2.2,-.8]);p.text(K.num,-.60,0,.26,B,{back:1})},
   tail(p,K){p.fill('#0e1016',[-.95,.1],[.95,.1],[.95,.62],[-.95,.62]);p.text('FROSTBITE',0,.86,.07,'#0e1016',{max:.6})}},
  Police:{side(p,K){const B=K.a,Y='#dfe21c';for(let i=0;i<9;i++)for(const j of[0,1])p.fill((i+j)%2?B:Y,[1.05-i*.24,.56+j*.15],[.81-i*.24,.56+j*.15],[.81-i*.24,.71+j*.15],[1.05-i*.24,.71+j*.15]);p.fill('#fff',[.57,.56],[-.63,.56],[-.63,.86],[.57,.86]);p.text('POLICE',-.03,.70,.22,B,{font:'900',max:.9})},
   top(p,K){p.text('POLICE',1.63,0,.15,K.a,{font:'900',max:.8});p.fill(K.a,[.33,-.8],[.33,.8],[.12,.8],[.12,-.8]);p.text('POLICE',.22,0,.10,'#fff',{font:'900'});p.text('POLICE',-.55,0,.22,K.a,{font:'900',back:1})},tail(p,K){p.text('POLICE',0,.79,.08,K.a,{font:'900'})}}},
 // The sheet over the paint: which side of the car a point faces picks its place.
 wrap(m,map){const old=m.onBeforeCompile,key=m.customProgramCacheKey();m.onBeforeCompile=s=>{old(s);s.uniforms.livery={value:map};s.fragmentShader='uniform sampler2D livery;\n'+s.fragmentShader.replace('#include <color_fragment>',`{ vec3 ln = normalize( vPN ), lx = dFdx( vP ), ly = dFdy( vP ); vec2 at, gx, gy; const float K = ${this.PX.toFixed(1)};
  if ( ln.y > 0.56 ) { at = vec2( 2.2 + vP.z, 0.95 - vP.x ) * K + vec2( 0.0, 1080.0 ); gx = vec2( lx.z, - lx.x ); gy = vec2( ly.z, - ly.x ); }
  else if ( abs( ln.x ) > abs( ln.z ) * 0.8 ) { float e = sign( vP.x ); at = vec2( 2.2 - e * vP.z, 1.5 - vP.y ) * K + vec2( 0.0, e > 0.0 ? 0.0 : 540.0 ); gx = vec2( - e * lx.z, - lx.y ); gy = vec2( - e * ly.z, - ly.y ); }
  else { float e = - sign( vP.z ); at = vec2( vP.y - 0.15, 0.95 - e * vP.x ) * K + vec2( 1672.0, e > 0.0 ? 0.0 : 1024.0 ); gx = vec2( lx.y, - e * lx.x ); gy = vec2( ly.y, - e * ly.x ); }
  const vec2 F = vec2( 1.0, -1.0 ) / 2048.0; diffuseColor.rgb *= sRGBToLinear( textureGrad( livery, vec2( 0.0, 1.0 ) + at * F, gx * K * F, gy * K * F ) ).rgb; if ( ! gl_FrontFacing ) diffuseColor.rgb = vec3( 0.012 ); /* bare inside */ }
#include <color_fragment>`)};m.customProgramCacheKey=()=>key+'livery';return m},
 // A packed part of cardata.js, turned from facing +z to facing -z. The shade is contact shadow.
 geo(text){const b=Uint8Array.from(atob(text),c=>c.charCodeAt(0)),v=new DataView(b.buffer),n=v.getUint16(0,true),t=v.getUint16(2,true),P=new Float32Array(n*3),N=new Float32Array(n*3),C=new Float32Array(n*3),I=new Uint16Array(t*3);
  for(let i=0;i<n*3;i++){const s=i%3===1?1:-1;P[i]=s*v.getInt16(4+i*2,true)/8000;N[i]=s*v.getInt8(4+n*6+i)/127;C[i]=v.getUint8(4+n*9+(i/3|0))/255}for(let i=0;i<t*3;i++)I[i]=v.getUint16(4+n*10+i*2,true);
  const g=new THREE.BufferGeometry();for(const[k,a]of[['position',P],['normal',N],['color',C]])g.setAttribute(k,new THREE.BufferAttribute(a,3));g.setIndex(new THREE.BufferAttribute(I,1));return g},
 geos:{},
 parts(id,part){return this.geos[id+part]||(this.geos[id+part]=Object.entries(CarData[id][part]).map(([m,t])=>[m,this.geo(t)]))},
 make(kind){const K=kind===3?this.POLICE:this.KINDS[kind],std=o=>new THREE.MeshStandardMaterial(o),D=THREE.DoubleSide,F=1.28,HY=.35,lin=this.lin,g=K.gl,c3=o=>std({vertexColors:true,side:D,...o}),M={
   trim:Surf.add(std({color:lin('#16171a'),roughness:.58,metalness:.1,side:D}),{scale:.8,bump:.25,rough:.3,grime:.9}),dark:std({color:lin('#0b0c0e'),roughness:.85,side:D}),steel:Surf.add(std({color:lin('#8b8f96'),roughness:.34,metalness:.95}),{scale:1.6,bump:.12,rough:.4}),
   suit:std({color:lin('#c9ced6'),roughness:.7}),helmet:new THREE.MeshPhysicalMaterial({color:lin(K.a),roughness:.3,clearcoat:1})};
  // the outside, by the names Blender gave its materials
  const X={paint:this.wrap(Surf.add(new THREE.MeshPhysicalMaterial({vertexColors:true,color:0xffffff,metalness:.12,roughness:.36,clearcoat:1,clearcoatRoughness:.05,side:D}),{scale:.42,bump:.03,rough:.14,grime:.72}),this.livery(K)),
   carbon:Surf.add(c3({color:lin('#17181b'),roughness:.42,metalness:.25}),{scale:1.1,bump:.12,rough:.25,grime:.7}),trim:Surf.add(c3({color:lin('#16171a'),roughness:.6,metalness:.1}),{scale:.8,bump:.25,rough:.3,grime:.9}),dark:c3({color:lin('#08090a'),roughness:.9}),
   steel:Surf.add(c3({color:lin('#8b8f96'),roughness:.34,metalness:.9}),{scale:1.6,bump:.12,rough:.4}),rubber:Surf.add(c3({color:lin('#18181a'),roughness:.92}),{scale:1.9,bump:.4,rough:.2,grime:.55}),alloy:Surf.add(c3({color:lin(K.rim),metalness:.7,roughness:.34}),{scale:1.3,bump:.06,rough:.3,grime:.25}),
   glass:std({color:lin('#0c141b'),metalness:.6,roughness:.04,transparent:true,opacity:.66,side:D}),lamp:c3({color:0x555555,emissive:lin('#fff3d8'),emissiveIntensity:1.7,roughness:.15}),tail:c3({color:lin('#400'),emissive:lin('#ff1808'),emissiveIntensity:1.1,roughness:.18}),amber:c3({color:lin('#c25a00'),roughness:.2}),
   plate:c3({color:lin('#d9dcd8'),roughness:.5}),accent:c3({color:lin(K.a),roughness:.55})};
  X.banner=X.paint;const car=new THREE.Group(),body=new THREE.Group(),driver=new THREE.Group(),crew=new THREE.Group();car.add(body);const add=(geo,m,x=0,y=0,z=0)=>{const q=new THREE.Mesh(geo,m);q.position.set(x,y,z);body.add(q);return q};
  // inside: cage, seats, driver, wheel
  const c=(a,b,r=.02)=>add(this.bar(a,b,r),M.steel),hw=g.w1-.07,hy=g.y-.05;for(const s of[-1,1]){c([s*.6,.5,.3],[s*hw,hy,.28]);c([s*hw,hy,.28],[s*hw,hy,-g.f1+.08]);c([s*hw,hy,.28],[s*.55,.85,1.0])}c([-hw,hy,.28],[hw,hy,.28]);c([-hw,hy,.28],[.6,.5,.3],.016);c([hw,hy,.28],[-.6,.5,.3],.016);
  for(const x of[-.32,.32]){const add=(geo,m,x=0,y=0,z=0)=>{const q=new THREE.Mesh(geo,m);q.position.set(x,y,z);(x0<0?(m!==M.trim?crew:driver):body).add(q);return q},x0=x;add(this.box(.42,.62,.12,.05),M.trim,x,.82,.2).rotation.x=.18;add(new THREE.SphereGeometry(.135,20,14).scale(.95,1.08,1.05),M.helmet,x,g.y-.24,.06);add(this.box(.2,.07,.03,.01),M.dark,x,g.y-.23,-.075);add(new THREE.CylinderGeometry(.16,.19,.34,14).scale(1.15,1,.7),M.suit,x,.9,.08)}
  for(const[g,x,y,z]of[[new THREE.TorusGeometry(.15,.016,8,24).rotateX(-.35),-.32,.92,-.32],[this.box(1.3,.12,.3,.04),0,.9,-.62]]){const q=new THREE.Mesh(g,M.trim);q.position.set(x,y,z);driver.add(q)}
  add(this.box(1.06,.5,3.5,.05),M.dark,0,.5,0);
  let lights=null;if(K.police){lights=['#1238ff','#ff1414'].map(c=>std({color:this.lin(c).multiplyScalar(.25),emissive:this.lin(c),emissiveIntensity:.3,roughness:.2}));add(this.box(1.08,.05,.24,.02),M.trim,0,g.y+.03,.1);add(this.box(.46,.1,.2,.03),lights[0],-.28,g.y+.09,.1);add(this.box(.46,.1,.2,.03),lights[1],.28,g.y+.09,.1);for(const x of[-.32,.32])add(this.box(.05,.46,.05,.015),M.trim,x,.47,-2.15);for(const y of[.36,.60])add(this.box(1.0,.05,.05,.015),M.trim,0,y,-2.16)}
  this.weld(body);const fit=(to,id,part)=>{const glass=new THREE.Group();to.add(glass);for(const[n,geo]of this.parts(id,part)){const q=new THREE.Mesh(geo,X[n]);q.castShadow=n!=='glass';q.receiveShadow=true;(n==='glass'||n==='banner'?glass:to).add(q)}return glass};
  const glass=fit(body,K.model,'body');if(!K.police)fit(body,K.model,'aero');this.weld(driver);this.weld(crew);driver.add(crew);body.add(driver);
  const wheels=[],steer=[];for(const z of[-F,F])for(const x of[-1,1]){const piv=new THREE.Group();piv.position.set(x*.745,HY,z);car.add(piv);const cal=new THREE.Mesh(this.box(.07,.13,.07,.015),X.accent);cal.position.set(x*.02,.02,z<0?.13:-.13);piv.add(cal);const w=new THREE.Group(),face=new THREE.Group();fit(face,K.model,'wheel');if(x>0)face.rotation.y=Math.PI;w.add(face);piv.add(w);wheels.push(w);if(z<0)steer.push(piv)}
  return{crew,roof:g.y,glass,driver,lights,name:K.name,num:K.num,color:K.paint,root:car,body,wheels,steer}}
};
// The white panel on the door with the start number.
function plateOf(p,K,f,y,col='#111'){p.fill('#f4f5f3',[f+.21,y-.20],[f-.21,y-.20],[f-.21,y+.20],[f+.21,y+.20]);p.fill('#15161a',[f+.21,y+.12],[f-.21,y+.12],[f-.21,y+.20],[f+.21,y+.20]);p.text('GOLDEN RALLY',f,y+.158,.05,'#ffc93c',{max:.38,font:'900'});p.text(K.num,f,y-.045,.27,col,{font:'900',max:.36})}
