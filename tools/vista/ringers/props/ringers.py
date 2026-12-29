# THE DEAD. Ten men who hang from the ropes they used to pull: thin bodies out of simple rounded forms, and real clothes on them: every garment is cut wide, put on with the arms spread, and falls by its own weight (small points on threads, pushed out of the body, a rope drawn tight round the waist).
# python props/ringers.py [who ..] -> R/raw/ringer_<who>.npz; with no name: joins them into R/raw/prop_ringers.npz. The origin is the knot; the rope goes up from it. They look along +Z
import sys,os,math,json;sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'));sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lib import *
from things import strands,ring,ROPE,PITCH
import numba as nb
from skimage.measure import marching_cubes
R=os.environ['R'];rot=lambda x,y,z:(lambda a,b,c:c@b@a)(np.array([[1,0,0],[0,math.cos(x),-math.sin(x)],[0,math.sin(x),math.cos(x)]]),np.array([[math.cos(y),0,math.sin(y)],[0,1,0],[-math.sin(y),0,math.cos(y)]]),np.array([[math.cos(z),-math.sin(z),0],[math.sin(z),math.cos(z),0],[0,0,1]]))
# ---------------------------------------------------------------- forms
def cone(p,a,b,ra,rb,k=(1,1,1)):               # rounded cone; k: how flat it is on each axis
    k=A(k);p=p/k;a=A(a)/k;b=A(b)/k;d=b-a;t=np.clip(((p-a)@d)/(d@d),0,1);return (np.linalg.norm(p-a-t[...,None]*d,axis=-1)-(ra+(rb-ra)*t))*k.min()
def ell(p,c,r,M=np.eye(3)):q=(p-A(c))@A(M).T/A(r);l=np.linalg.norm(q,axis=-1);return (l-1)*min(r)*np.clip(l,.6,1)
def su(a,b,k):h=np.clip(.5+.5*(b-a)/k,0,1);return b+(a-b)*h-k*h*(1-h)
def sub(a,b,k):return -su(-a,b,k)
def mesh(f,lo,hi,h,iso=0.):
    lo,hi=A(lo),A(hi);n=np.ceil((hi-lo)/h).astype(int)+1;g=np.stack(np.meshgrid(*[lo[i]+np.arange(n[i])*h for i in range(3)],indexing='ij'),-1);v=f(g.reshape(-1,3)).reshape(n);P,F,_,_=marching_cubes(v,iso,spacing=(h,)*3);P=P+lo
    e=1e-3;N=np.stack([f(P+d)-f(P-d) for d in np.eye(3)*e],1);return P,F[:,::-1],nrmz(N)
class Man:
    """where his bones are. lean: small differences between them"""
    def __init__(s,seed,pitch=.95,roll=.28,yaw=.1,fat=1.):
        r=np.random.default_rng(seed);s.fat=fat;j=lambda k=.012:r.normal(0,k,3);s.H=rot(pitch,yaw,roll).T;s.hc=A(.02+.10*math.sin(roll)*-.5,.058,.108)      # rows of H: side, up, forward of the head
        s.nape=A(0,-.150,-.012);s.base=s.hc+A(0,-.062,-.030)@s.H;s.sh={k:A(k*.160,-.205+r.normal(0,.010),-.010) for k in(-1,1)};s.sw=r.uniform(-.02,.03,2);s.r=r
        s.hip={k:A(k*.080,-.800,0) for k in(-1,1)};s.knee={k:s.hip[k]+A(k*.006,-.395,.022+r.uniform(-.015,.03)) for k in(-1,1)};s.ank={k:s.knee[k]+A(-k*.010+r.normal(0,.008),-.385,-.045) for k in(-1,1)}
        s.toe={k:s.ank[k]+A(k*.012,-.135,.090) for k in(-1,1)};s.arms(0.)
    def arms(s,out):                           # out: 1 spread, 0 they hang
        s.el={};s.wr={};s.ha={}
        for i,k in enumerate((-1,1)):
            a=.13+s.sw[i]+out*.80;b=.02+out*.80;u=A(k*math.sin(a),-math.cos(a),-.05);f=A(k*math.sin(b),-math.cos(b),.16);s.el[k]=s.sh[k]+nrmz(u)*.285;s.wr[k]=s.el[k]+nrmz(f)*.255;s.ha[k]=s.wr[k]+nrmz(f+A(-k*.05,0,.05))*.085
    def cones(s,pad=0.):                       # what the cloth lies on: a, b, ra, rb, flatness in z
        f=s.fat;L=[(s.nape+A(0,.02,0),s.base,.050,.052,1),(A(-.115,-.20,-.012),A(.115,-.20,-.012),.052,.052,1),(A(0,-.27,.0),A(0,-.46,.004),.142*f,.120*f,.72),(A(0,-.46,.004),A(0,-.62,.0),.118*f,.110*f,.72),(A(0,-.70,-.004),A(0,-.76,-.004),.130*f,.128*f,.74),(s.hc+A(0,.02,-.015)@s.H,s.hc+A(0,-.045,.045)@s.H,.092,.062,1)]
        for k in(-1,1):L+=[(s.sh[k],s.el[k],.046,.036,1),(s.el[k],s.wr[k],.036,.026,1),(s.wr[k],s.ha[k],.028,.026,1),(s.hip[k],s.knee[k],.070*f,.050,1),(s.knee[k],s.ank[k],.050,.034,1),(s.ank[k],s.toe[k],.036,.028,1)]
        return np.array([[*a,*b,ra+pad,rb+pad,z] for a,b,ra,rb,z in L])
