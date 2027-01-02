# THE SUN CAT, sculpted by hand in numbers: 1.5 m at the shoulder when it stands up straight, 2.9 m from nose to rump. Every muscle below is laid over the painted side view (ref/side.png, its own pixels), sideways after ref/top.png, the head after ref/head.png.
#   python 1_sculpt.py W   -> W/mid_p.bin, mid_i.bin (metres, nose ahead +z, its left +x), W/mid.npz. Only its left half: 3_coat.py adds the other
import sys,os,numpy as np;H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,os.path.dirname(H));from solid import *;from PIL import Image
W=sys.argv[1]+'/';os.makedirs(W,exist_ok=True);K=.0024;X0,Y0=900,707# metres to a pixel; the pixel that is the middle of the animal on the ground
OPEN=20.;HK=.318;hx=lambda u:112+(u-105)*HK;hy=lambda v:190+(v-600)*HK# the head plate into the side view
HINGE=(hx(640),hy(560));_s=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def metres(v):
 # the painted cat is a slight one. Here it gets its weight, without moving a brush stroke: a head a quarter larger, a neck and breast as deep as a big cat's, broad shoulders, thick forelegs. Everything that asks for a place in metres (skin, joints, teeth, claws) goes through here
 X,Y,w=[np.asarray(v[:,k],float) for k in range(3)];h=_s(430,300,X);neck=_s(640,470,X)*(1-h)*_s(450,350,Y);fore=_s(430,540,X)*_s(800,690,X);rib=_s(560,700,X)*_s(1180,960,X);leg=_s(385,450,Y);hind=_s(1120,1220,X)
 x=X+.27*h*(X-372);y=Y+.27*h*(Y-150)+.16*neck*(Y-132);u=w*(1+.27*h+.40*neck)
 trunk=_s(430,520,X)*_s(1180,800,X)*(1-neck);y=y+trunk*.11*np.clip(np.minimum(Y,384)-150,0,None)*_s(660,420,Y)
 u=u*(1+(.34*fore*(1-h))*(1-leg*.15)+.20*rib*(1-fore)+.14*hind)
 xl=np.interp(Y,[400,480,560,600,650,700],[638,638,638,634,628,606]);x=x+leg*fore*.20*(X-xl);xh=np.interp(Y,[400,470,520,560,650,700],[1326,1375,1414,1424,1410,1386]);x=x+leg*hind*.10*(X-xh)
 q=float(os.environ.get('HEAVY','1'));x,y,u=X+(x-X)*q,Y+(y-Y)*q,w+(u-w)*q# the cats of the pack (KIND=suncats) get only part of that weight
 return np.stack([u*K,(Y0-y)*K,(X0-x)*K],1)
