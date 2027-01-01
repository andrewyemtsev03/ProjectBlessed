# The sculpt's fur is thousands of little spikes: no use to a game mesh, which would spend every triangle on them. So the body is combed flat here (mid_q: the skin in the middle of the fur; snout, tusks, eyes, ears, hooves and tail stay as they are), and where the longest tufts were is written down, root and tip, for blades that stand on it again (6_blades.py).
#   python 3_shell.py W    mid_p,mid_i -> mid_q.bin, tufts.npy (root, tip, colour at the tip: n x 3 x 3)
import sys,numpy as np;from scipy.sparse import coo_matrix,diags;from scipy.spatial import cKDTree
W=sys.argv[1]+'/';p=np.fromfile(W+'mid_p.bin','f4').reshape(-1,3).astype('f8');t=np.fromfile(W+'mid_i0.bin','u4').reshape(-1,3);n=len(p);x,y,z=p.T;a=abs(x);ss=lambda a:(lambda c:c*c*(3-2*c))(np.clip(a,0,1))
m=ss((y-np.where(z<-.4,.30,.27))/.08)# legs
m*=1-ss((z-.80)/.06);m*=1-((a>.075)&(z>.765)&(z<.89)&(y>.49))# snout, tusks
m*=np.clip((np.hypot(y-.720,z-.680)-.020)/.03,0,1)# eyes
ear=ss((z-.50)/.02)*ss((.64-z)/.02)*ss((a-.045)/.02)*ss((y-.79)/.03);tail=ss((-.875-z)/.02);short=np.clip(ear+tail,0,1)# a few strokes only: they are thin themselves
m*=1-((a<.055)&(z>.72)&(y>.455)&(y<.565))# the inside of the mouth
e=np.concatenate([t[:,[0,1]],t[:,[1,2]],t[:,[2,0]]]);A=coo_matrix((np.ones(2*len(e)),(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),shape=(n,n)).tocsr();A.data[:]=1;Q=diags(1/np.maximum(np.asarray(A.sum(1)).ravel(),1))@A;q=p.copy()
for k in range(260):q+=(m*(1 if k<14 else 1-short)*(.75 if k%2==0 else .62 if k<200 else .5))[:,None]*(Q@q-q)
d=p-q;l=np.linalg.norm(d,axis=1);print('combed: moved',np.percentile(l,[50,90,99,99.9]).round(4))
from PIL import Image;Image.MAX_IMAGE_PIXELS=None;C=np.asarray(Image.open(W+'color.png').convert('RGB')).astype('f4')/255;uv=np.fromfile(W+'high_uv.bin','f4').reshape(-1,2)[np.fromfile(W+'mid_from.bin','u4')];px=np.clip((uv*[C.shape[1],C.shape[0]]).astype(int),0,C.shape[0]-1);rgb=C[px[:,1],px[:,0]]
# the longest first; none beside another
o=np.argsort(-l);o=o[(l[o]>.014)&(m[o]>.5)&(short[o]<.5)];tree=cKDTree(p[o]);dead=np.zeros(len(o),bool);R=[]
for i in range(len(o)):
 if dead[i]:continue
 j=o[i];R.append((q[j],p[j],rgb[j]));dead[tree.query_ball_point(p[j],.011+.10*max(0,l[j]-.02))]=True
R=np.array(R);np.save(W+'tufts.npy',R);print('tufts',len(R),'longer than 3 cm',(np.linalg.norm(R[:,1]-R[:,0],axis=1)>.03).sum());q.astype('f4').tofile(W+'mid_q.bin');t.astype('u4').tofile(W+'mid_i.bin')
