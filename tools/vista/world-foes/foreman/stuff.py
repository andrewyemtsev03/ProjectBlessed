# What the gear of the two giants is made of, one picture for all of it, five columns side by side: dry leaf, bleached wood, laid cord, bronze, pale stone. Leaf and wood were painted (ref/leaf.png, wood.png), the rest is code. It repeats downward; gear.py (../ropeman) knows the columns by these names.
import os,sys,numpy as np;from PIL import Image;from scipy import ndimage as nd
H=os.path.dirname(os.path.abspath(__file__));sys.path[:0]=[H,os.path.join(H,'..','ropeman')];import gear
COLS={'leaf':(.004,.496),'wood':(.504,.746),'cord':(.756,.842),'bronze':(.852,.916),'stone':(.926,.994)};LONG={'leaf':1.5,'wood':1.1,'cord':.50,'bronze':.5,'stone':.5}
gear.COL.clear();gear.COL.update(COLS);gear.LONG.clear();gear.LONG.update(LONG)
STRAPS=5# leaf straps side by side in its column
ss=lambda a:(lambda c:c*c*(3-2*c))(np.clip(a,0,1))
def strap(k):w=(COLS['leaf'][1]-COLS['leaf'][0])/STRAPS;return COLS['leaf'][0]+w*(k+.06),COLS['leaf'][0]+w*(k+.94)
def pictures(S=2048,wide=1024):
 R=lambda s,sd:(lambda q:(q-q.mean())/q.std())(nd.gaussian_filter(np.random.RandomState(sd).normal(size=(S,wide)),s,mode='wrap'));v,u=np.mgrid[0:S,0:wide].astype('f4');U=(u+.5)/wide;V=v/S;C=np.zeros((S,wide,3),'f4');HH=np.zeros((S,wide),'f4');ro=np.full((S,wide),.92,'f4');ao=np.ones((S,wide),'f4');me=np.zeros((S,wide),'f4');big=R((90,40),5)
 def photo(name,a,b,x1,sat,tint,gain,hk):# its left part, drawn out downward; the seam at the lower edge is laid over
  im=Image.open(os.path.join(H,'ref',name)).convert('RGB');w=int(round((b-a)*wide));im=im.crop((0,0,int(im.width*x1),im.height)).resize((w,S),Image.LANCZOS);c=(np.asarray(im).astype('f4')/255)**2.2;n=S//10;k=ss(np.arange(n)/n)[:,None,None];c[:n]=c[:n]*k+c[-n:][::1]*(1-k) if 0 else c[:n]*k+np.roll(c,n,0)[:n]*(1-k)
  g=c@np.array([.3,.59,.11],'f4');c=(g[...,None]+(c-g[...,None])*sat)*np.array(tint,'f4')*gain;x0=int(round(a*wide));s=np.s_[:,x0:x0+w];lo=nd.gaussian_filter(g,(6,5));d=np.clip((g-lo)/(lo+.02),-.8,.8);C[s]=np.clip(c,0,1)**(1/2.2);HH[s]=d*hk;ao[s]=np.clip(1+1.1*np.minimum(d,0),.3,1)
 photo('leaf.png',0,.5,.5,1.05,(1.02,.97,.84),.52,9);photo('wood.png',.5,.75,.42,.6,(1.06,1.02,.92),1.02,8)
 m=(U>=.75)&(U<.847);fib=.6*R((40,1.2),1)+.45*R((24,.8),2)+.25*R((70,4),3);a=(U-.756)/.086;t=((a+V*14)*3)%1;h=np.sqrt(np.clip(1-(2*t-1)**2,0,1));F=nd.map_coordinates(fib,[(v+u*6)%S,(u*1.3-v*.2)%wide],order=1,mode='wrap');st=np.array([.40,.335,.235])**2.2*1.35;C[m]=(np.clip(st*(.42+.62*h+.14*np.clip(F,-2,2)*h+.07*big)[...,None],0,1)**(1/2.2))[m];HH[m]=(h*5+F*.5)[m];ao[m]=(.35+.65*h)[m]
 # old bronze: brown, green where no hand comes, bright along what rubs
 m=(U>=.847)&(U<.921);p=R((14,14),7);q=R((3,3),8);g=ss((p*.6+q*.5+.1)/1.3)[...,None];br=np.array([.175,.105,.045]);gr=np.array([.085,.135,.105]);C[m]=(np.clip((br*(1-g)+gr*g)*(1+.16*q)[...,None]*1.5,0,1)**(1/2.2))[m];ro[m]=(.50+.30*g[...,0]+.05*q)[m];me[m]=(1-.75*g[...,0])[m];HH[m]=(q*.5-p*.3)[m]
 m=U>=.921;p=R((9,9),17);q=R((2.2,2.2),18);b=R((90,40),9);C[m]=(np.array([.66,.64,.585])*(1+.05*b+.05*p+.05*q)[...,None]*(1-.28*np.clip(p-1.1,0,1)[...,None]*np.array([.7,1,1.3])))[m];HH[m]=(p*1.6+q*.7-2.5*np.clip(p-1.2,0,1))[m];ro[m]=.78;ao[m]=np.clip(1-.35*np.clip(p-1.1,0,1),0,1)[m]
 dx=(np.roll(HH,-1,1)-np.roll(HH,1,1))*.22;dy=-(np.roll(HH,-1,0)-np.roll(HH,1,0))*.22;q=np.stack([-dx,-dy,np.ones_like(dx)],-1);q/=np.linalg.norm(q,axis=-1)[...,None];return np.clip(C,0,1),q*.5+.5,np.stack([ao,np.clip(ro,.3,1),me],-1)
