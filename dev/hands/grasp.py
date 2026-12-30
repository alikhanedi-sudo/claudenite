# Closes a real hand skeleton on each gun. The gun is a solid with a measured distance to its surface everywhere;
# every bone of every finger is moved until flesh meets metal: no gap, nothing sunk in, joints inside human limits.
# Hand space: wrist at 0, x out of the back of the hand, y towards the fingers, z towards the thumb (left hands are the mirror).
import numpy as np,json,sys,time
from numba import njit
from scipy.ndimage import distance_transform_edt,map_coordinates,gaussian_filter
from scipy.optimize import least_squares
rad=np.pi/180;nrm=lambda v:v/np.linalg.norm(v)
M=np.array([[0,.0850,.0262],[.0020,.0880,.0060],[.0004,.0835,-.0142],[-.0028,.0755,-.0325]])          # knuckles
LEN=np.array([[.0430,.0255,.0190],[.0475,.0290,.0200],[.0440,.0270,.0195],[.0345,.0205,.0170]])             # finger bones
RAD=np.array([[.0106,.0097,.0089,.0080],[.0108,.0099,.0091,.0082],[.0104,.0095,.0088,.0079],[.0094,.0086,.0079,.0072]])
TB=np.array([-.0100,.0230,.0215]);TL=np.array([.0440,.0345,.0250]);TR=np.array([.0150,.0128,.0112,.0096])       # thumb
PAL=np.array([[*(M[i]*[1,t,(.55+.45*t)]-[.0015,0,0]),.0116] for i in range(4) for t in(.35,.6,.82,.97)]+[[-.0045,.030,-.0235,.0128],[-.004,.046,-.027,.0122],[-.004,.022,-.010,.0125]])
@njit(cache=True)
def raster(T,lo,h,n,D):
    for k in range(len(T)):
        a=T[k];x0,y0,z0,x1,y1,z1,x2,y2,z2=a;d=(y1-y0)*(z2-z0)-(y2-y0)*(z1-z0)
        if abs(d)<1e-14: continue
        ja=max(0,int(np.ceil((min(y0,y1,y2)-lo[1])/h)));jb=min(n[1]-1,int(np.floor((max(y0,y1,y2)-lo[1])/h)));ka=max(0,int(np.ceil((min(z0,z1,z2)-lo[2])/h)));kb=min(n[2]-1,int(np.floor((max(z0,z1,z2)-lo[2])/h)))
        for j in range(ja,jb+1):
            y=lo[1]+j*h
            for q in range(ka,kb+1):
                z=lo[2]+q*h;u=((y-y0)*(z2-z0)-(y2-y0)*(z-z0))/d;v=((y1-y0)*(z-z0)-(y-y0)*(z1-z0))/d
                if u<0 or v<0 or u+v>1: continue
                x=x0+u*(x1-x0)+v*(x2-x0);i=int(np.ceil((x-lo[0])/h));i=max(0,min(n[0],i));D[i,j,q]+=1 if d<0 else -1
class Field:
    """signed distance to a solid, on a grid"""
    def __init__(s,T,lo,hi,h=.0011):
        s.h=h;s.lo=np.array(lo)+np.array([1.3e-5,2.1e-5,.7e-5]);s.n=np.ceil((np.array(hi)-lo)/h).astype(int);D=np.zeros((s.n[0]+1,s.n[1],s.n[2]),np.int32);raster(T.astype(float),s.lo,h,s.n,D);W=np.cumsum(D,0)[:-1];s.solid(W!=0)
    def solid(s,I): s.I=I;s.d=gaussian_filter((distance_transform_edt(~I)-distance_transform_edt(I))*s.h-np.where(I,-.5,.5)*s.h*0,.6).astype('f4')
    def add(s,d2): s.d=np.minimum(s.d,d2).astype('f4');return s
    def __call__(s,P): return map_coordinates(s.d,((np.asarray(P)-s.lo)/s.h).reshape(-1,3).T,order=1,mode='nearest').reshape(np.shape(P)[:-1])
