# The leather below his shoulders and the iron on it, built point by point: boots, gloves, belts, straps, buckles, pouch, and the little lantern at his belt.
#   python cobbler.py <folder for the pieces> feet gloves cuffs harness lantern        after tailor.py: belts and straps are drawn tight round what hangs there
# hard things as <name>.npz: P points, F triangles, part, t (see band, buckle, foot, glove).  turned-over leather (cuffs of the boots, bracers, gauntlets) as rows and columns like the cloth, so that it gets its hems the same way
# part: 0..9 leather by the metre, 20.. iron, 30 horn panes, 40.. shapes carved out of space (need a layout of their own)
import sys,os,numpy as np;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from forge import Heap as Pile,net,unit,ss,hills;import tailor as T;from drape import curve,rough,load
OUT=sys.argv[1];V3=lambda*a:np.array(a,float)
class Heap(Pile):# remembers as well what was laid on it in one go
    def __init__(s):super().__init__();s.I=[]
    def add(s,P,F,t,k):super().add(P,F,t,k);s.I.append(np.full(len(s.P[-1]),len(s.I)))
    def save(s,n):super().save(n);d=dict(np.load(f'{OUT}/{n}.npz'));np.savez(f'{OUT}/{n}.npz',item=np.concatenate(s.I),**d)
def save_grid(n,X,uv,**k):R,C=X.shape[:2];F=net(R,C)if not k.get('ring')else __import__('drape').net(R,C,True);np.savez(f'{OUT}/{n}.npz',P=X.reshape(-1,3).astype(np.float32),F=F,G=np.array([R,C]),uv=uv.reshape(-1,2).astype(np.float32),**k);print(n,R*C)
# ---- carving
def su(a,b,k):t=np.clip(.5+.5*(b-a)/k,0,1);return b*(1-t)+a*t-k*t*(1-t)
def rod(Q,a,b,ra,rb,s=(1,1,1)):s=np.array(s,np.float32);v=(np.array(b,np.float32)-a)*s;p=(Q-np.array(a,np.float32))*s;t=np.clip((p@v)/(v@v+1e-12),0,1);return np.linalg.norm(p-t[...,None]*v,axis=-1)-(ra+(rb-ra)*t),t
def egg(Q,c,r):r=np.array(r,np.float32);return (np.linalg.norm((Q-np.array(c,np.float32))/r,axis=-1)-1)*r.min()
def carve(f,lo,hi,h,n):# f(Q) -> how far outside, and five things to know of a point
    from skimage.measure import marching_cubes;import bpy;x,y,z=[np.arange(a,b,h)for a,b in zip(lo,hi)];Q=np.stack(np.meshgrid(x,y,z,indexing='ij'),-1).astype(np.float32);d=f(Q)[0];V,F,_,_=marching_cubes(d,0,spacing=(h,)*3);V=V+[x[0],y[0],z[0]]
    bpy.ops.wm.read_factory_settings(use_empty=True);m=bpy.data.meshes.new('m');m.from_pydata(V.tolist(),[],F.tolist());o=bpy.data.objects.new('m',m);bpy.context.scene.collection.objects.link(o);q=o.modifiers.new('d','DECIMATE');q.ratio=min(1,n/len(F));g=o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh();g.calc_loop_triangles();a=np.empty(len(g.vertices)*3,np.float32);g.vertices.foreach_get('co',a);t=np.empty(len(g.loop_triangles)*3,np.int32);g.loop_triangles.foreach_get('vertices',t);P=a.reshape(-1,3).astype(float);F=t.reshape(-1,3);u,i=np.unique(F,return_inverse=True);P=P[u];F=i.reshape(-1,3);c=P.mean(0);F=F if np.einsum('ij,ij->i',P[F[:,0]]-c,np.cross(P[F[:,1]]-c,P[F[:,2]]-c)).sum()>0 else F[:,::-1];return P,F,f(P[None].astype(np.float32))[1][0]
