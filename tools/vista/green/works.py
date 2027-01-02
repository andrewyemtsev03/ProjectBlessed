# What the sculpts of the King's court and of the Carvers' Yard leave to be built: ropes on a guardian, rope ends, silver hair, chip ground and the sledge's tracks, chip heaps, rollers and levers, wedges, the lashing of a load.
#   python works.py <out folder> <folder of plain copies (../shore/props/plain.mjs): guardian, block, sledge, king_trunk>       pictures <name>_c.png _n.png, and <model>.json with .bin for works.mjs
#   A model is a list of parts: node, skin (see SKINS in works.mjs), P N U C (colour of the corner) I
import sys,os,math,json,struct,io,numpy as np

OUT,PLAIN=sys.argv[1:3];sys.argv_=sys.argv[3:];sys.argv=[sys.argv[0],OUT,'none'];here=os.path.dirname(os.path.abspath(__file__));exec(open(os.path.join(here,'boughs.py'),encoding='utf8').read());os.makedirs(OUT,exist_ok=True)
from PIL import ImageDraw
from scipy.spatial import ConvexHull
rnd=np.random.default_rng;unit=lambda v:v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-9);cl=lambda x,a=0.,b=1.:np.clip(x,a,b)
pic=lambda n:np.asarray(Image.open(os.path.join(art,n+'.webp')).convert('RGB'),'f4')/255
def noise(h,w,cell,R,wrap=False):
    a=R.random((max(2,round(h/cell))+(0 if wrap else 2),max(2,round(w/cell))+(0 if wrap else 2))).astype('f4')
    if wrap:a=np.pad(a,1,'wrap');k=(h/(a.shape[0]-2),w/(a.shape[1]-2));b=np.asarray(Image.fromarray(a).resize((int(round(a.shape[1]*k[1])),int(round(a.shape[0]*k[0]))),Image.BICUBIC));y,x=int(round(k[0])),int(round(k[1]));return b[y:y+h,x:x+w]
    return np.asarray(Image.fromarray(a).resize((w,h),Image.BICUBIC))
# --- parts and files
def part(node,skin,P,N,U,I,C=None):
    P=np.asarray(P,'f4').reshape(-1,3);I=np.asarray(I,'u4').reshape(-1,3);N=np.asarray(N,'f4').reshape(-1,3);g=np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]);bad=(g*N[I].sum(1)).sum(1)<0;I[bad]=I[bad][:,::-1]
    return dict(node=node,skin=skin,P=P,N=unit(N),U=np.asarray(U,'f4').reshape(-1,2),C=np.ones_like(P) if C is None else np.broadcast_to(np.asarray(C,'f4'),P.shape).copy(),I=I)
def merge(L):
    by={}
    for p in L:by.setdefault((p['node'],p['skin']),[]).append(p)
    o=[]
    for (n,s),q in by.items():
        k=np.cumsum([0]+[len(p['P']) for p in q]);o.append(dict(node=n,skin=s,**{a:np.concatenate([p[a] for p in q]) for a in'PNUC'},I=np.concatenate([p['I']+k[i] for i,p in enumerate(q)])))
    return o
def finer(p):# every triangle in four
    I=p['I'].astype(int);n=len(p['P']);o=dict(p)
    for a in'PNUC':o[a]=np.concatenate([p[a]]+[(p[a][I[:,i]]+p[a][I[:,(i+1)%3]])/2 for i in range(3)]).astype('f4')
    o['N']=unit(o['N']).astype('f4');m=len(I);k=np.arange(m);x,y,z=n+k,n+m+k,n+2*m+k;o['I']=np.concatenate([np.stack(t,1) for t in((I[:,0],x,z),(x,I[:,1],y),(z,y,I[:,2]),(x,y,z))]).astype('u4');return o
def write_model(name,L):
    b=b'';J=[];t=0
    for p in merge(L):
        while len(p['I'])<90:p=finer(p)# the world's list maker (tools/vista/world/kit.mjs) breaks on a part under eighty triangles
        e=dict(node=p['node'],skin=p['skin'])
        for a,d in(('P','f4'),('N','f4'),('U','f4'),('C','f4'),('I','u4')):q=p[a].astype(d).ravel();e[a]=[len(b),len(q)];b+=q.tobytes()
        t+=len(p['I']);J.append(e)
    open(f'{OUT}/{name}.bin','wb').write(b);json.dump(J,open(f'{OUT}/{name}.json','w'));A=np.concatenate([p['P'] for p in L]);print(name,t,'triangles',A.min(0).round(2),A.max(0).round(2))
def move(p,R=None,at=(0,0,0),s=1.):
    q=dict(p);P=p['P']*np.asarray(s,'f4');N=p['N']/np.asarray(s,'f4')
    if R is not None:P=P@R.T;N=N@R.T
    q['P']=(P+np.asarray(at)).astype('f4');q['N']=unit(N).astype('f4');q['I']=p['I'].copy();return q
def rot(ax,a):
    c,s=math.cos(a),math.sin(a);return np.array({'x':[[1,0,0],[0,c,-s],[0,s,c]],'y':[[c,0,s],[0,1,0],[-s,0,c]],'z':[[c,-s,0],[s,c,0],[0,0,1]]}[ax])
def glb(name):# a plain file: its first mesh's corners, in metres
    d=open(f'{PLAIN}/{name}.glb','rb').read();n=struct.unpack('<I',d[12:16])[0];J=json.loads(d[20:20+n]);B=d[28+n:];o=[]
    for nd in J['nodes']:
        if 'mesh' not in nd:continue
        M=np.eye(4)
        if 'matrix' in nd:M=np.array(nd['matrix']).reshape(4,4).T
        else:
            S=np.diag(list(nd.get('scale',[1,1,1]))+[1]);x,y,z,w=nd.get('rotation',[0,0,0,1]);Q=np.eye(4);Q[:3,:3]=[[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]];T=np.eye(4);T[:3,3]=nd.get('translation',[0,0,0]);M=T@Q@S
        for p in J['meshes'][nd['mesh']]['primitives']:
            def get(i):
                a=J['accessors'][i];v=J['bufferViews'][a['bufferView']];t={5126:'f4',5125:'u4',5123:'u2',5121:'u1',5122:'i2',5120:'i1'}[a['componentType']];c={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[a['type']];f=v.get('byteOffset',0)+a.get('byteOffset',0);st=v.get('byteStride') or np.dtype(t).itemsize*c;r=np.frombuffer(B[f:f+st*a['count']],'u1').reshape(-1,st)[:,:np.dtype(t).itemsize*c].copy().view(t).astype('f8').reshape(-1,c);return r/{'i2':32767,'i1':127,'u2':65535,'u1':255}.get(t,1) if a.get('normalized') else r
            P=get(p['attributes']['POSITION'])@M[:3,:3].T+M[:3,3];N=get(p['attributes']['NORMAL'])@np.linalg.inv(M[:3,:3]);o.append(dict(P=P.astype('f4'),N=unit(N).astype('f4'),U=get(p['attributes']['TEXCOORD_0']).astype('f4'),I=get(p['indices']).astype('u4').reshape(-1,3)))
    return o[0]
class Hit:# rays against a model
    def __init__(s,m):s.a,s.b,s.c=(m['P'][m['I'][:,i]].astype('f8') for i in range(3));s.e,s.f=s.b-s.a,s.c-s.a;s.n=unit(np.cross(s.e,s.f))
    def __call__(s,o,d):# where and which way it looks there, or None
        o,d=np.asarray(o,'f8'),unit(np.asarray(d,'f8'));h=np.cross(d,s.f);q=(s.e*h).sum(1);ok=abs(q)>1e-12;k=np.where(ok,1/np.where(ok,q,1),0);v=o-s.a;u=k*(v*h).sum(1);w=np.cross(v,s.e);z=k*(w@d);t=k*(s.f*w).sum(1);m=ok&(u>=-1e-6)&(z>=-1e-6)&(u+z<=1+1e-6)&(t>1e-5)
        if not m.any():return None
        i=np.where(m)[0][np.argmin(t[m])];n=s.n[i];return o+d*t[i],n if n@d<0 else -n
# --- lines and tubes
def spline(W,step):
    W=np.array(W,float);W=np.vstack([2*W[0]-W[1],W,2*W[-1]-W[-2]]);q=[]
    for i in range(1,len(W)-2):
        a,b,c,d=W[i-1:i+3]
        for t in np.linspace(0,1,24,endpoint=False):q.append(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    return even(np.array(q+[W[-2]]),step)
def even(q,step):
    L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(q,axis=0),axis=1))];l=np.linspace(0,L[-1],max(2,int(round(L[-1]/step)))+1);return np.stack([np.interp(l,L,q[:,i]) for i in range(q.shape[1])],1)
