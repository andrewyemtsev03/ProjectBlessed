# The gold chest, built by hand in millimetres: +X to its right as it looks at you, +Y up, +Z its front. Only the angel comes from elsewhere (1_angel.mjs).
#   python 2_shape.py workfolder        writes shape.pkl: every piece with its corners, triangles, normals, own coordinates (for the paint), and unwraps them into one square
# A piece may be a copy of another (rivets, mirrored scrolls, the second angel): it then shares its patch of the picture.
import bpy,bmesh,sys,os,math,pickle
import numpy as np
from PIL import Image
from scipy import ndimage as nd
W_=sys.argv[1];HERE=os.path.dirname(os.path.abspath(__file__));sin,cos,pi=math.sin,math.cos,math.pi
bpy.ops.wm.read_factory_settings(use_empty=True)
rng=np.random.default_rng(41)
W,D,SEAM,PIN=650.,380.,530.,(530.,-407.)   # half width and depth of the oak, height of the seam, hinge pin (y,z)
UP,RISE=58.,300.                            # the lid: straight that far, then an ellipse that high
P=[]                                        # all pieces
def piece(name,part,mat,V,F,L=None,half=None,dens=1.,sharp=42,of=None,M=None,hi=None):
 """V n,3 mm; F m,3; L the piece's own coordinates; half its half sizes; dens how fine its paint is; of: copy of that piece with the matrix M (4,4)"""
 q=dict(name=name,part=part,mat=mat,V=np.asarray(V,float),F=np.asarray(F,int),L=np.asarray(L if L is not None else V,float),half=np.asarray(half if half is not None else (0,0,0),float),dens=dens,sharp=sharp,of=of,M=np.eye(4) if M is None else M,hi=hi,id=len(P));P.append(q);return q
def T(x=0,y=0,z=0):M=np.eye(4);M[:3,3]=(x,y,z);return M
def S(x=1,y=1,z=1):return np.diag([x,y,z,1.])
def R(ax,deg):
 a=math.radians(deg);c,s=cos(a),sin(a);M=np.eye(4);i,j={'x':(1,2),'y':(2,0),'z':(0,1)}[ax];M[i,i]=c;M[i,j]=-s;M[j,i]=s;M[j,j]=c;return M
def put(V,M):return np.asarray(V)@M[:3,:3].T+M[:3,3]
def flip(F,M):return F[:,::-1] if np.linalg.det(M[:3,:3])<0 else F
def copy(q,M,part=None,name=None,dens=None):
 """a copy of a piece already made, placed anew: q was made with q['M'], so M replaces it"""
 base=q if q['of'] is None else P[q['of']];rel=M@np.linalg.inv(base['M']);return piece(name or base['name'],part or base['part'],base['mat'],put(base['V'],rel),flip(base['F'],rel),base['L'],base['half'],of=base['id'],M=M,sharp=base['sharp'])
def bm_out(bm):
 bmesh.ops.triangulate(bm,faces=bm.faces[:]);bm.verts.index_update();V=np.array([v.co[:] for v in bm.verts]);F=np.array([[v.index for v in f.verts] for f in bm.faces]);bm.free();return V,F
def boxV(w,h,d,r=3,seg=1,cut=(1,1,1)):
 bm=bmesh.new();bmesh.ops.create_cube(bm,size=1)
 for v in bm.verts:v.co=(v.co.x*w,v.co.y*h,v.co.z*d)
 if r:bmesh.ops.bevel(bm,geom=bm.edges[:],offset=min(r,.45*min(w,h,d)),segments=seg,affect='EDGES',profile=.5)
 bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:]);return bm_out(bm)
def box(part,mat,x,y,z,w,h,d,r=3,seg=1,name='box',dens=1.,M=None,bend=None):
 V,F=boxV(w,h,d,r,seg);L=V.copy();M=T(x,y,z)@(np.eye(4) if M is None else M);return piece(name,part,mat,put(V,M),F,L,(w/2,h/2,d/2),dens,M=M)
def lathe(prof,n=16,flutes=0,depth=0.):
 V=[];F=[];m=len(prof);k=n*(2 if flutes else 1)
 for r,y,*fl in prof:
  for j in range(k):
   a=2*pi*j/k;q=r-(depth if flutes and fl and fl[0] and j%2 else 0);V.append((q*sin(a),y,q*cos(a)))
 for i in range(m-1):
  for j in range(k):
   a,b,c,d=i*k+j,i*k+(j+1)%k,(i+1)*k+(j+1)%k,(i+1)*k+j;F+=[(a,b,c),(a,c,d)]
 for i,o in ((0,0),(m-1,1)):
  if prof[i][0]>.01:
   V.append((0,prof[i][1],0));c=len(V)-1
   for j in range(k):a,b=i*k+j,i*k+(j+1)%k;F.append((c,a,b) if o else (c,b,a))
 return np.array(V),np.array(F)
def tube(pts,r,n=8,closed=True):
 pts=np.asarray(pts,float);m=len(pts);V=[];F=[];up=None
 for i in range(m):
  t=pts[(i+1)%m]-pts[i-1] if closed or 0<i<m-1 else (pts[1]-pts[0] if i==0 else pts[-1]-pts[-2]);t/=np.linalg.norm(t)
  if up is None:up=np.cross(t,(0,0,1) if abs(t[2])<.8 else (0,1,0))
  up=up-t*(up@t);up/=np.linalg.norm(up);s=np.cross(t,up);rr=r[i] if np.ndim(r) else r
  for j in range(n):a=2*pi*j/n;V.append(pts[i]+rr*(cos(a)*up+sin(a)*s))
 for i in range(m if closed else m-1):
  for j in range(n):a,b,c,d=i*n+j,i*n+(j+1)%n,((i+1)%m)*n+(j+1)%n,((i+1)%m)*n+j;F+=[(a,b,c),(a,c,d)]
 return outward(np.array(V),np.array(F))
def outward(V,F):
 a,b,c=V[F[:,0]],V[F[:,1]],V[F[:,2]];return (V,F[:,::-1]) if np.einsum('ij,ij->',a-V.mean(0),np.cross(b-a,c-a))<0 else (V,F)
def plate(pts,d,r=2.,holes=()):
 """an outline in x,y standing d high to +z, its rim rounded off"""
 cu=bpy.data.curves.new('p','CURVE');cu.dimensions='2D';cu.fill_mode='FRONT' if False else 'BOTH';cu.extrude=(d-2*r)/2 if d>2*r else .01;cu.bevel_depth=r;cu.bevel_resolution=0;cu.offset=-r
 for loop in (pts,*holes):
  s=cu.splines.new('POLY');s.points.add(len(loop)-1);s.use_cyclic_u=True
  for p,q in zip(s.points,loop):p.co=(q[0],q[1],0,1)
 o=bpy.data.objects.new('p',cu);bpy.context.scene.collection.objects.link(o);me=o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh();bm=bmesh.new();bm.from_mesh(me);bmesh.ops.remove_doubles(bm,verts=bm.verts[:],dist=.01);bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:]);V,F=bm_out(bm);bpy.data.objects.remove(o);V[:,2]+=d/2;return outward(V,F)