# ---- a foot, seen from its own middle: x outward, y up, z to the toe. t: 0 what it is (0 upper, 1 welt and sole, 2 heel), 1 how far inside the edge of toe cap or heel piece (metres), 2 x, 3 z, 4 y
def foot(Q):
    x,y,z=Q[...,0],Q[...,1],Q[...,2];O=np.stack([x,0*x,z],-1);k=.022;sole=su(su(su(rod(O,(0,0,-.098),(0,0,-.085),.0335,.0335)[0],rod(O,(0,0,-.08),(-.002,0,.02),.030,.036)[0],k),rod(O,(-.004,0,.03),(-.002,0,.058),.0445,.0435)[0],k),rod(O,(.000,0,.06),(.003,0,.088),.038,.0285)[0],k)
    spring=.009*ss(.055,.118,z);arch=.007*np.exp(-((z+.022)/.026)**2)
    U=su(rod(Q,(0,.050,-.092),(-.002,.125,-.078),.0345,.0400)[0],rod(Q,(-.002,.110,-.070),(-.004,.066,-.018),.036,.0350,(1.0,1,1))[0],.03);U=su(U,rod(Q,(-.004,.060,-.02),(-.004,.036,.045),.0375,.0325,(.86,1,1))[0],.026);U=su(U,rod(Q,(-.003,.034,.045),(.002,.030,.088),.0315,.0265,(.80,1,1))[0],.022);U=su(U,rod(Q,(.0,.034,-.10),(0,.030,.0),.029,.028)[0],.02)
    cap=z-.058+.010*np.abs(x)/.03;heel=-.082-z+.42*(.075-y)*0-.35*np.maximum(y-.055,0);edge=np.maximum(cap,np.minimum(heel,.074-y));U=U-.0019*ss(-.0004,.0006,edge)-.0008*np.exp(-((edge-.0022)/.0012)**2)
    bend=ss(-.004,.012,z)*ss(.064,.046,z)*ss(.030,.050,y);U=U+.0021*np.sin((z+.10*np.abs(x+.006)+.0016*hills(Q,60,8))*520)*bend-.0012*hills(Q,55,3)-.0006*hills(Q,130,4)-.0010*bend
    side=np.exp(-((z+.034+.35*(y-.05))/.0016)**2)*ss(.02,.03,y)*ss(.095,.085,y);U=U-.0008*side# the seam where the quarters meet the vamp
    U=np.maximum(U,.012+spring-y);W=np.maximum(sole-.0040,np.abs(y-spring-arch-.0140)-.0036);W=W+.0005*np.abs(np.sin(z*900+x*300));S=np.maximum(sole-.0022,np.maximum(y-.0125-spring-arch,spring+arch-y));H=np.maximum(np.maximum(sole+.0002+.05*np.maximum(.02-y,0),z+.052-.004*np.cos(x*60)),np.maximum(y-.0245,-y))
    lay=.0006*np.sin(y*1500);S=su(W,S,.0015);H=H+lay;D=np.minimum(U,np.minimum(S,H));what=np.where((H<=np.minimum(U,S)),2.,np.where(S<=U,1.,0.));return D,np.stack([what,np.where(what>0,-1,edge),x,z,y],-1)
def feet():
    P,F,t=carve(foot,(-.062,-.004,-.142),(.060,.172,.128),.0019,7200);a=np.radians(12.9);c,s=np.cos(a),np.sin(a)
    for n,k in(('foot_l',1),('foot_r',-1)):
        X=np.stack([P[:,0]*c+P[:,2]*s+.163,P[:,1],-P[:,0]*s+P[:,2]*c+.0765],1)*[k,1,1];H=Heap();H.add(X,F if k>0 else F[:,::-1],t,40);H.save(n)
