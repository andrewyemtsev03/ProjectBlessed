# What the Foreman has in his hands and what draws his sledge.   python props.py <folder>   -> <folder>/staff, /chain, /rope: each then ../../shore-foes/9_pack.mjs <folder>/staff 500  (chain 2600, rope 1500)
#   forestaff: a pole as thick as an arm, 2.75 m, on a foot of stone; its bone lies where the right hand holds it, the foot is at -z     forechain: 9 m of cast bronze, LINKS rings, each its own bone     forerope: 9.3 m of plaited rope, a joint every .31 m (js/foreman-lines.js knows these lengths)
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from stuff import *;from gear import Gear,un
O=sys.argv[1]+'/';X,Y,Z=np.eye(3);one=lambda J,k:(lambda P:np.eye(J)[[k]*len(P)])
# ---- the staff. Along z, metres of the game; the hand at 0, its foot at -1.45, its head at +1.30
g=Gear(2);w=one(2,1);z=np.linspace(-1.32,1.30,15);b=np.c_[.012*np.sin(z*2.1),.010*np.cos(z*1.7),z];g.tube(b,np.interp(z,[-1.32,-.2,.2,1.1,1.22,1.30],[.062,.056,.052,.050,.062,.030]),w,kind='wood',sides=10)
# the foot: a dressed stone, eight sides, wider below, with a worn edge
def turned(z,r,sq,kind):
 f=np.linspace(0,2*np.pi,9)+np.pi/8;P,N=[],[]
 for i in range(len(z)-1):# each ring by itself: edges stay edges
  a,c=[np.stack([np.cos(f)*q*sq,np.sin(f)*q,np.full(9,h)],1) for h,q in((z[i],r[i]),(z[i+1],r[i+1]))]
  for k in range(8):
   p=np.array([a[k],a[k+1],c[k+1],c[k]]);n=un(np.cross(p[1]-p[0],p[3]-p[0]));n=n*np.sign((n*(p.mean(0)-[0,0,-1.45 if i==0 else p[:,2].mean()+.02])).sum()+1e-9);u0=COLS[kind][0]+(COLS[kind][1]-COLS[kind][0])*(.1+.8*((k*.37)%1)*.6);o=g.put(p,np.repeat(n[None],4,0),np.array([[u0,z[i]],[u0+.02,z[i]],[u0+.02,z[i+1]],[u0,z[i+1]]])%[9,1] if 0 else np.array([[u0,.1+k*.05],[u0+.02,.1+k*.05],[u0+.02,.35+k*.05],[u0,.35+k*.05]]),w(p));g.I.append(np.array([[o,o+1,o+2],[o,o+2,o+3]]))
turned([-1.452,-1.45,-1.42,-1.18,-1.10],[.004,.110,.135,.125,.075],1.15,'stone')
for z0,n,r in((-1.10,5,.012),(-.24,9,.008),(.98,4,.011)):
 rr=np.interp(z0,[-1.1,-.24,.98],[.072,.061,.056]);f=np.linspace(0,n*2*np.pi,n*9);g.tube(np.c_[np.cos(f)*rr,np.sin(f)*rr,z0+f/(2*np.pi)*r*2.05],r,w,kind='cord',sides=5)
write(O+'staff','forestaff',g,[['root',None,[0,0,0]],['Staff','root',[0,0,0]]],height=2.8,length=2.8,ball=[0,0,0,1.6])
# ---- the chain: 45 rings of .27 x .15 m, bar .034, every second one turned
LINKS,STEP=45,.20;bones=[['root',None,[0,0,0]]]+[['L%d'%i,'root',[0,0,round((i+.5)*STEP,4)]] for i in range(LINKS)];g=Gear(len(bones));a=np.linspace(0,2*np.pi,14,endpoint=False)
for i in range(LINKS):c,s=np.cos(a),np.sin(a);l,h=.118,.060;up,sd=(X,Y) if i%2 else (Y,X);C=np.outer(np.sign(c)*abs(c)**.72*l,Z)+np.outer(np.sign(s)*abs(s)**.85*h,sd)+Z*(i+.5)*STEP;g.tube(C,.0175,one(len(bones),i+1),closed=True,kind='bronze',sides=6)
write(O+'chain','forechain',g,bones,height=.2,length=9,ball=[0,0,0,12])
# ---- the tow rope, as thick as a wrist: three strands, each of them plaited stuff
N,DS=30,.31;bones=[['root',None,[0,0,0]]]+[['R%d'%i,'root',[0,0,round(i*DS,4)]] for i in range(N+1)];g=Gear(len(bones))
def along(P):
 q=np.clip(P[:,2]/DS,0,N-1e-6);j=q.astype(int);f=q-j;f=f*f*(3-2*f)*.4+f*.6;M=np.zeros((len(P),len(bones)));i=np.arange(len(P));M[i,j+1]+=1-f;M[i,np.minimum(j+2,N+1)]+=f;return M
for k in range(3):n=int(N*DS/.24*7);z=np.linspace(0,N*DS,n);f=z/.24*2*np.pi+k*2.0944;r=.0285*np.interp(z,[0,.04,N*DS-.10,N*DS],[.3,1,1,.3]);g.tube(np.c_[np.cos(f)*.030,np.sin(f)*.030,z],r,along,kind='cord',sides=6)
write(O+'rope','forerope',g,bones,height=.1,length=N*DS,ball=[0,0,0,12])
