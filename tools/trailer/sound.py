# The soundtrack, made from nothing but numbers. python3 sound.py out.wav   (needs numpy). 120 beats a minute, cut to film.js.
# Every part of the film has its own style, chords and tune. Only `hook`, the main theme, comes back: at the logo, in the before and after, and at the end.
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
@once
def marimba(m,d=.4):t=T(.5);f=hz(m);return(np.sin(2*np.pi*f*t)*np.exp(-9*t)+.35*np.sin(2*np.pi*3.93*f*t)*np.exp(-26*t)+.12*np.sin(2*np.pi*9.2*f*t)*np.exp(-60*t))*.5
@once
def brass(m,d=.3):
    t=T(d+.08);f=hz(m);x=sum(saw(f*k*t+k) for k in(.996,1,1.005));e=np.exp(-7*t);x=filt(x,0,f*7+1200)*e+filt(x,0,f*3+500)*(1-e);return x*np.minimum(1,t/.018)*np.where(t<d,1,np.maximum(0,1-(t-d)/.08))*.2
@once
def ep(m,d=.6):t=T(d+.4);f=hz(m);return np.sin(2*np.pi*f*t+1.3*np.exp(-5*t)*np.sin(2*np.pi*f*t)+.5*np.exp(-30*t)*np.sin(2*np.pi*f*14*t))*np.exp(-2.6*t)*np.where(t<d,1,np.maximum(0,1-(t-d)/.4))*.3
@once
def whistle(m,d=.3):t=T(d+.06);f=hz(m)*(1+.007*np.sin(2*np.pi*5.5*t)*np.minimum(1,t*4)-.05*np.exp(-60*t));return(np.sin(2*np.pi*np.cumsum(f)/SR)+.12*np.sin(4*np.pi*np.cumsum(f)/SR)+filt(noise(len(t)/SR+1e-6)[:len(t)],2000,5000)*.08)*np.minimum(1,t/.03)*np.where(t<d,1,np.maximum(0,1-(t-d)/.06))*.26
@once
def gtr(m,d=.3):t=T(d+.05);f=hz(m);x=filt(np.tanh(5*(saw(f*t)+saw(f*1.4983*t+.2)+.7*saw(f*2.003*t+.6))),110,3300);return x*np.exp(-1.6*t)*np.where(t<d,1,np.maximum(0,1-(t-d)/.05))*.26
@once
def sub(m,d=.7):t=T(d+.08);f=hz(m);return np.tanh(1.9*np.sin(2*np.pi*(f*t+1.4*(1-np.exp(-28*t)))))*np.exp(-1.3*t)*np.where(t<d,1,np.maximum(0,1-(t-d)/.08))*.8
@once
def slap(m,d=.2):t=T(d+.04);f=hz(m);x=saw(f*t)+.6*saw(f*2*t+.4);e=np.exp(-24*t);return np.tanh(1.5*(filt(x,0,3600)*e+filt(x,0,600)*(1-e)+np.sin(2*np.pi*f*t)*.7))*np.where(t<d,1,np.maximum(0,1-(t-d)/.04))*.5
@once
def organ(m,d=.3):t=T(d+.05);f=hz(m);return sum(a*np.sin(2*np.pi*f*k*t+.3*k) for k,a in((.5,.5),(1,1),(1.5,.35),(2,.6),(3,.35),(4,.25)))*np.minimum(1,t/.006)*np.where(t<d,1,np.maximum(0,1-(t-d)/.05))*.13
@once
def lead(m,d=.3):t=T(d+.12);f=hz(m)*(1+.006*np.sin(2*np.pi*5*t)*np.minimum(1,t*3));q=np.cumsum(f)/SR;return filt(saw(q)+saw(q*1.007+.4)+.5*np.sign(np.sin(np.pi*q)),0,4200)*np.minimum(1,t/.008)*np.where(t<d,1,np.maximum(0,1-(t-d)/.12))*.17
@once
def bow(m,d=.5):t=T(d+.2);f=hz(m)*(1+.005*np.sin(2*np.pi*5.8*t));q=np.cumsum(f)/SR;return filt(sum(saw(q*k+k*9) for k in(.994,1,1.006)),180,5200)*np.minimum(1,t/.05)*np.where(t<d,1,np.maximum(0,1-(t-d)/.2))*.16
@once
def snare(m=0):t=T(.24);return filt(noise(.24),1200,9000)*np.exp(-19*t)*.8+np.sin(2*np.pi*(185*t+4*(1-np.exp(-50*t))))*np.exp(-22*t)*.7
@once
def rim(m=0):t=T(.06);return(np.sin(2*np.pi*1750*t)+.6*np.sin(2*np.pi*520*t))*np.exp(-85*t)*.7
@once
def shaker(m=0):t=T(.09);return filt(noise(.09),5000,12000)*np.minimum(1,t/.02)*np.exp(-38*t)
@once
def cowbell(m=0):t=T(.22);return filt(np.sign(np.sin(2*np.pi*562*t))+np.sign(np.sin(2*np.pi*845*t)),500,4000)*np.exp(-17*t)*.35
@once
def conga(m=0):t=T(.24);f=[205,310][m];return np.sin(2*np.pi*(f*t+1.1*(1-np.exp(-60*t))))*np.exp(-15*t)*.9
ducks=[];Q=.125
KIT=dict(k=(kick,(),.95,0),s=(snare,(),.55,0),c=(clap,(),.5,0),h=(hat,(),.17,-.25),o=(hat,(1,),.22,.2),r=(rim,(),.3,.3),z=(shaker,(),.3,-.35),w=(cowbell,(),.32,.35),l=(conga,(0,),.4,-.3),g=(conga,(1,),.36,.3))
def beat(a,b,sw=0,vol=1,**lines):
    """drums as rows of 16ths: x loud, o soft, anything else silent. sw pushes every second one late"""
    for name,row in lines.items():
        f,arg,v,pan=KIT[name]
        for i in range(int(round((b-a)/Q))):
            c=row[i%len(row)]
            if c in'xo':
                t=a+i*Q+(sw if i%2 else 0);put(drums,f(*arg),t,v*vol*(1 if c=='x' else .45),pan,.1 if name in'scr' else 0)
                if name=='k':ducks.append(t)
