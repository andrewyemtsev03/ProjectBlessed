# paint.py: the painter (ChatGPT through the codex command line) works over the picture the geometry draws
import sys;sys.path.insert(0,__file__.rsplit('/',1)[0]);from yard import *
import shutil,subprocess,time
from concurrent.futures import ThreadPoolExecutor
REF='/home/claude/work/lab/two/ref_town.png'
def codex(d,prompt,refs,tries=3):
    out=d+'/painted.png'
    for k in range(tries):
        if os.path.exists(out):break
        c=['codex','exec','--skip-git-repo-check','--sandbox','danger-full-access','-C',d]
        for r in refs:c+=['-i',r]
        try:subprocess.run(c+['--',prompt],stdin=subprocess.DEVNULL,stdout=open(d+'/log','w'),stderr=subprocess.STDOUT,timeout=600,cwd=d)
        except subprocess.TimeoutExpired:pass
    im=cv2.imread(out) if os.path.exists(out) else None;return None if im is None else im.shape
WHOLE='''Use your built-in image generation tool to EDIT the FIRST attached image. Do not write code, do not draw with scripts. Make exactly one image, landscape 1536x1024.
The FIRST image is a plain grey block model of one place in a dark isometric action game, seen by a FIXED orthographic camera from above at 45 degrees. No horizon, no perspective. Paint over it: every wall, step, edge, post, roof and object stays EXACTLY where it is, with exactly the same outline and size. Do not move, add or remove any building, wall or stair. The result laid over the model must match line for line.
The SECOND image shows the MANNER to paint in (not the content): hand-inked dark fantasy comic, fine black ink lines, dense hand-made stonework, deep wet night, warm amber light only where fire burns, broken amber reflections on wet stone, muted slate, moss and umber colours. Match its richness, its contrast and its fine detail.
THE PLACE: the wash house of a gothic town, where the linen of the dead is washed and dried, standing alone in a black river at night after rain.
- Everything outside of the walls is the black still river: near black, only a few faint cold glints, and long broken amber reflections straight below the lamps. No land, no boats.
- Back building (the long dark roof and its front): an old gothic stone wash house, steep slate roof with a sagging ridge, mossy, front wall with buttresses, narrow pointed windows glowing dim amber, one arched black door. The tall square block at its right end is the DRYING TOWER: timber louvres all around its upper half, warm light leaking between the slats, steep slate cap. The low wing at the left: darker stone, slate roof, small shutters.
- The high gallery in front of it: a brick floor in herringbone, sooty and wet. The three round brown things are big round COPPER KETTLES of dark milky boiling water on brick hearths, a low fire glowing in the mouth of each hearth.
- The tall wall below the gallery: great old stone blocks with dark drip stains, iron rings and three small carved stone faces as spouts.
- The left yard (the large plain grey floor): old uneven cobbles, darker, with two long worn stone gutters running through them and shallow puddles. Leave it OPEN and EMPTY: nothing stands on it.
- The lower court near the entrance: big worn flagstones around one large round worn stone relief of two folded hands, flat in the floor. The brown round thing is a wooden wash tub, the brown block a bench.
- The oval pool: shallow clear black-green water; under the water a pale old MOSAIC, rings and long thin rays around the middle, broken and half lost in places. The round stone in the middle is a carved drain stone with a short pillar. The two grey blocks are sloped stone washing benches.
- The bank around the pool: large pale smooth stone slabs laid in rings around the pool, polished by a hundred years of wet feet, dark joints, wet.
- Stairs: worn stone steps, each step where it is. The parapets and outer walls: thick old stone with broad worn coping. The two brown poles are tall ship-like timber masts with iron bands. The brown blocks are a plank table and a hand cart.
LIGHT: deep night. Small iron lanterns burn on top of the four square gate posts; the kettle fires; the windows; a warm glow on the ground behind the pool, between the two masts. Pools of amber light and long vertical broken reflections on the wet floor below each light, everything between them dark but readable. The floors keep fine readable detail everywhere.
FORBIDDEN: any hanging cloth, linen, clothes lines or ropes (they are added later), people, animals, text, border, fog, rain streaks, candles, extra objects on the open floors, blur, photographic look, 3D-render look.
When done, copy the resulting PNG to ./painted.png and print its pixel size.
'''
def whole(vs):
    def f(v):
        d=f'{OUT}whole_{v}';os.makedirs(d,exist_ok=True);cv2.imwrite(d+'/model.png',cv2.resize(cv2.imread(OUT+'grey.png'),(1536,1024),interpolation=cv2.INTER_AREA));shutil.copy(REF,d+'/manner.png');t=time.time();print(v,codex(d,WHOLE,['model.png','manner.png']),round(time.time()-t),flush=True)
    with ThreadPoolExecutor(4) as e:list(e.map(f,vs))
