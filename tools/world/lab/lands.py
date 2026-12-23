# Whole lands, designed as flat comic ink first (work = why the place exists, toy = what is fun to do there with your feet)
import cv2,numpy as np,os,sys
from concurrent.futures import ThreadPoolExecutor
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))+'/../open');os.chdir(os.path.dirname(os.path.abspath(__file__))+'/../open')
import place as p,vigil as r
D='/home/claude/work/lab/land';os.makedirs(D,exist_ok=True)
INK='''Style of everything you paint: a hand-inked page of a grim horror comic with flat dark colour washes under the ink. Bold brush ink: solid black shadow shapes, confident thick-to-thin outlines, hardly any hatching, no soft shading, no gradients, no texture noise. The open ground is one flat dark colour with only a few brush strokes and tracks in it. Few muted night colours. One cold moonlight from the upper left cuts every object into a lit side and a solid black side with a clean black shadow to the lower right.
Avoid everything that makes a picture look machine-made: even detail everywhere, repeated copies, regular spacing, symmetry, ornament, gothic arches, skulls, statues, glowing lights, lamps, candles.'''
Q='''Use your built-in image generation tool to EDIT the attached image. Do not write code or draw with scripts. Make exactly one image, landscape 1536x1024.
It is one land of a dark action game, seen by a FIXED isometric camera looking down at 45 degrees: no horizon, no sky, no perspective, near and far things have the same size. The ruined cathedral (upper left) and the walled town with its gate (upper right) are finished and stay exactly as they are. Paint all of the flat grey area, up to the edges. A person is only 13 pixels tall here, a door 16, a cart 24 long: draw everything at that scale, do not make things giant.
{t}
HOW IT IS LAID OUT: a hero runs here freely in every direction, fast, and fights groups of monsters. {space}
{ink}
No people, no text, no border. When done, copy the resulting PNG to ./painted.png and print its pixel size.
'''
T={
'shroud':('''THE LAND: THE SHROUD FIELDS. This town lives from burying the dead of a whole kingdom. On the bare dark slopes outside its gate the burial linen is washed, hung and dried.
- The hanging linen: thin ropes on crooked poles, a little taller than a person, with plain pale sheets, in long lines that bend with the slope. They form six separate fields, each clearly different: one dense like a maze; one nearly empty with single sheets left; one where every rope has snapped and the linen lies in the mud; one of huge sheets as long as a house, on tall masts; one dyed black and dark red; one old and grey, torn to strips.
- Below the gate at the right: a row of sunk stone washing basins, white with lye, their waste water runs downhill in long pale stains.
- Lower middle: the folding floor, a wide bare floor of old planks level with the ground, a few flat carts and stacks of folded linen at its edge.
- Far left: the burning ground, a great black circle of ash where unclaimed linen is burned.
- At the left and lower edges of the picture the slope ends at a black river with a clear natural bank.''','''The rows of linen hide what is behind them but do not close the way: one can slip through anywhere. Between the six fields lie broad empty drying greens, each large enough for a big fight. Long lanes between the rows invite running. From every spot at least two different things can be seen ahead. Nothing else stands around: no fences, bushes, trees or rubble.'''),
'salt':('''THE LAND: THE SALT PANS. This town lives from burying the dead of a whole kingdom, and here is made the salt that keeps the bodies. A flat tidal marsh cut into basins by low mud dykes.
- The basins: shallow, of very uneven size and shape, some as large as a field, some small, following old crooked water lines, not a grid. Four kinds: still black brine; half dry with a pale rim; dry with a thick cracked white crust; a few rust red.
- The dykes: low flat mud banks, wide enough for a cart, narrow ones for one person; they meet in broad trampled yards.
- Narrow black channels, two steps wide, run between some basins, with plank bridges and small wooden sluices.
- Lower middle: the salt store, one long hill of raked grey salt as tall as a house, half covered with weighted sailcloth, wooden runways leading up on it, baskets and sledges at its foot.
- Right, below the gate: the boiling sheds, three low open roofs over long lead pans, black smoke stains, stacks of cut peat.
- Far left: the drowned part, dykes broken by the tide, basins run together into one shallow sheet with posts standing in it.
- At the left and lower edges of the picture the marsh ends in black tidal mud and deep water.''','''White crust, shallow brine and dykes can all be walked on; only the black channels and the deep water cannot. So the ground is open and wide, everything lies low and one sees far. The big white basins and trampled yards are the places for big fights, the dykes are fast straight ways between them, and there is always more than one way round. Nothing else stands around: no fences, bushes, trees or rubble.''')}
T['vigil']=('''THE LAND: THE RED VIGIL. Four giants in iron armour, each as tall as the cathedral, died here long ago in a sea of blood-red grass. This town lives from burying the dead, and coffins need nails: people have been sawing the iron off these giants for a hundred years.
- The four giants are far apart and completely different from each other: (upper left) one still kneels upright with his great sword before him, untouched; (lower left) one has fallen on his side, his helmet has rolled away and lies open, dark and hollow; (lower middle) one sits bent forward with his arms round his knees, rough timber scaffolding against his back, big square pieces of his armour already cut away so that one sees he is empty inside; (right) of the last one only the boots, the shins and the hem of his iron cloak are left, everything above is sawn off, flat cut plates lie stacked beside him.
- The grass: short trampled dull red-brown ground everywhere, and on it large dense beds of tall dark blood-red grass with ragged edges, twenty to sixty paces wide, lying like islands with broad open lanes and clearings between them. The wind has laid all grass towards the lower right.
- Two or three pale sledge tracks lead from the giants to the town gate, where the iron is hauled in. A few single cut plates have been lost beside the tracks.
- At the left and lower edges of the picture the land ends in a clean black cliff with pale fog below.''','''Everything is walkable except the giants themselves and the cliff; one can run through the tall grass too, but cannot see what is in it. The clearings between the grass beds are the places for big fights. Nothing else stands around: no fences, bushes, trees, rocks or rubble.''')
T['quarry']=('''THE LAND: THE HEADSTONE QUARRY. This town buries the dead of a whole kingdom, and every one of them needs a stone. A pale hill is being cut away, block by block.
- The ground everywhere is flat pale grey stone, swept and scraped, with straight drag marks of sledges running to the town gate.
- Middle and right, large: THE HILL that is left, cut into THREE broad flat terraces, one above the other, each step as high as two and a half people (30 pixels). The terraces rise AWAY from the viewer: the lowest is in front (lower in the picture), the highest at the back, so that every vertical cut face looks towards the viewer and is seen clearly as one clean dark-grey cliff with straight saw lines. Each terrace is a wide empty floor, at least 150 pixels deep and 300 wide. The outline of each terrace is made of long straight cuts with a few corners, never round.
- Four broad straight timber ramps, about 40 pixels wide, lead from the ground to the first terrace (one left, one right), from the first to the second, and from the second to the third.
- Half-cut headstones: at the foot of some cliffs plain blank slabs are still joined to the rock, in uneven groups. Finished ones, blank, a little lower than a person, stand in loose uneven rows on the ground at the lower left, hundreds of them, with broad open lanes between the groups, waiting for names.
- Left: one long shed roof on posts where names are cut, open on all sides, stone dust white around it.
- One huge single block, as big as a house, half sawn off, with the long saw still in the cut, stands alone at the lower right.
- At the left and lower edges the pale stone floor ends in a clean cut edge above deep black water.''','''Everything flat can be walked on, also the terraces; the hero runs up the ramps and leaps down from the edges. Wide empty floors for fights on every level. Nothing else stands around: no fences, bushes, trees, no rubble, no loose stones.''')
def one(k):
    n,v=k;d=f'{D}/{n}_{v}';os.makedirs(d,exist_ok=True)
    import concept;cv2.imwrite(d+'/guide.png',concept.guide());t,s=T[n];return k,p.codex(d,Q.format(t=t,space=s,ink=INK),['guide.png'])
if __name__=='__main__':
    with ThreadPoolExecutor(6) as e:print(list(e.map(one,[(n,v) for n in(sys.argv[1:] or T) for v in(1,2,3)])))
