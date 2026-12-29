# Puts the pieces of drape.py and forge.py on him: hems, frayed threads, weights on his own bones, pictures. Writes <out>/parts.bin, parts.json and the pictures; pack.mjs makes the glb of them.
#   python build.py <folder of the pieces> <out> [size of the pictures, 2048]
import sys,os,json,time,numpy as np;HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,HERE)
from glb import Glb;from PIL import Image;from scipy.spatial import cKDTree;from scipy.ndimage import gaussian_filter as G2,distance_transform_edt,map_coordinates
IN,OUT=sys.argv[1:3];SZ=int(sys.argv[3])if len(sys.argv)>3 else 2048;os.makedirs(OUT,exist_ok=True);T0=time.time();say=lambda*a:print(round(time.time()-T0,1),*a,flush=True)
ROOT=os.path.join(HERE,'../../../..');S=1.8/1.9;ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((np.asarray(x,np.float32)-a)/(b-a),0,1));unit=lambda v:v/(np.linalg.norm(v,axis=-1,keepdims=True)+1e-12);mix=lambda a,b,t:a+(b-a)*t
g=Glb(os.path.join(ROOT,'game/vista/assets/hero/hero-old.glb'));OLD=g.parts();names,_=g.joints();ji={n:i for i,n in enumerate(names)};NJ=len(names)
assert[p['name']for p in OLD[:3]]==['hero_cloth','hero_sleeves','hero_cloth'],'hero-old.glb is not the painted game\'s hero (body, sleeve, cape), the one ../build.mjs writes'
def dense(q):W=np.zeros((len(q['P']),NJ),np.float32);np.add.at(W,(np.arange(len(q['P']))[:,None],q['J']),q['W']);return W
def noise(P,f,seed):
    r=np.random.default_rng(seed).normal(size=(32,32,32)).astype(np.float32);Q=np.asarray(P,np.float32)*f+100;i=np.floor(Q).astype(int);t=Q-i;t=t*t*(3-2*t);o=0
    for a in(0,1):
        for b in(0,1):
            for c in(0,1):o=o+r[(i[...,0]+a)%32,(i[...,1]+b)%32,(i[...,2]+c)%32]*(t[...,0]if a else 1-t[...,0])*(t[...,1]if b else 1-t[...,1])*(t[...,2]if c else 1-t[...,2])
    return o
def normals(P,F):n=np.zeros_like(P);c=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]);[np.add.at(n,F[:,k],c)for k in range(3)];return unit(n)
# ---- the old body lends his weights, and nothing of it stays: what is below the hood and the shoulders comes from tailor.py and cobbler.py
body=OLD[0];lin=lambda c:np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4)
import io;im=g.j['images'][0];v=g.j['bufferViews'][im['bufferView']];tex=np.asarray(Image.open(io.BytesIO(g.bin[v.get('byteOffset',0):v.get('byteOffset',0)+v['byteLength']])).convert('RGB'))/255.
C=body['P'][body['I']].mean(1);u=body['U'][body['I']].mean(1)%1;col=tex[(u[:,1]*2047).astype(int),(u[:,0]*2047).astype(int)];red=(col[:,0]>1.7*col[:,1])&(col[:,0]>.13);x,y,z=C.T
A=np.array([.19,1.455,.029]);D=unit(np.array([.303,1.226,.027])-A);al=(C-A)@D;ra=np.linalg.norm(C-A-al[:,None]*D,axis=1)# along his left upper arm, and how far off it
gone=(red&(y>1.215)&(np.abs(x)<.30))|(y>1.475)|((x>.055)&(y>1.235)&((ra>.066)|(y>1.44))&~((x<.135)&(y<1.372)))|((np.hypot(x-.098,y-1.415)<.056)&(z>.09))
ALL_=os.path.exists(f'{IN}/tabard.npz');keep=body['I'][~gone]if not ALL_ else body['I'][:0];say('old body keeps',len(keep),'of',len(body['I']))
WB=dense(body);rv=np.unique(body['I'][red&(y>1.2)]);bv=np.unique(body['I'][~red&(x>.1)&(y>1.2)&(ra>.06)]);HOOD=rv[body['P'][rv,1]>1.46];MANT=rv[body['P'][rv,1]<1.60]
def near(P,src,W,k=10):d,i=cKDTree(src).query(P,k);w=1/(d+.004)**2;w/=w.sum(1,keepdims=True);return (W[i]*w[...,None]).sum(1)
REST=np.array(json.load(open(os.path.join(ROOT,'game/vista/assets/hero/hero.json')))['cape']['rest']).reshape(13,13,3)
def capeW(cr):# weights on the forty-nine bones of the cape's sheet, two points of it to a bone
    c=np.clip(cr[:,0]/2,0,5.9999);r=np.clip(cr[:,1]/2,0,5.9999);C,R=c.astype(int),r.astype(int);f,h=c-C,r-R;W=np.zeros((len(cr),NJ),np.float32);k=np.arange(len(cr))
    for a,b,w in((0,0,(1-f)*(1-h)),(1,0,f*(1-h)),(0,1,(1-f)*h),(1,1,f*h)):W[k,[ji[f'cape_{p}_{q}']for p,q in zip(C+a,R+b)]]+=w
    return W
