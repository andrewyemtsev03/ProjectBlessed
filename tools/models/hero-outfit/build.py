import numpy as np,trimesh,json,sys
from parts import *
from trimesh.visual import ColorVisuals
nz=lambda v:np.asarray(v,float)/np.linalg.norm(v)
def basis(h,t):
    h=nz(h);t=np.asarray(t,float);t=nz(t-h*(t@h));return np.stack([h,t,np.cross(h,t)],1)
def xf(m,M,mirror=False):
    v=(m.vertices@M[:3,:3].T)+M[:3,3];N=np.linalg.inv(M[:3,:3]).T;vn=m.vertex_normals@N.T;vn/=np.maximum(np.linalg.norm(vn,axis=1,keepdims=True),1e-9);vn[np.linalg.norm(vn,axis=1)<.5]=[0,1,0]
    f=m.faces if np.linalg.det(M[:3,:3])>0 else m.faces[:,::-1]
    return trimesh.Trimesh(v,f,vertex_normals=vn,visual=m.visual,process=False)
def aff(A,t=(0,0,0)): M=np.eye(4);M[:3,:3]=A;M[:3,3]=t;return M
HC=1.36;S=HC/1.9;COLLAR=1.18*HC      # coat height, scale, collar height
P={}   # name -> (list of meshes about own pivot, pivot, parent)
shell,lining=coat();cy=COLLAR-.95*S;Mc=aff(np.eye(3)*S,(0,cy,0));shell=xf(shell,Mc);lining=xf(lining,Mc);cen=shell.vertices
waistY=cy+.27*S
def section(m,y,tol=.012,lim=.32): v=m.vertices[np.abs(m.vertices[:,1]-y)<tol];return v[np.abs(v[:,0])<lim]
w=section(shell,waistY,lim=.21);wx,wz0,wz1=np.abs(w[:,0]).max(),w[:,2].min(),w[:,2].max();print('waist',wx,wz0,wz1,'y',waistY)
P['coat']=([shell,lining],(0,waistY,0))
# belt: the leather loop fitted to the waist with a finger of air
b=load('belt');c=fcol(b);v=b.vertices;cols=c[:,0]>c[:,1]*1.6
leather=np.unique(b.faces[~cols]);u=v[leather];mid=u[(u[:,2]<-.1)];top=u[:,1].max()
ring=u[u[:,1]>np.percentile(u[:,1],85)];bx0,bx1,bz0,bz1=ring[:,0].min(),ring[:,0].max(),ring[:,2].min(),np.percentile(ring[:,2],97);print('belt ring',bx0,bx1,bz0,bz1,'y',u[:,1].min(),top)
sx=(wx*2+.012)/(bx1-bx0);sz=(wz1-wz0+.016)/(bz1-bz0);sy=(sx+sz)/2;h0=np.median(ring[:,1]);print('belt scale',sx,sy,sz)
belt=xf(b,aff(np.diag([sx,sy,sz]),(-(bx0+bx1)/2*sx,waistY+.03-h0*sy,(wz0+wz1)/2-(bz0+bz1)/2*sz)));P['belt']=([belt],(0,waistY,(wz0+wz1)/2))
# hat
h=hat();sh=.535*HC/1.902;hat_=xf(h,aff(np.eye(3)*sh,(0,COLLAR+.035+.17*sh,-.005)));P['hat']=([hat_],(0,COLLAR+.035+.17*sh,0))
# sleeves
def cuff(side):
    v=shell.vertices;s=v[(v[:,0]*side>.38*S/1)&(v[:,1]>cy-.12*S)&(v[:,1]<cy+.62*S)];s=s[s[:,0]*side>.36*S+ (0)]
    q=s[s[:,0]*side>.44*S];m=q.mean(0);_,_,W=np.linalg.svd(q-m,full_matrices=False)
    t=(q-m)@nz([side*.62,-.78,0]);lo=q[t<np.percentile(t,25)].mean(0);hi=q[t>np.percentile(t,80)].mean(0);d=nz(hi-lo);p=(q-m)@d;e=q[p>p.max()-.05*S].mean(0);return e,d
# gloves. left: h=down, thumb=+X, palm=+Z. right: the grip model is a left hand, so it is mirrored
def cuffpts(v,h,frac=.12): p=v@nz(h);return v[p<p.min()+frac*(p.max()-p.min())]
G=.235
out={}
for side,name,h_,t_ in ((1,'gloveL',(0,-1,0),(1,0,0)),(-1,'gloveR',(.52,.85,0),(-.3,1,.12))):
    m=load(name);h_=nz(h_);cp=cuffpts(m.vertices,h_);ax=m.vertices.mean(0)-cp.mean(0);
    if name=='gloveL':ax=np.array([0,-1,0.])
    ln=(m.vertices@nz(h_)).max()-(m.vertices@nz(h_)).min();rad=np.linalg.norm((cp-cp.mean(0))-((cp-cp.mean(0))@nz(ax))[:,None]*nz(ax),axis=1).max()
    e,d=cuff(side);s=G/ln if side>0 else s*radL/rad
    if side>0:radL=rad
    src=basis(ax,t_);hang=nz(d*[.8,1.05,1]+[0,0,.10]);tgt=basis(hang,(0,0,1) if side>0 else (-.1,-.05,1))
    if side<0: tgt=tgt@np.diag([1,1,-1])     # mirrored
    A=tgt@src.T*s;o=e+d*.030;g=xf(m,aff(A,o-A@cp.mean(0)));out[side]=(A,cp.mean(0),o);P['glove_'+('left' if side>0 else 'right')]=([g],tuple(o));print(name,'scale',s,'len',ln*s,'cuff',e.round(3),d.round(2),'det',np.linalg.det(A)>0)
