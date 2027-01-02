# The Sun Cat's coat: unwraps the left half, lays the painted views on it where each looks at the skin squarely, adds eyes, lids, teeth, claws, whiskers and tufts, and the other half.   python 3_coat.py W   after 2_rig.py and thin.mjs W thin near 11500     -> what ../../shore-foes/9_pack.mjs wants (WITHOUT PIECES=1)
import sys,os,json,numpy as np;H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,os.path.dirname(H));import importlib.util as iu
q=iu.spec_from_file_location('rg',H+'/2_rig.py');rg=iu.module_from_spec(q);q.loader.exec_module(rg);sc=rg.sc;from plates import *;import xatlas
KIND=os.environ.get('KIND','suncat');LITE=KIND!='suncat'# one of the pack: no whiskers, fewer tufts, coarser teeth and eyes
W=sys.argv[1]+'/';HK,K,hx,hy,lip=sc.HK,sc.K,sc.hx,sc.hy,lambda u:np.interp(u,[90,150,200,250,300,380,440,520],[716,722,738,756,765,752,724,690]);M=np.load(W+'mid.npz');WG=np.load(W+'mid_w.npy');I=np.fromfile(W+'near_i.bin','u4').reshape(-1,3);use,I=np.unique(I,return_inverse=True);I=I.reshape(-1,3);px,s_,nn,ao,deep,low=[M[k][use].astype(float) for k in('px','s','n','ao','deep','low')];WG=WG[use];R=np.random.RandomState(18)
# ---- unwrapped
P=sc.metres(px);N=un(M['mn'][use].astype(float));HEAD=(px[:,0]<330);at=xatlas.Atlas();part=HEAD[I].all(1);sets=[]
for m,k in((~part,1.),(part,1.9)):u,j=np.unique(I[m],return_inverse=True);at.add_mesh((P[u]*k).astype('f4'),j.reshape(-1,3).astype('u4'),N[u].astype('f4'));sets.append(u)
co=xatlas.ChartOptions();co.max_iterations=3;co.max_cost=8;co.normal_deviation_weight=1.2;po=xatlas.PackOptions();po.resolution=2048;po.padding=4;po.bilinear=True;at.generate(co,po);assert at.atlas_count==1;V,UV,T=[],[],[];o=0
for k,u in enumerate(sets):vm,ix,uv=at[k];V.append(u[vm]);UV.append(uv);T.append(ix+o);o+=len(vm)
V=np.concatenate(V);UV=np.concatenate(UV);T=np.concatenate(T).astype(int);SW,SH,BH=2048,2048,1900;print('islands',at.chart_count,'used',at.utilization)
# ---- what lies under every point of the sheet
TX=UV*[SW,BH];F=np.zeros((BH,SW,12));have=np.zeros((BH,SW),bool);A=np.c_[s_,nn,ao,deep,low,px][V]
for t in T:
 a,b,c=TX[t];x0,y0=np.floor(np.minimum(np.minimum(a,b),c)-1).astype(int).clip(0);x1,y1=np.ceil(np.maximum(np.maximum(a,b),c)+1).astype(int);x1,y1=min(x1,SW-1),min(y1,BH-1);d=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])
 if abs(d)<1e-9:continue
 X,Y=np.meshgrid(np.arange(x0,x1+1)+.5,np.arange(y0,y1+1)+.5);v=((X-a[0])*(c[1]-a[1])-(c[0]-a[0])*(Y-a[1]))/d;w=((b[0]-a[0])*(Y-a[1])-(X-a[0])*(b[1]-a[1]))/d;m=(v>-.02)&(w>-.02)&(v+w<1.02);B=np.stack([1-v-w,v,w],-1)[m];F[Y[m].astype(int),X[m].astype(int)]=B@A[t];have[Y[m].astype(int),X[m].astype(int)]=True
