# The sculpts of the Drowned Steps: the two carved walls of the landing (haul, down) and the black glass mouth of the Last Step, carved by hand as numbers after the paintings in tools/vista/steps/art. Nothing is pushed out of a picture.
#   python steps.py <out folder> haul|down|laststep|picture ..      then   node steps.mjs <out folder> [frieze] [laststep]
# A wall is a block of stone in a fine grid of distances (a centimetre and a quarter): every limb, wave, strand and fern is a solid that runs into its neighbour as carved stone does; then wind and tide go over the whole, and its skin is taken off as triangles.
# x to the right, y up from the foot, the front along +z: the same axes, places and sizes as the pieces they take the place of (tools/vista/steps/props/fit.mjs).
import sys,os,math,numpy as np
from scipy import ndimage as nd
from PIL import Image
OUT=sys.argv[1];os.makedirs(OUT,exist_ok=True);HERE=os.path.dirname(os.path.abspath(__file__))
cl=lambda x,a=0.,b=1.:np.clip(x,a,b);V=lambda *a:np.array(a,float)
def ss(a,b,x):t=cl((x-a)/(b-a));return t*t*(3-2*t)
def smin(a,b,k):return np.minimum(a,b)-np.maximum(k-abs(a-b),0)**2/(4*k) if k>0 else np.minimum(a,b)
# ---- solids: a distance, and the box it lies in
def cap(a,b,ra,rb=None,flat=1.):# a limb: thick ra here, rb there. flat: how deep it is for its width
    a,b=V(*a),V(*b);rb=ra if rb is None else rb;d=b-a;dd=float(d@d)+1e-9;m=max(ra,rb)
    def f(X,Y,Z):t=cl(((X-a[0])*d[0]+(Y-a[1])*d[1]+(Z-a[2])*d[2])/dd);return np.sqrt((X-a[0]-d[0]*t)**2+(Y-a[1]-d[1]*t)**2+((Z-a[2]-d[2]*t)/flat)**2)-(ra+(rb-ra)*t)
    return f,np.minimum(a,b)-m*max(1,flat),np.maximum(a,b)+m*max(1,flat)
def ell(c,r,turn=0.):
    c,r=V(*c),V(*r);co,si=math.cos(turn),math.sin(turn);m=max(r)
    def f(X,Y,Z):x,y,z=X-c[0],Y-c[1],Z-c[2];u,v=(x*co+y*si)/r[0],(-x*si+y*co)/r[1];return (np.sqrt(u*u+v*v+(z/r[2])**2)-1)*min(r)
    return f,c-m,c+m
def slab(pts,z0,z1,rd=.01,lean=0.):# an outline cut out of a board. lean: how much it draws back per metre up
    P=np.array(pts,float)
    def f(X,Y,Z):
        d=np.full(np.broadcast(X,Y).shape,9.,'f4');s=np.ones_like(d);n=len(P)
        for i in range(n):
            a,b=P[i],P[i-1];e=b-a;w0,w1=X-a[0],Y-a[1];t=cl((w0*e[0]+w1*e[1])/(e@e));d=np.minimum(d,(w0-e[0]*t)**2+(w1-e[1]*t)**2);c1=Y>=a[1];c2=Y<b[1];c3=e[0]*w1>e[1]*w0;q=(c1&c2&c3)|(~c1&~c2&~c3);s=np.where(q,-s,s)
        d=s*np.sqrt(d)+rd;q=abs(Z+lean*(Y-P[:,1].min())-(z0+z1)/2)-(z1-z0)/2+rd;return np.minimum(np.maximum(d,q),0)+np.sqrt(np.maximum(d,0)**2+np.maximum(q,0)**2)-rd
    return f,V(*P.min(0),z0),V(*P.max(0),z1)
def block(c,h,rd=.02,turn=0.,tip=0.):
    c,h=V(*c),V(*h);co,si=math.cos(turn),math.sin(turn);m=np.linalg.norm(h)
    def f(X,Y,Z):
        x,y,z=X-c[0],Y-c[1]-tip*(Z-c[2]),Z-c[2];x,y=x*co+y*si,-x*si+y*co;q=[abs(x)-h[0]+rd,abs(y)-h[1]+rd,abs(z)-h[2]+rd];return np.sqrt(sum(np.maximum(v,0)**2 for v in q))+np.minimum(np.maximum(np.maximum(q[0],q[1]),q[2]),0)-rd
    e=h+.02 if abs(turn)<1e-6 else V(m,m,h[2]+.02);return f,c-e,c+e
def line(P,r,flat=1.):# a strand along points; r one or one each
    P=np.array(P,float);r=np.broadcast_to(np.asarray(r,float),len(P));return [(*cap(P[i],P[i+1],r[i],r[i+1],flat),0) for i in range(len(P)-1)]
def curve(W,n=8):
    W=np.array(W,float);W=np.vstack([2*W[0]-W[1],W,2*W[-1]-W[-2]]);q=[]
    for i in range(1,len(W)-2):
        a,b,c,d=W[i-1:i+3]
        for t in np.linspace(0,1,n,endpoint=False):q.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    return np.array(q+[W[-2]])
