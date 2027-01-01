# The line where a field is nought, as rings of points (row, column), by walking from cell to cell
import numpy as np
def rings(D):
    from collections import defaultdict
    h,w=D.shape;f=D>0;seg=defaultdict(list)
    def add(a,b):seg[a].append(b);seg[b].append(a)
    c=f[:-1,:-1]*1+f[:-1,1:]*2+f[1:,1:]*4+f[1:,:-1]*8
    for i,j in zip(*np.nonzero((c>0)&(c<15))):
        k=c[i,j];e=[]# edges that are crossed: top, right, bottom, left; each known by its corner and way
        if (k&1>0)!=(k&2>0):e.append((i,j,0))
        if (k&2>0)!=(k&4>0):e.append((i,j+1,1))
        if (k&4>0)!=(k&8>0):e.append((i+1,j,0))
        if (k&8>0)!=(k&1>0):e.append((i,j,1))
        add(e[0],e[1])
        if len(e)==4:add(e[2],e[3])
    at=lambda e:((e[0],e[1]+D[e[0],e[1]]/(D[e[0],e[1]]-D[e[0],e[1]+1])) if e[2]==0 else (e[0]+D[e[0],e[1]]/(D[e[0],e[1]]-D[e[0]+1,e[1]]),e[1]))
    left=set(seg);out=[]
    ends=[e for e in seg if len(seg[e])==1]
    while left:
        e=next((q for q in ends if q in left),None) or next(iter(left));r=[e];left.discard(e)
        while True:
            n=next((q for q in seg[r[-1]] if q in left),None)
            if n is None:break
            r.append(n);left.discard(n)
        if len(r)>3:out.append(np.array([at(e) for e in r]))
    return out
