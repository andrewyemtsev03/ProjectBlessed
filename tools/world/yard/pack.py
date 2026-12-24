# pack.py [picture]: turns the geometry (and a painting made over it) into what the game loads: game/art
import sys;sys.path.insert(0,__file__.rsplit('/',1)[0]);from yard import *
from yard import A as AH,G as GH
ART=os.path.abspath(__file__).split('/tools/')[0]+'/game/art/';SQ,AP=1024,16;GX=-48;GS=4;GN=384
c=np.sqrt(.5)
def wd(u,v): # plan metres to the game's x and z
    (a,b),=turn([(u,v)]);return float((a+b)*c),float((b-a)*c)
def uv(x,z):u,v=(x-z)*c,(x+z)*c;return CX+u*KU,(v-TOPV)*KV
def data(y):
    # one may walk where the geometry says so; room = how far to the next edge
    s=.25;w=cv2.resize(y.w,None,fx=s,fy=s*KU/KV,interpolation=cv2.INTER_NEAREST);k=KU*s;d=cv2.distanceTransform(w,cv2.DIST_L2,5)/k-cv2.distanceTransform(1-w,cv2.DIST_L2,5)/k
    g=np.arange(GN)/GS+GX;X,Z=np.meshgrid(g,g);U,V=uv(X,Z);sd=cv2.remap(d.astype(np.float32),(U*s).astype(np.float32),(V*s*KU/KV).astype(np.float32),1,borderMode=cv2.BORDER_CONSTANT,borderValue=-5)
    # heights are carried a little way out over the edges, so nobody dips at a wall
    q=cv2.resize(y.g,(W//8,ROWS//8),interpolation=cv2.INTER_NEAREST);m=cv2.resize(y.w,(W//8,ROWS//8),interpolation=cv2.INTER_NEAREST)>0
    _,lab=cv2.distanceTransformWithLabels((~m).astype(np.uint8),cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL);ys,xs=np.where(m);lut=np.zeros(lab.max()+1,np.float32);lut[lab[ys,xs]]=q[ys,xs];q=lut[lab];h=cv2.remap(q,(U/8).astype(np.float32),(V/8).astype(np.float32),0,borderMode=cv2.BORDER_REPLICATE)
    n=np.round((h+4)*64).astype(int);im=np.zeros((GN,GN,3),np.uint8);im[...,2]=n>>8;im[...,1]=n&255;im[...,0]=np.clip(128+sd*24,0,255);cv2.imwrite(ART+'land.webp',im,[64,101])
    mt=cv2.remap(y.m,U.astype(np.float32),V.astype(np.float32),0)[::2,::2];kd=np.full((GN//2,GN//2),8,np.uint8);kd[mt==MAT['pool']]=2;kd[mt==MAT['lane']]=0;cv2.imwrite(ART+'kinds.webp',np.repeat((kd*20)[...,None],3,2),[64,101])
    at=lambda u,v:float(y.g[int((turn([(u,v)])[0][1]-TOPV)*KV),int(CX+turn([(u,v)])[0][0]*KU)])
    P=lambda u,v:[round(q,2) for q in wd(u,v)];P3=lambda u,v:[P(u,v)[0],round(at(u,v),2),P(u,v)[1]];face=lambda a:round(float(np.radians(a)+np.pi/4+ROT),2) # 0 = looks at the viewer, 90 to the right
    lit,dim=['lit0','lit1','lit2','lit3'],['dim0','dim1','dim2','dim3'];line=lambda a,b,k,**o:dict(p=[P(*a),P(*b)],h=3.6,len=2.75,kinds=k,sag=.03,gap=0,air=.5,**o)
    linen=[line((-23.8,5.6),(-12.6,4.6),dim+lit[:2]+dim),line((-20.6,.2),(-10.4,.9),dim+lit[1:3]+dim[:2]),line((-25.0,-4.2),(-14.2,-5.0),dim+lit[:2]+dim[1:]),line((-20.6,-10.2),(-10.0,-9.2),dim+lit[1:]),line((-25.7,-5.7),(-25.7,.5),['dim0','dim2']),line((14.6,1.9),(20.2,.2),lit[:2]+['dim1','dim3'])]
    veil=dict(p=[P(-6.6,-10.6),P(12.4,-10.6)],h=9.2,L=8.9,big=True,bare_posts=True,kinds=['veil'],sag=0,rope=1.0,**{'as':1.6355})
    L=[(u,GH+.5,-21.2,8,1.15) for u in(-9.5,-2,5.5)]+[*[(*lamp(k,h),q,i) for k,h,q,i in(('gate0',3.2,6,.9),('gate1',3.2,6,.9),('in0',3.7,6.5,.95),('in1',3.7,6.5,.95))],(-1.5,3,-12.6,9,.9),(7.5,3,-12.6,9,.9),(18.2,GH+2.4,-23.6,6,.8),(-28.8,2.6,-5.2,5,.8)]
    lights=[[*[round(q,2) for q in (P(u,v)[0],h,P(u,v)[1])],r,i] for u,h,v,r,i in L]
    F=lambda u,h,v,s,k,p,q:[P(u,v)[0],round(h,2),P(u,v)[1],s,k,round(abs(np.sin(u*7+v*3+p))%1,3),q,0];fx=[]
    for i,(x,b) in enumerate(FIRES):
        u,v=spot(x,b,GH);fx+=[F(u,GH,v,.60,3,i,1.05),F(u,GH+.4,v,2.6,0,0,.34)];u=(-9.5,-2,5.5)[i];fx+=[F(u+a,GH+2.1,-23.2+b,1.1,2,p,.5) for a,b,p in((0,0,0),(.8,.2,1.7),(-.8,-.1,3.1),(.3,-.4,4.4),(-.4,.4,5.6))]
    fx+=[F(u,h,v,1.5,0,0,.36) for u,h,v in(lamp('gate0',3.2),lamp('gate1',3.2),lamp('in0',3.7),lamp('in1',3.7))]
    zones=[['The Drying Yard','The town washes for its dead. Nobody collects.',*P(-15,14),9],['The Long Lines','If a sheet moves and there is no wind, it is not the wind.',*P(-17,-2),8],['The Kettles','Kept hot. No one remembers lighting them.',*P(-4,-19.5),10],['The Rinsing Pool','White goes in. The water keeps the rest.',*P(4,2),9],['Behind the Great Sheet','Too big for any bed in town.',*P(3,-13.6),4]]
    D=dict(grid=dict(x=GX,z=GX,s=GS),deep=4,zones=zones,hard=[],cols=[],lights=lights,fx=fx,shelf={},lab=dict(name='world',start=P3(-15,24.9),face=face(180),title=P3(-4,-3),feel=True,kinds=dict(x=GX,z=GX,s=2),kstep=20,linen=linen,veil=veil,gate=dict(a=P(-7.75,8.95),b=P(-6.75,13.85),open=P(-3,10.6)),
        foes=[[*P(-16.5,-6.4),face(20)],[*P(1.8,-20.6),face(-60)],[*P(-1.4,-13.6),face(0)],[*P(7.4,-13.8),face(0)]],hounds=[[*P(16.4,5.0),face(-90)]],wells=[[*P(-15,14),4]],views=[],
        crows=[[P(u,v)[0],h,P(u,v)[1]] for u,v,h in((-26.4,-2,2.2),(-9,-1.5,2.2),(-8.9,.4,2.2),(6,14.2,.7),(20.2,5.2,.7),(-17.8,20.4,3.8))],breaks=[[q,*P3(u,v)] for q,u,v in((0,-23,10),(0,-22.2,9.2),(1,-23.4,9),(0,-11.3,-13.6),(0,-10.4,-12.9),(1,-11.4,-12.5),(0,-29.6,-2.8),(1,-30.2,-1.6),(0,18.8,-1.6),(0,20,-1.2),(1,12.6,-20.8))]))
    json.dump(D,open(ART+'land.json','w'),separators=(',',':'),ensure_ascii=False);print('walkable',round(float((sd>0).sum())/GS**2),'m2')
def squares(y,O,T,P,pic):
    m=y.m.ravel()[O];ob=(y.w.ravel()[O]==0)&(m!=0);n=np.clip(np.round((P+4)*64),0,65535).astype(int);pl=np.zeros((H,W,3),np.uint8);pl[...,2]=n>>8;pl[...,1]=n&255;pl[...,0]=np.where(ob,np.where(T==1,110,255),0)
    os.makedirs(ART+'w',exist_ok=True)
    for f in os.listdir(ART+'w'):os.remove(ART+'w/'+f)
    N=SQ+2*AP;L=[]
    for bj in range((H//SQ+1)//2):
        for bi in range((W//SQ+1)//2):
            o=np.zeros((2*N,2*N,3),np.uint8);q=o.copy()
            for i,j in((0,0),(1,0),(0,1),(1,1)):
                a,b=(bi*2+i)*SQ,(bj*2+j)*SQ;xs=np.clip(np.arange(a-AP,a+SQ+AP),0,W-1);ys=np.clip(np.arange(b-AP,b+SQ+AP),0,H-1);ix=np.ix_(ys,xs);o[j*N:j*N+N,i*N:i*N+N]=pic[ix];q[j*N:j*N+N,i*N:i*N+N]=pl[ix];L.append(f'{bi*2+i}_{bj*2+j}')
            cv2.imwrite(f'{ART}w/{bi}_{bj}.webp',o,[64,88]);cv2.imwrite(f'{ART}w/{bi}_{bj}p.webp',q,[64,101])
    json.dump(L,open(ART+'squares.json','w'));cv2.imwrite(ART+'far.webp',cv2.resize(pic,(3072,2048),interpolation=cv2.INTER_AREA),[64,80])
def tone(p,O,y):
    # the painter lit everything alike. Stone that no fire reaches goes back to slate and moss, so that the lamps and the lit linen are what one sees
    f=p.astype(np.float32);b,g,r=f[...,0],f[...,1],f[...,2];L=.114*b+.587*g+.299*r;warm=r-b;fire=np.clip((warm-62)/46,0,1)*np.clip((L-70)/50,0,1);k=cv2.resize(p,(W//8,H//8),interpolation=cv2.INTER_AREA).astype(np.float32);near=np.clip((cv2.GaussianBlur(np.clip(k[...,2]-k[...,0]-70,0,200),(0,0),9)-3)/22,0,1);near=cv2.resize(near,(W,H),interpolation=cv2.INTER_CUBIC)
    a=(1-np.maximum(fire,near*.75))[...,None];cold=np.stack([L*.98+b*.10,L*.90+g*.10,L*.66+r*.22],-1)*.92;return np.clip(f*(1-a*.72)+cold*a*.72,0,255).astype(np.uint8)
if __name__=='__main__':
    y=build(True);O,T,P=render(y);pic=tone(cv2.imread(sys.argv[1]),O,y) if len(sys.argv)>1 else np.clip(grey(y,O,T,P)*.62,0,255).astype(np.uint8);squares(y,O,T,P,pic);tidy(y,O);data(y)
