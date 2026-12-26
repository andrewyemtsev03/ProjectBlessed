# high-detail version, step 4: every tread, flagstone and block as sculpted (no reduction), two 4K texture sets baked from the dense stones onto themselves
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))+'/..')
from common import *;sys.path.append(f'{W}/pylib');import pickle;from mathutils.bvhtree import BVHTree;from scipy.ndimage import distance_transform_edt as edt
TX=os.path.normpath(os.path.dirname(os.path.abspath(__file__))+'/../../../../unreal/Source/shrine/textures');fresh();J=pickle.load(open(f'{W}/tex/stones.pkl','rb'));RES=4096;rng=np.random.default_rng(3);S=bpy.context.scene
TRI=dict(step=600,step_shrine=720,flag=330,block=220);AX={0:(0,1),1:(0,2),2:(0,2),3:(1,2),4:(1,2),5:(0,1)}
def mk(name,v,f):
    m=bpy.data.meshes.new(name);m.vertices.add(len(v));m.vertices.foreach_set('co',v.astype(np.float32).ravel());m.loops.add(f.size);m.loops.foreach_set('vertex_index',f.astype(np.int32).ravel());m.polygons.add(len(f));m.polygons.foreach_set('loop_start',np.arange(0,f.size,3,dtype=np.int32));m.update(calc_edges=True);m.shade_smooth();return m
ST=[]
for i,j in enumerate(J):
    v=j['v'].astype(np.float64);v[:,1]*=-1;f=j['f'];a,b,c=v[f[:,0]],v[f[:,1]],v[f[:,2]]
    if np.einsum('ij,ij->i',a,np.cross(b,c)).sum()<0:f=f[:,::-1]
    p=v+rng.uniform(0,9,3);tint=(rng.uniform(0,1),rng.uniform(0,1));kd=j['kind']
    o=bpy.data.objects.new('q',mk('q',v,f));S.collection.objects.link(o);d=o.modifiers.new('d','DECIMATE');d.ratio=min(1,TRI[kd]*(.55+.45*min(2,np.ptp(v[:,0])*np.ptp(v[:,1])/.7))/len(f));dg=bpy.context.evaluated_depsgraph_get();q=bpy.data.meshes.new_from_object(o.evaluated_get(dg));bpy.data.objects.remove(o)
    # which side of the stone a triangle belongs to is read from a light copy, so chips do not tear the texture apart
    lv=[tuple(x.co) for x in q.vertices];lf=[tuple(x.vertices) for x in q.polygons];nn=np.array([tuple(x.normal) for x in q.polygons]);B_=BVHTree.FromPolygons(lv,lf);sc=np.stack([nn[:,2]*1.35,-nn[:,1],nn[:,1],nn[:,0],-nn[:,0],-nn[:,2]-.3],1);lc=sc.argmax(1);cen=v[f].mean(1)
    cl=lc[[B_.find_nearest(Vector(x))[2] for x in cen]]
    k=np.ones(len(f),bool)
    if not kd.startswith('step'):k&=v[f][:,:,2].max(1)>-j['th']+.012
    if kd=='block':k&=~((cl==2)&(cen[:,2]<-.12))
    f,cl=f[k],cl[k];u,iv=np.unique(f,return_inverse=True);ST.append(dict(v=v[u],p=p[u],tint=tint,f=iv.reshape(-1,3),cl=cl,kind=kd));[bpy.data.meshes.remove(m) for m in list(bpy.data.meshes)]
print('stones ready',sum(len(s['f']) for s in ST),flush=True)
def pack(R,mg):
    def go(sc):
        x=y=mg;hh=0;P={}
        for k,w,h in R:
            w,h=w*sc+mg,h*sc+mg
            if x+w>1:x=mg;y+=hh;hh=0
            if y+h>1 or w>1:return None
            P[k]=(x,y);x+=w;hh=max(hh,h)
        return P
    a,b=.01,1
    for _ in range(30):
        c=(a+b)/2
        if go(c):a=c
        else:b=c
    return a,go(a)
