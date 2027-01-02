# What the Watch's rope men and haulers left along the last of the road before their camp: made by hand.   python campside.py <out folder> <plain folder> [pictures|names]      then works.mjs
#   pictures: painted ones in art/ (camp-*), the bark of our own tree fern (stem.py), the hook iron of the rope men's line. A man here is 1.85 to 1.95 m
import sys,os
me=os.path.dirname(os.path.abspath(__file__));ask=sys.argv[3:];sys.argv=[os.path.join(me,'works.py'),sys.argv[1],sys.argv[2]];exec(open(os.path.join(me,'works.py'),encoding='utf8').read().split("if __name__=='__main__'")[0])
RAW=os.environ.get('RAW','A:/ProjectBlessed/tmp/agent188/raw');V=lambda *a:np.array(a,float)
def square1(E,w=1024,h=1024,m=8):# made to repeat, both ways
    n=E.shape[0];k=n//m;t=cl(np.arange(k)/k)[:,None,None];C=E[:n-k].copy();C[:k]=C[:k]*t+E[n-k:]*(1-t);n=E.shape[1];k=n//m;t=cl(np.arange(k)/k)[None,:,None];D=C[:,:n-k].copy();D[:,:k]=D[:,:k]*t+C[:,n-k:]*(1-t);return np.asarray(im(D).resize((w,h),Image.LANCZOS),'f4')/255
def put(name,C,k=2.2,r=1.2,A=None):
    g=np.pad(C,((8,8),(8,8),(0,0)),'wrap');gx,gy=relief(g,np.ones(g.shape[:2]),k,r);write(name,C,np.ones(C.shape[:2]) if A is None else A,gx[8:-8,8:-8],gy[8:-8,8:-8])
def cutout(n,w,h):a=Image.open(os.path.join(art,n+'.webp')).convert('RGBA').resize((w,h),Image.LANCZOS);a=np.asarray(a,'f4')/255;return a[...,:3],cl((a[...,3]-.25)/.5)
def pictures():
    S=Image.open(RAW+'/fern-trunk/stem_c.png').convert('RGB');S=S.crop((0,20,S.width,1190)).rotate(90,expand=True);F=square1(np.asarray(S,'f4')/255,1024,1024,10);g=F.mean(-1,keepdims=True);F=F/np.maximum(g,.02)*np.where(g>.34,.34+(g-.34)*.42,g);put('fernbark',tone(F,.66,1.0),2.6)
    c,a=cutout('camp-fern-end',512,512);put('fernend',tone(bleed(c,a),.8,.9),2.)
    c,a=cutout('camp-hide',1024,1024);put('hide',tone(bleed(c,a),.62,.90,(1.,.99,.93)),1.5,1.5,a);c,a=cutout('camp-shells',1024,768);put('shells',tone(bleed(c,a),.85,.92),2.2,1.2,a)
    put('midden',tone(square1(pic('camp-midden')),.85,.85),2.6);put('hemp',tone(square1(pic('camp-hemp')),.72,1.18),2.)
    R=rnd(3);n=256;h=noise(n,n,40,R,True)*.5+noise(n,n,9,R,True)*.5;rust=cl((noise(n,n,30,R,True)*.6+noise(n,n,7,R,True)*.4-.5)*5)[...,None];put('iron',(np.array([.25,.245,.24])*(1-rust)+np.array([.33,.20,.12])*rust)*(.75+.5*h[...,None]),3.)
# --- hands
def pole(a,b,r,R,node='timber',bow=.02,K=10,step=.3):
    a,b=V(*a),V(*b);C=even(np.array([a,b]),step);t=np.linspace(0,1,len(C));d=unit(b-a);s=unit(np.cross(d,[.3,.9,.2]));C=C+s*(np.sin(t*np.pi)*R.normal()*bow*np.linalg.norm(b-a)*.5)[:,None];return log(node,C,np.asarray(r)*(1.06-.14*t) if np.isscalar(r) else r,R,K=K)
def lash(at,along,r,R,turns=4,w=.02,node='ropes'):# a cord wound round a pole that runs `along`
    at,d=V(*at),unit(V(*along));u=unit(np.cross(d,[.21,.33,.92]));v=np.cross(d,u);t=np.linspace(0,turns*2*np.pi,turns*9+1);C=at+u*(np.cos(t)*r)[:,None]+v*(np.sin(t)*r)[:,None]+d*((t/t[-1]-.5)*turns*w*1.9+R.normal()*.004)[:,None];return tube(node,'rope',C,w,K=5,turn=.10)
