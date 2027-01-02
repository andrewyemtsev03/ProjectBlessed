# THE RAFTS OF THE WORKS that were never finished, and the light form of the great raft for the distance.   python rafts.py <works> <plain folder> raft_decking|raft_bed|great_raft_far      then works.mjs (the two), far.mjs (the far one)
#   Work stopped, it was not wrecked: nothing is broken, every tool lies where a hand put it down. 0 is the GROUND, level; bow +x; what is to be seen looks to -z (the eye stands there when they point at the island, face -38)
import sys,os
me3=os.path.dirname(os.path.abspath(__file__));want3=sys.argv[3:];sys.argv=[os.path.join(me3,'cove.py'),sys.argv[1],sys.argv[2],'-'];exec(open(os.path.join(me3,'cove.py'),encoding='utf8').read())
def bed(R,y,n,r,x0,x1,beams,rb,lashed,half):# the logs of a raft of this size, bow drawn to a point
    zs=np.linspace(-half,half,n);return raftbody(R,zs,[x0+.35*(abs(z)/half)**2+R.normal()*.07 for z in zs],[x1-1.15*(abs(z)/half)**1.5+R.normal()*.05 for z in zs],r,beams,rb,y,lashed=lashed,bover=.30)
def rollers(R,xs,half,r,g=.0):
    L=[]
    for x in xs:L+=rlog(R,(x+R.normal()*.03,g+r,-half-.45+R.normal()*.08),(x+R.normal()*.06,g+r,half+.45+R.normal()*.08),r,(.92,.82,.68),0,11,'rollers',.15)
    return L
def chock(R,x,z,r,s):return wedge(R,.34,(x+s*(r+.27),.055,z),rot('y',-s*math.pi/2))# a wedge under a roller, so that it stays where it is
def line(L,W,r=.021,K=6,end=None,R=None):
    C=spline(W,.055);L.append(tube('lash','rope',C,r,K=K,turn=.10))
    if end:L.extend(fray('lash',C[-1],C[-1]-C[-4],R,r*1.05,7,end,0,.02))
