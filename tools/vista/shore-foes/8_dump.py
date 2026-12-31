# The rest pose of the file: the sculpt's open mouth shut by rig.SHUT degrees, joints and all.   python 8_dump.py W kind-folder    low.npz -> W/low_*.bin, W/rest.json
import sys,json,os,numpy as np;W=sys.argv[1]+'/';sys.path[:0]=[sys.argv[2],os.path.dirname(os.path.abspath(__file__))];import rig;sys.argv=['pose.py',sys.argv[1],os.path.join(sys.argv[2],'poses.json'),'rest','-','game'];from pose import bend,R
L=np.load(W+'low.npz');P,M,N,I=L['p'].astype('f8'),L['w'],L['n'].astype('f8'),L['i'];B=[[n,p,q.tolist()] for n,p,q in rig.B];po={'Jaw':[-rig.SHUT,0,0]};Q=bend(P,M,B,po)
if rig.SHUT:# normals turn with it
 h=1e-4;D=bend(P+N*h,M,B,po)-Q;l=np.linalg.norm(D,axis=1);print('corners without a normal',(l<1e-9).sum());N=np.where(l[:,None]>1e-9,D/np.maximum(l,1e-12)[:,None],[0,1,0])
 A=rig.AT['Jaw'];r=R([-rig.SHUT,0,0]);kids={'Jaw'}
 for n,p,_ in rig.B:
  if p in kids:kids.add(n)
 mv=lambda q:(r@(np.array(q)-A)+A);B=[[n,p,mv(q).tolist() if n in kids else q] for n,p,q in B]
 pts={k:(b,*(mv(q) if b in kids else q)) for k,(b,*q) in rig.POINTS.items()}
else:pts=rig.POINTS
UV=L['uv'];lid,nl=getattr(rig,'LID',None),0# the big ones brought their own lids (extra.py), which turn
if hasattr(rig,'EYES'):from lids import add;Q,N,UV,I,M,B,lid,nl=add(rig,Q,N,UV,I.astype('i8'),M,B)
o=np.argsort(-M,1)[:,:4];w=np.take_along_axis(M,o,1);w/=w.sum(1,keepdims=True);o=np.where(w>0,o,0)
for k,a,t in(('p',Q,'f4'),('n',N,'f4'),('uv',UV,'f4'),('i',I,'u4'),('j',o,'u1'),('w',w,'f4')):np.asarray(a).astype(t).tofile(W+'low_'+k+'.bin')
c=(Q.min(0)+Q.max(0))/2;json.dump({'bones':B,'kind':rig.KIND,'lid':lid,'lidtris':nl,**({'web':rig.WEB} if hasattr(rig,'WEB') else {}),'points':{k:[v[0],*[round(float(q),4) for q in v[1:]]] for k,v in pts.items()},'height':round(float(Q[:,1].max()),3),'length':round(float(np.ptp(Q[:,2])),3),'ball':[0,round(float(c[1]),2),round(float(c[2]),2),round(float(np.linalg.norm(Q-c,axis=1).max()*1.12),2)]},open(W+'rest.json','w'));print('corners',len(Q),'triangles',len(I),Q.min(0).round(3),Q.max(0).round(3))
