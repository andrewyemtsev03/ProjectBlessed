# The watch floor, its straight step and the paving of the bridge, laid out of one carved panel (flat.py): every course of the panel is bent round the half circle by itself, often enough to keep its measure, so that the rope and the waves run on without a seam. Wear, joints, sunk slabs, moss are laid over the whole floor once, so nothing of them comes back.
#   python floor.py <flat.npz> <out folder>       floor_* step_* deck_* stone_* : c.png (colour) n.png (normal) r.png (roughness), and floor.json step.json deck.json (P N U I, metres)
import sys,json,math,numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as G,map_coordinates as MC,zoom
src,out=sys.argv[1:3];A=np.load(src);rng=np.random.default_rng(7)
k=2048/A['c'].shape[1]
def half(a):h,w=a.shape[:2];return a[:h//2*2,:w//2*2].reshape(h//2,2,w//2,2,-1).mean((1,3))
c=half(A['c'].astype(np.float32)/255);d=A['d'];hole=np.isnan(d);n=half(np.nan_to_num(A['n'].astype(np.float32)));hole2=half(hole.astype(np.float32)[...,None])[...,0]>.0;d=half(np.nan_to_num(d,nan=-.018)[...,None])[...,0];H,W=d.shape;s=2048/1400
c=(c-.0)**2.2                                     # colour in light, not as written
band={'men':(0,345),'knot':(345,460),'shell':(460,672),'wave':(672,856),'plain':(857,1033)};B={}
pc=c[int(864*s):int(1028*s)];pn=n[int(864*s):int(1028*s)]
for name,(a,b) in band.items():
    a,b=round(a*s),min(H,round(b*s));C,D,N,O=c[a:b].copy(),d[a:b].copy(),n[a:b].copy(),hole2[a:b]
    if name!='plain':
        # the ground behind the carving where the sculpt has a hole: plain stone, a little darker, level with the rest of the ground
        h=b-a;yy=np.abs((np.arange(h)%(2*len(pc)-2))-(len(pc)-1));fc=pc[yy][:, ::-1]*.62;fn=pn[yy][:, ::-1].copy();fn[...,0]*=-1;ground=np.median(D[(D<-.010)&~O]) if ((D<-.010)&~O).any() else -.018
        # a soft lip, so that no hole keeps a hard rim
        o=G(O.astype(np.float32),1.2)[...,None];o=np.maximum(o,O[...,None]);C=C*(1-o)+fc*o;N=N*(1-o)+fn*o;D=np.where(O,ground,D)
        best=(1e9,0,0);t=26;L=D[:,::1]
        for x0 in range(6,70,2):
            p=L[:,x0:x0+t]
            for x1 in range(W-190,W-t-5,2):
                e=((L[:,x1:x1+t]-p)**2).mean()+0*(x1-x0)
                if e<best[0]:best=(e,x0,x1)
        _,x0,x1=best;f=np.linspace(0,1,t)[None,:]
        def wrap(a):
            q=a[:,x0:x1].copy();g=f if a.ndim==2 else f[...,None];q[:,:t]=a[:,x1:x1+t]*(1-g)+a[:,x0:x0+t]*g;return q
        C,D,N=wrap(C),wrap(D),wrap(N);print(name,'joins',x0,x1,'off by %.4f'%best[0]**.5)
    else:C,D,N=C[:,5:-5],D[:,5:-5]*.5+.004,N[:,5:-5]
    B[name]=(C,D,N)
def tap(name,u,v):# u in panels round, v 0 (inner or lower edge) .. 1
    C,D,N=B[name];h,w=D.shape;xy=[np.clip((1-v)*h-.5,0,h-1),(u%1)*w-.5];f=lambda a:MC(a,xy,order=1,mode='grid-wrap');return np.stack([f(C[...,i]) for i in range(3)],-1),f(D),np.stack([f(N[...,i]) for i in range(3)],-1)
def noise(h,w,cell,seed):# clouds, soft, about -1 .. 1
    r=np.random.default_rng(seed);q=np.zeros((h,w),np.float32);a=1;t=0
    for o in range(4):
        gh,gw=max(2,int(h/cell)+3),max(2,int(w/cell)+3);z=zoom(r.standard_normal((gh,gw)).astype(np.float32),(h/(gh-2.01),w/(gw-2.01)),order=1)[:h,:w];q+=a*z;t+=a*a;a*=.55;cell=max(2,cell/2.1)
    return q/math.sqrt(t)
UP=1.95                                            # metres of relief for one of the sculpt: a quarter of its true depth, it is walked on
def finish(name,C,D,N,gap,ppm,tone,wet,size):
    """C light colour, D height in metres, N (right in the picture, up in the picture, out), gap 0..1 open joint or edge, ppm pixels for a metre"""
    h,w=D.shape;big,small=noise(h,w,2.2*ppm,wet),noise(h,w,.16*ppm,wet+1)
    low=G(D,.10*ppm)-D;C=C*np.clip(1-5.5*low,.55,1.18)[...,None]*tone[...,None]
    g=C.mean(-1,keepdims=True);C=g+(C-g)*.60;C=C*np.array([.97,1.0,1.02]);C*=.185/C.mean()*(1+.10*big[...,None])
    m=np.clip((low*16+.30*small+.62*big+1.15*gap-.72)*1.6,0,1);m=m*m*(3-2*m)
    col=np.array([.060,.074,.016])*(1+.35*small+.25*noise(h,w,.05*ppm,wet+2))[...,None].clip(.4,1.9);dirt=np.clip(gap*1.3,0,1)[...,None];C=C*(1-.72*dirt);C=C*(1-m[...,None])+col*m[...,None]
    bump=noise(h,w,.035*ppm,wet+3)*m*.010;gy,gx=np.gradient(bump*ppm);N=N.copy();N[...,0]=N[...,0]*(1-.6*m)-gx*.8;N[...,1]=N[...,1]*(1-.6*m)+gy*.8;ed=G(-gap*.02,1);ey,ex=np.gradient(ed*ppm);N[...,0]-=ex;N[...,1]+=ey;N[...,2]=np.maximum(N[...,2],.15);N/=np.linalg.norm(N,axis=-1,keepdims=True)
    R=np.clip(.86+.05*small-.05*big+.08*m,.7,1);J=lambda a:Image.fromarray((np.clip(a,0,1)*255+.5).astype(np.uint8)).resize(size,Image.LANCZOS)
    J(C.clip(0,1)**(1/2.2)).save(f'{out}/{name}_c.png');J(N*.5+.5).save(f'{out}/{name}_n.png');J(np.stack([R*0+1,R,R*0],-1)).resize((size[0]//2,size[1]//2)).save(f'{out}/{name}_r.png');return D+m*.012
def flatten(N,f):N=N.copy();N[...,:2]*=f;return N
def normals(P,I):
    f=np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]);n=np.zeros_like(P)
    for i in range(3):np.add.at(n,I[:,i],f)
    return n/np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-9)
