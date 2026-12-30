# One hand as text for js/handdata.js (js/forged.js unpacks it).
import numpy as np,base64
def pack(P,N,r,t,F):
    order=F.ravel();_,first=np.unique(order,return_index=True);seq=order[np.sort(first)];new=np.full(len(P),-1);new[seq]=np.arange(len(seq));P,N,r,t=P[seq],N[seq],r[seq],t[seq];v=bytearray();prev=0
    for i in new[F].ravel():
        d=int(i)-prev;prev=int(i);z=(d<<1)^(d>>31)
        while z>127: v.append(z&127|128);z>>=7
        v.append(z)
    assert np.abs(P).max()<.2,np.abs(P).max()
    return base64.b64encode(np.array([len(P),len(F)],'<u2').tobytes()+np.round(P/.2*32767).astype('<i2').tobytes()+np.round(N*127).astype('i1').tobytes()+(r.astype('u1')<<6|np.clip(np.round(t/1.6*63),0,63).astype('u1')).tobytes()+bytes(v)).decode()
