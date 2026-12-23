# Painting first: set a freely painted place into the world. 1 frame: paint a belt that joins it to the land. 2 sharp: repaint at the game's detail. 3 read: layout maps
import cv2,numpy as np,os,sys,json,shutil,subprocess,world as w
from concurrent.futures import ThreadPoolExecutor
O='/home/claude/work/open/pl';os.makedirs(O,exist_ok=True)
X0,Y0=2347,6623;SC=34/(1024/15.5);PW,PH=1536,1024;MG=420;BELT=210 # corner on the sheet, small scale, picture, margin and belt in small pixels
LW,LH=PW+2*MG,PH+2*MG;SX0,SY0=round(X0-MG/SC),round(Y0-MG/SC)
def codex(d,prompt,imgs,out='painted.png',tries=2):
    open(d+'/p.txt','w').write(prompt)
    for _ in range(tries):
        if os.path.exists(f'{d}/{out}'):os.remove(f'{d}/{out}')
        with open(d+'/p.txt') as i,open(d+'/run.log','w') as o:
            try:subprocess.run(['codex','exec','--skip-git-repo-check','-s','workspace-write']+sum([['-i',s] for s in imgs],[])+['-'],cwd=d,stdin=i,stdout=o,stderr=subprocess.STDOUT,timeout=480)
            except subprocess.TimeoutExpired:pass
        p=cv2.imread(f'{d}/{out}') if os.path.exists(f'{d}/{out}') else None
        if p is not None and p.shape==(1024,1536,3):return True
    return False
def blend(C,M,p,x,y):
    H,W=1024,1536;b=C[y:y+H,x:x+W].astype(np.float32);m=M[y:y+H,x:x+W].copy();g=lambda i:cv2.createCLAHE(3,(8,8)).apply(cv2.cvtColor(i.astype(np.uint8),6));v=m>0;yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
    nb=np.where(v[...,None],b,p).astype(np.uint8);d=cv2.DISOpticalFlow_create(2);d.setFinestScale(1);f=d.calc(g(nb),g(p),None);f[np.linalg.norm(f,axis=2)>16]=0;k=v.astype(np.float32);n=w.bl(k,25);F=w.bl(f*k[...,None],25)/(n[...,None]+1e-3)*np.clip(n*3,0,1)[...,None]
    p=cv2.remap(p,xx+F[...,0],yy+F[...,1],cv2.INTER_LANCZOS4,borderMode=cv2.BORDER_REFLECT).astype(np.float32)
    k3=k[...,None];n=w.bl(k,48);ga=w.bl(p*k3,48)/(n[...,None]+1e-3);gb=w.bl(b*k3,48)/(n[...,None]+1e-3);p*=1+(np.clip((gb+4)/(ga+4),.7,1.4)-1)*np.clip(n*2,0,1)[...,None]
    e=np.clip(cv2.distanceTransform((m>0).astype(np.uint8),cv2.DIST_L2,5)/26,0,1)[...,None];o=b*e+p*(1-e);C[y:y+H,x:x+W]=np.clip(o,0,255);M[y:y+H,x:x+W]=255
