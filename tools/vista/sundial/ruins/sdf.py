# Stone and bone as solid volumes (signed distance, metres): the parts every piece is cut from, and the machine that turns a volume into a skin of triangles.
import numpy as np, math
from numba import njit, prange
FM=dict(fastmath=True,inline='never',error_model='numpy')
@njit(**FM)
def hsh(i,j,k,s):
    h=(i*374761393+j*668265263+k*2147483647+s*1274126177)&0xffffffff
    h=((h^(h>>13))*1274126177)&0xffffffff
    return ((h^(h>>16))&0xffffff)/16777215.
@njit(**FM)
def noise(x,y,z,s):                    # value noise, -1..1
    i=math.floor(x);j=math.floor(y);k=math.floor(z);u=x-i;v=y-j;w=z-k;i=int(i);j=int(j);k=int(k)
    u=u*u*u*(u*(u*6-15)+10);v=v*v*v*(v*(v*6-15)+10);w=w*w*w*(w*(w*6-15)+10)
    a=hsh(i,j,k,s)*(1-u)+hsh(i+1,j,k,s)*u;b=hsh(i,j+1,k,s)*(1-u)+hsh(i+1,j+1,k,s)*u
    c=hsh(i,j,k+1,s)*(1-u)+hsh(i+1,j,k+1,s)*u;d=hsh(i,j+1,k+1,s)*(1-u)+hsh(i+1,j+1,k+1,s)*u
    return ((a*(1-v)+b*v)*(1-w)+(c*(1-v)+d*v)*w)*2-1
@njit(**FM)
def fbm(x,y,z,s,n):
    a=.5;r=0.
    for q in range(n):
        r+=a*noise(x,y,z,s+q*17);x,y,z=(x*1.62-z*1.18+3.1,y*2.03+1.7,x*1.18+z*1.62+5.3);a*=.5
    return r
@njit(**FM)
def worley(x,y,z,s):                   # how far to the wall between two cells
    i=int(math.floor(x));j=int(math.floor(y));k=int(math.floor(z));a=9.;b=9.
    for di in range(-1,2):
        for dj in range(-1,2):
            for dk in range(-1,2):
                I=i+di;J=j+dj;K=k+dk;dx=I+hsh(I,J,K,s)-x;dy=J+hsh(I,J,K,s+1)-y;dz=K+hsh(I,J,K,s+2)-z;d=dx*dx+dy*dy+dz*dz
                if d<a:b=a;a=d
                elif d<b:b=d
    return math.sqrt(b)-math.sqrt(a)
@njit(**FM)
def ss(a,b,v):
    t=(v-a)/(b-a);t=0. if t<0 else 1. if t>1 else t
    return t*t*(3-2*t)
@njit(**FM)
def smin(a,b,k):
    h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*h*k/6
@njit(**FM)
def smax(a,b,k):return -smin(-a,-b,k)
@njit(**FM)
def rcone(l,r,L,ra,rb):                # l along the axis, r away from it
    b=(ra-rb)/max(L,1e-6);b=max(-.98,min(.98,b));a=math.sqrt(1-b*b);k=r*(-b)+l*a
    if k<0:return math.hypot(l,r)-ra
    if k>a*L:return math.hypot(l-L,r)-rb
    return r*a+l*b-ra
@njit(**FM)
def box(x,y,z,a,b,c,r):
    x=abs(x)-a+r;y=abs(y)-b+r;z=abs(z)-c+r
    return math.sqrt(max(x,0)**2+max(y,0)**2+max(z,0)**2)+min(max(x,y,z),0)-r
@njit(**FM)
def ell(x,y,z,a,b,c):
    k=math.sqrt((x/a)**2+(y/b)**2+(z/c)**2);q=math.sqrt((x/a/a)**2+(y/b/b)**2+(z/c/c)**2)
    return k*(k-1)/max(q,1e-6) if k>1e-4 else -min(a,b,c)
@njit(**FM)
def pic(T,u,v):                        # a drawn height, repeats in u, stops in v (v 0 at the bottom)
    H,W=T.shape
    if v<0 or v>1:return 0.
    x=(u-math.floor(u))*W;y=(1-v)*(H-1);i=int(x);j=int(y);f=x-i;g=y-j;i%=W;I=(i+1)%W;J=min(j+1,H-1)
    return (T[j,i]*(1-f)+T[j,I]*f)*(1-g)+(T[J,i]*(1-f)+T[J,I]*f)*g
