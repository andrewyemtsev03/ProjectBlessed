# The ground as a mesh, out of plan.py: fine where the fight is, wide towards the horizon. 10_ground.py -> W/raw/ground.{json,bin}, walk.{json,bin}
import os,json,numpy as np
from scipy.spatial import Delaunay
from scipy.ndimage import map_coordinates,gaussian_filter as G,zoom
from PIL import Image
import plan as p
from importlib import import_module
soil=import_module('03_soil');W=os.environ['W'];os.makedirs(W+'/raw',exist_ok=True);ss=p.ss
M=np.load(W+'/mask/all.npy');N=M.shape[1];mm=31.2/N
def ras(a,x,z):return map_coordinates(a,[(z+15.6)/mm-.5,(x+15.6)/mm-.5],order=1,mode='nearest')
# the pits, clods and hoof marks of the soil photographs as real height, but only what is wider than a hand. The rest stays in the normal map
v=(np.arange(N)+.5)*mm-15.6;X,Z=np.meshgrid(v,v);T={k:soil.photo(n,*a,px=mm) for k,(n,*a) in soil.SOIL.items() if k in('mud','crumb','burnt','dry')}
r=np.hypot(X,Z);B,wet,straw,rut,scuff,lane,stub=M[1],M[2],M[3],M[4],M[5],M[6],M[7]
h=lambda k,*a:soil.lay(T[k],X,Z,*a)[...,5]-.5
mud=np.where(p.fbm(X,Z,1.5,107,3)>.5,h('mud',2.9,1.1,.1,1.25),h('mud',.9,.3,.8));trod=np.clip(.55*np.exp(-((r-9.3)/1.9)**2)*ss(.38,.62,p.fbm(X,Z,2.1,109,3))*1.5+.75*wet+.55*rut+.5*lane,0,1)
crumb=np.where(p.fbm(X,Z,1.3,103,3)>.52,h('crumb',2.6,.2,.9,.93),h('crumb',1.35,.7,.4,1.12))
clods=G(np.random.default_rng(8).random((N,N)).astype(np.float32),2.6);clods=np.clip((clods-clods.mean())/clods.std()-.9,0,2.2)            # turned clods in the furrows outside
pit=G(h('dry',.3,.4,1.1)*.020*(1-trod)+mud*.075*trod+crumb*.024+p.fbm(X,Z,.33,151,3)*.016,1.0)+G(clods,.8)*.020*ss(11.5,13.5,r)*(1-.6*lane)+G(clods,.8)*.005+straw**2*.012*p.noise(X,Z,.11,155)
H=M[0]+pit-pit.mean();fade=ss(15.55,15.0,np.maximum(np.abs(X),np.abs(Z)));H=M[0]+(pit-pit.mean())*fade
INNER=p.HALF
# points: a grid of 4.6 cm in the circle, then coarser in steps, turned with the rows where the furrows run
def grid(R0,R1,d,seed):
    n=int(R1/d)+1;g=np.arange(-n,n+1)*d;x,z=np.meshgrid(g,g);x=x+(np.arange(len(g))%2)[:,None]*d*.5;x=x.ravel();z=z.ravel();q=np.maximum(np.abs(x),np.abs(z));m=(q>R0)&(q<=R1);return np.c_[x[m],z[m]]
def along(R0,R1,dw,da):                       # rows of points that follow the furrows
    n=int(R1*1.6/dw);m=int(R1*1.6/da);w,a=np.meshgrid(np.arange(-n,n+1)*dw,np.arange(-m,m+1)*da);a=a+(np.arange(2*n+1)%2)[None]*da*.5;c,s=np.cos(p.ROWS),np.sin(p.ROWS);w0=w-2.6*np.sin(a/31+.4)-.35*np.sin(a/9.);x=(w0*c+a*s).ravel();z=(w0*s-a*c).ravel();q=np.maximum(np.abs(x),np.abs(z));k=(q>R0)&(q<=R1);return np.c_[x[k],z[k]]
E=np.arange(-INNER,INNER+1e-6,.06);border=np.r_[np.c_[E,E*0-INNER],np.c_[E,E*0+INNER],np.c_[E[1:-1]*0-INNER,E[1:-1]],np.c_[E[1:-1]*0+INNER,E[1:-1]]];cross=np.arange(-INNER+.06,INNER-.05,.046);cross=cross[np.abs(cross)>1e-6]
P=[grid(0,INNER-.03,.046,1),np.c_[cross,cross*0],np.c_[cross*0,cross],[[0,0]],border,along(INNER+.05,27,.12,.42),along(27.05,60,.18,.9),grid(60.3,96,.95,2),grid(97,190,2.4,3),grid(193,420,6.5,4)]
for t in p.TRACKS[:2]:                        # the wheel tracks go on through the lanes
    L=p.Line(t[3],.2);o=np.arange(-1.1,1.11,.07);q=(L.p[:,None]+np.stack([-L.t[:,1],L.t[:,0]],-1)[:,None]*o[None,:,None]).reshape(-1,2);k=np.maximum(*np.abs(q).T)>INNER+.1;P.append(q[k]+np.random.default_rng(3).normal(0,.003,q[k].shape))
