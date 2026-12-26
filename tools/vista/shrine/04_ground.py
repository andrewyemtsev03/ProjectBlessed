# ground meshes and their unique (never tiling) textures, computed straight from the plan and the scanned soil/rock sets
import sys,os,numpy as np,concurrent.futures as cf
sys.path.insert(0,os.path.dirname(__file__));import importlib
from layout import *
G=importlib.import_module('03_grade');from PIL import Image
from scipy.ndimage import gaussian_filter,map_coordinates,zoom
W=sys.argv[1];rng=np.random.default_rng(7)
def noise(X,Z,size,seed,oct=4,gain=.5):
    out=0;a=1;t=0
    for k in range(oct):
        r=np.random.default_rng(seed*31+k);n=64;g=r.standard_normal((n,n)).astype(np.float32)
        out=out+a*map_coordinates(g,[Z/size%n,X/size%n],order=3,mode='grid-wrap');t+=a*a;a*=gain;size/=2
    return (out/np.sqrt(t)).astype(np.float32)
class Tile:
    def __init__(s,name,size,res,target,**k):
        d=f'{W}/dl/{name}/';s.size=size;s.res=res
        s.col=G.grade(G.lin(G.load(d+'diff.jpg',res)),target,**k)
        n=G.load(d+'nor_gl.jpg',res)*2-1;nz=np.maximum(n[...,2],.25);s.sx=-n[...,0]/nz;s.sy=-n[...,1]/nz;s.sx=s.sx-gaussian_filter(s.sx,res*.06,mode='wrap');s.sy=s.sy-gaussian_filter(s.sy,res*.06,mode='wrap')   # no overall tilt
        a=G.load(d+'arm.jpg',res);s.ao=a[...,0];s.ro=a[...,1]
        h=np.asarray(Image.open(d+'disp.png').convert('I').resize((res,res)),np.float32);h=(h-np.median(h))/(np.percentile(h,99)-np.percentile(h,1)+1e-6);s.h=h
    def at(s,X,Z,ang,ox,oz):
        c,q=np.cos(ang),np.sin(ang);u=(c*X+q*Z)/s.size+ox;v=(-q*X+c*Z)/s.size+oz          # v grows downward in the image
        co=[(v%1)*s.res,(u%1)*s.res]
        f=lambda a:map_coordinates(a,co,order=1,mode='grid-wrap')
        col=np.stack([f(s.col[...,i]) for i in range(3)],-1);sx,sy=f(s.sx),f(s.sy)         # height rises along image right / image up
        # image right = (c,q) in x,z ; image up = -(−q,c)
        hx=sx*c+sy*q;hz=sx*q-sy*c
        return dict(col=col,h=f(s.h),hx=hx,hz=hz,ao=f(s.ao),ro=f(s.ro))
def mix(a,b,w):
    return {k:a[k]*(1-(w[...,None] if a[k].ndim==3 else w))+b[k]*(w[...,None] if a[k].ndim==3 else w) for k in a}
def hmix(a,b,w,k=.25,amp=1.0):
    """height-aware blend: the higher material wins at the border"""
    d=(b['h']-a['h'])*amp*.5+(w*2-1);return mix(a,b,ss(-k,k,d))
def variants(T,X,Z,seed,size=1.7):
    a=T.at(X,Z,.35+seed,.13*seed,.41*seed);b=T.at(X,Z,2.2+seed*.7,.57,.29*seed+.3);return hmix(a,b,.5+.6*noise(X,Z,size,seed+50,3),.2)