def bowl(c,r):e=ell(c+V(0,r*.30,0),(r,r*.72,r));return (lambda X,Y,Z:np.maximum(e[0](X,Y,Z),Y-c[1]-r*.30)),e[1],e[2]
class Vol:
    def __init__(s,lo,hi,h):s.lo=V(*lo);s.h=h;s.n=np.ceil((V(*hi)-s.lo)/h).astype(int)+1;s.D=np.full(s.n,.09,'f4')
    def view(s,lo,hi,pad):
        a=np.maximum(0,np.floor((lo-pad-s.lo)/s.h).astype(int));b=np.minimum(s.n,np.ceil((hi+pad-s.lo)/s.h).astype(int)+1);g=[(s.lo[i]+np.arange(a[i],b[i])*s.h).astype('f4').reshape([-1 if i==j else 1 for j in range(3)]) for i in range(3)];return tuple(slice(a[i],b[i]) for i in range(3)),g
    def add(s,p,k=.0):w,g=s.view(p[1],p[2],.08);s.D[w]=smin(s.D[w],p[0](*g).astype('f4'),k)
    def cut(s,p,k=.006):w,g=s.view(p[1],p[2],.08);s.D[w]=-smin(-s.D[w],p[0](*g).astype('f4'),k)
    def group(s,L,k=.012):# what belongs together first runs into itself, then into the stone. L: (solid.., how softly)
        lo=np.min([p[1] for p in L],0);hi=np.max([p[2] for p in L],0);w,_=s.view(lo,hi,.08);t=np.full(s.D[w].shape,.2,'f4');o=[q.start for q in w]
        for p in L:
            u,g=s.view(p[1],p[2],.08);u=tuple(slice(q.start-o[i],q.stop-o[i]) for i,q in enumerate(u))
            if 0 in t[u].shape:continue
            t[u]=smin(t[u],p[0](*g).astype('f4'),p[3] if len(p)>3 else .02)
        s.D[w]=smin(s.D[w],t,k)
    def noise(s,cell,seed):# -1..1
        r=np.random.default_rng(seed);a=r.random(np.ceil(s.n*s.h/cell).astype(int)+3).astype('f4')*2-1;g=np.ix_(*[np.arange(n)*s.h/cell+.5 for n in s.n]);return nd.zoom(a,[1]*3) if 0 else lattice(a,[np.arange(n)*s.h/cell+.7 for n in s.n])
def lattice(a,G):# soft between the points of a grid, one way after the other
    for i,g in enumerate(G):
        k=np.floor(g).astype(int);t=(g-k).astype('f4');t=t*t*(3-2*t);t=t.reshape([-1 if i==j else 1 for j in range(3)]);a=np.take(a,k,i)*(1-t)+np.take(a,k+1,i)*t
    return a
def skin(D,lo,h):# its surface: one corner in every cell the surface goes through
    S=D<0;c=[S[i:S.shape[0]-1+i,j:S.shape[1]-1+j,k:S.shape[2]-1+k] for i in(0,1) for j in(0,1) for k in(0,1)];n=sum(x.astype('u1') for x in c);on=(n>0)&(n<8);ix=np.argwhere(on);idn=np.full(on.shape,-1,'i4');idn[on]=np.arange(len(ix));P=np.zeros((len(ix),3));m=np.zeros(len(ix));C=[(i,j,k) for i in(0,1) for j in(0,1) for k in(0,1)]
    val={q:D[ix[:,0]+q[0],ix[:,1]+q[1],ix[:,2]+q[2]] for q in C}
    for a in C:
        for e in range(3):
            if a[e]:continue
            b=tuple(1 if i==e else a[i] for i in range(3));u,v=val[a],val[b];w=(u<0)!=(v<0);t=np.where(w,u/np.where(w,u-v,1),0);p=np.tile(np.array(a,float),(len(ix),1));p[:,e]=t;P[w]+=p[w];m[w]+=1
    P=(P/m[:,None]+ix)*h+lo;F=[]
    for e in range(3):
        o=[i for i in range(3) if i!=e];A=np.take(S,np.arange(S.shape[e]-1),e);B=np.take(S,np.arange(1,S.shape[e]),e);q=np.argwhere(A!=B);q=q[(q[:,o[0]]>0)&(q[:,o[1]]>0)&(q[:,o[0]]<S.shape[o[0]]-1)&(q[:,o[1]]<S.shape[o[1]]-1)];ins=A[q[:,0],q[:,1],q[:,2]];g=[]
        for d0,d1 in((-1,-1),(0,-1),(0,0),(-1,0)):r=q.copy();r[:,o[0]]+=d0;r[:,o[1]]+=d1;g.append(idn[r[:,0],r[:,1],r[:,2]])
        g=np.stack(g,1);fl=ins if e!=1 else ~ins;g[~fl]=g[~fl][:,::-1];F+=[g[:,[0,1,2]],g[:,[0,2,3]]]
    return P,np.concatenate(F)