Q=F[have];X,Y,w=Q[:,0],Q[:,1],np.abs(Q[:,2]);n=un(Q[:,3:6]);AO,DP,LO=Q[:,6],Q[:,7],Q[:,8]>.5
# ---- the plates: paint runs out over the edge; the colours of all of them as in the side view
def plate(f,bite=5):
 c=np.asarray(Image.open(H+'/ref/'+f).convert('RGB')).astype(float)/255;m=(np.minimum(c[...,0],c[...,2])-c[...,1])<.16;l,_=nd.label(m);m=l==(np.argmax(np.bincount(l.ravel())[1:])+1);return c,m,nd.binary_erosion(m,iterations=bite)
def bleed(c,e):j=nd.distance_transform_edt(~e,return_distances=False,return_indices=True);return c[j[0],j[1]]
side,ms,es=plate('side.png');top,mt,et=plate('top.png');hd,mh,eh=plate('head.png',7);eh2=plate('head.png',7)
def both():
 c=np.asarray(Image.open(H+'/ref/head.png').convert('RGB')).astype(float)/255;m=(np.minimum(c[...,0],c[...,2])-c[...,1])<.16;m=nd.binary_opening(m,iterations=3);return c,nd.binary_erosion(m,iterations=7)
hd,eh=both();tone=lambda c,m:np.median(c[m],0);body=tone(side[60:330,560:1380],es[60:330,560:1380]);face=tone(side[60:200,200:330],es[60:200,200:330]);SI=bleed(side,es);TO=np.clip(bleed(top,et)*(body/tone(top[230:480,500:1400],et[230:480,500:1400])),0,1)
hl=bleed(hd[:,:900],eh[:,:900]);hr=bleed(hd[:,900:],eh[:,900:]);g=(face/tone(hd[200:560,300:800],eh[200:560,300:800]))**.75;hl,hr=np.clip(hl*g,0,1),np.clip(hr*g,0,1)
def take(c,x,y):return np.stack([nd.map_coordinates(c[...,k],[y,x],order=1,mode='nearest') for k in range(3)],-1)
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
# ---- trunk: from the side, from above, from below; breast and rump run round the corner instead of being drawn out
xt=np.interp(X,[112,262,600,720,900,1230,1397,2100],[37,250,570,715,900,1225,1485,2138]);cs=take(SI,X,Y);breast=ss(.45,.85,-n[:,0])*ss(200,240,Y)*(X<640);rump=ss(.45,.85,n[:,0])*(X>1290)*ss(160,190,Y)
cs=cs*(1-breast-rump)[:,None]+take(SI,448+w*.95,np.clip(Y,236,372))*breast[:,None]+take(SI,1372-w,Y)*rump[:,None];ct=take(TO,xt,358+w/.757);cb=take(SI,np.clip(X,715,1010)+(X-np.clip(X,715,1010))*.0+((X*.9)%60)*(X<715),np.interp(np.clip(X,715,1010),[715,850,950,1010],[372,374,362,348])-w*.28)
ws,wt,wb=np.abs(n[:,2])**2.2+.02,np.clip(-n[:,1],0,1)**2.6,np.clip(n[:,1],0,1)**2.2*(Y>240)*(X<1180);C=(cs*ws[:,None]+ct*wt[:,None]+cb*wb[:,None])/(ws+wt+wb)[:,None]
# ---- legs: the near one in the picture wraps round the outer half, the far one, seen from within, round the inner half
def leg(C,m,ys,near,far,wc,fy):
 a,b=[np.interp(Y,ys,[q[k] for q in near]) for k in(0,1)];c,d=[np.interp(Y,ys,[q[k] for q in far]) for k in(0,1)];w0=np.interp(Y,ys,wc);r=(b-a)/2;u=(X-(a+b)/2)/r;th=np.arctan2(u,(w-w0)/(r*.85));o=np.cos(th)>0;k=np.where(o,th,np.pi-th);k=(k+np.pi)%(2*np.pi)-np.pi;k=k/(np.pi/2)*.90;po=take(SI,(a+b)/2+k*r,Y);pi_=take(SI,(c+d)/2+k*(d-c)/2,np.minimum(Y,fy));q=ss(-.25,.25,np.cos(th))[:,None];return C*(1-m[:,None])+(po*q+pi_*(1-q))*m[:,None]
