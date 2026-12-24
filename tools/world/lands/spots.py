# photograph places of the world at the player's camera: spots.py name u,v[,h] ... (plan pixels) -> shots/name.jpg
import sys,json,subprocess,cv2,numpy as np
n=sys.argv[1];z=1.;P=[]
for a in sys.argv[2:]:
    if a.startswith('zoom='):z=float(a[5:]);continue
    q=list(map(float,a.split(',')));P.append(q+[0.]*(3-len(q)))
W='/home/claude/work/'
open('/tmp/spots.js','w').write('''//reload _bench/world
G.enter(true);G.live(9);const g=G.game;for(let i=0;i<20;i++)G.step(.03);const wait=ms=>new Promise(r=>setTimeout(r,ms));
const KX=1024/15.5*Math.SQRT1_2,KY=KX*Math.sin(.76),KH=1024/15.5*Math.cos(.76),W=(u,v,h)=>{const X=u*6-11008,Y=v*6-8000,a=(X-1792)/KX+17.6,b=(Y-512-2.3*KH+KH*h)/KY+3.8;return[(a+b)/2,(b-a)/2]};let n=0;
for(const[u,v,h]of %s){const[x,z]=W(u,v,h);g.pos.set(x,G.hgt(x,z),z);g.vel=[0,0];g.safe=99;g.hp=g.maxHp;if(g.herd)g.herd.t=0;for(let i=0;i<60;i++){G.step(.0001);await wait(40);if(!G.ground.busy)break}for(let i=0;i<70;i++){g.safe=99;G.step(.03)}g.pos.set(x,G.hgt(x,z),z);for(let i=0;i<60;i++){G.step(.0001);await wait(40);if(!G.ground.busy)break}out['sp_'+n++]=shot()}
console.log(n,'done');'''%json.dumps(P))
print(subprocess.run([W+'go.sh','/tmp/spots.js','400','1500'],capture_output=True,text=True).stdout)
F=[cv2.imread(f'{W}shots/sp_{i}.jpg') for i in range(len(P))];c=2 if len(F)<9 else 3
while len(F)%c:F.append(np.zeros_like(F[0]))
o=np.vstack([np.hstack(F[i:i+c]) for i in range(0,len(F),c)]);cv2.imwrite(f'{W}shots/{n}.jpg',o if c==2 else cv2.resize(o,None,fx=.7,fy=.7,interpolation=3),[1,89])
