# From the shape to the game:   python bake.py outfolder pistol.glb [triangles of one side] [size]
# Thinned, one side unwrapped (its mirror shares the picture), colour, normals, occlusion baked, the handle slimmed for his fist, set into the frame of the hand.
import sys,json,struct,io,numpy as np,xatlas,fast_simplification as fs
from PIL import Image
from scipy.ndimage import map_coordinates,distance_transform_edt,gaussian_filter
from raster import raster
from paint import surface,SIN,COS
OUT,TO=sys.argv[1:3];HALF=int(sys.argv[3]) if len(sys.argv)>3 else 14000;N=int(sys.argv[4]) if len(sys.argv)>4 else 2048
Z=np.load(OUT+'/shape.npz');F=Z['F'];ID=Z['ID'];H=2.5;O=np.array([40.,10.,0.])
SCALE=.00032;MID=np.array([1338/COS,645.,0.]);PITCH=np.radians(4.)   # metres to a pixel; the middle of the wound handle; how far the painter let the muzzle rise
def nor(v,f):
 n=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]);o=np.zeros_like(v)
 for i in range(3):
  for k in range(3):o[:,k]+=np.bincount(f[:,i],n[:,k],len(v))
 return o
def thin(v,f,n):
 used=np.unique(f);m=np.zeros(len(v),int);m[used]=np.arange(len(used));v,f=v[used],m[f];edge=v[:,2]<1e-3
 v,f=fs.simplify(v.astype('f4'),f.astype('i4'),target_count=n,agg=7,preserve_border=True) if len(f)>n else (v,f);v=v.astype('f8')
 e=np.sort(np.r_[f[:,:2],f[:,1:],f[:,[2,0]]],1);u,c=np.unique(e,axis=0,return_counts=True);b=np.unique(u[c==1]);b=b[v[b,2]<4];v[b,2]=0;return v,f.astype('i8')
F1=np.concatenate([F[:,:,:0:-1],F],2);O1=O-[0,0,(F.shape[2]-1)*H]   # both sides, for slopes across the middle
def field(p):return map_coordinates(F1,((p-O1)/H).T,order=1,mode='nearest')
def slope(p,h=1.6):
 g=np.stack([field(p+e)-field(p-e) for e in np.eye(3)*h],1);return g/(np.linalg.norm(g,axis=1)[:,None]+1e-9)