def bake(name,x0,z0,L,RES,ground,mesh_step,T):
    xs=(np.arange(RES)+.5)/RES*L;X,Z=np.meshgrid((x0+xs).astype(np.float32),(z0+xs).astype(np.float32))
    strips=np.array_split(np.arange(RES),16)
    q=max(1,RES//1024);lo=(np.arange(RES//q)+.5)*q/RES*L;H,info=ground(*np.meshgrid((x0+lo).astype(np.float32),(z0+lo).astype(np.float32)))   # the plan is smooth: a quarter of the resolution is enough
    up=lambda a:a if q==1 else np.clip(zoom(a,q,order=1,grid_mode=True,mode='nearest'),a.min(),a.max());H=up(H);info={k:up(v) for k,v in info.items()}
    def part(rows):
        x,z=X[rows],Z[rows];i={k:v[rows] for k,v in info.items()}
        soil=variants(T['soil'],x,z,1);grav=variants(T['gravel'],x,z,2,1.1);dirt=variants(T['dirt'],x,z,3,2.1);rock=variants(T['rock'],x,z,4,2.4)
        m=hmix(dirt,soil,np.clip(.5+.45*noise(x,z,1.3,11),0,1),.35)
        m=hmix(m,grav,np.clip(i['gravel']+.33*noise(x,z,.7,12),0,1),.3)
        amp=.035*np.ones_like(x);amp=amp+.02*i['gravel']
        rk=np.clip(i['rock']+.38*noise(x,z,1.1,13),0,1);m=hmix(m,rock,rk,.12,.6);amp=amp*(1-rk)+.16*rk
        m['h']=m['h']*amp;dark=np.exp(.22*noise(x,z,2.6,14,3)-.35*i['wet']);m['col']=m['col']*dark[...,None]
        m['ao']=m['ao']*i['ao'];m['ro']=np.clip(.86+(m['ro']-np.median(T['soil'].ro))*.7-.12*i['wet'],.4,1);return m
    with cf.ThreadPoolExecutor(8) as ex: P=list(ex.map(part,strips))
    M={k:np.concatenate([p[k] for p in P]) for k in P[0]};del P
    px=L/RES
    Hm=H+gaussian_filter(M['h'],.018/px)+info['bump']                           # what the mesh carries
    macro=H+info['bump']
    gz,gx=np.gradient(macro,px);mz,mx=np.gradient(gaussian_filter(Hm,.02/px),px)
    fz,fx=np.gradient(gaussian_filter(M['h'],.004/px),px)
    keep=.65                                                                    # part of the relief slope from the height scan, the rest from the scanned normal map
    dx=gx+fx*keep+M['hx']*.8-mx;dz=gz+fz*keep+M['hz']*.8-mz
    k=1/np.sqrt(1+mx**2+mz**2);n=np.stack([-dx*k,dz*k,np.ones_like(dx)],-1);n/=np.linalg.norm(n,axis=-1,keepdims=True)   # v axis points to -Z
    G.save(G.srgb(M['col']),f'{W}/tex/{name}_col.png');G.save(n*.5+.5,f'{W}/tex/{name}_nor.png')
    o=np.stack([M['ao'],M['ro'],np.zeros_like(M['ao'])],-1);G.save(np.asarray(Image.fromarray((np.clip(o,0,1)*255).astype(np.uint8)).resize((RES//2,RES//2),Image.LANCZOS),np.float32)/255,f'{W}/tex/{name}_orm.png')
    n=int(L/mesh_step)+1;g=np.linspace(0,RES-1,n);c=np.stack(np.meshgrid(g,g,indexing='ij'));hs=map_coordinates(Hm,c,order=1)
    np.savez(f'{W}/tex/{name}.npz',h=hs.astype(np.float32),x0=x0,z0=z0,L=L,**{k:map_coordinates(info[k],c,order=1).astype(np.float32) for k in('keep','edge')});print(name,'h',hs.min(),hs.max())
def g_path(X,Z):
    H,s,u=path_ground(X,Z);e=polydist(PATH_OUT,X,Z)+.18*noise(X,Z,1.1,21)
    on=1-ss(1.2,2.0,np.abs(u)+.25*noise(X,Z,.9,22));on=on*(s>-.2)
    bump=.10*noise(X,Z,1.6,23,4)*(1-on*.9)+.05*noise(X,Z,.45,24,3)*(1-on*.75)
    drop=np.where(e<.5,-(.5-e)**2*.9,0);H=H+drop
    H=np.maximum(H,-12)
    gx,gz=np.gradient(H+bump,L0/X.shape[0]);sl=np.hypot(gx,gz)
    rock=np.clip(.05+.9*ss(.55,1.15,sl)+.55*ss(1.7,3.2,np.abs(u))-.25+.4*ss(.9,.1,e),0,1)*(1-on)
    grav=np.clip(.42-.28*on+.35*ss(.7,1.35,np.abs(u))*(np.abs(u)<2.2),0,1)
    ao=np.ones_like(H)
    # dirt and shadow around every tread: darker right below each riser
    f=np.interp(s,STEP_S,np.arange(len(STEP_S)));fr=(f%1);ao*=1-.35*on*np.exp(-fr*5)*(s>STEP_S[0])
    seat=polydist([br(2.5,-1.75),br(4.5,-1.75),br(4.5,1.75),br(2.5,1.75)],X,Z)      # room for the bridge
    H=np.where(seat>-.03,np.minimum(H,-.72),H);bump=np.where(seat>-.03,0,bump)
    return H.astype(np.float32),dict(rock=rock.astype(np.float32),gravel=grav.astype(np.float32),wet=(.35*on).astype(np.float32),ao=ao.astype(np.float32),bump=bump.astype(np.float32),keep=e.astype(np.float32),edge=e.astype(np.float32))
def g_shrine(X,Z):
    H,L,t,o=shrine_ground(X,Z);px=L1/X.shape[0]
    H=np.where(L>-.02,H,gaussian_filter(H,.06/px));e=polydist(SHRINE_OUT,X,Z)+.15*noise(X,Z,.9,31)
    inn=ss(-.3,.05,np.maximum(L,polydist(LEDGE,X,Z)));on=np.maximum(inn,((o>-.05)&(o<STW)&(t>ST0-.3)&(t<ST1+.3)).astype(float));on=gaussian_filter(on,.05/px)
    bump=.11*noise(X,Z,1.2,32,4)*(1-on)+.012*noise(X,Z,.5,33,3)
    H=H+np.where(e<.4,-(.4-e)**2*.9,0);H=np.maximum(H,-9)
    seat=polydist([br(-2.5,-1.75),br(-4.5,-1.75),br(-4.5,1.75),br(-2.5,1.75)],X,Z);H=np.where(seat>-.03,np.minimum(H,-.72),H)
    rock=np.clip(.8*(1-on),0,1);grav=np.clip(.35+0*H,0,1)
    d=lambda x:np.asarray(x,np.float32)
    return d(H),dict(rock=d(rock),gravel=d(grav),wet=d(.5*on),ao=d(1-.25*on),bump=d(bump),keep=d(e),edge=d(e))
L0,L1=17.0,14.0
if __name__=='__main__':
    only=sys.argv[2] if len(sys.argv)>2 else 'all';q=2 if 'fast' in sys.argv else 1
    a=[('soil','rocks_ground_09',3.0,2048,.08,dict(chroma=.6,tint=(1.2,1,.80))),('dirt','rocks_ground_08',3.0,2048,.062,dict(chroma=.6,tint=(1.26,1,.74))),('gravel','rocky_trail',2.0,2048,.09,dict(chroma=.45,tint=(1.12,1,.88))),('rock','rock_face_03',2.7,2048,.09,dict(chroma=.35))]
    with cf.ThreadPoolExecutor(4) as ex: T=dict(zip([x[0] for x in a],ex.map(lambda x:Tile(*x[1:5],**x[5]),a)))
    if only in('all','path'):bake('ground_path',.8,.4,L0,4096//q,g_path,.045,T)
    if only in('all','shrine'):bake('ground_shrine',-16.2,-9.0,L1,2048,g_shrine,.045,T)
    if only not in('all','tiles'):sys.exit()
    # tiling sets for the outer ground and the cliff cores (mostly buried)
    for n,src,t,k in(('tile_soil','rocks_ground_09',.072,dict(chroma=.5,flat=.8,tint=(1.2,1,.8))),('tile_rock','rock_face_03',.09,dict(chroma=.3,flat=.85))):
        d=f'{W}/dl/{src}/';G.save(G.srgb(G.grade(G.lin(G.load(d+'diff.jpg',2048)),t,**k)),f'{W}/tex/{n}_col.png');G.save(G.load(d+'nor_gl.jpg',2048),f'{W}/tex/{n}_nor.png')
        o=G.load(d+'arm.jpg',1024).copy();o[...,1]=np.clip(.85+(o[...,1]-np.median(o[...,1]))*.8,.5,1);o[...,2]=0;G.save(o,f'{W}/tex/{n}_orm.png')
    # coarse outer ground on the path side
    x=np.arange(-9,42,.22);z=np.arange(-16,32,.22);X,Z=np.meshgrid(x,z);H,s,u=path_ground(X,Z);e=polydist(PATH_OUT,X,Z);H=H+.22*noise(X,Z,2.6,41,4)*ss(1.6,3,np.abs(u))+np.where(e<.8,-(.8-e)**2*.6,0)
    np.savez(f'{W}/tex/ground_outer.npz',h=H.astype(np.float32),x=x,z=z,edge=e.astype(np.float32))