# boots: toe -X -> +Z
bt=load('boot');sb=.285*HC/1.9025;R=trimesh.transformations.rotation_matrix(np.pi/2,(0,1,0))[:3,:3]
soles=bt.vertices[bt.vertices[:,1]<-.85];xs=soles[:,0];toe=soles[xs<np.percentile(xs,25)][:,2].mean()-soles[xs>np.percentile(xs,75)][:,2].mean();print('toe leans to z',toe)
for side,nm in ((1,'boot_left'),(-1,'boot_right')):
    turn=trimesh.transformations.rotation_matrix(np.radians(9*side),(0,1,0))[:3,:3];mir=np.diag([side*(1 if toe<0 else -1),1,1]);A=turn@mir@R*sb;o=np.array([side*.125,0,.0]);v=bt.vertices@A.T;shaft=v[v[:,1]>v[:,1].max()-.03].mean(0)
    P[nm]=([xf(bt,aff(A,(o[0]-shaft[0],-v[:,1].min(),.035-shaft[2])))],(o[0],v[:,1].max()-v[:,1].min(),.035))
# weapon socket in the right fist (weapon models: grip at the origin, business end along -Y)
A,cp,o=out[-1];gm=load('gloveR').vertices
fist=np.array(json.load(open('socket.json'))['at']);ax=nz(json.load(open('socket.json'))['axis']);roll=json.load(open('socket.json'))['roll']
sp=A@(fist-cp)+o;sd=nz(A@ax);up=nz(np.array([0,1,0])-sd*sd[1]);bas=np.stack([np.cross(-sd,up),-sd,up],1)
bas=bas@trimesh.transformations.rotation_matrix(np.radians(roll),(0,1,0))[:3,:3];print('socket',sp.round(3),sd.round(2))
def weapon(id):
    import base64
    k=.70;H='/home/claude/armoury/game/hero/';f=lambda s,t:np.frombuffer(base64.b64decode(s),t)
    if id in('bloodletter','penitent'):
        if id=='bloodletter':
            d=json.load(open(H+'bloodletter.json'));p=f(d['p'],np.int16).reshape(-1,3)/32767*2.2*k;n=f(d['nm'],np.int8).reshape(-1,3)/127;im=Image.open(H+'bloodletter.webp');nm=None
        else:
            d=json.load(open(H+'hero.json'))['G']['sword'];p=(f(d['p'],np.int16).reshape(-1,4)[:,:3]/32767*2.2-[0,1.67,0])*k;n=f(d['nm'],np.int8).reshape(-1,4)[:,:3]/127;im=Image.open(H+'sword_c.webp')
        uv=f(d['uv'],np.uint16).reshape(-1,2)/65535.;uv=np.c_[uv[:,0],1-uv[:,1]];n=n/np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-6)
        return trimesh.Trimesh(p,f(d['i'],np.uint16).reshape(-1,3),vertex_normals=n,visual=TextureVisuals(uv=uv,material=PBRMaterial(name=id,baseColorTexture=im.convert('RGB'),metallicFactor=.55,roughnessFactor=.42)),process=False)
    d=np.load(f'w_{id}.npz');a=d['a'];rgb=(a[:,:3]**2.2*255).clip(0,255).astype(np.uint8);k=.70
    m=trimesh.Trimesh(d['p']*k,np.arange(len(d['p'])).reshape(-1,3),process=False);m.visual=ColorVisuals(m,vertex_colors=np.c_[rgb,np.full(len(rgb),255,np.uint8)]);return m
if __name__=='__main__':
    sc=trimesh.Scene();root='hero'
    names={'coat':['Coat','CoatLining']}
    for k,(ms,pv) in P.items():
        T=aff(np.eye(3),pv);sc.graph.update(frame_from='world',frame_to=k,matrix=T)
        for i,m in enumerate(ms):
            q=xf(m,aff(np.eye(3),-np.array(pv)));q.visual.material.name=k+('_lining' if i else '');q.visual.material.doubleSided=True if i else (k in('coat','belt'))
            sc.add_geometry(q,node_name=k+('_lining' if i else '_mesh'),geom_name=k+('_lining' if i else ''),parent_node_name=k)
    import copy;pvr=np.array(P['glove_right'][1]);sc.graph.update(frame_from='glove_right',frame_to='weapon_socket',matrix=aff(bas,sp-pvr))
    sc.export('out/hero.glb')
    sc.add_geometry(weapon('shotgun'),node_name='undertow',geom_name='undertow',parent_node_name='weapon_socket');sc.export('out/hero_undertow.glb')
    for id in ('shotgun','railgun','camellia','bloodletter','penitent'):
        w2=trimesh.Scene();w2.add_geometry(weapon(id),node_name=id,geom_name=id);w2.export(f'out/w_{id}.glb')
    np.save('out/socket.npy',aff(bas,sp-pvr));print({k:(sum(len(m.faces) for m in ms),) for k,(ms,_) in P.items()},sc.bounds.round(2).tolist())
