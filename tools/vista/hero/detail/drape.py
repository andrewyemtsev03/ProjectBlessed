# The cloth of his upper body, cut by hand as flat pieces and hung on him: Blender's cloth (bpy, no window) lets it fall over a tailor's dummy of his shape, so that every fold is one real cloth would make.
#   python drape.py <folder for the pieces> hood | mantle | over | cowl | cape | dummy        cowl needs hood and mantle, over needs mantle
# Everything is in metres in the bind pose of hero-old.glb: Y up, he faces +Z, his left is +X. A piece is saved as <name>.npz: P points, F triangles, G [rows, columns], uv in metres along the cloth, cr the place in the cape's sheet (cape only).
import sys,os,time,numpy as np,bpy;T0=time.time()
OUT=sys.argv[1];os.makedirs(OUT,exist_ok=True);rng=np.random.default_rng(7)
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((np.asarray(x,float)-a)/(b-a),0,1));mix=lambda a,b,t:a+(b-a)*t
def curve(K,t):# a smooth line through points, by the length between them
    K=np.asarray(K,float);from scipy.interpolate import PchipInterpolator as C;d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(K,axis=0),axis=1))];return C(d/d[-1],K)(t)
def rough(x,seed,f):# soft noise in one dimension, about -1..1
    r=np.random.default_rng(seed).normal(size=4096);x=np.asarray(x,float)*f+1000;i=np.floor(x).astype(int)%4096;t=x-np.floor(x);t=t*t*(3-2*t);return (r[i]*(1-t)+r[(i+1)%4096]*t)*.8
# ---- the dummy: what the cloth lies on
def dummy(grow=0,arms=1,field=False,pad=0):
    from skimage.measure import marching_cubes
    h=.013;x=np.arange(-.42,.42,h);y=np.arange(.75,1.9,h);z=np.arange(-.24,.26,h);X,Y,Z=np.meshgrid(x,y,z,indexing='ij');Q=np.stack([X,Y,Z],-1)
    def cap(a,b,ra,rb,s=(1,1,1)):
        s=np.array(s);a=np.array(a)*s;b=np.array(b)*s;p=Q*s-a;d=b-a;t=np.clip((p@d)/(d@d),0,1);return np.linalg.norm(p-t[...,None]*d,axis=-1)-(ra+(rb-ra)*t)
    def egg(c,r):r=np.array(r);p=(Q-np.array(c))/r;return (np.linalg.norm(p,axis=-1)-1)*r.min()
    L=[cap((0,1.02,.035),(0,1.38,.028),.140,.150,(1,1,1.32)),cap((-.165,1.435,.026),(.165,1.440,.026),.066,.066),cap((0,1.40,.028),(0,1.60,.026),.070,.064),cap((0,1.525,.02),(-.15,1.455,.024),.042,.044),cap((0,1.525,.02),(.15,1.455,.024),.042,.044),egg((0,1.655,.012),(.080,.122,.104)),cap((0,1.70,.03),(0,1.712,.078),.056,.042)]
    if pad:L+=[cap((0,1.715,-.040),(0,1.50,-.052),.074,.074,(.86,1,1)),cap((0,1.775,.03),(0,1.772,-.055),.030,.026)]# what the hood falls over at the back, so that it does not cave in below the crown
    if arms:L+=[cap((-.19,1.440,.030),(-.318,1.222,.025),.064,.050),cap((.19,1.452,.029),(.303,1.226,.027),.064,.050)]
    d=L[0]
    for e in L[1:]:
        k=.035;w=np.clip(.5+.5*(e-d)/k,0,1);d=e*(1-w)+d*w-k*w*(1-w)
    if field:return d,(x[0],y[0],z[0]),h
    V,F,_,_=marching_cubes(d,grow,spacing=(h,h,h));return V+[x[0],y[0],z[0]],F
def outside(P,gap):# nothing may begin inside him
    from scipy.ndimage import map_coordinates as M;d,o,h=dummy(field=True);G=np.gradient(d,h);S=P.shape;P=P.reshape(-1,3).copy()
    for _ in range(6):
        q=((P-o)/h).T;v=M(d,q,order=1,mode='nearest');g=np.stack([M(a,q,order=1,mode='nearest') for a in G],1);g/=np.linalg.norm(g,axis=1)[:,None]+1e-6;P+=g*np.maximum(gap-v,0)[:,None]
    return P.reshape(S)
