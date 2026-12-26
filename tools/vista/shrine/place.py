# every rock placed by hand. x right, y up, z toward the camera. yaw 0 = face looks at the camera, + turns it to the right; pitch leans the top back
from common import *;import layout as LY
from mathutils.bvhtree import BVHTree
A,N,br,near,al=LY.A,LY.N,LY.br,LY.near,LY.al
M,C2,CC,F1,F2='mountainside','namaqualand_cliff_02','coastal_cliff_02','rock_face_01','rock_face_02';f_='_far'
B1,B3,B4='boulder_01','boulder_03','boulder_04';r1=lambda k:f'rock_moss_set_01_rock0{k}';r2=lambda k:f'rock_moss_set_02_rock{k:02d}'
CLIFFS=[ # scan, x,y,z, yaw,pitch,roll,scale
 # shrine side, front face under the landing (looks at the camera), three storeys down
 (M,-7.7,-7.0,.0, 16,4,0,1.1),(M,-15.8,-6.4,-.1,-12,6,8,1.12),(C2+f_,-24,-6.5,2.0,-4,4,0,1.05),
 (M+f_,-10.5,-17.0,1.2,4,5,180,1.35),(M+f_,-20.5,-17.0,3.2,-14,5,-6,1.4),(C2+f_,-7.6,-27.5,2.2,22,4,0,1.15),(M+f_,-15.5,-28,4.4,0,6,90,1.5),(M+f_,-28,-22,6,-8,5,180,1.6),
 (F2,-9.8,-3.0,.75,12,22,0,1.2),(F1,-6.3,-4.9,1.0,30,8,0,.85),(C2,-19.5,-1.7,-.6,-10,38,0,.85),(M+f_,-25.5,.4,-3,-12,34,180,1.1),(C2+f_,-22.6,.2,-3.6,-6,40,0,.8),(M+f_,-31,-3,0,-14,20,0,1.3),(M,-19.4,-.6,-2.6,-10,50,0,.95),(M+f_,-22.6,-2.6,.6,4,46,180,.95),(F1,-16.6,-1.6,-1.2,-14,30,0,1.0),(F1,-13.6,-2.4,.3,-6,28,0,.95),(F2,-4.75,-3.25,.35,58,4,0,1.3),
 (F2,-4.5,-6.2,1.5,46,6,0,1.55),(F1,-5.0,-9.6,2.1,40,4,0,1.3),(M+f_,-9,-31,7,10,32,0,1.6),(C2+f_,-17,-34,9.5,0,36,180,1.4),
 # shrine side, face under the bridge and the right flank along the gorge
 (M,-5.2,-7.6,-2.6,60,3,0,1.05),(M+f_,-5.4,-19,-4.3,58,4,180,1.35),(M,-5.4,-6.9,-8.6,74,4,5,1.2),(C2+f_,-4.4,-18.0,-13.5,78,4,0,1.3),(M+f_,-4.8,-7.2,-18.5,68,6,-8,1.35),(M+f_,-5.0,-6,-28,82,8,180,1.6),(M+f_,-5.6,-32,-5.2,60,4,90,1.4),
 # mountain around the alcove
 (M,-18.7,2.6,-5.6,8,12,0,1.05),(C2,-10.6,8.4,-9.9,18,14,0,.95),(F1,-4.7,1.5,-9.6,44,8,0,1.35),(M+f_,-17,10.5,-11.5,10,18,90,1.2),(M+f_,-5.6,7.6,-14,45,18,0,1.2),
 # path side, faces the gap
 (M,4.35,-7.3,3.4,-122,4,0,1.05),(M,3.9,-8.3,8.4,-100,5,8,1.1),(M+f_,4.6,-19,4.4,-120,4,180,1.35),(M+f_,-2.0,-10.8,12.7,-128,6,0,1.1),(M+f_,-5.2,-13,19.5,-104,6,180,1.3),
 (F1,1.9,-5.6,9.6,-24,24,0,.95),(F1,4.6,-3.6,6.9,-70,20,0,.8),(F2,3.0,-3.55,4.7,-104,8,0,1.25),(F1,-1.5,-6.8,11.7,-30,22,0,1.0),(F2,.4,-6.6,13.6,-20,30,0,1.3),(F1,-4.2,-8.0,15.8,-60,20,0,1.3),
 # path side, faces the gorge behind
 (M+f_,8.6,-7.4,.5,172,5,0,1.1),(M+f_,16.2,-11.5,-1.2,162,7,180,1.2),(C2+f_,28.8,-10.5,-8.2,152,8,0,1.1),(M+f_,11,-17.5,-1.5,172,5,90,1.45),(C2+f_,21,-16.5,-7,158,6,0,1.3),(F2,6.6,-1.75,1.05,175,14,0,1.0),(F1,11.6,-2.6,1.1,176,12,0,.85),
 # the hill right of the path: big ribs of rock lying in the slope
 (C2,20.6,1.2,3.0,-24,48,0,.80),(M+f_,24.5,2.6,-2.0,-20,50,0,1.15),(M+f_,29,3.2,12,-50,50,90,1.4),(C2+f_,31,4.6,-1.5,-24,52,0,1.1),(M+f_,24,.4,8,-46,56,0,1.0),(M+f_,20.6,-1.0,10.8,-48,52,0,.95),(C2+f_,24.0,-1.6,17.0,-56,46,0,.85),(M+f_,30,2.5,6,-40,45,180,1.4),(M+f_,17.6,.3,-1.6,-10,46,180,.72),(F1,16.9,-1.7,7.0,-38,30,0,1.05),(F1,16.2,-3.6,13.4,-60,26,0,1.15),(F2,14.9,-1.1,2.9,-30,30,0,1.05),(F1,16.8,-5.2,18.3,-60,22,0,1.2),
 # the open ground at the start of the path and the bare parts of the hill
 (F2,14.7,.4,-2.6,-55,24,0,1.15),(M+f_,24.9,3.5,2.0,-25,52,0,.85),(M+f_,22.6,-.7,14.2,-48,52,180,.8),(M+f_,22.6,-2.7,20.6,-60,52,90,.9),(C2+f_,26,-1.6,25.4,-50,50,0,.7),
 (C2+f_,2.0,-7.0,20.6,-14,58,0,.62),(M+f_,4.2,-7.4,26.2,10,60,180,.9),(M+f_,17.8,-6.1,24.2,-40,56,0,.8),
]
FARS=[ # the wall across the gorge, scaled up: seen through fog
 (M,11.5,-11,-27,-26,14,0,1.9),(C2,20,-10,-24,-4,16,0,1.6),(M,28.5,-6,-22,-14,16,180,1.9),(M,38,-3.5,-22,-8,14,0,2.2),(C2,50,-3,-23,-10,14,0,1.9),
 (M,13,-22,-25,-30,8,90,2.0),(C2,24,-21,-21,-10,8,0,2.0),
 (M,18,0,-34,-20,24,180,2.2),(M,30,5,-33,-8,24,90,2.4),(CC,46,8,-34,-12,20,0,1.5),(M,4.5,-10,-44,-46,12,0,2.4),(M,14,8,-50,-24,20,180,3.0),
 (M,-9,2,-34,52,10,90,2.4),(C2,-6,-14,-38,66,6,0,2.0),(M,24,-2,-28,-24,30,90,1.7),(M,6,-26,-20,-40,8,180,2.0),(M,0,-4,-50,8,12,0,3.0),(C2,28,-10.5,-22.3,-8,14,180,1.5),(M,1.5,-20,-44,14,8,180,2.6),
]
ROCKS=[ # boulders: x,z, yaw,pitch,roll,scale, how deep it sits (part of its height)
 (B3,15.6,9.9,30,4,0,1.2,.22),(B4,14.4,12.7,-60,0,5,1.1,.2),(r1(4),13.7,8.2,20,0,0,.85,.25),(r1(1),17.6,6.0,110,0,6,1.2,.3),(r1(5),15.2,5.9,60,0,0,.85,.3),
 (B4,16.4,.4,140,0,0,1.1,.25),(r1(6),12.6,1.0,15,0,0,.75,.3),(r1(3),10.0,1.75,80,0,0,.6,.3),(B1,8.9,3.35,40,0,0,.7,.25),(r2(7),10.6,4.4,10,0,0,.75,.2),(r2(8),11.3,4.0,60,0,0,.8,.2),(r2(12),9.8,3.5,-40,0,0,.6,.25),
 (r2(11),13.2,14.9,50,0,0,1.0,.25),(r1(2),14.6,17.6,-30,0,0,1.1,.25),(r2(10),9.15,9.0,35,0,0,.7,.25),(r2(12),9.4,12.2,-10,0,0,.75,.25),(r2(9),9.35,10.6,70,0,0,.6,.2),(r2(8),12.75,10.3,20,0,0,.9,.2),(r2(7),13.0,11.6,-60,0,0,.8,.25),(B1,12.3,7.3,80,0,0,.6,.25),(r2(13),13.1,6.6,130,0,0,.6,.25),
 (r1(1),6.1,8.9,-40,0,0,.75,.35),(r1(6),2.0,10.7,-20,0,0,.8,.3),(B1,3.4,9.2,70,0,0,1.1,.25),(r2(13),.2,11.7,0,0,0,.95,.25),(r1(3),6.0,7.0,120,0,0,.65,.3),(B3,2.4,13.6,-20,0,0,.9,.25),(r2(9),6.9,6.75,20,0,0,.75,.2),(r2(11),8.05,8.0,-20,0,0,.55,.25),(r1(4),5.4,11.4,60,0,0,.8,.35),(r2(10),7.6,10.8,100,0,0,.8,.25),(r1(5),7.0,14.6,30,0,0,1.0,.35),(r2(7),4.4,12.2,0,0,0,.9,.25),
 (r2(10),4.35,5.15,-30,0,0,.7,.25),(r2(8),5.0,5.0,40,0,0,.8,.2),(r2(12),5.9,5.35,15,0,0,.6,.25),(r1(5),18.8,9.0,-20,0,0,1.2,.3),
 (r2(7),6.5,2.35,50,0,0,.6,.25),(r2(12),7.6,2.6,-15,0,0,.75,.3),(r2(9),14.9,4.6,20,0,0,.8,.25),(r2(10),12.6,2.9,70,0,0,.75,.3),(r2(13),15.0,1.0,-30,0,0,.9,.3),
 (r1(2),-12.6,-1.5,25,0,0,.8,.3),(r1(4),-14.4,-2.0,-35,0,0,1.0,.3),(B3,-15.5,-3.3,20,0,0,.95,.3),(r1(5),-10.4,-.9,75,0,0,.7,.35),(r2(11),-8.7,.1,40,0,0,.8,.3),(r2(7),-13.6,-3.3,-20,0,0,.8,.25),(B1,-3.45,-5.7,30,0,0,.7,.3),(r2(13),-4.75,-7.3,60,0,0,.8,.3),(r2(8),-12.0,-2.5,60,0,0,.8,.25),(r2(12),-9.7,-1.2,-60,0,0,.7,.3),(r2(10),-7.7,.75,10,0,0,.6,.3),(B4,-17.6,-2.6,60,0,0,1.1,.3),
 # start of the path
 (B3,8.1,18.6,40,0,0,1.1,.25),(B4,14.9,20.4,-30,0,0,1.15,.25),(r1(4),7.2,22.6,70,0,0,1.1,.3),(r1(5),14.2,23.6,20,0,0,.9,.3),(r1(2),8.9,24.8,-50,0,0,1.0,.3),(B1,9.2,16.5,15,0,0,.8,.25),(r1(3),19.4,20.4,60,0,0,1.0,.3),(r1(6),20.3,16.6,-20,0,0,1.1,.3),(r1(1),22.6,3.4,35,0,0,1.0,.3),(r1(5),23.2,17.2,80,0,0,1.0,.3),(r2(11),13.6,18.4,0,0,0,.9,.25),(r2(13),9.6,20.9,45,0,0,.9,.25),
]
# ---- places for the pieces other people make. x,z on the ground, yaw = rotation.y in degrees (front = +Z)
def post_runs():
    side=lambda s,u:(lambda p,t:(p[0]-t[1]*u,p[1]+t[0]*u))(*LY.path_at(s))
    return [dict(run='far_side',note='behind the bridge, landing to waymarker 2',pts=[(-5.0,-6.45),(-3.75,-4.9),br(-4.8,1.28),br(-1.6,1.3),br(1.6,1.3),br(4.8,1.28),(8.0,2.75),(11.35,2.55)],deck=(3,4)),
     dict(run='near_side_path',note='camera side of the path, ends at waymarker 1',pts=[br(4.8,-1.28),side(3.6,1.85),side(6.0,1.9)],deck=(),end=(5.0,7.55)),
     dict(run='near_side_landing',note='one post at the bridge, its chain is torn off and hangs over the edge',pts=[br(-4.8,-1.28)],deck=(),end=br(-3.3,-1.45)),
     dict(run='stair',note='left of the shrine stair, from the cliff to the top post, torn end hanging down the stair',pts=[al(-3.95,1.15),near(LY.ST1+.25,LY.STW+.2)],deck=(),end=near(LY.ST1-1.1,LY.STW+.15))]
