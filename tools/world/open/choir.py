# The Drowned Choir: painted first, then read. Its walk map (green ground, blue water, red things) becomes heights, walls and room to walk
import cv2,numpy as np,os
H=os.path.dirname(os.path.abspath(__file__));AT=(1531,5807);W=cv2.imread(H+'/places/choir_walk.png');mh,mw=W.shape[:2];S=4617/mw # corner on the sheet; sheet pixels per map pixel
P=.76;PXU=1024/15.5;KX=PXU*np.sqrt(.5);KY=KX*np.sin(P);KH=PXU*np.cos(P);OX,OY=-8448,-6144
b,g,r=[W[...,i].astype(int) for i in range(3)];RED=((r>130)&(g<130)&(b<130)).astype(np.uint8);GRN=((g>120)&(r<130)&(b<140)).astype(np.uint8);RED=cv2.medianBlur(RED,3);GRN=cv2.morphologyEx(cv2.medianBlur(GRN,3),cv2.MORPH_CLOSE,np.ones((3,3),np.uint8))&(1-RED)
IN=np.zeros((mh,mw),np.uint8);k=1536/2376;IN[int(186*k):int(1680*k),int(186*k):int(2192*k)]=1 # the part that was painted new
UP=1.1;poly=lambda q:cv2.fillPoly(np.zeros((mh,mw),np.uint8),[np.array(q)],1)
LOFT=poly([(903,430),(925,405),(960,385),(1010,368),(1065,358),(1125,362),(1185,376),(1240,400),(1240,420),(1122,510)]);DAIS=poly([(340,484),(400,474),(474,449),(440,408),(345,420)])
T0,T1=np.array([(865,457),(1105,547)],float),np.array([(903,430),(1122,510)],float) # foot and head of the loft's stairs
STAIR=poly([T0[0].astype(int),T0[1].astype(int),T1[1].astype(int),T1[0].astype(int)])
def ramp(x,y):
    f=lambda L:L[0][1]+(x-L[0][0])*(L[1][1]-L[0][1])/(L[1][0]-L[0][0]);a,c=f(T0),f(T1);return np.clip((a-y)/(a-c+1e-6),0,1)*UP
yy,xx=np.mgrid[0:mh,0:mw];G=np.where(LOFT>0,UP,np.where(STAIR>0,ramp(xx,yy),np.where(DAIS>0,.4,0.))).astype(np.float32) # how high the ground is, per map pixel
def px(x,z,h):return (1792+KX*(x-z-17.6)-OX-AT[0])/S,(512+2.3*KH-KH*h+KY*(x+z-3.8)-OY-AT[1])/S
def world(u,v,h=0):
    a=(u*S+AT[0]+OX-1792)/KX+17.6;c=(v*S+AT[1]+OY-512-2.3*KH+KH*h)/KY+3.8;return (a+c)/2,(c-a)/2
look=lambda M,u,v,d=0:np.where((u>=0)&(u<mw-1)&(v>=0)&(v<mh-1),M[np.clip(np.round(v),0,mh-1).astype(int),np.clip(np.round(u),0,mw-1).astype(int)],d)
def solve(x,z): # height of the ground under a place: try the loft, then the stairs, then the floor
    h=np.where(look(LOFT,*px(x,z,UP))>0,UP,0.);s=np.full(x.shape,.5)
    for _ in range(12):u,v=px(x,z,s);s=np.clip(ramp(u,v),0,UP)
    u,v=px(x,z,s);h=np.where((h==0)&(look(STAIR,u,v)>0),s,h);return np.where((h==0)&(look(DAIS,*px(x,z,.4))>0),.4,h)
