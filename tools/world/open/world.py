# The whole painted world as one sheet on disk: put finished neighbours into guides, join finished pictures in.
import cv2,numpy as np,json,os,sys
O='/home/claude/work/open';WW,WH,SX,SY,TW,TH,OX,OY=19456,12672,1280,832,1536,1024,-8448,-6144
def sheets(mode='r+'):
    a,b=O+'/sheet.npy',O+'/mask.npy'
    if not os.path.exists(a):
        S=np.lib.format.open_memmap(a,'w+',np.uint8,(WH,WW,3));M=np.lib.format.open_memmap(b,'w+',np.uint8,(WH,WW));t=cv2.imread('/home/claude/work/world/world.png');h,w=t.shape[:2];y,x=-1280-OY,-1024-OX;S[y:y+h,x:x+w]=t;M[y:y+h,x:x+w]=255;S.flush();M.flush()
    return np.lib.format.open_memmap(a,mode),np.lib.format.open_memmap(b,mode)
GATE=(-930,1390,380,274) # the south gate was painted shut; it is painted again, open
at=lambda k:tuple(int(v)*s for v,s in zip(k.split('_'),(SX,SY)))
edt=lambda m:cv2.distanceTransform(m,cv2.DIST_L2,5)
bl=lambda i,s:cv2.GaussianBlur(i,(0,0),s) if s<20 else cv2.resize(cv2.GaussianBlur(cv2.resize(i,None,fx=.25,fy=.25,interpolation=cv2.INTER_AREA),(0,0),s/4),(i.shape[1],i.shape[0]))
def guide(k,styles):
    S,M=sheets('r');x,y=at(k);d=f'{O}/w/{k}';os.makedirs(d,exist_ok=True);g=cv2.imread(f'{O}/g/{k}.jpg').astype(np.float32)
    g=np.clip((g/255)**1.12*255*.74,0,255) # closer to the night it will become
    m=np.array(M[y:y+TH,x:x+TW]);c=np.array(S[y:y+TH,x:x+TW]).astype(np.float32);a=np.clip(edt(m)/14.,0,1)[...,None] if (m==0).any() else np.ones((TH,TW,1),np.float32);cv2.imwrite(d+'/guide.png',(g*(1-a)+c*a).astype(np.uint8))
    b=m>0;s=[n for n,q in (('left',b[212:812,:70]),('right',b[212:812,-70:]),('top',b[:60,300:1236]),('bottom',b[-60:,300:1236])) if q.mean()>.55];json.dump(s,open(d+'/edges.json','w'))
    for i,p in enumerate(styles):cv2.imwrite(f'{d}/style{i+1}.jpg',cv2.imread(p))
    return s
