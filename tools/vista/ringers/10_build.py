# The bare room out of the plan: python 10_build.py floor|walls|roof|stair|loft -> R/raw/<part>.npz
import os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lib import *
import layout as L
R=os.environ['R'];S2=math.sqrt(.5)
def V(w,u,y,d=0.):w=L.WALLS[w];return A(w['c'][0]+w['u'][0]*u+w['n'][0]*d,y,w['c'][1]+w['u'][1]*u+w['n'][1]*d)
Nw=lambda w:A(L.WALLS[w]['n'][0],0,L.WALLS[w]['n'][1]);Uw=lambda w:A(L.WALLS[w]['u'][0],0,L.WALLS[w]['u'][1])
# ================================================================ floor: oak planks side by side along x, laid by hand: no two rows alike, a board replaced here and there
def floor():
    rng=np.random.default_rng(11);p=Pile();z=-L.H-.05
    while z<L.H+.02:
        w=rng.choice([.150,.165,.180,.195,.215]);w=min(w,L.H+.06-z);zm=z+w/2;x1=min(L.H,L.K-max(abs(zm)-w/2,0))+.10;x=-x1-rng.random()*2.6;area='far' if zm<-3.5 else 'mid' if zm<3.5 else 'near'
        while x<x1:
            l=rng.uniform(2.3,4.4);a,b=max(x,-x1),min(x+l,x1)
            if b-a>.12:
                new=rng.random()<.035;g=.0035*rng.uniform(.6,1.9);y=-rng.exponential(.0014)+(-.004 if rng.random()<.05 else 0);t=rng.normal(0,.0012)
                board(p,'floor_'+area,'plank',(a+.002,y+t,zm),(b-.002,y-t,zm),w-2*g,.04,(0,1,rng.normal(0,.0035)),rng,tone=(1.22,1.12,1.0) if new else (1,1,1),bevel=rng.uniform(.004,.008),seg=.42,cup=rng.uniform(.0004,.0026),wave=.0016,cols=4,vary=.17)
                for e,s in((a,1),(b,-1)):          # two nails at every end
                    if abs(e)<x1-.01:
                        for q in(-.3,.3):lathe(p,'floor_nails','iron',(e+s*.045,y-.0015,zm+q*w+rng.normal(0,.006)),(0,1,0),[(.0088,.0005),(.006,.0024),(0,.0028)],(.55,.5,.48),6)
            x+=l
        z+=w
    g=L.H+.3;p.add('floor_bed','dirt',[[-g,-.045,-g],[-g,-.045,g],[g,-.045,g],[g,-.045,-g]],[[0,1,2],[0,2,3]],[[0,0],[0,9],[9,9],[9,0]],(1,1,1),np.tile([0,1.,0],(4,1)))
    p.save(R+'/raw/floor.npz')
# ================================================================ walls
def vboards(p,o,w,a,b,y0,y1,rng,d=0.,mat='oak',tone=(1,1,1),cut=None,wid=(.17,.25),t=.03):       # upright boards edge to edge. cut(u0,u1): list of (from,to) in height that stay
    u=a
    while u<b-.01:
        l=rng.uniform(*wid);l=b-u if b-u<l*1.45 else l
        for lo,hi in(cut(u,u+l) if cut else [(y0,y1)]):
            if hi-lo>.03:board(p,o,mat,V(w,u+l/2,lo,d+rng.normal(0,.0015)),V(w,u+l/2,hi,d),l-.004,t,Nw(w),rng,tone=tone,bevel=.009,seg=1.4,cols=2,ends=False,vary=.13)
        u+=l
def rail(p,o,w,a,b,y,h,rng,d=.03,t=.05,tone=(1,1,1),mat='oak'):board(p,o,mat,V(w,a,y,d),V(w,b,y,d),h,t,Nw(w),rng,tone=tone,bevel=.010,seg=1.2,cols=2,vary=.08)
def mould(p,o,w,a,b,y,prof,rng,tone=(1,1,1),mat='oak'):sweep(p,o,mat,[V(w,a,y),V(w,b,y)],prof,Nw(w),tone,uvo=rng.random(2)*5)     # prof: x down, y out of the wall
def panel(p,o,w,a,b,y0,y1,rng,d0=.004,tone=(1,1,1),field=.035):      # a raised field in a frame
    f=.045;N=Nw(w);P=[V(w,u,y,d) for (u,y,d) in((a,y0,d0),(b,y0,d0),(b,y1,d0),(a,y1,d0),(a+f,y0+f,d0+.016),(b-f,y0+f,d0+.016),(b-f,y1-f,d0+.016),(a+f,y1-f,d0+.016))];o2=rng.random(2)*6;tn=A(tone)*math.exp(rng.normal(0,.12))
    up=(y1-y0)>(b-a);uv=lambda u,y:[(y if up else u)/1.6+o2[0],(u if up else y)/1.6+o2[1]];UV=A([uv(a,y0),uv(b,y0),uv(b,y1),uv(a,y1),uv(a+f,y0+f),uv(b-f,y0+f),uv(b-f,y1-f),uv(a+f,y1-f)]);U_=Uw(w);Y=A(0,1,0)
    for q,n in(((4,5,6,7),N),((0,1,5,4),N-.5*Y),((1,2,6,5),N+.5*U_),((2,3,7,6),N+.5*Y),((3,0,4,7),N-.5*U_)):Q=A([P[i] for i in q]);nn=np.tile(nrmz(n),(4,1));p.add(o,'oak',Q,orient(Q,np.array([[0,1,2],[0,2,3]]),nn),UV[list(q)],tn,nn)