src=open(HERE+'/06_stones_bake.py',encoding='utf8').read();src=src[src.index('# dense material'):src.index("H.data.materials.clear();H.data.materials.append(m)")].rstrip(';');exec(src)     # the same painted stone material as the light version
ti=n('ShaderNodeTexImage');N.active=ti;w=bpy.data.worlds.new('w');S.world=w;done=[]
for aname,kinds in(('stones_stairs',dict(stairs_path='step',stairs_shrine='step_shrine')),('stones_floor',dict(flagstones='flag',masonry='block'))):
    I=[i for i,s in enumerate(ST) if s['kind'] in kinds.values()];nv=0;V=[];P_=[];TT=[];F=[];CL=[];SI=[]
    for q,i in enumerate(I):
        s=ST[i];V.append(s['v']+np.array([(q%12)*2.3,(q//12)*1.8,0]));P_.append(s['p']);TT.append(np.tile([*s['tint'],0],(len(s['v']),1)));F.append(s['f']+nv);CL.append(s['cl']);SI.append(np.full(len(s['f']),i));nv+=len(s['v'])
    V,P_,TT,F,CL,SI=map(np.concatenate,(V,P_,TT,F,CL,SI));L_=np.concatenate([ST[i]['v'] for i in I]);lp=L_[F];uv=np.zeros((len(F),3,2))
    for k,(i,j) in AX.items():q=CL==k;uv[q]=lp[q][:,:,[i,j]]*np.array([-1 if k in(2,4,5) else 1,1])
    kd=np.array([s['kind'] for s in ST])[SI];small=np.ones(len(F));small[(kd=='block')&(CL!=1)]=.35;small[(kd=='flag')&(CL!=0)]=.5;small[(kd!='flag')&(CL==2)]=.25;small[CL==5]=.2;uv*=small[:,None,None];key=SI*8+CL;od=np.argsort(key,kind='stable');ks,st=np.unique(key[od],return_index=True);G_=dict(zip(ks,np.split(od,st[1:])));R=[]
    for k,q in G_.items():
        u=uv[q];mn=u.min((0,1));wh=u.max((0,1))-mn;u=u-mn
        if wh[1]>wh[0]:u=np.stack([wh[1]-u[...,1],u[...,0]],-1);wh=wh[::-1]
        uv[q]=u;R.append((k,wh[0],wh[1]))
    R.sort(key=lambda r:-r[2]);sc,PK=pack(R,8/RES);print(aname,len(F),'triangles, pixels per metre',round(sc*RES),flush=True)
    for k,(x,y) in PK.items():uv[G_[k]]=uv[G_[k]]*sc+np.array([x,y])
    me=mk(aname,V,F);me.uv_layers.new(name='UVMap').data.foreach_set('uv',uv.astype(np.float32).ravel())
    for a_,d_ in(('p',P_),('tint',TT)):me.attributes.new(a_,'FLOAT_VECTOR','POINT').data.foreach_set('vector',d_.astype(np.float32).ravel())
    H=bpy.data.objects.new(aname,me);S.collection.objects.link(H);me.materials.append(m);bpy.ops.object.select_all(action='DESELECT');H.select_set(True);bpy.context.view_layer.objects.active=H;S.render.bake.use_selected_to_active=False;S.render.bake.margin=10;IM={}
    for k,typ,spp,sh,data in(('col','EMIT',8,em,False),('nor','NORMAL',8,bs,True),('rough','ROUGHNESS',4,bs,True),('ao','AO',48,bs,True)):
        for l in list(out.inputs[0].links):L.remove(l)
        L.new(sh.outputs[0],out.inputs[0]);r=RES if k in('col','nor') else RES//2;i=bpy.data.images.new(aname+k,r,r,is_data=data);ti.image=i;S.cycles.samples=spp;bpy.ops.object.bake(type=typ);i.filepath_raw=f'{W}/hi/{aname}_{k}.png';i.file_format='PNG';i.save();bpy.data.images.remove(i);print('baked',aname,k,flush=True)
    bpy.data.objects.remove(H);cnt=0;o0=np.cumsum([0]+[len(ST[i]['v']) for i in I]);W_=np.empty_like(L_)
    for q,i in enumerate(I):                                                          # back to their places
        j=J[i];e=j['ex'];X=Vector((e[0],-e[1],0));Y=Vector((e[1],e[0],0));M_=np.array([X,Y,(0,0,1)]).T@np.array(Matrix.Rotation(math.radians(j['tilt'][0]),3,'Y')@Matrix.Rotation(math.radians(j['tilt'][1]),3,'X'));W_[o0[q]:o0[q+1]]=(M_@ST[i]['v'].T).T+np.array(B(j['origin'][0],j['y'],j['origin'][1]))
    for nm,kk in kinds.items():
        q=kd==kk;u,iv=np.unique(F[q],return_inverse=True);mm=mk(nm,W_[u],iv.reshape(-1,3));mm.uv_layers.new(name='UVMap').data.foreach_set('uv',uv[q].astype(np.float32).ravel());done.append((nm,mm));print('HI',nm,len(mm.polygons),flush=True)
for o in list(bpy.data.objects):bpy.data.objects.remove(o)
for nm,mm in done:S.collection.objects.link(bpy.data.objects.new(nm,mm))
bpy.ops.outliner.orphans_purge(do_recursive=True);bpy.context.preferences.filepaths.save_version=0;bpy.ops.wm.save_as_mainfile(filepath=f'{W}/hi/stones.blend')