LAB=None
def join(k,src=None):
    S,M=sheets();x,y=at(k);n=cv2.imread(src or f'{O}/w/{k}/painted.png');b=np.array(S[y:y+TH,x:x+TW]);m=np.array(M[y:y+TH,x:x+TW]);yy,xx=np.mgrid[0:TH,0:TW].astype(np.float32);gray=lambda i:cv2.createCLAHE(3,(8,8)).apply(cv2.cvtColor(i,6))
    # the painter keeps to the plan within a pixel or two, so only the shared strips are pulled onto the finished neighbours
    F=np.zeros((TH,TW,2),np.float32);v=cv2.erode(m,np.ones((5,5)))>0;drift=[]
    if v.any():
        nb=b.copy();nb[~v]=n[~v];d=cv2.DISOpticalFlow_create(2);d.setFinestScale(1);f=d.calc(gray(nb),gray(n),None);f[np.linalg.norm(f,axis=2)>16]=0;w=v.astype(np.float32);loc=bl(f*w[...,None],9)/(bl(w,9)[...,None]+1e-3);e=np.clip(bl(w,24)*1.0,0,1)[...,None];e=np.where(v[...,None],1,np.clip(e*2,0,1));wide=bl(f*w[...,None],40)/np.maximum(bl(w,40),.02)[...,None];near=np.clip(bl(w,9),0,1)[...,None];F=(loc*near+wide*(1-near))*e;drift=np.percentile(np.linalg.norm(F,axis=2)[v],[50,90,99]).round(1).tolist()
    n=cv2.remap(n,xx+F[...,0].astype(np.float32),yy+F[...,1].astype(np.float32),cv2.INTER_LANCZOS4,borderMode=cv2.BORDER_REFLECT)
    if v.any():
        A=n.astype(np.float32);B=b.astype(np.float32);w3=w[...,None];s=48;ga=bl(A*w3,s)/(bl(w,s)[...,None]+1e-3);gb=bl(B*w3,s)/(bl(w,s)[...,None]+1e-3);g=np.clip((gb+4)/(ga+4),.7,1.42);r=np.clip(bl(w,s)*2,0,1)[...,None];A=np.clip(A*(1+(g-1)*r),0,255)
        mm=(m>0).astype(np.uint8)*255;sf=cv2.detail_GraphCutSeamFinder('COST_COLOR_GRAD');old=np.zeros_like(A);old[m>0]=B[m>0];inner=edt(cv2.copyMakeBorder(mm,1,1,1,1,cv2.BORDER_REPLICATE))[1:-1,1:-1];M1=mm.copy();M1[(inner<14)&(mm>0)]=0
        rim=np.minimum.reduce([xx,yy,TW-1-xx,TH-1-yy]);M2=np.full((TH,TW),255,np.uint8);M2[(rim<14)&(mm>0)]=0;rs=lambda i,t=cv2.INTER_AREA:cv2.resize(i,None,fx=.5,fy=.5,interpolation=t)
        res=sf.find([rs(old),rs(A)],[(0,0),(0,0)],[rs(M1,cv2.INTER_NEAREST),rs(M2,cv2.INTER_NEAREST)]);s1=res[0];s1=s1.get() if hasattr(s1,'get') else np.asarray(s1);al=cv2.resize(s1,(TW,TH)).astype(np.float32)/255;al=np.clip((bl(al,1.6)-.5)*2+.5,0,1)*(mm>0);al[M2==0]=1
        al=al[...,None];o=B*al+A*(1-al)
        # the town as it stands today is never touched
        X0,Y0=-1024-OX-x,-1280-OY-y;tb=np.zeros((TH,TW),bool);x0,x1,y0,y1=[int(np.clip(q,0,l)) for q,l in ((X0+40,TW),(X0+4608-40,TW),(Y0+40,TH),(Y0+2944-40,TH))];tb[y0:y1,x0:x1]=True;a,c=GATE[0]-OX-x,GATE[1]-OY-y;tb[max(0,c):max(0,c+GATE[3]),max(0,a):max(0,a+GATE[2])]=False;o[tb]=B[tb]
    else: # first picture of a place: bring it to the town's brightness
        g=cv2.cvtColor(n,6);p=np.median(g)/255;t=25/255;gm=np.clip(np.log(t)/np.log(max(p,.02)),.74,1.05);lut=(np.arange(256)/255.)**gm*255;lut=lut*np.clip(1-(lut-150)/900,.88,1);o=cv2.LUT(n,np.clip(lut,0,255).astype(np.uint8)).astype(np.float32);drift.append(round(float(gm),2))
    if LAB is not None:
        i,j=map(int,k.split('_'));mine=np.ones((TH,TW),bool)
        if v.any():mine=al[...,0]<.5;mine[tb]=False
        q=LAB[y:y+TH,x:x+TW];q[mine]=1+i+j*15
    S[y:y+TH,x:x+TW]=np.clip(o,0,255);M[y:y+TH,x:x+TW]=255;S.flush();M.flush();return drift
def off(k): # how far a painting strays from its plan, in pixels, where that can be told
    G,n=cv2.imread(f'{O}/w/{k}/guide.png'),cv2.imread(f'{O}/w/{k}/painted.png');gr=lambda i:cv2.GaussianBlur(cv2.createCLAHE(3,(8,8)).apply(cv2.cvtColor(i,6)),(0,0),1.5);e=lambda i:cv2.GaussianBlur(cv2.magnitude(cv2.Sobel(gr(i),5,1,0),cv2.Sobel(gr(i),5,0,1)),(0,0),1.5);A,B=e(G),e(n);R=[]
    for y in range(96,TH-95,80):
        for x in range(96,TW-95,80):
            q=cv2.matchTemplate(B[y-96:y+96,x-96:x+96],A[y-64:y+64,x-64:x+64],cv2.TM_CCOEFF_NORMED);_,c,_,p=cv2.minMaxLoc(q)
            if c>.42:R.append(np.hypot(p[0]-32,p[1]-32))
    return (len(R),round(float(np.percentile(R,75)),1)) if R else (0,0)
def crop(x0,y0,w,h,out,s=1.):
    S,_=sheets('r');cv2.imwrite(out,cv2.resize(np.array(S[y0:y0+h,x0:x0+w]),None,fx=s,fy=s,interpolation=cv2.INTER_AREA))
if __name__=='__main__':
    if sys.argv[1]=='join':
        for k in sys.argv[2:]:print(k,join(k))
