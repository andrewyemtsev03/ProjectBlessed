# THE FACE OF THE WATCHER'S HOUSE, carved by hand as heights: once as the drowned giant's (drowned_face), and after it the white masks whose eyes open from first to last.   python watch_face.py <out folder>     then   node watch.mjs <out folder>
#   u: across, 1 = half the width of the face. v: down the face from the root of the nose, in the same measure: eyes .55, tip of the nose 1.24, mouth 1.68, chin 2.3, the band over the brow -.82 to -1.25
import sys,math,json,numpy as np
from scipy import ndimage as nd
from PIL import Image
OUT=sys.argv[1];cl=lambda x,a=0.,b=1.:np.clip(x,a,b)
def ss(a,b,x):t=cl((x-a)/(b-a));return t*t*(3-2*t)
def smax(a,b,k):return np.maximum(a,b)+np.maximum(k-abs(a-b),0)**2/(4*k)
G=lambda x,s:np.exp(-(x/s)**2)
def noise(shape,cell,seed):r=np.random.default_rng(seed);h,w=shape;cy,cx=(cell if isinstance(cell,tuple) else (cell,cell));g=r.normal(size=(int(h/cy)+4,int(w/cx)+4));y=np.arange(h)/cy+1;x=np.arange(w)/cx+1;return nd.map_coordinates(g,np.meshgrid(y,x,indexing='ij'),order=3,mode='nearest').astype('f4')*.8
VV=np.linspace(-2.2,3.6,600);WW=nd.gaussian_filter1d(np.interp(VV,[-2.2,-1.6,-.9,-.2,.35,.75,1.2,1.6,1.95,2.2,2.36,2.6,3.6],[.55,.80,.90,.93,.965,1.,.94,.83,.67,.50,.40,.36,.36]),7);wide=lambda v:np.interp(v,VV,WW)
def face(u,v,eye=(0.,0.),mouth=0.,brow=0.,full=0.):# heights; eye: how far the left and the right of the picture stand open, 0 to 1. Returns height, holes
    a=abs(u);w=np.maximum(wide(v),full);q=a/w;h=.64*np.maximum(0,1-cl(q)**2.5)**.58-.07*((v-.75)/1.5)**2-1.2*np.maximum(q-1,0)-(1.9*np.maximum(v-2.30,0)+.05*ss(2.15,2.32,v) if not full else 0)
    lift=brow*.10
    # the bone over the eyes: hangs over them, its lower edge sharp
    vb=.19-lift-.17*np.sin(cl((a-.06)/.80)*np.pi)*(.75+brow*.4)+.16*ss(.60,.95,a);d=v-vb;h=h+.150*np.where(d<0,G(d,.20),G(d,.060))*ss(.03,.16,a)*ss(.96,.70,a);h=h-.030*G(u,.07)*G(v-.06,.10)
    # sockets, ball, lids
    ex=(a-.405)/.265;h=h-.185*np.exp(-((a-.40)/.27)**2-((v-.50)/.185)**2)-.07*np.exp(-((a-.17)/.07)**2-((v-.50)/.13)**2)
    rb=cl(1-ex**2-((v-.530)/.205)**2);h=h+.165*np.sqrt(rb);op=np.where(u<0,eye[0],eye[1]);arch=cl(1-ex**2);shut=.630+.085*arch
    up=shut-op*(.245*arch**.6);lo=shut+op*.055*arch;hole=ss(-.006,.006,np.minimum(v-up,lo-v)-.004*(op<.3))*(arch>.02)*(op>0)
    h=h-.040*G(v-shut,.013)*ss(0,.12,arch)*(op<=0)+.022*G(v-up+.030,.024)*ss(0,.2,arch)+.018*G(v-lo-.030,.026)*ss(0,.2,arch)-.026*G(v-(up-.115-.02*arch),.017)*ss(.0,.25,arch)*(1-.5*op)-.022*G(v-(shut+.085+.03*arch),.022)*ss(0,.5,arch)
    # nose
    p=np.interp(v,[-.05,.10,.50,.95,1.20,1.28,1.38,1.5],[.00,.055,.13,.265,.345,.27,.03,0]);p=p if np.ndim(p)==0 else nd.gaussian_filter1d(p,2,axis=0);s=np.interp(v,[0,.5,1.0,1.24,1.4],[.085,.105,.135,.155,.15]);h=h+p*(.55*np.exp(-(a/s)**4)+.45*np.exp(-(a/(s*1.5))**2))
    h=h+.120*np.exp(-((a-.185)/.072)**2-((v-1.245)/.085)**2)-.030*G(a-.285,.022)*np.exp(-((v-1.24)/.11)**2)-.13*np.exp(-((a-.095)/.050)**2-((v-1.345)/.030)**2)
    # cheek bones, the hollow under them, the fold from nose to mouth
    h=h+.075*np.exp(-((a-.64)/.25)**2-((v-.90)/.19)**2)-.060*np.exp(-((a-.62)/.20)**2-((v-1.45)/.26)**2);vf=(v-1.24)/.56;h=h-.024*G(a-(.27+.20*cl(vf)**1.1),.045)*ss(0,.3,vf)*ss(.95,.45,vf)
    # mouth
    vm=1.690+.018*G(u,.06)-.016*G(a-.13,.07)+.006*(a/.36)**2;up_=vm-mouth*.05*cl(1-(a/.30)**2);lo_=vm+mouth*.16*cl(1-(a/.30)**2);k=ss(.39,.26,a);h=h+.085*np.exp(-(a/.40)**2-((v-1.66)/.27)**2);h=h-.022*G(u,.030)*ss(1.38,1.46,v)*ss(1.62,1.56,v)
    h=h+.080*k*np.exp(-((v-up_+.055-.018*G(a-.07,.06))/.046)**2)+.105*ss(.33,.18,a)*np.exp(-((v-lo_-.072)/.058)**2)-.03*G(v-1.565,.03)*k-.062*k*G(v-vm,.014)*(mouth<=0)-.050*np.exp(-((a-.385)/.050)**2-((v-1.70)/.05)**2)-.070*np.exp(-(a/.28)**2-((v-1.925)/.055)**2)
    hm=ss(-.008,.008,np.minimum(v-up_,lo_-v))*(mouth>0);h=h+.110*np.exp(-(a/.24)**2-((v-2.10)/.155)**2)
    return h,np.maximum(hole,hm)
