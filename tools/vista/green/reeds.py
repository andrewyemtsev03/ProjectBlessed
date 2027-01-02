# THE REEDS OF THE SLOW WATER: pale straw, dry heads, every blade and every head cut as a shape of its own; nowhere a picture with holes.   python reeds.py <out folder>      then reeds.mjs <out folder>
#   0 IS THE WATER (or the earth, where they stand dry); the stems go 1.1 m below it. Each clump twice: as it is, and `_far`, the same reeds in the same places with five triangles each
#   One reed is one piece (its leaves and its head begin on corners of its stem), so that the world's list maker can leave out whole reeds and never half a one
import sys,json,math,numpy as np
OUT=sys.argv[1];V=lambda *a:np.array(a,float);cl=lambda x,a=0.,b=1.:min(b,max(a,x));mix=lambda a,b,t:a+(b-a)*t
STRAW=V(.60,.405,.125);PALE=V(.74,.54,.21);BROWN=V(.36,.245,.115);GREEN=V(.29,.30,.10);HEAD=V(.43,.275,.11);SILVER=V(.68,.50,.255);MUD=V(.17,.135,.075)
class Mesh:
    def __init__(s):s.P,s.N,s.U,s.C,s.I=[],[],[],[],[]
    def v(s,p,n,u,c):s.P.append(p);s.N.append(n/max(1e-9,np.linalg.norm(n)));s.U.append(u);s.C.append(np.clip(c,0,1));return len(s.P)-1
    def f(s,*t):s.I+=t
