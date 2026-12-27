# Four stones out of CC0 photographs, made to tile, all in one family of colour. They are lighter than the crypt: the vertex colours pull them down to where they belong, so that lime crusts can stay pale.
import os,sys,numpy as np
from PIL import Image
Image.MAX_IMAGE_PIXELS=None
W=os.environ['W'];os.makedirs(W+'/tex',exist_ok=True)
lin=lambda c:np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4);srgb=lambda c:np.where(c<=.0031308,c*12.92,1.055*np.clip(c,0,None)**(1/2.4)-.055)
def im(n,k,s,rep=1):
    i=Image.open(f'{W}/dl/{n}/{k}');
    a=np.asarray(i.convert('RGB').resize((s//rep,s//rep),Image.LANCZOS),np.float32)/255 if k!='disp.png' else np.asarray(i.convert('I').resize((s//rep,s//rep),Image.BILINEAR),np.float32)[...,None]/65535
    return np.tile(a,(rep,rep,1))
def nrm(n,s,rep=1,k=1.):
    a=im(n,'nor_gl.jpg',s,rep)*2-1;a[...,:2]/=np.maximum(a[...,2:],.2);xy=a[...,:2];xy=xy-xy.mean((0,1));return xy*k
def lum(a):return a@np.array([.2126,.7152,.0722],np.float32)
def wide(a,r):                  # periodic gaussian
    f=np.fft.rfft2(a);y=np.fft.fftfreq(a.shape[0])[:,None];x=np.fft.rfftfreq(a.shape[1])[None];return np.fft.irfft2(f*np.exp(-2*(np.pi*r)**2*(x*x+y*y)),a.shape).astype(np.float32)
def grade(c,mean,tint,sat,con=1.):
    l=lum(c);g=l[...,None]+(c-l[...,None])*sat;g=np.clip(g,1e-4,None);g=np.exp((np.log(g)-np.log(g).mean())*con);t=np.array(tint,np.float32);t/=lum(t);return np.clip(g/lum(g).mean()*mean*t,0.012,.86)
def save(name,c,xy,ao,ro):
    n=np.dstack([xy,np.ones(xy.shape[:2],np.float32)]);n/=np.linalg.norm(n,axis=2,keepdims=True)
    Image.fromarray((srgb(c)*255+.5).clip(0,255).astype(np.uint8)).save(f'{W}/tex/{name}_col.png');Image.fromarray(((n*.5+.5)*255+.5).astype(np.uint8)).save(f'{W}/tex/{name}_nor.png')
    o=np.dstack([ao,ro,np.zeros_like(ao)]);Image.fromarray((o*255).clip(0,255).astype(np.uint8)).resize((ao.shape[1]//2,)*2,Image.LANCZOS).save(f'{W}/tex/{name}_orm.png');print(name,c.shape,lum(c).mean())
COLD=(.955,1.0,.975)
def ashlar():
    s=4096;a=lin(im('rock_2','diff.jpg',s,2));st=lum(lin(im('concrete_wall_003','diff.jpg',s)));st=st/wide(st,500);st=np.clip(st,.25,1.25)[...,None]
    c=grade(a,1,COLD,.20,.62)*st**.6;arm=im('rock_2','arm.jpg',s,2)
    save('ashlar',np.clip(c/lum(c).mean()*.38,.012,.86),nrm('rock_2',s,2,1.15)+nrm('concrete_wall_003',s,1,.8),arm[...,0]**.9,np.clip(arm[...,1]*.35+.40+.10*(1-st[...,0]),.32,1))
def flag():
    s=4096;a=lin(im('worn_rock_natural_01','diff.jpg',s));b=lin(im('rock_surface','diff.jpg',s));h=im('worn_rock_natural_01','disp.png',s)[...,0];h=np.clip((h-wide(h,60))*9+.5,0,1)[...,None]
    c=grade(a,1,(.955,1.0,.965),.20,.8)*(.45+.55*h*1.6)*(.4+.6*lum(b)/lum(b).mean())[...,None];arm=im('worn_rock_natural_01','arm.jpg',s)
    save('flag',np.clip(c/lum(c).mean()*.25,.012,.86),nrm('worn_rock_natural_01',s,1,.95)+nrm('rock_surface',s,1,.7),arm[...,0],np.clip(arm[...,1]*.4+.42,.35,1))
def plaster():
    s=4096;a=lin(im('worn_mossy_plasterwall','diff.jpg',s,2));b=lin(im('concrete_wall_003','diff.jpg',s));cr=lin(im('cracked_concrete_wall','diff.jpg',s,2))
    st=lum(b);st=np.clip(st/st.mean(),.2,1.3)[...,None];c=grade(a,1,(.96,1.,.965),.28,.8)*st**.9*(.6+.4*lum(cr)/lum(cr).mean())[...,None];arm=im('concrete_wall_003','arm.jpg',s)
    save('plaster',np.clip(c/lum(c).mean()*.28,.012,.86),nrm('concrete_wall_003',s,1,1.1)+nrm('cracked_concrete_wall',s,2,.6),arm[...,0],np.clip(arm[...,1]*.4+.40,.34,1))
def broken():
    s=2048;a=lin(im('rock_face_03','diff.jpg',s));arm=im('rock_face_03','arm.jpg',s);h=im('rock_face_03','disp.png',s)[...,0]
    c=grade(a,1,(.965,1.,.975),.16,.85)*np.clip(.7+(h-wide(h,40))*4,.35,1.3)[...,None];save('broken',np.clip(c/lum(c).mean()*.27,.012,.86),nrm('rock_face_03',s,1,1.0),arm[...,0],np.clip(arm[...,1]*.35+.45,.36,1))
{'ashlar':ashlar,'flag':flag,'plaster':plaster,'broken':broken}[sys.argv[1]]()
