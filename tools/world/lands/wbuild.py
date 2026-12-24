# the eight lands for the game: where one walks, how high the ground is, what hides what, and the picture cut into squares
import sys,os,json;sys.path.insert(0,'/home/claude/work/lab/two');from tiles import *
import reading,choir,pack as K
OUT='/home/claude/work/bench/world';reading.OX,reading.OY=-11008,-8000;S=3;MW,MH=PW*2,PH*2;GX=GZ=-326;N=1304 # ground grid: two cells to the metre, a square that holds the whole sheet
F=reading.Frame((0,0),S,(MH,MW));Pp=lambda *L:[np.round(np.array(q,float)*2).astype(int) for q in L] # plan pixels -> map pixels
fillm=lambda M,q,v:cv2.fillPoly(M,Pp(q),v)
L1,L2,L3,LS=4.1,8.6,13.2,4.6
ASH=[(120,260),(150,180),(260,150),(400,120),(580,90),(740,60),(1520,40),(1560,20),(1560,760),(1450,790),(1400,862),(1370,878),(1300,903),(1200,920),(1100,886),(1000,874),(900,888),(800,935),(700,930),(620,905),(580,878),(500,874),(400,884),(300,890),(200,850),(120,815),(20,812),(20,660),(50,500),(120,400)]
TOPQ=[(1540,60),(2610,60),(2610,185),(1540,195)]
SHR=[(1180,1730),(1500,1688),(2560,1700),(2640,1660),(3640,1690),(4075,1695),(4090,1770),(4030,1815),(4060,1850),(4028,1905),(4010,1935),(3955,1985),(3925,2010),(3922,2045),(3962,2108),(3850,2200),(3800,2270),(3875,2280),(3880,2340),(3795,2395),(3930,2430),(3950,2465),(3860,2488),(3700,2533),(3500,2563),(3440,2588),(3300,2623),(3190,2618),(3060,2648),(2950,2688),(2830,2688),(2710,2668),(2650,2662),(2560,2725),(2540,2640),(1540,2640),(1540,2300),(1400,1900)]
STAR=[(2595,1080),(2660,1062),(2740,1070),(2790,1110),(2785,1155),(2730,1180),(2680,1165)]
BOATS=[[(165,825),(290,815),(295,890),(170,895)],[(630,880),(740,880),(740,950),(630,955)],[(1090,865),(1200,860),(1200,930),(1095,930)],[(475,1795),(555,1800),(560,1850),(480,1850)],[(590,1800),(700,1800),(735,1852),(600,1852)]]
SHUT=[[(2565,235),(2660,235),(2690,560),(2650,640),(2600,640),(2560,420)]] # the ragged stone edge at the right of the terraces
# floors that were taken for things: the brass wheel, the wooden walks between the western pans, the grass bank by the cathedral
WHEEL=[(2428+100*np.cos(a),1720+64*np.sin(a)) for a in np.arange(0,6.28,.1)];DYKE=[(2596,2236),(2768,2236),(2768,2731),(2540,2731),(2560,2500)];BANK=[(1180,1808),(1200,1783),(1220,1748),(1235,1734),(1380,1726),(1480,1722),(1480,1745),(1380,1757),(1352,1770),(1283,1788),(1230,1802),(1190,1806)]
from fix import QUAY;_q=[tuple(q) for q in QUAY if q[1]<1023];QIN=_q+[(1480,1015),(1380,1000),(1366,890)];QOUT=_q+[(1600,1023),(1600,815),(1366,815)] # the harbour in the north west: water inside of the kerb, ground outside
PIER=[[(1312,1052),(1330,1049),(1431,1087),(1412,1101),(1298,1063)],[(1452,1068),(1515,1029),(1544,1029),(1538,1044),(1490,1082)]] # the pier and the barge at the West Gate
COFF=[[(3476,280),(3870,280),(3870,305),(3790,446),(3470,446)],[(3426,418),(3474,418),(3474,526),(3424,526)]] # coffins lie, they do not stand
# ways up: a ribbon through points (plan x, plan y, height, half width in metres)
RAMPS=[[(1727,700,0,2.9),(1778,640,L1,2.9)],[(2552,733,0,2.6),(2478,630,L1,2.6)],[(2476,484,L1,2.6),(2426,406,L2,2.6)],[(1765,240,L2,3.),(1722,177,L3,3.)],[(2476,252,L2,2.1),(2402,192,L3,2.1)],[(3537,696,0,2.8),(3612,572,LS,2.8)]]
WALLS=[205,425,655]
def levels(): # how high the ground is, for every pixel of the map (plan size, then doubled)
    v,u=np.mgrid[0:PH,0:PW].astype(np.float32);hill=np.interp(v,[0,110,310,540,700],[15,L3,L2,L1,0]).astype(np.float32)*np.interp(u,[800,1400,2680,3300],[0,1,1,0]).astype(np.float32);ter=np.select([v<WALLS[0],v<WALLS[1],v<WALLS[2]],[L3,L2,L1],0.).astype(np.float32);w=np.interp(u,[1480,1600,2560,2680],[0,1,1,0]).astype(np.float32)*(v<WALLS[2]);L=hill*(1-w)+ter*w
    e=((u-3783)/196)**2+((v-532)/91)**2;L[e<1.]=LS;return cv2.resize(L.astype(np.float32),(MW,MH),interpolation=cv2.INTER_NEAREST)
