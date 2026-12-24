# walk.py: every place the hero can reach, 10 cm apart, by the game's own rule. Is he ever inside something, drawn on top of a low wall, or able to step over a high edge?
import sys,json;sys.path.insert(0,__file__.rsplit('/',1)[0]);from yard import *
A_=os.path.abspath(__file__).split('/tools/')[0]+'/game/art/';D=json.load(open(A_+'land.json'));g=D['grid'];im=cv2.imread(A_+'land.webp',-1).astype(np.float32);F=(im[...,0]-128)/24;Hg=(im[...,2]*256+im[...,1])/64-4
y=build(True);O,T,P=render(y);c=np.sqrt(.5);ax=np.arange(-46,46,.1);X,Z=np.meshgrid(ax,ax);at=lambda M:cv2.remap(M,((X-g['x'])*g['s']).astype(np.float32),((Z-g['z'])*g['s']).astype(np.float32),1)
ok=at(F)>=.355;h=at(Hg);n,l,st,_=cv2.connectedComponentsWithStats(ok.astype(np.uint8),connectivity=4);s=D['lab']['start'];ok=l==l[int(round((s[2]+46)*10)),int(round((s[0]+46)*10))]
U,V=(X-Z)*c,(X+Z)*c;px,py=(CX+U*KU).round().astype(int),((V-TOPV)*KV).round().astype(int);sy=(CY+V*KV-h*KH).round().astype(int)
R,C=np.where(ok);a,b,hh,s2=py[R,C],px[R,C],h[R,C],sy[R,C];o=O[np.clip(s2,0,H-1),b];ob=(y.w.ravel()[o]==0)&(y.m.ravel()[o]!=0);th=y.h.ravel()[o]
print('reachable m2',round(len(R)/100),'| inside something',int((y.w[a,b]==0).sum()),'| feet drawn on a low wall',int((ob&(th>hh+.15)&(th<hh+1.5)).sum()))
j=0
for q,k in((np.roll(h,-1,1),np.roll(ok,-1,1)),(np.roll(h,-1,0),np.roll(ok,-1,0))):j+=int((ok&k&(np.abs(q-h)>.2)).sum())
print('steps of more than 20 cm within 10 cm',j,'| off the true floor by more than 20 cm',int((np.abs(y.g[a,b]-hh)>.2).sum()))
