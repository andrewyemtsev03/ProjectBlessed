# npz to raw files node can read
import numpy as np,sys,json
d=sys.argv[1];h=np.load(d+'/head.npz');m={}
for k in h.files:a=h[k];a.tofile(f'{d}/{k}.bin');m[k]=[str(a.dtype),list(a.shape)]
json.dump(m,open(d+'/head.json','w'))
