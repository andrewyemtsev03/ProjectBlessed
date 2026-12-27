# Draws the cobwebs, thread by thread: python 41_webs.py -> W/tex/web_col.png (2048, four webs, alpha = thread). Cells: corner | veil / strands | funnel, as in 40_props.py
import os,math,numpy as np,cv2
W=os.environ['W'];S=2;N=1024;rng=np.random.default_rng(4);A=np.zeros((N*2*S,N*2*S),np.float32)
def line(cell,P,w=1.,a=1.):
    P=(np.clip(np.asarray(P),.004,.996)*N*S+np.array(cell)*N*S);k=np.zeros((1,1));x0,y0=np.maximum((P.min(0)-8).astype(int),0);x1,y1=(P.max(0)+8).astype(int);x1=min(x1,A.shape[1]);y1=min(y1,A.shape[0]);t=np.zeros((y1-y0,x1-x0),np.uint8);cv2.polylines(t,[np.round((P-[x0,y0])*16).astype(np.int32)],False,255,max(1,int(round(w*S))),cv2.LINE_AA,4);A[y0:y1,x0:x1]=np.maximum(A[y0:y1,x0:x1],t/255.*a)
def sagl(a,b,sag,n=14,j=.002):t=np.linspace(0,1,n)[:,None];a,b=np.array(a,float),np.array(b,float);p=a+(b-a)*t;p[:,1]+=sag*4*(t*(1-t))[:,0];p[1:-1]+=rng.normal(0,j,(n-2,2));return p
def orb(cell,c,a0,a1,R,spk,rings,gone,sag):
    A_=np.linspace(a0,a1,spk)+rng.normal(0,.03,spk);L=[R*rng.uniform(.75,1.05) for _ in A_];pt=lambda i,r:np.array(c)+np.array([math.cos(A_[i]),math.sin(A_[i])])*r
    for i in range(spk):line(cell,sagl(c,pt(i,L[i]),sag*.2),1.5,.9)
    for k in range(rings):
        r=R*(.06+.92*((k+1)/rings)**1.15)
        for i in range(spk-1):
            if r>min(L[i],L[i+1]) or rng.random()<gone(k/rings,i/spk):continue
            q=sagl(pt(i,r*rng.uniform(.985,1.015)),pt(i+1,r),0,8);m=q.mean(0)-np.array(c);q-=m/np.linalg.norm(m)*(np.sin(np.linspace(0,math.pi,8))*r*.05)[:,None];line(cell,q,1.,rng.uniform(.45,.85))
def fluff(cell,n,f):                  # old threads that caught the dust
    for _ in range(n):
        p,d,l=f();q=[np.array(p,float)]
        for i in range(12):d+=rng.normal(0,.35);q.append(q[-1]+np.array([math.cos(d),math.sin(d)])*l/12)
        line(cell,q,rng.choice([1,1,2]),rng.uniform(.2,.6))
def dustfilm(cell,mask,k):
    y,x=np.mgrid[0:N,0:N]/N;n=np.zeros((N,N),np.float32)
    for o,(f,a) in enumerate(((5,.5),(11,.3),(27,.2))):n+=a*cv2.resize(rng.random((f,f)).astype(np.float32),(N,N),interpolation=cv2.INTER_CUBIC)
    f=np.clip(mask(x,y),0,1)*np.clip((n-.42)*3,0,1)*k;f=cv2.resize(f.astype(np.float32),(N*S,N*S));c=np.array(cell)*N*S;A[c[1]:c[1]+N*S,c[0]:c[0]+N*S]=np.maximum(A[c[1]:c[1]+N*S,c[0]:c[0]+N*S],f)
orb((0,0),(.01,.01),.02,math.pi/2-.02,.97,13,26,lambda r,s:.05+.55*max(0,r-.35)+(.5 if .55<s<.7 and r>.4 else 0),.02);fluff((0,0),90,lambda:((abs(rng.normal(0,.22)),abs(rng.normal(0,.22))),rng.uniform(0,1.57),rng.uniform(.05,.3)));dustfilm((0,0),lambda x,y:1.15-np.hypot(x,y)*1.9,.34)
for i in range(46):
    x=rng.uniform(.02,.98);l=(.35+.6*math.sin(math.pi*x)*rng.random())*rng.uniform(.5,1);line((1,0),sagl((x,.0),(x+rng.normal(0,.05),l),0,16,.004),rng.choice([1,1.5,2]),rng.uniform(.4,.9))
for i in range(120):
    x,y=rng.uniform(.02,.9),rng.random()**1.5*.7;w=rng.uniform(.03,.16);line((1,0),sagl((x,y),(x+w,y+rng.normal(0,.03)),rng.uniform(.005,.03)),1,rng.uniform(.3,.7))
fluff((1,0),120,lambda:((rng.uniform(.05,.95),rng.random()**2*.5),rng.uniform(.8,2.3),rng.uniform(.05,.25)));dustfilm((1,0),lambda x,y:(.9-y*1.5)*np.sin(np.pi*x)**.5,.42)
for i in range(17):y0,y1=rng.uniform(.01,.12),rng.uniform(.01,.12);line((0,1),sagl((0,y0),(1,y1),rng.uniform(.05,.55),40,.0015),rng.choice([1,1.5,2]),rng.uniform(.5,.95))
for i in range(80):x=rng.uniform(.08,.92);y=.06+rng.random()*.4*math.sin(math.pi*x);line((0,1),sagl((x,y),(x+rng.normal(0,.08),y+rng.uniform(.03,.35)),.01),1,rng.uniform(.25,.7))
fluff((0,1),60,lambda:((rng.uniform(.1,.9),rng.uniform(.05,.45)),rng.uniform(.5,2.6),rng.uniform(.05,.2)))
orb((1,1),(.5,.985),math.pi+.03,TAU-.03 if (TAU:=math.tau) else 0,.95,19,24,lambda r,s:.10+.35*r,.0);fluff((1,1),140,lambda:((rng.normal(.5,.2),1-abs(rng.normal(0,.3))),rng.uniform(math.pi,TAU),rng.uniform(.05,.3)));dustfilm((1,1),lambda x,y:1.05-np.hypot((x-.5)*1.4,1-y)*1.3,.5)
A=cv2.resize(A,(N*2,N*2),interpolation=cv2.INTER_AREA);A[:3]=A[-3:]=0;A[:,:3]=A[:,-3:]=0
a=np.clip(A*1.15,0,1);col=np.full((*a.shape,4),255,np.uint8);n=cv2.resize(rng.random((64,64)).astype(np.float32),a.shape[::-1],interpolation=cv2.INTER_CUBIC);c=np.array([.52,.60,.66])[None,None]*(.85+.3*n[...,None]);col[...,:3]=np.clip(c*255,0,255);col[...,3]=(a*255).astype(np.uint8);cv2.imwrite(W+'/tex/web_col.png',col)
