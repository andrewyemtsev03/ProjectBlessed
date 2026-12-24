# heights for every pixel of the sheet, then the picture and the heights cut into squares for the game
import sys;sys.path.insert(0,'/home/claude/work/lab/two');from wbuild import *
KX,KY,KH=reading.KX,reading.KY,reading.KH;SQ,AP=1024,16
def world(lx,ly,h):a=(lx-1792)/KX+17.6;b=(ly-512-2.3*KH+KH*h)/KY+3.8;return (a+b)/2,(b-a)/2
def plan():
    m=np.load(O2+'/maps.npz');RED=(cv2.resize(m['RED'].astype(np.float32),(PW,PH),interpolation=cv2.INTER_AREA)>.5).astype(np.uint8);G=cv2.resize(m['Lv'].astype(np.float32),(PW,PH),interpolation=cv2.INTER_NEAREST);del m
    A=np.lib.format.open_memmap(O2+'/hgt.npy','w+',np.uint16,(WH,WW));B=np.lib.format.open_memmap(O2+'/kind.npy','w+',np.uint8,(WH,WW));A[:]=4000;B[:]=1
    IN=np.ones((PH,PW),np.uint8);reading.Frame((0,0),6,(PH,PW)).plan(A,B,RED,IN,G);print('lands',flush=True)
    for q in COFF: # what lies is not higher than it is
        P_=np.round(np.array(q)*6).astype(int);a,b=P_.min(0);c,d=P_.max(0);m=np.zeros((d-b,c-a),np.uint8);cv2.fillPoly(m,[P_-(a,b)],1);t=np.array(A[b:d,a:c]);t[(m>0)&(B[b:d,a:c]==2)&(t>4550)]=4550;A[b:d,a:c]=t
    # the cathedral
    reading.Frame((choir.AT[0]+DX,choir.AT[1]+DY),choir.S,(choir.mh,choir.mw)).plan(A,B,choir.RED,choir.IN,choir.G);print('cathedral',flush=True)
    # the town, exactly as it was
    t=tmask.mask(3.);x0,y0,x1,y1=tmask.R0;t=cv2.resize(t,None,fx=2,fy=2,interpolation=cv2.INTER_NEAREST)[:y1-y0,:x1-x0]>0;h=np.load('/home/claude/work/open/hgt.npy',mmap_mode='r');k=np.load('/home/claude/work/open/kind.npy',mmap_mode='r');a=np.array(h[y0-DY:y1-DY,x0-DX:x1-DX]);b=np.array(k[y0-DY:y1-DY,x0-DX:x1-DX]);tx,ty=9984,6720;pl=OLDP;yy,xx=np.where(t[ty+40-y0:ty+2944-40-y0,tx+40-x0:tx+4608-40-x0]);yy+=40;xx+=40;v=pl[yy,xx,1].astype(np.float32)+pl[yy,xx,2].astype(np.float32)*256;a[yy+ty-y0,xx+tx-x0]=np.clip(v/64*1000,0,65535).astype(np.uint16);b[yy+ty-y0,xx+tx-x0]=np.where(pl[yy,xx,0]>20,2,1);q=A[y0:y1,x0:x1];q[t]=a[t];q=B[y0:y1,x0:x1];q[t]=b[t];A.flush();B.flush();print('town',flush=True)
