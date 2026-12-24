import sys;sys.path.insert(0,'/home/claude/work/lab/two');from mend import *
poly=lambda *P:cv2.fillPoly(np.zeros((PH,PW),np.uint8),[np.array(P)],255)
QC=QM.replace('Fill only these patches, so that the ground, the things and the reflections around them simply run on and nobody can see that anything was missing. {t}','Fill only these patches; everything at their edges runs on naturally and nobody can see that anything was missing. In the patches: {t}').replace(', nothing new','')
J={
'shore':(0,440,poly((0,905),(140,905),(280,900),(640,945),(1000,945),(1160,935),(1330,910),(1400,900),(1580,960),(1600,1030),(0,1030)),'the black river with its long reflections, and more flat black boats like those below: they are moored side by side up to the grey ash shore, so that at three places a broad wooden way of boats, each at least 130 pixels wide, connects the ash shore with the boat town below: one at the left, one in the middle, one at the right. Between these ways open black water.'),
'bridge':(0,1100,poly((430,1705),(715,1705),(740,1850),(470,1835)),'a broad way of flat black boats moored side by side, 130 pixels wide, that leads from the wooden decks at the top down across the black water to the shore of red grass at the bottom, with one iron ship lantern; left and right of it black water with reflections.'),
'stump':(2560,150,poly((3590,560),(3700,625),(3700,740),(3570,740),(3500,650),(3520,580)),'the bark and roots of the gigantic stump, and a broad ramp of split logs, 90 pixels wide, that leads from the wooden floor at the lower left up onto the flat top of the stump.'),
'ramp':(1280,100,poly((2440,600),(2620,600),(2640,740),(2440,740)),'the straight cut stone wall runs on, and a broad timber ramp, 70 pixels wide, leads from the lower floor up over the wall onto the upper terrace.'),
}
if __name__=='__main__':
    if sys.argv[1]=='run':
        with ThreadPoolExecutor(9) as e:list(e.map(lambda k:mend(k[0],*J[k[0]][:4],v=k[1],q=QC),[(n,v) for n in(sys.argv[2:] or J) for v in('1','2','3')]))
        F=[]
        for n in(sys.argv[2:] or J):
            x,y,K,_=J[n];ys,xs=np.where(K[y:y+1024,x:x+1536]);a,b,c,d=max(0,ys.min()-130),min(1024,ys.max()+130),max(0,xs.min()-250),min(1536,xs.max()+250);F.append(np.hstack([cv2.resize(cv2.imread(f'{D}/mend_{n}_{v}/painted.png')[a:b,c:d],(900,int(900*(b-a)/(d-c))),interpolation=3) for v in('1','2','3')]))
        cv2.imwrite('/home/claude/work/shots/a.jpg',np.clip(np.vstack(F)*1.3,0,255).astype(np.uint8),[1,86])
    else:
        for a in sys.argv[2:]:n,v=a.split(':');take(n,*J[n][:3],v)
