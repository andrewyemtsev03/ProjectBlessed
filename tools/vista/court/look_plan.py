import sys;sys.path.insert(0,'.')
from plan import *
from PIL import Image,ImageDraw
s=16;I=Image.new('RGB',(64*s,80*s),(200,170,120));D=ImageDraw.Draw(I);T=lambda x,z:((x+32)*s,(z+48)*s)
gx,gz=np.meshgrid(np.linspace(-32,32,64*s//2),np.linspace(-20,30,50*s//2));u,t=UT(gx,gz);L=(t>LIT(u));m=Image.fromarray((L*90).astype('uint8')).resize((64*s,50*s));I.paste((255,240,190),(0,28*s),m)
for P in(CLIFF,PROM,ROAD_END):D.line([T(*p) for p in P],fill=(120,30,10),width=5)
D.line([T(*p) for p in EDGE],fill=(0,0,255),width=3);D.line([T(*p) for p in BACK],fill=(0,120,255),width=3)
D.rectangle([*T(-13,-11),*T(13,11)],outline=(255,0,0))
for P in(CLIFF,PROM):
    for p in P:D.text(T(*p),f'{float(HMAX(*p)):.0f}',fill=(0,0,0))
D.line([T(BACK_X[0],BZ),T(RX,BZ),T(RX,9)],fill=(0,90,0),width=4);D.line([T(LX,z) for z in(-14.5,13.6)],fill=(0,90,0),width=4);g=GATE;D.line([T(g['x']-g['w']/2,g['z']),T(g['x']+g['w']/2,g['z'])],fill=(0,90,0),width=7)
for x,z,a,b,r,h in DUNES:D.line([T(x+math.cos(q)*a*math.cos(r)-math.sin(q)*b*math.sin(r),z+math.cos(q)*a*math.sin(r)+math.sin(q)*b*math.cos(r)) for q in np.linspace(0,6.3,30)],fill=(150,110,30),width=2)
I.save(sys.argv[1])
