# Puts the reliquaries together and builds the glass, the shards, the loose stones and bones: python 40_props.py  -> W/props/<file>.json + .bin and W/props/props.json (sizes, lamps, blockers)
# A piece is a node with children: <piece>_metal (base, lid and lamp), <piece>_hand, <piece>_glass. <piece>_low is the same with fewer triangles. Metres, foot at y 0, front +Z.
import os,sys,json,math,numpy as np,shapely
import importlib.util as U_
HERE=os.path.dirname(os.path.abspath(__file__));sys.path[:0]=[HERE,HERE+'/../choir'];_s=U_.spec_from_file_location('build10',HERE+'/10_build.py');B=U_.module_from_spec(_s);_s.loader.exec_module(B)
from stonelib import *
import stonelib as SL
W=os.environ['W'];os.makedirs(W+'/props',exist_ok=True);model,lay,clip=B.model,B.lay,B.clip;I3=np.eye(3)
FILES={};PROPS={}
class Piece:
    def __init__(s,file,name,**k):s.p=Pile();s.name=name;s.at={};s.k=k;FILES.setdefault(file,[]).append(s);s.file=file
    def lay(s,part,m,at=(0,0,0),yaw=0,sc=1.,tone=(1,1,1),rot=None):lay(s.p,s.name+'_'+part,m,at,(euler(0,yaw,0) if rot is None else rot),sc,tone,20)
def done(q,flames=(),low=None,**k):
    P=np.concatenate([d['P'] for d in q.p.get().values()]);mn,mx=P.min(0),P.max(0);tr=sum(len(d['F']) for d in q.p.get().values())
    PROPS[q.name]=dict(file=q.file+'.glb',size=[round(float(v),3) for v in mx-mn],min=[round(float(v),3) for v in mn],triangles=tr,parts=sorted({o for o,_ in q.p.get()}),**({'low':low} if low else {}),**({'flames':[dict(name=f'{q.name}_flame{i+1 if i else ""}',pos=[round(float(v),3) for v in f[0]],candleRadius=.004,flameHeight=f[1]) for i,f in enumerate(flames)]} if flames else {}),**k)
# ---- glass --------------------------------------------------------------------------------------------
def arcprof(p,n=6):             # rounds a list of points (r,y) into a soft line
    p=np.asarray(p,float)
    for _ in range(3):a=p[:-1]*.75+p[1:]*.25;b=p[:-1]*.25+p[1:]*.75;p=np.r_[p[:1],np.stack([a,b],1).reshape(-1,2),p[-1:]]
    return p
def simp(p,e):
    from shapely.geometry import LineString as L;return np.asarray(L(p).simplify(e).coords)
def lathe_(prof,n,ribs=0,rib=0.,seed=0,wob=.004):               # returns points, normals (outer side), uv, faces of a surface of revolution; ribs: blown flutes
    r,y=prof.T;s=np.r_[0,np.cumsum(np.hypot(np.diff(r),np.diff(y)))];a=np.linspace(0,TAU,n+1);A,K=np.meshgrid(a,np.arange(len(r)),indexing='ij');R_=r[K];Y=y[K]
    w=1+wob*noise(np.c_[np.cos(A).ravel()*1.3,Y.ravel()*2.2,np.sin(A).ravel()*1.3],seed).reshape(A.shape);w=w+(rib*np.cos(A*ribs)*np.clip(np.sin(np.pi*np.clip(s/s[-1],0,1))*1.6,0,1)[K] if ribs else 0);R_=R_*w
    P=np.stack([np.sin(A)*R_,Y,np.cos(A)*R_],-1);m=len(r);I=np.arange((n+1)*m).reshape(n+1,m);F=np.r_[np.c_[I[:-1,:-1].ravel(),I[1:,:-1].ravel(),I[1:,1:].ravel()],np.c_[I[:-1,:-1].ravel(),I[1:,1:].ravel(),I[:-1,1:].ravel()]]
    X=P.reshape(-1,3);t=X[F];nn=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]);l=np.linalg.norm(nn,axis=1);F=F[l>1e-10];nn=nn[l>1e-10];N=np.zeros_like(X);[np.add.at(N,F[:,i],nn) for i in range(3)];N=N.reshape(P.shape);w=N[0]+N[-1];N[0]=N[-1]=w;N[:,0]=N[:,0].sum(0) if r[0]<1e-4 else N[:,0];N[:,-1]=N[:-1,-1].sum(0) if r[-1]<1e-4 else N[:,-1];N=N.reshape(-1,3);N/=np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-12)
    dr,dy=np.gradient(r),np.gradient(y);out=(N*np.stack([np.sin(A)*dy[K],-dr[K],np.cos(A)*dy[K]],-1).reshape(-1,3)).sum()
    if out<0:N=-N;F=F[:,::-1]
    return X,N,np.c_[A.ravel()/TAU*max(1,round(TAU*r.max()/.35)),s[K].ravel()/.35],F
def grime(P,N,y0,y1,seed,k=1.):  # how dull the glass is: dust on the shoulders, soot over the flame, a dirty foot, wiped streaks
    h=(P[:,1]-y0)/max(y1-y0,1e-6);n=fbm(P*[9,4,9],seed,4);d=.30*np.clip(N[:,1],0,1)+.42*sm(.22,0,h)+.30*sm(.72,1,h)+.34*n+.21;return np.clip(d*k,.03,.95)
