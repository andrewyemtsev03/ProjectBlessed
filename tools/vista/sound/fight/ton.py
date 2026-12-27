"""How much a sound sings. held(): longest time one narrow line (a partial, sliding or not) stands well above its surroundings; voiced(): longest run of a clear pitch (normalised autocorrelation)."""
import numpy as np, soundfile as sf
from scipy import signal
from scipy.ndimage import median_filter
def load(f, SR=48000):
    x,r=sf.read(f,always_2d=True); x=x.mean(1)
    if r!=SR:
        from math import gcd; g=gcd(SR,r); x=signal.resample_poly(x,SR//g,r//g)
    return x
def lines(x,SR=48000,n=4096,hop=480,over=15,lo=90,hi=7000,floor=-38):
    """list of (length s, start s, Hz from, Hz to, dB over surroundings)"""
    x=np.pad(x,n//2); w=np.hanning(n); k=1+(len(x)-n)//hop
    if k<2: return []
    S=np.abs(np.fft.rfft(np.lib.stride_tricks.sliding_window_view(x,n)[::hop]*w))**2; f=np.fft.rfftfreq(n,1/SR)
    P=10*np.log10(S+1e-12); top=P.max(); b=(f>=lo)&(f<=hi); i0=np.argmax(b); P=P[:,b]; f=f[b]
    med=median_filter(P,size=(1,61),mode='nearest'); D=P-med; pk=(P>=np.roll(P,1,1))&(P>=np.roll(P,-1,1))&(D>over)&(P>top+floor)
    live=[]; done=[]
    for t in range(len(P)):
        c=list(np.nonzero(pk[t])[0]); new=[]
        for L in live:
            j=min(c,key=lambda q:abs(f[q]-L[-1][1]),default=None)
            if j is not None and abs(f[j]-L[-1][1])<max(18,L[-1][1]*.035): L.append((t,f[j],D[t,j],P[t,j]));c.remove(j);new.append(L)
            elif t-L[-1][0]<=2: new.append(L)
            else: done.append(L)
        for j in c: new.append([(t,f[j],D[t,j],P[t,j])])
        live=new
    done+=live; return sorted([((L[-1][0]-L[0][0]+1)*hop/SR,L[0][0]*hop/SR,L[0][1],L[-1][1],float(np.mean([q[2] for q in L]))) for L in done],reverse=True)
def voiced(x,SR=48000,thr=.72,lo=70,hi=1800,win=.05,hop=.01):
    """(longest run s, total s) of frames with one clear pitch"""
    y=signal.decimate(x,4,ftype='fir') if SR>=44100 else x; r=SR//4; n=int(win*r); h=int(hop*r)
    if len(y)<2*n: y=np.pad(y,(0,2*n))
    F=np.lib.stride_tricks.sliding_window_view(y,2*n)[::h]; e=np.sqrt((F**2).mean(1)); on=e>e.max()*10**(-30/20); A=np.fft.irfft(np.abs(np.fft.rfft(F*np.hanning(2*n),4*n))**2)[:, :2*n]; W=np.hanning(2*n); wa=np.fft.irfft(np.abs(np.fft.rfft(W,4*n))**2)[:2*n]; A=A/(A[:,:1]+1e-15)/(wa/wa[0]+1e-6); a,b=int(r/hi),min(int(r/lo),int(1.2*n)); C=A[:,a:b]
    # first a dip, then a peak: otherwise plain low noise would count
    dip=np.minimum.accumulate(A[:,1:b],1)[:,a-1:]; ok=(C>thr)&(dip<.35); v=ok.any(1)&on; run=best=0
    for q in v: run=run+1 if q else 0; best=max(best,run)
    return best*hop,float(v.sum()*hop)
def loud50(x,SR=48000):
    n=int(.05*SR); c=np.cumsum(np.r_[0,x**2]); m=max(1,len(c)-n); return 10*np.log10(max(1e-12,((c[n:]-c[:-n])/n).max() if len(c)>n else (x**2).mean()))
def report(f):
    x=load(f); L=lines(x); v=voiced(x); a=L[0] if L else (0,0,0,0,0); return dict(sec=len(x)/48000,loud=loud50(x),peak=20*np.log10(abs(x).max()+1e-9),line=a,lines=sum(1 for l in L if l[0]>.15),voiced=v[0],vtot=v[1])
if __name__=='__main__':
    import sys,os
    from concurrent.futures import ProcessPoolExecutor
    F=sys.argv[1:]
    with ProcessPoolExecutor(4) as ex:
        for f,r in zip(F,ex.map(report,F)): a=r['line']; print(f"{os.path.basename(f):18s} {r['sec']:5.2f}s loud {r['loud']:6.1f} peak {r['peak']:5.1f} | line {a[0]*1000:4.0f}ms @{a[1]:.2f}s {a[2]:5.0f}>{a[3]:5.0f}Hz +{a[4]:.0f}dB, {r['lines']} >150ms | pitch run {r['voiced']*1000:4.0f}ms tot {r['vtot']*1000:4.0f}ms")
