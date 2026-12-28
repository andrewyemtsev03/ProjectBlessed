# The file of the game out of what was baked, painted and rigged.   python pack.py longsword|arm-r bakefolder [out.glb] [size]
# Every corner knows two places: POSITION as it is grown, _SMALL as it is when the growing begins (the sword as big as his own, the arm drawn in to his own arm). The alpha of the colour picture says in what order the surface comes (1 first, 0 last).
import sys,os,io,json,struct,numpy as np
from PIL import Image
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from shape import SWORD_FIT
name,B=sys.argv[1:3];here=os.path.dirname(os.path.abspath(__file__));out=sys.argv[3] if len(sys.argv)>3 else os.path.join(here,'../../../game/vista/assets/relics/bone',name+'.glb');S=int(sys.argv[4]) if len(sys.argv)>4 else 2048;os.makedirs(os.path.dirname(out),exist_ok=True);L=np.load(B+'/low.npz');uv,I=L['uv'],L['i']
J=dict(asset=dict(version='2.0',generator='tools/vista/bone/pack.py'),scene=0,scenes=[dict(name=name,nodes=[0])],nodes=[],meshes=[],accessors=[],bufferViews=[],buffers=[{}],materials=[],textures=[],images=[],samplers=[dict(magFilter=9729,minFilter=9987,wrapS=33071,wrapT=33071)],extensionsUsed=['EXT_texture_webp'],extensionsRequired=['EXT_texture_webp']);data=bytearray()
def view(b,t=None):
 while len(data)%4:data.append(0)
 J['bufferViews'].append(dict(buffer=0,byteOffset=len(data),byteLength=len(b),**(dict(target=t) if t else {})));data.extend(b);return len(J['bufferViews'])-1
def acc(a,typ,t=34962,**k):
 a=np.ascontiguousarray(a);c={'f4':5126,'u2':5123,'u1':5121,'u4':5125}[a.dtype.str[1:]];J['accessors'].append(dict(bufferView=view(a.tobytes(),t),componentType=c,count=len(a),type=typ,**(dict(min=a.min(0).astype(float).tolist() if a.ndim>1 else [int(a.min())],max=a.max(0).astype(float).tolist() if a.ndim>1 else [int(a.max())]) if k.get('mm') else {})));return len(J['accessors'])-1
def tex(k,q,alpha=None):
 im=Image.open(f'{B}/g_{k}.png').convert('RGB')
 if alpha:im.putalpha(Image.open(f'{B}/{alpha}.png').convert('L'))
 if im.size[0]!=S:im=im.resize((S,S),Image.LANCZOS)
 f=io.BytesIO();im.save(f,'WEBP',quality=q,method=6,exact=True);J['images'].append(dict(name=f'{name}_{k}',mimeType='image/webp',bufferView=view(f.getvalue())));J['textures'].append(dict(sampler=0,extensions=dict(EXT_texture_webp=dict(source=len(J['images'])-1))));print(k,round(len(f.getvalue())/1e6,2),'MB');return len(J['textures'])-1
M=dict(name='giants_bone_'+name.replace('-','_'),pbrMetallicRoughness=dict(baseColorTexture=dict(index=tex('base',90,'grow')),metallicFactor=1,roughnessFactor=1),normalTexture=dict(index=tex('normal',92)));t=tex('orm',86);M['pbrMetallicRoughness']['metallicRoughnessTexture']=dict(index=t);M['occlusionTexture']=dict(index=t);J['materials'].append(M);extras=dict()
if name=='longsword':
 P,N=L['p'],L['n'];y=P[:,1];s=np.interp(y,SWORD_FIT['y'],SWORD_FIT['his'])
 # how wide and thick his own is at the same place, against the grown one
 k=np.arange(-.72,5.9,.04);g=np.array([[np.quantile(abs(P[abs(y-a)<.05,c]),.97) if (abs(y-a)<.05).sum()>4 else np.nan for c in(0,2)] for a in k]);g=np.stack([np.interp(k,k[~np.isnan(g[:,c])],g[~np.isnan(g[:,c]),c]) for c in(0,1)],1);hy=[-.153,-.11,-.065,-.055,.125,.145,.20,.25,.275,.6,1.0,1.118];hx=[.018,.048,.036,.026,.026,.045,.129,.129,.040,.034,.022,.003];hz=[.018,.048,.034,.025,.025,.033,.038,.030,.0225,.019,.013,.002];q=np.interp(y,k,np.arange(len(k)));kx=np.interp(s,hy,hx)/np.interp(q,np.arange(len(k)),np.maximum(g[:,0],.006));kz=np.interp(s,hy,hz)/np.interp(q,np.arange(len(k)),np.maximum(g[:,1],.004));small=np.stack([P[:,0]*np.clip(kx,.05,1),s,P[:,2]*np.clip(kz,.05,1)],1).astype('f4')
 J['nodes']=[dict(name=name,mesh=0)];extras=dict(base=1.15,tip=round(float(y.max()),3),was=dict(base=.25,tip=1.118),grip=.074);more={}
