# The moths: one sheet with four wing patterns, a near moth, a far one, a crust of settled ones. Imported by lantern.py, which sits some of them in the cage.
#   python moth.py ref/moths.png outfolder [workfolder]
# Metres, head to +Z, back up (+Y), wings along X, 12 cm from tip to tip. The picture of a moth is its right half seen from above, so that one shape carries all four patterns: move the u,v by .5 to change it.
import sys,os,numpy as np
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','hand'))
from PIL import Image
from scipy.ndimage import distance_transform_edt,binary_erosion,gaussian_filter as G
import glb
PX=.06/367;CELL=512;S=1.15;PAD=14;TOP=66                 # metres and texels for a pixel of the picture
AXIS=((389,75),(1147,75),(388,567),(1147,568))            # where the body's middle and the wing tips are, moth by moth
unit=lambda a:a/np.maximum(np.linalg.norm(a,axis=-1,keepdims=True),1e-12);ss=lambda a,b,x:(lambda q:q*q*(3-2*q))(np.clip((np.asarray(x,float)-a)/(b-a),0,1));lin=lambda c:np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4);sr=lambda c:np.where(c<=.0031308,c*12.92,1.055*np.maximum(c,1e-9)**(1/2.4)-.055)
def sheet(f):
 a=np.asarray(Image.open(f).convert('RGB')).astype('f4')/255;O=np.zeros((CELL*2,CELL*2,3),'f4')
 for k,(cx,ty) in enumerate(AXIS):
  y0=ty-75+TOP;w=int((CELL)/S)+1;h=w;c=a[max(y0,0):y0+h,cx-w-20:cx+w+20];mid=w+20 if cx-w-20>=0 else cx;x0=max(cx-w-20,0);c=a[max(y0,0):y0+h,x0:cx+w];mid=cx-x0
  half=c[:,mid:mid+w];half=np.pad(half,((0,max(0,h-half.shape[0])),(0,max(0,w-half.shape[1])),(0,0)),constant_values=1)
  bg=half.min(-1);m=bg<.86;m=binary_erosion(m,iterations=2,border_value=1);m[:, :3]|=bg[:, :3]<.9;m[:,372:]=False;ii=distance_transform_edt(~m,return_distances=False,return_indices=True);q=lin(half)[ii[0],ii[1]];d=distance_transform_edt(~m)[...,None];q=np.where(d>5,np.stack([G(q[...,i],7) for i in range(3)],-1)*.25+q[m].mean(0)*.25,q)      # between the wings it goes dark, so a far one keeps its shape
  l=q@np.array([.3,.6,.1]);want=(.050,.120,.085,.092)[k];q=l[...,None]+(q-l[...,None])*(.30,.32,.32,.30)[k];q=q/l[m].mean()*want;q*=np.array([.95,.99,1.05])
  im=np.stack([np.asarray(Image.fromarray(q[...,i].astype('f4')).resize((int(w*S),int(h*S)),Image.LANCZOS)) for i in range(3)],-1);cell=np.zeros((CELL,CELL,3),'f4');yy=np.clip(np.arange(CELL),0,im.shape[0]-1);xx=np.clip(np.arange(CELL)-PAD,0,im.shape[1]-1);cell=im[yy][:,xx];r,co=divmod(k,2);O[r*CELL:(r+1)*CELL,co*CELL:(co+1)*CELL]=cell
 return (np.clip(sr(np.clip(O,0,1)),0,1)*255+.5).astype('u1')
