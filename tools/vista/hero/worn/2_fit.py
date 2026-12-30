# Fits the thinned sculpts onto the hero's rest pose, hangs every corner on his own bones and says what of his old clothes each piece takes the place of.   python 2_fit.py W [--look out.jpg]    W/<piece>_*.bin -> W/worn_<slot>.npz, W/hide.json
import sys,json,numpy as np;from scipy.spatial import cKDTree;from scipy.sparse import coo_matrix;from scipy.sparse.csgraph import connected_components
from hero import hero;from draw import draw,piece,sheet
W=sys.argv[1];M,NAMES,BIND=hero();at={n:BIND[i][:3,3] for i,n in enumerate(NAMES)};ax=lambda n,k:BIND[NAMES.index(n)][:3,k]/np.linalg.norm(BIND[NAMES.index(n)][:3,k]);id_=NAMES.index
unit=lambda v:v/np.linalg.norm(v);ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))# from a to b, also downwards
FRONT=lambda P:np.c_[-P[:,2],P[:,1],P[:,0]]          # what looks along +X in the sculpt looks along +Z on him
def bones(n,**w):
    o=np.zeros((n,len(NAMES)))
    for k,v in w.items():o[:,id_(k)]=v
    return o/o.sum(1,keepdims=True)
def turned(P,I,Q):# a mirrored mesh has to be wound the other way round
    return Q,I[:,::-1]
def normals(P,I,N0,f):# the sculpt's own normals carried along: through the same bending, by small steps
    e=1e-3;Q=f(P);R=[f(P+e*np.eye(3)[k])-Q for k in range(3)];J=np.stack(R,2)/e;C=np.linalg.inv(J).transpose(0,2,1);n=np.einsum('nij,nj->ni',C,N0);return n/(np.linalg.norm(n,axis=1,keepdims=True)+1e-12)
OUT={}
def add(slot,k,f,w,side=1):
    P,I,c,U,N=piece(W,k);g=(lambda p:f(p)) if side>0 else (lambda p:f(p));Q=g(P);n=normals(P,I,N,g)
    a=Q[I];up=np.cross(a[:,1]-a[:,0],a[:,2]-a[:,0]);flip=(np.einsum('ij,ij->i',up,n[I].mean(1))).sum()<0
    OUT.setdefault(slot,[]).append(dict(k=k,P=Q,I=I[:,::-1] if flip else I,U=U,N=n,c=c,W=w(P,Q)))

# ---- head: stiff
HS,HC=.43,np.array([-.002,1.655,.055])
def helm(P):
    q=FRONT(P);q=q-np.array([0,.05,-.13]);q=q*[HS*.98,HS,HS*.92];return q+HC
add('head','helm',helm,lambda P,Q:bones(len(Q),Head=np.ones(len(Q))))

# ---- chest: as wide and as deep, height by height, as the jerkin under it, and a finger more
J=M['hero_linen'];_,wl=np.unique((J['P']*2e4).round().astype(int),axis=0,return_inverse=True)
def comps(m):
    _,w=np.unique((m['P']*2e4).round().astype(int),axis=0,return_inverse=True);w=w.ravel();I=w[m['I']];k,L=connected_components(coo_matrix((np.ones(len(I)*2),(np.r_[I[:,0],I[:,1]],np.r_[I[:,1],I[:,2]])),(w.max()+1,)*2));return L[w]
COMP={n:comps(m) for n,m in M.items() if n not in('hero_sword','hero_cloth')}
def big(n,box,least=60):# the pieces of his clothes that lie wholly inside a box
    m,L=M[n],COMP[n];s=np.bincount(L[m['I'][:,0]]);o=[]
    for c in np.nonzero(s>=least)[0]:
        p=m['P'][L==c]
        if (p.min(0)>=np.array(box[:3])-.006).all() and (p.max(0)<=np.array(box[3:])+.006).all():o.append(c)
    return o
jerkin=big('hero_linen',(-.19,.99,-.11,.19,1.44,.21))[0];JP=J['P'][COMP['hero_linen']==jerkin]
Y0,Y1=1.045,1.475
TOY=lambda y:Y0+(y+.44)/.93*(Y1-Y0)
for y in(1.06,1.15,1.25,1.35):q=JP[abs(JP[:,1]-y)<.02];print('jerkin at',y,'half as wide %.3f front %.3f back %.3f'%(np.percentile(abs(q[:,0]),97),q[:,2].max(),q[:,2].min()))
def torso(P):# one scale each way for the whole of it: no plate is dented
    q=FRONT(P);y=TOY(q[:,1]);return np.c_[q[:,0]*.645-.001,y,q[:,2]*.655+.052-.012*ss(1.2,1.4,y)]
