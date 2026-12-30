# One short music loop for every emote, made from scratch. Run from the game folder: python3 dev/song/emotes.py
import numpy as np, scipy.signal as sg, scipy.io.wavfile as wav, subprocess, os, tempfile
R=44100; rng=np.random.default_rng(11); F=lambda m:440*2**((m-69)/12); T=lambda n:np.arange(n)/R
def filt(x,kind,f,o=2):return sg.lfilter(*sg.butter(o,f,btype=kind,fs=R),x)
def env(n,a=.01,r=.05):t=T(n);return np.minimum(1,t/a)*np.clip((n/R-t)/r,0,1)
def saw(f,t,ph=0):return sg.sawtooth(2*np.pi*f*t+ph)
def garmon(m,d):   # the accordion: two reeds a little apart, and one an octave up
    n=int((d+.04)*R);t=T(n);f=F(m)*(1+.003*np.sin(2*np.pi*5.5*t)*np.clip((t-.2)*5,0,1));ph=2*np.pi*np.cumsum(f)/R
    y=sg.sawtooth(ph)+sg.sawtooth(ph*1.006+1)+.5*sg.square(ph*2.003,.4)
    y=filt(y,'band',[220,3800]);y+=.6*sg.lfilter(*sg.iirpeak(1100,3,fs=R),y);return y*env(n,.018,.035)/3
def pluck(m,d):
    n=int(d*R);f=F(m);D=int(R/f);ex=np.zeros(n);ex[:D]=filt(rng.uniform(-1,1,D),'low',6000,1);a=np.zeros(D+2);a[0]=1;a[D]=a[D+1]=-.498;return sg.lfilter([1],a,ex)*env(n,.002,.03)
def square(m,d):n=int(d*R);t=T(n);return filt(sg.square(2*np.pi*F(m)*t,.5),'low',3200)*np.exp(-t*3)*env(n,.004,.02)*.6
def lead(m,d):n=int((d+.05)*R);t=T(n);return filt(saw(F(m),t)+saw(F(m)*1.008,t,2),'low',2600)*env(n,.02,.05)*.5
def dist(m,d):n=int(d*R);t=T(n);x=sum(saw(F(k),t) for k in(m,m+7,m+12));return filt(np.tanh(x*3),'low',3400)*np.exp(-t*1.6)*env(n,.004,.02)*.7
def organ(m,d):n=int(d*R);t=T(n);f=F(m);return sum(np.sin(2*np.pi*f*k*t)*a for k,a in((1,1),(2,.5),(3,.3),(4,.15)))*env(n,.01,.04)*.5
def bell(m,d):n=int(max(d,1.0)*R);t=T(n);f=F(m);return sum(np.sin(2*np.pi*f*k*t)*a*np.exp(-t*c) for k,a,c in((1,1,4),(2.01,.4,6),(3.98,.15,9)))*env(n,.002,.1)
def bass(m,d):n=int(d*R);t=T(n);f=F(m);return np.tanh(1.4*(np.sin(2*np.pi*f*t)+.3*saw(f,t)*np.exp(-t*8)))*env(n,.006,.05)*np.exp(-t*1.2)
def noise(n):return rng.normal(size=n)
def kick():n=int(.35*R);t=T(n);return np.sin(2*np.pi*(48*t+(110/32)*(1-np.exp(-32*t))))*np.exp(-t*9)
def snare():n=int(.22*R);t=T(n);return filt(noise(n),'band',[1200,7000])*np.exp(-t*24)*.8+np.sin(2*np.pi*190*t)*np.exp(-t*30)*.6
def clap():n=int(.25*R);t=T(n);e=sum(np.where(t>=d,np.exp(-(t-d)*(150 if d<.02 else 22)),0) for d in(0,.01,.022));return filt(noise(n),'band',[900,5000])*e*.7
def hat(o=0):n=int((.2 if o else .045)*R);t=T(n);return filt(noise(n),'high',7500,4)*np.exp(-t*(16 if o else 80))*.45
def dhol(k):
    n=int(.4*R);t=T(n)
    if k=='d':return np.sin(2*np.pi*(95*t+1.4*(1-np.exp(-18*t))))*np.exp(-t*11)+.3*np.sin(2*np.pi*178*t)*np.exp(-t*18)+.2*noise(n)*np.exp(-t*110)
    return (.5*np.sin(2*np.pi*345*t)+.3*np.sin(2*np.pi*540*t))*np.exp(-t*42)+.6*filt(noise(n),'band',[1700,7000])*np.exp(-t*60)