uv=lambda x,y:np.stack([(np.abs(x)*S+PAD+.5)/(2*CELL),((y-TOP)*S+.5)/(2*CELL)],-1)         # x: pixels from the middle, y: pixels of the picture's rows, 75 at the tips
HX,HZ=36,205                                                  # the shoulder: pixels out from the middle, row
z=lambda y:(HZ-np.asarray(y,float))*PX                        # rows to metres: head to +Z, the shoulder at 0
# outlines read off the picture: front edge and rear edge from the root to the tip
FF=np.array([[30,172],[95,162],[160,136],[225,108],[290,85],[335,75],[362,80]],float);FB=np.array([[30,232],[95,243],[165,245],[230,246],[285,240],[325,190],[362,92]],float)
HF=np.array([[30,226],[100,236],[170,238],[230,240],[268,254]],float);HB=np.array([[34,300],[70,348],[118,378],[180,372],[262,292]],float)
def strip(F,B,n,m,kind):       # a wing: n steps out, m steps from the front edge to the rear
 t=np.linspace(0,1,n+1);k=np.linspace(0,1,len(F));f=np.stack([np.interp(t,k,F[:,i]) for i in (0,1)],1);b=np.stack([np.interp(t,k,B[:,i]) for i in (0,1)],1);v=np.linspace(0,1,m+1);p=f[:,None]*(1-v[None,:,None])+b[:,None]*v[None,:,None];out=np.clip((p[...,0]-HX)/(365-HX),0,1);arch=(.085*np.sin(np.pi*np.clip(v,0,1))[None]*(1-.6*out)+.05*np.sin(np.pi*out))*60*PX/.6      # it is not a board: a little arched along and across
 P=np.stack([p[...,0]*PX,arch*(1 if kind==0 else .7)-(.0012 if kind else 0),z(p[...,1])],-1).reshape(-1,3);U=uv(p[...,0],p[...,1]).reshape(-1,2);q=m+1;i=(np.arange(n)[:,None]*q+np.arange(m)[None]).ravel();T=np.stack([i,i+1,i+q,i+1,i+q+1,i+q],1).reshape(-1,3);W=np.stack([np.ones(p.shape[:2]),out,np.full(p.shape[:2],float(kind)),np.broadcast_to(v,p.shape[:2])],-1).reshape(-1,4);return P,U,T,W
BODY=np.array([[118,1.5,0],[132,26,-1],[150,30,0],[172,41,3],[205,46,5],[240,42,3],[275,37,0],[320,41,-2],[370,41,-3],[420,35,-4],[460,21,-5],[487,3,-6]],float)      # row, half width, height of its middle; pixels
def body(rows,sides,flat=.86):
 b=BODY[rows];V=[];U=[];g=np.arange(sides+1)/sides*2*np.pi+np.pi/2;tri=1-np.abs(((g-np.pi/2)/np.pi)%2-1);
 for y,w,h in b:c,s=np.cos(g),np.sin(g);V.append(np.stack([c*w*PX,(h+s*w*flat)*PX,np.full(len(g),z(y))],1));U.append(uv(np.abs(np.where(np.abs(c)<1e-6,0,w*(1-np.abs(1-2*tri))*.9)),np.full(len(g),y)))
 q=sides+1;i=(np.arange(len(b)-1)[:,None]*q+np.arange(sides)[None]).ravel();return np.concatenate(V),np.concatenate(U),np.stack([i,i+1,i+q,i+1,i+q+1,i+q],1).reshape(-1,3)
def normals(P,F):
 k=np.round(P*1e6).astype('i8');_,ix=np.unique(k,axis=0,return_inverse=True);ix=ix.ravel();n=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]);A=np.zeros((ix.max()+1,3));[np.add.at(A,ix[F[:,j]],n) for j in range(3)];return unit(A[ix])
