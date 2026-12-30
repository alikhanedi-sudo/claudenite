# The lobby song, made from scratch: plucked strings, frame drums, warm pads and a soft beat in D minor.
import numpy as np, scipy.signal as sg, subprocess, sys
R=44100; BPM=96; B=60/BPM; BAR=4*B; BARS=40; N=int(round(BARS*BAR*R)); rng=np.random.default_rng(7)
L={k:np.zeros((N,2)) for k in('pluck','lead','pad','bass','drum','perc','bell')}
F=lambda m:440*2**((m-69)/12)
def put(bus,t,x,pan=0,v=1):
    # everything wraps round the end, so the loop has no seam
    i=int(round(t*R))%N; a=(pan+1)*np.pi/4; idx=(i+np.arange(len(x)))%N
    np.add.at(L[bus],idx,np.stack([x*np.cos(a),x*np.sin(a)],1)*v*1.2)
cache={}
def string(m,dur=1.6,bright=.5,body=1):
    k=(m,dur,bright);
    if k in cache:return cache[k]
    f=F(m);n=int(dur*R);p=R/f-.5;D=int(p);fr=p-D;ex=rng.uniform(-1,1,D+2);ex=sg.lfilter([bright],[1,-(1-bright)],ex);pos=max(1,int(D*.18));ex[pos:]-=ex[:-pos]*.8
    x=np.zeros(n);x[:D+2]=ex[:n][:D+2];dec=.9965**(1 if m<62 else 1.4)
    # comb filter y[i]=x[i]+dec*((1-fr)*avg(y[i-D])+...)
    a=np.zeros(D+3);a[0]=1;h=np.convolve([.5,.5],[1-fr,fr]);a[D:D+3]-=dec*h;y=sg.lfilter([1],a,x)
    # wooden body
    y=y+.5*sg.lfilter(*sg.iirpeak(210,2,fs=R),y)+.4*sg.lfilter(*sg.iirpeak(480,3,fs=R),y)
    y*=np.exp(-np.arange(n)/R*1.1)*np.minimum(1,(n-np.arange(n))/(.03*R));y/=np.abs(y).max()+1e-9;cache[k]=y;return y
def env(n,a,d,s,r):
    t=np.arange(n)/R;T=n/R;return np.minimum(1,t/a)*np.where(t<a+d,1-(1-s)*np.clip((t-a)/d,0,1),s)*np.clip((T-t)/r,0,1)
def pad(m,dur):
    n=int((dur+1.2)*R);t=np.arange(n)/R;f=F(m);y=0
    for det,ph in((-.09,.1),(.0,.5),(.1,.8)):y=y+sg.sawtooth(2*np.pi*(f*2**(det/12)*t+ph)+.4*np.sin(2*np.pi*.3*t+ph*6))
    b,a=sg.butter(2,[90,1150],btype='band',fs=R);return sg.lfilter(b,a,y)*env(n,.7,.5,.8,1.2)/3
def bass(m,dur):
    n=int(dur*R);t=np.arange(n)/R;f=F(m);y=np.sin(2*np.pi*f*t)+.35*np.sin(4*np.pi*f*t)*np.exp(-t*3)+.12*sg.sawtooth(2*np.pi*f*t)*np.exp(-t*7);return np.tanh(y*1.2)*env(n,.008,.2,.75,.06)
def flute(m,dur,slide=None):
    # a breathy reed that leans into its notes
    n=int((dur+.12)*R);t=np.arange(n)/R;f=np.full(n,F(m),float)
    if slide:f=F(m)+(F(slide)-F(m))*np.exp(-t*26)
    vib=1+.006*np.sin(2*np.pi*5.3*t)*np.clip((t-.22)*4,0,1);ph=2*np.pi*np.cumsum(f*vib)/R
    y=np.sin(ph)+.42*np.sin(2*ph)+.24*np.sin(3*ph)+.1*np.sin(4*ph)+.05*np.sin(5*ph);nz=sg.lfilter(*sg.butter(2,[900,4200],btype='band',fs=R),rng.normal(size=n));return (y*.7+nz*.13)*env(n,.045,.15,.85,.12)
def kick():
    n=int(.42*R);t=np.arange(n)/R;return np.sin(2*np.pi*(46*t+ (150-46)/34*(1-np.exp(-34*t))))*np.exp(-t*8)+.25*rng.normal(size=n)*np.exp(-t*400)
def clap():
    n=int(.3*R);t=np.arange(n)/R;x=rng.normal(size=n);e=sum(np.where(t>=d,np.exp(-(t-d)*(140 if d<.02 else 17)),0) for d in(0,.009,.02));return sg.lfilter(*sg.butter(2,[850,5200],btype='band',fs=R),x)*e
def hat(o=0):
    n=int((.05 if not o else .24)*R);t=np.arange(n)/R;return sg.lfilter(*sg.butter(4,7500,btype='high',fs=R),rng.normal(size=n))*np.exp(-t*(75 if not o else 14))