# ---- a glove, closed round a grip. In the frame of his fist (hand_l, hand_r of the skeleton): the grip runs along Y, the thumb is up, the fingers come round from -Z over +X. The right one is the left one with Z turned round
# t: 0 back of the hand (1) or palm (0), 1 how near a crease, 2 how near a seam, 3 how far from the wrist, 4 a pad of double leather
GRIP=.0232
def hand(wrist,way,seed):
    w=V3(*wrist);d=unit(V3(*way));K={}
    Y=[.0345,.0130,-.0085,-.0290];kn=[(.010,-.0415),(.0135,-.0425),(.0100,-.0415),(.0030,-.0385)];R0=[.0108,.0112,.0106,.0094];tip=[205,212,206,196]
    B=[]# bones: a, b, ra, rb, finger
    for y,(kx,kz),r,e in zip(Y,kn,R0,tip):
        g=GRIP+r*.86;a0=np.degrees(np.arctan2(kx,-kz));pts=[V3(kx,y,kz)]
        for q,rr in((78,g+.0065),(142,g+.0010),(e,g+.0008)):p=np.radians(q);pts.append(V3(np.sin(p)*rr,y*(1-.05*(q>100)),-np.cos(p)*rr))
        for i in range(3):B.append((pts[i],pts[i+1],r*(1.04-.05*i),r*(.99-.05*i),i))
    th=[V3(-.046,.012,-.030),V3(-.0385,.034,-.006),V3(-.0190,.0480,.0265),V3(.0125,.0455,.0375)];TB=[(th[0],th[1],.0165,.0140),(th[1],th[2],.0132,.0118),(th[2],th[3],.0116,.0098)]
    def f(Q):
        D=np.full(Q.shape[:-1],9.,np.float32);crease=np.zeros_like(D);pad=np.zeros_like(D)
        for a,b,ra,rb,i in B:
            e,t=rod(Q,a,b,ra,rb);k=.0022 if i else .004;D=su(D,e,k);L=np.linalg.norm(b-a);near=(e<.004);crease=np.maximum(crease,near*(np.exp(-((t*L-.002)/.0022)**2)+.7*np.exp(-((t*L-L*.5)/.0016)**2)*(i==0)*0)*(i>0));pad=np.maximum(pad,near*(i==0)*ss(.05,.2,t)*ss(.95,.8,t))
        for a,b,ra,rb in TB:e,t=rod(Q,a,b,ra,rb);D=su(D,e,.006);crease=np.maximum(crease,(e<.004)*np.exp(-((t*np.linalg.norm(b-a)-.001)/.0024)**2))
        palm=9.
        for y,(kx,kz),r in zip(Y,kn,R0):
            e,_=rod(Q,w+d*.004+V3(0,y*.42,0),V3(kx,y,kz),.0165,r*1.16);palm=su(palm,e,.012)if np.ndim(palm)else e
        palm=su(palm,rod(Q,w-d*.030,w+d*.010,.0262,.0255,(1,.92,1.06))[0],.014);palm=su(palm,egg(Q,(-.030,.016,-.0300),(.024,.021,.0135)),.010);palm=su(palm,egg(Q,(-.028,-.022,-.0320),(.027,.016,.0130)),.010);D=su(D,palm,.0045)
        D=np.maximum(D,.0012-(np.sqrt(Q[...,0]**2+Q[...,2]**2)-GRIP+.0018)*1.)# the grip itself stays free
        back=ss(.002,-.004,Q[...,2]+.034+.12*(Q[...,0]+.02));seam=0*D
        for y0,y1,(kx,kz) in(((Y[0]+Y[1])/2,.006,(.004,-.052)),((Y[1]+Y[2])/2,.0005,(.004,-.053)),((Y[2]+Y[3])/2,-.006,(-.001,-.051))):
            a=w+d*.030+V3(0,y1,-.020);b=V3(kx,y0,kz);p=Q-a.astype(np.float32);v=(b-a).astype(np.float32);t=np.clip((p@v)/(v@v),0,1);q=p-t[...,None]*v;e=np.sqrt(q[...,1]**2+(q[...,0]*v[2]/np.linalg.norm(v))**2*0+1e-9);on=(D<.005)*(D>-.006)*back*ss(-.02,.04,t)*ss(1.0,.90,t)*(np.abs(q[...,2])<.022);D=D-.0021*np.exp(-(e/.0021)**2)*on;seam=np.maximum(seam,np.exp(-(e/.0030)**2)*on)
        n=hills(Q,70,seed)*.0007+hills(Q,160,seed+1)*.0004;D=D+.0014*crease*(1-0*D)+n;D=D-.0011*pad*back
        return D,np.stack([back,np.clip(crease,0,1),np.clip(seam,0,1),(Q-w.astype(np.float32))@d.astype(np.float32),pad*back],-1)
    return f
