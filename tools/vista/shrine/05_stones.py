# sculpts every tread, flagstone and dressed block as its own solid (signed distance field: worn tops, chipped edges, broken corners)
import sys,os,numpy as np,concurrent.futures as cf
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from layout import *
from scipy.ndimage import map_coordinates
from shapely.geometry import Polygon,LineString,box
from shapely.affinity import rotate,translate
from shapely.ops import split
W=sys.argv[1]
def n3(p,size,seed,oct=3):
    out=0;a=1
    for k in range(oct):
        g=np.random.default_rng(seed*7+k).standard_normal((24,24,24)).astype(np.float32);out=out+a*map_coordinates(g,[p[...,i]/size%24 for i in range(3)],order=1,mode='grid-wrap');a*=.5;size/=2.1
    return out
def sculpt(job):
    """polygon in local (a=right,b=toward viewer) metres, thickness; returns verts (a,b,up) with top at 0"""
    from skimage.measure import marching_cubes
    P,th,seed,o=job['poly'],job['th'],job['seed'],job.get('o',{});r=np.random.default_rng(seed);h=o.get('h',.014);rad=o.get('rad',.022)
    P=np.array(P);mn,mx=P.min(0)-.05,P.max(0)+.05
    A_,B_,C_=np.meshgrid(np.arange(mn[0],mx[0],h),np.arange(mn[1],mx[1],h),np.arange(-th-.04,.05,h),indexing='ij');p=np.stack([A_,B_,C_],-1).astype(np.float32)
    wob=o.get('wob',.016);d2=-polydist(P,A_[:,:,0]+wob*n3(np.stack([A_[:,:,0],B_[:,:,0],0*A_[:,:,0]],-1),.22,seed+1),B_[:,:,0]+wob*n3(np.stack([A_[:,:,0],B_[:,:,0],0*A_[:,:,0]+3],-1),.22,seed+2))[:,:,None]
    d2=d2+o.get('batter',.05)*(-C_-th*.3)*-1*0+o.get('side',.012)*n3(p,.16,seed+3)
    ca=(mn+mx)/2;wear=o.get('wear',0);cx=o.get('wc',0)
    top=C_+wear*np.exp(-((A_-cx)/.42)**2)*(.55+.45*ss(ca[1]-.1,mx[1]-.05,B_))-o.get('top',.007)*n3(p*np.array([1,1,.2]),.30,seed+4)-.0035*n3(p,.05,seed+5,2)
    q=np.stack([d2+rad,top+rad],-1);s=np.minimum(q.max(-1),0)+np.linalg.norm(np.maximum(q,0),axis=-1)-rad
    s=np.maximum(s,-th-C_)
    per=np.r_[P,P[:1]];L=np.hypot(*np.diff(per,axis=0).T);nc=int(L.sum()*o.get('chips',2.2))
    for k in range(nc):                                                     # shell-shaped chips along the upper edge
        e=r.choice(len(L),p=L/L.sum());f=r.random();c=per[e]*(1-f)+per[e+1]*f;t=(per[e+1]-per[e])/L[e];out=np.array([t[1],-t[0]])
        if Polygon(P).contains(__import__('shapely').geometry.Point(*(c+out*.01))):out=-out
        R_=r.uniform(.08,.45);dep=r.uniform(.008,.034)*o.get('chipd',1);el=r.uniform(.35,1.2);dirv=np.array([out[0]*np.cos(el),out[1]*np.cos(el),np.sin(el)]);ctr=np.array([c[0],c[1],-.004])+dirv*(R_-dep)
        s=np.maximum(s,R_-np.linalg.norm((p-ctr)*np.array([1,1,1]),axis=-1)+.006*n3(p,.06,seed+9+k%5,2))
    for k in range(r.binomial(3,o.get('corner',.3))):                         # knocked-off corners
        c=P[r.integers(len(P))];g=np.array([*(c-P.mean(0)),0]);g/=np.linalg.norm(g);g=g+np.array([0,0,r.uniform(.2,.9)]);g/=np.linalg.norm(g);off=g@np.array([c[0],c[1],0])-r.uniform(.03,.085)
        s=np.maximum(s,p@g-off+.012*n3(p,.09,seed+20,2))
    v,f,_,_=marching_cubes(s.astype(np.float32),0,spacing=(h,h,h));v=v+np.array([mn[0],mn[1],-th-.04])
    return dict(v=v.astype(np.float32),f=f[:,::-1].astype(np.int32))
