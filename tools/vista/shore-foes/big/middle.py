# The middle of the length over the origin, joints and points with it.   python middle.py W    (after 8_dump.py)
import sys,json,numpy as np;W=sys.argv[1]+'/';p=np.fromfile(W+'low_p.bin','f4').reshape(-1,3);d=-float(p[:,2].min()+p[:,2].max())/2;p[:,2]+=d;p.tofile(W+'low_p.bin');r=json.load(open(W+'rest.json'));mv=lambda q:[q[0],q[1],round(q[2]+d,5)]
r['bones']=[[n,b,mv(q) if b else q] for n,b,q in r['bones']];r['points']={k:[v[0],*mv(v[1:])] for k,v in r['points'].items()};r['ball'][2]=round(r['ball'][2]+d,2);json.dump(r,open(W+'rest.json','w'));print('moved by',round(d,4))