def frames():
    from glb import Glb;g=Glb(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../../game/vista/assets/hero/hero-old.glb'));return g.bind()
def gloves():
    b=frames()
    for n,s,k in(('glove_l','Left',1),('glove_r','Right',-1)):
        h=b['hand_'+s[0].lower()];R,o=h[:3,:3],h[:3,3];m=np.array([1,1,k]);wr=((b[s+'Hand'][:3,3]-o)@R)*m;way=((b[s+'Hand'][:3,3]-b[s+'ForeArm'][:3,3])@R)*m;P,F,t=carve(hand(wr,unit(way),5 if k>0 else 9),(-.125,-.070,-.085),(.056,.075,.058),.00165,7000);H=Heap();H.add((P*m)@R.T+o,F if k*np.linalg.det(R)>0 else F[:,::-1],t,40);H.save(n)
# ---- leather that is turned over or wound round: rows and columns, one row for every way round
def round_(n,X0,A,B,r,prof,C,seed,hem,wob=.0025,over=0.,**k):
    # X0 middle, A and B across, r(row)->(ra,rb) all per row; prof: how far each row stands off
    R=len(X0);ph=np.linspace(0,2*np.pi,C,endpoint=False);seam=lambda f:f(ph)*(1-ss(5.2,6.2,ph))+f(ph-2*np.pi)*ss(5.2,6.2,ph);w=np.stack([seam(lambda p:rough(p*1.7+i*.11,seed,1))for i in range(R)]);h=hem(ph);v=np.linspace(0,1,R)
    off=np.array(prof)[:,None]+wob*w*(1+np.linspace(0,1,R)[:,None])+over*(ph/(2*np.pi))[None]*0;Ax=np.cross(A,B);X=X0[:,None]+(A[:,None]*np.cos(ph)[None,:,None]*(np.array(r)[:,:1,None]+off[...,None])+B[:,None]*np.sin(ph)[None,:,None]*(np.array(r)[:,1:2,None]+off[...,None]));down=unit(X0[-1]-X0[-4]);X=X+down*(h[None]*ss(.35,1,v)[:,None])[...,None]
    s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(X[:,0],axis=0),axis=1))];uv=np.stack([np.broadcast_to(ph*np.mean(r),(R,C)),np.broadcast_to(s[:,None],(R,C))],-1);save_grid(n,X,uv,ring=1)
def cuffs():
    # the tops of the boots, turned down below the knee: up, over, and down again, longer in front, slit at the outside
    for k,n in((1,'cuff_l'),(-1,'cuff_r')):
        s=np.linspace(0,1,24);y=np.where(s<.12,.452+.016*(s/.12),.468-(s-.12)/.88*.118);off=np.interp(s,[0,.06,.12,.2,.6,1],[.0030,.0050,.0085,.0125,.0150,.0215]);c=np.stack([np.interp(-y,[-p[1]for p in T.SH],[p[i]for p in T.SH])for i in range(3)],1)*[k,1,1];c[:,1]=y;r=np.stack([np.interp(-y,[-p[1]for p in T.SH],[q[i]for q in T.SR])for i in(0,1)],1)+.003;A=np.tile([k*1.,0,0],(24,1));B=np.tile([0,0,1.],(24,1))
        round_(n,c,A,B,r,off,120,61+k,lambda p,k=k:.012*np.sin(p)+.006*rough(p*3,71+k,1)*ss(0,.4,p)*ss(6.28,5.9,p)-.062*np.exp(-((np.angle(np.exp(1j*(p-.35)))/.085)**2))+.010*np.exp(-((np.angle(np.exp(1j*(p-.62)))/.2)**2)),.0028)
    b=frames()
    for k,s in((1,'Left'),(-1,'Right')):
        a,h=b[s+'ForeArm'][:3,3],b[s+'Hand'][:3,3];d=unit(h-a);L=np.linalg.norm(h-a);Z=unit(V3(0,0,1)-d*d[2]);X=np.cross(d,Z);o=X*(.008*k)-Z*.006
        # the bracer from below the elbow to the wrist
        t=np.linspace(.17,.97,30);r=np.stack([np.interp(t,[.17,.5,.97],[.0475,.0410,.0318]),np.interp(t,[.17,.5,.97],[.0485,.0415,.0322])],1);bump=np.interp(t,[.17,.19,.22,.90,.94,.97],[.0035,.0040,.001,.0005,.003,.0030]);round_('bracer_'+s[0].lower(),a+o+d*(t*L)[:,None],np.tile(Z,(30,1)),np.tile(X*k,(30,1)),r,bump,96,81+k,lambda p:-.010*np.sin(p+1)-.012*np.exp(-((np.angle(np.exp(1j*(p-4.1)))/.12)**2)),.0018)
        # the wide end of the glove over it
        t=np.linspace(1.0,.74,22);r=np.interp(t,[.74,.92,1.0],[.0500,.0385,.0345]);round_('gaunt_'+s[0].lower(),a+o*np.interp(t,[.74,1.0],[1,.7])[:,None]+d*(t*L)[:,None],np.tile(Z,(22,1)),np.tile(X*k,(22,1)),np.stack([r,r],1),np.interp(t,[.74,.755,.78,1.0],[.0030,.0036,.0005,0]),96,91+k,lambda p:.010*np.sin(p-.6)+.004*rough(p*4,95,1)*ss(0,.4,p)*ss(6.28,5.9,p)-.028*np.exp(-((np.angle(np.exp(1j*(p-4.4)))/.10)**2)),.0012)