def tube(node,skin,C,r,K=8,turn=.24,col=1.,uk=1.,v0=0.):# r: one or one each. turn: metres of length to one picture
    C=np.asarray(C,float);n=len(C);r=np.broadcast_to(np.asarray(r,float),n)
    if skin=='rope':e0,e1=C[0]-C[1],C[-1]-C[-2];C=np.vstack([C[0]+e0*.02,C,C[-1]+e1*.02]);r=np.r_[.001,r,.001];n+=2
    T=unit(np.gradient(C,axis=0));u=np.cross(T[0],[0,1,0] if abs(T[0][1])<.9 else [1,0,0]);S=[]
    for i in range(n):u=u-T[i]*(u@T[i]);u=u/np.linalg.norm(u);S.append(u)
    S=np.array(S);B=np.cross(S,T);a=np.arange(K+1)/K*2*np.pi;N=S[:,None]*np.cos(a)[None,:,None]+B[:,None]*np.sin(a)[None,:,None];P=C[:,None]+N*r[:,None,None];L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(C,axis=0),axis=1))]/turn+v0;U=np.stack(np.broadcast_arrays(a[None]/2/np.pi*uk,L[:,None]),-1);i,k=np.meshgrid(np.arange(n-1),np.arange(K),indexing='ij');q=(i*(K+1)+k).ravel();I=np.concatenate([np.stack([q,q+1,q+K+2],1),np.stack([q,q+K+2,q+K+1],1)]);return part(node,skin,P,N,U,I,col)
def fray(node,at,d,R,r=.055,n=15,L=.55,down=.0,floor=None):# a rope's end come apart: three strands, then threads that stand off every way
    at,d=np.asarray(at,float),unit(np.asarray(d,float));s=np.cross(d,[0,1,0]) if abs(d[1])<.9 else np.array([1.,0,0]);s=unit(s);b=np.cross(s,d);o=[]
    for i in range(n):
        a=i*2.39996+R.uniform(-.3,.3);k=math.sqrt((i+.5)/n);out=s*math.cos(a)+b*math.sin(a);l=L*R.uniform(.55,1.1);w=[at-d*.10+out*r*.45*k,at+out*r*.7*k,at+d*l*.35+out*(r*.8+l*.16*k)]
        for f in(.7,1.):w.append(at+d*l*f*(1-.25*k)+out*(r+l*(.30+.34*f)*k*R.uniform(.7,1.2))+np.array([R.uniform(-1,1)*.05,-down*l*f*f,R.uniform(-1,1)*.05]))
        w=np.array(w)
        if floor is not None:w[:,1]=np.maximum(w[:,1]*np.array([1,1,.8,.5,.35]),floor+.010+.012*R.random())
        C=spline(w,.06);o.append(tube(node,'rope',C,np.linspace(.014,.005,len(C)),K=4,turn=.10,col=R.uniform(.95,1.25)))
    return o