def head(m,p,bare=True):                       # sunk in, the lids closed, the mouth a little open
    q=(p-m.hc)@m.H.T;d=ell(q,(0,.022,-.016),(.072,.086,.091));d=su(d,ell(q,(0,-.028,.032),(.054,.070,.050)),.03)
    for k in(-1,1):d=su(d,cone(q,(k*.047,-.045,-.004),(k*.012,-.100,.062),.013,.016),.022);d=su(d,ell(q,(k*.043,-.024,.054),(.017,.013,.017)),.014)
    d=su(d,cone(q,(-.036,.013,.066),(.036,.013,.066),.0105,.0105),.014)
    for k in(-1,1):d=sub(d,ell(q,(k*.029,-.007,.086),(.0165,.0135,.019)),.010);d=su(d,ell(q,(k*.029,-.009,.066),(.0125,.0115,.0125)),.004);d=sub(d,ell(q,(k*.054,-.058,.046),(.014,.026,.024)),.020);d=sub(d,ell(q,(k*.078,.018,.045),(.012,.024,.026)),.018)
    d=su(d,cone(q,(0,-.002,.078),(0,-.041,.101),.0062,.0105),.008);d=su(d,ell(q,(-.010,-.045,.092),(.006,.005,.007)),.004);d=su(d,ell(q,(.010,-.045,.092),(.006,.005,.007)),.004)
    d=sub(d,ell(q,(0,-.071,.088),(.021,.0055,.016)),.005);d=su(d,cone(q,(-.017,-.063,.079),(.017,-.063,.079),.0045,.0045),.005);d=su(d,cone(q,(-.013,-.080,.077),(.013,-.080,.077),.0055,.0055),.005);d=su(d,ell(q,(0,-.103,.068),(.017,.013,.015)),.012)
    for k in(-1,1):e=ell(q,(k*.076,-.012,-.012),(.0075,.029,.017),rot(0,k*.35,0));e=sub(e,ell(q,(k*.084,-.010,-.008),(.006,.018,.009)),.005);d=su(d,e,.006)
    n=cone(p,m.nape,m.base,.047,.043);
    for k in(-1,1):n=su(n,cone(p,m.nape+A(k*.030,-.015,.040),m.hc+A(k*.050,-.045,-.022)@m.H,.010,.012),.014)          # the cords of the neck
    d=su(d,n,.022);d=su(d,cone(p,(-.13,-.205,-.01),(.13,-.205,-.01),.045,.045),.05);d=su(d,cone(p,(-.10,-.200,.045),(.10,-.200,.045),.012,.012),.03);return d+.0011*fbm(p*62,5,3)
def hand(m,k,p):                               # fingers a little bent, as they stay
    w,h=m.wr[k],m.ha[k];f=nrmz(h-w);s=nrmz(np.cross(f,A(k*1.,0,0)))*1.;n=np.cross(s,f);n=n*np.sign(n[0]*-k);d=cone(p,m.el[k],w,.034,.0235);d=su(d,cone(p,w,w+f*.03,.022,.021,),.012);M=np.stack([s,f,n]);d=su(d,ell(p,w+f*.062,(.037,.046,.015),M),.016)
    for i in range(4):
        o=(i-1.5)*.0185;a=w+f*(.098-abs(i-1.2)*.004)+s*o;l=[.034,.040,.037,.029][i];b=a+(f*.93+n*.30)*l;c=b+(f*.72+n*.68)*l*.8;d=su(d,cone(p,a,b,.0082,.0076),.007);d=su(d,cone(p,b,c,.0076,.0060),.003)
    t=1.;a=w+f*.030-s*.026*-1;b=a+(f*.70+s*.62+n*.25)*.044;c=b+(f*.93+s*.1+n*.3)*.032;d=su(d,cone(p,a,b,.0115,.0095),.012);d=su(d,cone(p,b,c,.0092,.0070),.004);return d+.0008*fbm(p*80,6,2)
def foot(m,k,p,shoe=False):
    a,t=m.ank[k],m.toe[k];f=nrmz(t-a);s=A(1.,0,0);n=np.cross(f,s);d=cone(p,m.knee[k]+A(0,-.02,0),a,.046,.027);d=su(d,cone(p,m.knee[k]+A(0,-.07,-.026),m.knee[k]+A(0,-.19,-.020),.026,.018),.03);d=su(d,ell(p,a+n*-.030+f*.012,(.024,.030,.026)),.02);d=su(d,cone(p,a+f*.015,t-f*.015,.030,.026,(1.15,1,.9)),.02)
    for q in(-1,1):d=su(d,ell(p,a+A(q*.026,.004,-.004),(.010,.012,.012)),.010)
    if shoe:d=d-.007;d=su(d,cone(p,a+A(0,.045,.004),a+A(0,.075,.006),.036,.040),.012);return d+.0016*fbm(p*34,7,3)
    for i in range(5):o=(i-2)*.0135*(1 if k>0 else -1);l=.030-.0035*i;b=t-f*.004+s*o;d=su(d,cone(p,b,b+f*l+n*.004,.0098-.0009*i,.0085-.0008*i),.006)
    return d+.0008*fbm(p*70,8,2)