def at(A,P,lo,h):return nd.map_coordinates(A,((P-lo)/h).T,order=1,mode='nearest')
# ---- the carved people. J: joints in parts of the figure's height, x the way they look; z from the field
def person(x,y,H,J,face=1,z=0.,skirt='tunic',lamp=True,seed=0):
    r=np.random.default_rng(seed);j=lambda n,dz=0.:V(x+face*J[n][0]*H,y+J[n][1]*H,z+(J[n][2] if len(J[n])>2 else 0)*H+dz*H);L=[];a=lambda p,k=.03:L.append((*p,k*H))
    hip,ch,nk,hd=j('hip'),j('chest'),j('neck'),j('head')
    a(cap(hip,(hip+ch)/2,.092*H,.083*H));a(cap((hip+ch)/2,ch,.083*H,.108*H),.05);a(cap(ch,nk,.085*H,.045*H),.04);tilt=math.atan2(hd[1]-nk[1],(hd[0]-nk[0]));a(ell(hd,(.088*H,.070*H,.070*H),tilt),.015);fw=V(face*math.sin(tilt*1. if face>0 else math.pi-tilt),-abs(math.cos(tilt)),0);a(cap(hd+fw*.035*H,hd+fw*.060*H+V(0,-.012*H,0),.036*H,.028*H),.045)# the jaw under the bald head
    a(ell(hd+V(-face*.012*H,-.005*H,.066*H),(.020*H,.026*H,.018*H)),.006)# an ear
    for s,dz in(('b',-.045),('f',.045)):# legs: thigh, calf, foot
        h,k,an,to=j('hip',dz),j('knee_'+s,dz),j('ank_'+s,dz),j('toe_'+s,dz);a(cap(h,k,.070*H,.046*H),.02);a(cap(k,k+(an-k)*.38,.046*H,.050*H),.02);a(cap(k+(an-k)*.38,an,.050*H,.027*H),.02);a(cap(an,to,.033*H,.024*H),.012);a(cap(an+V(-face*.022*H,-.012*H,0),an,.030*H,.03*H),.01)
    for s,dz in(('b',-.065),('f',.085)):# arms
        sh,el,hn=j('chest',dz)+V(0,.022*H,0),j('elb_'+s,dz),j('hand_'+s,dz*.5);a(ell(sh,(.058*H,)*3),.03);a(cap(sh,el,.046*H,.036*H),.014);a(cap(el,hn,.038*H,.026*H),.012);a(ell(hn,(.036*H,.030*H,.034*H)),.012)
    if skirt:
        up=(ch-hip)/np.linalg.norm(ch-hip);si=V(up[1],-up[0],0);q=lambda u,v:tuple((hip+si*u*H+up*v*H)[:2]);t={'tunic':[(-.085,.14),(.085,.14),(.10,.0),(.165,-.17),(-.165,-.16),(-.11,0)],'cloth':[(-.09,.07),(.09,.07),(.115,-.07),(.13,-.15),(-.13,-.14),(-.105,-.03)]}[skirt];a(slab([q(*p) for p in t],z-.085*H,z+.115*H,.030*H),.018)
        b0,b1=hip+si*-.095*H+up*.085*H,hip+si*.095*H+up*.085*H;a(cap(b0+V(0,0,.085*H),b1+V(0,0,.085*H),.017*H),.006)# a belt
    o=[L];n=5;cuts=[]
    if skirt:
        for i in range(n):
            u=(i+.5)/n*2-1;u=u*.8+r.uniform(-.06,.06);e=-.155 if skirt=='tunic' else -.13;p0=hip+si*u*.07*H+up*.01*H+V(0,0,.125*H);p1=hip+si*u*.155*H+up*e*H+V(0,0,.122*H);cuts.append(cap(p0,p1,.006*H,.016*H))
    if lamp:# a bowl on both hands, and its flame
        c=(j('hand_f')+j('hand_b'))/2+V(face*.055*H,.035*H,.02*H);L.append((*bowl(c,.088*H),.006*H));L.append((*cap(c+V(0,.062*H,.02*H),c+V(-face*.018*H,.185*H,.02*H),.042*H,.007*H),.004*H))
    return L,cuts
WALK=dict(hip=(0,.47),chest=(.085,.71),neck=(.145,.80),head=(.215,.875),knee_b=(-.055,.27),ank_b=(-.235,.085),toe_b=(-.15,.025),knee_f=(.125,.275),ank_f=(.135,.055),toe_f=(.25,.022),elb_b=(.12,.53),hand_b=(.32,.585),elb_f=(.11,.52),hand_f=(.315,.58))
PULL=dict(hip=(0,.455),chest=(.185,.655),neck=(.265,.725),head=(.345,.785),knee_b=(-.145,.29),ank_b=(-.315,.075),toe_b=(-.235,.022),knee_f=(.165,.30),ank_f=(.085,.055),toe_f=(.20,.022),elb_b=(.27,.50),hand_b=(.35,.625),elb_f=(.155,.475),hand_f=(.325,.575))
LEVER=dict(hip=(0,.475),chest=(.13,.70),neck=(.18,.79),head=(.245,.865),knee_b=(-.08,.27),ank_b=(-.21,.07),toe_b=(-.125,.022),knee_f=(.15,.28),ank_f=(.13,.055),toe_f=(.245,.022),elb_b=(.27,.60),hand_b=(.385,.50),elb_f=(.245,.56),hand_f=(.36,.45))
def vary(J,seed,a=.018):r=np.random.default_rng(seed);return{k:(v[0]+r.normal()*a*(0 if 'toe' in k or 'ank' in k else 1),v[1]+r.normal()*a*.5*(0 if 'toe' in k or 'ank' in k else 1)) for k,v in J.items()}
# ---- what else the hand of the carved road cuts
def braid(v,x0,x1,y,A,z,r,period,turn=False):# three strands, each now over, now under the next
    n=int((x1-x0)/.02);t=np.linspace(0,1,n+1);X=x0+(x1-x0)*t;w=2*np.pi*round((x1-x0)/period)*t
    for i in range(3):p=w+i*2*np.pi/3;Q=np.stack([X,y+A*np.sin(p),z+r*.62*np.sin(2*p+.0)],1);v.group(line(Q,r),.004)
