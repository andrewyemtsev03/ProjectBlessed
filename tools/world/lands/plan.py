# a land as one picture at a sixth of its size. Finished close-up screens lie in it already, so the size of things is given
import sys,os;sys.path.insert(0,'/home/claude/work/lab/two');from w2 import *
Q6=6;REG=dict(ash=(0,0),quarry=(7680,0),wood=(15360,0),water=(0,5120),clay=(15360,5120),vigil=(0,10240),shroud=(7680,10240),salt=(15360,10240),ring=(7680,5120))
SEED={'clay':[('clay_a',4300,1500)],'water':[('water_a',1100,900)]} # where on the region
T={'clay':'''THE CLAY PITS, where the urns for a whole kingdom are made. The finished screen inside the picture shows a piece of it. Continue it over the whole land:
- FLOORS: broad drying floors of broken tiles in fans and rings, dark red, black, dull ochre, as in the finished piece. They are not one endless pattern: five or six separate great floors of different size and different pattern (fans, rings, herringbone, plain dark tiles), with bare black trodden clay between them.
- Six to eight long low brick kilns, each lying in another direction, their fire mouths glowing. The light lies low over the floor in front of them; behind them it is black.
- Round pits of wet clay, large and small, some empty and black, plank ramps leading down.
- Fields of urns in strict rows, thousands, tiny, always at the side of a floor, never in the middle.
- Upper left the floors thin out into the dark wet paving around the town. At the top the first black pines and stacked logs of the wood, at the bottom the first pale salt.''',
'water':'''THE LONG WATER, the wide black river on which the dead of the kingdom arrive. The finished screen inside the picture shows a piece of it. Continue it over the whole land:
- Hundreds of long flat black boats lie moored side by side, gunwale to gunwale. Together they form broad wooden places and streets on the water, three to eight boats wide, in several big irregular islands of boats, each island laid in another direction, joined by planks, gangways and a few long jetties.
- Between the islands open black water, smooth as glass, with the long broken reflections of the lanterns.
- One huge barge with a flat empty deck as big as a market square.
- Iron ship lanterns on poles, few, at the ends of the streets.
- The ruined cathedral stands in the same water; boats are moored at its steps on the left side.
- The river comes in at the top left and leaves at the bottom left. At the upper edge a shore of dark raked ash begins, at the lower edge a shore with blood-red grass, at the right the dark wet paving in front of the town gate.'''}
P='''Use your built-in image generation tool to EDIT the first attached image. Do not write code or draw with scripts. Make exactly one image, landscape 1536x1024.
It is the map of ONE LAND of a dark isometric action game, at night in the rain: a FIXED orthographic camera looks down at 45 degrees; no horizon, no sky, no perspective, far things are as big as near ones. Parts of it are FINISHED (the town, the cathedral, and one finished piece of this land in the middle of the black): they stay exactly as they are, same place, same size. Paint all the empty black area, up to the edges, so that the finished parts lie in it without any visible border.
SCALE, most important: the finished parts show how SMALL everything is. A person is 14 pixels tall here, a door 18, a lantern post 25. Draw everything new in exactly the size it has in the finished piece: many small things, a wide land. {seen}
{t}
MANNER: as the finished parts: deep black wet night, cold blue grey, few strong warm lights with long broken reflections, floors made by craftsmen, inked and painted by hand, grim occult pulp-comic noir. Two thirds of the land is open floor or calm darkness where one runs and fights; between the lights it is really dark. No clutter, no even texture, no fog.
No people, no text, no border, no candles. When done, copy the resulting PNG to ./painted.png and print its pixel size.
'''
def guide(n):
    o,M=world(6,(14,11,9));x,y=REG[n];x//=6;y//=6;g=o[y:y+1024,x:x+1536].copy();m=M[y:y+1024,x:x+1536].copy()
    if g.shape[0]<1024:g=cv2.copyMakeBorder(g,0,1024-g.shape[0],0,0,cv2.BORDER_REPLICATE);m=cv2.copyMakeBorder(m,0,1024-m.shape[0],0,0,cv2.BORDER_CONSTANT,value=0)
    for s,a,b in SEED.get(n,[]):
        i=cv2.resize(cv2.imread(f'{D}/{s}/painted.png'),(256,171),interpolation=cv2.INTER_AREA);g[b//6:b//6+171,a//6:a//6+256]=i;m[b//6:b//6+171,a//6:a//6+256]=255
    return g,m
def go(k):
    n,v=k;d=f'{D}/plan_{n}_{v}';os.makedirs(d,exist_ok=True)
    if os.path.exists(d+'/painted.png'):return k,True
    g,m=guide(n);cv2.imwrite(d+'/guide.png',g);cv2.imwrite(d+'/mask.png',m);im=['guide.png'];seen=''
    if v[0]=='w':
        x,y=REG[n];w=cv2.imread(f'{D}/world_1/painted.png')[y//16:y//16+384,x//16:x//16+576];cv2.imwrite(d+'/idea.png',cv2.resize(w,(1536,1024),interpolation=cv2.INTER_CUBIC));im.append('idea.png');seen='The second image is only a rough idea of where things lie in this land; its things are drawn five times too big.'
    return k,p.codex(d,P.format(t=T[n],seen=seen),im)
if __name__=='__main__':
    J=[tuple(a.split(':')) for a in sys.argv[1:]]
    with ThreadPoolExecutor(8) as e:print([k for k,ok in e.map(go,J) if not ok])