def dado(p,o,w,a,b,rng,tone):
    y0,y1=.24,L.DADO-.10;n=max(1,round((b-a)/.92));s=.11;rail(p,o,w,a,b,.12,.24,rng,d=.045,t=.07,tone=tone*.85);rail(p,o,w,a,b,y1-.045,.11,rng,d=.032,tone=tone);e=np.linspace(a,b,n+1);p.add(o,'oak',A([V(w,a,y0,.0),V(w,b,y0,.0),V(w,b,y1,.0),V(w,a,y1,.0)]),orient(A([V(w,a,y0,0),V(w,b,y0,0),V(w,b,y1,0),V(w,a,y1,0)]),np.array([[0,1,2],[0,2,3]]),np.tile(Nw(w),(4,1))),[[0,0],[2,0],[2,1],[0,1]],tone*.5,np.tile(Nw(w),(4,1)))
    for i in range(n+1):board(p,o,'oak',V(w,e[i],y0-.02,.032),V(w,e[i],y1-.08,.032),s if 0<i<n else s*1.3,.05,Nw(w),rng,tone=tone,bevel=.009,seg=2,cols=2,vary=.08)
    for i in range(n):panel(p,o,w,e[i]+s/2+.004,e[i+1]-s/2-.004,y0+.012,y1-.112,rng,tone=tone)
    # the ledge on top: it stays when the wall above it is taken away before the camera, so it is a whole piece, back edge and all
    q=[(.05,-.26),(-.062,-.26),(-.062,.085),(-.050,.104),(-.030,.104),(-.018,.085),(-.010,.062),(.022,.050),(.05,.044)];mould(p,o,w,a,b,L.DADO-.062,[(x,y) for x,y in q],rng,tone*1.05)
def frieze(p,o,w,a,b,rng,tone,cut=None):
    vboards(p,o,w,a,b,L.MID+.1,L.CEIL,rng,tone=tone*.8,cut=cut);rail(p,o,w,a,b,L.MID,.24,rng,d=.05,t=.08,tone=tone);mould(p,o,w,a,b,L.MID+.14,[(.03,.0),(-.02,.0),(-.02,.10),(0,.10),(.03,.055)],rng,tone);board(p,o,'beam',V(w,a,L.CEIL-.19,.13),V(w,b,L.CEIL-.19,.13),.34,.2,Nw(w),rng,tone=tone,bevel=.014,seg=1.2,cols=3,vary=.06)
def blank(p,o,w,a,b,rng,tone):               # the dark board in its frame: nothing is written on it
    y0,y1=1.72,4.42;f=.13;c0,c1=a+.42,b-.42;tn=tone*.42;vboards(p,o,w,c0,c1,y0,y1,rng,d=.045,tone=tn,wid=(.40,.56),t=.05)
    for u in(c0,c1):board(p,o,'oak',V(w,u,y0-f/2,.085),V(w,u,y1+f/2,.085),f,.09,Nw(w),rng,tone=tone*1.08,bevel=.014,cols=2,vary=.05)
    for y in(y0,y1):rail(p,o,w,c0-f/2,c1+f/2,y,f,rng,d=.088,t=.09,tone=tone*1.08)
    for y,s in((y1+f/2+.02,1),):mould(p,o,w,c0-f/2-.05,c1+f/2+.05,y,[(.03,0),(-.035,0),(-.035,.17),(-.015,.17),(.03,.10)],rng,tone*1.1)
def window(p,o,w,win,rng,tone):
    c,h=win['u'],L.WIN['w']/2;y0,y1=L.WIN['sill'],L.WIN['head'];N=Nw(w);U_=Uw(w);D=L.WIN['deep'];f=.12
    for s in(-1,1):board(p,o,'oak',V(w,c+s*(h+f/2),y0-.10,.055),V(w,c+s*(h+f/2),y1+f,.055),f,.07,N,rng,tone=tone*1.05,bevel=.012,cols=2,vary=.05);a,b=V(w,c+s*h,y0,-D/2+.02),V(w,c+s*h,y1,-D/2+.02);board(p,o,'oak',a,b,D+.03,.03,-s*U_,rng,tone=tone*.7,cols=2,ends=False)
    rail(p,o,w,c-h-f,c+h+f,y1+f/2,f,rng,d=.058,t=.07,tone=tone*1.05);board(p,o,'oak',V(w,c-h,y1,-D/2+.02),V(w,c+h,y1,-D/2+.02),D+.03,.03,(0,-1,0),rng,tone=tone*.6,cols=2,ends=False);board(p,o,'oak',V(w,c-h-f-.05,y0,.03),V(w,c+h+f+.05,y0,.03),.30,.075,(0,1,0),rng,tone=tone*1.1,bevel=.016,cols=3)
    # the shutters: boards that no longer meet. Light comes through between them (layout.SLITS), and the shutters throw no shadow of their own: gpu/wgsl/ringers-thru.wgsl knows the slits
    sh='shutters';dd=-.045;E=[-h]+[q for u,g in win['slits'] for q in(u-g/2,u+g/2)]+[h];E=sorted(np.clip(E,-h,h));segs=[(E[i],E[i+1]) for i in range(0,len(E),2)]
    for a,b in segs:
        if b-a<.03:continue
        k=max(1,round((b-a)/.21));e=np.linspace(a,b,k+1)
        for i in range(k):board(p,sh,'oak',V(w,c+(e[i]+e[i+1])/2,y0+.012,dd+rng.normal(0,.002)),V(w,c+(e[i]+e[i+1])/2,y1-.012,dd),e[i+1]-e[i]-(.002 if k>1 else 0),.035,N,rng,tone=tone*.82,bevel=.007,cols=2,vary=.12)
    for q,(la,lb) in enumerate(((-h+.02,-.05),(.05,h-.02))):
        for y in(y0+.42,(y0+y1)/2+.02,y1-.42):
            board(p,sh,'oak',V(w,c+la,y,dd+.028),V(w,c+lb,y,dd+.028),.10,.028,N,rng,tone=tone*.9,bevel=.009,cols=2)
            if y!=(y0+y1)/2+.02:
                s=-1 if q==0 else 1;a0=c+s*(h-.01);board(p,sh,'iron',V(w,a0,y,dd+.036),V(w,a0-s*.36,y,dd+.036),.042,.008,N,rng,tone=(.55,.5,.47),bevel=.003,cols=2)
                for t in(.06,.18,.31):lathe(p,sh,'iron',V(w,a0-s*t,y,dd+.036),N,[(.012,0),(.010,.006),(0,.009)],(.6,.55,.5),7)
    board(p,sh,'iron',V(w,c-.16,(y0+y1)/2+.02,dd+.045),V(w,c+.16,(y0+y1)/2+.02,dd+.045),.036,.012,N,rng,tone=(.55,.5,.47),bevel=.004,cols=2)       # the bar that holds them shut
    q=A([V(w,c-h,y0,-D),V(w,c+h,y0,-D),V(w,c+h,y1,-D),V(w,c-h,y1,-D)]);nn=np.tile(N,(4,1));p.add('night','night',q,orient(q,np.array([[0,1,2],[0,2,3]]),nn),[[0,0],[1,0],[1,1],[0,1]],(1,1,1),nn)