def breaker(v,c,s,z,ribs=6,tail=1.,face=1):# a wave that curls over: ribs that all run into its eye
    W=V([1.55*tail,-.16],[1.18*tail,.02],[.80,.27],[.38,.43],[-.04,.41],[-.36,.20],[-.46,-.10],[-.30,-.33],[-.06,-.30],[.02,-.13],[-.08,-.03]);E=V(-.16,-.14)
    Q=curve(E+(W-E)*.80,5)[::2];P=np.stack([np.minimum(c[0]+face*Q[:,0]*s,c[2] if len(c)>2 else 9),c[1]+Q[:,1]*s,np.full(len(Q),z-.02*s)],1);v.group([(*q[:3],.05) for q in line(P,(.17*np.sin(np.pi*cl(np.linspace(0,1,len(Q))*.86+.10))**.8+.01)*s,.55)],.02)# the water in it
    for i in range(ribs):
        k=1-.135*i;Q=curve(E+(W-E)*V(1+.05*i if 0 else 1,1)*k,7);t=np.linspace(0,1,len(Q));r=(.050*np.sin(np.pi*cl(t*.86+.10))**.8+.010)*s*(1-.05*i);zz=z+(.085*np.sin(np.pi*t)**.7-.016*i+.03*(i%2))*s;P=np.stack([np.minimum(c[0]+face*Q[:,0]*s,c[2] if len(c)>2 else 9),c[1]+Q[:,1]*s,zz],1);v.group([(*p[:3],.006) for p in line(P,r*1.18,1.5)],.010)
def frond(v,W,z,l,n=12,r=.022,rise=.022,taper=.30):# a fern leaf, full and closed, low on the stone: its rib, and its feathers each against the next. (Thin ones far apart looked like the ribs of a beast from above, and there is none here)
    n=round(n*1.75);l=l*.92
    Q=curve(np.array([(*p,0) for p in W]),10);t=np.linspace(0,1,len(Q));Q[:,2]=z+.012+rise*np.sin(np.pi*cl(t*.9+.1));v.group(line(Q,r*(1-.5*t)),.008);w=l*(np.sin(np.pi*cl(t*.80+.16))**.8*(1-taper*t))*.74+.004;v.group([(*p[:3],.03) for p in line(Q-V(0,0,.012),w,.20)],.006);# the blade that holds the feathers together
    d=np.gradient(Q,axis=0);d/=np.linalg.norm(d,axis=1)[:,None]
    for i in range(n):
        f=(i+.7)/(n+.3);k=int(f*(len(Q)-1));m=l*(math.sin(math.pi*min(1,f*.80+.22))**.8*(1-taper*f)+.05);o=d[k]
        for s in(-1,1):e=V(-o[1]*s,o[0]*s,0);b=Q[k];g=b+(e*.86+o*.62)*m;q=b+(e*.50+o*.25)*m;v.group([(*cap(b+V(0,0,-.004),q+V(0,0,.002),.018,.030,.7),.008),(*cap(q+V(0,0,.002),g+V(0,0,-.014),.030,.010,.7),.008)],.016)
def scroll(v,x0,x1,y,s,z):# the running wave
    n=round((x1-x0)/s);s=(x1-x0)/n
    for i in range(n):
        c=x0+(i+.5)*s;W=V([.62,-.27],[.36,-.20],[.16,.02],[-.02,.26],[-.24,.25],[-.33,.05],[-.20,-.08],[-.09,.03])
        for q,(k,r) in enumerate(((1,.098),(.62,.050))):Q=curve(V(-.16,.05)+(W-V(-.16,.05))*k,6);t=np.linspace(0,1,len(Q));v.group(line(np.stack([c+Q[:,0]*s,y+Q[:,1]*s,z+.02*np.sin(np.pi*t)-.012*q],1),(r*(.45+.75*np.sin(np.pi*cl(t*.8+.12))))*s,1.3),.006)
def coping(v,W,H,h,seed,n,top=1.0,front=.20):
    r=np.random.default_rng(seed);c=np.r_[0,np.cumsum(r.uniform(.8,1.25,n))];c=c/c[-1]*W-W/2
    for i in range(n):a,b=c[i]+.011,c[i+1]-.011;dy=r.uniform(-.018,.012);f=front+r.uniform(-.022,.012);v.add(block(((a+b)/2,H-h/2+dy,(f-top)/2),((b-a)/2,h/2,(f+top)/2),.032,r.normal()*.0045,r.normal()*.010))
