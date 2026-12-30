# Quadric edge collapse. Edges between two materials are kept, so panel outlines stay crisp.
import numpy as np,heapq
def shrink(V,F,role,targets):
    V=[tuple(map(float,v)) for v in V];n=len(V);A=np.array(V);t=A[F];c=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]);ar=np.linalg.norm(c,axis=1);N=c/np.maximum(ar,1e-15)[:,None];d=-(N*t[:,0]).sum(1);P=np.c_[N,d];K=(P[:,:,None]*P[:,None,:])*(ar[:,None,None]);Qm=np.zeros((n,4,4))
    for k in range(3): np.add.at(Qm,F[:,k],K)
    iu=np.triu_indices(4);Q=[list(q) for q in Qm[:,iu[0],iu[1]]];F=[list(map(int,f)) for f in F];VF=[set() for _ in range(n)];NB=[set() for _ in range(n)];alive=[True]*len(F);ver=[0]*n;r=list(map(int,role));ro=float(ar.mean())
    for i,f in enumerate(F):
        for a in f: VF[a].add(i)
        a,b,c=f;NB[a]|={b,c};NB[b]|={a,c};NB[c]|={a,b}
    def err(q,x,y,z): return q[0]*x*x+2*q[1]*x*y+2*q[2]*x*z+2*q[3]*x+q[4]*y*y+2*q[5]*y*z+2*q[6]*y+q[7]*z*z+2*q[8]*z+q[9]
    def cand(a,b):
        q=[u+v for u,v in zip(Q[a],Q[b])];A,B=V[a],V[b];M=tuple((u+v)/2 for u,v in zip(A,B));o=[(err(q,*p),p) for p in((A,B,M) if r[a]==r[b] else (A,B))];e,p=min(o);l=sum((u-v)**2 for u,v in zip(A,B));e=abs(e)+ro*l*2e-4
        if r[a]!=r[b]: e=e*30+ro*3e-9
        return e,p
    H=[]
    for a in range(n):
        for b in NB[a]:
            if a<b: e,p=cand(a,b);H.append((e,a,b,0,0,p))
    heapq.heapify(H);left=len(F);out=[];targets=sorted(targets,reverse=True)
    def snap():
        f=np.array([f for f,k in zip(F,alive) if k]);u,i=np.unique(f,return_inverse=True);return np.array([V[k] for k in u]),i.reshape(-1,3),u
    while targets:
        if left<=targets[0] or not H: out.append(snap());targets.pop(0);continue
        e,a,b,va,vb,p=heapq.heappop(H)
        if ver[a]!=va or ver[b]!=vb or b not in NB[a]: continue
        if len(NB[a]&NB[b])>2: continue
        bad=False
        for s,o in((a,b),(b,a)):
            for i in VF[s]:
                f=F[i]
                if o in f: continue
                k=f.index(s);A,B=V[f[(k+1)%3]],V[f[(k+2)%3]];O=V[s];u=[B[j]-A[j] for j in(0,1,2)];w=[O[j]-A[j] for j in(0,1,2)];x=[p[j]-A[j] for j in(0,1,2)];n0=(u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]);n1=(u[1]*x[2]-u[2]*x[1],u[2]*x[0]-u[0]*x[2],u[0]*x[1]-u[1]*x[0]);dt=sum(g*h for g,h in zip(n0,n1))
                if dt<=0 or dt*dt<.06*sum(g*g for g in n0)*sum(g*g for g in n1): bad=True;break
            if bad: break
        if bad: continue
        V[a]=p;Q[a]=[u+v for u,v in zip(Q[a],Q[b])]
        for i in list(VF[b]):
            f=F[i]
            if a in f:
                alive[i]=False;left-=1
                for q in f: VF[q].discard(i)
            else: f[f.index(b)]=a;VF[a].add(i)
        for q in NB[b]:
            NB[q].discard(b)
            if q!=a: NB[q].add(a);NB[a].add(q)
        NB[a].discard(b);NB[a].discard(a);NB[b]=set();ver[b]+=1;ver[a]+=1
        for q in NB[a]: ee,pp=cand(a,q);heapq.heappush(H,(ee,a,q,ver[a],ver[q],pp))
    return out
