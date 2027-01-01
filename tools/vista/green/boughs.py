# The leaf pictures of the trees, the turf and the reeds, out of the painted cut-outs in art/.   python boughs.py <out folder>
#   fig, mangrove: four boughs in a square, each laid of many painted sprays, the lower ones darker, each leaning its own way in the map of normals | turf: a row of four moss mats, under it six tufts | reed: six reeds | bark: the wood of the drawn limbs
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
def bough(name,src,size,rings,seed,sat,gain,mul):
    a=cut(src);h=a.shape[0]//2;S=[im(a[y:y+h,x:x+h]) for y in(0,h) for x in(0,h)];S=[s.crop(s.getbbox()) for s in S];W=2048;C=np.zeros((W,W,3),'f4');A=np.zeros((W,W),'f4');NX=np.zeros((W,W),'f4');NY=np.zeros((W,W),'f4');R=np.random.default_rng(seed)
    for q in range(4):
        cx,cy=512+1024*(q%2),512+1024*(q//2);c0=R.uniform(0,6.28);B=[math.ceil(0),]
        for far,n,sh in rings:# far: how far from the middle a spray's foot stands, n sprays, sh how bright
            for i in range(n):
                t=c0+6.283*(i+R.uniform(-.28,.28))/n;c0+=1.1/n;s=S[R.integers(4)];k=size*R.uniform(.86,1.12)*1024/s.height;p=s.resize((int(s.width*k),int(s.height*k)),Image.LANCZOS)
                if R.random()<.5:p=p.transpose(Image.FLIP_LEFT_RIGHT)
                L=Image.new('RGBA',(p.width*2,p.height*2));L.paste(p,(p.width//2,0));ang=math.degrees(t)-90;L=L.rotate(ang,Image.BICUBIC,expand=True)# its foot is the middle of L
                f=far*1024*R.uniform(.8,1.2);ox,oy=int(cx+math.cos(t)*f-L.width/2),int(cy-math.sin(t)*f-L.height/2);l=np.asarray(L,'f4')/255
                x0,y0=max(ox,cx-508),max(oy,cy-508);x1,y1=min(ox+L.width,cx+508),min(oy+L.height,cy+508);l=l[y0-oy:y1-oy,x0-ox:x1-ox];sl=(slice(y0,y1),slice(x0,x1));m=l[...,3:]
                sd=np.asarray(im(np.pad(l[...,3],0)).filter(ImageFilter.GaussianBlur(9)),'f4')/255;C[sl]*=(1-.34*sd[...,None]*(1-m))# shade on what lies under it
                b=sh*R.uniform(.86,1.10);C[sl]=C[sl]*(1-m)+l[...,:3]*b*m;A[sl]=np.maximum(A[sl],l[...,3]);e=.34;NX[sl]=NX[sl]*(1-m[...,0])+math.cos(t)*e*m[...,0];NY[sl]=NY[sl]*(1-m[...,0])+math.sin(t)*e*m[...,0]
    C=tone(C,sat,gain,mul);gx,gy=relief(C,A);write(name,C,A,NX+gx,NY+gy)
J=sys.argv[2].split(',') if len(sys.argv)>2 else ['fig','mangrove','turf','reed','bark']
if 'fig' in J:bough('fig','fig-leaves',.27,[(.225,6,.80),(.15,6,.88),(.07,7,.94),(.0,6,.98),(-.08,5,1.03)],3,.84,.96,(1.04,1,.94))
if 'mangrove' in J:bough('mangrove','mangrove-leaves',.36,[(.13,5,.84),(.06,6,.90),(-.02,5,.96),(-.11,4,1.04)],5,.78,.84,(1.0,1,.98))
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
