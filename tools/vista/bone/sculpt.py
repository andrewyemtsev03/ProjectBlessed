# Works on the thick mesh of a generation (millions of triangles) at its true size: brings it into the frame of the game and cuts into it what a picture alone would not carry.   python sculpt.py longsword|arm-r|arm-l|torch|dagger|thornblade plain.glb thick.glb
import sys,os,struct,json,numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from shape import *;from noise import ns,fbm,cells;from look import glb
name,f,out=sys.argv[1:4];j,acc,img=glb(f);pr=j['meshes'][0]['primitives'][0];A=pr['attributes'];node=next(n for n in j['nodes'] if 'mesh' in n)
assert not any(k in node for k in('matrix','rotation','scale')),node;SHIFT=np.array(node.pop('translation',[0,0,0]))
P=acc(A['POSITION']).astype('f8')+SHIFT;U=acc(A['TEXCOORD_0']);I=acc(pr['indices']).ravel().astype(np.int64).reshape(-1,3);src=lambda t:j['textures'][t['index']]['source'];B=np.array(img(src(j['materials'][0]['pbrMetallicRoughness']['baseColorTexture'])).convert('RGB').resize((2048,2048)),'f4')/255
C=B[np.clip((U[:,1]*2048).astype(int),0,2047),np.clip((U[:,0]*2048).astype(int),0,2047)]
# one corner for every place, whatever the seams of the picture made of it
_,one,of=np.unique(np.round(P*2e5).astype(np.int64)@np.array([1,1<<20,1<<40]),return_index=True,return_inverse=True);of=of.ravel();Q=P[one];T=of[I];n=len(Q);col=np.stack([np.bincount(of,C[:,k],n) for k in range(3)],1)/np.bincount(of,minlength=n)[:,None];print(name,n,'corners',len(T),'triangles',flush=True)
E=np.concatenate([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]);deg=np.bincount(E.ravel(),minlength=n)[:,None].astype('f4')
def near(v,k=1):
 """every corner takes the mean of its neighbours, k times"""
 v=v.reshape(n,-1).astype('f8')
 for _ in range(k):v=np.stack([np.bincount(E[:,0],v[E[:,1],c],n)+np.bincount(E[:,1],v[E[:,0],c],n) for c in range(v.shape[1])],1)/deg
 return v