class Bar:
    """a plain round handle, for things that are not guns"""
    def __init__(s,c,u,r,half=9): s.c,s.u,s.r,s.half=np.array(c,float),nrm(np.array(u,float)),r,half
    def __call__(s,P): q=np.asarray(P)-s.c;t=np.clip(q@s.u,-s.half,s.half);return np.linalg.norm(q-t[...,None]*s.u,axis=-1)-s.r
def rotv(w):
    a=np.linalg.norm(w)
    if a<1e-9: return np.eye(3)
    k=w/a;K=np.array([[0,-k[2],k[1]],[k[2],0,-k[0]],[-k[1],k[0],0]]);return np.eye(3)+np.sin(a)*K+(1-np.cos(a))*K@K
def chain(q):
    """joints of all five digits in hand space. q: 4 x (knuckle, spread, middle, end), then thumb (reach, oppose, roll, middle, end)"""
    F=[]
    for i in range(4):
        a,s,b,c=q[i*4:i*4+4];p=M[i].copy();J=[p];t=0
        for ang,l in zip((a,b,c),LEN[i]): t+=ang;p=p+l*np.array([-np.sin(t),np.cos(t)*np.cos(s),np.cos(t)*np.sin(s)]);J.append(p)
        F.append(np.array(J))
    e,o,ro,b,c=q[16:21];d=np.array([-np.sin(o),np.cos(o)*np.cos(e),np.cos(o)*np.sin(e)]);w=np.array([-.62,.0,-.78]);w=w-d*(w@d);w/=np.linalg.norm(w)+1e-9;v=np.cross(d,w);w=w*np.cos(ro)+v*np.sin(ro);p=TB+d*TL[0];J=[TB,p];t=0
    for ang,l in zip((b,c),TL[1:]): t+=ang;p=p+l*(np.cos(t)*d+np.sin(t)*w);J.append(p)
    return F,np.array(J)