# ---------------------------------------------------------------- cloth
@nb.njit(cache=True,fastmath=True)
def solve(x,v,w,E,L0,EB,LB,cb,C,g,h,fric,belt,bw,damp,rad,nbr,cellh,selfc):
    n=len(x);p=x.copy()
    for i in range(n):
        if w[i]>0:
            for k in range(3):v[i,k]*=damp
            v[i,1]-=g*h
            for k in range(3):x[i,k]+=v[i,k]*h
    for q in range(len(E)):
        a,b=E[q,0],E[q,1];dx=x[b,0]-x[a,0];dy=x[b,1]-x[a,1];dz=x[b,2]-x[a,2];d=math.sqrt(dx*dx+dy*dy+dz*dz)+1e-9;s=w[a]+w[b]
        if s==0:continue
        e=(d-L0[q])/d/s*(1. if d>L0[q] else .35);x[a,0]+=dx*e*w[a];x[a,1]+=dy*e*w[a];x[a,2]+=dz*e*w[a];x[b,0]-=dx*e*w[b];x[b,1]-=dy*e*w[b];x[b,2]-=dz*e*w[b]
    for q in range(len(EB)):
        a,b=EB[q,0],EB[q,1];dx=x[b,0]-x[a,0];dy=x[b,1]-x[a,1];dz=x[b,2]-x[a,2];d=math.sqrt(dx*dx+dy*dy+dz*dz)+1e-9;s=w[a]+w[b]
        if s==0:continue
        e=(d-LB[q])/d/(s)*cb;x[a,0]+=dx*e*w[a];x[a,1]+=dy*e*w[a];x[a,2]+=dz*e*w[a];x[b,0]-=dx*e*w[b];x[b,1]-=dy*e*w[b];x[b,2]-=dz*e*w[b]
    # the cloth keeps off itself
    if selfc:
        lo=np.empty(3);hi=np.empty(3)
        for k in range(3):lo[k]=x[:,k].min()-cellh;hi[k]=x[:,k].max()+cellh
        nx=int((hi[0]-lo[0])/cellh)+1;ny=int((hi[1]-lo[1])/cellh)+1;nz=int((hi[2]-lo[2])/cellh)+1;H=np.full(nx*ny*nz,-1,np.int32);nxt=np.empty(n,np.int32)
        for i in range(n):c=int((x[i,0]-lo[0])/cellh)+nx*(int((x[i,1]-lo[1])/cellh)+ny*int((x[i,2]-lo[2])/cellh));nxt[i]=H[c];H[c]=i
        for i in range(n):
            a0=int((x[i,0]-lo[0])/cellh);b0=int((x[i,1]-lo[1])/cellh);c0=int((x[i,2]-lo[2])/cellh)
            for a in range(max(0,a0-1),min(nx,a0+2)):
                for b in range(max(0,b0-1),min(ny,b0+2)):
                    for c in range(max(0,c0-1),min(nz,c0+2)):
                        j=H[a+nx*(b+ny*c)]
                        while j>=0:
                            if j>i:
                                dx=x[j,0]-x[i,0];dy=x[j,1]-x[i,1];dz=x[j,2]-x[i,2];d2=dx*dx+dy*dy+dz*dz
                                if d2<rad*rad and d2>1e-12:
                                    rx=nbr[j,0]-nbr[i,0];ry=nbr[j,1]-nbr[i,1];rz=nbr[j,2]-nbr[i,2];r2=rx*rx+ry*ry+rz*rz
                                    if r2>4*rad*rad:
                                        d=math.sqrt(d2);s=w[i]+w[j]
                                        if s>0:
                                            e=(d-rad)/d/s*.5
                                            x[i,0]+=dx*e*w[i];x[i,1]+=dy*e*w[i];x[i,2]+=dz*e*w[i];x[j,0]-=dx*e*w[j];x[j,1]-=dy*e*w[j];x[j,2]-=dz*e*w[j]
                            j=nxt[j]
    # out of the body, and it does not slide freely on it
    for i in range(n):
        if w[i]==0:continue
        for q in range(len(C)):
            fz=C[q,8];px=x[i,0];py=x[i,1];pz=x[i,2]/fz;ax=C[q,0];ay=C[q,1];az=C[q,2]/fz;ex=C[q,3]-ax;ey=C[q,4]-ay;ez=C[q,5]/fz-az;t=((px-ax)*ex+(py-ay)*ey+(pz-az)*ez)/(ex*ex+ey*ey+ez*ez+1e-12);t=min(1.,max(0.,t));dx=px-ax-t*ex;dy=py-ay-t*ey;dz=pz-az-t*ez;d=math.sqrt(dx*dx+dy*dy+dz*dz)+1e-9;r=C[q,6]+(C[q,7]-C[q,6])*t
            if d<r:
                e=(r-d)/d;x[i,0]+=dx*e;x[i,1]+=dy*e;x[i,2]+=dz*e*fz
                for k in range(3):x[i,k]-=(x[i,k]-p[i,k])*fric
        if bw[i]>0 and belt[0]>0:
            dx=x[i,0]-belt[1];dz=x[i,2]-belt[2];l=math.sqrt((dx/belt[3])**2+(dz/belt[4])**2)+1e-9
            if bw[i]<1.5 and l>belt[0]:e=belt[0]/l;x[i,0]=belt[1]+dx*e;x[i,2]=belt[2]+dz*e
            if bw[i]<1.5:x[i,1]+=(belt[5]+nbr[i,1]-belt[6]-x[i,1])*.2
        if bw[i]>1.5:
            dx=x[i,0];dz=x[i,2]-.006;l=math.sqrt((dx/.098)**2+(dz/.088)**2)+1e-9
            if l>1.:x[i,0]=dx/l;x[i,2]=.006+dz/l
    for i in range(n):
        for k in range(3):v[i,k]=(x[i,k]-p[i,k])/h
def edges(F):
    e=np.sort(np.r_[F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]],1);o=np.r_[F[:,2],F[:,0],F[:,1]];k=e[:,0].astype(np.int64)*(F.max()+1)+e[:,1];i=np.argsort(k,kind='stable');k=k[i];e=e[i];o=o[i];f=np.r_[True,k[1:]!=k[:-1]];d=np.flatnonzero(~f);return e[f],np.c_[o[d-1],o[d]]
