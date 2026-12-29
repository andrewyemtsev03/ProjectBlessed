# The hard things on his upper body: four plates over the left shoulder, their rivets and straps, the boss that holds the cloak, and the beaked mask. Built point by point, no picture of them comes from anywhere else.
#   python forge.py <folder for the pieces> plates mask
# Saved as <name>.npz: P points, F triangles, part (which plate, which thing), t (what the painter wants to know of a point: see PAINT below)
# t of the plates: 0 how near the lower lip, 1 how near an end, 2 the ridges, 3 which way across (metres), 4 along (metres).  t of the mask: 0 inside an eye, 1 the iron band, 2 how far down the beak, 3 seam
import sys,os,numpy as np
OUT=sys.argv[1];os.makedirs(OUT,exist_ok=True)
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((np.asarray(x,float)-a)/(b-a),0,1));unit=lambda v:v/(np.linalg.norm(v,axis=-1,keepdims=True)+1e-12)
def hills(P,f,seed):# soft noise in space, about -1..1
    r=np.random.default_rng(seed).normal(size=(32,32,32));Q=np.asarray(P)*f+100;i=np.floor(Q).astype(int);t=Q-i;t=t*t*(3-2*t);o=0
    for a in(0,1):
        for b in(0,1):
            for c in(0,1):o=o+r[(i[...,0]+a)%32,(i[...,1]+b)%32,(i[...,2]+c)%32]*(t[...,0]if a else 1-t[...,0])*(t[...,1]if b else 1-t[...,1])*(t[...,2]if c else 1-t[...,2])
    return o
class Heap:
    def __init__(s):s.P=[];s.F=[];s.T=[];s.K=[];s.n=0
    def add(s,P,F,t,k):P=np.asarray(P,float).reshape(-1,3);s.P.append(P);s.F.append(np.asarray(F)+s.n);s.T.append(np.broadcast_to(np.asarray(t,float).reshape(-1,5)if np.size(t)>5 else np.asarray(t,float),(len(P),5)).copy());s.K.append(np.full(len(P),k));s.n+=len(P)
    def save(s,n):
        P,F,T,K=np.concatenate(s.P),np.concatenate(s.F),np.concatenate(s.T),np.concatenate(s.K);np.savez(f'{OUT}/{n}.npz',P=P.astype(np.float32),F=F,t=T.astype(np.float32),part=K);print(n,len(P),'points',len(F),'triangles')
