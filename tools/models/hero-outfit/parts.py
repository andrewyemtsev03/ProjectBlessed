import trimesh,numpy as np,cv2
from PIL import Image
from trimesh.visual import TextureVisuals
from trimesh.visual.material import PBRMaterial
def load(n): return list(trimesh.load(f'raw/{n}.glb').geometry.values())[0]
def fcol(g):
    im=np.asarray(g.visual.material.baseColorTexture.convert('RGB')).astype(float);H,W=im.shape[:2];uv=g.visual.uv[g.faces].mean(1)
    return im[((1-uv[:,1])*H).clip(0,H-1).astype(int),(uv[:,0]*W).clip(0,W-1).astype(int)]
def mask(g,F,grow=3):
    H,W=g.visual.material.baseColorTexture.size[::-1];m=np.zeros((H,W),np.uint8);uv=g.visual.uv.copy();uv[:,1]=1-uv[:,1]
    for t in (uv[g.faces[F]]*[W,H]*16).round().astype(np.int32): cv2.fillConvexPoly(m,t,255,cv2.LINE_8,4)
    return cv2.dilate(m,np.ones((grow,grow),np.uint8))>0
def recolour(g,F,target,only=None,gain=1.):
    mt=g.visual.material;im=np.asarray(mt.baseColorTexture.convert('RGB')).astype(np.float32).copy();m=mask(g,F)
    if only is not None: m&=only(im)
    l=im@np.float32([.3,.59,.11]);k=l[m]/max(1,l[m].mean());im[m]=(np.float32(target)*(1+(k[:,None]-1)*gain)).clip(0,255);mt.baseColorTexture=Image.fromarray(im.astype(np.uint8));return m.sum()
orange=lambda im:(im[...,0]>im[...,1]*1.35)&(im[...,0]>45)
ORANGE=(172,58,20)
def keep(g,F):
    h=trimesh.Trimesh(g.vertices,g.faces[F],process=False,vertex_normals=g.vertex_normals);u=np.unique(h.faces);r=np.full(len(g.vertices),-1);r[u]=np.arange(len(u))
    return trimesh.Trimesh(g.vertices[u],r[h.faces],vertex_normals=g.vertex_normals[u],visual=TextureVisuals(uv=g.visual.uv[u],material=g.visual.material),process=False)
