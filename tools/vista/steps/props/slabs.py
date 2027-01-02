"""The great slabs of the landing, out of their paintings (art/slab-*.webp): no sculpt, for their tops are flat.
   python slabs.py <folder of the pictures: ../art> <work folder> [look]
   1  the camera each picture was painted with is worked out from the four straight sides of its carved border, and the top is laid flat as seen from straight above
   2  what is carved stands pale out of the dark stone; its height comes from a second painting, made after that flat view (art/height-*.webp), and out of the height the normals
   3  all five on one picture (color.png normal.png rough.png), their outlines as read off by hand as shapes (slabs.json). pack.mjs makes slabs.glb of it
   Metres of a slab: x to the right, z toward whoever looks at the picture, its top at 0, its middle at 0,0."""
import sys,json,os,concurrent.futures as cf
import numpy as np
from PIL import Image,ImageDraw
from scipy import ndimage as nd
from scipy.optimize import least_squares
ART,OUT=(sys.argv+['',''])[1:3];LOOK=len(sys.argv)>3
PX=210                                                   # points of the picture to a metre
# corner: where the straight sides of the border would meet (back left, back right, front right, front left), points of the painting. long: metres of the whole slab along x. top: the edge of its top, read off by hand, clockwise; `tops` for the one in three pieces
S={
'knot':dict(corner=[(474,28),(1301,262),(1005,952),(4,579)],long=6.2,r=.055,top=[[(43,575),(60,500),(82,445),(130,372),(200,292),(260,218),(300,168),(345,128),(385,88),(418,57),(458,40),(520,32),(580,40),(640,57),(700,82),(800,103),(900,125),(1000,155),(1080,183),(1200,215),(1250,235),(1288,265),(1312,300),(1322,345),(1312,390),(1288,440),(1255,500),(1215,590),(1190,640),(1150,720),(1110,790),(1070,850),(1020,900),(975,928),(905,932),(840,920),(770,895),(700,873),(620,845),(560,825),(500,800),(440,770),(380,745),(300,712),(200,685),(130,655),(80,627),(52,600)]]),
'wave':dict(corner=[(329,10),(1610,247),(1365,768),(54,495)],long=7.2,r=.05,top=[[(50,490),(62,440),(92,387),(142,303),(182,262),(240,243),(300,203),(350,172),(400,150),(432,120),(447,95),(478,62),(510,44),(530,41),(600,53),(700,75),(800,95),(900,113),(1000,131),(1200,168),(1400,203),(1500,223),(1550,238),(1588,260),(1605,290),(1597,320),(1577,370),(1552,430),(1527,490),(1497,540),(1467,600),(1437,650),(1407,705),(1378,752),(1350,765),(1300,763),(1200,746),(1100,724),(1000,700),(900,679),(800,659),(700,634),(600,614),(500,594),(400,574),(300,556),(200,534),(100,511),(62,500)]]),
'broken':dict(corner=[(667,31),(1329,396),(756,1099),(-58,492)],long=5.5,r=.06,top=[
 [(92,398),(104,382),(152,338),(202,303),(232,268),(302,208),(362,163),(422,128),(502,108),(552,83),(622,48),(680,41),(740,48),(800,78),(850,108),(920,143),(1000,193),(1100,243),(1178,293),(1228,333),(1266,377),(1278,420),(1270,470),(1250,520),(1215,548),(1150,536),(1100,536),(1000,544),(970,554),(900,544),(860,546),(800,521),(760,506),(700,496),(640,486),(600,471),(560,476),(520,476),(480,451),(420,426),(350,421),(300,426),(250,416),(200,411),(150,408),(112,398)],
 [(30,480),(38,447),(62,418),(96,412),(130,429),(170,439),(230,434),(300,444),(350,446),(400,439),(450,459),(490,484),(530,499),(570,501),(620,496),(680,514),(740,526),(786,547),(796,555),(776,575),(737,600),(721,640),(696,680),(656,710),(636,760),(621,800),(596,828),(556,866),(518,892),(490,896),(460,880),(400,842),(350,808),(300,782),(260,762),(200,727),(130,672),(72,603),(42,556),(28,520)],
 [(812,564),(860,572),(900,564),(960,574),(1000,574),(1050,559),(1100,552),(1150,556),(1196,574),(1214,592),(1194,620),(1144,680),(1084,750),(1014,830),(954,888),(896,952),(858,980),(800,1008),(740,1000),(680,990),(620,962),(570,934),(534,918),(556,896),(594,860),(624,820),(649,790),(674,740),(714,690),(744,640),(764,610),(794,580)]]),
'walkers':dict(corner=[(352,107),(1220,209),(1125,980),(44,777)],long=6.0,r=.07,top=[[(48,700),(62,650),(102,562),(152,452),(202,352),(242,282),(282,212),(332,163),(382,123),(430,106),(500,111),(600,123),(700,138),(800,153),(900,161),(1000,173),(1100,188),(1168,203),(1217,228),(1250,270),(1260,320),(1262,370),(1250,420),(1235,480),(1220,540),(1210,600),(1200,680),(1190,760),(1175,836),(1155,893),(1126,942),(1088,976),(1040,986),(980,986),(900,967),(800,947),(700,922),(600,897),(500,880),(400,860),(300,842),(200,822),(120,802),(74,773),(52,738)]]),
# only two of its sides are old ones: the lines of both, outer edge of the border
'piece':dict(lines=[((150,350),(850,82)),((1335,380),(1358,600))],long=3.9,r=.07,top=[[(94,352),(130,333),(200,298),(300,258),(400,223),(500,188),(600,153),(700,118),(800,85),(900,55),(960,43),(1020,45),(1080,61),(1140,88),(1200,121),(1258,153),(1306,192),(1335,232),(1350,300),(1360,390),(1370,470),(1380,550),(1386,640),(1388,676),(1350,688),(1290,697),(1240,722),(1200,752),(1150,782),(1110,806),(1082,852),(1060,896),(1000,926),(910,974),(880,950),(800,912),(706,886),(708,856),(640,829),(580,804),(530,794),(480,789),(400,794),(372,798),(334,765),(316,735),(336,703),(270,684),(204,646),(184,588),(160,558),(164,520),(135,470),(139,440),(119,400),(96,375)]])}
def rays(p,f,c):
 p=np.asarray(p,float);return np.stack([(p[:,0]-c[0])/f,-(p[:,1]-c[1])/f,-np.ones(len(p))],1)