def net(r,c,flip=False):i=np.arange(r*c).reshape(r,c);a,b,d,e=i[:-1,:-1].ravel(),i[:-1,1:].ravel(),i[1:,:-1].ravel(),i[1:,1:].ravel();F=np.concatenate([np.stack([a,d,b],1),np.stack([b,d,e],1)]);return F[:,::-1]if flip else F
# ---- the shoulder: a line from the root of the neck down the arm, and round it the way the plates lie
def plates():
    from scipy.interpolate import PchipInterpolator as I
    k=[0,.18,.36,.62,1.12];C=I(k,np.array([(.108,1.462,.022),(.150,1.462,.025),(.190,1.442,.028),(.232,1.362,.028),(.306,1.215,.028)]));A=I(k,np.radians([97,84,58,30,24]));ro=I(k,[.064,.084,.102,.102,.088]);rz=I(k,[.112,.126,.132,.121,.098])
    H=Heap()
    def at(s,phi,lift):
        s=np.asarray(s,float);c=C(s);a=A(s);O=np.stack([np.cos(a),np.sin(a),0*a],-1);Z=np.array([0,0,1.]);u=np.cos(phi);v=np.sin(phi);e=.86;x=np.sign(u)*np.abs(u)**e;y=np.sign(v)*np.abs(v)**.94# squarer than a circle, as a plate over a pad is
        return c+O*((ro(s)+lift)*x)[...,None]+Z*((rz(s)+lift)*y)[...,None]
    # from, to, half its width in degrees, how much lower its middle hangs, how far its lip stands off
    L=[(.015,.500,84,.060,.0240),(.400,.690,78,.085,.0205),(.590,.860,70,.105,.0185),(.765,1.000,58,.140,.0150)]
    for n,(s0,s1,w,sag,lip) in enumerate(L):
        R,Q=16,81;t=np.linspace(0,1,R)[:,None];x=np.linspace(-1,1,Q)[None];w=np.radians(w);cor=1-.16*ss(.80,1,abs(x))**2# corners cut round
        end=s1+sag*(1-abs(x)**1.02)-.026+.006*np.exp(-((abs(x)-.52)/.18)**2);nick=.012*np.clip(hills(np.stack([x[0]*14,0*x[0]+n*3.1,0*x[0]],-1),1,40+n)-.95,0,1)[None]
        if n==2:nick=nick+.030*np.exp(-((x-.52)/.045)**2)# a piece is broken out of the third
        if n==0:nick=nick+.014*np.exp(-((x+.30)/.03)**2)
        s=s0+(end*cor+s1*(1-cor)-nick-s0)*t;phi=x*w*(1+.03*np.sin(t*3));keel=np.exp(-abs(x)/.055);flutes=(np.exp(-abs(abs(x)-.42)/.035)+np.exp(-abs(abs(x)-.70)/.030)*.7)*(n==0);tl=ss(.80,1,t)
        lift=lip*(t**1.7)+.0110*keel*ss(.0,.5,t)+.0042*flutes*ss(.0,.5,t)*(1-tl*.5)-.0026*np.exp(-((abs(x)-.17)/.08)**2)+.0042*np.exp(-((t-.94)/.045)**2)-.0022*np.exp(-((t-.82)/.04)**2)
        if n==0:lift=lift+.028*(1-ss(0,.22,t))**1.6*(.55+.45*np.cos(x*1.5))# the first stands up against the neck
        X=at(np.broadcast_to(s,(R,Q)),np.broadcast_to(phi,(R,Q)),lift);N=unit(np.cross(np.gradient(X,axis=1),np.gradient(X,axis=0)));N*=np.sign((N*(X-C(s))).sum(-1).mean())
        d=.0007*hills(X,42,3+n)+.0006*hills(X,110,9+n)# hammered, and struck
        rng=np.random.default_rng(100+n);
        for _ in range(4):
            i,j=rng.integers(3,R-3),rng.integers(8,Q-8);q=np.linalg.norm(X-X[i,j],axis=-1)/rng.uniform(.010,.020);d-=rng.uniform(.0018,.0042)*np.exp(-q**2)
        X=X+N*d[...,None];bright=np.clip(keel*.9+flutes*.7,0,1)*ss(.05,.4,t);T=np.stack([np.broadcast_to(ss(.72,1,t),(R,Q)),np.broadcast_to(ss(.82,1,abs(x)),(R,Q)),np.broadcast_to(bright,(R,Q)),np.broadcast_to(x*w*.11,(R,Q)),np.broadcast_to((s-s0)*.36,(R,Q))],-1)
        fl=((np.cross(X[0,1]-X[0,0],X[1,0]-X[0,0])*N[0,0]).sum()>0)# which way round the triangles go
        H.add(X,net(R,Q,fl),T.reshape(-1,5),n)
        # the plate is 2.4 mm thick: its rim is bent over, and it has an inside
        rim=np.concatenate([np.stack([np.full(Q,R-1),np.arange(Q)],1),np.stack([np.arange(R-2,-1,-1),np.full(R-1,Q-1)],1),np.stack([np.full(Q-1,0),np.arange(Q-2,-1,-1)],1),np.stack([np.arange(1,R-1),np.full(R-2,0)],1)]);a=X[rim[:,0],rim[:,1]];nn=N[rim[:,0],rim[:,1]];inn=unit(X[np.clip(rim[:,0],2,R-3),np.clip(rim[:,1],2,Q-3)]-a);M=len(rim)
        ring=np.stack([a,a-nn*.0012-inn*.0011,a-nn*.0026-inn*.0002,a-nn*.0030+inn*.012]);i=np.arange(4*M).reshape(4,M);j=np.roll(i,-1,1);f=np.concatenate([np.stack([i[:-1].ravel(),i[1:].ravel(),j[:-1].ravel()],1),np.stack([j[:-1].ravel(),i[1:].ravel(),j[1:].ravel()],1)]);tt=np.tile(T[rim[:,0],rim[:,1]],(4,1));tt[:,0]=1
        v=ring.reshape(-1,3);g=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]).reshape(2,3,M,3);g=(g[0,0]*-inn).sum(-1).mean();H.add(ring,f if g>0 else f[:,::-1],tt,n)
        Y=X[::5,::5]-N[::5,::5]*.0030;y=Y.shape[:2];H.add(Y,net(*y,not fl),np.array([0,0,-1,0,0.]),n)# the inside: t2 = -1
        # rivets at both ends, one on the keel of the lower ones
        for (tr,xr) in [(.30,-.86),(.30,.86),(.42,-.80),(.42,.80)][:2 if n else 4]+([(.40,-.45),(.40,.45)]if n in(1,2)else[]):
            i,j=int(tr*(R-1)),int((xr+1)/2*(Q-1));rivet(H,X[i,j],N[i,j],.0052,n,20)
    # two straps of leather hold it: one over the first plate to the boss, one round the arm under the last
    strap(H,[(.128,1.522,.100),(.150,1.500,.140),(.128,1.452,.160),(.104,1.415,.166)],(.25,.1,1),.013,30)
    boss(H,np.array([.098,1.402,.170]),unit(np.array([.26,.12,1.])));H.save('plates')