def slab(prof,nrm,x0,x1,t0,t1,taper=0):
 """a strip that follows a line of (z,y) with the ways out nrm; from x0 to x1, from t0 to t1 above the line. Own coordinates: along, across, up"""
 m=len(prof);s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(prof,axis=0),axis=1))];V=[];L=[];F=[];b=2. if np.max(t1)-np.min(t0)>5 and x1-x0>12 else 0
 f0=t0 if np.ndim(t0) else np.full(m,t0);f1=t1 if np.ndim(t1) else np.full(m,t1);xc=(x0+x1)/2
 ring=[(x0,0,0),(x0,1,-b),(x0+b,1,0),(x1-b,1,0),(x1,1,-b),(x1,0,0)] if b else [(x0,0,0),(x0,1,0),(x1,1,0),(x1,0,0)];k=len(ring)
 for i in range(m):
  for x,o,e in ring:h=(f1[i]+e if o else f0[i]);z,y=prof[i]+nrm[i]*h;V.append((x,y,z));L.append((s[i]-s[-1]/2,x-xc,h))
 for i in range(m-1):
  for j in range(k):a,b_,c,d=i*k+j,i*k+(j+1)%k,(i+1)*k+(j+1)%k,(i+1)*k+j;F+=[(a,b_,c),(a,c,d)]
 for i in (0,m-1):
  for j in range(1,k-1):F.append((i*k,i*k+j,i*k+j+1) if i else (i*k,i*k+j+1,i*k+j))
 V,F=outward(np.array(V),np.array(F));return V,F,np.array(L),(s[-1]/2,(x1-x0)/2,1)
def line(a0,a1,n,off=0,rz=D,ry=RISE,up=UP):
 """along the lid from angle a0 to a1 (0 the front edge of the round part, 180 the back one). Below 0 and above 180 the straight part, in millimetres"""
 Q=[];N=[]
 for a in np.linspace(a0,a1,n):
  t=math.radians(min(180,max(0,a)));z,y=rz*cos(t),up+ry*sin(t);nn=np.array([cos(t)/rz,sin(t)/ry]);nn/=np.linalg.norm(nn);
  if a<0:y+=a
  if a>180:y-=(a-180)
  Q.append((z,SEAM+y));N.append(nn)
 return np.array(Q)+off*np.array(N),np.array(N)
# ---------------------------------------------------------------- reliefs out of ref/relief.png (brightness is height)
RL=np.asarray(Image.open(HERE+'/ref/relief.png').convert('L'),float)/255
CELL=dict(corner=(0,0),spray=(1,0),fan=(2,0),fleur=(0,1),long=(1,1),coin=(2,1))
def simplify(V,F,n):
 me=bpy.data.meshes.new('d');me.from_pydata(V.tolist(),[],F.tolist());o=bpy.data.objects.new('d',me);bpy.context.scene.collection.objects.link(o);m=o.modifiers.new('d','DECIMATE');m.ratio=min(1,n/len(F));e=o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh();bm=bmesh.new();bm.from_mesh(e);v,f=bm_out(bm);bpy.data.objects.remove(o);return v,f
def relief(kind,size,high,tris,cut=.17,step=2):
 """size: how tall it is in mm (or wide, if negative); high: how far it stands out"""
 cx,cy=CELL[kind];ch,cw=RL.shape[0]//2,RL.shape[1]//3;H=nd.gaussian_filter(RL[cy*ch:(cy+1)*ch,cx*cw:(cx+1)*cw],1.2)
 m=H>cut;ys,xs=np.where(m);y0,y1,x0,x1=ys.min(),ys.max(),xs.min(),xs.max();k=size/(y1-y0) if size>0 else -size/(x1-x0);X0,Y0=(x0+x1)/2,(y0+y1)/2
 g=H[::step,::step];n,w=g.shape;h=np.clip((g-cut)/(H.max()-cut),-.5,1);out={};V=[];F=[]
 def vert(i,j):
  if (i,j) not in out:out[(i,j)]=len(V);V.append(((j*step-X0)*k,(Y0-i*step)*k,high*max(h[i,j],0)**.62))
  return out[(i,j)]
 def edge(a,b):
  key=(min(a,b),max(a,b))
  if key not in out:
   (i,j),(p,q)=key;t=h[i,j]/(h[i,j]-h[p,q]);out[key]=len(V);V.append((((j+(q-j)*t)*step-X0)*k,(Y0-(i+(p-i)*t)*step)*k,0.))
  return out[key]
 for i in range(n-1):
  for j in range(w-1):
   if h[i:i+2,j:j+2].max()<=0:continue
   for tri in (((i,j),(i+1,j),(i+1,j+1)),((i,j),(i+1,j+1),(i,j+1))):
    ins=[h[a]>0 for a in tri];c=sum(ins)
    if c==3:F.append([vert(*a) for a in tri])
    elif c==1:a=ins.index(True);t=tri[a:]+tri[:a];F.append([vert(*t[0]),edge(t[0],t[1]),edge(t[0],t[2])])
    elif c==2:a=ins.index(False);t=tri[a:]+tri[:a];e,f=edge(t[0],t[1]),edge(t[0],t[2]);F+=[[e,vert(*t[1]),vert(*t[2])],[e,vert(*t[2]),f]]
 V=np.array(V);F=np.array(F);s=V[:,2]<=0;V[s,2]=-3.
 lo=simplify(V,F,tris);return lo,(V,F)
def orn(part,kind,M,size,high,tris,mat='gilt',dens=1.35):
 (v,f),(hv,hf)=relief(kind,size,high,tris);return piece('orn_'+kind,part,mat,put(v,M),flip(f,M),v,(1,1,high),dens,sharp=70,M=M,hi=(put(hv,M),flip(hf,M)))
# ---------------------------------------------------------------- rivets
def dome(r,h,n=8):
 V,F=lathe([(r*1.0,0),(r*.86,h*.55),(r*.48,h*.90),(0.01,h)],n);keep=[f for f in F if not all(V[i][1]<.01 for i in f)];return put(V,R('x',90)),np.array(keep)