ys=[400,450,500,550,600,648];C=leg(C,ss(385,425,Y)*(X>540)*(X<740)*(Y<664)*ss(664,640,Y),ys,[(578,700),(586,694),(589,689),(592,682),(595,680),(590,672)],[(448,566),(442,545),(437,520),(430,500),(415,487),(400,470)],[91,86,84,82,81,81],648)
C=leg(C,ss(405,450,Y)*(X>1150)*(Y<664)*ss(664,640,Y),ys,[(1238,1392),(1272,1408),(1318,1446),(1362,1457),(1385,1456),(1382,1446)],[(1152,1240),(1176,1290),(1200,1306),(1216,1306),(1212,1286),(1192,1250)],[96,92,89,86,85,84],648)
# ---- the head: from the side and from the front; within the ears from the front, behind them plain fur
u=105+(X-112)/HK;v=600+(Y-190)/HK;l=w/HK;h=ss(345,300,X);cl_=take(hl,u,v);cf=take(hr,1355-900+np.where(True,-l,0),v);fw=np.clip(-n[:,0],0,1)**1.5*1.25;sw=np.abs(n[:,2])**1.5+.03;tp=np.clip(-n[:,1],0,1)**3*.5*(v<470);ch=(cl_*sw[:,None]+cf*fw[:,None]+take(hl,np.clip(u,300,560),np.interp(np.clip(u,300,560),[300,350,450,560],[345,290,232,180])+l*.5)*tp[:,None])/(sw+fw+tp)[:,None]
ear=(v<285)&(l>170);back=ear*ss(.15,-.15,-n[:,0]);ch=ch*(1-back[:,None])+(take(SI,430+X%60,95+Y%40)*np.array([.66,.60,.55]))*back[:,None];inn=ear*(1-back)*ss(300,200,v);ch=ch*(1-inn[:,None])+take(hr,455-l,v)*inn[:,None]
soc=np.exp(-(((u-412)/58)**2+((v-404)/44)**2+((l-150)/70)**2)**2);ch=ch*(1-.72*soc[:,None]);under=(np.clip(n[:,1],0,1)**2*(v>690)*.8)[:,None];ch=ch*(1-under)+take(hl,np.clip(u,210,330),800-l*.12)*under;C=C*(1-h[:,None])+ch*h[:,None]
# faint broken bars on the legs, as the card says; dirt on the paws
bar=ss(.25,.8,np.sin(Y*.105+np.sin(X*.05)*1.1+w*.02)+.35*np.sin(X*.09+Y*.03))*ss(330,400,Y)*ss(640,600,Y)*(X>540);C*=1-.20*bar[:,None];C*=(1-.20*ss(660,704,Y))[:,None]
# the plates are lit, and the game lights it again: down to the colour the hair itself has, a little fuller
GR=np.array([.50,.465,.355]);grade=lambda c:np.clip((lambda l:l+(c-l)*.92)((c@[.3,.59,.11])[...,None])*GR,0,1);C=grade(C)
# the mouth: everything that lies under the shut lips
red=ss(2.0,4.5,DP);C=C*(1-red[:,None])+np.array([.30,.10,.09])*(.75+.25*np.sin(u*.16))[:,None]*red[:,None];rim=np.exp(-((DP-1.6)/1.6)**2)*(DP>.15)*.7;C*=1-rim[:,None]
nose=(u<178)&(v>560)&(v<668)&(l<76)&(n[:,0]<-.1);rough=np.where(nose,.42,.84);rough=np.where(red>.5,.32,rough);AO=AO*(1-red*.45);C=np.clip(C,0,1)
f=np.zeros((BH,SW,3));f[have]=C;r_=np.full((BH,SW),.84);r_[have]=rough;a_=np.ones((BH,SW));a_[have]=AO;j=nd.distance_transform_edt(~have,return_distances=False,return_indices=True);f=f[j[0],j[1]];r_=r_[j[0],j[1]];a_=a_[j[0],j[1]];S=Sheet(SW,SH);S.lay('coat',f,0,0,r_,1.15);S.o[:BH,:,0]*=a_;S.c[:BH]*=(.80+.20*a_)[...,None]
# ---- the strip below: what is put on
S.tile('tooth',0,1904,128,64,(.66,.58,.42),(.80,.75,.62),.28);S.tile('mouth',132,1904,128,64,(.34,.12,.11),(.44,.18,.16),.34);S.tile('claw',264,1904,128,64,(.30,.24,.19),(.10,.075,.06),.35);S.tile('hair',396,1904,128,32,(.80,.77,.70),(.86,.84,.78),.5);yy,xx=np.mgrid[0:140,0:140];rr=np.hypot(xx-69.5,yy-69.5)/70;aa=np.arctan2(yy-69.5,xx-69.5);ir=(.72+.28*np.sin(aa*31+np.sin(aa*7)*2)*.5)[...,None]*(np.array([.66,.43,.10])*(1-ss(.15,.5,rr))[...,None]+np.array([.42,.27,.07])*ss(.15,.5,rr)[...,None]);ey=np.where((rr<.52)[...,None],ir,.05);ey=ey*(1-np.exp(-((rr-.52)/.05)**2)*.85)[...,None];ey=np.where((rr<.20)[...,None],.006,ey);S.c[1904:2044,600:740]=ey;S.o[1904:2044,600:740]=[1,.07,0];S.at['eye']=(600,1904,140,140)
fur=lambda k,x,c,box,q=1.:S.lay(k,np.clip(np.asarray(Image.fromarray((c[box[1]:box[3],box[0]:box[2]]*255).astype('u1')).resize((160,136),Image.LANCZOS)).astype(float)/255*GR*q,0,1),x,1904,.86,1.1)
fur('tawny',760,SI,(760,120,920,256));fur('cream',930,SI,(740,345,880,385));fur('dark',1100,SI,(2020,132,2090,162));fur('chin',1270,hl,(200,770,330,820));fur('ear',1440,hr,(1080-900,120,1180-900,260));fur('flank',1610,SI,(760,330,880,385));fur('thigh',1780,SI,(1300,300,1380,400),.92)
# the lid: thin short hair, darker than the brow, and black along its edge
yy,xx=np.mgrid[0:72,0:72];rr=np.hypot(xx-36,yy-36)/72;c=np.asarray(Image.fromarray((SI[300:380,1300:1380]*255).astype('u1')).resize((72,72),Image.LANCZOS)).astype(float)/255*GR;S.lay('lid',np.clip((c*.5+.5*c.mean(2,keepdims=True)*[1.12,.98,.84])*.66*(1-.85*ss(.35,.39,rr))[...,None],0,1),0,1972,.86,.8)
# ---- what is put on. At(u,v,l,jaw): a place in the head plate, in metres as the sculpt has it: the jaw open
O=Body();O.B=[['root',None,[0,0,0]]]+[[b[0],'root',sc.metres(np.array([b[1:]],float))[0].tolist()] for b in rg.B]
def At(u,v,l,jaw=False):
 p=np.array([hx(u),hy(v)])
 if jaw:a=np.radians(-sc.OPEN);d=p-sc.HINGE;p=np.array([np.cos(a)*d[0]-np.sin(a)*d[1],np.sin(a)*d[0]+np.cos(a)*d[1]])+sc.HINGE
 return sc.metres(np.array([[p[0],p[1],l*HK]]))[0]
