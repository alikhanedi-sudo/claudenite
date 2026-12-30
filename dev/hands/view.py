import numpy as np
from numba import njit
from PIL import Image,ImageDraw
@njit(cache=True)
def ras(T,N,C,Zb,Im):
    H,W=Zb.shape
    for k in range(len(T)):
        a,b,c=T[k,0],T[k,1],T[k,2];d=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])
        if abs(d)<1e-9: continue
        x0=max(0,int(min(a[0],b[0],c[0])));x1=min(W-1,int(max(a[0],b[0],c[0]))+1);y0=max(0,int(min(a[1],b[1],c[1])));y1=min(H-1,int(max(a[1],b[1],c[1]))+1)
        for y in range(y0,y1+1):
            for x in range(x0,x1+1):
                u=((x-a[0])*(c[1]-a[1])-(c[0]-a[0])*(y-a[1]))/d;v=((b[0]-a[0])*(y-a[1])-(x-a[0])*(b[1]-a[1]))/d
                if u<0 or v<0 or u+v>1: continue
                z=a[2]+u*(b[2]-a[2])+v*(c[2]-a[2])
                if z<Zb[y,x]: Zb[y,x]=z;n=N[k,0]*(1-u-v)+N[k,1]*u+N[k,2]*v;l=np.sqrt((n*n).sum())+1e-9;n=n/l;s=.30+.62*max(0.,-.35*n[0]*1-.55*n[1]-.75*n[2])+.22*max(0.,.8*n[0]-.2*n[2]);Im[y,x]=C[k]*s
def shot(items,eye,at,up=(0,1,0),f=1.9,W=420,H=420,ortho=None):
    """items: (triangles n,3,3, normals or None, colour n,3)"""
    eye,at=np.array(eye,float),np.array(at,float);z=at-eye;z/=np.linalg.norm(z);x=np.cross(z,np.array(up,float));x/=np.linalg.norm(x);y=np.cross(x,z);R=np.stack([x,-y,z]);Zb=np.full((H,W),9e9);Im=np.zeros((H,W,3));Im[:]=(.52,.56,.62)
    for T,N,C in items:
        q=(T-eye)@R.T;ok=(q[...,2]>.02).all(1);q=q[ok]
        if N is None: n=np.cross(q[:,1]-q[:,0],q[:,2]-q[:,0]);n=np.repeat(n[:,None],3,1);n=np.where((n[...,2:]>0),-n,n)
        else: n=N[ok]@R.T
        s=np.empty_like(q);s[...,0]=W/2+q[...,0]/q[...,2]*f*W/2;s[...,1]=H/2+q[...,1]/q[...,2]*f*W/2;s[...,2]=q[...,2];ras(s,n,C[ok],Zb,Im)
    return Image.fromarray((np.clip(Im,0,1)**.8*255).astype('u1'))
