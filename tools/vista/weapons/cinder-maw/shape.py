# Cinder Maw, modelled in code after design/approved/weapon-cinder-maw.png.   python shape.py outfolder   ->  shape.npz (field, parts, meshes)
# Everything is written in the pixels of the approved painting: a = along the gun (muzzle to butt), v = down, w = out to the side.
# The painter saw the gun turned TURN towards him, square on otherwise: picture x = a cos + w sin, picture y = v. Only one side (w >= 0) is built, the other is its mirror.
import sys,os,numpy as np,numba as nb
from scipy.ndimage import gaussian_filter,map_coordinates
from skimage.measure import marching_cubes
OUT=sys.argv[1];os.makedirs(OUT,exist_ok=True)
from paint import surface
SIN=.43;COS=float(np.sqrt(1-SIN*SIN));H=2.5
A0,V0=40.,10.;NA,NV,NW=652,400,104   # one cell is 2.5 pixels, .8 mm
BONE,IRON,PLATE,HIDE,VEIN=0,1,2,3,4
axA=np.array([100,140,400,600,800,1000,1150,1250,1420.])/COS;axV=np.array([338,341,360,383,400,404,415,430,470.])
rA=np.array([155,170,190,215,245,250,285,330,364,372,410,470,560,665,775,890,1110,1275,1390,1450.]);rR=np.array([222,221,214,204,191,186,176,163,156,152,147,142,137,131,124,116,94,74,57,40.])
bA=np.array([100,155,175,200,240,300,380,470,700.]);bR=np.array([212,208,200,186,164,138,112,96,84.])
from scipy.interpolate import PchipInterpolator as Smooth
_r,_b=Smooth(rA,rR),Smooth(bA,bR);R=lambda a:_r(np.clip(a,rA[0],rA[-1]));V=lambda a:np.interp(a,axA,axV)
def flank(a,v,off=0.):return np.sqrt(np.maximum(0,(R(a)+off)**2-(v-V(a))**2))
def lay(u,v,off):   # the point of the barrel's near side that the painter saw at (u,v), off above the iron
 a=u/COS
 for _ in range(30):a=a*.5+.5*(u-flank(a,v,off)*SIN)/COS
 return a,float(flank(a,v,off))
@nb.njit(parallel=True,fastmath=True,cache=True)
def _seg(F,p,q,r0,r1,f0,f1,m):
 # a round cone from p to q, flattened sideways by f
 rm=max(r0,r1)+m
 i0=max(0,int((min(p[0],q[0])-rm-A0)/H));i1=min(F.shape[0],int((max(p[0],q[0])+rm-A0)/H)+2)
 j0=max(0,int((min(p[1],q[1])-rm-V0)/H));j1=min(F.shape[1],int((max(p[1],q[1])+rm-V0)/H)+2)
 k0=max(0,int((min(p[2],q[2])-rm)/H));k1=min(F.shape[2],int((max(p[2],q[2])+rm)/H)+2)
 d0,d1,d2=q[0]-p[0],q[1]-p[1],q[2]-p[2];L=d0*d0+d1*d1+d2*d2+1e-9
 for i in nb.prange(i0,i1):
  x=A0+i*H-p[0]
  for j in range(j0,j1):
   y=V0+j*H-p[1]
   for l in range(k0,k1):
    z=l*H-p[2];t=min(1.,max(0.,(x*d0+y*d1+z*d2)/L));f=f0+(f1-f0)*t;r=r0+(r1-r0)*t
    ex,ey,ez=x-d0*t,y-d1*t,(z-d2*t)/f;d=(np.sqrt(ex*ex+ey*ey+ez*ez)-r)*min(1.,.5+.5*f);o=F[i,j,l]
    F[i,j,l]=min(o,d)
@nb.njit(parallel=True,cache=True)
def _join(F,G,k):   # softly together, once for each limb, so that nothing swells
 for i in nb.prange(F.shape[0]):
  for j in range(F.shape[1]):
   for l in range(F.shape[2]):
    o,d=F[i,j,l],G[i,j,l]
    if d<59.:h=max(k-abs(o-d),0.)/k;F[i,j,l]=min(o,d)-h*h*k*.25