rv,rf=dome(12,8.5);dV,dF=lathe([(12,-.5),(12,0)]+[(12*cos(a)**.8,8.5*sin(a)) for a in np.linspace(.05,1.55,14)],40);dV=put(dV,R('x',90));RIV=[];turn={'z':np.eye(4),'-z':R('y',180),'x':R('y',90),'-x':R('y',-90),'y':R('x',-90)}
def rivet(part,x,y,z,face='z',s=1.,M=None):
 M=(T(x,y,z)@turn[face] if M is None else M)@S(s,s,s)
 if len(RIV)<5:q=piece('rivet',part,'rivet',put(rv,M),rf,rv,(12,12,8.5),1.7,sharp=80,M=M);q['hi']=(put(dV,M),dF);RIV.append(q);return q
 return copy(RIV[int(rng.integers(5))],M@R('z',float(rng.integers(8))*45),part=part)
# ================================================================ the body
b='body'
for s,w,off in ((1,2*W-6,0),(-1,2*W-6,0)):
 for j in range(4):box(b,'oak',0,28+59+j*121-2,s*(D-13),w,117.5,26,3.5,name='plank',dens=.85,M=R('z',float(rng.uniform(-.12,.12))))
for s in (1,-1):
 for j in range(4):box(b,'oak',s*(W-13),28+59+j*121-2,0,26,117.5,2*D-56,3.5,name='plank_side',dens=.85)
for s in (1,-1):box(b,'pit',0,268,s*(D-24),2*W-20,500,6,0,name='pit',dens=.12);box(b,'pit',s*(W-24),268,0,6,500,2*D-40,0,name='pit',dens=.12)
box(b,'pit',0,22,0,2*W-20,8,2*D-20,0,name='pit',dens=.1)
for y,h in ((44,64),(497,62)):
 for s in (1,-1):
  box(b,'gold',0,y,s*(D+6),2*W+26,h,14,3.5,name='band_long',dens=1.15);box(b,'gold',s*(W+6),y,0,14,h,2*D+2,3.5,name='band_side')
  for x in (-525,-385,-215,-75 if y<99 or s<0 else -110,75 if y<99 or s<0 else 110,215,385,525):
   if s<0 and y>99 and abs(x)>500:continue
   rivet(b,x,y,s*(D+13),'z' if s>0 else '-z')
  for z in (-235,-80,80,235):rivet(b,s*(W+13),y,z,'x' if s>0 else '-x')
for sx in (1,-1):
 for sz in (1,-1):
  box(b,'gold',sx*(W-22),271,sz*(D+4),72,392,12,3.5,name='post');box(b,'gold',sx*(W+4),271,sz*(D-29),12,392,70,3.5,name='post')
  for y in (150,270,390):
   if sz<0:rivet(b,sx*(W-22),y,-(D+10),'-z',.9)
   rivet(b,sx*(W+10),y,sz*(D-26),'x' if sx>0 else '-x',.9)
 # the feet at the back
 x,z=sx*(W-18),-(D-18);box(b,'gold',x,88,z,118,108,118,4,name='foot');box(b,'gold',x,17,z,146,34,146,5,name='foot_base');box(b,'gold',x,150,z,136,20,136,5,name='foot_top')
orn_foot=orn(b,'fan',T(W-18,88,-(D-18)-59)@R('y',180),62,7,220);copy(orn_foot,T(-(W-18),88,-(D-18)-59)@R('y',180))
for sx in (1,-1):copy(orn_foot,T(sx*(W-18+59),88,-(D-18))@R('y',90*sx))
# rim round the mouth
for s in (1,-1):box(b,'gold',0,SEAM-4,s*(D-19),2*W+20,10,50,2.5,name='rim');box(b,'gold',s*(W-19),SEAM-4,0,50,10,2*D-80,2.5,name='rim')
# ---- front scrolls, mirrored; the back's long ones; the small ones on the sides
c1=orn(b,'corner',T(-452,268,D+1),296,17,1500);copy(c1,T(452,268,D+1)@S(-1,1,1))
c2=orn(b,'spray',T(-166,152,D+1),-176,14,720);copy(c2,T(166,152,D+1)@S(-1,1,1))
c3=orn(b,'long',T(330,212,-D-1)@R('y',180),-520,16,1500);copy(c3,T(-330,212,-D-1)@R('y',180)@S(-1,1,1))
c4=orn(b,'fleur',T(0,188,-D-1)@R('y',180),208,17,800)
for sx in (1,-1):
 for t in (1,-1):copy(c2,T(sx*(W+1),148,t*172)@R('y',90*sx)@S(t*sx*.93,.93,.9)@R('z',18))
# ---- ring handles
V,F=lathe([(50,0),(50,7),(42,11),(20,14),(0.01,14)],20)
for sx in (1,-1):
 M=T(sx*W,372,0)@R('z',-90*sx)
 if sx>0:h1=piece('rose',b,'gold',put(V,M),F,V,(50,14,50),1.2,M=M)
 else:copy(h1,M)
 for k in range(4):a=pi/4+k*pi/2;rivet(b,sx*(W+8),372+36*sin(a),36*cos(a),'x' if sx>0 else '-x',.62)
 pts=[(0,17*cos(t),15*sin(t)) for t in np.linspace(0,2*pi,12,False)];pts=[(p[0]+0,p[1],p[2]) for p in pts]
 e,ef=tube([(18+13*cos(t),13*sin(t),0) for t in np.linspace(0,2*pi,10,False)],7.5,7);M=T(sx*(W+6),372,0)@S(sx,1,1)
 if sx>0:h2=piece('eye',b,'gold',put(e,M),ef,e,(1,1,1),1.2,sharp=80,M=M)
 else:copy(h2,M)
 e,ef=tube([(0,-78+80*cos(t),78*sin(t)) for t in np.linspace(0,2*pi,28,False)],[10.5+1.2*sin(3*t) for t in np.linspace(0,2*pi,28,False)],9);M=T(sx*(W+32),370,0)@S(sx,1,1)@R('z',4)
 if sx>0:h3=piece('ring',b,'gold',put(e,M),ef,e,(1,1,1),1.2,sharp=80,M=M)
 else:copy(h3,M)