def joint(at,d1,d2,r,R,w=.018):return[lash(at,d1,r,R,3,w),lash(at,d2,r,R,3,w),lash(at,unit(V(*d1)+V(*d2)),r*1.25,R,2,w)]
def cord(W,r,R,skin='rope',node='ropes',step=.07,K=6,turn=.10,col=1.):
    C=spline(W,step) if len(W)>2 else even(np.array(W,float),step);q=tube(node,skin,C,r,K=K,turn=turn,col=col)
    if skin=='hemp':q['U']=(q['U'][:,::-1]*np.array([.10,.35])+R.random(2)).astype('f4')
    return q
def knot(p,r,R,col=1.):t=np.linspace(0,2*np.pi*1.6,13);return tube('cords','rope',V(*p)+np.stack([np.cos(t)*r*.9,(t/t[-1]-.5)*r*1.3,np.sin(t)*r*.9],1),r*.75,K=5,turn=.08,col=col)
def sheetgrid(node,skin,P,N,U,nx,ny,col=1.,both=True):# a cloth of nx by ny fields; both: seen from both sides
    o=(np.arange(ny)[:,None]*(nx+1)+np.arange(nx)).ravel();I=np.concatenate([np.stack([o,o+1,o+nx+2],1),np.stack([o,o+nx+2,o+nx+1],1)]);a=part(node,skin,P,N,U,I,col);L=[a]
    if both:b=dict(a);b['P']=(a['P']-a['N']*.022).astype('f4');b['N']=-a['N'];b['I']=a['I'][:,::-1].copy();b['C']=a['C']*.95;L.append(b)
    return L
def rope_walk():
    R=rnd(301);L=[];y=1.06;ZS=(-.36,0,.36)
    # the head: two posts, a beam, in it three hooks that are turned by their cranks
    for s in(-1,1):L+=pole((-4.55,-.05,s*.66),(-4.5,1.42,s*.62),.085,R);L+=pole((-5.35,-.02,s*.66),(-4.52,1.0,s*.64),.055,R);L+=joint((-4.5,1.08,s*.63),(0,1,0),(0,0,1),.115,R)
    L+=pole((-4.44,1.07,-.92),(-4.44,1.05,.92),.095,R)
    for z in ZS:
        L+=pole((-4.72,1.07,z),(-4.22,1.07,z),.035,R,K=8,step=.2);a=R.uniform(0,6.28);c,s=math.cos(a)*.20,math.sin(a)*.20;L+=pole((-4.72,1.07,z),(-4.72,1.07+c,z+s),.024,R,K=7,step=.1);L+=pole((-4.90,1.07+c,z+s),(-4.68,1.07+c,z+s),.024,R,K=7,step=.1)
        t=np.linspace(-.2,4.6,14);L.append(tube('iron','iron',V(-4.18,1.07,z)+np.stack([.045-np.cos(t)*.045,np.sin(t)*.045,t*0],1),.013,K=6,turn=.3))
    # trestles the yarn lies on, pegs between
    for x in(-2.5,-.45,1.35,3.05):
        h=y-.055;w=.62 if x<1 else(.42 if x<2 else .30);L+=pole((x+R.normal()*.03,-.05,0),(x,h,0),.055,R);L+=pole((x,h-.04,-w),(x,h-.035,w),.042,R);L+=joint((x,h-.05,0),(0,1,0),(0,0,1),.07,R,.014)
        for s in(-1,1):L+=pole((x+s*.02,.03,s*w*.95),(x,h-.32,s*.04),.030,R,K=7)
        for z in((-.55,-.18,.18,.55) if x<1 else(-.2,.2)):L+=pole((x,h-.03,z*w/.62),(x+R.normal()*.01,h+.15,z*w/.62),.015,R,K=6,step=.1)
    # three yarns, and where they meet the wooden top; behind it the rope
    top=2.05
    for k,z in enumerate(ZS):
        W=[(-4.12,1.07,z)]
        for a,b in((-4.12,-2.5),(-2.5,-.45),(-.45,1.35)):
            f=1 if b<1 else .55
            W+=[((a+b)/2,y-.045-.02*R.random(),z*(1 if b<1 else .8)),(b,y,z*f)]
        W+=[(1.75,y+.01,z*.28),(top-.05,y,z*.16)];q=cord(W,.046,R,'hemp','hemp',.13,7);q['C']*=R.uniform(1.08,1.25);L.append(q)
        for i in range(9):# wisps that stand off
            x=R.uniform(-4,1.2);zz=z*(1 if x<-.4 else 1-.25*(x+.45));p=V(x,y,zz);L.append(tube('hemp','hemp',spline([p,p+V(.05,.03,R.normal()*.03),p+V(.13,.02+R.normal()*.03,R.normal()*.08)],.05),.006,K=3,turn=.3))
    L+=log('timber',even(V((top-.12,y,0),(top+.20,y,0)),.08),np.array([.135,.13,.11,.08,.055]),R,K=12);L+=pole((top+.02,y-.02,.05),(top+.05,y-.30,.42),.022,R,K=6)
    L.append(cord([(top+.16,y,0),(2.6,y-.03,0),(3.05,y,0),(3.5,y-.05,0),(3.92,.93,0)],.060,R,step=.10,K=8,turn=.26))
    # it pulls a stone on a skid along as it shortens
    for s in(-1,1):L+=pole((3.75,.08,s*.34),(5.15,.08,s*.34),.075,R)
    for x in(3.98,4.45,4.92):L+=pole((x,.20,-.48),(x,.20,.48),.050,R)
    L+=pole((3.95,.2,0),(3.93,1.08,0),.055,R);L.append(lash((3.93,.93,0),(0,1,0),.085,R,4,.022));L+=pole((4.62,.28,.10),(3.95,.82,.02),.038,R,K=8)
    q=boulder(R,.86,1.0,.95);L.append(move(q,rot('y',.4),(4.58,.46,0)));L.append(cord([(4.5,.20,-.5),(4.52,.55,-.36),(4.55,.74,0),(4.58,.55,.36),(4.6,.20,.5)],.022,R))
    # combed hemp over a rail behind
    for x in(-3.75,-1.35):L+=pole((x,-.05,-1.30),(x+R.normal()*.03,1.28,-1.30),.055,R)
    L+=pole((-4.05,1.22,-1.30),(-1.05,1.20,-1.30),.045,R);L+=joint((-3.75,1.21,-1.3),(0,1,0),(1,0,0),.07,R,.014)+joint((-1.35,1.2,-1.3),(0,1,0),(1,0,0),.07,R,.014)
    for x in(-3.35,-2.95,-2.5,-2.12,-1.72):
        a,b=R.uniform(.45,.8),R.uniform(.55,.95)
        for k in range(5):
            o=(k-2)*.050+R.normal()*.01;s=R.normal()*.02;W=[(x+o*1.5+s,1.21-a*R.uniform(.9,1.05),-1.16+abs(k-2)*-.01),(x+o*1.15,1.0,-1.20),(x+o,1.255,-1.30),(x+o*1.15,1.0,-1.40),(x+o*1.5-s,1.21-b*R.uniform(.9,1.05),-1.45)];C=spline(W,.09);t=np.linspace(0,1,len(C));q=tube('hemp','hemp',C,.056*(1-.55*(2*abs(t-.5))**5),K=6,turn=.3);q['U']=(q['U'][:,::-1]*np.array([.11,.3])+R.random(2)).astype('f4');q['C']*=R.uniform(1.0,1.25);L.append(q)
    for i in range(46):# and what fell
        x,z=R.uniform(-4.3,1.6),R.normal()*.55;a=R.uniform(0,6.28);p=V(x,.018,z);d=V(math.cos(a),0,math.sin(a));e=V(-d[2],0,d[0]);l=R.uniform(.12,.34);L.append(tube('hemp','hemp',spline([p,p+d*l*.5+e*R.normal()*.07,p+d*l+e*R.normal()*.12],.06),.008,K=3,turn=.3))
    write_model('rope_walk',L)
