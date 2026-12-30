import sys,pickle,glob
from guns import *;from glove import mesh;from view import shot
GC=np.array([[.36,.38,.42],[.62,.64,.68],[.27,.28,.31]]);HC=np.array([[.62,.50,.30],[.30,.25,.18],[.74,.62,.42],[.9,.75,.3]])
def items(id,sol,hands='RL',h=.0019):
    T=Z[id+'|t'].reshape(-1,3,3).astype(float);out=[(T,None,GC[Z[id+'|m']])]
    for k in hands:
        s=sol.get(k+id)
        if s is None: continue
        g=field(id,s['p']+s['R'][:,1]*.07,(.13,.13,.13))
        if k=='L' and id in('pistol','usps','deagle'): g.add(flesh(g,sol['R'+id]))
        v,f,ro,to=mesh(s,g,h);v=v@s['R'].T+s['p'];t=v[f];n=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]);vn=np.zeros_like(v)
        for q in range(3): np.add.at(vn,f[:,q],n)
        if np.linalg.det(s['R'])<0: vn=-vn
        c=HC[ro[f[:,0]]]*to[f[:,0]][:,None];c=c*([1,.92,.9] if k=='L' else 1);
        if (vn@np.ones(3)).size and ((v-v.mean(0))*vn).sum()<0: vn=-vn
        out.append((t,vn[f],c))
    return out
def sheet(ids,sol,fn,W=380):
    im=Image.new('RGB',(W*6,W*len(ids)))
    from PIL import ImageDraw
    for r,id in enumerate(ids):
        it=items(id,sol);a=sol['R'+id];b=sol['L'+id];ca=a['p']+a['R'][:,1]*.07;cb=b['p']+b['R'][:,1]*.07
        V=[(ca+[-.42,.03,.02],ca),(ca+[.42,.03,.02],ca),(ca+[-.12,.02,.42],ca),(cb+[.42,.05,-.03],cb),(cb+[-.40,.02,.05],cb),(np.array([.13,.21,-.30]),np.array([0,.02,.24]))]
        for c,(e,t) in enumerate(V): q=shot(it,e,t,W=W,H=W,f=3.6 if c<5 else 1.9);ImageDraw.Draw(q).text((5,4),id+' '+['right hand, right side','right hand, left side','right hand, front','left hand, left side','left hand, right side','from your eyes'][c],fill='white');im.paste(q,(c*W,r*W))
    im.save(fn,quality=88)
from PIL import Image
if __name__=='__main__':
    sol=pickle.load(open('final.pkl','rb'))
    pass
    sheet(sys.argv[2:],sol,sys.argv[1])