class Song:
    def __init__(s,beat,beats):s.b=beat;s.N=int(round(beat*beats*R));s.x=np.zeros(s.N);s.beats=beats
    def put(s,at,y,v=1):i=(int(round(at*s.b*R))+np.arange(len(y)))%s.N;np.add.at(s.x,i,y*v)
    def tune(s,inst,notes,v=.3,start=0):   # [(midi or 0 for a rest, beats)]
        t=start
        for m,d in notes:
            if m:s.put(t,inst(m,d*s.b*.95),v)
            t+=d
    def save(s,name):
        y=filt(s.x,'high',45);y=np.tanh(y/np.abs(y).max()*1.4);y*=.75/np.abs(y).max();lap=int(.1*R);out=np.concatenate([y[-lap:],y,y[:lap]])
        with tempfile.NamedTemporaryFile(suffix='.wav',delete=False) as f:tmp=f.name
        wav.write(tmp,R,(out*32767).astype(np.int16));subprocess.run(['ffmpeg','-y','-loglevel','error','-i',tmp,'-c:a','libmp3lame','-b:a','80k','audio/emote/'+name+'.mp3'],check=True);os.remove(tmp)
        print("%s:%.4f"%(name,s.N/R),end=' ')

def lezginka():
    # 6/8, fast: the beat is half a bar, three quick notes to the beat. 32 beats = 16 bars, which the dance follows.
    s=Song(.42,32);q=1/3
    A=[(69,q),(72,q),(76,q),(76,q),(74,q),(72,q), (74,q),(76,q),(74,q),(72,2*q),(71,q), (69,q),(72,q),(76,q),(77,q),(76,q),(74,q), (76,2*q),(74,q),(76,1)]
    B=[(81,q),(80,q),(81,q),(76,2*q),(76,q), (77,q),(76,q),(74,q),(76,2*q),(72,q), (74,q),(72,q),(71,q),(72,q),(74,q),(76,q), (71,q),(72,q),(71,q),(69,1)]
    C=[(76,q),(76,q),(76,q),(77,q),(76,q),(74,q),(72,q),(72,q),(72,q),(74,q),(72,q),(71,q),(69,q),(71,q),(72,q),(74,q),(76,q),(77,q),(80,q),(77,q),(76,q),(81,1)]
    for start,line in((0,A),(8,A),(16,B),(24,C)):s.tune(garmon,line,.42,start)
    s.tune(garmon,A,.14,8) 
    for b in range(32):
        bar=b//2;root=[45,45,41,40][(bar%4)]
        if b%2==0:s.put(b,bass(root,.5*s.b*3),.45)
        for k in(1,2):
            for m in(root+12,root+19,root+24 if root!=40 else root+23):s.put(b+k*q,garmon(m,q*s.b*.6),.07)
        # the drum: deep stroke on the beat, quick dry strokes rolling between
        s.put(b,dhol('d'),.8 if b%2==0 else .5)
        for k,v in((q,.3),(2*q,.55)):s.put(b+k,dhol('t'),v)
        s.put(b+2*q+q/2,dhol('t'),.22)
        if bar%2:s.put(b+q,clap(),.3)
        s.put(b+2*q,clap(),.25)
    for b in(14,15,30,31):
        for k in range(6):s.put(b+k/6,dhol('t'),.25+.05*k)
    s.save('kazak')

