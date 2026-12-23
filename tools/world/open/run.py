# paints every picture that is still missing, in four rounds, so that each one meets finished neighbours. safe to stop and start again.
import json,os,sys,time,world as w,paint
from concurrent.futures import ThreadPoolExecutor,as_completed
O=w.O;H=os.path.dirname(os.path.abspath(__file__));T=[tuple(t) for t in json.load(open(H+'/tiles.json'))];D=O+'/done.json';done=json.load(open(D)) if os.path.exists(D) else []
for r,(a,b) in enumerate([(0,0),(1,0),(0,1),(1,1)]):
    L=[f'{i}_{j}' for i,j in T if i%2==a and j%2==b and f'{i}_{j}' not in done];t0=time.time();w.sheets('r')
    if not L:continue
    for k in L:w.guide(k,[O+'/st_town.jpg'])
    with ThreadPoolExecutor(int(os.environ.get('N','6'))) as p:
        F={p.submit(lambda k:os.path.exists(f'{O}/w/{k}/painted.png') or paint.run(k),k):k for k in L}
        for f in as_completed(F):
            k=F[f];ok=f.result()
            if ok:print(r,k,w.join(k),w.off(k),round(time.time()-t0),flush=True);done.append(k);json.dump(done,open(D,'w'))
            else:print(r,k,'FAILED' if ok is False else 'LIMIT',flush=True)
            if ok is None:os._exit(3)
print('ALL',len(done),'of',len(T),flush=True)