# ---- a strap drawn tight: the shortest way round everything it lies on
def tree(ps):
    from mathutils.bvhtree import BVHTree;V,F,n=[],[],0
    for P,f in ps:V.append(P);F.append(f+n);n+=len(P)
    return BVHTree.FromPolygons(np.concatenate(V).tolist(),np.concatenate(F).tolist())
def tight(tr,c,A,B,n=150,far=.42,slack=.0,w=.010):
    from scipy.spatial import ConvexHull;from scipy.ndimage import gaussian_filter1d as G;c,A,B=V3(*c),unit(V3(*A)),V3(*B);B=unit(B-A*(A@B));ph=np.linspace(0,2*np.pi,240,endpoint=False);p=[]
    for q in ph:
        d=A*np.cos(q)+B*np.sin(q);U=np.cross(A,B);r=[far-h[3]for e in(-1,-.5,0,.5,1)if(h:=tr.ray_cast((c+d*far+U*(e*w)).tolist(),(-d).tolist(),far))[3]is not None]
        if r:p.append(max(r)*np.array([np.cos(q),np.sin(q)]))
    p=np.array(p);p=p[ConvexHull(p).vertices];q=np.r_[p,p[:1]];s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(q,axis=0),axis=1))];t=np.linspace(0,s[-1],n,endpoint=False);q=np.stack([np.interp(t,s,q[:,i])for i in(0,1)],1);q=G(q,2.2,axis=0,mode='wrap');T_=np.roll(q,-1,0)-np.roll(q,1,0);N=unit(np.stack([T_[:,1],-T_[:,0]],1));N*=np.sign((N*q).sum(1).mean());q=q+N*slack;f=lambda v:v[:,:1]*A+v[:,1:]*B;return c+f(q),f(N)
def band(H,X,N,w,part,closed=True,th=.0036,at=0.,wide=None):# t: 0 the rim, 1 -, 2 -, 3 across, 4 along (metres)
    if closed:X=np.concatenate([X,X[:1]]);N=np.concatenate([N,N[:1]])
    T_=np.gradient(X,axis=0)
    if closed:T_[0]=T_[-1]=X[1]-X[-2]
    T_=unit(T_);S=unit(np.cross(T_,N));N=unit(np.cross(S,T_));prof=[(-.96,-.5),(-1.0,-.1),(-.985,.32),(-.90,.50),(-.74,.40),(0,.50),(.74,.40),(.90,.50),(.985,.32),(1.0,-.1),(.96,-.5)];W=np.full(len(X),w)if wide is None else w*wide;V=np.stack([X+S*(W*a)[:,None]+N*(th*b)for a,b in prof],1);m=len(prof);F=net(len(X),m);g=np.cross(V[0,5]-V[0,4],V[1,4]-V[0,4])@N[0];l=np.r_[0,np.cumsum(np.linalg.norm(np.diff(X,axis=0),axis=1))]
    t=np.zeros((len(X),m,5));t[...,0]=np.abs([p[0]for p in prof])>.8;t[...,3]=np.array([p[0]for p in prof])*w;t[...,4]=(l+at)[:,None];H.add(V,F if g<0 else F[:,::-1],t.reshape(-1,5),part)