def compact(P,F,*X):u,i=np.unique(F,return_inverse=True);return(P[u],i.reshape(-1,3),*[x[u] for x in X])
def weld(P,F,h):                               # points that lie closer than h become one
    from scipy.spatial import cKDTree
    r=np.arange(len(P))
    for a,b in sorted(cKDTree(P).query_pairs(h)):r[b]=min(r[b],r[a])
    for _ in range(4):r=r[r]
    F=r[F];F=F[(F[:,0]!=F[:,1])&(F[:,1]!=F[:,2])&(F[:,2]!=F[:,0])];return compact(P,F)
def even(P,F,f,n=6):                           # marching cubes leaves slivers: let the points drift apart along the surface
    e,_=edges(F);bd=np.zeros(len(P),bool);k=np.sort(np.r_[F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]],1);u,c=np.unique(k,axis=0,return_counts=True);bd[u[c==1].ravel()]=True
    for _ in range(n):
        S=np.zeros_like(P);c=np.zeros(len(P))
        for a,b in((0,1),(1,0)):np.add.at(S,e[:,a],P[e[:,b]]);np.add.at(c,e[:,a],1)
        Q=S/c[:,None];Q[bd]=P[bd]
        for _ in range(2):d=f(Q);g=np.stack([f(Q+q)-f(Q-q) for q in np.eye(3)*1e-3],1)/2e-3;Q=np.where(bd[:,None],Q,Q-g*(d/np.maximum((g*g).sum(1),.2))[:,None])
        P=Q
    return P
def cut(P,F,keep,*X):                          # cuts the mesh along keep=0; what is negative goes. X: other numbers on the points
    s=keep(P);D=[P,*X];a=s[F]>=0;n=a.sum(1);out=[F[n==3]];new=[[] for _ in D];m={};k=len(P)
    def mid(i,j):
        nonlocal k
        q=(i,j) if i<j else(j,i)
        if q not in m:
            t=s[q[0]]/(s[q[0]]-s[q[1]])
            for l,d in zip(new,D):l.append(d[q[0]]*(1-t)+d[q[1]]*t)
            m[q]=k;k+=1
        return m[q]
    L=[]
    for f in F[(n==1)|(n==2)]:
        i=[bool(s[v]>=0) for v in f]
        if sum(i)==1:j=i.index(True);a_,b,c=f[j],f[(j+1)%3],f[(j+2)%3];L.append([a_,mid(a_,b),mid(a_,c)])
        else:j=i.index(False);c,a_,b=f[j],f[(j+1)%3],f[(j+2)%3];p,q=mid(b,c),mid(a_,c);L+=[[a_,b,p],[a_,p,q]]
    D=[np.r_[d,np.array(l).reshape(-1,*d.shape[1:])] if l else d for d,l in zip(D,new)];F=np.r_[out[0],np.array(L,int).reshape(-1,3)];return compact(D[0],F,*D[1:])
def drop(m,P,F,seed,pad=.006,belt=None,T=2.6,spread=1.,bend=.05,rest=1.,pin=None,fric=.35,pose=True):
    """P: how it is cut. spread: how far the arms are away while it is put on. belt: (height, half width, half depth)"""
    r=np.random.default_rng(seed);E,B=edges(F);X=P.copy();i=r.permutation(len(E));E=E[i];B=B[r.permutation(len(B))];l=lambda e:np.linalg.norm(X[e[:,0]]-X[e[:,1]],axis=1)*rest;L0,LB=l(E),l(B);x=P+r.normal(0,.0012,P.shape);v=np.zeros_like(x);w=np.ones(len(P)) if pin is None else 1.-pin(P);h=1/600;n=int(T*600);yb=belt[0] if belt else 0;bw=((np.abs(P[:,1]-yb)<.016)&(np.abs(P[:,0])<.30)).astype(float) if belt else np.zeros(len(P))
    if belt and pose:bw*=np.abs(P[:,0])<.26
    if pose:                                 # the neck of a gown is hemmed: it does not slip over the shoulders
        k=np.sort(np.r_[F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]],1);u,c=np.unique(k,axis=0,return_counts=True);q=np.unique(u[c==1]);bw[q[(P[q,1]>-.25)&(np.abs(P[q,0])<.2)]]=2
    for s in range(n):
        t=s/n;o=spread*(1-sm(.05,.50,t)) if pose else 0
        if pose and s%4==0:m.arms(float(o))
        if s%4==0:C=m.cones(pad)
        k=max(1.,2.4-3.2*t);solve(x,v,w,E,L0,B,LB,bend,C,9.8*(1. if t<.85 else 1),h,fric,A(k if belt and t>.12 else 0.,0,0,belt[1] if belt else 1,belt[2] if belt else 1,yb+.006,yb),bw,.9985 if t<.75 else .990,.0115,X,.0125,s%2==0)
    if pose:m.arms(0.)
    return x
def lay(P,limbs):                              # the weave runs along each limb. limbs: (a, b, |the axis) for every point the nearest; the seams are split
    pass