# ---------------- coat
def coat():
    g=load('coat');c=fcol(g);C=g.triangles_center;n=g.face_normals
    edge=lambda y:np.interp(y,[-.95,-.6,-.2,.05,.09],[.135,.092,.040,.004,0])
    org=(c[:,0]>c[:,1]*1.5)&(c[:,0]>55);low=C[:,1]<.09;front=C[:,2]>.18
    side=low&front&(np.abs(C[:,0])>edge(C[:,1])+.05)&(C[:,1]>-.925)&(np.abs(C[:,0])<.42)
    print('side slits repainted',recolour(g,side,(30,35,27),orange))
    cap=org&(n[:,1]<-.55)&(C[:,1]<-.86)
    gap=org&low&front&(np.abs(C[:,0])<edge(C[:,1])+np.where(C[:,1]<-.02,.075,.04))&(C[:,1]<.04)
    gap|=(c[:,0]>c[:,1]*1.25)&(c[:,0]>50)&front&(np.abs(C[:,0])<edge(C[:,1])+.11)&(C[:,1]<.085)&(np.abs(n[:,1])<.95)&(C[:,1]>-.93)
    print('cap',cap.sum(),'gap',gap.sum())
    hem=(C[:,1]<=-.86)&~cap&(np.linalg.norm(C[:,[0,2]],axis=1)>0)&(C[:,2]>.15)&(np.abs(C[:,0])>edge(C[:,1])+.02)
    recolour(g,hem,(26,30,24),orange)
    recolour(g,org&~low,ORANGE,orange)
    # sleeves' lining
    recolour(g,org&(np.abs(C[:,0])>.42)&(C[:,1]>-.2),ORANGE,orange)
    # what is left of the panel along the split is cut on the painted line, not on the triangle
    rim=~(cap|gap)&front&low&(np.abs(C[:,0])<edge(C[:,1])+.05)&(C[:,1]<.085);mt=g.visual.material;im=np.asarray(mt.baseColorTexture.convert('RGB')).copy()
    hit=cv2.dilate((mask(g,rim)&(im[...,0]>im[...,1]*1.45)&(im[...,0]>48)).astype(np.uint8),np.ones((3,3),np.uint8));other=mask(g,~(cap|gap|rim),1);hit[other]=0
    mt.baseColorTexture=Image.fromarray(np.dstack([im,255-hit*255]));mt.alphaMode='MASK';mt.alphaCutoff=.5;print('cut texels',hit.sum())
    shell=keep(g,~(cap|gap))
    # ---- lining: cast outward from the coat's axis, a hair inside the cloth
    Y=np.r_[np.linspace(-.935,.05,26),np.linspace(.09,.40,8)];N=120;A=np.arange(N)/N*2*np.pi;zc=lambda y:np.interp(y,[-.95,0,.4],[0,.05,.07])
    o=np.array([[0,y,zc(y)] for y in Y for a in A]);d=np.array([[np.sin(a),0,np.cos(a)] for y in Y for a in A])
    loc,ri,_=shell.ray.intersects_location(o,d,multiple_hits=True);R=np.full(len(o),np.nan)
    for p,i in zip(loc,ri):
        r=np.linalg.norm(p-o[i])
        if not r>=R[i]: R[i]=r
    R=R.reshape(len(Y),N);X=R*np.sin(A);ZZ=R*np.cos(A)
    hole=np.zeros_like(R,bool)
    for k,y in enumerate(Y):
        hole[k]=(np.cos(A)>0)&(np.abs(np.tan(A)*np.nanmedian(R[k]))<edge(y)+np.interp(y,[-.06,0],[.085,.045]))&(y<.03)
    med=np.nanmedian(R,1,keepdims=True);R=np.where(np.isnan(R)|(R<.6*med),med,R)
    import scipy.ndimage as nd
    R=np.minimum(R,nd.median_filter(np.pad(R,((0,0),(4,4)),'wrap'),(3,5),mode='nearest')[:,4:-4])-.012
    # behind the front strips follow the cloth beside them, and carry the last rows straight down to the hem
    for k,y in enumerate(Y):
        if y>.02: continue
        x=np.sin(A)*R[k];f=(np.cos(A)>0)&(np.abs(x)<edge(y)+.16);j=np.where(f)[0];o1=[(j2,R[k,j2%N]) for j2 in range(-N//2,N//2) if not f[j2%N] and abs(j2)<N//5];o1=np.array(o1);js=np.where(j>N//2,j-N,j)
        if len(o1)>6:
            co=np.polyfit(o1[:,0],o1[:,1],2);R[k,j]=np.minimum(R[k,j],np.polyval(co,js)-.004)
    for k,y in enumerate(Y): hole[k]=(np.cos(A)>0)&(np.abs(R[k]*np.sin(A))<edge(y)+np.interp(y,[-.09,-.02,.05],[.10,.085,.05]))&(y<.07)
    b=np.searchsorted(Y,-.86);t2=np.searchsorted(Y,-.62);sl=(R[t2]-R[b])/(Y[t2]-Y[b])
    for k in range(b): R[k]=R[b]+sl*(Y[k]-Y[b])
    V=[];U=[];Fc=[]
    for k,y in enumerate(Y):
        for j in range(N+1):
            a=A[j%N];V.append([R[k,j%N]*np.sin(a),y,zc(y)+R[k,j%N]*np.cos(a)]);U.append([j/N*6,(y+.95)*2.2])
    W=N+1
    for k in range(len(Y)-1):
        for j in range(N):
            if hole[k,j]|hole[k,(j+1)%N]|(hole[k+1,j]&(Y[k]<.0)): continue
            a,b,c_,d_=k*W+j,k*W+j+1,(k+1)*W+j,(k+1)*W+j+1;Fc+=[[a,c_,b],[b,c_,d_]]
    t=len(V);V.append([0,Y[-1],zc(Y[-1])]);U.append([.5,.5]);k=len(Y)-1;Fc+=[[k*W+j,t,k*W+j+1] for j in range(N)]
    src=Image.open('img/coat-front.png').convert('RGB');S=src.size[0]/640;ref=src.crop([int(v*S) for v in (302,525,340,612)]);px=np.asarray(ref).astype(np.float32);print('ref orange',px.reshape(-1,3).mean(0))
    px=px-cv2.GaussianBlur(px,(0,0),12)+np.float32(ORANGE);q=px[:88,:80].clip(0,255).astype(np.uint8);q=np.concatenate([q,q[:,::-1]],1);q=np.concatenate([q,q[::-1]],0);tex=Image.fromarray(cv2.resize(q,(256,256),interpolation=cv2.INTER_CUBIC))
    L=trimesh.Trimesh(np.array(V),np.array(Fc),process=False);
    if (L.face_normals*(L.triangles_center*[1,0,1])).sum(1)[:len(Fc)//2].mean()>0:L.invert()
    L.visual=TextureVisuals(uv=np.array(U),material=PBRMaterial(name='lining',baseColorTexture=tex,metallicFactor=0.,roughnessFactor=.92,doubleSided=True))
    return shell,L
def hat():
    g=load('hat');n=g.face_normals;C=g.triangles_center;c=fcol(g);r=np.hypot(C[:,0],C[:,2]);F=(n[:,1]<-.35)&(C[:,1]<-.03)&(c[:,0]>c[:,2]*1.25)
    print('hat under',F.sum(),recolour(g,F,ORANGE,lambda im:(im[...,0]>im[...,2]*1.3)&(im[...,0]>40),.8));return g
if __name__=='__main__':
    s,l=coat();sc=trimesh.Scene();sc.add_geometry(s);sc.add_geometry(l);sc.export('out/coat.glb');hat().export('out/hat.glb');print(len(s.faces),len(l.faces))
