import cv2,numpy as np
PW,PH,X0,Y0,YAW,PITCH,PXU=4608,2944,1024,1280,np.pi/4,.76,1024/15.5
art=cv2.imread('/home/claude/work/painted/art/town.webp');pl=cv2.imread('/home/claude/work/painted/art/plan.png').astype(np.float32);HT=(pl[...,2]*256+pl[...,1])/64-4;UP=pl[...,0]
s,c=np.sin(PITCH),np.cos(PITCH);q=np.sqrt(.5)
a=(PW/2-X0-1792)/PXU;b=(512-PH/2+Y0)/PXU;AT=np.array([10.7+q*a-q*s*b,2.3+c*b,-6.9-q*a-q*s*b])
R=np.array([q,0,-q]);U=np.array([-q*s,c,-q*s])
def px(W):
    d=W-AT;return (PW/2+d@R*PXU).astype(np.float32),(PH/2-d@U*PXU).astype(np.float32)
def rect(o,u,v,w,h,ppm):  # o: top-left corner in the world, u right, v down
    x=np.arange(int(w*ppm))/ppm;y=np.arange(int(h*ppm))/ppm;gx,gy=np.meshgrid(x,y);W=np.array(o)+gx[...,None]*np.array(u)+gy[...,None]*np.array(v);mx,my=px(W)
    im=cv2.remap(art,mx,my,cv2.INTER_CUBIC);hh=cv2.remap(HT,mx,my,cv2.INTER_NEAREST);return im,np.abs(hh-W[...,1])<.5
D=np.array([-q*c,-s,-q*c])  # view direction
def W_of(px_,py_):  # full-sheet pixel -> world
    y=HT[int(py_),int(px_)];o=AT+R*((px_-PW/2)/PXU)+U*((PH/2-py_)/PXU);t=(y-o[1])/D[1];return o+D*t
def patch(x,y,w,h,ppm,win=60):  # a flat piece of the painting around a pixel, squared up. w,h in metres
    P=np.array([W_of(x+i,y+j) for i in range(-win,win+1,6) for j in range(-win,win+1,6)]);m=np.median(P,0);
    best=None;rng=np.random.default_rng(1)
    for _ in range(300):
        a_,b_,c_=P[rng.choice(len(P),3,False)];n=np.cross(b_-a_,c_-a_);l=np.linalg.norm(n)
        if l<1e-6:continue
        n/=l;k=(np.abs((P-a_)@n)<.04).sum()
        if best is None or k>best[0]:best=(k,n,a_)
    k,n,a_=best;n=n*np.sign(-(n@D));u=np.cross([0,1,0],n);u=u/np.linalg.norm(u) if np.linalg.norm(u)>.05 else np.array([1.,0,0]);v=np.cross(n,u);v=-v if v[1]>0 or abs(n[1])>.98 else v
    if abs(n[1])>.98:v=np.array([0,0,1.])
    c0=W_of(x,y);c0=c0-n*((c0-a_)@n);im,ok=rect(c0-u*w/2-v*h/2,u,v,w,h,ppm);return im,ok,n.round(2),k/len(P)