GL=(.93,.87,.72)
def addglass(q,obj,X,N,UV,F,y0,y1,seed,k=1.,see=1.):q.p.add(obj,'glass',X,F,UV,(1,1,1),30,N);a=grime(X,N,y0,y1,seed,k);l=q.p.d[(obj,'glass')];x=l[-1];l[-1]=(*x[:3],np.c_[np.broadcast_to(np.array(GL),(len(X),3))*(1-.35*a[:,None])*see,a].astype(np.float32),*x[4:])
def shell(q,obj,prof,n,t=.006,ribs=0,rib=0,seed=1,inner=True):
    X,N,UV,F=lathe_(prof,n,ribs,rib,seed);y0,y1=prof[:,1].min(),prof[:,1].max();addglass(q,obj,X,N,UV,F,y0,y1,seed)
    if inner:addglass(q,obj,X-N*t,-N,UV,F[:,::-1],y0,y1,seed,.6)
def split_(P,rng,cnt):                    # cracks run straight and end at another crack: the biggest piece breaks in two until there are enough
    from shapely.ops import split as cut_
    L=[P]
    for _ in range(cnt*6):
        if len(L)>=cnt:break
        L.sort(key=lambda g:-g.area);p=L.pop(0);x0,y0,x1,y1=p.bounds;c=p.representative_point() if rng.random()<.3 else p.centroid;a=rng.uniform(0,math.pi) if (x1-x0)<1.6*(y1-y0) else rng.normal(math.pi/2,.45);d=np.array([math.cos(a),math.sin(a)])*9;o=np.array([c.x,c.y])+rng.normal(0,.10,2)*[x1-x0,y1-y0];k=rng.normal(0,.05)*9
        q=[g for g in cut_(p,LineString([o-d,o+[-d[1]*k*.02,d[0]*k*.02],o+d])).geoms];L+=q if min(g.area for g in q)>.05*p.area else [p]
    return L
def shatter(q,sh,prof,n,cnt,seed,stump=.30,t=.007,k=1.,see=1.):         # see: how little the broad sides catch; the broken edges keep their full light          # the same glass as q, as a stump (into q) and as loose shards (into sh), each a node of its own round its own middle
    rng=np.random.default_rng(seed);prof=np.asarray(prof,float);d=np.r_[0,np.cumsum(np.hypot(*np.diff(prof,axis=0).T))];Lh=d[-1];Rm=prof[:,0].max();C=TAU*Rm;h=C/n
    ds=np.linspace(0,Lh,160);rs=np.interp(ds,d,prof[:,0]);ys=np.interp(ds,d,prof[:,1]);ker=np.ones(9)/9;dr=np.convolve(np.pad(np.gradient(rs,ds),4,'edge'),ker,'valid');dy=np.convolve(np.pad(np.gradient(ys,ds),4,'edge'),ker,'valid')
    def Sf(A):a=A[:,0]/Rm;v=A[:,1];r=np.interp(v,ds,rs);y=np.interp(v,ds,ys);nr,ny=np.interp(v,ds,dy),-np.interp(v,ds,dr);l=np.maximum(np.hypot(nr,ny),1e-9);return np.c_[np.sin(a)*r,y,np.cos(a)*r],np.c_[np.sin(a)*nr/l,ny/l,np.cos(a)*nr/l]
    m=rng.integers(6,9);e=np.sort(np.linspace(0,1,m,endpoint=False)+rng.uniform(-.3,.3,m)/m);e=e-e[0];T=[]                # the teeth that stay in the ring
    for i in range(m):
        w=(e[i+1] if i<m-1 else 1)-e[i];lo=stump*rng.uniform(.18,.5);hi=stump*rng.choice([1.,1.5,2.5],p=[.4,.35,.25])*rng.uniform(.8,1.2);T+=[(e[i],lo),(e[i]+w*rng.uniform(.2,.75),hi)]
        if rng.random()<.5:T+=[(T[-1][0]+(e[i]+w-T[-1][0])*.35,hi*rng.uniform(.35,.6))]
    T.append((1,T[0][1]));T=np.array(T)*[C,Lh];ST=Polygon(np.r_[T,[[C,0],[0,0]]]).buffer(0);UPR=box(0,0,C,Lh-1e-3).difference(ST);parts=[ST]+split_(max(polys(UPR),key=lambda g:g.area),rng,cnt);y0,y1=ys.min(),ys.max();out=[]
    for c,g in enumerate(parts):
        g=max(polys(g,1e-6),key=lambda z:z.area) if not isinstance(g,Polygon) else g;l=ringpts(g.exterior,h);pts=[l];hh=h*1.1;x0,v0,x1,v1=g.bounds;gx,gy=np.meshgrid(np.arange(x0,x1,hh),np.arange(v0,v1,hh));G=np.c_[(gx+(np.arange(gx.shape[0])[:,None]%2)*hh/2).ravel(),gy.ravel()];co=g.buffer(-hh*.45)
        if not co.is_empty:pts.append(G[shapely.contains_xy(co,*G.T)])
        A=np.concatenate(pts);f=Delaunay(A).simplices;cc=A[f].mean(1);f=f[shapely.contains_xy(g,*cc.T)];x,nn=Sf(A);tt=x[f];nq=np.cross(tt[:,1]-tt[:,0],tt[:,2]-tt[:,0]);fl=(nq*nn[f[:,0]]).sum(1)<0;f[fl]=f[fl][:,::-1];f=f[np.linalg.norm(nq,axis=1)>1e-10]
        if len(f)<2:continue
        O,on=(q,q.name+'_glass') if c==0 else (sh,f'{sh.name}_{len(out)+1}');cen=np.zeros(3) if c==0 else (x.min(0)+x.max(0))/2;uv=A/.35;xi=x-nn*t;ln=len(l);i=np.arange(ln);j=(i+1)%ln
        if c==0:i=i[~((A[i][:,0]<1e-6)&(A[j][:,0]<1e-6)|(A[i][:,0]>C-1e-6)&(A[j][:,0]>C-1e-6)|(A[i][:,1]<1e-6)&(A[j][:,1]<1e-6))];j=(i+1)%ln
        E=np.r_[x[i],x[j],xi[j],xi[i]];mm=len(i);z=np.arange(mm);ef=np.r_[np.c_[z,z+mm,z+2*mm],np.c_[z,z+2*mm,z+3*mm]];en=np.cross(E[ef[:mm,1]]-E[ef[:mm,0]],E[ef[:mm,2]]-E[ef[:mm,0]]);md=(A[i]+A[j])/2;tg=A[j]-A[i];ou=np.c_[tg[:,1],-tg[:,0]];ou*=np.where(shapely.contains_xy(g,*(md+ou*1e-3/np.maximum(np.hypot(*ou.T),1e-9)[:,None]).T),-1,1)[:,None];od=Sf(md+ou/np.maximum(np.hypot(*ou.T),1e-9)[:,None]*.002)[0]-Sf(md)[0];sg=np.where((en*od).sum(1)<0,-1,1);en=en*sg[:,None]/np.maximum(np.linalg.norm(en,axis=1,keepdims=True),1e-12);b2=np.r_[sg,sg]<0;ef[b2]=ef[b2][:,::-1]
        addglass(O,on,x-cen,nn,uv,f,y0-cen[1],y1-cen[1],seed,k,see);addglass(O,on,xi-cen,-nn,uv,f[:,::-1],y0-cen[1],y1-cen[1],seed,.6*k,see);addglass(O,on,E-cen,np.tile(en,(4,1)),E[:,[0,1]]*3,ef,y0,y1,seed,.5)
        if c:O.at[on]=[round(float(w),4) for w in cen];out.append(dict(name=on,rest=O.at[on],size=[round(float(w),3) for w in np.ptp(x,0)]))
    return out
