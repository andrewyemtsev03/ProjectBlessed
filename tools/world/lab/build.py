# A lab land for the game: painting, where one walks, heights, what the ground is made of, and what lives in it -> work/bench/<land>/
import sys,os;LB=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,LB);sys.path.insert(0,LB+'/../open');os.chdir(LB+'/../open')
import cv2,numpy as np,json
import pack as K,world as w,vigil as v,reading,choir
B='/home/claude/work/bench';L='/home/claude/work/lab/land'
def build(n,cfg,painting=None):
    out=f'{B}/{n}';os.makedirs(out+'/w',exist_ok=True);W=cv2.imread(f'{L}/{n}/walk.png');ink=cv2.resize(cv2.imread(f'{L}/{n}/two.png'),(W.shape[1],W.shape[0]),interpolation=cv2.INTER_AREA);F=reading.Frame((v.X,v.Y),v.W/W.shape[1],W.shape[:2]);RED,GRN=reading.split(W);mh,mw=GRN.shape
    t=W.shape[1]/v.W;Kn=np.zeros((mh,mw),np.uint8)
    for q in(v.CP,v.TW):cv2.fillPoly(Kn,[np.round((q-(v.X,v.Y))*t).astype(int)],1)
    IN=1-Kn;cfg.get('store',{})['K']=Kn;OFF=cfg.get('deep',4);K.OFF=reading.OFF=OFF;Lv=cfg['levels'](F,RED,GRN) if 'levels' in cfg else None;ALL=cv2.fillPoly(IN.copy(),[np.round((v.CP-(v.X,v.Y))*t).astype(int)],1);G=np.zeros((mh,mw),np.float32) if Lv is None else np.where(Lv>-90,Lv,0).astype(np.float32);cfg['fix'](ink,RED,GRN,F)
    # ways that climb: a ribbon through points (u,v on the 1536 picture, height, half width)
    ribs=[]
    for R in cfg.get('ramps',[]):
        P=[(F.world(a*2,b*2,h)+(h,wd)) for a,b,h,wd in R];ribs.append(P)
        for (x0,z0,h0,w0),(x1,z1,h1,w1) in zip(P,P[1:]):
            l=np.hypot(x1-x0,z1-z0);nx,nz=-(z1-z0)/l,(x1-x0)/l;m=max(2,int(l*3))
            for i in range(m):
                a,b=i/m,(i+1.3)/m;q=[]
                for s,sg in((a,1),(b,1),(b,-1),(a,-1)):hh=h0+(h1-h0)*min(s,1);ww=w0+(w1-w0)*min(s,1);u,vv=F.px(x0+(x1-x0)*s+nx*ww*sg,z0+(z1-z0)*s+nz*ww*sg,hh);q.append((u,vv))
                q=np.array(q);M=cv2.fillPoly(np.zeros((mh,mw),np.uint8),[np.round(q).astype(int)],1)[:, :] if 0 else None;x_0,y_0=np.floor(q.min(0)).astype(int);x_1,y_1=np.ceil(q.max(0)).astype(int)+1;s=np.zeros((y_1-y_0,x_1-x_0),np.uint8);cv2.fillPoly(s,[np.round(q-(x_0,y_0)).astype(int)],1);g=G[y_0:y_1,x_0:x_1];hid=RED[y_0:y_1,x_0:x_1]>0;g[(s>0)&~hid]=h0+(h1-h0)*(a+b)/2
    HW,FR=K.HW.copy(),K.FR.copy();N=HW.shape[0];z,x=np.mgrid[0:N,0:N]/2.;x=x-215;z=z-218;pu,pv=F.px(x,z,0);reg=(pu>=0)&(pu<mw)&(pv>=0)&(pv<mh);i=(F.look(ALL,pu,pv)>0).astype(np.float32);m=cv2.GaussianBlur(cv2.erode(i,np.ones((3,3))),(0,0),1.5);HW=(HW*(1-m)).astype(np.float32)
    def scan(x,z): # the ground under a place, where the land has levels: come down along the line of sight until it is met
        H_=np.zeros(x.shape,np.float32);done=np.zeros(x.shape,bool)
        for h in np.arange(0,-OFF+.6,-.12):
            u,w_=F.px(x,z,h);l=F.look(Lv,u,w_,-99.);hit=~done&(l>=h-.13)&(l>-90);H_[hit]=l[hit];done|=hit
            if done.all():break
        return H_,done
    if Lv is not None:hs,dn=scan(x,z);HW=np.where((F.look(ALL,pu,pv)>0)&dn&reg|((pv>=0)&(pu>=0)&(pu<mw)&dn&~((x>-46)&(x<46)&(z>-60)&(z<36))),hs,HW).astype(np.float32)
    def rib(x,z):
        D=np.full(x.shape,99.);Hh=np.zeros(x.shape)
        for P in ribs:
            for (x0,z0,h0,w0),(x1,z1,h1,w1) in zip(P,P[1:]):
                l2=(x1-x0)**2+(z1-z0)**2;s=np.clip(((x-x0)*(x1-x0)+(z-z0)*(z1-z0))/l2,0,1);d=np.hypot(x-x0-(x1-x0)*s,z-z0-(z1-z0)*s)-(w0+(w1-w0)*s);k=d<D;D=np.where(k,d,D);Hh=np.where(k,h0+(h1-h0)*s,Hh)
        return D,Hh
    n2=FR.shape[0];z,x=np.mgrid[0:n2,0:n2]/4.;x=x-215;z=z-218;pu,pv=F.px(x,z,0);town=(x>-46)&(x<46)&(z>-60)&(z<40);Hf=np.zeros(x.shape,np.float32)
    if Lv is not None:
        Hf,_d=scan(x,z);pu,pv=F.px(x,z,Hf);k3=np.ones((3,3));st=(cv2.dilate(Hf,k3)-cv2.erode(Hf,k3))>.95;st=cv2.dilate(st.astype(np.uint8),k3)>0
    ins=F.look(IN,pu,pv)>0;ok=F.look(GRN,pu,pv)>0
    if Lv is not None:ok&=~st&_d
    edge=(pu>12)&(pv>12)&(pu<mw-14)&(pv<mh-4);sheetT=cv2.fillPoly(np.zeros((mh,mw),np.uint8),[np.round((v.TW-(v.X,v.Y))*t).astype(int)],1)
    keep=town|(F.look(sheetT,pu,pv)>0)|(F.look(cv2.fillPoly(np.zeros((mh,mw),np.uint8),[np.round((v.CP-(v.X,v.Y))*t).astype(int)],1),pu,pv)>0);FR=np.where(ins,ok&edge,np.where(keep,FR,0)).astype(np.uint8)
    if ribs:
        D,Hh=rib(x,z);FR=np.where(D<0,1,np.where((D<1.4)&(np.abs(Hh-Hf)>.5),0,FR)).astype(np.uint8);D2,H2=rib(*[a[::2,::2] for a in(x,z)]);HW=np.where(D2<.6,H2,HW).astype(np.float32)
    KH_=HW.copy();HW,FR=choir.ground(HW,FR);HW=HW.astype(np.float32);cfg.get('open',lambda FR:None)(FR);sd=cv2.distanceTransform(FR,cv2.DIST_L2,5)-cv2.distanceTransform(1-FR,cv2.DIST_L2,5);sd=cv2.GaussianBlur(sd*.25,(0,0),1.2)[::2,::2];q=np.clip(np.round((HW+OFF)*64),0,65535).astype(np.uint16);cv2.imwrite(out+'/land.webp',np.dstack([np.clip(sd*24+128,0,255).astype(np.uint8),(q&255).astype(np.uint8),(q>>8).astype(np.uint8)]),[64,101])
    # what the ground is made of: 0 earth 1 salt 2 water 3 wood 4 ash
    kd=cfg['kinds'](ink);z,x=np.mgrid[0:260,0:340]*.5;x=x-90;z=z+34;pu,pv=F.px(x,z,scan(x,z)[0] if Lv is not None else 0);k=F.look(kd,pu,pv).astype(np.uint8);k=np.where(F.look(IN,pu,pv)>0,k,0);cv2.imwrite(out+'/kinds.webp',np.dstack([(k*30).astype(np.uint8)]*3),[64,101])
    D=json.load(open(K.G+'/land.json'));inT=lambda x,z:-60<x<60 and -70<z<44;cc=lambda c:inT(c[0],c[1]) or choir.clear(c[0],c[1]);D['cols']=[c for c in D['cols'] if cc(c)];D['lights']=[l for l in D['lights'] if inT(l[0],l[2]) or choir.clear(l[0],l[2])];D['fx']=[f for f in D['fx'] if inT(f[0],f[2]) or choir.clear(f[0],f[2])];D['hard']=[h for h in D['hard'] if inT(h[0],h[1])];D['shelf']={}
    D['zones']=cfg['zones'](F)+[q for q in D['zones'] if q[0] in('The Drowned Choir','The Singers\u2019 Loft','The South Gate')];D['deep']=OFF;D['lab']={'name':n,'start':[.6,0,43.5],'feel':True,'kinds':{'x':-90,'z':34,'s':2},**cfg['lab'](F)};rm=lambda x,z:sd[int(np.clip((z+218)*2,0,839)),int(np.clip((x+215)*2,0,839))]
    if 'stones' in D['lab']:D['lab']['stones']=[q for q in D['lab']['stones'] if rm(q[0],q[1])>.45]
    json.dump(D,open(out+'/land.json','w'),separators=(',',':'))
    # picture and heights, block by block
    if painting is None:print(n,'data only');return
    P=cv2.imread(painting);tmp='/home/claude/work/lab/tmp_'
    X0,X1,Y0,Y1=0,14336,2048,w.WH;S=np.load(w.O+'/final.npy',mmap_mode='r');C=np.array(S[Y0:Y1,X0:X1]);a=np.array(np.load(w.O+'/hgt.npy',mmap_mode='r')[Y0:Y1,X0:X1]);b=np.array(np.load(w.O+'/kind.npy',mmap_mode='r')[Y0:Y1,X0:X1])
    vis=np.zeros(((Y1-Y0)//8,(X1-X0)//8),np.uint8);TWN=np.array([(690,560),(690,780),(920,975),(1080,1050),(1230,1125),(1400,1070),(1570,900),(1680,790),(1670,600),(1500,540),(1450,330),(1340,270),(1200,330),(960,470),(860,570)])*8.175;cv2.fillPoly(vis,[np.round((TWN-(X0,Y0))/8).astype(int)],1);vis[(v.Y-Y0)//8+2:,:v.W//8-2]=1;fade=np.clip(cv2.distanceTransform(cv2.copyMakeBorder(vis,0,1,1,0,cv2.BORDER_CONSTANT,value=1),cv2.DIST_L2,5)[:-1,1:]*8/210,0,1);fade=fade*fade*(3-2*fade)
    C[v.Y-Y0:v.Y-Y0+v.H,v.X:v.X+v.W]=P;ys,xs=[np.arange(q) for q in(v.H,v.W)];im=cv2.resize(IN,(v.W,v.H),interpolation=cv2.INTER_NEAREST)>0;ra=a[v.Y-Y0:v.Y-Y0+v.H,:v.W];rb=b[v.Y-Y0:v.Y-Y0+v.H,:v.W];
    if OFF!=4:a+=np.uint16((OFF-4)*1000)
    ra[im]=OFF*1000;rb[im]=1;del im
    class Sh: # the plan code speaks in sheet coordinates
        def __init__(s,M):s.M=M;s.shape=(w.WH,w.WW)
        def __getitem__(s,q):r_,c=q;return s.M[r_.start-Y0:r_.stop-Y0,c.start-X0:c.stop-X0]
    A_,B_=Sh(a),Sh(b);F.plan(A_,B_,RED,IN,G);choir.plan(A_,B_);has=[];n1=K.SQ+2*K.AP;Kh=K.HW;K.HW=HW;own=[]
    try:
        for j in range(1,7):
            for i in range(0,7):
                U=np.zeros((2*n1,2*n1,3),np.uint8);Q=U.copy();got=False
                for q in((0,0),(1,0),(0,1),(1,1)):
                    I,J=i*2+q[0],j*2+q[1]
                    if J>12 or I>13:continue
                    x0,y0=I*K.SQ-K.AP,J*K.SQ-K.AP;fx=np.clip((np.arange(x0,x0+n1)-X0)//8,0,fade.shape[1]-1);fy=np.clip((np.arange(y0,y0+n1)-Y0)//8,0,fade.shape[0]-1);f=fade[np.ix_(fy,fx)]
                    if f.max()<=0:continue
                    f=cv2.GaussianBlur(f.astype(np.float32),(0,0),6);xs=np.clip(np.arange(x0-4,x0+n1+4),X0,X1-1);ys=np.clip(np.arange(y0-4,y0+n1+4),Y0,Y1-1);c=C[np.ix_(ys-Y0,xs-X0)];u=cv2.addWeighted(c,1.45,cv2.GaussianBlur(c,(0,0),.8),-.45,0)[4:-4,4:-4];u=(K.lift(u,x0,y0)*f[...,None]).astype(np.uint8)
                    class Cl:
                        def __init__(s,M):s.M=M
                        def __getitem__(s,q):r_,c=q;return s.M[max(0,r_.start-Y0):r_.stop-Y0,max(0,c.start-X0):c.stop-X0]
                    sx=[max(x0-8,X0),min(x0+n1+8,X1)];sy=[max(y0-8,Y0),min(y0+n1+8,Y1)]
                    U[q[1]*n1:q[1]*n1+n1,q[0]*n1:q[0]*n1+n1]=u;Q[q[1]*n1:q[1]*n1+n1,q[0]*n1:q[0]*n1+n1]=K.strip(Pad(a,X0,Y0),Pad(b,X0,Y0),x0,y0,n1,n1);has.append(f'{I}_{J}');got=True
                if got:cv2.imwrite(f'{out}/w/{i}_{j}.webp',U,[64,83]);cv2.imwrite(f'{out}/w/{i}_{j}p.webp',Q,[64,101])
    finally:K.HW=Kh;K.OFF=reading.OFF=4
    json.dump(has,open(out+'/squares.json','w'),separators=(',',':'));f8=np.zeros((w.WH//8,w.WW//8,3),np.uint8);sm=cv2.resize(C,((X1-X0)//8,(Y1-Y0)//8),interpolation=cv2.INTER_AREA);f8[Y0//8:Y0//8+sm.shape[0],:sm.shape[1]]=(K.lift(cv2.resize(sm,None,fx=1,fy=1),0,Y0,8)*fade[...,None][:sm.shape[0],:sm.shape[1]]).astype(np.uint8);cv2.imwrite(out+'/far.webp',cv2.resize(f8,(2432,1584),interpolation=cv2.INTER_AREA),[64,74]);print(n,len(has),'squares')
class Pad: # strip() clips to the sheet; answer from the part held in memory
    def __init__(s,M,X0,Y0):s.M,s.X0,s.Y0=M,X0,Y0
    def __getitem__(s,q):
        r_,c=q;ys=np.clip(np.arange(r_.start,r_.stop)-s.Y0,0,s.M.shape[0]-1);xs=np.clip(np.arange(c.start,c.stop)-s.X0,0,s.M.shape[1]-1);return s.M[np.ix_(ys,xs)]
