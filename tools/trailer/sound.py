# The soundtrack, made from nothing but numbers. python3 sound.py out.wav   (needs numpy). 120 beats a minute, cut to film.js.
import sys,wave,numpy as np
SR=44100;END=135.5;N=int(SR*(END+.1));rng=np.random.default_rng(7)
music,drums,fx,send=[np.zeros((N,2)) for _ in range(4)]
T=lambda d:np.arange(int(d*SR))/SR
hz=lambda m:440*2**((m-69)/12)
def put(bus,x,t,g=1,pan=0,rev=0):
    i=int(t*SR)
    if i<0 or i>=N:return
    x=x[:N-i];L=np.sqrt((1-pan)/2)*1.414;R=np.sqrt((1+pan)/2)*1.414
    s=np.stack([x*L,x*R],1)*g if x.ndim==1 else x*g
    bus[i:i+len(s)]+=s
    if rev:send[i:i+len(s)]+=s*rev
def filt(x,lo=0,hi=20000,soft=1.6):
    n=1<<int(np.ceil(np.log2(len(x)+1)));F=np.fft.rfft(x,n);f=np.fft.rfftfreq(n,1/SR)
    g=1/(1+(f/hi)**(2*soft))
    if lo:g=g*(1-1/(1+(f/lo)**(2*soft)))
    return np.fft.irfft(F*g,n)[:len(x)]
memo={}
def once(f):
    def g(*a):
        k=(f.__name__,)+a
        if k not in memo:memo[k]=f(*a)
        return memo[k]
    return g
noise=lambda d:rng.uniform(-1,1,int(d*SR))
saw=lambda p:2*(p%1)-1
# ---- drums ----
@once
def kick():t=T(.42);return np.tanh(1.7*np.sin(2*np.pi*(46*t+ (150/26)*(1-np.exp(-26*t))))*np.exp(-7*t))*.95+filt(noise(.42),2000)*np.exp(-220*t)*.35
@once
def clap():
    t=T(.32);e=sum(np.exp(-150*np.abs(t-d))*(t>=d) for d in(0,.011,.022))*.5+np.exp(-17*np.maximum(t-.03,0))*(t>.03)
    return filt(noise(.32),900,7500)*e*.9+np.sin(2*np.pi*190*t)*np.exp(-30*t)*.35
@once
def hat(o=0):t=T(.3 if o else .07);return filt(noise(len(t)/SR+1e-6)[:len(t)],7000)*np.exp(-(13 if o else 75)*t)
@once
def tom(m):t=T(.4);f=hz(m);return np.sin(2*np.pi*(f*t+f*.09*(1-np.exp(-20*t))))*np.exp(-9*t)
@once
def crash():t=T(2.2);return filt(noise(2.2),3500)*np.exp(-2.4*t)
@once
def boom(d=1.8):t=T(d);return np.tanh(2.2*np.sin(2*np.pi*(34*t+11*(1-np.exp(-9*t))))*np.exp(-2.6*t))+filt(noise(d),0,700)*np.exp(-6*t)*1.6
def whoosh(d,a,b,peak=.7):
    t=T(d);n=noise(d);out=np.zeros(len(t));k=12
    for i in range(k):
        c=a*(b/a)**(i/(k-1));w=np.exp(-((t/d*(k-1)-i)/1.1)**2);out+=filt(n,c*.6,c*1.5)*w
    e=np.where(t<d*peak,(t/(d*peak))**2,np.maximum(0,1-(t-d*peak)/(d*(1-peak)))**1.5);return out*e*1.5
def riser(d):
    t=T(d);u=t/d;return (whoosh(d,300,9000,.97)*1.1+saw(np.cumsum(110*4**u)/SR)*.12*u*u+np.sin(2*np.pi*np.cumsum(220*4**u)/SR)*.14*u*u)
# ---- instruments ----
@once
def pluck(m,d=.4):
    t=T(d);f=hz(m);x=saw(f*t)+saw(f*1.006*t+.3);bright=filt(x,0,f*7+900);dull=filt(x,0,f*2+300);e=np.exp(-13*t);return(bright*e+dull*(1-e))*np.exp(-5.5*t)*.33
@once
def bell(m,d=1.1):t=T(d);f=hz(m);return(np.sin(2*np.pi*f*t+2.2*np.exp(-7*t)*np.sin(2*np.pi*f*3.5*t))+.35*np.sin(2*np.pi*2*f*t))*np.exp(-4.2*t)*.42
@once
def bass(m,d=.24):
    t=T(d+.05);f=hz(m);x=saw(f*t)*.7+np.sign(np.sin(2*np.pi*f*t))*.4;x=filt(x,0,700)+np.sin(2*np.pi*f*t)*.8;return np.tanh(1.3*x)*np.minimum(1,t*300)*np.where(t<d,1,np.maximum(0,1-(t-d)/.05))*.6
