# The rest pose of the file, with the inside of its mouth (../king/8_dump.py, with the places of this one).   python 8_dump.py W    low.npz, lip.json -> W/low_*.bin, W/rest.json
import sys,json,os,numpy as np;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));import rig
W=sys.argv[1]+'/';L=np.load(W+'low.npz');P,N,UV,I,M=L['p'].astype('f8'),L['n'].astype('f8'),L['uv'].astype('f8'),L['i'].astype('i8'),L['w'].astype('f8');lip=json.load(open(W+'lip.json'));K={k:i for i,k in enumerate(rig.NAMES)};LY=lambda x:np.polyval(lip['line'],np.minimum(abs(x),.2)**2);ZF=lambda x:np.polyval(lip['z'],x*x)
def add(p,n,uv,f,b):
 global P,N,UV,I,M
 p=np.array(p,'f8').reshape(-1,3);n=np.array(n,'f8').reshape(-1,3);n/=np.linalg.norm(n,axis=1)[:,None]+1e-9;f=np.array(f,'i8');m=np.zeros((len(p),M.shape[1]));m[:,K[b]]=1;t=p[f];w=(np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0])*n[f].sum(1)).sum(1)<0;f[w]=f[w][:,::-1];I=np.r_[I,f+len(P)];P=np.r_[P,p];N=np.r_[N,n];UV=np.r_[UV,np.array(uv,'f8').reshape(-1,2)];M=np.r_[M,m]
# the cavity: an upper and a lower half, each from just behind its lip back into the throat; they look at each other, so that from before there is flesh and depth and never the back of the skin
A=np.linspace(-1,1,15);D=np.linspace(0,1,7)
for s,b in((1,'Head'),(-1,'Jaw')):
 p,n,uv=[],[],[]
 for d in D:
  for a in A:
   x=a*.145*(1-.45*d**1.5);z0=ZF(a*.145)-.016;z=z0-(.33-.10*abs(a))*d;h=(.012+.115*np.sin(np.pi*min(1,d*1.15))**.8*(1-a*a)**.5)*(1-d**3);y=LY(a*.145)+(-.03*d)+s*(h if d else -.004);p.append([x,y,z]);n.append([-.3*a,-s,.7*d+.15]);uv.append([.974+.022*(1-d)**1.2*.95,.03+.40*(a*.5+.5)*.2+.1])
 f=[]
 for i in range(6):
  for j in range(14):o=i*15+j;f+=[[o,o+1,o+15],[o+1,o+16,o+15]]
 add(p,n,uv,f,b)
# teeth: a row above and one below, and four fangs
def tooth(x,z,y,s,w,l,b,lean=0):
 p,n,uv,f=[],[],[],[]
 for k,(u,r) in enumerate(((0,1),(.55,.86),(1,.16 if l>.05 else .62))):
  for j in range(6):
   t=j/6*2*np.pi;p.append([x+np.cos(t)*w*r,y-s*l*u,z+np.sin(t)*w*.62*r+lean*u*l]);n.append([np.cos(t),-s*(.1+.3*u),np.sin(t)]);uv.append([.975+.021*(.25+.75*u),.62+.2*j/6])
 for k in(0,1):
  for j in range(6):a=k*6+j;c=k*6+(j+1)%6;f+=[[a,c,a+6],[c,c+6,a+6]]
 f+=[[12,13,14],[12,14,15],[12,15,16],[12,16,17]];add(p,n,uv,f,b)
for s,b in((1,'Head'),(-1,'Jaw')):
 for x in np.linspace(-.120,.120,12):
  c=abs(abs(x)-.0764)<.012;y=LY(x)+s*.030;z=ZF(x)-.042-(0 if s>0 else .012);tooth(x,z,y,s,.0120 if c else .0098,(.062 if s>0 else .050) if c else .025,b,.10*(1 if s>0 else .6) if c else 0)
o=np.argsort(-M,1)[:,:4];w=np.take_along_axis(M,o,1);w/=w.sum(1,keepdims=True);o=np.where(w>0,o,0)
for k,a,t in(('p',P,'f4'),('n',N,'f4'),('uv',UV,'f4'),('i',I,'u4'),('j',o,'u1'),('w',w,'f4')):np.asarray(a).astype(t).tofile(W+'low_'+k+'.bin')
json.dump({'bones':[[n,p,q.tolist()] for n,p,q in rig.B],'kind':rig.KIND,'points':{k:[v[0],*[round(float(q),4) for q in v[1:]]] for k,v in rig.POINTS.items()},'height':round(float(P[:,1].max()),3),'length':round(float(np.ptp(P[:,2])),3),'ball':[0,1.9,.2,4.0]},open(W+'rest.json','w'));os.makedirs(W+'see',exist_ok=True);np.savez(W+'see/low.npz',p=P.astype('f4'),n=N.astype('f4'),uv=UV.astype('f4'),i=I);print('corners',len(P),'triangles',len(I))