v,f=thin(Z['v'],Z['f'],HALF);v2,f2=thin(Z['v2'],Z['f2'],900)
n=nor(v,f);n[v[:,2]==0,2]=0;n/=np.linalg.norm(n,axis=1)[:,None]+1e-12
at=xatlas.Atlas();at.add_mesh(v.astype('f4'),f.astype('u4'),n.astype('f4'));co=xatlas.ChartOptions();co.max_cost=3.;co.normal_deviation_weight=1.2;po=xatlas.PackOptions();po.resolution=N;po.padding=5;po.bilinear=True;at.generate(co,po);vm,f_,uv=at[0];vm=vm.astype(int);f_=f_.astype('i8')
v,n=v[vm],n[vm];uv=uv*np.array([at.width,at.height])/max(at.width,at.height);print('one side',len(f_),'triangles',len(v),'points, filled %.2f'%at.utilization)
# per triangle: which way the picture runs over it
e1,e2=v[f_[:,1]]-v[f_[:,0]],v[f_[:,2]]-v[f_[:,0]];d1,d2=uv[f_[:,1]]-uv[f_[:,0]],uv[f_[:,2]]-uv[f_[:,0]];D=d1[:,0]*d2[:,1]-d2[:,0]*d1[:,1];D=np.where(abs(D)<1e-12,1e-12,D)
tn=((e1*d2[:,1:2]-e2*d1[:,1:2])/D[:,None]);bt=((e2*d1[:,:1]-e1*d2[:,:1])/D[:,None])
c=f_.ravel();att=np.concatenate([v[c],n[c],np.repeat(tn,3,0),np.repeat(bt,3,0)],1);pp=np.c_[uv[c]*N-.5,np.zeros(len(c))]
z,o=raster(pp,att,np.arange(len(c)).reshape(-1,3),N,N);ok=z>-1e8;q=o[ok];p,nl,t,b=q[:,:3],q[:,3:6],q[:,6:9],q[:,9:]
nl/=np.linalg.norm(nl,axis=1)[:,None]+1e-9
for _ in range(2):p=p-slope(p)*np.clip(field(p),-3,3)[:,None]
p[:,2]=np.maximum(p[:,2],0);ns=slope(p);bad=(ns*nl).sum(1)<.15;ns[bad]=nl[bad]
kind=map_coordinates(ID,((p-O)/H).T,order=0,mode='nearest').astype(int);off=np.c_[np.zeros(len(p)),p[:,1]-np.interp(p[:,0],[155,444,665],[341,360,383]),p[:,2]]
inner=(kind==1)|(kind==2);inner&=(np.linalg.norm(off,axis=1)<208)&(p[:,0]>153)&(p[:,0]<705)&((ns*off).sum(1)<0)
S=lambda w,p=p:surface(kind,p.astype('f4'),ns.astype('f4'),w,inner)
col=S('colour');fine=S('fine')[:,0]
# the finest relief as a slope of the surface
e=.9;ta=np.cross(ns,[0,0,1.]);ta/=np.linalg.norm(ta,axis=1)[:,None]+1e-6;tb=np.cross(ns,ta);am=np.array([.5,.55,.8,.9])[kind]
gx=(S('fine',p+ta*e)-S('fine',p-ta*e))[:,0]/(2*e)*am;gy=(S('fine',p+tb*e)-S('fine',p-tb*e))[:,0]/(2*e)*am;nd=ns-np.clip(gx,-.7,.7)[:,None]*ta-np.clip(gy,-.7,.7)[:,None]*tb;nd/=np.linalg.norm(nd,axis=1)[:,None]
# how closed in it is
occ=np.zeros(len(p))
for h,w in((6,.42),(14,.3),(30,.2),(60,.16)):occ+=w*np.clip(1-field(p+ns*h)/h,0,1)
ao=np.clip(1-occ*1.05,.12,1)
deep=np.where(inner,np.clip((p[:,0]-170)/330,0,1),0);ao*=1-.85*deep
gain=np.array([1.3,1.5,1.5,1.35])[kind][:,None];sat=np.array([.8,.85,.85,1.])[kind][:,None];g=col.mean(1,keepdims=True);col=(g+(col-g)*sat)*gain
bone=kind==0;col[bone]*=np.array([1.0,.975,.93]);pit=1-.45*np.clip(occ,0,1);col*=pit[:,None];col*=(1-.8*deep)[:,None]   # grime where nothing rubs
rub=np.clip(fine/2.5,0,1)*np.isin(kind,(1,2));col=col*(1+.35*rub[:,None]);col=np.clip(col,.002,np.array([.68,.21,.2,.3])[kind][:,None])   # no painted glints left on the iron
rough=np.array([.74,.56,.62,.86])[kind]-.16*rub-.05*fine*np.array([1,.8,.8,.6])[kind]*.4+.12*np.clip(occ,0,1);metal=np.array([0,.72,.66,0])[kind]
def pic(x,fill):
 o=np.zeros((N,N,x.shape[1]),'f4');o[ok]=x;i=distance_transform_edt(~ok,return_distances=False,return_indices=True);return o[i[0],i[1]]
srgb=lambda x:np.where(x<.0031308,x*12.92,1.055*np.maximum(x,1e-6)**(1/2.4)-.055)
T=t-nl*(t*nl).sum(1)[:,None];hand=np.sign((np.cross(nl,T)*b).sum(1));T/=np.linalg.norm(T,axis=1)[:,None]+1e-9;Bt=np.cross(nl,T)*hand[:,None]
# glTF: green points up the picture, v runs down it
nm=np.stack([(nd*T).sum(1),-(nd*Bt).sum(1),np.maximum((nd*nl).sum(1),.08)],1);nm/=np.linalg.norm(nm,axis=1)[:,None]
def webp(x,q):b=io.BytesIO();Image.fromarray((np.clip(x,0,1)*255+.5).astype('u1')).save(b,'WEBP',quality=q,method=4);return b.getvalue()
PIC={'maw_base':webp(srgb(pic(col,0)),88),'maw_normal':webp(pic(nm*.5+.5,0),90),'maw_orm':webp(np.asarray(pic(np.stack([ao,np.clip(rough,.25,1),metal],1),0)),84)}
r=np.random.default_rng(7);k=gaussian_filter(r.random((128,128)),3,mode='wrap');k=(k-k.min())/np.ptp(k);PIC['maw_vein']=webp(srgb(np.stack([.022+.20*k**2.4,.002+.012*k**3,.003+.010*k**3],2)),90);PIC['maw_glow']=webp(srgb(np.stack([.05+.95*k**2.6,.004+.05*k**4,.004+.02*k**4],2)),90)
# ---- the frame of the hand: metres, bore along +X, top +Y, the fist round the origin. The handle is slimmed about its own middle line to what a fist can close on
C=np.array([(1190/COS,462,0.),(1250/COS,502,.35),(1306/COS,568,1),(1340/COS,650,1),(1364/COS,730,1),(1372/COS,800,.5),(1364/COS,862,0)]);s_=np.linspace(0,len(C)-1,400);L=np.stack([np.interp(s_,np.arange(len(C)),C[:,i]) for i in range(3)],1)
from scipy.spatial import cKDTree
def place(v,n=None):
 v=v.copy();d,i=cKDTree(L[:,:2]).query(v[:,:2]);near=(v[:,0]>1190/COS)&(d<165);m=L[i,:2];w=(L[i,2]*near)[:,None]*.24;v[:,:2]=v[:,:2]+(m-v[:,:2])*w
 q=(v-MID)*SCALE;x,y=-q[:,0],-q[:,1];return np.stack([x*np.cos(PITCH)+y*np.sin(PITCH),-x*np.sin(PITCH)+y*np.cos(PITCH),-q[:,2]],1)