# ---- ONE: the bed is lashed, the deck half laid
def raft_decking():
    R=rnd(911);L=[];r=.255;half=1.86;rr=.15;y=2*rr+r;beams=(-2.45,-.75,.95,2.45);rb=.115;L+=rollers(R,(-2.6,-.85,.9,2.55),half,rr)
    for x,z,s in((-2.6,-1.5,-1),(2.55,-1.45,1),(2.55,1.5,1),(-2.6,1.5,-1)):L+=chock(R,x,z,rr,s)
    # under the planks nobody sees a knot
    b,ty=bed(R,y,8,r,-3.55,3.75,beams,rb,lambda x,z:z<.75 or z>half-.1,half);L+=b;D=ty+.055;h=.055;z=half+.16;x0,x1=-3.0,2.95;k=0
    while z>-.08:
        w=R.uniform(.24,.35);cut=(-.75,.95)[k%2] if k%3 else None;c=np.array((1.24,1.13,.98))*R.uniform(.9,1.06)
        for a,bb in([(x0,cut-.012),(cut+.012,x1)] if cut is not None else[(x0,x1)]):
            if z<.25 and a>0:continue# the last row lacks its second plank: it lies askew before its place
            L+=plank(R,(a+R.normal()*.05,D-h/2,z-w/2),(bb+R.normal()*.05,D-h/2,z-w/2),w-.022,h,'timber',c,'deck',.003)
        z-=w;k+=1
    e=z;L+=plank(R,(.55,D+.03,e-.10),(3.15,D+.035,e-.47),.30,h,'timber',(1.30,1.18,1.0),'deck',.004)
    # the ones that were to follow: a neat pile across the bare stern, and two that lean on its side
    for j in range(5):
        for q in range(2):L+=plank(R,(-3.10+R.normal()*.06,ty+.03+j*.060,-1.02+q*.33-.28),(-.95+R.normal()*.12,ty+.03+j*.060,-1.02+q*.33-.28+R.normal()*.03),.30,.054,'timber',np.array((1.24,1.12,.95))*R.uniform(.88,1.08),'deck',.003)
    for x,a in((1.35,.10),(1.82,-.06)):L+=plank(R,(x,.03,-half-1.05),(x+a,ty+.04,-half-.10),.29,.05,'timber',np.array((1.2,1.08,.9))*R.uniform(.92,1.05),'deck',.006)
    # a rail tied at one end, its other end still free; the line that was to hold it runs off over the planks
    L+=rlog(R,(-3.15,D+.07,half+.12),(3.1,D+.075,half+.10),.072,(1.,.88,.7),.002,9,'rails',.1)
    for x in(-2.45,-.75):L.append(lash((x,D+.06,half+.115),(1,0,0),.083,R,4,.02,'lash'))
    line(L,[(.95,D+.02,half+.22),(.95,D+.165,half+.10),(.99,D+.05,half-.05),(1.25,D+.025,half-.35),(1.9,D+.024,half-.50),(2.2,D+.024,half-.9),(1.7,D+.024,half-1.15),(1.35,D+.024,half-.95)],end=.14,R=R)
    # where the hands stopped: the maul on the last plank, one wedge driven half, three in a row, the gourd they drank from, a coil
    L+=maul(R,(-.35,D+.11,e+.20),rot('y',2.0));L+=wedge(R,.34,(.20,D-.02,e-.10),rot('x',1.15))
    for i in range(3):L+=wedge(R,.34,(-.62+i*.19,D+.045,e+.62),rot('y',R.normal()*.05))
    L+=gourd(R,.34,(2.35,D+.17,half-.28),K=13);q=coil(R,(-1.75,D,half-.62),.30,5,3,.024,'lash');L.append(q[0])
    for x in(2.45,):line(L,[(x+.05,ty+.06,-.75),(x+.2,ty+.02,-1.1),(x+.1,y+r*.6,-1.6),(x+.05,y+.02,-half-r-.02),(x+.1,.35,-half-r-.06),(x+.25,.03,-half-r-.22),(x+.75,.025,-half-r-.40),(x+1.05,.025,-half-r-.2)],end=.16,R=R)
    L+=chipwood(R,80,lambda i:(R.uniform(-3.4,3.6),-half-.75+R.normal()*.32) if i%4 else(3.6+R.normal()*.3,R.uniform(-2,2)),.05,.18);write_model('raft_decking',under(L))
