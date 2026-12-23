# What each lab land is, in numbers. Points are read off its 1536x1024 design
import cv2,numpy as np
at=lambda F:(lambda u,v,h=0:[round(float(q),2) for q in F.world(u*2,v*2,h)])
def shroud():
    W='''82,492 150,503 212,492 268,474 | 238,502 292,510 338,488 | 348,512 398,498 | 372,522 412,532 455,520 | 118,532 160,547 206,541 | 208,520 250,533 296,523 344,553 396,575 | 52,602 116,558 | 160,583 214,582 270,560 | 143,600 186,612 226,606 | 238,620 292,597 342,608 396,588 | 55,625 112,648 186,658 | 334,628 396,633 450,608 508,590 578,600 | 428,558 480,568 | 168,682 226,678 270,652 | 236,612 266,656 | 294,654 352,682 402,698 458,698 | 460,656 516,678 578,650 | 100,722 160,700 | 228,708 302,733 380,718 | 394,712 452,762 518,764'''
    dy='''1262,738 1336,742 1400,724 1442,712 | 1175,812 1242,815 1334,803 | 1038,862 1112,856 1178,846 | 1338,812 1422,794 1488,772 | 1188,916 1252,890 1334,872 | 1226,944 1292,940 1358,934 1442,902 | 1462,872 1524,838'''
    old='''108,98 146,84 208,64 | 256,108 322,70 | 36,184 74,190 132,186 198,160 272,138 | 118,232 200,238 272,182'''
    lone='''855,228 968,256 | 876,350 1052,322 | 890,436 1040,390'''
    big='''800,596 965,552 1112,508 | 742,694 890,742 1030,752 | 1062,664 1168,664 1270,640'''
    bare='''65,846 142,790 | 142,790 218,778 | 196,896 312,812 432,850'''
    # long green in front of the gate; loose lines that lead on from it
    lone+=' | 700,560 775,592 846,628 | 1130,600 1080,566 | 640,790 700,768 772,775 | 905,790 985,812 | 560,505 604,540'
    P=lambda s:[[tuple(map(float,q.split(','))) for q in l.split()] for l in s.split('|')]
    def lab(F):
        a=at(F);L=[]
        for s,o in((W,dict(h=3.0,kinds=['linen0','linen1','linen2','linen3','linen4','linen5','linen6','linen0','linen3'],gap=.04,len=2.42)),(dy,dict(h=3.1,kinds=['dyed0','dyed1','dyed2','dyed3','dyed1'],gap=.03,len=2.6)),(old,dict(h=3.3,kinds=['dyed4','dyed5','dyed6','dyed7'],gap=.05,len=2.8)),(lone,dict(h=2.95,kinds=['linen1','linen5','linen0','linen3'],gap=.42,len=2.4)),(big,dict(h=7.4,kinds=['great'],big=True,sag=.05,gap=0)),(bare,dict(h=2.7,kinds=['linen4'],gap=.8,sag=.13,len=2.0))):
            for l in P(s):L.append({'p':[a(*q) for q in l],**o})
        f=lambda q:[[*a(u,v),r] for u,v,r in q]
        return {'linen':L,'foes':[[-4.6,-21.2,.5],[17.6,-22.6,-.9],[-24.5,1.2,1.4],[-46,80.7,1.6],[-52.5,74.5,1.4],[-44.6,56.6,1.1]]+f([(252,562,.4),(418,650,1.2),(140,622,-.8),(330,700,2.),(940,646,.5),(1262,778,1.),(1392,842,-1.),(150,330,.6)]),'hounds':[[-2,-5.6,-.7],[-34,73.5,1.6]]+f([(690,896,.3),(800,872,1.4),(1090,890,.8),(150,206,1.),(230,150,-.5),(520,620,.7)]),
         'views':[[-46,80.7,17,0,0,1.3],[-41.9,57.7,8,0,-60,1.2],[*a(960,660),16,0,-120,1.4],[*a(150,330),12,0,0,1.25],[*a(740,890),14,0,0,1.15]]}
    def fix(ink,RED,GRN,F):cv2.ellipse(GRN,(304,656),(262,168),0,0,360,1,-1);cv2.ellipse(RED,(304,656),(262,168),0,0,360,0,-1);GRN[1590:1712,1120:1840]=1;RED[1590:1712,1120:1840]=0
    def kinds(ink):
        k=np.zeros(ink.shape[:2],np.uint8);cv2.ellipse(k,(304,656),(230,146),0,0,360,4,-1);cv2.fillPoly(k,[np.array([(1044,1690),(1950,1690),(1990,1770),(1690,1900),(1230,1890),(976,1812)])],3);return k
    def zones(F):
        a=at(F);return [[n,d,*a(u,v),r] for n,d,u,v,r in(('The Shroud Fields','Everyone the kingdom buries is dressed here first.',900,440,16),('The Long Rows','Count your steps. The sheets move, the poles do not.',300,600,17),('The Giants\u2019 Linen','Woven for something that would not fit a grave.',960,650,15),('Mourning Black','The red is not dye.',1330,830,15),('The Folding Floor','Four hands to a sheet. You only ever see two.',740,890,13),('The Unclaimed','What nobody came for is burned here.',150,330,10),('Rotten Row','These were hung out and forgotten. So were the washers.',150,150,11))]
    return dict(lab=lab,fix=fix,kinds=kinds,zones=zones)
