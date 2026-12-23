# The Drowned Parish: the whole region outside the South Gate, painted from one small picture down to the game's detail in three steps
import cv2,numpy as np,os,sys,shutil
from concurrent.futures import ThreadPoolExecutor
import place as p,world as w
D='/home/claude/work/open/parish';os.makedirs(D,exist_ok=True)
X,Y,W,H=0,5847,10240,6825 # on the sheet
CH=(1531,5807);CP=np.array([(225,830),(235,760),(290,690),(270,560),(300,360),(370,230),(490,182),(560,260),(640,330),(800,330),(840,250),(930,190),(1000,330),(1100,280),(1150,165),(1300,152),(1430,175),(1530,280),(1580,350),(1650,410),(1680,500),(1680,700),(1600,720),(1560,900),(1580,1000),(1560,1050),(1800,1055),(1800,1140),(1420,1140),(1340,1200),(1330,1260),(1220,1350),(1210,1372),(1060,1372),(870,1345),(880,1310),(1000,1200),(880,1200),(700,1180),(540,1180),(400,1130),(370,1080),(270,1020),(290,880),(235,850)])*2.381+CH # the cathedral itself
TW=np.array([(690,560),(690,780),(920,975),(1080,1050),(1230,1125),(1400,1070),(1400,500)])*8.175 # the town with its wall
def known(t): # what is finished and stays, at scale t
    h,ww=round(H*t),round(W*t);M=np.zeros((h,ww),np.uint8)
    for q in(CP,TW):cv2.fillPoly(M,[np.round((q-(X,Y))*t).astype(int)],255)
    M[:,round((9850-X)*t):]=255;M[:round((6120-Y)*t)]=255;return M
def base(t):
    S=np.load(w.O+'/final.npy',mmap_mode='r');C=np.array(S[Y:Y+H,X:X+W]);return C if t==1 else cv2.resize(C,(round(W*t),round(H*t)),interpolation=cv2.INTER_AREA)
soft=lambda M,n:np.clip(cv2.distanceTransform((M>0).astype(np.uint8),cv2.DIST_L2,5)/n,0,1)[...,None]
def lay(U,C,M,n):a=soft(M,n);return np.clip(U*(1-a)+C*a,0,255).astype(np.uint8)
ONE='''Use your built-in image generation tool to EDIT the first attached image. Do not write code or draw with scripts. Make exactly one image, landscape 1536x1024.
It is one region of a dark gothic action role-playing game, seen by a fixed high isometric camera. The second image shows the same region with other things in it: use it only as a source of things. A grown person is only 13 pixels tall here.
The cathedral with the round glass floor, the town behind its wall with the gate (upper right), the strip at the very top and the strip at the very right are finished and stay exactly as they are. Improve the land around them, THE DROWNED PARISH, sunken farmland that a hero roams freely while fighting packs of monsters:
- Keep the camp by the gate, the sunk houses, the coffins and graves, the wheat, the drowned orchard, the giant ribs, the dyke.
- The large middle is too empty and too even. Break it into five or six broad clearings, each 150 to 300 pixels wide, by adding between them: two or three deep black ponds with ragged reed shores, two dense clumps of dead trees, a long low field wall with wide breaches, a second small group of sunk farm roofs with a leaning windmill stump, hedgerows gone wild. Leave gaps of at least 90 pixels between such things, so there are always several ways on and one can walk around each of them. Nothing blocks the way from the gate, to the cathedral's causeway end at its right and to its wide front stairs.
- From the second image take a few dead war horses, small clusters of spears in the mud and torn red banners, scattered through the middle.
- The ground itself changes: churned dark mud and tent straw near the gate, trampled grass, pale wheat, shallow shining water with stones, black peat towards the lower left. Never one even texture over a large area.
- The left and the lower edge of the picture are closed: deep black water, the dyke, dense dead wood. At the right edge the ground runs on in the middle through a gap in the trees; above and below that gap dense dead wood closes it.
- At the top, between the cathedral and the town wall, the ground stays open up to the finished strip.
Keep the darkness, camera and style exactly: ink-and-paint gothic occult-noir painting, wet, night, rain, very fine detail. No roads, no plazas, no text, no people, no border, no candles. When done, copy the resulting PNG to ./painted.png and print its pixel size.
'''
def one():
    t=1536/W;C=base(t);M=known(t);A=cv2.imread('/home/claude/work/open/region/parish/painted.png');B=cv2.imread('/home/claude/work/open/region/field/painted.png');s=9700/1536*t
    U=cv2.warpAffine(A,np.float32([[s,0,0],[0,s,(6205-Y)*t]]),(C.shape[1],C.shape[0]),flags=cv2.INTER_AREA,borderMode=cv2.BORDER_REFLECT);G=lay(U,C,M,3)
    def f(n):
        d=f'{D}/one{n}';os.makedirs(d,exist_ok=True);cv2.imwrite(d+'/guide.png',G);cv2.imwrite(d+'/things.png',B);return p.codex(d,ONE,['guide.png','things.png'])
    cv2.imwrite('/home/claude/work/shots/b.jpg',G)
    with ThreadPoolExecutor(3) as e:print(list(e.map(f,range(3))))
