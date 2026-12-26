# the solid mountain behind the scanned faces: two massifs and the far wall, as one signed distance field each
import sys,os,numpy as np,concurrent.futures as cf
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from layout import *
from scipy.ndimage import map_coordinates
W=sys.argv[1]
def n3(X,Y,Z,size,seed,oct=4):
    out=0;a=1
    for k in range(oct):
        g=np.random.default_rng(seed*7+k).standard_normal((32,)*3).astype(np.float32);out=out+a*map_coordinates(g,[X/size[0]%32,Y/size[1]%32,Z/size[2]%32],order=1,mode='grid-wrap');a*=.5;size=[s/2 for s in size]
    return out
def core(name,poly,bx,top,h=.4,inset=.45,lean=.035):
    from skimage.measure import marching_cubes
    xs,ys,zs=[np.arange(a,b,h,dtype=np.float32) for a,b in bx];X,Z=np.meshgrid(xs,zs,indexing='ij');d=polydist(poly,X,Z);T=top(X,Z)-.45
    Y=ys[None,:,None];X3=X[:,None,:]+0*Y;Z3=Z[:,None,:]+0*Y;Y3=Y+0*X3
    n=n3(X3,Y3,Z3,(5,8,5),3)*1.1*np.clip((-Y3-.5)/3,0.05,1)+n3(X3,Y3*3,Z3,(4,4,4),9,3)*.35
    side=-(d[:,None,:]-inset+np.clip(-Y3-1,0,99)*lean)+n                              # leans out with depth
    s=np.maximum(side,(Y3-T[:,None,:])*.8);s=np.maximum(s,-(Y3-ys[0]-h))
    if name=='shrine':                                                                # the recess: 4 m wide, 4 m tall, 2.5 m deep, a little air around it
        r=(X3-ALC[0])*R[0]+(Z3-ALC[1])*R[1];f=(X3-ALC[0])*F[0]+(Z3-ALC[1])*F[1];s=np.maximum(s,-np.maximum.reduce([np.abs(r)-2.25,-f-2.85,f-1.5,Y3-4.3]))
    s[0]=s[-1]=1;s[:,:,0]=s[:,:,-1]=1
    v,f,_,_=marching_cubes(s,0,spacing=(h,)*3);v+=np.array([xs[0],ys[0],zs[0]]);np.savez(f'{W}/tex/core_{name}.npz',v=v.astype(np.float32),f=f.astype(np.int32));print(name,len(f))
def top_shrine(X,Z):
    # landing level, then the mountain climbs behind the facade line and to the left
    P=np.stack([X,Z],-1)-ALC;f=P@F;r=P@R
    back=np.maximum(0,-f-.4)
    h=-.35+np.where(f<.0,3.8+back*1.15,0)*ss(.4,-.6,f)
    alc=(np.abs(r)<2.35)&(f>-3.0)&(f<.4);
    left=ss(-3.2,-6.5,r)*ss(1.5,-2,f)*(2+.35*np.maximum(0,-r-3));h=np.maximum(h,-.35+left)
    g,L,t,o=shrine_ground(X,Z);h=np.where(f>.4,np.minimum(np.maximum(h,g-.1),g+left+.4),h)
    right=ss(3.6,6.5,r);h=h*(1-right)+right*np.minimum(h,-1.5+back*.55)
    return np.minimum(h,17)
def top_path(X,Z):
    return path_ground(X.T,Z.T)[0].T-.1
FAR=[(9,-31),(13,-26),(17,-27),(22,-22.5),(27,-24),(33,-20.5),(40,-23),(48,-21.5),(62,-25),(75,-24),(75,-75),(2,-75),(1,-52),(4,-45),(3,-38)]
def top_far(X,Z):return -9+.42*np.maximum(0,X-12)+.40*np.maximum(0,-Z-24)+1.8*np.sin(X*.33+1)+1.2*np.sin(Z*.4+X*.2)
if __name__=='__main__':
    J=[('shrine',SHRINE_OUT,((-34,2),(-46,19),(-42,9)),top_shrine),('path',PATH_OUT,((-12,46),(-46,11),(-18,32)),top_path),('far',FAR,((-4,74),(-36,34),(-74,-14)),top_far,.6,.5,.22)]
    [core(*j) for j in J if len(sys.argv)<3 or j[0] in sys.argv[2:]]