MARK=[('waymarker_1',(4.9,7.75),18,1.0),('waymarker_2',(13.75,1.75),-24,1.0),('waymarker_3',(14.05,4.55),-28,.95)]
COLD=(12.35,5.45);FIRE=(-7.45,-4.95)
KEEP=[*[(m[1][0],m[1][1],.55) for m in MARK],(*COLD,.75)]
def bvh(objs):
    V=[];F=[]
    for o in objs:
        k=len(V);mw=o.matrix_world;V+=[mw@v.co for v in o.data.vertices];F+=[tuple(k+i for i in p.vertices) for p in o.data.polygons]
    return BVHTree.FromPolygons(V,F)
def down(T,x,z,y0=40):
    h=T.ray_cast(B(x,y0,z),Vector((0,0,-1)));return h[0].z if h[0] else None
def box(name,pos,size,yaw,PH,col=(.35,.35,.36,1)):
    m=bpy.data.materials.get('grey'+str(col[0])) or bpy.data.materials.new('grey'+str(col[0]));m.use_nodes=True;next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED').inputs[0].default_value=col
    x,y,z=[s/2 for s in size];me=bpy.data.meshes.new(name);me.from_pydata([(a*x,b*z,c*y+y) for a in(-1,1) for b in(-1,1) for c in(-1,1)],[],[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]);me.materials.append(m)
    o=bpy.data.objects.new('PH_'+name,me);o.location=B(*pos);o.rotation_euler=(0,0,math.radians(yaw));PH.objects.link(o);return o
