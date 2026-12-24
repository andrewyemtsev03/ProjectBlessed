# the whole world at a sixth of its size: nine pictures that see their finished neighbours
import sys;sys.path.insert(0,'/home/claude/work/lab/two');import plan as Pn;from plan import *
import world as oldw
PW,PH=4096,2731
SEEDS={'ash':[('ash_a',3300,1700)],'wood':[('wood_a',3900,2300)],'vigil':[('vigil_a',4200,2000)],'salt':[('salt_a',3300,1900)],'quarry':[('quarry_a',3600,2700)],'shroud':[('shroud_a',2600,2300)],'clay':[('clay_a',4300,1700)],'water':[('water_a',1300,1500)],'ring':[]}
T.update({
'ash':'''THE ASH MEADOWS, where the poor of the kingdom are burned, many together. The finished screen inside the picture shows a piece of it.
- Dark grey ash lies over the whole land like snow. It is raked by hand into long parallel curves that flow round every single thing like combed hair and never cross. The land is calm, open, a few great soft swells.
- Ten round burning places lying flat in the ash, of very different size, the largest 150 pixels wide, the smallest 30, rimmed with stone slabs, black with red glowing cracks. Three of them are cold and black.
- In the upper half one place to remember: a GREAT SPIRAL raked into the ash, 330 pixels wide, with one single black standing stone in its centre.
- A few long low black iron racks, far apart.
- At the top edge and the left edge the land ends at a black ridge of slag, behind it is only darkness.
- At the bottom edge the ash meets the wide black river: a long soft shore, some flat black boats pulled half up onto the ash.
- At the right edge the ash thins out over the first dark sawn stone slabs of a quarry.''',
'wood':'''THE COFFIN WOOD, where the coffins for a whole kingdom are made. The finished screen inside the picture shows a piece of it.
- Black pines with straight bare trunks, planted by hand in long straight rows. They stand in five or six separate dense blocks, each block planted in another direction, along the top edge, the right edge and between the work places. Between the blocks the land is wide open.
- Work floors of halved logs and boards laid flat into the earth, in fans, crosses, herringbone and rings: five great floors of different size and pattern, black wet wood, worn by feet, sawdust in the joints.
- In the middle right one place to remember: THE GREAT STUMP, the stump of a gigantic tree, sawn off flat at the height of the ground, 230 pixels wide, its year rings polished by rain like a round floor, its roots running out into the earth.
- One long low open saw shed, stacks of planks, a yard where forty plain coffins lie in rows, a few huge logs.
- Eight iron fire baskets in which offcuts burn, far apart, each with its long reflection.
- At the left edge the wood opens onto dark sawn stone. At the bottom edge wood floors run out into black trodden clay with a few round tiled floors.''',
'vigil':'''THE RED VIGIL. Giants in iron armour died here long ago; now they are sawn up, because their iron makes the best coffin nails. The finished screen inside the picture shows a piece of it.
- Blood-red grass, tall and combed by the wind, in large beds. Between the beds wide open ground: black trodden wet earth, and great floors of old rusty iron plates, riveted and engraved, cut from the armour and laid like paving, with red grass in the joints.
- FIVE GIGANTIC knights and pieces of knights in dark engraved iron armour, each one other than the others: one kneels upright with folded hands on his sword, 260 pixels tall; one lies stretched out on his back, 420 pixels long, his breastplate cut open and a forge burning inside; one single gauntlet as in the finished piece; one helmet lying on its side with a fire inside, light falling out of the visor; one pair of legs standing alone, cut off at the knees.
- Small saw frames and scaffolds at the iron, stacks of cut plates, heaps of nails.
- Forge fires only inside the armour. Between them deep night.
- At the left edge and the bottom edge the land breaks off in a black cliff; far below lies pale still fog.
- At the top edge the red grass meets a black river with moored boats. At the right edge the iron floors run out into dark river slabs with narrow gutters of milky water.''',
'salt':'''THE SALT PANS. Salt for the dead is won here from the black sea. The finished screen inside the picture shows a piece of it.
- Large crooked pans of every size, some 400 pixels wide, some 60, between low broad dykes of black planks on which one can walk. Some pans are dry: pale salt broken into large flat plates with dark cracks. Some are full of black brine, smooth as glass, mirroring the white night sky. Two are dark rust red.
- In the middle one place to remember: THE MIRROR, one huge round dry pan of nearly flawless white salt, 380 pixels wide, with a single black iron post in its centre.
- Long heaps of grey salt under black tarpaulins held down by ropes and stones, salt sledges standing in a row.
- Light: cold white moonlight on salt and brine. Only four orange lanterns in the whole land.
- At the right edge and the bottom edge the pans end at the black sea: low plank sluices, a rim of white crust, still water without end.
- At the top edge the first salt creeps over black trodden clay with a few round tiled floors. At the left edge pans run out into dark river slabs with narrow gutters of milky water.''',
'quarry':'''THE HEADSTONE QUARRY, where the headstones for a whole kingdom are cut out of one hill. The finished screen inside the picture shows a piece of it.
- The hill is cut into FOUR broad flat terraces that rise one behind the other towards the top edge. Every terrace is a wide open place, at least 150 pixels deep from its front edge to the next cut wall. The walls are straight cut stone, 35 pixels high, running in long broken lines from left to right, with torches in iron rings. Each wall has two or three ways up: long timber ramps or broad stairs cut into the stone.
- The floors are sawn flat, slabs with saw kerfs in the shape of headstones, some lifted out, leaving shallow holes with black water. Each terrace has its own pattern: headstone shapes, long strips, big squares, circles for millstones.
- On the second terrace one place to remember: THE KING'S STONE, one gigantic unfinished headstone lying flat, 330 pixels long, still one with the rock on three sides, scaffolding at its head, its face smooth and empty.
- Rows of standing blank headstones only here and there at the foot of the walls. Two wooden cranes. A few stone blocks.
- The topmost terrace ends at the top edge of the picture in a raw black rock wall.
- At the bottom edge the lowest floor runs out as dark wet paving towards the town wall. At the left edge grey raked ash drifts over the slabs. At the right edge stand the first black pines.''',
'shroud':'''THE SHROUD FIELDS, where the burial linen of a whole kingdom is washed and dried. The finished screen inside the picture shows a piece of it.
- Wide washing floors of big dark river slabs, worn round, with shallow gutters that branch like veins and carry thin milky water. The floors differ: slabs in arcs, in long rows, in circles round a drain.
- Long lines of pale linen hang on ropes between masts, in eight or nine separate groups of lines, each group hung in another direction, lanterns burn behind the cloth so that it glows warm like lampshades. Between the groups wide dark open floor.
- In the middle one place to remember: THE VEIL, one single gigantic sheet between two masts as high as towers, 330 pixels wide, lit from behind.
- Long strips of linen lie spread flat on the slabs like pale paths.
- One long low wash house with arches and running water, five round stone basins.
- At the bottom edge broad washing stairs lead down into a wide black slow river; beyond it only darkness.
- At the top edge the slabs run out as dark wet paving towards the town wall. At the left edge the first beds of blood-red grass and rusty iron plates. At the right edge the first crooked pans of pale salt between black plank dykes.''',
'ring':'''THE LYCH WAY, the wide open ground around the town wall over which all the dead are brought in. Everything at the edges of the picture is finished; only the black part between the town and the lands is empty.
- A broad place of dark wet slabs goes all the way round the town, 90 to 200 pixels wide, laid in long flowing curves that follow the wall; in front of each of the four town gates it widens into a large half-round forecourt with a pattern in the paving: a sun, a ring of bells, a wheel, a star, in worn brass and black stone.
- Outwards the slabs loosen and run into the ground of each land, whatever that is, in long irregular tongues. No border, no wall, no fence.
- A few iron lantern posts, standing in pairs at the gates and singly far apart, with long broken reflections. Some old bare trees close to the wall as they are in the finished part.
- Calm, dark, wide, empty: a place to run and fight.'''})
T['water']=T['water'].replace('- Iron ship lanterns','- The islands of boats are BROAD and lie close together: it is a floating town made of decks, with narrow lanes of water in between that one could jump over; long thin jetties are rare.\n- Iron ship lanterns')
T['clay']=T['clay'].replace('- Round pits','- In the middle one place to remember: THE MOUTH, one round domed kiln as large as a church, 260 pixels wide, with a ring of glowing fire mouths all around its foot, standing on a floor of rings.\n- Round pits')
PIN={} # chosen plans, in the order they were joined
def canvas(upto=None):
    o,M=world(6,(14,11,9));o=cv2.copyMakeBorder(o,0,PH-o.shape[0],0,0,cv2.BORDER_REPLICATE);M=cv2.copyMakeBorder(M,0,PH-M.shape[0],0,0,cv2.BORDER_CONSTANT,value=0);F=D+'/wplan.json';import json
    L=json.load(open(F)) if os.path.exists(F) else []
    for n,v in L:
        if n==upto:break
        put(o,M,n,cv2.imread(f'{D}/wp_{n}_{v}/painted.png'))
    return o,M