def simple(name,bpm,beats,drums,line=None,inst=None,bassline=None,lv=.3,swing=0,extra=None):
    s=Song(60/bpm,beats)
    for b in range(beats):
        for at,kind,v in drums:
            y={'k':kick,'s':snare,'c':clap,'h':hat,'o':lambda:hat(1),'d':lambda:dhol('d'),'t':lambda:dhol('t')}[kind]
            if at<1 or (b%int(np.ceil(at+.001)))==int(at):s.put(b-(b%int(np.ceil(at+.001)) if at>=1 else 0)+at,y(),v)
    if line:s.tune(inst,line,lv)
    if bassline:s.tune(bass,bassline,.45)
    if extra:extra(s)
    s.save(name)

lezginka()
K4=[(0,'k',.8),(1,'s',.5),(0,'h',.3),(.5,'h',.4)]
simple('wave',112,8,[(0,'c',.0),(0,'h',.25),(.5,'h',.2),(0,'k',.4)],[(72,.5),(76,.5),(79,1),(76,.5),(79,.5),(84,1),(83,.5),(79,.5),(81,1),(79,2)],bell,[(48,2),(53,2),(55,2),(48,2)])
simple('cheer',140,8,K4+[(.5,'c',.35)],[(72,.5),(72,.25),(72,.25),(76,.5),(79,.5),(84,1.5),(0,.5),(83,.5),(81,.5),(83,.5),(84,.5),(79,2)],lead,[(48,1),(55,1),(53,1),(55,1),(48,1),(55,1),(53,1),(55,1)])
simple('groove',96,8,[(0,'k',.8),(1,'c',.5),(0,'h',.3),(.5,'h',.2),(.75,'h',.15)],[(0,.5),(64,.25),(67,.25),(69,.5),(67,.5),(0,1),(64,.5),(62,.5),(0,.5),(64,.25),(67,.25),(72,.5),(69,.5),(67,2)],pluck,[(45,.75),(45,.25),(0,.5),(48,.5),(50,.75),(52,.25),(0,1),(45,.75),(45,.25),(0,.5),(43,.5),(45,2)],.55)
simple('jacks',150,8,K4,[(76,.5),(79,.5),(76,.5),(79,.5),(77,.5),(81,.5),(77,.5),(81,.5),(79,.5),(83,.5),(79,.5),(83,.5),(84,.5),(83,.5),(81,.5),(79,.5)],square,[(48,1),(48,1),(53,1),(53,1),(55,1),(55,1),(48,1),(55,1)])
simple('robot',120,8,[(0,'k',.8),(1,'s',.4),(.5,'h',.35),(.75,'h',.2)],[(60,.25),(0,.25),(60,.25),(72,.25),(63,.5),(0,.5),(67,.25),(65,.25),(63,.25),(0,.25),(60,1),(60,.25),(0,.25),(60,.25),(72,.25),(70,.5),(0,.5),(67,.25),(68,.25),(67,.25),(63,.25),(60,1)],square,[(36,1)]*8,.35)
simple('spin',126,8,[(0,'k',.6),(.5,'o',.3),(1,'c',.4)],[(69+i,.25) if False else (m,.25) for i,m in enumerate([72,76,79,84,79,76]*5+[77,79])],bell,[(48,2),(45,2),(41,2),(43,2)],.2)
simple('salute',104,8,[(0,'s',.5),(.5,'s',.2),(.75,'s',.3),(0,'k',.3)],[(67,.75),(67,.25),(72,1),(67,.75),(72,.25),(76,1),(79,1.5),(76,.5),(72,2)],lead,[(48,2),(43,2),(48,2),(43,2)],.45)
simple('shrug',84,4,[(0,'h',.2),(1,'t',.2)],[(67,.5),(66,.5),(65,.5),(64,1),(0,.5),(62,.25),(63,.75)],organ,[(43,2),(42,1),(41,1)])
simple('pushup',130,8,[(0,'k',.9),(1,'s',.6),(.5,'h',.3)],[(0,1),(57,.5),(60,.5),(0,1),(62,.5),(60,.5),(0,1),(64,.5),(62,.5),(60,.5),(62,.5),(57,1)],dist,[(33,.5)]*16,.2)
simple('disco',120,8,[(0,'k',.9),(1,'c',.4),(.5,'o',.35),(.25,'h',.15),(.75,'h',.15)],[(0,.5),(81,.25),(79,.25),(76,.5),(72,.5),(74,.5),(76,.5),(0,1),(0,.5),(81,.25),(79,.25),(84,.5),(81,.5),(79,1),(76,1)],lead,[(33,.5),(45,.5)]*2+[(38,.5),(50,.5)]*2+[(29,.5),(41,.5)]*2+[(31,.5),(43,.5)]*2)
simple('twist',160,8,[(0,'k',.7),(1,'s',.6),(0,'h',.3),(.67,'h',.3)],[(69,.67),(69,.33),(72,.67),(73,.33),(76,1),(73,1),(74,.67),(74,.33),(72,.67),(71,.33),(69,2)],organ,[(45,1),(49,1),(52,1),(54,1),(55,1),(54,1),(52,1),(49,1)],.4)
simple('sprinkler',116,8,[(0,'k',.8),(1,'c',.5),(.25,'t',.3),(.5,'h',.4),(.75,'t',.2)],[(0,.5),(76,.25),(76,.25),(0,.5),(74,.5)]*3+[(76,.25),(77,.25),(79,.25),(81,.25),(84,1)],pluck,[(40,.5),(0,.5),(40,.5),(43,.5)]*4,.55)
simple('backslide',110,8,[(0,'k',.9),(1,'s',.55),(0,'h',.3),(.5,'h',.25)],[(0,1.5),(78,.25),(76,.25),(73,.5),(0,1.5),(0,1.5),(71,.25),(73,.25),(76,.5),(0,1.5)],bell,[(42,.5),(37,.5),(40,.5),(42,.5),(0,.5),(42,.5),(40,.5),(37,.5)]*2,.22)
simple('shred',145,8,[(0,'k',.9),(1,'s',.7),(.5,'h',.35),(0,'h',.3)],[(40,.5),(40,.5),(43,.5),(40,.5),(40,.5),(45,.5),(43,1),(40,.5),(40,.5),(43,.5),(40,.5),(46,.5),(45,.5),(43,1)],dist,[(28,.5)]*16,.5)
simple('flex',92,8,[(0,'d',.8),(1,'d',.6),(.5,'t',.3),(.75,'t',.2)],[(60,.5),(60,.25),(63,.25),(67,1.5),(65,.5),(63,1),(62,.5),(63,.5),(62,.5),(58,.5),(60,2)],lead,[(36,2),(34,2),(32,2),(36,2)],.45)
def gopak():
    # 2/4 and fast: oom-pah bass, accordion, tambourine. 32 beats, which the dance follows.
    s=Song(.45,32);h=.5;e=.25
    A=[(76,h),(76,e),(77,e),(76,h),(72,h),(74,h),(74,e),(76,e),(74,h),(71,h),(72,e),(74,e),(76,e),(77,e),(79,h),(76,h),(74,e),(72,e),(71,e),(74,e),(69,1)]
    B=[(81,e),(80,e),(81,e),(83,e),(84,h),(81,h),(79,e),(77,e),(79,e),(81,e),(83,h),(79,h),(77,e),(76,e),(77,e),(79,e),(81,e),(79,e),(77,e),(76,e),(74,h),(76,h),(69,1)]
    for start,line in((0,A),(8,A),(16,B),(24,B)):s.tune(garmon,line,.4,start)
    s.tune(pluck,A,.25,8)
    chords=[(45,57),(43,55),(48,60),(45,57)]
    for b in range(32):
        root,ch=chords[(b//2)%4]
        s.put(b,bass(root-(0 if b%2==0 else 5),.3),.55);s.put(b,kick(),.55)
        for m in(ch,ch+(4 if root!=45 else 3),ch+7):s.put(b+.5,garmon(m,.14),.09)
        s.put(b+.5,snare(),.3);s.put(b+.5,clap(),.3)
        for k in range(4):s.put(b+k*.25,hat(),.35 if k%2==0 else .22)
    for b in(7,15,23,31):
        for k in range(4):s.put(b+k*.25,clap(),.45)
    s.save('gopak')
gopak()
print()