def place(P):# which spot of the sheet lies behind a point
    r=np.clip((1.374-P[:,1])/.09633,0,11.99);i=r.astype(int);row=REST[i]*(1-(r-i))[:,None,None]+REST[np.minimum(i+1,12)]*(r-i)[:,None,None];d=np.hypot(row[...,0]-P[:,None,0],row[...,2]-P[:,None,2]);w=np.exp(-(d-d.min(1,keepdims=True))**2/.0004)*np.exp(-d/.02+d.min(1,keepdims=True)/.02);return np.stack([(w*np.arange(13)).sum(1)/w.sum(1),r],1)
def spread(F,n,W,it):# evens weights out along the cloth
    from scipy.sparse import coo_matrix;e=np.concatenate([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]);e=np.concatenate([e,e[:,::-1]]);M=coo_matrix((np.ones(len(e),np.float32),(e[:,0],e[:,1])),(n,n)).tocsr();M.data[:]=1;d=np.asarray(M.sum(1)).ravel()[:,None]
    for _ in range(it):W=.4*W+.6*(M@W)/d
    return W
def gentle(P,F,s,K):# from fast to free only so quickly that no thread is overstretched
    e=np.concatenate([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]);l=np.linalg.norm(P[e[:,0]]-P[e[:,1]],axis=1)*K
    for _ in range(200):
        o=s.copy();np.minimum.at(s,e[:,0],s[e[:,1]]+l);np.minimum.at(s,e[:,1],s[e[:,0]]+l)
        if np.abs(o-s).max()<1e-4:break
    return s
