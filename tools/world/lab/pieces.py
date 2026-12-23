# Loose pieces for things that live in the game: painted flat on on a green ground, then cut out
import cv2,numpy as np,os,sys
from concurrent.futures import ThreadPoolExecutor
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))+'/../open');import place as p
D='/home/claude/work/lab/pieces';os.makedirs(D,exist_ok=True)
Q='''Use your built-in image generation tool to make exactly one image, landscape 1536x1024. Do not write code or draw with scripts.
It is a sheet of loose pieces for a dark hand-inked game. The attached image is a finished screen of that game and shows the rendering: crisp brush-ink outlines, solid dark shadow shapes, worn heavy material, cold muted night colours, no gloss.
{t}
Each piece is seen exactly from the FRONT, flat on, not from above. The whole background is one perfectly flat pure green (0,255,0), also inside holes and between strips; no shadows on the green, no green on the pieces. The pieces do not touch each other and leave a clear margin.
No text, no numbers, no border. When done, copy the resulting PNG to ./painted.png and print its pixel size.
'''
T={'grass':'''THE PIECES: twelve separate tufts of tall wild grass in three rows of four, each about 280 pixels wide and 230 high, standing on a flat baseline, all blown by the wind so that the blades bend over to the RIGHT. Bold and simple like a woodcut: each tuft is only 6 to 9 very BROAD long blades (25 pixels wide at the foot, ending in a sharp point), filled with one flat dark blood red, two or three blades with a slightly lighter red upper edge, large solid black shapes between the blades at the foot, thick black outline. No thin hairs, no texture, no small leaves, no curls, no seed heads. Every tuft clearly different in outline: wide and low, narrow and tall, one blade broken over, a gap in the middle, one with a single long blade reaching far out. Nothing but the blades: no soil, no shadow.''',
'linen':'''THE PIECES: eight hanging linen sheets in two rows of four, each about 300 pixels wide and 400 high, hanging straight down in still air from a straight top edge that is folded over a rope (the rope itself is not shown). Plain burial linen, pale grey-ivory, with long simple vertical folds drawn as solid shadow shapes. Each one different: 1 whole and clean; 2 with a big faded brown stain at the bottom; 3 narrow, with a torn corner; 4 patched with a square of darker cloth; 5 ragged lower edge; 6 one long tear from below; 7 yellowed, two small holes; 8 short, only 260 high.''',
'dyed':'''THE PIECES: eight hanging cloths in two rows of four, each about 300 pixels wide and 400 high, hanging straight down in still air from a straight top edge that is folded over a rope (the rope itself is not shown), with long simple vertical folds drawn as solid shadow shapes. Upper row: four mourning cloths, two dyed soot black (dark grey-blue, so that the folds can still be seen), two dyed dark dried-blood red. Lower row: four very old grey cloths torn into long uneven hanging strips, one can see through between the strips.''',
'great':'''THE PIECE: one single gigantic linen sheet, as wide as a house, about 1400 pixels wide and 820 high, hanging from its straight top edge, sagging folds sweeping from the two upper corners towards the middle, drawn as a few large solid shadow shapes; the lower edge is torn and uneven, near the lower right there is one large ragged hole, a few big old patches. Plain pale grey-ivory burial linen.''',
'poles':'''THE PIECES: seven standing wooden poles side by side, each a crooked, stripped, weathered tree trunk with knots and an old rope wound around its top end, all standing upright on the same baseline. Five thin ones, about 60 pixels wide and 620 high, all different: one leaning a little to the left, one a little to the right, one with a fork at the top, one propped by a short second pole, one split. Two great masts, about 110 pixels wide and 920 high, straight, with iron bands and thick rope wound at the top.'''}
def one(n):
    d=f'{D}/{n}';os.makedirs(d,exist_ok=True);cv2.imwrite(d+'/game.png',cv2.imread('/home/claude/work/lab/look/shroud_ink_render/painted.png'));return n,p.codex(d,Q.format(t=T[n]),['game.png'])
def cut(n):
    i=cv2.imread(f'{D}/{n}/painted.png').astype(np.float32);b,g,r=i[...,0],i[...,1],i[...,2];k=np.clip((g-np.maximum(r,b)-25)/90,0,1);a=1-k;i[...,1]=np.minimum(g,np.maximum(r,b)*1.04);o=np.dstack([i,a*255]).clip(0,255).astype(np.uint8);cv2.imwrite(f'{D}/{n}.png',o);return o
if __name__=='__main__':
    n=[q for q in(sys.argv[1:] or T)]
    with ThreadPoolExecutor(4) as e:print(list(e.map(one,n)))
    for q in n:cut(q)
