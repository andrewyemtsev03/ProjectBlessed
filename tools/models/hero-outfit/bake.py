# Bodiless hero -> game/hero/outfit.json + textures. Works in the hero skeleton's rest space (metres before SIZE).
import numpy as np,json,base64,sys,cv2,trimesh,os
from scipy.sparse import csr_matrix,diags
from scipy.sparse.linalg import spsolve
import bpy
from build import *
OUT=sys.argv[1] if len(sys.argv)>1 else '../../../game/hero/'
H=json.load(open('../../../game/hero/hero.json'));B={b['n']:(i,np.array(b['w'])) for i,b in enumerate(H['bones'])};J=lambda n:B[n][1];ix=lambda n:B[n][0]
K=1.15
def lean(m,faces,keepalpha=False):
    """weld the texture seams, then collapse edges; every corner keeps its own place in the picture"""
    bpy.ops.wm.read_factory_settings(use_empty=True);me=bpy.data.meshes.new('m');v=m.vertices;me.from_pydata(v.tolist(),[],m.faces.tolist());u=me.uv_layers.new(name='u');uv=m.visual.uv[m.faces.reshape(-1)];u.data.foreach_set('uv',uv.astype(np.float32).ravel())
    o=bpy.data.objects.new('o',me);bpy.context.scene.collection.objects.link(o);bpy.context.view_layer.objects.active=o;w=o.modifiers.new('w','WELD');w.merge_threshold=1e-5
    if faces<len(m.faces): d=o.modifiers.new('d','DECIMATE');d.ratio=faces/len(m.faces)
    e=o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh();e.calc_loop_triangles();n=len(e.loop_triangles);L=np.empty(n*3,int);V=np.empty(n*3,int);e.loop_triangles.foreach_get('loops',L);e.loop_triangles.foreach_get('vertices',V);P_=np.empty(len(e.vertices)*3);e.vertices.foreach_get('co',P_);P_=P_.reshape(-1,3);N=np.empty(len(e.vertices)*3);e.vertices.foreach_get('normal',N);N=N.reshape(-1,3);U=np.empty(len(e.loops)*2);e.uv_layers[0].data.foreach_get('uv',U);U=U.reshape(-1,2)[L]
    q=np.c_[V,np.round(U*65535)].astype(int);_,a,b=np.unique(q,axis=0,return_index=True,return_inverse=True);b=b.reshape(-1)
    return dict(p=P_[V[a]],n=N[V[a]],uv=np.c_[U[a][:,0],1-U[a][:,1]],f=b.reshape(-1,3),id=V[a])
b64=lambda a:base64.b64encode(np.ascontiguousarray(a).tobytes()).decode()
def pack(g,W=None,cl=None):
    n=len(g['p']);p=np.zeros((n,4),np.int16);p[:,:3]=np.round(g['p']/2.2*32767);assert np.abs(g['p']).max()<2.2;nm=np.zeros((n,4),np.int8);nn=g['n']/np.maximum(np.linalg.norm(g['n'],axis=1,keepdims=True),1e-9);nm[:,:3]=np.round(nn*127)
    uv=g['uv'];o=dict(n=n,p=b64(p),nm=b64(nm),uv=b64(np.round(np.clip(uv,0,1)*65535).astype(np.uint16)),i=b64(g['f'].astype(np.uint16)))
    if W is not None:
        a=np.argsort(-W,axis=1)[:,:4];w=np.take_along_axis(W,a,1);w/=w.sum(1,keepdims=True);w=np.round(w*255).astype(int);w[:,0]+=255-w.sum(1);o['j']=b64(a.astype(np.uint8));o['w']=b64(w.astype(np.uint8))
    if cl: o['cu']=b64(cl['u'].astype(np.float32));o['co']=b64(np.round(np.clip(cl['o'],-1,1)*32767).astype(np.int16));o['cn']=b64(np.round(np.clip(cl['n'],-1,1)*127).astype(np.int8))
    print('  verts',n,'tris',len(g['f']));return o
def ramp(y,knots):
    W=np.zeros((len(y),len(B)));ys=[k[0] for k in knots];i=np.clip(np.searchsorted(ys,y)-1,0,len(ys)-2);t=np.clip((y-np.take(ys,i))/(np.take(ys,i+1)-np.take(ys,i)),0,1);b=np.array([ix(k[1]) for k in knots]);r=np.arange(len(y));np.add.at(W,(r,b[i]),1-t);np.add.at(W,(r,b[i+1]),t);return W