# ---- Blender
B=lambda P:np.stack([P[:,0],-P[:,2],P[:,1]],1);U=lambda P:np.stack([P[:,0],P[:,2],-P[:,1]],1)
def thing(n,P,F):
    m=bpy.data.meshes.new(n);m.from_pydata(B(np.asarray(P)).tolist(),[],np.asarray(F).tolist());m.update();o=bpy.data.objects.new(n,m);bpy.context.scene.collection.objects.link(o);return o
def fall(P,F,pin,over,frames=60,**o):
    bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;sc.frame_start=1;sc.frame_end=frames+2;sc.gravity=(0,0,o.get('gravity',-9.81))
    for i,(p,f) in enumerate(over):
        b=thing('over%d'%i,p,f);b.modifiers.new('c','COLLISION');b.collision.thickness_outer=o.get('gap',.004);b.collision.thickness_inner=.02;b.collision.cloth_friction=o.get('friction',12);b.collision.damping=.6
    c=thing('cloth',P,F);g=c.vertex_groups.new(name='pin')
    for i in np.flatnonzero(pin>0):g.add([int(i)],float(pin[i]),'REPLACE')
    if o.get('stiff') is not None:# hems do not bend like the rest
        h=c.vertex_groups.new(name='stiff');[h.add([int(i)],float(v),'REPLACE') for i,v in enumerate(o['stiff']) if v>0]
    q=c.modifiers.new('Cloth','CLOTH');s=q.settings;s.quality=o.get('quality',5);s.mass=o.get('mass',.0004*1000*.001*0+.25);s.air_damping=o.get('air',1.5);s.tension_stiffness=s.compression_stiffness=o.get('tension',18);s.shear_stiffness=o.get('shear',6);s.bending_stiffness=o.get('bend',.6);s.tension_damping=s.compression_damping=6;s.shear_damping=4;s.bending_damping=.6;s.vertex_group_mass='pin';s.pin_stiffness=1
    s.shrink_min=o.get('shrink',0)
    if o.get('air_in'):s.use_pressure=True;s.uniform_pressure_force=o['air_in']# stiff leather does not fall flat on the calf
    if o.get('rest') is not None:# cut larger one way than the other: the shape it would have lying flat
        c.shape_key_add(name='as hung');z=c.shape_key_add(name='as cut');z.value=0;z.data.foreach_set('co',B(np.asarray(o['rest'],float)).astype(np.float32).ravel());s.rest_shape_key=z
    if o.get('stiff') is not None:s.vertex_group_bending='stiff';s.bending_stiffness_max=o.get('bend',.6)*o.get('hem',12)
    k=q.collision_settings;k.distance_min=o.get('gap',.004);k.collision_quality=o.get('cq',2);k.use_self_collision=o.get('self',True);k.self_distance_min=o.get('selfgap',.0045);k.self_friction=6;q.point_cache.frame_end=frames+2
    dg=None
    for f in range(1,frames+2):
        sc.frame_set(f)
        if f%10==0:print(o.get('name',''),'frame',f,round(time.time()-T0),'s',flush=True)
    dg=bpy.context.evaluated_depsgraph_get();e=c.evaluated_get(dg);m=e.to_mesh();a=np.empty(len(m.vertices)*3,np.float32);m.vertices.foreach_get('co',a);return U(a.reshape(-1,3))
def net(r,c,ring=False):# triangles of r rows and c columns, ring: the last column meets the first. The diagonals change sides, as warp and weft have no favourite
    i=np.arange(r*c).reshape(r,c);j=np.concatenate([i,i[:,:1]],1) if ring else i;a,b,d,e=j[:-1,:-1],j[:-1,1:],j[1:,:-1],j[1:,1:];k=(np.add.outer(np.arange(a.shape[0]),np.arange(a.shape[1]))%2==0)
    return np.concatenate([np.stack([a[k],d[k],e[k]],1),np.stack([a[k],e[k],b[k]],1),np.stack([a[~k],d[~k],b[~k]],1),np.stack([b[~k],d[~k],e[~k]],1)])
