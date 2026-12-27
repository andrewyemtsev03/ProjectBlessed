# What ran out when the Hand broke its glass: python 06_stain.py -> W/tex/stain_col.png (alpha = how thick it dried). 12.8 m square round the middle of the floor, up = -Z.
# A black-red pool, throws in every direction, and the drag of five fingers toward the far wall, where the Hand waits. 20_pack.mjs lays it as a skin 3 mm over the tiles.
import os,math,numpy as np,cv2
W=os.environ['W'];N=1536;M=12.8;rng=np.random.default_rng(12);A=np.zeros((N,N),np.float32);px=N/M;c=N/2
def blob(x,z,r,a,asp=1.,rot=0.):cv2.ellipse(A,((float(c+x*px),float(c+z*px)),(float(2*r*px),float(2*r*asp*px)),float(rot)),float(a),-1,cv2.LINE_AA)
def noise(f,seed):g=np.random.default_rng(seed).random((f,f)).astype(np.float32);return cv2.resize(g,(N,N),interpolation=cv2.INTER_CUBIC)
y,x=np.mgrid[0:N,0:N].astype(np.float32);x=(x-c)/px;z=(y-c)/px;r=np.hypot(x,z);a=np.arctan2(x,z)
edge=1.75+.55*np.sin(a*3+1)+.35*np.sin(a*7+2)+1.5*(noise(18,1)-.5)+.8*(noise(60,2)-.5);pool=np.clip((edge-r)/.16,0,1)*(.80+.2*noise(30,3));rim=np.exp(-((edge-r)/.07)**2)*.35
for i in range(96):                       # throws: a long thin drop that thickens at its end, small ones beyond it
    b=rng.uniform(0,math.tau);l=1.5+abs(rng.normal(0,1.35));l=min(l,5.6);d=np.array([math.sin(b),math.cos(b)]);w=rng.uniform(.02,.075);k=rng.uniform(.45,.95);n=40;q=[(1.1+(l-1.1)*t)*d+np.array([d[1],-d[0]])*.05*math.sin(t*4+i) for t in np.linspace(0,1,n)]
    for j in range(n-1):
        if rng.random()<.14*(j/n):continue
        cv2.line(A,tuple(int(v) for v in (c+q[j]*px)*16),tuple(int(v) for v in (c+q[j+1]*px)*16),float(k),max(1,int(px*w*(.35+.9*(j/n)**2))),cv2.LINE_AA,4)
    blob(*(q[-1]),w*rng.uniform(.8,1.7),k,1.5,-math.degrees(b))
    for _ in range(rng.integers(1,5)):e=q[-1]+d*rng.uniform(.1,.7)+rng.normal(0,.08,2);blob(*e,rng.uniform(.012,.04),k)
for i,(o,l,w) in enumerate(((-.62,4.0,.13),(-.30,5.5,.10),(-.02,5.9,.11),(.27,5.6,.10),(.52,4.9,.085))):       # five fingers
    n=160;t=np.linspace(0,1,n);X=o*(1+.35*t)+.16*np.sin(t*5+i*.4)-.75*t**2;Z=-(1.0+(l-1.0)*t)
    for j in range(n-1):
        k=(1-t[j]**1.6)*(.55+.45*math.sin(t[j]*31+i*2)**2)*.9
        if k>.06:cv2.line(A,(int((c+X[j]*px)*16),int((c+Z[j]*px)*16)),(int((c+X[j+1]*px)*16),int((c+Z[j+1]*px)*16)),float(k),max(1,int(px*w*(1-.45*t[j]))),cv2.LINE_AA,4)
A=np.maximum(cv2.GaussianBlur(A,(0,0),1.3),np.clip(pool+rim,0,1));A*=np.clip(.35+1.1*noise(220,5)*.8+.5*(noise(500,6)-.4),0,1)*np.clip((6.2-r)/.6,0,1)
t=np.clip(pool*.8+noise(40,8)*.4,0,1)[...,None];col=np.array([.060,.013,.009])*(1-t)+np.array([.017,.006,.005])*t;s=np.where(col<=.0031308,col*12.92,1.055*col**(1/2.4)-.055)
o=np.zeros((N,N,4),np.uint8);o[...,:3]=(s[...,::-1]*255).astype(np.uint8);o[...,3]=(np.clip(A*.94,0,1)*255).astype(np.uint8);cv2.imwrite(W+'/tex/stain_col.png',o)
