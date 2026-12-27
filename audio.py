import numpy as np,wave
sr=44100;D=38;n=sr*D;L=np.zeros(n);Rr=np.zeros(n);rng=np.random.default_rng(3)
def add(t,x,g=1,p=0):
    i=int(t*sr);x=x[:max(0,n-i)]*g;L[i:i+len(x)]+=x*(1-max(0,p));Rr[i:i+len(x)]+=x*(1+min(0,p))
T=lambda d:np.arange(int(d*sr))/sr
def lp(x,f):  # fft lowpass
    X=np.fft.rfft(x);k=np.fft.rfftfreq(len(x),1/sr);return np.fft.irfft(X/(1+(k/f)**4),len(x))
def hp(x,f):
    X=np.fft.rfft(x);k=np.fft.rfftfreq(len(x),1/sr);return np.fft.irfft(X*(k/f)**4/(1+(k/f)**4),len(x))
def boom(d=1.6):t=T(d);return np.sin(2*np.pi*(38*t+60*(1-np.exp(-t*9))/9))*np.exp(-t*3)+lp(rng.normal(size=len(t)),300)*np.exp(-t*9)*.8
def whoosh(d=.7):t=T(d);e=np.sin(np.pi*(t/d)**1.8)**2;return hp(lp(rng.normal(size=len(t)),2600),300)*e
def bell(f,d=1.6):t=T(d);return sum(a*np.sin(2*np.pi*f*m*t)*np.exp(-t*k) for m,a,k in[(1,1,3),(2.01,.4,5),(3.02,.2,8)])
def kick():t=T(.35);return np.sin(2*np.pi*(46*t+90*(1-np.exp(-t*30))/30))*np.exp(-t*11)
def hat():t=T(.06);return hp(rng.normal(size=len(t)),7000)*np.exp(-t*70)
def tick(f=2400):t=T(.04);return np.sin(2*np.pi*f*t)*np.exp(-t*140)
m=lambda k:440*2**((k-69)/12)
# pads: Dm  Bb  F  C, 2s per chord (120 bpm)
ch=[[50,57,62,65],[46,58,62,65],[41,57,60,65],[48,55,60,64]]
for b in range(19):
    c=ch[b%4];t=T(2.5);e=np.minimum(1,t/.4)*np.minimum(1,(2.5-t)/.5)
    pad=sum(np.sign(np.sin(2*np.pi*m(k)*(1+dv)*t))for k in c for dv in(-.003,.003));add(b*2,lp(pad,700)*e,.022)
    for i in range(8):
        if b*2>=3 or i%2==0:
            tt=T(.3);k=c[[1,2,3,2,1,3,2,3][i]]+12;add(b*2+i*.25,lp(np.sign(np.sin(2*np.pi*m(k)*tt)),1800)*np.exp(-tt*12),.055,(-.4,.4)[i%2])
    for i in range(4):
        if 8<=b*2+i*.5<36.5 or 3<=b*2+i*.5<5.6:add(b*2+i*.5,kick(),.42);add(b*2+i*.5+.25,hat(),.05,.3)
        bt=T(.45);add(b*2+i*.5,lp(np.sign(np.sin(2*np.pi*m(c[0]-12)*bt)),220)*np.exp(-bt*5),.13)
t=T(1);add(.18,hp(rng.normal(size=len(t)),1500)*(rng.random(len(t)//400+1).repeat(400)[:len(t)]>.6)*np.exp(-t*3),.12) # sparks
add(.33,boom(),.8)
for c in(3,8,15,26,31):add(c-.45,whoosh(),.5);add(c,boom(1),.35)
x=0
while x<2.5:add(3.2+x,tick(),.22);x+=max(.05,.32*np.exp(-x*.8))
add(5.95,boom(2),1.0)
add(10.4,bell(523),.13);add(12.7,bell(784),.13)
for c in(15.3,17,18.8):add(c,whoosh(.45),.35);add(c+.25,boom(.5),.35)
for i in range(22):add(21.3+1.4*(i/22)**1.6,tick(1200+i*70),.18)
add(20.6,whoosh(.8),.6);add(22.7,boom(2),.9)
for i,k in enumerate((74,77,81,86)):add(22.7+i*.07,bell(m(k)),.14,(-.3,.3)[i%2])
w=hp(lp(rng.normal(size=12*sr),900),200)*np.interp(np.arange(12*sr)/sr,[0,.8,4,5.5,12],[0,.5,1,.5,.25]);add(26,w,.13)
for c,k in((31.4,74),(32.6,81),(34.2,86)):add(c,bell(m(k)),.14)
s=np.stack([L,Rr],1);s=np.tanh(s*1.1);s*=.85/abs(s).max();f=np.ones(n);f[-sr:]=np.linspace(1,0,sr);s*=f[:,None]
w=wave.open('audio.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(sr);w.writeframes((s*32767).astype('<i2').tobytes())