def cloth(p,obj,x,X,F,tone,limbs,seed,sc=2.3,dirt=.0):
    """hands a garment over: x where it hangs, X how it was cut (that is where its weave comes from)"""
    n=np.cross(x[F[:,1]]-x[F[:,0]],x[F[:,2]]-x[F[:,0]]);N=np.zeros_like(x)
    for i in range(3):np.add.at(N,F[:,i],n)
    N=nrmz(N);c=X[F].mean(1);D=[];U=[]
    for a,b in limbs:
        a,b=A(a),A(b);d=nrmz(b-a);t=np.clip((c-a)@d,0,np.linalg.norm(b-a));D.append(np.linalg.norm(c-a-t[:,None]*d,axis=1));s=nrmz(np.cross(d,A(0,0,1)));q=np.cross(d,s);f=X[F]-a;an=np.arctan2(f@q,f@s);an-=TAU*np.round((an-an[:,:1])/TAU);rr=np.median(np.linalg.norm(c-a-t[:,None]*d,axis=1)[np.argmin(np.stack(D),0)==len(D)-1]) if len(D)>1 else .2;U.append(np.stack([an*max(rr,.05),f@d],2))
    k=np.argmin(np.stack(D),0);uv=np.take_along_axis(np.stack(U),k[None,:,None,None],0)[0]*sc;key=np.c_[F.ravel(),np.round(uv.reshape(-1,2)*400).astype(int)];_,i,j=np.unique(key,axis=0,return_index=True,return_inverse=True);v=F.ravel()[i];r=np.random.default_rng(seed);st=fbm(X*3.1+seed,seed,4);st2=fbm(X*[9,2.2,9]+seed,seed+1,3);T=A(tone)*(1+.55*st+.30*st2)[:,None];low=sm(-.55,.0,X[:,1]-X[:,1].min()-.55);T=T*(1-.45*(1-sm(0,.5,X[:,1]-X[:,1].min()))[:,None]*A(.8,.9,1));p.add(obj,'cloth',x[v],j.reshape(-1,3),uv.reshape(-1,2)[i],np.clip(T[v],.01,2),N[v])
def rag(seed,y0,deep,wide=9.):                 # a torn hem: how low the cloth reaches, by where it is round the body
    def f(P):a=np.arctan2(P[:,0],P[:,2]);q=np.c_[np.cos(a),np.sin(a),0*a]*wide*.33;return P[:,1]-(y0+deep*(.55*fbm(q,seed,2)+.75*np.abs(fbm(q*3.1,seed+1,3))+.35*np.maximum(0,fbm(q*7,seed+2,2))*1.4))
    return f
def holes(seed,k=.34,s=13.):return lambda P:k-fbm(P*s,seed,3)+.25*np.clip((P[:,1]-P[:,1].min())/.5,0,1)
AX=[((0,-.15,0),(0,-1.6,0))]
def skinned(p,obj,f,lo,hi,h,tone,keep=None,dark=None,sc=3.2):
    P,F,N=mesh(f,lo,hi,h)
    if keep is not None:P,F,N=cut(P,F,keep,N)
    F=orient(P,F,N);a=np.abs(N).argmax(1);uv=np.where((a==0)[:,None],P[:,[2,1]],np.where((a==1)[:,None],P[:,[0,2]],P[:,[0,1]]))*sc;q=1+.30*fbm(P*17,2,3)+.25*fbm(P*5,3,2);T=A(tone)*q[:,None]
    if dark is not None:d=dark(P);T=T*(1-d[:,None])+A(.075,.062,.050)*d[:,None]
    p.add(obj,'skin',P,F,uv,np.clip(T,.01,2),nrmz(N))
def hair(p,obj,m,rng,n,long=.11,tone=(.10,.085,.07)):         # what is left of it: thin strands that hang where the head hangs
    f=lambda q:head(m,q);k=0
    while k<n:
        d=nrmz(rng.normal(0,1,3))
        if d[1]>.78 or d[1]<-.45 or d[2]>.35:continue
        o=m.hc+(A(0,.01,-.016)+d*.13)@m.H;
        for _ in range(14):o=o-nrmz(m.hc-o)*-f(o[None])[0]*.8
        L=long*rng.uniform(.5,1.2);u=nrmz(o-m.hc);P=[o-u*.004];v=nrmz(u*.9+A(0,-.5,0)+rng.normal(0,.25,3))
        for _ in range(5):
            v=nrmz(v+A(0,-.75,0)+rng.normal(0,.07,3));q=P[-1]+v*L/5;e=f(q[None])[0]
            if e<.005:q=q+nrmz(q-m.hc)*(.005-e)
            P.append(q)
        P=A(P);s=nrmz(np.cross(np.gradient(P,axis=0),P-m.hc));w=np.linspace(1,.15,6)[:,None]*rng.uniform(.0035,.0075);Q=np.r_[P-s*w,P+s*w];i=np.arange(5);F=np.r_[np.c_[i,i+1,i+7],np.c_[i,i+7,i+6]];N=nrmz(np.r_[P,P]-m.hc);p.add(obj,'skin',Q,orient(Q,F,N),np.c_[np.r_[i,5,i,5]*.1+rng.random(),np.repeat([0,.06],6)],A(tone)*rng.uniform(.6,1.5),N);k+=1
def noose(p,obj,m):                            # round the neck and up behind it, the knot wound five times
    c=(m.nape*.52+m.base*.48)+A(0,.0,0);ax=nrmz(m.base-m.nape);k=A(0,-.022,-.004);s=nrmz(np.cross(ax,k-c));f=np.cross(s,ax);f=f*np.sign(f@(k-c));L=[]
    for a in np.linspace(.42,TAU-.42,40):q=c+(f*math.cos(a)+s*math.sin(a))*.0625-ax*.012*(1-math.cos(a));L.append(q)
    L=A(L);L=np.r_[bez(k+s*.010,(k+L[0])/2+f*.012,L[0],6)[:-1],L,bez(L[-1],(k+L[-1])/2+f*.012,k-s*.010,6)[1:]];strands(p,obj,L,nrmz(ax),.92,(1.,.9,.8));strands(p,obj,np.c_[0*np.arange(9.),np.linspace(-.03,.21,9),0*np.arange(9.)],(0,0,1),ROPE,turn0=.03/(PITCH*ROPE)*TAU)
    t=np.linspace(0,1,86);P=np.c_[np.cos(t*TAU*5.2)*.0425,-.034+t*.150,np.sin(t*TAU*5.2)*.0425];strands(p,obj,P,(0,1,0),.92,(1.05,.95,.82),sides=5)
