# Paints the one picture of the chest: colour, normal, and occlusion/roughness/metal, out of what every point is, where it lies, how far in a corner and how worn.
#   python 3_paint.py workfolder [size 2048] [ao: bake the occlusion again]
import sys,os,math,pickle
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from scipy.spatial import cKDTree
G=sys.argv[1];OUT=int(sys.argv[2]) if len(sys.argv)>2 else 2048;SS=2 if OUT<4096 else 1;N=OUT*SS;HERE=os.path.dirname(os.path.abspath(__file__));d=pickle.load(open(G+'/shape.pkl','rb'));P=d['P'];MS=[q for q in P if q['of'] is None];E=os.environ
ss=lambda a,b,x:(lambda q:q*q*(3-2*q))(np.clip((x-a)/(b-a),0,1));mix=lambda a,b,t:a+(b-a)*t;lum=lambda c:c@np.array([.2126,.7152,.0722]);lin=lambda c:np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4);srgb=lambda c:np.where(c<=.0031308,c*12.92,1.055*np.clip(c,0,None)**(1/2.4)-.055)
# ---------------------------------------------------------------- how far in a corner: baked by Cycles on the processor, the lid by itself, the rest without it
AO=G+'/ao.npy'
if 'ao' in sys.argv or not os.path.exists(AO):
 import bpy
 n=1536;tot=None
 for lidside in (0,1):
  bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;S.render.engine='CYCLES';S.cycles.device='CPU';S.cycles.samples=20;S.render.threads_mode='FIXED';S.render.threads=max(4,os.cpu_count()//2);w=bpy.data.worlds.new('w');S.world=w;w.light_settings.distance=.13;bpy.context.scene.cycles.use_denoising=False;img=bpy.data.images.new('ao',n,n,float_buffer=True)
  def mk(L,nm,uv):
   V=[];F=[];o=0
   for q in L:V.append(q['V']/1000);F.append(q['F']+o);o+=len(q['V'])
   m=bpy.data.meshes.new(nm);m.from_pydata(np.concatenate(V).tolist(),[],np.concatenate(F).tolist());ob=bpy.data.objects.new(nm,m);S.collection.objects.link(ob)
   if uv:
    u=m.uv_layers.new();u.data.foreach_set('uv',np.concatenate([q['UV'] for q in L]).reshape(-1).astype('f4'));m.shade_smooth();m.normals_split_custom_set(np.concatenate([q['N'] for q in L]).reshape(-1,3).tolist());mt=bpy.data.materials.new('m');mt.use_nodes=True;t=mt.node_tree.nodes.new('ShaderNodeTexImage');t.image=img;mt.node_tree.nodes.active=t;m.materials.append(mt)
   return ob
  here=[q for q in P if (q['part']=='lid')==bool(lidside) and not q['part'].startswith('coin_')];a=mk([q for q in here if q['of'] is None],'a',True);mk([q for q in here if q['of'] is not None],'b',False);bpy.context.view_layer.objects.active=a;a.select_set(True);S.render.bake.margin=0;bpy.ops.object.bake(type='AO');px=np.empty(n*n*4,'f4');img.pixels.foreach_get(px);px=px.reshape(n,n,4)[::-1];tot=px[:,:,0] if tot is None else np.maximum(tot,px[:,:,0])
 np.save(AO,tot)
# ---------------------------------------------------------------- what lies under every point of the picture
ID=np.full(N*N,-1,'i4');TRI=np.full(N*N,-1,'i4');BC=np.zeros((N*N,2),'f4');off=0;ALL=dict(V=[],N=[],L=[],UV=[]);tid=[]
for mi,q in enumerate(MS):
 F=q['F'];ALL['V'].append(q['V'][F]);ALL['L'].append(q['L'][F]);ALL['N'].append(q['N']);ALL['UV'].append(q['UV']);tid+=[mi]*len(F)
A={k:np.concatenate(v).astype('f4') for k,v in ALL.items()};tid=np.array(tid);uv=A['UV'].copy();uv[:,:,1]=1-uv[:,:,1];px=uv*N-.5
for t in range(len(px)):
 a,b,c=px[t];x0,y0=np.maximum(np.floor(px[t].min(0)).astype(int),0);x1,y1=np.minimum(np.ceil(px[t].max(0)).astype(int),N-1);den=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])
 if abs(den)<1e-9:continue
 X,Y=np.meshgrid(np.arange(x0,x1+1),np.arange(y0,y1+1));u=((X-a[0])*(c[1]-a[1])-(c[0]-a[0])*(Y-a[1]))/den;v=((b[0]-a[0])*(Y-a[1])-(X-a[0])*(b[1]-a[1]))/den;e=-.02;m=(u>=e)&(v>=e)&(u+v<=1-e);k=(Y*N+X)[m];ID[k]=tid[t];TRI[k]=t;BC[k,0]=u[m];BC[k,1]=v[m]
