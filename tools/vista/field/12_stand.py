# Where the wheat stands, how tall, how flat, how burnt: the plan as two pictures (wheat.webp, wheat_lean.webp), and every clump by itself along the drill rows (wheat_stand.bin). wheat.json says how to read them
# Also what stands and lies inside the circle: stubble in rows and loose straw, W/raw/litter.{json,bin}, which go into ground.glb
import os,json,numpy as np
from PIL import Image
from concurrent.futures import ProcessPoolExecutor
from scipy.ndimage import map_coordinates,gaussian_filter as G
import plan as p
W=os.environ['W'];OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../game/vista/assets/field/');R=64.;N=1024;ss=p.ss;TOP=1.6
def fields(xz):
    x,z=xz;r=np.hypot(x,z);B=p.burnt(x,z);L=p.lane(x,z);M=p.mown(x,z);F,dx,dz=p.flat(x,z);w,a=p.rows(x,z)
    h=(1.02+.34*(p.fbm(x,z,8.5,201,3)-.5)+.16*(p.fbm(x,z,1.6,203,2)-.5)-.10*np.exp(-((w+3.1+7.2)%14.4-7.2)**2/.5**2));h=h*(1-.18*ss(2.6,.3,r-p.eaten(p.bearing(x,z))))*1.18
    s=(1-ss(.35,.65,L))*(1-ss(.4,.6,M))*(1-ss(.38,.62,B))*(r>12.4);return np.stack([h*s,F,dx,dz,B,M,L])
def allof(x,z):
    q=np.array_split(np.arange(x.size),8);x=x.ravel();z=z.ravel()
    with ProcessPoolExecutor(4) as ex:return np.concatenate(list(ex.map(fields,[(x[i],z[i]) for i in q])),1)