def maps():
    W=cv2.imread(D+'/wwalk.png');b,g,r_=[W[...,i]>128 for i in range(3)];RED=r_.astype(np.uint8);GRN=g.astype(np.uint8);BLU=b.astype(np.uint8);del W
    m=np.zeros((MH,MW),np.uint8)
    for q in(ASH,TOPQ,SHR):fillm(m,q,1)
    GRN[(m>0)&(BLU>0)]=1;m[:]=0
    for q in BOATS+[STAR]:fillm(m,q,1)
    RED[m>0]=0;GRN[m>0]=1;m[:]=0
    for q in SHUT:fillm(m,q,1)
    GRN[m>0]=0;m[:]=0
    for q in(WHEEL,BANK,QOUT,*PIER):fillm(m,q,1)
    RED[m>0]=0;GRN[m>0]=1;m[:]=0;fillm(m,QIN,1);RED[m>0]=0;GRN[m>0]=0;m[:]=0;fillm(m,DYKE,1);d=(m>0)&(RED>0);GRN[d]=1;RED[d]=0
    # planks and boats that nearly touch are one floor
    m[:]=0;fillm(m,[(0,880),(1700,880),(1700,1760),(0,1860)],1);c=cv2.morphologyEx(GRN,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(11,8)));GRN=np.where((m>0)&(RED==0),c,GRN).astype(np.uint8)
    n,l,st,_=cv2.connectedComponentsWithStats(RED);small=np.isin(l,[i for i in range(1,n) if st[i,4]<45]);RED[small]=0;GRN[small]=1;return RED,cv2.medianBlur(GRN,3)&(1-RED)
