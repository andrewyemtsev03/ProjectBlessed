# The surface of an old gallows rope: three strands laid round each other, each of many yarns, each of fibres; worked out as heights, then seen as colour, normal and occlusion/roughness.
#   python rope_tex.py outfolder        u once round the rope, v along it: one picture is TURNS turns of the lay. Tiles both ways.
import sys,os,numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter,map_coordinates
out=sys.argv[1];os.makedirs(out,exist_ok=True);W,H,TURNS=512,1024,2;rng=np.random.default_rng(5);SS=2;w,h=W*SS,H*SS
v,u=np.meshgrid((np.arange(h)+.5)/h,(np.arange(w)+.5)/w,indexing='ij')
def noise(a,b,seed,sm=0):   # smooth noise that tiles, a cells round, b along
 r=np.random.default_rng(seed).random((b,a));return map_coordinates(r,[v*b,u*a],order=3 if sm else 1,mode='grid-wrap')
wob=(noise(3,9,1,1)-.5)*.10
p=3*u+3*TURNS*v+wob;s=np.floor(p)%3;x=(p-np.floor(p))*2-1            # which strand, and where across it
strand=np.sqrt(np.clip(1-(x*.98)**2,0,1))
# the yarns of a strand lie nearly along the rope: laid the other way
Y=5;q=Y*x/2-4*3*TURNS*v+s*1.7+(noise(5,24,3,1)-.5)*.35;qx=(q-np.floor(q))*2-1;yarn=np.sqrt(np.clip(1-qx**2,0,1));yid=(np.floor(q)*7+s*13)
# fibres: noise drawn out along the yarns
def along(cells,b,seed):
 r=np.random.default_rng(seed).random((b,cells));c=(q*cells/3+s*11)%cells;return map_coordinates(r,[(v*b)%b,c],order=1,mode='grid-wrap')
fib=along(48,70,4)*.6+along(96,130,6)*.4
fray=np.clip((noise(20,60,8,1)-.62)*4,0,1)
hgt=strand*1.0+yarn*.26*(1-.6*fray)+(fib-.5)*.16*(1+fray)
# loose hairs over it
hair=np.zeros((h,w),'f4')
for i in range(260):
 a,b=rng.random()*w,rng.random()*h;d=rng.normal(np.pi/2,.75);L=int(rng.uniform(30,120)*SS);k=rng.normal(0,.010/SS);t=np.arange(L);an=d+np.cumsum(np.full(L,k));X=(a+np.cumsum(np.cos(an))).astype(int)%w;Z=(b+np.cumsum(np.sin(an))).astype(int)%h;hair[Z,X]=rng.uniform(.5,1);hair[Z,(X+1)%w]=.5
g=lambda a,r:gaussian_filter(a,r,mode='wrap')
hgt=hgt+g(hair,.8*SS/2)*.10
dx=(np.roll(hgt,-1,1)-np.roll(hgt,1,1))/2;dy=(np.roll(hgt,-1,0)-np.roll(hgt,1,0))/2;S=17*SS/2          # heights in pixels: a strand stands about a sixth of its width proud
n=np.stack([-dx*S,dy*S,np.ones_like(dx)],-1);n/=np.linalg.norm(n,axis=-1,keepdims=True)                         # +Y up in the picture (glTF), v runs down it
ao=np.clip(1-(g(hgt,9*SS)-hgt)*1.5-(g(hgt,3*SS)-hgt)*.8,.12,1);ao=np.where(ao>1,1,ao)
dirt=np.clip(noise(4,10,21,1)*.7+noise(11,30,22,1)*.4-.25,0,1);tone=.75+.5*((yid*.6180339)%1);
lin=lambda c:np.array(c)
hemp=lin([.215,.130,.060]);pale=lin([.42,.30,.165]);mud=lin([.036,.025,.017])
c=hemp*(tone*(.55+.9*fib))[...,None];up=np.clip((hgt-1.05)*3.2,0,1)[...,None];c=c*(1-up*.45)+pale*up*.45;c=c+(pale*1.1-c)*(np.clip(g(hair,.8*SS/2)*1.2,0,1)*.5)[...,None]
deep=np.clip((.95-hgt)*1.5,0,1);m=np.clip(deep*.85+dirt*.45,0,.95)[...,None];c=c*(1-m)+mud*m
c=np.clip(c,0,1);c=np.where(c<=.0031308,c*12.92,1.055*c**(1/2.4)-.055)
rough=np.clip(.90-.10*up[...,0]+.05*(fib-.5),0,1)
def save(a,n):Image.fromarray((np.clip(a,0,1)*255+.5).astype('u1')).resize((W,H),Image.LANCZOS).save(os.path.join(out,n))
save(c,'rope_base.png');save(n*.5+.5,'rope_normal.png');save(np.stack([ao,rough,np.zeros_like(ao)],-1),'rope_orm.png');print('rope',W,H)
