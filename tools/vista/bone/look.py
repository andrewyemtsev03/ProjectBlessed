# Looks at a model from several sides, quickly (rasterised, no window, about ten seconds).   python look.py in.glb out.png [views: az,el,roll,cx,cy,cz,height ...]
# az turns the eye about the model's Y, el lifts it, roll turns the picture; c is what it looks at, height how many metres of it fill the picture. Without views: four sides of the whole
import sys,numpy as np,os,struct,json,io
from PIL import Image
def glb(p):
 b=open(p,'rb').read();n=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+n]);o=20+n+8;B=b[o:]
 def acc(i):
  a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];t={5126:'<f4',5123:'<u2',5125:'<u4',5121:'u1',5122:'<i2',5120:'i1'}[a['componentType']];c={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}[a['type']];s=v.get('byteStride',0);o=v.get('byteOffset',0)+a.get('byteOffset',0);d=np.dtype(t)
  if s and s!=d.itemsize*c:return np.stack([np.frombuffer(B,d,c,o+k*s) for k in range(a['count'])])
  r=np.frombuffer(B,d,a['count']*c,o).reshape(-1,c);return r/np.iinfo(d).max if a.get('normalized') else r
 def img(i):v=j['bufferViews'][j['images'][i]['bufferView']];return Image.open(io.BytesIO(B[v.get('byteOffset',0):v.get('byteOffset',0)+v['byteLength']]))
 return j,acc,img