def salt():
    def fix(ink,RED,GRN,F):
        b,g,r=[ink[...,i].astype(int) for i in range(3)];lum=(b+g+r)/3;c=((GRN==0)&(RED==0)&(lum>56)).astype(np.uint8);c=cv2.morphologyEx(c,cv2.MORPH_OPEN,np.ones((5,5)));sea=cv2.fillPoly(np.zeros_like(c),[np.array([(0,1340),(200,1400),(470,1640),(400,1900),(1100,2010),(1300,1930),(2100,2048),(0,2048)])],1);c[sea>0]=0;n,l,s,_=cv2.connectedComponentsWithStats(c)
        for i in range(1,n):
            if s[i][4]>1500:GRN[l==i]=1
        pan=((r>g*1.55)&(r>85)).astype(np.uint8);n,l,s,_=cv2.connectedComponentsWithStats(cv2.morphologyEx(pan,cv2.MORPH_OPEN,np.ones((5,5))))
        for i in range(1,n):
            if s[i][4]>2500:q=cv2.dilate((l==i).astype(np.uint8),np.ones((7,7)))>0;GRN[q]=1;RED[q]=0
    def kinds(ink):
        b,g,r=[cv2.GaussianBlur(ink,(0,0),3)[...,i].astype(int) for i in range(3)];lum=(b+g+r)/3;k=np.zeros(ink.shape[:2],np.uint8);k[(b>=r-4)&(lum>48)&(lum<170)]=2;k[(r>g*1.5)&(r>80)]=2;k[(lum>=170)]=1;return cv2.medianBlur(k,9)
    ramps=[[(648,778,0,1.5),(735,702,1.95,1.5),(832,625,3.75,1.6),(905,592,3.75,1.7),(950,592,3.75,1.7),(1040,652,3.75,1.6),(1118,694,1.9,1.5),(1194,744,0,1.6)]]
    def lab(F):
        a=at(F);f=lambda q:[[*a(u,v),r] for u,v,r in q]
        return {'foes':[[-4.6,-21.2,.5],[17.6,-22.6,-.9],[-24.5,1.2,1.4],[-46,80.7,1.6],[-52.5,74.5,1.4],[-44.6,56.6,1.1]]+f([(560,690,1.),(610,770,.3),(1230,600,-1.),(1330,640,-.4),(720,880,.6),(250,745,1.1),(1040,420,.2)])+[[*a(900,592,3.75),.5]],'hounds':[[-2,-5.6,-.7],[-34,73.5,1.6]]+f([(1190,860,.3),(1270,880,1.4),(1230,930,-.7),(1360,840,2.),(120,300,1.),(170,360,-.5),(330,560,.4)]),
         'views':[[-46,80.7,17,0,0,1.3],[-41.9,57.7,8,0,-60,1.2],[*a(900,660),24,0,-60,1.35],[*a(1240,860),22,0,0,1.3],[*a(120,300),22,0,0,1.3]]}
    def zones(F):
        a=at(F);return [[n,d,*a(u,v),r] for n,d,u,v,r in(('The Salt Pans','It keeps the bodies. It keeps the town.',1010,350,12),('The Salt Hill','One winter\u2019s worth. The bells say it will be a long one.',900,720,16),('The White Floor','It will carry you. It will also tell them where you are.',1240,860,20),('The Boiling Sheds','The pans never go cold. Nobody feeds the fire.',1180,430,11),('The Drowned Pans','The tide broke the dykes and stayed.',120,300,20),('Red Water','It came up like this one morning.',420,480,8),('The Last Dyke','After this there is only mud, and then not even that.',760,900,12))]
    return dict(lab=lab,fix=fix,kinds=kinds,zones=zones,ramps=ramps)