def curve(P,n=7):   # through all points, round
 P=np.array(P,float);Q=np.vstack([2*P[0]-P[1],P,2*P[-1]-P[-2]]);o=[]
 for i in range(1,len(Q)-2):
  for t in np.arange(n)/n:o.append(.5*(2*Q[i]+(Q[i+1]-Q[i-1])*t+(2*Q[i-1]-5*Q[i]+4*Q[i+1]-Q[i+2])*t*t+(3*Q[i]-Q[i-1]-3*Q[i+1]+Q[i+2])*t**3))
 return np.array(o+[P[-1]])
def tube(F,P,k=8.,n=7):   # P: a,v,w,r,f
 C=curve(P,n);C[:,3]=np.maximum(C[:,3],1.5)
 lo=np.maximum(0,((C[:,:3]-C[:,3:4]).min(0)-k-14-[A0,V0,0])/H).astype(int);hi=((C[:,:3]+C[:,3:4]).max(0)+k+14-[A0,V0,0])/H+2
 for p,q in zip(C[:-1],C[1:]):p[:3]-=[lo[0]*H,lo[1]*H,0];_=0
 C[-1,:3]-=[lo[0]*H,lo[1]*H,0];w=F[lo[0]:int(hi[0]),lo[1]:int(hi[1])];G=np.full(w.shape,60.,'f4')
 for p,q in zip(C[:-1],C[1:]):_seg(G,p[:3],q[:3],p[3],q[3],p[4],q[4],k+12)
 _join(w,G,k)
mid=lambda P,f=1.:[(u/COS,v,0.,r,f) for u,v,r in P]
side=lambda P,f=1.:[((u-w*SIN)/COS,v,w,r,f) for u,v,w,r in P]
def on(P,sink=.25,f=1.):
 o=[]
 for u,v,r in P:a,w=lay(u,v,r*sink);o.append((a,v,w,r,f))
 return o
@nb.njit(parallel=True,cache=True)
def poly(U,W,P):   # signed distance to an outline, on a plane of points
 o=np.empty(U.shape,np.float32);n=len(P)
 for i in nb.prange(U.shape[0]):
  for j in range(U.shape[1]):
   x,y=U[i,j],W[i,j];d=1e9;s=1
   for a in range(n):
    b=a-1;ex,ey=P[b,0]-P[a,0],P[b,1]-P[a,1];px,py=x-P[a,0],y-P[a,1];t=min(1.,max(0.,(px*ex+py*ey)/(ex*ex+ey*ey)));d=min(d,(px-ex*t)**2+(py-ey*t)**2)
    if (P[a,1]>y)!=(P[b,1]>y) and x<ex*(y-P[a,1])/ey+P[a,0]:s=-s
   o[i,j]=s*np.sqrt(d)
 return o
us=np.arange(0,1540,2.);vs=V0+np.arange(NV)*H;UU,VV=np.meshgrid(us,vs,indexing='ij')
def outline(P):return poly(UU,VV,np.array(P,float))
a_=(A0+np.arange(NA)*H).astype('f4');v_=vs.astype('f4');w_=(np.arange(NW)*H).astype('f4')
AA=a_[:,None,None];VA=v_[None,:,None];WA=w_[None,None,:]
def cast(Q,u):   # an outline of the picture, looked up at picture x = u
 i=np.clip(u/2.,0,len(us)-1.01);i0=i.astype(int);t=(i-i0).astype('f4');j=np.broadcast_to(np.arange(NV)[None,:,None],u.shape);return Q[i0,j]*(1-t)+Q[i0+1,j]*t
smax=lambda a,b,k:np.maximum(a,b)+np.maximum(k-np.abs(a-b),0)**2/(4*k)
new=lambda:np.full((NA,NV,NW),60.,'f4')

