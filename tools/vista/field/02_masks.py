# The plan as pictures of the inner square (15 mm a pixel), kept in W/mask so that the slow part is done once: 02_masks.py <part 0..5> | join
import sys,os,numpy as np;import plan as p
W=os.environ['W']+'/mask';os.makedirs(W,exist_ok=True);N=2080;R=15.6;P=6
v=(np.arange(N)+.5)/N*2*R-R
if sys.argv[1]!='join':
    i=int(sys.argv[1]);x,z=np.meshgrid(v,v[i*N//P:(i+1)*N//P]);t,k=p.tracks(x,z);_,s=p.scuffs(x,z);F,_,_=p.flat(x,z)
    np.save(f'{W}/{i}.npy',np.stack([p.soft(x,z),p.burnt(x,z),p.wet(x,z),p.straw(x,z),k,s,p.lane(x,z),p.stubble_at(x,z),p.furrow(x,z),F]).astype(np.float32))
else:
    np.save(W+'/all.npy',np.concatenate([np.load(f'{W}/{i}.npy') for i in range(P)],1));[os.remove(f'{W}/{i}.npy') for i in range(P)]
