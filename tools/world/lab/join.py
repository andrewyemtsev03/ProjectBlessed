# Two lands that were made apart become neighbours: only the strip between them is drawn new, in ink first, then painted like any land.
# join.py ink | two | three | clean      (name of the joined land: 'border' = salt on the left, vigil on the right)
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import cv2,numpy as np,shutil,land as L
r,p=L.r,L.p;N,A,B='border','salt','vigil'
# the strip on the 1536x1024 design, left line and right line from top to bottom; its first part passes above the cathedral
STRIP=[[(520,-5),(790,-5),(812,120),(560,120)],[(470,440),(505,520),(472,600),(500,680),(462,770),(486,860),(448,950),(470,1030),(640,1030),(655,940),(668,850),(640,760),(672,690),(690,600),(668,520),(712,440)]]
RIGHT=[(700,-5),(1541,-5),(1541,1030),(600,1030),(640,850),(600,700),(640,560),(600,430),(700,300)] # everything that belongs to the right land
def poly(Ps,t):M=np.zeros((round(r.H*t),round(r.W*t)),np.uint8);k=M.shape[1]/1536;[cv2.fillPoly(M,[np.round(np.array(q)*k).astype(int)],255) for q in Ps];return M
fixed=L.known # cathedral and town
def known(t):
    f=f'{L.W}/{N}/strip.png' # where the drawing was cut, once `use` has found it
    M=255-(cv2.resize(cv2.imread(f,0),(round(r.W*t),round(r.H*t)),interpolation=cv2.INTER_LINEAR)>127).astype(np.uint8)*255 if os.path.exists(f) else 255-poly(STRIP,t);M[fixed(t)>0]=255;return M
def both(f,t):
    a,b=[cv2.imread(f'{L.W}/{n}/{f}.png') for n in(A,B)];S=(round(r.W*t),round(r.H*t));g=lambda i:i if i.shape[1]==S[0] else cv2.resize(i,S,interpolation=cv2.INTER_AREA);a,b=g(a),g(b);R=poly([RIGHT],t)>0;o=a.copy();o[R]=b[R];return o
D=f'{L.W}/{N}'
BORDER='''Use your built-in image generation tool to EDIT the attached image. Do not write code or draw with scripts. Make exactly one image, landscape 1536x1024.
It is part of the map of a dark action game, seen by a FIXED isometric camera looking down at 45 degrees: no horizon, no perspective, near and far things have the same size. A person is only 13 pixels tall here. Two finished lands lie side by side: on the left a salt marsh with basins and mud dykes, on the right a land of blood-red grass where dead giants in armour are sawn up. Between them runs a flat grey strip from top to bottom (and a small grey piece above the cathedral).
Paint ONLY the grey strip, so that one land becomes the other the way it happens in nature, not along a line:
- From the left the brown mud of the dykes runs out into the strip in broad flat tongues, the last basins are small, dry and white, and stop.
- From the right the red grass comes to meet them; the salt kills it: first it stands thin, then only in single dull red-brown tufts, then the ground is bare brown-grey mud with a thin pale salt bloom in soft flat patches.
- Basins, channels and dykes that are cut off at the strip end there in a natural way: a channel seeps away, a dyke flattens out into the ground. The pale sledge tracks that are cut off at the right run on through the strip to the dykes on the left: iron goes out, salt comes in.
- The strip is open ground, everything in it can be walked on. No wall, no fence, no row of posts, no stones, no new buildings.
Everything outside the grey strip stays exactly as it is, same place, same size, same colours.
{ink}
No people, no text, no border. When done, copy the resulting PNG to ./painted.png and print its pixel size.
'''
def ink(v):
    from lands import INK
    d=f'{D}_{v}';os.makedirs(d,exist_ok=True);t=1536/r.W;g=both('two',t);k=known(t);T=cv2.resize(r.base(1),(1536,1024),interpolation=cv2.INTER_AREA);g[fixed(t)>0]=T[fixed(t)>0];g[k==0]=(84,84,84);cv2.imwrite(d+'/guide.png',g);print(v,p.codex(d,BORDER.replace('{ink}',INK),['guide.png'],tries=3),flush=True)
