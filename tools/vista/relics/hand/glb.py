# Writes a glb: meshes with or without a skeleton, webp pictures inside, pose clips. numpy and PIL only
import json,struct,io,numpy as np
from PIL import Image
def write(path,meshes,mats,joints=None,clips=None,extras=None,name='hand',q=90):
 """meshes: [{name,mat,P,N,U,F,J?,W?}]  mats: [{name,base,normal,orm,rough,metal,q?}] arrays of bytes  extra: {'_NAME': floats}  joints: [(name,parent index,place in the world)], all unturned  clips: {name:{joint index:quaternion}}"""
 B=bytearray();V=[];A=[];I=[];T=[];M=[]
 def view(b,t=None):
  while len(B)%4:B.append(0)
  v={'buffer':0,'byteOffset':len(B),'byteLength':len(b)};B.extend(b);
  if t:v['target']=t
  V.append(v);return len(V)-1
 def acc(a,ct,ty,t=None,mm=False,norm=False):
  a=np.ascontiguousarray(a);d={'bufferView':view(a.tobytes(),t),'componentType':ct,'count':len(a),'type':ty}
  if mm:d['min']=np.atleast_1d(a.min(0)).tolist();d['max']=np.atleast_1d(a.max(0)).tolist()
  if norm:d['normalized']=True
  A.append(d);return len(A)-1
 def pic(a,lossless=False,qq=q):
  b=io.BytesIO();Image.fromarray(a).save(b,'WEBP',quality=qq,method=5);I.append({'mimeType':'image/webp','bufferView':view(b.getvalue())});T.append({'sampler':0,'extensions':{'EXT_texture_webp':{'source':len(I)-1}}});return len(T)-1
 for m in mats:
  o={'name':m['name'],'pbrMetallicRoughness':{'roughnessFactor':1,'metallicFactor':m.get('metal',0)}}
  if 'base' in m:o['pbrMetallicRoughness']['baseColorTexture']={'index':pic(m['base'])}
  if 'orm' in m:t=pic(m['orm']);o['pbrMetallicRoughness']['metallicRoughnessTexture']={'index':t};o['occlusionTexture']={'index':t}
  if 'normal' in m:o['normalTexture']={'index':pic(m['normal'],qq=93)}
  if m.get('double'):o['doubleSided']=True
  M.append(o)
 nodes=[];ME=[];top=[]
 if joints:
  for i,(n,p,w) in enumerate(joints):
   t=np.array(w,float)-(np.array(joints[p][2],float) if p>=0 else 0);nodes.append({'name':n,'translation':[round(float(x),5) for x in t]})
  for i,(n,p,w) in enumerate(joints):
   if p>=0:nodes[p].setdefault('children',[]).append(i)
   else:top.append(i)
  ib=np.tile(np.eye(4,dtype='f4'),(len(joints),1,1));ib[:,3,:3]=-np.array([j[2] for j in joints]);ibm=acc(ib.reshape(-1,16),5126,'MAT4')
 for m in meshes:
  at={'POSITION':acc(m['P'].astype('f4'),5126,'VEC3',34962,True),'NORMAL':acc(m['N'].astype('f4'),5126,'VEC3',34962),'TEXCOORD_0':acc(m['U'].astype('f4'),5126,'VEC2',34962)}
  for k,v in m.get('extra',{}).items():at[k]=acc(v.astype('f4'),5126,'VEC%d'%v.shape[1],34962)      # attributes of our own; three reads them in small letters
  if joints and 'J' in m:
   at['JOINTS_0']=acc(m['J'].astype('u1'),5121,'VEC4',34962);w=np.round(m['W']*65535).astype('i4');w[np.arange(len(w)),w.argmax(1)]+=65535-w.sum(1);at['WEIGHTS_0']=acc(w.astype('u2'),5123,'VEC4',34962,norm=True)
  ME.append({'name':m['name'],'primitives':[{'attributes':at,'indices':acc(m['F'].astype('u2' if len(m['P'])<65536 else 'u4').ravel(),5123 if len(m['P'])<65536 else 5125,'SCALAR',34963),'material':m['mat']}]});nodes.append({'name':m['name'],'mesh':len(ME)-1,**({'skin':0} if joints and 'J' in m else {})});top.append(len(nodes)-1)
 g={'asset':{'version':'2.0','generator':'tools/vista/relics/hand/arm.py'},'scene':0,'scenes':[{'name':name,'nodes':top,**({'extras':extras} if extras else {})}],'nodes':nodes,'meshes':ME,'materials':M,'accessors':A,'bufferViews':V}
 if T:g.update(images=I,textures=T,samplers=[{'magFilter':9729,'minFilter':9987,'wrapS':10497,'wrapT':10497}],extensionsUsed=['EXT_texture_webp'],extensionsRequired=['EXT_texture_webp'])
 if joints:g['skins']=[{'joints':list(range(len(joints))),'inverseBindMatrices':ibm,'skeleton':0}]
 if clips:
  t=acc(np.array([0,1],'f4'),5126,'SCALAR',mm=True);g['animations']=[{'name':n,'samplers':[{'input':t,'output':acc(np.array([v,v],'f4'),5126,'VEC4'),'interpolation':'LINEAR'} for v in c.values()],'channels':[{'sampler':k,'target':{'node':int(j),'path':'rotation'}} for k,j in enumerate(c)]} for n,c in clips.items()]
 while len(B)%4:B.append(0)
 g['buffers']=[{'byteLength':len(B)}];j=json.dumps(g,separators=(',',':'),allow_nan=False).encode();j+=b' '*(-len(j)%4)
 open(path,'wb').write(struct.pack('<4sII',b'glTF',2,28+len(j)+len(B))+struct.pack('<I4s',len(j),b'JSON')+j+struct.pack('<I4s',len(B),b'BIN\0')+bytes(B));return 28+len(j)+len(B)
def quat(ax,deg):a=np.radians(deg)/2;ax=np.array(ax,float);ax/=np.linalg.norm(ax);return np.r_[ax*np.sin(a),np.cos(a)]
def mul(a,b):x,y,z,w=a;X,Y,Z,W=b;return np.array([w*X+x*W+y*Z-z*Y,w*Y-x*Z+y*W+z*X,w*Z+x*Y-y*X+z*W,w*W-x*X-y*Y-z*Z])
def mat(q):x,y,z,w=q;return np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])
def world(joints,pose):
 R=[];X=[]
 for i,(n,p,w) in enumerate(joints):
  r=mat(pose[i]) if i in pose else np.eye(3);w=np.array(w,float)
  if p<0:R.append(r);X.append(w)
  else:R.append(R[p]@r);X.append(X[p]+R[p]@(w-np.array(joints[p][2],float)))
 return np.array(R),np.array(X)
def skin(m,joints,pose):
 R,X=world(joints,pose);r=np.array([j[2] for j in joints],float);P=0;N=0
 for k in range(4):
  j=m['J'][:,k];w=m['W'][:,k,None];P=P+w*(np.einsum('nij,nj->ni',R[j],m['P']-r[j])+X[j]);N=N+w*np.einsum('nij,nj->ni',R[j],m['N'])
 return P,N/np.maximum(np.linalg.norm(N,axis=1),1e-9)[:,None]
