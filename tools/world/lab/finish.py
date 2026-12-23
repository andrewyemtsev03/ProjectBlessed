# last step of a land: large colours from clean.png (even, held to the ink), detail from four.png (painted one step finer) -> fine.png
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import cv2,numpy as np,land as L
# open ground per land: its ink colours (b,g,r, reach), how much of the painted detail stays on it, and a last tint
CALM={'wood':[([((96,116,134),36),((22,27,58),30)],.75,(1,1,1))],'vigil':[([((33,28,93),30)],.5,(1.20,1.33,1.08))],'quarry':[([((158,143,134),44),((108,96,89),13)],.7,(1,1,1))],'salt':[([((136,148,160),30)],.7,(1,1,1))],'shroud':[([((72,64,58),26)],.8,(1,1,1))]}
CALM['border']=CALM['salt']+[([((32,27,95),30)],.5,(1.20,1.33,1.08))]
def calm(n,W,H): # one mask per kind of ground
    I=cv2.GaussianBlur(cv2.resize(cv2.imread(f'{L.W}/{n}/two.png'),(W//8,H//8),interpolation=cv2.INTER_AREA).astype(np.float32),(0,0),.7);out=[];T=cv2.resize(FIXED(.125),(W//8,H//8),interpolation=cv2.INTER_NEAREST)==0
    for inks,k,t in CALM.get(n,[]):
        m=np.zeros(I.shape[:2],np.float32)
        for q,s in inks:m=np.maximum(m,np.exp(-(np.linalg.norm(I-np.array(q,np.float32),axis=2)/(s*1.4))**4))
        out.append((cv2.GaussianBlur(m*T,(0,0),.8),k,t))
    return out
FIXED=L.known # cathedral and town
def finish(n,four='four',base='clean',out='fine',keep=None): # keep: mask of what must stay as it is in base
    d=f'{L.W}/{n}/';C=cv2.imread(d+base+'.png');F=cv2.imread(d+four+'.png');H,W=C.shape[:2];s=lambda i:cv2.resize(i,(W//8,H//8),interpolation=cv2.INTER_AREA).astype(np.float32);c,f=s(C),s(F)
    K=cv2.resize(L.known(.125),(W//8,H//8),interpolation=cv2.INTER_NEAREST)>0;lo=lambda i:i.max(2);w=((lo(c)>17)&(lo(f)>15)&~K).astype(np.float32);bl=lambda i,q:cv2.GaussianBlur(i,(0,0),q)
    G=np.ones_like(c)
    for q in(22,9): # first wide, then closer
        v=bl(w,q)[...,None];g=(bl(c*w[...,None],q)+2*v+.02)/(bl(f*G*w[...,None],q)+2*v+.02);G*=1+(np.clip(g,.55,1.7)-1)*np.clip(v*4,0,1)
    G=np.clip(G,.5,2.1);cs=[(m,bl(f*G*(m*w)[...,None],3)/(bl(m*w,3)[...,None]+1e-2),k,t) for m,k,t in calm(n,W,H)]
    o=np.empty_like(C);kn=L.known(1) if keep is None else keep;kn=cv2.GaussianBlur(kn,(0,0),3 if keep is None else 9)
    for y in range(0,H,1024):
        y0,y1=max(0,y-16),min(H,y+1040);q=F[y0:y1];b=cv2.bilateralFilter(q,7,13,3);b=cv2.addWeighted(b,1.2,cv2.GaussianBlur(b,(0,0),1.4),-.2,0).astype(np.float32)
        g=cv2.remap(G,*np.meshgrid(((np.arange(W)+.5)/8-.5).astype(np.float32),((np.arange(y0,y1)+.5)/8-.5).astype(np.float32)),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
        up=lambda a:cv2.remap(a.astype(np.float32),*np.meshgrid(((np.arange(W)+.5)/8-.5).astype(np.float32),((np.arange(y0,y1)+.5)/8-.5).astype(np.float32)),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
        for m_,l_,k_,t_ in cs:m=up(m_)[...,None];z=b*g;lo_=up(l_);m=m*np.clip((z.max(2,keepdims=True)/(lo_.max(2,keepdims=True)+1)-.3)/.3,0,1);b=(z*(1-m)+(lo_+(z-lo_)*k_)*np.array(t_,np.float32)*m)/np.maximum(g,1e-3)
        k=(kn[y0:y1].astype(np.float32)/255)[...,None];r=np.clip(b*g*(1-k)+C[y0:y1]*k,0,255).astype(np.uint8);o[y:min(H,y+1024)]=r[y-y0:y-y0+min(1024,H-y)]
    cv2.imwrite(d+out+'.png',o);return o
if __name__=='__main__':
    for n in sys.argv[1:]:o=finish(n,'five' if os.path.exists(f'{L.W}/{n}/five.png') else 'four');cv2.imwrite(f'/home/claude/work/shots/fine_{n}.jpg',cv2.resize(o,(1920,1280),interpolation=cv2.INTER_AREA),[1,92])