def coil(R,c,r0,rings,layers,r,node='ropes',tail=None,tilt=0.):# wound down flat, layer on layer
    P=[];n=22
    for l in range(layers):
        order=range(rings) if l%2==0 else range(rings-1,-1,-1)
        for q in order:
            k=r0-q*r*2.02-(l*r*.35)+R.normal()*r*.10
            for i in range(n):a=i/n*2*np.pi;P.append((math.cos(a)*(k+r*.25*math.sin(a*2+l)),r+l*r*1.78+R.normal()*.002,math.sin(a)*(k+r*.2*math.cos(a*3+q))))
    P=smooth(np.array(P),2)
    if tail is not None:P=np.vstack([spline([tuple(V(*w)-V(*c)) for w in tail]+[tuple(P[3])],.11)[:-1],P[3:]])
    return tube(node,'rope',P+V(*c),r,K=6,turn=r*4.4,col=R.uniform(.9,1.1)),P[0]+V(*c),P[2]+V(*c)
def rope_coils():
    R=rnd(311);L=[]
    a,e,f=coil(R,(-.62,0,-.18),.62,5,2,.050,tail=[(-1.35,.05,.95),(-.95,.05,.80),(-.55,.05,.70),(-.15,.05,.50)]);L.append(a);L+=fray('ropes',e,e-f,R,.05,13,.34,0,0.)
    b,e,f=coil(R,(.66,0,-.30),.44,2,7,.042);L.append(b)
    for a_ in(.5,2.6,4.7):c,s=math.cos(a_),math.sin(a_);p=V(.66+c*.375,.27,-.30+s*.375);t=np.linspace(0,2*np.pi*2.2,28);L.append(tube('ropes','rope',p+np.stack([np.cos(t)*c*.115-s*t*.006,np.sin(t)*.30,np.cos(t)*s*.115+c*t*.006],1),.016,K=5))
    d,e,f=coil(R,(.30,0,.72),.36,4,1,.034,tail=[(1.35,.035,.62),(1.1,.035,.86),(.85,.035,.95),(.66,.035,.86)]);L.append(d);L+=fray('ropes',e,e-f,R,.034,9,.22,0,0.)
    write_model('rope_coils',L)
