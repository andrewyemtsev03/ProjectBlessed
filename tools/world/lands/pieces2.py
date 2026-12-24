# loose pieces for what is alive in the world, in the new look: painted on green, cut out, packed
import sys;sys.path.insert(0,'/home/claude/work/lab/two');from plan import *
PD=D+'/pieces'
Q='''Use your built-in image generation tool to make exactly one image, landscape 1536x1024. Do not write code or draw with scripts.
It is a sheet of loose pieces for a dark isometric action game. The attached image is a finished screen of that game: match its rendering exactly: fine pen lines, deep blacks, wet shine, worn material, night colours, warm light where it says so.
{t}
The whole background is one perfectly flat pure green (0,255,0), also inside holes and between things; no shadows, no glow and no reflections on the green, no green on the pieces. The pieces do not touch each other and leave a clear margin of at least 40 pixels.
No text, no numbers, no border. When done, copy the resulting PNG to ./painted.png and print its pixel size.
'''
T2={
'lit':('shroud','''THE PIECES: eight hanging sheets of burial linen in two rows of four, each about 300 pixels wide and 420 high, seen exactly from the FRONT, flat on, hanging straight down in still air from a straight top edge that is folded over a rope (rope not shown), long soft vertical folds, wet and thin. UPPER ROW: a lantern burns close behind each sheet, so the cloth glows like a lampshade: bright warm yellow in the middle, fading to orange and then to dark grey-brown towards the edges, folds drawn as darker lines in the glow. LOWER ROW: the same kind of sheets with no light behind them: cold dark grey-white, folds nearly black. All eight different: whole, patched, ragged lower edge, one torn corner, one long tear, one narrow, one stained, one short.'''),
'veil':('shroud','''THE PIECE: one single GIGANTIC sheet of burial linen, as wide as a church, about 1440 pixels wide and 860 high, seen exactly from the front, hanging from its two upper corners and many rings along a slightly sagging top edge, sweeping deep folds from both corners to the middle, thin and wet. Two great fires burn far behind it: two broad soft patches of bright warm yellow light glow through the cloth left and right of the middle, fading to orange and then to cold grey-white at the edges; the folds cross the glow as darker lines. The lower edge is worn and hangs in uneven soft points.'''),
'posts':('shroud','''THE PIECES, all standing upright on the same flat baseline near the lower edge, seen from the front: 1 to 4: four timber posts for washing lines, each made of two crossed legs lashed together with rope near the top and a third short brace, about 150 pixels wide and 620 high, dark wet old wood, all different; 5 and 6: two single straight posts with iron hooks, 60 pixels wide, 620 high; 7: an iron ship lantern on a curved iron post, burning, 200 wide and 640 high; 8: the same kind of iron lantern alone with its ring, burning, 130 wide and 190 high; 9: the same lantern alone, a little different.'''),
'urns':('clay','''THE PIECES: clay urns exactly as they stand at the left edge of the attached screen, seen by the same camera from above at 45 degrees, so that one looks a little into the dark round opening. Four rows. ROW 1 and ROW 2: twelve whole urns, six in a row, each about 170 pixels wide and 210 high: fired dark clay, rust brown to nearly black, wet, a cold highlight on one shoulder and a thin warm orange rim light on the right side; different necks and shoulders: slim, broad, with two small handles, with a pressed ring pattern, with a tied cloth lid, with a sealed wax lid. ROW 3: six urns broken off, only the lower third is standing, jagged edge, dark inside, grey ash running out. ROW 4: six flat heaps of shards with a little grey ash, 200 wide and 70 high.'''),
'reds':('vigil','''THE PIECES: twelve separate clumps of the tall blood-red grass of the attached screen, in three rows of four, each about 290 pixels wide and 240 high, seen from the front, standing on a flat baseline, combed by the wind so that all blades bend over to the RIGHT in long soft arcs. Each clump is dense and almost black at the foot and opens into 20 to 30 long slender pointed blades, deep blood red with a few brighter red tips and thin cold highlights of rain. Every clump has a clearly different outline: wide and low, tall and narrow, split, flattened, with long blades reaching out. Nothing but grass.'''),
}
def one(n):
    d=f'{PD}/{n}';os.makedirs(d,exist_ok=True)
    if not os.path.exists(d+'/painted.png'):shutil.copy(f'{D}/{T2[n][0]}_a/painted.png',d+'/game.png');p.codex(d,Q.format(t=T2[n][1]),['game.png'],tries=3)
    return n
def cut(n):
    i=cv2.imread(f'{PD}/{n}/painted.png').astype(np.float32);b,g,r_=i[...,0],i[...,1],i[...,2];m=np.maximum(r_,b);k=np.clip((g-m-30)/80,0,1)*np.clip((g-60)/60,0,1);a=1-k;i[...,1]=np.where(a<1,np.minimum(g,m*1.0),g);o=np.dstack([i,a*255]).clip(0,255).astype(np.uint8);cv2.imwrite(f'{PD}/{n}.png',o);return o
if __name__=='__main__':
    n=sys.argv[1:] or list(T2)
    with ThreadPoolExecutor(5) as e:print(list(e.map(one,n)))
    F=[]
    for q in n:
        o=cut(q).astype(np.float32);a=o[...,3:]/255;F.append(cv2.resize((o[...,:3]*a+np.float32([70,40,60])*(1-a)).astype(np.uint8),(1024,683),interpolation=3))
    while len(F)%2:F.append(np.zeros_like(F[0]))
    cv2.imwrite('/home/claude/work/shots/a.jpg',np.vstack([np.hstack(F[i:i+2]) for i in range(0,len(F),2)]),[1,88])
