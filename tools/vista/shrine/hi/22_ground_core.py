# high-detail version, step 3: the same plan at a finer step. Ground heights every 13 mm, mountain cores with carved rock strata. python 22_ground_core.py <work> ground|core
import sys,os,importlib,numpy as np,concurrent.futures as cf
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))+'/..')
W=sys.argv[1];MODE=sys.argv[2];OUT=os.path.normpath(os.path.dirname(os.path.abspath(__file__))+'/../../../../unreal/Source/shrine/textures')
from scipy.ndimage import map_coordinates
if MODE=='ground':
    M=importlib.import_module('04_ground');from PIL import Image;from layout import *
    a=[('soil','rocks_ground_09',3.0,2048,.08,dict(chroma=.6,tint=(1.2,1,.80))),('dirt','rocks_ground_08',3.0,2048,.062,dict(chroma=.6,tint=(1.26,1,.74))),('gravel','rocky_trail',2.0,2048,.09,dict(chroma=.45,tint=(1.12,1,.88))),('rock','rock_face_03',2.7,2048,.09,dict(chroma=.35))]
    with cf.ThreadPoolExecutor(4) as ex:T=dict(zip([x[0] for x in a],ex.map(lambda x:M.Tile(*x[1:5],**x[5]),a)))
    M.bake('hi_ground_path',.8,.4,M.L0,4096,M.g_path,.013,T);M.bake('hi_ground_shrine',-16.2,-9.0,M.L1,4096,M.g_shrine,.013,T)
    for n in('ground_path','ground_shrine'):
        for k,q in(('col',94),('nor',95),('orm',92)):Image.open(f'{W}/tex/hi_{n}_{k}.png').save(f'{OUT}/{n}_{k}.jpg',quality=q,subsampling=0)
    x=np.arange(-9,42,.045);z=np.arange(-16,32,.045);X,Z=np.meshgrid(x,z);H,s,u=path_ground(X,Z);e=polydist(PATH_OUT,X,Z);H=H+.22*M.noise(X,Z,2.6,41,4)*ss(1.6,3,np.abs(u))+np.where(e<.8,-(.8-e)**2*.6,0)
    t=np.load(f'{W}/hi/tile_soil_h.npy');N=t.shape[0];H=H+.06*map_coordinates(t,[(Z/3%1)*N,(X/3%1)*N],order=1,mode='grid-wrap')          # the stones in the soil texture stand up where they are painted
    np.savez(f'{W}/hi/ground_outer.npz',h=H.astype(np.float32),x=x,z=z,edge=e.astype(np.float32));print('outer',H.shape)
else:
    sys.argv=[sys.argv[0],W];C=importlib.import_module('07_core');from layout import *;from skimage.measure import marching_cubes;t=np.load(f'{W}/hi/tile_rock_h.npy');N=t.shape[0]
    def core(name,poly,bx,top,h0,h,inset=.45,lean=.035):
        xs,ys,zs=[np.arange(a,b,h,dtype=np.float32) for a,b in bx];X,Z=np.meshgrid(xs,zs,indexing='ij');d=polydist(poly,X,Z).astype(np.float32);T=(top(X,Z)-.45).astype(np.float32);S=np.empty((len(xs),len(ys),len(zs)),np.float32)
        def slab(ix):
            Y=ys[None,:,None];X3=(X[ix][:,None,:]+0*Y);Z3=(Z[ix][:,None,:]+0*Y);Y3=Y+0*X3
            n=C.n3(X3,Y3,Z3,(5,8,5),3)*1.1*np.clip((-Y3-.5)/3,0.05,1)+C.n3(X3,Y3*3,Z3,(4,4,4),9,3)*.35
            # beds of rock, tilted and wavy: some layers wear back further than others. It only carves, so nothing grows through the scans in front
            b=Y3+.28*X3-.18*Z3+.55*C.n3(X3,Y3,Z3,(3.2,3.2,3.2),21,3);bed=C.n3(X3*.12,b,Z3*.12,(1.,.62,1.),22,3);blk=C.n3(X3+.4*b,b*.5,Z3,(1.3,1.6,1.3),23,3);step=lambda v,k:np.floor(v*k)/k+ss(.72,1,(v*k)%1)/k
            cv=.34*np.clip(.45+.42*step(bed,3)+.26*step(blk,3),0,1.15)
            s=np.maximum(-(d[ix][:,None,:]-inset+np.clip(-Y3-1,0,99)*lean)+n+cv,(Y3-T[ix][:,None,:])*.8);s=np.maximum(s,-(Y3-ys[0]-h))
            if name=='shrine':
                r=(X3-ALC[0])*R[0]+(Z3-ALC[1])*R[1];f=(X3-ALC[0])*F[0]+(Z3-ALC[1])*F[1];c=cv*.6;s=np.maximum(s,-np.maximum.reduce([np.abs(r)-2.25-c,-f-2.85-c,f-1.5,Y3-4.3-c]))
            S[ix]=s
        with cf.ThreadPoolExecutor(6) as ex:list(ex.map(slab,np.array_split(np.arange(len(xs)),max(6,len(xs)//12))))
        S[0]=S[-1]=1;S[:,:,0]=S[:,:,-1]=1;v,f,nr,_=marching_cubes(S,0,spacing=(h,)*3);del S;v+=np.array([xs[0],ys[0],zs[0]])
        fn=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]);vn=np.zeros_like(v);[np.add.at(vn,f[:,j],fn) for j in range(3)];vn/=np.linalg.norm(vn,axis=1,keepdims=True)+1e-9
        x,y,z=v.T;w=np.abs(vn)**6;w/=w.sum(1,keepdims=True);q=lambda u,vv:map_coordinates(t,[((-vv/3.4)%1)*N,((u/3.4)%1)*N],order=1,mode='grid-wrap')                        # same projection as the texture (Blender axes: x, -z, y)
        g=w[:,0]*q(-z,y)+w[:,2]*q(x,y)+w[:,1]*q(x,-z);q0=v-v.mean(0);outw=float(np.sign(np.einsum('ij,ij->',q0[f[:,0]].astype(np.float64),np.cross(q0[f[:,1]],q0[f[:,2]]))));v=v+vn*outw*(.085*np.clip(g,-.7,.7))[:,None]
        np.savez(f'{W}/hi/core_{name}.npz',v=v.astype(np.float32),f=f.astype(np.int32));print(name,len(f),'outward',outw,flush=True)
    core('shrine',SHRINE_OUT,((-34,2),(-46,19),(-42,9)),C.top_shrine,.4,.16);core('path',PATH_OUT,((-12,46),(-46,11),(-18,32)),C.top_path,.4,.17);core('far',C.FAR,((-4,74),(-36,34),(-74,-14)),C.top_far,.6,.3,.5,.22)
    x=np.arange(-40,64,2.);z=np.arange(-60,36,2.);X,Z=np.meshgrid(x,z);h=-42+2.2*np.sin(X*.31+Z*.17)+1.7*np.sin(Z*.43-X*.12)+np.random.default_rng(1).normal(0,.7,X.shape)
    x2=np.arange(-40,62,.25);z2=np.arange(-60,34,.25);X2,Z2=np.meshgrid(x2,z2);h=map_coordinates(h,[(Z2+60)/2,(X2+40)/2],order=3)+.5*C.n3(X2,0*X2,Z2,(1.7,1,1.7),31,4);np.savez(f'{W}/hi/core_floor.npz',h=h.astype(np.float32),x=x2,z=z2)
