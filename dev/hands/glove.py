# The glove, sculpted over the solved bones. Units metres, hand space (wrist 0, x out of the back, y fingers, z thumb).
import numpy as np
from grasp import M,RAD,TR,TB
def V(*a): return np.array(a,float)
def smin(a,b,k): h=np.clip(.5+.5*(b-a)/k,0,1);return b+(a-b)*h-k*h*(1-h)
def cone(P,a,b,ra,rb):
    ba=b-a;l=max(1e-12,float(ba@ba));h=np.clip(((P-a)@ba)/l,0,1);return np.linalg.norm(P-a-h[...,None]*ba,axis=-1)-(ra+(rb-ra)*h),h
def ell(P,c,R): q=P-c;R=np.asarray(R);k0=np.linalg.norm(q/R,axis=-1);k1=np.linalg.norm(q/(R*R),axis=-1);return k0*(k0-1)/np.maximum(k1,1e-9)
S=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
bump=lambda x,w:np.exp(-(x/w)**2)
def sculpt(F,T,P,press=None):
    """distance to the glove, what it is made of (0 glove, 1 pad, 2 finger tips, 3 mark), shade, seams. press: distance to the gun at P"""
    x,y,z=P[...,0],P[...,1],P[...,2];d=None
    # metacarpals fan out from the wrist; the flesh of thumb and little finger on the palm side
    for i in range(4):
        a=V(.0005,.010,(1.5-i)*.0110);b=F[i][0]*V(1,.985,1)-V(.0008,0,0);c,_=cone(P,a,b,.0135,.0120 if i<3 else .0108);d=c if d is None else smin(d,c,.010)
    d=smin(d,ell(P,V(-.0015,.052,-.004),(.0135,.036,.034)),.010);d=smin(d,ell(P,V(-.0045,.036,-.0245),(.0128,.027,.0125)),.010)
    c,_=cone(P,V(-.004,.012,.012),TB,.0150,.0150);d=smin(d,c,.010);c,_=cone(P,TB,T[1],.0152,.0130);d=smin(d,c,.010)
    # web of skin between thumb and first finger
    m=TB*.35+T[1]*.65;c,_=cone(P,m,F[0][0]*V(1,.86,.92)-V(.002,0,0),.0076,.0090);d=smin(d,c,.015)
    q=np.sqrt((x/.0195)**2+(z/.0262)**2);w=np.maximum((q-1)*.0215,np.abs(y-.002)-.013);d=smin(d,w,.010)
    FD=None;seg=np.full(x.shape,-1.);own=np.zeros(x.shape,np.int8)
    def digit(J,R,k=.0036):
        D=H=None
        for n in range(len(J)-1):
            c,h=cone(P,J[n],J[n+1],R[n],R[n+1]);hh=n+h
            if D is None: D,H=c,hh
            else: H=np.where(c<D,hh,H);D=smin(D,c,k)
        return D,H
    out=[]
    for i in range(4):
        J,R=F[i],RAD[i];D,H=digit(J,R*1.0)
        for n in(1,2):
            o=J[n]-(J[n-1]+J[n+1])/2;l=np.linalg.norm(o);o=o/l if l>1e-5 else V(1,0,0);D=smin(D,np.linalg.norm(P-(J[n]+o*R[n]*.13),axis=-1)-R[n]*.97,.005)
        u=J[3]-J[2];u/=np.linalg.norm(u);D=smin(D,np.linalg.norm(P-(J[3]+u*.0008),axis=-1)-R[3]*1.0,.003)
        if FD is None: FD,seg=D,H
        else: cl=D<FD;seg=np.where(cl,H,seg);own=np.where(cl,i,own);FD=smin(FD,D,.0012)
    d0=d;d=smin(d,FD,.0078);finger=FD<d0-.0004
    TD,TH=digit([T[1]*.9+TB*.1,T[1],T[2],T[3]],[TR[1]*1.02,TR[1],TR[2],TR[3]],.0045);u=T[3]-T[2];u/=np.linalg.norm(u);TD=smin(TD,np.linalg.norm(P-(T[3]+u*.0008),axis=-1)-TR[3],.003);thumb=(TD<d-.0002)&(TH>.6);d=smin(d,TD,.0062)
    role=np.zeros(x.shape,np.uint8);tone=np.ones(x.shape);seam=np.zeros(x.shape)
    def panel(m,h,ro,to,chan=.0007):
        nonlocal d,role,tone,seam
        d=d-h*S(.42,.62,m);g=bump(m-.36,.12);d=d+chan*g;seam=np.maximum(seam,g);on=m>.40;role=np.where(on,ro,role);tone=np.where(on,to,tone)
    # a padded panel on the back of the hand, with three ribs along the tendons
    back=S(.001,.009,x)*(~finger)*(~thumb);yy=(y-.044)/.0270;half=.0175+.0105*np.clip((y-.018)/.055,0,1);zz=(z+.002)/half;q=(np.abs(zz)**3.4+np.abs(yy)**3.4)**(1/3.4);panel(np.clip((1.05-q)*3.4,0,1)*back,.0010,1,1.42,.0008)
    for c in(-.60,0,.60): rb=np.exp(-((zz-c)/.16)**4)*S(-.92,-.6,yy)*(1-S(.5,.88,yy))*back;d=d-.0012*rb;tone=tone*(1+.22*rb)
    # moulded guard over the knuckles
    K=None
    for i in range(4):
        J=F[i];u=J[1]-J[0];u/=np.linalg.norm(u);n=V(1,0,0)-u*u[0]*.55;n/=np.linalg.norm(n);c=np.linalg.norm((P-(J[0]+n*RAD[i][0]*.42-V(0,.003,0)))*V(1,.80,.95),axis=-1)-RAD[i][0]*1.05;K=c if K is None else smin(K,c,.0050)
    on=K<d+.0002;seam=np.maximum(seam,bump(K-d-.0008,.0009)*(K<.004));d=smin(d,K,.0014);role=np.where(on,1,role);tone=np.where(on,.98,tone)
    # plates between the finger joints, outside only
    for i in range(4):
        J=F[i]
        for a,b,l0,l1 in((0,1,.34,.86),(1,2,.22,.80)):
            ax=J[b]-J[a];L=np.linalg.norm(ax);ax/=L;q=P-J[a];s=(q@ax)/L;o=V(1,0,0) if a==0 else V(0,1,0)*.4+V(1,0,0)*.6;bend=J[a]*2-J[max(a-1,0)]-J[b] if a else V(1,0,0);bend=bend/(np.linalg.norm(bend)+1e-9);o=bend*.8+o*.2;o=o-ax*(o@ax);o/=np.linalg.norm(o)+1e-9;n=q-(s*L)[...,None]*ax;c=(n@o)/np.maximum(np.linalg.norm(n,axis=-1),1e-9);m=np.minimum(np.minimum((s-l0),(l1-s))/.16,(c-.45)/.35)*(own==i)*finger;panel(np.clip(m,0,1),.0009,1,1.12,.0005)
    tipm=np.where(finger,S(2.10,2.30,seg),0);g=np.where(finger,bump(seg-2.12,.10),0);tt=np.where(thumb,S(2.0,2.2,TH),0);g=np.maximum(g,np.where(thumb,bump(TH-2.02,.09),0));d=d+.0005*g;seam=np.maximum(seam,g*.8);on=(tipm>.5)|(tt>.5);role=np.where(on,2,role);tone=np.where(on,1.0,tone)
    for i in range(4):
        J=F[i]
        for n in(1,2): ax=J[n+1]-J[n-1];ax/=np.linalg.norm(ax);s=(P-J[n])@ax;near=np.exp(-(np.linalg.norm(P-J[n],axis=-1)/.013)**4);d=d+.0006*bump(s,.0011)*near*finger;seam=np.maximum(seam,.45*bump(s,.0011)*near*finger)
    # knitted cuff and strap
    q=(np.abs(x/.0232)**2.4+np.abs(z/.0296)**2.4)**(1/2.4);e=(q-1)*.0245;Y=y+.0035
    band=np.maximum(e-.0004*np.cos((Y-.009)*2*np.pi/.0052),np.abs(Y)-.0100);band=-smin(-band,-(np.abs(Y)-.0097),.0016);on=band<d+.0001;d=smin(d,band,.0012);role=np.where(on,1,role);tone=np.where(on,.92,tone)
    st=np.maximum(e-.0022,np.abs(Y+.001)-.0050);st=-smin(-st,-(e-.0022),.0011);on=st<d;d=smin(d,st,.0007);role=np.where(on,1,role);tone=np.where(on,1.28,tone)
    tab=np.maximum(np.maximum(e-.0036,np.abs(Y+.001)-.0042),np.maximum(-(x-.003),np.abs(z-.004)-.0115));on=tab<d;d=smin(d,tab,.0006);role=np.where(on,3,role);tone=np.where(on,1.0,tone)
    # flesh lies flat against the gun: whatever would sink in is pressed to its surface
    if press is not None: d=-smin(-d,press-.0004,.0012)
    return d,role,tone,seam
def mesh(s,g,h=.0016):
    from skimage.measure import marching_cubes
    A=np.concatenate([*s['F'],s['T'],[[0,-.014,0]]]);lo=A.min(0)-.034;hi=A.max(0)+.034;ax=[np.arange(lo[i],hi[i],h) for i in range(3)];P=np.stack(np.meshgrid(*ax,indexing='ij'),-1).astype('f4');pr=g(P@s['R'].T.astype('f4')+s['p']) if g is not None else None;d,ro,to,se=sculpt(s['F'],s['T'],P,pr);v,f,n,_=marching_cubes(d,0,spacing=(h,)*3);i=tuple(np.clip(np.round(v/h).astype(int),0,np.array(d.shape)-1).T);return v+lo,f,ro[i],to[i]*(1-.42*se[i])
