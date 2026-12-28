# The pieces themselves: cloth with hems, threads and weights, what is under it, iron and bone, and how much light gets in between them. Read by build.py.
# ---- cloth
rng=np.random.default_rng(4)
def cloth(name,sheet,edges,ring=False,threads=0,thick=.0034,tl=(.006,.024)):
    d=np.load(f'{IN}/{name}.npz');P=d['P'].astype(float);F=d['F'];R,Q=d['G'];uv=d['uv'].astype(float).reshape(R,Q,2)
    kn=name.split('.')[0];P=thumb(P.reshape(R,Q,3),kn,ring).reshape(-1,3)if kn in THUMB else P
    N=normals(P,F);out=(N*np.stack([P[:,0],0*P[:,0],P[:,2]-.02],1)).sum(1).mean()+(N[:,1].mean()*.05)
    if out<0:F=F[:,::-1];N=-N
    if kn in CREASE:
        co=np.tile(np.arange(Q)/(Q-1),R);v=uv[...,1].ravel()-uv[...,1].min();c=crease(kn,co,v);ro_=np.repeat(np.arange(R),Q);keep_=ss(0,5,np.minimum(ro_,R-1-ro_))*(ss(0,.03,np.minimum(co,1-co))if not ring else ss(0,.03,np.minimum(co,1-co)));P=P+N*(c-(.35 if kn in('hood','cape')else .0))[:,None]*(CREASE[kn][3]*keep_)[:,None]+N*((kn=='hood')*.0062*np.exp(-((v-.011)/.0085)**2))[:,None];N=normals(P,F)
    X=P.reshape(R,Q,3);n=N.reshape(R,Q,3);i=np.arange(R*Q).reshape(R,Q);row=np.repeat(np.arange(R)/(R-1),Q);co=np.tile(np.arange(Q)/(Q-1),R);E=np.full(R*Q,9.);PP=[P];FF=[F];UV=[uv.reshape(-1,2)];src=[np.arange(R*Q)];IN_=[np.zeros(R*Q)];ED=[None];k=R*Q
    # how far every point is from a cut edge, in metres of cloth
    D=np.full((R,Q),9.);sv=np.r_[np.zeros((1,Q)),np.cumsum(np.linalg.norm(np.diff(X,axis=0),axis=2),0)];su=np.c_[np.zeros((R,1)),np.cumsum(np.linalg.norm(np.diff(X,axis=1),axis=2),1)]
    if 'b' in edges:D=np.minimum(D,sv[-1:]-sv)
    if 't' in edges:D=np.minimum(D,sv)
    if 'l' in edges:D=np.minimum(D,su)
    if 'r' in edges:D=np.minimum(D,su[:,-1:]-su)
    ED[0]=D.ravel();T=[np.zeros(R*Q)]
    # the edge is turned in: 3 to 4 mm thick, and an inside a finger wide
    for e in edges:
        A={'b':i[-1],'t':i[0],'l':i[:,0],'r':i[:,-1]}[e];B={'b':i[-3],'t':i[2],'l':i[:,2],'r':i[:,-3]}[e];m=len(A);a,nn=P[A],N[A];inn=unit(P[B]-a);ou=uv.reshape(-1,2)[A]-uv.reshape(-1,2)[B];ou=ou/(np.linalg.norm(ou,axis=1,keepdims=True)+1e-9)
        Pn=np.stack([a,a-inn*.0011-nn*thick*.45,a-nn*thick,P[B]-N[B]*thick*.75]);q=np.arange(4*m).reshape(4,m)+k
        nx=np.roll(q,-1,1)if ring else q[:,1:];qq=q if ring else q[:,:-1]
        f=np.concatenate([np.stack([qq[:-1].ravel(),qq[1:].ravel(),nx[:-1].ravel()],1),np.stack([nx[:-1].ravel(),qq[1:].ravel(),nx[1:].ravel()],1)]);V=np.concatenate(PP+[Pn.reshape(-1,3)]);c=np.cross(V[f[:,1]]-V[f[:,0]],V[f[:,2]]-V[f[:,0]])
        if (c[:len(qq[0])]*-inn[:len(qq[0])]).sum()<0:f=f[:,::-1]
        PP.append(Pn.reshape(-1,3));FF.append(f);UV.append(np.concatenate([uv.reshape(-1,2)[A]+ou*o for o in(0,.0022,.0044,.0170)]));src.append(np.tile(A,4));IN_.append(np.repeat([0,.0,.6,1.],m));ED.append(np.repeat([0,.0012,.006,.024],m));T.append(np.zeros(4*m));k+=4*m
    # threads that have come loose
    if threads:
        A=i[-1];pick=rng.integers(0,Q,threads);a=P[A[pick]]+(P[A[(pick+1)%Q]]-P[A[pick]])*rng.random((threads,1))*(1 if ring else (pick<Q-1)[:,None]);dn=unit(P[A[pick]]-P[i[-3][pick]]);sd=unit(P[A[(pick+1)%Q]]-P[A[pick-1]]);ln=rng.uniform(*tl,threads)*np.where(rng.random(threads)<.07,2.2,1);wd=rng.uniform(.0007,.0013,threads);cv=rng.normal(size=(threads,3))*.35;V=[]
        for t in(0,.4,.75,1):
            c=a-dn*.003*(t==0)+(dn*t+(cv*.5+np.array([0,-.35,0]))*t*t)*ln[:,None]-N[A[pick]]*.0012;w=(wd*(1-.65*t))[:,None]*sd;V+=[c-w,c+w]
        V=np.stack(V,1);q=np.arange(threads*8).reshape(threads,8)+k;f=np.concatenate([np.stack([q[:,j],q[:,j+2],q[:,j+1]],1)for j in(0,2,4)]+[np.stack([q[:,j+1],q[:,j+2],q[:,j+3]],1)for j in(0,2,4)]);PP.append(V.reshape(-1,3));FF.append(f);b=uv.reshape(-1,2)[A[pick]]
        UV.append((b[:,None]+np.array([[(j%2)*.002-.001,-(j//2)*.004-.004]for j in range(8)])[None]).reshape(-1,2));src.append(np.repeat(A[pick],8));IN_.append(np.zeros(threads*8));ED.append(np.zeros(threads*8));T.append(np.ones(threads*8));k+=threads*8
    src=np.concatenate(src);V=np.concatenate(PP);F=np.concatenate(FF);nr=normals(V,F);th=np.concatenate(T)>0;nr[th]=N[src[th]];nr[R*Q:][(np.concatenate(IN_)[R*Q:]==0)]=unit(nr[R*Q:]+N[src[R*Q:]]*.4)[(np.concatenate(IN_)[R*Q:]==0)]
    return dict(P=V,F=F,uv=np.concatenate(UV),src=src,n0=R*Q,grid=(R,Q),N=nr,X=P,Fg=d['F'],a=dict(edge=np.concatenate(ED),inside=np.concatenate(IN_),thread=np.concatenate(T),row=row[src],col=co[src]),cr=d['cr']if 'cr' in d else None)
def disc(q,k):# a round cut lies flat as a disc: weave that runs true all over it
    P=np.load(f'{IN}/{k}.npz');R,Q=P['G'];th=np.linspace(-np.pi,np.pi,Q,endpoint=False);s=P['uv'].reshape(R,Q,2)[...,1]+.10;return np.stack([s*np.sin(th),s*np.cos(th)],-1)
def middle(name):# lays every row out from its middle
    P=np.load(f'{IN}/{name}.npz');R,Q=P['G'];u=P['uv'].reshape(R,Q,2).copy();u[...,0]-=u[:,Q//2:Q//2+1,0];return u
def recut(name,uv):p=f'{IN}/{name}.npz';d=dict(np.load(p));d['uv']=uv.reshape(-1,2).astype(np.float32);np.savez(p[:-4]+'.cut.npz',**d);return name+'.cut'
hd=cloth(recut('hood',middle('hood')),'a','t',thick=.0042);x,y,z=hd['X'].T/S;W=spread(hd['Fg'],hd['n0'],near(hd['X'],body['P'][HOOD],WB[HOOD]),6)
s=.62*np.maximum(ss(.045,.10,z),.8*ss(.02,-.12,z)*ss(1.62,1.80,y))*ss(1.545,1.66,y);s=gentle(hd['X'],hd['Fg'],s,6.);piece('hood','a',hd['P'],hd['F'],hd['uv'],W[hd['src']],s[hd['src']],1,hd['N'],**hd['a'],kind=0)
def shoulder(name,edges,th,ring=True,k=1,**o):
    q=cloth(recut(name,disc(0,name))if ring else name,'a',edges,ring,th,**o);X=q['X'];x,y,z=X.T/S;W=spread(q['Fg'],q['n0'],near(X,body['P'][MANT],WB[MANT]),10);f=ss(1.375,1.27,X[:,1])*ss(-.02,-.09,X[:,2])*ss(.27,.20,np.abs(X[:,0]))*.95;W=W*(1-f)[:,None]+capeW(place(X))*f[:,None]
    s=k*ss(1.60,1.38,y)*ss(.10,.24,np.hypot(x,z*1.25))*(1-ss(.17,.23,np.abs(x)))*(1-f);s=gentle(X,q['Fg'],s,4.);return q,W,s
for name,e,th,kind in(('mantle','b',620,1),('over','b',460,2)):q,W,s=shoulder(name,e,th);piece(name,'a',q['P'],q['F'],q['uv'],W[q['src']],s[q['src']],2,q['N'],**q['a'],kind=kind)
# the scarf is long: it is cut in three to lie in the picture
q=cloth('cowl','a','b',False,160,thick=.004,tl=(.005,.014));X=q['X'];W=spread(q['Fg'],q['n0'],near(X,body['P'][rv],WB[rv]),14);R,Q=q['grid'];c3=np.minimum((q['a']['col'][q['F']].min(1)*3).astype(int),2)
for t in range(3):
    f=q['F'][c3==t];u,i=np.unique(f,return_inverse=True);piece('cowl%d'%t,'a',q['P'][u],i.reshape(-1,3),q['uv'][u],W[q['src'][u]],None,0,q['N'][u],**{k:v[u]for k,v in q['a'].items()},kind=3)
cap=OLD[2];WC=dense(cap);body_=np.array([not n.startswith('cape_')for n in names]);top=np.flatnonzero((WC[:,body_].sum(1)>.4)&(cap['P'][:,2]<.10));WT=WC[top]*body_;WT/=WT.sum(1,keepdims=True)
for name,e,th,kind in(('cape','lrb',620,4),('tier','lrb',560,5)):
    q=cloth(recut(name,middle(name)),'b',e,False,th,thick=.0036 if kind==4 else .0032,tl=(.005,.019));X=q['X'];w=ss(.25,1.25,q['cr'][:,1])[:,None];W=capeW(q['cr'])*w+spread(q['Fg'],q['n0'],near(X,cap['P'][top],WT),10)*(1-w);piece(name,'b',q['P'],q['F'],q['uv'],W[q['src']],None,0,q['N'],**q['a'],kind=kind)
say('cloth')
# ---- what he wears under it, black, so that there is somebody inside the hood
d=np.load(f'{IN}/dummy.npz');P=d['P'].astype(float);F=d['F'];N=normals(P,F);P=P-N*.007;F=F[(P[F][:,:,1].mean(1)>1.33)&(np.abs(P[F][:,:,0]).max(1)<.215)];u,i=np.unique(F,return_inverse=True);P,N=P[u],N[u];F=i.reshape(-1,3);th=np.arctan2(P[:,0],-(P[:,2]-.02));inn=np.unique(body['I'][(C[:,1]>1.3)&(np.abs(C[:,0])<.24)]);piece('under','a',P,F,np.stack([th*.03,P[:,1]*.4],1),spread(F,len(P),near(P,body['P'][inn],WB[inn]),8),None,0,N,edge=9,inside=0,thread=0,row=0,col=0,kind=9)
# ---- iron, leather, bone
d=np.load(f'{IN}/plates.npz');pt=d['part'];OB=np.unique(body['I'][(np.hypot(C[:,0]-.098,C[:,1]-1.415)<.05)&(C[:,2]>.09)])
for k in np.unique(pt):
    m=np.flatnonzero(pt==k);f=d['F'][np.isin(d['F'][:,0],m)]-m[0];P=d['P'][m];t=d['t'][m];w=(near(P.mean(0)[None],body['P'][bv],WB[bv],60)if k<30 else near(P,body['P'][np.r_[OB,bv]],WB[np.r_[OB,bv]],20).mean(0)[None]if k==30 else WB[OB].mean(0)[None]);inside=t[:,2]<0;kind={30:21,40:22}.get(int(k),20 if k<10 else 23)
    if k<10:
        for on in(False,True):
            ff=f[inside[f[:,0]]==on];u,i=np.unique(ff,return_inverse=True);q=P[u];uv=t[u][:,3:5]if not on else np.stack([q[:,2]*.12,q[:,1]*.12],1);piece(('plate%d'if not on else 'back%d')%k,'c',q,i.reshape(-1,3),uv,np.repeat(w,len(u),0),None,0,None,lip=t[u,0],end=t[u,1],ridge=np.maximum(t[u,2],0),x=t[u,3],y=t[u,4],kind=kind if not on else 24,no=k)
    else:piece('rivet%d'%k if kind==23 else 'strap'if k==30 else 'boss','c',P,f,t[:,3:5]if kind!=23 else (P-P.mean(0))[:,[2,1]]*.6,np.repeat(w,len(P),0)if k!=30 else near(P,body['P'][np.r_[OB,bv]],WB[np.r_[OB,bv]],30),None,0,None,lip=t[:,0],end=0,ridge=t[:,2],x=t[:,3],y=t[:,4],kind=kind,no=k)
import xatlas;d=np.load(f'{IN}/mask.npz');P,F,t=d['P'],d['F'],d['t'];vm,ix,uv=xatlas.parametrize(P,F.astype(np.uint32),normals(P.astype(float),F).astype(np.float32));P2=P[vm];e=np.linalg.norm(P2[ix[:,1]]-P2[ix[:,0]],axis=1).sum()/np.linalg.norm(uv[ix[:,1]]-uv[ix[:,0]],axis=1).sum();W=np.zeros((len(vm),NJ),np.float32);W[:,ji['Head']]=1
piece('mask','c',P2,ix.astype(np.int64),uv*e,W,None,0,normals(P.astype(float),F)[vm],lip=t[vm,0],end=t[vm,1],ridge=t[vm,2],x=t[vm,3],y=0,kind=30,no=50);say('pieces',[(p['name'],len(p['F']))for p in L if len(p['F'])>900],sum(len(p['F'])for p in L))
# ---- light that does not get in between the folds: forty rays from every point
import bpy;from mathutils.bvhtree import BVHTree
def tree(names):
    V=[];F=[];n=0
    for p in L:
        if p['name'].rstrip('0123')in names or p['name'][:5]in names:k=p['a'].get('thread',np.zeros(len(p['P'])))>0;f=p['F'][~k[p['F'][:,0]]];V.append(p['P']);F.append(f+n);n+=len(p['P'])
    return BVHTree.FromPolygons(np.concatenate(V).tolist(),np.concatenate(F).tolist())
q=rng.normal(size=(400,3));q=unit(q)[:44];ALL=tree({'hood','mantle','over','cowl','under','cape','tier','plate','back','boss','strap','mask'});CAPE=tree({'cape','tier','mantle','over'})
for p in L:
    B=CAPE if p['sheet']=='b' else ALL;n=p['N'];P=p['P']+n*.0012;R=unit(q[None]+n[:,None]*1.02);far=.085 if p['sheet']!='c' else .05;h=np.empty((len(P),len(q)),np.float32);cast=B.ray_cast
    for i in range(len(P)):
        o=P[i];h[i]=[1. if(d:=cast(o,r,far)[3])is None else d/far for r in R[i]]
    p['a']['ao']=np.sqrt(h).mean(1);F=p['F'];m=p['a'].get('thread',np.zeros(len(P)))>0
    # rounded outward or inward here: what rubs and what gathers dirt
    e=np.concatenate([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]);dv=p['P'][e[:,1]]-p['P'][e[:,0]];l2=(dv**2).sum(1)+1e-9;k=((n[e[:,1]]-n[e[:,0]])*dv).sum(1)/l2;c=np.zeros(len(P));w=np.zeros(len(P));[(np.add.at(c,e[:,j],k),np.add.at(w,e[:,j],1))for j in(0,1)];p['a']['bend']=np.clip(spread(F,len(P),(c/np.maximum(w,1))[:,None],2)[:,0],-200,200)
say('shade')