def beds(ink): # where the tall grass stands
    b,g,r=[ink[...,i].astype(int) for i in range(3)];m=((r>112)&(g<60)&(b<70)&(r>g*2.4)).astype(np.float32);d=((r<70)&(g<30)).astype(np.float32);k=((cv2.GaussianBlur(m,(0,0),9)>.16)&(cv2.GaussianBlur(d,(0,0),9)>.13)).astype(np.uint8);t=((cv2.GaussianBlur(d,(0,0),11)>.24)&(cv2.GaussianBlur(((r>60)&(g<60)&(r>g*2)).astype(np.float32),(0,0),11)>.38)).astype(np.uint8);t[1120:]=0;t[:,1040:]=0;k|=t;k=cv2.morphologyEx(k,cv2.MORPH_CLOSE,np.ones((15,15),np.uint8));k=cv2.morphologyEx(k,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(25,17)));n,l,s,_=cv2.connectedComponentsWithStats(k)
    for i in range(1,n):
        if s[i][4]<5200:k[l==i]=0
    return k
def vigil():
    FEET=[(168,290,112,46),(850,892,182,54),(985,892,70,48),(1240,706,66,30),(1330,738,68,32),(1428,742,86,42)];BOX=[(50,40,255,335),(685,665,1062,950),(1180,500,1420,765)]
    def fix(ink,RED,GRN,F):
        for a,b,c,d in BOX:GRN[b*2:d*2,a*2:c*2]|=(RED[b*2:d*2,a*2:c*2]>0).astype(np.uint8)
        for x,y,a,b in FEET:cv2.ellipse(GRN,(x*2,y*2),(a*2,b*2),0,0,360,0,-1)
        for x0,y0,x1,y1 in((440,595,505,625),(750,630,812,658)):GRN[y0*2:y1*2,x0*2:x1*2]=1;RED[y0*2:y1*2,x0*2:x1*2]=0
    def kinds(ink):k=np.full(ink.shape[:2],6,np.uint8);k[beds(ink)>0]=5;return k
    def lab(F):
        a=at(F);f=lambda q:[[*a(u,v),r] for u,v,r in q]
        return {'grass':{'x0':-90,'x1':80,'z0':34,'z1':164,'kinds':[f'grass{i}' for i in range(12)],'h':1.95,'step':1.02},'foes':[[-4.6,-21.2,.5],[17.6,-22.6,-.9],[-24.5,1.2,1.4],[-46,80.7,1.6],[-52.5,74.5,1.4],[-44.6,56.6,1.1]]+f([(700,540,1.),(640,600,.3),(1000,880,-.6),(940,700,-.8),(1130,780,.6),(300,335,1.1),(470,840,.2)]),'hounds':[[-2,-5.6,-.7],[-34,73.5,1.6]]+f([(960,610,.3),(1090,640,1.4),(560,690,-.7),(260,520,2.),(330,560,1.),(1230,440,-.5),(620,930,.4),(1330,850,.9)]),
         'views':[[-46,80.7,17,0,0,1.3],[-41.9,57.7,8,0,-60,1.2],[*a(860,560),22,0,0,1.18],[*a(180,330),13,0,-420,1.6],[*a(850,950),13,0,-330,1.5],[*a(1290,770),13,0,-300,1.5],[*a(300,800),14,0,-160,1.35]]}
    def zones(F):
        a=at(F);return [[n,d,*a(u,v),r] for n,d,u,v,r in(('The Red Vigil','Four of them knelt. The town has been selling them by the pound.',900,450,16),('The One They Leave Alone','No saw has touched him. Ask why, and people look at their shoes.',190,350,11),('The Fallen One','They took his left side first. It had the better iron.',400,840,12),('The Nailworks','Every coffin in the kingdom is held shut by this man.',900,955,13),('The Last Boots','Next winter, those too.',1290,790,12),('Red Deep','Stand still. Now watch which way the grass moves.',1000,600,11))]
    return dict(lab=lab,fix=fix,kinds=kinds,zones=zones)
