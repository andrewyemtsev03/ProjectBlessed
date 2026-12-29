# What tailor.py and cobbler.py made, put on his bones: sheet d (leather and the iron on it), sheet e (cloth), sheet l (the panes of the lantern). Read by shape.py.
H_=body['H'];grp=np.floor(H_[:,0]+.001).astype(int);share=lambda*n:WB[:,[ji[k]for k in n]].sum(1)
def welded(P,F):# normals as if points in the same place were one
    _,w=np.unique(np.round(np.asarray(P)*1e5).astype(np.int64),axis=0,return_inverse=True);w=w.ravel();c=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]);n=np.zeros((w.max()+1,3));[np.add.at(n,w[F[:,k]],c)for k in range(3)];return unit(n)[w]
def unring(q):# a ring is cut open where its picture begins
    u=q['uv'][:,0];w=np.ptp(u[:q['grid'][1]])*q['grid'][1]/(q['grid'][1]-1);F=q['F'].copy();t=u[F];bad=np.flatnonzero(np.ptp(t,1)>w/2);lo=t[bad]<t[bad].max(1,keepdims=True)-w/2;ids=np.unique(F[bad][lo]);n=len(u);new=np.full(n,-1);new[ids]=n+np.arange(len(ids));f=F[bad];f[lo]=new[f[lo]];F[bad]=f
    q=dict(q,F=F,P=np.r_[q['P'],q['P'][ids]],N=np.r_[q['N'],q['N'][ids]],src=np.r_[q['src'],q['src'][ids]],uv=np.r_[q['uv'],q['uv'][ids]+[w,0]],a={k:np.r_[v,v[ids]]for k,v in q['a'].items()});return q
# ---- whose bones carry what. Every layer asks the same old skin at the same place, so that none goes through the next
LEG=[f'{s}{b}'for s in('Left','Right')for b in('UpLeg','Leg','Foot','ToeBase','Toe_End')];ARM=[f'{s}{b}'for s in('Left','Right')for b in('Arm','ForeArm','Hand','HandMiddle4')];bp=body['P']
legV={s:np.flatnonzero((share(*LEG)>.90)&(bp[:,0]*s>.01)&(bp[:,1]<.90))for s in(1,-1)};hemV=np.flatnonzero((grp==3)&(bp[:,1]<1.0));girth=np.flatnonzero((bp[:,1]>.95)&(bp[:,1]<1.46)&(np.abs(bp[:,0])<.19)&(share(*ARM)<.12)&(share(*LEG)<.25)&(grp!=1));slv=OLD[1];WS=dense(slv);J_={n:g.bind()[n][:3,3]for n in names if not n.startswith('cape')}
def legW(P,s):return near(P,bp[legV[s]],WB[legV[s]],14)
def trunkW(P):return near(P,bp[girth],WB[girth],24)
def skirtW(P):# at the belt it goes with his middle, below as the old skirts went
    k=ss(1.02,.88,P[:,1])[:,None];return trunkW(P)*(1-k)+near(P,bp[hemV],WB[hemV],24)*k
def armW(P,s):
    n='Left'if s>0 else'Right';a,h=J_[n+'ForeArm'],J_[n+'Hand'];d=h-a;t=((P-a)@d)/(d@d);w=ss(.80,1.03,t);W=np.zeros((len(P),NJ),np.float32);W[:,ji[n+'Hand']]=w;W[:,ji[n+'ForeArm']]=1-w;return W
free=lambda P:.78*ss(.95,.56,P[:,1])*(1-.85*np.exp(-(np.linalg.norm((P-[.139,.850,.150])*[1,.7,1],axis=1)/.085)**2))# behind the lantern the cloth keeps still
# ---- cloth
CL=dict(skirt=10,coat=11,scarlet=12,tabard=13,jerkin=14,sleeve_l=15,sleeve_r=15,breech_l=16,breech_r=16)
for n,e,th in(('skirt','lrb',420),('coat','lrb',520),('scarlet','lrb',150),('tabard','lrb',190)):
    q=cloth(n,'e',e,False,th,thick=.0032,tl=(.005,.018));X=q['X']
    if CL[n]<12:W=spread(q['Fg'],q['n0'],skirtW(X),10);s_=gentle(X,q['Fg'],free(X),4.);gr=3
    else:W=np.zeros((q['n0'],NJ),np.float32);W[:,ji['Hips']]=1;s_=.98*ss(.94,.83,X[:,1]);gr=4
    piece(n,'e',q['P'],q['F'],q['uv'],W[q['src']],s_[q['src']],gr,q['N'],**q['a'],kind=CL[n])
