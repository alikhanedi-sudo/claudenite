'use strict';
// Hard-surface rally cars: bevelled extrusions, cut wheel arches, separate panels, cage, wing and wheels. Model faces -z.
const Cars={
 lin:h=>new THREE.Color(h).convertSRGBToLinear(),
 // side profile [z (front positive), y] extruded across the car
 slab(pts,width,bevel,arches){const s=new THREE.Shape();s.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)s.lineTo(pts[i][0],pts[i][1]);
  if(arches)for(const z of arches)s.absarc(z,.35,.425,-.21,Math.PI+.21,false);
  s.closePath();const g=new THREE.ExtrudeGeometry(s,{depth:width-bevel*2,bevelEnabled:true,bevelThickness:bevel,bevelSize:bevel,bevelOffset:-bevel,bevelSegments:2,curveSegments:14});g.translate(0,0,-(width-bevel*2)/2);g.rotateY(Math.PI/2);return g},
 taper(g,y0,y1,k){const a=g.attributes.position;for(let i=0;i<a.count;i++){const t=clamp((a.getY(i)-y0)/(y1-y0),0,1);a.setX(i,a.getX(i)*(1-t*k))}g.computeVertexNormals();return g},
 box(w,h,d,b=.025){const s=new THREE.Shape(),x=w/2-b,y=h/2-b;s.moveTo(-x,-y);s.lineTo(x,-y);s.lineTo(x,y);s.lineTo(-x,y);s.closePath();const g=new THREE.ExtrudeGeometry(s,{depth:Math.max(.001,d-b*2),bevelThickness:b,bevelSize:b,bevelSegments:1});g.translate(0,0,-(d-b*2)/2);return g},
 bar(a,b,r){const v=new THREE.Vector3(...b).sub(new THREE.Vector3(...a)),g=new THREE.CylinderGeometry(r,r,v.length(),8);g.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),v.clone().normalize())));g.translate((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);return g},
 decal(num,a,b){const c=document.createElement('canvas');c.width=1024;c.height=192;const x=c.getContext('2d');x.fillStyle=a;x.beginPath();x.moveTo(20,150);x.lineTo(700,40);x.lineTo(840,40);x.lineTo(180,170);x.fill();x.fillStyle=b;x.beginPath();x.moveTo(220,180);x.lineTo(900,60);x.lineTo(980,60);x.lineTo(330,188);x.fill();
  if(num.length>2){x.clearRect(0,0,1024,192);x.fillStyle=a;x.fillRect(0,30,1024,132);x.fillStyle='#fff';x.font='900 112px system-ui,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(num,512,100);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=8;return t}
  x.fillStyle='#fff';x.fillRect(424,26,190,140);x.fillStyle='#111';x.font='900 118px system-ui,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(num,519,101);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=8;return t},
 // smooth surface from a function; cells can be sent to different materials
 grid(us,vs,fn,pick){const P=[],T=[],I={},nu=us.length;for(const v of vs)for(const u of us){P.push(...fn(u,v));T.push(u,v)}for(let j=0;j<vs.length-1;j++)for(let i=0;i<nu-1;i++){const k=pick?pick((us[i]+us[i+1])/2,(vs[j]+vs[j+1])/2):0;if(k===null)continue;const p=j*nu+i;(I[k]=I[k]||[]).push(p,p+1,p+nu,p+1,p+nu+1,p+nu)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(T,2));g.setIndex(Object.values(I).flat());g.computeVertexNormals();if(!pick)return g;const o={};for(const k in I){const q=o[k]=g.clone();q.setIndex(I[k])}return o},
 span:(a,b,n)=>Array.from({length:n+1},(_,i)=>a+(b-a)*i/n),
 // one mesh per material, so a detailed car costs few draw calls
 weld(group){const by=new Map();group.updateMatrixWorld(true);const inv=group.matrixWorld.clone().invert();for(const m of[...group.children]){const g=(m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone()).applyMatrix4(inv.clone().multiply(m.matrixWorld));if(!by.has(m.material))by.set(m.material,[]);by.get(m.material).push(g);group.remove(m)}
  for(const[mat,gs]of by){const g=new THREE.BufferGeometry();for(const[k,z]of[['position',3],['normal',3],['uv',2]]){const n=gs.reduce((a,q)=>a+q.attributes.position.count*z,0),A=new Float32Array(n);let o=0;for(const q of gs){if(q.attributes[k])A.set(q.attributes[k].array,o);o+=q.attributes.position.count*z}g.setAttribute(k,new THREE.BufferAttribute(A,z))}const m=new THREE.Mesh(g,mat);m.castShadow=!mat.transparent;m.receiveShadow=true;group.add(m)}return group},
 wheel(M,style){const g=new THREE.Group(),add=(geo,m)=>{g.add(new THREE.Mesh(geo,m))},ax=(r,l,x,n=24,r2)=>new THREE.CylinderGeometry(r2||r,r,l,n).rotateZ(Math.PI/2).translate(x,0,0);
  const prof=[[.215,-.12],[.225,-.135],[.29,-.145],[.325,-.128],[.343,-.09],[.343,.09],[.325,.128],[.29,.145],[.225,.135],[.215,.12]].map(p=>new THREE.Vector2(...p));add(new THREE.LatheGeometry(prof,40).rotateZ(Math.PI/2),M.rubber);
  for(let i=0;i<30;i++){const a=i/30*Math.PI*2;for(const[x,o,w]of[[-.088,0,.066],[0,.1,.07],[.088,0,.066]])add(this.box(w,.022,.044,.006).translate(0,.349,0).rotateY(x?x*2:0).translate(x,0,0).rotateX(a+o),M.rubber)}
  for(const s of[-1,1])add(new THREE.TorusGeometry(.262,.006,6,40).rotateY(Math.PI/2).translate(s*.146,0,0),M.trim);
  add(new THREE.CylinderGeometry(.216,.205,.23,32,1,true).rotateZ(Math.PI/2),M.rim);add(ax(.165,.022,0,32),M.steel);add(ax(.09,.05,0),M.dark);
  for(const s of[-1,1]){add(new THREE.TorusGeometry(.212,.013,8,40).rotateY(Math.PI/2).translate(s*.122,0,0),M.rim);const n=[5,6,8][style],W=[.05,.034,.026][style];
   for(let i=0;i<n;i++)for(const o of style===0?[-.13,.13]:[0])add(this.box(.026,.165,style===0?.03:W,.007).rotateZ(s*.16).translate(s*.103,.128,0).rotateX(i/n*Math.PI*2+o),M.rim);
   add(ax(.058,.05,s*.1,20),M.rim);add(ax(.024,.03,s*.13,12),M.dark);for(let i=0;i<5;i++)add(ax(.008,.02,s*.127,6).translate(0,Math.cos(i*1.2566)*.04,Math.sin(i*1.2566)*.04),M.steel)}return this.weld(g)},
 KINDS:[
  // saloon with a tall wing
  {name:'Borealis',num:'7',paint:'#0d3fae',a:'#ffc420',b:'#eef2f8',rim:'#c9972e',W:.80,flare:.085,top:[[-2.02,.8],[-1.92,.95],[-1.72,1.0],[-1.1,1.01],[.5,.985],[.85,.955],[1.45,.88],[1.8,.79],[1.96,.7],[2.04,.6]],gl:{f0:.86,f1:.14,b0:-1.32,b1:-.78,w0:.735,w1:.565,y:1.43,B:.5,C:.9},wing:'high',lamp:'wide',pods:4,scoop:1},
  // eighties coupe: square shoulders, boxed arches
  {name:'Ember',num:'23',paint:'#b3140a',a:'#f2f2ee',b:'#15151a',rim:'#e9e9e6',W:.79,flare:.115,box:1,top:[[-1.96,.86],[-1.9,.95],[-1.6,.975],[-1.0,.98],[.4,.95],[.8,.92],[1.5,.85],[1.85,.78],[1.97,.72],[2.02,.62]],gl:{f0:.8,f1:.2,b0:-1.72,b1:-.72,w0:.72,w1:.585,y:1.36,B:.62,C:.99},wing:'duck',lamp:'round',pods:4,scoop:0},
  // modern hatchback
  {name:'Frostbite',num:'41',paint:'#dfe5ec',a:'#10a7a0',b:'#1c2030',rim:'#24272d',W:.82,flare:.10,top:[[-1.86,.84],[-1.8,.98],[-1.6,1.04],[-1.0,1.05],[.6,1.02],[.95,.985],[1.45,.91],[1.78,.8],[1.93,.69],[2.0,.58]],gl:{f0:1.0,f1:.16,b0:-1.72,b1:-1.42,w0:.755,w1:.58,y:1.5,B:.42,C:.86},wing:'roof',lamp:'slim',pods:0,scoop:1}],
 // police: same saloon body, own livery, light bar
 POLICE:{name:'Police',num:'POLICE',police:1,paint:'#e6e9ee',a:'#16306e',b:'#16306e',rim:'#3a3d42',W:.80,flare:.05,top:[[-2.02,.8],[-1.92,.95],[-1.72,1.0],[-1.1,1.01],[.5,.985],[.85,.955],[1.45,.88],[1.8,.79],[1.96,.7],[2.04,.6]],gl:{f0:.86,f1:.14,b0:-1.32,b1:-.78,w0:.735,w1:.565,y:1.43,B:.5,C:.9},wing:'none',lamp:'wide',pods:0,scoop:0},
 make(kind){const K=kind===3?this.POLICE:this.KINDS[kind],std=o=>new THREE.MeshStandardMaterial(o),D=THREE.DoubleSide,F=1.28,R=.43,HY=.35,M={
   paint:Surf.add(new THREE.MeshPhysicalMaterial({color:this.lin(K.paint),metalness:.42,roughness:.34,clearcoat:1,clearcoatRoughness:.05,side:D}),{scale:.42,bump:.045,rough:.16,grime:1}),
   trim:Surf.add(std({color:this.lin('#16171a'),roughness:.58,metalness:.1,side:D}),{scale:.8,bump:.25,rough:.3,grime:.9}),dark:std({color:this.lin('#0b0c0e'),roughness:.85,side:D}),steel:Surf.add(std({color:this.lin('#8b8f96'),roughness:.34,metalness:.95}),{scale:1.6,bump:.12,rough:.4}),
   rubber:Surf.add(std({color:this.lin('#131313'),roughness:.9}),{scale:1.9,bump:.5,rough:.25,grime:.75}),rim:Surf.add(std({color:this.lin(K.rim),metalness:.85,roughness:.3}),{scale:1.3,bump:.08,rough:.35,grime:.35}),
   glass:std({color:this.lin('#0c141b'),metalness:.6,roughness:.04,transparent:true,opacity:.66,side:D}),lens:std({color:this.lin('#dfe9f2'),metalness:.5,roughness:.03,transparent:true,opacity:.28}),
   lamp:std({color:0x333333,emissive:this.lin('#fff0cc'),emissiveIntensity:1.9,roughness:.2}),tail:std({color:this.lin('#400'),emissive:this.lin('#ff1808'),emissiveIntensity:1.1,roughness:.18}),amber:std({color:this.lin('#b35300'),roughness:.2}),
   suit:std({color:this.lin('#c9ced6'),roughness:.7}),helmet:new THREE.MeshPhysicalMaterial({color:this.lin(K.a),roughness:.3,clearcoat:1}),decal:Surf.add(std({map:this.decal(K.num,K.a,K.b),transparent:true,roughness:.36,side:D,polygonOffset:true,polygonOffsetFactor:-2}),{scale:.42,bump:.04,rough:.15,grime:.95})};
  const car=new THREE.Group(),body=new THREE.Group(),driver=new THREE.Group(),crew=new THREE.Group();car.add(body);const add=(geo,m,x=0,y=0,z=0)=>{const q=new THREE.Mesh(geo,m);q.position.set(x,y,z);body.add(q);return q};
  // ---- body skin: f runs forward, z = -f ----
  const f1=K.top[K.top.length-1][0],f0=K.top[0][0],top=f=>{const t=K.top;let i=0;while(i<t.length-2&&f>t[i+1][0])i++;const s=j=>j<=0||j>=t.length-1?(t[clamp(j+1,1,t.length-1)][1]-t[clamp(j,1,t.length-1)-(j>0?1:1)][1])/(t[clamp(j+1,1,t.length-1)][0]-t[clamp(j,1,t.length-1)-1][0]):(t[j+1][1]-t[j-1][1])/(t[j+1][0]-t[j-1][0]),h=t[i+1][0]-t[i][0],u=clamp((f-t[i][0])/h,0,1),u2=u*u,u3=u2*u;return t[i][1]*(2*u3-3*u2+1)+t[i+1][1]*(3*u2-2*u3)+h*(s(i)*(u3-2*u2+u)+s(i+1)*(u3-u2))};
  const sideX=(f,y)=>{const t=top(f),v=clamp((y-.25)/(t-.25),0,1),e=clamp(((f>0?f/f1:f/f0)-.7)/.3,0,1),b=(q)=>Math.exp(-Math.pow((f-q)/.5,K.box?8:4));let x=K.W-.17*Math.pow(e,2.4)-.03*(2*v-.8)**2-.075*smooth(.8,1,v)**2;x+=.016*Math.exp(-(((v-.68)/.05)**2));x-=.022*Math.exp(-(((v-.42)/.16)**2))*smooth(.95,.6,Math.abs(f));return x+K.flare*Math.max(b(F),b(-F))*(K.box?smooth(.93,.84,v):smooth(1,.5,v))*(1-e*.6)};
  const low=f=>{for(const q of[F,-F]){const d=Math.abs(f-q);if(d<R)return HY+Math.sqrt(R*R-d*d)}return .245+.05*smooth(1.75,2.05,Math.abs(f))};
  const fs=[f0,...this.span(f0+.03,-F-R,7),...this.span(-F-R+.001,-F+R-.001,22),...this.span(-F+R,F-R,18),...this.span(F-R+.001,F+R-.001,22),...this.span(F+R,f1-.03,7),f1];
  for(const s of[-1,1]){add(this.grid(fs,this.span(0,1,13),(f,v)=>{const l=low(f),y=lerp(l,top(f),v);return[s*sideX(f,y),y,-f]}),M.paint);
   for(const q of[F,-F]){const rows=[[-.3,R-.004],[.006,R-.004],[.022,R+.004],[.024,R+.045],[.004,R+.06]];add(this.grid(this.span(-.17,Math.PI+.17,30),[0,1,2,3,4],(a,j)=>{const[o,r]=rows[j],f=q+Math.cos(a)*r,y=HY+Math.sin(a)*r;return[s*(sideX(f,Math.max(y,.26))+o),y,-f]}),K.box?M.paint:M.trim);
    add(this.box(.27,.34,.018,.004),q>0?M.trim:M.helmet,s*.74,.24,-q+.47).rotation.x=.08}
   add(this.grid(this.span(-F+R+.02,F-R-.02,8),[0,1,2,3],(f,j)=>{const[o,y]=[[-.1,.2],[.035,.2],[.045,.27],[.004,.315]][j];return[s*(sideX(f,.3)+o),y,-f]}),M.trim);
   // shut lines, handle, fuel cap, livery that follows the panel
   const line=(pts,r=.0045)=>{for(let i=0;i<pts.length-1;i++){const[a,b]=[pts[i],pts[i+1]].map(([f,y])=>[s*(sideX(f,y)+.0005),y,-f]);add(this.bar(a,b,r),M.dark)}},vs=(f,a,b)=>this.span(a,b,8).map(y=>[f,y]);line(vs(.74,.33,top(.74)-.03));line(vs(-.42,.33,top(-.42)-.02));line(this.span(-.42,.74,8).map(f=>[f,.33]));if(!K.box&&K.wing==='high')line([...vs(-.78,.5,top(-.9)-.02)]);
   add(this.box(.025,.022,.15,.006),M.trim,s*(sideX(-.28,.85)+.012),.85,.28);add(new THREE.CylinderGeometry(.055,.055,.01,20).rotateZ(Math.PI/2),M.trim,s*sideX(-1.05,.88),.88,1.05);
   const g=this.grid(this.span(0,1,20),this.span(0,1,6),(u,v)=>{const f=lerp(-.80,.80,u),y=lerp(.42,.80,v);return[s*(sideX(f,y)+.004),y,-f]});if(s>0)for(let i=0,a=g.attributes.uv;i<a.count;i++)a.setX(i,a.getX(i));else for(let i=0,a=g.attributes.uv;i<a.count;i++)a.setX(i,1-a.getX(i));add(g,M.decal).castShadow=false;
   // mirror on its stalk
   add(this.bar([s*.7,.99,-.6],[s*.86,1.05,-.62],.013),M.trim);add(new THREE.SphereGeometry(.085,16,10).scale(1.05,.72,.62),M.paint,s*.91,1.06,-.63);add(this.box(.14,.085,.012,.004),M.steel,s*.91,1.06,-.578)}
  // bonnet, scuttle and boot in one crowned skin; nose and tail caps
  const crown=(x,f)=>.05*(1-x*x)+(f>.9?.012*Math.exp(-(((Math.abs(x)-.55)/.07)**2)):0);
  {const g=K.gl,fc=[...fs,g.f0-.06,g.b0+.1].sort((a,b)=>a-b);add(this.grid(fc,[-1,-.96,-.86,...this.span(-.75,.75,13),.86,.96,1],(f,x)=>[x*sideX(f,top(f)),top(f)+crown(x,f)*smooth(f1+.02,f1-.35,f)*smooth(f0-.02,f0+.2,f),-f],/* open under the cabin, so there is an inside */(f,x)=>f<g.f0-.06&&f>g.b0+.1&&Math.abs(x)<.86?null:'p').p,M.paint)}
  for(const f of[f1,f0]){const d=f>0?1:-1,bow=x=>d*.085*(1-x*x);add(this.grid(this.span(-1,1,20),this.span(0,1,8),(x,v)=>{const y=lerp(low(f),top(f),v);return[x*sideX(f,y),y,-(f+bow(x)*Math.sin(Math.min(1,v*1.25+.2)*Math.PI*.5)*(1-.45*v))]}),M.paint)}
  // ---- cabin: one ring lofted upwards; pillars, seals and glass are cells of the same surface ----
  const g=K.gl,seg=[...this.span(0,1,12),...this.span(1,2,30).slice(1),...this.span(2,3,12).slice(1),...this.span(3,4,30).slice(1)],ring=(u,q)=>{const w=lerp(g.w0,g.w1,q)+.02*Math.sin(q*Math.PI),a=lerp(g.f0,g.f1,q),b=lerp(g.b0,g.b1,q),y=lerp(.95,g.y,q),t=u%1,k=Math.floor(u);let x,f;
   if(u<=1){x=lerp(1,-1,u);f=a+.09*(1-x*x)}else if(u<=2){x=-1;f=lerp(a,b,u-1)}else if(u<=3){x=lerp(-1,1,u-2);f=b-.06*(1-x*x)}else{x=1;f=lerp(b,a,u-3)}
   const e=u<=1||(u>2&&u<=3)?0:.022*(1-(2*((u-1)%2)-1)**2);return[x*(w+e),y+(u<=1||(u>2&&u<=3)?.035*(1-x*x)*q:0),-f]};
  const cab=this.grid(seg,[0,.07,.3,.55,.8,.91,1],ring,(u,q)=>{if(q<.07)return'trim';if(q>.91)return'paint';const t=u<1?u:u<2?u-1:u<3?u-2:4-u;if(u<1||(u>2&&u<3))return Math.min(t,1-t)<.06?'paint':Math.min(t,1-t)<.09?'trim':'glass';if(t<.05)return'paint';if(t>g.C)return'paint';return Math.abs(t-g.B)<.035||t<.075||t>g.C-.025?'trim':'glass'});for(const k in cab)add(cab[k],M[k]);
  add(this.grid(this.span(-1,1,14),this.span(0,1,14),(x,v)=>{const w=g.w1,a=g.f1+.09*(1-x*x),b=g.b1-.06*(1-x*x);return[x*(w+.022*(1-(2*v-1)**2)),g.y+.035*(1-x*x)+.022*Math.sin(v*Math.PI)*(1-x*x*.6),-lerp(b,a,v)]}),M.paint);
  // inside: cage, seats, driver, wheel
  const c=(a,b,r=.02)=>add(this.bar(a,b,r),M.steel),hw=g.w1-.07,hy=g.y-.05;for(const s of[-1,1]){c([s*.6,.5,.3],[s*hw,hy,.28]);c([s*hw,hy,.28],[s*hw,hy,-g.f1+.08]);c([s*hw,hy,.28],[s*.55,.85,1.0])}c([-hw,hy,.28],[hw,hy,.28]);c([-hw,hy,.28],[.6,.5,.3],.016);c([hw,hy,.28],[-.6,.5,.3],.016);
  for(const x of[-.32,.32]){const add=(geo,m,x=0,y=0,z=0)=>{const q=new THREE.Mesh(geo,m);q.position.set(x,y,z);(x0<0?(m!==M.trim?crew:driver):body).add(q);return q},x0=x;add(this.box(.42,.62,.12,.05),M.trim,x,.82,.2).rotation.x=.18;add(new THREE.SphereGeometry(.135,20,14).scale(.95,1.08,1.05),M.helmet,x,g.y-.24,.06);add(this.box(.2,.07,.03,.01),M.dark,x,g.y-.23,-.075);add(new THREE.CylinderGeometry(.16,.19,.34,14).scale(1.15,1,.7),M.suit,x,.9,.08)}
  for(const[g,x,y,z]of[[new THREE.TorusGeometry(.15,.016,8,24).rotateX(-.35),-.32,.92,-.32],[this.box(1.3,.12,.3,.04),0,.9,-.62]]){const q=new THREE.Mesh(g,M.trim);q.position.set(x,y,z);driver.add(q)}
  add(this.box(1.06,.5,3.5,.05),M.dark,0,.5,0);add(this.box(1.25,.02,3.6,.006),M.steel,0,.225,0);
  // ---- nose ----
  const nf=f1+.05;add(this.box(.92,.15,.06,.02),M.dark,0,.545,-nf-.012);for(let i=0;i<5;i++)add(this.box(.9,.007,.02,.002),M.steel,0,.488+i*.028,-nf-.045);for(let i=0;i<9;i++)add(this.box(.006,.13,.02,.002),M.steel,-.4+i*.1,.545,-nf-.043);
  add(this.box(.98,.13,.08,.02),M.dark,0,.355,-nf-.02);for(const s of[-1,1]){add(this.box(.18,.1,.06,.02),M.dark,s*.56,.35,-f1-.03);add(new THREE.CylinderGeometry(.036,.036,.03,16).rotateX(Math.PI/2),M.lamp,s*.56,.35,-f1-.05);
   if(K.lamp==='round'){add(this.box(.36,.17,.09,.03),M.dark,s*.47,.6,-f1-.012);for(const x of[.39,.55]){add(new THREE.TorusGeometry(.066,.009,8,24),M.steel,s*x,.6,-f1-.062);add(new THREE.SphereGeometry(.062,18,10).scale(1,1,.35),M.lamp,s*x,.6,-f1-.05)}}
   else{const h=K.lamp==='slim'?.085:.13;add(this.box(.34,h+.03,.1,.03),M.dark,s*.48,.625,-f1+.015);add(this.box(.12,h*.75,.04,.015),M.lamp,s*.42,.625,-f1-.035);add(this.box(.1,h*.6,.04,.015),M.lamp,s*.55,.622,-f1-.03);add(this.box(.34,h+.02,.02,.008),M.lens,s*.48,.625,-f1-.055)}add(this.box(.03,.05,.05,.01),M.amber,s*.66,.62,-f1+.035);
   add(this.box(.05,.14,.32,.012),M.trim,s*.7,.3,-f1+.16);add(new THREE.TorusGeometry(.03,.009,6,16),M.helmet,s*.3,.3,-nf-.06)}
  add(this.box(1.42,.022,.36,.008),M.trim,0,.225,-f1+.05);
  for(let i=0;i<K.pods;i++){const x=(i-1.5)*.225;add(new THREE.CylinderGeometry(.093,.06,.1,24).rotateX(-Math.PI/2),M.trim,x,.765,-f1-.03);add(new THREE.TorusGeometry(.09,.008,8,24),M.steel,x,.765,-f1-.082);add(new THREE.SphereGeometry(.082,20,10).scale(1,1,.22),M.lamp,x,.765,-f1-.076)}if(K.pods)add(this.bar([-.42,.68,-f1-.01],[.42,.68,-f1-.01],.014),M.steel);
  // bonnet vents, pins, wipers
  for(const s of[-1,1]){const v=add(this.box(.24,.02,.34,.006),M.dark,s*.3,top(1.25)+.05,-1.25);v.rotation.x=-.12;for(let i=0;i<4;i++){const q=add(this.box(.23,.008,.045,.003),M.trim,s*.3,top(1.14+i*.075)+.063,-1.14-i*.075);q.rotation.x=.3}add(new THREE.CylinderGeometry(.018,.018,.012,12),M.steel,s*.42,top(1.72)+.035,-1.72);add(this.bar([s*.1+.12,1.0,-g.f0-.07],[s*.1-.22,1.13,-g.f0+.14],.006),M.dark)}
  // roof
  if(K.scoop){add(this.box(.4,.085,.46,.035),M.paint,0,g.y+.085,-g.f1+.3);add(this.box(.33,.05,.02,.006),M.dark,0,g.y+.09,-g.f1+.065)}add(this.bar([.3,g.y+.03,.55],[.3,g.y+.55,.75],.005),M.dark);
  // ---- tail ----
  const rz=-f0;add(this.box(1.05,.17,.06,.02),M.trim,0,.36,rz+.07);for(let i=0;i<5;i++)add(this.box(.012,.12,.1,.003),M.trim,-.32+i*.16,.29,rz+.09);
  for(const s of[-1,1]){if(K.lamp==='round')for(const x of[.42,.57]){add(new THREE.CylinderGeometry(.075,.075,.05,24).rotateX(Math.PI/2),M.dark,s*x,.7,rz+.035);add(new THREE.SphereGeometry(.064,18,8).scale(1,1,.35),M.tail,s*x,.7,rz+.058)}else{add(this.box(.3,.15,.07,.025),M.dark,s*.5,.71,rz+.02);add(this.box(.25,.045,.03,.01),M.tail,s*.5,.745,rz+.05);add(this.box(.12,.04,.03,.01),M.tail,s*.555,.685,rz+.05);add(this.box(.1,.04,.03,.01),M.amber,s*.44,.685,rz+.05)}add(this.box(.12,.05,.03,.008),M.tail,s*.52,.43,rz+.04)}
  add(this.box(.46,.12,.02,.006),M.suit,0,.6,rz+.085);add(new THREE.CylinderGeometry(.052,.052,.2,20,1,true).rotateX(Math.PI/2),M.steel,.42,.29,rz+.05);add(new THREE.CylinderGeometry(.045,.045,.15,20).rotateX(Math.PI/2),M.dark,.42,.29,rz+.04);
  // wings with a real aerofoil section
  const foil=(w,ch)=>{const p=new THREE.Shape();p.moveTo(-ch/2,0);p.quadraticCurveTo(-ch*.2,-.045,ch/2,.028);p.lineTo(ch/2,.036);p.quadraticCurveTo(-ch*.15,.012,-ch/2,0);return new THREE.ExtrudeGeometry(p,{depth:w,bevelEnabled:false,curveSegments:10}).translate(0,0,-w/2).rotateY(-Math.PI/2)};
  if(K.wing==='high'){add(foil(1.46,.34),M.paint,0,1.4,1.78);add(foil(1.46,.13),M.trim,0,1.47,1.95).rotation.x=-.3;for(const s of[-1,1]){add(this.box(.018,.2,.44,.005),M.trim,s*.735,1.4,1.82);add(this.box(.022,.42,.15,.006),M.trim,s*.42,1.19,1.72).rotation.x=.16}}
  else if(K.wing==='duck'){add(foil(1.3,.3),M.trim,0,1.1,1.84).rotation.x=-.22;for(const s of[-1,1])add(this.box(.03,.13,.2,.008),M.trim,s*.5,1.03,1.8)}
  else if(K.wing==='roof'){add(foil(1.22,.36),M.paint,0,g.y+.05,-g.b1+.2).rotation.x=-.05;for(const s of[-1,1])add(this.box(.018,.15,.4,.005),M.trim,s*.61,g.y+.02,-g.b1+.2)}
  let lights=null;if(K.police){lights=['#1238ff','#ff1414'].map(c=>std({color:this.lin(c).multiplyScalar(.25),emissive:this.lin(c),emissiveIntensity:.3,roughness:.2}));add(this.box(1.08,.05,.24,.02),M.trim,0,g.y+.075,.1);add(this.box(.46,.1,.2,.03),lights[0],-.28,g.y+.14,.1);add(this.box(.46,.1,.2,.03),lights[1],.28,g.y+.14,.1);add(this.box(1.2,.3,.05,.02),M.trim,0,.42,-nf-.09)}
  this.weld(body);const glass=body.children.find(m=>m.material===M.glass);this.weld(driver);this.weld(crew);driver.add(crew);body.add(driver);
  const wheels=[],steer=[],w0=this.wheel(M,kind%3);for(const z of[-F,F])for(const x of[-1,1]){const piv=new THREE.Group();piv.position.set(x*.745,HY,z);car.add(piv);const cal=new THREE.Mesh(this.box(.07,.15,.08,.015),M.helmet);cal.position.set(-x*.01,.02,z<0?.14:-.14);piv.add(cal);const w=w0.clone();piv.add(w);wheels.push(w);if(z<0)steer.push(piv)}
  return{crew,roof:g.y,glass,driver,lights,name:K.name,num:K.num,color:K.paint,root:car,body,wheels,steer}}
};