def box(g,c,ax,h,w,kind,uv=None,bevel=0):# a straight piece: middle, three axes, half sizes (the last one is its length)
 a,b=COLS[kind];T=LONG[kind];R=np.random.RandomState(int(abs(c[0]*977+c[1]*331+c[2]*177)*100)%9999);off=R.uniform(0,.5);u0=a+(b-a)*R.uniform(0,.35)
 for i in range(3):
  for s in(1,-1):
   j,k=(i+1)%3,(i+2)%3
   if k!=2 and j==2:j,k=k,j# the picture runs along it
   q=np.array([[-1,-1],[1,-1],[1,1],[-1,1]]);P=np.array([c+ax[i]*h[i]*s+ax[j]*h[j]*x+ax[k]*h[k]*y for x,y in q]);N=np.repeat((ax[i]*s)[None],4,0)+(np.array([ax[j]*x+ax[k]*y for x,y in q])*bevel);N/=np.linalg.norm(N,axis=1)[:,None];wu=min(.6,h[j]*2/.30)*(b-a);UV=np.c_[u0+(q[:,0]+1)/2*wu,off+(q[:,1]+1)/2*min(.45,h[k]*2/T)];o=g.put(P,N,UV,w(P));g.I.append(np.array([[o,o+1,o+2],[o,o+2,o+3]]))
def write(W,kind,g,bones,points={},**r):
 import json;P,N,U,G,I=g.done();o=np.argsort(-G,1)[:,:4];w=np.take_along_axis(G,o,1);w/=w.sum(1,keepdims=True);o=np.where(w>0,o,0);o,w=[np.pad(q,((0,0),(0,4-q.shape[1]))) for q in(o,w)];os.makedirs(W,exist_ok=True)
 for k,a,t in(('p',P,'f4'),('n',N,'f4'),('uv',U,'f4'),('i',I,'u4'),('j',o,'u1'),('w',w,'f4')):np.asarray(a).astype(t).tofile(W+'/low_'+k+'.bin')
 json.dump({'bones':bones,'kind':kind,'points':points,**r},open(W+'/rest.json','w'))
 for k,a in zip(('color','normal','orm'),pictures(1024,1024)):Image.fromarray((np.clip(a,0,1)*255+.5).astype('u1')).save(W+'/'+kind+'_'+k+'.png')
 print(kind,len(I),'triangles',len(P),'corners')