def girdle(p,obj,x,X,yb,tone=(1,1,1),end=.42,rng=None,k=.62):      # the rope he is girt with, along the cloth as it lies
    b=np.abs(X[:,1]-yb)<.03;q=x[b];q=q[np.abs(q[:,0])<.21];y=np.median(q[:,1]);a=np.linspace(0,TAU,61);an=np.arctan2(q[:,0],q[:,2]);rr=np.hypot(q[:,0],q[:,2]);o=[]
    for t in a[:-1]:d=np.abs((an-t+math.pi)%TAU-math.pi)<.13;o.append(np.percentile(rr[d],88) if d.any() else .12)
    o=A(o);o=(o+np.roll(o,1)+np.roll(o,-1))/3+.006;o=np.r_[o,o[:1]];P=np.c_[np.sin(a)*o,y+.004*np.sin(a*2),np.cos(a)*o];strands(p,obj,P,(0,1,0),k,tone);strands(p,obj,P+[0,.017,0],(0,1,0),k,tone);f=int(4);c=P[f]+A(0,0,.012)
    t=np.linspace(0,TAU*1.1,18);strands(p,obj,np.c_[c[0]+np.sin(t)*.016,c[1]+.008+np.cos(t)*.020,c[2]+.004+.006*np.sin(t*2)],(0,0,1),k*.9,tone)
    for s,l in((-1,end),(1,end*.78)):
        n=16;q=np.linspace(0,1,n);B=np.c_[c[0]+s*(.010+.018*q),c[1]-q*l,c[2]+0*q];zf=[]
        for h in B:d=(np.abs(x[:,1]-h[1])<.03)&(np.abs(x[:,0]-h[0])<.03);zf.append(x[d,2].max()+.011 if d.any() else (zf[-1] if zf else c[2]))
        zf=A(zf);zf[0]=c[2];zf=np.convolve(np.r_[zf[:1],zf[:1],zf,zf[-1:],zf[-1:]],np.ones(5)/5,'valid');B[:,2]=np.maximum(zf,0);strands(p,obj,B,(0,0,1),k*.9,tone);lathe(p,obj,'rope',B[-1]+A(0,-.03,0),(0,1,0),[(0,0),(.012,.0),(.014,.016),(.012,.03),(0,.036)],tone,8,.3)
# ---------------------------------------------------------------- what they wear
def tube(m,hem,out=1.,w=(.185,.20,.30),flat=.80,sl=(.070,.080,.105),end=.03,neck=.080):       # a gown cut on the round: body and two sleeves
    m.arms(out);S=[(m.sh[k]+A(-k*.03,0,0),m.el[k].copy(),m.wr[k]+nrmz(m.wr[k]-m.el[k])*(end+.05),k) for k in(-1,1)];lim=[(a,e) for a,e,w_,k in S]+[(e,w_) for a,e,w_,k in S];cutw=[(w_-nrmz(w_-e)*.05,nrmz(w_-e)) for a,e,w_,k in S];m.arms(0.)
    def f(p):
        d=cone(p,(0,-.275,-.004),(0,-.62,0),w[0],w[1],(1,1,flat));d=su(d,cone(p,(0,-.62,0),(0,hem-.25,0),w[1],w[2],(1,1,flat+.06)),.05);d=su(d,cone(p,(-.115,-.215,-.008),(.115,-.215,-.008),.072,.072),.06)
        for a,e,q,k in S:d=su(d,su(cone(p,a,e,sl[0],sl[1]),cone(p,e,q,sl[1],sl[2]),.03),.035)
        return d
    def keep(P):
        q=np.minimum(P[:,1]-hem,np.maximum(np.linalg.norm((P-A(0,-.13,.012))*[1,.8,1],axis=1)-neck,-.165-P[:,1]))
        for c,d in cutw:s=(P-c)@d;q=np.where(np.abs(P[:,0])>.24,np.minimum(q,-s),q)
        return q
    return f,keep,AX+lim
def garment(m,f,keep,lo,hi,h,seed,**o):
    P,F,N=mesh(f,lo,hi,h);P,F=weld(*cut(P,F,keep)[:2],h*.33);F=orient(P,F,nrmz(np.stack([f(P+q)-f(P-q) for q in np.eye(3)*1e-3],1)));P=even(P,F,f);return P,F,drop(m,P,F,seed,**o)
def habit(p,obj,m,seed,tone,hem=-1.40,h=.0145):
    f,k,l=tube(m,hem);X,F,x=garment(m,f,k,(-.72,hem-.02,-.36),(.72,-.05,.36),h,seed,belt=(-.60,.122,.094));return X,F,x,l
def wear(p,obj,X,F,x,l,tone,seed,hem,deep,hole=.36):
    X2,F2,x2=cut(X,F,rag(seed,hem,deep),x);
    if hole:X2,F2,x2=cut(X2,F2,holes(seed+5,hole),x2)
    cloth(p,obj,x2,X2,F2,tone,l,seed)
def cowl(p,obj,m,seed,tone,low=-.375,up=.10,rag_=.05,h=.0135,wide=.255):       # hood and shoulder cape in one; the hood has slid off and lies round the neck
    f=lambda q:su(cone(q,(0,-.22,-.004),(0,low-.10,-.002),.150,wide,(1.18,1,.86)),cone(q,(.0,-.14,.030),(.005,up+.10,.055),.122,.142),.05)
    k=lambda P:np.minimum(P[:,1]-(low-.02),up-P[:,1]);X,F,x=garment(m,f,k,(-.42,low-.05,-.40),(.42,up+.05,.42),h,seed,pad=.017,pose=False,T=1.6,bend=.03,fric=.22);X,F,x=cut(X,F,rag(seed,low,rag_,7.),x);cloth(p,obj,x,X,F,tone,[((0,.2,0),(0,-.6,0))],seed)