def dome(r,y0,y1,top,knob=0.,neck=None,bulge=0.,n=9):          # straight wall from y0 to y1, then a round top up to 'top' that ends in a neck
    a=np.linspace(0,math.pi/2,n);e=neck or .0;return np.r_[[[r,y0],[r*(1+bulge),(y0+y1)/2]],np.c_[e+(r-e)*np.cos(a),y1+(top-y1)*np.sin(a)]]
def knob(q,obj,y,r,n,seed):p=np.array([[.30,0],[.34,.10],[.30,.22],[.52,.42],[.88,.75],[1,1.12],[.92,1.5],[.66,1.83],[.34,2.0],[0,2.05]])*r;p[:,1]+=y;X,N,UV,F=lathe_(arcprof(p) if n>14 else p,n,seed=seed);addglass(q,obj,X,N,UV,F,y-1,y+r*2,seed,.5)
# ---- the reliquaries ------------------------------------------------------------------------------------
BASE={'base_quatre':(.285,.258,.385),'base_octagon':(.241,.205,.385),'base_bead':(.228,.201,.385),'base_chalice':(.51,.482,.43),'base_lion':(.268,.250,.425)}      # height, floor inside the rim, radius of the rim's inside, for a base 1 m across
WICK={'lamp_cup':(0,1.0,.02),'lamp_bowl':(-.355,.585,0),'lamp_ring':(-.170,.741,0)}
def J(name,base,D,wall,top,lid,hand,lamp,**k):
    """base model and its diameter; wall: height where the straight glass ends; top: where the glass closes; lid (model, diameter, height it sits at) or None; hand (model, height, yaw, x, z); lamp (model, size, x, z, yaw)"""
    H,fl,ri=(v*D for v in BASE[base]);r=k.get('r',ri*.985);nk=k.get('neck',.0)
    def make(nm,lv,n,e,broken=False):
        q=Piece('reliquaries',nm);q.lay('metal',model(base,1+lv),(0,0,0),0,D);LV=1+lv
        if not broken:
            if lid:q.lay('metal',model(lid[0],LV),(0,lid[2],0),k.get('lidyaw',0),lid[1])
            prof=arcprof(k['prof']) if 'prof' in k else dome(r,fl-.004,wall,top,neck=nk,n=12);prof=simp(prof,e);shell(q,nm+'_glass',prof,n,k.get('t',.006),k.get('ribs',0),k.get('rib',0),k.get('seed',1),inner=lv==0)
            if k.get('knob'):knob(q,nm+'_glass',top-.012,k['knob'],22 if not lv else 10,3)
        fx=[]
        if hand and not(broken and k.get('gone')):m,h,yw,x,z=hand;q.lay('hand',model(m,LV),(x,fl-.012*h,z),yw,h)
        if lamp:
            m,s,x,z,yw=lamp;q.lay('metal',model(m,LV),(x,fl-.002,z),yw,s);w=np.array(WICK[m])*s;fx=[(euler(0,yw,0)@w+[x,fl,z],round(k.get('fh',.055),3))]
        return q,fx
    q,fx=make(name,0,40,.0006);done(q,fx,name+'_low',kind='reliquary' if hand else 'lantern',base=round(D/2,3),blocks=dict(radius=round(D/2+.04,2),note='only where it stands on the floor'))
    q,fx=make(name+'_low',1,30 if D>.4 else 18,.0022);done(q,fx)
    if k.get('shards'):
        q,_=make(name+'_broken',0,0,0,True);sh=Piece('reliquaries',name+'_shards');prof=arcprof(k['prof']) if 'prof' in k else dome(r,fl-.004,wall,top,neck=nk,n=12);S=shatter(q,sh,prof,40 if D>.55 else 30,k['shards'],k.get('seed',1)+11,k.get('stump',.26),k.get('t',.006));L=None
        if lid:sh.lay('lid',model(lid[0],1),(0,0,0),k.get('lidyaw',0),lid[1]);sh.at[sh.name+'_lid']=[0,lid[2],0];S.append(dict(name=sh.name+'_lid',rest=[0,lid[2],0],size=[lid[1],round(lid[1]*model(lid[0],1)[5][1],3),lid[1]]))
        done(q,(),kind='broken',of=name);done(sh,(),kind='shards',of=name,shards=S,note='every shard is a node of its own, its origin in its own middle; rest = where it sits in the whole glass, so the whole jar can be swapped for _broken + _shards without a jump and the shards thrown from there')