def raster(P,I,W,H):
 """P: x,y in pixels, z toward the eye. Gives triangle and weights per pixel. Small triangles go by blocks of equal size, all at once"""
 Z=np.full(W*H,-1e9,'f4');T=np.full(W*H,-1,'i4');A=P[I];x0=np.floor(A[:,:,0].min(1)).astype(int);x1=np.ceil(A[:,:,0].max(1)).astype(int);y0=np.floor(A[:,:,1].min(1)).astype(int);y1=np.ceil(A[:,:,1].max(1)).astype(int);d=(A[:,1,0]-A[:,0,0])*(A[:,2,1]-A[:,0,1])-(A[:,1,1]-A[:,0,1])*(A[:,2,0]-A[:,0,0]);ok=(abs(d)>1e-9)&(x1>=0)&(y1>=0)&(x0<W)&(y0<H);S=np.maximum(x1-x0,y1-y0)+1;S=2**np.ceil(np.log2(np.maximum(S,1))).astype(int);BU=np.zeros((W*H,2),'f4')
 for s in np.unique(S[ok]):
  L=np.where(ok&(S==s))[0];g=np.arange(s);gx,gy=np.meshgrid(g,g);gx=gx.ravel();gy=gy.ravel();step=max(1,int(3e6//(s*s)))
  for c in range(0,len(L),step):
   l=L[c:c+step];X=x0[l][:,None]+gx;Y=y0[l][:,None]+gy;px=X+.5;py=Y+.5;a=A[l];D=d[l][:,None];u=((px-a[:,0,0,None])*(a[:,2,1]-a[:,0,1])[:,None]-(py-a[:,0,1,None])*(a[:,2,0]-a[:,0,0])[:,None])/D;v=((a[:,1,0]-a[:,0,0])[:,None]*(py-a[:,0,1,None])-(a[:,1,1]-a[:,0,1])[:,None]*(px-a[:,0,0,None]))/D;m=(u>=-1e-4)&(v>=-1e-4)&(u+v<=1.0001)&(X>=0)&(Y>=0)&(X<W)&(Y<H);z=a[:,0,2,None]+u*(a[:,1,2]-a[:,0,2])[:,None]+v*(a[:,2,2]-a[:,0,2])[:,None];k=(Y*W+X)[m];z=z[m];t=np.broadcast_to(l[:,None],m.shape)[m];uv=np.stack([u[m],v[m]],1);o=np.argsort(z,kind='stable');k,z,t,uv=k[o],z[o],t[o],uv[o];b=z>Z[k];k,z,t,uv=k[b],z[b],t[b],uv[b];Z[k]=z;T[k]=t;BU[k]=uv
 return T,BU,Z
def view(P,N,U,I,tex,az,el,roll,c,h,W,H,lights=((.5,.6,.65,1.5),(-.8,.2,-.2,.5))):
 a,e,r=np.radians([az,el,roll]);f=np.array([np.sin(a)*np.cos(e),np.sin(e),np.cos(a)*np.cos(e)]);rt=np.cross([0,1,0],f);rt/=np.linalg.norm(rt);up=np.cross(f,rt);rt,up=rt*np.cos(r)+up*np.sin(r),up*np.cos(r)-rt*np.sin(r);Q=P-c;k=H/h;X=np.stack([W/2+Q@rt*k,H/2-Q@up*k,Q@f*k],1);T,BU,Z=raster(X,I,W,H);m=T>=0;t=T[m];w=np.concatenate([1-BU[m].sum(1,keepdims=True),BU[m]],1);C=lambda A:(A[I[t]]*w[:,:,None]).sum(1);n=C(N);n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-9;al=np.full((len(t),3),.45);rg=np.full(len(t),.7);me=np.zeros(len(t));ao=np.ones(len(t))
 if tex and U is not None:
  uv=C(U);s=lambda im:im[np.clip((uv[:,1]*im.shape[0]).astype(int)%im.shape[0],0,None),np.clip((uv[:,0]*im.shape[1]).astype(int)%im.shape[1],0,None)]
  if 'base' in tex:al=(s(tex['base'])/255.)**2.2
  if 'orm' in tex:o=s(tex['orm'])/255.;ao=o[:,0];rg=np.clip(o[:,1],.08,1);me=o[:,2]
  if 'normal' in tex:
   nt=s(tex['normal'])/127.5-1;a,b,d=(P[I[t,k]] for k in range(3));ua,ub,ud=(U[I[t,k]] for k in range(3));e1,e2,d1,d2=b-a,d-a,ub-ua,ud-ua;D=(d1[:,0]*d2[:,1]-d2[:,0]*d1[:,1]);D=np.where(abs(D)<1e-14,1e-14,D)[:,None];tx=(e1*d2[:,1:]-e2*d1[:,1:])/D;bx=(e2*d1[:,:1]-e1*d2[:,:1])/D;tx-=n*(tx*n).sum(1,keepdims=True);tx/=np.linalg.norm(tx,axis=1,keepdims=True)+1e-9;bx-=n*(bx*n).sum(1,keepdims=True);bx/=np.linalg.norm(bx,axis=1,keepdims=True)+1e-9;n=tx*nt[:,:1]+bx*-nt[:,1:2]+n*nt[:,2:];n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-9
 F0=.04*(1-me[:,None])+al*me[:,None];col=al*(1-me[:,None])*(.16+.10*n[:,1:2])*ao[:,None]+F0*.25*ao[:,None]
 for x,y,z,p in lights:
  l=rt*x+up*y+f*z;l/=np.linalg.norm(l);nl=np.clip(n@l,0,1);hv=l+f;hv/=np.linalg.norm(hv);nh=np.clip(n@hv,0,1);a2=rg**4;D=a2/(np.pi*(nh*nh*(a2-1)+1)**2+1e-9);col+=p*nl[:,None]*(al*(1-me[:,None])/np.pi*2.4+F0*(D/4)[:,None])
 out=np.full((W*H,3),.10);out[m]=col;return (np.clip(out,0,1)**(1/2.2)*255).astype('u1').reshape(H,W,3)
def load(p):
 j,acc,img=glb(p);n=next(n for n in j['nodes'] if 'mesh' in n);Ps,Ns,Us,Is,Ts=[],[],[],[],None;o=0
 for q in j['meshes'][n['mesh']]['primitives']:
  A=q['attributes'];P=acc(A['POSITION']).astype('f8');I=acc(q['indices']).ravel().astype(int).reshape(-1,3)
  if 'NORMAL' in A:N=acc(A['NORMAL']).astype('f8')
  else:
   fn=np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]);N=np.zeros_like(P);[np.add.at(N,I[:,k],fn) for k in range(3)];N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-12
  Ps.append(P);Ns.append(N);Us.append(acc(A['TEXCOORD_0']) if 'TEXCOORD_0' in A else np.zeros((len(P),2)));Is.append(I+o);o+=len(P);m=j['materials'][q['material']] if 'material' in q else None
  if m and Ts is None:
   g=m.get('pbrMetallicRoughness',{});src=lambda t:j['textures'][t['index']].get('source',j['textures'][t['index']].get('extensions',{}).get('EXT_texture_webp',{}).get('source'));Ts={k:np.array(img(src(t)).convert('RGB')) for k,t in (('base',g.get('baseColorTexture')),('orm',g.get('metallicRoughnessTexture')),('normal',m.get('normalTexture'))) if t}
 M=np.array(n['matrix']).reshape(4,4).T if 'matrix' in n else np.eye(4);P=np.concatenate(Ps)
 if 'rotation' in n:
  x,y,z,w=n['rotation'];M[:3,:3]=[[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]]
 M[:3,3]=n.get('translation',M[:3,3]);R=M[:3,:3]*np.array(n.get('scale',[1,1,1]));return P@R.T+M[:3,3],np.concatenate(Ns)@R.T,np.concatenate(Us),np.concatenate(Is),Ts
if __name__=='__main__':
 P,N,U,I,T=load(sys.argv[1]);lo,hi=P.min(0),P.max(0);c=(lo+hi)/2;print('from',lo.round(3),'to',hi.round(3),len(I),'triangles');V=[tuple(map(float,v.split(','))) for v in sys.argv[3:]];e=(hi-lo).max()*1.04;SH=os.environ.get('SIZE','900x900');W,H=map(int,SH.split('x'))
 if '--plain' in V:T=None
 im=[view(P,N,U,I,T,v[0],v[1],v[2],np.array(v[3:6]) if len(v)>5 else c,v[6] if len(v)>6 else e,W,H) for v in (V or [(0,0,0),(90,0,0),(180,0,0),(0,89,0)])];k=int(os.environ.get('COLS',2));R=[np.concatenate(im[i:i+k]+[np.zeros_like(im[0])]*(k-len(im[i:i+k])),1) for i in range(0,len(im),k)];Image.fromarray(np.concatenate(R)).save(sys.argv[2])
