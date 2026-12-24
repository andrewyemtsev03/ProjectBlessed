# one tone over the whole sheet: wide brightness and colour as the plan has them, fine painting untouched
import sys;sys.path.insert(0,'/home/claude/work/lab/two');from wbuild import *
def low8(S):return np.vstack([cv2.resize(np.array(S[y:y+1024]),(WW//8,128),interpolation=cv2.INTER_AREA) for y in range(0,WH,1024)])
def grade(src='sheet',dst='sheet2'):
    S=np.load(O2+f'/{src}.npy',mmap_mode='r');s8=low8(S).astype(np.float32);P=cv2.resize(cv2.imread(D+'/wplan.png')[:WH//6+1],(WW//8,WH//8),interpolation=cv2.INTER_AREA).astype(np.float32);T,C=footprint();K=cv2.resize(cv2.GaussianBlur(np.maximum(T,C).astype(np.float32),(0,0),3),(WW//8,WH//8),interpolation=cv2.INTER_AREA)
    k=1-np.clip(K,0,1);bl=lambda i,s:cv2.GaussianBlur(i,(0,0),s);G=np.ones_like(s8)
    for s in(26,11):
        n=bl(k,s)[...,None]+1e-3;a=bl(P*k[...,None],s)/n;b=bl(s8*G*k[...,None],s)/n;g=np.clip((a+5)/(b+5),.6,1.6);g=g.mean(2,keepdims=True)*.6+g*.4;G*=1+(g-1)*(1. if s>20 else .75)
    # the ash a little lighter, the Mirror and the salt a little calmer
    m=np.zeros((PH,PW),np.float32);cv2.fillPoly(m,[np.array(ASH)],1.);m=bl(cv2.resize(m,(WW//8,WH//8)),14)[...,None];G*=1+.42*m
    G=G*k[...,None]+(1-k[...,None]);m=np.zeros((PH,PW),np.float32);m[1700:,2620:]=1;salt=bl(cv2.resize(m,(WW//8,WH//8)),10)*k
    O=np.lib.format.open_memmap(O2+f'/{dst}.npy','w+',np.uint8,(WH,WW,3))
    for y in range(0,WH,512):
        X_,Y_=np.meshgrid(np.arange(WW,dtype=np.float32),np.arange(y,y+512,dtype=np.float32));u,v=(X_+.5)/8-.5,(Y_+.5)/8-.5;g=cv2.remap(G.astype(np.float32),u,v,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE);c=np.array(S[y:y+512]).astype(np.float32)*g;w=cv2.remap(salt.astype(np.float32),u,v,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
        L=c.max(2);t=np.where(L>105,105+(L-105)*.62,L);warm=np.clip((c[...,2]-c[...,0]-20)/40,0,1);f=1+(t/np.maximum(L,1)-1)*w*(1-warm);O[y:y+512]=np.clip(c*f[...,None],0,255).astype(np.uint8)
    O.flush();print('gain',np.percentile(G,[1,25,50,75,99]).round(2))
if __name__=='__main__':grade(*sys.argv[1:])
