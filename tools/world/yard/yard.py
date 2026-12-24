# yard.py: the Drying Yard as geometry. Everything the game needs to know about the place comes from here: heights, what one can walk on,
# what hides whom. The painting is made over the picture this draws, so what is painted is what is there.
# U runs to the right of the screen, V towards the viewer, both in metres; h is up. World: x=(U+V)/sqrt2, z=(V-U)/sqrt2
import cv2,numpy as np,ctypes,json,os,sys
W,H=6144,4096;KU,KV,KH=66.065,45.51,47.87;CX,CY=3612.,2300.;TOPV=-46.;ROWS=5000 # sheet; pixels per metre; the sheet pixel of U=V=h=0; the first row's V
OUT='/home/claude/work/yard/'
ROT=np.radians(16.);CR,SR=np.cos(ROT),np.sin(ROT) # the whole place stands at an angle to the viewer, so that every house shows two sides
def turn(P):P=np.float32(P);return np.stack([P[:,0]*CR+P[:,1]*SR,-P[:,0]*SR+P[:,1]*CR],1)
X0,Y0=CX-969.9,CY-499.8
MAT=dict(river=0,court=1,lane=2,gallery=3,pool=4,stair=5,wall=6,wood=7,vat=8,roof=9,bank=10,house=11,fire=12,cloth=13,ledge=14)
class Yard:
    def __init__(s):
        s.h=np.full((ROWS,W),-1.6,np.float32);s.m=np.zeros((ROWS,W),np.uint8);s.w=np.zeros((ROWS,W),np.uint8);s.g=np.full((ROWS,W),-1.6,np.float32) # height, material, may one walk, height one walks at
    def px(s,P):P=turn(P);return np.stack([CX+P[:,0]*KU,(P[:,1]-TOPV)*KV],1)
    def mask(s,P):
        q=np.round(s.px(P)*16).astype(np.int32);m=np.zeros((ROWS,W),np.uint8);cv2.fillPoly(m,[q],1,cv2.LINE_8,4);return m>0
    def floor(s,P,h,mat):
        k=s.mask(P);s.h[k]=h;s.g[k]=h;s.m[k]=MAT[mat];s.w[k]=1
    def block(s,P,h,mat,keep=False): # something that stands there up to height h
        k=s.mask(P);s.h[k]=np.maximum(s.h[k],h) if keep else h;s.m[k]=MAT[mat];s.w[k]=0
    def wall(s,P,t,h,mat='wall'):
        for a,b in zip(P[:-1],P[1:]):
            a,b=np.float32(a),np.float32(b);d=(b-a)/np.hypot(*(b-a));n=np.array([-d[1],d[0]])*t/2;e=d*t/2;s.block([a-e+n,b+e+n,b+e-n,a-e-n],h,mat)
    def disc(s,u,v,r,h,mat,ry=None):s.block(ell(u,v,r,ry or r),h,mat)
    def stairs(s,P,a,b,n,mat='stair'): # quad P: first two corners at height a, last two at height b
        P=np.float32(P)
        for i in range(n):
            t0,t1=i/n,(i+1)/n;q=[P[0]+(P[3]-P[0])*t0,P[1]+(P[2]-P[1])*t0,P[1]+(P[2]-P[1])*t1,P[0]+(P[3]-P[0])*t1];k=s.mask(q);s.h[k]=a+(b-a)*(i+(1 if b>a else 0))/n;s.g[k]=a+(b-a)*(i+.5)/n;s.m[k]=MAT[mat];s.w[k]=1
    def roof(s,u0,u1,v0,v1,h,r,mat='roof'): # ridge runs along U
        k=s.mask([(u0,v0),(u1,v0),(u1,v1),(u0,v1)]);V_=(np.arange(ROWS)[:,None]/KV+TOPV);U_=((np.arange(W)-CX)/KU)[None];vv=U_*SR+V_*CR;f=1-np.abs((vv-(v0+v1)/2)/((v1-v0)/2));z=h+r*f;s.h[k]=z[k];s.m[k]=MAT[mat];s.w[k]=0
def ell(u,v,a,b,n=72,t0=0,t1=2*np.pi):return [(u+a*np.cos(t),v+b*np.sin(t)) for t in np.linspace(t0,t1,n)]
A,G=1.2,3.4 # heights: the yard and the gallery; the bank of the pool is 0, its water a little lower
PU,PV=4.,.4;PC=(PU,PV,11.6,8.6)
def spot(x,y,h): # the plan place that is seen at sheet pixel x,y when it stands h high
    U,V=(x-CX)/KU,(y+h*KH-CY)/KV;return (U*CR-V*SR,U*SR+V*CR)