def hoop(H,P,N,r,part,k=8,closed=True):# a bent iron bar through points
    P=np.asarray(P,float);n=len(P);T_=(np.roll(P,-1,0)-np.roll(P,1,0))if closed else np.gradient(P,axis=0)
    if closed:P=np.concatenate([P,P[:1]]);T_=np.concatenate([T_,T_[:1]]);N=np.concatenate([N,N[:1]]);n+=1# the ring meets itself, the picture on it does not
    T_=unit(T_);S=unit(np.cross(T_,N));M=np.cross(S,T_);a=np.linspace(0,2*np.pi,k+1);k+=1;V=P[:,None]+S[:,None]*np.cos(a)[None,:,None]*r+M[:,None]*np.sin(a)[None,:,None]*r;g_=np.arange(n*k).reshape(n,k);i,j,p,q=g_[:-1,:-1],g_[:-1,1:],g_[1:,:-1],g_[1:,1:];F=np.concatenate([np.stack([i.ravel(),p.ravel(),j.ravel()],1),np.stack([j.ravel(),p.ravel(),q.ravel()],1)]);v=V.reshape(-1,3);g=np.cross(v[F[0,1]]-v[F[0,0]],v[F[0,2]]-v[F[0,0]])@(v[F[0,0]]-P[0]);l=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))][:n];t=np.zeros((n,k,5));t[...,2]=.55;t[...,3]=a*r;t[...,4]=l[:,None];H.add(v,F if g>0 else F[:,::-1],t.reshape(-1,5),part)
    if not closed:
        for e,s in((0,-1),(n-1,1)):f=np.stack([np.zeros(k-1,int),1+np.arange(k-1),2+np.arange(k-1)],1);v=np.concatenate([[P[e]+T_[e]*s*r*.6],V[e]]);g=np.cross(v[f[0,1]]-v[f[0,0]],v[f[0,2]]-v[f[0,0]])@(T_[e]*s);H.add(v,f if g>0 else f[:,::-1],np.array([0,0,.8,0,0.]),part)
def buckle(H,c,n,t,a,b,r,part):# a half as long as wide: a frame, a tongue, and the keeper beside it
    n=unit(n);t=unit(t-n*(t@n));s=np.cross(n,t);q=np.linspace(0,2*np.pi,36,endpoint=False);e=.30;u=np.sign(np.cos(q))*np.abs(np.cos(q))**e*a;v=np.sign(np.sin(q))*np.abs(np.sin(q))**e*b;P=c+n*(r*1.1)+t*u[:,None]+s*v[:,None]-n*((u/a)**2*a*a*3)[:,None]*0;hoop(H,P,np.tile(n,(36,1)),r,part)
    k=np.linspace(-1,1,9)[:,None];hoop(H,c+t*k*a*1.05+n*(r*2.1+.0016*np.cos(k*1.57)),np.tile(n,(9,1)),r*.62,part,6,False)
    k=np.linspace(-1,1,12);band(H,c+t*(a*2.1)+s*(k*b*.98)[:,None]+n*(r*.6+.0022*np.cos(k*1.3))[:,None],np.tile(n,(12,1)),.0050,1,False,.0030)
def on(X,N,dirn):i=np.argmax(((X-X.mean(0))@V3(*dirn)));t=X[(i+1)%len(X)]-X[i-1];return X[i],N[i],t
def rivet(H,c,n,r,part=21):
    from forge import rivet as R;m=len(H.T);R(H,c,unit(n),r,part,0)