@once
def chip(m,d=.12,duty=.25):t=T(d);return((hz(m)*t%1<duty)*2.-1)*np.minimum(1,(d-t)*90)*.24
def chord(ms,d,cut=2600,att=.01):
    t=T(d+.25);out=np.zeros((len(t),2))
    for m in ms:
        f=hz(m)
        for k,dt in enumerate((-.011,-.004,.003,.010)):out[:,k%2]+=saw(f*(1+dt)*t+rng.random())
    e=np.minimum(1,t/att)*np.where(t<d,1,np.maximum(0,1-(t-d)/.25));return np.stack([filt(out[:,i],120,cut) for i in(0,1)],1)*e[:,None]*.1
# Am F C G, voiced to move little; roots for the bass
CH=[(57,60,64,69),(57,60,65,69),(55,60,64,67),(55,59,62,67)];RT=[33,29,36,31]
LEAD=[(76,0),(79,.75),(81,1),(76,1.5),  (77,2),(76,2.75),(72,3),(74,3.5),  (76,4),(79,4.75),(84,5),(83,5.5),  (81,6),(79,6.75),(74,7),(76,7.5)]
ducks=[]
def groove(a,b,kick_=1,clap_=1,hats=1,bass_=1,pad=1,arp=0,lead=0,four=1,cut=2600,disco=0,g=1):
    beats=int(round((b-a)*2))
    for i in range(beats):
        t=a+i*.5;c=(i//4)%4
        if kick_ and(four or i%4 in(0,)):put(drums,kick(),t,.95*g);ducks.append(t)
        if kick_ and not four and i%4==1:put(drums,kick(),t+.25,.8*g);ducks.append(t+.25)
        if clap_ and i%2==1:put(drums,clap(),t,.5*g,0,.12)
        if hats:
            put(drums,hat(1),t+.25,.22*g,.2)
            for q in(0,.125,.375):put(drums,hat(),t+q,(.2 if q else .12)*g*hats,-.25)
        if bass_:
            for k,q in enumerate((0,.125,.25,.375) if not disco else (0,.25)):
                if not disco and k==0 and kick_:continue
                put(music,bass(RT[c]+(12 if disco and k else 0)+(12 if not disco and k==3 and i%2 else 0),.11 if not disco else .2),t+q,.62*g)
        if pad and i%4==0:put(music,chord(CH[c],min(2,b-t)-.02,cut),t,.95*g,0,.18)
        if arp:
            for k in range(4):put(music,pluck(CH[c][(i*4+k*3)%4]+12*(1+(k+i)%2),.35),t+k*.125,.42*arp*g,.5*(-1)**k,.25)
    if lead:
        for bar in range(int((b-a)//8)+1):
            for m,o in LEAD:
                t=a+bar*8+o
                if t<b-.05:put(music,pluck(m,.5),t,.62*lead*g,0,.3);put(music,pluck(m+12,.4),t,.2*lead*g,.3,.3)
def key(t,g=1):x=filt(noise(.03),1500,6500)*np.exp(-190*T(.03))+np.sin(2*np.pi*rng.uniform(1300,1700)*T(.03))*np.exp(-260*T(.03))*.4;put(fx,x,t,.34*g,rng.uniform(-.4,.4),.06)
def pop(t,m=76,g=.4,pan=0):d=T(.12);f=hz(m);put(fx,np.sin(2*np.pi*(f*d+f*.5*d*d*6))*np.exp(-28*d),t,g,pan,.15)
def hit(t,g=1):put(fx,boom(),t,.62*g,0,.12);put(drums,crash(),t,.26*g,0,.2)
def sweepfx(t,g=.5):put(fx,whoosh(.6,500,5000,.6),t-.35,g,0,.1)
def enter(t):put(fx,boom(.7),t,.5);put(fx,clap(),t,.5,0,.2);put(fx,bell(81,.8),t+.02,.4,0,.4);put(fx,bell(88,.8),t+.09,.3,0,.4)
def type_(a,b,n):
    for i in range(n):key(a+(b-a)*(i+rng.uniform(-.2,.2))/n)
# ---- 0 the prompt ----
put(music,chord((45,52,57,64),5,900,1.5),0,.8,0,.4)
put(fx,whoosh(.45,1800,300,.9),.32,.35);put(fx,tom(45),.75,.6);type_(1.25,4,47)
for i in range(16):put(fx,tom(74+i%2*4),1.4+i*.165,.09,-.7+i*.09)
put(fx,whoosh(.6,400,3500,.8),4.4,.5);enter(5.0);put(fx,riser(.5),5,.35)
# ---- 1 the code ----
hit(5.5,.8);K,D=7.2,7
for b in range(14):
    t=5.5+b*.5
    put(drums,kick(),t,.55+.03*b);ducks.append(t)
    if b>=4:put(drums,clap(),t+.25 if b%2 else t+.25,.12+.02*b,0,.1)
    for k in range(2 if b<4 else 4 if b<9 else 8):put(drums,hat(),t+k*.5/(2 if b<4 else 4 if b<9 else 8),.12+.012*b,(-1)**k*.4)
    for k in range(2 if b<4 else 4 if b<10 else 8):s=(2 if b<4 else 4 if b<10 else 8);put(music,pluck(57+[0,3,7,12,15,12,7,3][(b*s+k)%8]+b,.25),t+k*.5/s,.42,(-1)**k*.5,.2)
    put(music,bass(33+b//2,.4),t,.55)
t=0.
while t<6.9:
    put(fx,filt(noise(.012),1800)*np.exp(-300*T(.012)),5.5+t,.2,.5);t+=1/min(38,3+7580*K*np.exp(K*t/D)/(D*(np.exp(K)-1))*.55)
put(fx,riser(3.6),9.9,.42);put(fx,whoosh(.7,4000,300,.3),12,.7)
d=T(.8);put(fx,np.sin(2*np.pi*np.cumsum(900*np.exp(-2.6*d)*(1+.05*np.sin(2*np.pi*9*d)))/SR)*np.exp(-2*d),12,.22,.3,.2)
# ---- 2 the name ----
hit(13.5,.9);groove(13.5,16.5,hats=.6,pad=1,arp=.8)
for i in range(6):put(fx,tom(52+i*2),13.5+.12+i*.06+.18,.28,-.6+i*.15)
sweepfx(15.4,.4);put(fx,riser(.6),16.15,.3)
hit(16.75,1.15);put(fx,filt(noise(1.1),2500)*np.exp(-6*T(1.1)),16.75,.5,-.4,.3)
for i in range(9):put(fx,bell(84+int(rng.integers(0,14)),.4),16.8+i*.06,.13,rng.uniform(-.8,.3),.4)
for i in range(4):pop(17.35+i*.05,69+i*3,.3,.3)
groove(17.0,20.0,kick_=1,hats=1,arp=1,pad=1)
for i,m in enumerate((69,76,81,88)):put(fx,bell(m),17.92+i*.05,.42,0,.4)
# ---- 3 the logo ----
put(music,chord((45,57,64,69),1.5,1400,.6),20.5,.8,0,.3);put(fx,riser(1.5),20.5,.5)
for i in range(10):put(fx,tom(48+i),20.5+.59+i*.085,.4,-.5+i*.1)
hit(22,1.5);groove(22,26,arp=.7,lead=1,cut=3800)
# ---- 4 why Claude ----
sweepfx(26);groove(26,30,four=0,arp=.6,lead=0)
for i,(p,h) in enumerate(((26.75,27.75),(27.25,28.25),(27.75,28.75))):
    pop(p,72+i*4,.45,-.6);put(fx,whoosh(.35,900,3000,.8),h-.3,.3);put(fx,bell(93-i*0,.7),h,.36,.1,.3);put(fx,bell(98.4,.5),h,.22,.1,.3);put(fx,tom(50),h,.5);pop(h+.12,64+i*5,.3,.6)
sweepfx(30);groove(30,33,four=0,arp=1,lead=0,pad=1)
d=T(1.3);put(fx,(np.sin(2*np.pi*np.cumsum(300+700*d/1.3)/SR)*(np.sin(2*np.pi*24*d)>0)*.5),30.05,.12,.4,.3)
for i in range(3):put(fx,bell(76+i*5),30.75+i*.5,.35,-.4,.3)
sweepfx(33);groove(33,36,arp=.7,lead=1)
for t in(33.6,34.5):pop(t,74,.3,-.4)
for t in(34.05,34.95):put(fx,bell(84),t,.3,-.3,.3);put(fx,bell(88),t+.07,.25,-.3,.3)
# ---- 4b raw: the same tune on a toy, then with everything ----
sweepfx(36)
for m,o in LEAD[:9]:
    if o<4.5:put(music,chip(m-12*0,.2),36+o,.55)
for i in range(9):
    t=36+i*.5;c=(i//4)%4;put(music,chip(RT[c]+12,.2,.5),t,.6);put(music,chip(RT[c]+12,.1,.5),t+.25,.45);put(drums,noise(.05)*np.exp(-60*T(.05)),t+.25,.14)
for i in range(9):put(drums,noise(.03)*np.exp(-90*T(.03)),36+i*.5,.12)
for k in range(12):put(fx,noise(.09)*np.exp(-30*T(.09)),36.5+k*.2,.10,.3)
t=0.
while t<2:key(38.5+t,.8);t+=.11-.07*np.sin(np.pi*t/2)
put(fx,riser(2),38.5,.42);hit(40.5,.7);groove(40.5,42,hats=.4,pad=0,arp=0,bass_=1);hit(42,1.1);groove(42,44,arp=1,lead=1,cut=4200)
for a in(40.5,42):
    for k in range(9):put(fx,filt(noise(.16),300,5200)*np.exp(-26*T(.16))+boom(.7)[:int(.16*SR)]*.4,a+.35+k*.1,.24,.15,.08)
sweepfx(44,.6);groove(44,52,four=0,clap_=1,arp=.8,pad=1)
for i,n in enumerate((19,33,48,41)):type_(44+i*2+.05,44+i*2+.65,min(n,14));enter(44.75+i*2)
# ---- 5 ways to play ----
sweepfx(52,.6);hit(52,.6)
for i in range(5):put(fx,tom(45+i*3),52.15+i*.09,.5,-.6+i*.3)
put(fx,riser(1),53,.3);hit(54,1);groove(54,63,arp=.9,lead=1,cut=4200)
d=T(3);put(fx,filt(noise(3),200,1400)*np.sin(np.pi*d/3)**.6,54,.3)
for i in range(6):put(fx,tom(57+i%3*3),57.15+i*.3,.34,(-1)**i*.4)
put(fx,filt(noise(2),100,500)*np.sin(np.pi*T(2)/2),59,.7)
for k in range(14):put(fx,filt(noise(.14),250,5200)*np.exp(-28*T(.14)),61.1+k*.1,.24,.15,.1)
# the bomb: half the drums, a beep that gets faster
hit(63,.6);put(music,chord((45,52,57),4,700,.3),63,.9,0,.3)
for i in range(4):put(drums,kick(),63+i,.9);put(drums,clap(),63.5+i,.3,0,.4);put(music,bass(33 if i<2 else 29,.8),63+i,.7)
t=0.;d=T(.07)
while t<4.25:put(fx,np.sin(2*np.pi*2100*d)*np.minimum(1,(.07-d)*120),63+t,.17,0,.25);t+=max(.09,.62-.135*t)
for i in range(4):put(fx,clap(),65+i*.5,.45,0,.3);put(music,bell(69+[0,3,7,10][i]),65+i*.5,.35,0,.4)
put(fx,riser(1.2),66.1,.4);hit(67.3,2.2);put(fx,filt(noise(1.9),0,900)*np.exp(-2.6*T(1.9)),67.3,1.1,0,.2)
sweepfx(69,.6);hit(69,.8);groove(69,76,arp=1,lead=1,cut=4200)
# ---- 6 skins ----
sweepfx(76,.6);hit(76,.8);groove(76,78,four=0,arp=0,pad=0,hats=1);put(fx,riser(1),77,.3)
for k in range(24):pop(76+k/12,60+k%5*3,.14,(-1)**k*.5)
groove(78,86,arp=.6,lead=1,cut=3800)
for i in range(8):put(fx,whoosh(.35,700,4500,.55),77.85+i,.42,(-1)**i*.5);put(music,chord([m+12 for m in CH[(i//2)%4]],.22,5200),78+i,1,0,.35);put(fx,tom(48),78+i,.4)
sweepfx(86);groove(86,90,arp=1,pad=1,cut=3400)
for k in range(12):pop(86+k/6,72+[0,3,5,7,10,12][k%6],.22,.4)
hit(88.75,.5)
# ---- 7 pickaxes: every note is the one that pickaxe rings with in the game ----
PING=[[],[196],[1760,2637],[330,415,494],[82,123],[240,360],[294],[220,277],[1397,2093],[1568,2093],[523,554],[466,698],[98,147],[185,370],[1175,1865,2794],[784,1047,1568]]
sweepfx(90.5,.5)
for i,ps in enumerate(PING):
    t=90.5+i*.25;put(fx,whoosh(.2,900,4000,.6),t-.08,.3,(-1)**i*.5);put(drums,kick(),t,.6 if i%2==0 else 0);put(fx,filt(noise(.05),900,5000)*np.exp(-70*T(.05)),t+.02,.4);d=T(1)
    for p in ps or[620]:put(fx,(np.sin(2*np.pi*p*d)+.4*np.sin(2*np.pi*p*2.76*d)*np.exp(-9*d))*np.exp(-5*d)*(1.5 if p<250 else 1),t+.02,.3,(-1)**i*.3,.4)
hit(94.5,.8);groove(94.5,98,arp=1,lead=1)
# ---- 8 guns and dancing ----
hit(98,.7);groove(98,101,pad=0,arp=0,hats=1)
for t in(98,98.25,98.375,98.75,99,99.25,99.5,99.625,99.75,100,100.25,100.375,100.75):put(fx,filt(noise(.2),200,5000)*np.exp(-22*T(.2)),t,.42,rng.uniform(-.6,.6),.2)
put(fx,riser(.75),100.25,.3);hit(101,.8);groove(101,106,disco=1,arp=1,lead=1,cut=4600,hats=1.3)
# ---- 9 where and on what ----
sweepfx(106);groove(106,113,four=0,arp=.9,lead=0,pad=1)
for i in range(3):pop(106.4+i*.35,69+i*5,.45,-.5+i*.5)
sweepfx(109.5)
for i,t in enumerate((109.6,110,110.8,111.1,111.4)):pop(t,67+i*3,.4,-.4+i*.2)
# ---- 10 the cons: the band shrinks to a tuba and a wood block ----
sweepfx(113)
for i in range(17):
    t=113+i*.5;c=[45,40,43,38,41,40,38,40][i%8];put(music,bass(c-0,.2),t,.62) if i%1==0 else 0;put(music,pluck(c+24+[0,3][i%2],.25),t+.25,.42,.3,.2);put(fx,tom(86),t+.25,.1,-.3)
for i in range(5):
    t=114.25+i*1.35;d=T(.5);f=hz(62-i*2);put(fx,filt(saw(np.cumsum(f*(1-.16*(d/.5)**1.5)*(1+.012*np.sin(2*np.pi*6*d)))/SR),0,1500)*np.minimum(1,d*50)*np.minimum(1,(.5-d)*9),t,.24,.1,.25)
for i,m in enumerate((69,73,76,81)):put(fx,bell(m),121.35+i*.07,.42,.2,.4)
put(fx,riser(1.2),121.8,.42)
# ---- 10b the developer cares ----
sweepfx(123,.5);hit(123.5,1);groove(123.5,125.5,arp=1,lead=0,cut=3600)
for i in range(9):pop(123.55+i*.22,76+[0,4,7,12][i%4],.26,.5)
for i,m in enumerate((69,73,76,81,85)):put(fx,bell(m),123.95+i*.06,.32,-.3,.4)
put(fx,riser(.5),125.5,.4)
# ---- 11 goodbye ----
hit(126,.6);hit(126.7,1.1);groove(126,130,arp=1,lead=1,cut=4600)
for i in range(3):put(fx,bell(76+i*5),127.3+i*.06,.35,0,.4)
hit(130,.8);put(music,chord((45,52,57,61,64),5.2,1500,.02),130,1,0,.5);type_(130.35,131.85,33)
for i,m in enumerate((69,73,76,81,85)):put(fx,bell(m,1.6),132.9+i*.11,.32,-.3+i*.15,.6)
put(fx,tom(72),133.6,.2);put(fx,tom(76),134.1,.2)
# ---- mix ----
duck=np.ones(N);d=T(.3);shape=1-.55*np.exp(-9*d)*np.minimum(1,d*200)
for t in ducks:i=int(t*SR);n=min(len(shape),N-i);duck[i:i+n]=np.minimum(duck[i:i+n],shape[:n])
ir=rng.normal(size=(int(1.7*SR),2))*np.exp(-3.6*T(1.7))[:,None];n=1<<int(np.ceil(np.log2(N+len(ir))))
wet=np.stack([np.fft.irfft(np.fft.rfft(filt(send[:,k],250,6500),n)*np.fft.rfft(ir[:,k],n),n)[:N] for k in(0,1)],1);wet*=.028
mix=music*.62*duck[:,None]+drums*.74+fx*.72+wet*duck[:,None]**.5
mix/=np.percentile(np.abs(mix),99.7)/.72;mix=np.tanh(mix*1.02)*.93
fade=np.ones(N);k=int(1.0*SR);e=int(END*SR);fade[e-k:e]=np.linspace(1,0,k)**1.3;fade[e:]=0;mix*=fade[:,None]
with wave.open(sys.argv[1],'wb') as w:w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((mix[:e]*32767).astype('<i2').tobytes())
print('music',np.abs(music).max(),'drums',np.abs(drums).max(),'fx',np.abs(fx).max(),'wet',np.abs(wet).max())