def rivet(H,c,n,r,k,part):
    a=unit(np.cross(n,[0,1,.13]));b=np.cross(n,a);th=np.linspace(0,2*np.pi,11)[:-1];V=[c+n*r*.62];
    for e,h in((.45,.55),(.82,.32),(1.0,-.05)):V+=[c+(a*np.cos(q)+b*np.sin(q))*r*e+n*r*h for q in th]
    F=[(0,1+i,1+(i+1)%10)for i in range(10)];
    for m in(0,1):F+=[f for i in range(10)for f in((1+m*10+i,11+m*10+i,1+m*10+(i+1)%10),(1+m*10+(i+1)%10,11+m*10+i,11+m*10+(i+1)%10))]
    H.add(V,F,np.array([.6,0,.8,0,0.]),part+k)
def strap(H,K,n,w,part):
    from scipy.interpolate import CubicSpline;K=np.array(K);d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(K,axis=0),axis=1))];q=CubicSpline(d/d[-1],K);t=np.linspace(0,1,26);X=q(t);T=unit(q(t,1));n=unit(np.array(n,float));S=unit(np.cross(T,n+0*T));N=unit(np.cross(S,T))
    prof=[(-1,-.0022),(-1.02,.0004),(-.90,.0022),(-.70,.0015),(0,.0022),(.70,.0015),(.90,.0022),(1.02,.0004),(1,-.0022)];V=np.stack([X+S*w*a+N*h for a,h in prof],1);F=net(len(t),len(prof));g=np.cross(V[0,5]-V[0,4],V[1,4]-V[0,4])@N[0]
    tt=np.zeros((len(t),len(prof),5));tt[...,2]=.0;tt[...,0]=np.abs([p[0]for p in prof])>.8;tt[...,3]=np.array([p[0]for p in prof])*w;tt[...,4]=(t*d[-1])[:,None];H.add(V,F if g<0 else F[:,::-1],tt.reshape(-1,5),part)
