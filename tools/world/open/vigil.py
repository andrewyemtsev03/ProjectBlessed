# The Red Vigil: the whole land outside the South Gate, painted from the approved concept down to the game's detail in two steps
import cv2,numpy as np,os,sys,shutil
from concurrent.futures import ThreadPoolExecutor
import place as p,world as w
D='/home/claude/work/open/vigil';os.makedirs(D,exist_ok=True)
X,Y,W,H=0,5847,10240,6825 # on the sheet
CH=(1531,5807);CP=np.array([(225,830),(235,760),(290,690),(270,560),(300,360),(370,230),(490,182),(560,260),(640,330),(800,330),(840,250),(930,190),(1000,330),(1100,280),(1150,165),(1300,152),(1430,175),(1530,280),(1580,350),(1650,410),(1680,500),(1680,700),(1600,720),(1560,900),(1580,1000),(1560,1050),(1800,1055),(1800,1140),(1420,1140),(1340,1200),(1330,1260),(1220,1350),(1210,1372),(1060,1372),(870,1345),(880,1310),(1000,1200),(880,1200),(700,1180),(540,1180),(400,1130),(370,1080),(270,1020),(290,880),(235,850)])*2.381+CH # the cathedral itself
TW=np.array([(690,560),(690,780),(920,975),(1080,1050),(1230,1125),(1400,1070),(1400,500)])*8.175 # the town with its wall
def known(t,rough=False): # what is finished and stays, at scale t
    h,ww=round(H*t),round(W*t);M=np.zeros((h,ww),np.uint8)
    for q in(CP,TW):cv2.fillPoly(M,[np.round((q-(X,Y))*t).astype(int)],255)
    a,b=(9850,6120) if rough else (10130,5930);M[:,round((a-X)*t):]=255;M[:round((b-Y)*t)]=255;return M
def base(t):
    S=np.load(w.O+'/final.npy',mmap_mode='r');C=np.array(S[Y:Y+H,X:X+W]);return C if t==1 else cv2.resize(C,(round(W*t),round(H*t)),interpolation=cv2.INTER_AREA)
soft=lambda M,n:np.clip(cv2.distanceTransform((M>0).astype(np.uint8),cv2.DIST_L2,5)/n,0,1)[...,None]
def lay(U,C,M,n):a=soft(M,n);return np.clip(U*(1-a)+C*a,0,255).astype(np.uint8)
TWO='''Use your built-in image generation tool to EDIT the first attached image. Do not write code or draw with scripts. Make exactly one image, landscape 1536x1024.
It is an enlarged, blurry piece of a dark gothic isometric action game map: THE RED VIGIL, one smooth open sea of low blood-red grass in the rain, combed by the wind into sweeping curves, with wide flat swirls of pale grey ash{e}. The second image is from the finished game at exactly this scale: the hero on the stairs shows how big a person is (32 pixels tall) and how sharp the painting must be.
Repaint the first image sharp and richly detailed at that scale. The layout stays exactly: every knight, cliff, wall, swirl of ash and sweep of the grass stays in its place with its outline, colour and darkness.
- The grass is only ankle high (3 to 5 pixels): fine short wet blades in long combed flows, deep red to almost black red, with cold silver glints of rain. The big sweeping lines of the wind stay clearly readable. Never an even noise, never tall tufts.
- The ash is flat, fine and pale, thinning out softly into the grass.
- Colossal kneeling iron knights keep their bold silhouette and get rich detail: riveted black plate, worn engraving, torn iron cloak, rain running down, red grass growing round their hem.
- The ground is clean and open: no bushes, no trees, no stones, no props, nothing new that stands.
- Cliffs are clean black rock with pale fog below.
Where this picture meets finished land of another kind there may be a hard straight seam: there let the red grass thin out and end in an irregular natural line, into a dark muddy shore at water, into black forest floor at trees, up to the foot of the town wall and up to the black water around the cathedral. {f}No people, no text, no border, no candles, no roads. When done, copy the resulting PNG to ./painted.png and print its pixel size.
'''
THREE='''Use your built-in image generation tool to EDIT the first attached image (guide.png). Do not write code or draw with scripts. Make exactly one image, landscape 1536x1024.
The first image is an enlarged, slightly blurry piece of a finished game painting{e}. The second image is a sharp part of the same game, for sharpness and line quality only. A person is 85 pixels tall at this scale.
Repaint the first image as the sharp full-detail original it was made from. Keep every object, outline, colour, light and brightness exactly in the same place and size: the same picture, only crisp. Add the fine detail that the blur lost: single short wet blades of red grass (ankle high, 8 to 12 pixels) lying in the direction of the wind, fine ash, rain drops, riveted and engraved iron, cracks in black rock, fine ink lines.
There may be faint straight seams or small jumps where pictures were joined: paint them away so that shapes and tones run on naturally. {f}No people, no text, no border, nothing new. When done, copy the resulting PNG to ./painted.png and print its pixel size.
'''
def level(t,src,out,q,ref,nx,ny,limit=99):
    C=base(t);K=known(t,out=='two');h,ww=K.shape;U=cv2.resize(cv2.imread(src),(ww,h),interpolation=cv2.INTER_CUBIC);S=f'{D}/{out}';M=K.copy();xs=np.linspace(0,ww-1536,nx).round().astype(int);ys=np.linspace(0,h-1024,ny).round().astype(int);left=0
    for u,v in((0,0),(1,1),(1,0),(0,1)):
        J=[(i,j) for j in range(ny) for i in range(nx) if i%2==u and j%2==v and (K[ys[j]:ys[j]+1024,xs[i]:xs[i]+1536]==0).mean()>.004]
        def f(k):
            i,j=k;x,y=xs[i],ys[j];d=f'{D}/{out}_{i}_{j}';os.makedirs(d,exist_ok=True)
            if os.path.exists(d+'/painted.png'):return k,True
            m=M[y:y+1024,x:x+1536];cv2.imwrite(d+'/guide.png',lay(U[y:y+1024,x:x+1536],C[y:y+1024,x:x+1536],m,14));shutil.copy(ref,d+'/ref.jpg');n=(m>0).mean();return k,p.codex(d,q.format(e=', part of it is already sharp and finished' if n>.03 else '',f='Leave the parts that are already sharp exactly as they are. ' if n>.03 else ''),['guide.png','ref.jpg'])
        with ThreadPoolExecutor(6) as e:R=list(e.map(f,J))
        bad=[k for k,ok in R if not ok];print(u,v,len(J),'missing',bad,flush=True)
        for (i,j),ok in R:
            if ok:p.blend(C,M,cv2.imread(f'{D}/{out}_{i}_{j}/painted.png'),xs[i],ys[j])
        if bad:sys.exit(1)
    cv2.imwrite(S+'.png',C)