def seam(cost,lo,hi): # cheapest way from top to bottom between the columns lo[y] and hi[y]
    h,w=cost.shape;E=np.full((h,w),1e9);B=np.zeros((h,w),int);xx=np.arange(w);E[0]=np.where((xx>=lo[0])&(xx<=hi[0]),cost[0],1e9)
    for y in range(1,h):
        P=np.stack([np.roll(E[y-1],s)+(abs(s)*.4) for s in(-2,-1,0,1,2)]);P[0,-2:]=P[1,-1]=P[3,0]=1e9;P[4,:2]=1e9;k=P.argmin(0);E[y]=np.where((xx>=lo[y])&(xx<=hi[y]),P[k,xx]+cost[y],1e9);B[y]=k-2
        if E[y].min()>=1e9:E[y]=np.where((xx>=lo[y])&(xx<=hi[y]),cost[y]+E[y-1].min(),1e9);B[y]=0
    x=int(E[-1].argmin());o=np.zeros(h,int)
    for y in range(h-1,-1,-1):o[y]=x;x=int(np.clip(x-B[y][x],0,w-1)) if y else x
    return o
def fitin(v): # the drawing, moved and toned so that it lies on its neighbours
    d=f'{D}_{v}';g=cv2.imread(d+'/guide.png');q=cv2.imread(d+'/painted.png');t=1536/r.W;k=((255-poly(STRIP,t))>0)&(fixed(t)==0);g[~k]=q[~k];G=lambda i:cv2.createCLAHE(3,(8,8)).apply(cv2.cvtColor(i,6));f=cv2.DISOpticalFlow_create(2);f.setFinestScale(1);F=f.calc(G(g),G(q),None);F[np.linalg.norm(F,axis=2)>14]=0
    kf=k.astype(np.float32);bl=lambda i,s:cv2.GaussianBlur(i,(0,0),s);F=bl(F*kf[...,None],7)/(bl(kf,7)[...,None]+1e-3)*np.clip(bl(kf,7)*3,0,1)[...,None];yy,xx=np.mgrid[0:1024,0:1536].astype(np.float32);q=cv2.remap(q,xx+F[...,0],yy+F[...,1],cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT).astype(np.float32)
    same=kf*(np.abs(bl(g.astype(np.float32),2)-bl(q,2)).max(2)<46);n=bl(same,26)[...,None];ga=(bl(g.astype(np.float32).mean(2)*same,26)[...,None]+2*n)/(bl(q.mean(2)*same,26)[...,None]+2*n+1e-3);ga=1+(np.clip(ga,.75,1.3)-1)*np.clip(n*4,0,1);return g,np.clip(q*ga,0,255),k