def occl(h,sizes,px):# how deep a place lies among its neighbours, in several sizes
    o=0
    for s,k in sizes:o=o+k*cl((nd.gaussian_filter(h,s/px)-h)/(s*.55),-.6,1.)
    return o
def relief(h,px,soft):# the corner's own normal comes from the soft form, the rest goes into the picture
    b=nd.gaussian_filter(h,soft/px);gy,gx=np.gradient(h,px);by,bx=np.gradient(b,px);r=-(gx-bx);g=(gy-by);n=np.stack([r,g,np.ones_like(r)],-1);n/=np.linalg.norm(n,axis=-1,keepdims=True);N=np.stack([-bx,np.ones_like(bx),-by],-1);return n,N/np.linalg.norm(N,axis=-1,keepdims=True)
def save(name,c,n):Image.fromarray((cl(np.where(c<=.0031308,c*12.92,1.055*np.maximum(c,1e-6)**(1/2.4)-.055))*255+.5).astype('u1')).save(f'{OUT}/{name}_c.png');Image.fromarray((cl(n*.5+.5)*255+.5).astype('u1')).save(f'{OUT}/{name}_n.png')
# ---- THE DROWNED ONE. 1 = 2.5 m; 0 is the water, +z the chin and the eye's side
def drowned():
    S=2.5;K=.50;W,H=1216,2304;X0,X1,Z0,Z1=-3.40,3.40,-4.90,7.98;px=(X1-X0)/W;x=X0+(np.arange(W)+.5)*px;z=Z0+(np.arange(H)+.5)*(Z1-Z0)/H;X,Z=np.meshgrid(x,z);sh=X.shape
    warp=noise(sh,420,1)*.012;u=X/S+warp+.010*np.sin(Z*.9);v=Z/S+noise(sh,420,2)*.012;a=abs(u);w=wide(v)
    f,hole=face(u,v,(0.,.34));f=f-.05*ss(.2,-.9,v)**2
    # the band: three strands, each over one and under the next
    vb=v+1.035-.10*u*u;t=vb/.215;th=u*9.5;br=-9.
    for k in range(3):q=th+k*2.0944;c=.60*np.sin(q);e=np.sqrt(cl(1-((t-c)/.36)**2));br=np.maximum(br,np.where(e>0,.075*e+.045*np.cos(2*q),-.03))
    br=np.maximum(br,-.02);rim=np.maximum(G(t-1.02,.13),G(t+1.02,.13))*.075;dome=.64*np.maximum(0,1-cl(a/1.02)**2.6)**.58-.07*((v-.75)/1.5)**2-1.2*np.maximum(a/1.02-1,0);band=dome+.055+np.maximum(br,rim);inb=ss(1.18,1.08,abs(t));f=f*(1-inb)+band*inb
    # hair: back over the crown, and in long locks down both sides of the face to the shoulders
    fl=(a-w);wav=.09*np.sin(v*2.3+np.sign(u)*.8)+.04*np.sin(v*5.1+a*3);lock=(fl+wav)*15;rg=.5+.5*np.sin(lock*2.0+1.1*np.sin(v*1.7));fine=.5+.5*np.sin(lock*9+3*np.sin(v*3.1+lock));side=.40-.95*((fl-.14+wav*.5)/.55)**2+.075*rg**.7+.018*fine;side=np.where((v>-.86),side-.10*ss(1.2,3.,v),-9);side=side*1.-.5*ss(.08,-.10,fl)
    top_=dome-.02+.055*(.5+.5*np.sin(u*21+1.6*np.sin(v*2.2)))**.7+.015*np.sin(u*95+4*np.sin(v*3));top_=np.where(v<-1.25,top_,-9.);f=smax(f,np.maximum(side,-3),.05);f=np.where(v<-1.27,np.maximum(top_,f-.2),f)
    # the throat, and the collar of the cloak
    nk=.27*np.sqrt(cl(1-(a/.66)**2))-.02+.035*G(a-.24-.10*(3.-v),.05)-.5*np.maximum(a-.66,0);nk=np.where(v>1.7,nk-.35*ss(2.45,1.9,v),-9);cv=v-2.62-.55*a;co=np.where(v>2.2,.33+.10*np.exp(-(cv/.07)**2)+.07*np.exp(-((cv-.26)/.08)**2)+.05*np.sin((v+a*.8)*9)*ss(.3,.5,cv)-.10*a,-9);co=np.where(cv>-.12,co-.30*ss(0,-.12,cv),-9);f=smax(f,nk,.03);f=smax(f,co,.04)
    y=f*S*K
    # what the years did: dull edges, pits, a crack from the band through the open eye to the jaw, a flake gone from the brow
    y=nd.gaussian_filter(y,.010/px);rough=noise(sh,60,5)*.5+noise(sh,24,6)*.3+noise(sh,9,7)*.2;y=y+.014*rough*(1-.4*inb);pit=ss(1.15,1.75,noise(sh,11,8));y=y-.018*pit
    cx=.415+.05*np.sin(v*3.1)+.028*noise(sh,(70,4000),9)+.014*noise(sh,(20,4000),10);cw=.010*(1.1+.5*noise(sh,(160,4000),11));cr=ss(1.,.3,abs(u-cx)/np.maximum(cw,.004))*ss(-1.25,-1.1,v)*ss(1.75,1.5,v)*(1-hole);y=y-.07*cr;step=ss(0,.03,u-cx)*ss(-1.0,-.8,v)*ss(.1,-.05,v);y=y-.018*step
    fk=ss(0,.05,.17-np.hypot((u+.60)*.8,(v+.18)*1.2)+.05*noise(sh,50,12));y=y-.045*fk*(1+.35*noise(sh,20,13))
    y=y-.22*hole;top=np.quantile(y,.99995);y=y-top-.25# the tip of the nose lies a forearm under the water
    # silt: lies on what is level, fills the corners, and takes over outside
    bed=-1.80+.10*noise(sh,300,14)+.022*np.sin((Z*.8+X*.35+noise(sh,260,15)*.5)*9)+.55*ss(6.2,7.9,Z)*0;bed=bed-.5*ss(3.0,3.4,abs(X))-.5*ss(7.3,7.95,Z)-.5*ss(-4.3,-4.9,Z);raw=y;drift=-1.06+.13*noise(sh,210,16)-.30*ss(0,2.4,abs(X)/1.)*0;y=smax(y,bed,.10);silt=ss(.05,-.03,raw-bed)
    # colour
    oc=occl(y,((.03,.5),(.10,.55),(.35,.50)),px);form=oc;m=(.5+.28*noise(sh,130,20)+.22*noise(sh,45,21));base=np.array([.55,.505,.405])*(.80+.34*m[...,None]);lich=ss(.55,1.1,noise(sh,34,22)+.35*noise(sh,12,23));base=base*(1-lich[...,None]*.5)+np.array([.74,.71,.62])*lich[...,None]*.5;c=base*(1.06-1.25*cl(oc))[...,None]+base*.25*cl(-oc)[...,None]
    gy=np.gradient(nd.gaussian_filter(y,2),px,axis=0);gx=np.gradient(nd.gaussian_filter(y,2),px,axis=1);flat=1/np.sqrt(1+gx*gx+gy*gy);alg=cl(ss(.1,.9,cl(oc)*1.5+.45*noise(sh,70,24))*.9+ss(1.0,1.7,noise(sh,90,25))*.6)*(1-silt);c=c*(1-alg[...,None]*.72)+np.array([.085,.105,.040])*alg[...,None]*.72
    lay=ss(.93,.99,flat)*ss(-.35,-.9,y)*ss(-.3,.5,noise(sh,55,26))*.55*(1-hole);lay=np.maximum(lay,silt);sand=np.array([.52,.475,.36])*(.86+.16*noise(sh,40,27)*.6+.05*noise(sh,5,28))[...,None];c=c*(1-lay[...,None])+sand*lay[...,None];c=c*(1-.80*cr[...,None]);c=c*(1-hole[...,None])+np.array([.004,.005,.005])*hole[...,None]
    line=hole*0+ss(.085,.045,abs(v-(.630+.085*cl(1-((a-.405)/.265)**2))))*ss(0,.1,cl(1-((a-.405)/.265)**2))*(u<0);line=np.maximum(line,.55*ss(.07,0,abs(v-.20+.17*np.sin(cl((a-.06)/.80)*np.pi)*.75-.085))*ss(.1,.2,a)*ss(.80,.66,a));c=c*(1-.95*line[...,None])
    n,N=relief(y,px,.05);save('drowned',c,n);st=6;iy=np.minimum(np.arange(0,H+st,st),H-1);ix=np.minimum(np.arange(0,W+st,st),W-1);IY,IX=np.meshgrid(iy,ix,indexing='ij');g=nd.gaussian_filter(y,2.);P=np.stack([x[IX],g[IY,IX],z[IY]],-1);return grid(P,N[IY,IX],np.stack([(IX+.5)/W,(IY+.5)/H],-1))