def frame():
    F=np.load(w.O+'/final.npy',mmap_mode='r');h,ww=round(LH/SC),round(LW/SC);C=cv2.resize(np.array(F[SY0:SY0+h,SX0:SX0+ww]),(LW,LH),interpolation=cv2.INTER_AREA);A=cv2.imread('/home/claude/work/first/choir_game/out.png');C[MG:MG+PH,MG:MG+PW]=A
    M=np.zeros((LH,LW),np.uint8);M[:]=255;M[MG-BELT:MG+PH+BELT,MG-BELT:MG+PW+BELT]=0;M[MG+46:MG+PH-46,MG+46:MG+PW-46]=255
    base="""Use your built-in image generation tool to EDIT the first attached image. Do not write code or draw with scripts. Make exactly one image, landscape 1536x1024.
It is a piece of a game map seen from a fixed isometric camera. Two finished paintings were laid on top of each other: a ruined flooded cathedral, and the dark swamp around it. Between them runs a flat grey belt. {t}
Paint ONLY the grey belt so that the two become one place with no visible join: the cathedral's walls, floors and pillars that are cut off at the belt finish naturally (walls end in full tops or broken stumps, floors break off into rubble and stone steps), then black still water, reeds, mud, fallen stones, dead trees of the swamp. {p}
Everything outside the grey belt stays exactly as it is, same place, same size. Same style, same camera angle, same darkness: gothic occult-noir painting, rain, cold blue-grey light. No people, no text, no border, no candles.
When done, copy the resulting PNG to ./painted.png and print its pixel size.
"""
    P={'l':(0,MG,'You see the left side of the cathedral.','No way in from this side: water and trees.'),'r':(LW-1536,MG,'You see the right side of the cathedral.','IMPORTANT: near the lower right, the cathedral floor continues through the belt as a broad flat causeway of old flagstones, about as wide as four people lying down, straight on to the path at the right edge of the picture. It is open and flat, nothing stands on it. The rest is water.'),
       't':(MG,0,'You see the back of the cathedral, its tall broken walls.','The tall walls get their full broken gothic tops: pointed gables, empty windows, pinnacles, bare buttresses.'),'b':(MG,LH-1024,'You see the front edge of the cathedral at the top of the picture.','IMPORTANT: at the bottom middle, between the low broken walls, a broad flight of flat stone steps leads down from the floor through the belt to the wooden plank walkway below. The rest is water. Everything here is low.')}
    def one(k):
        x,y,t,p=P[k];d=f'{O}/f_{k}';os.makedirs(d,exist_ok=True);g=C[y:y+1024,x:x+1536].copy();g[M[y:y+1024,x:x+1536]==0]=(74,72,70);cv2.imwrite(d+'/guide.png',g);return k,codex(d,base.format(t=t,p=p),['guide.png'])
    for pair in('lr','tb'):
        with ThreadPoolExecutor(2) as e:print(list(e.map(one,pair)),flush=True)
        for k in pair:blend(C,M,cv2.imread(f'{O}/f_{k}/painted.png'),P[k][0],P[k][1])
    cv2.imwrite(O+'/low.png',C)
def sharp():
    F=np.load(w.O+'/final.npy',mmap_mode='r');h,ww=round(LH/SC),round(LW/SC);C=np.array(F[SY0:SY0+h,SX0:SX0+ww]);L=cv2.resize(cv2.imread(O+'/low.png'),(ww,h),interpolation=cv2.INTER_CUBIC)
    a,b,c,d=[round(v/SC) for v in(MG-BELT-36,MG-BELT-36,MG+PW+BELT+36,MG+PH+BELT+36)];M=np.full((h,ww),255,np.uint8);M[b:d,a:c]=0;xs=np.linspace(a-60,c+60-1536,3).round().astype(int);ys=np.linspace(b-60,d+60-1024,4).round().astype(int);st=O+'/style.jpg';cv2.imwrite(st,cv2.imread('/home/claude/work/open/st_town.jpg'))
    q='''Use your built-in image generation tool to EDIT the first attached image (guide.png). Do not write code or draw with scripts. Make exactly one image, landscape 1536x1024.
The first image is an enlarged, slightly blurry piece of a finished game painting{e}. The second image is a sharp part of the same game, for sharpness and line quality only.
Repaint the first image as the sharp full-detail original it was made from. Keep every object, outline, colour, light and brightness exactly in the same place and size: it is the same picture, only crisp. Add the fine detail that the blur lost: chips and moss on stone, fine ink lines, wet reflections, leaded glass, bark, reeds, ripples.
There may be a few faint straight horizontal or vertical seams or small jumps where pictures were joined: paint them away so that shapes and tones run on naturally.
{f}No people, no text, no border, nothing new. When done, copy the resulting PNG to ./painted.png and print its pixel size.
'''
    def one(k):
        i,j=k;x,y=xs[i],ys[j];dd=f'{O}/s_{i}_{j}';os.makedirs(dd,exist_ok=True);m=M[y:y+1024,x:x+1536];al=np.clip(cv2.distanceTransform((m>0).astype(np.uint8),cv2.DIST_L2,5)/14,0,1)[...,None];cv2.imwrite(dd+'/guide.png',(L[y:y+1024,x:x+1536]*(1-al)+C[y:y+1024,x:x+1536]*al).astype(np.uint8));shutil.copy(st,dd);n=(m>0).mean()
        return k,codex(dd,q.format(e=', part of it along the edge is already sharp' if n>.05 else '',f='Leave the part that is already sharp exactly as it is. ' if n>.05 else ''),['guide.png','style.jpg'])
    for u,v in((0,0),(1,0),(0,1),(1,1)):
        K=[(i,j) for i in range(3) for j in range(4) if i%2==u and j%2==v]
        with ThreadPoolExecutor(6) as e:R=list(e.map(one,K))
        print(R,flush=True)
        for (i,j),ok in R:blend(C,M,cv2.imread(f'{O}/s_{i}_{j}/painted.png'),xs[i],ys[j])
    cv2.imwrite(O+'/sharp.png',C)
