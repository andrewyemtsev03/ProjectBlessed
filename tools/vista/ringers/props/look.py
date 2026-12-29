# A quick look at a raw prop without the game: python props/look.py <raw name> out.jpg [zoom y0 y1]: front, three quarters, side, back, from above as the camera stands
import sys,os;sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'))
from lib import *
from embreex import rtcore_scene as rs
from embreex.mesh_construction import TriangleMesh
from PIL import Image
z=np.load(os.environ['R']+f'/raw/{sys.argv[1]}.npz');y0,y1=(float(sys.argv[3]),float(sys.argv[4])) if len(sys.argv)>4 else(-1.85,.35);who=sys.argv[5] if len(sys.argv)>5 else '';K=sorted({k.rsplit('|',1)[0] for k in z.files if k.startswith(who)});P=[];F=[];N=[];C=[];o=0;B=dict(skin=(.42,.32,.25),cloth=(.5,.48,.44),rope=(.45,.35,.22),iron=(.2,.2,.2))
for k in K:p=z[k+'|P'];P.append(p);F.append(z[k+'|F']+o);o+=len(p);N.append(z[k+'|N']);C.append(z[k+'|C']*np.array(B.get(k.split('|')[1],(.4,.3,.2))))
P,F,N,C=map(np.concatenate,(P,F,N,C));sc=rs.EmbreeScene();TriangleMesh(sc,P.astype(np.float32),F.astype(np.int32));H=1000;h=y1-y0;W=int(H*(.95/2.2 if h>1.5 else .9));I=[]
for yaw,pitch in((0,.0),(.8,.1),(1.57,0),(3.14,0),(.35,.72)):
    r=np.array([math.cos(yaw),0,-math.sin(yaw)]);f=-np.array([math.sin(yaw)*math.cos(pitch),math.sin(pitch),math.cos(yaw)*math.cos(pitch)]);u=np.cross(r,f);x,y=np.meshgrid((np.arange(W)-W/2)/H*h,(H/2-np.arange(H))/H*h);O=(np.array([0,(y0+y1)/2,0])+x.reshape(-1,1)*r+y.reshape(-1,1)*u-f*4).astype(np.float32);D=np.tile(f,(len(O),1)).astype(np.float32);q=sc.run(O,D,output=1);i=q['primID'];ok=i>=0;t=F[i[ok]];b=np.c_[1-q['u'][ok]-q['v'][ok],q['u'][ok],q['v'][ok]];n=nrmz((N[t]*b[...,None]).sum(1));n=n*np.sign(-(n@f))[:,None];c=(C[t]*b[...,None]).sum(1);X=O[ok]+D[ok]*q['tfar'][ok][:,None]+n.astype(np.float32)*.003;L=nrmz(r*-.7+u*.55-f*.6);s=sc.run(X.astype(np.float32),np.tile(L,(len(X),1)).astype(np.float32))<0;im=np.full((H*W,3),.02);im[ok]=c*(np.clip(n@L,0,1)*s*2.6*np.array([1,.85,.62])[:,None]+.22*(n@u*.4+.6)*np.array([.6,.75,1])[:,None]).T;I.append(np.clip(im,0,1).reshape(H,W,3)**(1/2.2))
Image.fromarray((np.concatenate(I,1)*255).astype(np.uint8)).save(sys.argv[2],quality=92)
