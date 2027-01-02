# What hands have left in the Black Breath, and the grain of its two stones (read by glass.py; m is that file)
import numpy as np
from scipy import ndimage as nd
from PIL import Image
def tube(C,r,K=8,flat=1.):
    C=np.asarray(C,float);n=len(C);T=np.gradient(C,axis=0);T/=np.linalg.norm(T,axis=1,keepdims=True)+1e-9;a=np.cross(T,[.31,.12,.94]);a/=np.linalg.norm(a,axis=1,keepdims=True)+1e-9;b=np.cross(T,a);t=np.arange(K+1)/K*2*np.pi;N=a[:,None]*np.cos(t)[None,:,None]+b[:,None]*np.sin(t)[None,:,None]*flat;P=C[:,None]+N*np.broadcast_to(r,n)[:,None,None];return P,N/np.linalg.norm(N,axis=2,keepdims=True)
def turned(p,n=28,c=(0,0,0)):# a profile (r,y) turned round its middle
    p=np.asarray(p,float);t=np.arange(n+1)/n*2*np.pi;P=np.stack([p[:,0][:,None]*np.cos(t),np.broadcast_to(p[:,1][:,None],(len(p),n+1)),p[:,0][:,None]*np.sin(t)],-1)+np.asarray(c,float);d=np.gradient(p,axis=0);l=np.hypot(*d.T)+1e-9;N=np.stack([(d[:,1]/l)[:,None]*np.cos(t),np.broadcast_to((-d[:,0]/l)[:,None],(len(p),n+1)),(d[:,1]/l)[:,None]*np.sin(t)],-1);return P,N
def join(m,G):# sheets of corners, each with a shade => one piece
    P,N,C,T,I,o=[],[],[],[],[],0
    for (p,n,c) in G:
        R,K=p.shape[:2];i=m.grid(R,K);f=np.cross(p.reshape(-1,3)[i[:,1]]-p.reshape(-1,3)[i[:,0]],p.reshape(-1,3)[i[:,2]]-p.reshape(-1,3)[i[:,0]]);w=(f*n.reshape(-1,3)[i].sum(1)).sum(1)<0;i[w]=i[w][:,::-1];a=np.linalg.norm(f,axis=1)>1e-10;i=i[a];P.append(p.reshape(-1,3));N.append(n.reshape(-1,3));sh=np.broadcast_to(c,(R,K)) if np.ndim(c)<2 else c;C.append(np.stack([sh.ravel()]*3+[0*sh.ravel()+1],1));l=np.r_[0,np.cumsum(np.linalg.norm(np.diff(p[:,0],axis=0),axis=1))];T.append(np.stack(np.broadcast_arrays(np.linspace(0,1,K)[None]*.5,l[:,None]),-1).reshape(-1,2));I.append(i+o);o+=R*K
    return np.concatenate(P),np.concatenate(N),np.concatenate(C),np.concatenate(T),np.concatenate(I)
