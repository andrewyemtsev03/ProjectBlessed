# the whole world as one ink drawing: every land does one job for a town that buries a kingdom
import sys;sys.path.insert(0,'/home/claude/project-blessed/tools/world/lab');sys.path.insert(0,'/home/claude/project-blessed/tools/world/open')
import cv2,numpy as np,os,place as p
from lands import INK
from concurrent.futures import ThreadPoolExecutor
D='/home/claude/work/lab/world';os.makedirs(D,exist_ok=True)
def guide(town=.46): # the town small in the middle, room for the lands around it
    S=np.load('/home/claude/work/open/final_before_choir.npy',mmap_mode='r');x0,y0,x1,y1=5450,4300,14000,9350;c=np.array(S[y0:y1:2,x0:x1:2]);TW=(np.array([(690,560),(690,780),(920,975),(1080,1050),(1230,1125),(1400,1070),(1570,900),(1680,790),(1670,600),(1500,540),(1450,330),(1340,270),(1200,330),(960,470),(860,570)])*8.175-(x0,y0))/2
    t=1536*town/ ((x1-x0)/2)*.78;i=cv2.resize(c,None,fx=t,fy=t,interpolation=cv2.INTER_AREA);m=cv2.fillPoly(np.zeros(i.shape[:2],np.uint8),[np.round(TW*t).astype(int)],1);i=np.clip(255*(i/255.)**.8*1.12,0,255).astype(np.uint8);o=np.full((1024,1536,3),(74,72,70),np.uint8);y,x=(1024-i.shape[0])//2-10,(1536-i.shape[1])//2;r=o[y:y+i.shape[0],x:x+i.shape[1]];r[m>0]=i[m>0];return o
Q='''Use your built-in image generation tool to EDIT the attached image. Do not write code or draw with scripts. Make exactly one image, landscape 1536x1024.
It is the map of a dark action game's world, drawn as one picture by a FIXED isometric camera looking down at 45 degrees: no horizon, no sky, no perspective, near and far things have the same size. The walled town in the middle is finished and stays exactly as it is, same place, same size. Paint all of the flat grey area around it, up to the edges, as one continuous country.
THE IDEA: this one town buries the dead of a whole kingdom, and all the land around it is worked for that and nothing else. Every land does ONE job, has ONE ground colour and ONE way it is laid out, so that you always know where you are from the ground alone. Around the town, clockwise from the top:
1. Top: THE HEADSTONE QUARRY. Huge pale grey steps cut into a hill, clean flat terraces, rows of half-cut blank headstones still in the rock, ramps between the terraces. Ground: pale stone.
2. Upper right: THE COFFIN WOOD. Black straight trees planted in rows for planks, wide felled strips with stumps, log piles, one long saw shed. Ground: dark needle brown.
3. Right: THE CLAY PITS. Round water-filled pits of ochre clay where urns are made, long low kilns, thousands of urns set out in the open to dry. Ground: ochre.
4. Lower right: THE SALT PANS. Shallow basins of uneven size between low dykes, white crust, dark brine, a few rust red, one long hill of grey salt. Ground: white, slate and mud.
5. Bottom: THE SHROUD FIELDS. Bare dark blue slopes with long lines of pale linen drying on ropes, one plank floor. Ground: slate blue.
6. Lower left: THE RED VIGIL. Low red ground with beds of tall blood-red grass, four dead giants in iron armour being sawn up for coffin nails. Ground: red.
7. Left: THE LONG WATER. The wide black river on which the dead arrive: dozens of plain flat boats moored side by side as floating streets, landing stages, sandbanks. Ground: black water and grey planks.
8. Upper left: THE ASH MEADOWS. Where the poor are burned: soft rolling grey ash, large black burn circles, wind ripples, a few long iron racks. Ground: light grey ash.
HOW THEY JOIN: no walls and no roads between the lands; along each border the two jobs mix for a stretch (urns drying between the first trees, salt sledges among the linen lines, red grass growing through the boats' landing) and the ground colours run into each other in long irregular tongues. The river passes behind the ash meadows, along the left side and out at the bottom left.
LAYOUT: everything is open country that a hero runs through freely; each land is about as large as the town or larger; big empty places for fights in each. A person is only 5 pixels tall here: draw things at that scale, small and many, never giant (only the four giants are giant).
'''+INK+'''
No people, no text, no border. When done, copy the resulting PNG to ./painted.png and print its pixel size.
'''
def one(v):
    d=f'{D}/{v}';os.makedirs(d,exist_ok=True);cv2.imwrite(d+'/guide.png',guide());return v,p.codex(d,Q,['guide.png'])
if __name__=='__main__':
    with ThreadPoolExecutor(3) as e:print(list(e.map(one,(1,2,3))))
