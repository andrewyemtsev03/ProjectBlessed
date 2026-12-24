# the new world frame and the first whole-world picture in the new look
import sys,os;sys.path.insert(0,'/home/claude/project-blessed/tools/world/open');os.chdir('/home/claude/project-blessed/tools/world/open')
import cv2,numpy as np,place as p,shutil,vigil as r
from concurrent.futures import ThreadPoolExecutor
D='/home/claude/work/lab/two';WW,WH=24576,16384;DX,DY=2560,1856 # old sheet -> new sheet
TWN=np.array([(690,560),(690,780),(920,975),(1080,1050),(1230,1125),(1400,1070),(1570,900),(1680,790),(1670,600),(1500,540),(1450,330),(1340,270),(1200,330),(960,470),(860,570)])*8.175+(DX,DY)
CP=r.CP+(DX,DY)
def world(q=16,back=(20,17,14)):
    S=np.load('/home/claude/work/open/final.npy',mmap_mode='r');h,w=S.shape[:2];s=cv2.resize(np.array(S[::2,::2]),(w//q,h//q),interpolation=cv2.INTER_AREA) if q>2 else np.array(S)
    o=np.full((WH//q,WW//q,3),back,np.uint8);M=np.zeros((WH//q,WW//q),np.uint8)
    for a in(TWN,CP):cv2.fillPoly(M,[np.round(a/q).astype(int)],255)
    f=np.zeros_like(o);f[DY//q:DY//q+s.shape[0],DX//q:DX//q+s.shape[1]]=s;o[M>0]=f[M>0];return o,M
Q='''Use your built-in image generation tool to EDIT the first attached image. Do not write code or draw with scripts. Make exactly one image, landscape 1536x1024.
It is the whole world of a dark isometric action game in one picture, at night in the rain: a FIXED orthographic camera looks down at 45 degrees; no horizon, no sky, no perspective, far things are as big as near ones. The walled town in the middle and the flooded ruined cathedral left of it are FINISHED: they stay exactly as they are, same place, same size. Paint all the empty dark area around them, up to the edges, as one continuous country.
SCALE: everything has the scale of the town. A person is 5 pixels tall, a town house 35 pixels wide, a rowing boat 13 pixels long. Draw things that small and that many. Only what is called gigantic is big.
The other attached images are screens of the same world seen close: match their manner. Deep black wet night, cold blue grey, few strong lights with long broken reflections, floors that are made by craftsmen, inked and painted by hand, grim occult pulp-comic noir.
THE IDEA: this one town buries the dead of a whole kingdom; all the land around it is worked for that. Every land does ONE job, has ONE crafted floor and ONE kind of light, so that you always know where you are. Clockwise from the top:
1. Top: THE HEADSTONE QUARRY. The hill is cut into five huge broad flat steps that rise to the top edge, long straight cut walls between them, ramps, floors sawn into slabs, long rows of standing headstones. Torches along the cut walls.
2. Upper right: THE COFFIN WOOD. Black pines in planted rows, between them wide floors of halved logs laid in fans, stacks of planks, rows of coffins, one long saw shed. Fire baskets.
3. Right: THE CLAY PITS. Broad floors of broken tiles laid in fans, dark red and black; long low brick kilns with glowing mouths; round pits of ochre clay; urns in strict rows by the thousand. Orange kiln fire.
4. Lower right: THE SALT PANS. Big crooked pans of cracked pale salt and black brine between low plank edges, grey salt heaps under black tarpaulins. White moonlight, few lanterns.
5. Bottom: THE SHROUD FIELDS. Washing floors of dark river slabs with branching gutters, long lines of linen lit from behind like lampshades, long pale strips of cloth on the ground.
6. Lower left: THE RED VIGIL. Blood-red grass; four GIGANTIC dead knights in iron armour lying in it, being cut up for nails; floors of riveted iron plates; forge fires inside the hollow armour.
7. Left, around the cathedral: THE LONG WATER. The wide black river on which the dead arrive: hundreds of flat black boats moored side by side as broad wooden streets, jetties, iron ship lanterns mirrored in the water. The river comes in at the upper left edge and leaves at the lower left edge.
8. Upper left: THE ASH MEADOWS. Smooth dark ash raked into long parallel curves, many round burning places with red embers in their cracks, a few long iron racks.
HOW THEY JOIN: every land touches its neighbours directly. The floors run into each other in long irregular tongues. No walls and no roads between the lands. A broad ring of dark wet paving lies around the town wall, and each of the four town gates opens onto it.
BLACKNESS: between the lights there is a lot of calm dark floor. Two thirds of the country is open floor where one can run and fight.
No people, no text, no border. When done, copy the resulting PNG to ./painted.png and print its pixel size.
'''
def one(v):
    d=f'{D}/world_{v}';os.makedirs(d,exist_ok=True)
    if os.path.exists(d+'/painted.png'):return v,True
    o,M=world(16);cv2.imwrite(d+'/guide.png',np.clip(o*1.25,0,255).astype(np.uint8));F=[cv2.resize(cv2.imread(f'{D}/{n}_a/painted.png'),(768,512),interpolation=3) for n in('quarry','wood','clay','salt','shroud','vigil','water','ash')]
    cv2.imwrite(d+'/ref1.png',np.vstack([np.hstack(F[:2]),np.hstack(F[2:4])]));cv2.imwrite(d+'/ref2.png',np.vstack([np.hstack(F[4:6]),np.hstack(F[6:])]));return v,p.codex(d,Q,['guide.png','ref1.png','ref2.png'])
if __name__=='__main__':
    with ThreadPoolExecutor(6) as e:print(list(e.map(one,sys.argv[1:])))