P2=math.pi
J('jar_great','base_quatre',1.0,1.12,1.50,('lid_leaf',.30,1.485),('hand_claw',.88,.25,-.06,-.07),('lamp_cup',.19,.17,.19,0),neck=.10,t=.008,shards=17,seed=3,fh=.075)
# the great ones of the camera side: each keeps another hand
J('jar_great_grip','base_lion',1.22,1.12,1.60,('lid_spire',.36,1.575),('hand_grip',.98,.2,-.08,-.10),('lamp_cup',.24,.24,.23,0),neck=.13,t=.010,seed=61,fh=.09)
J('jar_great_press','base_lion',1.30,1.02,1.66,None,('hand_press',.96,.1,-.10,-.08),('lamp_cup',.25,.27,.24,0),neck=.03,knob=.105,t=.010,seed=63,fh=.09)
J('jar_great_nailed','base_quatre',.86,1.50,1.60,('lid_crown',.66,1.565),('hand_nailed',1.02,-.15,-.02,-.05),('lamp_cup',.18,.14,.20,0),neck=.27,t=.009,seed=67,fh=.08)
J('jar_great_pray','base_lion',.96,.98,1.34,('lid_spire',.33,1.315),('hand_pray',.86,.35,-.05,-.06),('lamp_bowl',.20,.18,.18,.6),neck=.12,ribs=20,rib=.020,t=.009,seed=71,fh=.08)
J('jar_great_spider','base_lion',1.26,.62,1.12,('lid_spire',.40,1.09),('hand_spider',.70,.15,-.02,-.10),('lamp_cup',.21,.22,.33,0),neck=.15,t=.010,seed=73,fh=.08)
J('jar_tall','base_octagon',.60,1.06,1.12,('lid_dome',.50,1.075),('hand_open',.62,.35,-.01,-.05),('lamp_cup',.125,.085,.125,0),neck=.20,t=.006,shards=13,seed=5,fh=.06)
J('jar_crown','base_octagon',.48,.66,.71,('lid_crown',.40,.685),('hand_talon',.38,-.1,-.042,.040),('lamp_ring',.12,.095,.085,.4),neck=.165,shards=11,seed=7,fh=.055)
J('jar_bell','base_bead',.60,.60,.80,None,('hand_reach',.50,.15,-.06,-.05),('lamp_cup',.12,.10,.11,0),neck=.012,knob=.062,shards=12,seed=9,fh=.055)
J('jar_chalice','base_chalice',.40,.46,.585,('lid_leaf',.17,.578),('hand_droop',.31,.2,-.02,-.03),('lamp_bowl',.105,.09,.075,.9),neck=.05,ribs=14,rib=.022,seed=13,fh=.045)
J('jar_onion','base_bead',.46,0,0,('lid_dome',.20,.475),('hand_broken',.27,-.3,-.055,.045),('lamp_cup',.085,.07,.085,0),prof=[(.150,.085),(.172,.11),(.205,.20),(.205,.30),(.165,.39),(.095,.445),(.078,.485)],ribs=18,rib=.028,seed=17,fh=.045)
J('jar_small','base_quatre',.27,.24,.315,('lid_leaf',.11,.308),('hand_talon',.170,.25,-.040,.030),('lamp_cup',.06,.042,.05,0),neck=.035,t=.004,shards=7,seed=19,fh=.035)
J('lantern_small','base_bead',.22,.155,.175,('lid_dome',.17,.165),None,('lamp_cup',.075,0,0,0),neck=.06,t=.004,seed=23,fh=.04)
J('lantern_tall','base_octagon',.25,.36,.385,('lid_crown',.20,.372),None,('lamp_bowl',.12,.035,0,0),neck=.075,t=.004,seed=29,fh=.05)
def cork(q,obj,y,r,n,h):                                                # waxed stopper, coloured from a bare spot of the hands' picture
    a,l=BROWN;pr=np.array([(r*1.22,-.010),(r*1.34,.012),(r*1.25,.030),(r*.92,.036),(r*.90,h),(r*.72,h+.006),(0,h+.008)]);pr[:,1]+=y;X,N,_,F=lathe_(pr,n,wob=.10);k=np.c_[np.arctan2(X[:,0],X[:,2])/TAU+.5,(X[:,1]-y+.02)/(h+.04)];q.p.add(obj,'hand',X,F,a+k*l,(1.0,.62,.45),20,N)