def hook(R,at,d,n,s=1.,eye=True):# at: its eye, d: down along it, n: out of the board
    at,d,n=V(*at),unit(V(*d)),unit(V(*n));w=np.cross(n,d);t=np.linspace(0,np.pi*1.18,12);l=.30*s;c=.085*s;P=[at+d*x for x in np.linspace(.03,l,5)]+[at+d*(l+c*math.sin(a))+w*(c-c*math.cos(a)) for a in t[1:]];P=np.array(P);k=np.linspace(0,1,len(P));L=[tube('iron','iron',P,s*np.where(k<.9,.020-.004*k,.020*(1-k)*1.6+.002),K=6,turn=.3)];a=np.linspace(0,2*np.pi,11);L.append(tube('iron','iron',at+d[None]*(np.cos(a)*.035*s)[:,None]+w[None]*(np.sin(a)*.035*s)[:,None],.011*s,K=5,turn=.3));return L
class Board:# a frame that leans back: its left foot, the way up, the way out
    def __init__(s,foot,top):s.o=V(0,foot[0],foot[1]);s.u=unit(V(0,top[0]-foot[0],top[1]-foot[1]));s.h=math.hypot(top[0]-foot[0],top[1]-foot[1]);s.n=np.cross(V(1,0,0),s.u)
    def __call__(s,x,t,o=0.):return s.o+V(x,0,0)+s.u*t+s.n*o
def hook_rack():
    R=rnd(321);B=Board((.06,.82),(1.36,-.72));L=[];H=B.h
    for s in(-1,1):L+=pole(B(s*1.28,-.10),B(s*1.24,H+.10),.065,R);L+=pole((s*1.20,-.04,-1.02),B(s*1.22,H-.12,-.05),.048,R);L+=joint(B(s*1.24,H-.08),B.u,(0,-.95,-.2),.085,R);L+=pole((s*1.24,-.06,.55),B(s*1.25,.34,-.05),.045,R)
    T=(.62,1.22,1.86)
    for t in T:
        L+=pole(B(-1.52,t,.085),B(1.52,t,.085),.042,R)
        for s in(-1,1):L+=joint(B(s*1.26,t,.04),B.u,(1,0,0),.085,R,.014)
    # hauling hooks on the highest, each on its own short rope
    for i,x in enumerate((-1.02,-.74,-.45,-.18,.10,.38,.66,.97)):
        l=R.uniform(.16,.30);p=B(x+R.normal()*.02,T[2]-l,.085);a=R.normal()*.12;d=-B.u*math.cos(a)+V(math.sin(a),0,0)
        for s in(-1,1):L.append(cord([p+V(s*.008,0,0),B(x+s*.03,T[2]-l*.45,.13),B(x+s*.022,T[2]+.01,.145),B(x+s*.02,T[2]+.05,.08)],.011,R,step=.05,K=5))
        L+=hook(R,p,d,B.n,R.uniform(1.0,1.32))
    # slings: a broad bed, two cords, hung over the middle one by their cords
    for i,x in enumerate((-.92,-.60,-.24,.12)):
        l=R.uniform(.34,.46)
        for s in(-1,1):L.append(cord([B(x+s*.055,T[1]-l,.10),B(x+s*.045,T[1]-l*.4,.12),B(x+s*.02,T[1]+.015,.145),B(x+s*.03,T[1]-.05,.02)],.010,R,step=.06,K=5,col=.9));
        u=np.linspace(-1,1,7);v=np.linspace(-1,1,4);A,C=np.meshgrid(u,v);P=np.array([B(x+a*.085,T[1]-l-.08+.09*a*a+c*.065*(1-.6*a*a),.10+.03*(1-c*c)) for a,c in zip(A.ravel(),C.ravel())]);L+=sheetgrid('slings','hemp',P,np.broadcast_to(B.n,P.shape),np.stack([A.ravel()*.1+.3+i*.1,C.ravel()*.06+.4],1),6,3,V(.55,.42,.30))
    # rope hung in loops at the right, and on the lowest
    for x,t,rr,n in((.78,T[1],.26,5),(-.70,T[0],.20,4),(.05,T[0],.22,5)):
        a=np.linspace(0,2*np.pi*n,n*16+1);k=rr*(1+.05*np.sin(a*.37+x));P=np.array([B(x+math.cos(q)*w*.62+R.normal()*.003,t+.05-rr+math.sin(q)*w,.135+.018*math.sin(q*.5+x)+.03*(math.sin(q)>.8)) for q,w in zip(a,k)]);P[:,1]=np.maximum(P[:,1],.03);L.append(tube('ropes','rope',smooth(P,1),.022,K=6,turn=.10,col=R.uniform(.85,1.1)));L.append(lash(B(x,t+.05-rr*1.55 if rr>.25 else t-.02-rr*.9,.14),(1,0,0),.05,R,3,.012))
    for s_,x,z in((1.15,-.55,.95),(1.,.42,1.05)):# two that fell off
        L+=hook(R,(x,.025,z),(math.cos(x*5),0,math.sin(x*5)),(0,1,0),s_)
    write_model('hook_rack',L)
