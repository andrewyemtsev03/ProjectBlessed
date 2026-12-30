# The pictures of the game.   python 5_paint.py W part   -> W/m/<part>_{color,normal,orm,glow}.webp
# colour from the sculpt, scorched where the fire leaks; its alpha says when a spot turns to ash (cutoff 0 -> 1). glow: only real fissures and burnt edges, the darker and deeper and nearer to the doorway the hotter
import sys,json,numpy as np
from PIL import Image
from scipy import ndimage as nd
Image.MAX_IMAGE_PIXELS=None;W,part=sys.argv[1:3];fit=json.load(open(W+'/m/fit.json'))
src,col,nor,orm,glo={'leaf':('leaf_W',4096,4096,2048,2048),'frame':('frame',4096,4096,2048,2048),'back':('back',2048,2048,1024,1024),'arm':('arm_W',4096,2048,1024,512),'leg':('leg_W',2048,2048,1024,512)}[part]
pos=np.load(f'{W}/m/{src}.pos.npy');on=pos[...,0]>-3;p=pos[...,:3].copy();i=nd.distance_transform_edt(~on,return_distances=False,return_indices=True);p=p[i[0],i[1]];n=p.shape[0]
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
rng=np.random.default_rng(5);G=rng.random((48,48,48)).astype(np.float32)
def noise(q,f,o=4):
  s=np.zeros(q.shape[:2],np.float32);a=.5;t=0
  for k in range(o):s+=a*nd.map_coordinates(G,[(q[...,j]*f+7.3*k+j*3.1)%48 for j in range(3)],order=1,mode='grid-wrap');t+=a;a*=.5;f*=2.03
  return s/t
C=Image.open(f'{W}/raw/{part}_color.jpeg').convert('RGB').resize((col,col),Image.LANCZOS);small=np.asarray(C.resize((glo,glo),Image.LANCZOS),np.float32)/255
P=p if n==glo else np.stack([np.asarray(Image.fromarray(p[...,k]).resize((glo,glo),Image.BILINEAR)) for k in range(3)],-1)
lum=small@np.array([.3,.6,.1],np.float32);far=nd.gaussian_filter(lum,glo/170);dark=sm(.10,.62,1-lum/(far+.02))*sm(.30,.12,lum)  # fissures: much darker than what lies round them
X,Y,Z=P[...,0],P[...,1],P[...,2];a=np.abs(X);heat=np.zeros((glo,glo),np.float32);scorch=np.zeros_like(heat)
if part=='leaf':
  d=a-.02;q=P*np.array([1.8,.45,1.8],np.float32);w=noise(q,2.2);reach=.10+.50*sm(.42,.75,w)
  heat=dark*np.exp(-np.clip(d,0,9)/reach*1.15)*1.25
  edge=sm(.030,.004,d);ember=sm(.38,.72,noise(P,9,3));heat=np.maximum(heat,edge*(.25+.75*ember))          # the burnt edges themselves
  inside=sm(.02,-.02,Z);heat=np.maximum(heat,inside*dark*.55)                                             # their backs glow in every crack
  scorch=np.clip(np.exp(-np.clip(d,0,9)/(.16+.22*w))*1.05+inside*.55,0,1)
elif part=='frame':
  bx=np.clip(a/fit['bin'],0,51).astype(int);A=np.array(fit['arch'])[bx];S=np.array(fit['sill'])[bx];dx=np.clip(a-fit['door'],0,9);dy=np.maximum(np.clip(Y-A,0,9),np.clip(S-Y,0,9));d=np.hypot(dx,dy);w=noise(P,1.6)
  heat=dark*np.exp(-d/(.05+.16*sm(.45,.7,w)))*1.1;scorch=np.exp(-d/(.10+.30*w))*.95
elif part=='back':
  w=noise(P,1.1);heat=dark*sm(.52,.70,w)*sm(1.7,.6,a)*.8;scorch=sm(.45,.75,w)*.45
elif part in('arm','leg'):
  if part=='arm':scorch=sm(2.4,3.2,X)*.35                                                                 # soot on fingers and palm
heat=np.clip(nd.gaussian_filter(heat,.7)+.55*nd.gaussian_filter(heat,glo/380),0,1)
Image.fromarray((np.clip(heat,0,1)**.7*255).astype(np.uint8)).convert('RGB').save(f'{W}/m/{part}_glow.webp',quality=82)
ash=np.clip(.5+(noise(p,1.1,5)-.5)*2.6,0,1)*.96+.02;ash=Image.fromarray((ash*255).astype(np.uint8)).resize((col,col),Image.BILINEAR)
sc=np.asarray(Image.fromarray(scorch).resize((col,col),Image.BILINEAR))[...,None];c=np.asarray(C,np.float32)/255
if part in('arm','leg'):c=c*np.array([.93,.93,.95],np.float32)
c=c*(1-.72*sc)+sc*np.array([.012,.010,.009],np.float32)*.5
o=np.dstack([(np.clip(c,0,1)*255).astype(np.uint8),np.asarray(ash)]);Image.fromarray(o,'RGBA').save(f'{W}/m/{part}_color.webp',quality=86,alpha_quality=45,method=4,exact=True)
Image.open(f'{W}/raw/{part}_normal.png').convert('RGB').resize((nor,nor),Image.LANCZOS).save(f'{W}/m/{part}_normal.webp',quality=84,method=4)
R=np.asarray(Image.open(f'{W}/raw/{part}_orm.jpeg').convert('RGB').resize((orm,orm),Image.LANCZOS)).copy();print(part,'orm mean',R.reshape(-1,3).mean(0).round(0),'heat',(heat>.3).mean().round(4),'dark',(dark>.3).mean().round(4))
Image.fromarray(R).save(f'{W}/m/{part}_orm.webp',quality=82,method=4)
