# The sounds of the Chaos Harvester, mixed out of recordings the game already has (game/vista/snd, their sources in its CREDITS) and out of shaped noise: air, cloth, bone, stone. Nothing musical: python tools/vista/weapons/harvester/sounds.py
# Writes game/vista/snd/harvest/harvest-*.wav (44.1 kHz, one channel) and prints for each: seconds, peak, loudness, and the longest time one narrow line stands out of it (a note would)
import os,numpy as np
from scipy.io import wavfile
from scipy import signal as S
R=44100;ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../../game/vista/snd/');OUT=ROOT+'harvest/';os.makedirs(OUT,exist_ok=True);rng=np.random.default_rng(148)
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
for i in range(3):
    # he comes together out of the smoke: air drawn in, dry bone clicking into place, cloth
    n=[];
    for k in range(5):n.append((at(rd(f'fight/wheel/stud{(i+k)%6}'),.55+.1*rng.random()),.16+.07*k+.02*rng.random(),.10+.06*k))
    g=mix(.72,(air(.72,[(0,260),(.5,900),(.72,420)],[(0,0),(.12,.12),(.46,1),(.56,.55),(.72,0)]),0,1),(at(rd(f'fight/crow/wings{i}'),.5),.20,.45),*n);save('harvest-gather',i,low(g,5200),-5)
    # and goes back into the blades
    save('harvest-home',i,low(mix(.9,(air(.9,[(0,700),(.5,380),(.9,1500)],[(0,0),(.10,.75),(.5,.40),(.78,.55),(.9,0)]),0,1),(at(rd(f'fight/crow/wings{(i+1)%4}'),.62)[::-1],.05,.25)),4200),-11)
    # the long blade comes down: stone breaks, the points go through it, the ground answers
    save('harvest-fall',i,mix(1.25,(at(rd(f'fight/door/pound{i}'),.62),0,1),(at(rd(f'fight/weapon/thornbury{i}'),.72),.004,.8),(low(rng.standard_normal(int(.5*R))*np.exp(-np.arange(int(.5*R))/R*9),85),.0,.9),(at(rd(f'fight/wheel/crash{i%2}'),.8),.03,.28),(air(1.1,[(0,900),(1.1,260)],[(0,1),(.2,.5),(1.1,0)]),.02,.30)),-1.5)
    # his iron through whoever stood there
    save('harvest-cut',i,mix(.55,(at(rd(f'fight/weapon/thornwood{i}'),.82),0,.8),(at(rd(f'fight/hand/handhit{i}'),.6),.004,.5),(at(rd(f'fight/wheel/stud{i+2}'),.6),.05,.35),(low(rng.standard_normal(int(.25*R))*np.exp(-np.arange(int(.25*R))/R*18),110),0,.6)),-3.5)
for i in range(4):
    # three blades each as long as a man go round: a deep rush of air that swells and is gone past
    p=.26+.02*rng.random();save('harvest-sweep',i,mix(.95,(air(.95,[(0,150),(p,620),(.95,140)],[(0,0),(p*.55,.25),(p,1),(p+.13,.5),(.95,0)],1.3),0,1),(at(rd(f'fight/weapon/thornswing{i}'),.52),max(0,p-.25),.75),(air(.6,[(0,1500),(.25,3400),(.6,900)],[(0,0),(.22,1),(.30,.35),(.6,0)]),p-.22,.22),(at(rd(f'fight/crow/wings{i}'),.45),p-.05,.22)),-2.5)
