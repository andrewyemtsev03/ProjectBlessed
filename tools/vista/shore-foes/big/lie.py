# Does it lie on the sand or hover: how low each part reaches over the lowest point of all.   python lie.py W kind-folder pose ...
import sys,json,os,re,numpy as np;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));import quick;W,kind,*S=sys.argv[1:];W+='/';sys.path.insert(0,kind);import rig
P,I,M=quick.load(W,'mid');B=json.load(open(W+'bones.json'));PO=json.load(open(kind+'/poses.json'));N=[b[0] for b in B];d=M.argmax(1)
for s in S:
 po=dict(PO[s]);j=po.get('Jaw',[0,0,0]);po['Jaw']=[j[0]-rig.SHUT,j[1],j[2]];Q=quick.bend(P,M,B,po);y=Q[:,1]-Q[:,1].min();print(s,'high',y.max().round(2),{n:round(float(y[d==i].min()),2) for i,n in enumerate(N) if (d==i).any() and re.match(r'Hips|Spine\d?$|Neck|Head|Jaw$|Tail|.*(UpLeg|Leg|Foot|Toe2End|Hand)$',n)})