def hide_frame():
    R=rnd(331);B=Board((.30,.92),(1.22,-.94));H=2.10;L=[];B.h=H;W=1.02
    for s in(-1,1):L+=pole(B(s*W,-.12),B(s*(W-.03),H+.22),.055,R);L+=pole((s*.94,-.05,-1.02),B(s*W,H*.86,-.04),.045,R);L+=pole((s*.97,-.05,.72),B(s*W,.16,-.03),.050,R);L.append(lash(B(s*W,.16,-.02),B.u,.075,R,3,.014));L.append(lash(B(s*W,H*.84,-.02),B.u,.075,R,4,.014))
    ts=(.20,H)
    for t in ts:
        L+=pole(B(-W-.24,t,.07),B(W+.24,t,.07),.050,R)
        for s in(-1,1):L+=joint(B(s*W,t,.035),B.u,(1,0,0),.088,R,.014)
    a=np.asarray(Image.open(f'{OUT}/hide_c.png').convert('RGBA'),'f4')[...,3]/255;n=a.shape[0];hw,hh=.87,.90;tc=(ts[0]+ts[1])/2+.01
    def on(u,v):# 0..1 in the picture -> on the frame; it hangs through a little, and curls up at its rim
        x,y=(u-.5)*2,(v-.5)*2;r=math.hypot(x,y);return B(x*hw,tc-y*hh,.05-.055*(1-min(1,r*r*.8))+.012*math.sin(x*7+y*3)+.010*math.sin(y*9-x*2))
    nx=ny=16;G=[(i/nx,j/ny) for j in range(ny+1) for i in range(nx+1)];P=np.array([on(*g) for g in G]);Q=P.reshape(ny+1,nx+1,3);N=unit(np.cross(np.gradient(Q,axis=1),-np.gradient(Q,axis=0))).reshape(-1,3);N=N*np.sign((N@B.n))[:,None];L+=sheetgrid('hide','hide',P,N,np.array(G),nx,ny,1.)
    for i in range(22):
        q=(i+.5)/22*2*math.pi+R.normal()*.02;c,s=math.cos(q),math.sin(q);k=0
        for r in np.linspace(.9,.2,200):
            u,v=.5+c*r*.62,.5+s*r*.62
            if 0<=u<1 and 0<=v<1 and a[int(v*n),int(u*n)]>.6:k=r-.075;break
        u,v=.5+c*k*.62,.5+s*k*.62;p=on(u,v);x,t=(u-.5)*2*hw,tc-(v-.5)*2*hh
        d=[(W-abs(x),0),(ts[1]-t,1),(t-ts[0],2)];e=min(d)[1];sg=1 if x>0 else -1
        f=[B(sg*W,cl(t+(t-tc)*.14,ts[0]+.06,ts[1]-.06),0),B(x*1.1,ts[1],.07),B(x*1.1,ts[0],.07)][e];out_=[V(sg,0,0),B.u,-B.u][e]
        L.append(cord([p+B.n*.008-out_*.0,(p+f)/2+B.n*.03,f+B.n*.066,f+out_*.066,f-B.n*.05],.0095,R,step=.06,K=5,col=1.05));L.append(lash(f,V(1,0,0) if e else B.u,.062,R,2,.010))
    for i in range(3):L.append(move(stone(R,R.uniform(.16,.22),12,.5),rot('y',i*2.),(-.35+i*.33+R.normal()*.05,.04,1.25+R.normal()*.08)))# scrapers
    write_model('hide_frame',L)
