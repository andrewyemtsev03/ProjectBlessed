# redraw a part of an ink stage: cheap, because it is still a drawing
import sys;sys.path.insert(0,'.')
import cv2,numpy as np,os,land as L,place as p
from concurrent.futures import ThreadPoolExecutor
Q='''Use your built-in image generation tool to EDIT the first attached image. Do not write code or draw with scripts. Make exactly one image, landscape 1536x1024.
It is a piece of the ink design of one land in a dark isometric action game. The second image is from the finished game at exactly this scale: the hero shows how big a person is (32 pixels tall, his step 18 pixels).
Something is drawn at the wrong size. {t}
Everything else stays exactly as it is, and everything near the four edges is unchanged. {ink}
No people, no text, no border. When done, copy the resulting PNG to ./painted.png and print its pixel size.
'''
def run(n,jobs):
    f=f'{L.W}/{n}/two.png';C=cv2.imread(f)
    if not os.path.exists(f'{L.W}/{n}/two_raw.png'):cv2.imwrite(f'{L.W}/{n}/two_raw.png',C)
    def one(j):
        k,cx,cy,a,b,t=j;x=int(np.clip(cx-768,0,C.shape[1]-1536));y=int(np.clip(cy-512,0,C.shape[0]-1024));d=f'{L.W}/{n}/ink_{k}';os.makedirs(d,exist_ok=True);cv2.imwrite(d+'/guide.png',C[y:y+1024,x:x+1536]);cv2.imwrite(d+'/hero.png',cv2.imread('/home/claude/work/open/parish/hero.jpg'));return j,x,y,p.codex(d,Q.format(t=t,ink=L.INK),['guide.png','hero.png'],tries=3)
    with ThreadPoolExecutor(6) as e:R=list(e.map(one,jobs))
    for (k,cx,cy,a,b,t),x,y,ok in R:
        print(k,ok)
        if ok:M=np.full(C.shape[:2],255,np.uint8);M[max(0,cy-b//2):cy+b//2,max(0,cx-a//2):cx+a//2]=0;p.blend(C,M,cv2.imread(f'{L.W}/{n}/ink_{k}/painted.png'),x,y)
    cv2.imwrite(f,C)
J={'shroud':[('floor',1850,2190,1420,560,'The wide plank floor stays exactly where it is and as large as it is, with the same uneven outline, but it is made of boards that are only 8 pixels wide and 60 to 120 long, worn and grey, laid in a few large fields of different direction, some boards missing. The giant carts and giant stacks of linen at its upper edge are taken away; the floor and the bare ground run on there. Nothing stands on the floor.'),
 ('heaps',620,2100,1000,560,'The giant heaps of fallen linen are taken away. Instead about fourteen single crumpled sheets, each only 35 to 60 pixels long, lie flat and trodden into the mud, scattered unevenly over the same area, some half covered by earth, all different.')]}
if __name__=='__main__':run(sys.argv[1],[j for j in J[sys.argv[1]] if len(sys.argv)<3 or j[0] in sys.argv[2:]])
