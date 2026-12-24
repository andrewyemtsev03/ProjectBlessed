# The Red Vigil in the game: flat open ground, colossal knights to walk around, a cliff at the edge of the world
import cv2,numpy as np,os,json,reading,vigil as v
H=os.path.dirname(os.path.abspath(__file__));W=cv2.imread(H+'/places/vigil_walk.png');F=reading.Frame((v.X,v.Y),v.W/W.shape[1],W.shape[:2]);RED,GRN=reading.split(W)
K=cv2.resize(v.known(.3),(W.shape[1],W.shape[0]),interpolation=cv2.INTER_NEAREST);IN=(K==0).astype(np.uint8);ALL=cv2.fillPoly(IN.copy(),[np.round((v.CP-(v.X,v.Y))/F.S).astype(int)],1);G=np.zeros(W.shape[:2],np.float32)
for q in cv2.connectedComponentsWithStats(RED)[2][1:]: # a knight blocks only the ground he kneels on; one can walk behind him
    a,c,w,h,n=q
    if n>30000 and w<700 and IN[c+h//2,a+w//2]:GRN[c:c+h,a:a+w]=1;cv2.ellipse(GRN,(int(a+w*.52),int(c+h-w*.23)),(int(w*.42),int(w*.24)),0,0,360,0,-1)
def ground(HW,FR):
    n=HW.shape[0];z,x=np.mgrid[0:n,0:n]/2.;x=x-215;z=z-218;i=(F.look(ALL,*F.px(x,z,0))>0).astype(np.float32);m=cv2.GaussianBlur(cv2.erode(i,np.ones((3,3))),(0,0),1.5);HW=HW*(1-m)
    n=FR.shape[0];z,x=np.mgrid[0:n,0:n]/4.;x=x-215;z=z-218;p=F.px(x,z,0);ok=F.look(GRN,*p)>0;beyond=(p[1]>=F.mh-1)|((p[0]<1)&(p[1]>0));return HW,np.where((F.look(IN,*p)>0)|beyond,ok,FR).astype(np.uint8)
def clear(x,z,h=0):u,w=F.px(np.array(x,float),np.array(z,float),h);return bool(F.look(IN,u,w)>0)
def plan(A,B):F.plan(A,B,RED,IN,G)
def paint(S):
    p=cv2.imread(H+'/places/vigil.webp');S[v.Y:v.Y+v.H,v.X:v.X+v.W]=p
at=lambda x,y:[round(float(q),1) for q in F.world(x*2,y*2)] # from a point on the approved concept
KN=[at(165,325),at(310,770),at(820,872),at(1262,765)];MID=at(900,560)
ZONES=[['The Red Vigil','They knelt to pray for one night. No one ever told them it was over.',*MID,24]]+[[n,d,*k,9] for (n,d),k in zip([('The Knight of the North','His sword is still warm.'),('The Knight Who Wept','Rain has filled the helmet. It runs over.'),('The Last Oath','He is the only one with his eyes open.'),('The Gate Warden','He faces the town, not the enemy.')],KN)]
if __name__=='__main__':print(MID,KN,at(1160,330),at(620,480),at(870,390))