def dhol(k):
    # frame drum: d a deep stroke in the middle, t a dry one at the rim
    n=int(.5*R);t=np.arange(n)/R
    if k=='d':return np.sin(2*np.pi*(92*t+22/18*(1-np.exp(-18*t))))*np.exp(-t*9)+.3*np.sin(2*np.pi*171*t)*np.exp(-t*16)+.12*rng.normal(size=n)*np.exp(-t*90)
    return (.6*np.sin(2*np.pi*330*t)+.4*np.sin(2*np.pi*512*t))*np.exp(-t*34)+.45*sg.lfilter(*sg.butter(2,[1500,6500],btype='band',fs=R),rng.normal(size=n))*np.exp(-t*55)
def bell(m):
    n=int(2.2*R);t=np.arange(n)/R;f=F(m);return sum(np.sin(2*np.pi*f*k*t)*a*np.exp(-t*d) for k,a,d in((1,1,2.2),(2.01,.5,3.6),(3.98,.22,6),(5.4,.1,10)))
K,C,H,O,DD,DT=kick(),clap(),hat(),hat(1),dhol('d'),dhol('t')
# chords: root for the bass, then the notes of the hand
CH={'Dm':(38,[57,62,65,69]),'Bb':(34,[58,62,65,70]),'F':(41,[57,60,65,69]),'C':(36,[55,60,64,67]),'Gm':(43,[58,62,67,70]),'A':(33,[57,61,64,69]),'Am':(33,[57,60,64,69])}
P1=['Dm','Bb','F','C'];P2=['Dm','Bb','Gm','A'];P3=['Bb','C','Dm','F','Gm','Dm','Bb','A']
SONG=P1+P2+P1+P2+P1+P2+P3+P1+P2   # 4*6 + 8 + 8 = 40
assert len(SONG)==BARS
S=dict(intro=(0,8),verse=(8,16),hook=(16,24),lift=(24,32),last=(32,40))
sec=lambda b:next(k for k,(a,z) in S.items() if a<=b<z)
PAT=[0,2,1,3,2,1,3,2];h=lambda t,s=.008:t+rng.normal()*s
for b,c in enumerate(SONG):
    t0=b*BAR;root,notes=CH[c];s=sec(b);drums=s!='intro' and not(b in(24,25));full=s in('hook','last')
    # plucked figure in eighths, with a strummed first beat
    for i,q in enumerate(PAT):
        m=notes[q]+(12 if i==6 and b%2 else 0);put('pluck',h(t0+i*B/2+(B*.06 if i%2 else 0)),string(m,1.7,.42 if i%4 else .6),-.35+.1*(q-1),.5 if i%4 else .72)
    if b%4==0:
        for j,m in enumerate(notes):put('pluck',t0+j*.022,string(m-12 if j==0 else m,2.2,.5),.3,.4)
    for j,m in enumerate(notes):put('pad',t0-.05,pad(m,BAR),(-.6,.6,-.25,.25)[j],.30 if s=='intro' else .24 if not full else .32)
    if s!='intro':
        for at,d,o in((0,1.4,0),(1.5,.45,0),(2.5,.9,7 if c!='A' else 7),(3.5,.45,12 if b%2 else 0)):put('bass',t0+at*B,bass(root+(o if root+o<50 else 0),d*B),0,.62)
    else:
        if b>=4:put('bass',t0,bass(root,3.6*B),0,.4)
    if drums:
        for at in((0,1.75,2.5) if b%2 else(0,2.5)):put('drum',t0+at*B,K,0,.95)
        for at in(1,3):put('drum',h(t0+at*B,.003),C,.05,.42)
        for i in range(8):put('drum',h(t0+i*B/2+(B*.07 if i%2 else 0),.004),H,.3,(.16 if i%2 else .1)*(1.2 if full else 1))
        if full:put('drum',t0+3.5*B,O,.3,.09)
    # the frame drum: a rolling six against the four, busier as the song grows
    if s!='intro' or b>=4:
        for at,k,v in((0,'d',.8),(.75,'t',.35),(1.5,'t',.5),(2,'d',.55),(2.75,'t',.4),(3,'t',.3),(3.5,'t',.55)):put('perc',h(t0+at*B,.005),DD if k=='d' else DT,-.2 if k=='d' else .4,v*(.42 if s=='intro' else .5))
        if b%4==3:
            for i in range(6):put('perc',t0+(3+i/6)*B,DT,.4-.12*i,.16+.05*i)
