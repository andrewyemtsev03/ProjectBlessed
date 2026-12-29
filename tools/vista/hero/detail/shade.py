# How much light gets to every point between the folds, and whether it is rounded out or in. Read by build.py after shape.py.
# ---- light that does not get in between the folds: forty rays from every point
import bpy;from mathutils.bvhtree import BVHTree
def tree(names):
    V=[];F=[];n=0
    for p in L:
        if p['name']in names or p['name'].rstrip('0123')in names or p['name'][:5]in names:k=p['a'].get('thread',np.zeros(len(p['P'])))>0;f=p['F'][~k[p['F'][:,0]]];V.append(p['P']);F.append(f+n);n+=len(p['P'])
    return BVHTree.FromPolygons(np.concatenate(V).tolist(),np.concatenate(F).tolist())
q=rng.normal(size=(400,3));q=unit(q)[:44];ALL=tree({'hood','mantle','over','cowl','under','cape','tier','plate','back','boss','strap','mask'});LOW=tree({'mantle','over'}|{p['name']for p in L if p['sheet']in'de'})if ALL_ else None;BELOW={'d':.055,'e':.075};CAPE=tree({'cape','tier','mantle','over'})
# (slow, so eight programs share the points between them)
def shade(p,part,of):
    B=CAPE if p['sheet']=='b'else LOW if p['sheet']in'del'else ALL;n=p['N'];P=p['P']+n*.0012;R=unit(q[None]+n[:,None]*1.02);far={'c':.05,**BELOW}.get(p['sheet'],.085);h=np.empty((len(range(part,len(P),of)),len(q)),np.float32);cast=B.ray_cast
    for j,i in enumerate(range(part,len(P),of)):
        o=P[i];h[j]=[1. if(d:=cast(o,r,far)[3])is None else d/far for r in R[i]]
    return np.sqrt(h).mean(1)
if os.environ.get('SHADE'):j=int(os.environ['SHADE']);pickle.dump([shade(p,j,8)for p in L],open(f'{OUT}/shade{j}.pkl','wb'),protocol=4);sys.exit()
pickle.dump(L,open(f'{OUT}/raw.pkl','wb'),protocol=4)
if any([r.wait()for r in[subprocess.Popen([sys.executable]+sys.argv,env={**os.environ,'SHADE':str(j)})for j in range(8)]]):sys.exit('no light')
LIGHT=[pickle.load(open(f'{OUT}/shade{j}.pkl','rb'))for j in range(8)]
for i_,p in enumerate(L):
    n=p['N'];P=p['P'];ao=np.empty(len(p['P']),np.float32)
    for j in range(8):ao[j::8]=LIGHT[j][i_]
    p['a']['ao']=ao;F=p['F'];m=p['a'].get('thread',np.zeros(len(P)))>0
    # rounded outward or inward here: what rubs and what gathers dirt
    e=np.concatenate([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]);dv=p['P'][e[:,1]]-p['P'][e[:,0]];l2=(dv**2).sum(1)+1e-9;k=((n[e[:,1]]-n[e[:,0]])*dv).sum(1)/l2;c=np.zeros(len(P));w=np.zeros(len(P));[(np.add.at(c,e[:,j],k),np.add.at(w,e[:,j],1))for j in(0,1)];p['a']['bend']=np.clip(spread(F,len(P),(c/np.maximum(w,1))[:,None],2)[:,0],-200,200)
say('shade')
