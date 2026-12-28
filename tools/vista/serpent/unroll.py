# A straight piece of her body as Tripo sculpted it, as one flat sheet (peel.py): colour, roughness, shade, the way the surface leans, and how far it stands off.
#   python unroll.py c.glb outfolder thickness(metres) [size=4096] [cut=.03]      (python with bpy, no window)
# Writes base normal rm ao .png, high.npy (metres from her middle), sheet.json {long, thick}. Tripo's z runs along her, scales point toward +z, y is up.
import bpy,sys,os,json
import numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from peel import peel
f,out=map(os.path.abspath,sys.argv[1:3]);thick=float(sys.argv[3]);N=int(sys.argv[4]) if len(sys.argv)>4 else 4096;cut=float(sys.argv[5]) if len(sys.argv)>5 else .03;os.makedirs(out,exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;bpy.ops.import_scene.gltf(filepath=f);H=[o for o in S.objects if o.type=='MESH'][0]
a=np.empty(len(H.data.vertices)*3,'f4');H.data.vertices.foreach_get('co',a);M=np.array(H.matrix_world);a=a.reshape(-1,3)@M[:3,:3].T+M[:3,3];P=np.stack([a[:,0],a[:,2],-a[:,1]],1)# glTF again: x right, y up, z along
z0,z1=P[:,2].min()+cut,P[:,2].max()-cut;n=64;zs=np.linspace(z0,z1,n);C=np.zeros((n,2));R=np.zeros(n)
for i,z in enumerate(zs):
 q=P[np.abs(P[:,2]-z)<.012][:,:2];lo,hi=np.percentile(q,1,0),np.percentile(q,99,0);C[i]=(lo+hi)/2;R[i]=np.median(np.linalg.norm(q-C[i],axis=1))
fit=[np.polyfit(zs,C[:,k],3) for k in(0,1)];rm=float(np.median(R));k=thick/2/rm;print('middle radius',round(rm,4),'scale',round(k,3),'long',round((z1-z0)*k,3),'m, wanders',C.std(0).round(4),'thick',(R*k).round(2)[::8],flush=True)
peel(H,lambda z:(np.polyval(fit[0],z),np.polyval(fit[1],z)),z0,z1,rm,k,out,(N,N));json.dump({'long':(z1-z0)*k,'thick':thick},open(os.path.join(out,'sheet.json'),'w'))