seen=np.broadcast_to(AA*COS+WA*SIN,(NA,NV,NW)).astype('f4')
def relief(F,kind,by=1.):   # the small relief of a material, cut into a smooth shape where its surface runs
 k=np.argwhere(np.abs(F)<13);k=k[((k>0)&(k<np.array(F.shape)-1)).all(1)|(k[:,2]==0)&(k[:,0]>0)&(k[:,0]<NA-1)&(k[:,1]>0)&(k[:,1]<NV-1)];i,j,l=k.T
 n=np.stack([F[i+1,j,l]-F[i-1,j,l],F[i,j+1,l]-F[i,j-1,l],np.where(l>0,F[i,j,l+1]-F[i,j,np.maximum(l-1,0)],0)],1);n/=np.linalg.norm(n,axis=1)[:,None]+1e-9
 b=surface(np.full(len(k),kind),(k*H+[A0,V0,0]).astype('f4'),n.astype('f4'),'coarse')[:,0]
 G=F.copy();G[i,j,l]-=b*(by[i,j,l] if np.ndim(by) else by);return G
# ---- iron: the bell and the barrel, hollow
rho=np.sqrt((VA-V(a_)[:,None,None].astype('f4'))**2+WA**2);Ra=R(a_)[:,None,None].astype('f4');Ba=_b(np.clip(a_,bA[0],bA[-1]))[:,None,None].astype('f4')
body=smax(smax((rho-Ra)*.9,155-AA,9),AA-1425,8);hollow=np.maximum((Ba-rho)*-1.,AA-690)
plated=np.clip((AA-366)/6,0,1);plated=np.broadcast_to(plated,(NA,NV,NW));barrel=relief(body-plated*6,2,.35+.65*plated);barrel=smax(barrel,-hollow,5)
# ---- guard, trigger, rivets
G=outline([(735,490),(790,484),(870,460),(1000,468),(1042,455),(1080,410),(1125,405),(1146,432),(1152,490),(1178,572),(1148,558),(1140,640),(1142,692),(1130,752),(1115,712),(1080,702),(1000,713),(930,705),(860,675),(808,635),(800,585),(775,545),(730,530)])
Q=outline([(862,560),(882,526),(960,526),(1062,522),(1084,550),(1097,600),(1088,650),(1060,679),(1000,690),(930,682),(885,655),(860,610)])
fl=np.sqrt(np.maximum(0,(Ra+6)**2-(VA-V(a_)[:,None,None])**2)).astype('f4');hw=np.where(VA<512,np.maximum(fl+7,30),np.interp(v_,[512,540,700,755],[30,25,22,10])[None,:,None]).astype('f4');hw=gaussian_filter(np.broadcast_to(hw,(NA,NV,1)),(2,3,0))
u2=(AA*COS+hw*SIN).astype('f4');u2=np.broadcast_to(u2,(NA,NV,1));guard=np.maximum(cast(G,u2),-cast(Q,u2));guard=relief(smax(guard,WA-hw,12)-1.2,1,.35)
trig=new();tube(trig,mid([(1030,505,24),(1040,560,20),(1022,610,13),(968,655,2)],.62));trig=relief(trig,1,.25)
riv=new()
for u,v,w in((1114,455,0),(840,525,29)):
 w=w or lay(u,v,12)[1];_seg(riv,np.array([(u-w*SIN)/COS,v,w]),np.array([(u-w*SIN)/COS,v,w+.1]),20.,20.,.8,.8,8.)