def quarry():
    S=(0.,-4.7,-9.9,-15.5) # the square, and three steps down
    C=[[(-20,330),(280,330),(330,350),(420,430),(530,492),(660,496),(748,480)],[(-20,545),(150,545),(300,562),(425,576)],[(-20,690),(120,700),(222,712)],[(-20,880),(90,872),(150,835),(222,750)]]
    T1=[(425,612),(425,576),(455,553),(520,530),(585,530),(705,510),(748,497),(790,512),(900,508),(1125,500),(1210,497),(1395,490),(1540,548),(1540,552),(1515,552),(1437,606),(500,604)]
    T2=[(222,752),(222,710),(250,675),(335,632),(425,607),(500,637),(1440,640),(1515,592),(1540,585),(1540,692),(1480,704),(1415,750),(300,747)]
    L3=[(222,748),(300,782),(1415,790),(1478,752),(1540,736),(1540,1040),(-20,1040),(-20,880),(90,872),(150,835)]
    st={}
    def levels(F,RED,GRN):
        mh,mw=GRN.shape;yy,xx=np.mgrid[0:mh,0:mw];ln=[]
        for c in C:
            m=np.ones((mh,mw),np.uint8);cv2.polylines(m,[np.array(c)*2],False,0,1);ln.append(cv2.distanceTransform(m,cv2.DIST_L2,5))
        L=np.zeros((mh,mw),np.float32);P=lambda q:cv2.fillPoly(np.zeros((mh,mw),np.uint8),[np.array(q)*2],1)>0
        for i in range(3):r=P(C[i]+C[i+1][::-1]);t=ln[i]/(ln[i]+ln[i+1]+1e-6);L[r]=(S[i]+(S[i+1]-S[i])*t)[r]
        L[P(L3)]=S[3];L[P(T2)]=S[2];L[P(T1)]=S[1];face=cv2.erode(RED,np.ones((3,3)));shed=P([(60,330),(420,330),(420,540),(60,540)])|P([(1190,805),(1490,805),(1490,975),(1190,975)]);L[(face>0)&~shed]=-99.;st['L']=L;return L
    lev=lambda u,v:float(max(-15.5,np.max(st['L'][int(v*2)-1:int(v*2)+2,int(u*2)-1:int(u*2)+2])))
    def fix(ink,RED,GRN,F):
        m=cv2.fillPoly(np.zeros_like(GRN),[np.array(T1)*2],1);m=cv2.fillPoly(m,[np.array([(610,10),(860,10),(842,75),(610,60)])*2],1);GRN[(m>0)&(RED==0)]=1
    def kinds(ink):k=np.zeros(ink.shape[:2],np.uint8);cv2.fillPoly(k,[np.array([(75,415),(300,480),(360,500),(300,525),(80,440)])*2],1);return k
    ramps=[[(1190,456,0,1.55),(1142,542,-4.7,1.55)],[(968,596,-4.7,1.75),(908,696,-9.9,1.75)],[(400,736,-9.9,1.65),(336,830,-15.5,1.65)],[(1198,740,-9.9,1.7),(1142,846,-15.5,1.7)]]
    def stones(F):
        import json;from random import Random
        R=Random(5);a=lambda u,v:F.world(u*2,v*2,lev(u,v));out=[];Kn=st['K']
        rp=[(np.array(a(p[0],p[1])),np.array(a(q[0],q[1])),p[3]+.9) for p,q in ramps]
        def on(x,z):
            for p,q,w in rp:
                d=q-p;t=np.clip(((x-p[0])*d[0]+(z-p[1])*d[1])/(d@d),-.12,1.12);c_=p+d*t
                if np.hypot(x-c_[0],z-c_[1])<w:return True
            return False
        def add(x,z,r,s):
            if not on(x,z) and all((x-q[0])**2+(z-q[1])**2>.34 for q in out[-700:]):out.append([round(float(x),2),round(float(z),2),round(r,3),round(s,2)])
        LONG=[[(470,868),(560,905),(680,900),(780,868),(880,850),(980,868),(1060,905),(1130,915)],[(560,690),(660,672),(760,690),(840,722)],[(1010,712),(1090,680),(1190,672),(1290,690),(1350,716)],[(640,560),(740,574),(850,548),(960,560),(1050,574)],[(250,600),(200,650),(150,660)],[(690,452),(780,428),(870,440),(960,418),(1050,424)],[(1235,535),(1310,556),(1390,556),(1450,540)],[(560,460),(480,440),(420,405)]]
        for l in LONG:
            P=[np.array(a(*q)) for q in l];d=np.r_[0,np.cumsum([np.hypot(*(q-p)) for p,q in zip(P,P[1:])])];n=int(d[-1]/.82);X=np.interp(np.linspace(0,d[-1],n*4),d,[p[0] for p in P]);Z=np.interp(np.linspace(0,d[-1],n*4),d,[p[1] for p in P]);k=np.ones(17)/17;pad=lambda v:np.convolve(np.pad(v,8,'edge'),k,'valid');X,Z=pad(X)[::4],pad(Z)[::4]
            for i in range(len(X)-1):add(X[i],Z[i],float(np.arctan2(X[i+1]-X[i],Z[i+1]-Z[i])),R.uniform(.96,1.06))
        for u,v in json.load(open('/home/claude/work/lab/land/quarry/stones.json')):
            iu,iv=int(u*2),int(v*2)
            if Kn[min(iv,2047),min(iu,3071)] or st['L'][min(iv,2047),min(iu,3071)]<-90 or u>1000:continue
            x,z=a(u,v);r=-.32+R.uniform(-.12,.12)+(.22 if v>820 else 0)
            for i in range(R.choice((2,3,3,4))):add(x+np.sin(r)*.8*i,z+np.cos(r)*.8*i,r+R.uniform(-.05,.05),R.uniform(.9,1.08))
        return out
    def lab(F):
        a=lambda u,v:[round(float(q),2) for q in F.world(u*2,v*2,lev(u,v))];f=lambda q:[[*a(u,v),r] for u,v,r in q]
        return {'stones':stones(F),'foes':[[-4.6,-21.2,.5],[17.6,-22.6,-.9],[-24.5,1.2,1.4],[-46,80.7,1.6],[-52.5,74.5,1.4],[-44.6,56.6,1.1]]+f([(900,440,1.),(1010,540,.3),(1240,566,-.6),(620,700,-.8),(1100,712,.6),(760,890,1.1),(1000,930,.2),(180,480,.7)]),'hounds':[[-2,-5.6,-.7],[-34,73.5,1.6]]+f([(760,560,.3),(820,575,1.4),(420,690,-.7),(1280,700,2.),(560,860,1.),(640,850,-.5),(190,620,.4),(160,770,.9)]),
         'views':[[-46,80.7,17,0,0,1.3],[-41.9,57.7,8,0,-60,1.2],[*a(1050,446),13,0,190,1.45],[*a(900,560),17,0,60,1.3],[*a(860,690),18,0,60,1.3],[*a(760,880),18,0,-60,1.3],[*a(1330,900),12,0,-120,1.35]]}
    def zones(F):
        a=lambda u,v:[round(float(q),2) for q in F.world(u*2,v*2,lev(u,v))];return [[n,d,*a(u,v),r] for n,d,u,v,r in(('The Headstone Quarry','There used to be a hill here. It is all in the churchyard now.',960,420,13),('The First Cut','Blank ones. They are waiting to hear who.',960,556,15),('The Second Cut','Push one. Go on. Nobody is looking.',820,690,16),('The Quarry Floor','Every stone that stands here has already been paid for.',700,880,18),('The Naming Shed','They only carve what the bells tell them.',230,500,10),('The Last Block','Too big for anyone they know of. They keep sawing.',1330,930,12))]
    def opn(FR):pass
    return dict(lab=lab,fix=fix,kinds=kinds,zones=zones,ramps=ramps,levels=levels,deep=17,store=st)
