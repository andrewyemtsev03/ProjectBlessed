# The drifted sand of the court as one picture of heights over 38 x 38 m. Everything that needs to know where sand lies asks here.  python sandfield.py: writes W/sand.npz and the pictures of the drift
import os,sys,cv2
from lib import *
import plan as PL
X0,Z0,SZ,N=-18.2,-22.2,38.,2048    # heights every 18 mm; the picture of the sand is twice as fine
def smooth_noise(cell,seed,n=N,oct=1):   # cubic noise from a coarse random grid, about -1..1
    r=np.zeros((n,n),np.float32);a=1.
    for k in range(oct):
        g=int(SZ/cell)+4;z=np.random.default_rng(seed+k).uniform(-1,1,(g,g)).astype(np.float32);b=cv2.resize(z,(int(n*g/(g-3.)),)*2,interpolation=cv2.INTER_CUBIC);r+=a*b[:n,:n];cell/=2.1;a*=.5
    return r
def smax(a,b,k):return np.maximum(a,b)+np.clip(k-np.abs(a-b),0,None)**2/(4*k)
def make():
    t=(np.arange(N)+.5)/N*SZ;x,z=np.meshgrid((X0+t).astype(np.float32),(Z0+t).astype(np.float32))
    wx,wz=smooth_noise(3.2,1,oct=2),smooth_noise(3.2,9,oct=2);fine=smooth_noise(.55,20,oct=3);broad=smooth_noise(7.,30,oct=3)
    H=np.full((N,N),-.065,np.float32)+.010*fine+.027*broad+.006*wx
    for cx,cz,a,b,rot,h in PL.DUNES:
        w=min(1.,b/1.3);px,pz=x+(.75*wx+.16*fine)*w-cx,z+(.62*wz+.13*fine)*w-cz;c,s,sg=math.cos(rot),math.sin(rot),1. if rot>=0 else -1.;u=(px*c+pz*s)/a;v=(-px*s+pz*c)/b
        v=v-.25*u*u*sg;q=np.clip(1-np.abs(u)**2.3-np.abs(v)**1.7,0,1);D=-.080+(h+.080)*q**.62*(1+.10*fine+.12*broad);H=np.where(q>0,smax(H,D,.05),H)
    # sand banks up against whatever stands
    G=PL.GATE;dl=np.clip(x-(PL.LX+.35),0,9);db=np.clip(z-(PL.BZ-PL.DEPTH),0,20);dn=np.clip(PL.NZ-.3-z,0,9);dr=np.clip(PL.RX+PL.DEPTH-x,0,20)
    k=.7+.6*broad
    H=np.maximum(H,.20*np.exp(-dl/.75)*k+.012*fine-.080);H=np.maximum(H,(.16*np.exp(-dn/.6)*k+.012*fine-.080));H=np.maximum(H,(.30*np.exp(-db/1.3)*k+.012*fine-.080)*np.clip((x+6.2)/1.4,0,1)+(-.080)*(1-np.clip((x+6.2)/1.4,0,1)));H=np.maximum(H,(.26*np.exp(-dr/1.2)*k+.012*fine-.080))
    fall=np.zeros((N,N),np.float32)
    for f in PL.SAND_FALLS:
        if f['to'][1]>2:continue           # those that end on a roof
        cx,cy,cz=f['to'];r=np.hypot((x-cx)/(1+0*x),(z-cz)*(1.6/(f['width']+.7)))+.18*fine;h=cy*np.clip(1-r/(cy*2.3),0,1);H=np.where(h>0,smax(H,h-.03,.06),H);fall=np.maximum(fall,np.clip(1-r/(cy*2.3+.35),0,1)**.7)
    o=np.maximum(np.abs(x)-PL.FX,np.abs(z)-PL.FZ);L=.375+.45*np.clip(o,0,1.5)**1.4;H=-smax(-H,-L,.08)
    # ripples, across the wind; they wander, fork and die out where the sand is thin
    s=x*.9326+z*.3610;wb=smooth_noise(2.4,40,oct=2);ph=s/.27+1.15*wb+.35*smooth_noise(.9,50)+.9*broad
    p=ph-np.floor(ph);rp=np.where(p<.66,.5-.5*np.cos(np.pi*p/.66),.5+.5*np.cos(np.pi*(p-.66)/.34)).astype(np.float32)
    dep=np.clip(H+.012,0,1);am=np.clip(dep*.30,0,.032)*np.clip(.85+.55*smooth_noise(1.7,60,oct=2),.15,1.3)*(1-.85*fall)
    return x,z,H,rp-.5,am,fall,fine,broad,ph
def load():
    d=np.load(W+'/sand.npz');G=d['H'];R=d['R'];FL=d['F'];n=G.shape[0]
    def at(A,x,z):
        x=np.atleast_1d(np.asarray(x,float));z=np.atleast_1d(np.asarray(z,float));sh=x.shape;m=np.stack([(x.ravel()-X0)/SZ*n-.5,(z.ravel()-Z0)/SZ*n-.5]).astype(np.float32);o=np.empty(m.shape[1],np.float32)
        for i in range(0,m.shape[1],30000):o[i:i+30000]=cv2.remap(A,m[0,i:i+30000][None],m[1,i:i+30000][None],cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)[0]
        return o.reshape(sh)
    return (lambda x,z:at(G,x,z)),(lambda x,z:at(R,x,z)),(lambda x,z:at(FL,x,z))
if __name__=='__main__':
    x,z,H,rp,am,fall,fine,broad,ph=[a.astype(np.float32) for a in make()];np.savez(W+'/sand.npz',H=H,R=rp*am,F=fall);f=(np.abs(x)<13)&(np.abs(z)<11);print('sand lies over the flags on %.0f%% of the fighting ground, highest %.2f'%(100*(H[f]>.004).mean(),H[f].max()),flush=True)
    # the picture of the sand: grain, coarser and darker in the troughs, broad changes of tone; heights of the ripples and grain as a normal map (the ripples stand in the mesh as well, so only half of them here)
    import importlib;TX=importlib.import_module('02_textures');M=4096;rep=M//1024;up=lambda a:cv2.resize(a.astype(np.float32),(M,M),interpolation=cv2.INTER_CUBIC)
    g=TX.flat(TX.lin(TX.im('sandy_gravel','diff.jpg',1024)),60);g=(TX.grade(g,.3,TX.SAND_TINT,.35,.8)/.3).astype(np.float32);g=np.tile(g,(rep,rep,1));dep=np.clip(H+.012,0,.3)/.3;A=np.clip(am/.02,0,1)
    k=up(.36*(1+.10*rp*A+.07*broad+.05*fine)*(1-.10*fall));w=up(np.clip(.45-.55*broad-.6*dep,0,1));C=np.dstack([g[...,i]*k*(1+w*v) for i,v in enumerate((.10,-.07,-.20))])
    px=SZ/N;h=(rp*am*.55).astype(np.float32);gx=up(cv2.Sobel(h,-1,1,0,ksize=3)/(8*px));gz=up(cv2.Sobel(h,-1,0,1,ksize=3)/(8*px));nn=np.tile(TX.nrm('sandy_gravel',1024).astype(np.float32),(rep,rep,1))*.5
    TX.save('drift',np.clip(C,.012,.86),np.dstack([-gx+nn[...,0],gz+nn[...,1]]),up(np.clip(.94+.12*rp*A,0,1)),np.full((M,M),.94,np.float32))