def harness():
    d=lambda n:load(n);H=Heap();body=tree([d('jerkin'),d('skirt'),d('coat'),d('scarlet'),d('tabard')])
    # the belt he girds himself with, the sling that carries the lantern, the baldric of the sword
    X,N=tight(body,(0,1.080,.052),(1,.012,0),(0,-.05,1),190,slack=.0024,w=.022);band(H,X,N,.0245,0,th=.0052,at=.0);c,n,t=on(X,N,(-.10,0,1));buckle(H,c+n*.002,n,t,.0215,.0310,.0036,20)
    X,N=tight(body,(0,1.040,.052),(1,-.27,0),(0,.10,1),190,slack=.0062,w=.017);band(H,X,N,.0185,1,th=.0044,at=3.);c,n,t=on(X,N,(.42,0,1));buckle(H,c+n*.002,n,t,.0165,.0240,.0030,20);np.save(f'{OUT}/sling.npy',np.stack([X,N]))
    X,N=tight(tree([d('jerkin'),T.solid(T.HIP,(-.24,.80,-.14),(.24,1.56,.24),.012)]),(.005,1.225,.040),(.60,-.80,0),(0,0,1),170,slack=.0030,w=.016);F_=unit(np.stack([X[:,0],0*X[:,0],(X[:,2]-.040)*1.5],1));k_=ss(1.40,1.30,X[:,1])[:,None];N=unit(N*(1-.85*k_)+F_*.85*k_)# it lies flat on him, not on its edge
    band(H,X,N,.0185,2,th=.0040,at=6.);c,n,t=on(X,N,(.10,-.10,1));buckle(H,c+n*.002,n,t,.0165,.0240,.0030,20)
    for m in range(6):i=int((m+.5)/6*170);rivet(H,X[i]+N[i]*.002,N[i],.0048)
    # what the sword hung in: a loop from the belt down his right side
    g=tree([d('skirt'),d('coat')]);K=curve([(-25,1.060),(-45,.945),(-72,.800),(-88,.765),(-104,.800),(-126,.930),(-142,1.060)],np.linspace(0,1,60));X,N=[],[]
    for a,y in K:
        q=np.radians(a);u=V3(np.sin(q),0,np.cos(q));h=g.ray_cast((V3(0,y,.05)+u*.5).tolist(),(-u).tolist(),.5);X.append((.5-h[3])if h[3]else .16);N.append(u)
    from scipy.ndimage import gaussian_filter1d as G,maximum_filter1d as M;N=np.array(N);X=G(M(np.array(X),9),4);X=np.stack([N[:,0]*(X+.009),K[:,1],N[:,2]*(X+.009)+.05],1);band(H,X,N,.0165,3,False,.0042,at=9.);
    for i in(3,56):rivet(H,X[i]+N[i]*.002,N[i],.0060)
    th=np.linspace(0,2*np.pi,28,endpoint=False);i=29;t=unit(X[i+1]-X[i]);s=np.cross(N[i],t);hoop(H,X[i]+N[i]*.004+s*.004+(t[None]*np.cos(th)[:,None]+s[None]*np.sin(th)[:,None])*.0215,np.tile(N[i],(28,1)),.0034,20)
    # the pouch
    q=np.radians(-66);u=V3(np.sin(q),0,np.cos(q));s=V3(np.cos(q),0,-np.sin(q));h=body.ray_cast((V3(0,.985,.05)+u*.5).tolist(),(-u).tolist(),.5)[3];c=V3(0,.985,.05)+u*(.5-h+.016);P,F,t=pouch();H.add(c+P[:,:1]*s+P[:,1:2]*V3(0,1,0)+P[:,2:]*u,F,t,41);rivet(H,c+u*.0275+V3(0,-.012,0),u,.0062)
    # straps on boots and arms
    for k,e in((1,'l'),(-1,'r')):
        leg=tree([d('shaft_'+e),d('foot_'+e)])
        for m,(c,A,B,w,wh,bw)in enumerate([((k*.1335,.322,.002),(1,0,0),(0,.05,1),.0125,(k*1.,0,.35),.0115),((k*.1405,.128,.006),(1,0,0),(0,-.22,1),.0120,(k*1.,0,.5),.0110),((k*.1530,.058,.040),(1,0,0),(0,1,.42),.0125,(k*1.,.55,.4),.0115)]):
            X,N=tight(leg,c,A,B,96,.2,.0014,w);band(H,X,N,w,4+m,th=.0036,at=12+3*m+k);c,n,t=on(X,N,wh);buckle(H,c+n*.0014,n,t,bw,w*1.34,.0022,20)
        b=frames();s={'l':'Left','r':'Right'}[e];a,h=b[s+'ForeArm'][:3,3],b[s+'Hand'][:3,3];dr=unit(h-a);L=np.linalg.norm(h-a);Z=unit(V3(0,0,1)-dr*dr[2]);Y=np.cross(dr,Z);arm=tree([d('bracer_'+e),d('gaunt_'+e)])
        for m,(t0,w)in enumerate([(.33,.0095),(.60,.0095),(.965,.0085)]):
            X,N=tight(arm,a+dr*(t0*L)+(Y*(.008*k)-Z*.006)*(1 if t0<1 else .4),Z,Y,84,.16,.0014,w);band(H,X,N,w,7,th=.0032,at=24+m+k*.4);c,n,t=on(X,N,-Y*k*.3+Z*.9+V3(k*.5,.5,0));buckle(H,c+n*.0012,n,t,.0090,w*1.36,.0019,20)
    H.save('harness')
