# Concepts for a region: one bold idea, clean ground, almost nothing in the way. Shown to the owner before anything is built
import cv2,numpy as np,os
from concurrent.futures import ThreadPoolExecutor
import place as p,parish as r
D='/home/claude/work/open/concept';os.makedirs(D,exist_ok=True)
Q='''Use your built-in image generation tool to EDIT the attached image. Do not write code or draw with scripts. Make exactly one image, landscape 1536x1024.
It is a region of a dark gothic action role-playing game (think of the grandest areas in Diablo or Path of Exile), seen by a fixed high isometric camera, no horizon, no perspective. The cathedral with the round glass floor (upper left) and the walled town with its gate (upper right) are finished and stay exactly as they are. Paint all of the flat grey area. A person is only 13 pixels tall here.

What makes the finished cathedral good: a clean open floor, clear bold edges, one unforgettable idea, strong colour and light. The land must have exactly those qualities.
- ONE bold idea for the whole land, carried by ONE kind of ground that is beautiful by itself.
- CLEAN: 85 percent of the grey area is completely open ground where nothing stands. One can run from the town gate in any direction for a long way without meeting an obstacle.
- Only {n} big things stand on the whole land, each enormous, with a bold simple silhouette, far apart from each other (at least 250 pixels of empty ground between them).
- NO clutter at all: no bushes, hedges, small trees, reeds, tents, carts, crates, fences, field walls, small ruins, rubble heaps, gravestones, spears, banners. Detail lies flat in the ground itself.
- The left and lower edges of the picture end in one clear natural border.
THE IDEA: {t}
Style exactly like the finished cathedral: ink-and-paint gothic occult-noir painting, night, rain, wet, rich detail, grim, majestic. Not cartoony. No text, no people, no border, no candles. When done, copy the resulting PNG to ./painted.png and print its pixel size.
'''
T={'nave':(5,'''THE ENDLESS NAVE. The cathedral was once a hundred times larger, and this whole land was its floor. The ground is one immense plain of huge worn dark flagstones, wet and shining, inlaid with long flat bands of brass and faded giant stained-glass patterns that glow faintly blue and gold from below, crossed by thin flat cracks. On it stand only the stumps of colossal pillars, each as wide as a house. Along the left and lower edges the floor simply breaks off into a black bottomless drop.'''),
'mirror':(4,'''THE MIRROR FLOOD. The whole land lies under a perfectly still sheet of water only ankle deep, black and silver, that mirrors a huge pale moon and torn clouds; under it one sees pale sand in long clean ripples. Hooded stone saints as tall as towers stand far apart in the water, heads bowed, each with its long reflection. Low light, cold silver blue, with one warm glow at each saint's hollow chest. At the left and lower edges the pale sand drops off into deep black sea.'''),
'red':(4,'''THE RED VIGIL. The whole land is one smooth sea of low blood-red grass, ankle high, combed by the wind into huge sweeping curves, wet and glinting, with a few wide bare swirls of pale grey ash where nothing grows. In it kneel a few colossal knights in black armour, dead and turned to iron, bent over their swords, taller than the houses of the town. The only colour is that deep red against black and cold silver light. At the left and lower edges the red grass ends at a clean black cliff with fog below.'''),
'bell':(4,'''THE FALLEN CHIME. The great bells of heaven fell here. The ground is smooth dark bronze-green slate, polished by rain, and around every place where a bell struck, huge clean concentric rings run through the stone like ripples frozen in water, their grooves filled with faint molten gold light; the rings of different bells meet and cross each other. A few bells as large as churches lie where they fell, tilted, cracked, half sunk. At the left and lower edges the slate ends in a clean broken edge over black water.''')}
def guide():
    t=1536/r.W;C=r.base(t);M=r.known(t);M[:,round((9850-r.X)*t):]=0;M[:round((6120-r.Y)*t)]=0
    for q in(r.CP,r.TW):cv2.fillPoly(M,[np.round((q-(r.X,r.Y))*t).astype(int)],255)
    G=np.clip(255*(C/255.)**.82*1.08,0,255).astype(np.uint8);G[M==0]=(74,72,70);return G
def f(n):
    d=f'{D}/{n}';os.makedirs(d,exist_ok=True);cv2.imwrite(d+'/guide.png',guide());return n,p.codex(d,Q.format(n=T[n][0],t=T[n][1]),['guide.png'])
if __name__=='__main__':
    with ThreadPoolExecutor(4) as e:print(list(e.map(f,T)))