def moth(fore=(5,2),hind=(4,2),rows=range(12),sides=6,feel=2,legs=True,fur=26,seed=1):
 """the near one by default. Gives P,N,U,F and W: side (-1, 0 body, 1), how far out 0..1, 0 forewing 1 hindwing, 0 front edge .. 1 rear edge"""
 rng=np.random.default_rng(seed);parts=[]
 for side in (1,-1):
  for (a,b,nm,k) in ((FF,FB,fore,0),(HF,HB,hind,1)):
   P,U,T,W=strip(a,b,*nm,k);P=P*[side,1,1];W=W*[side,1,1,1];T=T if side<0 else T[:,[0,2,1]];N=normals(P,T);N*=np.sign(N[:,1:2]);parts.append((P,N,U,T,W))
 P,U,T=body(list(rows),sides);N=normals(P,T);
 if (N*(P-np.stack([P[:,0]*0,P[:,1]*0,P[:,2]],1))).sum()<0:N=-N;T=T[:,[0,2,1]]
 parts.append((P,N,U,T,np.zeros((len(P),4))))
 for side in (1,-1):
  if feel:      # feelers: a leaf-shaped blade each, its picture is the feathered one
   t=np.linspace(0,1,feel+1);cx=16+t*70;cy=140-t*26-10*np.sin(np.pi*t);w=np.array([2.5,6.5,1.])[:len(t)] if feel==2 else np.linspace(3,1,len(t));P=np.concatenate([np.stack([side*cx*PX,(2+16*t)*PX+0*t,z(cy-w)],1),np.stack([side*cx*PX,(2+16*t)*PX,z(cy+w)],1)]);U=np.concatenate([uv(cx,cy-w),uv(cx,cy+w)]);n=len(t);i=np.arange(n-1);T=np.stack([i,i+1,i+n,i+1,i+n+1,i+n],1).reshape(-1,3);T=T if side>0 else T[:,[0,2,1]];parts.append((P,np.tile([0,1.,0],(len(P),1)),U,T,np.zeros((len(P),4))))
  if legs:
   for (x0,y0,x1,y1,x2,y2) in ((18,165,46,138,62,112),(24,195,66,196,84,176),(24,222,58,262,74,298)):   # drawn up close under it
    p=np.array([[x0,-30,y0],[x1,-34,y1],[x2,-50,y2]],float);w=np.array([4.2,3.2,1.2]);P=np.concatenate([np.stack([side*(p[:,0]),p[:,1],p[:,2]+w],1),np.stack([side*(p[:,0]),p[:,1]+w*.5,p[:,2]-w],1)]);P=np.stack([P[:,0]*PX,P[:,1]*PX,z(P[:,2])],1);T=np.array([[0,1,3],[1,4,3],[1,2,4],[2,5,4]]);U=np.tile(uv(np.array([22.]),np.array([395.])),(6,1));parts.append((P,np.tile([0,-1.,0],(6,1)),U,T,np.zeros((6,4))))
 for k in range(fur):   # hair that stands off: shoulders, flanks, the tail's tuft
  tail=k>=fur*.72;y=rng.uniform(150,262) if not tail else rng.uniform(440,482);w=np.interp(y,BODY[:,0],BODY[:,1]);h=np.interp(y,BODY[:,0],BODY[:,2]);a=rng.uniform(-.25,np.pi+.25);d=np.array([np.cos(a),np.sin(a)*.86]);b=np.array([d[0]*w*.9,h+d[1]*w*.9,y]);l=rng.uniform(13,24)*(1.15 if tail else 1);tip=b+np.array([d[0]*l*.55,d[1]*l*.5,l*.95]);t=np.array([-d[1],d[0],0.])*rng.uniform(4,7);Q=np.array([b-t,b+t,tip]);P=np.stack([Q[:,0]*PX,Q[:,1]*PX,z(Q[:,2])],1);U=uv(np.minimum(np.abs(Q[:,0]),w*.9),np.array([y,y,y+l*.6]));parts.append((P,np.tile(unit(np.array([d[0],d[1],-.2])),(3,1)),U,np.array([[0,1,2]]),np.zeros((3,4))))
 return join(parts)
def far():       # a fan for each side, body and all
 L=[]
 for side in (1,-1):
  q=np.array([[0,128],[362,78],[272,268],[122,378],[32,306],[0,487]],float);P=np.stack([side*q[:,0]*PX,np.array([.0045,0,0,-.001,.0005,.0012]),z(q[:,1])],1);T=np.array([[0,2,1],[0,3,2],[0,4,3],[0,5,4]]);T=T if side>0 else T[:,[0,2,1]];out=np.clip((q[:,0]-HX)/(365-HX),0,1);W=np.stack([side*(q[:,0]>HX),out,np.array([0,0,0,1,1,1.]),np.array([0,0,1,1,1,1.])],1);n=np.tile([0,1.,0],(6,1));n[:,0]=side*-.25*out;L.append((P,unit(n),uv(q[:,0],q[:,1]),T,W))
 return join(L)
def join(L):
 o=0;R=[[],[],[],[],[]]
 for p in L:
  for k in range(5):R[k].append(p[k]+o if k==3 else p[k])
  o+=len(p[0])
 m=dict(zip('PNUFW',[np.concatenate(x) for x in R]));P,N,F=m['P'],m['N'],m['F'];bad=(np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]])*N[F[:,0]]).sum(1)<0;F[bad]=F[bad][:,[0,2,1]];return m      # every face looks where its normal looks