def frame(pitch,roll):
 n=np.array([np.sin(roll)*np.cos(pitch),np.cos(roll)*np.cos(pitch),np.sin(pitch)]);a=np.cross(n,[0,0,1.]);a/=-np.linalg.norm(a);b=np.cross(a,n);return n,a*np.sign(a[0]),b*(-np.sign(b[1]))
def flat(p,f,pitch,roll,c):
 n,a,b=frame(pitch,roll);d=rays(p,f,c);P=d/(-(d@n))[:,None];return np.stack([P@a,P@b],1)   # a to the right, b toward the one who looks
def unflat(q,f,pitch,roll,c):
 n,a,b=frame(pitch,roll);P=q[:,:1]*a+q[:,1:]*b-n;return np.stack([c[0]+f*P[:,0]/-P[:,2],c[1]-f*P[:,1]/-P[:,2]],1)
def unit(v):return v/np.linalg.norm(v)
def solve(s,W,H,guess=None):
 c=(W/2,H/2)
 if 'corner' in s:
  def e(x):
   q=flat(s['corner'],x[0]*W,x[1],x[2],c);A,B,C,D=[unit(q[(i+1)%4]-q[i]) for i in range(4)];return [A@B,B@C,C@D,A[0]*C[1]-A[1]*C[0],B[0]*D[1]-B[1]*D[0],.02*(x[0]-1.6),.3*x[2]]
  best=min((least_squares(e,[f,t,0],bounds=([.7,.5,-.15],[5,1.35,.15])) for f in(1.2,2,3) for t in(.8,1.0)),key=lambda r:r.cost);f,t,r=best.x;q=flat(s['corner'],f*W,t,r,c);u=unit((q[1]-q[0])+(q[2]-q[3]))
 else:
  f=guess[0]
  def e(x):
   q=[flat(l,f*W,x[0],0,c) for l in s['lines']];return [unit(q[0][1]-q[0][0])@unit(q[1][1]-q[1][0])]
  t=least_squares(e,[guess[1]],bounds=(.6,1.3)).x[0];r=0;q=flat(s['lines'][0],f*W,t,r,c);u=unit(q[1]-q[0])
 return f*W,t,r,c,u