def grid(P,N,U,flip=False):
    a,b=P.shape[:2];o=(np.arange(a-1)[:,None]*b+np.arange(b-1)).ravel();I=np.concatenate([np.stack([o,o+b,o+1],1),np.stack([o+1,o+b,o+b+1],1)]);I=I[:,::-1] if flip else I;return dict(P=P.reshape(-1,3),N=N.reshape(-1,3),U=U.reshape(-1,2),C=np.ones((a*b,3)),I=I)
def join(L):
    o=0;r={k:[] for k in'PNUCI'}
    for m in L:
        for k in'PNUC':r[k].append(m[k])
        r['I'].append(m['I']+o);o+=len(m['P'])
    return{k:np.concatenate(v) for k,v in r.items()}
# ---- THE MASKS. half as wide as .43 m, 1.18 m high; the face to +z, y up, 0 in its middle. i: 0 the first and oldest, its eyes shut; 7 the last
HW,HH=.43,.59;V0,V1=-.80,2.36;T=512;EYES=(0.,.10,.22,.36,.52,.68,.84,1.)
def oval(b):return np.maximum(0,1-abs(b)**2.7)**.5*(.985-.10*ss(0,1,b))# b down
def mask(i):# its picture, and its piece
    e=EYES[i];b,a=np.meshgrid((np.arange(T)+.5)/T*2.16-1.08,(np.arange(T)+.5)/T*2.16-1.08,indexing='ij');px=HW*2.16/T;u=a*1.;v=V0+(b+1)/2*(V1-V0);sh=u.shape;v2=v*.97+.03
    def H(u,v,hi=True):
        o=EYES[i];h,ho=face(u*.93,v,(o,o),max(0,o-.6)*1.6,o,.62);b=(v-V0)/(V1-V0)*2-1;r=abs(u)/np.maximum(oval(b),.02);return h*.80*HW,ho,r
    h,hole,r=H(u,v);old=1-i/7;s=40+i*7;gr=noise(sh,(150,5),s)*.6+noise(sh,(60,2.4),s+1)*.4;h=nd.gaussian_filter(h,1.2)+gr*.0009;fl=ss(1.05-.75*old,1.35-.75*old,noise(sh,34,s+2)*.8+.35*noise(sh,9,s+3)+.55*ss(.80,1.02,r)+.3*cl(-occl(h,((.02,1.),),px))*1.2);h=h-.0035*fl
    ck=ss(1.,.25,abs(u-(.30-.55*((i*.37)%1))-.03*noise(sh,(50,4000),s+4)-.05*np.sin(v*2+i))/.011)*ss(-1.2,-.7,v)*ss(.35+.9*old,.1+.9*old,v)*(old>.15);h=h-.008*ck
    oc=occl(h,((.008,.5),(.028,.6),(.08,.5)),px);c=(np.array([.86,.835,.765])*old*.78+np.array([.90,.885,.84])*(1-old)*1.)[None,None]*(1.03-.95*cl(oc)+.12*cl(-oc))[...,None]*(1+.05*noise(sh,60,s+5))[...,None];wood=np.array([.235,.195,.145])*(1+.28*gr)[...,None];c=c*(1-fl[...,None]*.9)+wood*fl[...,None]*.9
    # rain: from the eyes and the chin, more on the older
    ra=ss(.9,0,abs(abs(u)-.43-.06*noise(sh,(80,4000),s+6))/.20)*ss(.62,.9,v)*ss(2.3,1.0,v)*(.55+.6*noise(sh,(300,7),s+7));c=c*(1-cl(ra)[...,None]*(.15+.50*old));gn=ss(.5,1.3,noise(sh,50,s+8)+ss(1.2,2.3,v)*.7)*old*.55;c=c*(1-gn[...,None])+np.array([.20,.215,.115])*gn[...,None]
    c=c*(1-.85*ck[...,None]);ar=cl(1-((abs(u*.93)-.405)/.265)**2);ln=ss(.030,.010,abs(v-(.630+.085*ar)))*ss(0,.12,ar)*(e<=0);c=c*(1-.88*ln[...,None]);c=c*(1-hole[...,None])+.004*hole[...,None]
    c=c*(1-.5*ss(.02,.0,abs(v-1.69))*ss(.42,.3,abs(u)))[...,None] if c.ndim==2 else c*(1-.55*ss(.022,.004,abs(v-1.69))*ss(.42,.3,abs(u)))[...,None]
    n,N=relief(h,px,.012);hs=nd.gaussian_filter(h-.030*hole,1.5)
    nu,nv=30,40;bb=-np.cos(np.linspace(0,np.pi,nv+1))*.5+np.linspace(-1,1,nv+1)*.5;B,A=np.meshgrid(bb,np.linspace(-1,1,nu+1),indexing='ij');UU=A*np.maximum(oval(B),.03)*.985;f=lambda q:nd.map_coordinates(q,[(B+1.08)/2.16*T-.5,(UU+1.08)/2.16*T-.5],order=1,mode='nearest');Zf=np.maximum(f(hs),-.02)+.03;P=np.stack([UU*HW,-B*HH,Zf],-1);Nn=np.stack([f(N[...,0]),-f(N[...,2])*HW/HH*1.,f(N[...,1])],-1);Nn/=np.linalg.norm(Nn,axis=-1,keepdims=True);tu=np.stack([(UU+1.08)/2.16,(B+1.08)/2.16],-1);L=[grid(P,Nn,tu)]
    k=slice(None,None,2);Pb=P[k,k].copy();Pb[...,2]=Pb[...,2]*.80-.030;bk=grid(Pb,np.broadcast_to([0.,0.,-1.],Pb.shape),np.broadcast_to([.5,.16],Pb.shape[:2]+(2,))+Pb[...,:2]*.10,True);bk['C']=bk['C']*np.array([.26,.20,.145]);L.append(bk)
    ring=[(j,0) for j in range(nv+1)]+[(nv,q) for q in range(1,nu+1)]+[(j,nu) for j in range(nv-1,-1,-1)]+[(0,q) for q in range(nu-1,-1,-1)];R_=np.array([P[q] for q in ring]);Rb=R_.copy();Rb[:,2]=Rb[:,2]*.80-.030;out=R_*np.array([1,.6,0]);out=out/(np.linalg.norm(out,axis=1,keepdims=True)+1e-9);m=grid(np.stack([R_,Rb]),np.stack([out,out]),np.broadcast_to([.5,.2],(2,len(ring),2)),False);m['C']=m['C']*np.array([.62,.55,.44]);p=m['P'][m['I']];fn=np.cross(p[:,1]-p[:,0],p[:,2]-p[:,0]);bad=(fn*m['N'][m['I']].sum(1)).sum(1)<0;m['I'][bad]=m['I'][bad][:,::-1];L.append(m);return join(L),c,n