HEW=dict(s0=25.35,s1=27.55,u=[(-3.22,-1.12),(-1.07,1.16),(1.21,3.2)],thick=.95)
def hewn_top(m):return m.bed(np.full((1,1),25.40),np.zeros((1,1)),np.zeros((1,1,3)))[0][0,0]*0+np.ceil(m.line(25.40,5)/m.RISE-.02)*m.RISE
def hewn(m):# the last step a hand has cut: three great flags of the Carvers' pale stone. Behind their edge nothing is straight any more
    m.LIST.pop('glass_hewn',None);y0=hewn_top(m);o=m.line(26.45,1),m.line(26.45,2);d=np.array([m.line(26.45,3),m.line(26.45,4)]);d/=np.hypot(*d)
    for k,(a,b) in enumerate(HEW['u']):
        nx,ns=170,170;A,B=np.meshgrid(np.linspace(-1,1,nx),np.linspace(-1,1,ns),indexing='ij');e=np.maximum(abs(A),abs(B));F=.80;q=np.minimum(1,e/F)/np.maximum(e,1e-9);ua,sb=A*q,B*q;dn=m.cl((e-F)/(1-F));hw=(b-a)/2;u=(a+b)/2+ua*hw;s=(HEW['s0']+HEW['s1'])/2+sb*(HEW['s1']-HEW['s0'])/2
        W=np.stack([u,dn*HEW['thick'],s],-1)+k*7.;n1,n2,n3,n4=m.rough(W,.7,61),m.rough(W,.24,62),m.rough(W,.09,63),m.rough(W,.035,64);rim=np.minimum(hw-abs(u-(a+b)/2),(HEW['s1']-HEW['s0'])/2-abs(s-(HEW['s0']+HEW['s1'])/2));nose=m.ss(.16,0,rim)
        chip=m.ss(.15,.55,n2+.5*n1)*m.ss(.16+.05*n1,.0,rim);y=y0+.012*n1+.006*n2+.0035*n3+.0025*n4-.035*nose**2-.055*chip-.045*np.exp(-(u/1.1)**2)*m.ss(HEW['s0'],HEW['s1'],s)-.02*np.exp(-(u/1.1)**2)
        # two waves cut along the edge, and the line under them
        f=HEW['s1']-s;band=min;wv=lambda c,p:np.exp(-((f-c-.055*np.sin(u*2*np.pi/.52+p))/.016)**2);ln=np.exp(-((f-.25)/.012)**2)+np.exp(-((f-.62)/.012)**2);cut=(wv(.38,0)+wv(.49,1.2)+ln)*m.ss(.10,.2,rim)*m.ss(-.75,-.1,n1+.5)*(dn<=0);y=y-.020*m.cl(cut);y=np.where(dn>0,y-dn*HEW['thick'],y)
        push=np.where(dn>0,.02*n2+.012*n3-.03*chip,0);uu=u+np.sign(A)*(abs(A)>=abs(B))*push;ss_=s+np.sign(B)*(abs(B)>abs(A))*push;X=o[0]-d[1]*uu+d[0]*(ss_-26.45);Z=o[1]+d[0]*uu+d[1]*(ss_-26.45);P=np.stack([X,y,Z],-1);N=m.normals(P);N=N if N[nx//2,ns//2,1]>0 else -N
        sh=m.cl(.86+.16*n1+.12*n2-.55*m.cl(cut)-.2*chip+.10*n4)*(1-.5*dn)*(1-.25*m.ss(.03,0,rim));P[...,0]-=m.OX;P[...,2]-=m.OZ;c=np.cross(P[85,86]-P[85,85],P[86,85]-P[85,85])[1]<0;m.put('glass_hewn',f'flag_{k}',P,N,np.stack([sh,0*sh,0*sh,0*sh],-1),np.stack([u,s],-1),m.grid(nx,ns,c),want=5200,err=.004,light=160,mat='pale_stone',tone=[.30,.27,.22])
def lamp(m):# an oil lamp of the Watch: a crooked post wedged into the glass, an arm, a bronze bowl on three cords, a hood against the wind of the pipe. 0 is its foot, the arm reaches to +x
    m.LIST.pop('glass_lamp',None);r=np.random.default_rng(5);t=np.linspace(0,1,40);C=np.stack([.10*np.sin(t*3.1)-.05*t,-.35+2.65*t,.05*np.sin(t*5)],1);rad=.072-.016*t+.006*np.sin(t*23)+.008*np.exp(-((t-.45)/.03)**2);P,N=tube(C,rad,14);g=m.rough(P*np.array([3,.5,3]),.05,1);P=P+N*(.010*g)[...,None];wood=[(P,N,.8+.25*g)];top=C[36]
    a=np.linspace(0,1,24);A=top+np.stack([-.28+1.08*a,.05*np.sin(a*3)+.10*a,0*a],1);P,N=tube(A,.040-.010*a,10);g=m.rough(P*np.array([.5,3,3]),.05,2);wood.append((P+N*(.006*g)[...,None],N,.8+.25*g));B=np.stack([top+np.array([.02,-.55,.02])*(1-q)+np.array([.46,.05,0])*q for q in a[::2]]);P,N=tube(B,.026,8);wood.append((P,N,.7))
    for k in range(5):# wedges of stone and wood round its foot
        w=2*np.pi*k/5+.3;c=np.array([np.cos(w)*.13,0,np.sin(w)*.13]);q=np.linspace(0,1,8);P,N=tube(c*(1+.9*q[:,None])+np.array([0,1,0])*(.16-.30*q[:,None]),np.interp(q,[0,.1,.6,1],[.0,.045,.06,.05]),7);wood.append((P,N,.55+.1*k))
    rope=[]
    for c0,ax,R,n,h in((top+np.array([.0,0,0]),0,.085,4,.10),(C[8],1,.088,6,.17),(top+np.array([.0,-.50,0]),1,.078,4,.10)):
        q=np.linspace(0,n*2*np.pi,n*22);W=np.stack([np.cos(q)*R,(q/q[-1]-.5)*h,np.sin(q)*R],1);W=W if ax else np.stack([np.cos(q)*R*.95,np.sin(q)*R*.8+(q/q[-1]-.5)*.05,(q/q[-1]-.5)*h+np.sin(q)*.03],1);P,N=tube(c0+W,.014,6);rope.append((P,N,.85+.12*np.sin(np.arange(len(q))*1.9)[:,None]*np.ones((1,7))))
    hang=A[-3];bowl=hang+np.array([0,-.62,0]);E=[]
    for k in range(3):w=2*np.pi*k/3+.5;e=bowl+np.array([np.cos(w)*.185,.03,np.sin(w)*.185]);q=np.linspace(0,1,10)[:,None];P,N=tube(hang*(1-q)+e*q,.0085,5);rope.append((P,N,.8))
    P,N=tube(np.linspace(A[-3],bowl+np.array([0,.60,0]),4),.012,6);rope.append((P,N,.7))
    br=[];P,N=turned([(.0,-.105),(.05,-.103),(.10,-.085),(.15,-.045),(.185,.01),(.200,.045),(.212,.05),(.208,.06),(.192,.055),(.176,.012),(.14,-.03),(.08,-.06),(.0,-.068)],30,bowl);g=m.rough(P,.05,7);br.append((P+N*(.004*g)[...,None],N,.85+.2*g))
    # the hood stands on the side the wind comes from, and never between the flame and the eye
    w=np.linspace(-1.15,1.15,20)+np.pi;v=np.linspace(0,1,10);H,Vv=np.meshgrid(w,v);hr=.20-.05*Vv**2;P=np.stack([np.cos(H)*hr*(1-.3*Vv**3),.02+.27*Vv,np.sin(H)*hr*(1-.3*Vv**3)],-1)+bowl;N=m.normals(P);br.append((P,N,.8));br.append((P+N*.008,-N,.55));br.append((P-N*.008,-N,.55))
    oil=[turned([(.0,-.018),(.10,-.018),(.158,-.018)],20,bowl)+(.25,)];fl=[]
    for c,hgt,wd in((np.array([.03,-.01,.02]),.23,.040),(np.array([-.05,-.01,-.02]),.17,.032),(np.array([.01,-.01,-.06]),.13,.026)):
        q=np.linspace(0,1,14);p=np.stack([wd*np.sin(np.pi*q**.62)**.9*(1-.35*q),hgt*q],1);P,N=turned(p,12,bowl+c);P[...,0]+=.035*(q[:,None]**2);fl.append((P,N,np.broadcast_to(1-.55*q[:,None],P.shape[:2])))
    for n,G,mat,tone in(('wood',wood,'tarred_wood',[.05,.036,.025]),('rope',rope,'old_rope',[.16,.13,.09]),('bronze',br,'worn_bronze',[.14,.10,.05]),('oil',oil,'lamp_oil',None),('flame',fl,'flame',None)):
        if mat=='tarred_wood':
            pass
        P,N,C,T,I=join(m,G);m.put('glass_lamp',n,P,N,C,T,I,light=120 if tone else 0,mat=mat,tone=tone)
    print('flame at',(bowl+np.array([0,.12,0])).round(3))
def grain(m):# glass that ran: long fine threads along v; and rock full of burst bubbles. Red and green the slope, blue how deep
    S=1024;r=np.random.default_rng(3);f=lambda a,b:(lambda g:g/g.std())(nd.gaussian_filter(r.standard_normal((S,S)),(a,b),mode='wrap'))
    def out(h,k,name,b):gx=(np.roll(h,-1,1)-np.roll(h,1,1))*k;gy=(np.roll(h,-1,0)-np.roll(h,1,0))*k;l=np.sqrt(gx*gx+gy*gy+1);Image.fromarray((np.stack([-gx/l*.5+.5,-gy/l*.5+.5,m.cl(b)],2)*255).round().astype('u1')).save(f'{m.OUT}/{name}.webp',quality=92,method=5)
    warp=f(60,60)*9;yy,xx=np.mgrid[0:S,0:S];h=.50*f(85,3.2)+.45*f(50,9)+.5*f(190,20);h=nd.map_coordinates(h,[yy,(xx+warp)%S],order=1,mode='wrap');c=abs(f(26,26));crack=np.exp(-(c/.035)**2)*(f(40,40)>.4);h=h-.35*nd.gaussian_filter(crack,1.,mode='wrap');out(h,.9,'glass_grain',.5+.17*h)
    h=.30*f(14,14)+.16*f(5,5)+.10*f(1.8,1.8)
    for n,a,b in((700,3,7),(190,8,17),(46,17,30)):
        for k in range(n):
            x,y=r.integers(0,S,2);R=r.uniform(a,b);w=int(R*1.5)+2;g=np.mgrid[-w:w+1,-w:w+1];e=r.uniform(.75,1.2);d=np.hypot(g[0]*e,g[1]/e)/R;iy,ix=np.ix_((y+np.arange(-w,w+1))%S,(x+np.arange(-w,w+1))%S);h[iy,ix]-=np.where(d<1,np.sqrt(np.maximum(1-d*d,0))*R*.060,0)-np.exp(-((d-1.06)/.13)**2)*.08
    lo=nd.gaussian_filter(h,16,mode='wrap');out(h,1.25,'rock_grain',.62+.30*(h-lo))