def along(P):# how far along the cloth every point lies, in metres: rows, columns, 3
    v=np.concatenate([np.zeros((1,P.shape[1])),np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=2),0)]);u=np.concatenate([np.zeros((P.shape[0],1)),np.cumsum(np.linalg.norm(np.diff(P,axis=1),axis=2),1)],1);return np.stack([u,v],-1)
def soften(P,F,n=2,k=.45):
    from scipy.sparse import coo_matrix;N=len(P);e=np.concatenate([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]);e=np.concatenate([e,e[:,::-1]]);A=coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),(N,N)).tocsr();A.data[:]=1;d=np.asarray(A.sum(1)).ravel()[:,None]
    for _ in range(n):P=P+k*(A@P/d-P);P=P-.47*(A@P/d-P)
    return P
save=lambda n,P,F,G,uv,**k:(np.savez(f'{OUT}/{n}.npz',P=P.astype(np.float32),F=F,G=np.array(G),uv=uv.reshape(-1,2).astype(np.float32),**k),print(n,len(P),'points',len(F),'triangles'))
load=lambda n:(lambda d:(d['P'],d['F']))(np.load(f'{OUT}/{n}.npz'))
# ---- the hood: laid in bows from the neck over the crown to the neck, row by row from the opening to the nape
def hood():
    R,C=50,108;v=np.linspace(0,1,R)
    ridge=curve([(0,1.790,.152),(.002,1.822,.080),(.004,1.828,-.010),(.006,1.808,-.090),(.004,1.752,-.142),(0,1.675,-.152),(0,1.590,-.146),(0,1.520,-.142),(0,1.458,-.146)],v)# over the crown, a soft point behind it, down to the nape
    foot=curve([(.052,1.448,.118),(.094,1.452,.092),(.114,1.455,.045),(.112,1.456,-.020),(.085,1.458,-.075),(.066,1.459,-.112),(.050,1.458,-.128)],v)
    wide=np.interp(v,[0,.15,.45,.7,.88,1],[.070,.085,.098,.095,.060,.024]);up=np.interp(v,[0,.3,.6,.85,1],[.120,.140,.12,.055,0]);out=np.interp(v,[0,.3,.6,.85,1],[.078,.072,.072,.050,.0])
    t=np.linspace(-1,1,C);P=np.zeros((R,C,3))
    for i in range(R):
        for s in(-1,1):
            k=(t*s>=0);a=1-np.abs(t[k]);b0=foot[i]*[s,1,1];b3=ridge[i];b1=b0+np.array([s*out[i],up[i],.004]);b2=b3+np.array([s*wide[i],-.012*(1-v[i]),0]);a=a[:,None];P[i,k]=b0*(1-a)**3+3*b1*a*(1-a)**2+3*b2*a*a*(1-a)+b3*a**3
    rim=curve([(-.052,1.448,.118),(-.098,1.515,.104),(-.121,1.585,.096),(-.116,1.655,.104),(-.090,1.722,.126),(-.047,1.776,.147),(.002,1.800,.158),(.050,1.772,.145),(.092,1.718,.123),(.117,1.650,.102),(.121,1.580,.096),(.097,1.512,.106),(.052,1.448,.118)],(t+1)/2)# the opening as it was drawn: it leans out over the brow, falls back at the cheeks and is not quite even
    rim+=np.stack([.0025*np.sin(t*21+1),0*t,.004*np.sin(t*15+.5)+.003*np.sin(t*33)],1);fade=(1-ss(0,.34,v))[:,None,None];P=P+(rim-P[0])[None]*fade
    P=outside(P,.010);pin=np.zeros((R,C));pin[0]=1;pin[1]=.7;pin[:,:2]=1;pin[:,-2:]=1;pin[-3:]=1
    stiff=np.zeros((R,C));stiff[:4]=1;stiff[:,C//2-1:C//2+1]=.35
    F=net(R,C);uv=along(P);Q=fall(P.reshape(-1,3),F,pin.ravel(),[dummy(pad=1)],40,shrink=-.05,bend=8,stiff=stiff.ravel(),hem=6,name='hood');save('hood',soften(Q,F),F,(R,C),uv)
# ---- what lies round his shoulders: a round cut with a hole for the neck, long over his right arm, drawn to the boss on his left breast, a tail down his back
TH=np.radians([-180,-150,-125,-95,-60,-30,0,25,42,65,95,125,150,180])
def ringed(name,R,C,length,seed,neck,slope,over,frames,boss=None,tear=.030,**o):
    from scipy.interpolate import CubicSpline;th=np.linspace(-np.pi,np.pi,C,endpoint=False);L=CubicSpline(TH,np.r_[length[:-1],length[0]],bc_type='periodic')(th);x=th/(2*np.pi)
    per=lambda f,k:rough(x*f,k,1)*(1-ss(.94,1,x+.5))+rough((x-1)*f,k,1)*ss(.94,1,x+.5)# closed all round
    rag=per(17,seed)*tear*.55+per(47,seed+1)*tear*.45+per(110,seed+2)*tear*.22-tear*1.5*np.clip(per(26,seed+3)-.55,0,1);L=L+rag*np.clip(L/.2,.4,1.3)
    s=np.linspace(0,1,R)[:,None]*L[None];d=np.stack([np.sin(th),0*th,np.cos(th)],-1);N=np.array(neck[0])+d*[neck[1],0,neck[2]]
    a=slope(th)if callable(slope)else slope;w=.010*np.sin(th*13+2.2*np.sin(th*2+seed))+.006*np.sin(th*29+seed);P=N[None]+d[None]*(s*np.cos(a))[...,None]*[1.05,1,.92]+np.array([0,1,0])*(-s*np.sin(a)+w*ss(.02,.12,s))[...,None]
    P=outside(P,.012 if len(over)<2 else .030);pin=np.zeros((R,C));pin[:2]=1
    if boss is not None:# gathered under the boss
        t0,b=boss;e=np.exp(-((th-t0)/.16)**2)[None]*ss(.35,1,np.linspace(0,1,R))[:,None];tgt=np.array(b)+(P-P[-1:,np.argmin(abs(th-t0))][None])*.16;P=P*(1-e[...,None])+tgt*e[...,None];pin=np.maximum(pin,(e>.82)*1.)
    F=net(R,C,True);uv=np.stack([np.broadcast_to(th*.17,(R,C)),s],-1);stiff=np.zeros((R,C));stiff[-1]=.5
    Q=fall(P.reshape(-1,3),F,pin.ravel(),over,frames,name=name,**o);save(name,soften(Q,F),F,(R,C),uv)
def mantle():ringed('mantle',42,200,[.375,.33,.30,.315,.305,.285,.255,.185,.140,.13,.15,.20,.30,.375],3,((0,1.500,.012),.098,.098),np.radians(20),[dummy()],50,boss=(np.radians(41),(.098,1.395,.160)),shrink=.0,bend=4,friction=.8,gravity=-15)
def over():ringed('over',26,190,[.225,.21,.20,.215,.20,.17,.150,.115,.090,.09,.10,.13,.17,.225],11,((0,1.522,.012),.100,.100),np.radians(14),[dummy(),load('mantle')],36,boss=(np.radians(40),(.090,1.432,.158)),tear=.024,shrink=.0,bend=4,gap=.005,friction=1.5,gravity=-14)
# ---- the cowl: a long scarf wound two and a half times round his neck, every turn a little lower and wider than the one before, laid by hand; then its own weight settles it
def cowl():
    R,C=20,470;turns=2.45;a=np.linspace(0,turns*2*np.pi,C);th=a+np.radians(35);w=np.linspace(0,1,R)[:,None];n=a/(2*np.pi)
    prof=lambda k:np.stack([np.interp(w,[0,.18,.42,.66,.86,1],[-.020,.006,.026,.030,.022,.012]),np.interp(w,[0,.18,.42,.66,.86,1],[.022,.036,.022,-.006,-.030,-.046])])# out, up
    o,u=prof(0);wob=rough(n*7,3,1);o=o*(1+.25*rough(n*5,5,1))+.0075*np.sin(w*np.pi*4+2.2*rough(n*2.6,8,1)*2+n*3)*np.sin(w*np.pi);u=u*(1+.22*wob)+.004*np.sin(w*9+n*11)
    r0=.110+.0185*n+.004*rough(n*4,9,1);y=1.580-.036*n-.046*np.cos(th)*(1+.18*n)+.006*rough(n*3,12,1)-.010*np.cos(th*2);e=ss(0,.10,n)*(1-ss(turns-.10,turns,n));o=o*(.3+.7*e);u=u*(.35+.65*e)
    P=np.stack([(r0+o)*np.sin(th)*1.05,y+u,(r0+o)*np.cos(th)*1.03+.006],-1);hem=rough(n*30,21,1)*.006+rough(n*90,22,1)*.004;P[-3:,:,1]-=np.array([.2,.6,1])[:,None]*hem
    P=outside(P,.008);pin=np.zeros((R,C));pin[0]=.35;pin[:,:4]=1;pin[:,-4:]=1;F=net(R,C);uv=along(P);Q=fall(P.reshape(-1,3),F,pin.ravel(),[dummy(),load('over')],26,name='cowl',shrink=-.03,bend=3,friction=25,gap=.004,selfgap=.005,air=3);save('cowl',soften(Q,F),F,(R,C),uv)
# ---- the cape: the sheet his bones know (hero.json), cut half as wide again and gathered at the shoulders
def sheet(c,r):# the place of (c,r) on the sheet, a little above its upper edge as well
    import json;from scipy.ndimage import map_coordinates as M;S=np.array(json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../../game/vista/assets/hero/hero.json')))['cape']['rest']).reshape(13,13,3)
    G=np.concatenate([2*S[:1]-S[1:2],S,2*S[-1:]-S[-2:-1]]);q=np.stack([np.asarray(r)+1,np.asarray(c)]).reshape(2,-1);return np.stack([M(G[...,a],q,order=1,mode='nearest') for a in range(3)],-1).reshape(*np.shape(c),3)
# where the hem is torn: how far across, how long the rent is, how wide at the bottom (of the whole width)
RENTS=[(.055,1.5,.010),(.125,3.1,.013),(.185,1.2,.008),(.262,2.2,.012),(.335,3.6,.015),(.392,1.3,.008),(.47,2.6,.013),(.545,1.4,.009),(.612,3.4,.014),(.688,1.8,.010),(.757,2.9,.013),(.835,1.3,.009),(.905,2.7,.013),(.957,1.4,.008)]
def hung(name,R,C,c0,c1,r0,ends,seed,folds,deep,over,frames,lift=0,torn=0,**o):
    u=np.linspace(0,1,C);c=c0+(c1-c0)*u;e=ends(u)+rough(u*13,seed,1)*.55+rough(u*37,seed+1,1)*.40+rough(u*90,seed+2,1)*.20-1.5*np.clip(rough(u*21,seed+3,1)-.45,0,1);e=e-torn*sum(k*np.clip(1-np.abs(u-m)/w,0,1)**.8 for m,k,w in RENTS);t=np.linspace(0,1,R)[:,None];r=r0+(e[None]-r0)*t;c=np.broadcast_to(c,(R,C)).copy()
    k=2*np.pi*folds*(u+.045*np.sin(u*11+seed)+.022*np.sin(u*27+1.3*seed)+.020*np.sin(r*.45+u*9+seed)*ss(1,7,r));A=deep*(.35+.65*ss(0,5,r-r0))*(.55+.45*np.sin(u*17+seed*2.1)**2+.35*np.sin(u*7+seed));c=c+(.16*np.sin(2*k+.6)*ss(0,3,r-r0));wave=np.sin(k+.35*np.sin(r*.8+u*7))*(.75+.25*np.sin(u*31+seed))
    P=sheet(np.clip(c,0,12),r);q=1e-2;n=np.cross(sheet(np.clip(c+q,0,12),r)-sheet(np.clip(c-q,0,12),r),sheet(np.clip(c,0,12),r+q)-sheet(np.clip(c,0,12),r-q));n/=np.linalg.norm(n,axis=-1)[...,None]+1e-9;n*=np.sign((n*[0,0,-1]).sum(-1).mean());P=P+n*(wave*A+lift+A*.4)[...,None]
    P=outside(P,.010);pin=np.zeros((R,C));pin[r<=r0+.35]=1;F=net(R,C);uv=along(P);uv[...,0]=along(P*[1,0,1])[...,0];Q=fall(P.reshape(-1,3),F,pin.ravel(),over,frames,name=name,**o);save(name,soften(Q,F),F,(R,C),uv,cr=np.stack([c,r],-1).reshape(-1,2).astype(np.float32))
def cape():hung('cape',96,170,-.1,12.1,-.55,lambda u:11.0+.55*np.sin(u*np.pi*3+3.4)-.3*np.cos(u*np.pi*2)+.45*np.cos(u*np.pi*9+1),5,6.2,.062,[dummy(arms=0)],40,bend=4,self=False,torn=1.)
def tier():# a second, shorter cloth over the cape. It sinks into the folds under it, a little less deep than they are
    from scipy.ndimage import maximum_filter,gaussian_filter,map_coordinates as M;d=np.load(f'{OUT}/cape.npz');R0,C0=d['G'];X=d['P'].reshape(R0,C0,3).astype(float);cr=d['cr'].reshape(R0,C0,2);S=sheet(np.clip(cr[...,0],0,12),cr[...,1])
    from scipy.interpolate import griddata;g=np.stack(np.meshgrid(np.linspace(-.5,9,120),np.linspace(0,12,240),indexing='ij'),-1);q=1e-2;c,r=g[...,1],g[...,0];n=np.cross(sheet(np.clip(c+q,0,12),r)-sheet(np.clip(c-q,0,12),r),sheet(c,r+q)-sheet(c,r-q));n/=np.linalg.norm(n,axis=-1)[...,None]+1e-9;n=np.stack([gaussian_filter(n[...,a],(3,8)) for a in range(3)],-1);n*=np.sign((n*[0,0,-1]).sum(-1).mean())
    off=np.stack([griddata(cr.reshape(-1,2)[:,::-1],(X-S)[...,a].ravel(),g.reshape(-1,2),'nearest').reshape(g.shape[:2]) for a in range(3)],-1);out=(off*n).sum(-1);env=gaussian_filter(maximum_filter(out,(7,11)),(3,4))+.004;low=gaussian_filter(out,(3,2));out=np.maximum(env*.30+low*.70,out+.006)
    R,C=46,150;u=np.linspace(0,1,C);c=.35+11.3*u;e=5.0+1.5*np.sin(u*np.pi*2+2.4)+.9*np.cos(u*np.pi*5)+rough(u*13,23,1)*.6+rough(u*37,24,1)*.42+rough(u*90,25,1)*.2-1.6*np.clip(rough(u*21,26,1)-.4,0,1);t=np.linspace(0,1,R)[:,None];r=-.5+(e+.5)*t;c=np.broadcast_to(c,(R,C))
    at=np.stack([(r+.5)/9.5*119,c/12*239]).reshape(2,-1);h=M(gaussian_filter(out,(1,1.5)),at,order=1).reshape(R,C)+.017*(1+np.sin(2*np.pi*4.3*(u+.03*np.sin(u*13+1)+.018*np.sin(r*.6+u*8))))*(.5+.5*np.sin(u*9+2)**2)*ss(-.3,3.5,r)+.012*ss(2.5,6,r);N=np.stack([M(n[...,a],at,order=1).reshape(R,C) for a in range(3)],-1);P=sheet(c,r)+N*h[...,None];F=net(R,C);save('tier',soften(P.reshape(-1,3),F,3),F,(R,C),along(P),cr=np.stack([c,r],-1).reshape(-1,2).astype(np.float32))
if __name__=='__main__':
    for n in sys.argv[2:]:
        if n=='dummy':P,F=dummy();save('dummy',P,F,(0,0),np.zeros((len(P),2)))
        else:globals()[n]()