# what two thousand years do to stone. size: how coarse, amt: how much. flaked layers with sharp edges, long cracks, pits
@njit(**FM)
def worn(x,y,z,s,size,amt):
    x,y,z=(.80*x+.36*y+.48*z,-.48*x+.86*y+.17*z,-.36*x-.36*y+.86*z);i=1/size;n=fbm(x*i*.9,y*i*.9,z*i*.9,s,4);m=fbm(x*i*.5+7,y*i*.35,z*i*.5,s+5,3)
    d=amt*(.055*ss(.10,.125,n)+.045*ss(.19,.215,n)+.05*ss(.27,.30,n))*ss(-.18,.12,m)
    w=.22*size;a=x+w*noise(x*i*2,y*i*2,z*i*2,s+31)+.05*size*noise(x*i*7,y*i*7,z*i*7,s+32);b=y+w*noise(x*i*2,y*i*2,z*i*2,s+33);c=z+w*noise(x*i*2,y*i*2,z*i*2,s+34)+.05*size*noise(x*i*7,y*i*7,z*i*7,s+35)
    e=worley(a*i*.62,b*i*.62,c*i*.62,s+9)*size*.8;g=ss(-.16,.22,fbm(x*i*.7,y*i*.7,z*i*.7,s+41,2));t=(.013+.02*g)*size**.5
    d+=amt*.10*g*math.exp(-(e/t)**2)+amt*.035*g*math.exp(-(e/(t*3.5))**2)
    d+=amt*(.012*fbm(x*i*4,y*i*4,z*i*4,s+51,3)+.014*ss(.18,.42,noise(x*i*9,y*i*9,z*i*9,s+61)))
    return d
import functools
@functools.lru_cache(None)
def machine(f):
    @njit(parallel=True,fastmath=True,error_model='numpy')
    def fill(o,h,n0,n1,n2,B,T):
        D=np.empty((n0,n1,n2),np.float32);S=16;a=(n0+S-1)//S;b=(n1+S-1)//S;c=(n2+S-1)//S;R=h*S*.87
        for q in prange(a*b*c):
            i0=q//(b*c)*S;j0=q//c%b*S;k0=q%c*S;i1=min(i0+S,n0);j1=min(j0+S,n1);k1=min(k0+S,n2)
            d=f(o[0]+(i0+S/2)*h,o[1]+(j0+S/2)*h,o[2]+(k0+S/2)*h,B,T)
            if abs(d)>R*1.7+.32:D[i0:i1,j0:j1,k0:k1]=d;continue
            for i in range(i0,i1):
                for j in range(j0,j1):
                    for k in range(k0,k1):D[i,j,k]=f(o[0]+i*h,o[1]+j*h,o[2]+k*h,B,T)
        return D
    @njit(parallel=True,fastmath=True,error_model='numpy')
    def at(P,B,T):
        r=np.empty(len(P))
        for i in prange(len(P)):r[i]=f(P[i,0],P[i,1],P[i,2],B,T)
        return r
    return fill,at
@njit(parallel=True,fastmath=True,error_model='numpy')
def fbms(P,s,n):
    r=np.empty(len(P))
    for i in prange(len(P)):r[i]=fbm(P[i,0],P[i,1],P[i,2],s,n)
    return r
def shelter(f,V,G,B,T,at=None):         # how hollow it is round each point
    at=at or machine(f)[1]
    def cav(r):return np.clip(1-at(V+G*r,B,T)/r,-1,1.5)
    cav.at=lambda P:at(P,B,T)
    return cav
def skin(f,lo,hi,h,B=np.zeros((1,1)),T=np.zeros((2,2))):
    from skimage.measure import marching_cubes,label
    fill,at=machine(f);lo=np.asarray(lo,float);n=np.ceil((np.asarray(hi,float)-lo)/h).astype(int)+1
    D=fill(lo,h,int(n[0]),int(n[1]),int(n[2]),B,T)
    if n.prod()<6e7:                   # crumbs that hang in the air go
        L=label(D<0,connectivity=1);c=np.bincount(L.ravel());c[0]=0;D[(L>0)&(L!=c.argmax())&(c[L]<.02*c.max())]=h
    V,F,_,_=marching_cubes(D,0.,gradient_direction='ascent');V=V*h+lo;e=h*.8
    G=np.stack([at(V+e*np.eye(3)[i],B,T)-at(V-e*np.eye(3)[i],B,T) for i in range(3)],1);G/=np.maximum(np.linalg.norm(G,axis=1,keepdims=True),1e-9)
    cav=shelter(f,V,G,B,T,at)
    a,b,c=V[F[:,0]],V[F[:,1]],V[F[:,2]]
    if ((np.cross(b-a,c-a)*G[F[:,0]]).sum(1)).mean()<0:F=F[:,[0,2,1]]
    return V,F.astype(np.int32),G,cav
