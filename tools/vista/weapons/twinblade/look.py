# One picture of the finished weapon: whole from the front, from the edge, turned, and one blade close.   python look.py twinblade.glb out.jpg [height of the close one]
import bpy,sys,os,math,mathutils,numpy as np;from PIL import Image
f,out=map(os.path.abspath,sys.argv[1:3]);AT=float(sys.argv[3]) if len(sys.argv)>3 else .86;bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=f);S=bpy.context.scene;V=mathutils.Vector
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.055,.06,.07,1);w.node_tree.nodes['Background'].inputs[1].default_value=1
for p,e,s in(((-2,-2.5,2.2),90,1.2),((2.5,-1,.5),45,1.5),((1,2.5,1.5),90,1)):
 l=bpy.data.lights.new('a','AREA');l.energy=e;l.size=s;o=bpy.data.objects.new('a',l);S.collection.objects.link(o);o.location=p;o.rotation_euler=(V((0,0,0))-V(p)).to_track_quat('-Z','Y').to_euler()
cam=bpy.data.cameras.new('c');C=bpy.data.objects.new('c',cam);S.collection.objects.link(C);S.camera=C;cam.type='ORTHO';S.render.engine='CYCLES';S.cycles.samples=40;S.cycles.use_denoising=True;q=bpy.context.preferences.addons['cycles'].preferences;q.compute_device_type='OPTIX';q.get_devices()
for d in q.devices:d.use=True
S.cycles.device='GPU';S.view_settings.view_transform='AgX';S.view_settings.look='AgX - Medium High Contrast'
def shot(az,el,at,h,W,H):
 a,b=math.radians(az),math.radians(el);d=V((math.sin(a)*math.cos(b),-math.cos(a)*math.cos(b),math.sin(b)));C.location=V(at)+d*4;C.rotation_euler=(-d).to_track_quat('-Z','Y').to_euler();cam.ortho_scale=h*max(1,W/H);S.render.resolution_x=W;S.render.resolution_y=H;S.render.filepath=out+'.t.png';bpy.ops.render.render(write_still=True);return Image.open(out+'.t.png').convert('RGB')
A=[shot(0,0,(0,0,0),2.4,420,1200),shot(90,0,(0,0,0),2.4,240,1200),shot(38,25,(0,0,0),2.4,440,1200),shot(12,8,(0,0,AT),.72,1000,1200)];o=Image.new('RGB',(sum(a.size[0] for a in A),1200));x=0
for a in A:o.paste(a,(x,0));x+=a.size[0]
o.save(out,quality=92);os.remove(out+'.t.png')
