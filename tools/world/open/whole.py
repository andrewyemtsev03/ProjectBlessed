# The whole world as one picture first: town and cathedral stay, everything around them is painted new so that roads, water and places belong together
import cv2,numpy as np,os,sys
from concurrent.futures import ThreadPoolExecutor
import place as p
D='/home/claude/work/open/whole';os.makedirs(D,exist_ok=True)
Q='''Use your built-in image generation tool to EDIT the attached image. Do not write code or draw with scripts. Make exactly one image, landscape 1536x1024.
It is the world map of a dark gothic action game, seen from very high up by a fixed isometric camera (the same angle everywhere, no horizon, no sky, no perspective). Two places are finished: the walled town in the middle and the drowned cathedral with the round stained-glass floor on the left. They stay exactly as they are, same place and size. The flat grey area is empty: paint the whole rest of the land there.
It must be ONE believable land where everything has a reason to be where it is:
- WATER: one river. It starts as the black lake at the left above the cathedral, feeds the flooded swamp around the cathedral, passes the town as its canal (it enters at the left corner of the town wall and leaves at the lower wall) and runs on to the lower right edge. Water only there.
- ROADS: one clear ring road goes around the town and every place below lies directly on it or at the end of a short side road that visibly leads into its middle. The road leaves the town at its left, lower and right gates. Where a road meets the river there is a stone bridge. No road ends in nothing. No stray ruins, statues or pits standing in the forest without a road.
- LAND between the places changes slowly from one region into the next.
- Every place is about as big as the drowned cathedral and has ONE huge centrepiece that nobody forgets, and beside or inside it a large open flat floor, as big as the round glass floor, empty, where a hero fights a group of monsters. Each has its own colour of light, so that no two look alike.
{t}
Style exactly like the two finished places: ink-and-paint gothic occult-noir painting, wet, night, rain, sharp fine detail, readable but dark. Not cartoony. No text, no labels, no people, no border, no candles. When done, copy the resulting PNG to ./painted.png and print its pixel size.
'''
A='''THE PLACES, clockwise from the upper left:
1. Upper left, on the shore of the lake: THE STRANDED ARK, a colossal black wooden funeral ship thrown on land and broken in two; the gap between the halves is the fighting floor, its torn sails hang over it. Cold moonlit teal.
2. Top middle: THE BELL FOUNDRY, where the giant bells were cast: a roofless foundry hall, one gigantic half-cast bell hanging in its casting pit from black iron cranes, glowing orange molten bronze in channels in the floor, bell moulds in rows. Fiery orange.
3. Upper right: THE FALLEN COLOSSUS, a stone quarry with stepped cliffs from which a mountain-sized hooded saint was carved; the statue has toppled across its own quarry floor and broken at the neck. Pale silver blue.
4. Right: THE RED ORCHARD, dead straight rows of trees with blood-red leaves, all leading to one immense old tree with iron cages hanging from it, and a round trampled clearing under it. Deep crimson.
5. Lower right, at the river: THE BONE MILL, a huge crooked watermill whose great wheel turns in the river, white hills of ground bones around its cobbled yard. Sickly pale green lantern light.
6. Bottom middle: THE PYRE, a burnt black field with a towering unlit-and-relit wicker pyre in the shape of a kneeling giant, embers glowing in the ash rings around it. Dark red embers and grey ash.
7. Lower left, in the swamp below the cathedral, reached by its wooden walkway: THE LEVIATHAN, the skeleton of a beast as long as the cathedral, half sunk in the mud, its rib cage a hall over dry peat ground. Ghostly blue-green marsh light.'''
B='''THE PLACES: put seven of them around the town and the cathedral (upper left at the lake, top middle, upper right, right, lower right at the river, bottom middle, lower left in the swamp). Invent them yourself: strange, grand, tragic places of a dead holy kingdom, each something nobody has seen in a game before, each with a clear reason why it stands there (work, burial, punishment, faith, war, plague).'''
def guide():
    S=np.load('/home/claude/work/open/final_before_choir.npy',mmap_mode='r');c=cv2.imread(p.O+'/done2.png')
    I=np.array(S[::4,::4]);h,w=c.shape[:2];I=cv2.resize(np.array(S[:12672]),(1536,1000),interpolation=cv2.INTER_AREA);t=1536/19456
    C=cv2.resize(c,(round(w*t),round(h*t)),interpolation=cv2.INTER_AREA);x,y=round(1531*t),round(5807*t);J=I.copy();J[y:y+C.shape[0],x:x+C.shape[1]]=C
    k=.6454;M=np.zeros((1000,1536),np.uint8);cv2.fillPoly(M,[np.array([(680,700),(890,570),(960,470),(1200,330),(1340,275),(1450,330),(1500,540),(1660,600),(1670,790),(1590,900),(1450,1010),(1390,1070),(1230,1125),(1080,1050),(920,975),(690,780)])*k],1) if 0 else cv2.fillPoly(M,[(np.array([(680,700),(890,570),(960,470),(1200,330),(1340,275),(1450,330),(1500,540),(1660,600),(1670,790),(1590,900),(1450,1010),(1390,1070),(1230,1125),(1080,1050),(920,975),(690,780)])*k).astype(int)],1)
    cv2.fillPoly(M,[np.array([(x+22,y+75),(x+40,y+30),(x+120,y+18),(x+265,y+14),(x+300,y+60),(x+318,y+100),(x+336,y+200),(x+300,y+215),(x+205,y+262),(x+140,y+230),(x+30,y+200)])],1)
    J=np.clip(255*(J/255.)**.72*1.15,0,255).astype(np.uint8);J[M==0]=(74,72,70);o=np.full((1024,1536,3),(74,72,70),np.uint8);o[12:1012]=J;return o
def one(j):
    n,t=j;d=f'{D}/{n}';os.makedirs(d,exist_ok=True);cv2.imwrite(d+'/guide.png',guide());return n,p.codex(d,Q.format(t=t),['guide.png'])
if __name__=='__main__':
    cv2.imwrite('/home/claude/work/shots/a.jpg',guide())
    with ThreadPoolExecutor(4) as e:print(list(e.map(one,[('a1',A),('a2',A),('b1',B),('b2',B)])))