def tube_(n,sheet,edges,wf,it=4,**o):
    q=cloth(n,sheet,edges,True,0,**o);W=spread(q['Fg'],q['n0'],wf(q['X']),it);return unring(q),W
for n in('jerkin','sleeve_l','sleeve_r','breech_l','breech_r'):
    s=1 if n[-1]!='r'or n=='jerkin'else-1
    if n=='jerkin':wf=trunkW
    elif n[0]=='s':side=np.flatnonzero(slv['P'][:,0]*s>0);wf=lambda X:near(X,slv['P'][side],WS[side],14)
    else:wf=lambda X:legW(X,s)
    q,W=tube_(n,'e','',wf,8);piece(n,'e',q['P'],q['F'],q['uv'],W[q['src']],None,0,q['N'],**q['a'],kind=CL[n])
# ---- leather by rows and columns: turned over at the edge like cloth, only thicker
for n in('shaft_l','shaft_r','cuff_l','cuff_r','bracer_l','bracer_r','gaunt_l','gaunt_r'):
    s=1 if n[-1]=='l'else-1;leg=n[0]in'sc';q,W=tube_(n,'d','b'if n[0]in'sg'else'tb',(lambda X:legW(X,s))if leg else(lambda X:armW(X,s)),4 if leg else 0,thick=.0042 if n[0]!='s'else .0036);piece(n,'d',q['P'],q['F'],q['uv'],W[q['src']],None,0,q['N'],edge=q['a']['edge'],inside=q['a']['inside'],x=q['uv'][:,0],y=q['uv'][:,1],t0=0,t1=q['a']['row'],t2=0,kind={'s':52,'c':53,'b':54,'g':55}[n[0]],no=len(L))
# ---- what was carved: a layout of its own for each
import xatlas
def carved(n,P,F,t,W,kind,N=None):
    N=normals(P.astype(float),F)if N is None else N;vm,ix,uv=xatlas.parametrize(P.astype(np.float32),F.astype(np.uint32),N.astype(np.float32));A=P[vm];e=np.linalg.norm(A[ix[:,1]]-A[ix[:,0]],axis=1).sum()/np.linalg.norm(uv[ix[:,1]]-uv[ix[:,0]],axis=1).sum();piece(n,'d',A,ix.astype(np.int64),uv*e,W[vm],None,0,N[vm],edge=9,inside=0,x=t[vm,3],y=t[vm,4],t0=t[vm,0],t1=t[vm,1],t2=t[vm,2],kind=kind,no=len(L))
for n in('foot_l','foot_r','glove_l','glove_r'):d=np.load(f'{IN}/{n}.npz');s=1 if n[-1]=='l'else-1;P=d['P'].astype(float);W=spread(d['F'],len(P),legW(P,s),3)if n[0]=='f'else armW(P,s);carved(n,P,d['F'],d['t'],W,50 if n[0]=='f'else 51)
# ---- straps and iron
def where(P,c):# the bones for a thing at c
    if c[1]<.5:return legW(P,1 if c[0]>0 else-1)
    if abs(c[0])>.27:return armW(P,1 if c[0]>0 else-1)
    return trunkW(P)
