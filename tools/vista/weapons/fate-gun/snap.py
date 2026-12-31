# The thread is cut: a dry snapped string, three of them. python snap.py game/vista/snd/fight/weapon
# Noise alone, no tone in it: a click, the fibres giving one after the other, and the end whipping away. Nothing that rings (the owner: sounds are never musical)
import sys,wave,numpy as np
from scipy.signal import butter,sosfilt
S=44100
def band(x,a,b):return sosfilt(butter(2,[a,b],'band',fs=S,output='sos'),x)
for n in range(3):
 r=np.random.default_rng(40+n);N=int(.30*S);t=np.arange(N)/S;out=np.zeros(N)
 at=.006;env=lambda t0,d:np.where(t>=t0,np.exp(-(t-t0)/d),0)
 out+=band(r.standard_normal(N),1800,9500)*env(at,.0030)*1.9          # the click
 out+=band(r.standard_normal(N),500,2600)*env(at,.0085)*1.5            # its dry body
 out+=band(r.standard_normal(N),130,420)*env(at,.014)*1.3              # a small thud under it
 for k in range(5+n):                                                    # fibres
  q=at+.004+r.random()*.034;out+=band(r.standard_normal(N),2500+r.random()*2500,11000)*env(q,.0011+.001*r.random())*(.35+.5*r.random())
 w=np.clip((t-.012)/.030,0,1)*np.exp(-np.clip(t-.042,0,1)/.042);sw=r.standard_normal(N);lo=band(sw,1500,4200);hi=band(sw,4200,9500);m=np.clip((t-.012)/.10,0,1);out+=(lo*(1-m)+hi*m)*w*.42   # the end of it whips away
 out*=np.minimum(1,(N-np.arange(N))/(.03*S));out/=np.abs(out).max()/.89
 with wave.open(f'{sys.argv[1]}/fatesnap{n}.wav','wb') as f:f.setnchannels(1);f.setsampwidth(2);f.setframerate(S);f.writeframes((out*32767).astype('<i2').tobytes())