# ---- TWO: only a bed. Nine logs on their rollers, the cords laid under them, and nobody came back to tie
def raft_bed():
    R=rnd(923);L=[];r=.255;half=1.95;rr=.15;y=2*rr+r;yb=y+r+.1;L+=rollers(R,(-2.55,-.75,1.05,2.75),half,rr)
    for x,z,s in((-2.55,-1.55,-1),(2.75,-1.5,1),(2.75,1.55,1)):L+=chock(R,x,z,rr,s)
    zs=np.linspace(-half,half,8);xs=(-2.15,.10,2.15)
    for i,z in enumerate(zs):
        a=-3.55+.35*(z/half)**2+R.normal()*.16;b=3.7-1.0*(abs(z)/half)**1.5+R.normal()*.14;tu=0;q=np.array((1.18,1.06,.90))*R.uniform(.9,1.08)
        if i==0:# the last one came up from this side and is not home yet: a hand's breadth off, askew, the bark still on it
            c=even(np.array([(a+.25,y+.01,z-.36),(0,y+.02,z-.24),(b+.2,y+.01,z-.13)]),.36);L+=trunk(R,c,r*.95,1.15,'logs');continue
        if i==5:# this one they were peeling where it lay
            L+=rlog(R,(a,y,z),(b,y,z),r,q*1.08,.004,14,'logs',.9);c=even(np.array([(a+.02,y+.006,z),(a+3.0,y+.006,z)]),.3);L+=log('logs',c,np.full(len(c),r*1.05),R,K=14)[:1];L[-1]['skin']='driftbark';u=L[-1]['U'];L[-1]['U']=u[:,::-1].copy();continue
        L+=rlog(R,(a,y,z),(b,y,z),r,q,.004,14,'logs',.9)
    # one beam lies across and is tied to three logs; the second lies on it loose, askew, as it was put down
    L+=rlog(R,(xs[0],yb,-half-.25),(xs[0]+.03,yb,half+.30),.115,(1.06,.95,.8),.003,11,'beams',.1)
    for z in zs[5:]:L+=cross(R,(xs[0]+.02,yb,z),(1,0,0),(0,0,1),.115,r,.021,2,col=R.uniform(.9,1.15))
    L+=rlog(R,(xs[1]+.42,yb+.02,-half-1.05),(xs[1]-.12,yb+.02,half-.55),.115,(1.10,.99,.84),.003,11,'beams',.1)
    # the cords: laid under the bed before the logs were rolled on, both ends out. Toward the land they hang between the logs' heads and lie on the earth
    for x in xs:
        for d in(-.13,.13):
            o=R.normal()*.10;f=R.uniform(.35,.8);l=-half-r-.26
            if x==xs[0] and d>0:continue
            line(L,[(x+d,y+r+.03,-half+.55),(x+d+.02,y+r+.035,-half+.12),(x+d,y+r+.02,-half-.30),(x+d+o*.3,y+.02,l-.27),(x+d+o*.6,.30,l-.30),(x+d+o,.03,l-.42),(x+d+o+f*.5*np.sign(d),.024,l-.55-f*.2),(x+d+o+f*np.sign(d),.024,l-.40-f*.3)],.022,end=.15,R=R)
            line(L,[(x+d,y+r*.7,half-.25),(x+d,y+r+.03,half),(x+d,y+.05,half+r+.03),(x+d-o*.5,.25,half+r+.06),(x+d+o,.03,half+r+.25),(x+d+o+f*.6,.024,half+r+.5)],.022)
    # the next cord, wound, on the logs at its beam's place; its end drawn out a foot and no more
    for x,z in((xs[1]-.55,.75),(xs[2],.62)):q=coil(R,(x,y+r-.045,z),.27,5,3,.022,'lash');L.append(q[0])
    # the lever that was moving the last log stands under it still; maul, and the draw stick beside the peeled one
    L+=pole((-1.05,.06,-half-1.75),(-1.00,y+.13,-half-.42),.05,R,'tools',.004,9,.3)+pole((-.95,.16,-half-1.15),(-1.12,.16,-half-.80),.11,R,'tools',.0,9,.2)
    L+=maul(R,(1.15,y+r+.10,.05),rot('y',-.7));L+=[dict(p,node='tools') for p in pole((-1.25,y+r+.035,zs[5]-.34),(-.45,y+r+.035,zs[5]+.20),.026,R,'tools',0,8,.2)]
    for i in range(6):L+=wedge(R,.32+.03*(i%3),(3.35+(i%2)*.02,.055,-1.15+i*.17),rot('y',-math.pi/2+R.normal()*.06))# the wedges, ready in a row by the bow
    for i in range(18):# strips of bark under the peeled log's head and on its neighbours
        x=R.uniform(-3.9,-1.0);on=x>-3.2;z=zs[5]+R.normal()*.35 if on else zs[5]+R.normal()*.45;a_=R.normal()*.6;l=R.uniform(.3,.9);d=V(math.cos(a_),0,math.sin(a_));p=V(x,(y+r+.01) if on else .02,z);s=V(-d[2],0,d[0])*R.uniform(.03,.06);G=np.array([[p+d*l*(t-.5)+s*k+V(0,.03*abs(math.sin(t*5+x))+.02*(1-k*k),0) for k in(-1,0,1)] for t in np.linspace(0,1,7)]);N=normals(G);L+=both(sheet('bark','driftbark',G,np.stack([np.tile([0,.05,.1],(7,1)),np.repeat(np.linspace(0,l/1.5,7)[:,None],3,1)],-1)+R.random(2),1.1,flip=N[3,1,1]<0),(.8,.7,.6))
    L+=chipwood(R,60,lambda i:(-3.75+R.normal()*.35,R.uniform(-2,2)) if i%3 else(R.uniform(-3,3.4),-half-1.0+R.normal()*.35),.05,.16);write_model('raft_bed',under(L))