def border(): # salt on the left, vigil on the right, the strip between them drawn new: see join.py
    sa,vi=salt(),vigil();cut=lambda:cv2.resize(cv2.imread('/home/claude/work/lab/land/border/strip.png',0),(3072,2048),interpolation=cv2.INTER_NEAREST)>0
    def side():import join;return join.poly([join.RIGHT],3072/join.r.W)>0
    def fix(ink,RED,GRN,F):
        import reading;S=cut();R=side();W={n:cv2.imread(f'/home/claude/work/lab/land/{n}/walk.png') for n in('salt','vigil')};P={}
        for n,cfg in(('salt',sa),('vigil',vi)):r_,g_=reading.split(W[n]);cfg['fix'](cv2.resize(cv2.imread(f'/home/claude/work/lab/land/{n}/two.png'),(3072,2048),interpolation=cv2.INTER_AREA),r_,g_,F);P[n]=(r_,g_)
        r1,g1=RED.copy(),GRN.copy();sa['fix'](ink,r1,g1,F);x=np.arange(3072)[None]>1160;r1[np.broadcast_to(x,r1.shape)]=0;g1[np.broadcast_to(x,g1.shape)]=1 # all of the new strip right of the basins is open ground
        g=np.where(S&~x,g1,np.where(S,1,np.where(R,P['vigil'][1],P['salt'][1])));r_=np.where(S,np.where(x,P['vigil'][0],r1),np.where(R,P['vigil'][0],P['salt'][0]));g[(P['vigil'][1]==0)&x&S]=0;GRN[:]=g;RED[:]=r_
    def kinds(ink):
        k=sa['kinds'](ink);b,g,r=[cv2.GaussianBlur(ink,(0,0),2)[...,i].astype(int) for i in range(3)];red=((r>64)&(g<52)&(r>g*1.9)).astype(np.uint8);red[:,:1120]=0;red=cv2.morphologyEx(red,cv2.MORPH_CLOSE,np.ones((25,25),np.uint8));k[(np.arange(3072)[None]>1160)&(k==2)]=0;k[red>0]=6;bd=beds(ink);bd[:,:1120]=0;k[bd>0]=5
        e=(cv2.dilate((red==0).astype(np.uint8),np.ones((41,61)))>0)&(red>0);n=cv2.resize(np.random.default_rng(4).random((52,60),dtype=np.float32),(3072,2048),interpolation=cv2.INTER_CUBIC);e&=n>.56;e[:,1900:]=0;e[:860]=0;k[e]=5;return k # the last tufts stand where the red ends
    def lab(F):
        a=at(F);f=lambda q:[[*a(u,v),r] for u,v,r in q]
        return {'grass':{'x0':-90,'x1':80,'z0':34,'z1':164,'kinds':[f'grass{i}' for i in range(12)],'h':1.95,'step':1.02},'foes':[[-4.6,-21.2,.5],[17.6,-22.6,-.9],[-24.5,1.2,1.4],[-46,80.7,1.6],[-52.5,74.5,1.4],[-44.6,56.6,1.1]]+f([(560,600,1.),(600,730,.3),(660,690,-.9),(780,560,-.6),(250,745,1.1),(1000,880,-.6),(1130,780,.6)]),'hounds':[[-2,-5.6,-.7],[-34,73.5,1.6]]+f([(960,610,.3),(1090,640,1.4),(640,930,-.7),(330,560,.4),(690,960,.4),(1330,850,.9),(120,300,1.)]),
         'views':[[-46,80.7,17,0,0,1.3],[-41.9,57.7,8,0,-60,1.2],[*a(620,640),26,0,0,1.3],[*a(850,950),13,0,-330,1.5],[*a(1290,770),13,0,-300,1.5],[*a(120,300),22,0,0,1.3]]}
    def zones(F):
        a=at(F);return [[n,d,*a(u,v),r] for n,d,u,v,r in(('The Red Vigil','Four of them knelt. The town has been selling them by the pound.',900,450,16),('Where the Grass Gives Up','Salt on one side, blood on the other. Nothing wants the middle.',590,660,15),('The Nailworks','Every coffin in the kingdom is held shut by this man.',900,955,13),('The Last Boots','Next winter, those too.',1290,790,12),('Red Deep','Stand still. Now watch which way the grass moves.',1000,600,11),('The Salt Pans','It keeps the bodies. It keeps the town.',330,590,13),('The Drowned Pans','The tide broke the dykes and stayed.',120,300,20))]
    return dict(lab=lab,fix=fix,kinds=kinds,zones=zones)