def write(name,P,N,U,I):json.dump({'P':np.round(P,4).ravel().tolist(),'N':np.round(N,3).ravel().tolist(),'U':np.round(U,5).ravel().tolist(),'I':I.ravel().tolist()},open(f'{out}/{name}.json','w'));print(name,len(I),'triangles',P.min(0).round(2),P.max(0).round(2))
# --- the half-moon. Middle of the circle at nought, the round side towards +z; heads, crests and hinges point outward
PPM=170;w,h=4096,2048;ppm=w/24.06;x=(np.arange(w)+.5)/ppm-12.03;z=(np.arange(h)+.5)/ppm-.01;X,Z=np.meshgrid(x,z);r=np.hypot(X,Z);th=np.arctan2(np.maximum(Z,0),X)
wob=.012*noise(h,w,.9*ppm,5)
#        inner outer what times-round shift mirrored, joints a turn
RINGS=[(11.10,12.0,'plain',3,.31,1,0),(9.15,11.10,'men',4,.0,0,21),(8.50,9.15,'knot',4,.0,0,13),(7.40,8.50,'plain',2,.13,0,0),(6.20,7.40,'shell',3,.0,0,11),(5.10,6.20,'wave',2,.0,0,9),(4.05,5.10,'plain',1,.05,1,0),(2.95,4.05,'plain',1,.57,0,0),(2.20,2.95,'knot',1,.0,0,4),(1.1,2.20,'plain',.5,.2,0,0),(0,1.1,'plain',.25,.7,0,0)]
C=np.zeros((h,w,3),np.float32);D=np.zeros((h,w),np.float32);N=np.zeros((h,w,3),np.float32);N[...,2]=1;gap=np.zeros((h,w),np.float32);tone=np.ones((h,w),np.float32);sink=np.zeros((h,w),np.float32)
for i,(a,b,what,times,shift,mir,cuts) in enumerate(RINGS):
    m=(r>=a)&(r<b);u=th[m]/math.pi*times;u=(1-u if mir else u)+shift;v=(r[m]-a)/(b-a);cc,dd,nn=tap(what,u,np.clip(v,0,1))
    if mir:nn=nn*np.array([-1,1,1])
    flat=.55 if what!='plain' else .9;nn=flatten(nn,flat);ct,st=np.cos(th[m]),np.sin(th[m])
    # along the turn e=(-sin,cos), outward o=(cos,sin) in x,z. The picture's right is +x, its up is -z
    nx=nn[:,0]*-st+nn[:,1]*ct;nz=nn[:,0]*ct+nn[:,1]*st;N[m]=np.stack([nx,-nz,nn[:,2]],-1);C[m]=cc
    H0=.030+(dd+.018)*UP if what!='plain' else .052+(dd)*1.2
    e=np.minimum(r[m]-a,b-r[m])+wob[m]*.5;g=np.clip(1-e/.022,0,1) if b<12 else np.clip(1-np.where(r[m]-a<b-r[m],e,9)/.022,0,1)
    if cuts:
        at=(np.arange(cuts+1)+np.r_[0,rng.uniform(-.24,.24,cuts-1),0])/cuts*math.pi;t_=th[m]+wob[m]*1.2/np.maximum(r[m],1);j=np.clip(np.searchsorted(at,t_)-1,0,cuts-1);dist=np.minimum(np.abs(t_-at[j]),np.abs(at[j+1]-t_))*r[m];g=np.maximum(g,np.clip(1-dist/.014,0,1))
        tone[m]=rng.uniform(.84,1.14,cuts)[j];sl=rng.uniform(-.014,.010,cuts);til=rng.uniform(-.012,.012,cuts);sink[m]=sl[j]+til[j]*(v-.5)*2
    gap[m]=g;D[m]=H0
