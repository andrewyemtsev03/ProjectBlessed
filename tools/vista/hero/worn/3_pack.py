# Writes what the game loads: one file per slot and the list of what each hides.   python 3_pack.py W [side of the pictures, 1024]    W/worn_<slot>.npz, W/<piece>_*.png, W/hide.json -> game/vista/assets/hero/worn/iron_<slot>.glb, worn.json
# Plain meshes with JOINTS_0 and WEIGHTS_0 and no skeleton: the numbers are places in worn.json's joints, which are the hero's own. The left and the right of a pair are one mesh.
import sys,os,io,json,struct,numpy as np;from PIL import Image;from hero import hero
W=sys.argv[1];SIDE=int(sys.argv[2]) if len(sys.argv)>2 else 1024;TO=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../../game/vista/assets/hero/worn/');os.makedirs(TO,exist_ok=True);NAMES=hero()[1];ID={'head':'iron_helm','chest':'iron_cuirass','hands':'iron_gauntlets','legs':'iron_legplates','boots':'iron_boots'}
def webp(p,q,normal=False):
    i=Image.open(p).convert('RGB').resize((SIDE,SIDE),Image.LANCZOS)
    if normal:n=np.asarray(i).astype(float)/127.5-1;n/=np.linalg.norm(n,axis=2,keepdims=True)+1e-9;i=Image.fromarray(((n+1)*127.5).round().astype('u1'))
    o=io.BytesIO();i.save(o,'WEBP',quality=q,method=6);return o.getvalue()
for slot,id_ in ID.items():
    z=np.load(f'{W}/worn_{slot}.npz');n=len({k.split('_')[0] for k in z.files});kinds={}
    for i in range(n):kinds.setdefault(str(z[f'{i}_k']),[]).append(i)
    B=bytearray();js={'asset':{'version':'2.0','generator':'tools/vista/hero/worn/3_pack.py'},'extensionsUsed':['EXT_texture_webp'],'extensionsRequired':['EXT_texture_webp'],'scene':0,'scenes':[{'nodes':[]}],'nodes':[],'meshes':[],'materials':[],'textures':[],'images':[],'accessors':[],'bufferViews':[],'buffers':[{}]}
    def view(b,target=None):
        while len(B)%4:B.append(0)
        v={'buffer':0,'byteOffset':len(B),'byteLength':len(b)};B.extend(b)
        if target:v['target']=target
        js['bufferViews'].append(v);return len(js['bufferViews'])-1
    def acc(a,ct,ty,target,**k):js['accessors'].append({'bufferView':view(a.tobytes(),target),'componentType':ct,'count':len(a) if ty!='SCALAR' else a.size,'type':ty,**k});return len(js['accessors'])-1
    for kind,L in kinds.items():
        P,N,U,WT,I,o=[],[],[],[],[],0
        for i in L:p=z[f'{i}_P'];P.append(p);N.append(z[f'{i}_N']);U.append(z[f'{i}_U']);WT.append(z[f'{i}_W']);I.append(z[f'{i}_I']+o);o+=len(p)
        P,N,U,WT,I=(np.concatenate(q) for q in(P,N,U,WT,I));J=np.argsort(-WT,1)[:,:4];w=np.take_along_axis(WT,J,1);w/=w.sum(1,keepdims=True);J[w<=0]=0
        assert np.isfinite(P).all() and np.isfinite(N).all() and I.max()<len(P);t=len(js['textures'])
        for k,q in(('color',88),('normal',90),('orm',86)):js['images'].append({'bufferView':view(webp(f'{W}/{kind}_{k}.png',q,k=='normal')),'mimeType':'image/webp','name':kind+'_'+k});js['textures'].append({'extensions':{'EXT_texture_webp':{'source':len(js['images'])-1}}})
        js['materials'].append({'name':'worn_'+kind,'pbrMetallicRoughness':{'baseColorTexture':{'index':t},'metallicRoughnessTexture':{'index':t+2}},'normalTexture':{'index':t+1}})
        js['meshes'].append({'name':'worn_'+kind,'primitives':[{'attributes':{'POSITION':acc(P.astype('<f4'),5126,'VEC3',34962,min=P.min(0).tolist(),max=P.max(0).tolist()),'NORMAL':acc(N.astype('<f4'),5126,'VEC3',34962),'TEXCOORD_0':acc(U.astype('<f4'),5126,'VEC2',34962),'JOINTS_0':acc(J.astype('u1'),5121,'VEC4',34962),'WEIGHTS_0':acc(w.astype('<f4'),5126,'VEC4',34962)},'indices':acc(I.astype('<u4').ravel(),5125,'SCALAR',34963),'material':len(js['materials'])-1}]})
        js['nodes'].append({'name':'worn_'+kind,'mesh':len(js['meshes'])-1});js['scenes'][0]['nodes'].append(len(js['nodes'])-1)
    while len(B)%4:B.append(0)
    js['buffers'][0]['byteLength']=len(B);h=json.dumps(js,separators=(',',':')).encode();h+=b' '*(-len(h)%4);open(TO+id_+'.glb','wb').write(struct.pack('<4sII',b'glTF',2,28+len(h)+len(B))+struct.pack('<I4s',len(h),b'JSON')+h+struct.pack('<I4s',len(B),b'BIN\0')+B)
    print(id_,list(kinds),os.path.getsize(TO+id_+'.glb')//1024,'KB')
h=json.load(open(W+'/hide.json'));json.dump({'joints':NAMES,**h},open(TO+'worn.json','w',newline='\n'),separators=(',',':'))