# creases pressed into the wool by hand: where they run (across the cloth, down the cloth), how wide, how deep in metres. The simulation gives the big folds, these the ones a real cloak keeps
CREASE={'skirt':(30,2.6,.30,.0030),'coat':(26,3.0,.30,.0034),'scarlet':(8,4,.28,.0026),'tabard':(7,4,.28,.0030),'hood':(9,3.2,.36,.0070),'cape':(26,1.9,.34,.0080),'tier':(24,2.2,.34,.0060),'mantle':(26,3.2,.30,.0034),'over':(24,3.2,.30,.0034)};# what the sculptor's thumb does afterwards: crumples smaller than (cells) are rubbed out, folds of a hand's breadth are pressed deeper by so much (or, below nothing, flattened)
THUMB={'jerkin':(.9,4,.35),'sleeve_l':(.8,4,.45),'sleeve_r':(.8,4,.45),'breech_l':(.8,4,.45),'breech_r':(.8,4,.45),'shaft_l':(.9,4.5,1.0),'shaft_r':(.9,4.5,1.0),'skirt':(1.0,5,.35),'coat':(1.0,5,.35),'scarlet':(.9,4,.30),'tabard':(.9,4,.35),'hood':(1.15,5,-.35),'mantle':(1.25,4.5,.75),'over':(1.25,4.5,.75),'cowl':(1.1,3.6,.55),'cape':(.9,5,.75),'tier':(.8,5,.60)}
BACK={'mantle':1.7,'over':1.7}# at his back the folds of the shoulder cloth are pressed so much deeper: the game sees him from behind and from above
def thumb(X,k,ring):from scipy.ndimage import gaussian_filter as G;a,b,m=THUMB[k];md=['nearest','wrap'if ring else'nearest'];f=lambda s:np.stack([G(X[...,i],(s*.8,s),mode=md)for i in range(3)],-1);A=f(a);m=m*(1+BACK.get(k,0)*ss(.0,-.07,X[...,2:3]));return A+m*(A-f(b))
SHEETS='abcdel'if ALL_ else'abc';KIND=dict(hood=0,mantle=1,over=2,cape=4,tier=5,skirt=10,coat=11,scarlet=12,tabard=13)
def crease(name,col,v,fine=1.):
    a,b,w,d=CREASE[name];k=KIND[name];c=col+.018*noise(np.stack([col*7,v*9,0*v+k],-1),1,61);n=noise(np.stack([c*a*fine,v*b*fine**.5,0*v+k*3.1],-1),1,62+int(fine*3));return np.exp(-(n/w)**2)*ss(-.45,.55,noise(np.stack([col*a*.6*fine,v*b*1.7,0*v+k*1.7],-1),1,63))
L=[]# the finished pieces
def piece(name,sheet,P,F,uv,W,sway=None,group=0,N=None,**a):
    n=len(P);U1=np.zeros((n,2),np.float32)
    if sway is not None:U1[:,0]=group+np.clip(sway,0,.98)*(sway>.004);U1[:,1]=(P@np.array([.5,.7,.3]))
    L.append(dict(name=name,sheet=sheet,P=P.astype(np.float32),F=F.astype(np.int64),N=(normals(P,F)if N is None else N).astype(np.float32),uv=np.asarray(uv,np.float32),W=W.astype(np.float32),U1=U1,a={k:np.broadcast_to(np.asarray(v,np.float32),(n,)).copy()for k,v in a.items()}))
# ---- the pieces (shape.py). What did not change since last time is not made again; every sheet of pictures is painted by a program of its own
import pickle,hashlib,glob,subprocess,re
key=hashlib.sha1(b''.join(open(os.path.join(HERE,f),'rb').read()for f in('build.py','shape.py','below.py','shade.py','glb.py'))+repr([(f,os.path.getmtime(f))for f in sorted(glob.glob(f'{IN}/*.npz'))if'.cut.'not in f]).encode()).hexdigest();CACHE=f'{OUT}/shape.pkl';SHEET=os.environ.get('SHEET')
old_=pickle.load(open(CACHE,'rb'))if os.path.exists(CACHE)else{}
if SHEET or old_.get('key')==key:L=old_['L']
else:
    if os.environ.get('SHADE'):L=pickle.load(open(f'{OUT}/raw.pkl','rb'));rng=np.random.default_rng(4)
    else:exec(open(os.path.join(HERE,'shape.py'),encoding='utf-8').read())
    exec(open(os.path.join(HERE,'shade.py'),encoding='utf-8').read());pickle.dump(dict(key=key,L=L),open(CACHE,'wb'),protocol=4)
