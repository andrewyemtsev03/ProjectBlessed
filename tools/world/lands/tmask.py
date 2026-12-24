# the town's own silhouette: every pixel whose foot stands inside the walls (plus a little), from the height map
import sys;sys.path.insert(0,'/home/claude/work/lab/two');from w2 import *
KX=1024/15.5*np.sqrt(.5);KY=KX*np.sin(.76);KH=1024/15.5*np.cos(.76);OXN,OYN=-11008,-8000
def wxz(X,Y,h):a=(X+OXN+.5-1792)/KX+17.6;b=(Y+OYN+.5-512-2.3*KH+KH*h)/KY+3.8;return (a+b)/2,(b-a)/2
def heights(x0,y0,x1,y1,s=2): # new sheet rectangle -> heights, from the old world
    A=np.load('/home/claude/work/open/hgt.npy',mmap_mode='r');h=np.array(A[y0-DY:y1-DY:s,x0-DX:x1-DX:s]).astype(np.float32)/1000-4
    pl=cv2.imread('/home/claude/project-blessed/game/art/plan.png') if os.path.exists('/home/claude/project-blessed/game/art/plan.png') else cv2.imread('/home/claude/work/open/plan_town.png');v=(pl[...,1].astype(np.float32)+pl[...,2].astype(np.float32)*256)/64-4
    tx,ty=7424+DX,4864+DY;Y=np.arange(y0,y1,s);X=np.arange(x0,x1,s);iy=(Y>=ty+40)&(Y<ty+2944-40);ix=(X>=tx+40)&(X<tx+4608-40);h[np.ix_(iy,ix)]=v[np.ix_(Y[iy]-ty,X[ix]-tx)];return h
R0=(7800,4400,17300,11400)
def mask(m=4.,s=2):
    x0,y0,x1,y1=R0;h=heights(x0,y0,x1,y1,s);X,Y=np.meshgrid(np.arange(x0,x1,s),np.arange(y0,y1,s));x,z=wxz(X,Y,h);M=((x>-45.5-m)&(x<45.5+m)&(z>-60-m)&(z<38+m)).astype(np.uint8);M=cv2.medianBlur(M,9)
    n,l,st,_=cv2.connectedComponentsWithStats(M);M=(l==1+st[1:,4].argmax()).astype(np.uint8);n,l,st,_=cv2.connectedComponentsWithStats(1-M);big=[i for i in range(1,n) if st[i,4]>60000//s//s];return 1-np.isin(l,big).astype(np.uint8)
if __name__=='__main__':
    M=mask();np.save(D+'/tmask.npy',M);x0,y0,x1,y1=R0;S=np.load('/home/claude/work/open/final.npy',mmap_mode='r');c=np.array(S[y0-DY:y1-DY:2,x0-DX:x1-DX:2]);c=np.clip(c*1.5,0,255).astype(np.uint8);c[M==0]=c[M==0]//4+np.array([60,0,60],np.uint8);cv2.imwrite('/home/claude/work/shots/a.jpg',cv2.resize(c,None,fx=.55,fy=.55,interpolation=3),[1,85])