def reed(M,R,foot,h,lean,bend,far,o,wet=1.1,snap=None):
    """foot: x z; h: how high its head stands; lean: which way (x z) and how much; bend: how much more of it up there; snap: (at what height it is broken, which way its upper half hangs, how steep)"""
    L=V(lean[0],0,lean[1]);ln=np.linalg.norm(L);hue=mix(STRAW,PALE,R.random()**1.2)*R.uniform(.84,1.12);hue=mix(hue,BROWN,.55) if R.random()<.10 else hue;dark=o.get('dark',lambda p:1.);w=R.uniform(0,6.28)
    def at(t):y=h*t;return V(foot[0],0,foot[1])+L*(y*(.55+.45*t)+bend*h*t*t*t)+V(0,y*(1-.5*ln*ln*t)-bend*h*.30*t**3*ln,0)
    def li(p):
        if snap and math.hypot(p[0]-foot[0],p[2]-foot[1])>.22:return .82# what lies on the water is dry on top, not wet and dark like a foot
        return dark(p)*mix(.20,1.,cl((p[1]+.05)/(.62*o['top']))**.9)
    if snap:
        sy,a,down=snap;t0=sy/h;K=at(t0);D=V(math.cos(a)*math.cos(down),-math.sin(down),math.sin(a)*math.cos(down));fall=h-sy
        def at2(t,base=at):
            if t<=t0:return base(t)
            p=K+D*fall*(t-t0)/(1-t0);p[1]=max(p[1],.03+.05*R.random()) if p[1]<.06 else p[1];return p
        path=at2;ts=[0,t0*.999,1]
    else:path=at;ts=[0,.5,1] if not far else [0,1]
    side=V(math.cos(w),0,math.sin(w));r0=.017*R.uniform(.85,1.2)
    if far:# two blades of stem, one broad leaf, one head
        a=V(foot[0]-side[0]*.02,-wet,foot[1]-side[2]*.02);T=path(1.);Mi=path(.5);e=side*.036;i0=M.v(a,V(0,1,0),(0,0),MUD*.6);i1=M.v(Mi-e,side*-.5+V(0,1,0),(0,.4),hue*li(Mi));i2=M.v(Mi+e,side*.5+V(0,1,0),(.3,.4),hue*li(Mi)*.9);top=M.v(T,V(0,1,0),(.1,.9),hue*li(T)*.95);M.f(i0,i1,i2,i1,top,i2);b_=R.uniform(0,6.28);d_=V(math.cos(b_),0,math.sin(b_));z_=path(R.uniform(.55,.7));M.f(i1,i2,M.v(z_+d_*R.uniform(.35,.6)+V(0,R.uniform(.0,.3),0),V(0,1,0)+d_*.4,(.3,.9),hue*li(z_)))
    else:
        rows=[]
        for q,(y,r) in enumerate([(None,r0*1.1)]+[(t,r0*(1.05-.62*t)) for t in ts]):
            p=V(foot[0],-wet,foot[1]) if y is None else path(y);c=(MUD*.5 if y is None else hue*li(p)) if q!=1 else mix(MUD,hue,.3)*.5;lie=bool(snap) and q==len(ts);ax=V(-D[2],0,D[0])/max(.01,math.hypot(D[0],D[2])) if lie else 0;of=[V(math.cos(w+k*2.094),0,math.sin(w+k*2.094)) if not lie else ax*math.cos(k*2.094+.5)+V(0,1,0)*math.sin(k*2.094+.5) for k in range(3)];rows.append([M.v(p+of[k]*r,of[k]+V(0,.35,0),(k/3,(0 if y is None else y*h)/1.1),c) for k in range(3)])
        for a,b in zip(rows,rows[1:]):
            for k in range(3):j=(k+1)%3;M.f(a[k],b[k],b[j],a[k],b[j],a[j])
        # leaves: out of the stem, up, over, and the point hangs
        n=o.get('leaves',5);g0=R.uniform(0,6.28)
        for i in range(n):
            t=mix(.16,.90,(i+R.uniform(.1,.9))/n);near=min(range(1,len(rows)),key=lambda q:abs(ts[q-1]-t));t=ts[near-1] if snap else t;z=path(t);a=g0+i*2.6+R.uniform(-.4,.4);d=V(math.cos(a),0,math.sin(a));d=d+L*1.2;d/=np.linalg.norm(d);s=V(-d[2],0,d[0]);l=R.uniform(.60,1.05)*o.get('long',1.)*(1.1-.35*t);wd=R.uniform(.017,.026);up=R.uniform(.7,1.35);old=t<.4 and R.random()<.5
            c=mix(hue,GREEN,R.uniform(.3,.75)) if t<.55 and R.random()<.28 else mix(hue,PALE,R.uniform(0,.5))
            if old:up=-.2;c=mix(c,BROWN,.55)
            # its root is a corner of the stem, as near as there is one; a stem has few, so the blade begins as a sheath along it
            b=M.P[rows[near][i%3]];ib=rows[near][i%3];q=[]
            for k,(u,yy) in enumerate(((.24,up*.34),(.52,up*.46-.04))):p=z+d*l*u+V(0,l*yy,0);nn=V(0,1,0)+d*(.1+.7*u)*(1 if k else -.4);q.append((M.v(p-s*wd*(1.1 if k==0 else .85),nn-s*.35,(.05,u*l/1.1),c*li(p)),M.v(p+s*wd*(1.1 if k==0 else .85),nn+s*.35,(.45,u*l/1.1),c*li(p)*.88)))
            tip=z+d*l*.80+V(0,l*(up*.34-.30),0);tp=M.v(tip,V(0,1,0)+d*.6,(.25,l/1.1),c*li(tip)*.9);M.f(ib,q[0][0],q[0][1],q[0][0],q[1][0],q[0][1],q[0][1],q[1][0],q[1][1],q[1][0],tp,q[1][1])
        top=rows[-1][0];T=path(1.)
    # the head: a plume that the wind has combed to one side
    if o.get('heads',1.)<R.random():return
    a=R.uniform(-.9,.9)+o.get('wind',0.);d=V(math.cos(a),0,math.sin(a));d=d*.75+L*1.1;d/=np.linalg.norm(d);l=R.uniform(.28,.58)*o.get('plume',1.);hc=mix(HEAD,SILVER,R.random())*R.uniform(.88,1.12);hang=bool(snap)
    if far:
        s=V(-d[2],0,d[0]);m=T+d*l*.5+V(0,l*.20 if not hang else -.02,0);e=T+d*l*.95-V(0,l*.05 if not hang else -.05,0);M.f(top,M.v(m-s*l*.12,V(0,1,0)-s*.3,(0,.5),hc),M.v(m+s*l*.12,V(0,1,0)+s*.3,(.5,.5),hc*.9));i=len(M.P);M.f(i-2,M.v(e,V(0,1,0)+d*.5,(.2,.9),hc*.85),i-1);return
    # a full, flat spindle that rises, goes over and hangs; two wisps at its sides so that its outline is never a clean one
    s=V(-d[2],0,d[0]);rs=R.uniform(.30,.55);cv=lambda u:T+d*l*(u*.92)+V(0,l*(rs*u*1.5-(rs+.42)*u*u) if not hang else max(.02-T[1],-l*.30*u),0);prev=None
    for u,ww,cc in((.26,.036,.84),(.58,.042,1.04)):
        p=cv(u);k=ww*l/.4*R.uniform(.85,1.2);q=[M.v(p-s*k,V(0,.7,0)-s,(0,u*.4),hc*cc*.94),M.v(p+V(0,k*.62,0),V(0,1,0),(.2,u*.4),hc*cc*1.08),M.v(p+s*k,V(0,.7,0)+s,(.4,u*.4),hc*cc*.90),M.v(p-V(0,k*.5,0),V(0,-.4,0)+d*.3,(.3,u*.4),hc*cc*.62)]
        for g in range(4):
            h_=(g+1)%4
            if prev is None:M.f(top,q[g],q[h_])
            else:M.f(prev[g],q[g],q[h_],prev[g],q[h_],prev[h_])
        first=q if prev is None else first;prev=q
    e=M.v(cv(1.),V(0,.6,0)+d*.8,(.2,.45),hc*1.1)
    for g in range(4):M.f(prev[g],e,prev[(g+1)%4])
    for sg,g in((-1,0),(1,2)):u=R.uniform(.72,1.0);w_=cv(u)+s*sg*l*R.uniform(.13,.22)-V(0,l*R.uniform(.06,.2),0);M.f(first[g],prev[1] if R.random()<.5 else prev[g],M.v(w_,V(0,1,0)+s*sg*.5,(.1,.4),hc*1.05))
