# How far every place in a small block is from the skull (assets/harvester/skull.glb): assets/harvester/skull.bin, 64 x 92 x 84 half floats, x first; the block is .80 x 1.12 x 1.04 of the skull's height, and so are the distances, cut off at a tenth. Death's face is cut from that (gpu/wgsl/harvest-death.wgsl).
#   python tools/vista/weapons/harvester/skull-far.py     (numpy, scipy; about a minute)
import struct,numpy as np
from scipy.spatial import cKDTree
DIR='game/vista/assets/harvester/';P=DIR+'skull.glb'
b=open(P,'rb').read();n=struct.unpack_from('<I',b,12)[0];o=20+n+8
I=np.frombuffer(b,'<u2',51900,o).astype(int).reshape(-1,3);V=np.frombuffer(b,'<f4',10645*8,o+103800).reshape(-1,8)[:,:3].astype(np.float64)
N=np.array([64,92,84]);lo=np.array([-.40,-.56,-.52]);hi=-lo;h=(hi-lo)/N
r=np.random.default_rng(1);A,B,C=V[I[:,0]],V[I[:,1]],V[I[:,2]];ar=np.linalg.norm(np.cross(B-A,C-A),axis=1)
t=r.choice(len(ar),700000,p=ar/ar.sum());u=r.random((700000,2));f=u.sum(1)>1;u[f]=1-u[f];S=A[t]+(B-A)[t]*u[:,:1]+(C-A)[t]*u[:,1:]
g=[lo[k]+(np.arange(N[k])+.5)*h[k] for k in range(3)]
G=np.stack(np.meshgrid(*g,indexing='ij'),-1);d,_=cKDTree(S).query(G.reshape(-1,3),workers=6);d=d.reshape(N)
vote=np.zeros(N,np.int8)
for ax in range(3):
    a,b_=[k for k in range(3) if k!=ax];cr=np.zeros([N[a],N[b_],N[ax]+1],np.int32)
    for T in V[I]:
        p=T[:,[a,b_]]+np.array([1.3e-6,2.7e-6]);i0=np.ceil((p.min(0)-lo[[a,b_]])/h[[a,b_]]-.5).astype(int);i1=np.floor((p.max(0)-lo[[a,b_]])/h[[a,b_]]-.5).astype(int)
        if (i1<i0).any():continue
        e1=p[1]-p[0];e2=p[2]-p[0];D=e1[0]*e2[1]-e1[1]*e2[0]
        if abs(D)<1e-14:continue
        for i in range(i0[0],i1[0]+1):
            for j in range(i0[1],i1[1]+1):
                q=np.array([g[a][i],g[b_][j]])-p[0];s=(q[0]*e2[1]-q[1]*e2[0])/D;w=(e1[0]*q[1]-e1[1]*q[0])/D
                if s>=0 and w>=0 and s+w<=1:
                    z=T[0,ax]+s*(T[1,ax]-T[0,ax])+w*(T[2,ax]-T[0,ax]);k=int(np.clip(np.ceil((z-lo[ax])/h[ax]-.5),0,N[ax]));cr[i,j,k]+=1
    ins=(np.cumsum(cr,2)[:,:,:-1]%2).astype(np.int8);vote+=np.moveaxis(ins,[0,1,2],[a,b_,ax])
sd=np.where(vote>=2,-d,d);
# the sockets of the model end soon: deeper, so that they are black from every side
e=((np.abs(G)*[1,0,0]+G*[0,1,1]-[.160,.030,.27])/[.082,.066,.20]);k=np.sqrt((e**2).sum(-1));sd=np.maximum(sd,-(k-1)*.07)
open(DIR+'skull.bin','wb').write(np.clip(sd,-.1,.1).astype(np.float16).transpose(2,1,0).tobytes());print(sd.min(),((vote==1)|(vote==2)).mean())
