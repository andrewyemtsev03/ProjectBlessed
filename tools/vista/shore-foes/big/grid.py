# The body as a drawing on squared paper, to read joints from: python grid.py W/mid_q.bin W/mid_i.bin out.png side|top|front a0 a1 b0 b1 pixels_per_metre [bones.json]      last word --step: metres between lines (.25 for the big ones); every fourth is strong
import sys,json,numpy as np;from PIL import Image,ImageDraw
ST=float(sys.argv.pop(sys.argv.index('--step')+1)) if '--step' in sys.argv else .25
if '--step' in sys.argv:sys.argv.remove('--step')
P=np.fromfile(sys.argv[1],'f4').reshape(-1,3);I=np.fromfile(sys.argv[2],'u4').reshape(-1,3);out,how=sys.argv[3:5];a0,a1,b0,b1,k=map(float,sys.argv[5:10]);A,B,D,sg=dict(side=(2,1,0,1),top=(2,0,1,1),front=(0,1,2,1))[how]
w,h=int((a1-a0)*k),int((b1-b0)*k);T=P[I];n=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]);l=np.linalg.norm(n,axis=1);n=n/np.maximum(l,1e-12)[:,None]
im=np.full((h,w),255,'u1');z=np.full((h,w),-9.);G=np.random.default_rng(1).dirichlet((1,1,1),40);keep=T[:,:,A].max(1)>a0
for g in G:
 q=np.einsum('k,ikj->ij',g,T);u=((q[:,A]-a0)*k).astype(int);v=((b1-q[:,B])*k).astype(int);f=(u>=0)&(v>=0)&(u<w)&(v<h);u,v,d=u[f],v[f],q[f,D];s=(60+150*np.clip(np.abs(n[f,D])*.7+.3*n[f,B],0,1)).astype('u1');o=np.argsort(d);u,v,d,s=u[o],v[o],d[o],s[o];b=d>=z[v,u]-1e-4;z[v[b],u[b]]=d[b];im[v[b],u[b]]=s[b]
im=Image.fromarray(im).convert('RGB');d=ImageDraw.Draw(im)
for q in np.arange(np.ceil(a0/ST)*ST,a1,ST):x=(q-a0)*k;d.line([(x,0),(x,h)],fill=(255,60,60) if abs(round(q/ST/4)-q/ST/4)<1e-6 else (255,190,190));d.text((x+2,2),f'{q:.2f}',fill=(0,0,200))
for q in np.arange(np.ceil(b0/ST)*ST,b1,ST):y=(b1-q)*k;d.line([(0,y),(w,y)],fill=(255,60,60) if abs(round(q/ST/4)-q/ST/4)<1e-6 else (255,190,190));d.text((2,y+1),f'{q:.2f}',fill=(0,0,200))
if len(sys.argv)>10:
 J=json.load(open(sys.argv[10]));X={n:p for n,_,p in J}
 for n_,par,p in J:
  c=lambda p:((p[A]-a0)*k,(b1-p[B])*k);x,y=c(p);d.ellipse([x-4,y-4,x+4,y+4],fill=(0,150,0));d.text((x+5,y-5),n_,fill=(0,110,0))
  if par:d.line([c(X[par]),(x,y)],fill=(0,170,0),width=2)
im.save(out)