def fernlog(R,a,b,r,cap=(1,1),K=16):# a trunk of the tree fern, its scars standing out
    a,b=V(*a),V(*b);C=even(np.array([a,b]),.085);n=len(C);t=np.linspace(0,1,n);s=unit(np.cross(b-a,[0,1,0]));C=C+s*(np.sin(t*np.pi)*R.normal()*.05)[:,None]+V(0,1,0)*(np.sin(t*np.pi*1.3)*R.normal()*.008)[:,None];p=tube('logs','fernbark',C,r*(1.05-.10*t),K,1.46);B_=np.asarray(Image.open(f'{OUT}/fernbark_c.png').convert('L').resize((128,128),Image.BOX),'f4')/255;B_=blur(B_,1.5);o=R.random(2);u=p['U'];U=np.stack([u[:,1]*.24/.24+o[0],u[:,0]+o[1]],1);h=B_[(U[:,1]%1*127).astype(int),(U[:,0]%1*127).astype(int)]-B_.mean();p['P']=(p['P']+p['N']*(h*.13)[:,None]).astype('f4');p['P'].reshape(n,K+1,3)[:,K]=p['P'].reshape(n,K+1,3)[:,0];p['U']=U.astype('f4');p['C'][:]=R.uniform(.95,1.2);L=[p]
    for e,i in((0,0),(1,n-1)):
        ring=p['P'].reshape(n,K+1,3)[i];m=unit(C[i]-C[1 if e==0 else -2]);A=np.arange(K+1)/K*2*np.pi;rr=np.linspace(.5,1,2);c=C[i]+m*.01;P=np.vstack([ring+m*.004,[c]]);U=np.vstack([np.stack([.5+np.cos(A)*.47,.5+np.sin(A)*.47],1),[[.5,.5]]]);L.append(part('logs','fernend',P,np.broadcast_to(m,P.shape),U,[(k,k+1,K+1) for k in range(K)],1.15))
    return L
def fern_logs():
    R=rnd(341);L=[];r=.215;l=3.3
    for x in(-1.0,1.0):L+=pole((x,.07,-.85),(x,.07,.85),.075,R)
    for row,n in enumerate((3,2,1)):
        for i in range(n):z=(i-(n-1)/2)*r*2.10;y=.15+r+row*r*1.80;s=R.uniform(-.16,.16);k=r*R.uniform(.93,1.04);f=R.choice([-1,1]);L+=fernlog(R,(-f*l/2+s,y,z),(f*l/2*R.uniform(.9,1.02)+s,y,z+R.normal()*.01),k)
    for x in(-.95,1.05):
        for s in(-1,1):L+=pole((x,-.05,s*(r*3.55)),(x+R.normal()*.02,.92,s*(r*3.4)),.040,R,K=8)
        t=[(x,.62,r*3.5),(x+.02,1.02,r*2.0),(x,1.36,0),(x-.02,1.02,-r*2.0),(x,.62,-r*3.5)];L.append(cord(t,.024,R,step=.1))
    L+=fernlog(R,(-1.75,.20,1.55),(.95,.20,1.15),.205)# one still to be laid on
    # leaf stalks hewn off it
    for i in range(26):x,z=R.uniform(-1.6,1.7),R.uniform(1.0,2.0);a=R.uniform(0,6.28);h=R.uniform(.10,.26);d=V(math.cos(a),0,math.sin(a))*h;p=V(x,.025,z);L.append(tube('logs','fernbark',np.array([p,p+d*.5+V(0,.01,0),p+d]),np.array([.022,.019,.008]),K=5,turn=1.46,col=1.25))
    write_model('fern_logs',L)
def tally_post():
    R=rnd(351);L=[];H=2.15
    C=even(V((0,-.08,0),(.03,H,-.02)),.06);t=np.linspace(0,1,len(C));r=.105-.012*t;y=C[:,1]
    for k in np.r_[np.arange(.62,1.10,.12)]:r=r-.018*np.exp(-((y-k)/.018)**2)
    L+=log('post',C,r,R,K=14);L+=pole((-.92,2.09,.10),(.95,2.05,.10),.042,R);L+=joint((.02,2.05,.06),(0,1,0),(1,0,0),.112,R);X=pole((-.28,1.52,.11),(1.02,1.50,.11),.036,R);X+=joint((.01,1.50,.07),(0,1,0),(1,0,0),.112,R);turned=rot('y',-math.pi/2+.35)
    dye=(V(1.25,1.22,1.12),V(.95,.50,.32),V(.60,.57,.53),V(1.25,1.25,1.25))
    def hang(x,y0,l,z0,L=L):
        c=dye[int(R.choice(4,p=(.5,.2,.15,.15)))]*R.uniform(.85,1.1);sw=R.normal()*.02;z=z0+R.uniform(.0,.05);ys=np.linspace(0,l,9);P=[(x,y0+.01,z0-.10),(x,y0+.047,z0-.05)]+[(x+sw*(v/l)**2+R.normal()*.003,y0+.02-v,z0+.045+.02*math.sin(v*3)) for v in ys];L.append(tube('cords','rope',spline(P,.07),.0155,K=5,turn=.07,col=c));v=.10+R.random()*.08
        while v<l-.06:# the count
            for q in range(int(R.integers(1,4))):
                if v<l-.04:L.append(knot((x+sw*(v/l)**2,y0+.02-v,z0+.045+.02*math.sin(v*3)),.026,R,c));v+=.05
            v+=R.uniform(.07,.17)
    for i in range(14):
        x=-.84+i*.13
        if abs(x-.02)>.12:hang(x+R.normal()*.012,2.085-.02*(x+.9),R.uniform(.5,1.25),.10)
    for i in range(7):hang(.20+i*.125+R.normal()*.012,1.50,R.uniform(.45,.95),.11,X)
    L+=[move(q,turned) for q in X]
    # a flat stone before it, pebbles in rows of five on it
    q=boulder(R,1.25,.28,1.0);q=move(q,rot('y',.3),(-.72,.05,.66),(1.,.55,.78));L.append(q);h=Hit(q)
    for a in range(4):
        for b in range(5):
            if a==3 and b>2:continue
            x,z=-1.02+b*.145+R.normal()*.010,.46+a*.135+R.normal()*.010;g=h((x,2,z),(0,-1,0))
            if g:L.append(move(stone(R,R.uniform(.085,.11),16,1.2,1.25 if a%2 else .45),rot('y',R.uniform(0,6)),(x,g[0][1]+.016,z)))
    write_model('tally_post',L)