# The painter keeps to the model, but not everywhere. What he drew bigger or beside its place is traced from the finished picture (picture/full.webp),
# in sheet pixels. build(True) is the yard AS PAINTED, which is what the game must use; build() is the grey model that was handed to him.
# After a new painting: draw both over each other (check.py) and trace again.
POST=dict(gate0=(3263,2637,2579),gate1=(3503,2824,2753),in0=(2810,3242,3153),in1=(3205,3171,3097)) # lamp posts: x, y of the middle of the top, y of the flame
FIRES=[(2618,1319),(3095,1226),(3574,1135)] # the middle of the lower edge of each fire hole
def lamp(k,h):x,t,f=POST[k];u,v=spot(x,t,h);return u,h+(t-f)/KH,v
def build(painted=False):
    y=Yard();f=y.floor;tr=lambda P,h,m='wall':y.block([spot(a,b,h) for a,b in P],h,m)
    # the yard: an arrival court in front, and the hanging lanes going up from it
    f([(-24.5,8),(-7,8),(-6.6,14),(-9,20),(-21,20),(-25,15.5)],A,'court')
    f([(-26,-17),(-9.,-17),(-9.,-13),(-8.4,-6),(-9.4,2),(-7,8.2),(-24.8,8.2),(-26,2)],A,'lane')
    f([(-31,-6),(-25.5,-6),(-25.5,.8),(-31,.8)],A,'lane') # the nook behind the torn sheet
    # the gallery above, where the kettles boil
    f([(-23,-24.6),(21.6,-24.6),(21.6,-16),(13,-16),(12,-17),(-9,-17),(-23,-17)],G,'gallery')
    y.stairs([(-21.6,-12.6),(-13.6,-12.6),(-13.6,-17.4),(-21.6,-17.4)],A,G,11)
    # the pool below, in the middle of everything, and the hollow behind the great sheet
    f([(-8.6,-16.8),(14,-16.8),(14,-9),(-8.6,-9)],0,'bank');f([(-8.6,-10),(-8.2,-6),(-9.2,2),(-6.8,8),(-2.8,12.6),(3,14),(10,13.4),(17.5,9),(21,3),(21.6,-8.6),(13,-9)],0,'bank')
    P=ell(*PC);f(P,-.28,'pool')
    y.stairs([(14.2,-8.6),(21.2,-8.6),(21.2,-16.2),(14.2,-16.2)],0,G,16)
    # the way back: short steps from the pool up to the court, shut by a gate until you come from below
    y.stairs([(-2.9,12.7),(-5.3,8.0),(-8.9,9.2),(-7.0,13.8)],0,A,6)
    # walls. Whatever stands in front is low, whatever stands behind is high
    w=y.wall
    w([(-26.4,-13),(-26.4,-6.3)],.8,4.6);w([(-31.4,-6.4),(-26.4,-6.4)],.8,4.6);w([(-31.4,-6.4),(-31.4,1.2)],.8,3.6);w([(-31.4,1.2),(-26.4,1.2)],.8,2.1);w([(-26.4,1.2),(-25.2,8)],.8,2.9);w([(-25.2,8),(-25.6,15.6)],.8,2.4)
    w([(-25.6,15.6),(-21.4,20.4),(-18.7 if painted else -17.8,20.4)],.8,2.0);w([(-12.2,20.4),(-8.8,20.4),(-6.3,14.2)],.8,2.0)
    w([(-8.8,-17),(-8.8,-13),(-8.1,-6),(-9.1,2),(-7.2,7.6)],.7,2.1) # the parapet between the lanes and the pool: you see over it from the start
    w([(-22.6,-12.6),(-22.6,-24.6)],1.8,6.4);w([(-13.2,-17.2),(12,-17.2),(13.4,-16.2)],.55,G+.75)
    w([(13.8,-16.2),(13.8,-8.9)],.6,1.6);w([(21.7,-24.6),(21.7,-9)],.7,G+.9)
    w([(21.9,-9),(21.3,3),(17.8,9.4),(10.2,13.9),(3,14.5),(-2.6,13.2)],.65,.6)
    g0,g1=((-8.0,8.4),(-6.5,14.4)) if not painted else (lamp('gate0',3.2)[::2],lamp('gate1',3.2)[::2]);i0,i1=((-17.8,20.45),(-12.2,20.45)) if not painted else (lamp('in0',3.7)[::2],lamp('in1',3.7)[::2])
    for u,v in(g0,g1):y.block([(u-.55,v-.55),(u+.55,v-.55),(u+.55,v+.55),(u-.55,v+.55)],3.2,'wall') # posts of the gate at the short steps
    for u,v in(i0,i1):y.block([(u-.65,v-.65),(u+.65,v-.65),(u+.65,v+.65),(u-.65,v+.65)],3.7,'wall') # and of the entrance
    for u,v,h in((*g0,3.2),(*g1,3.2),(*i0,3.7),(*i1,3.7)):w_=.42 if painted else .27;y.block([(u-w_,v-w_),(u+w_,v-w_),(u+w_,v+w_),(u-w_,v+w_)],h+(1.9 if painted else 1.25),'wall') # the lanterns on them
    f([(-17.2,23.6),(-12.8,23.6),(-12.4,27),(-17.6,27)],.2,'court');y.stairs([(-17.2,23.7),(-12.8,23.7),(-12.8,20.0),(-17.2,20.0)],.2,A,5);w([(-18.,27),(-17.6,21.4)],.6,1.2);w([(-12.,27),(-12.4,21.4)],.6,1.2);w([(-18,27.2),(-12,27.2)],.7,1.1)
    # the wash house behind the gallery, the drying tower that one sees from everywhere, and a lower wing on the left
    y.block([(-24,-30),(22,-30),(22,-24.8),(-24,-24.8)],8.2,'house');y.roof(-24.6,22.6,-33,-24.4,8.2,3.4)
    y.block([(13.4,-30.6),(21.4,-30.6),(21.4,-24.),(13.4,-24.)],14.5,'house');y.roof(12.8,22,-31.4,-23.4,14.5,3.2)
    y.block([(-23.4,-13.4),(-31.6,-13.4),(-31.6,-26),(-23.4,-26)],5.2,'house');y.roof(-32.2,-22.8,-26,-12.9,5.2,2.8)
    for u in(-16,-3.5):y.block([(u-1,-30.),(u+1,-30.),(u+1,-28.4),(u-1,-28.4)],14.,'wall')
    # the kettles: three big coppers on brick hearths along the back wall
    for u in(-9.5,-2.,5.5):
        y.block([(u-2.2,-24.7),(u+2.2,-24.7),(u+2.2,-21.6),(u-2.2,-21.6)],G+.7,'wall');y.disc(u,-23.2,1.95 if painted else 1.8,G+(2.1 if painted else 1.85),'vat',1.42 if painted else 1.3);y.block([(u-.6,-21.7),(u+.6,-21.7),(u+.6,-21.4),(u-.6,-21.4)],G+.45,'fire')
    for u,x,b in((-6.6,3000,1968),(12.4,4205,1738)):y.disc(*((u,-10.6) if not painted else spot(x,b,0)),.52 if painted else .42,8.7 if painted else 7.4,'wood') # masts of the great sheet
    # things that make corners to fight around, never a maze
    y.disc(PU,PV+.4,1.5,.55,'wall',1.1);y.disc(PU,PV+.4,.55,3.2,'wall',.45) # the drain stone in the middle of the pool
    for u,v in((-3.6,4.4),(11,4.2)):y.block([(u-1.5,v-.55),(u+1.5,v-.55),(u+1.5,v+.55),(u-1.5,v+.55)],.55,'wall') # beating stones
    y.block([(17.8,-4.6),(20.6,-4.6),(20.6,-2.9),(17.8,-2.9)],1.1,'wood');y.block([(14.6,8),(17,6.6),(17.8,7.8),(15.4,9.3)],.9,'wood') # a table, a cart
    
    if painted:y.disc(*spot(2449,2984,A+1.1),1.27,A+1.1,'wood',1.15);tr([(2484,3147),(2642,3224),(2611,3268),(2439,3189)],A+.7,'wood')
    else:y.disc(-21.8,12.2,1.1,A+1.0,'wood',1.1);y.block([(-22.8,16.4),(-21,18.2),(-20.2,17.4),(-22,15.6)],A+.7,'wood')
    # tub and bench in the court
    y.block([(-30.6,-5.6),(-28,-5.6),(-28,-4.4),(-30.6,-4.4)],A+.8,'wood');y.block([(9.8,-24.4),(12.8,-24.4),(12.8,-22.8),(9.8,-22.8)],G+1.2,'wood')
    if painted:
        tr([(2405,1479),(2563,1449),(2950,1374),(3158,1330),(3400,1286),(3620,1248),(3720,1233),(3830,1210),(3950,1192),(4070,1171),(4198,1202),(4203,1245),(4172,1238),(4063,1210),(3620,1292),(2446,1529),(2432,1515)],G+.75) # the ledge of the gallery is far thicker towards the stairs
        tr([(2466,1655),(2721,1608),(2750,1690),(2500,1758)],A);tr([(2800,1650),(3005,1610),(4089,1405),(4185,1428),(4172,1513),(4079,1489),(3826,1532),(3500,1574),(3289,1616),(3037,1665),(2870,1705)],0) # and its wall comes down further out
        tr([(3568,2866),(3655,2850),(3658,2880),(3572,2900)],.6) # a low wall beside the steps
    return y
