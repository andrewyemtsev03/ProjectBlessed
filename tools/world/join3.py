# usage: join3.py new.png town.png out.png  : adds a painting whose right 512 px overlap the town's left edge
import cv2,numpy as np,sys
new=cv2.imread(sys.argv[1]);town=cv2.imread(sys.argv[2]);a=new[:,1024:];b=town[:,:512]
g=lambda i:cv2.createCLAHE(2,(8,8)).apply(cv2.cvtColor(i,6));d=cv2.DISOpticalFlow_create(2);d.setFinestScale(1);f=d.calc(g(b),g(a),None);n=np.linalg.norm(f,axis=2);print('shift p50/p90',np.percentile(n,[50,90]),'mean',f.mean((0,1)))
f=np.where(np.abs(f)>12,0,f);f=cv2.GaussianBlur(f,(0,0),14);r=np.clip((np.arange(512)-10)/150,0,1);r=r*r*(3-2*r)
F=np.zeros((1024,1536,2),np.float32);F[:,1024:]=f*r[None,:,None];yy,xx=np.mgrid[0:1024,0:1536].astype(np.float32);nw=cv2.remap(new,xx+F[...,0],yy+F[...,1],cv2.INTER_LANCZOS4,borderMode=cv2.BORDER_REFLECT)
A=nw[:,1024:].astype(np.float32);B=b.astype(np.float32);bl=lambda i:cv2.GaussianBlur(i,(0,0),45);G=np.clip(bl(B)/(bl(A)+1e-3),.75,1.35);print('colour',G.reshape(-1,3).mean(0));A2=A*(1+(G-1)*r[None,:,None])
c=cv2.GaussianBlur(np.abs(A2-B).sum(2)+cv2.cvtColor(b,6)*.55,(0,0),1.2);c[:,:120]+=500;c[:,470:]+=500;D=c.copy()
for y in range(1,1024):p=np.pad(D[y-1],1,constant_values=1e9);D[y]+=np.minimum(np.minimum(p[:-2],p[1:-1]),p[2:])
s=np.zeros(1024,int);s[-1]=D[-1].argmin()
for y in range(1022,-1,-1):l=max(0,s[y+1]-1);s[y]=l+D[y,l:s[y+1]+2].argmin()
al=np.clip((np.arange(512)[None]-s[:,None])/3.+.5,0,1).astype(np.float32)[...,None];C=np.zeros((1024,1024+town.shape[1],3),np.uint8);C[:,:1024]=nw[:,:1024];C[:,1024:1536]=np.clip(A2*(1-al)+B*al,0,255);C[:,1536:]=town[:,512:];cv2.imwrite(sys.argv[3],C);cv2.imwrite('shots/town3.jpg',C);print('cut',s.min()+1024,s.max()+1024,C.shape)
