# A quick look at shape.pkl before it is painted: writes it as a plain glb.   python clay.py workfolder out.glb
import sys,pickle,json,struct
import numpy as np
G,out=sys.argv[1:3];d=pickle.load(open(G+'/shape.pkl','rb'));C=dict(oak=(.06,.035,.02,0,.8),gold=(.8,.5,.15,1,.35),gilt=(.95,.62,.2,1,.3),rivet=(1,.7,.25,1,.25),angel=(.9,.58,.2,1,.32),hide=(.12,.045,.03,0,.6),rag=(.25,.02,.02,0,.9),velvet=(.2,.01,.015,0,.9),leaf=(.9,.55,.15,1,.4),coin=(.9,.6,.2,1,.3),bed=(.5,.3,.08,1,.5),pit=(.005,.004,.003,0,1))
B=b'';V=[];A=[];M=[];ms=list(C);J=dict(asset=dict(version='2.0'),scene=0,materials=[dict(name=k,pbrMetallicRoughness=dict(baseColorFactor=[*C[k][:3],1],metallicFactor=C[k][3],roughnessFactor=C[k][4])) for k in ms])
def acc(a,t):
 global B
 a=np.asarray(a,'f4');V.append(dict(buffer=0,byteOffset=len(B),byteLength=a.nbytes));B+=a.tobytes();e=dict(bufferView=len(V)-1,componentType=5126,count=len(a),type=t)
 if t=='VEC3':e.update(min=a.min(0).tolist(),max=a.max(0).tolist())
 A.append(e);return len(A)-1
nodes=[]
piv=np.array([0,*d['PIN']])
for part in ('body','lid','interior','coins'):
 pr=[]
 for k in ms:
  q=[p for p in d['P'] if p['part']==part and p['mat']==k]
  if not q:continue
  v=np.concatenate([p['V'][p['F']].reshape(-1,3) for p in q]);n=np.concatenate([p['N'].reshape(-1,3) for p in q]);v=(v-(piv if part=='lid' else 0))/1000;pr.append(dict(attributes=dict(POSITION=acc(v,'VEC3'),NORMAL=acc(n,'VEC3')),material=ms.index(k)))
 M.append(dict(primitives=pr));nodes.append(dict(name=part,mesh=len(M)-1,**(dict(translation=(piv/1000).tolist()) if part=='lid' else {})))
J.update(meshes=M,nodes=nodes,scenes=[dict(nodes=list(range(len(nodes))))],accessors=A,bufferViews=V,buffers=[dict(byteLength=len(B))]);j=json.dumps(J).encode();j+=b' '*(-len(j)%4)
open(out,'wb').write(struct.pack('<4sIIII',b'glTF',2,28+len(j)+len(B),len(j),0x4e4f534a)+j+struct.pack('<II',len(B),0x4e4942)+B)
