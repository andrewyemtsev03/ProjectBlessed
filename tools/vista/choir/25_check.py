# Measures the finished files (W/final.*) against the plan and the anchors. python 25_check.py
import os,sys,json,math,numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import layout as LY
from embreex import rtcore_scene as rs
from embreex.mesh_construction import TriangleMesh
W=os.environ['W'];A=json.load(open(LY.OUT+'/anchors.json'));B=open(W+'/final.bin','rb').read();V=[];F=[];O=[];at=o=0
for i,(n,nv,nf) in enumerate(json.load(open(W+'/final.json'))):
    v=np.frombuffer(B,np.float32,nv*3,at).reshape(-1,3);at+=nv*12;f=np.frombuffer(B,np.uint32,nf*3,at).reshape(-1,3).astype(np.int32);at+=nf*12;V.append(v);F.append(f+o);O+=[n]*nf;o+=nv
V=np.concatenate(V);F=np.concatenate(F);O=np.array(O);sc=rs.EmbreeScene();TriangleMesh(sc,V.copy(),F.copy())
def cast(o,d,L=99.):
    o=np.atleast_2d(np.asarray(o,np.float32));d=np.atleast_2d(np.asarray(d,np.float32));d=np.broadcast_to(d,o.shape).copy();r=sc.run(o.copy(),d,output=True,dists=np.full(len(o),L,np.float32));return r['tfar'],r['primID']
bad=0
def say(ok,t):
    global bad;bad+=not ok;print('ok  ' if ok else 'BAD ',t)
# floor
g=np.arange(-11,11.01,.05);x,z=np.meshgrid(g,g);x,z=x.ravel(),z.ravel();m=np.hypot(x,z)<11;x,z=x[m],z[m];t,_=cast(np.c_[x,0*x+3,z],[0,-1,0]);y=3-t;say(y.max()<=.0005,f'fight disc: top of the stone {y.max()*1000:.1f} mm, 95% above {np.percentile(y,5)*1000:.1f} mm, deepest joint {y.min()*1000:.0f} mm');say((3-t[np.hypot(x,z)<11]).max()<.001,'nothing stands on the fight disc')
t,_=cast(np.c_[x,0*x+.02,z],[0,1,0]);say((t>90).all(),f'nothing hangs above the fight disc ({(t<90).sum()} of {len(t)} rays hit)')
a=np.random.default_rng(1).uniform(0,math.tau,20000);r=np.sqrt(np.random.default_rng(2).uniform(11.7**2,15.6**2,20000));q=np.c_[np.sin(a)*r,0*a+.6,-np.cos(a)*r];t,p=cast(q,[0,-1,0],3.);fl=np.char.startswith(O[p],'floor')&(p>=0);d=A['water']['level']-(.6-t[fl]);print(f'     outside the disc the water is {np.percentile(d,2)*100:.0f} to {np.percentile(d,98)*100:.0f} cm deep, median {np.median(d)*100:.0f}; {100*(d<0).mean():.1f}% of the flags stick out')
# camera
def eye(c,h):P=np.array(c['position'])-c['target'];return h+P+[0,1.,0]
H=[(x,z) for x in np.arange(-10.8,10.9,.6) for z in np.arange(-10.8,10.9,.6) if math.hypot(x,z)<=10.8]
s=A['stair'];b=np.array(s['bottom']);e=np.array(A['hero_entry']['position']);S=[tuple((np.array(A['hero_entry']['into_fight'])*(1-k)+e*k)) for k in np.linspace(0,1,24)]
for n in ('game','steep'):
    c=A['camera'][n];hid=0;tot=0;W_=set()
    for h in [np.array([x,0.,z]) for x,z in H]+[np.array(v) for v in S]:
        E=eye(c,h)
        for up in (.3,1.0,1.7):
            T=h+[0,up,0];d=T-E;l=np.linalg.norm(d);t,p=cast(E,d/l,l-.25);tot+=1
            if t[0]<l-.3:hid+=1;W_.add((str(O[p[0]]),float(round(h[0],1)),float(round(h[2],1)),up))
    say(all(w[3]<1 for w in W_) and hid<4,f'camera {n}: the hero hidden behind stone in {hid} of {tot} looks (feet, chest, head) {W_ or ""}')
c=A['camera']['game'];E=eye(c,np.zeros(3));see={}
f=(np.array(c['target'])-c['position']);f/=np.linalg.norm(f);R=np.cross(f,[0,1,0]);R/=np.linalg.norm(R);U=np.cross(R,f);th=math.tan(math.radians(c['fov']/2));X,Y=np.meshgrid(np.linspace(-1,1,192)*16/9,np.linspace(1,-1,108));D=f+X.reshape(-1,1)*th*R+Y.reshape(-1,1)*th*U;D/=np.linalg.norm(D,axis=1,keepdims=True);t,p=cast(np.repeat(E[None],len(D),0),D);print(f'     game camera with the hero in the middle: {100*(t>90).mean():.1f}% of the picture sees nothing')
# shaft
w=A['window'];o=np.array(w['position']);th=w['rotationY'];x_=np.array([math.cos(th),0,-math.sin(th)]);z_=np.array([math.sin(th),0,math.cos(th)]);n=0;k=0
for u in np.linspace(-1.2,1.2,9):
    for v in np.linspace(-1.9,1.9,9):
        if v>.4 and abs(u)>1.2-(v-.4)*.75:continue
        q=o+x_*u+[0,v,0]+z_*.35;d=np.array([u*.9,.3,0+0.])-q+x_*0;l=np.linalg.norm(d);t,p=cast(q,d/l,l-.1);n+=1;k+=t[0]<l-.4
