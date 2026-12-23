# repaint one spot of a finished land at full size
import sys;sys.path.insert(0,'.')
import cv2,numpy as np,os,land as L,place as p
from concurrent.futures import ThreadPoolExecutor
Q='''Use your built-in image generation tool to EDIT the attached image. Do not write code or draw with scripts. Make exactly one image, landscape 1536x1024.
It is a piece of a finished isometric game map, hand-inked, dark. {t}
Everything else stays exactly as it is: same place, same size, same outlines, same darkness, and everything near the four edges is unchanged. No people, no text, no border. When done, copy the resulting PNG to ./painted.png and print its pixel size.
'''
J={'salt':[('pool',3080,6250,1300,820,'The surface of the big pool in the middle changes its colour in hard straight vertical lines (greyish at the left, blue in the middle, black at the right). Paint the whole surface of this one pool as one calm even sheet of dark steel-blue still water, the same everywhere.')]}
def run(n,only=()):
    f=f'{L.W}/{n}/clean.png';C=cv2.imread(f)
    def one(j):
        k,cx,cy,a,b,t=j;x=int(np.clip(cx-768,0,C.shape[1]-1536));y=int(np.clip(cy-512,0,C.shape[0]-1024));d=f'{L.W}/{n}/full_{k}';os.makedirs(d,exist_ok=True);cv2.imwrite(d+'/guide.png',C[y:y+1024,x:x+1536]);return j,x,y,(os.path.exists(d+'/painted.png') or p.codex(d,Q.format(t=t),['guide.png'],tries=3))
    with ThreadPoolExecutor(6) as e:R=list(e.map(one,[j for j in J[n] if not only or j[0] in only]))
    for (k,cx,cy,a,b,t),x,y,ok in R:
        print(k,ok)
        if ok:M=np.full(C.shape[:2],255,np.uint8);M[max(0,cy-b//2):cy+b//2,max(0,cx-a//2):cx+a//2]=0;p.blend(C,M,cv2.imread(f'{L.W}/{n}/full_{k}/painted.png'),x,y)
    cv2.imwrite(f,C)
if __name__=='__main__':run(sys.argv[1],sys.argv[2:])