def use(v):
    os.makedirs(D,exist_ok=True);g,q,k=fitin(v);t=1536/r.W;g=cv2.imread(f'{D}_{v}/guide.png').astype(np.float32);df=cv2.GaussianBlur(np.abs(g-q).max(2),(0,0),1.6);S=poly(STRIP,t)>0;fx=fixed(t)>0;cost=df+np.where(S,400,0);cost[fx]=0
    lo,hi=[],[];Lx=np.zeros(1024,int);Rx=np.zeros(1024,int)
    for y in range(1024):
        xs=np.where(S[y])[0]
        if len(xs):Lx[y],Rx[y]=xs[0],xs[-1]
        else:Lx[y]=Rx[y]=-1
    ok=Lx>=0;Lx=np.interp(np.arange(1024),np.where(ok)[0],Lx[ok]).astype(int);Rx=np.interp(np.arange(1024),np.where(ok)[0],Rx[ok]).astype(int)
    a=seam(cost,np.maximum(Lx-230,2),Lx-3);b=seam(cost,Rx+3,np.minimum(Rx+230,1530));xx=np.arange(1536);M=np.zeros((1024,1536),np.uint8)
    for y in range(1024):M[y,(xx>=a[y])&(xx<=b[y])]=255
    M[fx]=0;cv2.imwrite(D+'/strip.png',M);m=cv2.GaussianBlur((M>0).astype(np.float32),(0,0),1.2)[...,None];o=g*(1-m)+q*m;o[fx]=g[fx];cv2.imwrite(D+'/one.png',np.clip(o,0,255).astype(np.uint8));print(v,'cut cost per row',round(float(np.mean([df[y,a[y]] for y in range(1024) if not fx[y,a[y]]])),1),round(float(np.mean([df[y,b[y]] for y in range(1024) if not fx[y,b[y]]])),1),'share redrawn',round(float((M>0).mean()),3))
    w=np.clip(o,0,255).astype(np.uint8).copy();e=cv2.morphologyEx(M,cv2.MORPH_GRADIENT,np.ones((3,3),np.uint8));w[e>0]=(0,255,255);cv2.imwrite(f'/home/claude/work/shots/cut_{v}.png',w)
def hook(f):
    base=r.base
    def b(t):o=both(f,t);k=fixed(t)>0;o[k]=base(t)[k];return o
    r.base=b;L.known=known
L.WHAT[N]=' (the ground where a salt marsh dies out into a land of blood-red grass)'
def two():hook('two');L.level(N,3840/r.W,f'{D}/one.png','two',L.TWO.replace('{what}',L.WHAT[N]).replace('{INK}',L.INK),L.ref('salt','ink',.5),3,3)
def three():hook('three');L.level(N,1,f'{D}/two.png','three',L.THREE.replace('{what}',L.WHAT[N]),L.ref('salt','ink_render',1.36),8,8,tone=L.fit())
def fbase(): # the finished neighbours, and in the strip its own even colours
    o=both('fine',1);c=cv2.imread(f'{D}/clean.png');s=known(1)==0;o[s]=c[s];cv2.imwrite(f'{D}/fbase.png',o)
def direct(): # the strip straight from the ink, like a whole land
    if not os.path.exists(f'{D}/night.png'):L.night(N)
    hook('fine');L.level(N,1,f'{D}/night.png','five',L.FOUR.replace('{what}',L.WHAT[N]).replace('{mat}',L.MAT[N]).replace('{f}','The first image is slightly blurred: draw it sharp. {f}'),L.W+'/ref_step.png',8,8,tone=lambda i:i)
def finish():
    import finish as F
    fbase();L.known=known;F.finish(N,'five','fbase','fine',keep=known(1));cv2.imwrite('/home/claude/work/shots/a.jpg',cv2.resize(cv2.imread(f'{D}/fine.png'),(1920,1280),interpolation=cv2.INTER_AREA),[1,92])