LO=np.array([-12,-9,2,2]*4+[8,-8,-40,-8,-8],float)*rad;HI=np.array([92,9,108,70]*4+[80,78,40,58,78],float)*rad
LO[1],HI[1]=-6*rad,14*rad;LO[13],HI[13]=-16*rad,5*rad
REST=np.array([42,2,48,28, 48,0,52,30, 50,-2,54,30, 50,-5,52,28, 34,36,0,18,22],float)*rad
def solve(g,R0,p0,o,verbose=0):
    """R0: hand axes as columns, p0: wrist. o: trigger, fore (way the forearm points), hand 'R'/'L', spread of tries"""
    trig=o.get('trigger');fore=nrm(np.array(o['fore'],float)) if o.get('fore') is not None else None;S=np.linspace(.12,.98,4);best=None
    def world(x): R=rotv(x[3:6])@R0;return R,p0+x[:3]
    def res(x):
        R,p=world(x);F,T=chain(x[6:]);to=lambda P:P@R.T+p;out=[];near=lambda g:np.maximum(g-.0002,0)
        for i,J in enumerate(F):
            C=[];r=[]
            for b in range(3):
                for s in S: C.append(J[b]+(J[b+1]-J[b])*s);r.append(RAD[i][b]+(RAD[i][b+1]-RAD[i][b])*s)
            d=g(to(np.array(C)))-np.array(r);out.append(np.minimum(d+.0010,0)*620)
            if i==0 and trig is not None:
                pad=J[2]*.32+J[3]*.68;out.append((to(pad)-np.array(trig))*np.array([90,420,420]));continue
            w=(.5,1.1,1.5)
            for b in range(3): out.append([near(d[b*4:b*4+4].min())*w[b]*130])
            out.append([near(d[8:].max())*40])
        C=[];r=[]
        for b in range(3):
            for s in S: C.append(T[b]+(T[b+1]-T[b])*s);r.append(TR[b]+(TR[b+1]-TR[b])*s)
        d=g(to(np.array(C)))-np.array(r);out.append(np.minimum(d+.0012,0)*620);out.append([near(d[4:8].min())*90,near(d[8:].min())*190,near(d[8:].max())*60])
        d=g(to(PAL[:,:3]))-PAL[:,3];out.append(np.minimum(d+.0014,0)*620);h=np.sort(d);out.append(near(h[:7])*110);out.append([near(d[[3,7,11,15]].min())*80,near(np.r_[d[:16:4],d[16:]].min())*80])
        # fingers lie side by side, never through each other
        for i in range(3):
            A,B=F[i],F[i+1]
            if i==0 and trig is not None: A=A[:3]
            a=np.concatenate([A[b]+(A[b+1]-A[b])*S[:,None] for b in range(len(A)-1)]);b=np.concatenate([B[c]+(B[c+1]-B[c])*S[:,None] for c in range(3)]);D=np.linalg.norm(a[:,None]-b[None],axis=-1).min(1);out.append(np.minimum(D-(RAD[i][1]+RAD[i+1][1])*.92,0)*260)
        tp=np.array([T[2],T[3],(T[2]+T[3])/2]);fp=np.concatenate([J[1:] for J in F]);D=np.linalg.norm(tp[:,None]-fp[None],axis=-1).min(1);out.append(np.minimum(D-.0165,0)*260)
        side=o.get('thumb')
        if side is not None:
            t=to(T);out.append(np.maximum(np.array([.007-to(F[i])[3][0] for i in(1,2,3)]),0)*170);out.append([max(0,.009-side*t[3][0])*170,max(0,.014-(t[3][2]-t[1][2]))*130])
        q=x[6:];out.append((q-REST)*np.array([.10,.5,.10,.10]*4+[.18,.14,.3,.2,.2]))
        for i in range(3):
            if i==0 and trig is not None: continue
            out.append((q[i*4:i*4+4]-q[i*4+4:i*4+8])[[0,2,3]]*.35)
        out.append([(q[i*4+3]-.62*q[i*4+2])*.45 for i in range(4)])
        out.append(x[:3]*o.get('hold',9));out.append(x[3:6]*o.get('turn',.42))
        if fore is not None:
            c=np.clip((R[:,1]*fore).sum(),-1,1);out.append([max(0,np.arccos(c)-32*rad)*o.get('wrist',3.2)])
        return np.concatenate([np.ravel(v) for v in out])
    lb=np.r_[-np.ones(3)*.035,-np.ones(3)*.9,LO];ub=np.r_[np.ones(3)*.035,np.ones(3)*.9,HI]
    for st in o.get('starts',[np.zeros(6)]):
        for curl in o.get('q0',(.45,1.0)):
            q=REST.copy();q[:16]*=1. if np.ndim(curl) else curl;q=np.array(curl) if np.ndim(curl) else q;x0=np.clip(np.r_[st,q],lb+1e-6,ub-1e-6)
            r=least_squares(res,x0,bounds=(lb,ub),x_scale=np.r_[np.ones(3)*.01,np.ones(3)*.2,np.ones(21)*.4],diff_step=2e-3,max_nfev=70)
            if best is None or r.cost<best.cost: best=r
    x=best.x;R,p=world(x);F,T=chain(x[6:]);return dict(R=R,p=p,F=F,T=T,q=x[6:],cost=best.cost,rep=report(g,R,p,F,T,trig,fore))
def report(g,R,p,F,T,trig,fore):
    to=lambda P:P@R.T+p;rep={};S=np.linspace(0,1,9)[:,None]
    for i,J in enumerate(list(F)+[T]):
        r=RAD[i] if i<4 else TR;b=[g(to(J[k]+(J[k+1]-J[k])*S))-(r[k]+(r[k+1]-r[k])*S[:,0]) for k in range(3)];rep['imrlt'[i]]=[round(float(v.min()*1000),1) for v in b]
    d=g(to(PAL[:,:3]))-PAL[:,3];rep['palm']=[round(float(d.min()*1000),1),int((d<.0012).sum())]
    if fore is not None: rep['wrist']=round(float(np.degrees(np.arccos(np.clip(R[:,1]@fore,-1,1)))))
    if trig is not None: rep['trig']=round(float(np.linalg.norm(to(F[0][2]*.32+F[0][3]*.68)-np.array(trig))*1000),1)
    return rep
