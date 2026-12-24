# the walk map of the whole world, read from the plan in 6x6 windows at double size
import sys;sys.path.insert(0,'/home/claude/work/lab/two');from tiles import *
RX=np.linspace(0,PW-768,6).round().astype(int);RY=np.linspace(0,PH-512,6).round().astype(int)
B="""Use your built-in image generation tool to EDIT the attached image (out.png). Do not write code or draw with scripts. Make exactly one image, landscape 1536x1024, same framing, every outline in exactly the same place, pixel for pixel.

Turn it into a flat colour-coded game layout map of the same picture. The picture is seen by a fixed camera from above at 45 degrees, at night.
- pure green (0,255,0): every surface a person could walk on. {g}
- pure blue (0,0,255): where a person would fall or drown. {b}
- pure red (255,0,0): everything that stands up and blocks the way, each thing as one solid shape without holes, exactly as large as it is drawn, from its foot to its top. {r}
Reflections, light and shadow on the ground are ground. Only these three flat colours, no shading, no texture, no lines, no text. When done, copy the resulting PNG to ./painted.png and print its pixel size.
"""
G={'ash':('The dark ash ground, also the flat round burning places with their stone rims.','The black river. The darkness behind the slag ridge.','The rough black slag ridge at the edge, the long iron racks, single black rocks and the standing stone, boats.'),
'quarry':('All sawn stone floors on every terrace with their small dark holes, the timber ramps, the stairs.','Black water.','The vertical cut stone walls between the terraces, headstones, cranes, stone blocks, scaffolding, the raised smooth giant slab, the raw rock at the top.'),
'wood':('All wooden floors and needle ground, the flat round top of the giant stump and the ramp that leads up to it.','Nothing.','The pine trees: a whole block of trees is one shape. The bark side and the roots of the giant stump, the saw shed, log piles, stacks of planks, coffins, fire baskets.'),
'water':('The decks of all boats that lie side by side, the large barge deck, all planks and jetties, the paving.','The black water between and around the boats, also narrow gaps.','Lantern posts, bollards, ruins, walls.'),
'ring':('The paving with its brass patterns.','Black water.','The town wall, houses, towers, trees, lantern posts.'),
'clay':('All tiled floors and the black trodden ground, white salt crust.','The round pits, with their rims and plank ramps, full of clay or black.','The long low kilns, the great domed kiln, log piles.'),
'vigil':('The trodden ground, dark shiny puddles, the iron plate floors, ALL red grass, the narrow milky stream.','The cliff at the edge and the pale fog, the wide black river.','The giants in armour and their parts, scaffolds, saw frames, stacks of plates, heaps of nails, small boats.'),
'shroud':('The slab floors, the narrow milky gutters and streams with their rocky banks, the pale linen lying on the ground, the broad stairs.','The wide black river at the bottom.','The wash house, the round basins, the timber towers.'),
'salt':('All pans inside the plank dykes: pale dry salt, dark brine, rust red ones; the plank dykes themselves, the milky stream with its rocky banks, white crust.','The black sea outside the outermost dyke.','The heaps under black tarpaulins, lantern posts, the sledges, the black iron post in the round pan.')}
def one(k):
    i,j=k;d=f'{O2}/r/{i}_{j}';os.makedirs(d,exist_ok=True)
    if os.path.exists(d+'/painted.png'):return k,True
    x,y=RX[i],RY[j];I=np.clip(PL[y:y+512,x:x+768]*1.45,0,255).astype(np.uint8);cv2.imwrite(d+'/out.png',cv2.resize(I,(1536,1024),interpolation=cv2.INTER_CUBIC));L=[]
    for u in(80,384,690):
        for v in(60,256,450):
            q=land((x+u)*6,(y+v)*6)
            if q not in L:L.append(q)
    t=[' '.join(dict.fromkeys(G[q][n] for q in L)) for n in(0,1,2)];return k,p.codex(d,B.format(g=t[0],b=t[1],r=t[2]),['out.png'],tries=3)
def join():
    R=np.zeros((PH*2,PW*2,3),np.float32);Wt=np.zeros((PH*2,PW*2,1),np.float32);e=np.minimum.outer(np.minimum(np.arange(1024),1023-np.arange(1024)),np.full(1536,9999)).astype(np.float32);e=np.minimum(e,np.minimum(np.arange(1536),1535-np.arange(1536))[None]).astype(np.float32);e=(np.clip(e/60,0,1)**2+1e-4)[...,None]
    for i in range(6):
        for j in range(6):
            f=f'{O2}/r/{i}_{j}/painted.png'
            if not os.path.exists(f):print('missing',i,j);continue
            y,x=RY[j]*2,RX[i]*2;R[y:y+1024,x:x+1536]+=cv2.imread(f)*e;Wt[y:y+1024,x:x+1536]+=e
    R/=np.maximum(Wt,1e-6);k=R.argmax(2);o=np.zeros_like(R,np.uint8);o[np.arange(R.shape[0])[:,None],np.arange(R.shape[1])[None],k]=255;cv2.imwrite(D+'/wwalk.png',o)
    a=np.clip(PL*1.3,0,255).astype(np.uint8);cv2.imwrite('/home/claude/work/shots/walk.jpg',cv2.addWeighted(a,.8,cv2.resize(o,(PW,PH),interpolation=cv2.INTER_AREA),.35,0),[1,85])
PL=cv2.imread(D+'/wplan.png')
if __name__=='__main__':
    if sys.argv[1]=='read':
        with ThreadPoolExecutor(6) as e:print([k for k,ok in e.map(one,[(i,j) for j in range(6) for i in range(6)]) if not ok])
    join()