SCAT=[]                                        # every loose stone (mesh name, matrix), for the high-detail version
def scatter(R,CUT,T,TA):
    """loose stones where they would roll to: beside the treads, under rocks, along the landing edge. One merged mesh per scan set"""
    rng=np.random.default_rng(12);small=[n for n in R if 'rocks_02_' in n];tiny=[n for n in R if 'stones_01_' in n];mid=[r2(k) for k in(7,8,9,12)]
    P=[]
    while len(P)<170:
        s=rng.uniform(1.2,18);u=rng.choice([-1,1])*(1.5+abs(rng.normal(0,.65)));p,t=LY.path_at(s);P.append((p[0]-t[1]*u,p[1]+t[0]*u,rng.uniform(.8,2.2)))
    for k in range(60):
        t=rng.uniform(-.2,6);o=rng.uniform(2.05,3.3);q=near(t,o);P.append((*q,rng.uniform(.8,2.0)))
    for k in range(70):P.append((rng.uniform(2,15),rng.uniform(5,16),rng.uniform(.9,2.6)))
    for k in range(70):P.append((rng.uniform(5,17),rng.uniform(15.5,25),rng.uniform(1.0,2.8)))
    for k in range(46):P.append((rng.uniform(2,14),17.08+rng.normal(0,.13),rng.uniform(1.2,2.9)))   # over the joint of the two grounds
    out={}
    for x,z,s in P:
        if any((x-a)**2+(z-b)**2<c*c for a,b,c in KEEP):continue
        y=down(T,x,z);ya=down(TA,x,z)
        if y is None or ya-y>.05 or y<-9:continue
        n=rng.choice(small if s>1.15 or rng.random()<.5 else tiny);m=R[n]
        h=T.ray_cast(B(x,40,z),Vector((0,0,-1)));q=h[1].to_track_quat('Z','Y').to_matrix().to_4x4()
        M_=Matrix.Translation(Vector((x,-z,y-.02*s)))@q@Matrix.Rotation(rng.uniform(0,6.28),4,'Z')@Matrix.Rotation(rng.uniform(-.3,.3),4,'X')@Matrix.Scale(s*(1 if 'rocks' in n else 1.5),4)
        out.setdefault(m.materials[0].name,[]).append((m,M_));SCAT.append((m.name,M_))
    import bmesh
    for mat,L in out.items():
        bm=bmesh.new()
        for m,M_ in L:
            k=len(bm.verts);bm.from_mesh(m);bm.verts.ensure_lookup_table();bmesh.ops.transform(bm,matrix=M_,verts=bm.verts[k:])
        me=bpy.data.meshes.new('scatter_'+mat);bm.to_mesh(me);bm.free();me.materials.append(bpy.data.materials[mat]);CUT['rocks'].objects.link(bpy.data.objects.new('scatter_'+mat[5:],me));print('scatter',mat,len(L),len(me.polygons))
