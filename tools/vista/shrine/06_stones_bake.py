# Blender: light versions of the sculpted stones, one shared 4K atlas baked from the dense ones
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import *;import pickle
fresh();J=pickle.load(open(f'{W}/tex/stones.pkl','rb'));RES=int(args()[0]) if args() else 4096
TRI=dict(step=600,step_shrine=720,flag=330,block=220)
rng=np.random.default_rng(3);hi,lo=[],[]
def mk(name,v,f):
    m=bpy.data.meshes.new(name);m.vertices.add(len(v));m.vertices.foreach_set('co',v.ravel());m.loops.add(f.size);m.loops.foreach_set('vertex_index',f.ravel());m.polygons.add(len(f));m.polygons.foreach_set('loop_start',np.arange(0,f.size,3));m.update(calc_edges=True);m.validate();return m
for i,j in enumerate(J):
    v=j['v'].copy();v[:,1]*=-1;f=j['f'];a,b,c=v[f[:,0]],v[f[:,1]],v[f[:,2]]
    if np.einsum('ij,ij->i',a,np.cross(b,c)).sum()<0:f=f[:,::-1]
    m=mk('h',v,f);off=np.array([(i%14)*2.2,(i//14)*1.7,0.])
    at=m.attributes.new('p','FLOAT_VECTOR','POINT');at.data.foreach_set('vector',(v+rng.uniform(0,9,3)).astype(np.float32).ravel())
    t=m.attributes.new('tint','FLOAT_VECTOR','POINT');t.data.foreach_set('vector',np.tile(np.array([rng.uniform(0,1),rng.uniform(0,1),0],np.float32),(len(v),1)).ravel())
    m.shade_smooth();o=bpy.data.objects.new('H',m);bpy.context.collection.objects.link(o);o.location=off;hi.append(o)
    q=bpy.data.objects.new(f's{i:03d}',m.copy());bpy.context.collection.objects.link(q);q.location=off
    d=q.modifiers.new('d','DECIMATE');area=1;d.ratio=min(1,TRI[j['kind']]*(.55+.45*min(2,np.ptp(v[:,0])*np.ptp(v[:,1])/.7))/len(f));lo.append(q)
dg=bpy.context.evaluated_depsgraph_get()
import bmesh
for q,j in zip(lo,J):
    m=bpy.data.meshes.new_from_object(q.evaluated_get(dg));q.modifiers.clear();q.data=m;m.name=q.name
    bm=bmesh.new();bm.from_mesh(m);th=j['th'];solid=j['kind'].startswith('step')
    if not solid:bmesh.ops.bisect_plane(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:],plane_co=(0,0,-th+.012),plane_no=(0,0,1),clear_inner=True)
    bmesh.ops.triangulate(bm,faces=bm.faces[:]);bm.normal_update();kill=[f for f in bm.faces if j['kind']=='block' and f.normal.y>.72 and f.calc_center_median().z<-.12];bmesh.ops.delete(bm,geom=kill,context='FACES');bm.to_mesh(m);bm.free()
    for a in('p','tint'):
        if a in m.attributes:m.attributes.remove(m.attributes[a])
    k=m.attributes.new('sid','INT','FACE');k.data.foreach_set('value',np.full(len(m.polygons),int(q.name[1:]),np.int32));m.shade_smooth()
def join(L,name):
    bpy.ops.object.select_all(action='DESELECT')
    for o in L:o.select_set(True)
    bpy.context.view_layer.objects.active=L[0];bpy.ops.object.join();L[0].name=name;bpy.ops.object.transform_apply();return L[0]
H=join(hi,'HIGH');Lw=join(lo,'LOW');print('low tris',len(Lw.data.polygons),'high',len(H.data.polygons))
# box unwrap: every stone becomes one top and up to four side islands, packed on shelves
me=Lw.data;nf=len(me.polygons);sid=np.empty(nf,np.int32);me.attributes['sid'].data.foreach_get('value',sid);nn=np.empty(nf*3);me.polygons.foreach_get('normal',nn);nn=nn.reshape(-1,3)
co=np.empty(len(me.vertices)*3);me.vertices.foreach_get('co',co);co=co.reshape(-1,3);lv=np.empty(nf*3,np.int32);me.loops.foreach_get('vertex_index',lv);lp=co[lv].reshape(-1,3,3)
sc=np.stack([nn[:,2]*1.35,-nn[:,1],nn[:,1],nn[:,0],-nn[:,0],-nn[:,2]-.3],1);cl=sc.argmax(1)
ax={0:(0,1),1:(0,2),2:(0,2),3:(1,2),4:(1,2),5:(0,1)};uv=np.zeros((nf,3,2));R=[]
kd=np.array([j['kind'] for j in J])[sid]
for k,(i,j) in ax.items():q=cl==k;uv[q]=lp[q][:,:,[i,j]]*np.array([-1 if k in(2,4,5) else 1,1])
key=sid*8+cl
small=np.ones(nf);small[(kd=='block')&(cl!=1)]=.35;small[(kd=='flag')&(cl!=0)]=.5;small[(kd!='flag')&(cl==2)]=.25;small[cl==5]=.25;uv*=small[:,None,None]      # faces nobody sees get fewer pixels
for k in np.unique(key):
    q=key==k;u=uv[q];mn=u.min((0,1));wh=u.max((0,1))-mn;uv[q]=u-mn;turn=wh[1]>wh[0]
    if turn:uv[q]=np.stack([wh[1]-uv[q][...,1],uv[q][...,0]],-1);wh=wh[::-1]
    R.append((k,wh[0],wh[1]))
R.sort(key=lambda r:-r[2]);mg=7/RES
def pack(sc):
    x=y=mg;hh=0;P={}
    for k,w,h in R:
        w,h=w*sc+mg,h*sc+mg
        if x+w>1:x=mg;y+=hh;hh=0
        if y+h>1 or w>1:return None
        P[k]=(x,y);x+=w;hh=max(hh,h)
    return P
lo_,hi_=.01,1
for _ in range(30):
    c=(lo_+hi_)/2
    if pack(c):lo_=c
    else:hi_=c
P=pack(lo_);print('islands',len(R),'pixels per metre',lo_*RES)
for k,(x,y) in P.items():q=key==k;uv[q]=uv[q]*lo_+np.array([x,y])
for l in list(me.uv_layers):me.uv_layers.remove(l)
me.uv_layers.new(name='UVMap').data.foreach_set('uv',uv.astype(np.float32).ravel())
# dense material
m=bpy.data.materials.new('dense');m.use_nodes=True;t=m.node_tree;N,L=t.nodes,t.links;N.clear()
def n(k,**p):
    x=N.new(k)
    for a,b in p.items():setattr(x,a,b)
    return x
P=n('ShaderNodeAttribute',attribute_name='p');T=n('ShaderNodeAttribute',attribute_name='tint');ts=n('ShaderNodeSeparateXYZ');L.new(T.outputs['Vector'],ts.inputs[0])
def tex(f,size,data=False):
    mp=n('ShaderNodeMapping');mp.inputs['Scale'].default_value=(1/size,)*3;L.new(P.outputs['Vector'],mp.inputs[0]);x=n('ShaderNodeTexImage',projection='BOX',projection_blend=.25);x.image=img(f,data);L.new(mp.outputs[0],x.inputs[0]);return x.outputs[0]
def mixc(f,a,b,mode='MIX'):
    x=n('ShaderNodeMix',data_type='RGBA',blend_type=mode)
    for s,v in((0,f),(6,a),(7,b)):
        if isinstance(v,(int,float)):x.inputs[s].default_value=v if s==0 else (v,v,v,1)
        elif isinstance(v,tuple):x.inputs[s].default_value=v
        else:L.new(v,x.inputs[s])
    return x.outputs[2]
def ma(op,a,b=0,c=0,clamp=False):
    x=n('ShaderNodeMath',operation=op,use_clamp=clamp)
    for s,v in enumerate((a,b,c)):
        if isinstance(v,(int,float)):x.inputs[s].default_value=v
        else:L.new(v,x.inputs[s])
    return x.outputs[0]
nz=n('ShaderNodeTexNoise');nz.inputs['Scale'].default_value=2.3;nz.inputs['Detail'].default_value=6;L.new(P.outputs['Vector'],nz.inputs['Vector'])
f=ma('MULTIPLY_ADD',ma('SUBTRACT',nz.outputs[0],.5),3.0,ma('MULTIPLY_ADD',ts.outputs[0],.6,-.05),True)
ca,cb=tex(f'{W}/tex/stone_a_col.png',1.8),tex(f'{W}/tex/stone_b_col.png',1.3);col=mixc(f,ca,cb)
br_=ma('MULTIPLY_ADD',ts.outputs[1],.55,.74);g=n('ShaderNodeCombineColor');[L.new(br_,g.inputs[k]) for k in range(3)];col=mixc(1.0,col,g.outputs[0],'MULTIPLY')
geo=n('ShaderNodeNewGeometry');pt=ma('MULTIPLY_ADD',geo.outputs['Pointiness'],7.0,-3.5);up=ma('MULTIPLY',ma('MAXIMUM',pt,0.0),1.3,0,True);dn=ma('MULTIPLY',ma('MULTIPLY',ma('MINIMUM',pt,0.0),-1.0),1.6,0,True)
col=mixc(ma('MULTIPLY',up,.55),col,(.23,.225,.21,1));col=mixc(ma('MULTIPLY',dn,.75),col,(.028,.025,.021,1))
oz=n('ShaderNodeSeparateXYZ');L.new(geo.outputs['Position'],oz.inputs[0]);dirt=ma('MULTIPLY_ADD',oz.outputs[2],-5.0,ma('MULTIPLY_ADD',nz.outputs[0],1.6,-1.1),True)
col=mixc(ma('MULTIPLY',dirt,.7),col,(.05,.042,.032,1))
bs=n('ShaderNodeBsdfPrincipled');L.new(col,bs.inputs['Base Color'])
ra,rb=tex(f'{W}/dl/rock_boulder_dry/arm.jpg',1.8,True),tex(f'{W}/dl/seaside_rock/arm.jpg',1.3,True);sr=n('ShaderNodeSeparateColor');L.new(mixc(f,ra,rb),sr.inputs[0]);L.new(ma('MULTIPLY_ADD',sr.outputs[1],.7,.22,True),bs.inputs['Roughness'])
ha,hb=tex(f'{W}/tex/stone_a_h.png',1.8,True),tex(f'{W}/tex/stone_b_h.png',1.3,True);bp=n('ShaderNodeBump');bp.inputs['Strength'].default_value=1;bp.inputs['Distance'].default_value=.013;L.new(mixc(f,ha,hb),bp.inputs['Height']);L.new(bp.outputs[0],bs.inputs['Normal'])
em=n('ShaderNodeEmission');L.new(col,em.inputs[0]);out=n('ShaderNodeOutputMaterial');H.data.materials.clear();H.data.materials.append(m)
tm=bpy.data.materials.new('t');tm.use_nodes=True;ti=tm.node_tree.nodes.new('ShaderNodeTexImage');tm.node_tree.nodes.active=ti;Lw.data.materials.clear();Lw.data.materials.append(tm)
S=bpy.context.scene;b=S.render.bake;b.use_selected_to_active=True;b.cage_extrusion=.07;b.max_ray_distance=.18;b.margin=10
w=bpy.data.worlds.new('w');S.world=w
bpy.ops.object.select_all(action='DESELECT');H.select_set(True);Lw.select_set(True);bpy.context.view_layer.objects.active=Lw
for k,typ,spp,sh,data in(('col','EMIT',8,em,False),('nor','NORMAL',8,bs,True),('rough','ROUGHNESS',4,bs,True),('ao','AO',64,bs,True)):
    for l in list(out.inputs[0].links):L.remove(l)
    L.new(sh.outputs[0],out.inputs[0]);r=RES if k in('col','nor') else RES//2
    i=bpy.data.images.new(k,r,r,is_data=data);ti.image=i;S.cycles.samples=spp;bpy.ops.object.bake(type=typ);i.filepath_raw=f'{W}/tex/stones_{k}.png';i.file_format='PNG';i.save()
# back to their places
me=Lw.data;sid=np.empty(len(me.polygons),np.int32);me.attributes['sid'].data.foreach_get('value',sid)
vs=np.empty(len(me.vertices),np.int32);lv=np.empty(len(me.loops),np.int32);me.loops.foreach_get('vertex_index',lv);ls=np.empty(len(me.polygons),np.int32);me.polygons.foreach_get('loop_start',ls)
for k in range(3):vs[lv[ls+k]]=sid
co=np.empty(len(me.vertices)*3,np.float32);me.vertices.foreach_get('co',co);co=co.reshape(-1,3)
for i,j in enumerate(J):
    s=vs==i;q=co[s]-np.array([(i%14)*2.2,(i//14)*1.7,0]);e=j['ex'];X=Vector((e[0],-e[1],0));Y=Vector((e[1],e[0],0))
    M=np.array([X,Y,(0,0,1)]).T@np.array(Matrix.Rotation(math.radians(j['tilt'][0]),3,'Y')@Matrix.Rotation(math.radians(j['tilt'][1]),3,'X'));co[s]=(M@q.T).T+np.array(B(j['origin'][0],j['y'],j['origin'][1]))
me.vertices.foreach_set('co',co.ravel());me.update()
kinds=dict(stairs_path=['step'],stairs_shrine=['step_shrine'],flagstones=['flag'],masonry=['block'])
ks=np.array([j['kind'] for j in J])[sid]
for nme,kk in kinds.items():
    o=Lw.copy();o.data=me.copy();o.name=o.data.name=nme;bpy.context.collection.objects.link(o);bm=bmesh.new();bm.from_mesh(o.data);bm.faces.ensure_lookup_table();bmesh.ops.delete(bm,geom=[bm.faces[i] for i in np.where(~np.isin(ks,kk))[0]],context='FACES');bm.to_mesh(o.data);bm.free();o.data.attributes.remove(o.data.attributes['sid']);o.data.materials.clear();print('LIB',nme,len(o.data.polygons))
bpy.data.objects.remove(H);bpy.data.objects.remove(Lw);bpy.ops.outliner.orphans_purge(do_recursive=True);bpy.ops.wm.save_as_mainfile(filepath=f'{W}/lib/stones.blend')