def longsword(Q):
 W=SHAPES['longsword'](Q);x,y,z=W.T.copy();bone=ss(.05,.14,near(col[:,0]-col[:,2],3)[:,0]);steel=(1-bone)*ss(1.10,1.34,y)# the steel is grey, the bone is not
 # THE BLADE. How far its edge is out at every height, without the steps of the generation but with the notches somebody hewed into it
 g=np.arange(.9,5.90,.02);b=np.digitize(y,g);m=steel>.6;raw=np.array([np.percentile(abs(x[(b==i)&m]),99.5) if ((b==i)&m).sum()>20 else np.nan for i in range(1,len(g))]);gc=(g[1:]+g[:-1])/2;ok=~np.isnan(raw);raw=np.interp(gc,gc[ok],raw[ok]);side=lambda s:np.array([np.percentile((x*s)[(b==i)&m&(x*s>0)],99.5) if ((b==i)&m&(x*s>0)).sum()>10 else 0 for i in range(1,len(g))])
 tip=y.max();rng=np.random.default_rng(5);o=x.copy();u=np.zeros(n);w=np.zeros(n)
 from scipy.ndimage import gaussian_filter1d,maximum_filter1d
 full=gaussian_filter1d(maximum_filter1d(raw,25),14);full=np.minimum(full,np.interp(tip-gc,[0,.12,.30,.55,.85,1.3],[.003,.030,.076,.128,.164,.30]))
 yy=np.arange(.9,5.9,.003);F=np.interp(yy,gc,full)
 # what is broken out of the edge: a few big ones that show from afar, small ones between. (height, how far to either side, how deep): one wall steep, the other drawn out
 big={1:[(1.86,.05,.13,.075),(2.98,.10,.045,.062),(3.72,.04,.10,.085),(4.62,.09,.04,.055)],-1:[(1.52,.04,.09,.050),(2.52,.12,.05,.088),(3.40,.045,.07,.048),(4.18,.05,.13,.080),(5.02,.05,.03,.040)]}
 chips={};tears=[]
 for q in(-1,1):
  L=list(big[q]);k=1.3
  while k<5.4:L.append((k,rng.uniform(.008,.034),rng.uniform(.008,.034),rng.uniform(.006,.020)));k+=rng.uniform(.10,.34)
  c=np.zeros(len(yy))
  for k,l,r,dp in L:
   t=yy-k;t=np.where(t<0,-t/l,t/r)+.10*(ns(np.stack([yy,0*yy+k,0*yy],1),(90,1,1),7)-.5)*2;c=np.maximum(c,dp*np.clip(1-t,0,1)**.75)
  chips[q]=c+.0025*(ns(np.stack([yy,0*yy+q,0*yy],1),(70,1,1),8)-.3)
  # where the steel gave way while it was drawn out: from the edge inward, across the pull
  k=1.62+.2*(q>0)
  while k<5.1:tears.append((q,k,rng.uniform(.45,1.),rng.uniform(.014,.030),rng.uniform(-.8,.8),rng.integers(1e6),rng.random()<.7));k+=rng.uniform(.34,.80)
  # the big wounds run on as tears
  for k,l,r,dp in big[q]:tears.append((q,k,min(.95,dp/.2+rng.uniform(.25,.5)),rng.uniform(.016,.026),rng.uniform(-.7,.7),rng.integers(1e6),True))
 for s in(-1,1):
  m=np.sign(x)==s;r=side(s);r=np.where(r>0,r,raw);R=np.interp(y,gc,np.maximum(gaussian_filter1d(r,.8),.002));wm=np.array([np.exp(-((k-gc)/.02)**2) for k in gc[:1]]);u[m]=np.clip(abs(x[m])/R[m],0,1);w[m]=np.interp(y[m],yy,np.maximum(F-chips[s]*ss(5.8,5.3,yy),.0015))
 full_=np.interp(y,yy,F);v=np.clip(u*w/np.maximum(full_,1e-4),0,1)# v: how far out toward the edge as it was before anything broke out of it
 # the section: a ridge down the middle that stands up, flanks slightly hollow, a bevel at the edge
 wob=.012*(ns(np.stack([y,0*y,0*y],1),(5,1,1),12)-.5)*2;thick=.066*ss(6.1,4.3,y)**.8*.62+.066*.38*ss(tip-.02,5.3,y);h=np.where(v<.17,1-.20*ss(.07,.17,v+wob),.80-.56*np.clip((v-.17)/.69,0,1)**.92);h=np.where(v>.86,.24*np.clip(1-(v-.86)/.14,0,1)**.85,h);nx=np.sign(x)*u*w;S=np.sign(z+1e-9);G=np.stack([nx,y,S*.7],1)
 c1,c2,cn=cells(np.stack([nx,y*.55,S*3.1],1),(10,10,1),61)# where the hammer fell: flats that meet in soft ridges
 d=(.0055*(cn-.5)*ss(.0,.22,c2-c1)+.0060*(fbm(G,(8,2.2,1),21,2)-.5)*2+.0030*(ns(G,(26,2.6,1),23)-.5)*2)*ss(1,.80,v)*ss(.02,.12,v)+.0022*(ns(G,(30,9,1),24)-.5)*2*ss(.12,.0,v)
 ck=np.zeros(n)
 for s,k,ln,wd,sl,sd,through in tears:
  # both faces show it, each a little otherwise
  m=(np.sign(x)==s)&(abs(y-k)<.42);a=1-v[m];L=ln*np.where(S[m]>0,1,.85 if through else .3);A=lambda f,g:(ns(np.stack([a*full_[m],0*a+sd%97+g,0*a],1),(f,1,1),31+g)-.5)*2;yc=k+sl*a*.20+.034*A(22,0)*ss(0,.15,a)+.014*A(70,1);op=wd*np.clip(1-a/L,0,1)**.65*(.55+.45*A(45,2)+.35);dd=abs(y[m]-yc);c=ss(1.05,.35,dd/np.maximum(op,1e-4))*(a<L);lip=np.exp(-((dd-op*1.25)/.012)**2)*(a<L)*(op>.003);ck[m]=np.maximum(ck[m],c);d[m]+=-c*np.minimum(.050,.85*thick[m]*np.maximum(h[m],.3))+lip*.0040
 # the pull has also split it lengthwise, a few times, beside the ridge
 for k in range(9):
  y0=rng.uniform(1.7,4.9);ln=rng.uniform(.18,.42);s=rng.choice([-1,1]);sz=rng.choice([-1,1]);x0=rng.uniform(.30,.70);m=(np.sign(x)==s)&(S==sz)&(abs(y-y0)<ln);t=(y[m]-y0)/ln;A=lambda f,g:(ns(np.stack([y[m],0*t+k,0*t],1),(f,1,1),g)-.5)*2;xc=x0+.05*A(7,41)+.03*A(24,42);op=.010*(1-t*t)**1.5;dd=abs(v[m]-xc)*full_[m];c=ss(1,.2,dd/np.maximum(op,1e-4));ck[m]=np.maximum(ck[m],c);d[m]-=c*.022*(1-t*t)
 zn=S*np.maximum(thick*h+d*np.minimum(1,h*2.2+.12),.0012)*ss(1,.955,u)**.5;near_bone=ss(3.4,2.4,y);zn=np.where(abs(zn)>abs(z),zn*(1-near_bone)+z*near_bone,zn)
 st=near(steel,2)[:,0];W=np.stack([x+(nx-x)*st,y,z+(zn-z)*st],1);ck=ck*st
 # THE BONE AND THE SINEW: grown, not turned on a lathe. Swellings, and grooves that run the way it grew
 b=bone*ss(-.32,.30,y);N=normals(W);W+=N*(b*(.005*(fbm(W,(5,4,5),51,2)-.5)*2+.0035*(ns(W,(34,6,34),53)-.5)*2*ss(.9,1.3,y)))[:,None]
 return W,ck,bone
