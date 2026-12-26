# imports the exported .glb files into an empty scene, reports what is inside and renders the proofs from them
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));sys.path.append(os.environ['W']+'/pylib')
from common import *;import json,place,layout as LY
fresh();tot=0;meshes=set();a=args();rep=[]
for f in('terrain','cliffs','rocks','snow_ice','walk'):
    b=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=f'{OUT}/{f}.glb');N=[o for o in set(bpy.data.objects)-b if o.type=='MESH']
    t=sum(len(o.data.polygons) for o in N);u={o.data.name for o in N};pts=[o.matrix_world@Vector(c) for o in N for c in o.bound_box];mn=[round(min(p[i] for p in pts),1) for i in range(3)];mx=[round(max(p[i] for p in pts),1) for i in range(3)]
    mats={s.material.name for o in N for s in o.material_slots if s.material};noimg=[m for m in mats if not any(n.type=='TEX_IMAGE' and n.image and n.image.size[0] for n in bpy.data.materials[m].node_tree.nodes)]
    rep.append(f'{f}.glb  {os.path.getsize(OUT+"/"+f+".glb")/1e6:.1f} MB  objects {len(N)}  meshes {len(u)}  triangles {t}  x {mn[0]}..{mx[0]}  y {mn[2]}..{mx[2]}  z {-mx[1]}..{-mn[1]}  materials {sorted(mats)}  untextured {noimg}  neg-scale {sum(o.matrix_world.determinant()<0 for o in N)}')
    if f!='walk':tot+=t
    else:
        for o in N:o.hide_render=True
rep.append(f'total drawn triangles {tot}  images {[(i.name,tuple(i.size)) for i in bpy.data.images if i.size[0]>2048]}');print('REP','\nREP '.join(rep))
if a[0]=='report':open(HERE+'/renders/export-report.txt','w').write('\n'.join(rep))
J=json.load(open(OUT+'/anchors.json'));PH=coll('placeholders');H=J['bridge']['rotationY']*57.29578
box=lambda n,p,s,r,**k:place.box(n,p,s,r*57.29578,PH,**k)
place.box('deck',(0,-.55,0),(9,.55,3),H,PH);[place.box('pier',(LY.br(q,0)[0],-3.2,LY.br(q,0)[1]),(1.0,2.6,2.7),H,PH) for q in(-3.1,3.1)]
for r in(-2.7,2.7):q=place.al(r,.1);place.box('pil',(q[0],0,q[1]),(1.3,4.6,1.1),LY.FAC,PH)
q=place.al(0,.1);place.box('lintel',(q[0],4.0,q[1]),(6.7,.9,1.1),LY.FAC,PH);box('statue',J['statue']['position'],(1.3,2.2,1.3),J['statue']['rotationY'],col=(.5,.5,.5,1));box('bz',J['brazier']['position'],(.8,.8,.8),0,col=(.05,.05,.05,1));box('cb',J['cold_brazier']['position'],(.8,.7,.8),0,col=(.05,.05,.05,1))
for c in J['chains']:
    for p in c['posts']:box('post',p['position'],(.42,1.15,.42),p['rotationY'])
for w in J['waymarkers']:box('wm',w['position'],(.95,1.9*w['scale'],.35),w['rotationY'])
p=LY.path_at(6.2)[0];place.box('hero',(p[0],float(np.interp(6.2,LY.STEP_S,LY.STEP_Y)),p[1]),(.5,1.8,.4),30,PH,(.12,.1,.1,1))
f=J['brazier']['position'];bluehour(.8,1.3,fire=((f[0],1.25,f[2]),420))
def snow():
    for m in bpy.data.materials:
        if not m.node_tree or m.name in('ice','snow_drift') :continue
        t=m.node_tree;b=next((n for n in t.nodes if n.type=='BSDF_PRINCIPLED'),None);o=next((n for n in t.nodes if n.type=='OUTPUT_MATERIAL'),None)
        if not b:continue
        N=t.nodes.new;L=t.links.new;g=N('ShaderNodeNewGeometry');s=N('ShaderNodeSeparateXYZ');L(g.outputs['Normal'],s.inputs[0]);nn=N('ShaderNodeTexNoise');nn.inputs['Scale'].default_value=1.6;nn.inputs['Detail'].default_value=8;L(g.outputs['Position'],nn.inputs['Vector'])
        a1=N('ShaderNodeMath');a1.operation='MULTIPLY_ADD';L(nn.outputs[0],a1.inputs[0]);a1.inputs[1].default_value=.75;L(s.outputs[2],a1.inputs[2]);r=N('ShaderNodeMapRange');r.inputs[1].default_value=1.10;r.inputs[2].default_value=1.24;L(a1.outputs[0],r.inputs[0])
        d=N('ShaderNodeVectorMath');d.operation='DISTANCE';L(g.outputs['Position'],d.inputs[0]);d.inputs[1].default_value=B(f[0],0,f[2]);r2=N('ShaderNodeMapRange');r2.inputs[1].default_value=2.6;r2.inputs[2].default_value=5.5;L(d.outputs['Value'],r2.inputs[0]);mu=N('ShaderNodeMath');mu.operation='MULTIPLY';L(r.outputs[0],mu.inputs[0]);L(r2.outputs[0],mu.inputs[1])
        sb=N('ShaderNodeBsdfPrincipled');sb.inputs['Base Color'].default_value=(.8,.84,.88,1);sb.inputs['Roughness'].default_value=.8;mx=N('ShaderNodeMixShader');L(mu.outputs[0],mx.inputs[0]);L(b.outputs[0],mx.inputs[1]);L(sb.outputs[0],mx.inputs[2]);L(mx.outputs[0],o.inputs['Surface'])
V=dict(layout=((2,21.94,20.59),None,48,34),down=((-.4,7,3.4),(-.6,-20,2.6),0,60),stairs=((8.3,1.2,11.2),(8.4,-2.4,5.4),0,40),floor=((-5.9,3.3,.3),(-8.0,0,-4.0),0,42),shrine_cliff=((-9.5,5,15),(-9,-3.5,0),0,44),path=((9.3,9.5,17.5),(9.3,-2.6,6.4),0,34),gorge=((5,14,12),(15,-8,-24),0,45),snow_preview=((2,21.94,20.59),None,48,34))
X=dict(down=2.9,gorge=2.6,shrine_cliff=2.4)
for n in a[1:]:
    if n=='snow_preview':snow()
    p,t,pi,fo=V[n];camera(p,t,pi,fo);shoot(f'{HERE}/renders/{n}.jpg',1672,941,72,X.get(n,2.0))
