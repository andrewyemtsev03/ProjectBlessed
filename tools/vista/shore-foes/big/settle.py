# Lays a pose on the sand: finds the bends of neck, tail and lower leg with which every part touches.   python settle.py W kind-folder '{"Neck1":1, ...}' pose ...     the map: joint -> axis (0 x, 1 y, 2 z) it may bend about; rig.LIE: part -> how high its lowest point may be. Writes poses.json
import sys,json,os,numpy as np;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));import quick;from scipy.optimize import least_squares
W,kind,free,*S=sys.argv[1:];W+='/';sys.path.insert(0,kind);import rig;free=json.loads(free);P,I,M=quick.load(W,'mid');B=json.load(open(W+'bones.json'));N=[b[0] for b in B];f=kind+'/poses.json';PO=json.load(open(f));d=M.argmax(1);g=np.random.default_rng(0);pick=np.concatenate([g.permutation(np.where(d==i)[0])[:260] for i in range(len(N))]);P,M,d=P[pick],M[pick],d[pick];G={k:np.isin(d,[N.index(n) for n in v[0]]) for k,v in rig.LIE.items()}
for s in S:
 po=PO[s];x0=np.array([po.get(j.split('.')[0],[0,0,0])[a] for j,a in free.items()],'f8')
 def pose(x):
  q={k:(list(v) if isinstance(v,list) else v) for k,v in po.items()}
  for (j,a),v in zip(free.items(),x):e=q.setdefault(j.split('.')[0],[0,0,0]);e[a]=float(v)
  return q
 def low(x):q=pose(x);j=q.get('Jaw',[0,0,0]);q['Jaw']=[j[0]-rig.SHUT,j[1],j[2]];y=quick.bend(P,M,B,q)[:,1];return {k:np.sort(y[m])[:4].mean() for k,m in G.items()}
 def err(x):h=low(x);t=h['trunk'];return np.r_[[(h[k]-t-v[1])*v[2] for k,v in rig.LIE.items()],(x-x0)*.006]
 r=least_squares(err,x0,diff_step=.02,max_nfev=30,x_scale=5.);h=low(r.x);print(s,{k:round(float(h[k]-h['trunk']),2) for k in h});q=pose(np.round(r.x,1));PO[s]=q
open(f,'w',newline='\n').write('{'+',\n'.join(json.dumps(k)+':'+json.dumps(v,separators=(',',':')) for k,v in PO.items())+'}\n')