# ================= pictures
def ground_pictures():
    E=pic('yard-ground');E=cl(E.mean()*(E/E.mean())**2.1);E=tone(E,.9,.76,(1.05,1.0,.925));S=E.shape[0]
    def lay(w,h,px,seed,wrap):# turned pieces of the painted two metres, each running out into the next
        R=rnd(seed);k=int(2*px);P=im(E).resize((k,k),Image.LANCZOS);t=np.asarray(P,'f4')/255;C=np.tile(np.concatenate([np.concatenate([t,t[:,::-1]],1),np.concatenate([t[::-1],t[::-1,::-1]],1)]),(h//k//2+1,w//k//2+1,1))[:h,:w].copy()
        for i in range(int(w*h/px/px*1.9)):
            m=int(k*.15);l=np.asarray(P.rotate(R.uniform(0,360),Image.BICUBIC),'f4')[m:k-m,m:k-m]/255;n=len(l);yy,xx=np.mgrid[0:n,0:n]/n*2-1;f=cl((1-np.hypot(xx,yy)+(noise(n,n,24,R)-.5)*.5)*6)[...,None];x=int(((i*.61803+.3)%1)*w-n/2);y=int((((i+.5)*.7548777)%1)*h-n/2);ys=np.arange(y,y+n);xs=np.arange(x,x+n);gy=(ys>=0)&(ys<h);gx=np.ones(n,bool) if wrap else (xs>=0)&(xs<w);a=np.ix_(ys[gy],xs[gx]%w);g=f[gy][:,gx];C[a]=C[a]*(1-g)+l[gy][:,gx]*g
        return C
    # chip: a square that repeats, two metres and a half, for the heaps
    R=rnd(3);w=1024;C=lay(w,w+256,410,2,True);t=cl(np.arange(256)/255)[:,None,None];C[:256]=C[:256]*t+C[w:w+256]*(1-t);C=C[:w];g=np.pad(C,((8,8),(8,8),(0,0)),'wrap');gx,gy=relief(g,np.ones(g.shape[:2]),2.6,1.1);write('chip',C,np.ones((w,w)),gx[8:-8,8:-8],gy[8:-8,8:-8])
    # patches of ground, edges crumbling out
    for name,W,D,seed in(('yard_ground',5.,3.8,5),('yard_ground_b',4.2,2.4,9)):
        px=400;w,h=int(W*px),int(D*px);R=rnd(seed);C=lay(w,h,px,seed,False);yy,xx=np.mgrid[0:h,0:w].astype('f4');u=(xx+.5)/w*2-1;v=(yy+.5)/h*2-1;rim=1-(abs(u)**2.4+abs(v)**2.4)**(1/2.4);e=rim+(noise(h,w,px*.6,R)-.5)*.34+(noise(h,w,px*.17,R)-.5)*.22-.14;A=cl((e+(noise(h,w,px*.028,R)-.5)*.55)/.05);A[rim<.02]=0;C=C*(.90+.10*cl(e/.3))[...,None]*(1+(noise(h,w,px*.8,R)[...,None]-.5)*.14);gx,gy=relief(C,np.ones((h,w)),2.2,1.2);write(name,C,np.ones((h,w)),gx,gy)
    # the track: u along it, repeats every six metres; v across, five metres and twenty
    px=341;w,h=2046,int(5.2*px);R=rnd(21);C=lay(w,h,px,7,True);v=((np.arange(h)+.5)/h-.5)*5.2;V=np.broadcast_to(v[:,None],(h,w));wb=(noise(h,w,px*.9,R,True)-.5)*.10+(noise(h,w,px*.13,R,True)-.5)*.05;rut=np.zeros((h,w),'f4');ber=rut.copy()
    for z in(-1.6,1.6):d=abs(V-z+wb);rut=np.maximum(rut,cl((.27-d)/.07));ber=np.maximum(ber,np.exp(-((d-.37)/.085)**2))
    # the beams grind the chips to meal and draw it out along the rut; the feet of the haulers tread the middle and the sides
    k=121;q=np.concatenate([C[:,-k:],C,C[:,:k]],1);cs=np.cumsum(q,1,dtype='f8');sm=((cs[:,2*k//2+k:][:,:w]-cs[:,:w])/(2*k//2+k)).astype('f4');line=np.repeat(noise(h,1,2.2,R),w,1);meal=sm*(1.17+.36*(line[...,None]-.5))
    C=C*(1-rut[...,None]*.86)+meal*rut[...,None]*.86;C*=(1+.10*ber)[...,None];edge=cl((abs(V)-2.02)/.58);foot=noise(h,w,px*.34,R,True);C*=(.95-.16*(foot-.5)*(1-rut)*(1-edge))[...,None];e=1-edge+(noise(h,w,px*.5,R,True)-.5)*.5+(noise(h,w,px*.03,R,True)-.5)*.5;A=cl((e-.42)/.10);A[abs(V)>2.56]=0;ho=-rut*.055+ber*.04;g=np.pad(C,((0,0),(8,8),(0,0)),'wrap');gx,gy=relief(g,np.ones(g.shape[:2]),2.0,1.2);gx,gy=gx[:,8:-8]*(1-.5*rut),gy[:,8:-8]*(1-.3*rut);gy=gy+np.gradient(ho,axis=0)*px*.9*.5;write('track',C,np.ones((h,w)),gx,gy)
def stone_picture():
    E=tone(pic('yard-break'),.85,.82,(1.05,1,.90));n=E.shape[0];m=n//8;C=E[:n-m].copy();t=cl(np.arange(m)/m)[:,None,None];C[:m]=C[:m]*t+E[n-m:]*(1-t);D=C[:,:n-m].copy();t=t.transpose(1,0,2);D[:,:m]=D[:,:m]*t+C[:,n-m:]*(1-t);D=np.asarray(im(D).resize((1024,1024),Image.LANCZOS),'f4')/255;g=np.pad(D,((8,8),(8,8),(0,0)),'wrap');gx,gy=relief(g,np.ones(g.shape[:2]),2.2,1.6);write('broken',D,np.ones((1024,1024)),gx[8:-8,8:-8],gy[8:-8,8:-8])
def break_pictures():# what was broken today: rubble (a metre and a quarter), a split face (half a metre)
    for n,w,k in(('rubble',.58,2.6),('split',.63,4.2)):
        E=pic('rock-'+n);m=E.shape[0]//10;t=cl(np.arange(m)/m)[:,None,None];C=E[:-m].copy();C[:m]=C[:m]*t+E[-m:]*(1-t);D=C[:,:-m].copy();t=t.transpose(1,0,2);D[:,:m]=D[:,:m]*t+C[:,-m:]*(1-t);D=np.asarray(im(D).resize((1024,1024),Image.LANCZOS),'f4')/255;D=cl(D.mean()*(D/D.mean())**(1.15 if n=='rubble' else 1.9));D=tone(D,.8,w/float(D.mean()),(1.03,1.,.925));D=D/D.mean((0,1))*w*np.array([1.065,1.,.89]);g=np.pad(D,((8,8),(8,8),(0,0)),'wrap');gx,gy=relief(g,np.ones(g.shape[:2]),k,1.2);write(n,D,np.ones((1024,1024)),gx[8:-8,8:-8],gy[8:-8,8:-8])
def wood_pictures():# left: bark-less timber, three wide four high..: upper three quarters the wood (grain along u, repeats), under it the four ends
    E=tone(pic('yard-wood'),.95,.86,(1.02,1,.97));n=E.shape[0];m=n//8;C=E[:,:n-m].copy();t=cl(np.arange(m)/m)[None,:,None];C[:,:m]=C[:,:m]*t+E[:,n-m:]*(1-t);D=C[:n-m].copy();t=t.transpose(1,0,2);D[:m]=D[:m]*t+C[n-m:]*(1-t);D=np.asarray(im(D).resize((1024,1024),Image.LANCZOS),'f4')/255;g=np.pad(D,((8,8),(8,8),(0,0)),'wrap');gx,gy=relief(g,np.ones(g.shape[:2]),2.4,1.);write('timber',D,np.ones((1024,1024)),gx[8:-8,8:-8],gy[8:-8,8:-8])
    F=tone(np.asarray(Image.open(os.path.join(art,'yard-ends.webp')).convert('RGB').resize((1024,1024),Image.LANCZOS),'f4')/255,.9,.84);gx,gy=relief(F,np.ones((1024,1024)),2.,1.);write('ends',F,np.ones((1024,1024)),gx,gy)
def hair_picture():# six locks side by side, foot below
    R=rnd(5);S=2;W,H=768*S,512*S;c=Image.new('RGB',(W,H),(150,148,142));a=Image.new('L',(W,H),0);dc,da=ImageDraw.Draw(c),ImageDraw.Draw(a);k=W//6
    for q in range(6):
        for i in range(74):
            x0=q*k+k*.5+R.normal()*k*.10;x1=q*k+k*.5+R.normal()*k*.20;l=H*R.uniform(.55,.97);b=R.normal()*k*.10;t=np.linspace(0,1,26);X=cl(x0*(1-t)+x1*t+np.sin(t*3.1+R.uniform(0,3))*b,q*k+6,q*k+k-6);Y=H-4-l*t;v=int(R.uniform(105,235));L=list(zip(X.tolist(),Y.tolist()));dc.line(L,fill=(v,int(v*.985),int(v*.945)),width=3);da.line(L,fill=255,width=3)
    C=np.asarray(c.resize((768,512),Image.LANCZOS),'f4')/255;A=np.asarray(a.resize((768,512),Image.LANCZOS),'f4')/255;gx,gy=relief(C,A,1.0,1.);write('hair',C,cl(A*1.5),gx,gy)
def groove_picture():# polished stone: three grooves side by side that a rope has worn, v along
    R=rnd(8);h,w=1024,512;D=np.asarray(im(tone(pic('yard-break'),.5,.98,(1.02,1,.95))).resize((w,h),Image.LANCZOS),'f4')/255;D=(D.mean((0,1))*.55+D*.45)*np.array([.80,.76,.69]);u=(np.arange(w)+.5)/w;U=np.broadcast_to(u,(h,w))+(noise(h,w,200,R)-.5)*.05;ho=np.zeros((h,w),'f4')
    for c,r,dp in((.27,.105,.8),(.52,.13,1.),(.77,.09,.6)):x=(U-c)/r;ho-=dp*np.sqrt(cl(1-x*x))
    line=np.repeat(noise(8,w,2.,R)[:1],h,0);D=D*(1-.30*(-ho)[...,None]*.5)*(1+.12*(line[...,None]-.5));D*=(1+.10*cl(ho+.35)[...,None]);e=np.minimum(U,1-U)*4.2+(noise(h,w,40,R)-.5)*1.3+(noise(h,w,6,R)-.5)*.6;v=(np.arange(h)+.5)[:,None]/h;e=np.minimum(e,np.minimum(v,1-v)*9+(noise(h,w,40,R)-.5)*1.4);A=cl((e-.45)/.3);gx=-np.gradient(blur(ho,2),axis=1)*17;gy=np.zeros_like(gx);write('worn',D,A,gx,gy)
# ================= models
def smooth(q,n=2):
    q=np.asarray(q,float)
    for _ in range(n):q=np.vstack([q[:1],(q[:-2]+2*q[1:-1]+q[2:])/4,q[-1:]])
    return q
def king_ropes():# on `guardian` and `guardian_headless`, same place and turn: two turns round the neck, one end down his chest, one down his back, both parted; on his other shoulder the grooves of all the ropes before
    hit=Hit(glb('guardian'));R=rnd(4);rr=.058;L=[]
    def drop(x,z,y=7.3):h=hit((x,y,z),(0,-1,0));return h[0]+h[1]*rr*.9
    ring=[(0,-.42),(-.40,-.52),(-.66,-.84),(-.80,-1.25),(-.74,-1.66),(-.42,-1.98),(0,-2.06),(.42,-1.98),(.74,-1.66),(.80,-1.25),(.66,-.84),(.40,-.52)]
    def turn(k,lift):
        P=spline([(x*k,0,-1.24+(z+1.24)*k) for x,z in ring+ring[:1]],.07);Q=np.array([drop(p[0],p[2]) for p in P[:-1]]);Q=np.vstack([Q,Q,Q]);n=len(P)-1
        for _ in range(5):# a taut rope lies over hollows, never in the stone
            S=(np.roll(Q,1,0)+np.roll(Q,-1,0)+2*Q)/4;Q=np.c_[S[:,0],np.maximum(S[:,1],Q[:,1]-.012),S[:,2]]
        Q=Q[n:2*n+1];Q[:,1]+=lift;return Q
    a=turn(.98,0);b=turn(1.13,.0);L+=[tube('rope','rope',a,rr),tube('rope','rope',b,rr,v0=.4)]
    def face(x,y,s):h=hit((x,y,s*5),(0,0,-s));return h[0]+h[1]*rr*.95
    i=np.argmin(np.hypot(a[:,0]-.34,a[:,2]+.48));f=[a[i]+[0,.06,0]]+[face(x,y,1)+np.array([0,0,d]) for x,y,d in((.42,6.62,.05),(.50,6.25,.03),(.47,5.85,.03),(.55,5.45,.02))];C=smooth(spline(f,.07),2);L.append(tube('rope','rope',C,rr));L+=fray('rope',C[-1],C[-1]-C[-3],R,rr,16,.55,.25)
    i=np.argmin(np.hypot(b[:,0]+.62,b[:,2]+1.9));f=[b[i]+[0,.05,0]]+[face(x,y,-1)+np.array([0,0,-d]) for x,y,d in((-.72,6.6,.04),(-.80,6.1,.03),(-.76,5.5,.05),(-.84,4.9,.08),(-.80,4.45,.10))];C=smooth(spline(f,.07),2);L.append(tube('rope','rope',C,rr));L+=fray('rope',C[-1],C[-1]-C[-3],R,rr,18,.7,.2)
    k=np.array([b[i-3],b[i],b[i+3]]);L.append(tube('rope','rope',spline([k[0]+[0,.07,0],k[1]+[0,.11,-.05],k[2]+[0,.06,0]],.05),rr*1.15))
    # the worn place
    nu,nv=17,46;G=np.zeros((nv,nu,3))
    for j in range(nv):
        t=math.radians(-28+j/(nv-1)*236)
        for q in range(nu):
            x=.80+.48*q/(nu-1);d=np.array([0,-math.sin(t),-math.cos(t)]);h=hit(np.array([x,6.15,-1.2])-d*4,d);G[j,q]=h[0]+h[1]*.016
    a=np.gradient(G,axis=0);b=np.gradient(G,axis=1);N=unit(np.cross(b,a));N=np.where((N*(G-np.array([.9,6.0,-1.2]))).sum(-1,keepdims=True)<0,-N,N);q,j=np.meshgrid(np.arange(nu-1),np.arange(nv-1));o=(j*nu+q).ravel();U=np.stack(np.meshgrid(np.arange(nu)/(nu-1),np.arange(nv)/(nv-1)),-1);L.append(part('worn','worn',G,N,U,np.concatenate([np.stack([o,o+1,o+nu+1],1),np.stack([o,o+nu+1,o+nu],1)])))
    write_model('king_ropes',L)
def king_rope_ends():
    r=.058
    for name,W,seed,both in(('king_rope_end',[(-1.7,.35),(-1.25,.55),(-.75,.30),(-.45,-.25),(.05,-.42),(.55,-.10),(1.0,.12),(1.45,.02)],6,False),('king_rope_end_b',[(-.62,-.10),(-.30,.16),(.10,.10),(.42,-.12),(.66,-.06)],9,True)):
        R=rnd(seed);C=spline([(x,r*.9,z) for x,z in W],.07);L=[tube('rope','rope',C,r)]+fray('rope',C[-1],C[-1]-C[-3],R,r,18,.55,0,.0)
        if both:L+=fray('rope',C[0],C[0]-C[2],R,r,16,.42,0,.0)
        else:# the eye that was round the block's ring, laid back to its knot
            e=C[0];L.append(tube('rope','rope',spline([e+np.array(p) for p in((.06,.0,-.02),(-.22,.01,.17),(-.50,0,.16),(-.62,0,-.06),(-.46,0,-.24),(-.18,.02,-.18),(.05,.07,.0),(.16,.05,.10))],.06),r));L.append(tube('rope','rope',spline([e+np.array(p) for p in((-.02,.02,-.10),(.02,.11,-.02),(.03,.10,.06),(.02,.0,.11))],.05),r*.9))
        write_model(name,L)
def king_hair():# on king_trunk: silver hair caught in the torn wood and under the strips of bark
    hit=Hit(glb('king_trunk'));R=rnd(12);L=[]
    for x,z,n,l in((-1.72,.14,6,.40),(-1.05,-.10,3,.26),(-.42,.20,8,.52),(.30,.02,3,.30),(.95,.20,6,.42),(1.55,-.05,4,.30),(-1.25,.30,4,.34)):
        lean=(math.pi/2 if z>0 else -math.pi/2)+R.uniform(-.9,.9)
        for i in range(n*3):
            o=hit((x+R.normal()*.13,3,z+R.normal()*.06),(0,-1,0))
            if o is None:continue
            a=lean+R.normal()*.42;d=np.array([math.cos(a),0,math.sin(a)]);s=np.array([-d[2],0,d[0]]);H=l*R.uniform(.5,1.2);w=.042*R.uniform(.7,1.4);q=int(R.integers(6));curl=R.normal()*.16;P=[];U=[];n_=[]
            for j in range(5):
                t=j/4;b=o[0]+d*H*t*.88+np.array([0,.015+.05*H*math.sin(t*2.4)-.42*H*t*t*t,0])+s*curl*H*math.sin(t*3.0);h=hit((b[0],3,b[2]),(0,-1,0))
                if h is not None and h[0][1]>.1:b[1]=max(b[1],h[0][1]+.015)
                for e in(-1,1):P.append(b+s*e*w*.5*(.55+.6*t));U.append(((q+.5+e*.47)/6,1-t*.98-.01));n_.append(unit(np.array([0,1.,0])+d*.3+s*e*.25))
            I=[(k*2+a_,k*2+b_,k*2+c_) for k in range(4) for a_,b_,c_ in((0,1,3),(0,3,2))];P=np.array(P);c=R.uniform(.60,.95)*np.array([1.08,1.02,.92]);p=part('hair','hair',P,n_,U,I,c);L.append(p);m={**p,'P':p['P']-np.array([0,.004,0],'f4'),'I':p['I'][:,::-1].copy()};L.append(m)
    write_model('king_trunk',L)
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(cl((np.asarray(x,float)-a)/(b-a)))
def rough2(x,z,R,cells,per=0.):# uneven, -1 to 1: waves of these lengths; per: comes round after so many metres along x
    o=0.
    for c,k in cells:
        for _ in range(3):a=R.uniform(0,6.28);fx,fz=math.cos(a)/c,math.sin(a)/c;fx=round(fx*per)/per if per else fx;o=o+k/3*np.sin(2*np.pi*(x*fx+z*fz)+R.uniform(0,6.28))*1.5
    return o
# AN EDGE IS EARTH AND STONE, never a hole in a picture: the sheet thins down into the ground, uneven as it is, so that the ground's own line cuts it; there it has the colour of the yard's floor, and loose chips lie on beyond it
FLOOR,SHEET=np.array([.545,.535,.51]),np.array([.60,.60,.585])
def scatter(node,R,n,at,lo=.04,hi=.17):# loose chips; at(i) -> x, y, z
    L=[]
    for i in range(n):a=lo+(hi-lo)*R.random()**2.4;p=at(i);q=shard(R,a,.30*R.uniform(.6,1.2),R.uniform(.62,.98));q['node']=node;L.append(move(q,rot('y',R.uniform(0,6.28))@rot('x',R.normal()*.14),(p[0],p[1]+a*.07,p[2])))
    return L
def flat(name,skin,W,D,seed=3,h0=.032):
    R=rnd(seed);nt=int((W+D)*26);ph=R.uniform(0,6.28,8);t=np.arange(nt+1)/nt*2*np.pi;rim=lambda t:.87+.060*np.sin(2*t+ph[0])+.045*np.sin(3*t+ph[1])+.035*np.sin(5*t+ph[2])+.028*np.sin(9*t+ph[3])+.020*np.sin(16*t+ph[4])+.016*np.sin(27*t+ph[5])
    se=lambda t:(abs(np.cos(t))**2.3+abs(np.sin(t))**2.3)**(-1/2.3);r=np.r_[0,.16,.32,.48,.60,np.linspace(.68,1.10,12)];T,Q=np.meshgrid(t,r);k=Q*rim(T)*se(T);X=np.cos(T)*k*W/2;Z=np.sin(T)*k*D/2;fine=rough2(X,Z,rnd(seed+1),[(.55,.5),(.24,.5),(.13,.4)]);Y=h0*(1-sm(.62,1.,Q))+.012*fine*(1-.5*sm(1,1.1,Q))-.10*np.maximum(Q-.93,0);Y[:,-1]=Y[:,0];e=sm(.55,.98,Q);col=((1-e)[...,None]*SHEET+e[...,None]*FLOOR)*(1+.09*fine[...,None])
    o=(np.arange(len(r)-1)[:,None]*(nt+1)+np.arange(nt)).ravel();g=part('ground',skin,np.stack([X,Y,Z],-1),np.broadcast_to([0,1,0],X.shape+(3,)),np.stack([X/W+.5,Z/D+.5],-1),np.concatenate([np.stack([o,o+nt+1,o+1],1),np.stack([o+1,o+nt+1,o+nt+2],1)]),col.reshape(-1,3))
    def at(i):
        a=R.uniform(0,6.28);q=(.90+R.normal()*.11) if i%5<3 else math.sqrt(R.random())*.9;k=q*rim(a)*se(a);return(math.cos(a)*k*W/2,h0*float(1-sm(.62,1.,q)),math.sin(a)*k*D/2)
    write_model(name,scatter('ground',R,round(W*D*9),at)+[g])
RC=12.
def tracks():
    v=np.unique(np.r_[np.linspace(-1.2,1.2,7),[s*(1.6+d) for s in(-1,1) for d in(-.40,-.34,-.27,-.18,0,.18,.27,.34,.40)],[s*d for s in(-1,1) for d in np.linspace(2.06,2.60,11)]]);prof=lambda v:(lambda d:.062-.046*cl((.30-d)/.10)+.032*np.exp(-((d-.37)/.08)**2))(np.minimum(abs(v-1.6),abs(v+1.6)))
    for name,bent in(('sledge_track',0),('sledge_track_bend',1),('sledge_track_end',0)):
        end='end' in name;u=np.unique(np.r_[np.linspace(0,1,73),np.linspace(.70,1,31)]) if end else np.linspace(0,1,73);n=len(u)-1;X,V=np.meshgrid((u-.5)*6,v,indexing='ij')
        fine=rough2(X,V,rnd(77),[(.6,.5),(.26,.5),(.14,.4)],6.);wob=rough2(X,V*.0,rnd(78),[(2.,.6),(.7,.5),(.3,.35)],6.)*.13
        out=sm(2.00,2.42,abs(V)+wob)# how far out of it
        if end:out=np.maximum(out,sm(1.0,2.62,X+rough2(X*0,V,rnd(79),[(1.6,.6),(.6,.5),(.3,.3)])*.34+.5*(1-sm(.1,.5,np.minimum(abs(V-1.6),abs(V+1.6))))*-1))
        y=lambda:prof(V)*(1-out)+.011*fine*(.35+.65*sm(.1,.6,out))-.030*sm(.72,1.,out);Y=y();e=sm(.25,.9,out)[...,None];col=((1-e)*SHEET+e*FLOOR)*(1+.07*fine[...,None]);g=np.gradient(prof(v),v);N=np.stack([np.zeros_like(X),np.ones_like(X),-np.broadcast_to(g,X.shape)*.8*(1-out)],-1);P=np.stack([X,Y,V],-1)
        bend=lambda x,h,q:(math.sin(x/RC)*(RC+q),h,math.cos(x/RC)*(RC+q)-RC)
        if bent:a=X/RC;P=np.stack([np.sin(a)*(RC+V),Y,np.cos(a)*(RC+V)-RC],-1);N=np.stack([np.sin(a)*N[...,2],N[...,1],np.cos(a)*N[...,2]],-1)
        R=rnd(41+len(name))
        def at(i):
            c=i%4;x=R.uniform(-2.9,1.5 if end else 2.9);q=R.uniform(-1.2,1.2) if c==0 else R.choice([-1,1])*(2.28+R.normal()*.13)
            if end and i%3==0:x=2.2+R.normal()*.42;q=R.uniform(-2.3,2.3)
            j=int(cl(np.searchsorted((u-.5)*6,x),0,n));h=max(0.,float(np.interp(q,v,Y[j])));return bend(x,h,q) if bent else(x,h,q)
        m=len(v);o=(np.arange(n)[:,None]*m+np.arange(m-1)).ravel();write_model(name,scatter('track',R,230 if end else 180,at)+[part('track','track',P,N,np.stack(np.broadcast_arrays(u[:,None],V/5.2+.5),-1),np.concatenate([np.stack([o,o+m,o+1],1),np.stack([o+1,o+m,o+m+1],1)]),col.reshape(-1,3))])
def ball(k):
    h=ConvexHull(unit(np.array([(0,a,b*1.618034) for a in(-1,1) for b in(-1,1)]+[(a,b*1.618034,0) for a in(-1,1) for b in(-1,1)]+[(b*1.618034,0,a) for a in(-1,1) for b in(-1,1)])));V=[tuple(v) for v in h.points];T=[]
    for t in h.simplices:
        p=h.points[t];T.append(tuple(t) if np.dot(np.cross(p[1]-p[0],p[2]-p[0]),p.sum(0))>0 else(t[0],t[2],t[1]))
    for _ in range(k):
        m={};S=[]
        def mid(a,b):
            q=(min(a,b),max(a,b))
            if q not in m:V.append(tuple(unit(np.array(V[a])+np.array(V[b]))));m[q]=len(V)-1
            return m[q]
        for a,b,c in T:x,y,z=mid(a,b),mid(b,c),mid(c,a);S+=[(a,x,z),(x,b,y),(z,y,c),(x,y,z)]
        T=S
    return np.array(V),np.array(T)
BALL={}
def boulder(R,size,flat_=1.,col=1.):# a broken block: a round body cut by a dozen planes, its edges knocked off, its faces uneven
    k=3 if size>.6 else 2
    if k not in BALL:BALL[k]=ball(k)
    V,T=BALL[k];n=unit(R.normal(size=(13,3)));d=R.uniform(.62,.95,13);q=1/np.maximum((V@n.T)/d,.02);e=26 if k==3 else 16;r_=np.minimum((q**-e).sum(1)**(-1/e),1.05);f=R.uniform(2,5,(6,3))*R.choice([-1,1],(6,3));g=R.uniform(0,6.28,6);r_=r_*(1+.10*np.sin(V@f.T+g).mean(1)+.045*np.sin(V@(f.T*3.1)+g*2).mean(1))
    P=V*r_[:,None]*np.array([1,.66*flat_,.76])*size/2*1.12;c=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]]);N=np.zeros_like(P)
    for i in range(3):np.add.at(N,T[:,i],c)
    N=unit(unit(N)[T]*.75+unit(c)[:,None]*.25);X=P[T];ax=abs(unit(c)).argmax(1);o=R.uniform(0,1,2);U=np.stack([X[i][:,[(1,2),(0,2),(0,1)][ax[i]]]/.62+o for i in range(len(T))]);return part('stones','broken',X.reshape(-1,3),N.reshape(-1,3),U.reshape(-1,2),np.arange(len(T)*3),col*R.uniform(.88,1.08))
def stone(R,size,n=14,flat_=1.,col=1.):
    if size>.34:return boulder(R,size,flat_,col)
    big=False;k=.8# one broken stone: the hull of a few points, its faces sharp
    p=unit(R.normal(size=(n,3)))*R.uniform(.80 if big else .72,1,(n,1))*(1-(.20*cl(np.sin(np.arange(n)*9.1))[:,None] if big else 0))*np.array([1,.62*flat_,.72])*size/2;h=ConvexHull(p);T=p[h.simplices];c=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]);N=np.repeat(unit(c)[:,None],3,1);ax=abs(unit(c)).argmax(1);o=R.uniform(0,1,2);U=np.stack([T[i][:,[(1,2),(0,2),(0,1)][ax[i]]]/k+o for i in range(len(T))]);return part('stones','broken',T,N,U,np.arange(len(T)*3),col*R.uniform(.88,1.1))
