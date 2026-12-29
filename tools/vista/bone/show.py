# A picture of a thing with several materials, lying flat, as a reference for painting its grown version.   python -I show.py plain.glb out.png WxH az,el,roll,cx,cy,cz,height
import sys,os,numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from look import glb,view,raster
from PIL import Image
j,acc,img=glb(sys.argv[1]);W,H=map(int,sys.argv[3].split('x'));az,el,roll,*c,h=map(float,sys.argv[4].split(','));S=2;W*=S;H*=S;parts=[]
def walk(i,o):
 n=j['nodes'][i];t=np.array(n.get('translation',[0,0,0]))+o
 if 'mesh' in n:parts.extend((q,t) for q in j['meshes'][n['mesh']]['primitives'])
 [walk(k,t) for k in n.get('children',[])]
[walk(i,np.zeros(3)) for i in j['scenes'][j.get('scene',0)]['nodes']]
Ps,Ns,Us,Is,Ts,own=[],[],[],[],[],[];o=0
for k,(q,t) in enumerate(parts):
 A=q['attributes'];P=acc(A['POSITION'])+t;I=acc(q['indices']).ravel().astype(int).reshape(-1,3);Ps.append(P);Ns.append(acc(A['NORMAL']));Us.append(acc(A['TEXCOORD_0']));Is.append(I+o);o+=len(P);own+=[k]*len(I);m=j['materials'][q['material']];g=m['pbrMetallicRoughness'];src=lambda x:j['textures'][x['index']].get('source',j['textures'][x['index']].get('extensions',{}).get('EXT_texture_webp',{}).get('source'));Ts.append({a:np.array(img(src(x)).convert('RGB')) for a,x in(('base',g.get('baseColorTexture')),('orm',g.get('metallicRoughnessTexture')),('normal',m.get('normalTexture'))) if x})
P,N,U,I=(np.concatenate(v) for v in(Ps,Ns,Us,Is));P=P.astype('f8');own=np.array(own);a,e,r=np.radians([az,el,roll]);f=np.array([np.sin(a)*np.cos(e),np.sin(e),np.cos(a)*np.cos(e)]);rt=np.cross([0,1,0],f);rt/=np.linalg.norm(rt);up=np.cross(f,rt);rt,up=rt*np.cos(r)+up*np.sin(r),up*np.cos(r)-rt*np.sin(r);Q=P-c;k=H/h;T,_,_=raster(np.stack([W/2+Q@rt*k,H/2-Q@up*k,Q@f*k],1),I,W,H);T=T.reshape(H,W);out=np.full((H,W,3),205,'u1')
for i,t in enumerate(Ts):v=view(P,N,U,I,t,az,el,roll,np.array(c),h,W,H);m=(T>=0)&(own[np.maximum(T,0)]==i);out[m]=np.clip((v[m]/255.)**.8*255,0,255)
Image.fromarray(out).resize((W//S,H//S),Image.LANCZOS).save(sys.argv[2])