# THE CARVING. field: the smooth middle, x0 z0 x1 z1 in metres: in there only what is large counts as carved (the wave scrolls, the rings), for the stone is flecked. small: the least size of a thing that counts, points, in the border and in the field
FIELD={'knot':(-2.28,-2.24,2.24,2.13),'wave':(-3.28,-1.68,3.28,.62),'broken':(-2.0,-2.4,1.95,2.3),'walkers':(-2.1,-1.95,2.0,1.95),'piece':(-1.9,-.98,1.1,1.3)};DEEP={'knot':.030,'wave':.030,'broken':.030,'walkers':.030,'piece':.034};SMALL={'knot':(170,1500),'wave':(60,1500),'broken':(170,1500),'walkers':(50,330),'piece':(260,1500)}
LUM=np.array([.3,.55,.15])
def smooth(a,b,x):t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def inside(poly,w,h):
 i=Image.new('L',(w,h));ImageDraw.Draw(i).polygon([tuple(v) for v in poly],fill=255);return np.asarray(i)>127
def onto(G,M,w,h):
 """moves the height picture G so that it lies on the carving M: where pieces of both fit best, and through all those places one smooth bend"""
 k=3;a=nd.zoom(nd.gaussian_filter(G-np.median(G),1.5),1/k,order=1);b=nd.zoom(nd.gaussian_filter(M,1.5),1/k,order=1);a=np.clip(a,0,None);h2,w2=min(a.shape[0],b.shape[0]),min(a.shape[1],b.shape[1]);a=a[:h2,:w2];b=b[:h2,:w2];B,S=26,9;pts=[]
 for y in range(B+S,h2-B-S,30):
  for x in range(B+S,w2-B-S,30):
   t=b[y-B:y+B,x-B:x+B]
   if t.mean()<.10:continue
   t=t-t.mean();best=(-1,0,0);nt=np.linalg.norm(t)
   for dy in range(-S,S+1):
    for dx in range(-S,S+1):
     q=a[y+dy-B:y+dy+B,x+dx-B:x+dx+B];q=q-q.mean();c=float((q*t).sum()/(nt*np.linalg.norm(q)+1e-6))
     if c>best[0]:best=(c,dx,dy)
   if best[0]>.45:pts.append((x/w2*2-1,y/h2*2-1,best[1]*k,best[2]*k,best[0]))
 pts+=[(x,y,0,0,.06) for x in(-1,-.5,0,.5,1) for y in(-1,-.5,0,.5,1)]                     # where nothing fits it stays where it is
 P=np.array(pts);f=lambda x,y:np.stack([np.ones_like(x),x,y,x*y,x*x,y*y],-1);A=f(P[:,0],P[:,1]);W=P[:,4].copy()
 for _ in range(6):
  cx,cy=[np.linalg.lstsq(A*W[:,None],P[:,e]*W,rcond=None)[0] for e in(2,3)];r=np.hypot(A@cx-P[:,2],A@cy-P[:,3]);W=P[:,4]/(1+(r/4)**2)
 X,Y=np.meshgrid((np.arange(w)+.5)/w*2-1,(np.arange(h)+.5)/h*2-1);F=f(X,Y);dx,dy=F@cx,F@cy
 return nd.map_coordinates(G,[np.arange(h)[:,None]+dy,np.arange(w)[None]+dx],order=1,mode='nearest'),float(np.hypot(dx,dy).max())
