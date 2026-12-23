# the painter lets the finished cathedral drift a little: wipe what is left of it outside its true outline
import sys,cv2,numpy as np;sys.path.insert(0,'.')
import land as L,vigil as r
n=sys.argv[1];f=f'{L.W}/{n}/one.png';i=cv2.imread(f);t=1536/r.W;M=np.zeros(i.shape[:2],np.uint8);cv2.fillPoly(M,[np.round((r.CP-(r.X,r.Y))*t).astype(int)],1);d=cv2.distanceTransform(1-M,cv2.DIST_L2,5);z=((d>0)&(d<48)).astype(np.uint8)
lum=i.max(2).astype(int);sat=lum-i.min(2);g=np.median(i[600:760,480:640].reshape(-1,3),0);diff=np.abs(i.astype(int)-g).max(2);z&=(cv2.dilate((diff>26).astype(np.uint8),np.ones((9,9)))>0).astype(np.uint8)
o=i.copy();o[z>0]=g;o=np.where(cv2.dilate(z,np.ones((5,5)))[...,None]>0,cv2.GaussianBlur(o,(0,0),1.5),o);cv2.imwrite(f,o);cv2.imwrite('/home/claude/work/shots/a.png',o[:620,:1000])