def put(o,M,n,P): # join a plan onto its neighbours: pulled into place, cut where both agree
    x,y=[q//6 for q in REG[n]];x=min(x,PW-1536);y=min(y,PH-1024);p.blend(o,M,P,x,y)
def go2(k):
    n,v=k;d=f'{D}/wp_{n}_{v}';os.makedirs(d,exist_ok=True)
    if os.path.exists(d+'/painted.png'):return k,True
    o,M=canvas(n);x,y=[q//6 for q in REG[n]];x=min(x,PW-1536);y=min(y,PH-1024);g=o[y:y+1024,x:x+1536].copy()
    for s,a,b in SEEDS[n]:g[b//6:b//6+171,a//6:a//6+256]=cv2.resize(cv2.imread(f'{D}/{s}/painted.png'),(256,171),interpolation=cv2.INTER_AREA)
    cv2.imwrite(d+'/guide.png',g);q=P.format(t=T[n],seen='')
    if not SEEDS[n]:q=q.replace('(the town, the cathedral, and one finished piece of this land in the middle of the black)','(the town and the lands around it)')
    elif x or y:q=q.replace('(the town, the cathedral, and one finished piece','(the town, the cathedral, strips of the neighbouring lands along the edges, and one finished piece')
    return k,p.codex(d,q,['guide.png'])
if __name__=='__main__':
    J=[(a.split(':')[0],v) for a in sys.argv[1:] for v in a.split(':')[1].split(',')]
    with ThreadPoolExecutor(10) as e:print([k for k,ok in e.map(go2,J) if not ok])
