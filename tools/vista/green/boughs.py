# The leaf pictures of the trees, the turf and the reeds, out of the painted cut-outs in art/.   python boughs.py <out folder>
#   fig, mangrove: sixteen twigs and boughs, laid of the painted sprays, each leaning its own way in the map of normals | turf: a row of four moss mats, under it six tufts | reed: six reeds | bark: the wood of the drawn limbs
import sys,os,math,numpy as np
from PIL import Image,ImageFilter
out=sys.argv[1];art=os.path.join(os.path.dirname(os.path.abspath(__file__)),'art');os.makedirs(out,exist_ok=True)
def cut(name,lo=.30,hi=.72):# the pale haze round a cut-out goes
    a=np.asarray(Image.open(os.path.join(art,name+'.webp')).convert('RGBA'),'f4')/255;a=a.copy();a[...,3]=np.clip((a[...,3]-lo)/(hi-lo),0,1);return a
def im(a):return Image.fromarray((np.clip(a,0,1)*255+.5).astype('u1'))
def blur(l,r):# three passes of a running mean, like a bell
    k=max(1,round(r));
    for _ in range(3):
        for ax in(0,1):
            p=[(0,0),(0,0)];p[ax]=(k+1,k);q=np.cumsum(np.pad(l,p,'edge'),ax,dtype='f8');w=2*k+1;l=((q[w:]-q[:-w]) if ax==0 else (q[:,w:]-q[:,:-w])).astype('f4')/w
    return l
def bleed(c,a,n=7):# colour runs on under what is cut away
    w=(a>.5).astype('f4');acc=c*w[...,None];res=c.copy();done=w>0
    for k in range(n):
        r=2**k;b=np.stack([blur(acc[...,i],r) for i in range(3)],-1);s=blur(w,r);m=(~done)&(s>.02);res[m]=b[m]/s[m][...,None];done|=m
    res[~done]=(c*w[...,None]).sum((0,1))/w.sum();return res
def relief(c,a,k=1.6,r=1.2):
    l=blur(c.mean(-1),r);gy,gx=np.gradient(l);return -gx*k*8,gy*k*8
def write(name,c,a,nx,ny,mx=.75):
    im(np.dstack([bleed(c,a),a])).save(f'{out}/{name}_c.png');nx=np.clip(nx*(a>.3),-mx,mx);ny=np.clip(ny*(a>.3),-mx,mx);n=np.dstack([nx,ny,np.ones_like(nx)]);n/=np.linalg.norm(n,axis=-1,keepdims=True);im(n*.5+.5).save(f'{out}/{name}_n.png');print(name,c.shape[:2],'covered %.2f'%(a>.36).mean())
def tone(c,sat,gain,mul=(1,1,1)):
    g=c.mean(-1,keepdims=True);return np.clip((g+(c-g)*sat)*gain*np.array(mul,'f4'),0,1)