# ---- bone
B=new()
tube(B,mid([(300,120,16),(365,170,28),(420,200,28),(490,222,27),(570,222,32),(650,222,33),(720,216,38),(790,222,31),(850,232,36),(920,252,28),(985,262,28),(1050,288,24),(1120,312,21),(1180,337,18),(1230,360,14),(1262,378,6)],1.05))
for P in([(690,205,34),(696,150,26),(716,122,17),(764,101,2)],[(535,208,24),(560,180,14),(577,159,3)],[(478,206,15),(491,184,3)],[(845,220,32),(862,175,22),(880,156,13),(912,147,2)],[(972,248,24),(985,215,16),(998,203,10),(1022,198,2)],[(1088,292,20),(1105,271,12),(1141,264,2)],[(1165,327,17),(1180,309,10),(1206,304,2)],[(1225,357,13),(1246,350,8),(1271,376,2)]):tube(B,mid(P,.62),14.)
for P in([(548,235,25),(576,264,22),(596,310,20),(598,360,20),(580,420,20),(545,470,17),(505,503,13),(462,512,6)],[(680,250,30),(715,282,25),(735,330,25),(736,380,25),(716,440,22),(682,490,18),(642,520,13),(598,530,6)],[(812,258,23),(850,292,19),(866,340,20),(858,390,18),(836,435,14),(806,470,8),(783,489,2)],[(962,262,18),(976,300,17),(965,335,13),(946,360,8),(929,377,2)],[(1075,300,14),(1110,325,10),(1125,342,3)],[(1170,340,11),(1190,362,6),(1200,374,2)],[(430,215,14),(470,240,10),(498,247,3)],[(630,232,16),(640,250,10),(622,262,3)],[(770,232,16),(790,262,11),(786,274,3)],[(905,256,16),(925,280,9),(916,290,3)]):tube(B,on(P,.3),10.)
# what a vertebra has on either side, reaching down onto the iron
tube(B,side([(430,212,14,20),(492,236,24,20),(528,232,24,14),(566,244,30,24),(620,240,26,15),(668,250,32,26),(722,244,30,16),(782,246,30,22),(822,254,28,16),(866,266,32,23),(912,270,26,14),(968,276,26,21),(1018,290,22,13),(1072,308,20,18),(1116,322,17,11),(1160,342,14,14),(1205,360,10,9),(1240,376,5,6)]),12.)
W=112.   # the pair of claws over the rim
tube(B,side([(385,180,0,24),(330,142,62,20),(290,100,98,25),(262,112,W,31),(225,128,W,26)]),12.);tube(B,side([(285,88,W,24),(272,140,W-6,28)]),12.)
tube(B,side([(262,118,W,20),(232,122,W,25),(203,150,W,20),(186,190,W,13),(180,233,W,2)]),4.)
tube(B,side([(330,150,60,17),(352,180,84,17),(366,208,88,14),(362,232,90,9),(345,260,92,2)]),10.)
tube(B,mid([(146,506,2),(127,540,13),(135,572,20),(160,590,25),(185,592,24)]),5.)
tube(B,side([(172,592,0,25),(215,574,14,20),(262,548,42,20),(292,520,66,25),(302,502,78,21)])+on([(345,474,20),(372,440,17),(392,392,12),(402,345,6)],.35),10.)
for u,v,w,r in((495,217,26,11),(569,221,31,15),(722,245,38,17),(783,220,30,12),(870,252,34,11),(1018,300,24,10),(1085,318,20,9),(1135,335,17,8),(322,135,82,9)):
 p=np.array([(u-w*SIN)/COS,v,w]);i=[slice(max(0,int((c-3*r-o)/H)),int((c+3*r-o)/H)+2) for c,o in zip(p,(A0,V0,0))];d=np.sqrt((AA[i[0]]-p[0])**2+(VA[:,i[1]]-p[1])**2+(WA[:,:,i[2]]-p[2])**2)-r;B[tuple(i)]=smax(B[tuple(i)],-d,7)
