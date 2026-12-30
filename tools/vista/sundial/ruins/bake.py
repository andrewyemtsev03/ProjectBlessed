# High piece -> light piece with its own unwrapped pictures: bake.py piece .. ; writes $W/low/<piece>.glb. Colour, direction and shelter (AO) of the high one are laid on the light one, on the processor
import bpy,sys,os,time,math,numpy as np
W=os.environ['W'];os.makedirs(W+'/low',exist_ok=True)
#          triangles, picture, reach of the bake in metres
Q={'hand':(180000,4096,.14),'finger_end':(20000,2048,.06),'column_tall':(26000,2048,.07),'column_stub_a':(15000,2048,.06),'column_stub_b':(12000,2048,.06),'drum_great':(24000,2048,.07),'kerb_a':(7000,1024,.04),'kerb_b':(5000,1024,.04),'kerb_c':(6000,1024,.04),'wall_a':(12000,2048,.05),'wall_b':(8000,1024,.05),'rock_a':(4500,1024,.05),'rock_b':(3000,512,.04),'rock_c':(1500,512,.03),'ribcage':(30000,2048,.018),'limb_bones':(9000,1024,.02),'ribs_loose':(4000,512,.015),'skull':(22000,2048,.02)}
TIPS=2048                               # the ends of the hand's fingers have pictures of their own, twice as sharp as the rest
TINT={'stone':(.372,.282,.188),'bone':(.52,.435,.315)}
def mesh(n,P,F,C=None,T=None):
    me=bpy.data.meshes.new(n);me.vertices.add(len(P));me.vertices.foreach_set('co',P.astype(np.float32).ravel());me.loops.add(F.size);me.loops.foreach_set('vertex_index',F.ravel());me.polygons.add(len(F));me.polygons.foreach_set('loop_start',np.arange(0,F.size,3,dtype=np.int32));me.update();me.polygons.foreach_set('use_smooth',np.ones(len(F),bool))
    if C is not None:k=me.color_attributes.new('Col','FLOAT_COLOR','POINT');k.data.foreach_set('color',np.c_[C,np.zeros(len(C)) if T is None else T].astype(np.float32).ravel())
    o=bpy.data.objects.new(n,me);bpy.context.scene.collection.objects.link(o);return o