def Dr(d,jaw=False):# a direction, given in metres' axes
 d=np.array(d,float)
 if jaw:a=np.radians(sc.OPEN);d=np.array([d[0],d[1]*np.cos(a)-d[2]*np.sin(a),d[1]*np.sin(a)+d[2]*np.cos(a)])
 return un(d)
hk=HK*K;ec=At(430,404,137);O.B.append(['LidL','root',ec.tolist()]);er=47*hk
def cap(c,r,ax,lo,hi,bone,key,rows,cols,flip=1):# part of a ball round an axis; the tile lies on it as a disc
 ax=un(np.array(ax,float));x=un(np.cross([0,1,0],ax));y=np.cross(ax,x);a=np.linspace(lo,hi,rows)[:,None];f=np.linspace(0,2*np.pi,cols+1)[None];d=ax*np.cos(a)[...,None]+(x*np.cos(f)[...,None]+y*np.sin(f)[...,None])*np.sin(a)[...,None];q=a/np.pi*1.0;U=S.uv(key,.5+np.cos(f)*q,.5-np.sin(f)*q);j=(np.arange(rows-1)[:,None]*(cols+1)+np.arange(cols)).ravel();O.add((c+d*r).reshape(-1,3),d.reshape(-1,3),U.reshape(-1,2),np.r_[np.c_[j,j+1,j+cols+1],np.c_[j+1,j+cols+2,j+cols+1]],bone)