def one(name,cam):
 s=S[name];im=Image.open(os.path.join(ART,'slab-'+name+'.webp')).convert('RGB');W,H=im.size
 # flat, as seen from above
 f,t,r,c,u=solve(s,W,H,cam);R=np.array([[u[0],u[1]],[-u[1],u[0]]]);tops=[flat(p,f,t,r,c)@R.T for p in s['top']];A=np.vstack(tops);lo,hi=A.min(0),A.max(0);k=s['long']/(hi[0]-lo[0]);mid=(lo+hi)/2;tops=[(q-mid)*k for q in tops];size=(hi-lo)*k
 m=.06;w,h=int(round((size[0]+2*m)*PX)),int(round((size[1]+2*m)*PX));X,Z=np.meshgrid((np.arange(w)+.5)/PX-size[0]/2-m,(np.arange(h)+.5)/PX-size[1]/2-m);uv=unflat((np.stack([X.ravel(),Z.ravel()],1)/k+mid)@R,f,t,r,c)
 a=np.asarray(im,float)/255;C=np.stack([nd.map_coordinates(a[...,e],[uv[:,1]-.5,uv[:,0]-.5],order=3,mode='nearest').reshape(h,w) for e in range(3)],2).clip(0,1);o=size/2+m;px=lambda p:(p+o)*PX
 # what is not stone (the paper behind it) takes the nearest stone
 each=[inside(px(p),w,h) for p in tops];stone=np.any(each,0);L=C@LUM;light=(L>.70)&(C.max(2)-C.min(2)<.06);lab,_=nd.label(nd.binary_opening(light,iterations=2));e=set(np.r_[lab[0],lab[-1],lab[:,0],lab[:,-1]])-{0};out=nd.binary_dilation(np.isin(lab,list(e)),iterations=5)
 i=nd.distance_transform_edt(out,return_distances=False,return_indices=True);C=C[i[0],i[1]];L=C@LUM
 # the painter's light, which was a little stronger on one side, is taken off: every slab is turned another way in the game
 q=8;small=lambda x:x[:h//q*q,:w//q*q].reshape(h//q,q,w//q,q).mean((1,3));g=nd.gaussian_filter(small(np.where(stone,L,0)),110/q)/np.maximum(.02,nd.gaussian_filter(small(stone.astype(float)),110/q));g=nd.map_coordinates(g,np.meshgrid((np.arange(h)+.5)/q-.5,(np.arange(w)+.5)/q-.5,indexing='ij'),order=1,mode='nearest');g=np.clip(g/np.median(g[stone]),.8,1.25);C=C/g[...,None];L=L/g
 med=np.median(L[stone]);soft=nd.gaussian_filter(L,2.0);M=np.clip((soft-med-.03)/.10,0,1);x0,z0,x1,z1=FIELD[name];mid=(X>x0)&(X<x1)&(Z>z0)&(Z<z1);rim=np.max([nd.distance_transform_edt(e) for e in each],0)/PX
 B=M>.45;lab,k=nd.label(B);area=np.bincount(lab.ravel(),minlength=k+1);touch=np.zeros(k+1,bool);touch[np.unique(lab[~mid])]=True;touch[0]=False;sm,lg=SMALL[name]
 K=B&np.where(mid,(touch&(area>420))[lab]|(area>lg)[lab],area[lab]>sm)&(rim>.045)
 # how high: the height picture painted after this very view (art/height-*.webp: 50 % grey is the field), laid on the carving to the point. It was sometimes painted a little wider or longer
 G=np.asarray(Image.open(os.path.join(ART,'height-'+name+'.webp')).convert('L').resize((w,h),Image.BICUBIC),float)/255;G,off=onto(G,M*(rim>.03),w,h);base=np.median(G[mid&stone]);G=np.where(rim>.012,G,base);zone=nd.gaussian_filter((nd.distance_transform_edt(~K)<.06*PX).astype(float),5)
 up=np.clip(G-base,0,1)/(1-base);low=np.clip(base-G,0,1)/base;H=nd.gaussian_filter(DEEP[name]*up**.85,1.0)*zone-nd.gaussian_filter(.016*np.minimum(low*2.5,1),.8)*(rim>.11);H=H+np.clip(L-nd.gaussian_filter(L,3.2),-.12,.12)*.012
 gy,gx=np.gradient(H*PX);N=np.stack([-gx,gy,np.ones_like(H)],2);N/=np.linalg.norm(N,axis=2,keepdims=True)
 Q=np.clip(.80-.16*np.clip((soft-med)/.22,0,1)*K+.06*np.minimum(low*2.5,1)*(rim>.11)-.05*(~K)*smooth(.3,1.2,rim),.5,.95)
 say='%s: painted from %.1f degrees, %.2f x %.2f m, carved %.1f%%, stone %.3f, height picture moved by up to %.1f points'%(name,np.degrees(t),size[0],size[1],100*K[stone].mean(),med,off)
 if LOOK:
  l=np.array([-.45,.35,.82]);l/=np.linalg.norm(l);Image.fromarray((C*255).clip(0,255).astype('uint8')).save(os.path.join(OUT,'flat-'+name+'.jpg'),quality=90);Image.fromarray(((.72*(N@l).clip(0,1)[...,None])*255).clip(0,255).repeat(3,2).astype('uint8')).save(os.path.join(OUT,'relief-'+name+'.jpg'),quality=90)
 b=lambda a:(a*255).clip(0,255).round().astype('uint8');return name,(f/W,t),dict(C=b(C),N=b(N*.5+.5),R=b(Q),o=o,tops=tops,say=say)   # bytes: whole numbers were too much for the pipe between the processes
def strip():
 """a piece of the hewn front of the first slab, 3.2 m by half a metre, laid flat: every side wears it, to and fro"""
 a=np.asarray(Image.open(os.path.join(ART,'slab-knot.webp')).convert('RGB'),float)/255;w,h=int(3.2*PX),int(.5*PX);u,v=np.meshgrid(np.linspace(0,1,w),np.linspace(0,1,h));t=np.array([(150,668),(300,724),(450,784),(600,848),(700,880),(780,905)],float);b=np.array([(118,742),(300,838),(450,892),(600,957),(700,992),(780,1020)],float);k=np.linspace(0,1,len(t));g=lambda P,e:np.interp(u,k,P[:,e])
 x=g(t,0)*(1-v)+g(b,0)*v;y=g(t,1)*(1-v)+g(b,1)*v;return np.stack([nd.map_coordinates(a[...,e],[y,x],order=1) for e in range(3)],2)
# THE SHAPES. off: how far out from the edge of the top, y: how deep: the worn edge, then the hewn side
RING=[(-.10,0),(-.035,-.010),(0,-.040),(.018,-.105)];FOOT=(.05,-.56)
def even(P,step):
 """the line of the edge with a point every `step` metres"""
 P=np.asarray(P,float);Q=np.vstack([P,P[:1]]);l=np.r_[0,np.cumsum(np.hypot(*np.diff(Q,axis=0).T))];n=max(10,int(round(l[-1]/step)));t=np.linspace(0,l[-1],n,endpoint=False);return np.stack([np.interp(t,l,Q[:,0]),np.interp(t,l,Q[:,1])],1)
def outward(P):
 t=np.roll(P,-1,0)-np.roll(P,1,0);n=np.stack([t[:,1],-t[:,0]],1);n/=np.linalg.norm(n,axis=1)[:,None];return n if area2(P)>0 else -n
def area2(P):return float(np.sum(P[:,0]*np.roll(P[:,1],-1)-np.roll(P[:,0],-1)*P[:,1]))
def ears(P):
 """triangles of a closed line, by cutting off ears"""
 I=list(range(len(P)));T=[];cr=lambda a,b,c:(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
 while len(I)>3:
  best=None
  for k in range(len(I)):
   a,b,c=I[k-1],I[k],I[(k+1)%len(I)]
   if cr(P[a],P[b],P[c])<=1e-9:continue
   if any(cr(P[a],P[b],P[j])>=0 and cr(P[b],P[c],P[j])>=0 and cr(P[c],P[a],P[j])>=0 for j in I if j not in(a,b,c)):continue
   e=[np.linalg.norm(P[a]-P[b]),np.linalg.norm(P[b]-P[c]),np.linalg.norm(P[a]-P[c])];q=max(e)
   if best is None or q<best[0]:best=(q,k,(a,b,c))
  if best is None:raise SystemExit('no ear left')
  T.append(best[2]);I.pop(best[1])
 T.append(tuple(I));return T
def shape(tops,o,at,size,sat,sw,step):
 V=[];N=[];U=[];I=[];uv=lambda p:((at+(p+o)*PX*SC)/size)
 for P in tops:
  P=even(P,step)
  if area2(P)<0:P=P[::-1]                                   # x right, z down the picture: clockwise as seen from above once y points up
  n=outward(P);base=len(V);m=len(P);R=[P+n*r for r,_ in RING]
  for k,(r,y) in enumerate(RING):
   up=[1,.94,.62,.22][k];nn=np.c_[n[:,0]*np.sqrt(1-up*up),np.full(m,up),n[:,1]*np.sqrt(1-up*up)];V+=np.c_[R[k][:,0],np.full(m,y),R[k][:,1]].tolist();N+=nn.tolist();U+=uv(R[k]).tolist()
  for a,b,c in ears(R[0]):I+=[base+a,base+c,base+b]
  for k in range(len(RING)-1):
   for j in range(m):
    a,b=base+k*m+j,base+k*m+(j+1)%m;I+=[a,b,a+m,b,b+m,a+m]
  # the side, with its own piece of the picture, to and fro along it
  l=np.r_[0,np.cumsum(np.hypot(*(np.roll(R[3],-1,0)-R[3]).T))];b0=len(V);x=l/3.2;x=x*np.round(x[-1]/2)*2/x[-1] if x[-1]>2 else x;t=np.abs((x+1)%2-1)
  # a turn of the strip has to fall on a corner of the shape: the nearest is taken
  for j in range(m+1):
   q=j%m;F=P[q]+n[q]*FOOT[0];e=R[3][q]
   for (p,y,v) in((e,RING[3][1],.02),(F,FOOT[1],.98)):V.append([p[0],y,p[1]]);N.append([n[q][0]*.99,.14,n[q][1]*.99]);U.append([(sat[0]+(.01+.98*t[j])*sw[0])/size[0],(sat[1]+v*sw[1])/size[1]])
  for j in range(m):
   a=b0+2*j;I+=[a,a+2,a+1,a+2,a+3,a+1]
 return dict(P=np.round(V,4).ravel().tolist(),N=np.round(N,4).ravel().tolist(),U=np.round(U,6).ravel().tolist(),I=[int(i) for i in I])
SC=2560/2716                                               # the picture is 2560 points wide, not 2716
if __name__=='__main__':
 os.makedirs(OUT,exist_ok=True);four=[n for n in S if n!='piece']
 with cf.ProcessPoolExecutor(5) as ex:
  J=[ex.submit(one,n,None) for n in four];done={r[0]:r for r in (j.result() for j in J)};cam=(np.mean([done[n][1][0] for n in four]),np.mean([done[n][1][1] for n in four]));r=one('piece',cam);done['piece']=r
 res={n:done[n][2] for n in S};gap=6
 for n in S:print(res[n]['say'])
 wh={n:res[n]['C'].shape[1::-1] for n in S};y2=max(wh['knot'][1],wh['walkers'][1])+gap;AT={'knot':(0,0),'walkers':(wh['knot'][0]+gap,0),'broken':(0,y2),'wave':(wh['broken'][0]+gap,y2),'piece':(wh['broken'][0]+gap,y2+wh['wave'][1]+gap)};st=strip();AT['side']=(AT['piece'][0]+wh['piece'][0]+gap,AT['piece'][1]);wh['side']=st.shape[1::-1]
 W=max(AT[n][0]+wh[n][0] for n in AT);H=max(AT[n][1]+wh[n][1] for n in AT);print('picture',W,H,'->',round(W*SC),round(H*SC))
 col=np.zeros((H,W,3),'float32')+.3;nor=np.zeros((H,W,3),'float32');nor[...,2]=1;rou=np.zeros((H,W),'float32')+.85
 for n in S:
  x,y=AT[n];w,h=wh[n];col[y:y+h,x:x+w]=res[n]['C']/255;nor[y:y+h,x:x+w]=res[n]['N']/127.5-1;rou[y:y+h,x:x+w]=res[n]['R']/255
 x,y=AT['side'];w,h=wh['side'];col[y:y+h,x:x+w]=st;l=nd.gaussian_filter(st@LUM,1)*.05;gy,gx=np.gradient(l*PX);q=np.stack([-gx,gy,np.ones_like(l)],2);nor[y:y+h,x:x+w]=q/np.linalg.norm(q,axis=2,keepdims=True)
 sz=(round(W*SC),round(H*SC));pic=lambda a,f:Image.fromarray((a*255).clip(0,255).round().astype('uint8')).resize(sz,Image.LANCZOS).save(os.path.join(OUT,f),compress_level=1);pic(col,'color.png');pic(nor*.5+.5,'normal.png');pic(rou,'rough.png')
 sizes=np.array(sz,float);M={n:shape(res[n]['tops'],res[n]['o'],np.array(AT[n],float)*SC,sizes,np.array(AT['side'],float)*SC,np.array(wh['side'],float)*SC,.13 if n=='piece' else .2) for n in S}
 json.dump(dict(name='slabs',nodes=M,edges={n:[np.round(even(p,.4),3).tolist() for p in res[n]['tops']] for n in S}),open(os.path.join(OUT,'shape.json'),'w'))
 for n in S:print(n,len(M[n]['I'])//3,'triangles')