def blocks(v,W,y0,y1,seed,n,front,gap=.008,back=-.9,rd=.022):
    r=np.random.default_rng(seed);c=np.r_[0,np.cumsum(r.uniform(.75,1.25,n))];c=c/c[-1]*W-W/2
    for i in range(n):a,b=c[i]+gap,c[i+1]-gap;f=front+r.uniform(-.015,.012);v.add(block(((a+b)/2,(y0+y1)/2,(f+back)/2),((b-a)/2,(y1-y0)/2,(f-back)/2),rd,r.normal()*.003))
FIELD=-.13
def wall(name):
    W,H=(7.56,2.80) if name=='haul' else (6.98,3.02);h=.0125;v=Vol((-W/2-.06,-.03,-1.03),(W/2+.06,H+.07,.34),h);sand=.62 if name=='haul' else .84;hw=sand+.34# sand: how high it lies against the wall (measured in the place); it lies just at high water, so what the tide leaves on the stone is what the wave out of the Last Step throws up, a foot and more over it
    ch=.30;band=.24;pw=.30;foot=sand+.12
    v.add(block((0,H/2-.1,(FIELD-1)/2),(W/2-.02,H/2-.1,(1+FIELD)/2),.01));yb=H-ch-.02-band/2# the heart of it, and its field
    for s in(-1,1):# a pillar at either end, its head, its foot, and a strand down its face
        x=s*(W/2-pw/2-.005);v.add(block((x,(H-ch+foot)/2,-.42),(pw/2,(H-ch-foot)/2+.03,.56),.024));v.add(block((x-s*.005,H-ch-.14,-.40),(pw/2+.028,.125,.585),.022));v.cut(slab([(x-.088,foot+.13),(x+.088,foot+.13),(x+.088,H-ch-.36),(x-.088,H-ch-.36)],.095,.20,.01))
        yy=np.linspace(foot+.17,H-ch-.40,90)
        for i in(0,1):p=(yy-yy[0])/(yy[-1]-yy[0])*2*np.pi*3+i*np.pi;v.group(line(np.stack([x+.052*np.sin(p),yy,.105+.016*np.cos(p*1.)*(1 if i else -1)],1),.023),.004)
    coping(v,W,H,ch,11 if name=='haul' else 23,5);blocks(v,W,0,foot,5 if name=='haul' else 8,3 if name=='down' else 4,.205)
    xi=W/2-pw-.01
    for y in(yb+band/2+.005,yb-band/2-.012):v.add(block((0,y,-.25),(xi,.020,.345),.012))
    braid(v,-xi+.03,xi-.03,yb,.072,FIELD+.115,.033,.46);v.add(block((0,yb,FIELD-.02),(xi,band/2,.055),.01))
    top=yb-band/2-.03;G=[];cuts=[];z=FIELD+.155
    if name=='down':
        # seven treads down, out of the forest under the sea. Right of the last the floor of the sea
        xs=[-xi,-2.36,-1.55,-.74,.10,1.13,2.16,xi];ys=[foot+.50,foot+.42,foot+.34,foot+.25,foot+.15,foot+.06,foot+.0];H1=1.0
        for i in range(7):
            if ys[i]>foot+.02:v.add(block(((xs[i]+xs[i+1])/2,(ys[i]+foot-.1)/2,-.30),((xs[i+1]-xs[i])/2+.004,(ys[i]-foot+.1)/2,.40-.012*i),.018));v.add(block(((xs[i]+xs[i+1])/2+.01,ys[i]-.03,-.29),((xs[i+1]-xs[i])/2+.012,.032,.425-.012*i),.016))# the nosing throws its own line
        px=[-2.84,-1.99,-1.20,-.38,.56,1.58,2.58]
        for i in range(7):q,c=person(px[i],ys[i]+.004,H1*(1. if i<4 else .96),vary(WALK,40+i),1,z,'tunic',True,i);G.append(q);cuts+=c
        # the forest they leave: three ferns that lean after them
        for W_,l,n in(([(-2.52,ys[1]+.02),(-2.40,ys[1]+.50),(-2.20,ys[1]+.84),(-1.80,ys[1]+.92)],.20,11),([(-2.50,ys[1]+.10),(-2.58,ys[1]+.62),(-2.50,top-.10)],.13,8),([(-1.66,ys[2]+.02),(-1.56,ys[2]+.55),(-1.34,ys[2]+.92),(-.92,ys[2]+1.0)],.19,11),([(-.84,ys[3]+.02),(-.74,ys[3]+.65),(-.54,ys[3]+1.02),(-.10,ys[3]+1.10)],.18,11)):frond(v,W_,FIELD+.02,l,n)
        # the sea over them
        for x,y,s_ in((2.76,top-.31,.68),(1.94,top-.33,.72),(1.08,top-.35,.76)):breaker(v,(x,y,xi+.1),s_,FIELD+.055)
        for i in range(9):# its lines, behind them; each third one goes over them, and only there stands off the stone
            y=foot+.10+i*.112;x0=[.95,.60,.34,.16,.02,-.06,-.10,-.04,.08,.30][i];X=np.linspace(x0,xi-.01,80);t=(X-x0)/(xi-x0);Y=y+.042*np.sin(X*5.1+i*.55)+.02*np.sin(X*9.3+i*.4);over=i in(2,4,6);Rr=np.minimum(.040,.010+.16*t);Rr=Rr*(1-.9*np.max([np.exp(-(((X-p-.215*H1)**2+(Y-ys[4+q]-.86*H1)**2)/.19**2)**2) for q,p in enumerate(px[4:])],0));Z=np.full(80,FIELD+.004)
            if over:Z=Z+.235*np.max([np.exp(-((X-p)/.20)**4) for p in px[4:]],0)
            v.group([(*p[:3],.004) for p in line(np.stack([X,Y,Z],1),Rr,1.15)],.014)
    else:
        gy=foot+.20;v.add(block((0,gy-.02,-.28),(xi,.024,.37),.012));v.add(block((0,(foot+gy)/2,FIELD-.02),(xi,(gy-foot)/2,.07),.01));scroll(v,-xi+.03,xi-.03,(foot+gy)/2-.010,.34,FIELD+.10);H1=1.38;px=[-2.56,-1.96,-1.36,-.76,-.16]
        for i in range(5):q,c=person(px[i],gy,H1*(1-.008*i),vary(PULL,60+i),-1,z+(.02 if i%2 else 0),'cloth',False,i);G.append(q);cuts+=c
        # the great block on its sledge
        bx,by=1.32,gy+.385;v.add(block((bx,gy+.265,z-.02),(.99,.062,.20),.014));
        for s in(-1,1):v.add(block((bx+s*.90,gy+.345,z),(.075,.052,.17),.012));v.add(block((bx+s*.50,gy+.262,z+.03),(.055,.078,.185),.012))
        r=np.random.default_rng(3);v.add(block((bx,by+.41,z-.03),(.80,.41,.255),.055,.012,-.02))
        for i in range(26):a=r.integers(4);u=r.uniform(-.8,.8);e=[(bx+u,by+.82),(bx+u,by-.0),(bx-.81,by+.41+u*.46),(bx+.81,by+.41+u*.46)][a];v.cut(ell((*e,z+.225+r.uniform(-.05,.03)),(r.uniform(.06,.17),r.uniform(.03,.08) if a<2 else r.uniform(.06,.15),r.uniform(.04,.09)),r.uniform(-.5,.5)),.012)
        for i in range(4):c=(bx-.72+i*.48,gy+.105);v.add((lambda c:(lambda X,Y,Z:np.maximum(np.hypot(X-c[0],Y-c[1])-.102,abs(Z-z)-.19),V(c[0]-.11,c[1]-.11,z-.2),V(c[0]+.11,c[1]+.11,z+.2)))(c),.0);[v.cut((lambda c,q:(lambda X,Y,Z:np.maximum(abs(np.hypot(X-c[0],Y-c[1])-q)-.006,z+.172-Z),V(c[0]-.11,c[1]-.11,z+.17),V(c[0]+.11,c[1]+.11,z+.2)))(c,q),.004) for q in(.035,.068)]
        # two ropes over their shoulders, twisted
        for k,(y0,y1,dz) in enumerate(((gy+.935,by+.53,.155),(gy+.665,by+.28,.165))):
            X=np.linspace(-2.90 if k==0 else -2.96,bx-.80,150);t=(X-X[0])/(X[-1]-X[0]);Y=y0+(y1-y0)*t-.05*np.sin(np.pi*t);Z=z+dz+(.095)*ss(.90,1,t);Q=np.stack([X,Y,Z],1);Q=np.vstack([Q,[[x,y1,z+.245] for x in np.linspace(bx-.76,bx+.78,60)],[[bx+.835,y1,z+.20],[bx+.84,y1,z]]]);l=np.r_[0,np.cumsum(np.linalg.norm(np.diff(Q,axis=0),axis=1))]
            for i in range(3):p=l/.17*2*np.pi+i*2*np.pi/3;v.group(line(Q+np.stack([0*p,np.sin(p)*.021,np.cos(p)*.021],1),.0235),.004)
        for i,x in enumerate((2.60,3.16)):
            q,c=person(x,gy,H1*.92,vary(LEVER,80+i),-1,z-(.0 if i else .01),'cloth',False,9+i);G.append(q);cuts+=c;a=V(x-.30*H1,gy+.58*H1,z+.05);b=V(x-.50*H1 if i==0 else x-.50*H1,gy+.10 if i==0 else gy+.02,z+.06);d=(a-b)/np.linalg.norm(a-b);G.append([(*cap(b,a+d*.07,.040,.026),.004)])
        pass
        # the fern of the yard behind them, and one over the first of the haulers
        for W_,l,n in(([(3.16,gy+.62),(3.10,top-.34),(2.84,top-.12),(2.36,top-.14)],.19,11),([(-.52,top-.03),(-.20,top-.12),(.10,top-.26),(.26,top-.52)],.15,9)):frond(v,W_,FIELD+.02,l,n)
    for L in G:v.group(L,.010)
    for c in cuts:v.cut(c,.004)
    D=v.D;y=(v.lo[1]+np.arange(v.n[1])*h).reshape(1,-1,1)
    # two cracks, and time. What the tide reaches is rounder than what it does not
    r=np.random.default_rng(7 if name=='haul' else 9)
    for x,y0,y1 in(((.05,.0,foot),(-2.2,H-ch,H)) if name=='haul' else ((-1.05,foot-.1,ys[3]),(1.9,H-ch,H))):
        Q=np.stack([x+np.cumsum(r.normal(0,.035,9)),np.linspace(y0-.02,y1+.02,9)],1);v.group and [v.cut(slab([(Q[i,0]-.006,Q[i,1]),(Q[i,0]+.007,Q[i,1]),(Q[i+1,0]+.007,Q[i+1,1]),(Q[i+1,0]-.006,Q[i+1,1])],.0,.24,.001),.006) for i in range(8)]
    n1,n2,n3=v.noise(.55,1),v.noise(.12,2),v.noise(.045,3);S=nd.gaussian_filter(D,1.7);tide=ss(hw+.05,hw-.40,y+.08*n1);D=D*(1-.55*tide)+S*.55*tide;B=nd.gaussian_filter(D,4);edge=cl((B-D)/.016);chip=ss(.34,.75,v.noise(.10,4)+.35*n1)*edge
    D=D+.006*n2+.0035*n3+.020*chip+tide*.006*cl(n3*1.4);salt=ss(hw-.06,hw+.03,y+.07*n1+.03*n2)*ss(hw+.36,hw+.10,y+.13*n1+.05*n2);D=D-.006*salt*cl(n3+.3)
    P,I=skin(D,v.lo,h);N=np.stack([at(g,P,v.lo,h) for g in np.gradient(nd.gaussian_filter(D,.7))],1);N/=np.maximum(np.linalg.norm(N,axis=1)[:,None],1e-9);fn=np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]])
    if (fn*N[I].sum(1)).sum(1).mean()<0:I=I[:,::-1]
    m=P[I].mean(1);I=I[~((m[:,2]<-.965)|(m[:,1]<.012))]# nobody comes behind it or under it
    occ=(D<0).astype('f4');ao=1-sum(w*cl(at(nd.gaussian_filter(occ,s),P+N*h*s*.9,v.lo,h)*q) for s,w,q in((2.,.30,2.),(5.,.40,2.),(11.,.30,1.9)));ao=cl(ao*1.35);e=cl((at(nd.gaussian_filter(D,3),P,v.lo,h))/.014)
    a=lambda A:at(np.broadcast_to(A,D.shape),P,v.lo,h);s_,t_,n_,c_=a(salt),a(tide),a(n1),a(n2)
    # colour: clean pale stone; dark where the cuts go deep; the white crust; under it the wet, brown and olive
    C=V(.67,.555,.42)*(1+.10*n_+.07*c_)[:,None]*(.26+.74*ao**1.15)[:,None]*(1+.26*e)[:,None];C*=(1-.16*ss(.35,.8,a(v.noise(.3,8)))*ss(H-ch,H-ch-.5,P[:,1]))[:,None]
    low=V(.33,.29,.19)*(.34+.66*ao)[:,None]*(1+.5*e)[:,None]*(1+.25*c_)[:,None];w=ss(hw+.06,hw-.10,P[:,1]+.07*n_+.03*c_)[:,None];C=C*(1-w)+low*w;k=(s_*ss(.05,.5,ao)*ss(-.55,.25,c_+.5*e+.3*n_))[:,None]*.86;C=C*(1-k)+V(1.,.985,.95)*k
    out=[(P,N,np.minimum(C,1),I)];out+=crust(P,N,I,ao,n_+.6*c_,lambda q:ss(sand-.12,sand+.02,q)*ss(hw+.03,hw-.14,q),430,r,(.013,.036));out+=weeds(P,N,I,lambda q:ss(sand-.06,sand+.10,q)*ss(hw-.02,hw-.20,q),84,r,floor=.0,lim=lambda c:.02+ss(.15,.7,np.sin(c[:,0]*2.9+1.)+.6*np.sin(c[:,0]*7.1)),L=(.12,.30))
    save(name,out)