def tidy(y,O):
    # what a person would never do is not allowed either. One: step over the open side of a stair, or off anything higher than a knee.
    k=np.ones((13,19),np.uint8);far=np.float32(9);a=np.where(y.w>0,y.g,-far);b=np.where(y.w>0,y.g,far);jump=(cv2.dilate(a,k)-cv2.erode(b,k)>.45)&(y.w>0);y.w[jump]=0
    # Two: stand so close behind a low wall that it covers the feet. From above that reads as standing ON the wall. Behind tall things he may go, there he shows as an outline
    r,c=np.where(y.w>0);h=y.g[r,c];py=np.round(r+CY+TOPV*KV-h*KH).astype(int);ok=(py>=0)&(py<H-1);r,c,h,py=r[ok],c[ok],h[ok],py[ok];ob=(y.w.ravel()[O]==0)&(y.m.ravel()[O]!=0)&(~jump.ravel()[O]);top=np.where(ob,y.h.ravel()[O],-9).astype(np.float32)
    e=np.zeros((27,9),np.uint8);e[13:,:]=1;top=cv2.dilate(top,e);t=top[py,c];q=(t>h+.15)&(t<h+1.5);y.w[r[q],c[q]]=0
COL={0:(38,30,22),1:(92,96,98),2:(84,90,92),3:(100,106,112),4:(92,66,34),5:(122,126,128),6:(116,120,124),7:(58,88,122),8:(66,110,176),9:(72,58,58),10:(104,108,108),11:(86,86,96),12:(40,150,255),13:(200,200,200),14:(100,100,100)}
def render(y):
    L=ctypes.CDLL('/tmp/scan.so');O=np.full((H,W),0,np.int32);T=np.zeros((H,W),np.uint8);P=np.full((H,W),-1.6,np.float32);h=np.ascontiguousarray(y.h);f=ctypes.POINTER(ctypes.c_float)
    L.scan(h.ctypes.data_as(f),W,ROWS,H,int(round(CY+TOPV*KV)),ctypes.c_float(KH),ctypes.c_float(-1.6),O.ctypes.data_as(ctypes.POINTER(ctypes.c_int)),T.ctypes.data_as(ctypes.POINTER(ctypes.c_ubyte)),P.ctypes.data_as(f));return O,T,P
