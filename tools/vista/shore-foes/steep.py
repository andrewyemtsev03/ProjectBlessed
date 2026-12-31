# where the weights jump: python steep.py W [least]
import sys,json,numpy as np;W=sys.argv[1]+'/';lim=float(sys.argv[2]) if len(sys.argv)>2 else .45;p=np.fromfile(W+'mid_q.bin','f4').reshape(-1,3);t=np.fromfile(W+'mid_i.bin','u4').reshape(-1,3);M=np.load(W+'mid_w.npy');N=[q[0] for q in json.load(open(W+'bones.json'))]
e=np.unique(np.sort(np.r_[t[:,[0,1]],t[:,[1,2]],t[:,[2,0]]],1),axis=0);d=abs(M[e[:,0]]-M[e[:,1]]).max(1);l=np.linalg.norm(p[e[:,0]]-p[e[:,1]],axis=1);b=d>lim;print('jumps',b.sum(),'longest edge',l.max().round(4))
from collections import defaultdict;D=defaultdict(list)
for i,j in e[b]:D[tuple(sorted((N[M[i].argmax()],N[M[j].argmax()])))].append((p[i]+p[j])/2)
for k,v in sorted(D.items(),key=lambda q:-len(q[1])):v=np.array(v);print(k,len(v),'middle',np.median(v,0).round(3),'from',v.min(0).round(3),'to',v.max(0).round(3))