def brown():
    m=model('hand_open',0);P,U=m[0],m[2];k=(P[:,1]<.42)&(P[:,1]>.30);u=U[k];c=np.median(u,0);return c-.010,np.array([.02,.02])
BROWN=brown()
for nm,lv,n,e in (('bottle',0,36,.0005),('bottle_low',1,14,.004)):     # a plain bottle; nobody knows how the hand got in. Its lamp stands in front
    q=Piece('reliquaries',nm);pr=arcprof([(0,.018),(.06,.012),(.112,.0),(.128,.02),(.130,.20),(.128,.31),(.095,.385),(.044,.415),(.036,.47),(.036,.505),(.046,.512),(.044,.528),(.034,.53)]);shell(q,nm+'_glass',simp(pr,e),n,.005,seed=31,inner=not lv);q.lay('hand',model('hand_claw',1+lv),(.0,.014,-.005),.3,.335);cork(q,nm+'_hand',.522,.036,n,.05)
    q.lay('metal',model('lamp_bowl',1+lv),(.115,0,.165),.8,.115);w=np.array(WICK['lamp_bowl'])*.115;done(q,[(euler(0,.8,0)@w+[.115,0,.165],.05)],'bottle_low' if not lv else None,**(dict(kind='reliquary',base=.2,blocks=dict(radius=.24,note='only where it stands on the floor')) if not lv else {}))
for nm,m,s,fh in (('lamp_cup','lamp_cup',.17,.06),('lamp_bowl','lamp_bowl',.19,.06),('lamp_ring','lamp_ring',.20,.06)):
    for lv,sf in ((0,''),(1,'_low')):q=Piece('reliquaries',nm+sf);q.lay('metal',model(m,1+lv),(0,0,0),0,s);done(q,[(np.array(WICK[m])*s,fh)],nm+'_low' if not lv else None,**(dict(kind='lamp') if not lv else {}))
# the thing it came out of
q=Piece('reliquaries','reliquary_shattered');q.lay('metal',model('centre2',0));sh=Piece('reliquaries','reliquary_shattered_shards');pr=dome(.90,.45,1.75,2.6,neck=.10,n=16);S=shatter(q,sh,pr,56,40,43,.34,.026,.30,.42);TEETH=q
done(q,(),'reliquary_shattered_low',kind='centre',blocks=dict(radius=1.32,height=2.27),note='stands in the middle of the disc (anchors fight.centre_piece)')
q=Piece('reliquaries','reliquary_shattered_low');q.lay('metal',model('centre2',1));q.p.d[(q.name+'_glass','glass')]=list(TEETH.p.d[(TEETH.name+'_glass','glass')]);done(q)
rng=np.random.default_rng(77);at=sh.at                                    # its glass lies on the floor: every shard laid flat where it fell, by the numbers below. rest: where it sat
fin=[]
def flat(sh,nm,rng):                                # turns a shard so that it lies on its back on the floor; returns its lowest point
    l=sh.p.d[(nm,'glass')];P=np.concatenate([x[0] for x in l]).astype(float);n=np.linalg.svd(P-P.mean(0),full_matrices=False)[2][2];mid=P[np.argmin(((P-P.mean(0))**2).sum(1))];n=n if n@(mid-(P.min(0)+P.max(0))/2)<0 else -n;v=np.cross(n,[0,1.,0]);c=n[1];k=np.array([[0,-v[2],v[1]],[v[2],0,-v[0]],[-v[1],v[0],0]]);R_=np.eye(3)+k+k@k/(1+c) if c>-.999 else np.diag([1,-1.,-1]);R_=euler(0,rng.uniform(0,TAU),0)@R_
    for i,x in enumerate(l):l[i]=((x[0]@R_.T).astype(np.float32),*x[1:5],(x[5]@R_.T).astype(np.float32))
    return min(float(l_[0][:,1].min()) for l_ in l)
