# 1. put every painting in again, noting who owns each pixel. 2. find the small steps in colour between neighbours and spread them out smoothly
import world as w,json,os,sys,cv2,numpy as np,scipy.sparse as sp
from scipy.sparse.linalg import splu
O=w.O;Q=32
def again():
    for f in('sheet.npy','mask.npy'):
        if os.path.exists(O+'/'+f):os.remove(O+'/'+f)
    S,M=w.sheets();x,y,a,b=w.GATE;M[y-w.OY:y-w.OY+b,x-w.OX:x-w.OX+a]=0;M.flush();w.LAB=np.lib.format.open_memmap(O+'/lab.npy','w+',np.uint8,(w.WH,w.WW));t=M[:]>0;w.LAB[:]=t*255
    for n,k in enumerate(json.load(open(O+'/done.json'))):
        w.join(k)
        if n%40==0:print(n,flush=True)
    w.LAB.flush()
def even():
    S,_=w.sheets('r');L=np.load(O+'/lab.npy',mmap_mode='r');H,W=w.WH//Q,w.WW//Q;lab=np.array(L[Q//2::Q,Q//2::Q])[:H,:W];s4=np.array(S[::4,::4]);l4=np.array(L[::4,::4]);u=np.zeros((H,W,3),np.float32);k=Q//4
    # colour of a small patch, taken only from the pixels of one owner; the darkest and the lamps left out
    m=s4.max(2);good=(m<120)&(m>4)
    lg=np.log(s4.astype(np.float32)+4);ok=np.zeros((H,W),np.float32)
    for t in np.unique(lab):
        if t==0:continue
        ys,xs=np.where(lab==t);y0,y1,x0,x1=max(0,ys.min()-6),ys.max()+7,max(0,xs.min()-6),xs.max()+7;a=((l4[y0*k:y1*k,x0*k:x1*k]==t)&good[y0*k:y1*k,x0*k:x1*k]).astype(np.float32);v=lg[y0*k:y1*k,x0*k:x1*k]*a[...,None];f=lambda i:cv2.resize(cv2.GaussianBlur(i,(0,0),16),None,fx=1/k,fy=1/k,interpolation=cv2.INTER_AREA)
        n=f(a);c=f(v)/(n[...,None]+1e-4);h,ww=n.shape;sub=lab[y0:y0+h,x0:x0+ww]==t;u[y0:y0+h,x0:x0+ww][sub]=c[:sub.shape[0],:sub.shape[1]][sub];ok[y0:y0+h,x0:x0+ww][sub]=n[:sub.shape[0],:sub.shape[1]][sub]
    N=H*W;I=np.arange(N).reshape(H,W);R=[];b=[]
    A=sp.lil_matrix;rows=[];cols=[];vals=[];rhs=[[],[],[]];wts=[];r=0;steps=[]
    for p,q,lp,lq,up,uq,op,oq in((I[:,:-1],I[:,1:],lab[:,:-1],lab[:,1:],u[:,:-1],u[:,1:],ok[:,:-1],ok[:,1:]),(I[:-1],I[1:],lab[:-1],lab[1:],u[:-1],u[1:],ok[:-1],ok[1:])):
        p,q,lp,lq,op,oq=[z.ravel() for z in(p,q,lp,lq,op,oq)];up,uq=up.reshape(-1,3),uq.reshape(-1,3);seam=(lp!=lq)&(lp>0)&(lq>0);d=np.where(seam[:,None],np.clip(uq-up,-.6,.6),0);wt=np.where(seam,np.clip(np.minimum(op,oq)*2,.02,1),1.)*((lp>0)&(lq>0));steps.append(np.abs(d[seam]).mean(1));n=len(p);rr=np.arange(r,r+n);rows+=[rr,rr];cols+=[p,q];vals+=[wt,-wt]
        for c in range(3):rhs[c].append(wt*d[:,c])
        r+=n
    fix=(lab.ravel()==255);e=np.where(fix,30.,.035);rows.append(np.arange(r,r+N));cols.append(I.ravel());vals.append(e);A=sp.csr_matrix((np.concatenate(vals),(np.concatenate(rows),np.concatenate(cols))),shape=(r+N,N));LU=splu((A.T@A).tocsc());C=np.stack([LU.solve(A.T@np.concatenate(rhs[c]+[np.zeros(N)])) for c in range(3)],1).reshape(H,W,3)
    s=np.concatenate(steps);print('steps at the joins: median',np.median(s).round(3),'p90',np.percentile(s,90).round(3),' correction range',np.percentile(C,[1,50,99]).round(3))
    np.save(O+'/even.npy',np.clip(C,-.55,.55).astype(np.float32));np.save(O+'/evenlab.npy',lab)
    # apply: inside one owner the correction is smooth; across a join it jumps exactly as much as the pictures did
    F=np.lib.format.open_memmap(O+'/final.npy','w+',np.uint8,(w.WH,w.WW,3));res=np.zeros((w.WH,1))
    P=np.lib.format.open_memmap(O+'/gain.npy','w+',np.float16,(w.WH//4,w.WW//4,3))
    for t in np.unique(lab):
        if t==0 or t==255:continue
        ys,xs=np.where(lab==t);y0,y1,x0,x1=max(0,ys.min()-2),min(H,ys.max()+3),max(0,xs.min()-2),min(W,xs.max()+3);m=(lab[y0:y1,x0:x1]==t).astype(np.float32);c=C[y0:y1,x0:x1].astype(np.float32)*m[...,None]
        for _ in range(3):
            n=cv2.blur(m,(3,3));f=cv2.blur(c,(3,3));new=(m==0)&(n>0);c[new]=f[new]/n[new][:,None];m[new]=1
        g=cv2.resize(cv2.GaussianBlur(c,(0,0),1.) if 0 else c,None,fx=k,fy=k,interpolation=cv2.INTER_LINEAR);Y0,X0=y0*k,x0*k;h,ww=g.shape[:2];ll=l4[Y0:Y0+h,X0:X0+ww];q=P[Y0:Y0+h,X0:X0+ww];g=g[:q.shape[0],:q.shape[1]];ll=ll[:q.shape[0],:q.shape[1]];q[ll==t]=g[ll==t]
    for y in range(0,w.WH,512):
        g=np.array(P[y//4:(y+512)//4+1]).astype(np.float32);h=min(512,w.WH-y);yy=(np.arange(h)+.5)/4-.5;xx=(np.arange(w.WW)+.5)/4-.5
        lh=np.array(L[y:y+h]);G4=np.exp(np.repeat(np.repeat(g,4,0),4,1)[:h,:w.WW]);G4=cv2.blur(G4,(9,9));c=np.array(S[y:y+h]).astype(np.float32);o=(c+4)*G4-4;o[lh==255]=c[lh==255];F[y:y+h]=np.clip(o,0,255)
    F.flush()
if __name__=='__main__':
    for a in sys.argv[1:] or['again','even']:globals()[a]()