J=[]
def add(kind,poly,th,origin,ex,y,tilt=(0,0),**o):
    """origin x,z ; ex = local 'right' direction in x,z ; local b = ex turned toward the viewer/downhill"""
    J.append(dict(kind=kind,poly=[tuple(map(float,q)) for q in poly],th=th,seed=len(J)+11,o=o,origin=tuple(map(float,origin)),ex=tuple(map(float,ex)),y=float(y),tilt=tilt))
def rough(w,d,r,front=.03):
    """a slab outline: right edges straight-ish, front broken"""
    n=r.integers(2,4);xs=np.sort(r.uniform(-.4,.4,n))*w
    P=[(-w/2+r.uniform(0,.05),-d/2)]+[(w/2-r.uniform(0,.05),-d/2)]+[(w/2+r.uniform(-.03,.03),d/2-r.uniform(.0,.07))]+[(x,d/2+r.uniform(-front,front)) for x in xs[::-1]]+[(-w/2+r.uniform(-.03,.03),d/2-r.uniform(0,.07))];return P
r=np.random.default_rng(42)
# path stair: 1-3 slabs a row, laid by hand-tuned widths
ROWS=[(3.05,2),(2.9,3),(3.1,2),(2.75,2),(3.0,3),(2.8,2),(3.1,2),(2.7,1),(2.9,2),(2.6,2),(3.0,3),(2.7,2),(2.85,2),(2.5,1),(3.0,2),(2.7,3),(2.6,2),(2.95,2),(2.5,2),(2.4,1),(2.8,3),(2.6,2),(2.45,2),(2.8,2),(2.5,1),(2.6,2),(2.3,2),(2.7,3),(2.5,2)]
for i,(w,n) in enumerate(ROWS):
    s=STEP_S[i];p,t=path_at(s-.02);ex=np.array([t[1],-t[0]])                  # right when looking uphill from below; b = downhill
    run=(STEP_S[i]-STEP_S[i-1]) if i else .55;d=min(.82,max(.52,run+.16));loose=.3+.7*i/len(ROWS)
    cut=np.sort(np.cumsum(r.uniform(.7,1.3,n)));cut=np.r_[0,cut/cut[-1]]*w-w/2+r.uniform(-.12,.12)
    for k in range(n):
        ww=cut[k+1]-cut[k]-r.uniform(.015,.05);c=(cut[k+1]+cut[k])/2;fwd=r.uniform(-.05,.04)*(.5+loose);dd=d*r.uniform(.93,1.08);y=STEP_Y[i]+r.uniform(-.022,.014)*(.6+loose)
        a=np.radians(r.uniform(-3.2,3.2)*loose);e2=np.array([ex[0]*np.cos(a)+t[0]*np.sin(a),ex[1]*np.cos(a)+t[1]*np.sin(a)])
        add('step',rough(ww,dd,r),r.uniform(.24,.30),p+ex*c+t*(fwd-dd/2),e2,y,(r.uniform(-1.3,1.3)*loose,r.uniform(-.3,1.8)*loose),wear=.028 if abs(c)<1.1 else .008,wc=-c,chips=2.6,corner=.35,rad=.03,side=.016)
# shrine stair
for k in range(ST_N):
    y=-ST_DROP+(k+1)*ST_DROP/(ST_N+0);t0=ST0+(ST1-ST0)*k/ST_N;run=(ST1-ST0)/ST_N
    if k==ST_N-1:y=0.0
    n=[1,2,1,2,2,1,2][k];cut=np.r_[0,.5+r.uniform(-.15,.15),1][:n+1] if n==2 else np.array([0,1.]);cut=cut*STW
    for q in range(n):
        ww=cut[q+1]-cut[q]-.03;o=(cut[q]+cut[q+1])/2+.02;dd=run+.18
        add('step_shrine',rough(ww,dd,r),.27,near(t0+dd/2+r.uniform(-.02,.03),o),-N,y+r.uniform(-.015,.012),(r.uniform(-1,1),r.uniform(-.2,1)),wear=.024,wc=0,chips=2.6,corner=.3,rad=.03)
        J[-1]['ex']=tuple(N.tolist())