def shard(R,size,flat_=.45,col=1.,skin='split'):# a piece broken off: level faces that meet in sharp edges: a slab between two planes, its sides struck off one by one
    from scipy.spatial import HalfspaceIntersection as HS
    k=int(R.integers(4,7));a=(np.arange(k)+R.uniform(-.32,.32,k))/k*2*np.pi+R.uniform(0,6);up=R.uniform(-.9,.9,k);H=[[*(unit(np.array([R.normal()*.16,s,R.normal()*.16]))),-flat_*.5*R.uniform(.7,1.1)] for s in(-1,1)]+[[*unit(np.array([math.cos(t),u,math.sin(t)])),-R.uniform(.24,.54)*(1 if i%2 else .74)] for i,(t,u) in enumerate(zip(a,up))]+[[*unit(R.normal(size=3)),-R.uniform(.36,.46)] for _ in range(2)]
    p=HS(np.array(H),np.zeros(3)).intersections;p=p[np.unique(np.round(p,4),axis=0,return_index=True)[1]];h=ConvexHull(p);T=p[h.simplices]*size;n=h.equations[:,:3];N=np.repeat(n[:,None],3,1);ax=abs(n).argmax(1);o=R.uniform(0,1,2);U=np.stack([T[i][:,[(1,2),(0,2),(0,1)][ax[i]]]/.5+o+ax[i]*.37 for i in range(len(T))]);sh=.95+.12*np.sin(np.round(n@np.array([3.1,7.7,5.3]),2)*9);return part('stones',skin,T,N,U,np.arange(len(T)*3),np.repeat(sh,3)[:,None]*col*np.ones(3))
