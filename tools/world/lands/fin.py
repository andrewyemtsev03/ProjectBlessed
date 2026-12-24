# last step: from the land's plan (a sixth of the size) to the finished painting at game size, tile by tile
import sys;sys.path.insert(0,'/home/claude/work/lab/two');from plan import *
NAME={'clay':'the clay pits: drying floors of broken tiles, low brick kilns with glowing mouths, pits of wet ochre clay, rows of fired urns, black trodden clay','water':'the long water: flat black boats moored side by side as wooden streets on a black river, iron ship lanterns'}
F1='''Use your built-in image generation tool to EDIT the first attached image. Do not write code or draw with scripts. Make exactly one image, landscape 1536x1024.
The first image is one screen of a dark isometric action game at night in the rain, but it is six times enlarged from a small map and therefore blurred ({n}). Paint it again as the sharp finished screen. A grown person would be 85 pixels tall at this scale, a door 110.
The second image is a finished screen of the same land, the third of the town: match their sharpness, their fine pen lines, their materials, darkness, deep blacks, wet shine and light.
Keep the composition: everything stays in its place, with its size, outline, colour and light. {f}What is only a blot becomes a thing made by a craftsman: single tiles with worn edges, single boards with seams and nails, single urns with neck and rim, bricks, iron, rope. Dark calm ground stays dark and calm: wet trodden earth with a few tracks and long soft reflections, never an even texture, no pebbles, no tufts.
No people, no text, no border, no candles, nothing new. When done, copy the resulting PNG to ./painted.png and print its pixel size.
'''
F2='''Use your built-in image generation tool to make exactly one image, landscape 1536x1024. Do not write code or draw with scripts.
Paint one finished SCREEN of a dark isometric action game at night in the rain ({n}). FIXED orthographic camera looking down at 45 degrees, no horizon, no perspective. A grown person would be 85 pixels tall, a door 110.
The first attached image is the PLAN of exactly this screen, a blurred enlargement of a small map: put every thing where the plan has it, same size, same colour, same light, same darkness, cut off at the picture's edge in the same place. {f}
The second image is a finished screen of the same land, the third of the town: this picture must be just as sharp, fine and rich, by the same hand: fine pen lines, craftsmen's materials, deep blacks, wet shine, long broken reflections. Dark calm ground stays dark and calm, with a few tracks and soft reflections, never an even texture, no pebbles, no tufts.
No people, no text, no border, no candles, nothing that the plan does not have. When done, copy the resulting PNG to ./painted.png and print its pixel size.
'''
if __name__=='__main__':
    J=[('clay','b',4400,900),('clay','b',1500,3600),('clay','b',6200,2600),('water','a',600,700),('water','a',2600,300)]
    def f(k):
        (n,v,x,y),q=k;d=f'{D}/fin_{n}_{x}_{y}_{q}';os.makedirs(d,exist_ok=True)
        if os.path.exists(d+'/painted.png'):return
        P=cv2.imread(f'{D}/plan_{n}_{v}/painted.png');g=cv2.resize(P[y//6-4:y//6+171+4,x//6-4:x//6+256+4],None,fx=6,fy=6,interpolation=cv2.INTER_CUBIC)[24:24+1024,24:24+1536];cv2.imwrite(d+'/guide.png',g);shutil.copy(f'{D}/{n}_a/painted.png',d+'/ref1.png');shutil.copy(f'{D}/ref_town.png',d+'/ref2.png')
        if p.codex(d,(F1,F2)[q].format(n=NAME[n],f=''),['guide.png','ref1.png','ref2.png']):cv2.imwrite(d+'/pair.jpg',np.hstack([g,cv2.imread(d+'/painted.png')]),[1,90])
    with ThreadPoolExecutor(10) as e:list(e.map(f,[(j,q) for j in J for q in(0,1)]))