def build(R,CUT,PH):
    vl=bpy.context.view_layer
    for i,(n,x,y,z,yw,p,rl,s) in enumerate(CLIFFS):put(R[n],f'cliff_{i:02d}',(x,y,z),yw,p,rl,s,CUT['cliffs'])
    for i,(n,x,y,z,yw,p,rl,s) in enumerate(FARS):put(R[n+f_],f'far_{i:02d}',(x,y,z),yw,p,rl,s,CUT['cliffs'])
    vl.update();T=bvh([o for c in(CUT['terrain'],CUT['cliffs']) for o in c.objects if o.name.startswith(('ground','core_path','core_shrine'))])
    for i,(n,x,z,yw,p,rl,s,sink) in enumerate(ROCKS):
        m=R[n];zs=[v.co.z for v in m.vertices];y=down(T,x,z);put(m,f'rock_{i:02d}',(x,y-min(zs)*s-sink*s*(max(zs)-min(zs)),z),yw,p,rl,s,CUT['rocks'])
    vl.update();TA=bvh([o for c in CUT.values() for o in c.objects if not o.name.startswith('far')]);scatter(R,CUT,T,TA)
    # anchors
    import json
    gy=lambda x,z:round(float(down(TA,x,z,.9 if x<0 else 6)),3);P=lambda x,y,z:[round(float(x),3),round(float(y),3),round(float(z),3)];rad=lambda d:round(math.radians(d),4)
    J=dict(units='metres, Y up, camera looks toward -Z. rotationY in radians, a piece with its front on +Z is turned by rotationY (three.js rotation.y)',
     bridge=dict(position=[0,0,0],rotationY=rad(-LY.HEAD),length=9.0,width=3.0,note='origin = centre of the deck top. Length runs along the local X axis; local +X end is the path side. Bearing blocks have their top at y=-0.62 under the last 0.85 m of each end',bearing_top=-.62),
     alcove=dict(position=P(LY.ALC[0],0,LY.ALC[1]),rotationY=rad(LY.FAC),note='floor level, middle of the opening, in the facade plane. Recess behind it, measured clear: 4.5 m wide, 4.6 m tall from its rough rock floor (which lies 0.25 to 0.6 m below 0), roof at y=4.19 or higher, 2.8 m deep'),
     statue=dict(position=P(*(lambda q:(q[0],0,q[1]))(al(-.25,-1.05))),rotationY=rad(LY.FAC+6)),
     brazier=dict(position=P(FIRE[0],gy(*FIRE),FIRE[1]),rotationY=0,lit=True),cold_brazier=dict(position=P(COLD[0],gy(*COLD),COLD[1]),rotationY=rad(-20),lit=False),chains=[],waymarkers=[])
    for r in post_runs():
        q=r['pts'];L=[]
        for i,(x,z) in enumerate(q):
            a=q[max(0,i-1)];b=q[min(len(q)-1,i+1)]
            if len(q)==1:b=r['end']
            on=i in r['deck'];L.append(dict(position=P(x,0 if on else gy(x,z),z),rotationY=round(math.atan2(-(b[1]-a[1]),b[0]-a[0]),4),on_bridge=on))
        d=dict(run=r['run'],note=r['note'],posts=L)
        if 'end' in r:e=r['end'];d['chain_end']=P(e[0],-.9 if r['run']=='near_side_landing' else gy(*e)+(.55 if 'path' in r['run'] else .05),e[1])
        J['chains'].append(d)
    for n,(x,z),yw,s in MARK:J['waymarkers'].append(dict(name=n,position=P(x,gy(x,z)-.12,z),rotationY=rad(yw),scale=s))
    J['hero_start']=dict(position=P(LY.path_at(14.6)[0][0],gy(*LY.path_at(14.6)[0]),LY.path_at(14.6)[0][1]),rotationY=rad(180))
    os.makedirs(OUT,exist_ok=True);json.dump(J,open(OUT+'/anchors.json','w'),indent=1)
    # stand-ins, never exported
    H=-LY.HEAD
    box('deck',(0,-.55,0),(9,.55,3),H,PH);[box('pier',(*[(q:=br(a,0))[0],-3.2,q[1]],),(1.0,2.6,2.7),H,PH) for a in(-3.1,3.1)]
    for r in(-2.7,2.7):q=al(r,.1);box('pilaster',(q[0],0,q[1]),(1.3,4.6,1.1),LY.FAC,PH)
    q=al(0,.1);box('lintel',(q[0],4.0,q[1]),(6.7,.9,1.1),LY.FAC,PH);s_=J['statue']['position'];box('statue',s_,(1.3,2.2,1.3),LY.FAC,PH,(.5,.5,.5,1))
    box('brazier',J['brazier']['position'],(.8,.8,.8),0,PH,(.05,.05,.05,1));box('cold',J['cold_brazier']['position'],(.8,.7,.8),0,PH,(.05,.05,.05,1));p=LY.path_at(6.2)[0];box('hero',(p[0],gy(*p),p[1]),(.5,1.8,.4),30,PH,(.12,.1,.1,1))
    for c in J['chains']:
        for p in c['posts']:box('post',p['position'],(.42,1.15,.42),math.degrees(p['rotationY']),PH)
    for w in J['waymarkers']:box('mark',w['position'],(.95,1.9*w['scale'],.35),math.degrees(w['rotationY']),PH)
    return TA