D+=sink-.030*gap
# what time took: bites out of the round edge, two places where slabs are gone and the ground looks through
bite=np.zeros_like(D)
for t,R0,rx in((.32,12.1,.55),(.86,12.2,.8),(1.34,12.15,.45),(2.02,12.25,1.0),(2.72,12.1,.6),(.55,7.95,.42),(2.38,4.55,.36)):
    q=np.hypot(X-R0*math.cos(t),Z-R0*math.sin(t))+.16*noise(h,w,.5*ppm,int(t*100)+3);bite=np.maximum(bite,np.clip((rx-q)/.05,0,1))
D=D*(1-bite)-.16*bite;gap=np.maximum(gap,np.clip(bite*1.2,0,1)*.75);N[bite>.5]=[0,0,1]
D=finish('floor',C,D,N,gap,ppm,tone,11,(4096,2048))
Dm=G(D,1.0);nt,nr=720,210;t=np.linspace(0,math.pi,nt+1);rr=np.linspace(0,1,nr+1)**.8*12;T,Q=np.meshgrid(t,rr);px,pz=Q*np.cos(T),Q*np.sin(T);py=MC(Dm,[np.clip((pz+.01)*ppm-.5,0,h-1),(px+12.03)*ppm-.5],order=1,mode='nearest')
P=np.stack([px,py,pz],-1).reshape(-1,3);U=np.stack([(px+12.03)*ppm/w,(pz+.01)*ppm/h],-1).reshape(-1,2);id=np.arange((nr+1)*(nt+1)).reshape(nr+1,nt+1);a,b_,c_,e_=id[:-1,:-1],id[:-1,1:],id[1:,1:],id[1:,:-1];I=np.concatenate([np.stack([a,c_,e_],-1).reshape(-1,3),np.stack([a,b_,c_],-1).reshape(-1,3)])[:]
NN=normals(P,I);
if NN[:,1].mean()<0:I=I[:,::-1];NN=-NN
def skirt(ids,flip,nrm,y=-.25):
    global P,U,I,NN
    o=len(P);top=P[ids];low=top.copy();low[:,1]=y;k=len(ids);uv=U[ids].copy();dr=uv-np.array([.5,.0]);P=np.concatenate([P,top,low]);U=np.concatenate([U,uv,uv-np.array(dr/np.maximum(np.linalg.norm(dr,axis=1,keepdims=True),1e-6))*.012]);NN=np.concatenate([NN,nrm,nrm]);i=np.arange(k-1);f=np.concatenate([np.stack([o+i,o+i+1,o+k+i],-1),np.stack([o+i+1,o+k+i+1,o+k+i],-1)]);I=np.concatenate([I,f[:,::-1] if flip else f])
