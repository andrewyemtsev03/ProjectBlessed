# The soil, painted once for this one place (no tile inside the square): 03_soil.py nw|ne|sw|se   the four quarters of the circle, 3.8 mm a pixel
#                                                                        03_soil.py tiles         soil and far land outside, which repeat
# Photographs (CC0) are laid by world position, each twice at different angles, and blended by the masks of plan.py. Straw is drawn stalk by stalk on top.
import os,sys,numpy as np
from PIL import Image,ImageDraw
from scipy.ndimage import map_coordinates,gaussian_filter as G
import plan as p
Image.MAX_IMAGE_PIXELS=None
W=os.environ['W'];os.makedirs(W+'/tex',exist_ok=True);S=int(os.environ.get('SIZE','4096'));EDGE=.12;SPAN=p.HALF+2*EDGE;PX=SPAN/S
lin=lambda c:np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4);srgb=lambda c:np.where(c<=.0031308,c*12.92,1.055*np.clip(c,1e-6,None)**(1/2.4)-.055)
L3=np.array([.2126,.7152,.0722],np.float32);lum=lambda a:a@L3;f4=np.float32;ss=lambda *a:p.ss(*a).astype(f4);no=lambda *a:p.noise(*a).astype(f4)
def fb(x,z,size,seed,n=4,k=.5):                     # p.fbm, worked out on every fourth pixel where its finest lumps are wide enough: ten times faster and no difference to be seen
    q=4 if x.shape[0]>1500 and size/2**(n-1)>.045 else 1
    if q==1:return p.fbm(x,z,size,seed,n,k).astype(f4)
    H,W0=x.shape;v=p.fbm(x[2::q,2::q],z[2::q,2::q],size,seed,n,k).astype(f4);return np.asarray(Image.fromarray(v,'F').resize((W0,H),Image.BILINEAR))
def wide(a,r):
    f=np.fft.rfft2(a);y=np.fft.fftfreq(a.shape[0])[:,None];x=np.fft.rfftfreq(a.shape[1])[None];return np.fft.irfft2(f*np.exp(-2*(np.pi*r)**2*(x*x+y*y)),a.shape).astype(np.float32)
def photo(n,metres,mean,sat,con,bump,px=None):      # a tile: colour (linear, graded to `mean`), slope xy, height 0..1, occlusion, roughness
    k=int(round(metres/(px or PX)));d=f'{W}/dl/{n}/';im=lambda f,m='RGB':Image.open(d+f).convert(m).resize((k,k),Image.LANCZOS)
    c=lin(np.asarray(im('diff.jpg'),np.float32)/255);l=np.maximum(lum(c),2e-4);l=l/wide(l,k*.16);c=np.maximum(c,2e-4);c=c/lum(c)[...,None]*l[...,None];c=lum(c)[...,None]+(c-lum(c)[...,None])*sat;c=np.clip(c,1e-4,None);c=np.exp((np.log(c)-np.log(c).mean((0,1)))*con);c=c/c.mean((0,1))*np.array(mean,np.float32)
    v=np.asarray(im('nor_gl.jpg'),np.float32)/127.5-1;v=v[...,:2]/np.maximum(v[...,2:],.25);v=v-v.mean((0,1));h=np.asarray(Image.open(d+'disp.png').convert('I').resize((k,k),Image.BILINEAR),np.float32);h=h-wide(h,k*.2);h=np.clip(h/(h.std()*5)+.5,0,1);a=np.asarray(im('arm.jpg'),np.float32)/255
    return dict(m=metres,a=np.dstack([c,v*bump,h,a[...,0],a[...,1]]).astype(np.float32))
def lay(t,x,z,turn=0.,dx=0.,dz=0.,grow=1.):         # the tile on the ground, turned and moved. The slopes turn along
    c,s=f4(np.cos(turn)),f4(np.sin(turn));k=t['a'].shape[0];u=((x*c+z*s)/grow+dx)/t['m']*k-.5;v=((-x*s+z*c)/grow+dz)/t['m']*k-.5
    o=np.stack([map_coordinates(t['a'][...,i],[v,u],order=1,mode='grid-wrap').astype(f4) for i in range(8)],-1);gx,gy=o[...,3].copy(),o[...,4].copy();o[...,3]=gx*c+gy*s;o[...,4]=-gx*s+gy*c;return o   # picture up is -z: green points to -z
def mix(a,b,m,soft=.22):                            # what stands higher wins at the seam
    k=ss(.5-soft,.5+soft,m+(b[...,5]-a[...,5])*.55*(4*m*(1-m)))[...,None].astype(f4);a=a*(1-k);a+=b*k;return a