def litter(M,R,n,rad,far,o,ring=(.3,1.),y=.03):# blades that have fallen, on the water round the foot
    for i in range(n):
        a=R.uniform(0,6.28);k=rad*math.sqrt(R.uniform(ring[0]**2,ring[1]**2));b=R.uniform(0,6.28);l=R.uniform(.35,.95);d=V(math.cos(b),0,math.sin(b));s=V(-d[2],0,d[0])*R.uniform(.018,.032);p=V(math.cos(a)*k*o.get('sx',1.),y+R.uniform(0,.03),math.sin(a)*k*o.get('sz',1.));c=mix(STRAW,BROWN,R.random())*R.uniform(.55,.9)
        if far and i%3:continue
        t=2.2 if far else 1.;q=[M.v(p-d*l*.5,V(0,1,0),(0,0),c),M.v(p-s*t+V(0,.02,0),V(0,1,0),(0,.4),c),M.v(p+s*t+V(0,.02,0),V(0,1,0),(.3,.4),c*.9),M.v(p+d*l*.5,V(0,1,0),(.2,.8),c)];M.f(q[0],q[1],q[2],q[1],q[3],q[2])
def clump(seed,n,h,rad,far,wind=0.,split=0,**k):# a standing one. split: how many heads of its own it has: a clump is never one round tuft
    R=np.random.default_rng(seed);M=Mesh();ce=[V(0,0)] if not split else [V(math.cos(q*2.4+seed),math.sin(q*2.4+seed))*rad*.55 for q in range(split)];hs=[1.]+[R.uniform(.78,.96) for _ in ce[1:]];top=h;o=dict(top=h,wind=wind,dark=lambda p:mix(.72,1.,cl(math.hypot(p[0],p[2])/rad)) if p[1]<h*.6 else 1.,**k)
    for i in range(n):
        r=np.random.default_rng(seed*1000+i);q=i%len(ce);rr=rad*(.62 if split else 1.);f=math.sqrt((i+.5)/n);a=i*2.39996+r.uniform(-.5,.5);u=V(math.cos(a),math.sin(a))*f*rr*r.uniform(.8,1.15);foot=ce[q]+u;out=foot/max(.2,rad);hh=h*hs[q]*(1.04-.30*f**2)*r.uniform(.80,1.04);lean=out*r.uniform(.05,.17)+V(math.cos(wind),math.sin(wind))*r.uniform(.02,.10)
        reed(M,r,foot,hh,lean,r.uniform(.02,.12),far,o)
    litter(M,np.random.default_rng(seed+5),9,rad*1.15,far,dict());return M