# flagstones: courses laid along the bridge, cut to the outline
def flags(poly,kind,ox,on,rows,seed,gap=.022,y0=0.0):
    r=np.random.default_rng(seed);R_=Polygon(poly).buffer(-.02);u=on
    toW=lambda P:[tuple(A*a+N*n) for a,n in P]
    for w in rows:
        a=ox-r.uniform(0,.9)
        while a<ox+16:
            l=r.uniform(.72,1.55)*(1.0 if w>.7 else .85);j=lambda:r.uniform(-.03,.03)
            cells=[Polygon([(a,u+j()),(a+l+j(),u+j()),(a+l+j(),u+w+j()),(a+j(),u+w+j())])]
            if r.random()<.17:                                                 # a cracked slab
                x=r.uniform(.3,.7)*l+a;cells=[g for g in split(cells[0],LineString([(x+r.uniform(-.3,.3),u-.2),(x,u+w*.5),(x+r.uniform(-.3,.3),u+w+.2)])).geoms]
            for c in cells:
                q=Polygon(toW(list(c.exterior.coords)[:-1])).intersection(R_).buffer(-gap*r.uniform(.4,.8),join_style=2)
                for g in getattr(q,'geoms',[q]):
                    if g.is_empty or g.area<.07:continue
                    g=g.simplify(.02);c0=np.array(g.centroid.coords[0]);loc=[((np.array(v)-c0)@A,-(np.array(v)-c0)@N) for v in list(g.exterior.coords)[:-1]]
                    add(kind,loc,.13,c0,A,y0+r.uniform(-.016,.010),(r.uniform(-.7,.7),r.uniform(-.7,.7)),h=.013,rad=.014,top=.0055,chips=1.5,corner=.22,chipd=.75,wob=.012,side=.008)
            a+=l
        u+=w
flags(LANDING,'flag',-15.5,-3.6,[.78,.95,.72,1.02,.84,.9,.76,1.0,.85,.9,.8],5)
flags(LEDGE,'flag',-9,-4.4,[.7,.85,.75,.8,.8],6,y0=-ST_DROP)
flags([br(4.5,-1.5),br(4.5,1.5),br(4.5+STEP0-.42,1.52),br(4.5+STEP0-.42,-1.5)],'flag',4.5,-1.5,[.98,1.05,.97],9)
# dressed blocks: bridge seats and the wall that carries the landing beside the stair
def rect(l,w):return [(-l/2,-w/2),(l/2,-w/2),(l/2,w/2),(-l/2,w/2)]
for sd in(-1,1):
    for c,(yt,out) in enumerate([(-.62,0),(-1.17,.07),(-1.75,.02),(-2.35,.1)]):
        n0=-1.75
        for l in ([1.2,1.05,1.25],[.8,1.3,1.4],[1.3,1.1,1.1],[1.0,1.35,1.15])[c]:
            add('block',rect(l-.03,.95),.54,br(sd*(4.12-out),n0+l/2),-N*sd,yt+r.uniform(-.01,.01),(0,0),h=.02,rad=.03,chips=1.6,chipd=1.5,top=.012,side=.018,corner=.35);n0+=l
for c,yt in enumerate([-.135,-.52,-.93]):
    t=.0+[.0,.3,.1][c]
    while t<[5.4,4.2,2.9][c]:
        l=r.uniform(.55,1.0);add('block',rect(l-.025,.5),.40,near(t+l/2,-.17+r.uniform(-.02,.02)),A,yt,(0,0),h=.018,rad=.028,chips=1.8,chipd=1.4,side=.02,corner=.3);t+=l
if __name__=='__main__':
    import pickle,collections
    print(collections.Counter(j['kind'] for j in J))
    with cf.ProcessPoolExecutor(6) as ex: R_=list(ex.map(sculpt,J,chunksize=2))
    for j,m in zip(J,R_):j.update(m);j.pop('o')
    pickle.dump(J,open(f'{W}/tex/stones.pkl','wb'));print(sum(len(j['f']) for j in J)/1e6,'M tris')