TWO='''Use your built-in image generation tool to EDIT the first attached image. Do not write code or draw with scripts. Make exactly one image, landscape 1536x1024.
It is an enlarged, blurry piece of a dark gothic isometric action game map: sunken farmland in the rain{e}. The second image is from the finished game at exactly this scale, with the hero standing on the stairs: this is how big a person is (32 pixels tall), and this is how sharp and detailed the painting must be.
Repaint the first image as sharp, richly detailed ground at that scale. The layout stays: every pond, wall, clump of trees, house, dyke, open clearing and gap stays in its place with its outline and its darkness, and open ground stays open.
But small things were drawn far too big for a person. Redraw them at their true size, in the same spots, as small groups instead of one giant thing: a dead horse is 60 pixels long, a coffin 50, a gravestone 18 to 25 tall, a spear 40, a banner 55 tall, a tent 100 wide, a cart 85, a crate 20, a sheaf of wheat 30. So one coffin becomes three or four coffins, one horse becomes a fallen horse with broken saddle, shields and spears around it, one tent becomes two or three tents. Field walls are about 25 to 35 pixels high, made of small stones. Houses, trees, windmill and the giant ribs stay big, but with small planks, slates, twigs.
Now that there is room for detail, make every part of the open ground worth looking at: hoof prints and wheel ruts full of water, trampled straw, stones, roots, puddles that mirror the sky, moss, scattered broken tools, bones, single shoes, scraps of cloth. Low and flat, so one can walk there. Nothing new that is large or that blocks the way.
There may be hard straight seams where pictures were joined: let the land run on naturally there. {f}No people, no text, no border, no candles, no roads. When done, copy the resulting PNG to ./painted.png and print its pixel size.
'''
THREE='''Use your built-in image generation tool to EDIT the first attached image (guide.png). Do not write code or draw with scripts. Make exactly one image, landscape 1536x1024.
The first image is an enlarged, slightly blurry piece of a finished game painting{e}. The second image is a sharp part of the same game, for sharpness and line quality only. A person is 85 pixels tall at this scale.
Repaint the first image as the sharp full-detail original it was made from. Keep every object, outline, colour, light and brightness exactly in the same place and size: the same picture, only crisp. Add the fine detail that the blur lost: single grass blades, mud, small stones, wet reflections, wood grain, moss, bark, ripples, fine ink lines.
There may be faint straight seams or small jumps where pictures were joined: paint them away so that shapes and tones run on naturally. {f}No people, no text, no border, nothing new. When done, copy the resulting PNG to ./painted.png and print its pixel size.
'''
def level(t,src,out,q,ref,nx,ny,limit=99):
    C=base(t);K=known(t);h,ww=K.shape;U=cv2.resize(cv2.imread(src),(ww,h),interpolation=cv2.INTER_CUBIC);S=f'{D}/{out}';M=K.copy();xs=np.linspace(0,ww-1536,nx).round().astype(int);ys=np.linspace(0,h-1024,ny).round().astype(int);left=0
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
def two():level(3840/W,D+'/one2/painted.png','two',TWO,D+'/hero.jpg',3,3)
def three():level(1,D+'/two.png','three',THREE,'/home/claude/work/open/st_town.jpg',8,8)
if __name__=='__main__':
    for a in sys.argv[1:]:globals()[a]()