# ---- columns, pedestals and angels at the front corners
ANG=.572;TURN=-66.;PX,PZ=722.,414.;PY=152.
def raw(n):return np.fromfile(f'{W_}/angel_{n}_p.bin','f4').reshape(-1,3).astype(float),np.fromfile(f'{W_}/angel_{n}_i.bin','u4').reshape(-1,3).astype(int)
al,ali=raw('low');ah,ahi=raw('high');a0=ah[:,1].min();MA=T(PX,PY-5,PZ)@R('y',TURN)@S(1000*ANG,1000*ANG,1000*ANG)@T(0,-a0,0)
aw=put(ah,MA);hand=aw[(ah[:,2]>.21)&(ah[:,1]-a0>.60)&(ah[:,1]-a0<.72)];CX,CZ=(hand[:,0].min()*.45+hand[:,0].max()*.55),hand[:,2].mean();CAP=float(np.percentile(hand[:,1],12))
print('hand rests at',CX,CZ,CAP,'angel top',aw[:,1].max(),'reach x',aw[:,0].min(),aw[:,0].max(),'z',aw[:,2].min(),aw[:,2].max())
A1=piece('angel',b,'angel',put(al,MA),ali,al,(1,1,1),1.25,sharp=180,M=MA,hi=(aw,ahi));copy(A1,S(-1,1,1)@MA)
col=[(33,58,0),(33,72,0),(25,80,0),(25,86,1),(24,CAP-66,1),(24,CAP-60,0),(29,CAP-55,0),(29,CAP-48,0),(25,CAP-43,0),(28,CAP-32,0),(37,CAP-14,0),(37,CAP-3,0),(34,CAP,0)]
V,F=lathe(col,12,12,4.2);C1=piece('column',b,'gold',put(V,T(CX,0,CZ)),F,V,(40,CAP,40),1.25,sharp=35,M=T(CX,0,CZ));copy(C1,T(-CX,0,CZ))
for sx in (1,-1):
 q=box(b,'gold',sx*CX,33,CZ,84,54,84,4,name='col_base',dens=1.2) if sx>0 else copy(q,T(-CX,33,CZ)@S(-1,1,1))
 z=PZ+6
 for y,w,h,r in ((17,206,34,5),(83,178,102,4),(143,202,22,5)):
  if sx>0:u=box(b,'gold',PX,y,z,w,h,w,r,name='ped',dens=1.2)
  else:u=[p for p in P if p['name']=='ped' and p['of'] is None and abs(p['half'][1]*2-h)<.1][0];copy(u,T(-PX,y,z)@S(-1,1,1))
 for s1 in (1,-1):rivet(b,sx*PX+s1*74,120,z+89,'z',.55);rivet(b,sx*PX+s1*74,48,z+89,'z',.55)
 if sx>0:f1=orn(b,'fan',T(PX,82,z+89),66,8,260)
 else:copy(f1,T(-PX,82,z+89)@S(-1,1,1))
 copy(f1,T(sx*(PX+89),82,z)@R('y',90*sx))
# ---- the hanging ends of the two straps, with their buckles
def strapline(n,tail=1):
 ys=np.linspace(514,6,n);z=[D+16+(0 if y>120 else ((120-y)/120)**2*22*tail) for y in ys];Q=np.array([(a,y) for a,y in zip(z,ys)]);t=np.gradient(Q,axis=0);t/=np.linalg.norm(t,axis=1)[:,None];return Q,np.stack([-t[:,1],t[:,0]],1)
Q,N=strapline(15);V,F,L,hf=slab(Q,N,-35,35,0,7)
tip=V[:,1]<8;V[tip,0]*=1;end=V[tip];V[tip,1]-=26*(1-abs(V[tip,0])/35)
st=piece('hang',b,'hide',put(V,T(300,0,0)),F,L,hf,1.15,M=T(300,0,0));copy(st,T(-300,0,0)@S(-1,1,1))
def rrect(w,h,r=12,k=3):return [(sx*(w-r)+r*cos(a+q*pi/2),sy*(h-r)+r*sin(a+q*pi/2),0) for q,(sx,sy) in enumerate(((1,1),(-1,1),(-1,-1),(1,-1))) for a in np.linspace(0,pi/2,k+1)]
for sx in (1,-1):
 for nm,v,f,M in (('buckle',*tube(rrect(47,36),7,7),T(300*sx,330,D+30)),('tongue',*tube([(0,38,3),(0,10,7),(0,-22,6),(0,-42,2)],[4.5,4.5,4,2.5],6,False),T(300*sx,330,D+30))):
  if sx>0:q=piece(nm,b,'gold',put(v,M),f,v,(1,1,1),1.3,sharp=80,M=M)
  else:copy([p for p in P if p['name']==nm][0],M)
 V,F=boxV(80,30,15,5)
 M=T(300*sx,262,D+21)
 if sx>0:kp=piece('keeper',b,'hide',put(V,M),F,V,(40,15,7.5),1.2,M=M)
 else:copy(kp,M)
# ---- the lock plate, and the torn ribbon tied to it
sh=[(-66,72),(-54,80),(54,80),(66,72),(66,-38),(58,-52),(30,-66),(0,-82),(-30,-66),(-58,-52),(-66,-38)]
V,F=plate(sh,9);piece('lock',b,'gold',put(V,T(0,378,D+13)),F,V,(66,80,9),1.3);
for x,y in ((-52,64),(52,64),(-52,-34),(52,-34)):rivet(b,x,378+y,D+22,'z',.7)
box(b,'gold',0,378,D+12,96,120,14,2,name='lock_back',dens=.4)
nx,ny=22,26;G=[]
hem=[0]+[float(rng.uniform(-1,1)) for _ in range(nx-1)]+[0]
def rag(u,v):
 long=300+34*sin(u*9+.6)+26*hem[int(round(u*nx))]+30*(abs(u-.35)<.12)-46*(abs(u-.62)<.05);w=30+44*v**.7+8*sin(v*7);y=334-v*long;x=(u-.5)*w+9*sin(v*3.1)+4*sin(v*8+1);z=D+31+(8*sin(u*13+v*2.2)+4*sin(u*23+v*5))*min(1,.35+v)+12*v-5*v*v;return (x,y,z)
V=np.array([rag(i/nx,j/ny) for j in range(ny+1) for i in range(nx+1)]);F=[];k=nx+1
gone=lambda i,j:(j>=ny-6 and i in (5,14) and j>ny-6+(i==14)*2) or (j>ny-4 and i in (9,18)) or (i in (11,) and 11<=j<=12)
for j in range(ny):
 for i in range(nx):
  if gone(i,j):continue
  a,c,d,e=j*k+i,j*k+i+1,(j+1)*k+i+1,(j+1)*k+i;F+=[(a,e,d),(a,d,c)]
