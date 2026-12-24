# what lives in the eight lands, and what every place is called: positions are read off the plan (4096 x 2731) and turned into places on the ground
import sys;sys.path.insert(0,'/home/claude/work/lab/two');from wbuild import *
from clean3 import URNS,LINEN
from random import Random
class Live:
    def __init__(s):
        z=np.load(O2+'/ground.npz');s.HW=z['HW'];s.home=z['home'];m=np.load(O2+'/maps.npz');s.Lv=m['Lv'].astype(np.float32);s.RED=m['RED'];s.sd=np.load(O2+'/sd.npy');s.P=cv2.imread(D+'/wplan_full.png');s.C=cv2.imread(D+'/wplan.png')
    def lev(s,u,v):return float(s.Lv[int(np.clip(v*2,0,MH-1)),int(np.clip(u*2,0,MW-1))])
    def w(s,u,v,up=0.):x,z=F.world(u*2.,v*2.,s.lev(u,v)+up);return round(float(x),2),round(float(z),2)
    def room(s,x,z):return float(s.sd[int(np.clip((z-GZ)*2,0,N-1)),int(np.clip((x-GX)*2,0,N-1))])
    def y(s,x,z):return float(s.HW[int(np.clip((z-GZ)*2,0,N-1)),int(np.clip((x-GX)*2,0,N-1))])