for n in sys.argv[1:]:
    t0=time.time();tri,px,ext=Q[n];d=np.load(f'{W}/high/{n}.npz');stuff=str(d['stuff']);V=d['V'];P=np.c_[V[:,0],-V[:,2],V[:,1]];PL,FL=P,d['F']
    HA=n in('hand','finger_end')
    if HA:e=np.load(f'{W}/high/{n}_low.npz');VL=e['V'];PL=np.c_[VL[:,0],-VL[:,2],VL[:,1]];FL=e['F']
    bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;S.render.engine='CYCLES';S.cycles.device='CPU';S.render.threads_mode='FIXED';S.render.threads=int(os.environ.get('THR',6))
    FF=d['F']
    if n=='hand':                                                                          # what lies deeper than .6 m in the sand is never seen: check.mjs has written how high the sand lies
        import json;lay=json.load(open(W+'/layout.json'));m=np.array(next(e for p,e in lay['pieces'] if p==n)).reshape(4,4).T;g=np.array(lay['net']).reshape(161,161);
        def cut(V,FF):
            w=np.c_[V,np.ones(len(V))]@m.T;a=np.clip((w[:,0]+60)/.75,0,159.9);b=np.clip((w[:,2]+60)/.75,0,159.9);i=a.astype(int);j=b.astype(int);a-=i;b-=j;deep=w[:,1]<(g[j,i]*(1-a)+g[j,i+1]*a)*(1-b)+(g[j+1,i]*(1-a)+g[j+1,i+1]*a)*b-.6;FF=FF[~deep[FF].all(1)];u=np.unique(FF);k=np.zeros(len(V),np.int32);k[u]=np.arange(len(u));FF=k[FF].astype(np.int32);return u,FF
        u,FF=cut(V,FF);P=P[u];d=dict(C=d['C'][u],S=d['S'][u],T=d['T'][u]);u,FL=cut(VL,FL);PL=PL[u]
    hi=mesh('high',P,FF,d['C'],d['T'] if HA else None);lo=mesh(n,PL,FL);bpy.context.view_layer.objects.active=lo;lo.select_set(True)
    m=lo.modifiers.new('d','DECIMATE');m.ratio=min(1,tri/len(FL));m.use_collapse_triangulate=True;bpy.ops.object.modifier_apply(modifier='d')
    co=np.empty(len(lo.data.vertices)*3,np.float32);lo.data.vertices.foreach_get('co',co)
    ENDS=n=='hand'
    if ENDS:                                                                               # which triangles are ends of fingers: they get a second stuff, the shape stays in one piece
        from scipy.spatial import cKDTree
        nf=len(lo.data.polygons);vi=np.empty(nf*3,np.int32);lo.data.loops.foreach_get('vertex_index',vi);on=d['T'][cKDTree(P).query(co.reshape(-1,3)[vi.reshape(-1,3)].mean(1))[1]].astype(np.int32)
    bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT')
    if HA:bpy.ops.mesh.vertices_smooth(factor=.5,repeat=40)                              # unwrapped as if it were smooth: few large pieces, not one for every chip. Its corners go back after, and then every piece is laid out once more on the true shape: left as it was the stone was drawn out up to three times on it and looked brushed
    def unwrap(px):
        bpy.ops.uv.smart_project(angle_limit=math.radians(58),island_margin=3/px,area_weight=.3,rotate_method='AXIS_ALIGNED')
        if not ENDS or px==TIPS:bpy.ops.uv.select_all(action='SELECT');bpy.ops.uv.average_islands_scale();bpy.ops.uv.pack_islands(rotate=True,margin_method='FRACTION',margin=4/px,shape_method='CONCAVE')    # packed once more, tight. The body of the hand is too many pieces for that: minutes for little
    if ENDS:
        for k,p in ((0,px),(1,TIPS)):bpy.ops.mesh.select_mode(type='FACE');bpy.ops.mesh.select_all(action='DESELECT');bpy.ops.object.mode_set(mode='OBJECT');lo.data.polygons.foreach_set('select',on==k);bpy.ops.object.mode_set(mode='EDIT');unwrap(p)
    else:unwrap(px)
    bpy.ops.object.mode_set(mode='OBJECT');lo.data.vertices.foreach_set('co',co);lo.data.update();
    if HA:
        def stretch(part=None):                                                                     # how unevenly the pictures lie on the true shape: long side to short side of what a round spot becomes; middle triangle and the worst tenth. Then how many points of the picture lie on a metre: the poorest hundredth and twentieth, the middle, the richest twentieth
            vi=np.empty(len(lo.data.loops),np.int32);lo.data.loops.foreach_get('vertex_index',vi);u=np.empty(len(vi)*2,np.float32);lo.data.uv_layers.active.data.foreach_get('uv',u);p=co.reshape(-1,3)[vi].reshape(-1,3,3).astype(float);u=u.reshape(-1,3,2).astype(float);a,b=p[:,1]-p[:,0],p[:,2]-p[:,0];l=np.linalg.norm(a,axis=1)+1e-12;x=(a*b).sum(1)/l;y=np.linalg.norm(np.cross(a,b),axis=1)/l+1e-12;du,dv=u[:,1]-u[:,0],u[:,2]-u[:,0];J=np.stack([du/l[:,None],(dv-du*(x/l)[:,None])/y[:,None]],2);s=np.linalg.svd(J,compute_uv=False);r=s[:,0]/np.maximum(s[:,1],1e-9);w=l*y*(1 if part is None else on==part);o=np.argsort(r);c=np.cumsum(w[o])/w.sum();g=np.sqrt(s[:,0]*s[:,1])*(np.where(on==1,TIPS,px) if ENDS else px);q=np.argsort(g);e=np.cumsum(w[q])/w.sum();return [round(float(r[o][np.searchsorted(c,f)]),2) for f in(.5,.9)],'points to a metre',[int(g[q][np.searchsorted(e,f)]) for f in(.01,.05,.5,.95)]
        print('stretch',stretch())
        def flat_on():                                                                     # every piece of the hand seen straight on: no spot is starved, as it is when a large knobbly piece is unrolled
            from scipy.sparse import coo_matrix;from scipy.sparse.csgraph import connected_components
            nl=len(lo.data.loops);vi=np.empty(nl,np.int32);lo.data.loops.foreach_get('vertex_index',vi);u=np.empty(nl*2,np.float32);uv=lo.data.uv_layers.active.data;uv.foreach_get('uv',u);u=u.reshape(-1,2);p=co.reshape(-1,3)[vi].astype(float);m=np.repeat(on==0,3);_,node=np.unique(np.c_[vi,np.round(u*1e5).astype(np.int64),m],axis=0,return_inverse=True);node=node.ravel();f=node.reshape(-1,3);n=node.max()+1
            _,c=connected_components(coo_matrix((np.ones(2*len(f)),(np.r_[f[:,0],f[:,1]],np.r_[f[:,1],f[:,2]])),shape=(n,n)),directed=False);c=c[node];q=p.reshape(-1,3,3);nr=np.repeat(np.cross(q[:,1]-q[:,0],q[:,2]-q[:,0]),3,0);N=np.stack([np.bincount(c,nr[:,i]) for i in range(3)],1);N/=np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-12);a=np.where(abs(N[:,2:])<.9,[[0,0,1.]],[[1.,0,0]]);X=np.cross(a,N);X/=np.maximum(np.linalg.norm(X,axis=1,keepdims=True),1e-12);Y=np.cross(N,X);w=np.stack([(p*X[c]).sum(1),(p*Y[c]).sum(1)],1)/40;u[m]=w[m];uv.foreach_set('uv',u.ravel().astype(np.float32));lo.data.update()
        if ENDS:flat_on()
        bpy.ops.object.mode_set(mode='EDIT')
        for k,p in ((0,px),(1,TIPS)) if ENDS else ((None,px),):
            bpy.ops.mesh.select_mode(type='FACE');bpy.ops.mesh.select_all(action='SELECT')
            if k is not None:bpy.ops.mesh.select_all(action='DESELECT');bpy.ops.object.mode_set(mode='OBJECT');lo.data.polygons.foreach_set('select',on==k);bpy.ops.object.mode_set(mode='EDIT')
            bpy.ops.uv.select_all(action='SELECT')
            if k!=0:bpy.ops.uv.seams_from_islands(mark_seams=True,mark_sharp=False);bpy.ops.uv.unwrap(method='ANGLE_BASED',fill_holes=True,margin=0);bpy.ops.uv.select_all(action='SELECT');bpy.ops.uv.average_islands_scale()
            bpy.ops.uv.pack_islands(rotate=True,margin_method='FRACTION',margin=4/p,shape_method='AABB' if k==0 else 'CONCAVE')
            print('laid',k,round(time.time()-t0),flush=True)
        bpy.ops.object.mode_set(mode='OBJECT');print('stretch',*([stretch(0),stretch(1)] if ENDS else [stretch()]))
    if os.environ.get('LAY'):continue
    uvs=np.empty(len(lo.data.loops)*2,np.float32);lo.data.uv_layers.active.data.foreach_get('uv',uvs);a=uvs.reshape(-1,3,2);a=abs(np.cross(a[:,1]-a[:,0],a[:,2]-a[:,0]))/2;print('pictures filled',*([round(float(a[on==k].sum()),2) for k in (0,1)] if ENDS else [round(float(a.sum()),2)]),'light mesh ready',round(time.time()-t0),flush=True)
    if 'S' in d:                                                                           # sand the wind left on it, on the corners: js/sundial-ruins.js paints it as sand
        from scipy.spatial import cKDTree
        q=np.empty(len(lo.data.vertices)*3,np.float32);lo.data.vertices.foreach_get('co',q);dd,ii=cKDTree(P[::2]).query(q.reshape(-1,3),8);z=d['S'][::2][ii].mean(1);k=lo.data.color_attributes.new('lie','BYTE_COLOR','POINT');k.data.foreach_set('color',np.c_[z,z,z,np.ones(len(z))].astype(np.float32).ravel());lo.data.color_attributes.active_color=k
    # the stuff of the high one
    M=bpy.data.materials.new('h');M.use_nodes=True;N=M.node_tree.nodes;L=M.node_tree.links;b=N['Principled BSDF'];k=N.new('ShaderNodeVertexColor');k.layer_name='Col';g=N.new('ShaderNodeNewGeometry');e=N.new('ShaderNodeMapping');s=1/2.6 if stuff=='stone' else 1/.9;e.inputs['Scale'].default_value=(s,s,s);L.new(g.outputs['Position'],e.inputs['Vector'])
    def img(f,cs):i=N.new('ShaderNodeTexImage');i.image=bpy.data.images.load(f'{W}/tex/{f}');i.image.colorspace_settings.name=cs;i.projection='BOX';i.projection_blend=.3;L.new(e.outputs[0],i.inputs['Vector']);return i
    def mix(a,c,f=1):q=N.new('ShaderNodeMix');q.data_type='RGBA';q.blend_type='MULTIPLY';q.inputs[0].default_value=f;L.new(a,q.inputs[6]);(L.new(c,q.inputs[7]) if hasattr(c,'node') else setattr(q.inputs[7],'default_value',c));return q.outputs[2]
    c=img('stone_c.png','sRGB');K=1/.45;flat=N.new('ShaderNodeMix');flat.data_type='RGBA';flat.inputs[0].default_value=1 if HA else 0;flat.inputs[7].default_value=(.45,.45,.45,1);L.new(c.outputs[0],flat.inputs[6])   # on the hand the rays bring the carving only; its grain is laid on below
    out=mix(mix(flat.outputs[2],(TINT[stuff][0]*K,TINT[stuff][1]*K,TINT[stuff][2]*K,1)),k.outputs[0])
    em=N.new('ShaderNodeEmission');L.new(out,em.inputs[0]);h=img('stone_h.png','Non-Color');u=N.new('ShaderNodeBump');u.inputs['Distance'].default_value=.028 if stuff=='stone' else .004;u.inputs['Strength'].default_value=0 if HA else .9
    L.new(h.outputs[0],u.inputs['Height']);L.new(u.outputs[0],b.inputs['Normal']);O=N['Material Output'];hi.data.materials.append(M)
    SET=[]
    for tag,q in ((('',px),('_tips',TIPS)) if ENDS else (('',px),)):R=bpy.data.materials.new('sundial_'+stuff+tag);R.use_nodes=True;lo.data.materials.append(R);SET.append((R,tag,q,{}))
    if ENDS:lo.data.polygons.foreach_set('material_index',on)
    def target(kind,half,cs):
        for R,tag,p,I in SET:p//=half;T=R.node_tree.nodes;i=bpy.data.images.new(f'{n}{tag}_{kind}',p,p,float_buffer=False);i.colorspace_settings.name=cs;x=T.new('ShaderNodeTexImage');x.image=i;T.active=x;I[kind]=x
    bpy.ops.object.select_all(action='DESELECT');hi.select_set(True);lo.select_set(True);bpy.context.view_layer.objects.active=lo
    A=dict(use_selected_to_active=True,cage_extrusion=ext,max_ray_distance=ext*2.2,margin=6)
    target('col',1,'sRGB');S.cycles.samples=1;L.new(em.outputs[0],O.inputs['Surface']);bpy.ops.object.bake(type='EMIT',**A)
    target('nor',1,'Non-Color');L.new(b.outputs[0],O.inputs['Surface']);bpy.ops.object.bake(type='NORMAL',**A)
    target('orm',2,'Non-Color');S.cycles.samples=24;w=bpy.data.worlds.new('w');S.world=w;w.light_settings.distance=1.2;bpy.ops.object.bake(type='AO',**A)
    if HA:                                                                                 # the grain of the stone, baked on the light mesh itself. Rays from an uneven light mesh do not land where they started, and would shift it
        def pix(i):q=np.empty(i.size[0]*i.size[1]*4,np.float32);i.pixels.foreach_get(q);return q.reshape(-1,4)
        hi.hide_render=True;keep=[{k:pix(I[k].image) for k in('col','nor')} for *_,I in SET];own=[]
        for R,tag,p,I in SET:
            fine=tag or n!='hand';N=R.node_tree.nodes;L=R.node_tree.links;g=N.new('ShaderNodeNewGeometry');e=N.new('ShaderNodeMapping');e.inputs['Scale'].default_value=(1/2.6,)*3;L.new(g.outputs['Position'],e.inputs['Vector']);c=img('stone_c.png','sRGB');h=img('stone_h.png','Non-Color');u=N.new('ShaderNodeBump');u.inputs['Distance'].default_value=.028;u.inputs['Strength'].default_value=.75 if fine else .5;L.new(h.outputs[0],u.inputs['Height']);L.new(u.outputs[0],N['Principled BSDF'].inputs['Normal']);em=N.new('ShaderNodeEmission');L.new(c.outputs[0],em.inputs[0]);own.append((N,L,em,.22 if fine else .45,(g,e,c,h,u,em)))
        B=dict(use_selected_to_active=False,margin=6);bpy.ops.object.select_all(action='DESELECT');lo.select_set(True);grain=[]
        for kind in('col','nor'):
            for (R,tag,p,I),(N,L,em,*_) in zip(SET,own):N.active=I[kind];L.new((em if kind=='col' else N['Principled BSDF']).outputs[0],N['Material Output'].inputs['Surface'])
            S.cycles.samples=1 if kind=='col' else 4;bpy.ops.object.bake(type='EMIT' if kind=='col' else 'NORMAL',**B);grain.append([pix(I[kind].image) for *_,I in SET])
        lin=lambda c:np.where(c<.04045,c/12.92,((c+.055)/1.055)**2.4);srgb=lambda c:np.where(c<.0031308,c*12.92,1.055*np.maximum(c,1e-9)**(1/2.4)-.055)
        for (R,tag,p,I),(N,L,em,fl,new),k,gc,gn in zip(SET,own,keep,*grain):
            q=k['col'];q[:,:3]=srgb(np.clip(lin(q[:,:3])*(lin(gc[:,:3])*(1-fl)+.45*fl)/.45,0,1));q[:,3]=1;I['col'].image.pixels.foreach_set(q.ravel());I['col'].image.update()
            q=k['nor'];a=q[:,:3]*2-1;d=gn[:,:3]*2-1;d[(gn[:,:3].sum(1)<.5)]=(0,0,1);a[:,:2]=a[:,:2]*d[:,2:]+d[:,:2]*np.maximum(a[:,2:],0);a[:,2]*=d[:,2];a/=np.maximum(np.linalg.norm(a,axis=1,keepdims=True),1e-6);q[:,:3]=a*.5+.5;q[:,3]=1;I['nor'].image.pixels.foreach_set(q.ravel());I['nor'].image.update()
            for x in new:N.remove(x)
    for R,tag,p,I in SET:
        T=R.node_tree.nodes;a=I['orm'].image
        q=np.empty(a.size[0]*a.size[1]*4,np.float32);a.pixels.foreach_get(q);q=q.reshape(-1,4);q[:,0]=np.clip(q[:,0],0,1)**.9;q[:,1]=.90;q[:,2]=0;q[:,3]=1;a.pixels.foreach_set(q.ravel());a.update()
        X=R.node_tree.links;pb=T['Principled BSDF'];X.new(I['col'].outputs[0],pb.inputs['Base Color']);nm=T.new('ShaderNodeNormalMap');X.new(I['nor'].outputs[0],nm.inputs['Color']);X.new(nm.outputs[0],pb.inputs['Normal']);sp=T.new('ShaderNodeSeparateColor');X.new(I['orm'].outputs[0],sp.inputs[0]);X.new(sp.outputs[1],pb.inputs['Roughness']);X.new(sp.outputs[2],pb.inputs['Metallic'])
        for i in I.values():i.image.pack()
    bpy.data.objects.remove(hi);bpy.ops.object.select_all(action='DESELECT');lo.select_set(True);bpy.ops.export_scene.gltf(filepath=f'{W}/low/{n}.glb',export_format='GLB',use_selection=True,export_yup=True,export_image_format='AUTO',export_vertex_color='ACTIVE' if 'S' in d else 'NONE')
    print('BAKED',n,len(lo.data.polygons),'triangles',round(time.time()-t0),'s',flush=True)