F=np.array(F);n=len(V);L=np.array([((i/nx-.5)*70,-j/ny*300,0) for j in range(ny+1) for i in range(nx+1)]);u=np.unique(F);re=-np.ones(n,int);re[u]=range(len(u));V,L,F=V[u],L[u],re[F];n=len(V)
rg=piece('ribbon',b,'rag',V,F,L,(35,150,1),1.2,sharp=180);copy(rg,T(0,0,-1.6),name='ribbon');P[-1]['F']=P[-1]['F'][:,::-1]
V,F=tube([(0+20*cos(t),8*sin(t),9*sin(t*2)*.3) for t in np.linspace(0,2*pi,10,False)],[10+2*sin(t*3) for t in np.linspace(0,2*pi,10,False)],7);piece('knot',b,'rag',put(V,T(0,336,D+34)),F,V,(1,1,1),1.2,sharp=180)
# ---- hinges: the lower leaves, their three knuckles
leaf=[(-62,0),(62,0),(62,-52),(46,-66),(34,-66),(30,-98),(0,-138),(-30,-98),(-34,-66),(-46,-66),(-62,-52)]
V,F=plate(leaf,9);PINY,PINZ=PIN;HX=(430,0,-430)
kn=lambda w:put(lathe([(9.5,-w/2),(11.5,-w/2+1.5),(11.5,w/2-1.5),(9.5,w/2)],12)[0],R('z',90));_,kf=lathe([(9.5,-1),(11.5,0),(11.5,1),(9.5,2)],12)
for i,x in enumerate(HX):
 M=T(x,SEAM-15,-(D+13))@R('y',180)
 if i==0:g1=piece('leaf_low',b,'gold',put(V,M),F,V,(62,70,9),1.25,M=M);g2=orn(b,'fleur',T(x,SEAM-72,-(D+22))@R('y',180)@S(1,-1,1),84,7,300)
 else:copy(g1,M);copy(g2,T(x,SEAM-72,-(D+22))@R('y',180)@S(1,-1,1))
 for u,y in ((-50,-14),(50,-14),(0,-120)):rivet(b,x+u,SEAM-15+y,-(D+22),'-z',.62)
 for u,w,p in ((-46,27,b),(0,31,b),(46,27,b),(-24,15,'lid'),(24,15,'lid')):
  v=kn(w);M=T(x+u,PINY,PINZ);key='kn%d%s'%(w,p)
  m=[q for q in P if q['name']==key]
  if m:copy(m[0],M,name=key+'c')
  else:piece(key,p,'gold',put(v,M),kf[:,::-1] if False else kf,v,(w/2,11,11),1.3,sharp=50,M=M)
  if p==b:box(b,'gold',x+u,PINY-13,-(D+17),w-1,14,12,1,name='web',dens=.6)
  else:box('lid','gold',x+u,PINY+13,-(D+17),w-1,14,12,1,name='web',dens=.6)
# ================================================================ the lid (built shut)
l='lid'
edge=np.linspace(-4,184,11)
for j in range(10):
 a,c=edge[j]+.45,edge[j+1]-.45
 if j==0:a=-UP+4
 if j==9:c=180+UP-4
 Q,N=line(a,c,5 if 0<j<9 else 6);V,F,L,h=slab(Q,N,-W+30,W-30,-24,float(rng.uniform(-1.2,1.2)));piece('plank_lid',l,'oak',V,F,L[:,[1,0,2]],(W-30,h[0],1),.9)
Q,N=line(-UP+4,180+UP-4,26);V,F,L,h=slab(Q,N,-W+34,W-34,-26,-8);c=V[F].mean(1)-(0,SEAM+60,0);nn=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]);F=F[(nn*c)[:,1:].sum(1)>0];piece('pit_lid',l,'pit',V,F,L,h,.1)# its outside alone: far away its inside would show through the gold leaf
def gleam(rz,ry,y0):return line(0,180,18,0,rz,ry,y0)
for s in (1,-1):
 box(l,'gold',0,SEAM+33,s*(D+5),2*W+24,62,14,3.5,name='band_lid',dens=1.15);box(l,'gold',s*(W+5),SEAM+33,0,14,62,2*D,3.5,name='band_lid_side')
 for x in (-540,-405,-195,-110,110,195,405,540):
  if s>0 or abs(abs(x)-405)>1:rivet(l,x,SEAM+33,s*(D+12),'z' if s>0 else '-z')
 for z in (-240,-80,80,240):rivet(l,s*(W+12),SEAM+33,z,'x' if s>0 else '-x')
 # the rounded end: boards, a gold arch on its face and one over its edge
 Q,_=line(0,180,20,-6);poly=[(z,y) for z,y in Q];n=len(poly);V=np.array([(s*(W-10),y,z) for z,y in poly]+[(s*(W-10),SEAM+UP-2,0)]);F=np.array([(n,i,i+1) for i in range(n-1)]);V,F=(V,F) if s<0 else (V,F[:,::-1])
 a,c_,d_=V[F[0]];F=F if np.cross(c_-a,d_-a)[0]*s>0 else F[:,::-1];piece('end_oak',l,'oak',V,F,V[:,[2,1,0]]-(0,SEAM+180,0),(D,170,1),1,sharp=30)
 Q,N=line(-20,200,26);m=len(Q);Vv=[];Ff=[]
 for i in range(m):
  for t,xx in ((2,W-14),(2,W+4),(0,W+6.5),(-46,W+6.5),(-49,W+4),(-49,W-14)):z,y=Q[i]+N[i]*t;Vv.append((s*xx,y,z))
 for i in range(m-1):
  for j in range(5):q=i*6+j;Ff+=[(q,q+1,q+7),(q,q+7,q+6)]
 V=np.array(Vv);F=np.array(Ff);nn=np.cross(V[F[4,1]]-V[F[4,0]],V[F[4,2]]-V[F[4,0]]);F=F if nn[0]*s>0 else F[:,::-1]
 arc=np.r_[0,np.cumsum(np.linalg.norm(np.diff(Q,axis=0),axis=1))];L=np.array([(arc[i]-arc[-1]/2,t,0) for i in range(m) for t in (24,24,22,-22,-24,-24)]);piece('arch_face',l,'gold',V,F,L,(arc[-1]/2,24,1),1)
 for a in (18,42,66,90,114,138,162):
  q,nn=line(a,a+1,2);z,y=q[0]-nn[0]*23;rivet(l,s*(W+6),y,z,'x' if s>0 else '-x',.85)
 Q,N=line(-2,182,24);x0,x1=sorted((s*(W-78),s*(W+6)));V,F,L,h=slab(Q,N,x0,x1,-3,11);piece('arch_top',l,'gold',V,F,L,h,1)
 for a in (12,36,62,90,118,144,168):
  q,nn=line(a,a+1,2);z,y=q[0]+nn[0]*10.5;an=math.degrees(math.atan2(nn[0][1],nn[0][0]));rivet(l,0,0,0,M=T(s*(W-36),y,z)@R('x',-an))
