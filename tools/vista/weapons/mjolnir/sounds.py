# The sounds of the Chaos Harvester, mixed out of recordings the game already has (game/vista/snd, their sources in its CREDITS) and out of shaped noise: air, cloth, bone, stone. Nothing musical: python tools/vista/weapons/harvester/sounds.py
# Writes game/vista/snd/harvest/harvest-*.wav (44.1 kHz, one channel) and prints for each: seconds, peak, loudness, and the longest time one narrow line stands out of it (a note would)
import os,numpy as np
from scipy.io import wavfile
from scipy import signal as S
R=44100;ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../../game/vista/snd/');OUT=ROOT+'mjolnir/';os.makedirs(OUT,exist_ok=True);rng=np.random.default_rng(159)
def rd(n):
    r,x=wavfile.read(ROOT+n+'.wav');x=x.astype(np.float64);x=x if x.ndim==1 else x.mean(1);x/=max(1e-9,abs(x).max());return S.resample_poly(x,R,r) if r!=R else x
def at(x,rate):return np.interp(np.arange(0,len(x)-1,rate),np.arange(len(x)),x)
def band(x,lo,hi,o=2):return S.sosfilt(S.butter(o,[lo,hi],'bandpass',fs=R,output='sos'),x)
def low(x,f,o=2):return S.sosfilt(S.butter(o,f,'low',fs=R,output='sos'),x)
def env(n,pts):t=np.arange(n)/R;return np.interp(t,[p[0] for p in pts],[p[1] for p in pts])
# air whose colour moves: noise through a band that wanders from f0 to f1, wide, so that it never whistles
def air(sec,f,amp,wide=1.1):
    n=int(sec*R);x=rng.standard_normal(n+4096);out=np.zeros(n);H=1024
    for i in range(-1,n//H+1):
        a=max(0,i*H);t=np.clip(i*H/R,0,sec);c=np.interp(t,[p[0] for p in f],[p[1] for p in f]);k=band(x[a:a+4096],c/2**wide,min(18000,c*2**wide),1)[2048:4096] if a+4096<=len(x) else np.zeros(2048)
        w=np.hanning(2048)[:len(k)];b=min(n,a+len(k));out[a:b]+=(k*w)[:b-a]
    return out*env(n,amp)*(1+.35*low(rng.standard_normal(n),14)*4)
def mix(sec,*L):
    o=np.zeros(int(sec*R))
    for x,t,g in L:
        a=int(t*R);b=min(len(o),a+len(x));o[a:b]+=x[:b-a]*g/max(1e-9,abs(x).max())
    return o
def note(x):
    f,t,P=S.spectrogram(x,R,nperseg=4096,noverlap=2048);k=(f>150)&(f<5000);best=run=0;was=0;top=P[k].sum(0).max()
    for i in range(P.shape[1]):
        p=P[k][:,i];j=p.argmax();line=p[max(0,j-1):j+2].sum()/max(1e-20,p.sum());ok=line>.35 and p.sum()>top*1e-3;run=run+1 if ok and abs(j-was)<=1 else int(ok);was=j;best=max(best,run)
    return best*2048/R
def save(n,i,x,peak):
    k=int(.006*R);x=x-x.mean();x[:k]*=np.linspace(0,1,k);k=int(.05*R);x[-k:]*=np.linspace(1,0,k)**2;x=np.tanh(x/abs(x).max()*1.25);x*=10**(peak/20)/abs(x).max();wavfile.write(OUT+f'{n}{i}.wav',R,(x*32767).astype(np.int16));print(f'{n}{i}  {len(x)/R:.2f} s  peak {peak}  rms {20*np.log10(np.sqrt((x**2).mean())):.1f} dB  longest line {note(x):.2f} s')
def boom(sec,f,fall):n=int(sec*R);return low(rng.standard_normal(n)*np.exp(-np.arange(n)/R*fall),f)
# lightning close by: the air is torn many times within a few hundredths of a second, each time a hard edge, and then it rolls away downwards
def tear(sec,n,spread,lo=900,hi=11000,fall=60):
    x=np.zeros(int(sec*R))
    for k in range(n):
        t=int(abs(rng.normal(0,spread))*R);m=int(.03*R);e=rng.standard_normal(m)*np.exp(-np.arange(m)/R*fall*(1+3*rng.random()))
        if t+m<len(x):x[t:t+m]+=e*(.35+.65*rng.random())
    return band(x,lo,hi,1)
def thunder(sec,deep):
    n=int(sec*R);x=low(rng.standard_normal(n),deep);w=abs(low(rng.standard_normal(n),7));w/=w.max();return x*(.35+w)*np.exp(-np.arange(n)/R*3.2/sec)
for i in range(3):
    p=.20+.02*rng.random()
    save('mjolnir-swing',i,mix(.62,(air(.62,[(0,140),(p,520),(.62,130)],[(0,0),(p*.6,.3),(p,1),(p+.10,.4),(.62,0)],1.4),0,1),(at(rd(f'fight/weapon/thornswing{i}'),.62),max(0,p-.2),.55)),-5)
    save('mjolnir-slam',i,mix(1.0,(at(rd(f'fight/door/pound{i}'),.72),0,.9),(at(rd(f'fight/wheel/thud{i}'),.7),0,.8),(at(rd(f'fight/clank{i}'),.6),.002,.30),(boom(.5,80,9),0,.8),(at(rd(f'fight/wheel/crash{i%2}'),.75),.03,.25)),-1.5)
    save('mjolnir-throw',i,mix(.6,(air(.6,[(0,300),(.1,900),(.6,240)],[(0,0),(.05,1),(.2,.45),(.6,0)],1.2),0,1),(at(rd(f'fight/weapon/thornswing{i+3}'),.7),0,.7),(at(rd(f'fight/tread{i}'),.8),0,.5)),-4)
    save('mjolnir-stick',i,mix(.8,(at(rd(f'fight/weapon/thornbury{i}'),.7),0,.9),(at(rd(f'fight/door/pound{i}'),1.0),0,.55),(at(rd(f'fight/clank{i+1}'),.55),.004,.25),(boom(.35,90,13),0,.6)),-3)
    save('mjolnir-loose',i,mix(.5,(at(rd(f'fight/weapon/thornfree{i}'),.75),0,.9),(at(rd(f'fight/wheel/stud{i}'),.7),.03,.35),(air(.4,[(0,250),(.4,700)],[(0,0),(.2,1),(.4,0)]),.1,.5)),-6)
    # iron into a glove: flat, close, the plates of the arm give
    save('mjolnir-catch',i,mix(.5,(at(rd(f'fight/hand/handhit{i}'),.8),0,.9),(at(rd(f'fight/wheel/oak{i}'),.7),0,.5),(at(rd(f'fight/dent{i}'),.75),.006,.35),(boom(.25,110,20),0,.6)),-3)
    # small discharges, thicker and thicker
    L=[(tear(.05,3,.004,1500,12000,130),.08+1.5*(1-(1-u)**1.4) ,.15+.5*u) for u in np.sort(rng.random(26))]
    save('mjolnir-gather',i,mix(1.9,(air(1.9,[(0,180),(1.9,620)],[(0,0),(.4,.4),(1.5,1),(1.9,0)],1.4),0,.55),*L),-9)
    save('mjolnir-strike',i,mix(1.9,(tear(.4,46,.035,700,12000,55),0,1),(at(rd(f'fight/door/pound{i}'),.6),.004,.5),(boom(.7,95,6),.01,.9),(thunder(1.8,190),.05,.75)),-1.5)
for i in range(2):
    # it turns over eight times a second: the air is cut again and again
    n=int(.6*R);t=np.arange(n)/R;save('mjolnir-spin',i,air(.6,[(0,420),(.6,300)],[(0,.6),(.1,1),(.6,0)],1.2)*(.25+.75*np.clip(np.sin(2*np.pi*8*t+i),0,1)**2),-9)
for i in range(4):
    save('mjolnir-hit',i,mix(.55,(at(rd(f'fight/dent{i}'),.62),0,.6),(at(rd(f'fight/wheel/oak{i%3}'),.75),0,.7),(at(rd(f'fight/wheel/stud{i}'),.7),.03,.5),(at(rd(f'fight/wheel/stud{i+2}'),.6),.09,.3),(boom(.3,100,16),0,.8)),-2.5)
    save('mjolnir-crack',i,mix(.8,(tear(.2,18,.014,1000,13000,75),0,1),(boom(.3,120,14),.004,.5),(thunder(.75,240),.03,.4)),-3)
    save('mjolnir-zap',i,mix(.28,(tear(.16,9,.02,1700,13000,110),0,1),(tear(.1,4,.02,2500,14000,140),.05,.6)),-7)
