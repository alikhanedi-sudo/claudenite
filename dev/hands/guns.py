import numpy as np,json,sys,time,os,pickle
from grasp import *
Z=np.load('/mnt/user-data/uploads/Claudenite Blender/solids.npz');A=json.load(open('/home/claude/art/arms.json'));nrm=lambda v:np.array(v,float)/np.linalg.norm(v)
Z={k:Z[k].copy() for k in Z.files}
def _box():  # the ammunition box sat on top of the trigger: it goes 50 mm forward, in the game too (js/forged.js)
    T=Z['lmg|t'].reshape(-1,3,3);b=(np.abs(T[...,0]).max(1)>.0245)&(T[...,1].max(1)<.02)&(T[...,2].min(1)>.018)&(T[...,2].max(1)<.182);T[b,:,2]+=.05;Z['lmg|t']=T.reshape(Z['lmg|t'].shape)
_box()
IDS='shotgun doublebarrel m79 leveraction rifle m4 fal svd lmg smg uzi pistol usps deagle sniper ssg heavysniper launcher'.split()
RAKED=('shotgun','doublebarrel','m79','leveraction')
def field(id,c,s=(.15,.17,.17)): c=np.array(c);return Field(Z[id+'|t'],c-s,c+s)
def frame(up,palm,go):
    z=nrm(up);x=np.array(palm,float);x=nrm(x-z*(x@z));y=np.cross(z,x);y=-y if y@np.array(go)<0 else y;return np.stack([x,y,z],1)   # columns
GOOD={k:v for f in('shotgun','m79','pistol','leveraction','sniper','svd','usps','lmg') if os.path.exists('good/sol-%s.pkl'%f) for k,v in pickle.load(open('good/sol-%s.pkl'%f,'rb')).items()}
def right(id):
    side=-1 if id in RAKED else 1
    h=A[id]['hR'];u=nrm(h['z']);c=np.array(h['c']);t=Z[id+'|trg'] if id!='leveraction' else np.array([0,-.008,.056]);g=field(id,c+[0,.03,.03]);tr=np.array([.001,t[1],t[2]+.0042+.0080]) if t[0]<5 else np.array(h['trigger']);fore=np.array(A[id]['R0']['fore'])*.6+np.array(A[id]['R1']['fore'])*.4;best=None
    X=np.array([1.,0,0]);Zp=nrm(np.array([0,0,1.])-u*u[2])
    rk=id in RAKED
    if rk:  # these stocks are held with the elbow out to the side
        w=np.array(h['wrist']);e=w-np.array(A[id]['R0']['sh']);l=np.linalg.norm(e);e/=l;p=np.array([-1.,-.22,-.25]);p=nrm(p-e*(p@e));k=(l*l+.258**2-.09)/(2*l*.258);fore=k*e-np.sqrt(1-k*k)*p
    for az in((.1,.3,.5) if rk else (.45,.8,1.1)):
        for ob in((.05,.3,.55) if rk else (0,.28)):
            for sd in((-1,) if rk else (1,)):
                d=-np.cos(az)*X-np.sin(az)*Zp;y=np.cross(u,d);y=y if y[2]>0 else -y;up=nrm(u*np.cos(ob)-y*np.sin(ob));y2=nrm(y*np.cos(ob)+u*np.sin(ob));R=np.stack([d,y2,up],1);s=solve(g,R,c+d*(h['r']+.0140)-y2*.066+u*.004,dict(trigger=tr,fore=fore,hold=3 if rk else 5,wrist=4.5 if rk else 1.6,q0=[.5,1.] if rk else [1.],thumb=sd))
                if best is None or s['cost']<best['cost']: best=s;best['try']=(az,ob,sd)
    for k in (tuple(x for x in('m79','shotgun') if 'R'+x in GOOD and x!=id) if rk else ('rifle','smg','fal','heavysniper')):
        w=GOOD['R'+k];s=solve(g,w['R'],w['p'],dict(trigger=tr,fore=fore,hold=2,wrist=4.5 if rk else 1.6,q0=[w['q']],thumb=side))
        if s['cost']<best['cost']: best=s;best['try']=k
    return best,g