def footprint(): # what the town and the cathedral cover, on the map
    T=np.zeros((WH//2,WW//2),np.uint8);t=tmask.mask(3.);x0,y0,_,_=tmask.R0;T[y0//2:y0//2+t.shape[0],x0//2:x0//2+t.shape[1]]=t;T=cv2.resize(T,(MW,MH),interpolation=cv2.INTER_NEAREST);C=np.zeros((MH,MW),np.uint8);cv2.fillPoly(C,[np.round(CP/S).astype(int)],1);return T,C
look=lambda M,u,v,d=0:np.where((u>=0)&(u<MW-1)&(v>=0)&(v<MH-1),M[np.clip(np.round(v),0,MH-1).astype(int),np.clip(np.round(u),0,MW-1).astype(int)],d)
def scan(Lv,x,z,top=15.2,st=.12): # come down along the line of sight until the ground is met
    H=np.zeros(x.shape,np.float32);u,v=F.px(x,z,0);near=(v<1500)&(v>-1400)&(u>1500)&(u<8192);X,Z=x[near],z[near];h_=np.zeros(X.shape,np.float32);done=np.zeros(X.shape,bool)
    for h in np.arange(top,-st,-st):
        i=np.where(~done)[0];u,v=F.px(X[i],Z[i],h);l=look(Lv,u,v,0.);hit=(l>=h-.01);h_[i[hit]]=np.minimum(l[hit],h+st);done[i[hit]]=True
    H[near]=h_;return H
def data():
    RED,GRN=maps();Lv=levels();T,C=footprint();ribs=[]
    for R in RAMPS:
        P=[F.world(a*2,b*2,h)+(h,wd) for a,b,h,wd in R];ribs.append(P)
        for (x0,z0,h0,w0),(x1,z1,h1,w1) in zip(P,P[1:]):
            l=np.hypot(x1-x0,z1-z0);nx,nz=-(z1-z0)/l,(x1-x0)/l
            for i in range(int(l*3)):
                a,b=i/int(l*3),(i+1.3)/int(l*3);q=[F.px(x0+(x1-x0)*s+nx*w0*sg,z0+(z1-z0)*s+nz*w0*sg,h0+(h1-h0)*min(s,1)) for s,sg in((a,1),(b,1),(b,-1),(a,-1))];q=np.round(np.array(q)).astype(int);cv2.fillPoly(Lv,[q],float(h0+(h1-h0)*(a+b)/2));cv2.fillPoly(RED,[q],0);cv2.fillPoly(GRN,[q],1)
    z,x=np.mgrid[0:N,0:N]/2.;x=x+GX;z=z+GZ;HW=scan(Lv,x,z)
    n2=N*2;FR=np.zeros((n2,n2),np.uint8);HF=np.zeros((n2,n2),np.float32)
    for a in range(0,n2,652): # in strips
        z,x=np.mgrid[a:min(n2,a+652),0:n2]/4.;x=x+GX;z=z+GZ;h=scan(Lv,x,z);u,v=F.px(x,z,h);HF[a:a+652]=h;FR[a:a+652]=(look(GRN,u,v)>0)&(u>66)&(v>40)&(u<MW-66)&(v<MH-50)
    k3=np.ones((3,3),np.uint8);step=(cv2.dilate(HF,k3)-cv2.erode(HF,k3))>.75;FR[cv2.dilate(step.astype(np.uint8),k3)>0]=0
    # the ways up are open whatever the edges say
    z,x=np.mgrid[0:n2,0:n2]/4.;x=(x+GX).astype(np.float32);z=(z+GZ).astype(np.float32)
    for P in ribs:
        for (x0,z0,h0,w0),(x1,z1,h1,w1) in zip(P,P[1:]):
            i0,i1=[int(np.clip((q-GX)*4,0,n2)) for q in(min(x0,x1)-6,max(x0,x1)+6)];j0,j1=[int(np.clip((q-GZ)*4,0,n2)) for q in(min(z0,z1)-6,max(z0,z1)+6)];X,Z=x[j0:j1,i0:i1],z[j0:j1,i0:i1];l2=(x1-x0)**2+(z1-z0)**2;s=((X-x0)*(x1-x0)+(Z-z0)*(z1-z0))/l2;sc=np.clip(s,0,1);d=np.hypot(X-x0-(x1-x0)*sc,Z-z0-(z1-z0)*sc);Hh=h0+(h1-h0)*sc;f=FR[j0:j1,i0:i1];hf=HF[j0:j1,i0:i1];on=(d<w0)&(s>-.12)&(s<1.12);side=(d<w0+1.1)&~on&(np.abs(Hh-hf)>.5)&(s>0)&(s<1);f[side]=0;f[on]=1
            jj,ii=slice(j0//2,j1//2),slice(i0//2,i1//2);dd,ss,hh=d[::2,::2],s[::2,::2],Hh[::2,::2];q=HW[jj,ii];dd,ss,hh=[a_[:q.shape[0],:q.shape[1]] for a_ in(dd,ss,hh)];q[(dd<w0+.4)&(ss>-.02)&(ss<1.02)]=hh[(dd<w0+.4)&(ss>-.02)&(ss<1.02)]
    # the town and the cathedral keep the ground they have
    oh,of=K.HW,K.FR;n0=oh.shape[0];a,b=int((-215-GX)*2),int((-218-GZ)*2);z,x=np.mgrid[0:n0,0:n0]/2.;x=x-215;z=z-218;inT=(x>-49.5)&(x<49.5)&(z>-64)&(z<42);u,v=F.px(x,z,0);keep=(inT&((x>-46)&(x<46)&(z>-60)&(z<38)|(look(T,u,v)>0)))|((look(C,u,v)>0)&(x<-10));HW[b:b+n0,a:a+n0][keep]=oh[keep];n1=n0*2;z,x=np.mgrid[0:n1,0:n1]/4.;x=x-215;z=z-218;inT=(x>-49.5)&(x<49.5)&(z>-64)&(z<42);u,v=F.px(x,z,0);keep=(inT&((x>-46)&(x<46)&(z>-60)&(z<38)|(look(T,u,v)>0)))|((look(C,u,v)>0)&(x<-10));FR[b*2:b*2+n1,a*2:a*2+n1][keep]=of[keep]
    # the four gates are open
    for x0,z0,x1,z1,w_ in((-40,3.5,-54,3.5,2.3),(0,33,0,46,2.2),(40,3,54,3,2.2),(22,-55,22,-68,2.2)):cv2.line(FR,(int((x0-GX)*4),int((z0-GZ)*4)),(int((x1-GX)*4),int((z1-GZ)*4)),1,int(w_*8))
    # nothing one cannot get to
    n,l,st,_=cv2.connectedComponentsWithStats(FR,connectivity=4);home=l[int((9-GZ)*4),int((0-GX)*4)];np.savez_compressed(O2+'/ground.npz',HW=HW,FR=FR,home=(l==home));print('walkable m2',FR.sum()/16,'from the square',(l==home).sum()/16,'pieces',sorted([int(s/16) for s in st[1:,4] if s>800])[::-1][:20])
    sd=cv2.distanceTransform(FR,cv2.DIST_L2,5)-cv2.distanceTransform(1-FR,cv2.DIST_L2,5);sd=cv2.GaussianBlur(sd*.25,(0,0),1.2)[::2,::2];q=np.clip(np.round((HW+4)*64),0,65535).astype(np.uint16);cv2.imwrite(OUT+'/land.webp',np.dstack([np.clip(sd*24+128,0,255).astype(np.uint8),(q&255).astype(np.uint8),(q>>8).astype(np.uint8)]),[64,101]);np.savez_compressed(O2+'/maps.npz',RED=RED,GRN=GRN,Lv=Lv.astype(np.float16));np.save(O2+'/sd.npy',sd.astype(np.float32))
    # look at it: ground one can reach is green on the plan
    i=cv2.resize(cv2.imread(D+'/wplan_full.png'),(2048,1366),interpolation=cv2.INTER_AREA);i=np.clip(i*1.3,0,255).astype(np.uint8);v_,u_=np.mgrid[0:1366,0:2048];h=cv2.resize(Lv,(2048,1366),interpolation=cv2.INTER_NEAREST);x,z=F.world(u_*4.,v_*4.,h);a=l[np.clip(((z-GZ)*4).astype(int),0,n2-1),np.clip(((x-GX)*4).astype(int),0,n2-1)];r_=cv2.resize(RED,(2048,1366),interpolation=cv2.INTER_NEAREST);i[(a==home)&(r_==0)]=(i[(a==home)&(r_==0)]*.6+np.array([0,90,0])).astype(np.uint8);o=(a>0)&(a!=home)&(r_==0);i[o]=(i[o]*.6+np.array([0,60,110])).astype(np.uint8);cv2.imwrite('/home/claude/work/shots/reach.jpg',i,[1,88])
if __name__=='__main__':
    for a in sys.argv[1:]:globals()[a]()