def both(v,f,uv):
 P=place(v);f=f[:,::-1];k=len(P);P=np.r_[P,P*[1,1,-1]];f=np.r_[f,f[:,::-1]+k];_,w=np.unique(np.round(P*1e6).astype(int),axis=0,return_inverse=True);w=w.ravel();m=nor(P,f)
 s=np.stack([np.bincount(w,m[:,i]) for i in range(3)],1)[w];s/=np.linalg.norm(s,axis=1)[:,None]+1e-20;return P.astype('f4'),s.astype('f4'),np.r_[uv,uv].astype('f4'),f
M=[('maw_body',)+both(v,f_,uv),('maw_veins',)+both(v2,f2,np.stack([v2[:,0]/55,v2[:,1]/40],1))]
# the way into the hand's frame turns left to right, so the triangles are turned too (both); inside out it would have less than no volume
q=M[0][1][M[0][4]].astype('f8');vol=(q[:,0]*np.cross(q[:,1],q[:,2])).sum()/6*1e6;assert vol>0,vol;print('iron and bone, cubic centimetres',round(vol))
buf=bytearray();js=dict(asset=dict(version='2.0',generator='tools/vista/weapons/cinder-maw'),extensionsUsed=['EXT_texture_webp'],extensionsRequired=['EXT_texture_webp'],scene=0,bufferViews=[],accessors=[],images=[],textures=[],materials=[],meshes=[])
def view(b,t=None):
 while len(buf)%4:buf.append(0)
 js['bufferViews'].append(dict(buffer=0,byteOffset=len(buf),byteLength=len(b),**({'target':t} if t else {})));buf.extend(b);return len(js['bufferViews'])-1
def acc(x,typ,ct,t,mm=False):js['accessors'].append(dict(bufferView=view(x.tobytes(),t),componentType=ct,count=len(x),type=typ,**(dict(min=x.min(0).tolist(),max=x.max(0).tolist()) if mm else {})));return len(js['accessors'])-1
tex={}
for k,b in PIC.items():js['images'].append(dict(name=k,mimeType='image/webp',bufferView=view(b)));js['textures'].append(dict(extensions=dict(EXT_texture_webp=dict(source=len(js['images'])-1))));tex[k]=dict(index=len(js['textures'])-1)
js['materials']=[dict(name='maw_body',pbrMetallicRoughness=dict(baseColorTexture=tex['maw_base'],metallicRoughnessTexture=tex['maw_orm']),normalTexture=tex['maw_normal'],occlusionTexture=tex['maw_orm']),dict(name='maw_veins',pbrMetallicRoughness=dict(baseColorTexture=tex['maw_vein'],metallicFactor=0,roughnessFactor=.34),emissiveFactor=[.35,.35,.35],emissiveTexture=tex['maw_glow'])]
pr=[]
for i,(name,P,Q,U,f) in enumerate(M):assert len(P)<65536;pr.append(dict(attributes=dict(POSITION=acc(P,'VEC3',5126,34962,True),NORMAL=acc(Q,'VEC3',5126,34962),TEXCOORD_0=acc(U,'VEC2',5126,34962)),indices=acc(f.astype('u2').ravel(),'SCALAR',5123,34963),material=i))
js['meshes']=[dict(name='pistol',primitives=pr)];rim=Z['rim'];mz=place(np.array([[rim[0],rim[1],0.]]))[0]
js['nodes']=[dict(name='pistol',mesh=0,children=[1]),dict(name='muzzle',translation=[float(x) for x in mz.round(4)],extras=dict(radius=round(float(rim[2]*SCALE),4)))];js['scenes']=[dict(nodes=[0])]
while len(buf)%4:buf.append(0)
js['buffers']=[dict(byteLength=len(buf))];j=json.dumps(js,separators=(',',':')).encode();j+=b' '*(-len(j)%4);g=struct.pack('<III',0x46546C67,2,28+len(j)+len(buf))+struct.pack('<II',len(j),0x4E4F534A)+j+struct.pack('<II',len(buf),0x004E4942)+buf;open(TO,'wb').write(g)
A=M[0][1];up=place(L[[120,240]]);h=up[0]-up[1];print('%.2f MB'%(len(g)/1e6),sum(len(m[4]) for m in M),'triangles; box',A.min(0).round(3),A.max(0).round(3),'muzzle',mz.round(4),'radius',round(rim[2]*SCALE,4),'up the handle',(h/np.linalg.norm(h)).round(2))