SPINE=[(1.18,'Hips'),(1.28,'Spine'),(1.40,'Spine1'),(1.50,'Spine2'),(9,'Spine2')]
# ---------------------------------------------------------------- the coat's sleeves, moved from its own stance to the skeleton's
SH={s:J(n+'Arm') for s,n in ((1,'Left'),(-1,'Right'))};L1=np.linalg.norm(J('LeftForeArm')-J('LeftArm'));L2=np.linalg.norm(J('LeftHand')-J('LeftForeArm'))
CUFF={s:cuff(s)[0]*K for s in (1,-1)};AX={s:nz(CUFF[s]-SH[s]) for s in CUFF};LEN={s:np.linalg.norm(CUFF[s]-SH[s]) for s in CUFF};print('sleeve',LEN,'arm',L1+L2)
def rot(a,b):
    v=np.cross(a,b);c=a@b;S=np.array([[0,-v[2],v[1]],[v[2],0,-v[0]],[-v[1],v[0],0]]);return np.eye(3)+S+S@S/(1+c)
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def armweights(g):
    n=g['id'].max()+1;P0=np.zeros((n,3));P0[g['id']]=g['p'];F=g['id'][g['f']];E=np.unique(np.sort(np.r_[F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]],1),axis=0);used=np.zeros(n,bool);used[g['id']]=1;out={}
    for s in (1,-1):
        t=(P0-SH[s])@AX[s];off=np.linalg.norm(P0-SH[s]-np.outer(t,AX[s]),axis=1);tip=np.argmax(np.where(used&(off<.11),t,-9));cut=.17;keep=used&(t>cut)&(P0[:,0]*s>.12);e=E[keep[E].all(1)];import scipy.sparse.csgraph as cg
        _,lab=cg.connected_components(csr_matrix((np.ones(len(e)),(e[:,0],e[:,1])),(n,n)),False);sl=keep&(lab==lab[tip]);print('  sleeve verts',s,sl.sum(),'reach x',P0[sl][:,0].min().round(2),P0[sl][:,0].max().round(2),'y',P0[sl][:,1].min().round(2))
        one=sl&(t>cut+.02);zero=used&~sl&((t>cut)|(P0[:,0]*s<.15));fix=one|zero|~used
        A=csr_matrix((np.ones(len(E)*2),(np.r_[E[:,0],E[:,1]],np.r_[E[:,1],E[:,0]])),(n,n));Lp=diags(np.asarray(A.sum(1)).ravel()+1e-6)-A;fr=np.where(~fix)[0];x=one.astype(float);x[fr]=spsolve(Lp[fr][:,fr].tocsc(),-Lp[fr][:,np.where(fix)[0]]@x[fix]);out[s]=np.clip(x,0,1)[g['id']]
    return out
def dress(g):
    """weights for cloth above the waist, and its shape in the skeleton's rest stance"""
    p=g['p'].copy();W=ramp(p[:,1],SPINE);aw=armweights(g)
    for s,n in ((1,'Left'),(-1,'Right')):
        a=aw[s];S,E,Wr=J(n+'Arm'),J(n+'ForeArm'),J(n+'Hand');q=g['p']-S;t=q@AX[s];rest=L1+L2-.03
        t2=np.where(t>.22,.22+(t-.22)*(rest-.22)/(LEN[s]-.22),t);q=q+np.outer((t2-t)*np.clip(a*1.5,0,1),AX[s])
        R1,R2=rot(AX[s],nz(E-S)),rot(AX[s],nz(Wr-E));b=ss(L1-.075,L1+.075,t2);up=q@R1.T+S;lo=(q-AX[s]*L1)@R2.T+E;pose=up*(1-b[:,None])+lo*b[:,None]
        N1,N2=g['n']@R1.T,g['n']@R2.T;nn=N1*(1-b[:,None])+N2*b[:,None];p=p*(1-a[:,None])+pose*a[:,None];g['n']=g['n']*(1-a[:,None])+nn*a[:,None]
        W*=1-a[:,None];W[:,ix(n+'Arm')]+=a*(1-b);W[:,ix(n+'ForeArm')]+=a*b
    g['p']=p;return W