# the tune: [beat, note, length, slide-from]
A1=[(0,69,.75),(.75,70,.25),(1,69,.5),(1.5,65,.5),(2,62,1.5),(3.5,64,.5),(4,65,1),(5,67,.5),(5.5,65,.5),(6,62,2),(8,69,.75),(8.75,70,.25),(9,72,.5),(9.5,69,.5),(10,65,1.5),(11.5,67,.5),(12,67,.75),(12.75,69,.25),(13,67,.5),(13.5,64,.5),(14,60,2)]
A2=[(0,69,.75),(.75,70,.25),(1,69,.5),(1.5,65,.5),(2,62,1.5),(3.5,64,.5),(4,65,1),(5,70,.5),(5.5,69,.5),(6,65,2),(8,67,.75),(8.75,69,.25),(9,70,.5),(9.5,69,.5),(10,67,1),(11,65,.5),(11.5,64,.5),(12,64,1),(13,61,.5),(13.5,64,.5),(14,69,2)]
LF=[(0,74,1.5),(1.5,72,.5),(2,70,1),(3,69,1),(4,72,1.5),(5.5,70,.5),(6,67,2),(8,69,1),(9,74,1),(10,77,1.5),(11.5,76,.5),(12,72,3),(16,70,1),(17,74,1),(18,79,1.5),(19.5,77,.5),(20,74,1.5),(21.5,72,.5),(22,69,2),(24,70,1),(25,74,1),(26,77,1),(27,74,1),(28,73,2),(30,76,1),(31,81,1)]
def tune(bar,notes,who,v,up=0):
    for i,(at,m,d) in enumerate(notes):
        t=bar*BAR+at*B
        if who=='s':
            put('lead',h(t,.004),string(m+up,2.2,.75),.12,v)
            if d>=1.5:   # held notes are trembled, the way long notes are kept alive on a lute
                for k in range(1,int(d*4)):put('lead',t+k*B/4,string(m+up,.9,.6),.12,v*(.28+.1*(k%2)))
        else:put('lead',t,flute(m+up,d*B*.94,m+up-(2 if d>=1 else 1)),-.1,v)
tune(8,A1,'s',.62);tune(12,A2,'s',.62)
tune(16,A1,'f',.26);tune(20,A2,'f',.26);tune(16,A1,'s',.32,12);tune(20,A2,'s',.32,12)
tune(24,LF,'f',.24)
tune(32,A1,'f',.24);tune(36,A2,'f',.24);tune(32,A1,'s',.4);tune(36,A2,'s',.4)
for b in(0,2,4,6,24,26,28,30):
    for i,m in enumerate((74,81,77)):put('bell',b*BAR+(2+i*.5)*B,bell(m),(-.6,.6,0)[i],.075)
# ---- mix ----
def wrapfilt(x,b,a):y=sg.lfilter(b,a,np.concatenate([x,x]),axis=0);return y[N:]
def verb(x,T=2.1,w=.0):
    n=int(T*R);t=np.arange(n)/R;ir=rng.normal(size=(n,2))*np.exp(-t*6.9/T)[:,None];ir=sg.lfilter(*sg.butter(1,4200,fs=R),ir,axis=0);ir[:int(.018*R)]=0;ir/=np.sqrt((ir**2).sum(0));X=np.fft.rfft(x,axis=0);I=np.fft.rfft(np.pad(ir,((0,N-n),(0,0))),axis=0);return np.fft.irfft(X*I,N,axis=0)
def norm(k,db):x=L[k];return x/(np.sqrt((x**2).mean())+1e-9)*10**(db/20)
g=dict(pluck=-24,lead=-23,pad=-28,bass=-22.5,drum=-22,perc=-27,bell=-37);X={k:norm(k,v) for k,v in g.items()}
send=X['pluck']*.5+X['lead']*.6+X['pad']*.4+X['perc']*.35+X['bell']*1.2+X['drum']*.07;send=wrapfilt(send,*sg.butter(1,220,btype='high',fs=R))
d=int(round(.75*B*R));echo=sum(np.roll(X['lead'][:,::-1] if i%2 else X['lead'],d*i,axis=0)*.3**i for i in(1,2,3))
# the kick leans on the pads a little
duck=np.ones(N);kk=np.zeros(N)
for b in range(BARS):
    if sec(b)!='intro' and b not in(24,25):
        for at in((0,1.75,2.5) if b%2 else(0,2.5)):i=int((b*BAR+at*B)*R);n=int(.3*R);j=(i+np.arange(n))%N;duck[j]=np.minimum(duck[j],1-.35*np.exp(-np.arange(n)/R*12))
X['pad']*=duck[:,None];X['bass']*=(duck[:,None]*.5+.5)
m=sum(X.values())+verb(send)*.75+echo*.8
m=wrapfilt(m,*sg.butter(2,32,btype='high',fs=R));m=np.tanh(m/np.abs(m).max()*1.35);m*=10**(-2/20)/np.abs(m).max()
lap=int(.25*R);out=np.concatenate([m[-lap:],m,m[:lap]])
import scipy.io.wavfile as w;w.write('/home/claude/song/song.wav',R,(out*32767).astype(np.int16));print('loop',N/R)
subprocess.run(['ffmpeg','-y','-loglevel','error','-i','/home/claude/song/song.wav','-c:a','libmp3lame','-b:a','128k',sys.argv[1]],check=True)