LAID=[];S=sorted(S,key=lambda s:-max(s['size']))
for s in S[14:]:sh.p.d.pop((s['name'],'glass'),None);at.pop(s['name'],None)      # the fight needs a quiet floor: only the biggest pieces are left, close to the ring; the rest went with the boots of a hundred years
for i,s in enumerate(S[:14]):
    lo=flat(sh,s['name'],rng);R0=max(s['size'])*.42;best=None;inn=i%3==1          # a few fell back into the dish; the others lie where there is room, the big ones close by
    for _ in range(90):
        a=rng.uniform(0,TAU);r=rng.uniform(.15,.55) if inn else 1.34+R0*1.05+abs(rng.normal(0,.18+.02*i));p=np.array([r*math.sin(a),r*math.cos(a)]);c=sum(max(0,(R0+q)*.92-np.hypot(*(p-w))) for w,q in LAID)+max(0,r-2.5)*2
        if best is None or c<best[0]:best=(c,p)
        if c==0:break
    p=best[1];LAID.append((p,R0))
    if not inn:                 # its long side points outward
        l=sh.p.d[(s['name'],'glass')];X=np.concatenate([x[0] for x in l])[:,[0,2]].astype(float);v=np.linalg.svd(X-X.mean(0),full_matrices=False)[2][0];w=math.atan2(p[0],p[1])-math.atan2(v[0],v[1])+rng.normal(0,.30);R_=euler(0,w,0)
        for j,x in enumerate(l):l[j]=((x[0]@R_.T).astype(np.float32),*x[1:5],(x[5]@R_.T).astype(np.float32))
    at[s['name']]=[round(float(p[0]),4),round((.52 if inn else 0)-lo+.004,4),round(float(p[1]),4)];fin.append(dict(name=s['name'],size=s['size'],lies=at[s['name']]))
def splinters(q,obj,n,rmin,rmax,rng,s0=.02,s1=.09):         # small bits of glass
    for _ in range(n):
        k=rng.integers(3,6);s=rng.uniform(s0,s1);a=np.sort(rng.uniform(0,TAU,k));p=np.c_[np.cos(a)*s,np.sin(a)*s*rng.uniform(.35,1)];p=p@np.array([[math.cos(s*99),-math.sin(s*99)],[math.sin(s*99),math.cos(s*99)]]);b=rng.uniform(0,TAU);r=rmin+(rmax-rmin)*rng.random()**1.4;c=np.array([r*math.sin(b),.003,r*math.cos(b)]);t=.006;up=np.array([rng.normal(0,.10),1,rng.normal(0,.10)]);up/=np.linalg.norm(up)
        T=np.c_[p[:,0],-(p@up[[0,2]])/up[1],p[:,1]];T[:,1]-=T[:,1].min();X=np.r_[T+[0,t,0],T]+c;f=[(0,i+1,i) for i in range(1,k-1)];x=X[:k];x=x.mean(0)+(x-x.mean(0))
        F=[*f];N=np.tile(up,(k,1));addglass(q,obj,x,N,p*3,np.array(F) if np.cross(x[F[0][1]]-x[0],x[F[0][2]]-x[0])[1]>0 else np.array(F)[:,::-1],-.3,.3,5)
        i=np.arange(k);j=(i+1)%k;E=np.r_[X[i],X[j],X[k+j],X[k+i]];ef=np.r_[np.c_[i,i+k,i+2*k],np.c_[i,i+2*k,i+3*k]];en=np.cross(E[ef[:k,1]]-E[ef[:k,0]],E[ef[:k,2]]-E[ef[:k,0]]);o=((E[:k]+E[k:2*k])/2-X.mean(0));sg=np.sign((en*o).sum());nn=en*sg/np.maximum(np.linalg.norm(en,axis=1,keepdims=True),1e-12);addglass(q,obj,E,np.tile(nn,(4,1)),E[:,[0,2]]*3,ef if sg>0 else ef[:,::-1],-.3,.3,5)
splinters(sh,sh.name+'_crumbs',46,1.25,2.7,rng,.014,.05);done(sh,(),kind='shards',of='reliquary_shattered',shards=fin,note='lies on the floor round the reliquary, laid flat by hand; every shard is a node of its own. On the floor nothing is taller than 0.4 m and nothing blocks; a few fell back into the dish')
q=Piece('reliquaries','glass_litter');splinters(q,'glass_litter_glass',40,0,.85,np.random.default_rng(5),.012,.06);done(q,(),kind='shards',note='crumbs for the foot of any broken jar')
# ---- stone ----------------------------------------------------------------------------------------------
ST=(.335,.317,.288)
def stone(name,mk,**k):
    q=Piece('stone',name);mk(q,0);q2=None
    done(q,(),k.pop('low',None),**k)
