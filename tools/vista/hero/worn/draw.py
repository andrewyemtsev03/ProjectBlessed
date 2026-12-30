# A quick picture of triangles without a graphics card or Blender: sorted from behind, one shade each.   draw([(points, triangles, colours per triangle), ..], yaw, pitch, centre, width, (w,h)) -> PIL picture. yaw 0 looks at his face, 90 at his left side
import numpy as np;from PIL import Image,ImageDraw
def draw(L,yaw=0,pitch=0,mid=(0,.95,0),wide=2.1,size=(700,900),back=(150,150,152)):
    a,b=np.radians(yaw),np.radians(pitch);d=np.array([np.sin(a)*np.cos(b),np.sin(b),np.cos(a)*np.cos(b)]);r=np.array([np.cos(a),0,-np.sin(a)]);u=np.cross(d,r);T,Z,C=[],[],[];s=size[0]/wide;sun=[(np.array([-.4,.7,.6]),.75),(np.array([.8,.3,.3]),.3)]
    for P,I,c in L:
        q=P-np.array(mid);x=np.c_[size[0]/2+(q@r)*s,size[1]/2-(q@u)*s];t=P[I];n=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]);n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-12;n=n*np.where((n@d)<0,-1,1)[:,None];l=.28+sum(np.clip(n@(v/np.linalg.norm(v)),0,1)*k for v,k in sun);T.append(x[I]);Z.append((q@d)[I].mean(1));C.append(np.clip(np.asarray(c)*l[:,None],0,1)*255)
    T,Z,C=map(np.concatenate,(T,Z,C));i=Image.new('RGB',size,back);g=ImageDraw.Draw(i)
    for k in np.argsort(Z):g.polygon([tuple(v) for v in T[k]],fill=tuple(C[k].astype(int)))
    return i
def piece(W,k):
    r=lambda n,t='f4':np.fromfile(f'{W}/{k}_{n}.bin',t);P,U,I,N=r('p').reshape(-1,3),r('uv').reshape(-1,2),r('i','u4').reshape(-1,3).astype(int),r('n').reshape(-1,3);c=np.asarray(Image.open(f'{W}/{k}_color.png').convert('RGB').resize((512,512),Image.BOX)).astype(float)/255;m=U[I].mean(1)%1;return P,I,c[(m[:,1]*511).astype(int),(m[:,0]*511).astype(int)]*1.6,U,N
def sheet(o,I,cols):
    w,h=I[0].size;s=Image.new('RGB',(w*cols,h*-(-len(I)//cols)))
    for k,i in enumerate(I):s.paste(i,(k%cols*w,k//cols*h))
    s.save(o,quality=90)