def boss(H,c,n):# a cast disc: a rim of rope, a sunken field, a broken star of eight rays as on his tabard, and a worn dome
    a=unit(np.cross([0,1,0],n));b=np.cross(n,a);R=.040;r=np.r_[0,.06,.14,.22,.28,.34,.42,.50,.58,.66,.72,.77,.82,.87,.92,.97,1.0,1.0,.94];h=np.interp(r,[0,.14,.26,.32,.36,.70,.76,.82,.88,.95,1],[.0150,.0142,.0105,.0070,.0052,.0044,.0050,.0084,.0094,.0078,.0040]);h[-2:]=[-.001,-.004];th=np.linspace(0,2*np.pi,97)[:-1];rr,tt=np.meshgrid(r,th,indexing='ij');hh=np.repeat(h[:,None],96,1)
    q=((tt/(2*np.pi)*8+.5)%1-.5)/8*2*np.pi;k=np.round(tt/(2*np.pi)*8)%8;long=np.where(k%2==0,.72,.60)*np.where(k==3,.62,1);ray=np.clip(1-abs(q)*rr/(.105*np.clip(1-rr/long,0,1)+1e-6),0,1)*(rr<long)*(rr>.26);hh=hh+.0036*ray+.0011*np.sin(tt*30+rr*14)*np.exp(-((rr-.88)/.055)**2)
    V=c+rr[...,None]*R*(a*np.cos(tt)[...,None]+b*np.sin(tt)[...,None])+n*hh[...,None];V=V+n*(.0007*hills(V,130,5))[...,None];i=np.arange(len(r)*96).reshape(len(r),96);j=np.roll(i,-1,1);F=np.concatenate([np.stack([i[:-1].ravel(),i[1:].ravel(),j[:-1].ravel()],1),np.stack([j[:-1].ravel(),i[1:].ravel(),j[1:].ravel()],1)])
    t=np.stack([np.exp(-((rr-.88)/.06)**2),0*rr,np.clip(ray*1.3+(rr<.2),0,1),rr*R*np.cos(tt),rr*R*np.sin(tt)],-1);H.add(V,F,t.reshape(-1,5),40)