skirt(id[-1],False,np.stack([np.cos(t),0*t,np.sin(t)],-1))
line=np.r_[id[:0:-1,-1],id[:,0]];skirt(line,False,np.tile([0,0,-1.],(len(line),1)))
# which way round the skirts lie is asked of their own normals
fn=np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]);bad=(fn*NN[I[:,0]]).sum(1)<0;I[bad]=I[bad][:,::-1];write('floor',P,NN,U,I)
# --- a straight piece: courses one above the other. rows: (height m, what, times, shift, mirrored)
def straight(name,L,rows,size,lenU,seed,cutsAt=None):
    w,h=size;D_=sum(q[0] for q in rows);X,Y=np.meshgrid((np.arange(w)+.5)/w*lenU,(np.arange(h)+.5)/h*D_);ppm=w/lenU;C=np.zeros((h,w,3),np.float32);D=np.zeros((h,w),np.float32);N=np.zeros((h,w,3),np.float32);gap=np.zeros((h,w),np.float32);y=0;tone=np.ones((h,w),np.float32);r=np.random.default_rng(seed)
    for hh,what,times,shift,mir in rows:
        m=(Y>=y)&(Y<y+hh);u=X[m]/lenU*times;u=(1-u if mir else u)+shift;v=1-(Y[m]-y)/hh;cc,dd,nn=tap(what,u,v);nn=flatten(nn*np.array([-1 if mir else 1,1,1]),.55 if what!='plain' else .9);C[m]=cc;N[m]=nn;D[m]=(.030+(dd+.018)*UP if what!='plain' else .052+dd*1.2)+r.uniform(-.008,.008);e=np.minimum(Y[m]-y,y+hh-Y[m]);gap[m]=np.clip(1-e/.02,0,1);tone[m]=r.uniform(.9,1.1);y+=hh
    return X,Y,finish(name,C,D-.03*gap,N,gap,ppm,tone,seed,size),D_
X,Y,D,dz=straight('step',24,[(1.30,'plain',1.25,.1,0),(.70,'knot',1.5,0,0)],(2048,384),12.0,31)
def sheet(D,nx,nz,x0,x1,z0,z1,rep,lift=0):
    h,w=D.shape;u=np.linspace(0,rep,nx+1);v=np.linspace(0,1,nz+1);Ug,Vg=np.meshgrid(u,v);py=MC(G(D,1,mode=('nearest','wrap')),[np.clip(Vg*h-.5,0,h-1),(Ug%1)*w-.5],order=1,mode='nearest')+lift;P=np.stack([x0+(x1-x0)*Ug/rep,py,z0+(z1-z0)*Vg],-1).reshape(-1,3);U=np.stack([Ug,Vg],-1).reshape(-1,2);id=np.arange((nz+1)*(nx+1)).reshape(nz+1,nx+1);a,b,c,e=id[:-1,:-1],id[:-1,1:],id[1:,1:],id[1:,:-1];I=np.concatenate([np.stack([a,e,c],-1).reshape(-1,3),np.stack([a,c,b],-1).reshape(-1,3)]);return P,U,I,id
P,U,I,id=sheet(D,480,40,-12,12,0,-2.0,2)
I=I[:,::-1];NN=normals(P,I);skirt(id[-1],False,np.tile([0,0,-1.],(481,1)));skirt(id[:,0],False,np.tile([-1.,0,0],(41,1)));skirt(id[:,-1],False,np.tile([1.,0,0],(41,1)));fn=np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]);bad=(fn*NN[I[:,0]]).sum(1)<0;I[bad]=I[bad][:,::-1];write('step',P,NN,U,I)
# --- the deck of the bridge: nine courses across it. Picture: its right along the bridge's +z is not asked for; rows lie along z, each row runs across (x). u = across 6.4 m, its last .7 m each side stand up as the inner face of the parapets; v = along 10.7 m
rows=[(10.7/9,'plain',.68,q,i%2) for i,q in enumerate([.02,.47,.23,.71,.90,.36,.60,.12,.80])];X,Y,D,dz=straight('deck',5.2,rows,(1216,2048),6.36,47);P,U,I,id=sheet(D-.052,72,80,-3.18,3.18,-5.35,5.35,1);a=np.abs(P[:,0]);t=np.maximum(0,a-2.48);e=t>0;h_=P[:,1].copy();P[e,0]=np.sign(P[e,0])*(2.48+np.minimum(t[e],.41)*.06+np.maximum(0,t[e]-.41)-h_[e]*(t[e]<.41));P[e,1]=np.minimum(t[e],.41)-np.maximum(0,t[e]-.55)*.5;NN=normals(P,I);write('deck',P,NN,U,I)
# --- plain broken stone, for where a neck or a back was broken through
q=B['plain'][0][20:220,420:620];g=q.mean(-1,keepdims=True);q=(g+(q-g)*.5);q*=.20/q.mean();Image.fromarray((q.clip(0,1)**(1/2.2)*255).astype(np.uint8)).resize((512,512),Image.LANCZOS).save(out+'/stone_c.png');q=flatten(B['plain'][2][20:220,420:620],1.3);q/=np.linalg.norm(q,axis=-1,keepdims=True);Image.fromarray(((q*.5+.5)*255).clip(0,255).astype(np.uint8)).resize((512,512),Image.LANCZOS).save(out+'/stone_n.png')