for nm,m,s in (('pedestal_tall','ped_tall',1.22),('pedestal_octagon','ped_octagon',1.05),('pedestal_block','ped_shrine',np.array((1.18,1.05,1.02))),('pedestal_hero','ped_hero',np.array((1.24,1.02,1.20)))):
    sz=np.array(model(m,0)[5])*s
    for lv,sf in ((0,''),(1,'_low')):q=Piece('stone',nm+sf);q.lay('stone',model(m,lv),(0,0,0),0,s,ST);done(q,(),nm+'_low' if not lv else None,**(dict(kind='pedestal',top=round(float(np.ravel(s)[len(np.ravel(s))//2])*.998,3),blocks=dict(radius=round(float(max(sz[0],sz[2]))/2,2))) if not lv else {}))
def blk(q,part,size,at,rot=I3,rng=None,n=9,brk=.35):v,F,t=block(rng,size,n,brk,.022,.006);loose(q.p,q.name+'_'+part,rng,v,F,t,at,rot,B.STONE)
rg=np.random.default_rng(9)
for nm,sz in (('riser_low',(.80,.20,.56)),('riser_mid',(.62,.38,.54)),('riser_high',(.56,.62,.52))):
    q=Piece('stone',nm);blk(q,'stone',(sz[0],.075,sz[2]),(0,sz[1]-.0375,0),rng=rg,brk=.06);blk(q,'stone',(sz[0]-.09,sz[1]-.06,sz[2]-.08),(0,(sz[1]-.06)/2,0),rng=rg,brk=.06);done(q,(),kind='riser',top=sz[1]-.002,note='a stone foot that lifts a jar above its neighbours')
q=Piece('stone','shelf_wall');blk(q,'stone',(1.30,.085,.46),(0,-.0425,.23),rng=rg,n=12,brk=0)
for x in (-.42,.42):blk(q,'stone',(.15,.20,.30),(x,-.185,.15),rng=rg,brk=.05);blk(q,'stone',(.13,.16,.16),(x,-.35,.08),rng=rg,brk=.05)
done(q,(),kind='shelf',top=0,note='origin at the back edge of its top; hangs on a wall')
q=Piece('stone','shelf_fallen');blk(q,'stone',(1.02,.085,.46),(-.12,.05,0),euler(0,.1,.05),rng=rg,n=11,brk=0);blk(q,'stone',(.38,.085,.44),(.62,.07,.12),euler(.1,.7,-.12),rng=rg,brk=0);done(q,(),kind='shelf')
for i in range(3):
    q=Piece('stone',f'block_{"abc"[i]}');s=(.46,.34,.62)[i];blk(q,'stone',(s,s*.62,s*.8),(0,s*.29,0),euler(.05,0,.04),rng=rg,brk=.9);done(q,(),kind='rubble',blocks=dict(radius=round(s*.6,2)))
# ---- loose bones ---------------------------------------------------------------------------------------------
BT=(1.0,.96,.87)
for m in ('skull_a','skull_b','skull_c','femur','tibia','humerus'):
    for lv,sf in ((0,''),(1,'_low')):
        q=Piece('bones',m+sf);P=model(m,lv)
        if m[0]=='s':q.lay('bone',P,(0,0,0),0,1.2,BT)
        else:r=.036*1.12;q.lay('bone',P,(P[5][1]*.56,r,0),0,1.12,BT,euler(0,0,P2/2))
        done(q,(),m+'_low' if not sf else None,**(dict(kind='bone',note='lies on the floor') if m[0]!='s' and not sf else dict(kind='bone') if not sf else {}))
def heap(name,n,rad_,h,sk,seed):
    heap_(name,n,rad_,h,sk,seed,1);heap_(name+'_low',n,rad_,h,sk,seed,2)
def heap_(name,n,rad_,h,sk,seed,lv):
    rg=np.random.default_rng(seed);q=Piece('bones',name);LB=['femur','tibia','humerus'];SK=['skull_a','skull_b','skull_c']
    for i in range(n):
        a=rg.uniform(0,TAU);r=rad_*math.sqrt(rg.random())*(.5+.5*rg.random());y=h*max(0,1-(r/rad_)**1.3)*rg.uniform(.55,1);c=np.array([r*math.sin(a),y,r*math.cos(a)]);t=np.array(BT)*(1+rg.normal(0,.10))
        if rg.random()<sk:q.lay('bone',model(SK[rg.integers(3)]+('_lo' if lv==2 else ''),lv),c,0,1.2*rg.uniform(.92,1.06),t,euler(rg.normal(-.15,.4),rg.uniform(0,TAU),rg.normal(0,.45)))
        else:m=model(LB[rg.integers(3)],lv);R_=euler(0,rg.uniform(0,TAU),0)@euler(0,0,P2/2+rg.normal(0,.16));q.lay('bone',m,c+[0,.042,0]-R_@np.array([0,m[5][1]*.56,0]),0,1.12,t,R_@euler(0,rg.uniform(0,TAU),0))
    done(q,(),name+'_low' if lv==1 else None,kind='bones',blocks=dict(radius=round(rad_*.7,2)) if h>.25 else None)
heap('heap_skulls',16,.42,.34,.85,3);heap('heap_bones',26,.62,.22,.22,4);heap('heap_wide',44,1.05,.30,.35,5)
for lv,sf in ((0,''),(1,'_low')):
    q=Piece('bones','skulls_three'+sf);[q.lay('bone',model(m,lv),p,0,1.2,BT,euler(a,b,c)) for m,p,a,b,c in (('skull_b',(-.13,0,.02),-.05,.3,.05),('skull_a',(.10,0,-.02),-.08,-.35,-.04),('skull_c',(-.01,.125,-.03),-.12,.05,.08))];done(q,(),'skulls_three_low' if not lv else None,kind='bone')
# ---- cobwebs: cards with a sag, painted by 41_webs.py ------------------------------------------------------------------
def web(name,cell,P,nu=9,nv=7,note=''):
    q=Piece('webs',name);u,v=np.meshgrid(np.linspace(0,1,nu),np.linspace(0,1,nv),indexing='ij');X=P(u.ravel(),v.ravel());I=np.arange(nu*nv).reshape(nu,nv);F=np.r_[np.c_[I[:-1,:-1].ravel(),I[1:,:-1].ravel(),I[1:,1:].ravel()],np.c_[I[:-1,:-1].ravel(),I[1:,1:].ravel(),I[:-1,1:].ravel()]];t=X[F];n=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]);N=np.zeros_like(X);[np.add.at(N,F[:,i],n) for i in range(3)];N/=np.linalg.norm(N,axis=1,keepdims=True)
    x0,y0,w,h=cell;q.p.add(name+'_web','web',X,F,np.c_[x0+u.ravel()*w,y0+(1-v.ravel())*h],(1,1,1),30,N);done(q,(),kind='web',note=note)
web('web_corner',(0,0,.5,.5),lambda u,v:np.c_[u*1.0,v*1.0-1.0,.10*np.sin(P2*u)*np.sin(P2*v)],note='hangs in a corner: the corner is its origin (top left), it runs to +X and down')
web('web_veil',(.5,0,.5,.5),lambda u,v:np.c_[(u-.5)*1.5,(v-1)*1.0,.16*np.sin(P2*u)*(1-v)],note='a torn sheet that hangs from its upper edge, origin in the middle of that edge')
web('web_strands',(0,.5,.5,.5),lambda u,v:np.c_[(u-.5)*2.2,(v-1)*.9-.28*np.sin(P2*u),.05*np.sin(P2*2*u)],note='threads slung between two points 2.2 m apart at its upper corners')
web('web_funnel',(.5,.5,.5,.5),lambda u,v:(lambda a,r:np.c_[np.sin(a)*r,-.05-.22*(1-r/.62)**2+0*u,np.cos(a)*r])((u-.5)*P2*.9,.05+.57*(1-v)),note='lies between a wall and a flat top, open to +Z')
# ---- dirt in the corners (rgb) and dust on what looks up (alpha), piece by piece ---------------------------------------------
from embreex import rtcore_scene as rs
from embreex.mesh_construction import TriangleMesh
def aged(q,G):
    V=[];F=[];o=0
    for (n,m),d in G.items():
        if m in('glass','web') or n in q.at:continue
        V.append(d['P']);F.append(d['F']+o);o+=len(d['P'])
    if not V:return
    g=np.array([[-9,-.002,-9],[9,-.002,-9],[9,-.002,9],[-9,-.002,9]],np.float32);V.append(g);F.append(np.array([[0,2,1],[0,3,2]])+o);sc=rs.EmbreeScene();TriangleMesh(sc,np.concatenate(V).astype(np.float32),np.concatenate(F).astype(np.int32));rg=np.random.default_rng(1);L=min(.6,float(np.ptp(np.concatenate(V[:-1]),0).max())*.35)
    for (n,m),d in G.items():
        if m in('glass','web') or n in q.at:continue
        P,N=d['P'].astype(float),d['N'].astype(float);a=np.where(np.abs(N[:,:1])>.8,[[0,1.,0]],[[1.,0,0]]);T=np.cross(N,a);T/=np.maximum(np.linalg.norm(T,axis=1,keepdims=True),1e-9);Bn=np.cross(N,T);r=np.zeros(len(P));ph=rg.random(len(P))
        for i in range(16):
            u=(i+.5)/16;w,c=math.sqrt(u),math.sqrt(1-u);p=(ph+i*.618034)*TAU;D=(T*(np.cos(p)*w)[:,None]+Bn*(np.sin(p)*w)[:,None]+N*c).astype(np.float32);r+=np.clip(sc.run((P+N*.0015).astype(np.float32),D,query='DISTANCE',dists=np.full(len(P),L,np.float32))/L,0,1)
        A=r/16;k=(.30+.70*np.clip(1.2*A-.06,0,1)**1.1)[:,None];du=sm(.4,.95,N[:,1])*np.clip(.6+.6*fbm(P*[7,3,7],3,3)+.3*(1-A),0,1)*(.25 if m=='hand' or q.name.startswith('reliquary_shattered') else 1);C=d['C']*k;C=C+(np.array([.86,.78,.62] if m=='bone' else [.45,.42,.37])*(.4+.6*A[:,None])-C)*du[:,None]*(.30 if m!='metal' else .12);d['C']=np.c_[np.clip(C,.01,1),du].astype(np.float32)
# ---- out ------------------------------------------------------------------------------------------------------------------
only=sys.argv[1:]
for f,L in FILES.items():
    if only and f not in only:continue
    J_=[];buf=bytearray()
    for q in L:
        G=q.p.get();aged(q,G)
        for (o,m),d in G.items():
            C=np.concatenate([x[3] if x[3].shape[1]==4 else np.c_[x[3],np.ones(len(x[3]))] for x in [(None,None,None,np.asarray(y[3]))for y in q.p.d[(o,m)]]]) if m=='glass' else d['C'];C=C if C.shape[1]==4 else np.c_[C,np.zeros(len(C))]
            J_.append(dict(piece=q.name,object=o,material=m,at=len(buf),nv=len(d['P']),nf=len(d['F']),pos=q.at.get(o)));buf+=d['P'].astype(np.float32).tobytes()+d['N'].astype(np.float32).tobytes()+d['UV'].astype(np.float32).tobytes()+C.astype(np.float32).tobytes()+d['F'].astype(np.uint32).tobytes()
    open(f'{W}/props/{f}.bin','wb').write(buf);json.dump(J_,open(f'{W}/props/{f}.json','w'));print(f,len(L),'pieces',sum(j['nf'] for j in J_),'triangles')
PROPS={k:{a:b for a,b in v.items() if b is not None} for k,v in PROPS.items()};json.dump(PROPS,open(W+'/props/props.json','w'),indent=1)