def clean(): # the strip is cleaned like a land, its colours held to what the two neighbours have after their own cleaning
    import clean2 as C
    hook('two');L.known=known;t=1/8;K=known(t)>0;fx=fixed(t)>0;I=both('two',t)[:K.shape[0],:K.shape[1]];Q=both('clean',t);S=poly(STRIP,t);near=(cv2.dilate(S,np.ones((160,160)))>0)&K&~fx;rules=[]
    So=(~K)&~fx
    for nm,f_,sp in(('mud',lambda b,g,r:(r>=b)&(b>85)&(r-b<48)&(b<175),21),('blue basin',lambda b,g,r:(b>=r+10)&(b>105)&(b<175)&(g>80),15),('red ground',lambda b,g,r:(r>70)&(r<112)&(g<50),26),('red grass',lambda b,g,r:(r>=118)&(g<60)&(b<70),20)):
        m0=f_(*[I[...,i].astype(int) for i in range(3)]);m,m1=m0&near,m0&So;m=m0&K&~fx if nm=='blue basin' else m
        if min(m.sum(),m1.sum())<150:print('few',nm,m.sum(),m1.sum());continue
        ci,co=np.median(I[m1],0),np.median(Q[m],0);rules.append((tuple(ci),tuple(co),sp));nm=='blue basin' and C.LIMIT.setdefault(N,{}).__setitem__(len(rules)-1,.335);print(nm,'drawn',ci.round(),'painted',co.round(),int(m.sum()),int(m1.sum()))
    C.LOCK[N]=.85
    C.HOLD[N]=(.92,rules);C.clean(N);P=cv2.imread(f'{D}/clean.png');o=both('clean',1);fx=fixed(1);s=((known(1)==0)&(fx==0)).astype(np.uint8);H,W_=s.shape
    # soft colour runs over from the neighbours on a wide ramp, ink lines change on a narrow one; everything wide is worked out small
    w=lambda i:cv2.resize(i,(W_//8,H//8),interpolation=cv2.INTER_AREA).astype(np.float32);sl=(w(s*255)>127).astype(np.uint8);d=cv2.distanceTransform(sl,cv2.DIST_L2,5)*8;al=np.clip(d/220,0,1);al=(al*al*(3-2*al))[...,None];ex=(w(fx)<3).astype(np.float32);nl=lambda i:cv2.GaussianBlur(w(i)*ex[...,None],(0,0),4)/(cv2.GaussianBlur(ex,(0,0),4)[...,None]+1e-3)
    df=nl(o)-nl(P);ok=np.clip(2-cv2.GaussianBlur(np.abs(df).max(2),(0,0),3)/14,0,1)[...,None];df=cv2.GaussianBlur((df*ok*(1-al)).astype(np.float32),(0,0),2);a=np.clip(cv2.distanceTransform(s,cv2.DIST_L2,5)/26,0,1).astype(np.float16)
    for y in range(0,H,512):
        q=P[y:y+512].astype(np.float32);h=q.shape[0];D_=cv2.remap(df,*np.meshgrid(((np.arange(W_)+.5)/8-.5).astype(np.float32),((np.arange(y,y+h)+.5)/8-.5).astype(np.float32)),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
        q=np.clip(q+D_*np.clip(q.mean(2,keepdims=True)/22,0,1),0,255);b=a[y:y+h][...,None].astype(np.float32);o[y:y+h]=(o[y:y+h]*(1-b)+q*b).astype(np.uint8)
    for x,y,ww,hh,dx,dy in((2410,3876,140,276,-150,34),): # a last sliver of a tile's edge
        m_=np.zeros((hh,ww),np.float32);m_[16:-16,18:-18]=1;m_=cv2.GaussianBlur(m_,(0,0),8)[...,None];z=o[y:y+hh,x:x+ww].astype(np.float32);z2=o[y+dy:y+dy+hh,x+dx:x+dx+ww].astype(np.float32);ok_=((z.mean(2)>14)&(z.mean(2)<60)&(z2.mean(2)>14)&(z2.mean(2)<60)).astype(np.float32);m_=m_*cv2.GaussianBlur(cv2.erode(ok_,np.ones((5,5))),(0,0),3)[...,None];o[y:y+hh,x:x+ww]=(z*(1-m_)+z2*m_).astype(np.uint8)
    del P;cv2.imwrite(f'{D}/clean.png',o);cv2.imwrite('/home/claude/work/shots/a.jpg',cv2.resize(o,(1920,1280),interpolation=cv2.INTER_AREA),[1,92])
A_=A
if __name__=='__main__':
    a=sys.argv[1:]
    if a[0]=='ink':
        from concurrent.futures import ThreadPoolExecutor
        with ThreadPoolExecutor(3) as e:list(e.map(ink,(1,2,3)))
    elif a[0]=='use':use(a[1])
    else:globals()[a[0]]()