# ---------------------------------------------------------------- the skirt: a sheet of C columns wrapped from one edge of the front split round to the other
C,R,A0=27,11,.17;Y0,Y1=1.285,.285;cz=lambda y:np.interp(y,[.28,1.3],[0,.055])
def wrap(sh):
    v=sh.vertices*K;rest=np.zeros((R,C,3))
    m=trimesh.Trimesh(v,sh.faces,process=False)
    for r in range(R):
        y=Y0+(Y1-Y0)*r/(R-1);a=A0+(2*np.pi-2*A0)*np.arange(C)/(C-1);d=np.c_[np.sin(a),0*a,np.cos(a)];o=np.tile([0,max(y,.30),cz(y)],(C,1));loc,ri,_=m.ray.intersects_location(o,d,multiple_hits=False);q=np.full(C,np.nan);q[ri]=np.linalg.norm(loc-o[ri],axis=1);q=np.where(np.isnan(q),np.nanmedian(q),q)
        qq=np.r_[q[:1],q,q[-1:]];q=(qq[:-2]+2*qq[1:-1]+qq[2:])/4;rest[r]=np.c_[np.sin(a)*q,np.full(C,y),cz(y)+np.cos(a)*q]
    return rest
rest=wrap(shell)
def frames(rest):
    T=np.zeros_like(rest);N=np.zeros_like(rest)
    for r in range(R):
        for c in range(C):
            t=nz(rest[r,min(C-1,c+1)]-rest[r,max(0,c-1)]);dn=rest[min(R-1,r+1),c]-rest[max(0,r-1),c];T[r,c]=t;N[r,c]=nz(np.cross(dn,t))
    return T,N
FT,FN=frames(rest)
def hang(p,n,w):
    a=np.mod(np.arctan2(p[:,0],p[:,2]-cz(p[:,1])),2*np.pi);u=np.clip((a-A0)/(2*np.pi-2*A0)*(C-1),0,C-1.001);v=np.clip((Y0-p[:,1])/(Y0-Y1)*(R-1),0,R-1.001);c=u.astype(int);r=v.astype(int);fu,fv=(u-c)[:,None],(v-r)[:,None]
    mix=lambda G:(G[r,c]*(1-fu)+G[r,c+1]*fu)*(1-fv)+(G[r+1,c]*(1-fu)+G[r+1,c+1]*fu)*fv
    T=mix(FT);T/=np.linalg.norm(T,axis=1,keepdims=True);N=mix(FN);N/=np.linalg.norm(N,axis=1,keepdims=True);N-=T*(N*T).sum(1,keepdims=True);N/=np.linalg.norm(N,axis=1,keepdims=True);Bt=np.cross(N,T);d=p-mix(rest);dot=lambda a,b:(a*b).sum(1)
    o=np.c_[dot(d,T),dot(d,Bt),dot(d,N)]/.6;print('  furthest from the sheet',np.abs(o[w>.5]).max()*.6 if (w>.5).any() else 0);return dict(u=np.c_[u,v],o=np.c_[o,w],n=np.c_[dot(n,T),dot(n,Bt),dot(n,N),np.zeros(len(p))])
def sc(m): return trimesh.Trimesh(m.vertices*K,m.faces,visual=m.visual,process=False)
G={}
print('coat');g=lean(sc(shell),17000);w=ss(1.27,1.12,-0) if False else 1-ss(1.13,1.27,g['p'][:,1]);w=w*(np.hypot(g['p'][:,0],0)<.40+.35*(1.05-np.minimum(g['p'][:,1],1.05)));q=g['p'].copy();W=dress(g);sleeve=W[:,ix('LeftArm')]+W[:,ix('LeftForeArm')]+W[:,ix('RightArm')]+W[:,ix('RightForeArm')];w=np.where(sleeve>.02,0,w);G['coat']=pack(g,W,hang(q,g['n'],w))
print('lining');g=lean(sc(lining),3400);w=1-ss(1.13,1.27,g['p'][:,1]);g['uv']=np.c_[g['uv'][:,0],g['uv'][:,1]-g['uv'][:,1].min()]/8;G['lining']=pack(g,ramp(g['p'][:,1],SPINE),hang(g['p'],g['n'],w))
print('belt');bm=sc(belt);g=lean(bm,8000);y=g['p'][:,1];w=1-ss(1.13,1.215,y);waist=ramp(np.full(len(y),1.27),SPINE);G['belt']=pack(g,waist,hang(g['p'],g['n'],w))
print('hat');hb=P['hat'][0][0];g=lean(sc(hb),5000);W=np.zeros((len(g['p']),len(B)));W[:,ix('Head')]=1;hy=np.median(g['p'][:,1]);g['p']-=J('Head');G['hat']=pack(g)
# boots: a shaft on the shin, a foot that can bend at the ankle and the toes
for s,n in ((1,'Left'),(-1,'Right')):
    print('boot');m=sc(P['boot_'+n.lower()][0][0]);g=lean(m,4200);p=g['p'];mx=p[p[:,1]>.35].mean(0);an=J(n+'Foot');kn=J(n+'Leg');p+=np.array([(an[0]+kn[0])/2-mx[0]+.004*s,0,.043-mx[2]]);W=np.zeros((len(p),len(B)));b=ss(.12,.22,p[:,1]);t=ss(.115,.165,p[:,2]-an[2]+.03)*(1-b)
    W[:,ix(n+'Leg')]=b;W[:,ix(n+'Foot')]=(1-b)*(1-t);W[:,ix(n+'ToeBase')]=(1-b)*t;G['boot'+n[0]]=pack(g,W)