def fans(name,src,seed,sat,gain,mul):
    # sixteen twigs in a square of four by four, each from its foot (bottom, middle) upward: two rows of single painted sprays, two rows of boughs, a dark twig with seven to nine small sprays along it
    a=cut(src);h=a.shape[0]//2;S=[im(a[y:y+h,x:x+h]) for y in(0,h) for x in(0,h)];S=[s.crop(s.getbbox()) for s in S];W=2048;K=512;C=np.zeros((W,W,3),'f4');A=np.zeros((W,W),'f4');NX=np.zeros((W,W),'f4');NY=np.zeros((W,W),'f4');R=np.random.default_rng(seed)
    def put(cell,px,py,ang,size,bright):# foot at px,py of the cell, ang degrees from upright, size of the cell
        s=S[R.integers(4)];k=size*K/s.height;p=s.resize((max(1,int(s.width*k)),max(1,int(s.height*k))),Image.LANCZOS)
        if R.random()<.5:p=p.transpose(Image.FLIP_LEFT_RIGHT)
        L=Image.new('RGBA',(p.width*2,p.height*2));L.paste(p,(p.width//2,0));L=L.rotate(-ang,Image.BICUBIC,expand=True);X,Y=(cell%4)*K,(cell//4)*K;ox,oy=int(X+px*K-L.width/2),int(Y+py*K-L.height/2);l=np.asarray(L,'f4')/255
        x0,y0=max(ox,X+3),max(oy,Y+3);x1,y1=min(ox+L.width,X+K-3),min(oy+L.height,Y+K-3)
        if x1<=x0 or y1<=y0:return
        l=l[y0-oy:y1-oy,x0-ox:x1-ox];sl=(slice(y0,y1),slice(x0,x1));m=l[...,3:];sd=blur(l[...,3],6);C[sl]*=(1-.42*sd[...,None]*(1-m));C[sl]=C[sl]*(1-m)+l[...,:3]*bright*m;A[sl]=np.maximum(A[sl],l[...,3]);t=math.radians(ang)
        NX[sl]=NX[sl]*(1-m[...,0])+math.sin(t)*.42*m[...,0];NY[sl]=NY[sl]*(1-m[...,0])+math.cos(t)*.30*m[...,0]
    for q in range(8):put(q,.5,.99,R.uniform(-7,7),R.uniform(.90,.98),1.0);put(q,.5,.90,R.uniform(-38,38),.52,1.05)
    for q in range(8,16):
        bend=R.uniform(-.10,.10);X,Y=(q%4)*K,(q//4)*K
        for i in range(140):# the twig
            t=i/139;cx=int(X+(.5+bend*math.sin(t*3))*K);cy=int(Y+(.985-t*.62)*K);w=max(1,round(5*(1-t*.7)));C[cy-1:cy+2,cx-w:cx+w+1]=(.22,.17,.12);A[cy-1:cy+2,cx-w:cx+w+1]=1
        n=R.integers(4,6)
        for i in range(n):
            t=.10+.62*i/(n-1)
            for side in(-1,1):
                if R.random()<.12:continue
                put(q,.5+bend*math.sin(t*3),.97-t*.62,side*R.uniform(46,74)*(1-.45*t),R.uniform(.34,.44)*(1-.25*t),R.uniform(.80,.95)+.1*t)
        put(q,.5+bend*math.sin(2.4),.52,R.uniform(-12,12),.47,1.05)
    C=tone(C,sat,gain,mul);gx,gy=relief(C,A);write(name,C,A,NX+gx,NY+gy)
J=sys.argv[2].split(',') if len(sys.argv)>2 else ['fig','mangrove','turf','reed','bark']
if 'fig' in J:fans('fig','fig-leaves',3,.84,1.32,(1.05,1,.92))
if 'mangrove' in J:fans('mangrove','mangrove-leaves',5,.80,1.16,(1.0,1,.96))
if 'turf' in J:
    C=np.zeros((1024,2048,3),'f4');A=np.zeros((1024,2048),'f4');m=cut('moss-mats');h=m.shape[0]//2
    for q in range(4):
        y,x=(q//2)*h,(q%2)*h;t=np.asarray(im(m[y:y+h,x:x+h]).resize((508,508),Image.LANCZOS),'f4')/255;C[2:510,512*q+2:512*q+510]=tone(t[...,:3],.70,.80,(1.02,.97,1));A[2:510,512*q+2:512*q+510]=t[...,3]
    g=cut('grass-tufts',.20,.60);w=g.shape[1]//6
    for q in range(6):
        t=im(g[:,q*w:(q+1)*w]);b=t.getbbox();t=t.crop((0,b[1],w,b[3])).resize((337,508),Image.LANCZOS);t=np.asarray(t,'f4')/255;x=int(q*2048/6)+2;C[514:1022,x:x+337]=tone(t[...,:3],.74,.84,(1.04,.97,1));A[514:1022,x:x+337]=t[...,3]
    gx,gy=relief(C,A,1.3);write('turf',C,A,gx,gy)
if 'reed' in J:
    g=cut('reeds',.20,.60);w=g.shape[1]//6;C=np.zeros((1024,1536,3),'f4');A=np.zeros((1024,1536),'f4')
    for q in range(6):
        t=im(g[:,q*w:(q+1)*w]);b=t.getbbox();t=np.asarray(t.crop((0,b[1],w,b[3])).resize((w,1020),Image.LANCZOS),'f4')/255;t[:,:2,3]=0;t[:,-2:,3]=0;l=t[...,:3].mean(-1);hd=np.clip((.30-np.linspace(0,1,1020))/.05,0,1)[:,None]*(1 if q<5 else 0);t[...,3]*=1-hd*np.clip((blur(l,5)*1.0-l)/.05,0,1)# between the plumes of a head one sees through
        C[2:1022,q*w:(q+1)*w]=tone(t[...,:3],.86,.80);A[2:1022,q*w:(q+1)*w]=t[...,3]
    gx,gy=relief(C,A,1.3);write('reed',C,A,gx,gy)
if 'bark' in J:
    c=np.asarray(Image.open(os.path.join(art,'fig-bark.webp')).convert('RGB').resize((1024,1024),Image.LANCZOS),'f4')/255;n=128;r=np.linspace(0,1,n)[:,None,None]# its ends run into each other
    for ax in(0,1):
        c=np.swapaxes(c,0,1) if ax else c;d=c[:-n].copy();d[:n]=c[:n]*r+c[-n:]*(1-r);c=np.swapaxes(d,0,1) if ax else d
    c=tone(np.asarray(im(c).resize((1024,1024),Image.LANCZOS),'f4')/255,.72,.80);gx,gy=relief(c,np.ones(c.shape[:2]),3.,2.);im(c).save(out+'/bark_c.png');v=np.dstack([np.clip(gx,-1,1),np.clip(gy,-1,1),np.ones_like(gx)]);v/=np.linalg.norm(v,axis=-1,keepdims=True);im(v*.5+.5).save(out+'/bark_n.png')