def near(src,k=8,soft=.0004):
    tr=cKDTree(src[0]);D=np.zeros((len(src[0]),len(NAMES)))
    for a in range(4):D[np.arange(len(D)),src[1][:,a]]+=src[2][:,a]
    def w(P,Q):
        d,i=tr.query(Q,k);g=1/(d*d+soft);o=(D[i]*g[...,None]).sum(1);return o/o.sum(1,keepdims=True)
    return w
def spine(P,Q):# plates do not stretch: hips, belly, ribs, with short seams between them where the lames slide
    y=Q[:,1];a=ss(1.06,1.13,y);b=ss(1.14,1.24,y);c=ss(1.26,1.36,y);o=np.zeros((len(Q),len(NAMES)));o[:,id_('Hips')]=1-a;o[:,id_('Spine')]=a*(1-b);o[:,id_('Spine1')]=b*(1-c);o[:,id_('Spine2')]=c;return o
add('chest','torso',torso,spine)

# ---- shoulders: the sculpt is his left one; the other is its mirror, set on the other arm
def arm_frame(s):
    n='Left' if s>0 else 'Right';d=unit(at[n+'ForeArm']-at[n+'Arm']);z=unit(np.array([0,0,1.])-d*d[2]);return at[n+'Arm'],d,np.cross(d,z)*s,z
PS=.40
def pauldron(s):
    o,d,_,z=arm_frame(s);h=np.array([d[0]*s,d[1],0]);turn=np.arctan2(-h[1],h[0])-np.arctan2(.229,.113)+.08
    def f(P):
        q=P-np.array([-.05,.13,0]);q=q*[PS,PS*.88,PS*.98];c,n=np.cos(-turn),np.sin(-turn);x,y=q[:,0]*c-q[:,1]*n,q[:,0]*n+q[:,1]*c;return np.c_[x*s,y,q[:,2]]+o+np.array([.042*s,.003,-.006])# as far out as keeps it off helm and scarf when the arm goes up (looked for in poses.mjs)
    return f
def lames(s):
    n='Left' if s>0 else 'Right'
    def w(P,Q):# the dome rides between shoulder and arm, the lames go with the arm, each a little more
        a=.5+.5*ss(.30,-.30,P[:,1]);return bones(len(Q),**{n+'Shoulder':1-a,n+'Arm':a})
    return w
for s in(1,-1):add('chest','pauldron',pauldron(s),lames(s),s)

# ---- hands: the cuff lies along his forearm, the fist round what he holds
def gauntlet(s):
    n='Left' if s>0 else 'Right';h='hand_l' if s>0 else 'hand_r';el,wr,g=at[n+'ForeArm'],at[n+'Hand'],at[h];rod=ax(h,1);d=unit(wr-el)
    A=lambda up,th:(lambda u:(lambda t:np.stack([t,u,np.cross(t,u)*s],1))(unit(th-u*(th@u))))(unit(up))   # columns: thumb side, towards the fingers, back of the hand
    RC=A(d,rod);t=unit(rod);u=unit((g-wr)-t*((g-wr)@t));RH=np.stack([t,u,np.cross(t,u)*s],1)
    hole=np.array([0,.335,-.01]);wrist=np.array([0,.165,0]);SC,SH=.40,.40
    def f(P):
        q=P.copy();hand=(q-hole)*[SH*.95,SH,SH*1.0]@RH.T+g;cuff=(q-wrist)*[SC*1.02,SC*.92,SC*1.02]@RC.T+wr;k=ss(.10,.21,P[:,1])[:,None];return cuff*(1-k)+hand*k
    return f
def hand_w(s):
    n='Left' if s>0 else 'Right'
    def w(P,Q):k=ss(.10,.17,P[:,1]);return bones(len(Q),**{n+'ForeArm':1-k,n+'Hand':k})
    return w
for s in(1,-1):add('hands','fist',gauntlet(s),hand_w(s),s)

# ---- legs: thigh plates, the cop on the knee, one lame below it
def leg(s):
    n='Left' if s>0 else 'Right';hip,kn,an=at[n+'UpLeg'],at[n+'Leg'],at[n+'Foot']
    def f(P):
        q=FRONT(P);v=(q[:,1]+.24)*.405;x=q[:,0]*.375;z=q[:,2]*.40;up=np.clip(v,0,None)[:,None]*unit(hip-kn)[None]+1.2*np.clip(v,None,0)[:,None]*unit(kn-an)[None];return kn+up+np.c_[x*s,0*x,z]+np.array([0,0,-.012])
    return f
def leg_w(s):
    n='Left' if s>0 else 'Right'
    def w(P,Q):k=ss(-.13,-.21,P[:,1])*.5+ss(-.31,-.39,P[:,1])*.5;return bones(len(Q),**{n+'UpLeg':1-k,n+'Leg':k})
    return w
