import pickle,glob,os,sys
import guns as G
from guns import *
sol={}
for f in sorted(glob.glob('good/*.pkl')+glob.glob('sol-*.pkl'),key=os.path.getmtime):
    if 'final' in f: continue
    for k,v in pickle.load(open(f,'rb')).items():
        if k not in sol or v['cost']<sol[k]['cost'] or k[1:] in('pistol',) : sol[k]=v
pick=lambda ks:[k for k in ks if 'R'+k in sol]
G.GOOD=sol
import types
src=open('guns.py').read()
def rs(id,ks):
    G.RAKED=G.RAKED;h=A[id]['hR'];rk=id in RAKED;t=Z[id+'|trg'];g=field(id,np.array(h['c'])+[0,.03,.03]);tr=np.array([.001,t[1],t[2]+.0122]);fore=np.array(A[id]['R0']['fore'])*.6+np.array(A[id]['R1']['fore'])*.4
    if rk: w=np.array(h['wrist']);e=w-np.array(A[id]['R0']['sh']);l=np.linalg.norm(e);e/=l;p=np.array([-1.,-.22,-.25]);p=nrm(p-e*(p@e));k=(l*l+.258**2-.09)/(2*l*.258);fore=k*e-np.sqrt(1-k*k)*p
    b=None
    for k in ks:
        w=sol['R'+k];s=solve(g,w['R'],w['p'],dict(trigger=tr,fore=fore,hold=2,wrist=4.5 if rk else 1.6,q0=[w['q']],thumb=-1 if rk else 1))
        if b is None or s['cost']<b['cost']: b=s
    print('R'+id,round(b['cost'],2),b['rep'],flush=True);sol['R'+id]=b
rs('ssg',['smg','sniper','fal']);rs('heavysniper',['smg','fal','sniper']);rs('lmg',['fal','smg','m4']);rs('svd',['m4','smg','fal','sniper']);rs('shotgun',['m79','leveraction','doublebarrel'])
for id in('ssg','heavysniper','lmg'): s,g=left(id);print('L'+id,round(s['cost'],2),s['rep'],flush=True);sol['L'+id]=s
for id in('deagle','usps'):
    h=A[id]['hL'];g=field(id,np.array(h['c'])+[0,0,.02]);g.add(flesh(g,sol['R'+id]));fore=np.array(A[id]['L0']['fore'])*.6+np.array(A[id]['L1']['fore'])*.4;w=sol['Lpistol'];s=solve(g,w['R'],w['p'],dict(fore=fore,hold=2,q0=[w['q']]));print('L'+id,round(s['cost'],2),s['rep'],flush=True);sol['L'+id]=s
pickle.dump(sol,open('final.pkl','wb'));print({k:round(float(v['cost']),2) for k,v in sol.items()})
