# The surfaces of the glassworks out of CC0 photographs: 02_textures.py brick|timber|iron|dirt|stone. Writes W/tex/<name>_{col,nor,orm}.png
# brick is an atlas: 96 single bricks (6 across, 16 down) cut out of two photographed walls, so that every modelled brick wears a real brick and no two neighbours are alike
import os,sys,numpy as np
from PIL import Image
from scipy import ndimage as nd
Image.MAX_IMAGE_PIXELS=None
W=os.environ['W'];os.makedirs(W+'/tex',exist_ok=True)
lin=lambda c:np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4);srgb=lambda c:np.where(c<=.0031308,c*12.92,1.055*np.clip(c,0,None)**(1/2.4)-.055)
def im(n,k,s,rep=1):
    i=Image.open(f'{W}/dl/{n}/{k}')
    if k=='disp.png':
        a=np.asarray(i.convert('RGB').getchannel(0) if i.mode in('RGBA','RGB') else i,np.float32);a/=max(a.max(),1);a=np.asarray(Image.fromarray(a).resize((s//rep,)*2,Image.BILINEAR))[...,None]
    else:a=np.asarray(i.convert('RGB').resize((s//rep,)*2,Image.LANCZOS),np.float32)/255
    return np.tile(a,(rep,rep,1))
def nrm(n,s,rep=1,k=1.):a=im(n,'nor_gl.jpg',s,rep)*2-1;xy=a[...,:2]/np.maximum(a[...,2:],.2);return (xy-xy.mean((0,1)))*k
def lum(a):return a@np.array([.2126,.7152,.0722],np.float32)
def grade(c,mean,tint,sat,con=1.):
    l=lum(c);g=np.clip(l[...,None]+(c-l[...,None])*sat,1e-4,None);g=np.exp((np.log(g)-np.log(g).mean())*con);t=np.array(tint,np.float32);t/=lum(t);return np.clip(g/lum(g).mean()*mean*t,.006,.86)
def save(name,c,xy,ao,ro,met=None,orm=1024):
    n=np.dstack([xy,np.ones(xy.shape[:2],np.float32)]);n/=np.linalg.norm(n,axis=2,keepdims=True)
    Image.fromarray((srgb(c)*255+.5).clip(0,255).astype(np.uint8)).save(f'{W}/tex/{name}_col.png');Image.fromarray(((n*.5+.5)*255+.5).astype(np.uint8)).save(f'{W}/tex/{name}_nor.png')
    o=np.dstack([ao,ro,np.zeros_like(ao) if met is None else met]);Image.fromarray((o*255).clip(0,255).astype(np.uint8)).resize((orm,)*2,Image.LANCZOS).save(f'{W}/tex/{name}_orm.png');print(name,c.shape,'mean',c.mean((0,1)).round(3))
def brick():
    CW,CH=341,128;S=2048;cells=[]
    for n,want,tint in(('factory_brick',44,(1.22,.84,.74)),('red_brick_03',52,(1.0,1.0,1.0))):
        s=4096;h=im(n,'disp.png',s)[...,0];d=lin(im(n,'diff.jpg',s));N=nrm(n,s);arm=im(n,'arm.jpg',s);hi=h-nd.uniform_filter(h,301);sm=nd.gaussian_filter(hi,5);t=np.percentile(sm,42 if n[0]=='f' else 48)
        L,k=nd.label(nd.binary_opening(sm>t,iterations=9));B=[]
        for i,o in enumerate(nd.find_objects(L)):
            y,x=o;hh,ww=y.stop-y.start,x.stop-x.start;f=(L[o]==i+1).mean()
            if 130<hh<330 and 430<ww<1150 and y.start>4 and x.start>4 and y.stop<s-4 and x.stop<s-4 and f>.70:B.append((f,y.start,y.stop,x.start,x.stop))
        B.sort(reverse=True);print(n,len(B),'whole bricks found')
        for q in range(want):
            f,y0,y1,x0,x1=B[q%len(B)];y0+=int((y1-y0)*.05);y1-=int((y1-y0)*.05);x0+=int((x1-x0)*.018);x1-=int((x1-x0)*.018)
            cut=lambda a:np.stack([np.asarray(Image.fromarray(a[y0:y1,x0:x1,i].astype(np.float32)).resize((CW,CH),Image.LANCZOS)) for i in range(a.shape[2])],2)
            c,nn,a=cut(d),cut(N),cut(arm);m=lum(c).mean();c=c/m*(.55*m+.45*.10)*np.array(tint)          # bricks come nearer to one another in brightness; the corners' colour does the rest
            if q>=len(B):c,nn,a=c[::-1,::-1],-nn[::-1,::-1],a[::-1,::-1]                                  # turned half round
            cells.append((c,nn-nn.mean((0,1)),a))
    rng=np.random.default_rng(3);rng.shuffle(idx:=np.arange(96));C=np.zeros((S,S,3),np.float32);X=np.zeros((S,S,2),np.float32);A=np.ones((S,S,3),np.float32)
    for j,i in enumerate(idx):
        r,q=divmod(j,6);x0=round(q*S/6);x1=round((q+1)*S/6);y=r*CH
        for T,k in((C,0),(X,1),(A,2)):T[y:y+CH,x0:x1]=np.stack([np.asarray(Image.fromarray(cells[i][k][...,e]).resize((x1-x0,CH))) for e in range(T.shape[2])],2)
    l=lum(C)[...,None];C=l+(C-l)*.80;C=C/lum(C).mean()*.135;save('brick',np.clip(C*np.array([1.02,.98,.95]),.008,.7),X*1.25,A[...,0],np.clip(A[...,1]*.35+.52,.4,1))
def timber():
    s=2048;a=lin(im('rough_wood','diff.jpg',s));arm=im('rough_wood','arm.jpg',s);save('timber',grade(a,.115,(1.10,.97,.84),.55,1.15),nrm('rough_wood',s,1,1.5),arm[...,0],np.clip(arm[...,1]*.4+.48,.4,1))
def iron():
    s=1024;a=lin(im('rust_coarse_01','diff.jpg',s));arm=im('rust_coarse_01','arm.jpg',s);l=lum(a);m=np.clip((l.mean()*1.05-l)/l.mean()*2.2,0,1);save('iron',grade(a,.075,(1.14,.96,.84),.6,1.2),nrm('rust_coarse_01',s,1,1.4),arm[...,0],np.clip(arm[...,1]*.45+.42-.12*m,.3,1),m*.55)
def dirt():
    s=2048;a=lin(im('brown_mud_dry','diff.jpg',s));b=lum(lin(im('burned_ground_01','diff.jpg',s)))[...,None];arm=im('brown_mud_dry','arm.jpg',s);save('dirt',np.clip(grade(a,.055,(1.03,1.0,.93),.45,.95)*(.55+.45*b/b.mean()),.006,.5),nrm('brown_mud_dry',s,1,1.2),arm[...,0],np.clip(arm[...,1]*.35+.6,.5,1))
def stone():
    s=2048;a=lin(im('rock_surface','diff.jpg',s));arm=im('rock_surface','arm.jpg',s);save('stone',grade(a,.15,(1.0,1.0,.97),.35,.9),nrm('rock_surface',s,1,1.1),arm[...,0],np.clip(arm[...,1]*.4+.45,.35,1))
def sand():
    s=1024;a=lin(im('brown_mud_dry','diff.jpg',s));arm=im('brown_mud_dry','arm.jpg',s);save('sand',grade(a,.20,(1.16,.98,.68),.45,.8),nrm('brown_mud_dry',s,1,.9),arm[...,0],np.clip(arm[...,1]*.2+.78,.6,1))
def grime():                                # what lies on old broken glass: a white map with dust and mud on it, rough where the dust is. Multiplies the colour of the glass
    s=1024;a=lum(lin(im('brown_mud_dry','diff.jpg',s)));b=lum(lin(im('rust_coarse_01','diff.jpg',s)));f=lambda v:(v-np.percentile(v,3))/(np.percentile(v,97)-np.percentile(v,3));d=np.clip(f(b)*.75+f(a)*.5-.32,0,1)**1.2;c=np.array([.95,1,.97])*(1-d[...,None])+np.array([.50,.46,.36])*d[...,None];g=nrm('rock_surface',s,2,.30);save('grime',c.astype(np.float32),g,np.ones_like(d),np.clip(.16+.70*d,0,1),None,512)
{'sand':sand,'grime':grime,'brick':brick,'timber':timber,'iron':iron,'dirt':dirt,'stone':stone}[sys.argv[1]]()
