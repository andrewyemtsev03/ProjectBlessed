# Six tiling surfaces out of CC0 photographs, all pulled into the colours of the canyon. The shade that sits in the photographs is taken out (wide), so nothing is lit twice. python 02_textures.py ashlar|flag|plaster|broken|rock|sand
import os,sys,numpy as np
from PIL import Image
Image.MAX_IMAGE_PIXELS=None
W=os.environ['W'];os.makedirs(W+'/tex',exist_ok=True)
lin=lambda c:np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4);srgb=lambda c:np.where(c<=.0031308,c*12.92,1.055*np.clip(c,0,None)**(1/2.4)-.055)
def im(n,k,s,rep=1):
    i=Image.open(f'{W}/dl/{n}/{k}')
    a=np.asarray(i.convert('RGB').resize((s//rep,s//rep),Image.LANCZOS),np.float32)/255 if k!='disp.png' else np.asarray(i.convert('I').resize((s//rep,s//rep),Image.BILINEAR),np.float32)[...,None]/65535
    return np.tile(a,(rep,rep,1))
def nrm(n,s,rep=1,k=1.):
    a=im(n,'nor_gl.jpg',s,rep)*2-1;a[...,:2]/=np.maximum(a[...,2:],.2);xy=a[...,:2];xy=xy-xy.mean((0,1));return xy*k
def lum(a):return a@np.array([.2126,.7152,.0722],np.float32)
def wide(a,r):
    f=np.fft.rfft2(a);y=np.fft.fftfreq(a.shape[0])[:,None];x=np.fft.rfftfreq(a.shape[1])[None];return np.fft.irfft2(f*np.exp(-2*(np.pi*r)**2*(x*x+y*y)),a.shape).astype(np.float32)
def flat(c,r,k=1.):              # evens out what is wider than r pixels: light and shade of the day the photograph was taken
    l=lum(c);w=np.maximum(wide(l,r),1e-3);return c*((l.mean()/w)**k)[...,None]
def grade(c,mean,tint,sat,con=1.):
    l=lum(c);g=l[...,None]+(c-l[...,None])*sat;g=np.clip(g,1e-4,None);g=np.exp((np.log(g)-np.log(g).mean())*con);t=np.array(tint,np.float32);t/=lum(t);g=g/lum(g).mean();return np.clip(g*mean*t,.012,.86)
def save(name,c,xy,ao,ro):
    n=np.dstack([xy,np.ones(xy.shape[:2],np.float32)]);n/=np.linalg.norm(n,axis=2,keepdims=True)
    Image.fromarray((srgb(c)*255+.5).clip(0,255).astype(np.uint8)).save(f'{W}/tex/{name}_col.png');Image.fromarray(((n*.5+.5)*255+.5).astype(np.uint8)).save(f'{W}/tex/{name}_nor.png')
    o=np.dstack([ao,ro,np.zeros_like(ao)]);Image.fromarray((o*255).clip(0,255).astype(np.uint8)).resize((ao.shape[1]//2,)*2,Image.LANCZOS).save(f'{W}/tex/{name}_orm.png');print(name,c.shape,lum(c).mean(),flush=True)
def cav(n,s,r,k,rep=1):h=im(n,'disp.png',s,rep)[...,0];return np.clip(1+(h-wide(h,r))*k,.45,1.25)
S=4096
def ashlar():
    a=flat(lin(im('rock_2','diff.jpg',S,2)),260);q=lum(a);q=q/wide(q,30);a=a*(np.maximum(q,.74+.22*q)/np.maximum(q,.05))[...,None];b=lum(flat(lin(im('sandstone_cracks','diff.jpg',S)),300));b=np.clip(b/b.mean(),.4,1.5)[...,None]
    c=grade(a*b**.9,.42,(1.23,.965,.76),.5,.70);arm=im('rock_2','arm.jpg',S,2);save('ashlar',c,nrm('rock_2',S,2,.6)+nrm('sandstone_cracks',S,1,.9),arm[...,0]**.4,np.clip(arm[...,1]*.25+.68,.6,1))
def carved():                    # the carving of the gate, 1.68 m a tile: heights drawn once, worn unevenly, red earth colour left in the ground of it
    s=2048;h=np.asarray(Image.open(W+'/up/relief.png').convert('L').resize((s,s),Image.LANCZOS),np.float32)/255;h=wide(h,2.2);h=np.clip((h-np.quantile(h,.02))/(np.quantile(h,.98)-np.quantile(h,.02)),0,1)**.8;rng=np.random.default_rng(8);z=np.fft.rfft2(rng.normal(size=(s,s)));y=np.fft.fftfreq(s)[:,None]*s;x=np.fft.rfftfreq(s)[None]*s;w=np.fft.irfft2(z*np.exp(-(x*x+y*y)/30),(s,s)).astype(np.float32);w/=w.std();worn=np.clip(.72-.30*w,.22,1);h=wide(h,7)*(1-worn)+h*worn;H=h*.045*worn;px=1.68/s
    gx=(np.roll(H,-1,1)-np.roll(H,1,1))/(2*px);gy=(np.roll(H,-1,0)-np.roll(H,1,0))/(2*px);a=np.asarray(Image.open(W+'/tex/ashlar_col.png').resize((s,s),Image.LANCZOS),np.float32)/255;c=lin(a);cv=np.clip(.5+(h-wide(h,16))*1.3,0,1);low=(1-np.clip(h*1.25,0,1))*worn
    c=c*(.62+.55*cv)[...,None]*(1-low[...,None]*np.array([.30,.58,.66],np.float32));n=nrm('sandstone_cracks',s,1,.45);save('carved',np.clip(c*1.08,.012,.86),np.dstack([-gx,gy])+n,np.clip(.42+.75*cv,0,1),np.full((s,s),.86,np.float32))
def flag():
    a=flat(lin(im('worn_rock_natural_01','diff.jpg',S)),300);b=lum(lin(im('rock_surface','diff.jpg',S)));c=grade(a,.39,(1.25,.97,.74),.5,.74)*np.clip(cav('worn_rock_natural_01',S,60,5),.45,1.2)[...,None]*(.7+.3*b/b.mean())[...,None];arm=im('worn_rock_natural_01','arm.jpg',S)
    p=lin(np.asarray(Image.open(W+'/up/flagface.png').convert('RGB').resize((S//2,)*2,Image.LANCZOS),np.float32)/255);p=np.concatenate([np.concatenate([p,p[:,::-1]],1),np.concatenate([p[::-1],p[::-1,::-1]],1)],0);p=.55*p/p.mean((0,1))+.45*(p.mean(2)/p.mean())[...,None];c=c*p**1.25      # pits, scratches and clouds of tone, painted
    save('flag',np.clip(c,.012,.86),nrm('worn_rock_natural_01',S,1,.9)+nrm('rock_surface',S,1,.6),arm[...,0]**.7,np.clip(arm[...,1]*.25+.62,.55,1))
def plaster():
    a=flat(lin(im('sandstone_cracks','diff.jpg',S)),260);c=grade(a,.38,(1.36,.95,.66),.6,.8);arm=im('sandstone_cracks','arm.jpg',S);save('plaster',c,nrm('sandstone_cracks',S,1,.9),arm[...,0]**.6,np.clip(arm[...,1]*.2+.75,.7,1))
def broken():
    s=2048;a=flat(lin(im('rock_face','diff.jpg',s)),110);c=grade(a,.38,(1.50,.90,.60),.35,.6)*np.clip(cav('rock_face',s,30,3),.55,1.2)[...,None];arm=im('rock_face','arm.jpg',s);save('broken',np.clip(c,.012,.86),nrm('rock_face',s,1,1.),arm[...,0]**.7,np.clip(arm[...,1]*.25+.7,.65,1))
def rock():                      # the canyon: layers lie level, V runs up
    a=flat(lin(im('cliff_side','diff.jpg',S)),170,.9);b=lum(flat(lin(im('rock_face','diff.jpg',S,2)),120));c=grade(a,.235,(1.52,.88,.64),.42,.62)*np.clip(b/b.mean(),.6,1.4)[...,None]**.6*np.clip(cav('cliff_side',S,70,2.2),.6,1.15)[...,None];arm=im('cliff_side','arm.jpg',S)
    save('rock',np.clip(c,.012,.86),nrm('cliff_side',S,1,1.)+nrm('rock_face',S,2,.5),arm[...,0]**.6,np.clip(arm[...,1]*.2+.72,.65,1))
def sand():                      # 4 m of level blown sand for what lies outside the court: ripples across the wind and grain
    s=2048;y,x=np.mgrid[0:s,0:s].astype(np.float32)/s;rng=np.random.default_rng(4);w=np.zeros((s,s),np.float32)
    for _ in range(26):kx,ky=rng.integers(-3,4,2);w+=np.sin(2*np.pi*(kx*x+ky*y)+rng.uniform(0,7))*rng.normal()/(1+math_hypot(kx,ky))
    w/=w.std();ph=13*x+4*y+.33*w;r=ripple(ph%1);am=np.clip(.75+.3*np.roll(w,700,0),.2,1.2);h=r*am*.009;px=4./s;gx=(np.roll(h,-1,1)-np.roll(h,1,1))/(2*px);gy=(np.roll(h,-1,0)-np.roll(h,1,0))/(2*px)
    a=flat(lin(im('sandy_gravel','diff.jpg',s,2)),80);c=grade(a,.36,SAND_TINT,.35,.5)*(.965+.07*r)[...,None];save('sand',c,np.dstack([-gx,gy])+nrm('sandy_gravel',s,2,.55),np.clip(.85+.15*r,0,1),np.full((s,s),.93,np.float32))
SAND_TINT=(1.54,.855,.385)
def math_hypot(a,b):return (a*a+b*b)**.5
def ripple(p):                   # one ripple: a long back and a short steep face
    return np.where(p<.68,.5-.5*np.cos(np.pi*p/.68),.5+.5*np.cos(np.pi*(p-.68)/.32))
if __name__=='__main__':
    for n in sys.argv[1:]:globals()[n]()