if __name__=='__main__':
 F=Field(((96,2112),(-20,714),(0,192)),2.)
 # ---- trunk: along it, its back line, its belly line, half its width
 T=np.array([[335,46,232,90],[400,51,262,92],[450,57,322,96],[500,62,372,98],[600,66,392,100],[700,80,388,112],[800,88,388,124],[900,84,386,128],[1000,76,362,118],[1100,68,326,102],[1200,70,312,96],[1290,84,290,84],[1350,96,240,62],[1392,106,196,40]],float)
 F.tube([(a,(t+b)/2,0,(b-t)/2,w) for a,t,b,w in T],k=6,e=2.15,upright=True)
 F.egg(860,225,0,210,158,134,turn=-3,k=16)# the barrel of the ribs
 F.tube([(1360,138,0,36,38),(1420,145,0,35,33),(1560,148,0,30,28),(1800,150,0,24,23),(1990,147,0,20.5,20),(2040,146,0,21.5,21),(2078,147,0,19,18),(2094,148,0,10,10)],k=18)
 F.tube([(420,57,0,7,13),(560,66,0,7,13),(720,86,0,7,11),(900,86,0,7,11),(1060,73,0,7,11),(1180,70,0,7,11)],k=10)# the spine
 # ---- foreleg: from the top of the blade to the wrist
 F.tube([(618,92,58,40,34),(600,160,78,80,46),(590,235,88,96,56),(598,305,93,92,56),(622,366,92,70,50),(638,420,88,56,43),(640,480,85,51,40),(641,545,82,45,36),(638,600,81,42,35),(630,650,81,41,38)],k=22)
 F.egg(655,285,112,40,98,42,turn=8,k=18);F.egg(534,262,100,46,70,46,turn=-14,k=22);F.egg(590,190,108,48,80,36,turn=10,k=18);F.egg(604,98,40,84,30,40,k=44);F.tube([(470,92,40,34,40),(560,92,48,36,46),(640,104,44,34,44),(740,124,40,26,40),(820,140,30,20,34)],k=40);F.egg(690,372,92,17,24,24,k=10)# triceps, point of the shoulder, blade, its upper edge, elbow
 F.tube([(628,84,62,9,12),(596,150,106,10,12),(556,232,132,12,12)],k=26)# the ridge of the blade
 F.egg(668,455,96,20,58,24,turn=4,k=8);F.egg(612,452,98,24,64,22,k=8);F.egg(674,612,70,10,13,10,k=5)# the two long muscles of the forearm; the high claw
 F.egg(482,292,26,50,58,58,turn=-24,k=26);F.tube([(330,180,62,24,22),(400,225,66,28,26),(478,280,72,34,30)],k=24)# breast; the long muscle of the neck
 # ---- hind leg
 F.tube([(1232,122,58,52,38),(1262,190,84,98,54),(1282,275,94,100,58),(1300,345,96,86,52),(1326,405,95,64,45),(1362,458,92,47,37),(1400,500,89,38,31),(1418,524,88,37,29),(1426,552,86,36,27),(1421,595,85,36,28),(1412,645,84,35,33)],k=22)
 F.egg(1216,262,112,46,88,42,turn=-8,k=20);F.egg(1318,262,112,46,100,44,turn=-6,k=20);F.egg(1214,98,44,48,27,34,turn=-14,k=32);F.egg(1380,164,38,22,24,20,k=10);F.egg(1446,512,87,13,16,17,k=8)# thigh before and behind; hip bone, seat bone, heel
 F.tube([(1408,440,88,7,8),(1428,478,87,6,8),(1447,506,87,7,8)],k=5);F.egg(1352,432,104,26,52,26,turn=-38,k=10)# the sinew of the heel; calf
 F.tube([(1090,296,76,18,14),(1140,292,84,20,16),(1190,306,92,24,20)],k=20)# the fold of the flank
 # ---- paws: four toes each, the middle ones ahead
 for X,Y,w in((606,682,82),(1386,682,84)):
  F.egg(X+14,Y-1,w,48,25,40,k=10);F.egg(X+36,Y+12,w,26,13,30,k=6)
  for j,(d,q) in enumerate(((-33,8),(-11.5,-1),(11.5,-1),(33,8))):F.egg(X-30+q,Y+4,w+d,31,19,12.5,turn=-14,yaw=-d*.45,k=4);F.egg(X-46+q,Y+9,w+d*1.06,15,14.5,11.5,k=4)
 # ---- head, in the pixels of its own plate
 B=F.f.copy();F.f[:]=-60
 egg=lambda u,v,l,a,b,c,turn=0,yaw=0,k=16:F.egg(hx(u),hy(v),l*HK,a*HK,b*HK,c*HK,turn=turn,yaw=yaw,k=k*HK);dent=lambda u,v,l,a,b,c,turn=0,yaw=0,k=12:F.dent(hx(u),hy(v),l*HK,a*HK,b*HK,c*HK,turn=turn,yaw=yaw,k=k*HK);tube=lambda P,k=16,**o:F.tube([(hx(u),hy(v),l*HK,a*HK,b*HK) for u,v,l,a,b in P],k=k*HK,fine=3,**o)
 egg(650,390,0,300,245,262,k=30);egg(520,300,0,190,120,190,k=40);tube([(450,380,0,120,165),(300,458,0,76,106),(222,540,0,64,82),(168,590,0,46,60)],k=40)# skull, brow, the bridge of the nose
 tube([(640,470,0,170,262),(500,520,0,150,215),(380,580,0,118,160),(280,630,0,88,120),(215,660,0,62,90)],k=50)# the flesh of the face, from the cheeks to the pads
 egg(600,520,182,200,190,140,k=60);egg(470,500,160,120,58,58,turn=-18,k=60);egg(392,342,122,70,36,62,turn=-35,k=50);egg(760,470,120,130,230,170,k=60)# cheek, cheekbone, brow over the eye, ruff
 egg(232,662,72,92,74,92,turn=10,k=26);egg(330,640,120,110,80,70,k=40);egg(150,606,0,46,40,66,turn=-20,k=14);egg(150,640,0,26,40,26,k=14);dent(120,624,42,17,13,15,turn=30,k=8);dent(138,668,0,40,60,7,k=10)# the two pads of the whiskers, nose, nostrils, the furrow under it
 lip=lambda u:np.interp(u,[90,150,200,250,300,380,440,520],[716,722,738,756,765,752,724,690])
 C0=F.f.copy()
 X=F.ax[0];Y=F.ax[1];I=F.part((96,hy(500),0),(hx(446),hy(1000),192));U=105+(X[I[0]]-112)/HK;V=600+(Y[I[1]]-190)/HK;g=((V[None]-lip(U)[:,None])*HK)[...,None]*np.ones((1,1,len(F.ax[2][I[2]])),'f4');F.take(I,g.astype('f4'),3)# what lies under the lips is cut off
 dent(330,752,0,150,50,82,k=8);dent(412,403,146,50,40,46,k=10)# the roof of the mouth; the eye's socket
 UP=F.f.copy();F.f[:]=-60# the jaw: laid shut, cut along the same line, then opened
 egg(262,772,0,84,64,104,k=14);tube([(300,758,0,66,112),(420,722,0,70,150),(560,668,0,86,190),(660,620,0,92,205)],k=24);C1=F.f.copy();g=((lip(U)[:,None]-V[None])*HK)[...,None]*np.ones((1,1,len(F.ax[2][I[2]])),'f4');F.take(I,g.astype('f4'),3);dent(345,752,0,130,30,74,k=8)
 a=np.radians(OPEN);c,s=np.cos(a),np.sin(a);GX,GY=np.meshgrid(X,Y,indexing='ij');dx,dy=GX-HINGE[0],GY-HINGE[1];q=[(c*dx-s*dy+HINGE[0]-X[0])/F.h,(s*dx+c*dy+HINGE[1]-Y[0])/F.h];n=int((hx(900)-96)/F.h);J=np.full_like(F.f,-60)
 for w in range(len(F.ax[2])):J[:n,:,w]=nd.map_coordinates(F.f[:,:,w],[q[0][:n],q[1][:n]],order=1,cval=-60)
 F.f=UP;F.put(slice(None),J,14*HK)
 # ears: a cup, open to the front and outward
 egg(706,196,252,76,172,118,turn=6,yaw=24,k=22);egg(722,330,215,110,90,100,k=40);dent(646,186,268,62,134,88,turn=6,yaw=24,k=10);dent(668,258,262,40,90,56,turn=6,yaw=24,k=10)
 HD=F.f;F.f=B;F.put(slice(None),HD,20)
 # ---- what the paint knows of ribs, sinews and folds: its light and dark, as height
 im=np.asarray(Image.open(H+'/ref/side.png').convert('RGB')).astype(float)/255;m=(np.minimum(im[...,0],im[...,2])-im[...,1])<.2;m=nd.binary_erosion(m,iterations=3);L=im@[.3,.59,.11];j=nd.distance_transform_edt(~m,return_distances=False,return_indices=True);L=L[j[0],j[1]];R=nd.gaussian_filter(L,11)-nd.gaussian_filter(L,36);R=np.clip(R/.05,-1,1)*2.8;yy,xx=np.mgrid[0:724,0:2172];R*=np.clip((xx-420)/80,0,1)*np.clip((1400-xx)/40,0,1)*np.clip((640-yy)/60,0,1)*nd.gaussian_filter(m.astype(float),6)
 R=nd.map_coordinates(R,np.meshgrid(np.clip(Y,0,723),X,indexing='xy'),order=1);F.f+=(R[...,None]*np.clip((F.ax[2]-40)/50,0,1)).astype('f4')
 F.f=nd.gaussian_filter(F.f,.7);v,t=F.mesh(half=True);n=normals(v,t)
 if n[np.argmin(v[:,1])][1]>0:t=t[:,::-1];n=-n
 # in the pixels of the side view with the jaw shut; how deep inside the shut head a corner lies: the inside of the mouth
 u=105+(v[:,0]-112)/HK;h=600+(v[:,1]-190)/HK;S=v.copy();d=v[:,:2]-HINGE;r=np.c_[c*d[:,0]-s*d[:,1],s*d[:,0]+c*d[:,1]]+HINGE;rv=600+(r[:,1]-190)/HK;ru=105+(r[:,0]-112)/HK;low=(rv>lip(ru)-8)&(h>lip(u)+6)&(u<640)&(rv<880);S[low,:2]=r[low];Z=F.f;F.f=C0;q0=F.at(v);F.f=C1;q1=F.at(S);F.f=Z;deep=np.where(low,q1,q0)*((u<560)&(h>600))
 ao=F.shade(v,n);np.savez(W+'mid.npz',s=S.astype('f4'),low=low,deep=deep.astype('f4'),ao=ao.astype('f4'),n=n.astype('f4'),px=v.astype('f4'),mn=-normals(metres(v),t).astype('f4'));P=metres(v);P.astype('f4').tofile(W+'mid_p.bin');t.astype('u4').tofile(W+'mid_i.bin');print('sculpt, one half',len(P),'corners',len(t),'triangles',P.min(0).round(2),P.max(0).round(2))
