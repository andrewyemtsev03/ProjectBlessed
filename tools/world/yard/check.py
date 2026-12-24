# check.py [out.png]: the outlines of everything one cannot walk on, drawn over the finished painting. Blue: tops, red: the whole thing.
# Look at it after every new painting: where a line and the paint part, trace the paint into yard.py, build(True)
import sys;sys.path.insert(0,__file__.rsplit('/',1)[0]);from yard import *
y=build(True);O,T,P=render(y);ob=((y.w.ravel()[O]==0)&(y.m.ravel()[O]!=0));q=cv2.convertScaleAbs(cv2.imread(os.path.dirname(os.path.abspath(__file__))+'/picture/full.webp'),alpha=1.35,beta=12)
for m,c in((ob,(80,80,255)),(ob&(T==0),(255,255,0))):cv2.drawContours(q,cv2.findContours(np.uint8(m)*255,cv2.RETR_LIST,cv2.CHAIN_APPROX_NONE)[0],-1,c,3)
cv2.imwrite(sys.argv[1] if len(sys.argv)>1 else OUT+'check.png',q)