def turn(P,o,ax,a):
 a=np.broadcast_to(np.asarray(a,float),(len(P),))[:,None];ax=np.broadcast_to(np.asarray(ax,float),P.shape);v=P-o;return o+v*np.cos(a)+np.cross(ax,v)*np.sin(a)+ax*(v*ax).sum(-1,keepdims=True)*(1-np.cos(a))
def pose(m,beat=0,settle=0,lift=0,only_dir=False):
 """THE FORMULA of the README. beat: how far the wings stand up, radians (+ up, - down). settle 0..1: folded back as it sits. lift: opened from there, radians"""
 P,N,W=m['P'],m['N'],m['W'];s=W[:,0];out,kind,rear=W[:,1],W[:,2],W[:,3];w=np.abs(s)>.5;o=np.stack([s*HX*PX,np.full(len(s),4*PX),np.where(kind>.5,z(250),z(195))],1);Y=np.array([0,1.,0]);Z=np.array([0,0,1.])
 back=np.where(kind>.5,.98,1.38)*settle*s;Q,M=turn(P,o,Y,back),turn(N,0*o,Y,back)
 # then about the body's long axis: the beat, its tips a little behind; as it sits, a low roof
 a=s*(beat*(1-.0*out)-.30*settle+lift);Q=turn(Q,o,Z,a);M=turn(M,0*o,Z,a);Q[:,1]+=np.where(w,settle*np.where(kind>.5,2,13)*PX,0);return np.where(w[:,None],Q,P),np.where(w[:,None],M,N)