def arch(w,s,a,n=14,off=0.):                 # a pointed arch, from the left springing over the top to the right one: points u,y. off: that much farther out
    h=a-s;r=((w/2)**2+h*h)/w;t=np.linspace(0,math.asin(h/r),n);l=[((r-w/2)-(r+off)*math.cos(q),s+(r+off)*math.sin(q)) for q in t]
    l=[q for q in l if q[0]<=0]
    if off:c=r-w/2;l=[q for q in l if q[0]<0]+[(0,s+math.sqrt((r+off)**2-c*c))]
    return l+[(-x,y) for x,y in l[::-1][1:]]
def post(p,o,pos,yaw,rng,tone,braces=()):
    c,s=math.cos(yaw),math.sin(yaw);N=A(s,0,c);U_=A(c,0,-s);x=A(pos[0],0,pos[1]);w,t=L.POST;m=x+N*(t/2-.03)
    beam(p,o,m,m+[0,L.CEIL-.05,0],w,t,rng,up=N,tone=tone,bow=.002,rough=.35)
    for y,h,g in((.17,.17,.05),(4.74,.055,.035)):box(p,o,'oak',m+[0,y,0],(w/2+g,h,t/2+g),rng,A([U_,[0,1,0],N]),tone=tone*.95,bv=.018,scale=1.6)
    box(p,o,'oak',m+[0,.37,0],(w/2+.028,.03,t/2+.028),rng,A([U_,[0,1,0],N]),tone=tone,bv=.02,scale=1.6)
    for y in(4.52,):                         # an iron strap, bolted
        box(p,o,'iron',m+[0,y,0],(w/2+.010,.045,t/2+.010),rng,A([U_,[0,1,0],N]),tone=(.6,.55,.52),bv=.004)
        for q in(-.12,.12):lathe(p,o,'iron',m+[0,y,0]+U_*q+N*(t/2+.010),N,[(.022,0),(.022,.010),(.012,.016),(0,.018)],(.7,.65,.6),7)
    for d,l in braces:                       # curved: it leaves the post and leans into the beam
        d=nrmz(A(d[0],0,d[1]));a=m+d*(t/2-.06)+[0,4.86,0];b=m+d*(l)+[0,L.CEIL-.17-L.BEAM+.06,0];pts=bez(a,A(a[0],b[1]-.55,a[2])+d*.22,b,13);T=np.gradient(pts,axis=0);sd=np.cross(d,[0,1.,0]);sweep(p,o,'beam',pts,rect(.20,.29,.022),nrmz(np.cross(sd,nrmz(T))),tone,scale=1.7,wave=.010,seed=int(rng.integers(999)),uvo=rng.random(2)*5)