def normals(W):
 fn=np.cross(W[T[:,1]]-W[T[:,0]],W[T[:,2]]-W[T[:,0]]);N=np.stack([sum(np.bincount(T[:,k],fn[:,c],n) for k in range(3)) for c in range(3)],1);return N/(np.linalg.norm(N,axis=1,keepdims=True)+1e-18)
def round_off(W,size,turns):
 """the same shape with everything smaller than so many turns of so big a step taken off it: worked out on a coarse copy, cell by cell, on the thick mesh it would take thousands of turns"""
 from scipy.spatial import cKDTree
 _,c=np.unique(np.floor(W/size).astype(np.int64)@np.array([1,1<<20,1<<40]),return_inverse=True);c=c.ravel();N=c.max()+1;cnt=np.bincount(c);X=np.stack([np.bincount(c,W[:,k])/cnt for k in range(3)],1);e=c[E];e=e[e[:,0]!=e[:,1]];e=np.unique(np.sort(e,1)@np.array([1<<32,1]));e=np.stack([e>>32,e&0xffffffff],1);g=np.bincount(e.ravel(),minlength=N)[:,None]+1e-9;Y=X.copy()
 for _ in range(turns):Y+=.7*(np.stack([np.bincount(e[:,0],Y[e[:,1],k],N)+np.bincount(e[:,1],Y[e[:,0],k],N) for k in range(3)],1)/g-Y)
 d,q=cKDTree(X).query(W,k=6,workers=-1);v=1/(d**2+1e-7);return W+((Y-X)[q]*v[:,:,None]).sum(1)/v.sum(1)[:,None]