# open left glove on the left hand
GS=K*.9;A,cp,o=out[1];m=load('gloveL');hd=nz(J('LeftHandMiddle4')-J('LeftHand'));src=basis((0,-1,0),(1,0,0));A=basis(hd,(.15,0,1))@src.T*(G_S:=.1235*GS);m2=trimesh.Trimesh((m.vertices-cp)@A.T,m.faces,visual=m.visual,process=False)
print('gloveL');g=lean(m2,4600);g['p']+=J('LeftHand')-hd*.008;W=np.zeros((len(g['p']),len(B)));W[:,ix('LeftHand')]=1;G['gloveL']=pack(g,W)
# gripping glove, in the weapon's own frame: grip at the origin, blade down -Y. Turned about the blade until the wrist meets the arm
hand=J('RightHand');tip=J('RightHandMiddle4');fing=nz(tip-hand);bl=nz(np.array([0,.1,1])+fing*.35);flat=nz(np.cross(fing,bl));wide=nz(np.cross(bl,flat));frame=np.stack([wide,-bl,np.cross(wide,-bl)],1)
raw=load('gloveR');cpR=cuffpts(raw.vertices,(.52,.85,0)).mean(0);S_=json.load(open('socket.json'));at=np.array(S_['at']);ax=nz(S_['axis']);sR=(.1862/ .2350)*.235/ (.18622/.09112102567943862)*GS
def grip(mirror):
    M=np.diag([1,1,-1.]) if mirror else np.eye(3);v=(raw.vertices-at)@M.T;a=M@ax;c=M@(cpR-at);Rm=rot(a,np.array([0,-1.,0]));v=v@Rm.T;c=Rm@c
    want=frame.T@(-fing);want[1]=0;now=c.copy();now[1]=0;ang=np.arctan2(want[0],want[2])-np.arctan2(now[0],now[2]);co,si=np.cos(ang),np.sin(ang);Ry=np.array([[co,0,si],[0,1,0],[-si,0,co]]);v=v@Ry.T*sR;c=Ry@c*sR;f=raw.faces[:,::-1] if mirror else raw.faces;print('  cuff from grip',c.round(3),np.linalg.norm(c).round(3));return trimesh.Trimesh(v,f,visual=raw.visual,process=False),c
print('gloveR');gr,cR=grip(True);G['gloveR']=pack(lean(gr,4600));print('fist, left');gl,cL=grip(False);G['fistL']=pack(lean(gl,2600))
json.dump(dict(G=G,cloth=dict(C=C,R=R,rest=rest.reshape(-1).round(4).tolist(),split=float((Y0-1.0)/(Y0-Y1)*(R-1))),grip=float(np.linalg.norm(cR)),hat=hy),open(OUT+'outfit.json','w'))
def tex(m,name,s,lift=1.):
    mt=m.visual.material;c=np.asarray(mt.baseColorTexture.convert('RGBA'));rgb=c[...,:3].copy();cut=c[...,3]<128;f=rgb*lift;l=f.mean(-1,keepdims=True);rgb=(l+(f-l)*(1.18 if lift>1 else 1)).clip(0,255).astype(np.uint8);rgb[cut]=(70,22,9);cv2.imwrite(OUT+name+'_c.webp',cv2.resize(rgb[...,::-1],(s,s),interpolation=cv2.INTER_AREA),[cv2.IMWRITE_WEBP_QUALITY,88])
    if mt.normalTexture is None: n=np.full((64,64,3),(128,128,235),np.uint8)
    else:
        n=np.asarray(mt.normalTexture.convert('RGB').resize((s,s),3)).copy();n[...,2]=np.asarray(mt.metallicRoughnessTexture.convert('RGB').resize((s,s),3))[...,1]
    cv2.imwrite(OUT+name+'_n.webp',n[...,::-1],[cv2.IMWRITE_WEBP_QUALITY,88])
tex(shell,'coat',2048,1.5);tex(lining,'lining',256);tex(belt,'belt',1024,1.15);tex(hb,'hat',1024,1.3);tex(raw,'gloveR',512,1.2);tex(load('gloveL'),'gloveL',512,1.2);tex(load('boot'),'boot',512,1.2)
os.system(f'ls -la {OUT}')
