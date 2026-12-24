# mending the finished sheet: fix.py quay1 | quay2 | sea ...  Everything is given in plan pixels (a sixth of the sheet)
import sys;sys.path.insert(0,'/home/claude/work/lab/two');from tiles import *
SH=O2+'/sheet2.npy';DF=O2+'/fix';os.makedirs(DF,exist_ok=True)
def curve(P,n=16): # a soft line through points
    P=np.float32(P);o=[]
    Q=np.vstack([P[0]*2-P[1],P,P[-1]*2-P[-2]])
    for i in range(1,len(Q)-2):
        for t in np.linspace(0,1,n,endpoint=False):a,b,c,d=Q[i-1:i+3];o.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    return np.float32(o+[P[-1]])
def cut(S,x,y,w,h,s): # plan rectangle at s sheet pixels per picture pixel
    return cv2.resize(np.array(S[y*6:(y+h)*6,x*6:(x+w)*6]),(w*6//s,h*6//s),interpolation=cv2.INTER_AREA) if s>1 else np.array(S[y*6:(y+h)*6,x*6:(x+w)*6])
QUAY=curve([(1366,884),(1380,868),(1410,858),(1455,860),(1500,876),(1532,908),(1548,950),(1552,990),(1545,1028)])
KQ='''Use your built-in image generation tool to EDIT the attached image. Do not write code or draw with scripts. Make exactly one image, landscape 1536x1024.
It is a part of the floor of a dark isometric action game, at night: a FIXED orthographic camera looks down at 45 degrees; no horizon, no perspective. Everything is FINISHED and stays exactly as it is, same place, same size, except the flat black band, where the picture is missing. The thin pale line in the band shows where the edge of a harbour runs.
Fill only the band. Along the pale line: the rim of an old stone quay, one row of large worn wet kerb stones in a long soft curve, below them a low dark stone wall that drops into the black water, like the rounded stone platform at the left. Outside of the curve (above it and right of it) the ground around runs on: raked dark ash at the left, long wet sawn slabs at the right, with their lines simply continued. Inside of the curve: the black still water with its reflections runs on. The pale line itself disappears.
SCALE: a grown person is 42 pixels tall. MANNER: exactly like the surroundings: deep black wet night, inked and painted by hand, no fog.
No rain, no people, no text, no border, nothing else new. When done, copy the resulting PNG to ./painted.png and print its pixel size.
'''
def quay1():
    x,y=1290,800;S=np.load(SH,mmap_mode='r');g=cut(S,x,y,512,341,2);g=cv2.copyMakeBorder(g,0,1024-g.shape[0],0,0,cv2.BORDER_REPLICATE);C=np.round((QUAY-(x,y))*3).astype(np.int32);k=np.zeros(g.shape[:2],np.uint8);cv2.polylines(k,[C],False,255,170);cv2.fillPoly(k,[np.int32([[(1440-x)*3,(835-y)*3],[(1585-x)*3,(835-y)*3],[(1585-x)*3,(1015-y)*3],[(1520-x)*3,(1015-y)*3],[(1500-x)*3,(900-y)*3]])],255);k[(1030-y)*3:]=0
    g[k>0]=(14,11,9);cv2.polylines(g,[C],False,(120,130,135),3,cv2.LINE_AA);cv2.imwrite(DF+'/quay_mask.png',k)
    def f(v):d=f'{DF}/quay_{v}';os.makedirs(d,exist_ok=True);cv2.imwrite(d+'/guide.png',g);print(v,p.codex(d,KQ,['guide.png']),flush=True)
    with ThreadPoolExecutor(3) as e:list(e.map(f,'123'))
    cv2.imwrite('/home/claude/work/shots/a.jpg',np.vstack([np.hstack([g,cv2.imread(DF+'/quay_1/painted.png')]),np.hstack([cv2.imread(DF+f'/quay_{v}/painted.png') for v in '23'])]),[1,85])
def tiles_(name,W,K,x0,y0,T,refs,note=''):
    # W: sheet-size crop with the coarse new part laid in, K: 255 where it is still coarse. Paints tile after tile, returns the crop sharp
    M=np.where(K>0,0,255).astype(np.uint8)
    for n,(x,y) in enumerate(T):
        d=f'{DF}/{name}_t{n}';os.makedirs(d,exist_ok=True);a,b=x*6-x0,y*6-y0;g=W[b:b+1024,a:a+1536].copy();cv2.imwrite(d+'/guide.png',g)
        if not os.path.exists(d+'/painted.png'):
            for i,q in enumerate(refs):shutil.copy(f'{D}/{q}_a/painted.png',f'{d}/ref{i+1}.png')
            t=F1.format(n=note,f='Most of the first image is already sharp and finished: leave that exactly as it is and let everything run on from it. ').replace('the third of the town','the third of the land next to it');print(name,n,p.codex(d,t,['guide.png','ref1.png','ref2.png'],tries=3),flush=True)
        m=M[b:b+1024,a:a+1536].copy();p.blend(W,M,cv2.imread(d+'/painted.png'),a,b)
    return W
def quay2(v='2'):
    x,y=1290,800;S=np.load(SH,mmap_mode='r+');X,Y=1350*6,810*6;w,h=270*6,265*6;L=cv2.imread(f'{DF}/quay_{v}/painted.png');k=cv2.imread(DF+'/quay_mask.png',0);L=cv2.resize(L,None,fx=2,fy=2,interpolation=cv2.INTER_CUBIC)[Y-y*6:Y-y*6+h,X-x*6:X-x*6+w];k=cv2.resize(k,None,fx=2,fy=2)[Y-y*6:Y-y*6+h,X-x*6:X-x*6+w]
    o=np.array(S[Y:Y+h,X:X+w]);np.save(DF+'/quay_before.npy',o);a=cv2.GaussianBlur((cv2.erode(k,np.ones((9,9)))>127).astype(np.float32),(0,0),8)[...,None];W=(o*(1-a)+L*a).astype(np.uint8)
    W=tiles_('quay'+v,W,np.where(k>20,255,0).astype(np.uint8),X,Y,[(1355,812),(1355,900)],('ash','quarry'),'the rim of an old stone quay in a long curve between raked dark ash, long wet sawn stone slabs and black still water');np.save(DF+'/quay_after.npy',W);cv2.imwrite('/home/claude/work/shots/a.jpg',np.clip(W*1.2,0,255).astype(np.uint8),[1,88])
def sea():
    S=np.load(SH,mmap_mode='r+');P=cv2.imread(D+'/wplan.png');X,Y=3655*6,2560*6;w,h=200*6,171*6;x,y=3627,2560;u,v=np.meshgrid(((np.arange(x*6,x*6+1536)+.5)/6-.5).astype(np.float32),((np.arange(y*6,y*6+1024)+.5)/6-.5).astype(np.float32));G=cv2.remap(cv2.blur(P,(1,1)),u,v,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
    o=np.array(S[y*6:y*6+1024,x*6:x*6+1536]);k=np.zeros(o.shape[:2],np.uint8);k[90:,120:1330]=255;m=np.where(k>0,0,255).astype(np.uint8);a=cv2.GaussianBlur(k,(0,0),14)[...,None]/255.
    # the plan has painted rain here: take it out by letting each row flow
    G=cv2.blur(cv2.medianBlur(G,5),(61,3));W=(o*(1-a)+G*a).astype(np.uint8);W=tiles_('sea',W,k,x*6,y*6,[(x,y)],('salt','water'),'open black sea at night, still, with short broken horizontal glints of cold light. Nothing but water');np.save(DF+'/sea_after.npy',W);cv2.imwrite('/home/claude/work/shots/b.jpg',np.clip(W*1.4,0,255).astype(np.uint8),[1,88])
def put():
    S=np.load(SH,mmap_mode='r+');W=np.load(DF+'/quay_after.npy');h,w=W.shape[:2];S[810*6:810*6+h,1350*6:1350*6+w]=W
    W=np.load(DF+'/sea_after.npy').astype(np.float32);b=np.median(W[:,20:80].reshape(-1,3),0);print('sea base',b);k=np.zeros(W.shape[:2],np.float32);k[90:,120:1330]=1;k=cv2.GaussianBlur(k,(0,0),30)[...,None];W=W+k*np.maximum(0,b-W)*.9;S[2560*6:2560*6+1024,3627*6:3627*6+1536]=np.clip(W,0,255).astype(np.uint8);S.flush()
if __name__=='__main__':globals()[sys.argv[1]](*sys.argv[2:])