on=np.where(ID>=0)[0];t=TRI[on];bc=np.c_[1-BC[on].sum(1),BC[on]];get=lambda k:np.einsum('ij,ijk->ik',bc,A[k][t]);pos=get('V');loc=get('L');nor=get('N');nor/=np.linalg.norm(nor,axis=1)[:,None]+1e-9;me=ID[on];print('covered',round(len(on)/N/N,3),flush=True)
e1,e2=A['V'][:,1]-A['V'][:,0],A['V'][:,2]-A['V'][:,0];u1,u2=A['UV'][:,1]-A['UV'][:,0],A['UV'][:,2]-A['UV'][:,0];de=u1[:,0]*u2[:,1]-u2[:,0]*u1[:,1];de=np.where(abs(de)<1e-14,1e-14,de);Tu=(e1*u2[:,1:2]-e2*u1[:,1:2])/de[:,None];Tv=(e2*u1[:,:1]-e1*u2[:,:1])/de[:,None];mm=(np.linalg.norm(Tu,axis=1)/N)[t]# millimetres a point
gn=np.cross(e1,e2);gn/=np.linalg.norm(gn,axis=1)[:,None]+1e-9
Tn=Tu[t];Tn=Tn-nor*(Tn*nor).sum(1)[:,None];Tn/=np.linalg.norm(Tn,axis=1)[:,None]+1e-9;Bn=np.cross(nor,Tn);Bn*=np.sign((Bn*Tv[t]).sum(1))[:,None]
ao=nd.map_coordinates(nd.gaussian_filter(np.load(AO),.6),[(on//N+.5)*1536/N-.5,(on%N+.5)*1536/N-.5],order=1,mode='nearest')
print('mm per point',np.percentile(mm*SS,[5,50,95]).round(2),flush=True)
# ---------------------------------------------------------------- noise in space
rng=np.random.default_rng(5);VOL=[nd.zoom(rng.random((48,48,48)),1) for _ in range(3)]
def noise(p,size,k=0):return nd.map_coordinates(VOL[k%3],[(p[:,i]/size+k*7.3+i*3.1) for i in range(3)],order=1,mode='grid-wrap')
def fbm(p,size,o=4,k=0):
 s=0;a=0;w=1.
 for i in range(o):s=s+w*noise(p,size/2**i,k+i);a+=w;w*=.55
 return ((s/a-.5)*2.1+.5).clip(0,1)
def tile(img,u,v,size):
 h,w=img.shape[:2];y=(v/size*h)%h;x=(u/size*w)%w;f=lambda c:nd.map_coordinates(c,[y,x],order=1,mode='grid-wrap');return np.stack([f(img[:,:,k]) for k in range(img.shape[2])],1) if img.ndim==3 else f(img)
pic=lambda n:lin(np.asarray(Image.open(HERE+'/ref/'+n).convert('RGB'),'f4')/255);Q=pic('materials.png');h=Q.shape[0]//2
def seam(q):# the far edge fades into the near one
 b=60;a=q[b:,b:].copy();n=len(a);w=np.linspace(0,1,b)[:,None,None];a[-b:]=a[-b:]*(1-w)+q[:b,b:]*w;w=w.transpose(1,0,2);a[:,-b:]=a[:,-b:]*(1-w)+a[:,:b][:, :]*0*w+np.concatenate([q[b:,:b]],0)*w;return a
OAK,LEAF,VEL,HIDE=[seam(q[6:-6,6:-6]) for q in (Q[:h,:h],Q[:h,h:],Q[h:,:h],Q[h:,h:])];GO=pic('gold.png');gl=lum(GO);SCR=(gl-nd.gaussian_filter(gl,5,mode='wrap'));SCR/=SCR.std()
RL=np.asarray(Image.open(HERE+'/ref/relief.png').convert('L'),'f4')/255
# ---------------------------------------------------------------- the paint
n=len(on);col=np.zeros((n,3),'f4');rou=np.zeros(n,'f4');met=np.zeros(n,'f4');H=np.zeros(n,'f4');hiN=nor.copy();cur=np.zeros(n,'f4');mat=np.array([q['mat'] for q in MS])[me];nam=np.array([q['name'] for q in MS])[me];half=np.array([q['half'] for q in MS])[me];rnd=rng.random((len(MS),4))[me]
for mi,q in enumerate(MS):
 if q['hi'] is None:continue
 s=np.where(me==mi)[0];hv,hf=q['hi'];fn=np.cross(hv[hf[:,1]]-hv[hf[:,0]],hv[hf[:,2]]-hv[hf[:,0]]);vn=np.zeros_like(hv)
 for k in range(3):np.add.at(vn,hf[:,k],fn)
 vn/=np.linalg.norm(vn,axis=1)[:,None]+1e-9;lap=np.zeros_like(hv);cnt=np.zeros(len(hv))
 for a,b in ((0,1),(1,2),(2,0)):np.add.at(lap,hf[:,a],hv[hf[:,b]]);np.add.at(cnt,hf[:,a],1)
 lap=lap/np.maximum(cnt,1)[:,None]-hv;cv=-(lap*vn).sum(1);
 if q['name']=='angel':
  for _ in range(3):
   z=np.zeros(len(hv));np.add.at(z,hf[:,0],cv[hf[:,1]]);np.add.at(z,hf[:,1],cv[hf[:,2]]);np.add.at(z,hf[:,2],cv[hf[:,0]]);cv=.4*cv+.6*z/np.maximum(cnt,1)
 cv/=np.percentile(abs(cv),90)+1e-9;tr=cKDTree(hv);dd,ii=tr.query(pos[s],k=6,workers=8);w=1/(dd+.02)**1.5*np.maximum((vn[ii]*nor[s][:,None]).sum(2),0)**2;w[:,0]+=1e-6;w/=w.sum(1)[:,None];z=(vn[ii]*w[:,:,None]).sum(1);hiN[s]=z/(np.linalg.norm(z,axis=1)[:,None]+1e-9);cur[s]=(cv[ii]*w).sum(1)
print('sculpted normals laid on',flush=True)
wp=pos+rnd[:,:3]*900;grime=1-ao
# distance in from the nearest rim of a box, or of a strip
ed=np.sort(half-abs(loc),axis=1);rim=np.full(n,99.);bx=np.isin(nam,['band_long','band_side','band_lid','band_lid_side','post','foot','foot_base','foot_top','ped','col_base','rim','rim_lid']);rim[bx]=ed[bx,1];st=np.isin(nam,['arch_top','arch_face']);rim[st]=half[st,1]-abs(loc[st,1])
GOLD=np.array([1.,.565,.145]);PALE=np.array([1.,.70,.27]);DARK=np.array([.105,.047,.014])
# at night bare metal has next to nothing to mirror and goes black from the game's camera: part of its colour is let lie on it
METAL=float(E.get('METAL','.75'))
def gold(s,tarn,rough=.27,dent=.55,worn=None):
 p=wp[s];g=grime[s]*np.where((mat[s]=='coin')|(mat[s]=='bed'),.2,1);w=np.zeros(len(s)) if worn is None else worn;f=fbm(p,46,4);f2=fbm(p,9,3,1);sc=nd.map_coordinates(SCR,[(p@np.array([.7,.5,.31]))*2.6%SCR.shape[0],(p@np.array([-.3,.62,.71]))*2.6%SCR.shape[1]],order=1,mode='grid-wrap').clip(-3,3)
 t_=(ss(.62-tarn*.45,.92-tarn*.30,f*.62+f2*.38)*(.25+.75*tarn)+ss(.30,.85,g)*.85+.10*tarn).clip(0,1);t_*=1-.9*w.clip(0,1);t_=t_.clip(0,1)
 c=mix(GOLD,PALE,(.45*w.clip(0,1)+.22*ss(.4,.8,fbm(p,120,2,2)))[:,None]);c=c*(1+.05*sc)[:,None];c=mix(c,DARK,(t_*.86)[:,None]);col[s]=c;met[s]=np.select([np.isin(mat[s],['coin','bed']),mat[s]=='leaf'],[METAL-.13,METAL-.27],METAL)-.25*t_;c[:]=np.where(np.isin(mat[s],['coin','bed'])[:,None],c*np.array([1.,.88,.72]),c);col[s]=c;rou[s]=(mix(rough,.62,t_)+.045*sc*(1-t_)+.05*(f2-.5)).clip(.19,.9)
 if dent:
  cell=cKDTree(PTS);dd,_=cell.query((p/15)%24,workers=8);H[s]+=dent*(ss(0,.72,dd)-.5)
 H[s]+=.03*sc-.10*t_
PTS=rng.random((24**3*3//2,3))*24
s=np.where(mat=='gold')[0];w=ss(5.5,1.2,rim[s]);gr=np.where(abs(rim[s]-9.5)<1.1,1,0)*(bx|st)[s];gold(s,.40,.26,1.25,w);H[s]-=.45*gr;col[s]*=(1-.55*gr)[:,None];rou[s]+=.15*gr
s=np.where(mat=='gilt')[0];gold(s,.10,.26,.35,ss(-.1,1.0,cur[s])*.9);q=ss(.2,1.2,-cur[s]);col[s]*=(1-.55*q)[:,None]
s=np.where(mat=='rivet')[0];gold(s,.05,.24,0,ss(.35,.95,loc[s,2]/8.5)*.8)
s=np.where(mat=='angel')[0];gold(s,.22,.29,.14,ss(.1,1.3,cur[s])*.9);q=ss(.0,1.1,-cur[s]);col[s]*=(1-.84*q)[:,None];rou[s]=(rou[s]+.25*q).clip(0,.9)
s=np.where(mat=='pit')[0];col[s]=(.004,.003,.002);rou[s]=1
def wood(s):
 a=np.where(np.isin(nam[s],['plank_side']),loc[s,2],loc[s,0]);b=np.where(nam[s]=='end_oak',loc[s,1],np.where(nam[s]=='plank_lid',loc[s,1],loc[s,1]+loc[s,2]*(nam[s]!='plank_side')+loc[s,0]*(nam[s]=='plank_side')));u=a+rnd[s,0]*2000;v=b+rnd[s,1]*900;c=tile(OAK,u,v,430);l=lum(c);c=mix(lum(c)[:,None],c,.72)*(.62+.34*rnd[s,2])[:,None]*np.array([1.0,.97,.95]);p=wp[s]*1;e=np.where(nam[s]=='end_oak',99,np.where(nam[s]=='plank_lid',half[s,1]-abs(loc[s,1]),np.where(nam[s]=='plank_side',half[s,1]-abs(loc[s,1]),half[s,1]-abs(loc[s,1]))));wr=ss(9,1,e)*ss(.35,.7,fbm(p,30,3));c=mix(c,np.array([.060,.036,.021]),(wr*.55)[:,None]);f=fbm(p*np.array([.25,1,1]),24,3);c*=(.70+.6*f)[:,None];c*=(1-.8*ss(.15,.8,grime[s]))[:,None]
 if (nam[s]=='end_oak').any():
  k=(nam[s]=='end_oak')&((loc[s,1]%62)<2.6);c[k]*=.12;H[s[k]]-=1.4
 col[s]=c;rou[s]=(.80-.9*l.clip(0,.2)-.10*wr).clip(.5,.95);H[s]+=2.3*(l**.5-.2)
wood(np.where(mat=='oak')[0])
def cloth(s,img,size,mul,rough,hh,u=None,v=None):
 u=loc[s,0] if u is None else u;v=loc[s,1] if v is None else v;c=tile(img,u+rnd[s,0]*700,v+rnd[s,1]*700,size);l=lum(c);col[s]=c*mul*(1-.7*ss(.25,.9,grime[s]))[:,None];rou[s]=rough;H[s]+=hh*(l**.5-(l**.5).mean())
s=np.where(mat=='hide')[0];cloth(s,HIDE,230,np.array([.62,.80,.72]),.60,1.6);p=wp[s];side=half[s,1]-abs(loc[s,1]);strp=np.isin(nam[s],['strap','hang']);w=ss(4,1,side)*strp;col[s]=mix(col[s],np.array([.085,.042,.024]),(w*.6*fbm(p,20,2))[:,None])
trim=(nam[s]=='strap')&(side<8.5);stp=np.where(nam[s]=='strap',13.5,6.5);sw=strp&(abs(side-stp)<1.0)&((loc[s,0]%11)<7.5)&(loc[s,2]>3);col[s[sw]]=(.42,.24,.11);H[s[sw]]+=.7;groove=strp&(abs(side-stp)<2.2)&~sw;H[s[groove]]-=.5;col[s[groove]]*=.6
cap=(nam[s]=='strap')&(loc[s,0]<-half[s,0]+9);hole=(nam[s]=='hang')&(abs(loc[s,1])<4.2)&(((loc[s,0]+8)%46-23)**2+loc[s,1]**2<16);col[s[hole]]=(.004,.002,.001);H[s[hole]]-=1.5
k=s[trim|cap];gold(k,.16,.28,.5,np.full(len(k),.5))
s=np.where(mat=='velvet')[0];cloth(s,VEL,330,np.array([2.5,1.5,1.6]),.88,.8)
s=np.where(mat=='rag')[0];c=np.array([.27,.014,.018])*(.45+.9*fbm(wp[s],26,3))[:,None];wv=np.sin(loc[s,0]*2.6)*np.sin(loc[s,1]*2.6);c*=(1+.25*wv)[:,None];c*=(1-.55*ss(-150,-300,loc[s,1]))[:,None];c*=(1-.6*ss(.3,.9,grime[s]))[:,None];col[s]=c;rou[s]=.9;H[s]+=.18*wv
s=np.where(mat=='leaf')[0];c=tile(LEAF,loc[s,0]+300,loc[s,1],560);l=lum(c);cr=l/ (l.mean());red=ss(.62,.25,cr);gold(s,.10,.27,.9,ss(1.0,1.9,cr)*.7);col[s]*=(.55+.45*cr.clip(0,1.6))[:,None];col[s]=mix(col[s],np.array([.16,.04,.015]),(red*.6)[:,None]);rou[s]=(rou[s]+.25*red).clip(0,.8);H[s]+=1.5*(nd.map_coordinates(nd.gaussian_filter(lum(LEAF),1.2,mode='wrap'),[(loc[s,1]/560*LEAF.shape[0])%LEAF.shape[0],((loc[s,0]+300)/560*LEAF.shape[1])%LEAF.shape[1]],order=1,mode='grid-wrap')**.5)
# coins: the face out of ref/relief.png, the rim milled
cw=RL.shape[1]//3;ch=RL.shape[0]//2;CO=nd.gaussian_filter(RL[ch:,2*cw:],1.0);m=CO>.12;yy,xx=np.where(m);cy,cx=(yy.min()+yy.max())/2,(xx.min()+xx.max())/2;cr_=(xx.max()-xx.min())/2
def face(s,x,z,up,g=1.):
 r=np.hypot(x,z);h_=nd.map_coordinates(CO,[cy+z*cr_,cx+x*cr_],order=1,mode='nearest');gold(s,.03,.23,.3,ss(.45,.85,h_)*up*.8);q=ss(.42,.2,h_)*up;col[s]*=(1-.42*q)[:,None]*g;H[s]+=1.1*h_*up
s=np.where(mat=='coin')[0];r=np.hypot(loc[s,0],loc[s,2])/half[s,0];up=(abs(loc[s,1])>half[s,1]/2-.1).astype(float)*(r<.985);face(s,loc[s,0]/half[s,0],loc[s,2]/half[s,0],up);an=np.arctan2(loc[s,0],loc[s,2]);H[s]+=(1-up)*.35*np.sign(np.sin(an*46))
# the bed under them: coins laid one over the other in the picture alone
s=np.where(mat=='bed')[0];a=rng.random((5200,2))*np.array([1330,790])-np.array([665,395]);top=np.full(len(s),-1);bx_=np.zeros((len(s),2));tr=cKDTree(loc[s,:2])
for i,l in enumerate(tr.query_ball_point(a,24.)):top[l]=i;bx_[l]=loc[s[l],:2]-a[i]
rr=np.hypot(*bx_.T)/24;c_=rng.random((5200,3))[top];x=bx_/24;co,si=np.cos(c_[:,0]*6.28),np.sin(c_[:,0]*6.28);face(s,x[:,0]*co-x[:,1]*si,x[:,0]*si+x[:,1]*co,1.,(.70+.30*c_[:,1])[:,None]);H[s]+=(x*(c_[:,1:]-.5)).sum(1)*9;dk=ss(.90,1.0,rr)*.6;col[s]*=(1-dk)[:,None]*.95
# ---------------------------------------------------------------- a dusting of snow where it can lie: never on what is copied to another side, and little on the lid, for the lid is thrown back
f=fbm(pos,95,5,2);sn=np.zeros(n);# the lid's snow is a mesh of its own (2_shape.py: crust); here only a breath of frost
k=np.isin(nam,['plank_lid','strap','arch_top']);g_,xs_,an_=d['FALL'];th=np.degrees(np.arctan2((pos[k,1]-588)/300,pos[k,2]/380));sn[k]=ss(-1.15,.12,nd.map_coordinates(g_,[np.interp(th,an_,np.arange(len(an_))),np.interp(pos[k,0],xs_,np.arange(len(xs_)))],order=1,mode='nearest'))*ss(.62,.85,nor[k,1])*.72# thinning out around it, grain by grain
k=np.isin(nam,['foot_base','foot_top','ped','col_base']);sn[k]=ss(.75,.95,nor[k,1])*ss(.34,.52,f[k]);k=nam=='angel';sn[k]=ss(.62,.9,hiN[k,1])*ss(.42,.58,f[k])*np.where(pos[k,1]<235,1,.75)
k=(nam=='band_long')&(pos[:,1]<90);sn[k]=ss(.6,.95,nor[k,1])*ss(.35,.5,f[k]);gr=fbm(pos,3.2,2,1);k=np.isin(nam,['plank_lid','strap','arch_top']);sn=ss(.25,.75,sn+(.45+.55*k)*(gr-.5)*(sn>0));sn*=float(E.get('SNOW','1'));c=np.array([.62,.68,.76])*(.82+.3*gr)[:,None];col=mix(col,c,(sn*.93)[:,None]);rou=mix(rou,.86,sn);met=met*(1-sn);H+=sn*(1.6+1.2*gr)
# ---------------------------------------------------------------- normals: what is sculpted, and on top what the paint is made of
grid=lambda a,fill=0.:(lambda g:(g.__setitem__(on,a),g.reshape(N,N,*a.shape[1:]))[1])(np.full((N*N,*a.shape[1:]),fill,'f4'));Hg=grid(H);Ig=grid(me.astype('f4'),-1.);isl=TRI.reshape(N,N)
def grad(ax):
 a,b=np.roll(Hg,-1,ax),np.roll(Hg,1,ax);sa,sb=np.roll(Ig,-1,ax)==Ig,np.roll(Ig,1,ax)==Ig;return np.where(sa&sb,(a-b)/2,np.where(sa,a-Hg,np.where(sb,Hg-b,0)))
gx,gy=[(grad(ax).reshape(-1)[on]/mm).clip(-.7,.7) for ax in (1,0)];nt=np.stack([(hiN*Tn).sum(1),(hiN*Bn).sum(1),np.maximum((hiN*nor).sum(1),.15)],1);nt/=nt[:,2:];nt[:,0]-=gx;nt[:,1]+=gy;nt/=np.linalg.norm(nt,axis=1)[:,None]
ao_=(.25+.75*ao).clip(0,1);ao_=np.where(mat=='pit',.2,ao_);k=(mat=='coin')|(mat=='bed');ao_[k]=.72+.28*ao[k]
# ---------------------------------------------------------------- half size, the gaps filled from the nearest edge
def down(a):
 w=(ID>=0).reshape(N,N).astype('f4');g=grid(a)
 if SS>1:r=lambda x:x.reshape(OUT,SS,OUT,SS,-1).sum((1,3));wd=r(w)[:,:,0];g=r(g)/np.maximum(wd,1)[:,:,None]
 else:wd=w;g=g.reshape(OUT,OUT,-1)
 return g,wd>0
C,ok=down(col.astype('f4'));O,_=down(np.stack([ao_,rou.clip(.05,1),met.clip(0,1)],1).astype('f4'));NN,_=down(nt.astype('f4'));NN/=np.linalg.norm(NN,axis=2)[:,:,None]+1e-9;ix=nd.distance_transform_edt(~ok,return_distances=False,return_indices=True);sv=lambda a,n:Image.fromarray((a[ix[0],ix[1]].clip(0,1)*255+.5).astype('u1')).save(f'{G}/{n}.png');sv(srgb(C),'color');sv(O,'orm');sv(NN*.5+.5,'normal');print('painted',flush=True)