def grey(y,O,T,P):
    m=y.m.ravel()[O];c=np.zeros((256,3),np.float32)
    for k,v in COL.items():c[k]=v
    im=c[m];hb=cv2.resize(cv2.GaussianBlur(cv2.resize(y.h,None,fx=.1,fy=.1,interpolation=cv2.INTER_AREA),(0,0),7),(W,ROWS));ao=np.clip(1-np.clip(hb-y.h,0,4)*.16,.45,1);im*=(ao.ravel()[O])[...,None]
    gu=cv2.blur(y.h,(9,1));gu=np.roll(gu,-6,1)-np.roll(gu,6,1);side=np.where(T==1,np.where(gu.ravel()[O]>.3,.42,np.where(gu.ravel()[O]<-.3,.62,.52)),1.).astype(np.float32);im*=side[...,None];return np.clip(im,0,255).astype(np.uint8)
def pos(u,v,h=0):
    (u,v),=turn([(u,v)]);return CX+u*KU,CY+v*KV-h*KH
if __name__=='__main__':
    os.makedirs(OUT,exist_ok=True);y=build('painted' in sys.argv);O,T,P=render(y);np.savez(OUT+'geo.npz',h=y.h,m=y.m,w=y.w,g=y.g,O=O,T=T,P=P);g=grey(y,O,T,P);cv2.imwrite(OUT+'grey.png',g);cv2.imwrite(OUT+'grey_s.jpg',cv2.resize(g,(1536,1024),interpolation=cv2.INTER_AREA),[1,92])
