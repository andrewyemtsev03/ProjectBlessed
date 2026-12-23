# Repair places in a finished painting where the picture makes no sense: paint only the named part again
import cv2,numpy as np,os,sys,json
from concurrent.futures import ThreadPoolExecutor
import place as p
D=p.O+'/fix';os.makedirs(D,exist_ok=True)
Q='''Use your built-in image generation tool to EDIT the attached image. Do not write code or draw with scripts. Make exactly one image, landscape 1536x1024.
It is a piece of a finished isometric game map: a ruined flooded cathedral in a black swamp, in the rain. A player walks around in it, so every floor, stair and path must make sense: you must be able to see how one gets from one to the next.
Something here is wrong. {t}
Everything else stays exactly as it is: same place, same size, same fixed isometric camera, same darkness, sharpness and ink-and-paint style, and everything near the four edges is unchanged. No people, no text, no border, no candles. When done, copy the resulting PNG to ./painted.png and print its pixel size.
'''
def fix(C,jobs):
    def one(j):
        n,cx,cy,a,b,t=j;x=int(np.clip(cx-768,0,C.shape[1]-1536));y=int(np.clip(cy-512,0,C.shape[0]-1024));d=f'{D}/{n}';os.makedirs(d,exist_ok=True);cv2.imwrite(d+'/guide.png',C[y:y+1024,x:x+1536]);return j,x,y,p.codex(d,Q.format(t=t),['guide.png'])
    with ThreadPoolExecutor(6) as e:R=list(e.map(one,jobs))
    for (n,cx,cy,a,b,t),x,y,ok in R:
        print(n,ok,flush=True)
        if not ok:continue
        M=np.full(C.shape[:2],255,np.uint8);M[max(0,cy-b//2):cy+b//2,max(0,cx-a//2):cx+a//2]=0;p.blend(C,M,cv2.imread(f'{D}/{n}/painted.png'),x,y)
if __name__=='__main__':
    C=cv2.imread(p.O+'/done.png')
    fix(C,[('gate',3477,2523,1240,760,'The flagstone causeway comes in from the right edge, but a low stone curb and stone blocks run right across its end, so one cannot walk from the causeway onto the big cathedral floor on the left. Take away the curb and blocks where the causeway meets the floor and make a wide open gateway there: the causeway flagstones run on without any edge, step or gap straight into the cathedral floor at the same height, full width of the causeway, with a broken stone gatepost standing at the far (upper) side only. The low ruined wall above it stays as the edge towards the water.'),
     ('left',806,2396,900,640,'The small flight of stone steps at the lower left leads down into nothing, only water. Take the steps away and let the cathedral floor end there in a broken edge with a low ruined wall and fallen blocks, so that it clearly reads as closed, no way out.'),
     ('back',2480,594,900,760,'A path with stone steps comes down the grassy hill from the top and then ends in the water behind the ruins, leading nowhere. Take the steps and the lower part of that path away: the hill ends in a natural grassy bank with roots, reeds and stones at the black water, and the water between the bank and the ruins is open.'),
     ('altar',1145,1187,1000,760,'There are candles on and around the altar. Replace all of them: no candles at all. Instead two low black iron fire bowls with real burning coals and small flames stand left and right on the altar platform, giving the same warm orange light. The altar top is bare stone with the red cloth hanging down the front.')])
    fix(C,[('stairs',2650,2968,1300,900,'The broad flight of stone steps in the middle does not touch the cathedral floor above it: there is water and rubble between, and the steps end in the water at the bottom. Make it one clear way: at the top the floor of the cathedral runs straight and flat into the top step, full width, with no water, no blocks and no gap (the low broken wall is open there, with a stump of wall left and right of the opening). The steps go down, get a stone edge on both sides, and end at the bottom on a flat stone landing just above the water, and the wooden plank walkway starts from that landing, at the same width it has now.'),
     ('right',4092,2099,760,620,'A small ruined flight of stone steps at the right shore leads from the grass into the water and nowhere else. Take it away and paint black water, reeds and the natural muddy grass shore there instead.')])
    cv2.imwrite(p.O+'/done2.png',C);cv2.imwrite('/home/claude/work/shots/choir2.jpg',cv2.resize(C,None,fx=.42,fy=.42,interpolation=cv2.INTER_AREA))