def wood():
    st={}
    def fix(ink,RED,GRN,F):cv2.fillPoly(GRN,[np.array([(632,640),(850,558),(928,586),(715,672)])*2],0) # nobody walks in the sawpit
    def needles(ink):
        b,g,r=[cv2.GaussianBlur(ink,(0,0),2)[...,i].astype(int) for i in range(3)];m=((r<92)&(r>34)&(r>b*1.7)&(g<48)).astype(np.uint8);m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((13,13),np.uint8));m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((21,21),np.uint8));return m
    def kinds(ink):
        k=np.zeros(ink.shape[:2],np.uint8);m=needles(ink);k[m>0]=7;st['m']=m
        for q in([(296,846),(322,858),(420,762),(392,750)],[(876,898),(904,908),(972,830),(944,822)]):cv2.fillPoly(k,[np.array(q)*2],3)
        return k
    ramps=[[(310,851,0,1.7),(345,812,1.9,1.7),(378,781,3.0,1.7),(402,764,3.2,1.7),(430,742,0,1.7)],[(889,903,0,1.6),(914,872,1.6,1.6),(938,843,2.7,1.6),(956,830,2.8,1.6),(980,812,0,1.6)]]
    def trees(F): # every stand was planted by other hands: its rows run its own way
        from random import Random
        R=Random(8);ink=cv2.resize(cv2.imread('/home/claude/work/lab/land/wood/two.png'),(3072,2048),interpolation=cv2.INTER_AREA);m=needles(ink)*(st['K']==0);n,l,s,_=cv2.connectedComponentsWithStats(m);far=cv2.distanceTransform(m,cv2.DIST_L2,5);out=[]
        for i in range(1,n):
            if s[i][4]<4000:continue
            ys,xs=np.where(l[::6,::6]==i);P=[F.world(x*6,y*6,0) for x,y in zip(xs,ys)];P=np.array(P);c=P.mean(0);an=R.choice((-.95,-.6,-.2,.25,.6,.95,1.3))+R.uniform(-.1,.1);d=np.array([np.sin(an),np.cos(an)]);e=np.array([d[1],-d[0]]);q=(P-c)@np.stack([d,e],1);a0,b0=q.min(0);a1,b1=q.max(0);b=b0
            while b<b1:
                a=a0+R.uniform(0,2)
                while a<a1:
                    p=c+d*(a+R.uniform(-.25,.25))+e*(b+R.uniform(-.22,.22));u,v=F.px(p[0],p[1],0);iu,iv=int(round(u)),int(round(v))
                    if 8<iu<3064 and 8<iv<2040 and l[iv,iu]==i and far[iv,iu]>17 and R.random()>.09:out.append([round(float(p[0]),2),round(float(p[1]),2),round(R.uniform(.82,1.1),2),R.choice((0,1,2,2,3,3,4,5,5)),round(an,3)])
                    a+=3.5
                b+=R.uniform(4.6,5.6)
        print('trees',len(out));return out
    def lab(F):
        a=at(F);f=lambda q:[[*a(u,v),r] for u,v,r in q]
        return {'start':[-3.5,0,45.5],'trees':trees(F),'foes':[[-4.6,-21.2,.5],[17.6,-22.6,-.9],[-24.5,1.2,1.4],[-46,80.7,1.6],[-52.5,74.5,1.4],[-44.6,56.6,1.1]]+f([(600,540,1.),(830,590,.3),(930,640,-.6),(560,720,-.8),(1180,470,.6),(230,560,1.1),(130,250,.4),(1080,700,.2)]),'hounds':[[-2,-5.6,-.7],[-34,73.5,1.6]]+f([(1030,560,.3),(420,640,1.4),(300,600,-.7),(700,760,2.),(620,920,1.),(1200,640,-.5),(60,160,.4)]),
         'views':[[-46,80.7,17,0,0,1.3],[-41.9,57.7,8,0,-60,1.2],[*a(760,600),24,0,-40,1.3],[*a(330,800),14,0,-60,1.35],[*a(1160,470),13,0,-60,1.25],[*a(120,190),16,0,0,1.3],[*a(930,860),12,0,-60,1.3]]}
    def zones(F):
        a=at(F);return [[n,d,*a(u,v),r] for n,d,u,v,r in(('The Coffin Wood','Planted the year the bells began. They knew how many they would need.',1010,350,14),('The Sawpit','One man stands above, one below. The one below never sees the sky.',760,590,18),('The Coffin Yard','Three sizes. The small ones go first.',1150,460,12),('The Old Father','It took them eleven winters to bring him down.',360,800,14),('The Old Cut','They still count the rings. They stop at the same one.',120,190,15),('The Long Rows','Two blows will do. Mind which way it leans.',480,600,12),('The Far Rows','Nobody has marked these yet.',1300,760,16))]
    def opn(FR): # no gap is left that is too narrow to run through
        k=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(7,7));z,x=np.mgrid[0:FR.shape[0],0:FR.shape[1]]/4.;x=x-215;z=z-218;m=(z>41)&(z<170)&(x>-95)&(x<110)&~((x<-20)&(z<100)&(z-x>95)&(x>-70)&(z>45)&(z+x<65)&(z+x>-20));q=cv2.morphologyEx(FR,cv2.MORPH_OPEN,k);FR[m]=np.where(FR[m]>0,q[m],0)
    return dict(lab=lab,fix=fix,kinds=kinds,zones=zones,ramps=ramps,store=st,open=opn)
if __name__=='__main__':
    import sys,build;n=sys.argv[1];build.build(n,globals()[n](),sys.argv[2] if len(sys.argv)>2 else None)
