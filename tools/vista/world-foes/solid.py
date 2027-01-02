# SCULPTING IN NUMBERS, for the soft-skinned ones (suncat/1_sculpt.py): muscles, bones and skin are laid as rounded solids in the pixels of a painted side view, melt into one another, and the skin is drawn round all of it.
#   F=Field(box,step)        box: ((X0,X1),(Y0,Y1),(0,W1)) in pixels of the side view: X along it, Y DOWN, w sideways from its middle plane. One half only; mesh() mirrors it
#   F.tube(points,k)         points: rows (X,Y,w,R,W): middle line; R half as thick in the picture, W half as thick sideways      F.egg(X,Y,w,rx,ry,rw,turn,k,yaw)     turn, yaw in degrees
#   F.cut_(field values,k)   what is taken away.    The values are about the depth under the skin, in pixels
import numpy as np;from scipy import ndimage as nd
class Field:
 def __init__(s,box,step):
  s.box,s.h=box,step;s.ax=[np.arange(a,b+step*.5,step,dtype='f4') for a,b in box];s.f=np.full([len(a) for a in s.ax],-60,'f4')
 def part(s,lo,hi):return tuple(slice(max(0,int((l-a[0])/s.h)),max(0,min(len(a),int((h-a[0])/s.h)+2))) for l,h,a in zip(lo,hi,s.ax))
 def put(s,I,g,k):q=s.f[I];m=np.maximum(q,g);d=np.maximum(k-np.abs(q-g),0)/k;s.f[I]=m+d*d*d*k/6
 def take(s,I,g,k):q=s.f[I];g=-g;m=np.minimum(q,g);d=np.maximum(k-np.abs(q-g),0)/k;s.f[I]=m-d*d*d*k/6
 def tube_(s,P,pad=40,fine=5,e=2.,upright=False):# upright: measured straight up and down at every X (a trunk), not square to the line
  P=np.array(P,float);L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P[:,:2],axis=0),axis=1))];from_=np.linspace(0,L[-1],max(3,int(L[-1]/fine)));from scipy.interpolate import PchipInterpolator as C;Q=np.stack([C(L,P[:,i])(from_) for i in range(5)],1);b=Q[:,3].max()+pad;c=Q[:,4].max()+pad
  I=s.part((Q[:,0].min()-b,Q[:,1].min()-b,Q[:,2].min()-c),(Q[:,0].max()+b,Q[:,1].max()+b,Q[:,2].max()+c));x,y,w=s.ax[0][I[0]],s.ax[1][I[1]],s.ax[2][I[2]];X,Y=np.meshgrid(x,y,indexing='ij');D=np.full(X.shape,1e9);T=np.zeros(X.shape)
  if upright:T=np.interp(x,Q[:,0],np.arange(len(Q)))[:,None]*np.ones((1,len(y)));o=np.maximum(0,np.maximum(Q[0,0]-X,X-Q[-1,0]));D=np.hypot(np.abs(Y-np.interp(X,Q[:,0],Q[:,1])),o)
  for i in range(0 if upright else len(Q)-1):
   a,d=Q[i,:2],Q[i+1,:2]-Q[i,:2];t=np.clip(((X-a[0])*d[0]+(Y-a[1])*d[1])/(d@d+1e-9),0,1);q=np.hypot(X-a[0]-t*d[0],Y-a[1]-t*d[1]);m=q<D;D[m]=q[m];T[m]=i+t[m]
  i=np.arange(len(Q));wc,R,W=[np.interp(T,i,Q[:,j])[...,None] for j in(2,3,4)];u=D[...,None]/R;v=np.abs(w[None,None]-wc)/W;q=(u**e+v**e)**(1/e)+1e-6;g=np.hypot(u**(e-1)*q**(1-e)/R,v**(e-1)*q**(1-e)/W)+1e-6;return I,np.clip((1-q)/g,-60,60).astype('f4')
 def tube(s,P,k=8,**o):I,g=s.tube_(P,**o);s.put(I,g,k)
 def egg_(s,X,Y,w,rx,ry,rw,turn=0,yaw=0):
  r=max(rx,ry,rw)+30;I=s.part((X-r,Y-r,w-r),(X+r,Y+r,w+r));x,y,z=np.meshgrid(*(a[i]-c for a,i,c in zip(s.ax,I,(X,Y,w))),indexing='ij',sparse=True);t=np.radians(turn);c,n=np.cos(t),np.sin(t);b=np.radians(yaw);x1,z1=x*np.cos(b)+z*np.sin(b),z*np.cos(b)-x*np.sin(b);a=(x1*c+y*n)/rx;b_=(y*c-x1*n)/ry;d=z1/rw;q=np.sqrt(a*a+b_*b_+d*d)+1e-6;g=np.sqrt((a/rx)**2+(b_/ry)**2+(d/rw)**2)/q+1e-6;return I,np.clip((1-q)/g,-60,60).astype('f4')
 def egg(s,*a,k=8,**o):I,g=s.egg_(*a,**o);s.put(I,g,k)
 def dent(s,*a,k=6,**o):I,g=s.egg_(*a,**o);s.take(I,g,k)
 def at(s,p):# the value at points (X,Y,w), either side
  return nd.map_coordinates(s.f,[(q-a[0])/s.h for q,a in zip((p[:,0],p[:,1],np.abs(p[:,2])),s.ax)],order=1,mode='nearest')
 def shade(s,p,n,D=(4,9,20,44)):# how much of the sky a point of the skin sees
  o=0
  for d in D:o=o+np.clip(1+s.at(p+n*d)/d,0,1)*.5
  return np.clip(1-o*.62,.25,1)
 def mesh(s,half=False):# the skin: corners in pixels (X,Y,w), both halves, welded in the middle plane
  from skimage.measure import marching_cubes as mc;v,t,_,_=mc(s.f,0.,spacing=(s.h,)*3);v=v+[a[0] for a in s.ax];n=len(v);mid=v[:,2]<1e-4;v[mid,2]=0
  if half:return v,t
  k=np.where(mid,np.arange(n),n+np.cumsum(~mid)-1);o=v[~mid]*[1,1,-1];return np.r_[v,o],np.r_[t,k[t][:,::-1]]