WAYS=[(2.6,[(1050,850),(1190,874),(1300,868),(1405,864),(-3.5,63)]),(2.4,[(850,870),(880,925),(885,1010),(900,1062),(872,1130),(850,1195)])]
def ground(HW,FR):
    n=HW.shape[0];z,x=np.mgrid[0:n,0:n]/2.;x=x-215;z=z-218;i=look(IN,*px(x,z,0))>0;h=solve(x,z);m=cv2.GaussianBlur(cv2.erode(i.astype(np.float32),np.ones((3,3))),(0,0),1.);h=np.where(cv2.dilate((h>0).astype(np.uint8),np.ones((3,3)))>0,cv2.GaussianBlur(h.astype(np.float32),(0,0),.7),h);HW=HW*(1-m)+h.astype(np.float32)*m
    n=FR.shape[0];open_=np.zeros((n,n),np.uint8) # ways that must stay open, whatever the painting's edges say
    for w,L in WAYS:cv2.polylines(open_,[np.array([[int((q[0]+215)*4),int((q[1]+218)*4)] for q in (world(*p) if p[0]>100 else p for p in L)])],False,1,int(w*4))
    z,x=np.mgrid[0:n,0:n]/4.;x=x-215;z=z-218;i=look(IN,*px(x,z,0))>0;h=solve(x,z);ok=look(GRN,*px(x,z,h));keep=cv2.connectedComponentsWithStats(ok.astype(np.uint8));return HW,(np.where(i,ok,FR).astype(np.uint8)|open_)
def clear(x,z,h=0,pad=0): # did the old land put something here?
    u,v=px(np.array(x,float),np.array(z,float),h);return bool(look(IN,u,v)>0)
def plan(A,B):
    # every red thing stands on the line where it meets floor or water below it; arches rest on their legs
    F=np.zeros((mh,mw),np.float32);n,lab=cv2.connectedComponents(RED)
    run=np.zeros((mh,mw),np.int32);cur=np.zeros(mw,np.int32)
    for y in range(mh-1,-1,-1):
        red=RED[y]>0;below=RED[y+1]>0 if y+1<mh else np.zeros(mw,bool);cur=np.where(red&~below,y,cur);run[y]=np.where(red,cur,0)
    for i in range(1,n):
        ys,xs=np.where(lab==i);a,c,d,e=xs.min(),xs.max()+1,ys.min(),ys.max()+1
        if len(ys)<12:continue
        foot=np.full(c-a,-1.,np.float32);np.maximum.at(foot,xs-a,run[ys,xs].astype(np.float32));q=61
        f=foot.copy();f[f<0]=e;line=cv2.erode(cv2.dilate(f[None],np.ones((1,q))),np.ones((1,q)))[0] if c-a>8 else f
        R=run[d:e,a:c].astype(np.float32);L=line[None].repeat(e-d,0);up=(L-R);use=np.where((up>6)&(up<150),L,R);m=lab[d:e,a:c]==i;F[d:e,a:c][m]=use[m]
    fy=np.clip(F.round().astype(int)+3,0,mh-1);base=G[fy,xx];hh=np.where(RED>0,base+(F-yy+.5)*S/KH,G).astype(np.float32)
    w,h=int(round(mw*S)),int(round(mh*S));x,y=AT;u=(np.arange(w)+.5)/S-.5;v=(np.arange(h)+.5)/S-.5;U,V=np.meshgrid(u.astype(np.float32),v.astype(np.float32));red=cv2.remap(RED.astype(np.float32),U,V,cv2.INTER_LINEAR)>.5;ins=cv2.remap(IN,U,V,cv2.INTER_NEAREST)>0
    fill=np.where(RED>0,F,0).astype(np.float32);fill=np.maximum(fill,cv2.dilate(fill,np.ones((3,3)))*(RED==0));fb=cv2.remap(fill,U,V,cv2.INTER_NEAREST);bs=cv2.remap(np.where(RED>0,base,cv2.dilate(np.where(RED>0,base,0).astype(np.float32),np.ones((3,3)))).astype(np.float32),U,V,cv2.INTER_NEAREST);H2=np.where(red,bs+(fb-V+.5)*S/KH,cv2.remap(G,U,V,cv2.INTER_LINEAR))
    a=A[y:y+h,x:x+w];c=B[y:y+h,x:x+w];a[ins]=np.clip((H2[ins]+4)*1000,0,65535).astype(np.uint16);c[ins]=np.where(red[ins],2,1)
def paint(F):
    p=cv2.imread(H+'/places/choir.webp');h,w=p.shape[:2];F[AT[1]:AT[1]+h,AT[0]:AT[0]+w]=p
if __name__=='__main__':
    for n,u,v,h in(('rose',655,650,0),('loft',1075,430,UP),('altar',385,440,.4),('window',880,440,0),('causeway',1320,865,0),('steps',880,1000,0),('bellwater',1110,700,0),('entry',1230,870,0),('nave front',620,860,0),('nave left',340,640,0),('nave right',960,760,0),('nave back',560,510,0),('lamp',1417,850,0)):print(n,[round(float(q),1) for q in world(u,v,h)])
