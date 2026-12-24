# finds the thin dotted near-vertical lines the painter made out of rain, and fills them from beside
import sys;sys.path.insert(0,'/home/claude/work/lab/two');from wbuild import *
def lines(im,L=91,gain=1.):
    g=cv2.cvtColor(im,cv2.COLOR_BGR2GRAY).astype(np.float32);g=cv2.GaussianBlur(g,(0,0),.8)
    t=g-np.maximum(np.roll(g,8,1),np.roll(g,-8,1)) # brighter than both sides eight pixels away
    t=np.clip(t/(8+.35*cv2.blur(g,(33,33))),0,1.2);best=np.zeros_like(g)
    for a in np.arange(-26,27,2.):
        k=np.zeros((L,L),np.float32);dx=np.tan(np.radians(a))*(L//2);cv2.line(k,(int(round(L//2-dx)),0),(int(round(L//2+dx)),L-1),1.,1,cv2.LINE_AA);k/=k.sum()
        best=np.maximum(best,cv2.filter2D(t,-1,k,borderType=cv2.BORDER_REFLECT))
    return best,t
DM=.42
def find(im,ok=None,DM=DM):
    """mask of the thin lonely straight lines"""
    h=cv2.resize(im,None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA);g=cv2.cvtColor(h,cv2.COLOR_BGR2GRAY).astype(np.float32)
    t=g-np.maximum(np.roll(g,4,1),np.roll(g,-4,1));t=np.clip(t/(6+.35*cv2.blur(g,(17,17))),0,1);L=57;R=[];dk=np.minimum(np.roll(g,4,1),np.roll(g,-4,1))-g;dk=np.clip(dk/(5+.3*cv2.blur(g,(17,17))),0,1);DK=[];L2=25
    for a in np.arange(-24,25,3.):
        k=np.zeros((L,L),np.float32);dx=np.tan(np.radians(a))*(L//2);cv2.line(k,(int(round(L//2-dx)),0),(int(round(L//2+dx)),L-1),1.,1,cv2.LINE_AA);k/=k.sum();R.append(cv2.filter2D(t,-1,k,borderType=cv2.BORDER_REFLECT));k2=k[16:41,16:41]/k[16:41,16:41].sum();DK.append(cv2.filter2D(dk,-1,k2,borderType=cv2.BORDER_REFLECT))
    R=np.stack(R);b=R.max(0);side=np.maximum(cv2.erode(np.roll(b,9,1),np.ones((1,3))),cv2.erode(np.roll(b,-9,1),np.ones((1,3))));side=np.maximum(side,np.maximum(np.roll(b,16,1),np.roll(b,-16,1))*.9);bl=cv2.blur(b,(61,31))
    m=((b>.24)&(b>1.75*side)&(b>1.7*bl)).astype(np.uint8);m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((15,3),np.uint8));n,l,st,_=cv2.connectedComponentsWithStats(m,connectivity=8);o=np.zeros_like(m);B_=cv2.blur(h.astype(np.float32),(25,25));bad=(B_.max(2)>np.maximum(48,1.45*cv2.blur(g,(151,151))))|(B_[...,2]-B_[...,0]>22);dark=cv2.dilate(np.stack(DK).max(0),np.ones((1,13),np.uint8));bad=bad if ok is None else bad|(ok==0)
    for i in range(1,n):
        x,y,w,hh,ar=st[i]
        if hh<26 or w>hh*.62+5:continue
        ys,xs=np.where(l[y:y+hh,x:x+w]==i)
        if bad[y+ys,x+xs].mean()>.35 or dark[y+ys,x+xs].mean()>DM:continue
        p_=np.polyfit(ys,xs,1);e=np.abs(xs-np.polyval(p_,ys))
        if e.mean()>1.5 or ar/hh>5.5:continue
        c=np.polyval(p_,[-9,hh+9]);cv2.line(o,(int(round(x+c[0])),y-9),(int(round(x+c[1])),y+hh+9),1,3)
    return cv2.resize(o,(im.shape[1],im.shape[0]),interpolation=cv2.INTER_NEAREST)
def heal(im,m):
    """what lies left and right of the line runs through it"""
    if not m.any():return im
    k=cv2.dilate(m,np.ones((1,5),np.uint8));d=11;f=im.astype(np.float32);a=(np.roll(f,d,1)+np.roll(f,-d,1))/2 # keep the fine grain: average tone from both sides, texture from one of them
    lo=cv2.GaussianBlur(f,(0,0),5);tex=np.roll(f-lo,d,1);n=cv2.GaussianBlur(a,(0,0),2.5)+tex;w=cv2.GaussianBlur(k.astype(np.float32),(0,0),1.6)[...,None];w=np.clip(w*1.7,0,1);return np.clip(f*(1-w)+n*w,0,255).astype(np.uint8)
def floor(): # where rain may be taken out: floors, no things, no water
    B=np.load(O2+'/kind.npy',mmap_mode='r');k=np.array(B[::2,::2]);return k
def okat(K,x,y,w,h):
    k=K[y//2:(y+h)//2,x//2:(x+w)//2];return cv2.erode((k!=2).astype(np.uint8),np.ones((7,7),np.uint8))
def all_():
    S=np.load(O2+'/sheet2.npy',mmap_mode='r+');K=floor();n=0;tot=0;pad=96;B=1024;C=np.array(tmask.mask(3.)) if 0 else None;src=np.load(O2+'/sheet2.npy',mmap_mode='r')
    from concurrent.futures import ProcessPoolExecutor
    J=[(x,y) for y in range(0,WH,B) for x in range(0,WW,B)]
    global _K;_K=K
    with ProcessPoolExecutor(2) as e:
        R=dict(zip(J,e.map(one,J,chunksize=4)))
    print('found',sum(r is not None for r in R.values()),'squares with lines',flush=True)
    # masks first, then healing row by row from an untouched copy of what is needed
    for (x,y),m in R.items():
        if m is None:continue
        a,b=max(0,x-pad),max(0,y-pad);c,d=min(WW,x+B+pad),min(WH,y+B+pad);im=np.array(S[b:d,a:c]);M=np.zeros(im.shape[:2],np.uint8);M[y-b:y-b+B,x-a:x-a+B]=np.unpackbits(m).reshape(B,B)
        S[y:y+B,x:x+B]=heal(im,M)[y-b:y-b+B,x-a:x-a+B];tot+=int(M.sum())
    S.flush();print('pixels',tot,tot/WW/WH)
def one(q):
    x,y=q;B=1024;pad=96;S=np.load(O2+'/sheet2.npy',mmap_mode='r');a,b=max(0,x-pad),max(0,y-pad);c,d=min(WW,x+B+pad),min(WH,y+B+pad);im=np.array(S[b:d,a:c]);t=_T[b//12:d//12+1,a//12:c//12+1]
    if t.size and t.mean()>.98:return None
    m=find(im,okat(_K,a,b,c-a,d-b),1. if x<8200 and y<5400 else DM)
    if t.any():m&=1-cv2.resize(t.astype(np.uint8),(m.shape[1],m.shape[0]),interpolation=cv2.INTER_NEAREST) # the town and the cathedral stay as they are
    m=m[y-b:y-b+B,x-a:x-a+B];return np.packbits(m) if m.any() else None
def frozen():
    t=np.zeros((WH//12+2,WW//12+2),np.uint8);m=tmask.mask(3.);x0,y0,x1,y1=tmask.R0;q=cv2.resize(m,((x1-x0)//12,(y1-y0)//12),interpolation=cv2.INTER_AREA);t[y0//12:y0//12+q.shape[0],x0//12:x0//12+q.shape[1]]=q>0;cv2.fillPoly(t,[np.round(CP/12).astype(int)],1);return t
_T=frozen() if len(sys.argv)>1 and sys.argv[1]=='all_' else None
def dbg(q):
    pass
def look(*P):
    S=np.load(O2+'/sheet2.npy',mmap_mode='r');R=[];K_=floor()
    for q in P:
        u,v=map(int,q.split(','));im=np.array(S[v*6:v*6+900,u*6:u*6+1300]);m=find(im,okat(K_,u*6,v*6,1300,900));o=im.copy();o[m>0]=(0,0,255);R.append(np.hstack([np.clip(z*1.4,0,255).astype(np.uint8) for z in(im,o,heal(im,m))]));print(q,m.mean())
    cv2.imwrite('/home/claude/work/shots/hv.jpg',cv2.resize(np.vstack(R),None,fx=.62,fy=.62,interpolation=cv2.INTER_AREA),[1,90])
if __name__=='__main__':globals()[sys.argv[1]](*sys.argv[2:])
