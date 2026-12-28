# Her hide in two sheets, put together from the peeled pieces (unroll.py, head_bake.py): 'ice', twelve metres that are nowhere repeated, from under the skull over the neck onto the body, and 'mid', a length of body that goes on into itself. Where two pieces meet the cut runs along the gaps between scales; broad shapes and tones go over softly.
#   python compose.py out headneck neck bodyA bodyB      (folders of base normal rm ao .png + high.npy)  ->  out/{ice,mid}_{color,normal,arm}.png, high_{ice,mid}.npy (how far she stands off her middle, 1 = as thick as she is on the whole there), hide.json
import sys,os,json
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as G,gaussian_filter1d as G1,map_coordinates
from concurrent.futures import ThreadPoolExecutor as T
Image.MAX_IMAGE_PIXELS=None;out,collar,neck,A,B=map(os.path.abspath,sys.argv[1:6]);os.makedirs(out,exist_ok=True)
W=2048;LONG=12.0;ROWS=4096;PX=ROWS/LONG# points a metre along her
blur=lambda a,s:G(a,(s,s)+(0,)*(a.ndim-2),mode=('nearest','wrap')+('nearest',)*(a.ndim-2))
# one piece as an array: r g b (linear) | nx ny | rough | ao | height
def piece(d,long,nominal):
 n=int(round(long*PX));f=lambda k:np.asarray(Image.open(f'{d}/{k}.png').convert('RGB').resize((W,n),Image.BOX if k!='base' else Image.LANCZOS),'f4')/255
 with T(5) as ex:b,m,r,a,h=ex.map(lambda k:np.asarray(Image.fromarray(np.load(d+'/high.npy')).resize((W,n),Image.BOX),'f4') if k=='h' else f(k),['base','normal','rm','ao','h'])
 return np.dstack([b**2.2,m[:,:,:2]*2-1,r[:,:,1],a[:,:,0],h/(nominal or np.median(h))]).astype('f4')