else:
 from rig import NAMES,PARENT,WRIST,ELBOW,BLADE,EDGE,FLAT
 F=np.load(B+'/fist.npz');P,N,W,R,T,c=(F[k] for k in('p','n','w','rest','turn','grip'))
 # his own arm: upper .252, fore .246 long (assets/hero/hero.glb)
 HIS=dict(upper=.252,fore=.246);yy=[-.17,0,ELBOW,WRIST];hs=[-.05,0,HIS['upper'],HIS['upper']+HIS['fore']];hand=.31
 def small(v):
  y=v[:,1];h=y>WRIST;ys=np.where(h,hs[3]+hand*(y-WRIST),np.interp(y,yy,hs));k=np.where(h,hand,np.interp(y,[-.17,.2,WRIST],[.32,.36,hand+.02]));return np.stack([v[:,0]*k,ys,v[:,2]*k],1)
 sm=small(P).astype('f4');Rs=small(R);k=np.argsort(-W,1)[:,:4];w=np.take_along_axis(W,k,1);w/=w.sum(1,keepdims=True);more=dict(JOINTS_0=acc(k.astype('u1'),'VEC4'),WEIGHTS_0=acc(w.astype('f4'),'VEC4'));small=sm
 # the joints: all of them rest without a turn of their own, so that a joint's place is all there is to know
 id={n:i+1 for i,n in enumerate(NAMES)};nodes=[dict(name=name,mesh=0,skin=0)]
 for i,n in enumerate(NAMES):
  o=R[i]-(R[NAMES.index(PARENT[n])] if PARENT[n] else 0);os_=Rs[i]-(Rs[NAMES.index(PARENT[n])] if PARENT[n] else 0);nodes.append(dict(name=n,translation=[round(float(v),5) for v in o],extras=dict(small=[round(float(v),5) for v in os_]),**({'children':[id[m] for m in NAMES if PARENT[m]==n]} if n in PARENT.values() else {})))
 m=np.stack([EDGE,BLADE,FLAT],1);t=m.trace();s=np.sqrt(max(t+1,1e-9))*2
 if t>0:q=[(m[2,1]-m[1,2])/s,(m[0,2]-m[2,0])/s,(m[1,0]-m[0,1])/s,s/4]
 else:raise SystemExit('turn of the grip')
 g=len(nodes);wr=R[NAMES.index('wrist')];nodes.append(dict(name='grip',translation=[round(float(v),5) for v in c-wr],rotation=[float(v) for v in q],extras=dict(small=[-.033,.07,-.04])));nodes[id['wrist']]['children'].append(g);J['nodes']=nodes;J['scenes'][0]['nodes']=[0,1]
 IB=np.tile(np.eye(4,dtype='f4'),(len(NAMES),1,1));IB[:,3,:3]=-R;J['skins']=[dict(name=name,joints=[id[n] for n in NAMES],skeleton=1,inverseBindMatrices=acc(IB.reshape(-1,16),'MAT4',None))];extras=dict(upper=round(ELBOW,4),fore=round(WRIST-ELBOW,4),grip=.074)
prim=dict(attributes=dict(POSITION=acc(P.astype('f4'),'VEC3',mm=1),NORMAL=acc(N.astype('f4'),'VEC3'),TEXCOORD_0=acc(uv.astype('f4'),'VEC2'),_SMALL=acc(small.astype('f4'),'VEC3'),**more),indices=acc(I.ravel().astype('u2' if len(P)<65535 else 'u4'),'SCALAR',34963),material=0);J['meshes']=[dict(name=name,primitives=[prim],extras=extras)];J['nodes'][0]['extras']=extras
while len(data)%4:data.append(0)
J['buffers'][0]['byteLength']=len(data);j=json.dumps(J,separators=(',',':')).encode();j+=b' '*(-len(j)%4);open(out,'wb').write(b'glTF'+struct.pack('<II',2,28+len(j)+len(data))+struct.pack('<I',len(j))+b'JSON'+j+struct.pack('<I',len(data))+b'BIN\0'+data);print(os.path.basename(out),round(os.path.getsize(out)/1e6,2),'MB',len(I),'triangles',len(P),'corners',extras)
