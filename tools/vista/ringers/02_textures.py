# The surfaces out of CC0 photographs (Poly Haven, downloaded by ../glassworks/01_download.py into W/dl): python 02_textures.py -> R/tex/<name>_{col,nor,orm}.png. Grain runs along u in every wood
import os,sys,numpy as np
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','glassworks'));sys.argv=[sys.argv[0],'dirt']+sys.argv[1:]
from PIL import Image
from scipy import ndimage as nd
import runpy
W=os.environ['W'];R=os.environ['R']
src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','glassworks','02_textures.py'),encoding='utf8').read().rsplit("\n{'sand'",1)[0];exec(src.replace("/tex/","/ringers/tex/").replace("W+'/tex'","W+'/ringers/tex'"))      # its helpers: im, nrm, grade, save
turn=lambda a:np.rot90(a,1).copy()
def turnn(n):q=np.rot90(n,1);return np.dstack([-q[...,1],q[...,0]])      # the picture a quarter to the left: what looked right looks up
def plank():                                 # seven photographed boards, one under the other; every modelled plank wears a stretch of one of them. ROWS in 10_build.py
    s=2048;n='dark_wooden_planks';a=lin(im(n,'diff.jpg',s));arm=im(n,'arm.jpg',s);N=nrm(n,s,1,1.25);E=[int(v*4) for v in(30,83,138,195,254,313,371,426)]
    l=lum(a)
    for y0,y1 in zip(E[:-1],E[1:]):a[y0:y1]*=(l.mean()/l[y0:y1].mean())
    save('plank',grade(a,.060,(1.36,.93,.58),.75,1.5),N,arm[...,0],np.clip(arm[...,1]*.55+.20,.32,1),None,2048)
def oak():                                   # the panelling and the mouldings
    # the tone of a waxed table, the grain and the cracks of old beams laid over it, twice as fine across
    s=2048;n='wood_table_worn';a=lin(im(n,'diff.jpg',s));arm=im(n,'arm.jpg',s);fine=lambda q:np.concatenate([q[::2],np.roll(q,701,1)[::2]]);l=turn(lum(lin(im('rough_wood','diff.jpg',s))));l=l/nd.gaussian_filter(l,60,mode='wrap');l=np.clip(fine(l),.12,2.2);k=fine(turnn(nrm('rough_wood',s,1,.9)))*[1,1.5];g=grade(a,.052,(1.16,.97,.74),.42,1.15)*(l**.95)[...,None]
    save('oak',np.clip(g,.004,.5).astype(np.float32),k+nrm(n,s,1,.7),arm[...,0]*np.clip(.55+.45*l,0,1),np.clip(arm[...,1]*.42+.40-.14*np.clip(l-.6,0,1),.34,1))
def beam():
    s=2048;n='rough_wood';a=lin(im(n,'diff.jpg',s));arm=im(n,'arm.jpg',s);save('beam',turn(grade(a,.066,(1.28,.95,.64),.55,1.25)),turnn(nrm(n,s,1,1.5)),turn(arm[...,0]),turn(np.clip(arm[...,1]*.4+.40,.4,1)))
def iron_():
    s=1024;n='rust_coarse_01';a=lin(im(n,'diff.jpg',s));arm=im(n,'arm.jpg',s);l=lum(a);m=np.clip((l.mean()*1.1-l)/l.mean()*2.2,0,1);save('iron',grade(a,.085,(1.10,.97,.88),.45,1.1),nrm(n,s,1,.9),arm[...,0],np.clip(arm[...,1]*.35+.38-.10*m,.3,1),np.clip(.35+m*.65,0,1))
def brass():                                 # old brass: brown skin, bright where hands and teeth rub
    s=1024;n='rust_coarse_01';a=lum(lin(im(n,'diff.jpg',s)));b=np.clip((a-np.percentile(a,5))/(np.percentile(a,95)-np.percentile(a,5)),0,1);c=np.array([.50,.31,.11])*(1-b[...,None])+np.array([.17,.105,.045])*b[...,None];save('brass',c.astype(np.float32),nrm(n,s,1,.45),np.ones_like(b),np.clip(.30+.36*b,0,1),1-.35*b)
def stone_():
    s=2048;n='rock_surface';a=lin(im(n,'diff.jpg',s));arm=im(n,'arm.jpg',s);save('stone',grade(a,.13,(1.05,1.0,.92),.35,1.0),nrm(n,s,1,1.2),arm[...,0],np.clip(arm[...,1]*.4+.45,.35,1))
def cloth():                                 # coarse weave, worn thin and stained; the colour comes with the corners
    s=1024;a=lum(lin(im('hessian_230','diff.jpg',s)));b=lum(lin(im('old_wood_floor','diff.jpg',s)));b=nd.gaussian_filter(b,9,mode='wrap');d=lum(lin(im('brown_mud_dry','diff.jpg',s)));d=nd.gaussian_filter(d,3,mode='wrap');v=(.45+.55*np.clip(a/a.mean(),0,1.7))*(b/b.mean())**.75*np.clip(d/d.mean(),.5,1.35)**.5;c=v[...,None]*np.array([1.0,.97,.92])*.30;save('cloth',np.clip(c,.02,.8).astype(np.float32),nrm('hessian_230',s,1,.85),np.ones_like(a),np.clip(.80+.15*a/a.mean(),0,1))
def skin():                                  # dried on the bone, like old leather
    s=1024;a=lin(im('brown_leather','diff.jpg',s));d=lum(lin(im('brown_mud_dry','diff.jpg',s)));d=nd.gaussian_filter(d,2,mode='wrap');g=grade(a,.15,(1.16,.97,.76),.18,1.3)*((d/d.mean())**.9)[...,None];save('skin',np.clip(g,.01,.8).astype(np.float32),nrm('brown_leather',s,1,1.6),np.ones_like(d),np.full_like(d,.62))
def rope():                                  # hemp: fibres laid slantwise
    s=512;r=np.random.default_rng(4);v=nd.gaussian_filter(r.random((s,s)),(1.0,14),mode='wrap');v=(v-v.min())/(v.max()-v.min());y,x=np.mgrid[:s,:s];q=v[(y)%s,(x+y)%s];c=(.35+.9*q)[...,None]*np.array([.30,.215,.12]);gy,gx=np.gradient(nd.gaussian_filter(q,.8,mode='wrap'));save('rope',c.astype(np.float32),np.dstack([-gx,gy])*6,np.clip(.5+q,0,1),np.full_like(q,.88),None,512)
for f in(plank,oak,beam,iron_,brass,stone_,cloth,skin,rope):
    if len(sys.argv)<3 or f.__name__.strip('_') in sys.argv[2:]:f()