def arm(Q,side):
 W=SHAPES['arm-'+side](Q);t=-Q[:,2];y=W[:,1]
 # THE GAPS. The bellies stand where flesh.py puts them; here what is as big as a strand of muscle comes out a little further and what lies between lies deeper. Not on the rope, less on the hand and at the root
 m=ss(-.45,-.40,t)*(1-ss(.13,.18,t))+.22*ss(.25,.30,t);S=round_off(W,.012,120);F=round_off(W,.009,20);B=F-S;l=np.linalg.norm(B,axis=1,keepdims=True);B*=np.minimum(1,.05/(l+1e-9));W=W+B*(.30*m)[:,None]+(W-F)*(.22*m)[:,None]
 # how far a place stands out of the whole, for the painter: the backs pale, the gaps black
 global high;high=np.clip(((W-S)*normals(W)).sum(1)/.034,-1,1)
 # no two arms are alike, and a dead one is not even: slow swellings
 N=normals(W);o=0 if side=='r' else 40;W+=N*(m*(.007*(fbm(W+o,(5,4,5),81+o,2)-.5)*2+.0018*(ns(W+o,(70,16,70),83)-.5)*2))[:,None]
 cloth=ss(1.75,2.2,near(col[:,0]/np.maximum(col[:,1],.02),2)[:,0]);return W,high,cloth
def grown(Q):
 """torch, dagger, Thorn-iron blade: what they are made of is told by their colour; each part gets the unevenness that its stuff has at this size"""
 W=SHAPES[name](Q);y=W[:,1];c=near(col,2);warm=c[:,0]-c[:,2];lum=c@[.3,.6,.1];N=normals(W);n1=lambda f,s,k=1.:k*(ns(W,f,s)-.5)*2
 if name=='torch':
  bark=ss(-.02,.02,y-torch_at(-.20))*ss(.02,-.02,y-torch_at(.16));coal=ss(-.04,.04,y-torch_at(.20))*ss(.05,.02,abs(warm));S=round_off(W,.012,40);D=W-S;l=np.linalg.norm(D,axis=1,keepdims=True);D*=np.minimum(1,.05/(l+1e-9))
  # a trunk is not turned on a lathe: it leans, and its bark is torn along the grain; the coal is cracked across
  W=W+D*(.45*np.maximum(bark,coal))[:,None]+N*(bark*(n1((26,5,26),1,.0060)+n1((9,2.4,9),2,.012))+coal*(n1((20,48,20),3,.0050)+n1((70,30,70),4,.0022)))[:,None];up=ss(.3,2.6,y);W[:,0]+=.050*np.sin(y*1.55+.4)*up;W[:,2]+=.036*np.sin(y*1.9+2.)*up
 elif name=='dagger':
  steel=ss(.13,.09,warm)*ss(-.02,.05,y-dagger_at(-.12));tip=W[:,1].max();edge=np.abs(W[:,0])
  # the steel was pulled: long shallow waves, a hammered face; the grip is leather wound by hand, not a pipe
  leather=ss(.02,-.02,y-dagger_at(-.27));zs=np.sign(W[:,2]);d=steel*(n1((9,2.6,1),11,.0042)+n1((34,11,1),12,.0020))*ss(tip,tip-.25,y);W[:,2]+=zs*np.maximum(d,-.6*abs(W[:,2]));W+=N*(leather*(n1((8,17,8),13,.0050)+n1((40,70,40),14,.0016)))[:,None];W[:,0]+=.012*np.sin(y*2.3)*ss(.7,1.6,y)*ss(tip,tip-.4,y)
 else:
  iron=ss(.13,.08,warm)*ss(.0,.1,y);W=W+N*(iron*(n1((11,5,11),21,.0055)+n1((42,17,42),22,.0022)))[:,None]
 return W,np.zeros(n),ss(.10,.15,warm)
LIMB=name.startswith('arm')
if LIMB:T=T[:,::-1]# left has become right
W,crack,kind=arm(Q,name[-1]) if LIMB else longsword(Q) if name=='longsword' else grown(Q);N=normals(W);print('from',W.min(0).round(3),'to',W.max(0).round(3),flush=True)
if LIMB:
 a=j['accessors'][pr['indices']];q=j['bufferViews'][a['bufferView']];IDX=(q.get('byteOffset',0)+a.get('byteOffset',0),{5125:'<u4',5123:'<u2'}[a['componentType']])