def normals(p,t):a,b,c=p[t[:,0]],p[t[:,1]],p[t[:,2]];q=np.cross(b-a,c-a);n=np.stack([sum(np.bincount(t[:,k],q[:,j],len(p)) for k in range(3)) for j in range(3)],1);return n/(np.linalg.norm(n,axis=1,keepdims=True)+1e-20)
def view(f,p,i,col=None,eyes=((70,18),(0,10),(180,15)),size=(900,620),at=None,dist=None,th=6):# pictures of a mesh without a window, on the processor. eyes: (round it in degrees, 90 is its left side; up)
 import bpy,math;from mathutils import Vector;bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;q=np.stack([p[:,0],-p[:,2],p[:,1]],1);m=bpy.data.meshes.new('m');m.from_pydata(q.tolist(),[],i.tolist());m.polygons.foreach_set('use_smooth',np.ones(len(i),bool));o=bpy.data.objects.new('m',m);S.collection.objects.link(o);M=bpy.data.materials.new('c');M.use_nodes=True;b=next(n for n in M.node_tree.nodes if n.type=='BSDF_PRINCIPLED');b.inputs['Roughness'].default_value=.75;b.inputs['Base Color'].default_value=(.42,.27,.15,1)
 if col is not None:
  a=m.color_attributes.new('c','FLOAT_COLOR','POINT');a.data.foreach_set('color',np.c_[np.clip(col,0,1)**2.2,np.ones(len(col))].astype('f4').ravel());n=M.node_tree.nodes.new('ShaderNodeVertexColor');n.layer_name='c';M.node_tree.links.new(n.outputs[0],b.inputs['Base Color'])
 m.materials.append(M);l=bpy.data.lights.new('s','SUN');l.energy=3.6;l.angle=.03;lo=bpy.data.objects.new('s',l);lo.rotation_euler=(.75,.25,.7);S.collection.objects.link(lo);w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.45,.55,.7,1);w.node_tree.nodes['Background'].inputs[1].default_value=.55
 S.render.engine='CYCLES';S.cycles.device='CPU';S.cycles.samples=10;S.cycles.use_denoising=False;S.cycles.max_bounces=2;S.render.threads_mode='FIXED';S.render.threads=th;S.render.resolution_x,S.render.resolution_y=size;S.view_settings.view_transform='Standard';c=bpy.data.cameras.new('c');c.lens=70;co=bpy.data.objects.new('c',c);S.collection.objects.link(co);S.camera=co;A=Vector(at or q.mean(0)) if at is None else Vector((at[0],-at[2],at[1]));D=dist or 2.6*np.ptp(q,0).max();out=[]
 for k,(a,u) in enumerate(eyes):
  a,u=math.radians(a),math.radians(u);d=Vector((math.sin(a)*math.cos(u),-math.cos(a)*math.cos(u),math.sin(u)));co.location=A+d*D;co.rotation_euler=(-d).to_track_quat('-Z','Y').to_euler();S.render.filepath=f'{f}_{k}.png';bpy.ops.render.render(write_still=True);out.append(S.render.filepath)
 from PIL import Image;I=[Image.open(x).convert('RGB') for x in out];n=len(I);c=2 if n>1 else 1;s=Image.new('RGB',(size[0]*c,size[1]*((n+c-1)//c)))
 for k,x in enumerate(I):s.paste(x,(k%c*size[0],k//c*size[1]))
 s.save(f+'.jpg',quality=88)
