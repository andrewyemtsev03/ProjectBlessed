# What stands where, by hand: python props/place.py -> game/vista/assets/ringers/props/dressing.json. The measures are the plan's (../layout.py)
import os,sys,json,math;H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,os.path.join(H,'..'));import layout as L
I=[dict(prop='clock_frame',file='clock.glb',position=[L.CLOCK['x'],0,-L.H],rotation=[0,0,0],scale=1,group='clock')]
for l in L.LANTERNS:                           # on a post the arm is short, on the wall it is long
    post=any(l['id']==n for n in('door_s','door_n','north','east','south_east'));n='lantern_sit' if l['wall']=='store' else 'lantern_hang' if l['id']=='middle' else 'lantern_low' if l['id']=='keeper' else 'lantern_post' if post else 'lantern_wall';I.append(dict(prop=n,file='lantern.glb',position=l['flame'],rotation=[0,round(l['rotationY'],4),0],scale=1,group='lanterns',id=l['id']))
for w,u,l in L.BENCHES:p=L.at(w,u,L.BD/2+.12);I.append(dict(prop='bench_a' if l>2.85 else 'bench_b',file='bench.glb',position=[round(p[0],4),0,round(p[2],4)],rotation=[0,round(L.yaw(w),4),0],scale=1,group='benches'))
for q in L.RINGERS:I.append(dict(prop=q['who'],file='ringers.glb',position=[q['at'][0],None,q['at'][1]],rotation=[0,q['yaw'],0],scale=1,group='ringers',id=q['id'],sole=q['sole'],rope=[q['at'][0],L.CEIL,q['at'][1]]))
J=json.load(open(H+'/../../../../game/vista/assets/ringers/props/props.json'))
for q in I:
    if q['group']=='ringers':q['position'][1]=round(q['sole']-J[q['prop']]['min'][1],3) if q['prop'] in J else 1.95
open(H+'/../../../../game/vista/assets/ringers/props/dressing.json','w').write('{\n"about":"Every piece in the ringers\' gallery, placed by hand (tools/vista/ringers/props/place.py). rotation: radians, three.js Euler XYZ; pieces look along +Z. ringers: position is the knot, rope is where it comes through the ceiling, sole how high his feet hang. What is in the way stands in ../anchors.json.",\n"items":[\n'+',\n'.join(json.dumps(q) for q in I)+'\n]}\n');print(len(I),'pieces')