# written back over the old places, everything else stays as it was
b=bytearray(open(f,'rb').read());ln=struct.unpack('<I',b[12:16])[0];o=20+ln+8
def put(i,v):
 a=j['accessors'][i];q=j['bufferViews'][a['bufferView']];s=q.get('byteStride',0) or 4*v.shape[1];p=o+q.get('byteOffset',0)+a.get('byteOffset',0);m=np.frombuffer(b,'u1',s*(len(v)-1)+4*v.shape[1],p);np.ndarray((len(v),v.shape[1]),'<f4',b,p,(s,4))[:]=v
 a['min'],a['max']=v.min(0).astype(float).tolist(),v.max(0).astype(float).tolist()
if LIMB:v=np.ndarray((len(I),3),IDX[1],b,o+IDX[0]);v[:]=I[:,::-1]
put(A['POSITION'],W[of].astype('f4'));put(A['NORMAL'],N[of].astype('f4'));cord=np.zeros(n)
if LIMB:
 # the tendons that run over it: a second piece of the same mesh, its colour a small patch of the generation's own dry tendon (paint.py gives it its fibres)
 from flesh import cords;from shape import middle
 V,K,Z=cords(W,name[-1],middle);fn=np.cross(V[K[:,1]]-V[K[:,0]],V[K[:,2]]-V[K[:,0]]);M=np.stack([sum(np.bincount(K[:,k],fn[:,c],len(V)) for k in range(3)) for c in range(3)],1);M/=np.linalg.norm(M,axis=1,keepdims=True)+1e-18;t=-P[:,2];lum=C@np.array([.3,.6,.1]);q=(t>.10)&(t<.17)&(lum>np.quantile(lum[(t>.10)&(t<.17)],.86));u0=U[np.where(q)[0][q.sum()//2]];X=np.random.default_rng(3).random((len(V),2))*0+np.stack([np.arange(len(V))%36/36,np.arange(len(V))//36%420/420],1);tail=bytearray()
 def more(v,typ,t):
  while (len(b)-o+len(tail))%4:tail.append(0)
  j['bufferViews'].append(dict(buffer=0,byteOffset=len(b)-o+len(tail),byteLength=v.nbytes));tail.extend(v.tobytes());j['accessors'].append(dict(bufferView=len(j['bufferViews'])-1,componentType=t,count=len(v) if v.ndim>1 else v.size,type=typ,**(dict(min=v.min(0).astype(float).tolist(),max=v.max(0).astype(float).tolist()) if typ=='VEC3' else {})));return len(j['accessors'])-1
 j['meshes'][0]['primitives'].append(dict(attributes=dict(POSITION=more(V.astype('<f4'),'VEC3',5126),NORMAL=more(M.astype('<f4'),'VEC3',5126),TEXCOORD_0=more((u0+X*.003).astype('<f4'),'VEC2',5126)),indices=more(K.ravel().astype('<u4'),'SCALAR',5125),material=pr['material']));b.extend(tail);b.extend(b'\0'*(-(len(b)-o)%4));j['buffers'][0]['byteLength']=len(b)-o;b[o-8:o-4]=struct.pack('<I',len(b)-o);W=np.concatenate([W,V]);crack=np.concatenate([crack,np.full(len(V),.6)]);kind=np.concatenate([kind,np.zeros(len(V))]);cord=np.concatenate([cord,1+Z]);print(len(K),'triangles of tendon, patch',u0.round(3),flush=True)
J=json.dumps(j,separators=(',',':')).encode();J+=b' '*(-len(J)%4);body=b[20+ln:];open(out,'wb').write(b'glTF'+struct.pack('<II',2,12+8+len(J)+len(body))+struct.pack('<I',len(J))+b'JSON'+J+body)
# what a corner is: how deep in a tear (on an arm: how far it stands out), how much bone (on an arm: cloth). paint.py asks for it by place
np.savez(os.path.splitext(out)[0]+'.npz',p=W.astype('f4'),crack=crack.astype('f4'),kind=kind.astype('f4'),cord=cord.astype('f4'))
