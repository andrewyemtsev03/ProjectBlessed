# regrades every scan's colour to one rock family (dark, cool grey-brown gneiss with ochre lichen) and packs AO/rough/metal
import sys,os,numpy as np,concurrent.futures as cf,glob
from PIL import Image
from scipy.ndimage import gaussian_filter,zoom
Image.MAX_IMAGE_PIXELS=None
W=sys.argv[1]
lin=lambda s:np.where(s<=.04045,s/12.92,((s+.055)/1.055)**2.4)
srgb=lambda l:np.where(l<=.0031308,l*12.92,1.055*np.clip(l,0,1)**(1/2.4)-.055)
LUM=np.array([.2126,.7152,.0722],np.float32)
def grade(rgb,target=.10,contrast=1.0,flat=.55,chroma=.42,tint=(1.0,.985,.95),blur=.06):
    """rgb: linear float32. keeps the scan's detail, evens out big light/dark patches, turns green to ochre"""
    Y=rgb@LUM+1e-4;h,w=Y.shape;k=max(1,w//512)
    lo=gaussian_filter(np.log(Y[::k,::k]),blur*w/k,mode='wrap');lo=zoom(lo,(h/lo.shape[0],w/lo.shape[1]),order=1)[:h,:w]
    m=np.median(np.log(Y));L=(np.log(Y)-lo*flat-m*(1-flat))*contrast
    c=rgb/Y[...,None]; mc=np.median(c.reshape(-1,3)[::97],0)
    c=c/mc                                  # neutral base, so only variation remains
    g=np.clip(c[...,1]-np.maximum(c[...,0],c[...,2]*1.05),0,1)[...,None]   # moss
    c=c*(1-np.clip(g*6,0,1))+np.clip(g*6,0,1)*np.array([1.22,1.0,.62],np.float32)
    warm=np.clip((c[...,0]/np.maximum(c[...,2],.05)-1.45)*1.6,0,1)[...,None]     # lichen keeps its colour
    c=1+(c-1)*(chroma+.35*warm)
    out=np.exp(np.clip(L,-2.6,1.7))[...,None]*target*c*np.array(tint,np.float32)
    s=out@LUM; out=np.where(s[...,None]>.3,out*(.3+(s-.3)*.3)[...,None]/s[...,None],out)
    return np.clip(out,.004,.6)
def load(f,size=None,mode='RGB'):
    im=Image.open(f).convert(mode)
    if size and im.width!=size: im=im.resize((size,size),Image.LANCZOS)
    return np.asarray(im,np.float32)/255
def save(a,f): Image.fromarray((np.clip(a,0,1)*255+.5).astype(np.uint8)).save(f,compress_level=1)
JOBS={'mountainside':(4096,.105,{}),'namaqualand_cliff_02':(4096,.10,dict(chroma=.3)),'coastal_cliff_02':(4096,.095,dict(chroma=.3)),
 'boulder_01':(2048,.085,{}),'namaqualand_boulder_03':(2048,.085,dict(chroma=.3)),'namaqualand_boulder_04':(2048,.08,dict(chroma=.32)),'rock_moss_set_01':(2048,.075,dict(contrast=.8,flat=.7)),
 'rock_moss_set_02':(2048,.075,dict(contrast=.75,flat=.7)),'rock_face_01':(2048,.095,dict(chroma=.3,flat=.75)),'rock_face_02':(2048,.095,{}),'namaqualand_stones_01':(1024,.11,{}),'namaqualand_rocks_01':(1024,.11,{})}
def go(a):
    s,t,k=JOBS[a];d=f'{W}/dl/{a}/textures/'
    save(srgb(grade(lin(load(glob.glob(d+'*diff*')[0],s)),t,**k)),f'{W}/tex/{a}_col.png')
    r=s//2;arm=glob.glob(d+'*arm*')
    if arm: o=load(arm[0],r)
    else: o=np.stack([load(f'{W}/tex/{a}_ao.png',r,'L'),load(glob.glob(d+'*rough*')[0],r,'L'),np.zeros((r,r),np.float32)],-1)
    o=o.copy();R=o[...,1];o[...,1]=np.clip(.80+(R-np.median(R))*.9,.45,1);o[...,2]=0;save(o,f'{W}/tex/{a}_orm.png');return a
if __name__=='__main__':
    todo=sys.argv[2:] or list(JOBS)
    with cf.ProcessPoolExecutor(5) as ex:
        for a in ex.map(go,todo): print(a)