TILE='''Use your built-in image generation tool to EDIT the FIRST attached image. Do not write code, do not draw with scripts. Make exactly one image, landscape 1536x1024.
The FIRST image is one screen of a dark isometric action game at night, enlarged four times from a small painting and therefore soft. Paint it again as the sharp finished screen. {f}
Everything keeps its exact place, outline, size, colour and light: laid over the first image the result must match line for line. A grown person would be 85 pixels tall here, a door 120.
The SECOND image shows the finished manner: fine black pen lines, dense hand-made materials, deep blacks, wet shine. Match its sharpness and richness. The THIRD image is the whole place this screen is cut from, for orientation only ({n}).
What is soft becomes a thing made by a craftsman: single stones with worn and chipped edges, moss in the joints, single slates, bricks, boards with seams and nails, iron, chisel marks, tiny mosaic stones. Reflections of light are long, vertical, broken into irregular horizontal flecks. Floors stay calm: nothing is added on them, no rubble, no tufts.
The game adds rain and hanging cloth itself: paint NO rain, no cloth, no ropes. No people, no text, no border, no candles, no fog, nothing new.
When done, copy the resulting PNG to ./painted.png and print its pixel size.
'''
NOTE=[['river and the corner of a roof','the slate roof of the wash house','the slate roof and the drying tower with lit louvres','the drying tower and the river','river'],['the low wing','brick gallery with copper kettles, stairs and the cobbled yard','copper kettles, the gallery wall with stone faces, the bank of the pool','the wide stairs and the bank of the pool','river'],['the nook and the cobbled yard','the cobbled yard with stone gutters, the parapet, the pool','the pool with its sun mosaic under water','the pale stone bank of the pool and its low outer wall','river'],['the outer wall','the entrance court with the great stone relief of two hands, lantern posts','the short steps, the low outer wall of the pool, river','the low outer wall and the river','river'],['river','the entrance steps and the river','river','river','river']]
XS=[0,1152,2304,3456,4608];YS=[0,768,1536,2304,3072]
def full(v):
    big=cv2.resize(cv2.imread(f'{OUT}whole_{v}/painted.png'),(W,H),interpolation=cv2.INTER_CUBIC);S=big.copy();M=np.zeros((H,W),np.uint8);O=render(build())[0];land=np.zeros((H,W),np.uint8);y=build();land[y.m.ravel()[O]>0]=1
    D=f'{OUT}t_{v}';os.makedirs(D,exist_ok=True)
    def one(q):
        i,j=q;x,yy=XS[i],YS[j];d=f'{D}/{i}_{j}';os.makedirs(d,exist_ok=True)
        if not os.path.exists(d+'/painted.png'):
            cv2.imwrite(d+'/guide.png',S[yy:yy+1024,x:x+1536]);shutil.copy(REF,d+'/manner.png');shutil.copy(f'{OUT}whole_{v}/painted.png',d+'/whole.png');some=M[yy:yy+1024,x:x+1536].any()
            print(q,codex(d,TILE.format(f='The parts along its sides that are already sharp are finished: leave them exactly as they are and let everything run on from them.' if some else '',n=NOTE[j][i]),['guide.png','manner.png','whole.png']),flush=True)
        return q,cv2.imread(d+'/painted.png')
    for a,b in((0,0),(1,1),(1,0),(0,1)):
        J=[(i,j) for j in range(b,5,2) for i in range(a,5,2) if land[YS[j]:YS[j]+1024,XS[i]:XS[i]+1536].mean()>.004]
        with ThreadPoolExecutor(8) as e:R=list(e.map(one,J))
        for (i,j),im in R:
            if im is None:print('missing',i,j);continue
            im=cv2.resize(im,(1536,1024)) if im.shape[:2]!=(1024,1536) else im;x,yy=XS[i],YS[j];sl=np.s_[yy:yy+1024,x:x+1536];done=M[sl]>0;src=S[sl].astype(np.float32);im=im.astype(np.float32)
            # the same darkness and colour as the plan, over wide areas
            pl=big[sl].astype(np.float32);k=(0,0);im=np.clip(im+(cv2.GaussianBlur(pl,k,60)-cv2.GaussianBlur(im,k,60))*.8,0,255)
            dist=cv2.distanceTransform(done.astype(np.uint8),cv2.DIST_L2,5);al=np.clip(1-dist/70,0,1);al[~done]=1
            if x>0:al*=1 if done[:, :40].all() else np.clip(np.arange(1536)/40,0,1)[None]
            if yy>0:al*=1 if done[:40].all() else np.clip(np.arange(1024)/40,0,1)[:,None]
            if x+1536<W:al*=1 if done[:,-40:].all() else np.clip((1535-np.arange(1536))/40,0,1)[None]
            if yy+1024<H:al*=1 if done[-40:].all() else np.clip((1023-np.arange(1024))/40,0,1)[:,None]
            S[sl]=(src*(1-al[...,None])+im*al[...,None]).astype(np.uint8);M[sl]=255
        print('round done',flush=True)
    cv2.imwrite(OUT+'full.png',S);cv2.imwrite(OUT+'full_s.jpg',cv2.resize(S,(2048,1365),interpolation=cv2.INTER_AREA),[1,92])
if __name__=='__main__':globals()[sys.argv[1]](*sys.argv[2:])
