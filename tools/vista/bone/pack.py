# The file of the game out of what was baked, painted and rigged.   python pack.py longsword|arm-r|arm-l|torch|dagger|thornblade bakefolder [out.glb] [size]
# Every corner knows two places: POSITION as it is grown, _SMALL as it is when the growing begins (the sword as big as his own, the arm drawn in to his own arm). The alpha of the colour picture says in what order the surface comes (1 first, 0 last).
import sys,os,io,json,struct,numpy as np
from PIL import Image
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from shape import SWORD_FIT,FIT,THORN_LEFT,torch_at,dagger_at,thorn_at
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
elif name in FIT:
 P,N=L['p'],L['n'];y=P[:,1];F=FIT[name];s=np.interp(y,F['y'],F['his']);k=np.arange(y.min()-.02,y.max()+.04,.03);g=np.array([[np.quantile(abs(P[abs(y-a)<.04,c]),.97) if (abs(y-a)<.04).sum()>4 else np.nan for c in(0,2)] for a in k]);g=np.stack([np.interp(k,k[~np.isnan(g[:,c])],g[~np.isnan(g[:,c]),c]) for c in(0,1)],1)
 small=np.stack([P[:,0]*np.clip(np.interp(s,F['hy'],F['hx'])/np.interp(y,k,np.maximum(g[:,0],.005)),.05,1),s,P[:,2]*np.clip(np.interp(s,F['hy'],F['hz'])/np.interp(y,k,np.maximum(g[:,1],.005)),.05,1)],1).astype('f4')
 hit=dict(torch=(torch_at(-.10),.10),dagger=(dagger_at(-.143),.064),thornblade=(thorn_at(-.20),.25))[name];J['nodes']=[dict(name=name,mesh=0)];extras=dict(base=round(hit[0],3),tip=round(float(y.max()),3),was=dict(base=hit[1],tip=round(float(s.max()),3)),grip=.074);more={}
 if name=='torch':
  # where the fire sits: the middle of the coal, and how far it reaches
  a,b=torch_at(.235),float(y.max());m=(y>a)&(y<b);c=(a+b)/2;r=float(np.quantile(np.hypot(*(P[m][:,[0,2]]-P[m][:,[0,2]].mean(0)).T),.8));at=[round(float(P[m][:,0].mean()),3),round(c,3),round(float(P[m][:,2].mean()),3)];J['nodes'][0]['children']=[1];J['nodes'].append(dict(name='flame',translation=at,extras=dict(small=[0,.41,-.007],radius=round(r,3),height=round(b-a,3))))
 if name=='thornblade':J['nodes'][0]['children']=[1];J['nodes'].append(dict(name='left',translation=[0,-THORN_LEFT,0],extras=dict(small=[0,-.20,0])));extras['left']=THORN_LEFT;extras['two']=True
elif name[:3]=='arm':
 from rig import NAMES,PARENT,WRIST,ELBOW,BLADE,EDGE,FLAT,SIDE,quat
 F=np.load(B+'/fist.npz');P,N,W,R,T,c=(F[k] for k in('p','n','w','rest','turn','grip'))
 # his own arm (assets/hero/hero.glb)
 HIS=dict(r=dict(upper=.252,fore=.246),l=dict(upper=.255,fore=.248))[SIDE];yy=[-.10,0,ELBOW,WRIST];hs=[-.03,0,HIS['upper'],HIS['upper']+HIS['fore']];hand=.29
 if SIDE=='l':# back from the right side of the mirror
  turn=np.array([-1,1,1]);P,N,R,c=P*turn,N*turn,R*turn,c*turn;BLADE,EDGE=BLADE*turn,EDGE*turn;FLAT=np.cross(EDGE,BLADE);I=I[:,::-1]
 def small(v):
  y=v[:,1];h=y>WRIST;ys=np.where(h,hs[3]+hand*(y-WRIST),np.interp(y,yy,hs));k=np.where(h,hand,np.interp(y,[-.10,.2,WRIST],[.30,.32,hand+.02]));return np.stack([v[:,0]*k,ys,v[:,2]*k],1)
 sm=small(P).astype('f4');Rs=small(R);k=np.argsort(-W,1)[:,:4];w=np.take_along_axis(W,k,1);w/=w.sum(1,keepdims=True);more=dict(JOINTS_0=acc(k.astype('u1'),'VEC4'),WEIGHTS_0=acc(w.astype('f4'),'VEC4'));small=sm
 # the joints: all of them rest without a turn of their own, so that a joint's place is all there is to know
 id={n:i+1 for i,n in enumerate(NAMES)};nodes=[dict(name=name,mesh=0,skin=0)]
 for i,n in enumerate(NAMES):
  o=R[i]-(R[NAMES.index(PARENT[n])] if PARENT[n] else 0);os_=Rs[i]-(Rs[NAMES.index(PARENT[n])] if PARENT[n] else 0);nodes.append(dict(name=n,translation=[round(float(v),5) for v in o],extras=dict(small=[round(float(v),5) for v in os_]),**({'children':[id[m] for m in NAMES if PARENT[m]==n]} if n in PARENT.values() else {})))
 q=quat(np.stack([EDGE,BLADE,FLAT],1));q=[*q[1:],q[0]]
 g=len(nodes);wr=R[NAMES.index('wrist')];nodes.append(dict(name='grip',translation=[round(float(v),5) for v in c-wr],rotation=[float(v) for v in q],extras=dict(small=dict(r=[-.033,.07,-.04],l=[.036,.078,-.02])[SIDE])));nodes[id['wrist']]['children'].append(g);J['nodes']=nodes;J['scenes'][0]['nodes']=[0,1]
 IB=np.tile(np.eye(4,dtype='f4'),(len(NAMES),1,1));IB[:,3,:3]=-R;J['skins']=[dict(name=name,joints=[id[n] for n in NAMES],skeleton=1,inverseBindMatrices=acc(IB.reshape(-1,16),'MAT4',None))];extras=dict(upper=round(ELBOW,4),fore=round(WRIST-ELBOW,4),grip=.074)
prim=dict(attributes=dict(POSITION=acc(P.astype('f4'),'VEC3',mm=1),NORMAL=acc(N.astype('f4'),'VEC3'),TEXCOORD_0=acc(uv.astype('f4'),'VEC2'),_SMALL=acc(small.astype('f4'),'VEC3'),**more),indices=acc(I.ravel().astype('u2' if len(P)<65535 else 'u4'),'SCALAR',34963),material=0);J['meshes']=[dict(name=name,primitives=[prim],extras=extras)];J['nodes'][0]['extras']=extras
while len(data)%4:data.append(0)
J['buffers'][0]['byteLength']=len(data);j=json.dumps(J,separators=(',',':')).encode();j+=b' '*(-len(j)%4);open(out,'wb').write(b'glTF'+struct.pack('<II',2,28+len(j)+len(data))+struct.pack('<I',len(j))+b'JSON'+j+struct.pack('<I',len(data))+b'BIN\0'+data);print(os.path.basename(out),round(os.path.getsize(out)/1e6,2),'MB',len(I),'triangles',len(P),'corners',extras)