def heal():
    C=cv2.imread(O+'/sharp.png');M=np.full(C.shape[:2],255,np.uint8);S=[(821,640,420,560),(3790,640,420,560),(4200,1560,420,640),(4200,2130,420,560),(430,1900,420,640),(800,3000,420,560)]
    q='''Use your built-in image generation tool to EDIT the first attached image. Do not write code or draw with scripts. Make exactly one image, landscape 1536x1024.
It is a piece of a finished game map, but in the middle there is a mistake: the ground, the water or the tone ends in an unnatural straight vertical or horizontal line where two pictures were joined. Repair only that: let the shore run in an irregular natural curve with mud, stones, roots and reeds, and let tones fade into each other. Everything else, and everything near the four edges, stays exactly as it is, same place, same size, same darkness and sharpness. No people, no text, no border. When done, copy the resulting PNG to ./painted.png and print its pixel size.
'''
    def one(n):
        x,y,_,_=S[n];x=int(np.clip(x-768,0,C.shape[1]-1536));y=int(np.clip(y-512,0,C.shape[0]-1024));d=f'{O}/h_{n}';os.makedirs(d,exist_ok=True);cv2.imwrite(d+'/guide.png',C[y:y+1024,x:x+1536]);return n,x,y,codex(d,q,['guide.png'])
    with ThreadPoolExecutor(6) as e:R=list(e.map(one,range(len(S))))
    print(R)
    for n,x,y,ok in R:
        if not ok:continue
        cx,cy,a,b=S[n];M[:]=255;M[max(0,cy-b//2-120):cy+b//2+120,max(0,cx-a//2-90):cx+a//2+90]=0;blend(C,M,cv2.imread(f'{O}/h_{n}/painted.png'),x,y)
    cv2.imwrite(O+'/done.png',C)
def read():
    sys.path.insert(0,'/home/claude/work/first');from mask import B,T
    C=cv2.imread(O+('/done2.png' if os.path.exists(O+'/done2.png') else '/done.png'));t=1536/C.shape[1];L=cv2.resize(C,(1536,round(C.shape[0]*t)),interpolation=cv2.INTER_AREA);h=L.shape[0]
    T['walk']+=' Wooden walkways and roads through the swamp are green too. Swamp grass and mud banks are green. Black water is blue even with reflections and rain rings. The altar platform and all steps are green, the altar itself is red.'
    def one(a):
        y,o=a;d=f'{O}/r_{o}_{y}';os.makedirs(d,exist_ok=True);cv2.imwrite(d+'/out.png',L[y:y+1024]);ok=codex(d,B.format(t=T[o],o='painted'),['out.png']);return y,o,ok
    with ThreadPoolExecutor(4) as e:print(list(e.map(one,[(0,'walk'),(h-1024,'walk')])))
    a,b=[cv2.imread(f'{O}/r_walk_{y}/painted.png') for y in(0,h-1024)];W=np.zeros((h,1536,3),np.uint8);c=h//2;W[:c]=a[:c];W[c:]=b[c-(h-1024):];cv2.imwrite(O+'/walk.png',W);cv2.imwrite('/home/claude/work/shots/a.jpg',cv2.addWeighted(L,.9,W,.35,0))
if __name__=='__main__':
    for a in sys.argv[1:]:globals()[a]()
