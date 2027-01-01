# The rest pose of the file, with lids and the bristles on the coat.   python 8_dump.py W [how many bristles]    low.npz, tufts.npy, blades.npy -> W/low_*.bin, W/rest.json
# The bristles are where the sculpt had its longest tufts: a slim ridge of two faces on each, laid nearer to the skin than it stood, lit like the skin below it. The 400 longest are part of the body at any distance; the others, and the lids, only near by (9_pack.mjs: lidtris)
import sys,json,os,numpy as np;from scipy.spatial import cKDTree
H=os.path.dirname(os.path.abspath(__file__));sys.path[:0]=[H,os.path.join(H,'../../shore-foes')];import rig;from lids import add
W=sys.argv[1]+'/';many=int(sys.argv[2]) if len(sys.argv)>2 else 5000;L=np.load(W+'low.npz');P,M,N,UV,I=L['p'].astype('f8'),L['w'].astype('f8'),L['n'].astype('f8'),L['uv'].astype('f8'),L['i'].astype('i8');B=[[n,p,q.tolist()] for n,p,q in rig.B]
F=np.load(W+'tufts.npy');kind=np.load(W+'blades.npy');root,tip=F[:,0],F[:,1];d=tip-root;T=cKDTree(P);_,at=T.query(root,k=4);n=N[at].mean(1);n/=np.linalg.norm(n,axis=1)[:,None]+1e-9;n=np.nan_to_num(n);h=(d*n).sum(1);d=d-n*(h*np.where(root[:,1]>.80,.15,.42))[:,None];l=np.linalg.norm(d,axis=1)+1e-9;out=(d*n).sum(1)/l;rank=l*np.where(root[:,1]>.80,1.35,1)*np.where(root[:,1]<.45,1.15,1)*(.75+.5*np.clip(out,0,1))*(out>-.15);o=np.argsort(-rank)[:many];print('bristles',len(o),'from',l[o].max().round(3),'to',l[o].min().round(3),'m')
R0=np.random.RandomState(5)
def blades(o,base):
 p,nn,uv,f,m=[],[],[],[],[]
 for k,j in enumerate(o):
  e=d[j]/l[j];s=np.cross(e,n[j]) if np.isfinite(n[j]).all() else np.zeros(3);s/=np.linalg.norm(s)+1e-9;up=np.cross(s,e);w=min(.0095,.0038+.075*l[j])*R0.uniform(.8,1.25);r=root[j]-n[j]*.006-e*.01;q=[r+s*w,r-s*w,r+up*w*.9,tip[j]+e*.006];b=base+4*k;p+=q;nn+=[n[j]*.8+s*.55,n[j]*.8-s*.55,n[j]*.8+up*.4,n[j]*.8+e*.25];v=(kind[j]+.5+R0.uniform(-.22,.22))/64;uv+=[[.9715,v-.0022],[.9715,v+.0022],[.9715,v],[.997,v]]
  g=[[b,b+2,b+3],[b+2,b+1,b+3]];f+=g;wt=M[at[j]].mean(0);m+=[wt/wt.sum()]*4
 p,nn,f=np.array(p),np.array(nn),np.array(f);nn/=np.linalg.norm(nn,axis=1)[:,None]+1e-9;assert np.isfinite(nn).all() and np.isfinite(p).all();return p,nn,np.array(uv),f,np.array(m)
def join(a,b):return [np.concatenate(q) for q in zip(a,b)]
def faces(G):# every side of a blade looks out
 p,nn,uv,f,m=G;q=p[f-f.min()];c=p.reshape(-1,4,3).mean(1).repeat(2,0);w=(np.cross(q[:,1]-q[:,0],q[:,2]-q[:,0])*(q.mean(1)-c)).sum(1)<0;f[w]=f[w][:,::-1];return G
n0=len(P);a=faces(blades(o[:400],n0));P,N,UV,I,M=join((P,N,UV,I,M),a);P,N,UV,I,M,B,lid,nl=add(rig,P,N,UV,I,M,B);a=faces(blades(o[400:],len(P)));a=(*a[:4],np.c_[a[4],np.zeros((len(a[4]),M.shape[1]-a[4].shape[1]))]);P,N,UV,I,M=join((P,N,UV,I,M),a);nl+=len(a[3])
o=np.argsort(-M,1)[:,:4];w=np.take_along_axis(M,o,1);w/=w.sum(1,keepdims=True);o=np.where(w>0,o,0)
for k,a,t in(('p',P,'f4'),('n',N,'f4'),('uv',UV,'f4'),('i',I,'u4'),('j',o,'u1'),('w',w,'f4')):np.asarray(a).astype(t).tofile(W+'low_'+k+'.bin')
c=(P.min(0)+P.max(0))/2;json.dump({'bones':B,'kind':rig.KIND,'lid':lid,'lidtris':nl,'points':{k:[v[0],*[round(float(q),4) for q in v[1:]]] for k,v in rig.POINTS.items()},'height':round(float(P[:,1].max()),3),'length':round(float(np.ptp(P[:,2])),3),'ball':[0,round(float(c[1]),2),round(float(c[2]),2),round(float(np.linalg.norm(P-c,axis=1).max()*1.25),2)]},open(W+'rest.json','w'));os.makedirs(W+'see',exist_ok=True);np.savez(W+'see/low.npz',p=P,n=N,uv=UV,i=I);print('corners',len(P),'triangles',len(I),P.min(0).round(3),P.max(0).round(3))