gz=un(np.array([.52,.02,.85]));cap(ec,er,gz,0,1.75,'Head','eye',*((5,10) if LITE else (9,16)));cap(ec,er*1.03,un(np.array([.30,1.,-.22])),0,1.32,'LidL','lid',*((4,10) if LITE else (8,16)))
for k,(a,b_,c,L,r,jw) in enumerate(((206,733,58,36,13,0),(238,742,76,20,9,0),(300,752,92,26,12,0),(345,748,100,30,14,0),(385,736,108,18,10,0),(192,750,44,40,12,1),(290,770,76,20,10,1),(330,768,84,26,12,1),(372,758,92,24,12,1))):thorn(O,S,At(a,b_,c,jw),Dr((.02,1 if jw else -1,-.10 if k not in(0,5) else .06),jw),L*hk,r*hk,'Jaw' if jw else 'Head','tooth',4 if LITE else 7,Dr((0,0,-1),jw)*L*hk*2.2)
for j in range(0 if LITE else 3):
 for jw in(0,1):thorn(O,S,At(164 if not jw else 190,728 if not jw else 752,8+15*j,jw),Dr((0,1 if jw else -1,.05),jw),11*hk,6.5*hk,'Jaw' if jw else 'Head','tooth',5)
side_n=[len(O.P)]# so far: mirrored later
for i in range(0 if LITE else 13):a=i%4;b_=i//4;thorn(O,S,At(200+b_*34,640+a*22,118+b_*16+6*a),un(np.array([1,-.10-.13*a+.07*b_,.18-.30*b_])),R.uniform(.20,.34),.0013,'Head','hair',3,(0,-.16,-.10))
for i in range(0 if LITE else 4):thorn(O,S,At(360+i*14,318,120+i*14),un(np.array([.45,1,.5-.1*i])),R.uniform(.10,.16),.0011,'Head','hair',3,(0,-.1,-.1))
for X0,B_,w0 in((606,'PawL',82),(1386,'ToeL',84)):
 for d,q in((-33,8),(-11.5,-1),(11.5,-1),(33,8)):p=sc.metres(np.array([[X0-46+q-11,692,w0+d*1.06]]))[0];thorn(O,S,p,(d*.004,-.62,1),.020,.0070,B_,'claw',3 if LITE else 6,(0,-.35,0))
# tufts: short locks that lie with the coat and stand off it only at their points. On the skin of the body, each with the weights of the corner it grows from
E=[]
def tuft(k,key,L,r,lay,lift,bone=None):# k: a corner of the body; lay: which way it lies
 p,nk=P[k],N[k];d=un(np.array(lay,float)-nk*(np.array(lay,float)@nk)+nk*lift);x,y,ww,hh=S.at[key];S.at['_']=(x+R.randint(0,40),y+R.randint(0,60),ww-44,64);a=len(O.P);tube(O,S,[p-nk*.006,p+d*L*.5+nk*L*.04,p+d*L*1.0],np.array([1,.8,.05])*r,'Head','_',3,.7);E.append((len(O.P)-1,k))
X,Y,w=px.T;u=105+(X-112)/HK;v=600+(Y-190)/HK;l=w/HK
def grow(m,c,key,L,r,lay,lift):
 k=np.flatnonzero(m);k=R.choice(k,min(c,len(k)),replace=False)
 for i in k:tuft(i,key,R.uniform(*L),r,lay+R.normal(0,.12,3),lift)