def walls():
    rng=np.random.default_rng(23);p=Pile();T=A(1.,1.,1.)
    for w,a,b,k in L.BAYS:
        o='wall_'+w;tone=T*(.86 if k=='clock' else 1)*math.exp(rng.normal(0,.05));lo,hi=L.DADO-.02,L.MID
        if k!='door':dado(p,o,w,a,b,rng,tone)
        if k=='window':
            ws=[q for q in L.windows() if q['wall']==w and a<q['u']<b];ho=lambda u0,u1:any(u1>q['u']-L.WIN['w']/2-.02 and u0<q['u']+L.WIN['w']/2+.02 for q in ws);e=sorted([a,b]+[q['u']+s*(L.WIN['w']/2) for q in ws for s in(-1,1)])
            for u0,u1 in zip(e[:-1],e[1:]):
                in_=ho(u0+.03,u1-.03);vboards(p,o,w,u0,u1,lo,hi,rng,tone=tone*.85,cut=(lambda x,y:[(lo,L.WIN['sill']),(L.WIN['head'],hi)]) if in_ else None)
            for q in ws:window(p,o,w,q,rng,tone)
        elif k=='door':
            D=L.DOOR;pts=arch(D['w'],D['spring'],D['apex'],off=.12);xs,ys=zip(*pts);top=lambda u:np.interp(u,xs,ys) if abs(u)<xs[-1] else 0
            vboards(p,o,w,a,b,0,hi,rng,tone=tone*.85,cut=lambda u0,u1:[(min(top(u0),top(u1),9) if abs((u0+u1)/2)<xs[-1] else 0,hi)])
            # two mouldings of oak round it, then the stone of the tower
            for off,pr in((.0,[(.0,-.02),(.0,.10),(.045,.10),(.075,.065),(.11,.10),(.16,.10),(.16,-.02)]),(.155,[(0,-.01),(0,.15),(.05,.175),(.10,.13),(.13,.07),(.13,-.01)])):
                q=[(-D['w']/2-off,0.)]+arch(D['w'],D['spring'],D['apex'],16,off=off)+[(D['w']/2+off,0.)];sweep(p,o,'oak',[V(w,u,y) for u,y in q],[(x,y) for x,y in pr],Nw(w),tone*1.05,uvo=rng.random(2)*4,wave=.002)
            q=[(-D['w']/2-.02,y) for y in np.arange(0,D['spring'],.36)]+arch(D['w']+.04,D['spring'],D['apex']+.02,9)+[(D['w']/2+.02,y) for y in np.arange(0,D['spring'],.36)[::-1]];C=[];NN=[];mid=A(0,D['spring']*.6)
            for (u0,y0),(u1,y1) in zip(q[:-1],q[1:]):
                n=nrmz(A(y1-y0,-(u1-u0)));n=n if n@(mid-A((u0+u1)/2,(y0+y1)/2))>0 else -n;m=rng.uniform(.38,.6)
                for d0,d1 in((0.02,-D['deep']*m),(-D['deep']*m,-D['deep']-.02)):C.append([V(w,u0,y0,d0),V(w,u1,y1,d0),V(w,u1,y1,d1),V(w,u0,y0,d1)]);NN.append(Uw(w)*n[0]+A(0,n[1],0))
            C,NN=A(C),A(NN);f=(np.cross(C[:,1]-C[:,0],C[:,3]-C[:,0])*NN).sum(1)<0;C[f]=C[f][:,[1,0,3,2]];stones(p,'door_stone',C,NN,rng,tone=(.80,.78,.74),lite=False)
            e=np.linspace(-L.H+.1,-L.H-D['deep']-.05,2);board(p,'door_stone','stone',(-L.H-D['deep']/2-.03,.004,-D['w']/2+.02),(-L.H-D['deep']/2-.03,.004,D['w']/2-.02),D['deep']+.14,.09,(0,1,0),rng,tone=(.75,.72,.68),bevel=.014,cup=-.006,wave=.004,cols=6,seg=.3)
        else:vboards(p,o,w,a,b,lo,hi,rng,tone=tone*.85)
        if k=='board':blank(p,o,w,a,b,rng,tone)
        frieze(p,o,w,a,b,rng,tone)
    for w,u in L.POSTS:q=L.at(w,u);n=L.WALLS[w]['n'];post(p,'post_'+w,(q[0],q[2]),L.yaw(w),rng,T*.95,[(n,1.95)])
    for i,(x,z) in enumerate(L.CORNERS):
        near=min(L.WALLS.values(),key=lambda w:(abs((x-w['c'][0])*w['n'][0]+(z-w['c'][1])*w['n'][1])+(0 if w['id'] in 'nesw' else 5)));n=A(near['n']);m=nrmz(n+[-np.sign(x)*S2,-np.sign(z)*S2]);side='n' if z<-9 else 's' if z>9 else 'e' if x>0 else 'w';post(p,'post_'+side,(x+m[0]*.02,z+m[1]*.02),math.atan2(m[0],m[1]),rng,T*.95,[(n,1.95)])
    p.save(R+'/raw/walls.npz')
# ================================================================ roof: an ordinary ceiling. Great beams both ways, joists, boards, and six small holes for the ropes
def roof():
    rng=np.random.default_rng(31);p=Pile();yb=L.CEIL-.16-L.BEAM/2;ext=lambda v:min(L.H,L.K-abs(v))+.05;T=A(1,1,1.)
    for i,v in enumerate((-L.C,-L.BAY,L.BAY,L.C)):
        e=ext(v);beam(p,'beams',(v,yb,-e),(v,yb,e),.40,L.BEAM,rng,tone=T*.95,rough=.8,bow=.004);beam(p,'beams',(-e,yb+.004,v),(e,yb+.004,v),.38,L.BEAM-.02,rng,tone=T*.9,rough=.8,bow=.004)
    holes=[A(q['at']) for q in L.RINGERS];z=-L.H+.28
    while z<L.H:
        s=min([abs(z-h[1]) for h in holes]);zz=z
        for h in holes:
            if abs(zz-h[1])<.20:zz=h[1]+(.20 if zz>=h[1] else -.20)
        if min(abs(zz-v) for v in(-L.C,-L.BAY,L.BAY,L.C))>.28:e=ext(zz);beam(p,'joists',(-e,L.CEIL-.08,zz),(e,L.CEIL-.08,zz),.13,.165,rng,tone=T*.85,rough=.5,step=.9)
        z+=.60
    x=-L.H-.05
    while x<L.H:
        w=rng.uniform(.22,.31);e=ext(max(abs(x+w/2)-w/2,0));l=-e
        while l<e:n=min(l+rng.uniform(3,5.2),e);board(p,'boards','oak',(x+w/2,L.CEIL+rng.normal(0,.0015),l),(x+w/2,L.CEIL,n),w-.004,.03,(0,-1,0),rng,tone=T*.62,bevel=.006,seg=1.5,cols=2,ends=False,vary=.16);l=n
        x+=w
    for q in L.RINGERS:                      # a plate of wood round each hole, worn by the rope; the hole itself is black
        c=(q['at'][0],L.CEIL,q['at'][1]);lathe(p,'holes','oak',c,(0,-1,0),[(.075,-.02),(.075,.022),(.088,.034),(.155,.034),(.172,.022),(.172,-.01)],T*1.2,24,scale=1.6);lathe(p,'holes','dirt',c,(0,-1,0),[(0,.004),(.08,.004)],(.02,.02,.02),16)
    p.save(R+'/raw/roof.npz')