# ---- the mask, carved out of space: what is added and what is cut away
def mask():
    from skimage.measure import marching_cubes;h=.0014;x=np.arange(-.084,.084,h);y=np.arange(1.500,1.768,h);z=np.arange(.028,.232,h);Q=np.stack(np.meshgrid(x,y,z,indexing='ij'),-1).astype(np.float32);X=np.abs(Q[...,0]);S=np.stack([X,Q[...,1],Q[...,2]],-1);Y=Q[...,1];Z=Q[...,2]
    def su(a,b,k):t=np.clip(.5+.5*(b-a)/k,0,1);return b*(1-t)+a*t-k*t*(1-t)
    def cut(a,b,k):return -su(-a,b,k)
    def cone(K,flat=1,q=S):# a limb of changing thickness through points (x,y,z,r); flat < 1: narrower than high
        d=1e9
        for p,e in zip(K[:-1],K[1:]):
            m=np.array([1/flat,1,1],np.float32);a=np.array(p[:3])*m;b=np.array(e[:3])*m;v=q*m-a;w=b-a;t=np.clip((v@w)/(w@w),0,1);d=su(d,np.linalg.norm(v-t[...,None]*w,axis=-1)-(p[3]+(e[3]-p[3])*t),.004)if np.ndim(d)else np.linalg.norm(v-t[...,None]*w,axis=-1)-(p[3]+(e[3]-p[3])*t)
        return d
    def egg(c,r,q=S):r=np.array(r,np.float32);return (np.linalg.norm((q-np.array(c,np.float32))/r,axis=-1)-1)*r.min()
    d=egg((0,1.698,.070),(.060,.056,.052));d=su(d,cone([(0,1.732,.116,.015),(.030,1.724,.119,.013),(.058,1.700,.094,.011)]),.014)# the skull of it, and the brow
    up=cone([(0,1.704,.104,.037),(0,1.688,.142,.0300),(0,1.664,.176,.0215),(0,1.636,.201,.0125),(0,1.598,.217,.0022)],.74);lo=cone([(0,1.655,.100,.036),(0,1.616,.138,.0265),(0,1.578,.164,.0170),(0,1.543,.179,.0090),(0,1.508,.183,.0012)],.72)
    d=su(d,up,.014);d=su(d,lo,.012);d=su(d,cone([(.050,1.690,.096,.013),(.036,1.658,.112,.0130),(.018,1.620,.132,.010)]),.014)# cheekbones run into the lower beak
    d=su(d,cone([(0,1.742,.118,.0045),(0,1.704,.146,.0045),(0,1.672,.176,.0035),(0,1.640,.204,.002)]),.006)# a sharp ridge down the beak
    gape=np.maximum(np.abs((Y-1.628)-(Z-.170)*-.55)-.0055*ss(.150,.200,Z),.150-Z);d=cut(d,gape,.004)# the beak stands open
    line=np.abs((Y-1.640)-(Z-.150)*-.55)-.0010;d=cut(d,np.maximum(line,np.maximum(Z-.160,.118-Z)),.0025)# and its corner runs back into the cheek
    eye=egg((.0345,1.6885,.136),(.0185,.0125,.034),S@np.array([[.94,.34,0],[-.34,.94,0],[0,0,1]],np.float32).T+np.array([.0345-(.0345*.94+1.6885*.34),1.6885-(-.0345*.34+1.6885*.94),0],np.float32));d=su(d,np.maximum(eye-.0042,np.abs(d)-.0026),.0035);deep=eye;d=cut(d,eye,.0016);d=np.maximum(d,.058-Z)# sockets with a worn rim. Flat behind
    d=cut(d,cone([(.0075,1.6845,.1660,.0022),(.0062,1.6700,.1830,.0014)]),.002)# nostrils
    p=S*[1,1,1];n=hills(Q,60,3)*.0011+hills(Q,150,4)*.0005+np.maximum(hills(Q*np.array([1,.30,.6]),210,6)-.9,0)*-.0016;crack=np.abs(Q[...,0]-.020-.006*np.sin(Y*90)-.003*np.sin(Y*260))-.0007;crack=np.maximum(crack,np.maximum(1.690-Y,-1));d=d+n;d=cut(d,np.maximum(crack,np.abs(d)-.0035),.0008)# weathered; one long crack over the left brow
    band=np.abs(d-.0000)-.0017;zz=Z-.100-.18*(Y-1.66)**2*20;b=np.maximum(np.abs(zz+.012)-.0065,d-.0024)# an iron band behind the eyes that holds the crack together
    e=np.minimum(d,b);V,F,_,_=marching_cubes(e,0,spacing=(h,)*3);V=V+[x[0],y[0],z[0]]
    import bpy;bpy.ops.wm.read_factory_settings(use_empty=True);m=bpy.data.meshes.new('m');m.from_pydata(V.tolist(),[],F.tolist());o=bpy.data.objects.new('m',m);bpy.context.scene.collection.objects.link(o);q=o.modifiers.new('d','DECIMATE');q.ratio=min(1,13000/len(F));g=o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh();g.calc_loop_triangles();a=np.empty(len(g.vertices)*3,np.float32);g.vertices.foreach_get('co',a);f=np.empty(len(g.loop_triangles)*3,np.int32);g.loop_triangles.foreach_get('vertices',f);P=a.reshape(-1,3);F=f.reshape(-1,3)
    u,inv=np.unique(F,return_inverse=True);P=P[u];F=inv.reshape(-1,3);vol=np.einsum('ij,ij->i',P[F[:,0]]-P.mean(0),np.cross(P[F[:,1]]-P.mean(0),P[F[:,2]]-P.mean(0))).sum();F=F if vol>0 else F[:,::-1]
    from scipy.ndimage import map_coordinates as M;at=((P-[x[0],y[0],z[0]])/h).T;f=lambda A:M(A,at,order=1,mode='nearest');T=np.stack([1-ss(-.004,.006,f(np.maximum(deep,-.02))),ss(.0006,-.0004,f(b)-f(e)-0)*(f(d)>.0009),ss(1.70,1.53,P[:,1])*ss(.12,.17,P[:,2]),np.exp(-(np.maximum(f(np.maximum(crack,-.002)),0)/.0025)**2)*(P[:,1]>1.688),0*P[:,0]],-1)
    H=Heap();H.add(P,F,T,50);
    for a in((.050,1.735),(.060,1.700),(.050,1.664)):
        for s in(1,-1):
            q=np.array([s*a[0],a[1],.088-.18*(a[1]-1.66)**2*20]);i=np.argmin(np.linalg.norm(P-q,axis=1));rivet(H,P[i],unit(np.array([s*.8,.2*(a[1]-1.68)/.05,.45])),.0034,50,1)
    H.save('mask')
if __name__=='__main__':
    for n in sys.argv[2:]:globals()[n]()
