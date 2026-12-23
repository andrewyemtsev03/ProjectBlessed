# One region first, as ground to fight across: everything is open unless something real closes it
import cv2,numpy as np,os,sys
from concurrent.futures import ThreadPoolExecutor
import place as p
D='/home/claude/work/open/region';os.makedirs(D,exist_ok=True)
X,Y,W,H=0,6205,9700,6467
Q='''Use your built-in image generation tool to EDIT the attached image. Do not write code or draw with scripts. Make exactly one image, landscape 1536x1024.
It is one region of a dark gothic action role-playing game, seen by a fixed high isometric camera (same angle everywhere, no horizon, no perspective). The town wall with its gate at the upper right and the drowned cathedral with the round glass floor are finished and stay exactly as they are, same place and size. A grown person is only 14 pixels tall here: draw everything at that scale. Paint the whole flat grey area.

This is NOT a map with sights joined by roads. It is wild open ground that a hero roams freely in every direction while fighting packs of monsters:
- About three quarters of the ground is open and walkable, from the town wall to the edges: it flows together in broad fields and clearings, each 150 to 350 pixels wide, joined by gaps at least 80 pixels wide. There is always more than one way to go on, and ways lead round in loops.
- No built road, no winding path, no lit fence. At most a few broken stretches of old paving or cart ruts that fade away in the mud.
- What closes the ground is big, natural and clear: deep black water, a bank, a dense clump of dead trees, a long ruined wall with breaches. It breaks up the view and gives cover, like islands in a stream. No thin scattered trees everywhere.
- Shallow water, only ankle deep, with grass and stones showing through, is open ground too. It looks clearly different from the deep black water.
- Something small tells a story in every part of the ground: things a hero passes by and fights around. None is a monument, none stands on a platform or plaza.
{t}
Style exactly like the finished cathedral: ink-and-paint gothic occult-noir painting, wet, night, rain, very fine detail, dark, cold blue-grey with few warm lights. Not cartoony. No text, no people, no border, no candles. When done, copy the resulting PNG to ./painted.png and print its pixel size.
'''
T={'parish':'''THE REGION: THE DROWNED PARISH. The river broke its banks and the farmland of the cathedral sank. Outside the gate: trampled refugee camp ground with collapsed tents and overturned carts. Then wide flooded wheat fields with rotting sheaves, a village street of half sunk houses with only roofs and chimneys above the mud, a graveyard whose coffins have floated up and lie stranded in rows, an orchard of drowned trees, a broken dyke through which the water came. The land gets wetter, darker and stranger from the gate towards the lower left corner, where huge ribs of something dead stick out of the mud.''',
'field':'''THE REGION: THE LAST FIELD. The army of the holy kingdom died here in front of its own cathedral, and the rain never stopped. Outside the gate: palisades and sharpened stakes. Then a vast churned battlefield: thousands of spears and arrows standing in the mud like reeds, torn banners, dead war horses sunk to the neck, long flooded trenches, broken siege towers lying on their side, mounds of shields, craters full of shallow water that mirror the light. The land gets wetter, darker and stranger from the gate towards the lower left corner, where one fallen war machine as big as a church lies half sunk.'''}
def guide():
    S=np.load('/home/claude/work/open/final.npy',mmap_mode='r');I=cv2.resize(np.array(S[Y:Y+H,X:X+W]),(1536,1024),interpolation=cv2.INTER_AREA);t=1536/W;M=np.zeros((1024,1536),np.uint8)
    f=lambda L,s=1:np.array([((a*s-X)*t,(b*s-Y)*t) for a,b in L]).astype(int)
    c=1531,5807;cv2.fillPoly(M,[f([(c[0]+a*2.12,c[1]+b*2.12) for a,b in [(230,420),(300,250),(560,190),(1000,190),(1250,150),(1500,150),(1800,330),(1900,460),(1880,700),(1790,900),(1780,1170),(2000,1170),(2005,1275),(1700,1300),(1500,1330),(1420,1530),(1240,1545),(960,1510),(1000,1420),(800,1350),(420,1290),(290,1180),(300,930)]])],1)
    k=8.175;cv2.fillPoly(M,[f([(a*k,b*k) for a,b in [(690,640),(690,780),(920,975),(1080,1050),(1230,1125),(1400,1070),(1400,600)]])],1)
    I=np.clip(255*(I/255.)**.78*1.1,0,255).astype(np.uint8);I[M==0]=(74,72,70);return I
def one(n):
    d=f'{D}/{n}';os.makedirs(d,exist_ok=True);cv2.imwrite(d+'/guide.png',guide());ok=p.codex(d,Q.format(t=T[n]),['guide.png'])
    if ok:
        sys.path.insert(0,'/home/claude/work/first');from mask import B,T as K
        e=d+'/walk';os.makedirs(e,exist_ok=True);cv2.imwrite(e+'/out.png',cv2.imread(d+'/painted.png'));p.codex(e,B.format(t=K['walk']+' Mud, grass, fields and shallow ankle-deep water with ground showing through are green. Only deep black water is blue. Small low things on the ground such as spears, sheaves, planks are green.',o='painted'),['out.png'])
    return n,ok
if __name__=='__main__':
    cv2.imwrite('/home/claude/work/shots/b.jpg',guide())
    with ThreadPoolExecutor(2) as e:print(list(e.map(one,T)))
    B0=np.load('/home/claude/work/open/kind.npy',mmap_mode='r');print('kinds',B0.shape)
    for n in T:
        w=cv2.imread(f'{D}/{n}/walk/painted.png').astype(int);g=(w[...,1]>120)&(w[...,2]<130)&(w[...,0]<140);print(n,'walkable',round(g.mean(),3))
        o=cv2.imread(f'{D}/{n}/painted.png');cv2.imwrite(f'/home/claude/work/shots/{n}.jpg',cv2.addWeighted(o,.75,w.astype(np.uint8),.35,0))
