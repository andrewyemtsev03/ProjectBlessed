# The rest pose of the file.   python 8_dump.py W    low.npz -> W/low_*.bin, W/rest.json. He has no lids: the mask stays on, also in death
import sys,json,os,numpy as np;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));import rig
W=sys.argv[1]+'/';L=np.load(W+'low.npz');P,M=L['p'],L['w'];o=np.argsort(-M,1)[:,:4];w=np.take_along_axis(M,o,1);w/=w.sum(1,keepdims=True);o=np.where(w>0,o,0)
for k,a,t in(('p',P,'f4'),('n',L['n'],'f4'),('uv',L['uv'],'f4'),('i',L['i'],'u4'),('j',o,'u1'),('w',w,'f4')):np.asarray(a).astype(t).tofile(W+'low_'+k+'.bin')
json.dump({'bones':[[n,p,q.tolist()] for n,p,q in rig.B],'kind':rig.KIND,'points':{k:[v[0],*[round(float(q),4) for q in v[1:]]] for k,v in rig.POINTS.items()},'height':round(float(P[:,1].max()),3),'length':round(float(np.ptp(P[:,2])),3),'ball':[0,.9,0,1.9]},open(W+'rest.json','w'));print('corners',len(P),'triangles',len(L['i']))