LAND=[('The Ash Meadows','Where the poor are burned, many together. Someone rakes it smooth every night.',760,480,78),('The Headstone Quarry','A stone for everyone. The names come later.',2080,360,60),('The Coffin Wood','Planted in rows, felled in rows, buried in rows.',3330,480,80),('The Long Water','The dead arrive by river. The boats never go back.',620,1280,64),('The Clay Pits','An urn for everyone who does not fit a coffin.',3380,1330,68),('The Red Vigil','Giants died here, standing guard. Their iron makes good nails.',760,2250,80),('The Shroud Fields','Linen for a whole kingdom. It is never quite dry.',2080,2230,58),('The Salt Pans','Salt keeps them until there is a grave.',3340,2230,76)]
PLACE=[('The West Gate','The river road. They bring them in this way.',1490,1155,9),('The South Gate','Rung for every coffin that passes. It is always ringing.',1650,1680,9),('The East Gate','The wheel turns when a cart is late.',2425,1720,9),('The Postern','For those who come back alone.',2690,1120,9),
('The Great Spiral','Walk it inward. Nobody has walked it back.',1035,200,15),('The King’s Stone','Cut for a king who refuses to die.',1760,640,9),('The Millstones','They ground bones before they ground flour.',1840,110,13),('The Great Stump','Count the rings. Somewhere in there it began to bleed.',3783,532,14),('The Coffin Yard','Forty, all the same size. They will fit.',3640,430,11),('The Saw Shed','It runs at night. Nobody runs it.',2830,330,11),
('The Ferry Deck','Every one of them was carried across this deck.',960,1130,14),('The Mouth','It has not gone cold in two hundred years.',3340,1600,15),('The Fan Floor','Laid from urns that broke on the way out.',3730,1200,12),('The Kneeling Giant','He is still on watch.',330,2100,11),('The Open Giant','They work inside him when it rains.',1050,2600,16),('The Helm','A forge where a face used to be.',300,2460,9),('The Boots','The rest of him went into nails.',1230,2070,8),('The Gauntlet','It closed on something. Nobody has opened it.',900,2130,8),
('The Veil','One sheet. Nobody remembers who it was woven for.',2230,2130,12),('The Wash House','The water runs white, then grey, then clear.',1750,2160,9),('The Drowned Steps','Rinse, wring, and do not look at the river.',2090,2590,13),('The Mirror','Flawless, because nobody walks on it.',3342,2330,17),('The Last Lantern','Beyond this there is only sea.',3900,2455,6)]
B_,H_=0,1
FOE=[(H_,700,600),(H_,770,650),(B_,1035,265),(H_,940,190),(H_,1130,180),(B_,580,330),(H_,250,230),(B_,470,700),(H_,640,790),(H_,930,720),(B_,1190,470),(H_,1255,700),(B_,330,560),
(H_,470,1230),(H_,330,1190),(B_,930,1110),(H_,800,1190),(H_,1100,1080),(B_,430,1400),(H_,540,1330),(B_,240,1560),(B_,380,1630),(H_,650,1590),(H_,150,1450),(H_,660,960),
(B_,560,2080),(H_,700,1900),(H_,610,1960),(B_,980,2190),(H_,1060,2110),(B_,430,2290),(B_,560,2440),(H_,340,2190),(B_,700,2600),(H_,880,2350),(B_,1330,2110),(H_,1080,1880),(H_,1440,2250),
(B_,2150,2220),(H_,2050,2290),(H_,2270,2180),(H_,1640,1930),(B_,2330,2150),(H_,1690,2300),(B_,1940,2420),(H_,2330,2330),(B_,2090,2590),(H_,2440,1770),(H_,1850,2590),
(B_,3340,2420),(B_,3180,2260),(H_,3500,2260),(H_,3120,2150),(H_,2880,1930),(B_,2940,2300),(H_,3640,1960),(B_,3660,2280),(H_,3360,2570),(H_,2890,2560),(H_,3760,1800),(B_,3540,1850),(H_,2780,2450),
(B_,3330,1660),(B_,3130,1500),(H_,3010,1140),(H_,2930,1190),(B_,3700,1200),(H_,3570,1140),(H_,3850,1190),(B_,3760,1480),(H_,3900,1540),(H_,2880,1470),(H_,3400,1770),(B_,3420,980),(H_,3660,960),
(B_,3800,490),(B_,3700,550),(H_,3880,560),(H_,3420,470),(H_,3700,470),(B_,2830,700),(B_,2930,790),(H_,2760,640),(H_,3040,760),(B_,2990,390),(H_,3130,430),(B_,3680,800),(H_,3830,780),(H_,3560,840),(H_,3440,240),(B_,3560,200),
(B_,2100,340),(H_,2260,300),(H_,1960,340),(B_,2160,560),(B_,2050,580),(H_,2300,590),(H_,1940,600),(B_,1750,130),(B_,2350,130),(H_,2080,120),(H_,1690,370),(H_,2010,760),(H_,2330,760)]
# lines of linen: posts in plan pixels; l: how many of ten sheets have a lantern behind them
LINES=[([(1590,1874),(1700,1890)],5),([(1660,1842),(1772,1834)],4),([(1764,1880),(1862,1870)],6),([(1560,1950),(1640,1985)],3),([(2312,1892),(2424,1852)],5),([(2428,1842),(2528,1816)],6),([(2300,1830),(2385,1796)],3),([(2470,1935),(2560,1900)],3),
([(1788,2150),(1875,2182)],6),([(1880,2130),(1985,2112)],6),([(1935,2190),(2035,2172)],3),([(2345,2246),(2450,2214),(2552,2182)],6),([(2390,2300),(2500,2262)],3),([(1850,2330),(1990,2362)],6),([(1800,2392),(1905,2420)],2),
([(1585,2392),(1690,2422),(1790,2446)],6),([(1600,2330),(1690,2352)],3),([(1905,2512),(2040,2512),(2180,2492)],6),([(2245,2380),(2380,2412),(2518,2436)],6),([(2300,2470),(2420,2490)],3),([(2060,2415),(2170,2390)],2),([(1640,2490),(1760,2505)],3)]
ROWS=[((2000,540),(2330,600),16),((2140,470),(2400,520),12),((1890,480),(1935,610),13),((1960,270),(2180,300),12),((2240,350),(2440,320),11),((1840,350),(1990,372),9),((2030,170),(2230,150),12),((1650,150),(1790,160),8),((1840,700),(2060,712),12),((2140,700),(2330,690),11),((1700,780),(1860,840),10),((3140,560),(3240,600),0)]
def live():
    L=Live();R=Random(4);lab={'name':'world','feel':True,'kinds':{'x':GX,'z':GZ,'s':2}}
    zones=[[n,t,*L.w(u,v),r_] for n,t,u,v,r_ in LAND]+[[n,t,*L.w(u,v),r_] for n,t,u,v,r_ in PLACE]+[['The Drowned Choir','The great window fell first. It still remembers the sun.',-46,81,13],['The Singers’ Loft','Seven mouths open. Listen for the one that is breathing.',-41.9,57.7,7.5]]
    herd=[]
    for k,u,v in FOE:
        if k:continue # kind 1 was the Coffin Hound, taken out of the game
        x,z=L.w(u,v)
        if L.room(x,z)<1.2:print('no room for',k,u,v,round(L.room(x,z),2));continue
        herd.append([k,x,z,round(R.random()*6.28,2)])
    herd+=[[0,-4.6,-21.2,.5],[0,17.6,-22.6,-.9],[0,20.6,-29.2,-.5],[0,-24.5,1.2,1.4],[0,-46,80.7,1.6],[0,-52.5,74.5,1.4],[0,-43.5,90,2.4],[0,-44.6,56.6,1.1],[0,-38.6,59.6,.9]];lab['herd']=herd
    # linen
    lin=[]
    for P,l in LINES:
        q=[list(L.w(u,v)) for u,v in P];lin.append({'p':q,'h':3.7,'len':2.75,'kinds':['lit0','lit1','lit2','lit3'][:max(1,l*4//10+1)]*l+['dim0','dim1','dim2','dim3']*max(1,(10-l)//2),'gap':.06,'air':.35,'sag':.03})
    a,b=L.w(1994,2062),L.w(2452,2112);lab['linen']=lin[:];ve={'p':[a,b],'h':21.6,'L':20.6,'big':True,'bare_posts':True,'kinds':['veil'],'sag':0,'rope':2.5,'as':1.6355};lab['veil']=ve;lin.append(ve)
    # urns: the fields of the plan, filled with straight rows
    U=[];mask=np.zeros((PH,PW),np.uint8)
    for q in URNS.values():cv2.fillPoly(mask,[np.array(q)],1)
    mask=cv2.erode(mask,np.ones((5,5)))
    for (n,q),(ang,gap) in zip(URNS.items(),((.3,0),(.5,0),(1.2,0),(.9,7),(.2,6),(2.1,6),(2.1,6),(.75,0))):
        W_=np.array([L.w(*p_) for p_ in q]);c=W_.mean(0);e=np.array([np.cos(ang),np.sin(ang)]);f=np.array([-e[1],e[0]]);S_=(W_-c);ra=int(np.abs(S_@e).max()/.60)+1;rb=int(np.abs(S_@f).max()/.56)+1
        for i in range(-rb,rb+1):
            if gap and i%gap==0:continue # an aisle
            for j in range(-ra,ra+1):
                if R.random()<.05:continue
                x,z=c+e*(j*.60+(i%2)*.3+R.uniform(-.07,.07))+f*(i*.56+R.uniform(-.06,.06));u,v=F.px(x,z,L.y(x,z));u/=2;v/=2
                if 0<=u<PW-14 and 0<=v<PH and mask[int(v),int(u)] and L.room(x,z)>.1:U.append([round(float(x),2),round(float(z),2),round(R.uniform(.85,1.1),2)])
    lab['urns']=U
    st=[]
    for (u0,v0),(u1,v1),n in ROWS:
        if not n:continue
        a,b=np.array(L.w(u0,v0)),np.array(L.w(u1,v1));l=np.hypot(*(b-a));m=int(l/.74);d=(b-a)/l;r_=np.arctan2(d[0],d[1]);bend=R.uniform(-1.6,1.6)
        for i in range(m+1):
            t=i/m;p_=a+(b-a)*t+np.array([-d[1],d[0]])*np.sin(t*np.pi)*bend
            if L.room(*p_)>.5:st.append([round(float(p_[0]),2),round(float(p_[1]),2),round(float(r_+np.cos(t*np.pi)*bend*np.pi/l),3),round(R.uniform(.94,1.12),2)])
    lab['stones']=st
    # light: every flame of the painting
    I=L.P.astype(int);b,g,r_=I[...,0],I[...,1],I[...,2];T,C=footprint();T6=cv2.resize(T,(PW,PH),interpolation=cv2.INTER_NEAREST)|cv2.resize(C,(PW,PH),interpolation=cv2.INTER_NEAREST);core=((r_>205)&(g>105)&(r_-b>95)&(T6==0)).astype(np.uint8);n,l,s,c=cv2.connectedComponentsWithStats(cv2.dilate(core,np.ones((3,3))));li=[]
    for i in range(1,n):
        x,y,w_,h_,a=s[i]
        if a<22 or h_>2.6*w_+4:continue
        li.append((c[i][0],c[i][1],a))
    li=[q for q in li if not(2150<q[0]<2380 and 720<q[1]<880)];lm=np.zeros((PH,PW),np.uint8)
    for q in LINEN.values():cv2.fillPoly(lm,[np.array(q)],1)
    li=[q for q in li if not lm[int(q[1]),int(q[0])]];li.sort(key=lambda q:q[1]);keep=[] # a flame, not its reflection below it
    for u,v,a in li:
        if all(not(abs(u-p_[0])<11 and 0<=v-p_[1]<190) and np.hypot(u-p_[0],(v-p_[1])*1.3)>13 for p_ in keep):keep.append((u,v,a))
    fires=[]
    for u,v,a in((276,220,120),(582,322,80),(278,474,56),(1162,452,88),(634,728,54),(1272,762,72),(1374,302,32)):fires.append([*L.w(u,v),round(a*6/66.06,2)])
    lights=[]
    for u,v,a in keep:
        X,Z=L.w(u,min(PH-1,v+8));lights.append([X,round(L.y(X,Z)+1.5,2),Z,round(float(np.clip(6.5+a**.5*.22,7,11)),1),round(float(np.clip(.65+a**.5*.035,.7,1.25)),2)])
    for P in lin: # behind the lit sheets
        for a_,b_ in zip(P['p'],P['p'][1:]):
            l=np.hypot(b_[0]-a_[0],b_[1]-a_[1])
            for t in ([.25,.5,.75] if P.get('big') else np.arange(2.2,l,4.4)/l):lights.append([round(a_[0]+(b_[0]-a_[0])*t,2),6. if P.get('big') else 2.,round(a_[1]+(b_[1]-a_[1])*t,2),13. if P.get('big') else 7.5,1.1 if P.get('big') else .55+.06*sum(k_[0]=='l' for k_ in P['kinds'][:10])/2])
    for X,Z,q in fires:lights.append([X,round(L.y(X,Z)+.8,2),Z,round(q+6.5,1),.62])
    lab['fires']=fires
    D0=json.load(open('/home/claude/project-blessed/game/art/land.json')) if not os.path.exists(O2+'/old_land.json') else json.load(open(O2+'/old_land.json'));json.dump(D0,open(O2+'/old_land.json','w'));inT=lambda x,z:-48<x<48 and -62<z<41
    cc=lambda x,z:inT(x,z) or choir.clear(x,z);lights+=[q for q in D0['lights'] if cc(q[0],q[2])]
    # what the ground is made of: 0 earth 1 salt 2 water 3 wood 4 ash 5 tall grass 6 low grass 7 needles 8 stone 9 embers 10 cloth
    K_=np.zeros((PH,PW),np.uint8);fp=lambda q,k:cv2.fillPoly(K_,[np.array(q)],k);C_=L.C.astype(int);b,g,r_=C_[...,0],C_[...,1],C_[...,2];Y_,X_=np.mgrid[0:PH,0:PW]
    fp([(1400,0),(2640,0),(2640,900),(1560,1000),(1400,820)],8);fp([(2600,0),(4096,0),(4096,980),(2900,980),(2640,680)],3);fp([(0,880),(1500,880),(1400,1700),(0,1720)],3);fp([(1330,880),(1900,900),(2700,900),(2900,1200),(2700,1700),(2300,1800),(1560,1760),(1340,1300)],8);fp([(2900,980),(4096,980),(4096,1720),(2700,1720),(2720,1300)],0);fp([(1400,1760),(2640,1760),(2600,2731),(1540,2731),(1540,2300)],8);fp([(2620,1790),(4096,1760),(4096,2731),(2600,2731)],1);fp(ASH,4)
    cl=(X_>2700)&(Y_>980)&(Y_<1720);tile=cv2.GaussianBlur(((r_>42)&(r_>b+4)).astype(np.float32),(0,0),6)>.42;K_[cl&tile]=8
    sal=K_==1;K_[sal&(cv2.GaussianBlur((b.astype(np.float32)+g+r_)/3,(0,0),4)<34)]=2
    red=(r_>48)&(g<34)&(b<44)&(r_>2*g);vig=(Y_>1650)&(X_<1640);gr=cv2.morphologyEx((red&vig).astype(np.uint8),cv2.MORPH_CLOSE,np.ones((5,5)));gr=cv2.morphologyEx(gr,cv2.MORPH_OPEN,np.ones((7,7)));fire=cv2.dilate(((r_>105)&(g>52)).astype(np.uint8),np.ones((17,13),np.uint8));gr&=1-fire;n_,l_,st_,_=cv2.connectedComponentsWithStats(gr.astype(np.uint8));gr=np.isin(l_,[i for i in range(1,n_) if st_[i,4]>150]).astype(np.uint8);K_[gr>0]=5
    milk=(cv2.GaussianBlur(b.astype(np.float32),(0,0),1.5)>120)&(np.abs(r_-b)<70)&(X_>1200)&(X_<2720)&(Y_>1690);K_[milk]=2
    for q in fires:
        u,v=F.px(q[0],q[1],L.y(q[0],q[1]));cv2.ellipse(K_,(int(u/2),int(v/2)),(int(q[2]*66.06/6*.93),int(q[2]*66.06/6*.93*.689)),0,0,360,9,-1)
    z,x=np.mgrid[0:N,0:N]/2.;x=x+GX;z=z+GZ;u,v=F.px(x,z,L.HW);k=np.where((u>=0)&(v>=0)&(u<MW-2)&(v<MH-2),K_[np.clip(v/2,0,PH-1).astype(int),np.clip(u/2,0,PW-1).astype(int)],0);k=np.where((x>-46)&(x<46)&(z>-60)&(z<38),0,k);cv2.imwrite(OUT+'/kinds.webp',np.dstack([(k*20).astype(np.uint8)]*3),[64,101]);lab['kstep']=20;np.save(O2+'/kinds.npy',k.astype(np.uint8))
    reds=[f'red{i}' for i in range(12)];ys,xs=np.where(k==5);lab['grass']={'x0':int(xs.min()/2+GX)-1,'x1':int(xs.max()/2+GX)+1,'z0':int(ys.min()/2+GZ)-1,'z1':int(ys.max()/2+GZ)+1,'kinds':reds,'step':.78,'h':1.3}
    bask=[(2815,268),(2668,632),(3478,170),(3860,215),(3426,395),(3236,520),(3203,775),(3924,640),(1549,75),(1943,142),(2224,58),(2466,162)];fx=[]
    for u,v in bask:
        x,z=L.w(u,v+7);y=L.y(x,z);fx+=[[x,round(y+1.25,2),z,.36,1,round(R.random(),2),1.15,0],[round(x+.12,2),round(y+1.15,2),round(z+.05,2),.22,1,round(R.random(),2),1,0],[x,round(y+1.4,2),z,2.6,0,round(R.random(),2),.24,0]]
    lab['wells']=[[*L.w(u,v+10),3.] for u,v in bask]+[[*L.w(1640,2205),4.]]
    REST=[('The Millstone Fire',1943,152),('The Quarry Fire',2466,172),('The Sawyers\u2019 Fire',2815,278),('The Stump Fire',3924,652),('The Wood Fire',3203,787),('The First Pyre',640,700),('The Spiral Pyre',582,372),('The Ferry Lantern',778,1262),('The Mouth of the Kiln',3340,1572),('The Tile Kiln',3560,1240),('The Forge in the Helm',300,2468),('The Glowing Hand',885,2140),('The Wash House',1640,2208),('The Veil',2260,2150),('The Salt Lantern',3105,2078),('The Last Lantern',3900,2452)]
    lab['fires2']=[['The Saint\u2019s Oven',13.2,-5.2,2.6,10.6,-2.2]]
    for n_,u,v in REST:
        x,z=L.w(u,v+4);b_=None
        for r0 in np.arange(0,9,.5): # the nearest place with room to stand
            for t in np.arange(0,6.28,.5):
                X,Z=x+r0*np.cos(t),z+r0*np.sin(t)
                if L.room(X,Z)>1.:b_=(round(float(X),2),round(float(Z),2));break
            if b_:break
        lab['fires2'].append([n_,x,z,3.6+float(np.hypot(b_[0]-x,b_[1]-z)),*b_])
    lab['open']=True;lab['wells']=[[q[1],q[2],round(q[3],2)] for q in lab['fires2'][1:]]
    lab['views']=[[-46,80.7,17,0,0,1.3],[-41.9,57.7,8,0,-60,1.2]]+[[*L.w(u,v),r_,dx,dy,q] for u,v,r_,dx,dy,q in((2230,2150,19,0,-420,1.6),(3340,1610,17,0,-330,1.5),(330,2090,15,0,-300,1.45),(1000,2560,19,150,-260,1.5),(300,2450,12,-60,-160,1.3),(1235,2050,11,0,-230,1.35),(3783,540,16,0,0,1.35),(3342,2330,20,0,0,1.45),(960,1130,16,0,0,1.3),(1035,205,17,0,0,1.45),(1760,640,13,-60,-150,1.35),(3640,440,12,0,-150,1.25),(1750,2170,12,0,-160,1.3),(2090,2560,14,0,60,1.3))]
    cr=[(700,560),(705,566),(1020,240),(3560,300),(3610,340),(3590,440),(3780,470),(3790,560),(2100,420+30),(1760,600),(2230,2200),(2060,2480),(3345,2380),(3330,2300),(3000,1250),(3700,1100),(900,1090),(420,1420),(560,1990),(890,2130),(1200,2060),(2150,700),(1900,300),(2900,560)];lab['crows']=[[x,round(L.y(x,z),2),z] for x,z in(L.w(*q) for q in cr)]
    json.dump({'grid':{'x':GX,'z':GZ,'s':2},'zones':zones,'hard':[],'cols':[q for q in D0['cols'] if cc(q[0],q[1])],'lights':lights,'fx':[q for q in D0['fx'] if cc(q[0],q[2])]+fx,'shelf':{},'deep':4,'lab':lab},open(OUT+'/land.json','w'),separators=(',',':'))
    print('foes',len(herd),'urns',len(U),'stones',len(st),'lines',len(lin),'lights',len(lights),'fires',len(fires),'grass m2',int((k==5).sum()/4),'kinds',{int(q):int((k==q).sum()/4) for q in np.unique(k)})
    i=np.clip(L.C*1.2,0,255).astype(np.uint8);col={0:(90,90,90),1:(255,255,255),2:(255,80,0),3:(40,110,180),4:(160,160,160),5:(0,0,255),8:(160,120,60),9:(0,140,255)}
    for q in col:i[K_==q]=(i[K_==q]*.65+np.array(col[q])*.35).astype(np.uint8)
    for u,v,a in keep:cv2.circle(i,(int(u),int(v)),9,(0,255,255),2)
    for q in U[::3]:u,v=F.px(q[0],q[1],0);cv2.circle(i,(int(u/2),int(v/2)),2,(0,200,0),-1)
    for q in st:u,v=F.px(q[0],q[1],L.y(q[0],q[1]));cv2.circle(i,(int(u/2),int(v/2)),3,(255,0,255),-1)
    for h_ in herd:u,v=F.px(h_[1],h_[2],L.y(h_[1],h_[2]));cv2.circle(i,(int(u/2),int(v/2)),13,(0,0,255) if h_[0]==0 else (0,255,0),3)
    for P in lin:
        q=[F.px(a_[0],a_[1],0) for a_ in P['p']];cv2.polylines(i,[np.array([(int(u/2),int(v/2)) for u,v in q])],False,(255,255,0),4)
    cv2.imwrite('/home/claude/work/shots/live.jpg',cv2.resize(i,(2048,1366),interpolation=cv2.INTER_AREA),[1,88])
if __name__=='__main__':live()