def edge(seed,n,h,far,half=1.45,**k):# the bank's edge: long x, its back to the land at -z, over the water at +z
    M=Mesh();o=dict(top=h*.8,wind=math.pi/2,dark=lambda p:mix(.62,1.,cl((p[2]+.5)/.9)) if p[1]<h*.5 else 1.,**k)
    for i in range(n):
        r=np.random.default_rng(seed*1000+i);x=mix(-half,half,((i*.61803)+r.uniform(-.03,.03))%1);b=(i+.5)/n;z=mix(-.55,.42,b)+.13*math.sin(x*2.3+seed)+r.uniform(-.1,.1);e=1-.42*(abs(x)/half)**3;hh=h*mix(1.,.74,b)*r.uniform(.78,1.05)*e;lean=V(r.normal()*.07+.06*x,mix(.06,.46,b**1.3)*r.uniform(.6,1.25));reed(M,r,V(x,z),hh,lean,mix(.05,.34,b)*r.uniform(.5,1.2),far,o)
    litter(M,np.random.default_rng(seed+5),14,1.,far,dict(sx=half,sz=.9),(.2,1.));return M
def broken(seed,far):# something heavy went through, toward +x: a few still stand at the rim, some hang from their break, the rest lies pressed the one way
    M=Mesh();h=2.9;o=dict(top=h*.6,leaves=4)
    for i in range(40):
        r=np.random.default_rng(seed*1000+i);f=math.sqrt((i+.5)/40);a=i*2.39996+r.uniform(-.4,.4);foot=V(math.cos(a)*f*1.25,math.sin(a)*f*.95);way=r.normal()*.24+foot[1]*.35;rim=abs(foot[1])>.58
        if rim and i%3==0:reed(M,r,foot,h*r.uniform(.66,.95),V(math.cos(way),math.sin(way))*r.uniform(.08,.3),.1,far,o)
        elif i%5==1:reed(M,r,foot,r.uniform(.35,.95),V(r.normal()*.12,r.normal()*.12),0,far,dict(o,heads=0.,leaves=1,long=.6))# a stump
        elif i%3==2:reed(M,r,foot,h*r.uniform(.7,.95),V(.1,0),0,far,o,snap=(r.uniform(.45,1.15),way,r.uniform(.55,.95)))
        else:reed(M,r,foot,h*r.uniform(.7,1.),V(.05,0),0,far,o,snap=(r.uniform(.05,.16),way,r.uniform(.02,.06)))
    litter(M,np.random.default_rng(seed+5),20,1.,far,dict(sx=1.6,sz=1.1),(.1,1.));return M
SET=dict(reeds_tall=lambda f:clump(11,32,3.85,.84,f,.4),reeds_tall_b=lambda f:clump(12,34,3.55,.94,f,2.1,split=3),reeds_tall_c=lambda f:clump(13,26,4.15,.72,f,4.0,split=2,long=1.15),
 reeds_mid=lambda f:clump(21,26,2.85,.76,f,1.2),reeds_mid_b=lambda f:clump(22,28,2.65,.88,f,3.3,split=3),reeds_low=lambda f:clump(31,20,2.15,.64,f,.2,leaves=4,plume=.85),reeds_low_b=lambda f:clump(32,18,1.95,.68,f,2.7,split=2,leaves=4,plume=.8,heads=.7),
 reeds_edge=lambda f:edge(41,40,2.95,f,plume=.82),reeds_edge_b=lambda f:edge(42,34,2.55,f,1.25,plume=.8),reeds_broken=lambda f:broken(51,f))
b=b'';J={}
for name,make in SET.items():
    for far in(0,1):
        M=make(far);e={};P=np.array(M.P);T=np.array(M.I).reshape(-1,3);N=np.array(M.N);fn=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]]);b_=(fn*N[T].sum(1)).sum(1)<0;T[b_]=T[b_][:,[0,2,1]];M.I=T.ravel().tolist()# every face looks where its corners look
        for k,d,t in(('P',M.P,'<f4'),('N',M.N,'<f4'),('U',M.U,'<f4'),('C',M.C,'<f4'),('I',M.I,'<u4')):q=np.asarray(d,t).ravel();e[k]=[len(b),len(q)];b+=q.tobytes()
        J[name+('_far' if far else '')]=e;print(f"{name+('_far' if far else ''):18s}{len(M.I)//3:6d} triangles  x {P[:,0].min():.2f} {P[:,0].max():.2f}  y {P[:,1].max():.2f}  z {P[:,2].min():.2f} {P[:,2].max():.2f}")
open(OUT+'/reeds.bin','wb').write(b);json.dump(J,open(OUT+'/reeds.json','w'))
