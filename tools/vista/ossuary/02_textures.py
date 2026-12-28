# Five tiling surfaces out of CC0 photographs (Poly Haven), three values that never meet: worn warm paving (flag), grey-brown weathered stone (ashlar, broken), near-black earth and bark. python 02_textures.py ashlar|flag|broken|earth|bark
# They are lighter than the room: the vertex colours pull them down to where they belong.
import os,sys,numpy as np
from PIL import Image
Image.MAX_IMAGE_PIXELS=None
W=os.environ['W'];os.makedirs(W+'/tex',exist_ok=True)
lin=lambda c:np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4);srgb=lambda c:np.where(c<=.0031308,c*12.92,1.055*np.clip(c,0,None)**(1/2.4)-.055)
def im(n,k,s,rep=1):
    i=Image.open(f'{W}/dl/{n}/{k}')
    a=np.asarray(i.convert('RGB').resize((s//rep,s//rep),Image.LANCZOS),np.float32)/255 if k!='disp.png' else np.asarray(i.convert('I').resize((s//rep,s//rep),Image.BILINEAR),np.float32)[...,None]/65535
    return np.tile(a,(rep,rep,1))
def nrm(n,s,rep=1,k=1.):a=im(n,'nor_gl.jpg',s,rep)*2-1;a[...,:2]/=np.maximum(a[...,2:],.2);xy=a[...,:2];return (xy-xy.mean((0,1)))*k
lum=lambda a:a@np.array([.2126,.7152,.0722],np.float32)
def wide(a,r):f=np.fft.rfft2(a);y=np.fft.fftfreq(a.shape[0])[:,None];x=np.fft.rfftfreq(a.shape[1])[None];return np.fft.irfft2(f*np.exp(-2*(np.pi*r)**2*(x*x+y*y)),a.shape).astype(np.float32)
def grade(c,tint,sat,con=1.):l=lum(c);g=l[...,None]+(c-l[...,None])*sat;g=np.clip(g,1e-4,None);g=np.exp((np.log(g)-np.log(g).mean())*con);t=np.array(tint,np.float32);t/=lum(t);return g/lum(g).mean()*t
def save(name,c,mean,xy,ao,ro):
    c=np.clip(c/lum(c).mean()*mean,.012,.86);n=np.dstack([xy,np.ones(xy.shape[:2],np.float32)]);n/=np.linalg.norm(n,axis=2,keepdims=True)
    Image.fromarray((srgb(c)*255+.5).clip(0,255).astype(np.uint8)).save(f'{W}/tex/{name}_col.png');Image.fromarray(((n*.5+.5)*255+.5).astype(np.uint8)).save(f'{W}/tex/{name}_nor.png')
    Image.fromarray((np.dstack([ao,ro,np.zeros_like(ao)])*255).clip(0,255).astype(np.uint8)).resize((ao.shape[1]//2,)*2,Image.LANCZOS).save(f'{W}/tex/{name}_orm.png');print(name,c.shape,round(float(lum(c).mean()),3))
WARM=(1.055,1.0,.905);SLATE=(1.09,1.0,.80)
def ashlar():
    s=4096;a=lin(im('rock_2','diff.jpg',s,2));st=lum(lin(im('concrete_wall_003','diff.jpg',s)));st=np.clip(st/wide(st,500),.3,1.25)[...,None];arm=im('rock_2','arm.jpg',s,2)
    save('ashlar',grade(a,WARM,.35,.60)*st**.45,.36,nrm('rock_2',s,2,1.15)+nrm('concrete_wall_003',s,1,.7),arm[...,0]**.9,np.clip(arm[...,1]*.30+.55+.08*(1-st[...,0]),.45,1))
def flag():
    s=4096;a=lin(im('worn_rock_natural_01','diff.jpg',s));b=lin(im('rock_surface','diff.jpg',s));h=im('worn_rock_natural_01','disp.png',s)[...,0];h=np.clip((h-wide(h,60))*9+.5,0,1)[...,None];arm=im('worn_rock_natural_01','arm.jpg',s)
    save('flag',grade(a,SLATE,.30,.55)*(.70+.42*h)*(.70+.30*lum(b)/lum(b).mean())[...,None],.27,nrm('worn_rock_natural_01',s,1,.62)+nrm('rock_surface',s,1,.38),arm[...,0]**.7,np.clip(.40+.26*arm[...,1]+.20*(1-h[...,0]),.42,.9))        # worn grey-brown stone, calm; a little smoother on the high places; the dust in the vertex colours makes it dull at the edges
def broken():
    s=2048;a=lin(im('rock_face_03','diff.jpg',s));arm=im('rock_face_03','arm.jpg',s);h=im('rock_face_03','disp.png',s)[...,0]
    save('broken',grade(a,WARM,.28,.85)*np.clip(.7+(h-wide(h,40))*4,.35,1.3)[...,None],.27,nrm('rock_face_03',s),arm[...,0],np.clip(arm[...,1]*.30+.58,.5,1))
def earth():
    s=2048;a=lin(im('brown_mud_03','diff.jpg',s));arm=im('brown_mud_03','arm.jpg',s);save('earth',grade(a,(1.10,1.0,.86),.40,.9),.13,nrm('brown_mud_03',s,1,1.1),arm[...,0],np.clip(arm[...,1]*.25+.72,.6,1))
def bark():
    s=2048;a=lin(im('bark_willow_02','diff.jpg',s));arm=im('bark_willow_02','arm.jpg',s);save('bark',grade(a,(1.12,1.0,.82),.45,1.05),.16,nrm('bark_willow_02',s,1,1.2),arm[...,0],np.clip(arm[...,1]*.3+.62,.5,1))
{'ashlar':ashlar,'flag':flag,'broken':broken,'earth':earth,'bark':bark}[sys.argv[1]]()