def cleave(L,n,d,R,rough=.03):# a body struck along a plane: what lies before it stays, and where it parted there is a fresh face
    n=unit(np.asarray(n,float));u=unit(np.cross(n,[.3,.8,.5]));v=np.cross(n,u);E=np.stack([u,v,n]);o=[];S=[]
    for p in L:
        q=part(p['node'],p['skin'],p['P']@E.T,p['N']@E.T,p['U'],p['I']);z=q['P'][:,2][q['I']]
        if (z<d).all():o.append(p);continue
        if (z>=d).all():continue
        c,g=clip_z(q,lambda x:d+0*x,-1)
        if len(c['I'])==0:continue
        c.update(node=p['node'],skin=p['skin'],P=(c['P']@E).astype('f4'),N=(c['N']@E).astype('f4'),C=np.broadcast_to(p['C'][0],c['P'].shape).copy());o.append(c)
        if len(g):S.append(g.reshape(-1,2))
    if S:
        g=np.concatenate(S);m=(g.min(0)+g.max(0))/2;a=np.arctan2(g[:,1]-m[1],g[:,0]-m[0]);w=float(np.ptp(g,axis=0).max());K=44;t=np.round((a+np.pi)/(2*np.pi)*K).astype(int)%K;far=np.hypot(*(g-m).T);ring=[g[np.where(t==i)[0][far[t==i].argmax()]] for i in range(K) if (t==i).any()]
        if len(ring)>4 and w>.02:
            g=np.array(ring);k=len(g);ph=R.uniform(0,6.28,6);F=R.normal(size=(6,2))*np.array([3,3,6,6,11,11])[:,None]/w;ho=lambda q:np.abs(np.sin(q@F.T+ph)).mean(1)*w*rough*2.2;P=[];U=[]
            for f in(1,.72,.38):q=m+(g-m)*f;P.append(np.c_[q,d-ho(q)*(f<1)]);U.append(q)
            P.append(np.c_[m[None],d-ho(m[None])]);U.append(m[None]);P=np.concatenate(P);U=np.concatenate(U);I=[]
            for r in range(2):
                for i in range(k):j=(i+1)%k;I+=[(r*k+i,r*k+j,r*k+k+j),(r*k+i,r*k+k+j,r*k+k+i)]
            I+=[(2*k+i,2*k+(i+1)%k,3*k) for i in range(k)];T=P[np.array(I)];c=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]);c*=np.sign(c[:,2:3]+1e-12);N=np.repeat(unit(c)[:,None],3,1)*.7+np.array([0,0,.3]);o.append(part('stones','split',T.reshape(-1,3)@E,N.reshape(-1,3)@E,U[np.array(I)].reshape(-1,2)/.5+R.random(2),np.arange(len(T)*3),R.uniform(.98,1.10)))
    return o
