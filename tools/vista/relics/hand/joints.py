# Where the joints are: read off the picture the hand was made from (arms.json: picture, in its pixels), the depth from the middle of the flesh there. python joints.py arms.json key hand_low.npz fore.npz [picture.png]
import sys,json,numpy as np
def joints(A,P,fore):
 q=A['hand']['picture'];x0,y0,x1,y1=q['box'];s=A['hand']['scale'];lo,hi=P.min(0),P.max(0);sx=(hi[0]-lo[0])/(x1-x0);sy=s/(y1-y0);at=lambda p:(lo[0]+(p[0]-x0)*sx,A['tip']-(p[1]-y0)*sy)
 def deep(x,y,r):
  d=np.hypot(P[:,0]-x,P[:,1]-y);r=max(r,np.sort(d)[min(9,len(d)-1)]);z=P[d<=r,2];return (np.percentile(z,3)+np.percentile(z,97))/2     # a light hand has few points: then the ten nearest
 J={'wrist':None};x,y=at(q['wrist']);J['wrist']=[[x,y,deep(x,y,.12)]]
 for n in('thumb','index','middle','ring','little'):
  L=[]
  for i,p in enumerate(q[n]):x,y=at(p);L.append([x,y,deep(x,y,.10 if i<3 else .16)])
  L=np.array(L);t=L[3]-L[2];L[3,2]=np.nan_to_num(L[3,2],nan=L[2,2]);J[n]=L
 return {k:np.array(v) for k,v in J.items()}
if __name__=='__main__':
 A=json.load(open(sys.argv[1]))[sys.argv[2]];P=np.load(sys.argv[3])['P'];f=np.load(sys.argv[4]);P=P+[f['off'][0],0,f['off'][1]];J=joints(A,P,f)
 for k,v in J.items():print(k,v.round(2).tolist())
 if len(sys.argv)>5:
  from PIL import Image,ImageDraw
  im=Image.new('RGB',(1500,1000),'#222');d=ImageDraw.Draw(im);K=300;y1=A['tip']+.1
  for ax,ox in((0,450),(2,1150)):
   for p in P:d.point((ox+p[ax]*K,(y1-p[1])*K),fill='#888')
   for v,c in zip(J.values(),('white','#f55','#fa5','#ff5','#5f5','#5af')):
    w=[(ox+q[ax]*K,(y1-q[1])*K) for q in v];d.line(w,fill=c,width=3)
    for a in w:d.ellipse((a[0]-6,a[1]-6,a[0]+6,a[1]+6),outline=c,width=2)
  im.save(sys.argv[5])