fe=orn(l,'fan',T(W-10,SEAM+186,0)@R('y',90),188,13,900);copy(fe,T(-W+10,SEAM+186,0)@R('y',-90))
# the three straps
for x,w in ((-300,37),(0,40),(300,37)):
 Q,N=line(-54,183,30);n=len(Q);t=np.linspace(0,1,n);lift=np.interp(t,[0,.17,.30,.84,1],[14,14,2.5,2.5,2.5]);V,F,L,h=slab(Q,N,x-w,x+w,lift-3,lift+7)
 if x>0:copy(so,T(300,0,0),name='strap')
 else:
  q=piece('strap',l,'hide',V,F,L,h,1.1,M=T(x,0,0));so=q if x<0 else None or q
  if x<0:keep=q
 if x==0:so=keep
 for a in (-28,10,34,60,86,112,138,162):
  q,nn=line(a,a+1,2);z,y=q[0]+nn[0]*(21 if a<9 else np.interp((a+54)/237,[0,.17,.30,.84,1],[14,14,2.5,2.5,2.5])+6.5);an=math.degrees(math.atan2(nn[0][1],nn[0][0]));rivet(l,0,0,0,M=T(x,y,z)@R('x',-an)@S(.8,.8,.8))
# upper leaves of the hinges
up=[(x,-y*.93) for x,y in leaf][::-1];V,F=plate(up,9)
for i,x in enumerate(HX):
 M=T(x,SEAM+15,-(D+12))@R('y',180)
 if i==0:g3=piece('leaf_up',l,'gold',put(V,M),F,V,(62,70,9),1.25,M=M);g4=orn(l,'fan',T(x,SEAM+66,-(D+21))@R('y',180),62,7,300)
 else:copy(g3,M);copy(g4,T(x,SEAM+66,-(D+21))@R('y',180))
 for u,y in ((-50,14),(50,14),(0,112)):rivet(l,x+u,SEAM+15+y,-(D+21),'-z',.62)
# the hasp: a plate on the lid, a barrel, and the slotted tongue that hangs over the lock
V,F=plate([(-84,30),(-76,38),(76,38),(84,30),(84,-20),(76,-28),(-76,-28),(-84,-20)],10,2.5);M=T(0,SEAM+37,D+19);piece('hasp_plate',l,'gold',put(V,M),F,V,(84,33,10),1.3,M=M)
for x in (-68,68):rivet(l,x,SEAM+42,D+29,'z',.9)
v=put(lathe([(9,-54),(12,-52),(12,52),(9,54)],12)[0],R('z',90));piece('hasp_barrel',l,'gold',put(v,T(0,SEAM+26,D+36)),lathe([(9,-54),(12,-52),(12,52),(9,54)],12)[1],v,(54,12,12),1.3,sharp=50)
ton=[(-34,14),(34,14),(34,-92),(27,-108),(27,-148),(18,-164),(-18,-164),(-27,-148),(-27,-108),(-34,-92)];slot=[(-13,-66),(-13,-122),(-7,-130),(7,-130),(13,-122),(13,-66),(7,-58),(-7,-58)]
V,F=plate(ton,11,2.5,(slot,));piece('tongue_hasp',l,'gold',put(V,T(0,SEAM+20,D+30)),F,V,(34,90,11),1.4)
v,f=tube(rrect(33,33,14),7.5,7);piece('hasp_ring',l,'gold',put(v,T(0,SEAM-88,D+45)@R('x',-6)),f,v,(1,1,1),1.4,sharp=80)
for x,y in ((-20,6),(20,6),(0,-26)):rivet(l,x,SEAM+18+y-8,D+41,'z',.55)
# gold leaf inside, and the frame round its mouth
rz,ry=D-34,RISE-30;Q,N=line(0,180,22,0,rz,ry,UP-4);Q=np.r_[[(rz,SEAM+4)],Q,[(-rz,SEAM+4)]];n=len(Q);xs=np.linspace(-W+34,W-34,15);V=[];F=[];L=[];arc=np.r_[0,np.cumsum(np.linalg.norm(np.diff(Q,axis=0),axis=1))]
for i in range(n):
 for x in xs:
  k=2.6*sin(x*.021+i*1.3)+2.2*sin(x*.047-i*.8);z,y=Q[i];c=np.array([z,y-(SEAM+90)]);c/=np.linalg.norm(c);V.append((x,y-c[1]*k*(0<i<n-1),z-c[0]*k*(0<i<n-1)));L.append((x,arc[i]-arc[-1]/2,0))
w=len(xs)
for i in range(n-1):
 for j in range(w-1):a=i*w+j;F+=[(a,a+w+1,a+1),(a,a+w,a+w+1)]
V,F=np.array(V),np.array(F);c=V[F].mean(1)-(0,SEAM+60,0);nn=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]);F=F if (nn*c).sum()<0 else F[:,::-1];piece('gleam',l,'leaf',V,F,L,(W-34,arc[-1]/2,1),.7,sharp=180)
for s in (1,-1):
 m=len(Q);V=np.array([(s*(W-38),SEAM+4+(y-SEAM-4)*1.02,z*1.02) for z,y in Q]+[(s*(W-38),SEAM+60,0)]);F=np.array([(m,i,i+1) for i in range(m-1)]+[(m,m-1,0)]);nn=np.cross(V[F[3,1]]-V[F[3,0]],V[F[3,2]]-V[F[3,0]]);F=F if nn[0]*s<0 else F[:,::-1];piece('gleam_end',l,'leaf',V,F,V[:,[2,1,0]]-(0,SEAM+180,0),(D,180,1),.85,sharp=30)
 box(l,'gold',0,SEAM+6,s*(D-19),2*W+18,9,48,2.5,name='rim_lid');box(l,'gold',s*(W-19),SEAM+6,0,48,9,2*D-78,2.5,name='rim_lid')
# ================================================================ the inside: padded velvet, rolled over the rim
i_='interior';IW,ID,TOP=W-44,D-44,SEAM-3
def pad(n,m,f,nm):
 V=np.array([f(i/n,j/m) for j in range(m+1) for i in range(n+1)]);k=n+1;F=np.array([t for j in range(m) for i in range(n) for a in (j*k+i,) for t in ((a,a+1,a+k+1),(a,a+k+1,a+k))]);L=np.array([(i/n*1000,j/m*300,0) for j in range(m+1) for i in range(n+1)]);c=V[F].mean(1)-(0,V[:,1].mean(),0);nn=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]);F=F if (nn*c).sum()<0 else F[:,::-1];piece(nm,i_,'velvet',V,F,L,(1,1,1),.55,sharp=180)
def wall(half,off,ax,s):
 def f(u,v):
  a=(u*2-1)*half;puff=11*abs(sin(u*pi*(4 if ax=='x' else 3)))**.6*sin(min(1,v*1.25)*pi)**.5 if 0<v<.8 else 0;y=TOP-v*300+(5 if v<.02 else 0);r=off-(0 if v<.02 else 9+puff)
  return (a,y,s*r) if ax=='x' else (s*r,y,a)
 return f