# ---- every sheet of pictures: where the pieces lie on it
DENS={'foot_l':1.5,'foot_r':1.5,'glove_l':1.7,'glove_r':1.7,'shaft_l':1.15,'shaft_r':1.15,'cuff_l':1.15,'cuff_r':1.15,'hoop':1.2,'cage':1.6,'band':1.2,'pouch':1.4,'tabard':1.5,'scarlet':1.15,'jerkin':1.05,'skirt':.9,'coat':1.05,'breech_l':.9,'breech_r':.9,'mask':2.6,'boss':2.6,'strap':1.4,'plate':1.5,'back':1,'rivet':1,'under':1}
def pack(ps):
    B=[];[B.append((p,DENS.get(p['name'],DENS.get(re.match('[a-z]+',p['name'])[0],1))))for p in ps]
    box=[((p['uv'].max(0)-p['uv'].min(0))*k,p,k)for p,k in B];box.sort(key=lambda b:-b[0][1]);lo,hi=.3,4.
    def fit(size,put=False):
        g_=.011*size;sky=[(0.,0.,size)]
        for wh,p,k in box:# lowest place that is wide enough, turned if it lies better so
            best=None
            for tr in(0,1):
                w,h=(wh if not tr else wh[::-1])+g_
                for i,(sx,sy,sw)in enumerate(sky):
                    if sx+w>size:continue
                    yy=0;r=w;j=i
                    while r>1e-9 and j<len(sky):yy=max(yy,sky[j][1]);r-=sky[j][2];j+=1
                    if r>1e-6 or yy+h>size:continue
                    if best is None or yy+h<best[0]:best=(yy+h,sx,yy,w,h,tr)
            if best is None:return False
            t,sx,yy,w,h,tr=best;new=[]
            for(a,b,c)in sky:
                if a+c<=sx+1e-9 or a>=sx+w-1e-9:new.append((a,b,c));continue
                if a<sx:new.append((a,b,sx-a))
                if a+c>sx+w:new.append((sx+w,b,a+c-sx-w))
            new.append((sx,yy+h,w));sky=sorted(new)
            if put:o=(p['uv']-p['uv'].min(0))*k;o=o[:,::-1]if tr else o;p['at']=(o+[sx+g_/2,yy+g_/2])/size;p['turned']=tr;p['px']=SZ/size*k
        return True
    for _ in range(16):
        m=(lo+hi)/2
        if fit(m):hi=m
        else:lo=m
    fit(hi,True);return hi
def raster(ps,keys):
    H={k:np.zeros((SZ,SZ)+((3,)if k in'PN'else(2,)if k=='uv'else()),np.float32)for k in keys};ID=np.full((SZ,SZ),-1,np.int16)
    for pi,p in enumerate(ps):
        T=p['at'][p['F']]*SZ-.5;A=np.concatenate([(p['P'],p['N'],p['uv'])['P N uv'.split().index(k)].reshape(len(p['P']),-1)if k in('P','N','uv')else p['a'].get(k,np.zeros(len(p['P'])))[:,None]for k in keys],1);A=A[p['F']];lo=np.maximum(np.floor(T.min(1)).astype(int),0);hi=np.minimum(np.ceil(T.max(1)).astype(int),SZ-1);dt=(T[:,1,0]-T[:,0,0])*(T[:,2,1]-T[:,0,1])-(T[:,2,0]-T[:,0,0])*(T[:,1,1]-T[:,0,1])
        for f in np.flatnonzero(np.abs(dt)>1e-6):
            x0,y0=lo[f];x1,y1=hi[f]
            if x1<x0 or y1<y0:continue
            X,Y=np.meshgrid(np.arange(x0,x1+1),np.arange(y0,y1+1));a,b,c=T[f];u=((X-a[0])*(c[1]-a[1])-(c[0]-a[0])*(Y-a[1]))/dt[f];v=((b[0]-a[0])*(Y-a[1])-(X-a[0])*(b[1]-a[1]))/dt[f];m=(u>-.02)&(v>-.02)&(u+v<1.02)
            if not m.any():continue
            yy,xx=Y[m],X[m];u,v=u[m][:,None],v[m][:,None];r=A[f,0]*(1-u-v)+A[f,1]*u+A[f,2]*v;ID[yy,xx]=pi;o=0
            for k in keys:
                if k in('P','N'):H[k][yy,xx]=r[:,o:o+3];o+=3
                elif k=='uv':H[k][yy,xx]=r[:,o:o+2];o+=2
                else:H[k][yy,xx]=r[:,o];o+=1
    H['id']=ID;return H