def tune(inst,a,notes,g=.6,pan=0,rev=.25,sw=0,up=0,step=Q,gap=.92):
    """notes as text: start:pitch:length, in 16ths"""
    for n in notes.split():i,m,d=map(int,n.split(':'));put(music,inst(m+up,round(d*step*gap,4)),a+i*step+(sw if i%2 else 0),g,pan,rev)
def comp(inst,a,chords,hits,g=.4,rev=.2,sw=0,up=0):
    """chords: (16ths, pitches). hits: a row of 16ths, a digit is how long that chord rings"""
    i=0
    for n,ms in chords:
        for k in range(n):
            c=hits[i%len(hits)]
            if c.isdigit():
                for j,m in enumerate(ms):put(music,inst(m+up,round(min(int(c),n-k)*Q*.92,4)),a+i*Q+(sw if i%2 else 0),g,-.4+.8*j/max(1,len(ms)-1),rev)
            i+=1
def pad(a,chords,cut=2600,g=.9,up=0,att=.03):
    for n,ms in chords:put(music,chord(tuple(m+up for m in ms),n*Q-.02,cut,att),a,g,0,.2);a+=n*Q
def arp(inst,a,chords,order,g=.3,up=12,rev=.25):
    i=0
    for n,ms in chords:
        for k in range(n):put(music,inst(ms[order[i%len(order)]%len(ms)]+up+12*(order[i%len(order)]//len(ms)),.3),a+i*Q,g,.5*(-1)**i,rev);i+=1
# the main theme: 32 sixteenths, 4 seconds
HOOK='0:72:3 3:74:3 6:76:2 8:79:4 12:76:2 14:74:2 16:76:3 19:79:3 22:81:2 24:84:4 28:83:2 30:79:2'
HCH=[(8,(53,57,60,64)),(8,(55,59,62,67)),(8,(57,60,64,69)),(4,(53,57,60,65)),(4,(55,59,62,67))];HB='0:29:2 3:29:1 4:41:2 6:29:2 8:31:2 11:31:1 12:43:2 14:31:2 16:33:2 19:33:1 20:45:2 22:33:2 24:29:2 26:41:2 28:31:2 30:43:2'
def part(notes,a,b):return' '.join(f'{int(i)-a}:{m}:{d}' for i,m,d in(n.split(':') for n in notes.split()) if a<=int(i)<b)
def hook(a,x=0,y=32,up=0,g=1):
    chs=[];i=0
    for n,ms in HCH:
        if x<=i<y:chs.append((n,ms))
        i+=n
    beat(a,a+(y-x)*Q,k='x...x...x...x...',c='....x.......x..o',o='..x...x...x...x.',h='x.xxx.xxx.xxx.xx')
    n=part(HOOK,x,y);tune(brass,a,n,.8*g,-.15,.3,up=up);tune(lead,a,n,.55*g,.2,.35,up=up+12);tune(slap,a,part(HB,x,y),.75,up=up);pad(a,chs,4200,1,up);arp(pluck,a,chs,(0,2,1,3,2,4,3,5),.26,up+12)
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
hit(13.5,.9);
beat(13.5,16.5,.025,k='x.....x...x.....',s='....x..o.o..x...',h='x.xxx.xxx.xxx.xx')
tune(slap,13.5,'0:33:2 3:45:1 4:43:1 6:45:2 8:36:2 11:40:1 12:41:1 14:40:2 16:38:2 19:50:1 20:48:1 22:45:1 23:43:1',.95,sw=.025)
comp(brass,13.5,[(14,(57,60,64,67)),(2,(55,60,64,67)),(8,(54,60,64,69))],'......1.......2.......2.',.5,.25)
for i in range(6):put(fx,tom(52+i*2),13.5+.12+i*.06+.18,.28,-.6+i*.15)
sweepfx(15.4,.4);put(fx,riser(.6),16.15,.3)
hit(16.75,1.15);put(fx,filt(noise(1.1),2500)*np.exp(-6*T(1.1)),16.75,.5,-.4,.3)
for i in range(9):put(fx,bell(84+int(rng.integers(0,14)),.4),16.8+i*.06,.13,rng.uniform(-.8,.3),.4)
for i in range(4):pop(17.35+i*.05,69+i*3,.3,.3)
beat(17,20,.025,k='x.....x.x.....x.x...x.xx',s='....x.......x.......x.xx',o='..x...x...x...x...x...x.',h='xxxxxxxx')
tune(slap,17,'0:33:2 3:33:1 4:45:2 6:36:3 10:48:1 11:36:1 12:36:2 14:38:3 18:50:1 19:38:1 20:40:2 22:52:1 23:44:1',.95,sw=.025)
comp(brass,17,[(6,(57,60,64,69)),(8,(60,64,67,72)),(6,(62,66,69,74)),(4,(62,64,68,76))],'3.....2..2....2.2...4...',.5,.3)
for i,m in enumerate((69,76,81,88)):put(fx,bell(m),17.92+i*.05,.42,0,.4)
# ---- 3 the logo ----
put(music,chord((45,57,64,69),1.5,1400,.6),20.5,.8,0,.3);put(fx,riser(1.5),20.5,.5)
for i in range(10):put(fx,tom(48+i),20.5+.59+i*.085,.4,-.5+i*.1)
hit(22,1.5);hook(22)
# ---- 4 why Claude ----
sweepfx(26);
# the workshop: marimba and a walking bass, swung
beat(26,30,.035,k='x.......x.....o.',r='....x..x....x.x.',z='xoxoxoxoxoxoxoxo')
tune(marimba,26,'0:76:1 2:79:1 3:76:1 4:72:2 7:74:1 8:76:1 10:72:1 11:69:2 14:71:1 15:72:1 16:74:1 18:77:1 19:74:1 20:69:2 23:71:1 24:74:1 26:71:1 27:67:2 30:69:1 31:71:1',1.05,.15,.3,.035)
tune(pluck,26,'0:36:4 4:40:4 8:33:4 12:36:4 16:38:4 20:41:4 24:43:4 28:35:4',1.5,-.1,.1);comp(ep,26,[(8,(60,64,67)),(8,(57,60,64)),(8,(57,62,65)),(8,(59,62,65))],'..1...1.',.4,.2,.035)
for i,(p,h) in enumerate(((26.75,27.75),(27.25,28.25),(27.75,28.75))):
    pop(p,72+i*4,.45,-.6);put(fx,whoosh(.35,900,3000,.8),h-.3,.3);put(fx,bell(93-i*0,.7),h,.36,.1,.3);put(fx,bell(98.4,.5),h,.22,.1,.3);put(fx,tom(50),h,.5);pop(h+.12,64+i*5,.3,.6)
sweepfx(30);
# all code: a machine counting
beat(30,33,k='x..x..x...x.x...x..x..xx',c='........x.......',h='xoxxoxxoxxoxxoxx')
tune(sub,30,'0:38:5 6:38:2 8:34:5 14:34:2 16:36:4 21:36:1 22:36:2',.7)
for i,m in enumerate((62,74,65,69,76,62,81,69, 58,70,65,74,77,62,82,65, 60,72,67,76,79,64,84,88)):put(music,chip(m,.08,.125 if i%3 else .5),30+i*Q,.75,.6*(-1)**i,.25)
d=T(1.3);put(fx,(np.sin(2*np.pi*np.cumsum(300+700*d/1.3)/SR)*(np.sin(2*np.pi*24*d)>0)*.5),30.05,.12,.4,.3)
for i in range(3):put(fx,bell(76+i*5),30.75+i*.5,.35,-.4,.3)
sweepfx(33);
# made in Claude: someone whistling at their desk
beat(33,36,k='x...x...',c='....x...',z='x.x.x.x.');comp(ep,33,[(8,(57,60,64,65)),(8,(55,59,62,64)),(4,(57,60,62,65)),(4,(55,59,62,65))],'3..2..2.',.5)
tune(pluck,33,'0:29:6 6:36:2 8:28:6 14:35:2 16:38:4 20:31:4',1.5,0,.05);tune(whistle,33,'0:81:3 4:79:1 5:81:1 6:84:2 8:83:4 12:79:4 16:77:2 18:76:2 20:74:3 23:71:1',.85,.1,.45)
for t in(33.6,34.5):pop(t,74,.3,-.4)
for t in(34.05,34.95):put(fx,bell(84),t,.3,-.3,.3);put(fx,bell(88),t+.07,.25,-.3,.3)
# ---- 4b raw: the same tune on a toy, then with everything ----
sweepfx(36)
tune(chip,36,part(HOOK,0,20),1.1,0,0)
tune(lambda m,d:chip(m,d,.5),36,part(HB,0,20),.8,0,0,up=12)
for i in range(9):put(drums,noise(.05)*np.exp(-60*T(.05)),36.25+i*.5,.14)
for i in range(9):put(drums,noise(.03)*np.exp(-90*T(.03)),36+i*.5,.12)
for k in range(12):put(fx,noise(.09)*np.exp(-30*T(.09)),36.5+k*.2,.10,.3)
t=0.
while t<2:key(38.5+t,.8);t+=.11-.07*np.sin(np.pi*t/2)
put(fx,riser(2),38.5,.42);hit(40.5,.7);beat(40.5,42,k='x...x...',h='x.x.x.x.');tune(pluck,40.5,part(HOOK,0,12),.8);tune(bass,40.5,part(HB,0,12),.6)
hit(42,1.1);hook(42,16)
for a in(40.5,42):
    for k in range(9):put(fx,filt(noise(.16),300,5200)*np.exp(-26*T(.16))+boom(.7)[:int(.16*SR)]*.4,a+.35+k*.1,.24,.15,.08)
sweepfx(44,.6);
# four prompts, four bands. Each waits for its Enter
for i,m in enumerate((40,36,33,35)):tune(pluck,44+i*2,f'0:{m}:2 2:{m}:2 4:{m}:2',1.1,0,.1)
beat(44.75,46,k='x.x.....x.',r='....x.....');arp(ep,44.75,[(10,(64,67,71,74,78))],(0,1,2,3,4,5,4,3,2,1),.6,0,.5);pad(44.75,[(10,(52,59,67,71))],1500,.9,0,.2)
beat(46.75,48,k='x..x..x.x.',s='..x...x.xx',o='x.x.x.x.x.');tune(gtr,46.75,'0:36:2 3:36:1 4:36:1 6:43:2 8:38:2',.95,-.2,.1);tune(gtr,46.75,'0:48:2 3:48:1 4:48:1 6:43:2 8:50:2',.6,.4,.1)
beat(48.75,50,k='x.....x...',c='....x.....',h='x.xxx.xxxx');tune(sub,48.75,'0:33:5 6:33:2 8:31:2',.8);tune(marimba,48.75,'0:81:1 1:80:1 2:78:1 3:76:1 4:75:1 5:73:1 6:69:2 8:64:2',.9,.2,.4)
beat(50.75,52,k='x..x..x..x',c='...x....xx',h='xxxxxxxxxx');comp(organ,50.75,[(6,(59,63,66,71)),(4,(63,66,69,74))],'1.11.11.2.',.75);tune(slap,50.75,'0:35:1 1:47:1 3:35:1 4:47:1 6:39:1 7:51:1 8:42:2',.9)
for i,n in enumerate((19,33,48,41)):type_(44+i*2+.05,44+i*2+.65,min(n,14));enter(44.75+i*2)
# ---- 5 ways to play ----
sweepfx(52,.6);hit(52,.6)
for i in range(5):put(fx,tom(45+i*3),52.15+i*.09,.5,-.6+i*.3)
put(fx,riser(1),53,.3);hit(54,1);
# the drop: brass and war drums
for i in range(24):
    if'x..x..x.x.xxx.xxx..x.xxx'[i]=='x':put(drums,tom(38+(i%3)*3),54+i*Q,.85,-.3+.3*(i%3),.15)
beat(54,57,k='x.......x.......',s='...........o....x.x.xxxx');BRC=[(8,(50,57,62,65)),(8,(46,53,62,65)),(4,(43,50,58,62)),(4,(45,52,57,61))]
tune(brass,54,'0:62:4 4:69:4 8:74:6 14:72:2 16:70:3 19:69:2 21:67:1 22:64:2',1.15,-.2,.4);tune(brass,54,'0:50:4 4:57:4 8:58:6 14:53:2 16:55:4 20:57:4',.8,.3,.3)
arp(lambda m,d:bow(m,.1),54,BRC,(2,2,3,2,2,3,2,3),.55,12);pad(54,BRC,3000,1);tune(sub,54,'0:38:7 8:34:7 16:31:4 20:33:4',.6)
# building: a work song in threes
t3=1/6
tune(marimba,57,'0:77:1 2:72:1 3:81:1 5:77:1 6:82:1 7:81:1 8:79:1 9:76:1 10:72:1 11:74:1',.9,.2,.3,step=t3);tune(pluck,57,'0:65:1 2:60:1 3:69:1 5:65:1 6:70:1 7:69:1 8:67:1 9:64:1 10:60:1 11:62:1',.8,-.2,.2,step=t3);tune(slap,57,'0:29:2 3:36:2 6:34:2 9:36:2',.9,step=t3)
for i in range(4):put(drums,kick(),57+i*.5,.9);ducks.append(57+i*.5);put(drums,clap(),57+i*.5+2*t3,.45,.2,.1);put(drums,rim(),57+i*.5+t3,.3)
# the storm: slow and low
pad(59,[(8,(38,45,53,57)),(8,(37,44,53,56))],1100,1.5,0,.12);tune(sub,59,'0:26:8 8:25:8',.85);beat(59,61,k='x.........x.....',c='........x.......',h='......x......xxx');tune(bow,59,'0:81:8 8:80:8',.5,.4,.6)
# no walls: a breakbeat
beat(61,63,k='x.x.......xx....',s='....x..o.o..x..x',h='x.x.x.x.x.x.x.x.',o='......x.......x.');tune(bass,61,'0:33:3 3:45:1 6:33:2 9:36:1 10:36:3 14:35:2',.95);comp(lead,61,[(10,(57,60,64)),(4,(55,60,64)),(2,(56,59,64))],'1..1......1...2.',.55,.4)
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
sweepfx(69,.6);hit(69,.8);
# deathrun: a gallop that never rests
RUN=[(8,(52,59,64,67)),(8,(48,55,64,67)),(8,(50,57,62,66)),(8,(47,54,59,63))]
beat(69,73,k='x...x...x...x...',s='....x.......x...',h='x.xxx.xxx.xxx.xx');tune(bass,69,' '.join(f'{i}:{(28,24,26,23)[i//8]+(12 if i%4==3 else 12*(i%8==6))}:1' for i in range(32) if i%4!=1),.85)
arp(pluck,69,RUN,(0,1,2,3,4,3,2,1),.5,12);tune(lead,69,'0:83:3 3:79:3 6:76:2 8:79:4 12:84:4 16:86:3 19:81:3 22:78:2 24:78:4 28:75:4',.85,.1,.4)
# creative: a sunny afternoon
beat(73,76,.03,k='x.....x.',r='....x...',z='xoxxxoxx',g='..x..x..',l='.......x');comp(pluck,73,[(8,(67,71,74,79)),(4,(66,69,74,78)),(4,(64,67,71,76)),(4,(64,67,72,76)),(4,(66,69,74,78))],'1.1.11.1',.42,.15,.03)
tune(slap,73,'0:31:3 6:31:2 8:30:4 12:28:4 16:36:4 20:38:4',.7);tune(whistle,73,'0:79:2 2:83:2 4:86:3 7:88:1 8:86:4 14:81:1 15:83:1 16:84:2 18:83:2 20:81:4',.85,-.1,.4,.03)
# ---- 6 skins ----
sweepfx(76,.6);hit(76,.8);beat(76,78,k='x.....x.x...x.x.',h='x.x.x.x.x.x.x.x.',s='........o.o.o.oooxxxxxxx'[:16]);tune(slap,76,'0:33:1 3:33:1 6:36:1 8:38:1 10:40:1 12:43:1 14:45:1',.8);put(fx,riser(1),77,.3)
for k in range(24):pop(76+k/12,60+k%5*3,.14,(-1)**k*.5)

# the catwalk: a new chord for every skin
WALK=[(8,(53,57,60,64)),(8,(53,57,59,64)),(8,(52,55,59,64)),(8,(52,57,60,65)),(8,(53,57,59,62)),(8,(52,56,59,62)),(8,(52,57,60,67)),(8,(52,55,61,64))]
beat(78,86,k='x...x...x...x..o',c='....x.......x...',o='..x...x...x...x.',h='x.xxx.xxx.xxx.xx');comp(ep,78,WALK,'2..2..1.',.55,.2);comp(brass,78,WALK,'1.......',.5,.35,0,12)
tune(slap,78,' '.join(f'{b*8+i}:{m+k}:{d}' for b,m in enumerate((38,31,36,29,35,28,33,33)) for i,k,d in((0,0,2),(3,12,1),(4,0,1),(6,[7,7,7,7,6,7,7,4][b],2))),.95)
tune(lead,78,'0:81:3 3:77:1 4:76:2 6:77:2 8:79:3 11:77:1 12:76:4 16:79:2 18:76:2 20:71:4 24:72:2 26:76:2 28:81:4 32:77:3 35:74:1 36:71:4 40:74:2 42:71:2 44:68:4 48:69:2 50:72:2 52:76:2 54:81:2 56:79:3 59:76:1 60:73:4',.6,.15,.35)
for i in range(8):put(fx,whoosh(.35,700,4500,.55),77.85+i,.42,(-1)**i*.5);put(fx,tom(48),78+i,.4)
sweepfx(86);
# colours: the drums step out, then a fanfare for the free coins
comp(ep,86,[(8,(58,62,65,69)),(8,(60,64,67,74))],'8.......',.6,.4);arp(marimba,86,[(8,(58,62,65,69)),(8,(60,64,67,74))],(0,1,2,3,4,3,2,1),.6,12);beat(86,88,r='x..x..x.',z='xoxoxoxo')
pad(88,[(6,(53,57,60,65))],2400,1);beat(88.75,90.5,k='x....xx.......',s='.......oooxxxx',o='x....x........');tune(brass,88.75,'0:69:4 5:69:1 6:76:7',1.1,-.2,.4);tune(brass,88.75,'0:64:4 5:64:1 6:73:7',.9,.2,.4);tune(brass,88.75,'0:57:4 5:57:1 6:57:7',.9,0,.4);tune(sub,88.75,'0:33:5 6:33:7',.7)
for k in range(12):pop(86+k/6,72+[0,3,5,7,10,12][k%6],.22,.4)
hit(88.75,.5)
# ---- 7 pickaxes: every note is the one that pickaxe rings with in the game ----
PING=[[],[196],[1760,2637],[330,415,494],[82,123],[240,360],[294],[220,277],[1397,2093],[1568,2093],[523,554],[466,698],[98,147],[185,370],[1175,1865,2794],[784,1047,1568]]
sweepfx(90.5,.5)
for i,ps in enumerate(PING):
    t=90.5+i*.25;put(fx,whoosh(.2,900,4000,.6),t-.08,.3,(-1)**i*.5);put(drums,kick(),t,.7 if i%2==0 else 0);put(drums,clap(),t,.4 if i%4==2 else 0,0,.2);put(fx,filt(noise(.05),900,5000)*np.exp(-70*T(.05)),t+.02,.4);d=T(1)
    for p in ps or[620]:put(fx,(np.sin(2*np.pi*p*d)+.4*np.sin(2*np.pi*p*2.76*d)*np.exp(-9*d))*np.exp(-5*d)*(1.5 if p<250 else 1),t+.02,.3,(-1)**i*.3,.4)
hit(94.5,.8);
# all sixteen: half speed, deep bass, music box
beat(94.5,98,k='x......x..x.....x.....x...x.',c='........x...............x...',h='x.x.xxx.x.x.x.xxxxx.x.x.xxxx');tune(sub,94.5,'0:30:6 7:30:1 10:30:5 16:26:6 22:26:2 24:25:4',.95)
tune(bell,94.5,'0:78:3 3:81:3 6:85:2 8:83:6 14:80:2 16:78:3 19:76:3 22:73:2 24:77:4',.75,.1,.5);pad(94.5,[(16,(54,61,66,69)),(8,(50,57,62,66)),(4,(49,56,61,65))],1700,1.1,0,.1)
# ---- 8 guns and dancing ----
hit(98,.7);
# guns: a riff, and the shots are the solo
beat(98,101,k='x..x..x.x.x.....',s='....x.......x..x',o='x...x...x...x...');G='0:40:2 3:40:1 4:43:2 6:40:1 8:45:2 10:43:2 12:40:3 16:40:2 19:40:1 20:46:1 21:45:1 22:43:2';tune(gtr,98,G,.95,-.35,.1);tune(gtr,98,G,.8,.35,.1,up=12);tune(bass,98,G,.7,up=-12)
for t in(98,98.25,98.375,98.75,99,99.25,99.5,99.625,99.75,100,100.25,100.375,100.75):put(fx,filt(noise(.2),200,5000)*np.exp(-22*T(.2)),t,.42,rng.uniform(-.6,.6),.2)
put(fx,riser(.75),100.25,.3);hit(101,.8);
# the dance floor: disco
DIS=[(8,(57,60,64,67)),(8,(54,60,64,69)),(8,(53,57,60,64)),(8,(52,56,62,64)),(8,(57,60,64,67))]
beat(101,106,k='x...x...',c='....x...',o='..x...x.',h='xxoxxxox',w='................x..x..x.x.x.............');comp(pluck,101,DIS,'..11.1.1',.5,.15,0,12);tune(slap,101,' '.join(f'{i}:{(33,38,29,28,33)[i//8]+12*(i//2%2)}:2' for i in range(0,40,2)),.95)
tune(bow,101,'0:76:6 6:79:2 8:78:6 14:74:2 16:76:4 20:72:4 24:74:3 27:71:3 30:68:2 32:69:8',.95,-.2,.4);tune(bow,101,'0:88:6 6:91:2 8:90:6 14:86:2 16:88:4 20:84:4 24:86:3 27:83:3 30:80:2 32:81:8',.5,.3,.4)
# ---- 9 where and on what ----
sweepfx(106);
# where to play: the beach
SEA=[(8,(57,60,64,67)),(8,(55,59,62,64)),(8,(53,57,60,64)),(4,(55,59,62,65))]
beat(106,109.5,k='x..o....x..o....',r='...x..x...x..x..',z='xoxoxoxoxoxoxoxo',l='......x........x',g='....x.....x.....');comp(ep,106,SEA,'2..2..2...2..2..',.48,.3);tune(pluck,106,'0:29:3 4:36:2 7:28:1 8:28:3 12:35:2 15:38:1 16:38:3 20:33:2 24:31:4',1.4,0,.05)
tune(marimba,106,'2:84:1 4:81:1 7:79:3 12:83:1 14:79:2 17:77:1 19:81:1 20:76:3 24:74:2 26:79:2',1,.25,.45)
for i in range(3):pop(106.4+i*.35,69+i*5,.45,-.5+i*.5)
sweepfx(109.5)
# what it runs on: up a step, on the beat
ON=[(8,(55,59,62,67)),(8,(57,61,64,69)),(8,(54,59,62,66)),(4,(57,61,64,67))]
beat(109.5,113,k='x...x...',c='....x...',o='..x...x.');comp(organ,109.5,ON,'..1..1.1',.8,.2);tune(bass,109.5,'0:31:3 3:31:1 6:43:2 8:33:3 11:33:1 14:45:2 16:35:3 19:35:1 22:47:2 24:33:4',.8);tune(lead,109.5,'0:74:2 3:78:2 6:81:2 8:76:2 11:81:2 14:85:2 16:83:3 19:81:3 22:78:2 24:81:4',.65,-.1,.35)
for i,t in enumerate((109.6,110,110.8,111.1,111.4)):pop(t,67+i*3,.4,-.4+i*.2)
# ---- 10 the cons: the band shrinks to a tuba and a wood block ----
sweepfx(113)
for i in range(17):
    t=113+i*.5;c,up=((45,3),(40,3),(45,3),(40,3),(43,4),(38,4),(43,4),(38,4),(41,4),(36,4),(41,4),(36,4),(40,4),(35,5),(40,4),(44,3),(45,3))[i];put(music,bass(c,.2),t,.85);put(music,pluck(c+24,.25),t+.25,.62,.3,.2);put(music,pluck(c+24+up,.25),t+.25,.62,.1,.2);put(fx,tom(86),t+.25,.1,-.3)
for i in range(5):
    t=114.25+i*1.35;d=T(.5);f=hz(62-i*2);put(fx,filt(saw(np.cumsum(f*(1-.16*(d/.5)**1.5)*(1+.012*np.sin(2*np.pi*6*d)))/SR),0,1500)*np.minimum(1,d*50)*np.minimum(1,(.5-d)*9),t,.24,.1,.25)
for i,m in enumerate((69,73,76,81)):put(fx,bell(m),121.35+i*.07,.42,.2,.4)
put(fx,riser(1.2),121.8,.42)
# ---- 10b the developer cares ----
sweepfx(123,.5);hit(123.5,1);
AMEN=[(8,(50,57,62,66)),(8,(52,56,59,64))];beat(123.5,125.5,k='x.....x.x...x...',c='....x..x....x.xx',z='xxxxxxxx');comp(organ,123.5,AMEN,'8...3..1',1,.3,0,12);pad(123.5,AMEN,3600,1);tune(slap,123.5,'0:38:3 3:45:1 4:38:2 6:42:2 8:40:3 11:47:1 12:40:2 14:44:2',.85)
tune(brass,123.5,'0:78:3 3:81:3 6:83:2 8:80:3 11:83:3 14:86:2',.8,-.1,.35);pad(125.5,[(4,(49,57,61,64))],3000,1)
for i in range(9):pop(123.55+i*.22,76+[0,4,7,12][i%4],.26,.5)
for i,m in enumerate((69,73,76,81,85)):put(fx,bell(m),123.95+i*.06,.32,-.3,.4)
put(fx,riser(.5),125.5,.4)
# ---- 11 goodbye ----
hit(126,.6);hit(126.7,1.1);hook(126,up=2,g=1.1)
for i in range(3):put(fx,bell(76+i*5),127.3+i*.06,.35,0,.4)
hit(130,.8);put(music,chord((38,50,57,62,66),5.2,1500,.02),130,1,0,.5);type_(130.35,131.85,33)
for i,m in enumerate((74,78,81,86,90)):put(fx,bell(m,1.6),132.9+i*.11,.32,-.3+i*.15,.6)
put(fx,tom(72),133.6,.2);put(fx,tom(76),134.1,.2)
# ---- mix ----
duck=np.ones(N);d=T(.3);shape=1-.55*np.exp(-9*d)*np.minimum(1,d*200)
for t in ducks:i=int(t*SR);n=min(len(shape),N-i);duck[i:i+n]=np.minimum(duck[i:i+n],shape[:n])
ir=rng.normal(size=(int(1.7*SR),2))*np.exp(-3.6*T(1.7))[:,None];n=1<<int(np.ceil(np.log2(N+len(ir))))
wet=np.stack([np.fft.irfft(np.fft.rfft(filt(send[:,k],250,6500),n)*np.fft.rfft(ir[:,k],n),n)[:N] for k in(0,1)],1);wet*=.028
mix=music*.78*duck[:,None]+drums*.62+fx*.72+wet*duck[:,None]**.5
mix/=np.percentile(np.abs(mix),99.7)/.72;mix=np.tanh(mix*1.02)*.93
fade=np.ones(N);k=int(1.0*SR);e=int(END*SR);fade[e-k:e]=np.linspace(1,0,k)**1.3;fade[e:]=0;mix*=fade[:,None]
with wave.open(sys.argv[1],'wb') as w:w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((mix[:e]*32767).astype('<i2').tobytes())
print('music',np.abs(music).max(),'drums',np.abs(drums).max(),'fx',np.abs(fx).max(),'wet',np.abs(wet).max())