def put(m,P,N,R,t,k=1.,pattern=0):return P@np.asarray(R).T*k+t,N@np.asarray(R).T,m['U']+.5*np.array([pattern%2,pattern//2])
def mat(im):return {'name':'moth','base':im,'double':True,'rough':.9}
def crust(n=128,R=.165,seed=4):
 """a crust of settled ones on the plane y=0: each lies on those before it, so that it is thick in the middle and one by one at the rim. extra _LIFT: which way every point goes as its moth opens its wings (times 0..1), and a number 0..1 of its own"""
 rng=np.random.default_rng(seed);m=moth((4,1),(2,1),(0,4,11),4,0,False,0);w=m['W'];Pn=[];Nn=[];Un=[];Fn=[];Ln=[];Cn=[];o=0;H=np.zeros((96,96));g=(np.arange(96)-47.5)*.005;gx,gz=np.meshgrid(g,g,indexing='ij')
 for k in range(n):
  E=[]
  for _ in range(14):r=R*np.sqrt(rng.random());a=rng.uniform(0,2*np.pi);c=np.array([r*np.cos(a),0,r*np.sin(a)]);E.append((.006+.040*(1-(r/R)**2)-H[np.hypot(gx-c[0],gz-c[2])<.018].mean(),*c))      # where the mound is still lowest
  c=np.array(max(E)[1:]);d=np.hypot(gx-c[0],gz-c[2]);u=H[d<.024];c[1]=min(np.quantile(u,.72)+.0062,.052);near=d<.036;q=np.linalg.lstsq(np.column_stack([gx[near],gz[near],np.ones(near.sum())]),H[near],rcond=None)[0];up=unit(np.array([-np.clip(q[0],-.5,.5)+rng.normal(0,.09),1,-np.clip(q[1],-.5,.5)+rng.normal(0,.09)]))
  yaw=rng.normal(0,1.) if rng.random()<.8 else rng.uniform(-np.pi,np.pi);st=rng.choice([1,.86,.60],p=[.56,.26,.18])+rng.normal(0,.03);op=.05+.16*rng.random()+.55*(1-st);P,N=pose(m,0,st,op);P2,_=pose(m,0,st*.7,op+.75);h=np.array([np.sin(yaw),0,np.cos(yaw)]);h=unit(h-up*(h@up));Rm=np.stack([np.cross(up,h),up,h],1);sc=rng.uniform(.80,1.1);pt=int(rng.choice(4,p=[.34,.20,.28,.18]));p,q,u=put(m,P,N,Rm,c,sc,pt);p2,_,_=put(m,P2,N,Rm,c,sc,pt);p[:,1]=np.maximum(p[:,1],.0008)
  for t in p[m['F']]:      # what it covers is that much higher now
   lo=np.floor((t.min(0)[[0,2]]+.24)/.005).astype(int);hi=np.ceil((t.max(0)[[0,2]]+.24)/.005).astype(int);e=t[1:]-t[0];D=e[0,0]*e[1,2]-e[1,0]*e[0,2]
   if abs(D)<1e-9:continue
   X=gx[lo[0]:hi[0]+1,lo[1]:hi[1]+1]-t[0,0];Z=gz[lo[0]:hi[0]+1,lo[1]:hi[1]+1]-t[0,2];i=(X*e[1,2]-e[1,0]*Z)/D;j=(e[0,0]*Z-X*e[0,2])/D;y=t[0,1]+i*e[0,1]+j*e[1,1];v=H[lo[0]:hi[0]+1,lo[1]:hi[1]+1];v[...]=np.where((i>=-.05)&(j>=-.05)&(i+j<=1.05),np.maximum(v,y),v)
  Pn.append(p);Nn.append(q);Un.append(u);Fn.append(m['F']+o);Ln.append(np.column_stack([p2-p,np.full(len(p),rng.random())]));o+=len(p);Cn.append(np.where(np.abs(w[:,0])>.5,.62+.38*ss(0,.55,w[:,1]),.70)*np.where(w[:,2]>.5,.72,1)*rng.uniform(.55,1.05))
 P=np.concatenate(Pn);C=np.concatenate(Cn);ix=np.clip(((P[:,[0,2]]+.24)/.005).astype(int),2,93);over=np.mean([np.maximum(H[ix[:,0]+i,ix[:,1]+j]-P[:,1]-.0015,0) for i in (-2,-1,0,1,2) for j in (-2,-1,0,1,2)],0);C=C*(.10+.90*np.exp(-over/.0042))      # under the others it is dark
 return {'C':np.repeat(C[:,None],3,1),'P':P,'N':np.concatenate(Nn),'U':np.concatenate(Un),'F':np.concatenate(Fn),'L':np.concatenate(Ln)}
if __name__=='__main__':
 src,out=sys.argv[1:3];im=sheet(src);Image.fromarray(im).save(os.path.join(out,'moths.webp'),quality=92,method=6)
 if len(sys.argv)>3:Image.fromarray(im).save(os.path.join(sys.argv[3],'sheet.png'))
 for n,m in (('moth-near',moth()),('moth-far',far())):print(n,len(m['F']),'triangles',len(m['P']),'points',m['P'].min(0).round(4),m['P'].max(0).round(4),glb.write(os.path.join(out,n+'.glb'),[{'name':n,'mat':0,**{k:m[k] for k in 'PNUF'},'extra':{'_FLAP':m['W']}}],[mat(im)],extras={'hinge':[HX*PX,4*PX,float(z(195)),float(z(250))]},name=n)//1024,'kB')
 c=crust();print('moth-crust',len(c['F']),'triangles',c['P'].min(0).round(3),c['P'].max(0).round(3),glb.write(os.path.join(out,'moth-crust.glb'),[{'name':'moth-crust','mat':0,**{k:c[k] for k in 'PNUF'},'extra':{'_LIFT':c['L'],'COLOR_0':c['C']}}],[mat(im)],name='moth-crust')//1024,'kB')
 if len(sys.argv)>3:      # poses to look at
  m=moth();S_=[]
  for i,(b,s,l) in enumerate(((.15,0,0),(.9,0,0),(-.55,0,0),(0,1,0),(0,1,.5),(0,.62,1.1))):P,N=pose(m,b,s,l);S_.append({'name':f'm{i}','mat':0,'P':P+[(i%3-1)*.13,0,(.5-i//3)*.12],'N':N,'U':m['U']+.5*np.array([i%2,i//2%2]),'F':m['F']})
  f=far();P,N=pose(f,.3);S_.append({'name':'f','mat':0,'P':P+[0,0,-.19],'N':N,'U':f['U'],'F':f['F']});glb.write(os.path.join(sys.argv[3],'poses.glb'),S_,[mat(im)]);glb.write(os.path.join(sys.argv[3],'crust.glb'),[{'name':'c','mat':0,**{k:c[k] for k in 'PNUF'},'extra':{'COLOR_0':c['C']}}],[mat(im)])