for s in (1,-1):pad(20,7,wall(IW,ID+2,'x',s),'velvet');pad(12,7,wall(ID,IW+2,'z',s),'velvet')
# ================================================================ the heap: a bed that is coins only in its paint, real coins lying over it
hx,hz=IW-12,ID-12
def heap(x,z):
 u,v=abs(x)/hx,abs(z)/hz;e=max(0,1-u**2.6)*max(0,1-v**2.6);return SEAM-138+96*e**.75+9*sin(x*.013+1)*cos(z*.017)+6*sin(x*.031-z*.02)
n,m=26,14;V=np.array([(-hx+2*hx*i/n,heap(-hx+2*hx*i/n,-hz+2*hz*j/m)-9,-hz+2*hz*j/m) for j in range(m+1) for i in range(n+1)]);k=n+1;F=np.array([t for j in range(m) for i in range(n) for a in (j*k+i,) for t in ((a,a+k+1,a+1),(a,a+k,a+k+1))]);piece('bed','coins','bed',V,F,V[:,[0,2,1]],(hx,hz,1),.5,sharp=180)
CR,CT=26.,4.6
def coin(n,bottom):
 V=[];F=[]
 for r,y in ((CR,-CT/2),(CR,CT/2),(CR-3.5,CT/2+.5)):V+=[(r*sin(2*pi*j/n),y,r*cos(2*pi*j/n)) for j in range(n)]
 for i in range(2):
  for j in range(n):a,b_,c,d=i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j;F+=[(a,b_,c),(a,c,d)]
 for j in range(1,n-1):F.append((2*n,2*n+j,2*n+j+1))
 if bottom:F+=[(0,j+1,j) for j in range(1,n-1)]
 return np.array(V),np.array(F)
cv,cf=coin(10,False);lv,lf=coin(22,True);TYPES=[];pts=[];tries=0
while len(pts)<175 and tries<20000:
 tries+=1;x,z=rng.uniform(-hx+26,hx-26),rng.uniform(-hz+26,hz-26);near=sum(math.hypot(x-a,z-c)<CR*1.02 for a,c in pts)
 if near<2 and not any(math.hypot(x-a,z-c)<CR*.55 for a,c in pts):pts.append((x,z))
def lie(x,z,up=0,tilt=13):
 e=6;gx,gz=(heap(x+e,z)-heap(x-e,z))/2/e,(heap(x,z+e)-heap(x,z-e))/2/e;return T(x,heap(x,z)+up,z)@R('z',math.degrees(math.atan(gx))+rng.uniform(-tilt,tilt))@R('x',-math.degrees(math.atan(gz))+rng.uniform(-tilt,tilt))@R('y',rng.uniform(0,360))
for i,(x,z) in enumerate(pts):
 M=lie(x,z,rng.uniform(-3,5),20 if i%6==0 else 11)
 if len(TYPES)<6:TYPES.append(piece('coin','coins','coin',put(cv,M),cf,cv,(CR,CT,CR),1.5 if len(TYPES)<2 else 1.,sharp=30,M=M))
 else:copy(TYPES[int(rng.integers(6))],M)
loose=[(-60,150),(95,60),(-190,-30),(210,150),(10,-90),(330,-20),(-330,110),(-110,30)];LOOSE=[]
for i,(x,z) in enumerate(loose):
 M=lie(x,z,10,15);LOOSE.append(M)
 if i==0:lc=piece('loose','coin_0','coin',lv,lf,lv,(CR,CT,CR),1.6,sharp=30)
top=max(heap(x,z) for x in range(-300,301,20) for z in range(-200,201,20))+9
# the snow on the lid: a crust of its own, so that it can slide off when the lid goes up. Lies thicker behind, torn at the edges, not in the paint
def crust():
 n,m=120,54;xs=np.linspace(-W+4,W-4,n);an=np.linspace(38,152,m);g=np.random.default_rng(12);a=nd.gaussian_filter(g.random((m+20,n+20)),(3.2,5))[10:-10,10:-10];a=(a-a.mean())/a.std();c=nd.gaussian_filter(g.random((m+20,n+20)),1.3)[10:-10,10:-10];c=(c-c.mean())/c.std();ii,jj=np.mgrid[0:m,0:n];e=np.minimum(np.minimum(jj,n-1-jj)/5,1)
 b_=nd.gaussian_filter(g.random((m+20,n+20)),(1.9,2.6))[10:-10,10:-10];b_=(b_-b_.mean())/b_.std();h=(.72*a+.40*b_+.20*c+1.0*np.cos(np.radians(an-112)*1.9)[:,None]-1.05+np.minimum(0,e-1)*2)
 lab,num=nd.label(h>0)
 for q in range(1,num+1):
  if (lab==q).sum()<150:h[lab==q]=-.02-.3*h[lab==q]
 global FALL;FALL=(h,xs,an)
 up={};V=[];F=[]
 def at(i,j,hh):
  Q,N=line(np.interp(i,range(m),an),181,2);z,y=Q[0]+N[0]*hh;return (np.interp(j,range(n),xs),y,z)
 def vert(i,j):
  if (i,j) not in up:up[(i,j)]=len(V);V.append(at(i,j,3+19*min(1,h[i,j]/1.1)**.8+1.*c[i,j]))
  return up[(i,j)]
 def edge(p,q):
  k=(min(p,q),max(p,q))
  if k not in up:(i,j),(s_,t_)=k;t=h[i,j]/(h[i,j]-h[s_,t_]);up[k]=len(V);V.append(at(i+(s_-i)*t,j+(t_-j)*t,-2.))
  return up[k]
 for i in range(m-1):
  for j in range(n-1):
   for tri in (((i,j),(i+1,j),(i+1,j+1)),((i,j),(i+1,j+1),(i,j+1))):
    ins=[h[q]>0 for q in tri];k=sum(ins)
    if k==3:F.append([vert(*q) for q in tri])
    elif k==1:q=ins.index(True);t=tri[q:]+tri[:q];F.append([vert(*t[0]),edge(t[0],t[1]),edge(t[0],t[2])])
    elif k==2:q=ins.index(False);t=tri[q:]+tri[:q];x,y=edge(t[0],t[1]),edge(t[0],t[2]);F+=[[x,vert(*t[1]),vert(*t[2])],[x,vert(*t[2]),y]]
 V=np.array(V);F=np.array(F);v,f=simplify(V,F,2600);nn=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]);f=f if nn[:,1].sum()>0 else f[:,::-1];return v,f
