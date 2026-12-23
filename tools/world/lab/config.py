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
if __name__=='__main__':
    import sys,build;n=sys.argv[1];build.build(n,globals()[n](),sys.argv[2] if len(sys.argv)>2 else None)