d=np.load(f'{IN}/harness.npz');it,pt=d['item'],d['part'];pc=d['P'][pt==41].mean(0);PW=skirtW(pc[None].astype(float))
for k in np.unique(it):
    m=np.flatnonzero(it==k);o=m[0];P=d['P'][m].astype(float);F=d['F'][np.isin(d['F'][:,0],m)]-o;t=d['t'][m];part=int(pt[o]);c=P.mean(0);one=lambda f:np.repeat(f(c[None]),len(P),0);sw=None
    if part==41 or(np.linalg.norm(c-pc)<.052 and part==21):W=np.repeat(PW,len(P),0)
    elif part==3:W=skirtW(P);sw=free(P)
    elif part in(20,21)and c[0]<-.09 and .70<c[1]<.86:W=one(skirtW);sw=np.repeat(free(c[None]),len(P))
    elif part<20:W=where(P,c)if np.ptp(P,0).max()>.09 or c[1]<.5 else one(lambda p:where(p,c))
    else:W=one(lambda p:where(p,c))
    if part==41:carved('pouch',P,F,t,W,57);continue
    if part>=20:N=welded(P,F);piece('hoop%d'%k,'d',P,F,t[:,3:5]if part==20 else(P-c)[:,[2,1]]*.7,W,sw,3 if sw is not None else 0,N,edge=9,inside=0,x=t[:,3],y=t[:,4],t0=t[:,0],t1=0,t2=t[:,2],kind=56,no=k);continue
    N=welded(P,F);R=len(P)//11;row=np.repeat(np.arange(R),11);l=np.linalg.norm(np.diff(P[5::11],axis=0),axis=1).sum();parts=max(1,int(np.ceil(l/.26)));cut=np.linspace(0,R-1,parts+1).round().astype(int)
    for j in range(parts):
        f=F[(row[F].min(1)>=cut[j])&(row[F].max(1)<=cut[j+1])];u,i=np.unique(f,return_inverse=True);piece('band%d_%d'%(k,j),'d',P[u],i.reshape(-1,3),t[u,3:5]*[1.15,1],W[u],None if sw is None else sw[u],3 if sw is not None else 0,N[u],edge=9,inside=0,x=t[u,3],y=t[u,4],t0=t[u,0],t1=0,t2=0,kind=58,no=part)
# ---- the lantern. It goes with his left thigh and his hips, as the old one did
d=np.load(f'{IN}/lantern.npz');it,pt=d['item'],d['part'];LW=np.zeros((1,NJ),np.float32);LW[0,ji['LeftUpLeg']]=.58;LW[0,ji['Hips']]=.42
m=np.flatnonzero(pt==22);r=np.full(len(pt),-1);r[m]=np.arange(len(m));F=r[d['F'][np.isin(d['F'][:,0],m)]];P=d['P'][m].astype(float);N=np.zeros_like(P);flat=np.isin(d['item'][m],[i for i in np.unique(it)if len(np.flatnonzero(it==i))%3==0 and len(np.unique(d['F'][np.isin(d['F'][:,0],np.flatnonzero(it==i))]))==3*np.isin(d['F'][:,0],np.flatnonzero(it==i)).sum()])
N=np.where(flat[:,None],normals(P,F),welded(P,F));carved('cage',P,F,d['t'][m],np.repeat(LW,len(P),0),56,N)
for k in np.unique(it[pt==8]):m=np.flatnonzero(it==k);P=d['P'][m].astype(float);F=d['F'][np.isin(d['F'][:,0],m)]-m[0];u=ss(.965,1.03,P[:,1])[:,None];piece('band_t%d'%k,'d',P,F,d['t'][m][:,3:5],np.repeat(LW,len(P),0)*(1-u)+trunkW(P)*u,None,0,welded(P,F),edge=9,inside=0,x=d['t'][m][:,3],y=d['t'][m][:,4],t0=d['t'][m][:,0],t1=0,t2=0,kind=58,no=8)
m=np.flatnonzero(pt==30);P=d['P'][m].astype(float);F=d['F'][np.isin(d['F'][:,0],m)]-m[0];y_=P[F][:,:,1];F=F[np.ptp(y_,1)>1e-4];i=np.rint(d['t'][m][:,3]/.022).astype(int);t=i[F];t=np.where((np.ptp(t,1)>6)[:,None]&(t<6),t+12,t);o=(t.min(1)//2)*2;u=(t-o[:,None])/2.;v=np.empty((len(P),2));v[F.ravel()]=np.stack([u.ravel(),((.9060-P[F][:,:,1])/.084).ravel()],1);used=np.unique(F);r=np.full(len(P),-1);r[used]=np.arange(len(used));P,v,F=P[used],v[used],r[F]
piece('panes','l',P,F,v,np.repeat(LW,len(P),0),None,0,normals(P,F),kind=60);L[-1]['at']=v
say('below',[(p['name'],len(p['F']))for p in L if p['sheet']in'del'and len(p['F'])>1500])