# ---- what the sea puts on it
def crust(P,N,I,ao,n,where,want,r,size,lim=None):# barnacles: little ribbed cones with an open mouth, in crowds
    m=P[I];A=np.linalg.norm(np.cross(m[:,1]-m[:,0],m[:,2]-m[:,0]),axis=1);c=m.mean(1);w=A*where(c[:,1])*ss(.05,.75,n[I].mean(1))*(N[I].mean(1)[:,2]>-.3);
    if lim is not None:w=w*lim(c)
    q=r.choice(len(I),want,p=w/w.sum());o=[];K=6
    for t in q:
        a=N[I[t]].mean(0);a=a/np.linalg.norm(a);u=np.cross(a,[.3,1,.2]);u/=np.linalg.norm(u);b=np.cross(a,u);s=r.uniform(*size)*(1+.5*(r.random()<.15));g=np.arange(K)/K*2*np.pi+r.uniform(0,2);ring=u*np.cos(g)[:,None]+b*np.sin(g)[:,None];wob=1+r.uniform(-.18,.18,K)[:,None];h=s*r.uniform(.8,1.3);p=c[t]-a*.004
        Q=np.vstack([p+ring*s*wob,p+a*h+ring*s*.50*wob,p+a*h*.95+ring*s*.44*wob,[p+a*h*.45]]);M=np.vstack([ring*.8+a*.6,ring*.5+a,ring*-.3+a,[a]]);M/=np.linalg.norm(M,axis=1)[:,None];l=r.uniform(.78,1.);C=np.vstack([np.tile(V(.50,.47,.40)*l,(K,1)),np.tile(V(.98,.96,.90)*l,(K,1)),np.tile(V(.5,.47,.42)*l,(K,1)),[V(.05,.05,.05)]]);J=[]
        for i in range(K):j=(i+1)%K;J+=[(i,j,K+i),(j,K+j,K+i),(K+i,K+j,2*K+i),(K+j,2*K+j,2*K+i),(2*K+i,2*K+j,3*K)]
        J=np.array(J);f=np.cross(Q[J[:,1]]-Q[J[:,0]],Q[J[:,2]]-Q[J[:,0]]);bad=(f*M[J].sum(1)).sum(1)<0;J[bad]=J[bad][:,::-1];o.append((Q,M,C,J))
    return o