P=np.concatenate([np.asarray(q,float) for q in P]);P=np.unique(np.round(P,4),axis=0)
# a seam along x=0, z=0 and the border so that every quarter keeps to its own picture
I=np.maximum(*np.abs(P).T)<=INNER+1e-6;near=(np.abs(P)<.02);snap=I&(near[:,0]|near[:,1]);P=P[~(snap&(P!=0).all(1))]
F=Delaunay(P).simplices;a,b,c=(P[F[:,i]] for i in range(3));u=b-a;v2=c-a;area=u[:,0]*v2[:,1]-u[:,1]*v2[:,0];F=np.where((area>0)[:,None],F[:,[0,2,1]],F);F=F[np.abs(area)>1e-7]
x,z=P.T;I=np.maximum(np.abs(x),np.abs(z))<=INNER+1e-6;y=np.zeros(len(P));y[I]=ras(H,x[I],z[I]);J=np.flatnonzero(~I)
from concurrent.futures import ProcessPoolExecutor
def outer(k):
    a,b=x[k],z[k];w,_=p.rows(a,b);R=np.hypot(a,b);return p.soft(a,b)+(p.fbm(a,b,.3,151,3)-.5)*.05*ss(60,30,R),p.burnt(a,b),p.wet(a,b),p.lane(a,b),p.mown(a,b),p.flat(a,b)[0]*(R<64)
