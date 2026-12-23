# film a run: strip.py name every_s x,z x,z ... -> shots/strip_name.jpg (contact sheet, one frame every so many seconds, as the player sees it)
import sys,json,subprocess,cv2,numpy as np,glob,os
LANDN=''
if '@' in sys.argv[1]:sys.argv[1],LANDN=sys.argv[1].split('@')
name,ev=sys.argv[1],float(sys.argv[2]);P=[list(map(float,a.split(','))) for a in sys.argv[3:]];W='/home/claude/work/'
for f in glob.glob(W+'shots/st_*.jpg'):os.remove(f)
open('/tmp/strip.js','w').write('''//reload %s
G.enter(true);G.live(9);const g=G.game;for(let i=0;i<20;i++)G.step(.03);const wait=ms=>new Promise(r=>setTimeout(r,ms)),P=%s,EV=%f;let n=0,t=0,acc=EV-.3,len=0;
g.pos.set(P[0][0],G.hgt(...P[0]),P[0][1]);const load=async()=>{for(let i=0;i<60;i++){G.step(.0001);await wait(40);if(!G.ground.busy)break}};g.safe=99;for(let i=0;i<60;i++)G.step(.03);
for(let k=1;k<P.length;k++){const path=g.findPath(P[k][0],P[k][1],g.pos.x,g.pos.z)||[P[k]];for(const q of path)for(let s=0;s<4000;s++){if(s%%40==39){if(Math.hypot(g.pos.x-(g._x??1e9),g.pos.z-(g._z??0))<.6)break;g._x=g.pos.x;g._z=g.pos.z}const dx=q[0]-g.pos.x,dz=q[1]-g.pos.z,l=Math.hypot(dx,dz);if(l<.3)break;const v=6.1;g.safe=99;g.hp=g.maxHp;g.vel=[dx/l*v,dz/l*v];g.face=Math.atan2(dx,dz);const d=Math.min(l,v/30);g.pos.x+=dx/l*d;g.pos.z+=dz/l*d;g.pos.y=G.hgt(g.pos.x,g.pos.z);G.step(1/30);t+=1/30;len+=d;acc+=1/30;if(acc>=EV&&n<28){acc=0;await load();out['st_'+String(n++).padStart(2,'0')]=shot()}}}
console.log('seconds',t.toFixed(0),'metres',len.toFixed(0),'frames',n);
'''%(('_bench/'+LANDN) if LANDN else '',json.dumps(P),ev))
print(subprocess.run([W+'go.sh','/tmp/strip.js','400','600'],capture_output=True,text=True).stdout)
F=[cv2.resize(cv2.imread(f),(480,270),interpolation=cv2.INTER_AREA) for f in sorted(glob.glob(W+'shots/st_*.jpg'))];c=4
while len(F)%c:F.append(np.zeros_like(F[0]))
cv2.imwrite(W+f'shots/strip_{name}.jpg',np.vstack([np.hstack(F[i:i+c]) for i in range(0,len(F),c)]),[1,88])