# ---- THE GREAT RAFT FROM FAR OFF: the same hand builds it once more, corner for corner, and then every round thing keeps three to six sides and bends only where it does bend
def thinned(p,tol):
    P=p['P'];n=len(P);eq=np.where(np.abs(P[1:33]-P[0]).max(1)<1e-4)[0]
    if p['skin']=='chip' or not len(eq) or eq[0]<2:return p
    K=int(eq[0])+1
    if n%(K+1) or n<3*(K+1):return p
    G=P.reshape(-1,K+1,3);c=G[:,:-1].mean(1);rad=np.linalg.norm(G[:,:-1]-c[:,None],axis=2).mean(1)
    if np.abs(G[:,0]-G[:,-1]).max()>1e-3:return p
    k=3 if rad.max()<.045 else 5 if rad.max()<.14 else 6;k=min(k,K);col=np.r_[np.round(np.arange(k)*K/k).astype(int),K];q=np.c_[c,rad];keep=[0,len(G)-1];st=[(0,len(G)-1)]
    while st:
        a,b=st.pop()
        if b-a<2:continue
        d=q[b]-q[a];t=np.clip(((q[a+1:b]-q[a])@d)/max(d@d,1e-9),0,1);e=np.linalg.norm(q[a+1:b]-q[a]-t[:,None]*d,axis=1);i=int(e.argmax())
        if e[i]>max(tol,rad.max()*.16):keep.append(a+1+i);st+=[(a,a+1+i),(a+1+i,b)]
    ro=np.array(sorted(keep));o=dict(p)
    for a in'PNUC':o[a]=p[a].reshape(len(G),K+1,-1)[np.ix_(ro,col)].reshape(len(ro)*(k+1),-1).copy()
    C=o['P'].reshape(len(ro),k+1,3);m=C[:,:-1].mean(1,keepdims=True);C+=(C-m)*(1/math.cos(math.pi/k)-1)*.55;o['P']=C.reshape(-1,3);i=(np.arange(len(ro)-1)[:,None]*(k+1)+np.arange(k)).ravel();o['I']=np.concatenate([np.stack([i,i+1,i+k+2],1),np.stack([i,i+k+2,i+k+1],1)]).astype('u4');g=np.cross(o['P'][o['I'][:,1]]-o['P'][o['I'][:,0]],o['P'][o['I'][:,2]]-o['P'][o['I'][:,0]]);bad=(g*o['N'][o['I']].sum(1)).sum(1)<0;o['I'][bad]=o['I'][bad][:,::-1];return o
def great_raft_far():
    global write_model,both;real,two=write_model,both;both=lambda p,dark=(.42,.36,.30):(lambda q:[q[0],dict(q[1],P=(p['P']-p['N']*(.05 if p['skin'] in('mat','chalk','shells') or True else .004)).astype('f4'))])(two(p,dark));D=RAFT['deck'];(x0,x1),(z0,z1)=RAFT['x'],RAFT['z']
    def w(name,L):
        o=[]
        for p in L:
            a,b=p['P'].min(0),p['P'].max(0)
            if b[1]<D-.03 and a[0]>x0 and b[0]<x1 and a[2]>z0-.1 and b[2]<z1+.1:continue# under the planks
            if b[1]<-.16:continue
            if (b-a).max()<.10 and p['skin'] not in('gourd','pitch'):continue
            o.append(thinned(p,.022))
        real('great_raft_far',o)
    write_model=w;great_raft();write_model,both=real,two
for n_ in want3:globals()[n_]()