OLDP=cv2.imread('/home/claude/project-blessed/game/art/plan.png') if os.path.exists('/home/claude/project-blessed/game/art/plan.png') else cv2.imread('/home/claude/work/open/plan_town.png')
def strip(A,B,HW,Tm,x0,y0,W,H):
    pad=8;X0,Y0=x0-pad,y0-pad;xs=np.clip(np.arange(X0,X0+W+2*pad),0,WW-1);ys=np.clip(np.arange(Y0,Y0+H+2*pad),0,WH-1);h=np.array(A[ys[0]:ys[-1]+1,xs[0]:xs[-1]+1])[np.ix_(ys-ys[0],xs-xs[0])].astype(np.float32)/1000-4;k=np.array(B[ys[0]:ys[-1]+1,xs[0]:xs[-1]+1])[np.ix_(ys-ys[0],xs-xs[0])]
    lx=(xs-11008+.5).astype(np.float32)[None];ly=(ys-8000+.5).astype(np.float32)[:,None];wx,wz=world(lx,ly,h);g=cv2.remap(HW,((wx-GX)*2).astype(np.float32),((wz-GZ)*2).astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE);obj=(k==2)&(h>g+.28);h=np.where(k==0,0,h)
    hb=cv2.medianBlur(h.astype(np.float32),5);gr=(np.roll(hb,3,0)-np.roll(hb,-3,0))/(6/KH);up=cv2.GaussianBlur(cv2.medianBlur(np.clip(gr,-.2,1.1).astype(np.float32),5),(0,0),2.2);fl=np.where(obj,np.clip(90+165*(up-.55)/.4,90,255),0).astype(np.uint8)
    q=np.where(obj,np.round((h+4)*16)*4,np.round((h+4)*8)*8);v=np.clip(q,0,65535).astype(np.uint16);o=np.dstack([fl//8*8,(v&255).astype(np.uint8),(v>>8).astype(np.uint8)])[pad:-pad,pad:-pad]
    tx,ty=9984,6720;a0,a1=max(x0,tx+40),min(x0+W,tx+4608-40);b0,b1=max(y0,ty+40),min(y0+H,ty+2944-40)
    if a0<a1 and b0<b1:
        r0x,r0y,_,_=tmask.R0;m=Tm[b0-r0y:b1-r0y,a0-r0x:a1-r0x]>0;d=o[b0-y0:b1-y0,a0-x0:a1-x0];d[m]=OLDP[b0-ty:b1-ty,a0-tx:a1-tx][m]
    return o
class Up: # the plan, enlarged, as a stand-in for the painting
    def __init__(s):s.P=cv2.imread(D+'/wplan.png')
    def __getitem__(s,q):
        a,b=q;u,v=np.meshgrid(((np.arange(b.start,b.stop)+.5)/6-.5).astype(np.float32),((np.arange(a.start,a.stop)+.5)/6-.5).astype(np.float32));return cv2.remap(s.P,u,v,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
LUT=(255*(np.arange(256)/255.)**.90).round().astype(np.uint8)
def fade():
    y,x=np.mgrid[0:WH//8,0:WW//8];e=np.minimum(np.minimum(x,WW//8-1-x),np.minimum(y,WH//8-1-y))*8/210.;e=np.clip(e,0,1);return (e*e*(3-2*e)).astype(np.float32)
def squares(src='sheet',only=''):
    S=Up() if src=='plan' else np.load(O2+'/'+src+'.npy',mmap_mode='r');A=np.load(O2+'/hgt.npy',mmap_mode='r');B=np.load(O2+'/kind.npy',mmap_mode='r');HW=np.load(O2+'/ground.npz')['HW'].astype(np.float32);t=tmask.mask(3.);x0,y0,x1,y1=tmask.R0;Tm=cv2.resize(t,None,fx=2,fy=2,interpolation=cv2.INTER_NEAREST)[:y1-y0,:x1-x0];Tf=np.zeros((WH//8,WW//8),np.float32);q=cv2.resize(Tm.astype(np.float32),((x1-x0)//8,(y1-y0)//8),interpolation=cv2.INTER_AREA);Tf[y0//8:y0//8+q.shape[0],x0//8:x0//8+q.shape[1]]=q;fd=fade();n=SQ+2*AP;os.makedirs(OUT+'/w',exist_ok=True);pic,pln=('p' not in only),('c' not in only);sel=[tuple(map(int,q.split('_'))) for q in only.replace('p','').replace('c','').split(',') if '_' in q]
    def one(b):
        U=np.zeros((2*n,2*n,3),np.uint8);Q=U.copy()
        for k in((0,0),(1,0),(0,1),(1,1)):
            i,j=b[0]*2+k[0],b[1]*2+k[1];a,c=i*SQ-AP,j*SQ-AP
            if pic:
                xs=np.clip(np.arange(a-4,a+n+4),0,WW-1);ys=np.clip(np.arange(c-4,c+n+4),0,WH-1);p_=np.array(S[ys[0]:ys[-1]+1,xs[0]:xs[-1]+1])[np.ix_(ys-ys[0],xs-xs[0])];u=cv2.addWeighted(p_,1.35,cv2.GaussianBlur(p_,(0,0),.8),-.35,0)[4:-4,4:-4]
                g=np.meshgrid(((np.arange(a,a+n)+.5)/8-.5).astype(np.float32),((np.arange(c,c+n)+.5)/8-.5).astype(np.float32));w=cv2.remap(Tf,*g,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)[...,None];u=(u*w+LUT[u]*(1-w)) # out in the country the night is a touch lighter
                f=cv2.remap(fd,*g,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE);U[k[1]*n:k[1]*n+n,k[0]*n:k[0]*n+n]=(u*f[...,None]).astype(np.uint8)
            if pln:Q[k[1]*n:k[1]*n+n,k[0]*n:k[0]*n+n]=strip(A,B,HW,Tm,a,c,n,n)
        if pic:cv2.imwrite(f'{OUT}/w/{b[0]}_{b[1]}.webp',U,[64,83])
        if pln:cv2.imwrite(f'{OUT}/w/{b[0]}_{b[1]}p.webp',Q,[64,101])
    J=[(i,j) for j in range(8) for i in range(12)]
    if sel:J=[q for q in J if q in sel]
    with ThreadPoolExecutor(2) as e:list(e.map(one,J))
    json.dump([f'{i}_{j}' for j in range(16) for i in range(24)],open(OUT+'/squares.json','w'),separators=(',',':'))
    if pic and not sel:
        s=cv2.resize(S.P,(3072,2048),interpolation=cv2.INTER_AREA) if src=='plan' else cv2.resize(np.vstack([cv2.resize(np.array(S[y:y+1024]),(WW//4,256),interpolation=cv2.INTER_AREA) for y in range(0,WH,1024)]),(3072,2048),interpolation=cv2.INTER_AREA);cv2.imwrite(OUT+'/far.webp',(LUT[s]*cv2.resize(fd,(3072,2048))[...,None]).astype(np.uint8),[64,76])
    print(len(J),'blocks')
if __name__=='__main__':globals()[sys.argv[1]](*sys.argv[2:])
