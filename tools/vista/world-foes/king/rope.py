# The Quarry King's rope: 5.4 m of three laid strands, as thick as a wrist, between his hand and the block. It frays at one place and breaks there.   python rope.py W  -> W/low_*.bin, kingrope_*.png, rest.json (then ../../shore-foes/9_pack.mjs W 2600)
# Joints, each laid in the world by js/king-rope.js: R0..R24 every .225 m from the hand on; the break is between R13 and R14: A and B are its two ends (one place as long as it holds). G0 G1 G2 carry the strand that goes first. Fa Fb the loose fibres at the two ends: as good as nothing while it is whole
import sys,os,json,numpy as np;from PIL import Image
H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,os.path.join(H,'..','ropeman'));from gear import Gear,pictures
W=sys.argv[1]+'/';os.makedirs(W,exist_ok=True);NR,DR=24,.225;AT=13.5*DR;r=.036;PER=.30
B=[['root',None,[0,0,0]]]+[['R%d'%i,'root',[0,0,round(i*DR,4)]] for i in range(NR+1)]+[[k,'root',[0,0,round(z,4)]] for k,z in(('A',AT),('B',AT),('G0',AT-DR),('G1',AT),('G2',AT+DR),('Fa',AT),('Fb',AT))]
K={b[0]:i for i,b in enumerate(B)};J=len(B);g=Gear(J);R=np.random.RandomState(5)
def soft(f):return f*f*(3-2*f)*.4+f*.6
def line(names,at):# along these joints
 at=np.array(at)
 def w(P):
  z=P[:,2];j=np.clip(np.searchsorted(at,z)-1,0,len(at)-2);f=soft(np.clip((z-at[j])/(at[j+1]-at[j]),0,1));M=np.zeros((len(P),J));i=np.arange(len(P));M[i,[K[names[q]] for q in j]]+=1-f;M[i,[K[names[q+1]] for q in j]]+=f;return M
 return w
up=line(['R%d'%i for i in range(14)]+['A'],[i*DR for i in range(14)]+[AT]);dn=line(['B']+['R%d'%i for i in range(14,NR+1)],[AT]+[i*DR for i in range(14,NR+1)]);weak=line(['G0','G1','G2'],[AT-DR,AT,AT+DR]);on=lambda k:(lambda P:np.eye(J)[[K[k]]*len(P)])
def strand(k,z0,z1,w,thin=(1,1)):
 n=int((z1-z0)/PER*9)+1;z=np.linspace(z0,z1,n);a=z/PER*2*np.pi+k*2.0944;rr=r*.56*np.interp(z,[z0,z0+.05,z1-.05,z1],[thin[0],1,1,thin[1]]);g.tube(np.c_[np.cos(a)*r*.54,np.sin(a)*r*.54,z],rr,w,sides=6,kind='fibre')
for k in(0,1):strand(k,0,AT,up);strand(k,AT,NR*DR,dn)
strand(2,0,AT-.16,up,(1,.25));strand(2,AT-.17,AT+.17,weak);strand(2,AT+.16,NR*DR,dn,(.25,1))
# the loose fibres: out of the break, untwisted, some long, curling
for name,s in(('Fa',1),('Fb',-1)):
 for j in range(44):
  a=R.uniform(0,2*np.pi);l=R.uniform(.07,.24)*(1.25 if j<8 else 1);o=R.uniform(.05,.55);t=np.linspace(0,1,5);rad=r*R.uniform(.2,.95)+l*o*t**1.5;a_=a+s*t*R.uniform(.2,1.1);back=-.03 if j%3 else R.uniform(-.16,-.05)
  g.tube(np.c_[np.cos(a_)*rad,np.sin(a_)*rad,AT+s*(back+t*l)],np.linspace(1,.25,5)*(.0085 if j<8 else .0048),on(name),sides=3,kind='fibre')
P,N,U,G,I=g.done();o=np.argsort(-G,1)[:,:4];w=np.take_along_axis(G,o,1);w/=w.sum(1,keepdims=True);o=np.where(w>0,o,0);U=U*[1,1]
for k,a,t in(('p',P,'f4'),('n',N,'f4'),('uv',U,'f4'),('i',I,'u4'),('j',o,'u1'),('w',w,'f4')):np.asarray(a).astype(t).tofile(W+'low_'+k+'.bin')
json.dump({'bones':B,'kind':'kingrope','points':{},'height':.1,'length':NR*DR,'ball':[0,1,0,12]},open(W+'rest.json','w'))
for k,a in zip(('color','normal','orm'),pictures(1024)):
 if k=='color':a=np.clip(a*np.where(np.mgrid[0:1024,0:a.shape[1]][1][...,None]<.655*a.shape[1],[1.30,1.25,1.15],1),0,1)
 Image.fromarray((np.clip(a,0,1)*255+.5).astype('u1')).save(W+'kingrope_'+k+'.png')
print('rope',len(I),'triangles',len(P),'corners',AT,'the break')