B=relief(B,0,.8)
# ---- handle: a talon, wound with hide
K=new();tube(K,[(u/COS,v,0.,r,f) for u,v,r,f in((1130,440,50,1.),(1190,462,78,.92),(1250,502,97,.74),(1306,568,113,.6),(1340,650,116,.56),(1364,730,112,.57),(1372,800,102,.62),(1364,862,88,.7),(1334,912,65,.78),(1284,951,37,.85),(1212,982,3,1.))],10.,9)
butt=relief(K,0,.7)
wrap=cast(outline([(1150,592),(1205,578),(1262,533),(1308,478),(1322,425),(1420,470),(1475,600),(1505,810),(1472,800),(1442,745),(1404,728),(1372,738),(1330,795),(1290,800),(1246,856),(1225,700),(1190,642)]),seen)
hide=smax(relief(K-8,3),wrap,5)
tail=cast(outline([(1040,330),(1150,342),(1212,374),(1240,420),(1270,464),(1200,430),(1120,424),(1040,470)]),seen);tail=smax(relief(np.minimum(K,body)-9,2,.6),tail,5)
# ---- the red under the iron: grooves between the plates, and what lies in them
cut,vein=new(),new()
for P in([(408,254,4),(450,276,8),(500,301,9),(540,326,9),(582,350,6)],[(616,326,7),(655,317,9),(705,317,6)],[(415,416,5),(465,403,8),(520,387,5)],[(775,343,6),(812,353,8),(848,365,5)],[(955,413,5),(1000,396,8),(1030,374,9),(1048,356,5)]):
 q=[(u,v,r) for u,v,r in P];tube(cut,[(a,v,w,r*1.15,1.) for (a,v,w,r,f) in on(q,1.1)],3.);tube(vein,[(a,v,w,r*1.0,1.) for (a,v,w,r,f) in on([(u,v,r) for u,v,r in q],.05)],3.)
barrel=smax(barrel,-cut,3);vein+=1.4+2.4*np.sin(AA*.17+VA*.13)*np.sin(VA*.29+WA*.17)+1.2*np.sin(AA*.43-VA*.37)

iron=np.minimum(np.minimum(guard,trig),riv);bell=np.where(AA<366,barrel,60.);parts=[np.minimum(B,butt),np.minimum(iron,bell),np.minimum(barrel,tail),hide]
F=np.minimum.reduce(parts).astype('f4');ID=np.argmin(np.stack(parts),0).astype('u1')
def mesh(F):
 v,f,_,_=marching_cubes(F,0.,spacing=(H,H,H),gradient_direction='descent');return (v+[A0,V0,0]).astype('f4'),f
v,f=mesh(F)
# loose crumbs away
from scipy.sparse import coo_matrix;from scipy.sparse.csgraph import connected_components
n,l=connected_components(coo_matrix((np.ones(len(f)*2),(np.r_[f[:,0],f[:,1]],np.r_[f[:,1],f[:,2]])),(len(v),len(v))));c=np.bincount(l);print('pieces',n,np.sort(c)[::-1][:6]);keep=c[l]>800;f=f[keep[f[:,0]]]
v2,f2=mesh(np.maximum(vein,-20))
# which material the painter's eye meets where: paint.py takes his picture apart with it. (Made without relief first: run twice after a change of shape)
from raster import raster
z,o=raster(np.stack([np.r_[v[:,0]*COS+v[:,2]*SIN,v[:,0]*COS-v[:,2]*SIN],np.r_[v[:,1],v[:,1]],np.r_[v[:,2]*COS-v[:,0]*SIN,-v[:,2]*COS-v[:,0]*SIN]],1).astype('f8'),np.eye(4)[np.tile(ID[tuple(np.clip(np.rint((v-[A0,V0,0])/H).astype(int),0,[NA-1,NV-1,NW-1]).T)],2)],np.r_[f,f+len(v)].astype('i8'),1536,1024)
from PIL import Image;Image.fromarray(np.where(z>-1e8,60*(1+o.argmax(2)),0).astype('u1')).save(OUT+'/ids.png')
print('triangles',len(f),'veins',len(f2),'edges of the volume',F[0].min(),F[-1].min(),F[:,0].min(),F[:,-1].min(),F[:,:,-1].min())
np.savez(OUT+'/shape.npz',F=F,ID=ID,v=v,f=f,v2=v2,f2=f2,rim=np.array([155.,V(155.),208.]))