if __name__=='__main__':
    v=(np.arange(N)+.5)/N*2*R-R;X,Z=np.meshgrid(v,v);f=allof(X,Z).reshape(7,N,N);h,F,dx,dz,B,M,L=f
    # what stands half eaten: a fringe where the fire has just been
    fringe=np.clip(G((B>.5).astype(np.float32),4.5)*2.1,0,1)*(1-ss(.5,.7,B));fringe=np.maximum(fringe,ss(.05,.4,B)*(1-ss(.5,.7,B)))
    u8=lambda a:(np.clip(a,0,1)*255+.5).astype(np.uint8);Image.fromarray(np.dstack([u8(h/TOP),u8(F*(h>0)),u8(np.maximum(B,fringe*.5))])).save(OUT+'wheat.webp',lossless=True,quality=100,method=6);Image.fromarray(np.dstack([u8(dx*.5+.5),u8(dz*.5+.5),u8(M)])).save(OUT+'wheat_lean.webp',lossless=True,quality=100,method=6)
    # ---- clumps along the rows
    rng=np.random.default_rng(17);c,s=np.cos(p.ROWS),np.sin(p.ROWS);P=[]
    for r0,r1,dw,da,g in ((12.,21,.36,.30,1.),(21,35,.36,.46,1.06),(35,64,.60,.62,1.25)):
        n=int(r1*1.2/dw)+4;m=int(r1*1.2/da)+4;w,a=np.meshgrid(np.arange(-n,n+1)*dw,np.arange(-m,m+1)*da);a=a+rng.random(2*n+1)[None]*da+rng.normal(0,da*.24,a.shape);w=w+rng.normal(0,.055*dw/.36,w.shape);w0=w-2.6*np.sin(a/31+.4)-.35*np.sin(a/9.);x=(w0*c+a*s).ravel();z=(w0*s-a*c).ravel();r=np.hypot(x,z)+rng.normal(0,.02,x.size)*r1;k=(r>r0)&(r<=r1)&(np.hypot(x,z)<R-.6)&(np.hypot(x,z)>12.2);P.append(np.c_[x[k],z[k],np.full(k.sum(),g)])
    P=np.concatenate(P);x,z,g=P.T;q=allof(x,z);h,F,dx,dz,B,M,L=q;at=lambda a:map_coordinates(a,[(z+R)/(2*R)*N-.5,(x+R)/(2*R)*N-.5],order=1,mode='nearest');fr=at(fringe);H=np.load(W+'/raw/height.npy');y=map_coordinates(H,[(z+R)/(2*R)*512,(x+R)/(2*R)*512],order=1,mode='nearest')
    KIND=['wheat_a','wheat_b','wheat_c','wheat_d','wheat_flat','wheat_burnt','stubble_a','stubble_b','stubble_burnt_a','stubble_burnt_b'];u=rng.random(len(x));k=np.full(len(x),-1);thin=p.noise(x,z,3.1,207)      # which plants grow where changes slowly over the field
    stand=h>.25;k[stand]=np.select([u<.40-.2*thin,u<.72,u<.80+.06*thin],[0,1,2],3)[stand]
    lie=stand&(F>.70)&(rng.random(len(x))<.62);k[lie]=4;near=stand&~lie&(fr>.18)&(rng.random(len(x))<ss(.10,.75,fr));k[near]=5
    v2=rng.random(len(x));ash=(B>.5)&(np.hypot(x,z)>12.7);clus=p.noise(x,z,1.1,209);k[ash&(v2<.62*ss(.42,.7,clus)+.06)]=8;k[ash&(v2<.22*ss(.42,.7,clus))]=9
    cut=(M>.5)&(B<.4)&(L<.5);k[cut&(v2<.92)]=6;k[cut&(v2<.36)]=7
    rem=(L>.5)&(B<.4)&(v2<.10);k[rem]=7;ed=(L>.25)&(L<.75)&(B<.4)&(v2<.5)&(M<.5);k[ed]=4
    wd=np.arctan2(-p.WIND[1],p.WIND[0]);yaw=wd+rng.normal(0,.42,len(x));lean=np.where(k<4,ss(.12,.8,F)*np.radians(58),0);ld=np.arctan2(-dz,dx);yaw=np.where((k<4)&(F>.3),ld+rng.normal(0,.3,len(x)),yaw);yaw=np.where(k==4,ld+rng.normal(0,.42,len(x)),yaw);yaw=np.where(k>=6,np.pi/2-p.ROWS+rng.integers(0,2,len(x))*np.pi+rng.normal(0,.12,len(x)),yaw)
    tall=np.where(k<4,h/1.18*rng.uniform(.93,1.08,len(x)),rng.uniform(.82,1.15,len(x)));tall=np.where((k==5),rng.uniform(.55,1.2,len(x)),tall);tall=np.where(k>=8,rng.uniform(.6,1.45,len(x)),tall)
    b=np.where(k<4,np.clip(fr*1.1,0,1),(k==5)*1.+(k>=8)*1.);wide=g*rng.uniform(.92,1.10,len(x))
    ok=k>=0;I=np.flatnonzero(ok);I=I[np.lexsort((np.hypot(x[I],z[I]),k[I]))];rec=np.zeros((len(I),10),np.int16);w9,a9=p.rows(x,z);tone=np.clip(.92+.55*(p.fbm(x,z,11,221,3)-.5)+.42*(p.fbm(w9*3.2,a9*.35,2.2,223,2)-.5)-.16*F+rng.normal(0,.07,len(x)),.6,1.2)
    for j,(a,sc) in enumerate(((x,500),(y,2000),(z,500),((yaw+np.pi)%(2*np.pi)-np.pi,10000),(tall,10000),(wide,10000),(lean,10000),(b,10000),(tone,10000),(rng.random(len(x)),10000))):rec[:,j]=np.clip(np.round(a[I]*sc),-32767,32767)
    open(OUT+'wheat_stand.bin','wb').write(rec.tobytes());cnt=[int((k==i).sum()) for i in range(len(KIND))];st=np.r_[0,np.cumsum(cnt)];rr=np.hypot(x[I],z[I]);near=lambda i,lim:int((rr[st[i]:st[i+1]]<lim).sum());print(len(I),dict(zip(KIND,cnt)))
    J=dict(note='Hand-drawn in tools/vista/field/plan.py. Pictures: north (-Z) is up, west (-X) left, data not colour (no sRGB, no premultiplied alpha)',extent=[-R,R],size=N,
     maps={'wheat.webp':dict(r=f'how tall it stands, x {TOP} m; 0: none',g='how flat it lies, 0 upright .. 1 on the ground',b='burnt: above 0.5 ash, 0.1 to 0.5 the fringe that stands half eaten'),'wheat_lean.webp':dict(r='which way it lies, x = r*2-1',g='z = g*2-1',b='mown: only stubble')},
     stand=dict(file='wheat_stand.bin',count=len(I),stride=20,type='int16 x 10, little endian',fields=['x /500 m','y /2000 m','z /500 m','rotationY /10000 rad','height scale /10000','width scale /10000 (x and z)','lean /10000 rad, towards its own +X, on top of the shape of the model','burnt /10000: 0 straw .. 1 charred','tone /10000: how light this clump is, 0.6 .. 1.2, in bands along the rows','a number of its own /10000, 0 .. 1'],order='by kind, inside a kind from the middle outwards: to draw only what is near, draw the first n'),
     kinds=[dict(name=n,first=int(st[i]),count=cnt[i],within_20m=near(i,20),within_35m=near(i,35)) for i,n in enumerate(KIND)],
     models=dict(file='wheat.glb',levels='<name>: close, <name>_low: the game camera, <name>_far: from about 30 m on (stubble has none)',origin='middle of the clump on the soil',leans_to='+X. The bend turns round the Z axis of the model',bend=dict(attribute='_BEND vec4 (three.js: _bend)',channels=['root x','root z','t: 0 at the root, 1 at the tip of the ear','a number of its own for each stalk, 0..1, to shift time and stiffness'],formula='q = position - (rootx,0,rootz); a = angle*t^1.6; turn q by a round the level axis across the wind; add the root again. Lengths stay true up to about 80 degrees; stubble carries t up to 0.12 only'),material='field_wheat: one picture for all, cut out at 0.42, seen from both sides'))
    open(OUT+'wheat.json','w',encoding='utf-8',newline='\n').write(json.dumps(J,indent=1,ensure_ascii=False)+'\n')
    # ---- inside the circle: stubble in its rows, tuft by tuft, and loose straw where it lies thick
    import importlib;w11=importlib.import_module('11_wheat');M0=np.load(W+'/mask/all.npy');mm=31.2/M0.shape[1];ras=lambda i,a,b:map_coordinates(M0[i],[(b+15.6)/mm-.5,(a+15.6)/mm-.5],order=1,mode='nearest');hy=lambda a,b:map_coordinates(H,[(np.asarray(b)+R)/(2*R)*512,(np.asarray(a)+R)/(2*R)*512],order=1,mode='nearest')
    tufts=[[w11.tuft(300+i,int(rng.integers(6,12)),0 if i<0 else 1,charred=ch,spread=.055,h=.21 if not ch else .25,thick=1.35).done() for i in range(9)] for ch in (0,1)];bag=w11.Bag()
    def drop(m,x0,z0,yaw,s,tone=1.):
        P,Nn,U,C,Bd,Fc=m;ca,sa=np.cos(yaw),np.sin(yaw);rot=lambda q:np.c_[q[:,0]*ca+q[:,2]*sa,q[:,1],-q[:,0]*sa+q[:,2]*ca];bag.add(rot(P)*s+[x0,float(hy([x0],[z0])[0])-.005,z0],rot(Nn),U,C*tone,np.zeros((len(P),4)),Fc)
    nt=0
    for cx,cz,l,wd2,kk,bu in p.STUBBLE:
        for i in np.arange(-np.floor(wd2/.36),np.floor(wd2/.36)+1):                     # rows 0.18 m apart
            for a in np.arange(-l/2,l/2,.115):
                ww=i*.18+rng.normal(0,.015);aa=a+rng.normal(0,.03);x0=cx+aa*s+ww*c;z0=cz-aa*c+ww*s;e=np.hypot(aa/l*2,ww/wd2*2)
                if rng.random()>kk*ss(1.12,.55,e+(p.noise(np.array([x0]),np.array([z0]),.45,25)[0]-.5)*.9) or ras(4,np.array([x0]),np.array([z0]))[0]>.35:continue
                ch=rng.random()<bu;drop(tufts[int(ch)][rng.integers(9)],x0,z0,np.pi/2-p.ROWS+rng.normal(0,.2),rng.uniform(.75,1.2),rng.uniform(1.0,1.3));nt+=1
    st0=bag.done();bag2=w11.Bag();ns=0
    for cx,cz,rad,kk in p.STRAW:
        for _ in range(int((1000 if kk==1 else 420)*kk**1.4*rad)):
            a=rng.random()*2*np.pi;d=rad*rng.random()**.75*.95;x0=cx+np.cos(a)*d;z0=cz+np.sin(a)*d;
            if np.hypot(x0,z0)>11.9:continue
            t=rng.random()*np.pi*2;l=rng.gamma(4,.045)+.06;y0=float(hy([x0],[z0])[0]);n=4;u=np.linspace(-.5,.5,n);bow=rng.normal(0,.12);P=np.c_[x0+np.cos(t)*u*l-np.sin(t)*bow*l*u**2,y0+.004+rng.uniform(.0,.10 if d<.9 and kk==1 else .05)*kk*(.6+u*rng.choice([-1,1]))+.02*(1-(2*u)**2)*rng.random(),z0+np.sin(t)*u*l+np.cos(t)*bow*l*u**2];side=np.tile([-np.sin(t),rng.normal(0,.5),np.cos(t)],(n,1));w11.ribbon(bag2,P,side,[rng.uniform(.005,.0095)]*n,'stem' if rng.random()<.7 else 'leaf',.1,.9,np.ones((n,3))*rng.uniform(.65,1.25),np.zeros((n,4)));ns+=1
    st1=bag2.done();out=[];blob=[];at0=0
    for nm,(P,Nn,U,C,Bd,Fc) in (('stubble_circle',st0),('straw_circle',st1)):
        if nm=='straw_circle':Nn=np.where(Nn[:,1:2]<0,-Nn,Nn)
        Nn=w11.unit(Nn+np.array([0,.75,0]))
        q=b''.join(np.asarray(v,np.float32).tobytes() for v in (P,Nn,U,np.clip(C/1.25,0,1),Bd))+Fc.astype(np.uint32).tobytes();out.append(dict(object=nm,nv=len(P),nf=len(Fc),at=at0));blob.append(q);at0+=len(q)
    open(W+'/raw/litter.bin','wb').write(b''.join(blob));json.dump(out,open(W+'/raw/litter.json','w'));print('tufts',nt,'straws',ns,out)
