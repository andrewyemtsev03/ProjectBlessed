# The shared pictures: every generated piece gets its cell, colours are brought into one family, and the metal is made metal. python 04_atlas.py [bone|hand|metal|carved|root ..] -> W/tex/<atlas>_col|nor|orm.png
import os,sys,json,numpy as np,cv2
from PIL import Image
W=os.environ['W'];AT=json.load(open(W+'/models/atlas.json'));os.makedirs(W+'/tex',exist_ok=True)
lin=lambda c:np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4).astype(np.float32);srgb=lambda c:np.where(c<=.0031308,c*12.92,1.055*np.clip(c,0,None)**(1/2.4)-.055)
lum=lambda a:a@np.array([.2126,.7152,.0722],np.float32);sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def load(n,k,s):
    f=f'{W}/models/{n}_{k}.'+('png' if os.path.exists(f'{W}/models/{n}_{k}.png') else 'jpg');return np.asarray(Image.open(f).convert('RGB').resize((s,s),Image.LANCZOS),np.float32)/255
def fit(c,mean,tint,sat):       # one family: same mean, same warmth, less or more colour
    l=lum(c)[...,None];g=l+(c-l)*sat;t=np.array(tint,np.float32);t/=lum(t);m=np.median(lum(c));return np.clip(g/m*mean*t,.004,.9)
def metal(n,c,o):
    l=lum(c);red=c[...,0]/np.maximum(c[...,1],1e-3);keep=(l<.006)|((red>3.3)&(l>.02));k=cv2.GaussianBlur(keep.astype(np.float32),(0,0),1.2)
    lo,hi=np.percentile(l[~keep],[12,99]);w=np.clip((l-lo)/(hi-lo),0,1)**.8;fine=np.clip(l/np.maximum(cv2.GaussianBlur(l,(0,0),6),1e-3),.55,1.6)[...,None]
    pat=np.array([.105,.055,.022],np.float32);gold=np.array([.56,.325,.095],np.float32);C=(pat+(gold-pat)*(w**1.25)[...,None])*fine**.7
    M=.55+.42*w;R=.70-.34*w+.10*(1-np.clip(fine[...,0],0,1));k3=k[...,None];return np.clip(C*(1-k3)+c*k3*[.42,.34,.34],.004,.92),np.clip(R*(1-k)+o[...,1]*k,.2,1),M*(1-k)
def dish(s):                  # the bed of the shattered reliquary by its place on the model: velvet, linen and bones inside the ring are not metal
    import importlib.util as U;h=os.path.dirname(os.path.abspath(__file__));sys.path[:0]=[h,h+'/../choir'];q=U.spec_from_file_location('b10',h+'/10_build.py');B=U.module_from_spec(q);q.loader.exec_module(B);m=B.model('centre2',0);P,uv,F=m[0],m[2],m[3];t=P[F];c=t.mean(1);n=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]);n/=np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-9)
    k=(np.hypot(c[:,0],c[:,2])<.88)&(c[:,1]>.30)&(c[:,1]<.62)&(n[:,1]>.1);M=np.zeros((s,s),np.uint8);gw,gh=AT['metal']['grid'];px=AT['metal']['px'];T=uv[F[k]]*[gw*px,gh*px]*(s/(px*AT['metal']['cells']['centre2'][2]))
    for tri in T:cv2.fillConvexPoly(M,np.round(tri).astype(np.int32),255)
    return cv2.dilate(M,np.ones((5,5),np.uint8))>0