def ysw(m):q=part(m['node'],m['skin'],m['P'][:,[2,1,0]],m['N'][:,[2,1,0]],m['U'],m['I']);return q
def caps(seg,f,keep,gap=.25):# lids on what was cut, one on every loop
    q=seg.reshape(-1,2);o=np.argsort(q[:,0]);q=q[o];c=np.split(q,np.where(np.diff(q[:,0])>gap)[0]+1);L=[]
    for p in c:
        if len(p)<6 or np.ptp(p[:,0])<.04 or np.ptp(p[:,1])<.05:continue
        m=p.mean(0);a=np.arctan2(p[:,1]-m[1],p[:,0]-m[0]);p=p[np.argsort(a)];P=np.vstack([p,[m]]);n=len(p);P3=np.stack([P[:,0],P[:,1],f(P[:,0])],1);P3[-1,2]+=-keep*.0;w=max(np.ptp(p[:,0]),np.ptp(p[:,1]));L.append(part('beam','ends',P3,np.broadcast_to([0,0,-keep],P3.shape),.25+(P-m)/w*.46,[(i,(i+1)%n,n) for i in range(n)],.8))
    return L
def sledge_runner():
    R=rnd(361);S=glb('sledge');S.update(node='beam',skin='sledge') if 'node' in S else None;S=part('beam','sledge',S['P'],S['N'],S['U'],S['I']);L=[]
    def clip(m,f,keep):a,seg=clip_z(m,f,keep);a.update(node='beam',skin='sledge');return a,caps(seg,f,keep)
    yz=lambda m:part(m['node'],m['skin'],m['P'][:,[0,2,1]],m['N'][:,[0,2,1]],m['U'],m['I'])
    b0,c0=clip(S,lambda x:1.235+0*x,1);b1,_=clip(yz(b0),lambda x:.45+0*x,1);b0=yz(b1);c0=[c for c in c0 if c['P'][:,1].min()>.44];jag=lambda s:(lambda z:.10*np.sin(z*23+s)+.07*np.sin(z*47+s*2)+.04*np.sin(z*91+s))
    def cutx(m,x,keep,s):f=lambda z:x+jag(s)(z);a,c=clip(ysw(m),f,keep);return ysw(a),[ysw(q) for q in c]
    for lo,hi,M,at in((.55,None,rot('x',-.16)@rot('y',0),(-1.55,.0,0)),(-2.75,-.45,rot('y',-.42)@rot('x',.10),(-.55,0,0))):
        m,c=cutx(b0,lo,1,1.3);k=[q for q in c0 if q['P'][:,0].min()>lo+.25 and(hi is None or q['P'][:,0].max()<hi-.25)];spl=[(lo,-1)]
        if hi is not None:m,c2=cutx(m,hi,-1,2.1);c=c+c2;spl.append((hi,1))
        g=[m]+k+c
        for x,sg in spl:# torn fibres
            for i in range(26):
                z,y=R.uniform(1.34,1.84),R.uniform(.50,.94);l=R.uniform(.14,.46);p=V(x-sg*.16,y,z);d=V(sg,R.normal()*.10,R.normal()*.10);g.append(tube('beam','timber',np.array([p,p+d*l*.6+V(0,R.normal()*.01,0),p+d*(l+.14)]),np.array([.036,.024,.002])*R.uniform(.7,1.3),K=5,turn=1.,col=V(1.2,1.06,.86)*R.uniform(.85,1.1)))
        o=V((lo+(hi or 5.4))/2,.45,1.6)
        for q in g:q['P']=(q['P']-o).astype('f4')
        for q in g:L.append(move(q,M,V(*at)+(V(2.0,.05,-.1) if hi is None else V(-.75,.06,.55)),.62 if 0 else (.62,.62,.62)))
    C=spline([(-.10,.035,.95),(.35,.035,1.12),(.9,.035,.92),(1.35,.035,1.10),(1.9,.035,1.0)],.09);L.append(tube('ropes','rope',C,.034,K=7,turn=.15));L+=fray('ropes',C[-1],C[-1]-C[-3],R,.034,11,.26,0,0.)+fray('ropes',C[0],C[0]-C[2],R,.034,11,.24,0,0.)
    for i in range(14):x,z=R.uniform(-1.9,.4),R.uniform(-.5,1.1);a=R.uniform(0,6.28);l=R.uniform(.12,.34);p=V(x,.02,z);d=V(math.cos(a),0,math.sin(a))*l;L.append(tube('beam','timber',np.array([p,p+d*.5,p+d]),np.array([.004,.018,.003]),K=4,turn=1.,col=V(1.2,1.06,.86)))
    write_model('sledge_runner',L)
