# shape.pkl in metres, corners joined where they can be, for 4_pack.mjs.   python 4_bin.py workfolder
import sys,pickle,json
import numpy as np
G=sys.argv[1];d=pickle.load(open(G+'/shape.pkl','rb'));B=b'';parts=[];K=1.1;MM=1000/K # how much bigger than drawn it stands in the game
r=lambda v:[round(float(x),5) for x in v]
def add(a,t):
 global B
 a=np.ascontiguousarray(a,t);s=[len(B),a.nbytes];B+=a.tobytes();return s
def quat(M):
 m=M[:3,:3];w=np.sqrt(max(0,1+m[0,0]+m[1,1]+m[2,2]))/2;q=np.array([(m[2,1]-m[1,2]),(m[0,2]-m[2,0]),(m[1,0]-m[0,1])])/(4*max(w,1e-6));
 if w<1e-3:
  e,v=np.linalg.eigh((m+m.T)/2);q=v[:,-1];w=0.
 q=np.r_[q,w];return r(q/np.linalg.norm(q))
def mesh(L,o):
 v=np.concatenate([p['V'][p['F']].reshape(-1,3) for p in L]);n=np.concatenate([p['N'].reshape(-1,3) for p in L]);u=np.concatenate([p['UV'].reshape(-1,2) for p in L]);v=(v-o)/MM;n=n/np.linalg.norm(n,axis=1)[:,None];u=np.c_[u[:,0],1-u[:,1]];k=np.concatenate([np.full(len(p['F'])*3,p['id']) for p in L]);key=np.c_[np.round(v,6),np.round(n,2),np.round(u,5),k];_,a,i=np.unique(key,axis=0,return_index=True,return_inverse=True);i=i.reshape(-1,3);i=i[(i[:,0]!=i[:,1])&(i[:,1]!=i[:,2])&(i[:,2]!=i[:,0])]
 return dict(p=add(v[a],'f4'),n=add(n[a],'f4'),u=add(u[a],'f4'),i=add(i,'u4'))
pin=np.array([0,*d['PIN']]);NM=dict(body='coffer',lid='lid',interior='interior',coins='coins')
for k in ('body','lid','interior','coins'):o=pin if k=='lid' else np.zeros(3);parts.append(dict(name=NM[k],mesh=NM[k],at=r(o/MM),trim={'body':.90,'lid':.90}.get(k,0),far={'coins':.30,'lid':.36}.get(k,True) if k!='interior' else .4,**mesh([p for p in d['P'] if p['part']==k],o)))
c=mesh([p for p in d['P'] if p['part']=='coin_0'],np.zeros(3))
for i,M in enumerate(d['LOOSE']):parts.append(dict(name=f'coin_{i}',mesh='coin',at=r(M[:3,3]/MM),turn=quat(M),far=.35,**c))
v,f_,nn=d['CRUST'];v=(v[f_].reshape(-1,3)-pin)/MM;nn=nn.reshape(-1,3);_,a,i=np.unique(np.c_[np.round(v,6),np.round(nn,2)],axis=0,return_index=True,return_inverse=True);snow=dict(p=add(v[a],'f4'),n=add(nn[a],'f4'),i=add(i.reshape(-1),'u4'))
json.dump(dict(snow=snow,parts=parts,nodes={k:r(np.array(v)/MM) for k,v in d['NODES'].items()},extras=dict(open=-1.92,front='+z')),open(G+'/parts.json','w'));open(G+'/parts.bin','wb').write(B);print({p['name']:p['i'][1]//12 for p in parts[:5]},d['NODES'])