def weeds(P,N,I,where,want,r,floor=None,lim=None,L=(.12,.30)):# bladder weed: it holds on to an edge and hangs
    m=P[I];A=np.linalg.norm(np.cross(m[:,1]-m[:,0],m[:,2]-m[:,0]),axis=1);c=m.mean(1);f=N[I].mean(1);w=A*where(c[:,1])*ss(-.2,.5,f[:,1])*ss(-.1,.5,f[:,2]+.7*abs(f[:,1]))*(1+3*ss(.05,.18,c[:,2]))
    if lim is not None:w=w*lim(c)
    o=[]
    for t in r.choice(len(I),want,p=w/w.sum()):
        b=c[t];n=f[t]/np.linalg.norm(f[t]);hz=V(n[0],0,n[2]+.35);hz/=np.linalg.norm(hz);sd=np.cross([0,1,0],hz);hue=V(.085,.080,.022)*r.uniform(.7,1.5)
        for i in range(r.integers(6,10)):
            l=r.uniform(*L);w0=r.uniform(.010,.019);x=r.normal()*.045;T=np.linspace(0,1,5);sp=r.normal()*.10;Q=b+sd*(x+sp*T**1.3)[:,None]+hz*(.012+.07*np.sin(np.pi*cl(T*.72))*r.uniform(.6,1.3)+r.uniform(0,.02))[:,None]+V(0,1,0)*(.02*np.sin(np.pi*cl(T*1.6))-l*T**1.25)[:,None]
            if floor is not None:Q[:,1]=np.maximum(Q[:,1],floor+.01)
            wd=(w0*np.array([.5,1.,1.15,1.,.25]))[:,None]*sd;q=np.vstack([Q-wd,Q+wd]);g=np.gradient(Q,axis=0);nn=np.cross(g,sd);nn*=np.sign((nn*hz).sum(1))[:,None]+1e-9;nn/=np.maximum(np.linalg.norm(nn,axis=1)[:,None],1e-9);J=[]
            for k in range(4):J+=[(k,k+1,5+k),(k+1,6+k,5+k)]
            J=np.array(J);M=np.vstack([nn-sd*.35,nn+sd*.35]);M/=np.linalg.norm(M,axis=1)[:,None];ff=np.cross(q[J[:,1]]-q[J[:,0]],q[J[:,2]]-q[J[:,0]]);bad=(ff*M[J].sum(1)).sum(1)<0;J[bad]=J[bad][:,::-1];C=hue*(.55+.9*np.r_[T,T])[:,None];o.append((q,M,C,J))
    return o
def save(name,L):# the stone by itself (it is thinned), then all that sits on it
    for k,l in(('',L[:1]),('_on',L[1:])):
        o=0;J=[]
        for p in l:J.append(p[3]+o);o+=len(p[0])
        np.concatenate([np.concatenate([p[i] for p in l]).astype('<f4').ravel() for i in range(3)]).tofile(f'{OUT}/{name}{k}.f32');np.concatenate(J).astype('<u4').tofile(f'{OUT}/{name}{k}.u32')
    A=L[0][0];print(name,len(L[0][3]),'+',sum(len(p[3]) for p in L[1:]),'triangles',A.min(0).round(2),A.max(0).round(2),flush=True)
exec(open(os.path.join(HERE,'steps_mouth.py'),encoding='utf8').read()) if os.path.exists(os.path.join(HERE,'steps_mouth.py')) else None
if __name__=='__main__':
    for w in sys.argv[2:]:{'haul':lambda:wall('haul'),'down':lambda:wall('down'),'laststep':lambda:mouth(),'picture':lambda:pictures()}[w]()