def chunk(R,size,B):# a piece of the yard's own block: its dressed old skin on one side, everywhere else the break
    e=unit(np.array([R.choice([-1,1]),1,R.choice([-1,1])])*np.array([R.uniform(.5,1),R.uniform(.55,1),R.uniform(.5,1)]));c=B['P'][int((B['P']/np.ptp(B['P'],axis=0)@e+R.normal(size=len(B['P']))*.07).argmax())].astype(float)-e*size*.26;g=(np.arange(10)+.5)/10;th=np.arange(10)*2.39996;ns=np.stack([np.sqrt(1-(1-2*g)**2)*np.cos(th),1-2*g,np.sqrt(1-(1-2*g)**2)*np.sin(th)],1)+R.normal(size=(10,3))*.24;L=[dict(B,node='stones',skin='block')]
    near=(np.linalg.norm(B['P'][B['I']]-c,axis=2).min(1)<size*1.3);J,inv=np.unique(B['I'][near],return_inverse=True);L=[part('stones','block',B['P'][J],B['N'][J],B['U'][J],inv.reshape(-1,3),1.04)]
    for n in ns[R.permutation(10)]:n=unit(n);L=cleave(L,n,float(c@n)+size*R.uniform(.30,.50),R)
    A=np.concatenate([p['P'] for p in L]);m=(A.min(0)+A.max(0))/2;k=size/np.ptp(A,axis=0).max();return[move(p,None,-m*k,k) for p in L]