def turned(m,R=np.eye(3),at=(0,0,0)):return dict(m,P=m['P']@R.T+np.array(at,float),N=m['N']@R.T)
def rx(a):c,s=math.cos(a),math.sin(a);return np.array([[1,0,0],[0,c,-s],[0,s,c]])
def ry(a):c,s=math.cos(a),math.sin(a);return np.array([[c,0,s],[0,1,0],[-s,0,c]])
def rz(a):c,s=math.cos(a),math.sin(a);return np.array([[c,-s,0],[s,c,0],[0,0,1]])
b=b'';J={}
def write(name,m):
    global b;e={}
    for k,t in(('P','<f4'),('N','<f4'),('U','<f4'),('C','<f4'),('I','<u4')):q=np.ascontiguousarray(m[k],t).ravel();e[k]=[len(b),len(q)];b+=q.tobytes()
    J[name]=e;P=m['P'];print(name,len(m['I']),'triangles',P.min(0).round(2),P.max(0).round(2))
what=sys.argv[2:] or['face','masks']
if 'face' in what:write('drowned_face',drowned())
if 'masks' in what:
    M=[mask(i) for i in range(8)];row=[]
    atlas=[np.concatenate([np.concatenate([M[r*4+k][q] for k in range(4)],1) for r in range(2)],0) for q in(1,2)];save('masks',*atlas)
    R=np.random.default_rng(4);step=.8375
    def tile(m,i):return dict(m,U=(m['U']+[i%4,i//4])/[4,2])
    for i in range(7):row.append(turned(tile(M[i][0],i),rz(R.normal()*.035)@ry(R.normal()*.05)@rx(-.30),((i-3.5)*step,1.28+R.normal()*.012,.02)))
    write('watch_masks',join(row));save('wide',M[7][1],M[7][2]);write('watch_mask_wide',turned(M[7][0],rx(-math.pi/2),(0,.045,0)));save('shut',M[0][1],M[0][2]);write('watch_mask_shut',M[0][0])
open(OUT+'/watch.bin','wb').write(b);json.dump(J,open(OUT+'/watch.json','w'))
