# A quick look at a volume without cutting it into triangles, on the processor: peek.py out.jpg w h camx,y,z tx,ty,tz fov [sun x,y,z] [piece]
import sys,math,numpy as np
from sdf import *
from hand import *
from PIL import Image
@njit(parallel=True,fastmath=True,error_model='numpy')
def shoot(w,h,c,R,U,F,k,L,B,T,far,lo,hi):
    O=np.zeros((h,w,3))
    for q in prange(w*h):
        j=q//w;i=q%w;a=(2*(i+.5)/w-1)*k*w/h;b=(1-2*(j+.5)/h)*k;d=F+R*a+U*b;d=d/np.sqrt((d*d).sum());t=0.;t1=far
        for m in range(3):
            if abs(d[m])>1e-9:
                p=(lo[m]-c[m])/d[m];r=(hi[m]-c[m])/d[m];t=max(t,min(p,r));t1=min(t1,max(p,r))
        gt=(GY-c[1])/d[1] if d[1]<0 else 1e9;hit=False;end=min(t1,gt)
        while t<end:
            e=f(c[0]+d[0]*t,c[1]+d[1]*t,c[2]+d[2]*t,B,T)
            if e<.0008*t*k:hit=True;break
            t+=max(e,.004)
        if not hit:
            if gt>1e8:O[j,i,0]=.42;O[j,i,1]=.40;O[j,i,2]=.40;continue
            t=gt
        x=c+d*t;n=np.zeros(3);n[1]=1.;al=(.50,.27,.10)
        if hit:
            e=.012;n[0]=f(x[0]+e,x[1],x[2],B,T)-f(x[0]-e,x[1],x[2],B,T);n[1]=f(x[0],x[1]+e,x[2],B,T)-f(x[0],x[1]-e,x[2],B,T);n[2]=f(x[0],x[1],x[2]+e,B,T)-f(x[0],x[1],x[2]-e,B,T);n=n/np.sqrt((n*n).sum()+1e-12);al=(.36,.26,.165)
        ao=1.
        if x[0]>lo[0] and x[0]<hi[0] and x[2]>lo[2] and x[2]<hi[2]:
            for r in (.08,.25,.7,1.6):ao*=1-.42*max(0.,min(1.,1-f(x[0]+n[0]*r,x[1]+n[1]*r,x[2]+n[2]*r,B,T)/(r*.8)))
        s=max(0.,(n*L).sum());y=x+n*.03;u=.02
        while s>0 and u<22:
            p=y+L*u
            if p[1]>hi[1] or p[0]<lo[0] or p[0]>hi[0] or p[2]<lo[2] or p[2]>hi[2]:
                if u>16:break
                u+=.6;continue
            e=f(p[0],p[1],p[2],B,T)
            if e<.002:s=0.;break
            u+=max(e,.02)
        sky=.40+.25*n[1];z=(1.9*1.15,1.9*.86,1.9*.55);g=.18*max(0.,.4-n[1])
        O[j,i,0]=al[0]*(z[0]*s+ao*(sky*.95+g*1.5));O[j,i,1]=al[1]*(z[1]*s+ao*(sky+g*.8));O[j,i,2]=al[2]*(z[2]*s+ao*(sky*1.1+g*.3))
    return O
if __name__=='__main__':
    a=sys.argv[1:];w,h=int(a[1]),int(a[2]);v=lambda s:np.array([*map(float,s.split(','))]);c,t=v(a[3]),v(a[4]);sun=v(a[6]) if len(a)>6 else v('-.35,.55,.6');fend=len(a)>7
    f=f_fend if fend else f_hand;GY=-.6 if fend else .7;B=FEND if fend else HAND;lo,hi=(np.array([-.6,-1.1,-1.1]),np.array([3.6,1.2,1.2])) if fend else (np.array([-17.4,-.2,-5.9]),np.array([9.6,10.4,8.1]))
    F=t-c;F/=np.linalg.norm(F);R=np.cross(F,[0,1,0]);R/=np.linalg.norm(R);U=np.cross(R,F);O=shoot(w,h,c,R,U,F,math.tan(math.radians(float(a[5]))/2),sun/np.linalg.norm(sun),B,np.zeros((2,2)),120.,lo,hi)
    O=np.clip(O*1.05,0,None);O=O*(2.51*O+.03)/(O*(2.43*O+.59)+.14);Image.fromarray((np.clip(O,0,1)**(1/2.2)*255).astype(np.uint8)).save(a[0],quality=92)