for s in(1,-1):add('legs','leg',leg(s),leg_w(s),s)

# ---- boots: the sculpt is his right one
def boot(s):
    n='Left' if s>0 else 'Right';kn,an,to=at[n+'Leg'],at[n+'Foot'],at[n+'ToeBase'];d=to-an;a=np.arctan2(d[0],d[2])*.8;c,sn=np.cos(a),np.sin(a)
    def f(P):
        q=FRONT(P);x,y,z=q[:,0]*-s*.42,(q[:,1]+.49)*.475-.012,(q[:,2]+.15)*.385;t=np.clip((y-.135)/.4,0,1.1);X=x*c+z*sn;Z=-x*sn+z*c;return np.c_[X+an[0]+(kn[0]-an[0])*t,y,Z+an[2]-.006+(kn[2]-an[2])*t*.6]
    return f
def boot_w(s):
    n='Left' if s>0 else 'Right'
    def w(P,Q):
        y,z=P[:,1],P[:,0];leg_=ss(-.20,-.10,y);toe=ss(.06,.17,z)*(1-leg_);return bones(len(Q),**{n+'Leg':leg_,n+'Foot':(1-leg_)*(1-toe),n+'ToeBase':toe})
    return w
for s in(1,-1):add('boots','boot',boot(s),boot_w(s),s)

# ---- what each piece takes the place of. whole: pieces of his clothes by the box they fill; the small things sewn on them go with whatever big piece they are nearest to
HIDE={
 'head':[('hero_weave',(-.13,1.45,-.15,.14,1.82,.15)),('hero_forged',(-.075,1.51,.05,.075,1.755,.22))],
 'chest':[('hero_forged',(.06,1.25,-.14,.42,1.57,.19)),('hero_weave',(-.40,1.09,-.24,.22,1.57,.21)),('hero_leather',(-.17,.99,-.11,.17,1.45,.19)),('hero_leather',(.0,1.06,.15,.10,1.36,.25))],
 'hands':[('hero_leather',(-.56,.90,-.04,-.29,1.24,.10)),('hero_leather',(.28,.90,-.04,.54,1.24,.12))],
 'legs':[('hero_leather',(-.21,.32,-.08,.21,.48,.10)),('hero_linen',(-.23,.39,-.14,.23,1.08,.22))],
 'boots':[('hero_leather',(-.23,-.02,-.09,.23,.48,.20))]}
KEEPS={'chest':[('hero_weave',(-.13,1.42,-.17,.17,1.64,.22))],'head':[],'legs':[('hero_linen',(-.22,.66,-.16,.22,1.09,.22)),('hero_linen',(-.08,.36,.15,.14,1.10,.26)),('hero_linen',(-.19,.39,-.06,0,.88,.15)),('hero_linen',(0,.39,-.06,.21,.88,.15))]}# lies in such a box too, and stays: the scarf; the short red cloth and the tabard
hide={}
def owner(n):# every tiny piece -> the big one next to it
    m,L=M[n],COMP[n];s=np.bincount(L[m['I'][:,0]],minlength=L.max()+1);bg=np.nonzero(s>=60)[0];v=np.isin(L,bg);tr=cKDTree(m['P'][v]);o=np.arange(L.max()+1);lv=L[v]
    for c in np.nonzero((s<60))[0]:
        i=np.nonzero(L==c)[0]
        if len(i):d,j=tr.query(m['P'][i[:20]]);o[c]=np.bincount(lv[j]).argmax()
    return o
OWN={n:owner(n) for n in COMP}
for slot,R in HIDE.items():
    hide[slot]={}
    for n,box in R:
        keep={c for q,b in KEEPS.get(slot,[]) if q==n for c in big(n,b)};C=[c for c in big(n,box) if c not in keep]
        for c in C:hide[slot].setdefault(n,[]).append(np.nonzero(OWN[n][COMP[n]]==c)[0])
        print(slot,n,[(int(c),int((COMP[n][M[n]['I'][:,0]]==c).sum())) for c in C])
# cloth of which only a part is under the iron: cut off, and every corner beyond the cut goes to the nearest one that stays, so no triangle is stretched
SNAP={}
def part(slot,n,box,which,c=None):
    for c in ([c] if c is not None else big(n,box)):
        v=np.nonzero(OWN[n][COMP[n]]==c)[0];P=M[n]['P'];g=which(P[v]);k=v[~g];v=v[g];SNAP.setdefault(slot,{}).setdefault(n,[]).append((v,k[cKDTree(P[k]).query(P[v])[1]]));print(slot,'part of',n,c,len(v))
