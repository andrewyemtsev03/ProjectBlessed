# The painted world: one canvas, logical pixel (-1024,-1280) at its corner. guide: guide picture for a tile; join: add a finished one
import cv2,numpy as np,json,sys,os
X0,Y0,W,H=1024,1280,4608,2944;T=json.load(open('tiles.json'));TW,TH=1536,1024
def load():
    if os.path.exists('world/world.png'):return cv2.imread('world/world.png'),cv2.imread('world/mask.png',0)
    C=np.zeros((H,W,3),np.uint8);M=np.zeros((H,W),np.uint8);t=cv2.imread('out/town_3.png');h,w=1000,3584-36;C[Y0:Y0+h,:w]=t[:h,:w];M[Y0:Y0+h,:w]=255;return C,M
def at(k):cx,cy=T[k];x=int(cx-TW/2+X0);y=int(cy-TH/2+Y0);return x,y
def edt(m):return cv2.distanceTransform(m,cv2.DIST_L2,5)
def guide(k):
    C,M=load();x,y=at(k);g=cv2.imread(f'shots/g_{k}.jpg').astype(np.float32);c=C[y:y+TH,x:x+TW].astype(np.float32);m=M[y:y+TH,x:x+TW]
    pad=cv2.copyMakeBorder(M,1,1,1,1,cv2.BORDER_CONSTANT,value=255)[y+1:y+TH+1,x+1:x+TW+1] if 0 else m
    a=np.clip(edt(pad)/14.,0,1)[...,None];o=(g*(1-a)+c*a).astype(np.uint8);os.makedirs(f'world/{k}',exist_ok=True);cv2.imwrite(f'world/{k}/guide.png',o)
    b=m>0;s=[];hh,ww=TH//2,TW//2
    if b[-60:,ww-200:ww+200].mean()>.7:s.append('bottom')
    if b[:60,ww-200:ww+200].mean()>.7:s.append('top')
    if b[hh-150:hh+150,:60].mean()>.7:s.append('left')
    if b[hh-150:hh+150,-60:].mean()>.7:s.append('right')
    # a finished neighbour close by, for style
    cv2.imwrite(f'world/{k}/style.jpg',cv2.imread('out/town_3.png')[:1000,1900:3400]);return s
def join(k,src=None):
    C,M=load();x,y=at(k);n=cv2.imread(src or f'world/{k}/painted.png');assert n.shape==(TH,TW,3),n.shape
    b=C[y:y+TH,x:x+TW];m=M[y:y+TH,x:x+TW];v=cv2.erode(m,np.ones((5,5)))>0
    if v.any():
        g=lambda i:cv2.createCLAHE(2,(8,8)).apply(cv2.cvtColor(i,6));nb=n.copy();nb2=b.copy();nb2[~v]=n[~v]
        d=cv2.DISOpticalFlow_create(2);d.setFinestScale(1);f=d.calc(g(nb2),g(nb),None);q=np.linalg.norm(f,axis=2)[v];print(k,'drift p50/p90/p99',np.round(np.percentile(q,[50,90,99]),2))
        f[np.linalg.norm(f,axis=2)>14]=0;w=v.astype(np.float32);bl=lambda i,s:cv2.GaussianBlur(i,(0,0),s);loc=bl(f*w[...,None],9)/(bl(w,9)[...,None]+1e-3);wide=bl(f*w[...,None],70)/np.maximum(bl(w,70),.35)[...,None];e=np.clip(bl(w,9),0,1)[...,None];F=loc*e+wide*(1-e)
        yy,xx=np.mgrid[0:TH,0:TW].astype(np.float32);n=cv2.remap(n,xx+F[...,0],yy+F[...,1],cv2.INTER_LANCZOS4,borderMode=cv2.BORDER_REFLECT)
        A=n.astype(np.float32);B=b.astype(np.float32);w3=w[...,None];s=45;ga=bl(A*w3,s)/(bl(w,s)[...,None]+1e-3);gb=bl(B*w3,s)/(bl(w,s)[...,None]+1e-3);G=np.clip((gb+4)/(ga+4),.7,1.4);r=np.clip(bl(w,s)*2,0,1)[...,None];print('  colour',np.round(G[v].mean(0),3));A=np.clip(A*(1+(G-1)*r),0,255)
        # cheapest seam inside the shared strip
        mm=(m>0).astype(np.uint8)*255;full=np.full((TH,TW),255,np.uint8);sf=cv2.detail_GraphCutSeamFinder('COST_COLOR_GRAD');old=np.zeros_like(A);old[m>0]=B[m>0]
        # keep a little of each side untouched so the seam stays off the outer rims
        inner=edt(cv2.copyMakeBorder(mm,1,1,1,1,cv2.BORDER_REPLICATE))[1:-1,1:-1];M1=mm.copy();M1[(inner<16)&(mm>0)]=0
        rim=np.minimum.reduce([xx,yy,TW-1-xx,TH-1-yy]);M2=full.copy();onlyold=(M[max(0,y-1):y+TH+1,max(0,x-1):x+TW+1]>0);M2[(rim<16)&(mm>0)]=0
        sc=.5;rs=lambda i,t=cv2.INTER_AREA:cv2.resize(i,None,fx=sc,fy=sc,interpolation=t);res=sf.find([rs(old).astype(np.float32),rs(A).astype(np.float32)],[(0,0),(0,0)],[rs(M1,cv2.INTER_NEAREST),rs(M2,cv2.INTER_NEAREST)])
        s1=res[0];s1=s1.get() if hasattr(s1,'get') else np.asarray(s1);al=cv2.resize(s1,(TW,TH),interpolation=cv2.INTER_LINEAR).astype(np.float32)/255;al=np.clip((bl(al,1.6)-.5)*2+.5,0,1)*(mm>0);al[M2==0]=1;al=al[...,None];o=B*al+A*(1-al)
        cv2.imwrite(f'world/{k}/seam.jpg',np.where(np.abs(al-.5)<.45,np.array([255,0,255.]),o))
    else:o=n.astype(np.float32)
    C[y:y+TH,x:x+TW]=np.clip(o,0,255);M[y:y+TH,x:x+TW]=255;cv2.imwrite('world/world.png',C);cv2.imwrite('world/mask.png',M)
if __name__=='__main__':
    c=sys.argv[1]
    for k in sys.argv[2:]:print(k,guide(k) if c=='guide' else join(k))