FZ=dict(shotgun=.338,doublebarrel=.30,m79=.245,leveraction=.292,rifle=.300,m4=.325,fal=.322,svd=.312,lmg=.325,smg=.222,uzi=.220,sniper=.275,ssg=.290,heavysniper=.318)
def flesh(g,s):
    """the right hand as a solid of its own, for the left one to close on"""
    n=g.d.shape;P=g.lo+np.stack(np.meshgrid(*[np.arange(k) for k in n],indexing='ij'),-1)*g.h;D=np.full(n,9.,'f4');to=lambda q:q@s['R'].T+s['p']
    def cap(a,b,ra,rb):
        nonlocal D;ba=b-a;h=np.clip(((P-a)@ba)/(ba@ba+1e-12),0,1);D=np.minimum(D,np.linalg.norm(P-a-h[...,None]*ba,axis=-1)-(ra+(rb-ra)*h))
    for i,J in enumerate(s['F']):
        J=to(J)
        for b in range(3): cap(J[b],J[b+1],RAD[i][b],RAD[i][b+1])
        cap(to(M[i]*np.array([1,.25,.5])),J[0],.0128,.0116)
    J=to(s['T'])
    for b in range(3): cap(J[b],J[b+1],TR[b],TR[b+1])
    return D
def left(id,rs=None):
    h=A[id]['hL'];fore=np.array(A[id]['L0']['fore'])*.6+np.array(A[id]['L1']['fore'])*.4;st=[]
    if id in('pistol','usps','deagle','launcher'):
        R=np.stack([h['x'],h['y'],h['z']],1);c=np.array(h['c']);g=field(id,c+[0,0,.02]);p=np.array(h['wrist'])-R[:,1]*.022
        if id!='launcher': g.add(flesh(g,rs))
        st=[np.zeros(6),np.r_[R[:,0]*.010,0,0,0],np.r_[0,0,0,R[:,2]*.3],np.r_[0,0,0,R[:,0]*.3],np.r_[0,0,0,-R[:,0]*.3]];return solve(g,R,p,dict(fore=fore,starts=st,hold=5)),g
    z=FZ[id];g=field(id,[0,h['c'][1],z],np.array([.13,.15,.17]));best=None
    for lean_,a in((.35,.75),(.6,.6),(.15,.9)):
        d=nrm([np.sin(lean_),-np.cos(lean_),0]);u=nrm([np.sin(a),0,np.cos(a)]);R=frame(u,-d*1.0,[-1,0,.5]);R=frame(u,d,[-1,0,.5]);c=np.array([0,h['c'][1],z]);t=np.linspace(0,.09,91);o=g(c+t[:,None]*d);e=t[np.nonzero(o>0)[0][0]] if (o>0).any() else .03
        p=c+d*(e+.0135)-R[:,1]*.070;s=solve(g,R,p,dict(fore=fore,starts=[np.zeros(6),np.r_[d*.008,0,0,0]],hold=6))
        if best is None or s['cost']<best['cost']: best=s
    return best,g
if __name__=='__main__':
    t=time.time();out={}
    for id in(sys.argv[1:] or IDS):
        s,g=right(id);print(id,'R %.2f'%s['cost'],s['rep'],s['try'],flush=True);l=GOOD['L'+id] if 'L'+id in GOOD and id not in('pistol','usps','deagle','lmg') else left(id,s)[0];l.setdefault('rep',0);print(id,'L %.2f'%l['cost'],l['rep'],'%.0fs'%(time.time()-t),flush=True)
        for k,q in(('R',s),('L',l)): q.pop('rep');out[k+id]=q
        pickle.dump(out,open('sol-'+(sys.argv[1] if len(sys.argv)>1 else 'all')+'.pkl','wb'))