def midden():
    R=rnd(371);a,b,h=1.45,1.10,.34;ph=R.uniform(0,6.28,4);rim=lambda t:1+.11*np.sin(2*t+ph[0])+.08*np.sin(3*t+ph[1])+.05*np.sin(5*t+ph[2])+.03*np.sin(9*t+ph[3]);F=R.uniform(2,7,(6,2));G=R.uniform(0,6.28,6)
    def top(x,z):r=np.hypot(x/a,z/b)/rim(np.arctan2(z/b,x/a));s=sum(np.sin(x*F[i,0]+z*F[i,1]+G[i]) for i in range(6))/6;return h*np.maximum(0,1-r**1.5)**1.1*(1+.4*s)+.03*s*np.maximum(0,1-r)-np.maximum(0,r-.95)*.35+.004
    nt,nr=44,11;t=np.arange(nt+1)/nt*2*np.pi;r=(np.arange(nr+1)/nr)**.85*1.06;T,Q=np.meshgrid(t,r);k=Q*rim(T);X,Z=np.cos(T)*a*k,np.sin(T)*b*k;Y=top(X,Z);e=.03;N=np.stack([-(top(X+e,Z)-top(X-e,Z))/2/e,np.ones_like(X),-(top(X,Z+e)-top(X,Z-e))/2/e],-1);o=(np.arange(nr)[:,None]*(nt+1)+np.arange(nt)).ravel();L=[part('heap','midden',np.stack([X,Y,Z],-1),unit(N),np.stack([X,Z],-1)/1.2+.5,np.concatenate([np.stack([o,o+nt+1,o+1],1),np.stack([o+1,o+nt+1,o+nt+2],1)]),.95)]
    size=(.13,.15,.14,.12, .10,.17,.12,.11, .28,.30,.27,.30);dome=(.10,.26,.34,.24, .42,.5,.10,.16, .22,.12,.2,.08);pr=V(.16,.16,.12,.10,.10,.08,.10,.10,.03,.035,.015,.02)
    for i in range(310):
        q=int(R.choice(12,p=pr/pr.sum()));u=math.sqrt((i+.5)/310)*1.22;t_=i*2.39996+R.normal()*.2;x,z=math.cos(t_)*a*u*rim(t_),math.sin(t_)*b*u*rim(t_);s=size[q]*R.uniform(.85,1.35);m=4;g=np.linspace(-.5,.5,m+1);A,B_=np.meshgrid(g,g);d=dome[q];P=np.stack([A*s,(1-(A*A+B_*B_)*3.2)*s*d*.5,B_*s],-1);nn=np.stack([A*3.2*d,np.ones_like(A),B_*3.2*d],-1);cx,cy=q%4,q//4;U=np.stack([(cx+.5+A*.98)/4,(cy+.5+B_*.98)/3],-1);o=(np.arange(m)[:,None]*(m+1)+np.arange(m)).ravel();I=np.concatenate([np.stack([o,o+1,o+m+2],1),np.stack([o,o+m+2,o+m+1],1)]);c=part('shells','shells',P,unit(nn),U,I,R.uniform(.85,1.2));y=max(0,float(top(V(x),V(z))[0]));gx=-float((top(V(x+.05),V(z))-top(V(x-.05),V(z)))[0])/.1;gz=-float((top(V(x),V(z+.05))-top(V(x),V(z-.05)))[0])/.1
        L.append(move(c,rot('z',-math.atan(cl(gx,-.8,.8))+R.normal()*.16)@rot('x',math.atan(cl(gz,-.8,.8))+R.normal()*.16)@rot('y',R.uniform(0,6.28)),(x,y+.018+s*.05,z)))
    write_model('shell_midden',L)
DO=dict(pictures=pictures,rope_walk=rope_walk,rope_coils=rope_coils,hook_rack=hook_rack,hide_frame=hide_frame,fern_logs=fern_logs,tally_post=tally_post,sledge_runner=sledge_runner,shell_midden=midden)
for n,f in DO.items():
    if not ask or n in ask:f()