def photo(n):return lin(np.asarray(Image.open(f'{HERE}/src/{n}.webp').convert('RGB'))/255.).astype(np.float32)
def smp(im,u,v):h,w=im.shape[:2];x=(u%1)*w-.5;y=(v%1)*h-.5;return np.stack([map_coordinates(im[...,c],[y,x],order=1,mode='grid-wrap')for c in range(im.shape[2])],-1)if im.ndim==3 else map_coordinates(im,[y,x],order=1,mode='grid-wrap')
lum=lambda c:c@np.array([.2126,.7152,.0722],np.float32)
def finish(sheet,H,col,h,ro,me,px,ns=1.):# px: pixels to a metre at every texel. h: relief in metres. glTF: green points up in the picture
    m=H['id']>=0;i=distance_transform_edt(~m,return_distances=False,return_indices=True);f=lambda a:a[i[0],i[1]]
    h=f(h.astype(np.float32));gy,gx=np.gradient(h);k=f(px.astype(np.float32))*ns;n=unit(np.stack([-gx*k,gy*k,np.ones_like(gx)],-1));n[...,:2]=np.clip(n[...,:2],-.8,.8);n=unit(n)
    srgb=lambda c:np.where(c<=.0031308,c*12.92,1.055*np.maximum(c,1e-9)**(1/2.4)-.055);w=lambda n_,a:Image.fromarray((np.clip(a,0,1)*255+.5).astype(np.uint8)).save(f'{OUT}/{sheet}_{n_}.png',compress_level=1)
    w('color',srgb(f(np.clip(col,0,1))));w('normal',n*.5+.5);w('orm',np.stack([f(np.clip(H['ao'],0,1)),np.clip(f(ro),.05,1),np.clip(f(me),0,1)],-1))
if SHEET:
    exec(open(os.path.join(HERE,'paint.py'),encoding='utf-8').read());pickle.dump({p['name']:p['at']for p in L if p['sheet']==SHEET},open(f'{OUT}/{SHEET}.at','wb'));sys.exit()
runs=[subprocess.Popen([sys.executable]+sys.argv,env={**os.environ,'SHEET':s})for s in SHEETS]
if any([r.wait()for r in runs]):sys.exit('a sheet of pictures failed')
for s in SHEETS:
    at=pickle.load(open(f'{OUT}/{s}.at','rb'))
    for p in L:
        if p['name']in at:p['at']=at[p['name']]
def top4(W):j=np.argsort(-W,1)[:,:4];w=np.take_along_axis(W,j,1);w=np.where(w<.004,0,w);w/=w.sum(1,keepdims=True);return np.where(w>0,j,0).astype(np.uint8),w.astype(np.float32)
blob=bytearray();meta={'parts':[],'keep':None}
def put(a):o=len(blob);blob.extend(a.tobytes());blob.extend(b'\0'*(-len(blob)%4));return[o,a.dtype.name,list(a.shape)]
for s in SHEETS:
    ps=[p for p in L if p['sheet']==s];P=np.concatenate([p['P']for p in ps]);n=np.cumsum([0]+[len(p['P'])for p in ps]);F=np.concatenate([p['F']+o for p,o in zip(ps,n)]);J,W=top4(np.concatenate([p['W']for p in ps]));meta['parts'].append(dict(sheet=s,P=put(P),N=put(unit(np.concatenate([p['N']for p in ps])).astype(np.float32)),U=put(np.concatenate([p['at']for p in ps]).astype(np.float32)),H=put(np.concatenate([p['U1']for p in ps])),J=put(J),W=put(W),I=put(F.astype(np.uint32).ravel()),n=len(P),t=len(F)))
meta['keep']=put(keep.astype(np.uint32).ravel());open(f'{OUT}/parts.bin','wb').write(blob);json.dump(meta,open(f'{OUT}/parts.json','w'));say('done',[(p['sheet'],p['n'],p['t'])for p in meta['parts']])