def soft(a,s):# a wide blur, worked out on a quarter of the size
 n,w=a.shape[:2];h=max(2,n//4);f=lambda x:np.asarray(Image.fromarray(x).resize((w//4,h),Image.BOX),'f4');g=lambda x:np.asarray(Image.fromarray(x).resize((w,n),Image.BILINEAR),'f4');one=lambda x:g(G(f(np.ascontiguousarray(x)),(s*h/n,s/4),mode=('nearest','wrap')))
 return one(a) if a.ndim==2 else np.dstack([one(a[:,:,k]) for k in range(a.shape[2])])
def mix(a,b,m,m2=None):# a where m is 0, b where it is 1: fine things with a narrow edge, broad ones over a hand's breadth and more (or where m2 says)
 la,lb=soft(a,22),soft(b,22);lo=(soft(m,46) if m2 is None else soft(m2,12))[:,:,None];hi=blur(m,1.3)[:,:,None];return la+(lb-la)*lo+(a-la)+((b-lb)-(a-la))*hi
def cut(a,b):# rows down a both have, the first one above: 1 where the second one begins. The cheapest way across, best where both are dark gaps
 d=np.abs(blur(a,1)-blur(b,1));c=d[:,:,:3].sum(2)*2.2+d[:,:,3:5].sum(2)*.5+d[:,:,6]*.8+d[:,:,7]*9+.12*np.minimum(a[:,:,6],b[:,:,6])
 c=np.roll(c,W//2,1);n=c.shape[0];y=np.linspace(-1,1,n)[:,None];c=c+.9*np.abs(y)**6;E=c.copy();
 for x in range(1,W):
  p=E[:,x-1];q=np.minimum(p,np.minimum(np.r_[p[1:],9e9],np.r_[9e9,p[:-1]])+.02);E[:,x]+=q
 r=np.zeros(W,int);r[-1]=E[:,-1].argmin()
 for x in range(W-2,-1,-1):
  k=r[x+1];l=max(0,k-1);r[x]=l+(E[l:k+2,x]+.02*(np.arange(l,min(n,k+2))!=k)).argmin()
 r=np.roll(r,-(W//2));return (np.arange(n)[:,None]>=r[None]).astype('f4')
def join(a,b,over):# b goes on from a, over: how many rows both have
 A_,B_=a[-over:],b[:over];return np.concatenate([a[:-over],mix(A_,B_,cut(A_,B_)),b[over:]])
# heals a mark: what lies beside it (du, dv of the sheet) grows over it. line: points u, v; wide: metres
def heal(p,line,wide,du,dv=0.):
 n=p.shape[0];L=np.array(line,float);yy,xx=np.mgrid[0:n,0:W].astype('f4');best=np.full((n,W),9e9,'f4');M=[W,n]
 for (u0,v0),(u1,v1) in zip(L[:-1],L[1:]):
  ax,ay,bx,by=u0*W,v0*n,u1*W,v1*n;dx,dy=bx-ax,by-ay;t=np.clip(((xx-ax)*dx+(yy-ay)*dy)/(dx*dx+dy*dy+1e-9),0,1);best=np.minimum(best,np.hypot(xx-ax-t*dx,yy-ay-t*dy))
 q=np.roll(np.roll(p,-int(du*W),1),-int(dv*n),0);r=int(wide*PX)+150;y0=max(0,int(L[:,1].min()*n)-r);y1=min(n,int(L[:,1].max()*n)+r);o=p.copy();o[y0:y1]=mix(p[y0:y1],q[y0:y1],(best[y0:y1]<wide*PX+34).astype('f4'),(best[y0:y1]<wide*PX+42).astype('f4'));return o
with T(4) as ex:a,b,c,d=[f.result() for f in (ex.submit(piece,collar,1.68,.87),ex.submit(piece,neck,5.1637,None),ex.submit(piece,A,7.8475,None),ex.submit(piece,B,7.4041,None))]
print([x.shape[0] for x in(a,b,c,d)],flush=True)
def fixneck(b):
 b=heal(b,[(.835,.24),(.800,.38),(.775,.44)],.05,.075);b=heal(b,[(.205,.895),(.245,.975)],.06,-.07);return heal(b,[(.795,.895),(.755,.975)],.06,.07)
def fixa(c):
 c=heal(c,[(.236,.215),(.225,.33),(.190,.46),(.150,.55),(.138,.68)],.09,-.075);
 for u,v in((.322,.06),(.685,.078),(.352,.584),(.66,.582),(.683,.92)):c=heal(c,[(u,v-.004),(u,v+.004)],.08,.07)
 return c
# MANY SMALL SCALES. The sculptor gave her body too few, too big ones. Muscle, folds and mottling stay as he made them; what is finer than a hand is laid anew over back and flanks from his own pieces, made smaller: patches chosen so that each goes on from the last, cut along the gaps
K=2.25;D0=.352# how much smaller; where back and flanks end, to either side of the back (the belly keeps its shields)
def fine(p):# colour as so many times the tone round it, all else as a difference
 l=soft(p,22);q=p-l;q[:,:,:3]=np.clip(p[:,:,:3]/np.maximum(l[:,:,:3],1e-3),.15,3.2)-1;return q
def shrink(p):
 c=np.roll(p,W//2,1);a,b=int((.5-D0)*W)+8,int((.5+D0)*W)-8;q=fine(c)[:,a:b];n,w=q.shape[:2];f=lambda x:np.asarray(Image.fromarray(np.ascontiguousarray(x)).resize((int(w/K),int(n/K)),Image.LANCZOS),'f4');q=np.dstack([f(q[:,:,k]) for k in range(8)]);q[:,:,7]/=K;return q
def path(c):# cheapest way down through c (rows, overlap): 1 from there on to the right
 n,o=c.shape;E=c.copy()
 for y in range(1,n):p=E[y-1];E[y]+=np.minimum(p,np.minimum(np.r_[9e9,p[:-1]],np.r_[p[1:],9e9]))
 r=np.zeros(n,int);r[-1]=E[-1].argmin()
 for y in range(n-2,-1,-1):l=max(0,r[y+1]-1);r[y]=l+E[y,l:r[y+1]+2].argmin()
 return (np.arange(o)[None]>=r[:,None]).astype('f4')
def quilt(src,rows,cols,seed,P=250,O=84):
 R=np.random.default_rng(seed);w8=np.array([1.2,1.2,1.2,1,1,.0,1.6,14.],'f4');lo=[(s[::4,::4]*w8) for s in src];out=np.zeros((rows+P,cols+P,8),'f4');low=np.zeros(((rows+P)//4+1,(cols+P)//4+1,8),'f4');S=(P-O)//4*4;p4=P//4;o4=O//4
 for y in range(0,rows,S):
  for x in range(0,cols,S):
   Y,X=y//4,x//4;best=None;t=low[Y:Y+p4,X:X+p4];m=np.zeros((p4,p4,1),'f4')
   if y:m[:o4]=1
   if x:m[:,:o4]=1
   for _ in range(70):
    k=R.integers(len(src));L=lo[k];i,j=R.integers(L.shape[0]-p4-1),R.integers(L.shape[1]-p4-1)
    e=float((((L[i:i+p4,j:j+p4]-t)**2)*m).sum()) if (x or y) else 0.
    if best is None or e<best[0]:best=(e,k,i*4,j*4)
   _,k,i,j=best;q=src[k][i:i+P,j:j+P];old=out[y:y+P,x:x+P];M=np.ones((P,P),'f4');d=(((q-old)*w8)**2).sum(2)
   if x:M[:,:O]=np.minimum(M[:,:O],path(d[:,:O]))
   if y:M[:O]=np.minimum(M[:O],path(d[:O].T).T)
   M=G(M,.8) if (x or y) else M;M[O:,O:]=1;out[y:y+P,x:x+P]=old+(q-old)*M[:,:,None];low[Y:Y+p4,X:X+p4]=(out[y:y+P,x:x+P][::4,::4]*w8)[:p4,:p4]
 return out[:rows,:cols]
def small(p,src,seed,keep=None):# keep: 1 where the sculptor's own fine work stays
 n=p.shape[0];a=int((.5-D0)*W);cols=W-2*a;q=quilt(src,n,cols,seed);full=np.zeros_like(p);full[:,a:a+cols]=q;yy=np.arange(n);R=np.random.default_rng(seed+9);wob=G1(R.normal(size=(2,n)),26,1,mode='wrap')*90;x=np.arange(W)[None];m=((x>a+14+wob[0][:,None])&(x<W-a-14-wob[1][:,None])).astype('f4');full=np.roll(full,-(W//2),1);m=np.roll(m,-(W//2),1)
 if keep is not None:m=m*(1-keep)
 m=blur(m,2.2)[:,:,None];low=soft(p,22);full[:,:,:3]*=low[:,:,:3];return low+(p-low)*(1-m)+full*m
def near(n,line,wide,edge=30):# 1 along a line of points u, v
 yy,xx=np.mgrid[0:n,0:W].astype('f4');best=np.full((n,W),9e9,'f4');L=np.array(line,float)
 for (u0,v0),(u1,v1) in zip(L[:-1],L[1:]):ax,ay,bx,by=u0*W,v0*n,u1*W,v1*n;dx,dy=bx-ax,by-ay;t=np.clip(((xx-ax)*dx+(yy-ay)*dy)/(dx*dx+dy*dy+1e-9),0,1);best=np.minimum(best,np.hypot(xx-ax-t*dx,yy-ay-t*dy))
 return np.clip((wide*PX+edge-best)/edge,0,1).astype('f4')
def loop(d):
 o=int(1.0*PX);return np.concatenate([mix(d[-o:],d[:o],cut(d[-o:],d[:o])),d[o:-o]])# goes on into itself
with T(3) as ex:b,c,d=[f.result() for f in(ex.submit(fixneck,b),ex.submit(fixa,c),ex.submit(heal,d,[(.143,.68),(.143,.692)],.09,.06))]
src=[shrink(c),shrink(d)];nc=c.shape[0];folds=np.maximum.reduce([near(nc,[(u,v),(u2,v2)],.10) for u,v,u2,v2 in((.17,.17,.38,.175),(.17,.195,.38,.20),(.17,.22,.38,.22),(.62,.17,.83,.17),(.62,.195,.83,.195),(.62,.22,.83,.225),(.10,.80,.38,.80),(.62,.80,.90,.80),(.13,.835,.38,.835),(.62,.83,.88,.83))]+[near(nc,[(.761,.24),(.807,.42),(.851,.56),(.857,.63)],.07)])
with T(2) as ex:c,d=[f.result() for f in(ex.submit(small,c,src,3,folds),ex.submit(small,d,src,4))]
d=loop(d)
MID=d.shape[0]/PX;print('one length of the middle',round(MID,3),'m',flush=True)
o=int(.93*PX);s=join(a,b,o);print('neck begins at',round((a.shape[0]-o)/PX,2),end=' ');k=s.shape[0];o=int(1.25*PX);s=join(s,c,o);print('body at',round((k-o)/PX,2),flush=True)
# its last metre goes over into the first of the next sheet
o=int(1.1*PX);s=s[:ROWS];tail=d[-o:];s=np.concatenate([s[:-o],mix(s[-o:],tail,cut(s[-o:],tail))])
# THE SCULPTOR'S FOLDS lay in three places of the neck for good, however she held it. A neck folds where it bends, and only on the inside: that is the game's business (gpu/foes/serpent-gl.js, hide). Here they are ironed out to faint creases; scales, tone and muscle stay
def iron(p,k=.72):
 n=p.shape[0];both=lambda L:near(n,L,.13,60)+near(n,[(1-u,v) for u,v in L],.13,60);m=np.clip(sum(both(L) for L in([(.15,.112),(.22,.150),(.31,.152),(.35,.128)],[(.18,.128),(.26,.160),(.33,.150)],[(.13,.262),(.21,.292),(.30,.302),(.35,.272)],[(.20,.300),(.28,.322),(.34,.300)],[(.09,.352),(.15,.395),(.24,.428),(.33,.392),(.42,.362),(.5,.352)],[(.12,.358),(.20,.398),(.28,.402),(.36,.366),(.5,.376)])),0,1);m=soft(m,14)[:,:,None]*k
 a,b=soft(p,7),soft(p,60);q=p.copy();q[:,:,3:5]-=(a-b)[:,:,3:5]*m;q[:,:,7]-=(a-b)[:,:,7]*m[:,:,0];r=np.clip(b/np.maximum(a,1e-3),.6,2.4);w=[0,1,2,6];q[:,:,w]*=1+(r[:,:,w]-1)*m;return q
s=iron(s)
def save(p,n,rows):
 h=p[:,:,7];hp=np.clip((h-blur(h,26))*9+.5,0,1)# b of the third sheet: what stands out over its surroundings, a hand wide
 f=lambda a:Image.fromarray(np.clip(a*255+.5,0,255).astype('u1')).resize((W,rows),Image.BOX)
 z=np.sqrt(np.clip(1-(p[:,:,3:5]**2).sum(2),0,1));f(np.clip(np.maximum(p[:,:,:3],soft(p[:,:,:3],10)*.30),0,1)**(1/2.2)).save(f'{out}/{n}_color.png');f(np.dstack([p[:,:,3:5]*.5+.5,z*.5+.5])).save(f'{out}/{n}_normal.png');f(np.dstack([p[:,:,6],p[:,:,5],hp])).save(f'{out}/{n}_arm.png');np.save(f'{out}/high_{n}.npy',h.astype('f4'));print(n,p.shape,'stands',np.percentile(h,[0,1,50,99,100]).round(3),'tone',p[:,:,:3].mean((0,1)).round(4),flush=True)
with T(2) as ex:list(ex.map(lambda q:save(*q),[(s,'ice',ROWS),(d,'mid',2048)]))
json.dump({'from':-.35,'long':LONG,'mid':MID},open(out+'/hide.json','w'))
