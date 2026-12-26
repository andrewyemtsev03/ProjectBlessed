# high-detail version, step 1: textures (JPG) and height maps for real relief.
# The scans' normal maps hold detail finer than their mesh. Its coarser part (about 4 cm to 80 cm) becomes height, which 21_scans.py puts into the mesh; what is left stays in the normal map.
import sys,os,json,glob,importlib,numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))+'/..');G=importlib.import_module('03_grade');from PIL import Image
import scipy.fft as sf
W=sys.argv[1];OUT=os.path.normpath(os.path.dirname(os.path.abspath(__file__))+'/../../../../unreal/Source/shrine/textures');os.makedirs(OUT,exist_ok=True)
# colour size, shortest wave that goes into the mesh (m)
JOBS={'mountainside':(8192,.05),'namaqualand_cliff_02':(8192,.06),'coastal_cliff_02':(4096,0),'rock_face_01':(4096,.04),'rock_face_02':(4096,.035),'boulder_01':(4096,.03),'namaqualand_boulder_03':(4096,.035),'namaqualand_boulder_04':(4096,.035),
 'rock_moss_set_01':(4096,.05),'rock_moss_set_02':(4096,.04),'namaqualand_stones_01':(2048,0),'namaqualand_rocks_01':(2048,0)}
def jpg(a,f,q=93):Image.fromarray((np.clip(a,0,1)*255+.5).astype(np.uint8)).save(f'{OUT}/{f}.jpg',quality=q,subsampling=0)
def texel(a):
    """metres per texture width, median over the scan's triangles"""
    p=glob.glob(f'{W}/dl/{a}/*.gltf')[0];J=json.load(open(p));b=open(os.path.dirname(p)+'/'+J['buffers'][0]['uri'],'rb').read();r=[]
    def acc(i,n):
        x=J['accessors'][i];v=J['bufferViews'][x['bufferView']];t={5126:np.float32,5125:np.uint32,5123:np.uint16}[x['componentType']];return np.frombuffer(b,t,x['count']*n,v.get('byteOffset',0)+x.get('byteOffset',0)).reshape(-1,n)
    for m in J['meshes']:
        for q in m['primitives']:
            i=acc(q['indices'],1).reshape(-1,3);P=acc(q['attributes']['POSITION'],3)[i];U=acc(q['attributes']['TEXCOORD_0'],2)[i]
            A=np.linalg.norm(np.cross(P[:,1]-P[:,0],P[:,2]-P[:,0]),axis=1);d1,d2=U[:,1]-U[:,0],U[:,2]-U[:,0];B=np.abs(d1[:,0]*d2[:,1]-d1[:,1]*d2[:,0]);k=B>1e-12;r.append(np.sqrt(A[k]/B[k]))
    r=np.concatenate(r);return float(np.median(r)),np.percentile(r,[5,95])