say(k==0,f'shaft from the window to the middle: {k} of {n} rays blocked')
# niches: room for a figure
for N in A['niches']:
    o=np.array(N['position']);th=N['rotationY'];x_=np.array([math.cos(th),0,-math.sin(th)]);z_=np.array([math.sin(th),0,math.cos(th)]);t,_=cast(o+[0,1.,0],[0,-1,0]);f=1-t[0];t,_=cast(o+[0,.5,0],[0,1,0]);top=t[0]+.5;l=min(cast(o+[0,1.,0],x_)[0][0],cast(o+[0,1.,0],-x_)[0][0]);bk=cast(o+[0,1.,0],-z_)[0][0];fr=cast(o+[0,1.,0],z_)[0][0]
    if abs(f)>.05 or top<2.1 or l<.40 or bk<.24 or fr<1:say(False,f"niche {N['id']}: floor {f*100:+.0f} cm, {top:.2f} high, {l:.2f} to the side, {bk:.2f} to the back, {fr:.1f} free in front")
print('    ',len(A['niches']),'niches measured')
# the walk mesh: under the hero from the head of the stair to the Lady, and everywhere on the disc
J=json.load(open(W+'/paint/walk.json'))[0];b_=open(W+'/paint/walk.bin','rb').read();wv=np.frombuffer(b_,np.float32,J['nv']*3).reshape(-1,3);wf=np.frombuffer(b_,np.uint32,J['nf']*3,J['nv']*44).reshape(-1,3).astype(np.int32);ws=rs.EmbreeScene();TriangleMesh(ws,wv.copy(),wf.copy())
def wc(q):r=ws.run(np.asarray(q,np.float32),np.broadcast_to(np.array([0,-1,0],np.float32),(len(q),3)).copy(),output=True);return r['tfar'],r['primID']
q=np.c_[x,0*x+3,z];t,p=wc(q);say((p>=0).all() and abs(3-t).max()<.002,f'walk mesh covers the whole fight disc at y 0 (off by {abs(3-t[p>=0]).max()*1000:.1f} mm)')
L=[np.array(A['hero_entry']['position'])*(1-k)+np.array([0,0,-8.8])*k+[0,3,0] for k in np.linspace(0,1,120)];t,p=wc(L);t2,_=cast(np.array(L),[0,-1,0]);gp=(np.array(L)[:,1]-t)-(np.array(L)[:,1]-t2);say((p>=0).all(),f'walk mesh runs from the hero\'s entry to the Lady; it lies {np.percentile(gp,2)*100:.1f} to {np.percentile(gp,98)*100:.1f} cm over the stone')
# ledges. --fit: the anchors get the part of every ledge that is really there, at its real height
n=0;off=0;keep=[]
for L in A['candle_ledges']:
    a,b=np.array(L['from']),np.array(L['to']);ks=np.linspace(.02,.98,25);t,p=cast(np.array([a+(b-a)*k+[0,.30,0] for k in ks]),[0,-1,0],3.);h=.30-t;g=abs(h)<.05
    for i in range(1,24):
        if not g[i] and g[i-1] and g[i+1]:g[i]=True      # a joint
    best=(0,0);i=0
    while i<25:
        j=i
        while j<25 and g[j]:j+=1
        if j-i>best[1]-best[0]:best=(i,j)
        i=max(j,i+1)
    n+=1;i,j=best;l=np.linalg.norm(b-a)
    if j-i<25:off+=1
    if (j-i)<5 or (ks[j-1]-ks[i])*l<.28:continue
    m=float(np.median(h[i:j][abs(h[i:j])<.05]));f=a+(b-a)*(0 if i==0 else ks[i+1]);e=a+(b-a)*(1 if j==25 else ks[j-2]);y=round(float(a[1])+m,3);L=dict(L);L['from']=[round(float(f[0]),3),y,round(float(f[2]),3)];L['to']=[round(float(e[0]),3),y,round(float(e[2]),3)];L['height']=y;keep.append(L)
print(f'     candle ledges: {n} measured, {off} shorter than planned, {n-len(keep)} gone')
if '--fit' in sys.argv:LY.write(dict(A,candle_ledges=keep));print('     anchors.json: ledges fitted')
else:say(off==0,'every candle ledge lies on stone from end to end')
sys.exit(bad>0)