def two():level(3840/W,'/home/claude/work/open/concept/red/painted.png','two',TWO,D+'/hero.jpg',3,3)
def seams(): # where the red ends at the old land: no straight lines
    import fix
    C=cv2.imread(D+'/two.png');q='The blood-red grass ends in a hard dead-straight {} line against dark land of another kind, as if cut with a knife. Repair only that border: the red grass frays out into the dark ground in long irregular tongues and bays, 60 to 160 pixels deep, thinning blade by blade over black wet earth and flat stones; {}. Open flat ground, no new things that stand, no big stones.'
    r=q.format('vertical','the dark trees and ground of the old land begin behind it');t=q.format('horizontal','a low muddy shore lies between the grass and the black lake, and at the right the dark grass of the hill runs down into it')
    fix.fix(C,[('r1',3665,1560,290,900,r),('t1',600,100,1100,190,t),('t2',1560,100,1000,190,t)]);fix.fix(C,[('r2',3665,2100,290,900,r)]);cv2.imwrite(D+'/two.png',C)
def three():level(1,D+'/two.png','three',THREE,'/home/claude/work/open/st_town.jpg',8,8)
def read():
    sys.path.insert(0,'/home/claude/work/first');from mask import B,T
    L=cv2.resize(cv2.imread(D+'/three.png'),(3072,2048),interpolation=cv2.INTER_AREA);t=T['walk']+' Red grass and pale ash are green ground. The stone cathedral floor and its steps are green. Black rock cliffs, everything beyond the edge of a cliff, fog, darkness and water are blue. Each huge kneeling knight with his cloak and sword is one solid red shape without holes.'
    def one(k):
        i,j=k;d=f'{D}/read_{i}_{j}';os.makedirs(d,exist_ok=True);cv2.imwrite(d+'/out.png',L[j*1024:j*1024+1024,i*1536:i*1536+1536]);return k,p.codex(d,B.format(t=t,o='painted'),['out.png'])
    with ThreadPoolExecutor(4) as e:print(list(e.map(one,[(i,j) for i in(0,1) for j in(0,1)])))
    R=np.vstack([np.hstack([cv2.imread(f'{D}/read_{i}_{j}/painted.png') for i in(0,1)]) for j in(0,1)]);cv2.imwrite('places/vigil_walk.png',R);cv2.imwrite('/home/claude/work/shots/b.jpg',cv2.resize(cv2.addWeighted(L,.8,R,.4,0),None,fx=.5,fy=.5,interpolation=3))
if __name__=='__main__':
    for a in sys.argv[1:]:globals()[a]()
