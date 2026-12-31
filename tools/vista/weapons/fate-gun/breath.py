# Pale fire takes somebody: a flame that draws its breath in, closes on him and is gone, three of them. python breath.py game/vista/snd/fight/weapon
# Noise alone, no tone in it (the owner: sounds are never musical): a soft blow as it catches, the roar swelling and climbing for the half second it eats him, then cut short, and ash settling
import sys,wave,numpy as np
from scipy.signal import butter,sosfilt
S=44100
def band(x,a,b):return sosfilt(butter(2,[a,b],'band',fs=S,output='sos'),x)
for n in range(3):
 r=np.random.default_rng(70+n);N=int(.86*S);t=np.arange(N)/S;end=.47+.015*n
 swell=np.clip(t/end,0,1)**1.6*np.where(t<end,1,np.exp(-(t-end)/.028));m=np.clip(t/end,0,1)
 # a flame does not hiss evenly, it flutters
 fl=band(r.standard_normal(N),9,38);fl=1+.55*fl/np.abs(fl).max()*1.6
 w=r.standard_normal(N);out=(band(w,140,620)*(1.5-.8*m)+band(w,600,2100)*(.35+.95*m)+band(w,2100,6800)*(.05+.60*m*m))*swell*np.clip(fl,.1,2.4)
 out+=band(r.standard_normal(N),70,240)*np.exp(-t/.055)*np.clip(t/.006,0,1)*1.5             # it catches
 out+=band(r.standard_normal(N),60,190)*np.where(t>=end,np.exp(-(t-end)/.050),0)*1.7            # and shuts
 for k in range(16):                                                                             # ash
  q=end+.02+r.random()*.24;out+=band(r.standard_normal(N),2600+r.random()*2200,9000)*np.where(t>=q,np.exp(-(t-q)/(.0012+.002*r.random())),0)*(.10+.20*r.random())*(1-(q-end)/.32)
 out*=np.minimum(1,(N-np.arange(N))/(.05*S));out/=np.abs(out).max()/.86
 with wave.open(f'{sys.argv[1]}/fatetakes{n}.wav','wb') as f:f.setnchannels(1);f.setsampwidth(2);f.setframerate(S);f.writeframes((out*32767).astype('<i2').tobytes())
