# What a Rope man throws: the sling with its stone, and 8.4 m of cord with a hook at the end. One body, every part on joints of its own: js/rope-line.js lays them in the world.   python line.py W  -> low_*.bin, rest.json, ropeline_*.png (then ../../shore-foes/9_pack.mjs W 2600)
import sys,os,json,numpy as np;from PIL import Image
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from gear import Gear,hook,pictures
W=sys.argv[1]+'/';os.makedirs(W,exist_ok=True);NS,DS,NL,DL=7,.17,28,.30;B=[['root',None,[0,0,0]]]+[['S%d'%i,'root',[0,0,round(i*DS,4)]] for i in range(NS+1)]+[['Stone','root',[0,0,round(NS*DS,4)]]]+[['L%d'%i,'root',[0,0,round(i*DL,4)]] for i in range(NL+1)]+[['Hook','root',[0,0,round(NL*DL,4)]]];K={b[0]:i for i,b in enumerate(B)};J=len(B);g=Gear(J)
def along(c,n,d):
 def w(P):
  h=np.clip(P[:,2]/d,0,n-1e-6);j=h.astype(int);f=h-j;f=f*f*(3-2*f)*.4+f*.6;A=np.zeros((len(P),J));i=np.arange(len(P));A[i,[K[c+str(q)] for q in j]]=1-f;A[i,[K[c+str(q+1)] for q in j]]=f;return A
 return w
on=lambda k:(lambda P:np.eye(J)[[K[k]]*len(P)])
L=NS*DS;z=np.linspace(0,L-.05,22)
for s in(1,-1):g.tube(np.c_[s*(.009+.014*np.clip((z-L+.35)/.3,0,1)),0*z,z],.0145,along('S',NS,DS),sides=5)
# bindings of white bark along it: from above the circle is seen by them
for c in(.30,.52,.72,.90):
 for f in(-.020,0,.020):a=np.linspace(0,2*np.pi,8,endpoint=False);g.tube(np.c_[np.cos(a)*.027,np.sin(a)*.019,c*L+f+0*a],.0125,along('S',NS,DS),closed=True,sides=5)
# the cradle: woven flat, its two edges up round the stone
for s in(-.030,-.015,0,.015,.030):q=np.linspace(-.075,.075,9);g.tube(np.c_[s*np.sqrt(np.clip(1-(q/.080)**2,0,1))*1.0,-.040*np.sqrt(np.clip(1-(q/.09)**2,0,1))*np.sqrt(1-(s/.05)**2)+.0*q,L+q],.0095,on('S%d'%NS),sides=5)
R=np.random.RandomState(6);th,ph=np.meshgrid(np.linspace(0,np.pi,9),np.linspace(0,2*np.pi,15));d=np.stack([np.sin(th)*np.cos(ph),np.sin(th)*np.sin(ph),np.cos(th)],-1);r=.060*(1+.10*np.sin(3*d[...,0]+1)*np.cos(2*d[...,1])+.07*np.sin(4*d[...,2]+2*d[...,0]));P=d*r[...,None]*[1,.86,1.16];n=d*[1,1.16,.86];n/=np.linalg.norm(n,axis=-1,keepdims=True);o=g.put((P+[0,0,L]).reshape(-1,3),n.reshape(-1,3),np.c_[.70+.26*ph.ravel()/6.2832,.1+.35*th.ravel()/np.pi],np.eye(J)[K['Stone']]);i=np.arange(15*9).reshape(15,9);q=np.c_[i[:-1,:-1].ravel(),i[1:,:-1].ravel(),i[1:,1:].ravel(),i[:-1,1:].ravel()]+o;g.I+=[q[:,[0,1,2]],q[:,[0,2,3]]]
E=NL*DL;z=np.linspace(0,E,NL*5+1);g.tube(np.c_[0*z,0*z,z],.0115,along('L',NL,DL),sides=5)
for f in(.0,.011,.022):a=np.linspace(0,2*np.pi,10,endpoint=False);g.tube(np.c_[np.cos(a)*.017,np.sin(a)*.017,E+.004+f+0*a],.0070,on('Hook'),closed=True,sides=5)
hook(g,np.array([0,0,E]),np.array([0,0,1.]),np.array([0,1.,0]),np.array([1.,0,0]),.27,on('Hook'))
P,N,U,G,I=g.done();o=np.argsort(-G,1)[:,:4];w=np.take_along_axis(G,o,1);w/=w.sum(1,keepdims=True);o=np.where(w>0,o,0)
for k,a,t in(('p',P,'f4'),('n',N,'f4'),('uv',U,'f4'),('i',I,'u4'),('j',o,'u1'),('w',w,'f4')):np.asarray(a).astype(t).tofile(W+'low_'+k+'.bin')
json.dump({'bones':B,'kind':'ropeline','points':{},'height':.1,'length':E,'ball':[0,1,0,13]},open(W+'rest.json','w'))
for k,a in zip(('color','normal','orm'),pictures(1024)):a=np.clip(a*np.where(np.mgrid[0:a.shape[0],0:a.shape[1]][1][...,None]<.655*a.shape[1],[1.75,1.80,1.95],1),0,1) if k=='color' else a;Image.fromarray((np.clip(a,0,1)*255+.5).astype('u1')).save(W+'ropeline_'+k+'.png')
print('line',len(I),'triangles',len(P),'corners')
