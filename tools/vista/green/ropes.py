# The four hauling ropes of the sledge, as the haulers dropped them: from the loops on its front timber down to the ground and 12 m out, each ending in the eye a man puts over his shoulder. Every bend set by hand.
#   python ropes.py <out folder>      rope.json rope_c.png rope_n.png rope_r.png (then sheet.mjs)
import sys,json,math,numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as G
out=sys.argv[1];R=.055;rng=np.random.default_rng(3)
# x, z on the ground; the height comes from how far along it lies
WAY=[[(3.95,-1.37),(5.3,-1.55),(7.2,-2.5),(9.3,-2.7),(11.2,-3.9),(13.4,-4.1),(15.6,-5.2)],[(3.95,-.46),(5.4,-.50),(7.4,-.15),(9.6,-.95),(11.9,-1.0),(13.9,-1.9),(16.4,-1.7)],[(3.95,.46),(5.3,.55),(7.6,1.25),(9.4,.75),(11.6,1.35),(14.1,1.05),(16.8,1.75)],[(3.95,1.37),(5.3,1.45),(7.0,2.5),(8.9,3.5),(11.1,3.4),(13.0,4.5),(15.3,4.6)]]
P=[];N=[];U=[];I=[]
def spline(W,per):
    W=np.array(W,float);W=np.vstack([2*W[0]-W[1],W,2*W[-1]-W[-2]]);q=[]
    for i in range(1,len(W)-2):
        for t in np.linspace(0,1,per,endpoint=False):a,b,c,d=W[i-1:i+3];q.append(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    return np.array(q+[W[-2]])
for w in WAY:
    w=list(w);e=np.array(w[-1]);d=e-np.array(w[-2]);d/=np.linalg.norm(d);s=np.array([-d[1],d[0]])
    for a,b in((.35,.22),(.75,.30),(1.05,.05),(.80,-.24),(.38,-.20),(.02,-.03)):w.append(tuple(e+d*a+s*b))   # the eye, laid round and back to its knot
    q=spline(w,16);L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(q,axis=0),axis=1))];n=int(L[-1]/.15);l=np.linspace(0,L[-1],n+1);x=np.interp(l,L,q[:,0]);z=np.interp(l,L,q[:,1]);y=np.full(n+1,R*.55);f=np.clip(1-l/1.35,0,1);y+=.58*f**1.7;y[l>L[-1]-.25]+=.07
    C=np.stack([x,y,z],1);T=np.gradient(C,axis=0);T/=np.linalg.norm(T,axis=1,keepdims=True);o=len(P);K=8
    for i in range(n+1):
        sd=np.cross(T[i],[0,1,0]);sd/=np.linalg.norm(sd);up=np.cross(sd,T[i]);kn=1.9 if abs(l[i]-(L[-1]-2.62))<.13 or l[i]>L[-1]-.2 else 1
        for k in range(K+1):a=2*math.pi*k/K;nn=sd*math.cos(a)+up*math.sin(a);P.append(C[i]+nn*R*kn);N.append(nn);U.append((k/K,l[i]/.24))
    for i in range(n):
        for k in range(K):a=o+i*(K+1)+k;I+=[(a,a+1,a+K+2),(a,a+K+2,a+K+1)]
P=np.array(P);N=np.array(N);I=np.array(I);g=np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]);bad=(g*N[I[:,0]]).sum(1)<0;I[bad]=I[bad][:,::-1]
json.dump({'P':P.round(4).ravel().tolist(),'N':N.round(3).ravel().tolist(),'U':np.array(U).round(4).ravel().tolist(),'I':I.ravel().tolist()},open(out+'/rope.json','w'))
S=256;v,u=np.meshgrid(np.arange(S)/S,np.arange(S)/S,indexing='ij');p=(3*u+v)%1;h=np.sqrt(np.clip(1-(2*p-1)**2,0,1));fib=G(rng.standard_normal((S,S)),(1,5),mode='wrap');fib/=fib.std()
# fibres lie across the strand's own turn
sh=np.array([[fib[(i+2*j)%S,(j-i//2)%S] for j in range(S)] for i in range(S)]);H=h*.6+sh*.035;gx=(np.roll(H,-1,1)-np.roll(H,1,1))*S/2*.055;gy=(np.roll(H,-1,0)-np.roll(H,1,0))*S/2*.055;n=np.stack([-gx,gy,np.ones_like(H)],-1);n/=np.linalg.norm(n,axis=-1,keepdims=True);Image.fromarray(((n*.5+.5)*255).astype(np.uint8)).save(out+'/rope_n.png')
c=np.array([.33,.245,.135])*((.35+.75*h)*(1+.13*sh))[...,None];Image.fromarray((np.clip(c,0,1)**(1/2.2)*255).astype(np.uint8)).save(out+'/rope_c.png');r=np.full((S,S),.93);Image.fromarray((np.stack([r*0+1,r,r*0],-1)*255).astype(np.uint8)).save(out+'/rope_r.png');print(len(I),'triangles',P.min(0).round(2),P.max(0).round(2))