LINING=(-.22,1.31,-.09,.22,1.78,.14)
part('head','hero_weave',LINING,lambda p:p[:,1]>1.53);part('chest','hero_weave',LINING,lambda p:(p[:,1]<1.455)|(abs(p[:,0])>.15))
# his cape goes over the shoulders of his shirt and would come through the lames: what hangs on his arms goes, the rest hangs from between the shoulder blades
ARMS=np.array([n in('LeftShoulder','LeftArm','LeftForeArm','RightShoulder','RightArm','RightForeArm') for n in NAMES]);C=M['hero_cape'];ON=(C['W']*ARMS[C['J'].astype(int)]).sum(1);CP=C['P'];OFF=(ON>.6)|(abs(CP[:,0])>.19)&(CP[:,1]>1.15)&(CP[:,2]>-.06)
for c in np.unique(COMP['hero_cape']):
    v=np.nonzero(OWN['hero_cape'][COMP['hero_cape']]==c)[0]
    if len(v) and OFF[v].all():hide['chest'].setdefault('hero_cape',[]).append(v)
    elif len(v) and OFF[v].any():part('chest','hero_cape',None,lambda p,v=v:OFF[v],c)
for b in((-.19,.39,-.06,0,.88,.15),(0,.39,-.06,.21,.88,.15)):part('boots','hero_linen',b,lambda p:p[:,1]<.40);part('legs','hero_linen',b,lambda p:p[:,1]>.57)
# the shoulders of the jerkin stay, not its chest: it closes the holes between neck and shoulder, which are looked into from above
part('chest','hero_linen',None,lambda p:(p[:,1]<1.36)|(abs(p[:,0])<.115)|(p[:,2]>.085),jerkin)
# his sleeves end a hand's breadth inside the cuffs
for c in big('hero_linen',(-.56,.9,-.14,-.10,1.52,.16))+big('hero_linen',(.10,.9,-.14,.56,1.52,.16)):
    s_='Left' if J['P'][COMP['hero_linen']==c][:,0].mean()>0 else 'Right';wr=at[s_+'Hand'];d_=unit(at[s_+'ForeArm']-wr);part('hands','hero_linen',None,lambda p:(p-wr)@d_<.17,c)
# how it is written: whole = runs [first corner, how many] that all shrink to the first one; part = corners and where each goes
def runs(v):
    v=np.sort(v);c=np.nonzero(np.diff(v)>1)[0]+1;return [[int(q[0]),len(q)] for q in np.split(v,c)]
js={'corners':{n:len(m['P']) for n,m in M.items()},'slots':{}}
for slot,R in hide.items():
    js['slots'][slot]={'whole':[{'mesh':n,'runs':runs(v)} for n,L in R.items() for v in L if len(v)],'part':[{'mesh':n,'v':v.tolist(),'to':t.tolist()} for n,L in SNAP.get(slot,{}).items() for v,t in L]}
json.dump(js,open(W+'/hide.json','w'),separators=(',',':'))
for slot,L in OUT.items():
    np.savez(W+f'/worn_{slot}.npz',**{f'{i}_{k}':v for i,o in enumerate(L) for k,v in o.items() if k!='c'});print(slot,'triangles',sum(len(o['I']) for o in L),'corners',sum(len(o['P']) for o in L))
if '--look' in sys.argv:
    TINT={'hero_sword':(.4,.4,.42),'hero_weave':(.35,.08,.08),'hero_cape':(.4,.07,.07),'hero_forged':(.55,.55,.5),'hero_leather':(.3,.22,.16),'hero_linen':(.35,.3,.24),'hero_cloth':(.9,.6,.2)}
    def man(slots,only=None):
        o=[]
        for n,m in M.items():
            if n=='hero_sword':continue
            g=np.zeros(len(m['P']),bool)
            for s in slots:
                for v in hide[s].get(n,[]):g[v]=True
            to=np.arange(len(g))
            for s in slots:
                for v,t in SNAP.get(s,{}).get(n,[]):to[v]=t
            for _ in range(3):to=to[to]
            I=to[m['I']];I=I[~g[m['I']].any(1)&(I[:,0]!=I[:,1])&(I[:,1]!=I[:,2])&(I[:,0]!=I[:,2])];o.append((m['P'],I,np.tile(TINT[n],(len(I),1))))
        for s in slots:o+=[(q['P'],q['I'],q['c']) for q in OUT[s]]
        return o
    a=man(HIDE);S=(560,740);sheet(sys.argv[sys.argv.index('--look')+1],[draw(a,y,6,(0,.93,0),1.45,S) for y in(0,-50,90,180)]+[draw(a,0,3,(0,1.45,0),.95,S),draw(a,60,20,(0,1.5,0),.9,S),draw(a,20,8,(0,.45,0),.8,S),draw(a,-60,20,(0,1.5,0),.9,S)]+[draw(man([k]),25,6,(0,.93,0),1.45,S) for k in('head','chest','legs','boots')],4)