CRUST=crust()
NODES=dict(hinge=(0,PINY,PINZ),seam_l=(-(W-20),SEAM+1,D+12),seam_r=(W-20,SEAM+1,D+12),glow=(0,SEAM-20,0),heap_top=(0,heap(0,0)+9,0))
# ================================================================ what nobody can ever see goes: backs of boards and bands, what sits inside something else. Rays from every triangle, the lid by itself and the rest without it
from mathutils.bvhtree import BVHTree
from mathutils import Vector
g_=rng.normal(size=(34,3));RAY=g_/np.linalg.norm(g_,axis=1)[:,None]
def tree(L):
 V=np.concatenate([q['V'] for q in L]);o=0;F=[]
 for q in L:F.append(q['F']+o);o+=len(q['V'])
 return BVHTree.FromPolygons(V.tolist(),np.concatenate(F).tolist())
TREE={k:tree([q for q in P if (q['part']=='lid')==k and not q['part'].startswith('coin_')]) for k in (False,True)};seen={}
for q in P:
 if q['name'] in ('angel','ribbon','pit','pit_lid') or q['part'].startswith('coin_'):continue
 V,F=q['V'],q['F'];tr=TREE[q['part']=='lid'];a,b_,c=V[F[:,0]],V[F[:,1]],V[F[:,2]];n=np.cross(b_-a,c-a);n/=np.linalg.norm(n,axis=1)[:,None]+1e-9;ok=seen.setdefault(q['id'] if q['of'] is None else q['of'],np.zeros(len(F),bool));m=np.linalg.det((q['M'])[:3,:3])<0
 for f in np.where(~ok)[0]:
  for w in ((.34,.33,.33),(.86,.07,.07),(.07,.86,.07),(.07,.07,.86),(.48,.48,.04),(.04,.48,.48),(.48,.04,.48)):
   p=Vector(a[f]*w[0]+b_[f]*w[1]+c[f]*w[2]+n[f]*.15);D_=RAY[RAY@n[f]>.12]
   if any(tr.ray_cast(p,Vector(r),4000.)[0] is None for r in D_) and not (q['part']!='lid' and p.y<2):ok[f]=True;break
was=sum(len(q['F']) for q in P)
for q in P:
 k=seen.get(q['id'] if q['of'] is None else q['of'])
 if k is not None:q['F']=q['F'][k]
P=[q for q in P if len(q['F'])];re_={q['id']:i for i,q in enumerate(P)}
for q in P:q['id']=re_[q['id']];q['of']=None if q['of'] is None else re_[q['of']]
print('hidden triangles gone:',was-sum(len(q['F']) for q in P))
# ================================================================ normals: corners are split where the surface turns sharply, large faces weigh more
def shade(V,F,deg):
 V4=np.round(V,3);_,w=np.unique(V4,axis=0,return_inverse=True);w=w.reshape(-1);a,b_,c=V[F[:,0]],V[F[:,1]],V[F[:,2]];n=np.cross(b_-a,c-a);ar=np.linalg.norm(n,axis=1);ok=ar>1e-7;F=F[ok];n=n[ok]/ar[ok][:,None];ar=ar[ok];co=cos(math.radians(deg));at={}
 for f in range(len(F)):
  for k in range(3):at.setdefault(w[F[f,k]],[]).append(f)
 N=np.zeros((len(F),3,3))
 for f in range(len(F)):
  for k in range(3):
   fs=np.array(at[w[F[f,k]]]);g=fs[n[fs]@n[f]>=co] if deg<180 else fs;s=(n[g]*ar[g][:,None]).sum(0);z=np.linalg.norm(s);N[f,k]=s/z if z>1e-3*ar[f] else n[f]
 return F,N
for q in P:
 if q['of'] is None:q['F'],q['N']=shade(q['V'],q['F'],q['sharp'])
# ================================================================ unwrap the masters into one square: by the faces' ways, sized by how fine their paint is
me=bpy.data.meshes.new('all');vs=[];fs=[];who=[];o=0
masters=[q for q in P if q['of'] is None]
for q in masters:
 _,w=np.unique(np.round(q['V'],3),axis=0,return_inverse=True);k=1.;vs.append(q['V']*q['dens']+(0,0,0));fs.append(q['F']+o);who+=[q['id']]*len(q['F']);o+=len(q['V'])
 q['off']=o
me.from_pydata(np.concatenate(vs).tolist(),[],np.concatenate(fs).tolist());ob=bpy.data.objects.new('all',me);bpy.context.scene.collection.objects.link(ob);bpy.context.view_layer.objects.active=ob;ob.select_set(True)
bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.smart_project(angle_limit=math.radians(66),island_margin=0,area_weight=.6,scale_to_bounds=False)
bpy.ops.uv.select_all(action='SELECT');bpy.ops.uv.average_islands_scale();bpy.ops.uv.pack_islands(rotate=True,margin_method='FRACTION',margin=.0011,shape_method='CONCAVE')
bpy.ops.object.mode_set(mode='OBJECT');uv=np.empty(len(me.loops)*2,'f4');me.uv_layers[0].data.foreach_get('uv',uv);uv=uv.reshape(-1,3,2);who=np.array(who);assert len(uv)==len(who)
for q in masters:q['UV']=uv[who==q['id']].astype(float)
for q in P:
 if q['of'] is None:continue
 m=P[q['of']];rel=q['M']@np.linalg.inv(m['M']) if q['name']!='ribbon' else np.eye(4);f=np.linalg.det(rel[:3,:3])<0;fl=f or q['name']=='ribbon';A=np.linalg.inv(rel[:3,:3]);N=m['N']@A;N/=np.linalg.norm(N,axis=2)[:,:,None]
 q['F'],q['N'],q['UV']=(m['F'][:,::-1],N[:,::-1]*(-1 if q['name']=='ribbon' else 1),m['UV'][:,::-1]) if fl else (m['F'],N,m['UV'])
a=uv[:,1]-uv[:,0];c=uv[:,2]-uv[:,0];print('square filled',round(float(abs(a[:,0]*c[:,1]-a[:,1]*c[:,0]).sum()/2),3))
t={}
for q in P:t[q['part']]=t.get(q['part'],0)+len(q['F'])
print(t,sum(t.values()),'pieces',len(P),'masters',len(masters));by={}
for q in P:by[q['name']]=by.get(q['name'],0)+len(q['F'])
print(sorted(by.items(),key=lambda x:-x[1])[:14])
CRUST=(CRUST[0],*shade(*CRUST,180));print('snow',len(CRUST[1]));pickle.dump(dict(FALL=FALL,P=P,CRUST=CRUST,NODES=NODES,LOOSE=LOOSE,PIN=PIN,SEAM=SEAM),open(W_+'/shape.pkl','wb'))
