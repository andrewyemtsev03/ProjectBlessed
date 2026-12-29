# High piece -> light piece with its own unwrapped pictures: bake.py piece .. ; writes $W/low/<piece>.glb. Colour, direction and shelter (AO) of the high one are laid on the light one, on the processor
import bpy,sys,os,time,math,numpy as np
W=os.environ['W'];os.makedirs(W+'/low',exist_ok=True)
#          triangles, picture, reach of the bake in metres
Q={'hand':(72000,4096,.10),'finger_end':(7000,1024,.05),'column_tall':(26000,2048,.07),'column_stub_a':(15000,2048,.06),'column_stub_b':(12000,2048,.06),'drum_great':(24000,2048,.07),'kerb_a':(7000,1024,.04),'kerb_b':(5000,1024,.04),'kerb_c':(6000,1024,.04),'wall_a':(12000,2048,.05),'wall_b':(8000,1024,.05),'rock_a':(4500,1024,.05),'rock_b':(3000,512,.04),'rock_c':(1500,512,.03),'ribcage':(30000,2048,.018),'tailbones':(12000,1024,.015),'ribs_loose':(4000,512,.015),'skull':(11000,1024,.03)}
TINT={'stone':(.372,.282,.188),'bone':(.52,.435,.315)}
def mesh(n,P,F,C=None):
    me=bpy.data.meshes.new(n);me.vertices.add(len(P));me.vertices.foreach_set('co',P.astype(np.float32).ravel());me.loops.add(F.size);me.loops.foreach_set('vertex_index',F.ravel());me.polygons.add(len(F));me.polygons.foreach_set('loop_start',np.arange(0,F.size,3,dtype=np.int32));me.update();me.polygons.foreach_set('use_smooth',np.ones(len(F),bool))
    if C is not None:k=me.color_attributes.new('Col','FLOAT_COLOR','POINT');k.data.foreach_set('color',np.c_[C,np.ones(len(C))].astype(np.float32).ravel())
    o=bpy.data.objects.new(n,me);bpy.context.scene.collection.objects.link(o);return o
for n in sys.argv[1:]:
    t0=time.time();tri,px,ext=Q[n];d=np.load(f'{W}/high/{n}.npz');stuff=str(d['stuff']);V=d['V'];P=np.c_[V[:,0],-V[:,2],V[:,1]]
    bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;S.render.engine='CYCLES';S.cycles.device='CPU';S.render.threads_mode='FIXED';S.render.threads=int(os.environ.get('THR',6))
    hi=mesh('high',P,d['F'],d['C']);lo=mesh(n,P,d['F']);bpy.context.view_layer.objects.active=lo;lo.select_set(True)
    m=lo.modifiers.new('d','DECIMATE');m.ratio=min(1,tri/len(d['F']));m.use_collapse_triangulate=True;bpy.ops.object.modifier_apply(modifier='d')
    bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.smart_project(angle_limit=math.radians(58),island_margin=3/px,area_weight=.3,rotate_method='AXIS_ALIGNED');bpy.ops.object.mode_set(mode='OBJECT')
    # the stuff of the high one
    M=bpy.data.materials.new('h');M.use_nodes=True;N=M.node_tree.nodes;L=M.node_tree.links;b=N['Principled BSDF'];k=N.new('ShaderNodeVertexColor');k.layer_name='Col';g=N.new('ShaderNodeNewGeometry');e=N.new('ShaderNodeMapping');s=1/2.6 if stuff=='stone' else 1/.9;e.inputs['Scale'].default_value=(s,s,s);L.new(g.outputs['Position'],e.inputs['Vector'])
    def img(f,cs):i=N.new('ShaderNodeTexImage');i.image=bpy.data.images.load(f'{W}/tex/{f}');i.image.colorspace_settings.name=cs;i.projection='BOX';i.projection_blend=.3;L.new(e.outputs[0],i.inputs['Vector']);return i
    def mix(a,c,f=1):q=N.new('ShaderNodeMix');q.data_type='RGBA';q.blend_type='MULTIPLY';q.inputs[0].default_value=f;L.new(a,q.inputs[6]);(L.new(c,q.inputs[7]) if hasattr(c,'node') else setattr(q.inputs[7],'default_value',c));return q.outputs[2]
    c=img('stone_c.png','sRGB');K=1/.45;out=mix(mix(c.outputs[0],(TINT[stuff][0]*K,TINT[stuff][1]*K,TINT[stuff][2]*K,1)),k.outputs[0])
    em=N.new('ShaderNodeEmission');L.new(out,em.inputs[0]);h=img('stone_h.png','Non-Color');u=N.new('ShaderNodeBump');u.inputs['Distance'].default_value=.028 if stuff=='stone' else .004;u.inputs['Strength'].default_value=.9;L.new(h.outputs[0],u.inputs['Height']);L.new(u.outputs[0],b.inputs['Normal']);O=N['Material Output'];hi.data.materials.append(M)
    R=bpy.data.materials.new('sundial_'+stuff);R.use_nodes=True;lo.data.materials.append(R);T=R.node_tree.nodes;I={}
    def target(kind,p,cs):i=bpy.data.images.new(f'{n}_{kind}',p,p,float_buffer=False);i.colorspace_settings.name=cs;x=T.new('ShaderNodeTexImage');x.image=i;T.active=x;I[kind]=x;return i
    bpy.ops.object.select_all(action='DESELECT');hi.select_set(True);lo.select_set(True);bpy.context.view_layer.objects.active=lo
    A=dict(use_selected_to_active=True,cage_extrusion=ext,max_ray_distance=ext*2.2,margin=6)
    target('col',px,'sRGB');S.cycles.samples=1;L.new(em.outputs[0],O.inputs['Surface']);bpy.ops.object.bake(type='EMIT',**A)
    target('nor',px,'Non-Color');L.new(b.outputs[0],O.inputs['Surface']);bpy.ops.object.bake(type='NORMAL',**A)
    a=target('orm',px//2,'Non-Color');S.cycles.samples=24;w=bpy.data.worlds.new('w');S.world=w;w.light_settings.distance=1.2;bpy.ops.object.bake(type='AO',**A)
    q=np.empty(a.size[0]*a.size[1]*4,np.float32);a.pixels.foreach_get(q);q=q.reshape(-1,4);q[:,0]=np.clip(q[:,0],0,1)**.9;q[:,1]=.90;q[:,2]=0;q[:,3]=1;a.pixels.foreach_set(q.ravel());a.update()
    X=R.node_tree.links;pb=T['Principled BSDF'];X.new(I['col'].outputs[0],pb.inputs['Base Color']);nm=T.new('ShaderNodeNormalMap');X.new(I['nor'].outputs[0],nm.inputs['Color']);X.new(nm.outputs[0],pb.inputs['Normal']);sp=T.new('ShaderNodeSeparateColor');X.new(I['orm'].outputs[0],sp.inputs[0]);X.new(sp.outputs[1],pb.inputs['Roughness']);X.new(sp.outputs[2],pb.inputs['Metallic'])
    for i in I.values():i.image.pack()
    bpy.data.objects.remove(hi);bpy.ops.object.select_all(action='DESELECT');lo.select_set(True);bpy.ops.export_scene.gltf(filepath=f'{W}/low/{n}.glb',export_format='GLB',use_selection=True,export_yup=True,export_image_format='AUTO',export_vertex_color='NONE')
    print('BAKED',n,len(lo.data.polygons),'triangles',round(time.time()-t0),'s',flush=True)