# ================================================================ stair: the tower's stone. Landing, nine steps down, second landing, the passage and its barred door
def wallq(x0,z0,x1,z1,y0,y1,rng,courses=.36,slope=None):       # courses of ashlar on a wall from (x0,z0) to (x1,z1); slope(t): its foot. quads and the normal to the left of the way
    d=A(x1-x0,0,z1-z0);l=np.linalg.norm(d);d/=l;n=A(d[2],0,-d[0]);Q=[];y=y0;k=0
    while y<y1-.02:
        h=min(courses*rng.uniform(.85,1.15),y1-y);h=y1-y if y1-y-h<.14 else h;u=-rng.random()*.5
        while u<l:
            v=u+rng.uniform(.42,.88);a,b=max(u,0),min(v,l);u=v
            if b-a<.05:continue
            o=A(x0,0,z0)
            if slope and y+h<slope((a+b)/2/l)-.02:continue
            Q.append([o+d*a+[0,y,0],o+d*b+[0,y,0],o+d*b+[0,y+h,0],o+d*a+[0,y+h,0]])
        y+=h;k+=1
    return A(Q),n
def lay(p,obj,Q,n,rng,tone):
    n=np.broadcast_to(A(n),(len(Q),3));Q=Q.copy();f=(np.cross(Q[:,1]-Q[:,0],Q[:,3]-Q[:,0])*n).sum(1)<0;Q[f]=Q[f][:,[1,0,3,2]];tn=A(tone)*(1+.22*fbm(Q.mean(1)*.6,71,2))[:,None];stones(p,obj,Q,n,rng,btone=tn);q=(Q-n[:,None]*.027).reshape(-1,3);i=np.arange(len(Q))[:,None]*4;nn=np.repeat(n,4,0);p.add(obj,'dirt',q,orient(q,np.r_[i+[0,1,2],i+[0,2,3]],nn),q[:,[0,1]]/1.3,(.55,.52,.48),nn)
def flags(p,obj,x0,x1,z0,z1,y,rng,tone):
    Q=[];z=z0
    while z<z1-.02:
        h=min(rng.uniform(.42,.62),z1-z);h=z1-z if z1-z-h<.2 else h;x=x0-rng.random()*.5
        while x<x1:
            v=x+rng.uniform(.5,.95);a,b=max(x,x0),min(v,x1);x=v
            if b-a>.06:Q.append([[a,y,z+h],[b,y,z+h],[b,y,z],[a,y,z]])
        z+=h
    Q=A(Q);stones(p,obj,Q,(0,1,0),rng,tone=tone,lite=False,drop=.009,tilt=.008);g=.024;p.add(obj,'dirt',[[x0,y-g,z0],[x0,y-g,z1],[x1,y-g,z1],[x1,y-g,z0]],[[0,1,2],[0,2,3]],[[0,0],[0,3],[3,3],[3,0]],(.55,.52,.48),np.tile([0,1.,0],(4,1)))
