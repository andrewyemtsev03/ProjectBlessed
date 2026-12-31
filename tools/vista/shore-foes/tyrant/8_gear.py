# Where the shafts, the staple and the links are at rest, in the space of their bone, and what the chain may lie on.   python 8_gear.py W    gear.npz, mid_q -> W/gear.json (9_pack.mjs puts it into the file)
import sys,os,json,numpy as np;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from rig import *;from scipy.spatial import cKDTree
W=sys.argv[1]+'/';PITCH=.212;LINKS=11;P=np.fromfile(W+'mid_q.bin','f4').reshape(-1,3).astype('f8');I=np.fromfile(W+'mid_i.bin','u4').reshape(-1,3);M=np.load(W+'mid_w.npy');n=np.zeros_like(P);c=np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]);[np.add.at(n,I[:,k],c) for k in range(3)];n/=np.maximum(np.linalg.norm(n,axis=1),1e-12)[:,None]
G=np.load(W+'gear.npz');pc=sorted({k.split('.')[0] for k in G.files});r=np.where(P[:,0]<-.6)[0];enter=lambda q:P[r[np.linalg.norm(P[r]-q,axis=1).argmin()]];norm=lambda v:np.array(v,'f8')/np.linalg.norm(v);J=AT['Flank'];O=[]
def quat(y,x):# +Y goes to y, +X as near to x as may be
 y=norm(y);x=np.array(x,'f8');x=norm(x-y*(x@y));z=np.cross(x,y);R=np.stack([x,y,z],1);w=np.sqrt(max(0,1+np.trace(R)))/2
 if w>.05:q=[(R[2,1]-R[1,2])/4/w,(R[0,2]-R[2,0])/4/w,(R[1,0]-R[0,1])/4/w,w]
 else:
  i=int(np.argmax(np.diag(R)));j,k=(i+1)%3,(i+2)%3;s=np.sqrt(1+R[i,i]-R[j,j]-R[k,k])*2;q=[0,0,0,(R[k,j]-R[j,k])/s];q[i]=s/4;q[j]=(R[j,i]+R[i,j])/s;q[k]=(R[k,i]+R[i,k])/s
 q=np.array(q);return (q/np.linalg.norm(q)).round(6).tolist()
def put(name,geo,at,q):O.append(dict(name=name,geo=geo,bone='Flank',at=(np.array(at)-J).round(5).tolist(),q=q))
E={}
for k,(q,d) in SPEARS.items():
 p=enter(q);d=norm(d);E[k]=(p,d);put(k,k,p,quat(d,[0,0,1]))
 if k=='spear2':put(k+'_stump',k+'_stump',p,quat(d,[0,0,1]))
p=enter(STAPLE[0]);d=norm(STAPLE[1]);put('staple','staple',p,quat(d,[0,.55,1]));ring=p+d*.082
# touch-balls: they fill the flank and the thigh so that they just reach the hide
B=[]
for y,z in [(4.05,2.0),(3.75,2.2),(3.75,1.75),(3.45,2.05),(3.45,1.6),(3.15,1.85),(3.15,1.4),(2.85,2.1),(2.85,1.65),(2.55,1.9),(2.55,1.45),(2.3,1.7),(3.8,1.3),(3.5,1.15),(3.6,.75),(3.2,.75),(3.2,.3),(2.8,.75),(2.8,.25),(2.4,.65),(2.4,.2),(2.0,.4)]:
 q=np.where((P[:,0]<-.25)&(abs(P[:,1]-y)<.07)&(abs(P[:,2]-z)<.07))[0]
 if not len(q):continue
 a=P[q[P[q][:,0].argmin()]];m=norm(n[cKDTree(P).query_ball_point(a,.25)].mean(0));rad=.5;c=a-m*rad;w=M[cKDTree(P).query(a)[1]].argmax();b=NAMES[w];B.append([b,*(c-AT[b]).round(4).tolist(),rad]);B[-1].append(c.tolist())
# the chain: from the staple in a slack bow over the middle shaft, the rest hangs
sp,sd=E['spear2'];hook=sp+sd*.17+[0,.066+.034,0];X=np.zeros((LINKS+1,3));H=4
for i in range(LINKS+1):X[i]=ring+(hook-ring)*min(i/H,1)-[.12*np.sin(np.pi*min(i/H,1)),max(0,i-H)*PITCH,0]
old=X.copy();C=np.array([b[5] for b in B]);R_=np.array([b[4] for b in B])+.045
for it in range(4000):
 v=(X-old)*.985;old=X.copy();X=X+v+[0,-9.8/240/240,0]
 for _ in range(12):
  X[0]=ring;X[H]=hook;d=X[1:]-X[:-1];l=np.linalg.norm(d,axis=1,keepdims=True);c=d*(1-PITCH/l)*.5;X[:-1]+=c;X[1:]-=c
  for q,rr in zip(C,R_):
   e=X-q;l=np.linalg.norm(e,axis=1);m=l<rr;X[m]=q+e[m]/l[m][:,None]*rr
 X[0]=ring;X[H]=hook
print('chain, lowest',X[:,1].min().round(2),'stretch',(np.linalg.norm(np.diff(X,axis=0),axis=1)/PITCH).round(2),'touch-balls',len(B))
side=np.array([0,0,1.])
for i in range(LINKS):
 y=norm(X[i]-X[i+1]);t=side-y*(side@y);side=norm(t);x=np.cross(y,side) if i%2 else side;put(f'chain{i+1}',f'link{i%3+1}',X[i],quat(y,x))
assert not any(np.isnan(G[k]).any() for k in G.files),"no number in gear.npz"
assert not np.isnan([b[:0]+b[1:5] for b in B]).any()
json.dump(dict(pieces=O,geo={k:{q:G[k+'.'+q].ravel().round(5).tolist() for q in('p','n','uv','i')} for k in pc},chain=dict(bone='Flank',pitch=PITCH,links=LINKS,hook=H,over='spear2',ring=(ring-J).round(4).tolist(),at=(hook-J).round(4).tolist(),balls=[b[:5] for b in B])),open(W+'gear.json','w'))