def ash_edge(X,Z,B0):                               # the painted edge of the burn: ragged, with flecks that caught fire ahead of it and tufts it left behind
    n=fb(X,Z,.42,131,5,.66)-.5;f=fb(X,Z,.13,133,3,.6)-.5;return ss(.30,.62,B0+n*1.25+f*.55)*ss(.01,.07,B0)
SOIL=dict(dry=('dry_mud_field_001',3.0,(.104,.068,.043),.95,1.12,1.5),crumb=('farm_soil',2.0,(.070,.044,.028),1.0,1.0,1.5),mud=('brown_mud_03',1.7,(.052,.0355,.025),.9,1.0,1.25),burnt=('burned_ground_01',1.35,(.026,.0205,.0168),.8,1.25,1.2),mat=('withered_grass',2.0,(.27,.19,.108),1.0,1.0,1.4))
def bright(c,k):return c*k[...,None]
if __name__=='__main__' and sys.argv[1]!='tiles':
    q=sys.argv[1];ox=-p.HALF-EDGE if 'w' in q else -EDGE;oz=-p.HALF-EDGE if 'n' in q else -EDGE;v=(np.arange(S)+.5)*PX;X,Z=np.meshgrid((ox+v).astype(np.float32),(oz+v).astype(np.float32))
    M=np.load(W+'/mask/all.npy',mmap_mode='r');n=M.shape[1];gu=(X+15.6)/31.2*n-.5;gv=(Z+15.6)/31.2*n-.5;f=lambda i:map_coordinates(np.asarray(M[i]),[gv,gu],order=1,mode='nearest').astype(f4)
    B,wet,straw,rut,scuff,lane,stub,flat=f(1),f(2),f(3),f(4),f(5),f(6),f(7),f(9);r=np.hypot(X,Z);g=lambda s:map_coordinates(G(np.asarray(M[1]),s),[gv,gu],order=1,mode='nearest');Bb=g(30);B0=g(20);B=ash_edge(X,Z,B0);T={k:photo(n,*a) for k,(n,*a) in SOIL.items()}
    a=mix(lay(T['dry'],X,Z,.3,.4,1.1),lay(T['dry'],X,Z,2.2,1.7,.2,1.18),ss(.42,.58,fb(X,Z,1.7,101,3)))
    crumb=lay(T['crumb'],X,Z);far=np.maximum(np.abs(X),np.abs(Z));b=mix(crumb,mix(lay(T['crumb'],X,Z,1.35,.7,.4,1.12),lay(T['crumb'],X,Z,2.6,.2,.9,.93),ss(.45,.6,fb(X,Z,1.3,103,3))),ss(15.25,14.2,far))
    a=mix(a,b,np.clip(ss(.44,.60,fb(X,Z,2.6,105,3))*.75+ss(11.6,13.2,r)*(1-.5*lane),0,1))
    m=mix(lay(T['mud'],X,Z,.9,.3,.8),lay(T['mud'],X,Z,2.9,1.1,.1,1.25),ss(.44,.56,fb(X,Z,1.5,107,3)))
    trod=np.clip(.55*np.exp(-((r-9.3)/1.9)**2)*ss(.38,.62,fb(X,Z,2.1,109,3))*1.5+.75*wet+.55*rut+.5*lane,0,1);a=mix(a,m,trod)
    del b,m,crumb
    a=mix(a,mix(lay(T['mat'],X,Z,.5),lay(T['mat'],X,Z,2.4,.6,.6,.86),ss(.4,.6,fb(X,Z,.9,111,2))),np.clip(straw*1.02-.22,0,1)*.80,.35)
    c=a[...,:3].copy();c*=(1+.95*(fb(X,Z,4.2,113,3)-.5)+.75*(fb(X,Z,.9,115,4)-.5)+.35*(fb(X,Z,.16,116,2)-.5))[...,None].astype(f4)
    c*=(1+.40*scuff-.10*rut)[...,None];c*=(1-.42*wet)[...,None];c*=np.array([1.02,1,.97],np.float32)
    c=c*(1-.18*ss(.3,1,flat)*ss(13.2,14,r))[...,None]
    d=mix(lay(T['burnt'],X,Z,.2),lay(T['burnt'],X,Z,1.8,.5,.3,1.2),ss(.43,.57,fb(X,Z,1.1,117,3)));core=ss(.45,.95,B);nn=fb(X,Z,.62,119,4)
    dc=lum(d[...,:3])[...,None];dc=d[...,:3]*(1-.70*core[...,None])+dc*np.array([1.10,.98,.88])*(.70*core[...,None]);dc*=(1-.42*core)[...,None]
    aw,al=p.rows(X,Z);thin=fb(aw*1.7,al*.9,.30,121,4);speck=no(X,Z,.035,122)*.5+no(X,Z,.014,123)*.5;edge=np.clip(1-np.abs(B-.62)/.38,0,1)     # pale ash lies thin, in streaks along the old rows, and as a fine line where the fire stopped
    row=.5+.5*np.cos(aw/.18*2*np.pi);dc*=(1-.42*core*ss(.55,.95,row+.5*(nn-.5))*ss(.35,.6,no(X,Z,.07,129)))[...,None];ash=np.clip(ss(.50,.86,thin*.42+nn*.58+.05*np.sin(aw/.36*2*np.pi))*.42+.34*edge*ss(.42,.6,thin),0,1)*ss(.2,.7,B)*(.35+.9*speck)*(.45+1.1*(1-d[...,5]));dc=dc*(1-ash[...,None]*.6)+ash[...,None]*np.array([.115,.099,.085])*(.6+.8*d[...,5:6])
    d[...,:3]=dc;a[...,:3]=c;a=mix(a,d,np.clip(B*1.25+(nn-.5)*.5*(B>.02),0,1))
    scorched=ss(.0,.62,Bb)*(1-B)*(.45+.75*nn);a[...,:3]*=(1-scorched[...,None]*np.array([.30,.42,.50]))      # browned before it burnt
    # straw: tufts of stalks that lie about the same way, thick where the plan says so
    R=np.random.default_rng({'nw':1,'ne':2,'sw':3,'se':4}[q]);A=2;k=S*A;pal=np.array([(.46,.335,.185),(.38,.262,.135),(.30,.195,.098),(.52,.41,.255),(.23,.145,.075),(.34,.27,.185)]);col=Image.new('RGB',(k,k));cov=Image.new('L',(k,k));sh=Image.new('L',(S,S));nx=Image.new('L',(k,k),128);ny=Image.new('L',(k,k),128);D=[ImageDraw.Draw(i) for i in (col,cov,sh,nx,ny)]
    far=np.maximum(np.abs(X),np.abs(Z));dens=(straw**1.3*560+75*(r<12.2)*(1-B)*(.3+1.4*ss(.35,.65,fb(X,Z,1.4,125,3)))+150*B*(.35+1.3*ss(.4,.6,fb(X,Z,.5,127,3)))+3*(r>12))*(1-.8*ss(14.2,15.3,far));dm=dens[::8,::8];cum=np.cumsum(dm.ravel()*(PX*8)**2/5.);tot=int(cum[-1]);I=np.searchsorted(cum,np.sort(R.random(tot))*cum[-1]);R.shuffle(I);w8=dm.shape[1];cnt=0
    bs=B[::8,::8];rs=rut[::8,::8];sm=straw[::8,::8]
    for i in I:
        yy,xx=divmod(int(i),w8);cx=(xx+R.random())*8;cy=(yy+R.random())*8;th=R.random()*np.pi*2;bb=bs[yy,xx]
        if R.random()<.35:th=p.ROWS-np.pi/2+R.normal(0,.35)
        lone=R.random()<.55;spread=.30 if lone else .075;turn=1.6 if lone else .5
        for _ in range(R.integers(2,9)):
            if rs[yy,xx]>.5 and R.random()<.6:continue
            t=th+R.normal(0,turn);l=(R.gamma(3.2,.034)*(.45 if R.random()<.45 else 1)+.02)/PX*(.55 if bb>.4 else 1);x=cx+R.normal(0,spread)/PX;y=cy+R.normal(0,spread)/PX;e=R.normal(0,.22);dx,dy=np.cos(t),np.sin(t);ex,ey=np.cos(t+e),np.sin(t+e);P=[(x-dx*l*.5,y-dy*l*.5),(x,y),(x+ex*l*.5,y+ey*l*.5)];wd=R.uniform(.0036,.0078)/PX*A
            c0=pal[R.integers(len(pal))]*R.uniform(.62,1.12)
            if R.random()<bb*1.35:q9=R.random();c0=np.array([.017,.014,.012])*R.uniform(.5,1.6) if q9<.50 else np.array([.075,.045,.026])*R.uniform(.6,1.5) if q9<.84 else np.array([.20,.18,.16])*R.uniform(.6,1)
            elif rs[yy,xx]>.4 or R.random()<.25:c0=c0*np.array([.55,.50,.46])
            Q=[(u*A,w*A) for u,w in P];cs=tuple(int(u) for u in srgb(c0)*255);D[2].line([(u+1.4,w+1.6) for u,w in P],fill=int(R.uniform(110,200)),width=max(2,int(wd/A+2)));D[0].line(Q,fill=cs,width=max(2,round(wd)));D[1].line(Q,fill=255,width=max(2,round(wd)))
            o=max(1.,wd*.32);sx,sy=-dy,dx;hw=max(1,round(wd*.5))
            for g in (-1,1):q2=[(u+sx*o*g,w+sy*o*g) for u,w in Q];D[3].line(q2,fill=int(128+88*sx*g),width=hw);D[4].line(q2,fill=int(128-88*sy*g),width=hw)
            cnt+=1
    print(q,'stalks',cnt);dn=lambda i:np.asarray(i.resize((S,S),Image.BOX),np.float32)/255
    cv=dn(cov);co=lin(dn(col)/np.maximum(cv,.02)[...,None]).clip(0,1);sha=G(np.asarray(sh,np.float32)/255,1.1);keep=1-.6*np.clip(wet,0,1);cv=cv*keep
    a[...,:3]*=(1-.55*sha*(1-cv))[...,None];a[...,:3]=a[...,:3]*(1-cv[...,None])+co*cv[...,None];a[...,3]=a[...,3]*(1-cv)+(dn(nx)-.502)*2.6*keep;a[...,4]=a[...,4]*(1-cv)+(dn(ny)-.502)*2.6*keep;a[...,6]*=(1-.35*sha*(1-cv))*(1-.35*B);a[...,7]=a[...,7]*(1-cv)+.62*cv
    cavity=np.clip(1+(a[...,5]-.5)*.55,.6,1.3);a[...,:3]*=cavity[...,None]
    N=np.dstack([a[...,3],a[...,4],np.ones_like(B)]);N[...,:2]*=((1-.35*wet)*(1+1.1*B))[...,None];N/=np.linalg.norm(N,axis=2,keepdims=True)
    ro=np.clip(a[...,7]*.45+.50-.34*wet-.10*rut+.12*B,.30,1);u8=lambda v:(v*255+.5).clip(0,255).astype(np.uint8)
    Image.fromarray(u8(srgb(a[...,:3].clip(.004,.85)))).save(f'{W}/tex/{q}_col.png',compress_level=1);Image.fromarray(u8(N*.5+.5)).save(f'{W}/tex/{q}_nor.png',compress_level=1);Image.fromarray(u8(np.dstack([a[...,6].clip(0,1),ro,np.zeros_like(ro)]))).resize((S//2,S//2),Image.BOX).save(f'{W}/tex/{q}_orm.png',compress_level=1);print(q,lum(a[...,:3]).mean())
elif __name__=='__main__':
    def save(n,a,s):
        u8=lambda v:(v*255+.5).clip(0,255).astype(np.uint8);N=np.dstack([a[...,3],a[...,4],np.ones(a.shape[:2])]);N/=np.linalg.norm(N,axis=2,keepdims=True)
        Image.fromarray(u8(srgb((a[...,:3]*np.clip(1+(a[...,5:6]-.5)*.55,.6,1.3)).clip(.004,.85)))).save(f'{W}/tex/{n}_col.png');Image.fromarray(u8(N*.5+.5)).save(f'{W}/tex/{n}_nor.png');Image.fromarray(u8(np.dstack([a[...,6],np.clip(a[...,7]*.45+.5,.3,1),a[...,6]*0]))).resize((s//2,s//2),Image.BOX).save(f'{W}/tex/{n}_orm.png')
    n,*k=SOIL['crumb'];save('soil',photo(n,*k,px=2/2048)['a'],2048)
    # far land: cut stubble from a long way off. Drawn along the rows, no more than a tone
    k=1024;t=photo('withered_grass',2.,(.30,.215,.125),.9,.8,1.,px=2/k)['a'];rng=np.random.default_rng(4);st=rng.random((k,k)).astype(np.float32);F=np.fft.rfft2(st);y=np.fft.fftfreq(k)[:,None];x=np.fft.rfftfreq(k)[None];st=np.fft.irfft2(F*np.exp(-(y*k/9)**2-(x*k/230)**2),st.shape);st=st/st.std();t[...,:3]*=np.clip(1+.16*st,.5,1.6)[...,None];save('far',t,k)
