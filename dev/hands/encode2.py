# Packs the new hands into js/handdata.js beside the ones for tools and things, and writes where each sits (js/grips.js).
import numpy as np,json,base64,re,pickle
from guns import A
sol=pickle.load(open('final.pkl','rb'));M={**pickle.load(open('mr.pkl','rb')),**pickle.load(open('ml.pkl','rb'))}
src='/home/claude/game92/js/handdata.js';js=open(src).read();same=json.loads(re.search(r'same:(\{.*?\})',js).group(1));old=dict(re.findall(r"  (\w+):'([^']*)'",js))
def pack(P,N,r,t,F):
    order=F.ravel();_,first=np.unique(order,return_index=True);seq=order[np.sort(first)];new=np.full(len(P),-1);new[seq]=np.arange(len(seq));P,N,r,t=P[seq],N[seq],r[seq],t[seq];v=bytearray();prev=0
    for i in new[F].ravel():
        d=int(i)-prev;prev=int(i);z=(d<<1)^(d>>31)
        while z>127: v.append(z&127|128);z>>=7
        v.append(z)
    assert np.abs(P).max()<.2,np.abs(P).max()
    return base64.b64encode(np.array([len(P),len(F)],'<u2').tobytes()+np.round(P/.2*32767).astype('<i2').tobytes()+np.round(N*127).astype('i1').tobytes()+(r.astype('u1')<<6|np.clip(np.round(t/1.6*63),0,63).astype('u1')).tobytes()+bytes(v)).decode()
ids=[k[1:] for k in sol if k[0]=='R'];pose={};H={};S={}
for k in sol:
    s=sol[k];R,p=s['R'],s['p'];x,y,z=R.T;r=.02;c=p-x*(r+.024)+y*.062;f=lambda v,n=5:[round(float(q),n) for q in v]
    T=(s['F'][0][2]*.32+s['F'][0][3]*.68)@R.T+p;pose[k]=dict(up=f(z),palm=f(x),go=f(y),r=r,c=f(c),**({'aim':f(T)} if k[0]=='R' else {}))
    for L in('','lo'):
        P,N,ro,t,F=M[k+L];H[k+L]=pack(P+[r+.024,-.062,0],N,ro,t,F)
    S[k]=k
S['Rautoshotgun']='Rshotgun';S['Lautoshotgun']='Lshotgun'
for a,b in same.items():
    if a not in S and a[1:] not in('minigun','railgun'): S[a]=b;H[b]=old[b]
open('/home/claude/game/js/handdata.js','w').write("'use strict';\n// The hands themselves (see forged.js for how they are packed; dev/hands has the tools). Loads by itself in the background.\nvar HandData={same:"+json.dumps(S,separators=(',',':'))+",\n hands:{\n"+',\n'.join("  %s:'%s'"%q for q in H.items())+"}};\nif(typeof Forged!=='undefined')Forged.hands();\n")
j=lambda o:'{'+','.join('%s:%s'%(k,json.dumps(v,separators=(',',':'))) for k,v in o.items())+'}'
rows=[" %s:{R:%s,L:%s}"%(i,j(pose['R'+i]),j(pose['L'+i])) for i in ids]
open('/home/claude/game/js/grips.js','w').write("""'use strict';
// Where each hand holds each gun, solved on the gun's own surface by dev/hands: every finger bone is bent until the glove meets metal.
// up: along the thumb side, palm: out of the back of the hand, go: towards the fingers, c and r: as in Grip.HOLDS. aim: where the trigger finger rests.
const GRIPS={
"""+',\n'.join(rows)+"""};
// Stocks with a sloping wrist are held with the elbow lifted out to the side.
GRIPS.autoshotgun=GRIPS.shotgun;for(const id of['shotgun','autoshotgun','doublebarrel','m79','leveraction'])GRIPS[id].out=true;
for(const id in GRIPS)Grip.HOLDS[id]=G=>{const own=o=>({...o}),h={R:own(GRIPS[id].R),L:own(GRIPS[id].L)};h.R.trigger=G.finger(h.R,h.R.aim);return h};
Grip.cache={};
""")
print(len(H),len(pose))