if __name__=='__main__':
    t=J[np.argsort(np.hypot(x[J],z[J]))]
    with ProcessPoolExecutor(4) as ex:R=list(ex.map(outer,[t[i::8] for i in range(8)]))
    bu,we,la,mo,fl=(np.zeros(len(P)) for _ in range(5))
    for i,q in enumerate(R):
        k=t[i::8]
        for d,s in zip((y,bu,we,la,mo,fl),q):d[k]=s
    bu[I]=ras(M[1],x[I],z[I]);we[I]=ras(M[2],x[I],z[I]);la[I]=ras(M[6],x[I],z[I]);V=np.c_[x,y,z]
    fn=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]);n=np.zeros_like(V);[np.add.at(n,F[:,i],fn) for i in range(3)];n/=np.linalg.norm(n,axis=1)[:,None];print('facing up',(fn[:,1]>0).mean(),'points',len(P),'triangles',len(F))
    # how open a point lies: the height round it against its own, wide and narrow
    occ=np.ones(len(P));o1=G(H,5)-H;o2=G(H,14)-H;occ[I]=1-np.clip(ras(o1,x[I],z[I])*13+ras(o2,x[I],z[I])*5,-.12,.55);r=np.hypot(x,z);w,al=p.rows(x,z);f=.5+.5*np.cos(w/.72*2*np.pi);occ=np.where(I,occ,1-.38*(1-f)*(1-la)*ss(70,40,r))
    tone=np.ones((len(P),3))*occ[:,None];far=ss(56,72,r)
    # under the wheat hardly any light: a little darker already in the soil itself, but not in the lanes, the burnt bays and the mown swathe
    under=ss(.6,2.0,r-p.eaten(p.bearing(x,z)))*(1-la)*(1-bu)*(1-mo)*(1-.5*fl);tone*=(1-.28*under)[:,None];tone*=(1-.85*bu*(~I))[:,None]
    st=np.zeros(len(P));st[I]=ras(G(M[3],6),x[I],z[I]);sc=np.zeros(len(P));sc[I]=ras(M[5],x[I],z[I]);lit=np.clip(.50+.62*ss(.10,.62,st+.55*(p.fbm(x,z,1.7,167,4)-.5))+.22*sc,0,1);tone*=(1-.55*ss(.35,.9,bu)*I)[:,None];tone*=np.where(I&(r<13.5),lit,1-.25*ss(16,13.5,r))[:,None]      # dark trodden earth, lighter only where straw lies or the blade has scraped it dry
    tone*=(.80+.40*p.fbm(x,z,9,161,3))[:,None]*np.where(I,1,.96)[:,None]
    # far off: strips of land that were reaped, ploughed or left, each drawn with its own tone; their borders follow the rows of this field and one that runs across
    strips=[(-200,(.62,.56,.50)),(-128,(.34,.31,.30)),(-96,(.78,.72,.62)),(-44,(.92,.86,.74)),(38,(.84,.80,.70)),(74,(.40,.35,.32)),(112,(.72,.68,.60)),(168,(.46,.44,.36)),(230,(.66,.6,.52))]
    ww=w+6*(p.fbm(x,z,60,163,2)-.5);C=np.ones((len(P),3))*strips[0][1]
    for s,cc in strips:C=np.where((ww>s)[:,None],cc,C)
    cut=(al>150)&(ww<60);C=np.where(cut[:,None],np.array([.48,.42,.36]),C);C=C*(.72+.55*p.fbm(x,z,17,165,4))[:,None]*(1-.16*(np.sin(w/2.9)>.86))[:,None]
    hedge=np.min([np.abs(ww-s) for s,_ in strips],0);C*=(1-.62*ss(2.4,.6,hedge)*ss(64,80,r))[:,None];far_c=C
    col=np.where((r>64)[:,None],far_c,tone);A=np.clip(np.where(r>64,0,bu),0,1)
    kind=np.full(len(F),4);ce=V[F].mean(1);inn=I[F].all(1);kind[inn]=(ce[inn,0]>0)+2*(ce[inn,2]>0);kind[~inn&(np.hypot(ce[:,0],ce[:,2])>64)]=5
    out=[];blob=[];at=0
    for k,(nm,mat) in enumerate([('ground_nw','nw'),('ground_ne','ne'),('ground_sw','sw'),('ground_se','se'),('ground_wheat','soil'),('ground_far','far')]):
        f=F[kind==k];u=np.unique(f);re=np.full(len(P),-1);re[u]=np.arange(len(u));f=re[f]
        if k<4:ox=-p.HALF-soil.EDGE if k%2==0 else -soil.EDGE;oz=-p.HALF-soil.EDGE if k<2 else -soil.EDGE;uv=np.c_[(x[u]-ox)/soil.SPAN,(z[u]-oz)/soil.SPAN]
        elif k==4:uv=np.c_[x[u],z[u]]/2.
        else:uv=np.c_[w[u],al[u]][:,[1,0]]/11.
        arr=[V[u],n[u],uv,np.c_[np.clip(col[u],0,1),A[u]],we[u]*(r[u]<64)];b=b''.join(np.asarray(q,np.float32).tobytes() for q in arr)+f.astype(np.uint32).tobytes();blob.append(b);out.append(dict(object=nm,material=mat,nv=len(u),nf=len(f),at=at));at+=len(b)
    open(W+'/raw/ground.bin','wb').write(b''.join(blob));json.dump(out,open(W+'/raw/ground.json','w'));print(out)
    # how high the ground is, for everything that is put on it: 0.25 m a cell, 64 m each way
    g=np.linspace(-64,64,513);gx,gz=np.meshgrid(g,g);hg=np.zeros(gx.shape,np.float32);from scipy.interpolate import LinearNDInterpolator as LI;k=r<96;hg=LI(np.c_[x[k],z[k]],y[k])(gx,gz).astype(np.float32);np.save(W+'/raw/height.npy',hg)
    # where one may walk: r 12, one sheet without the small pits
    rr=np.r_[0,np.arange(.5,12.01,.5)];q=[(0,0)];tri=[];C=60;sm=G(H,9)
    for i,R0 in enumerate(rr[1:]):q+=[(R0*np.sin(t),-R0*np.cos(t)) for t in np.arange(C)/C*2*np.pi]
    for j in range(C):
        tri.append((0,1+(j+1)%C,1+j))
        for i in range(len(rr)-2):a,b=1+i*C+j,1+i*C+(j+1)%C;tri+=[(a,b,b+C),(a,b+C,a+C)]
    q=np.array(q,float);Y=ras(sm,q[:,0],q[:,1]);t=np.array(tri);vv=np.c_[q[:,0],Y,q[:,1]];fl=np.cross(vv[t[:,1]]-vv[t[:,0]],vv[t[:,2]]-vv[t[:,0]])[:,1]<0;t[fl]=t[fl][:,[0,2,1]];open(W+'/raw/walk.bin','wb').write(vv.astype(np.float32).tobytes()+t.astype(np.uint32).tobytes());json.dump(dict(nv=len(vv),nf=len(t)),open(W+'/raw/walk.json','w'));print('walk',len(t),'between',Y.min().round(3),Y.max().round(3))