def hood(p,obj,m,seed,tone,low=-.36,h=.0135):    # drawn over the head
    c=m.hc;fw=A(0,-.22,1.)@m.H;top=c+A(0,.03,-.02)@m.H
    f=lambda q:su(cone(q,(0,-.22,-.004),(0,low-.10,-.002),.150,.250,(1.18,1,.86)),su(cone(q,A(0,-.15,.0),c+A(0,-.03,-.02)@m.H,.105,.118),cone(q,top,c+A(0,.05,-.075)@m.H,.124,.095),.05),.05)
    k=lambda P:np.minimum(P[:,1]-(low-.02),np.maximum(np.linalg.norm(((P-c-fw*.125)@m.H.T)*[1.12,.86,.9],axis=1)-.108,-.20-P[:,1]));X,F,x=garment(m,f,k,(-.42,low-.05,-.40),(.42,.32,.44),h,seed,pad=.014,pose=False,T=1.2,bend=.06,fric=.5);X,F,x=cut(X,F,rag(seed,low,.05,7.),x);cloth(p,obj,x,X,F,tone,[((0,.2,0),(0,-.6,0))],seed)
def breeches(p,obj,m,seed,tone,h=.0145,low=-1.30):
    def f(q):
        d=cone(q,(0,-.64,0),(0,-.74,0),.140,.150,(1,1,.80))
        for k in(-1,1):d=su(d,cone(q,m.hip[k]+A(k*.012,.0,0),m.knee[k]+A(k*.02,-.12,0),.098,.082),.022)
        return d
    k=lambda P:np.minimum(P[:,1]-low,-.60-P[:,1]);X,F,x=garment(m,f,k,(-.36,low-.03,-.30),(.36,-.5,.30),h,seed,pose=False,T=1.4,pin=lambda P:(P[:,1]>-.635).astype(float),pad=.006);X,F,x=cut(X,F,rag(seed,low+.03,.03,12.),x);cloth(p,obj,x,X,F,tone,[(m.hip[k],m.knee[k]+A(0,-.3,0)) for k in(-1,1)],seed)
def wraps(p,obj,m,k,tone,seed):                # strips of cloth wound round the shin
    a,b=m.knee[k]+A(0,-.075,0),m.ank[k]+A(0,.015,0);d=nrmz(b-a);L=np.linalg.norm(b-a);s=nrmz(np.cross(d,A(0,0,1)));q=np.cross(d,s);n,c=74,22;t=np.linspace(0,1,n);an=np.linspace(0,TAU,c);G=np.zeros((n,c,3));U=np.zeros((n,c,2))
    for i in range(n):
        g=(t[i]*L/.044+an/TAU)%1;r=.0500+(.0345-.0500)*t[i]+.012*math.exp(-((t[i]-.25)/.22)**2)+.0060*g**.6-.0035*(g>.93)+.0014*fbm(np.c_[an*3,0*an+t[i]*14,0*an],seed,2);G[i]=a+d*L*t[i]+(s*np.cos(an)[:,None]+q*np.sin(an)[:,None])*r[:,None];U[i]=np.c_[an*.05*2.3,np.full(c,t[i]*L*2.3)]
    P=G.reshape(-1,3);I=np.arange((n-1))[:,None]*c+np.arange(c-1);I=I.ravel();F=np.r_[np.c_[I,I+1,I+c+1],np.c_[I,I+c+1,I+c]];N=nrmz(P-a-((P-a)@d)[:,None]*d);F=orient(P,F,N);e=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]);M=np.zeros_like(P)
    for i in range(3):np.add.at(M,F[:,i],e)
    g=((np.repeat(t,c)*L/.044+np.tile(an,n)/TAU)%1);p.add(obj,'cloth',P,F,U.reshape(-1,2),A(tone)*(.55+.55*np.clip(g*3,0,1))[:,None],nrmz(M))
SK=(.74,.72,.66)
def flesh(p,o,m,feet=True,shoe=False,cap=None,face=True):
    sc=lambda P:np.clip(cap(((P-m.hc)@m.H.T)),0,1) if cap else 0*P[:,0]
    skinned(p,o,lambda q:head(m,q),m.hc-A(.17,.30,.20),m.hc+A(.17,.16,.18),.0052,SK,keep=lambda P:P[:,1]+.215,dark=sc)
    for k in(-1,1):
        lo=np.minimum(m.wr[k],m.ha[k])-A(.06,.10,.07);hi=np.maximum(m.wr[k],m.ha[k])+A(.06,.09,.07);skinned(p,o,lambda q:hand(m,k,q),lo,hi,.0048,A(SK)*.95)
        lo=np.minimum(m.ank[k],m.toe[k])-A(.08,.07,.09);hi=np.maximum(m.ank[k],m.toe[k])+A(.08,.03 if shoe else .26,.09);skinned(p,o,lambda q:foot(m,k,q,shoe),lo,hi,.0056,(.36,.30,.25) if shoe else A(SK)*.80)