def pouch():
    def f(Q):
        x,y,z=Q[...,0],Q[...,1],Q[...,2];q=np.abs(np.stack([x*(1-.6*(y+.02)),y,z],-1))-np.array([.036,.032,.012],np.float32);b=np.linalg.norm(np.maximum(q,0),axis=-1)+np.minimum(q.max(-1),0)-.012-.006*ss(.02,-.04,y)*ss(.05,0,np.abs(x))-.0018*hills(Q,38,3)
        lid=-.010-.022*np.cos(x*28)-y;D=b-.0034*ss(.0006,-.0006,lid)*ss(-.008,.004,z);return D,np.stack([ss(-.0005,.0005,-lid),np.abs(lid),0*x,x,y],-1)
    return carve(f,(-.066,-.066,-.034),(.066,.062,.046),.0024,2200)
def lantern():
    # six-sided, of black iron, with panes of horn: at the place of the old one, so that its light stays where it is
    H=Heap();c=V3(.139,0,.163);a=np.radians(np.arange(6)*60+12);ring=lambda r,y,k=1:np.stack([c[0]+r*np.cos(a),0*a+y,c[2]+r*np.sin(a)],1)
    def shell(rows,part,t2=.35,cap=(1,1)):
        R=[]
        for r,y in rows:p=ring(r,y);R.append(np.concatenate([np.stack([p+(np.roll(p,-1,0)-p)*f for f in(0,.5)],1).reshape(-1,3)]))
        V=np.array(R);n=V.shape[1];i=np.arange(V.shape[0]*n).reshape(-1,n);j=np.roll(i,-1,1);F=np.concatenate([np.stack([i[:-1].ravel(),i[1:].ravel(),j[:-1].ravel()],1),np.stack([j[:-1].ravel(),i[1:].ravel(),j[1:].ravel()],1)]);v=V.reshape(-1,3);m=len(F)//2;g=np.cross(v[F[:,1]]-v[F[:,0]],v[F[:,2]]-v[F[:,0]]);cen=v[F].mean(1);o=cen-[c[0],0,c[2]];o[:,1]=0;g=(g*o).sum();F=F if g>0 else F[:,::-1]
        t=np.zeros((len(v),5));t[:,2]=t2;t[:,3]=np.tile(np.arange(n)*.022,len(rows));t[:,4]=np.repeat([q[1]for q in rows],n);H.add(v[F].reshape(-1,3),np.arange(len(F)*3).reshape(-1,3),t[F].reshape(-1,5),part)# flat sides: every triangle its own points
    shell([(.0,.8085),(.040,.8085),(.0475,.8105),(.0480,.8180),(.0440,.8205),(.0425,.8250),(.0,.8250)],22);shell([(.0,.9030),(.0405,.9030),(.0420,.9060),(.0520,.9040),(.0530,.9075),(.0360,.9270),(.0180,.9420),(.0165,.9500),(.0100,.9540),(.0,.9550)],22)
    for q in ring(.0425,0):
        n=unit(q-[c[0],0,c[2]]);hoop(H,np.stack([q+V3(0,y,0)for y in(.822,.850,.880,.906)]),np.tile(n,(4,1)),.0031,22,7,False)
    for y in(.8640,):p=ring(.0415,y);hoop(H,np.concatenate([p+(np.roll(p,-1,0)-p)*f for f in(0,.33,.66)])[np.argsort(np.r_[np.arange(6)*3,np.arange(6)*3+1,np.arange(6)*3+2])],np.tile([0,1.,0],(18,1)),.0019,22,6)
    shell([(.0375,.8220),(.0375,.8640),(.0375,.9060)],30,0)
    th=np.linspace(0,2*np.pi,22,endpoint=False);hoop(H,c+V3(0,.9690,0)+np.stack([np.cos(th)*.0165,np.sin(th)*.0165,0*th],1),np.tile([0,0,1.],(22,1)),.0026,22)
    # a thong holds it to the sling
    X,N=np.load(f'{OUT}/sling.npy');i=np.argmin(np.linalg.norm((X-V3(.134,1.0,.16))[:,[0,2]],axis=1));p,n=X[i],N[i];s=np.linspace(0,1,14)
    for e in(-1,1):K=curve([c+V3(.004*e,.983,0),c+V3(.007*e,1.000,.003),p+n*.0085+V3(.006*e,-.022,0),p+n*.0075+V3(.004*e,.006,0),p+n*.002+V3(.003*e,.0215,0)],s);band(H,K,np.tile(n,(14,1)),.0052,8,False,.0030,at=30+e)
    H.save('lantern')
if __name__=='__main__':
    for n in sys.argv[2:]:globals()[n]()