def stair():
    rng=np.random.default_rng(41);p=Pile();a,b,c=L.LAND,L.HALL,L.PASS;S=(.92,.88,.80);F=(.86,.82,.75);low=L.LOW
    flags(p,'stair_floor',a['x0'],a['x1']+.02,a['z0'],a['z1'],0,rng,F);flags(p,'stair_floor',b['x0'],b['x1']+L.STEP['run']+.03,b['z0'],b['z1'],low,rng,F);flags(p,'stair_floor',c['x0'],c['x1'],c['z0'],c['z1'],low,rng,F)
    # worn in the middle by three hundred years of ringers
    for i in range(1,L.STEP['n']+1):
        x=a['x0']-(i-1)*L.STEP['run'];y=-i*L.STEP['rise']
        yt=-(i-1)*L.STEP['rise'];z=a['z0']
        # the riser below the edge at x, and the tread before it
        for k,(z0,z1) in enumerate(((a['z0'],a['z0']+rng.uniform(1.6,2.4)),(0,a['z1']))):
            z0=z if k else z0;zz=z1;z=z1
            xs=x+.022;n=max(4,int((zz-z0)/.16));zs=np.linspace(z0+.004,zz-.004,n+1);dip=.022*np.exp(-((zs-.1)/.85)**2);prof=[(xs-L.STEP['run']*0-.0,-.17,(-1,0)),(xs-.0,-.045,(-1,.0)),(xs-.034,-.030,(-1,.1)),(xs-.034,-.010,(-.8,.6)),(xs-.022,0,(-.2,1)),(xs+L.STEP['run']-.02,0,(0,1))]
            P=[];NN=[];U_=[]
            for zq,dq in zip(zs,dip):
                g=0
                for j,(px,py,nn) in enumerate(prof):P.append([px,yt+py-(dq if j>1 else dq*.5 if j else 0),zq]);NN.append([nn[0],nn[1],0]);g+=0 if not j else math.hypot(px-prof[j-1][0],py-prof[j-1][1]);U_.append([zq/1.7+i*.37,g/1.7+i*.61])
            m=len(prof);I=np.arange(len(P)).reshape(-1,m);q=np.r_[np.c_[I[:-1,:-1].ravel(),I[:-1,1:].ravel(),I[1:,1:].ravel()],np.c_[I[:-1,:-1].ravel(),I[1:,1:].ravel(),I[1:,:-1].ravel()]];P=A(P);NN=nrmz(A(NN));p.add('stair_steps','stone',P,orient(P,q,NN),U_,A(F)*rng.uniform(.85,1.12),NN)
    # walls. Those toward the camera are told apart by name
    foot=lambda t:-L.STEP['rise']*np.clip((a['x0']-(b['x0']+t*(a['x1']-b['x0'])))/L.STEP['run'],0,L.STEP['n'])
    top=a['h']
    # north side: from the landing down to where the passage opens
    Q,n=wallq(L.SX,a['z0'],a['x1'],a['z0'],low,top,rng,slope=lambda t:min(0,-L.STEP['rise']*max(0,(a['x0']-(L.SX+t*(a['x1']-L.SX)))/L.STEP['run'])));lay(p,'stair_north',Q,(0,0,1),rng,S)
    Q,n=wallq(c['x1'],c['z1'],L.SX,c['z1'],low,top,rng);lay(p,'stair_north',Q,(0,0,1),rng,S)
    Q,n=wallq(b['x0'],b['z1'],a['x1'],b['z1'],low,top,rng,slope=lambda t:min(0,-L.STEP['rise']*np.clip((a['x0']-(b['x0']+t*(a['x1']-b['x0'])))/L.STEP['run'],0,L.STEP['n'])));lay(p,'stair_south',Q,(0,0,-1),rng,S)
    # beside the arch
    for z0,z1 in((a['z0'],-L.DOOR['w']/2),(L.DOOR['w']/2,a['z1'])):Q,n=wallq(a['x1'],z0,a['x1'],z1,0,top,rng);lay(p,'stair_east',Q,(-1,0,0),rng,S)
    Q,n=wallq(a['x1'],-L.DOOR['w']/2,a['x1'],L.DOOR['w']/2,L.DOOR['spring'],top,rng,courses=.22);pts=arch(L.DOOR['w'],L.DOOR['spring'],L.DOOR['apex'],off=.03);xs,ys=zip(*pts);k=[q[:,1].min()>=np.interp(abs(q[:,2].mean()),[-x for x in xs[:len(xs)//2+1]][::-1],ys[:len(ys)//2+1][::-1])-.10 for q in Q];lay(p,'stair_east',Q[k],(-1,0,0),rng,S)
    Q,n=wallq(b['x0'],c['z0'],b['x0'],b['z1'],low,top,rng);lay(p,'stair_west',Q,(1,0,0),rng,S);Q,n=wallq(c['x1'],c['z0'],c['x1'],c['z1'],low,top,rng);lay(p,'stair_pass',Q,(-1,0,0),rng,S)
    # the end: a door of oak, shut and barred
    Q,n=wallq(c['x0'],c['z0'],c['x1'],c['z0'],low,top,rng);xm=(c['x0']+c['x1'])/2;k=[not(abs(q[:,0].mean()-xm)<.75 and q[:,1].mean()<low+2.35) for q in Q];lay(p,'stair_end',Q[k],(0,0,1),rng,S)
    for i in range(6):board(p,'stair_end','oak',(xm-.625+i*.25,low+.01,c['z0']-.06),(xm-.625+i*.25,low+2.38,c['z0']-.06),.246,.05,(0,0,1),rng,tone=(.8,.8,.8),bevel=.01,cols=2)
    for y in(.38,1.2,2.0):board(p,'stair_end','iron',(xm-.74,low+y,c['z0']-.045),(xm+.60,low+y,c['z0']-.045),.07,.012,(0,0,1),rng,tone=(.6,.55,.5),bevel=.004,cols=2)
    beam(p,'stair_end',(xm-1.0,low+1.62,c['z0']+.10),(xm+1.0,low+1.60,c['z0']+.10),.13,.13,rng)
    for s in(-1,1):box(p,'stair_end','iron',(xm+s*.86,low+1.58,c['z0']+.05),(.03,.13,.12),rng,tone=(.6,.55,.5))
    for s in(-1,1):box(p,'stair_end','stone',(xm+s*.84,low+1.2,c['z0']-.02),(.10,1.2,.10),rng,tone=S,scale=1.7)
    box(p,'stair_end','stone',(xm,low+2.5,c['z0']-.02),(1.05,.12,.12),rng,tone=S,scale=1.7)
    # ceilings of boards on plain beams
    for q,x0,x1,z0,z1 in(('stair_roof',a['x0']-L.STEP['n']*L.STEP['run'],a['x1'],a['z0'],a['z1']),('stair_roof',b['x0'],b['x1'],b['z0'],b['z1']),('stair_roof',c['x0'],c['x1'],c['z0'],c['z1'])):
        x=x0
        while x<x1-.01:w=min(.27,x1-x);board(p,q,'oak',(x+w/2,top,z0),(x+w/2,top,z1),w-.004,.03,(0,-1,0),rng,tone=(.55,.55,.55),cols=2,seg=3,ends=False);x+=w
        for x in np.arange(x0+.6,x1,1.25):beam(p,q,(x,top-.09,z0),(x,top-.09,z1),.18,.2,rng,tone=(.8,.8,.8))
    # a rail of oak down the north side
    r=lambda x:-L.STEP['rise']*np.clip((a['x0']-x)/L.STEP['run'],0,L.STEP['n']);zr=a['z0']+.16;xs=[a['x0']+.10,a['x0']-.02,L.SX+.12]
    beam(p,'stair_rail',(xs[1],.93,zr),(xs[2],r(xs[2])+.93,zr),.085,.075,rng,step=.3,rough=.15)
    for x in(xs[0],xs[2]-.03):y=r(x);lathe(p,'stair_rail','oak',(x,y,zr),(0,1,0),[(.062,0),(.062,.28),(.046,.31),(.056,.36),(.040,.44),(.048,.78),(.062,.84),(.062,1.02),(.074,1.04),(.074,1.07),(.045,1.10),(.050,1.15),(.038,1.20),(0,1.22)],(1,1,1),14,scale=1.6)
    for x in np.arange(xs[0]-.26,xs[2]+.1,-.24):y=r(x);lathe(p,'stair_rail','oak',(x,y-.03,zr),(0,1,0),[(.022,0),(.022,.14),(.015,.17),(.026,.30),(.030,.38),(.016,.55),(.020,.80),(.020,.94)],(1,1,1),9,scale=1.6)
    p.save(R+'/raw/stair.npz')
# ================================================================ loft: what the camera sees over a wall that is cut down: the stone in the wall, sawn posts, a store with a floor of boards, the outer wall
def loft():
    rng=np.random.default_rng(57);p=Pile();a,b=L.CORE;O=L.OUT;H=L.H;K=L.K;q=lambda d:(H+d,K+d*math.sqrt(2)-(H+d))          # an octagon d behind the boards: half its width, and where its corner starts
    def oct(d):h,c=q(d);return [A(h,-c),A(h,c),A(c,h),A(-c,h),A(-h,c)]
    def cut(obj,P0,P1,y,rng,rows=2,tone=(.78,.74,.68),big=1.):       # the top of a wall that is taken down: blocks right and left, mortar and rubble between
        P0,P1=A(P0),A(P1);Q=[]
        for i in range(len(P0)-1):
            l=np.linalg.norm(P1[i+1]-P1[i]);e=np.linspace(0,1,rows+1)
            for r in range(rows):
                u=0.
                while u<1-1e-6:
                    v=min(1,u+rng.uniform(.34,.78)*big/l);v=1 if (1-v)*l<.25 else v;jt=rng.uniform(-.05,.05)*(0<r)
                    g=lambda t,s:(P0[i]*(1-t)+P0[i+1]*t)*(1-s)+(P1[i]*(1-t)+P1[i+1]*t)*s
                    w=[g(u,e[r]),g(v,e[r]),g(v,e[r+1]),g(u,e[r+1])];Q.append([[k[0],y,k[1]] for k in w]);u=v
        Q=A(Q);n=np.tile(A(0,1.,0),(len(Q),1));f=(np.cross(Q[:,1]-Q[:,0],Q[:,3]-Q[:,0])*n).sum(1)<0;Q[f]=Q[f][:,[1,0,3,2]];stones(p,obj,Q,n,rng,tone=tone,lite=False,drop=.05,tilt=.03,rough=.010,chip=.03,joint=.018,vary=.22)
        for i in range(len(P0)-1):q_=A([[*P0[i],0],[*P0[i+1],0],[*P1[i+1],0],[*P1[i],0]])[:,[0,2,1]]+[0,y-.045,0];nn=np.tile([0,1.,0],(4,1));p.add(obj,'dirt',q_,orient(q_,np.array([[0,1,2],[0,2,3]]),nn),q_[:,[0,2]]/1.3,(.6,.56,.50),nn)
    def face(obj,P,y0,y1,out,tone=(.70,.66,.60)):             # upright faces along a line of points
        for (x0,z0),(x1,z1) in zip(P[:-1],P[1:]):
            Q,n=wallq(x0,z0,x1,z1,y0,y1,rng);m=A((x0+x1)/2,0,(z0+z1)/2);n=n if n@(A(out(m))-m)>0 else -n;lay(p,obj,Q,n,rng,tone)
    # the wall round the room, east round to the west door
    i,o=oct(a),oct(b);i[0]=A(i[0][0],O['z0']);o[0]=A(o[0][0],O['z0']);i.append(A(-H-a,L.DOOR['w']/2+.9));o.append(A(-H-L.DOOR['deep']-.02,L.DOOR['w']/2+.9));cut('loft_core',i,o,L.CUT,rng);face('loft_core',o,0,L.CUT-.02,lambda m:m*3)
    # beside the stair: its south wall, and where the steps go down the store has an edge
    zs=L.LAND['z1'];lv=lambda x:.03 if x<L.LAND['x0']-1.6 else .46 if x<L.LAND['x0']-.5 else .90
    e=[L.HALL['x0'],L.LAND['x0']-1.6,L.LAND['x0']-.5,-H-L.DOOR['deep']-.05]
    for x0,x1 in zip(e[:-1],e[1:]):
        y=lv((x0+x1)/2);cut('loft_core',[A(x0,zs+.02),A(x1,zs+.02)],[A(x0,zs+.80),A(x1,zs+.80)],y,rng,rows=2)
        if y>.1:face('loft_core',[(x0,zs+.80),(x1,zs+.80)],0,y-.02,lambda m:m+[0,0,9])
    # the floor of the store: wide boards nobody planed
    z=O['z0'];rr=np.random.default_rng(58)
    def row(x0,x1,z,w):
        x=x0-rr.random()*3
        while x<x1:
            l=rr.uniform(3.0,5.6);u,v=max(x,x0),min(x+l,x1);x+=l
            if v-u>.15:board(p,'loft_floor','plank',(u+.003,-.012+rr.normal(0,.003),z),(v-.003,-.012+rr.normal(0,.003),z),w-.012,.04,(0,1,rr.normal(0,.008)),rr,tone=(.80,.76,.72),bevel=.009,seg=1.1,cup=.004,wave=.003,cols=3,vary=.24)
    while z<O['z1']:
        w=rr.uniform(.27,.38);zm=z+w/2;h,c=q(b-.05);xi=h if zm<c else max(0,K+(b-.05)*math.sqrt(2)-zm) if zm<h else 0.
        if xi>0:row(xi,O['x1'],zm,w);zm>zs+.85 and row(O['x0'],-(xi if zm>zs+.9 else 0),zm,w)
        else:row(O['x0'],O['x1'],zm,w)
        z+=w
    for x0,x1,z0,z1 in((H+b-.1,O['x1'],O['z0'],O['z1']),(O['x0'],H+b,K-H,O['z1']),(O['x0'],-H-b,zs+.8,K-H)):q_=A([[x0,-.06,z0],[x0,-.06,z1],[x1,-.06,z1],[x1,-.06,z0]]);nn=np.tile([0,1.,0],(4,1));p.add('loft_floor','dirt',q_,[[0,1,2],[0,2,3]],q_[:,[0,2]]/2,(.7,.7,.7),nn)
    # north of the stair the tower is solid
    for z1,z0 in((-2.30,-4.9),(-4.9,-7.6),(-7.6,-10.7)):cut('loft_core',[A(-18.75,z0),A(-10.93,z0)],[A(-18.75,z1),A(-10.93,z1)],L.CUT,rng,rows=4,big=1.4)
    for x0,x1,z0,z1 in((-29.,-22.25,-10.7,-6.),(-29.,-22.25,-6.,-1.5),(-29.,-22.25,-1.5,3.0),(-31.,-10.93,-15.4,-10.75),(-31.,-10.93,-21.,-15.4),(9.,27.,-15.4,-10.75),(9.,27.,-21.,-15.4)):cut('loft_core',[A(x0,z0),A(x1,z0)],[A(x0,z1),A(x1,z1)],L.CUT,rng,rows=6,big=1.8)
    # the outer wall of the tower
    P0=[A(O['x1'],O['z0']),A(O['x1'],O['z1']),A(O['x0'],O['z1'])];t=O['t'];P1=[A(O['x1']+t,O['z0']),A(O['x1']+t,O['z1']+t),A(O['x0'],O['z1']+t)];cut('loft_wall',P0,P1,L.CUT,rng,rows=3);cut('loft_wall',P1[:2],[A(27.,O['z0']),A(27.,O['z1']+t)],L.CUT,rng,rows=9,big=1.8);face('loft_wall',P0,0,L.CUT-.02,lambda m:m*.2)
    # posts, sawn off as the walls are
    def stump(x,z,w,d,y,obj='loft_posts',yaw=0.):c,s=math.cos(yaw),math.sin(yaw);box(p,obj,'beam',(x,y/2,z),(w/2,y/2,d/2),rng,R=[(c,0,-s),(0,1,0),(s,0,c)],tone=(.80,.76,.70),bv=.012,scale=1.7)
    for x,z in((-23.,9.2),(-17.2,9.2),(-11.8,13.4),(-6.,13.6),(0.,13.7),(6.,13.6),(12.6,12.8),(14.4,6.6),(14.4,.8),(14.4,-5.2)):stump(x,z,.36,.36,1.12)
    # the posts of the room are hollow: whoever looks at one from above sees its grain
    for w,u in L.POSTS:
        if w in 'esw':r=L.at(w,u,L.POST[1]/2-.03);stump(r[0],r[2],L.POST[0]-.03,L.POST[1]-.03,1.111,'cut_posts',L.yaw(w))
    for x,z in L.CORNERS:
        if z>-9 or x>0:near=min(L.WALLS.values(),key=lambda w:(abs((x-w['c'][0])*w['n'][0]+(z-w['c'][1])*w['n'][1])+(0 if w['id'] in 'nesw' else 5)));n=A(near['n']);m=nrmz(n+[-np.sign(x)*S2,-np.sign(z)*S2]);h=L.POST[1]/2-.01;stump(x+m[0]*h,z+m[1]*h,L.POST[0]-.03,L.POST[1]-.03,1.111,'cut_posts',math.atan2(m[0],m[1]))
    # what is kept here: beams for a new hanger, planks, casks with tallow, rope
    def pile(x,z,yaw,n,l,w):
        d=A(math.cos(yaw),0,-math.sin(yaw));s=A(d[2],0,-d[0])
        for y,c in enumerate(n):
            for k in range(c):m=A(x,0,z)+s*((k-(c-1)/2)*(w+.03)+rng.normal(0,.02))+d*rng.normal(0,.16)+[0,w/2+y*w+.01,0];beam(p,'loft_things',m-d*l/2,m+d*l/2,w,w-.02,rng,tone=(.85,.80,.74),rough=.7)
    pile(-3.1,14.9,.03,(4,3,1),4.6,.24);pile(8.9,14.4,-.10,(3,2),3.6,.26);pile(14.9,3.6,1.52,(3,2,1),3.8,.24);pile(-15.2,11.9,.12,(4,2),4.4,.22)
    def cask(x,z,h=.82,r=.30,y=0.):
        pr=[(0,h-.05),(r*.80,h-.05),(r*.80,h),(r*.86,h),(r*.97,h*.72),(r,h*.5),(r*.97,h*.28),(r*.86,0),(0,0)];lathe(p,'loft_things','oak',(x,y,z),(0,1,0),pr[::-1],(.80,.74,.66),22,scale=1.6)
        for f,k in((.10,.905),(.26,.975),(.74,.975),(.90,.905)):lathe(p,'loft_things','iron',(x,y,z),(0,1,0),[(r*k,h*f-.022),(r*k+.008,h*f-.02),(r*k+.008,h*f+.02),(r*k,h*f+.022)],(.6,.55,.5),22)
    for c in((2.6,14.5),(12.5,10.4),(11.9,11.0,.70,.26),(13.05,.1),(3.72,14.9,.70,.26),(3.3,15.45),(13.2,-2.6),(13.9,-2.9,.72,.27),(-9.0,14.9),(-19.6,7.4)):cask(*c)
    ring=lambda r,n:np.c_[np.cos(np.arange(n)/n*TAU),np.sin(np.arange(n)/n*TAU)]*r
    def coil(x,z,r,n,y=.03):
        for k in range(n):a_=np.linspace(0,TAU,25);rk=r*(1+rng.normal(0,.03));c=A(x+rng.normal(0,.012),y+k*.055,z+rng.normal(0,.012));sweep(p,'loft_things','rope',np.c_[c[0]+np.cos(a_)*rk,c[1]+.012*np.sin(a_*2+k),c[2]+np.sin(a_)*rk],ring(.030,6),(0,1,0),(1.,.9,.72),.4,closed=True,round_=True,caps=False,hard=False)
    for c in((1.5,14.2,.42,6),(6.3,15.1,.36,4),(13.5,1.3,.40,5),(-6.6,15.0,.38,4),(-13.4,8.2,.40,5)):coil(*c)
    p.save(R+'/raw/loft.npz')
if __name__=='__main__':
    for n in sys.argv[1:] or ['floor','walls','roof','stair','loft']:globals()[n]()