fringe=lambda q:sm(.030,-.004,q[:,1]-.045-.20*np.abs(q[:,0]))*sm(.052,.020,q[:,2])*sm(-.052,-.030,q[:,1]+.35*q[:,2]*0)*sm(-.12,.05,fbm(q*46,9,3)+.10)          # the ring of hair round a bald crown
def habit_hood(p,o):m=Man(3,pitch=1.02,roll=.20);flesh(p,o,m);t=A(.215,.190,.168);X,F,x,l=habit(p,o,m,11,t);wear(p,o,X,F,x,l,t,11,-1.36,.13);girdle(p,o,x,X,-.60);hood(p,o,m,12,t*.92);noose(p,o,m)
def habit_bare(p,o):m=Man(7,pitch=.86,roll=-.42,yaw=-.15);flesh(p,o,m,cap=fringe);hair(p,o,m,np.random.default_rng(4),70,.055);t=A(.235,.190,.150);X,F,x,l=habit(p,o,m,21,t,hem=-1.34);wear(p,o,X,F,x,l,t,21,-1.28,.22,.30);girdle(p,o,x,X,-.60,end=.50);cowl(p,o,m,22,t*.88);noose(p,o,m)
def shirt(p,o,m,seed,tone,hem,deep,hole,sl=(.066,.066,.072)):f,k,l=tube(m,hem-.02,w=(.178,.185,.215),flat=.82,sl=sl,end=-.01,neck=.088);X,F,x=garment(m,f,k,(-.70,hem-.06,-.32),(.70,-.05,.32),.0140,seed,belt=(-.60,.126,.098),pad=.009);wear(p,o,X,F,x,l,tone,seed,hem,deep,hole);return X,x
def work_a(p,o):m=Man(12,pitch=.92,roll=.36,yaw=.2);flesh(p,o,m,shoe=True,cap=fringe);hair(p,o,m,np.random.default_rng(8),130,.10);breeches(p,o,m,31,A(.20,.165,.130));[wraps(p,o,m,k,A(.50,.43,.33),33+k) for k in(-1,1)];X,x=shirt(p,o,m,32,A(.56,.47,.35),-.94,.10,.34);girdle(p,o,x,X,-.60,(.75,.6,.45),.20);noose(p,o,m)
def work_b(p,o):m=Man(19,pitch=.98,roll=-.24,yaw=.12);flesh(p,o,m,shoe=True,cap=fringe);hair(p,o,m,np.random.default_rng(9),60,.06);breeches(p,o,m,41,A(.145,.125,.105));[wraps(p,o,m,k,A(.36,.31,.25),43+k) for k in(-1,1)];X,x=shirt(p,o,m,42,A(.33,.27,.20),-1.00,.16,.28);girdle(p,o,x,X,-.60,(.75,.6,.45),.24);cowl(p,o,m,44,A(.150,.135,.125),low=-.46,up=-.02,rag_=.13,wide=.30);noose(p,o,m)
def habit_old(p,o):m=Man(23,pitch=1.08,roll=.10,yaw=.28,fat=1.17);flesh(p,o,m);hair(p,o,m,np.random.default_rng(14),190,.15,(.34,.32,.29));t=A(.180,.172,.165);X,F,x,l=habit(p,o,m,51,t,hem=-1.36);wear(p,o,X,F,x,l,t,51,-1.31,.09,.40);girdle(p,o,x,X,-.60,(.9,.85,.75),.40);noose(p,o,m)
def habit_dark(p,o):m=Man(41,pitch=1.05,roll=-.18,yaw=-.2);flesh(p,o,m);t=A(.118,.102,.092);X,F,x,l=habit(p,o,m,61,t);wear(p,o,X,F,x,l,t,61,-1.38,.10,.42);girdle(p,o,x,X,-.60,(.6,.5,.4),.36);hood(p,o,m,62,t*.85,low=-.42);noose(p,o,m)
def habit_torn(p,o):m=Man(31,pitch=.80,roll=.46,yaw=-.2,fat=.90);flesh(p,o,m,cap=fringe);hair(p,o,m,np.random.default_rng(17),90,.05);breeches(p,o,m,73,A(.150,.130,.110));t=A(.290,.225,.150);X,F,x,l=habit(p,o,m,71,t,hem=-1.22);wear(p,o,X,F,x,l,t,71,-1.10,.34,.24);girdle(p,o,x,X,-.60,(.8,.7,.55),.30);noose(p,o,m)
def work_c(p,o):m=Man(27,pitch=.90,roll=-.40,yaw=.15,fat=1.12);flesh(p,o,m);hair(p,o,m,np.random.default_rng(18),170,.14,(.15,.10,.06));breeches(p,o,m,81,A(.165,.150,.140));X,x=shirt(p,o,m,82,A(.42,.33,.24),-1.10,.14,.30);girdle(p,o,x,X,-.60,(.6,.5,.4),.26);noose(p,o,m)
def work_d(p,o):m=Man(37,pitch=1.0,roll=.26,yaw=-.22,fat=.94);flesh(p,o,m,shoe=True);breeches(p,o,m,91,A(.225,.180,.130));[wraps(p,o,m,k,A(.30,.27,.23),93+k) for k in(-1,1)];X,x=shirt(p,o,m,92,A(.205,.188,.180),-.98,.12,.32);girdle(p,o,x,X,-.60,(.75,.6,.45),.22);hood(p,o,m,94,A(.27,.205,.150),low=-.40);noose(p,o,m)
def work_e(p,o):m=Man(45,pitch=.84,roll=.12,yaw=.32);flesh(p,o,m,shoe=True,cap=fringe);hair(p,o,m,np.random.default_rng(21),110,.08);breeches(p,o,m,101,A(.155,.125,.100));[wraps(p,o,m,k,A(.52,.47,.38),103+k) for k in(-1,1)];X,x=shirt(p,o,m,102,A(.50,.455,.385),-.90,.13,.30);girdle(p,o,x,X,-.60,(.7,.6,.45),.20);cowl(p,o,m,104,A(.225,.165,.110),low=-.42);noose(p,o,m)
WHO=['habit_hood','habit_bare','habit_old','habit_dark','habit_torn','work_a','work_b','work_c','work_d','work_e']
if __name__=='__main__':
    if len(sys.argv)>1:
        for n in sys.argv[1:]:p=Pile();globals()[n](p,n);p.save(f'{R}/raw/ringer_{n}.npz')
    else:np.savez(f'{R}/raw/prop_ringers.npz',**{k:v for n in WHO if os.path.exists(f'{R}/raw/ringer_{n}.npz') for k,v in np.load(f'{R}/raw/ringer_{n}.npz').items()})
