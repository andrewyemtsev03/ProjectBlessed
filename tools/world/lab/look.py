# Style tests: the same scene asked for in different ways, painted at the size the player sees it
import cv2,numpy as np,os,sys
from concurrent.futures import ThreadPoolExecutor
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))+'/../open');import place as p
D='/home/claude/work/lab/look';os.makedirs(D,exist_ok=True)
CAM='''It is one screen of a dark fantasy action game seen by a FIXED isometric camera looking down at 45 degrees (no horizon, no sky, no perspective: things far and near have the same size). The attached image is from the finished game: it shows the camera angle and how big a person is (about 64 pixels tall). Show only the place, no people, no animals.'''
OUT='''No text, no border. When done, copy the resulting PNG to ./painted.png and print its pixel size.'''
R={
'rich':'''Style: ink-and-paint gothic occult-noir painting, night, rain, wet, very rich fine detail, grim, majestic, like the attached image.''',
'bible':'''Style: like one experienced illustrator who knows what to leave out. Ink and gouache, night.
- Think in big flat shapes first. The open ground is CALM: two close dark values and a few large brush marks, almost no texture. About two thirds of the picture is quiet.
- Detail is allowed in one place only, where the work happens; it fades out away from it.
- One light, cold moonlight from the upper left; every standing thing throws one clean dark shadow to the lower right. Shadows are flat shapes, nearly black.
- Every object is there because somebody used it, and shows how. Nothing is decoration. No two objects are the same: each has its own size, wear and lean, and they stand in uneven groups with uneven gaps.
- Four colours in all.
Avoid what makes pictures look machine-made: even detail everywhere, noise texture, shiny highlights on everything, glowing lights, ornament, skulls, gothic arches, symmetry, a big thing in the exact middle, repeated copies.''',
'ink':'''Style: a page from a hand-inked black-and-white horror comic with flat colour washes laid under it. Bold brush ink: large areas of solid black, confident thick-to-thin outlines, hardly any hatching, no soft shading, no gradients, no texture. Under the ink only four flat muted colours. The ground is one flat colour broken by a few brush strokes. One cold light from the upper left cuts every object into a lit side and a solid black side. Every object is there because somebody used it, each different in size, wear and lean, in uneven groups. No glow, no ornament, no skulls, no symmetry, no repeated copies.'''}
R['calm']=R['bible'].replace('Ink and gouache, night.','Dark painted realism with ink outlines, night, the materials and darkness of the attached image: real wet wood, worn stone, heavy cloth, earth.').replace('almost no texture. About','only a soft hint of its material (wet earth, stubble, crust), no single blades or pebbles. About').replace('Four colours in all.','Few muted colours, night values: the brightest thing is the pale cloth or salt, the ground is dark but clearly lit enough to see a dark figure on it.')
S={
'shroud':'''THE PLACE: the Shroud Fields. The town lives from burying the dead of a whole kingdom, and here its burial cloths are washed and hung to dry: long rows of plain pale linen sheets on sagging ropes between crooked poles, on a bare dark hillside. The wind blows from the left. Some rows are full, some have only three sheets left, one rope has snapped and its sheets lie in the mud. Between the rows are wide lanes one can run along. A washing trough, a flat cart with folded linen.''',
'salt':'''THE PLACE: the Salt Pans. The town lives from burying the dead of a whole kingdom, and here is made the salt that keeps the bodies: wide shallow basins of still brine, cut in uneven rectangles by low flat mud dykes that serve as paths, some basins dry with a cracked white crust, some dark, one rust red. A few heaps of raked grey salt, a long wooden rake left lying, a board bridge over a sluice.'''}
RENDER='''Use your built-in image generation tool to EDIT the first attached image. Do not write code or draw with scripts. Make exactly one image, landscape 1536x1024.
The first image is the finished design of one screen of a dark game: its shapes, shadows, empty areas and arrangement were decided by the art director and are exactly right. The second image is from the same game and shows its rendering: materials, darkness, ink outline.
Render the design in that manner, with restraint. Keep every shape, every shadow and every empty area exactly where and as large as it is. Give things their material: wet worn wood, heavy damp linen, salt, earth. The calm ground stays calm: only a soft uneven tone of wet earth, a few faint tracks, NO pebbles, NO grass blades, NO puddle highlights, NO rain streaks. Shadows stay simple dark shapes. Darken the whole to night: cold, muted, low contrast in the ground, the pale things the brightest. Add nothing: no lamps, no new objects, no ornament.
No people, no text, no border. When done, copy the resulting PNG to ./painted.png and print its pixel size.
'''
def render(k):
    s,r=k;d=f'{D}/{s}_{r}_render';os.makedirs(d,exist_ok=True);cv2.imwrite(d+'/design.png',cv2.imread(f'{D}/{s}_{r}/painted.png'));cv2.imwrite(d+'/game.png',cv2.imread('/home/claude/work/lab/ref.png'));return k,p.codex(d,RENDER,['design.png','game.png'])
def one(k):
    s,r=k;d=f'{D}/{s}_{r}';os.makedirs(d,exist_ok=True);cv2.imwrite(d+'/game.png',cv2.imread('/home/claude/work/lab/ref.png'))
    return k,p.codex(d,f'Use your built-in image generation tool to make exactly one image, landscape 1536x1024. Do not write code or draw with scripts.\n{CAM}\n{S[s]}\n{R[r]}\n{OUT}\n',['game.png'])
if __name__=='__main__':
    if sys.argv[1]=='mid':
        with ThreadPoolExecutor(6) as e:a=[e.submit(one,(s,'calm')) for s in S]+[e.submit(render,(s,r)) for s in S for r in('bible','ink')];print([q.result() for q in a])
    else:
        with ThreadPoolExecutor(6) as e:print(list(e.map(one,[(s,r) for s in S for r in sys.argv[1:]])))