grow((X>1985)&(X<2092),16 if LITE else 110,'dark',(.06,.11),.010,np.array([0,-.05,-1.]),.06)
ntuft=len(O.P);tg=len(O.P);tube(O,S,[At(470,735,0,1)+[0,.004,0],At(380,742,0,1)+[0,.010,0],At(280,752,0,1)+[0,.010,0],At(215,748,0,1)+[0,.008,0],At(196,748,0,1)+[0,.005,0]],[.030,.036,.036,.030,.010],'Jaw','mouth',10,.42)
# ---- all of it: the left half, its mirror, and what stands in the middle
def soft(W4):o=np.argsort(-W4,1)[:,:4];w=np.take_along_axis(W4,o,1);return o+1,w/w.sum(1,keepdims=True)
names=[b[0] for b in O.B];jb,wb_=soft(WG);p=[P[V]];nr=[N[V]];uv=[np.c_[TX[:,0]/SW,TX[:,1]/SH]];J=[jb[V]];Wt=[wb_[V]];T_=[T];o=len(V);own=dict(E);off=0
for i in range(ntuft):
 m=len(O.P[i]);p.append(O.P[i]);nr.append(O.N[i]);uv.append(O.U[i]);T_.append(O.I[i]-off+o)
 if i in own:J.append(np.tile(jb[own[i]],(m,1)));Wt.append(np.tile(wb_[own[i]],(m,1)))
 else:q=np.zeros((m,4),int);q[:,0]=O.J[i];J.append(q);q=np.zeros((m,4));q[:,0]=1;Wt.append(q)
 off+=m;o+=m
p,nr,uv,J,Wt,T_=[np.concatenate(q) for q in(p,nr,uv,J,Wt,T_)];flip={i:i for i in range(len(names)*2)};B=[list(b) for b in O.B]
for i,b in enumerate(O.B):
 if b[0].endswith('L') and b[0]!='Chest':flip[i]=len(B);B.append([b[0][:-1]+'R','root',[-b[2][0],b[2][1],b[2][2]]])
fl=np.array([flip[i] for i in range(len(names))]);n0=len(p);P2=np.r_[p,p*[-1,1,1]];N2=np.r_[nr,nr*[-1,1,1]];U2=np.r_[uv,uv];J2=np.r_[J,fl[J]];W2=np.r_[Wt,Wt];I2=np.r_[T_,T_[:,::-1]+n0]
m=len(O.P[ntuft]);q=np.zeros((m,4),int);q[:,0]=O.J[ntuft];qq=np.zeros((m,4));qq[:,0]=1;I2=np.r_[I2,O.I[ntuft]-off+len(P2)];P2=np.r_[P2,O.P[ntuft]];N2=np.r_[N2,O.N[ntuft]];U2=np.r_[U2,O.U[ntuft]];J2=np.r_[J2,q];W2=np.r_[W2,qq]
# its left ear is torn
c=At(716,70,345);d=np.linalg.norm((P2-c)*[1,1,.5],axis=1);k=(d<.045)&(P2[:,0]>.1);P2[k]-=np.array([1.,1.1,0])*((.045-d[k])*.9)[:,None]
c=np.cross(P2[I2[:,1]]-P2[I2[:,0]],P2[I2[:,2]]-P2[I2[:,0]]);bad=(c*N2[I2].sum(1)).sum(1)<0;I2[bad]=I2[bad][:,::-1]
pt=lambda b,u,v,l,jw=False:[b,*At(u,v,l,jw).tolist()];j=lambda X,Y,w=0:sc.metres(np.array([[X,Y,w]],float))[0].tolist()
for k,a,t in(('p',P2,'f4'),('n',N2,'f4'),('uv',U2,'f4'),('i',I2,'u4'),('j',J2,'u1'),('w',W2,'f4')):np.asarray(a).astype(t).tofile(W+'low_'+k+'.bin')
json.dump({'bones':B,'kind':KIND,'points':{'nose':pt('Head',110,620,0),'mouth':pt('Head',170,740,0),'back':['Mid',*j(880,86)],'tailtip':['Tail6',*j(2090,148)]},'height':1.5,'length':2.9,'ball':[0,.8,-.4,3.2]},open(W+'rest.json','w'));S.save(W+KIND);print('bones',len(B),'triangles',len(I2),'corners',len(P2))
