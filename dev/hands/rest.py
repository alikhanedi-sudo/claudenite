# Hands that hold nothing: relaxed, held flat, and a closed fist. Sculpted like the rest and written straight into js/handdata.js.
# One right-handed shape each; the left hand is its mirror (Grip.FREE in js/guns.js).
import numpy as np,re,json,os,sys
from grasp import chain,rad
from glove import sculpt
from skimage.measure import marching_cubes
from scipy.ndimage import map_coordinates
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
from concurrent.futures import ProcessPoolExecutor
from pack import pack
from qem import shrink
# per finger: knuckle, spread, middle, end; then the thumb: reach, oppose, roll, middle, end (degrees)
POSE=dict(relax=[16,3,26,14, 21,0,30,16, 27,-3,34,18, 32,-8,34,18, 12,34,-6,20,20],
          flat=[2,8,6,3, 0,2,5,3, 2,-4,6,3, 5,-12,8,4, 48,8,-20,6,4],
          fist=[80,1,98,58, 84,0,100,58, 86,-1,100,58, 88,-3,98,56, 14,46,8,44,38])
def make(name):
    F,T=chain(np.array(POSE[name],float)*rad);h=.0017
    A=np.concatenate([*F,T,[[0,-.014,0]]]);lo=A.min(0)-.032;hi=A.max(0)+.032;ax=[np.arange(lo[i],hi[i],h) for i in range(3)];P=np.stack(np.meshgrid(*ax,indexing='ij'),-1).astype('f4');d,ro,to,se=sculpt(F,T,P);d=d.astype('f4');v,f,_,_=marching_cubes(d,0,spacing=(h,)*3)
    c=connected_components(coo_matrix((np.ones(len(f)*2),(np.r_[f[:,0],f[:,1]],np.r_[f[:,1],f[:,2]])),shape=(len(v),)*2),False)[1];b=np.bincount(c).argmax();f=f[c[f[:,0]]==b];u,f=np.unique(f,return_inverse=True);v=v[u];f=f.reshape(-1,3)
    ix=lambda w:tuple(np.clip(np.round(w/h).astype(int),0,np.array(d.shape)-1).T);t=v[f];vol=(t[:,0]*np.cross(t[:,1],t[:,2])).sum();f=f if vol>0 else f[:,::-1];out={}
    for L,(w,ff,_) in zip(('','lo'),shrink(v,f,ro[ix(v)],[3000,1000])):
        G=np.stack([map_coordinates(d,((w+e)/h).T,order=1)-map_coordinates(d,((w-e)/h).T,order=1) for e in np.eye(3)*h*(1.3 if not L else 2)],1);N=G/np.maximum(np.linalg.norm(G,axis=1),1e-9)[:,None];x=w+lo
        ao=np.clip(np.mean([map_coordinates(d,((w+N*k)/h).T,order=1,mode='nearest',cval=.02)/k for k in(.004,.008,.014)],0),0,1);tone=to[ix(w)]*(1-.42*se[ix(w)])*(.52+.48*ao);r=ro[ix(w)];low=x[:,1]<-.0118;r=np.where(low,0,r);tone=np.where(low,.5,tone)
        out[name+L]=pack(x+[.0125+.024,-.062,0],N,r,tone,ff)
    return out
if __name__=='__main__':
    H={}
    with ProcessPoolExecutor() as ex:
        for o in ex.map(make,sys.argv[1:] or POSE): H.update(o)
    p=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../js/handdata.js');js=open(p).read();same=json.loads(re.search(r'same:(\{.*?\})',js).group(1))
    for k in H:
        if not k.endswith('lo'):
            for e in 'LR': same[k+e]=k
        js=re.sub(r"  %s:'[^']*',?\n"%k,'',js)
    if 'fist' in H: same['fist']='fist'
    js=re.sub(r'same:\{.*?\}',lambda m:'same:'+json.dumps(same,separators=(',',':')),js,count=1);js=js.replace(' hands:{\n',' hands:{\n'+''.join("  %s:'%s',\n"%q for q in H.items()),1);open(p,'w').write(js);print({k:len(v) for k,v in H.items()})
