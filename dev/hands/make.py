import sys,pickle,time
from guns import *;from glove import sculpt;from skimage.measure import marching_cubes;from scipy.ndimage import map_coordinates;from qem import shrink
sol=pickle.load(open('final.pkl','rb'));out={}
for key in sys.argv[2:]:
    t=time.time();s=sol[key];id=key[1:];R,p=s['R'],s['p'];g=field(id,p+R[:,1]*.07,(.14,.14,.14));h=.0017
    if key[0]=='L' and id in('pistol','usps','deagle'):
        q=sol['R'+id];n=g.d.shape;D=np.zeros(n,'f4')
        for i in range(n[0]): W=g.lo+np.stack(np.meshgrid([i],np.arange(n[1]),np.arange(n[2]),indexing='ij'),-1)*g.h;D[i]=sculpt(q['F'],q['T'],(W-q['p'])@q['R'])[0][0]
        g.add(D)
    A=np.concatenate([*s['F'],s['T'],[[0,-.014,0]]]);lo=A.min(0)-.032;hi=A.max(0)+.032;ax=[np.arange(lo[i],hi[i],h) for i in range(3)];P=np.stack(np.meshgrid(*ax,indexing='ij'),-1).astype('f4');pr=g(P@R.T.astype('f4')+p);d,ro,to,se=sculpt(s['F'],s['T'],P,pr);d=d.astype('f4');v,f,_,_=marching_cubes(d,0,spacing=(h,)*3)
    # keep only the hand itself, drop crumbs
    from scipy.sparse import coo_matrix;from scipy.sparse.csgraph import connected_components
    c=connected_components(coo_matrix((np.ones(len(f)*2),(np.r_[f[:,0],f[:,1]],np.r_[f[:,1],f[:,2]])),shape=(len(v),)*2),False)[1];b=np.bincount(c).argmax();f=f[c[f[:,0]]==b];u,f=np.unique(f,return_inverse=True);v=v[u];f=f.reshape(-1,3)
    ix=lambda w:tuple(np.clip(np.round(w/h).astype(int),0,np.array(d.shape)-1).T);T=v[f];vol=(T[:,0]*np.cross(T[:,1],T[:,2])).sum();f=f if vol>0 else f[:,::-1]
    S=shrink(v,f,ro[ix(v)],[3000,1000]);rep=[]
    for L,(w,ff,_) in zip(('','lo'),S):
        G=np.stack([map_coordinates(d,((w+e)/h).T,order=1)-map_coordinates(d,((w-e)/h).T,order=1) for e in np.eye(3)*h*(1.3 if not L else 2)],1);N=G/np.maximum(np.linalg.norm(G,axis=1),1e-9)[:,None];x=w+lo
        ao=np.clip(np.mean([map_coordinates(d,((w+N*k)/h).T,order=1,mode='nearest',cval=.02)/k for k in(.004,.008,.014)],0),0,1);gun=g((x+N*.004)@R.T+p);near=np.clip(gun/.010+.15,0,1);tone=to[ix(w)]*(1-.42*se[ix(w)])*(.52+.48*np.minimum(ao,near));r=ro[ix(w)];low=x[:,1]<-.0118;r=np.where(low,0,r);tone=np.where(low,.5,tone)
        out[key+L]=(x.astype('f4'),N.astype('f4'),r,tone.astype('f4'),ff);rep.append((len(ff),round(float(-g(x@R.T+p).min()*1000),2)))
    print(key,rep,'%.0fs'%(time.time()-t),flush=True)
    pickle.dump(out,open(sys.argv[1],'wb'))