def relic(c,o,C,R,M):         # velvet, linen, bone and the stubs of glass keep their own colour
    l=lum(c);rg=c[...,0]/np.maximum(c[...,1],1e-3);bg=c[...,2]/np.maximum(c[...,1],1e-3);red=(rg>2.0)&(bg>.85);D=dish(c.shape[0]);gl=(np.abs(rg-1)<.22)&(np.abs(bg-1)<.22)&(l>.09)&~D
    k=cv2.GaussianBlur((red|D|gl).astype(np.float32),(0,0),1.5)[...,None];v=np.where(red[...,None],c*[.95,.55,.5],np.where(gl[...,None],c*[.55,.52,.44],c*[.62,.58,.50]));r=np.where(gl,.22,.86);k1=k[...,0];print('   dish',round(float(D.mean()),3),'red',round(float(red.mean()),3),'glass',round(float(gl.mean()),3));return C*(1-k)+v*k,R*(1-k1)+r*k1,M*(1-k1)
for a in sys.argv[1:] or AT:
    A=AT[a];px=A['px'];gw,gh=A['grid'];H,Wd=gh*px,gw*px;col=np.zeros((H,Wd,3),np.float32);nor=np.full((H,Wd,3),(.5,.5,1),np.float32);orm=np.zeros((H,Wd,3),np.float32);orm[...,:2]=(1,.8)
    for n,q in A['cells'].items():
        x,y=q[:2];s=px*(q[2] if len(q)>2 else 1);c=lin(load(n,'col',s));o=load(n,'orm',s);o[...,0]=1 if np.median(o[...,0])<.1 else o[...,0];N=load(n,'nor',s);
        if n.endswith('_lo'):       # the baked pictures are black between their patches: fill that from the nearest patch, or the seams go dark from afar
            from scipy.ndimage import distance_transform_edt as edt,binary_erosion as er
            i=edt(~er(lum(c)>.004,iterations=2),return_distances=False,return_indices=True);c,o,N=(v[i[0],i[1]] for v in (c,o,N))
        R,M=o[...,1],o[...,2]*0
        if a=='bone':c=fit(c,.47,(1.13,1.0,.68),.42);R=np.clip(R*.35+.50,.45,1)
        elif a=='hand':c=fit(c,.040,(1.13,1.0,.80),.62);R=np.clip(R*.4+.38,.4,1)
        elif a=='metal':
            c0=c;c,R,M=metal(n,c,o)
            if n=='centre2':c,R,M=relic(c0,o,c,R,M)
        elif a in('carved','relief'):
            if n=='balustrade':l=lum(c);v=(c.max(-1)-c.min(-1)<.10*c.max(-1))&(l>.07)&(cv2.blur(np.abs(l-cv2.blur(l,(9,9))),(9,9))<.012);v=cv2.morphologyEx(v.astype(np.uint8),cv2.MORPH_OPEN,np.ones((9,9),np.uint8));v=cv2.dilate(v,np.ones((7,7),np.uint8))>0;print('   openings',round(float(v.mean()),3))     # the painter's grey ground came along as a plate in every opening: there it is black
            bony=n in('bone_spandrel','niche','ped_hero','bal_post','frieze');c=fit(c,.27 if n=='bone_spandrel' else .24,(1.055,1.0,.905),.72 if bony else .45);R=np.clip(R*.3+.62,.5,1)
            if n=='balustrade':c[v]=.006;R[v]=1
        elif a=='rock':c=fit(c,.105,(1.04,1.0,.90),.75);R=np.clip(R*.35+.55,.45,1)
        elif a=='root':c=fit(c,.13,(1.10,1.0,.84),.80);R=np.clip(R*.3+.62,.5,1)
        Y,X=slice(y*px,y*px+s),slice(x*px,x*px+s);col[Y,X]=c;nor[Y,X]=N;orm[Y,X]=np.dstack([o[...,0],R,M]);print(a,n,'mean',round(float(lum(c).mean()),3))
    s8=lambda v:(np.clip(v,0,1)*255+.5).astype(np.uint8);Image.fromarray(s8(srgb(col))).save(f'{W}/tex/{a}_col.png',compress_level=1);Image.fromarray(s8(nor)).save(f'{W}/tex/{a}_nor.png',compress_level=1);Image.fromarray(s8(orm)).resize((Wd//2,H//2),Image.LANCZOS).save(f'{W}/tex/{a}_orm.png',compress_level=1)