def heaps():
    B=glb('block');B['I']=np.asarray(B['I']);small=np.array([.72,.80,.72]);Bk=dict(B,P=B['P']*small.astype('f4'))
    def heap(name,a,b,h,seed,nt,classes,peak=1.15,big=(),lop=0.):
        R=rnd(seed);ph=R.uniform(0,6.28,6);rim=lambda t:1+.10*np.sin(2*t+ph[0])+.07*np.sin(3*t+ph[1])+.05*np.sin(5*t+ph[2])+.04*np.sin(9*t+ph[3])+.03*np.sin(17*t+ph[4]);bump=R.uniform(0,6.28,7);Fq=R.uniform(1.5,6,(7,2))*R.choice([-1,1],(7,2))/max(a,.8)*1.3
        def top(x,z):# tipped out basket after basket: a long side where it slid, a short one
            t=np.arctan2(z/b,x/a);r=np.hypot(x/a-lop*np.maximum(0,1-np.hypot(x/a,z/b)),z/b)/rim(t);y=h*np.maximum(0,1-r)**peak;s=sum(np.sin(x*Fq[i,0]+z*Fq[i,1]+bump[i]) for i in range(7))/7;return y*(1+.55*s)+.06*min(h,.8)*s*np.maximum(0,1-r)-np.maximum(0,r-.94)*.35-.008
        nr=max(8,nt//4);t=np.arange(nt+1)/nt*2*np.pi;r=(np.arange(nr+1)/nr)**.85*1.05;TT,RR=np.meshgrid(t,r);k=RR*rim(TT);X=np.cos(TT)*a*k;Z=np.sin(TT)*b*k;Y=top(X,Z);e=.02;N=np.stack([-(top(X+e,Z)-top(X-e,Z))/2/e,np.ones_like(X),-(top(X,Z+e)-top(X,Z-e))/2/e],-1);o=(np.arange(nr)[:,None]*(nt+1)+np.arange(nt)).ravel();L=[part('heap','rubble',np.stack([X,Y,Z],-1),unit(N),np.stack([X,Z],-1)/1.25+.2,np.concatenate([np.stack([o,o+nt+1,o+1],1),np.stack([o+1,o+nt+1,o+nt+2],1)]),(.80+.22*cl(Y/h))[...,None].reshape(-1,1))]
        def lay(parts,s,x,z,sunk,tilt,high):
            y=max(0,float(top(np.array(x),np.array(z))));g=unit(np.array([-(top(x+.05,z)-top(x-.05,z))/.1,1.,-(top(x,z+.05)-top(x,z-.05))/.1]));M=rot('z',-math.asin(cl(g[0],-.9,.9)))@rot('x',math.asin(cl(g[2],-.9,.9)))@rot('x',R.normal()*tilt)@rot('z',R.normal()*tilt)@rot('y',R.uniform(0,6.28))
            for p in parts:L.append(move(p,M,(x,y+high*(.5-sunk),z)))
        for n,(s0,s1),(r0,r1),fl,sunk,tilt in classes:
            for i in range(n):
                u=math.sqrt(r0*r0+(r1*r1-r0*r0)*(i+.5)/n);t_=i*2.39996+R.uniform(-.6,.6);s=s0+(s1-s0)*R.random()**1.8;f=fl*R.uniform(.42,1.15);lay([shard(R,s,f,R.choice([.86,.95,1.02,1.09]))],s,math.cos(t_)*a*u*rim(t_),math.sin(t_)*b*u*rim(t_),sunk,tilt,s*f*.8)
        for s,u,t_ in big:lay(chunk(R,s,Bk),s,math.cos(t_)*a*u*rim(t_),math.sin(t_)*b*u*rim(t_),.22,.25,s*.72)
        write_model(name,L)
    heap('chip_heap_s',.62,.52,.25,31,36,[(85,(.05,.13),(0,.95),.34,.25,.35),(75,(.03,.10),(.85,1.28),.35,.1,.2),(9,(.14,.22),(.2,1.0),.4,.25,.3)])
    heap('chip_heap_m',1.35,1.10,.55,32,52,[(170,(.07,.19),(0,1.),.36,.25,.35),(130,(.04,.13),(.86,1.2),.36,.1,.2),(28,(.18,.34),(.2,1.0),.42,.25,.3)],lop=.15)
    heap('chip_heap_l',2.9,2.0,1.15,33,72,[(330,(.09,.26),(0,1.),.38,.25,.35),(190,(.05,.16),(.88,1.14),.36,.1,.2),(70,(.24,.46),(.15,1.03),.45,.25,.3)],1.05,[(.98,.80,.5),(.72,.97,1.05),(.62,.62,.15),(.86,.50,2.5),(.70,.88,2.15),(1.05,.90,3.5),(.60,1.06,3.95),(.66,.66,4.3),(.90,.86,5.3),(.58,1.02,5.75),(.80,.28,5.0),(.56,.35,1.2)],lop=.18)
def log(node,C,r,R,cells=True,K=14,grow=None):# a round timber along the line C, its ends sawn
    C=np.asarray(C,float);r=np.broadcast_to(np.asarray(r,float),len(C)).copy();r=r*(1+R.normal(size=len(C))*.018);p=tube(node,'timber',C,r,K,1.,1.);u=p['U'].copy();o=R.uniform(0,1,2);c=2*math.pi*float(r.mean())/1.2;p['U']=np.stack([u[:,1]/1.2+o[0],u[:,0]*max(.25,c)+o[1]],1).astype('f4');p['C'][:]=R.uniform(.86,1.1);L=[p]
    for e,i in((0,0),(1,len(C)-1)):
        q=int(R.integers(4));ring=p['P'].reshape(len(C),K+1,3)[i];n=unit(C[i]-C[1 if e==0 else -2]);m=C[i]+n*.012;t=np.arange(K+1)/K*2*np.pi;U=np.stack([(q%2+.5+np.cos(t)*.475)/2,(q//2+.5+np.sin(t)*.475)/2],1);P=np.vstack([ring+n*.002,[m]]);L.append(part(node,'ends',P,np.broadcast_to(n,P.shape),np.vstack([U,[[(q%2+.5)/2,(q//2+.5)/2]]]),[(k,k+1,K+1) for k in range(K)],R.uniform(.9,1.1)))
    return L
def lever(R,a,b,r=.055):
    C=even(np.array([a,b],float),.16);t=np.linspace(0,1,len(C));C[:,1]+=np.sin(t*np.pi)*-.02;return log('timber',C,r*(1.12-.35*t),R,K=10)
def timber():
    R=rnd(15);L=[];r=.165;H=.19;ln=3.3
    for x in(-1.05,1.0):L+=log('timber',[(x,.085,z) for z in np.linspace(-.86,.86,8)],.095,R,K=10)
    for row,n in enumerate((4,3,2)):
        for i in range(n):
            s=R.uniform(-.09,.09);z=(i-(n-1)/2)*r*2.04;y=H+r*.98+row*r*1.76;L+=log('timber',[(x+s,y,z+R.normal()*.003) for x in np.linspace(-ln/2,ln/2,12)],r*R.uniform(.95,1.02),R)
    for i,x in enumerate((.35,.58,.83,1.05)):L+=lever(R,(x+R.uniform(-.05,.05)+.10*i,.05,1.32+.05*i),(x-.25,1.02-.02*i,.16))
    write_model('roller_stack',L)
def clip_z(m,f,keep):# the half of a model on one side of z = f(x), and where it was cut
    P=m['P'].astype('f8').copy();P[:,2]-=f(P[:,0]);A=np.concatenate([P,m['N'],m['U']],1);T=A[m['I']];s=T[:,:,2]*keep;o=[T[(s>=0).all(1)]];mix=T[((s>=0).any(1))&((s<0).any(1))];seg=[]
    for t in mix:
        q=[];c=[]
        for i in range(3):
            a,b=t[i],t[(i+1)%3]
            if a[2]*keep>=0:q.append(a)
            if (a[2]*keep>=0)!=(b[2]*keep>=0):k=a[2]/(a[2]-b[2]);p=a+(b-a)*k;q.append(p);c.append(p)
        seg.append([c[0][:2],c[1][:2]])
        for i in range(1,len(q)-1):o.append(np.array([[q[0],q[i],q[i+1]]]))
    V=np.concatenate(o).reshape(-1,8);k,ix,inv=np.unique(np.round(V,5),axis=0,return_index=True,return_inverse=True);V=V[ix];V[:,2]+=f(V[:,0]);return part('stone','block',V[:,:3],V[:,3:6],V[:,6:8],inv.reshape(-1,3)),np.array(seg)
def scaled(m,s):return part('stone','block',m['P']*np.array(s,'f4'),m['N']/np.array(s,'f4'),m['U'],m['I'])
def wedges():
    R=rnd(19);m=scaled(glb('block'),(.72,.80,.72));ph=R.uniform(0,6.28,4);f=lambda x:.10+.028*np.sin(x*2.1+ph[0])+.018*np.sin(x*5.3+ph[1])+.010*np.sin(x*13+ph[2])+.006*np.sin(x*29+ph[3]);L=[]
    for keep,a in((1,.016),(-1,-.016)):
        h,seg=clip_z(m,f,keep);x0,x1=seg[...,0].min(),seg[...,0].max();xs=np.linspace(x0+.004,x1-.004,76);lo=[];hi=[]
        for x in xs:
            a_,b_=seg[:,0],seg[:,1];c=(a_[:,0]-x)*(b_[:,0]-x)<=0;t=(x-a_[c,0])/np.where(abs(b_[c,0]-a_[c,0])<1e-9,1,b_[c,0]-a_[c,0]);y=a_[c,1]+(b_[c,1]-a_[c,1])*t;lo.append(y.min());hi.append(y.max())
        lo,hi=np.array(lo),np.array(hi);K=7;X=np.repeat(xs[:,None],K,1);Y=lo[:,None]+(hi-lo)[:,None]*np.linspace(0,1,K);rough=R.normal(size=X.shape)*.012*(np.linspace(0,1,K)<.9)*(np.linspace(0,1,K)>.1);Z=f(X)-keep*abs(rough)*-1*.0+keep*abs(rough);o=(np.arange(len(xs)-1)[:,None]*K+np.arange(K-1)).ravel();q=part('stone','broken',np.stack([X,Y,Z],-1),np.broadcast_to([0,.15,-keep],X.shape+(3,)),np.stack([X,Y],-1)/.9,np.concatenate([np.stack([o,o+K,o+1],1),np.stack([o+1,o+K,o+K+1],1)]),.92)
        # the halves have gone apart: two fingers at +x, nothing at -x
        for p in(h,q):L.append(move(p,rot('y',-keep*.0125),(0,0,keep*.032)))
    hit=Hit(m)
    for i in range(9):
        x=-1.72+i*.40;h=hit((x,3,float(f(x))+.02),(0,-1,0));y=h[0][1];w=.050+.012*(x+1.8)/3.6;up=R.uniform(.10,.19);z=float(f(x))+.0;rows=[(-.16,.030,.012),(0,.052,w*.8),(up*.75,.060,w),(up*.93,.072,w*1.22),(up,.062,w*1.05)];P=[];U=[];n=10
        for yy,a,b in rows:
            for k in range(n+1):t=k/n*2*math.pi;c,s=math.cos(t),math.sin(t);e=(abs(c)**4+abs(s)**4)**-.25;P.append((a*c*e*R.uniform(.94,1.06) if k<n else None,yy,b*s*e));U.append((yy/1.2*1.0+i*.13,k/n*.3+i*.17))
        for j in range(len(rows)):P[j*(n+1)+n]=P[j*(n+1)]
        P=np.array(P,float);N=P*np.array([1,0,1.4]);I=[(j*(n+1)+k,j*(n+1)+k+1,(j+1)*(n+1)+k+1) for j in range(len(rows)-1) for k in range(n)]+[(j*(n+1)+k,(j+1)*(n+1)+k+1,(j+1)*(n+1)+k) for j in range(len(rows)-1) for k in range(n)];M=rot('y',R.normal()*.08)@rot('z',R.normal()*.07)@rot('x',R.normal()*.05);c=R.uniform(.72,.95);L.append(move(part('wedges','timber',P,N,U,I,c),M,(x,y,z)));top=P[-n-1:];q=int(R.integers(4));t=np.arange(n+1)/n*2*math.pi;L.append(move(part('wedges','ends',np.vstack([top,[[0,up+.012,0]]]),np.broadcast_to([0,1,0],(n+2,3)),np.vstack([np.stack([(q%2+.5+np.cos(t)*.4)/2,(q//2+.5+np.sin(t)*.4)/2],1),[[(q%2+.5)/2,(q//2+.5)/2]]]),[(k,k+1,n+1) for k in range(n)],c*1.25),M,(x,y,z)))
    for i in range(46):# fresh flakes, on it and before it
        on=i<16;x=R.uniform(-1.8,1.6);z=float(f(x))+R.choice([-1,1])*R.uniform(.12,.5) if on else R.choice([-1,1,1])*R.uniform(1.12,1.45);h=hit((x,3,z),(0,-1,0)) if on else None;y=h[0][1] if h else 0.;L.append(move(stone(R,R.uniform(.06,.15),8,.35),rot('y',R.uniform(0,6)),(x,y+.012,z)))
    write_model('wedge_row',L)
def block_on_rollers():
    R=rnd(23);m=scaled(glb('block'),(.60,.86,.64));r=.13;L=[move(m,rot('z',.0),(0,2*r-.02,0))]
    for i,x in enumerate((-1.35,-.72,-.02,.66,1.36)):
        a=R.normal()*.05;ln=R.uniform(2.55,2.85);o=R.uniform(-.12,.12);L+=log('timber',[(x+math.sin(a)*t,r,math.cos(a)*t+o) for t in np.linspace(-ln/2,ln/2,10)],r,R)
    L+=log('timber',[(-2.75+math.sin(.5)*t,r,-.35+math.cos(.5)*t) for t in np.linspace(-1.3,1.3,10)],r,R)# the next one, ready to be put before it
    L+=lever(R,(-3.55,1.12,.42),(-1.70,.17,.30),.06);L.append(move(stone(R,.42,18,.8),rot('y',.4),(-2.05,.13,.33)))
    L+=lever(R,(-3.05,.06,1.25),(-.55,.06,1.62),.055)
    write_model('block_rollers',L)
def lashing():# over `block` at y 1.35 on `sledge`, same place and turn as both
    b=glb('block');b=dict(b,P=b['P']+np.array([0,1.35,0],'f4'));hit=Hit(b);s=Hit(glb('sledge'));R=rnd(29);r=.05;L=[];zb=1.78
    def beam(x,sg):
        a=s((x,.8,sg*4),(0,0,-sg));b=s((x,.8,0),(0,0,sg));t=s((x,4,(a[0][2]+b[0][2])/2),(0,-1,0));return a[0][2],b[0][2],max(.95,t[0][1] if t else 1.05)
    def over(xa,xb,turns=True):# from the beam at -z, x=xa, over the stone to the beam at +z, x=xb
        W=[];n=34
        for i in range(n+1):
            t=i/n;z=-1.60+3.2*t;x=xa+(xb-xa)*(z+zb)/(2*zb);h=hit((x,5,z),(0,-1,0));y=h[0][1]+r if h is not None else -9;W.append([x,y,z])
        W=np.array(W);W=W[W[:,1]>0];W=W[W[:,1]>2.0]
        # a taut line over the stone: the upper hull of what it lies on, with the beams as its ends
        (o0,i0,y0),(o1,i1,y1)=beam(xa,-1),beam(xb,1);W=np.vstack([[xa,y0-.30,o0-.06],W,[xb,y1-.30,o1+.06]]);H=[]
        for p in W:
            while len(H)>1 and (H[-1][1]-H[-2][1])*(p[2]-H[-2][2])<=(p[1]-H[-2][1])*(H[-1][2]-H[-2][2]):H.pop()
            H.append(p)
        H=np.array(H);C=even(H,.10);C=smooth(C,1);L.append(tube('ropes','rope',C,r,v0=R.random()))
        for x,o,i,y,sg in((xa,o0,i0,y0,-1),(xb,o1,i1,y1,1)):# three turns round the beam
            m,w=(o+i)/2,abs(o-i)/2+.05;P=[]
            for t in np.linspace(0,6*math.pi,72):c,q=math.cos(t),math.sin(t);e=(abs(c)**5+abs(q)**5)**-.2;P.append((x+(t/2/math.pi-1.5)*.11,y-.28+q*e*.33,m+sg*c*e*w))
            L.append(tube('ropes','rope',P,r))
        return C
    a=over(-2.45,-1.25);b_=over(-1.25,-2.45);over(-.28,-.20);over(-.14,-.06);c=over(.85,2.0);d=over(2.0,.85)
    for p,q in((a,b_),(c,d)):# where two cross: bound, and a stick to wind them tight
        m=p[len(p)//2];C=m+np.array([0,.06,0]);L.append(tube('ropes','rope',[C+np.array([math.cos(t)*.11,.0+.03*math.sin(t*.5),math.sin(t)*.13]) for t in np.linspace(0,5*math.pi,44)],r*.8));L+=log('timber',even(C+np.array([[-.42,.10,.10],[.46,.05,-.16]]),.11),.034,R,K=8)
    for x,dx in((-1.10,-.2),(2.15,.25)):# loose ends
        o,i,y=beam(x,1);C=spline([(x,y-.45,o+.05),(x+dx*.3,y-.75,o+.11),(x+dx*.7,.12,o+.20),(x+dx*1.6,.05,o+.50),(x+dx*3.6,.05,o+.66)],.08);L.append(tube('ropes','rope',C,r));L+=fray('ropes',C[-1],C[-1]-C[-3],R,r,10,.25,0,0.)
    write_model('sledge_lashing',L)
MODELS=dict(king_ropes=king_ropes,king_rope_ends=king_rope_ends,king_hair=king_hair,ground=lambda:(flat('yard_ground','yard_ground',5.,3.8),flat('yard_ground_b','yard_ground_b',4.2,2.4,9)),tracks=tracks,heaps=heaps,timber=timber,wedges=wedges,rollers=block_on_rollers,lashing=lashing);PICS=dict(p_ground=ground_pictures,p_stone=stone_picture,p_break=break_pictures,p_wood=wood_pictures,p_hair=hair_picture,p_worn=groove_picture)
if __name__=='__main__':# a word or more: only those
    ask=sys.argv_;[f() for n,f in {**PICS,**MODELS}.items() if not ask or n in ask]