def go(a):
    (S,lam),top=JOBS[a],(.16 if 'moss' in a else .85)          # sets of many small texture islands: only short waves, or neighbours bleed into each other
    d=f'{W}/dl/{a}/textures/';d8=f'{W}/dl8/{a}/' if S>4096 else d;_,t,k=G.JOBS[a];one=lambda D,p:glob.glob(D+f'*{p}*')[0]
    jpg(G.srgb(G.grade(G.lin(G.load(one(d8,'diff'),S)),t,**k)),a+'_col')
    r=min(4096,S)
    if S<=4096:r=S//2
    if glob.glob(d8+'*arm*'):o=G.load(one(d8,'arm'),r).copy()
    else:o=np.stack([G.load(f'{W}/tex/{a}_ao.png',r,'L'),G.load(one(d,'rough'),r,'L'),np.zeros((r,r),np.float32)],-1)
    R=o[...,1];o[...,1]=np.clip(.80+(R-np.median(R))*.9,.45,1);o[...,2]=0;jpg(o,a+'_orm',92);del o,R
    ds,rg=texel(a);print(a,'metres across the texture',round(ds,2),'5-95%',rg.round(2),flush=True)
    n=G.load(one(d,'nor_gl'))*2-1;N=n.shape[0]
    if lam:
        nz=np.maximum(n[...,2],.25);sx,sy=-n[...,0]/nz,n[...,1]/nz                      # dh/dcolumn, dh/drow
        fx=sf.rfftfreq(N).astype(np.float32)[None];fy=sf.fftfreq(N).astype(np.float32)[:,None];k2=fx**2+fy**2;k2[0,0]=1;f=np.sqrt(k2)*N/ds       # cycles per metre
        band=np.exp(-(f*lam*.75)**4)*(1-np.exp(-(f*top*.94)**4));q=-1j/(2*np.pi*k2)*band
        H=(sf.rfft2(sx,workers=8)*fx+sf.rfft2(sy,workers=8)*fy)*q;H[0,0]=0;h=sf.irfft2(H,s=(N,N),workers=8).astype(np.float32);del H,q,band,f
        np.save(f'{W}/hi/{a}_h.npy',h);gy,gx=np.gradient(h);print(a,'relief mm p1/p99',(np.percentile(h[::4,::4],[1,99])*ds/N*1000).round(1),'share of slope moved',round(1-float(np.std(sx-gx)/np.std(sx)),2),flush=True)
        if S>N:
            from scipy.ndimage import zoom
            n=G.load(one(d8,'nor_gl'))*2-1;nz=np.maximum(n[...,2],.25);sx,sy=-n[...,0]/nz,n[...,1]/nz;c=S//N;gx=np.repeat(np.repeat(gx,c,0),c,1);gy=np.repeat(np.repeat(gy,c,0),c,1)
        rx,ry=sx-gx,sy-gy;del sx,sy,gx,gy;k=1/np.sqrt(1+rx*rx+ry*ry);n=np.stack([-rx*k,ry*k,k],-1);del rx,ry,k
    jpg(n*.5+.5,a+'_nor',94);json.dump(dict(ds=ds),open(f'{W}/hi/{a}.json','w'))
for a in sys.argv[2].split(','):
    if a=='tiles':
        for n,src,t,k in(('tile_soil','rocks_ground_09',.072,dict(chroma=.5,flat=.8,tint=(1.2,1,.8))),('tile_rock','rock_face_03',.09,dict(chroma=.3,flat=.85))):
            d=f'{W}/dl/{src}/';jpg(G.srgb(G.grade(G.lin(G.load(d+'diff.jpg',4096)),t,**k)),n+'_col');jpg(G.load(d+'nor_gl.jpg',4096),n+'_nor',94)
            o=G.load(d+'arm.jpg',2048).copy();o[...,1]=np.clip(.85+(o[...,1]-np.median(o[...,1]))*.8,.5,1);o[...,2]=0;jpg(o,n+'_orm',92);h=np.asarray(Image.open(d+'disp.png').convert('I').resize((1024,1024)),np.float32);a_,b_=np.percentile(h,[1,99]);np.save(f'{W}/hi/{n}_h.npy',(h-np.median(h))/(b_-a_))
    elif a=='stones':                                                          # after 23_stones.py
        from scipy.ndimage import distance_transform_edt as edt
        for a in('stones_stairs','stones_floor'):
            q=lambda k:f'{W}/hi/{a}_{k}.png';c=G.load(q('col'));i=edt(c.max(-1)<.024,return_distances=False,return_indices=True);jpg(c[i[0],i[1]],a+'_col',94);jpg(G.load(q('nor')),a+'_nor',95)
            ao,ro=G.load(q('ao'),None,'L'),G.load(q('rough'),None,'L');i=edt(ao<.12,return_distances=False,return_indices=True);ao=np.clip(ao[i[0],i[1]],.45,1);ro=np.clip(ro[i[0],i[1]],.35,1);jpg(np.stack([ao,ro,0*ao],-1),a+'_orm',92)
    else:go(a)
