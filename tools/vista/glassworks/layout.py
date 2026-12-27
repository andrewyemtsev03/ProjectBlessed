# THE PLAN of the glassworks. Every measure lives here; `python layout.py` writes anchors.json. Metres, Y up, the camera looks toward -Z, the hero comes in from +Z.
import math,json,os,sys,numpy as np
X=18.0;ZB=-17.0;ZF=14.0;T=.5               # inner faces of the hall: side walls at x +-X, far wall at z ZB, broken front wall at z ZF (its inner face); T thickness
FIGHT=dict(x=12.0,z=10.0,cut=3.2)          # the clear floor, its two far corners cut off for the kilns
PLATE=7.0                                  # top of the wall, where the roof sat
DOOR=(-2.9,3.3)                            # the gap in the front wall
# name, x, z, turn (its mouth looks along +Z turned by this), which model, scale (metres per model unit), mirrored, height factor
KILNS=[dict(id='kiln_far',x=0.,z=-13.9,ry=0.,model='kiln',s=8.1,mirror=False,hy=.98),dict(id='kiln_left',x=-14.2,z=-12.6,ry=.80,model='kiln',s=7.7,mirror=True,hy=.88),dict(id='kiln_right',x=13.85,z=-12.75,ry=-.80,model='kilnb',s=7.9,mirror=False,hy=1.)]
RAD={'kiln':.44,'kilnb':.50}               # radius of the plinth in model units
def kiln_r(k):return RAD[k['model']]*k['s']
# the ground: hollows where the rain stands (x, z, rx, rz, turn, depth)
HOLLOWS=[(-5.0,-2.6,2.9,1.5,.35,.058),(-1.7,5.0,2.5,1.4,-.2,.062),(5.6,3.0,3.0,1.6,.45,.060),(2.7,-5.6,2.0,1.0,.1,.048),(-9.0,4.2,1.6,2.1,.3,.052),(9.4,-3.2,1.7,1.4,.8,.046),(-9.4,-4.9,1.4,1.1,0,.040),(1.2,10.3,2.6,1.0,.1,.060),(8.9,8.2,1.5,1.2,.4,.048),(-14.6,1.0,1.2,2.0,.1,.045),(14.8,3.6,1.2,1.8,-.2,.05),(-6.2,9.4,1.4,.9,-.3,.045),(1.0,16.2,2.6,1.2,.2,.07)]
WATER=-.019                                # where the water stands in them
# places where the paving is torn up (x, z, r)
WOUNDS=[(-7.4,.7,.62),(3.4,.4,.46),(7.9,5.7,.66),(-3.3,8.0,.52),(10.6,-6.9,.6),(-11.3,8.0,.75),(5.4,-8.3,.42),(-1.2,-7.2,.40),(12.9,9.6,.9),(-13.6,5.4,.8),(.2,13.2,.8),(4.6,15.2,1.0),(-4.4,15.6,1.1)]
def _imp():
    sys.path.append(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','choir'));import stonelib;return stonelib
fbm=_imp().fbm
def height(x,z):
    x=np.asarray(x,float);z=np.asarray(z,float);s=x.shape;x=x.ravel();z=z.ravel();p=np.c_[x,0*x,z];h=.010*fbm(p*.42,3,3)+.004*fbm(p*1.7,4,2);wx=1.15*fbm(p*.62,5,4);wz=1.15*fbm(p*.62,6,4)
    for a,b,rx,rz,t,d in HOLLOWS:
        u=x+wx-a;v=z+wz-b;c,q=math.cos(t),math.sin(t);r=np.hypot((u*c+v*q)/rx,(-u*q+v*c)/rz);h-=d*np.clip(1-r*r*.62,0,1)**1.1*(.85+.35*fbm(p*.9,7,2))
    h-=.006*np.exp(-(x/1.5)**2)*(z>-10)                       # the way everybody walked, from the gate to the great kiln
    return np.clip(h,-.066,.012).reshape(s)
# windows: wall, middle along the wall, width, sill, springing (half round above it), how much of the glass is left
WINDOWS=[dict(id='far_1',wall='far',c=-8.95,w=1.7,sill=2.75,spring=5.35,left=.62),dict(id='far_2',wall='far',c=-5.9,w=1.7,sill=2.75,spring=5.35,left=.45),dict(id='far_3',wall='far',c=5.9,w=1.7,sill=2.75,spring=5.35,left=.7),dict(id='far_4',wall='far',c=8.95,w=1.7,sill=2.75,spring=5.35,left=.35),
 dict(id='left_1',wall='left',c=-5.2,w=1.6,sill=2.9,spring=5.0,left=.5),dict(id='left_2',wall='left',c=-.8,w=1.6,sill=2.9,spring=5.0,left=.3),dict(id='right_1',wall='right',c=-5.2,w=1.6,sill=2.9,spring=5.0,left=.55),dict(id='right_2',wall='right',c=-.8,w=1.6,sill=2.9,spring=5.0,left=.2)]
def wall_top(wall,u):                      # how high the wall still stands; u runs along x for the far and front wall, along z for the sides
    n=lambda s:fbm(np.c_[np.ravel(u)*.55,0*np.ravel(u),0*np.ravel(u)],s,3).reshape(np.shape(u))
    jag=lambda u,s:.55*fbm(np.c_[np.floor(np.ravel(u)*2.1)*1.7,0*np.ravel(u),0*np.ravel(u)],s,2).reshape(np.shape(u))-.05       # torn out in lumps, not in steps
    if wall=='far':return np.interp(u,[-18,-12.5,-11.5,-3.6,-2.2,2.4,3.4,11.2,12.6,18],[PLATE,PLATE,PLATE,PLATE,6.4,6.2,PLATE,PLATE,6.3,5.6])+np.where((np.abs(u)<3)|(u>11.8),.35*n(1),0)
    if wall=='left':return np.interp(u,[-17,2.2,3.0,4.6,7.4,9.5,11,14],[PLATE,PLATE,5.9,4.9,3.5,2.7,2.2,1.9])+np.where(u>2.4,.45*n(2)+jag(u,5),0)
    if wall=='right':return np.interp(u,[-17,-15,-13,.6,1.6,3.4,5.6,8.6,11,14],[5.6,6.4,PLATE,PLATE,5.6,4.1,3.3,2.4,2.3,1.8])+np.where(u>.8,.45*n(3)+jag(u,6),0)
    return np.interp(u,[-18,-15.5,-13,-9.5,-6,-3.6,-2.9,3.3,4.4,7.5,11,15,18],[1.7,1.3,.75,1.05,.55,1.15,1.25,.9,1.25,.6,.95,.8,1.6])+.22*n(4)
# rain comes in everywhere the roof is gone: straight down over the open floor, in strings from the ends of the broken timbers
# the broken front wall: which wall of the generated ruin, from x, to x, mirrored, height, out of line
FRONT=[('A',-18.5,-12.9,0,1.,0.),('C',-13.5,-8.0,0,.85,.03),('B',-8.6,-2.9,0,.92,0.),('D',3.3,8.6,0,.8,.02),('C',7.9,13.6,1,1.05,-.03),('A',13.0,18.5,1,.95,0.)]
# the big timbers that came down across the corners: from (high end) to (low end) as in 10_build.py, width
FALLEN=[((-18.3,3.0,8.5),(-13.3,.22,11.6),.56),((18.3,2.85,8.9),(13.5,.22,12.0),.56),((-16.4,1.75,13.9),(-10.4,.3,17.6),.52),((15.6,1.85,14.4),(9.0,.28,17.2),.5)]
def fallen():                              # only the part a man cannot walk under
    R=[]
    for a,b,w in FALLEN:t=max(0,(a[1]-2.2)/(a[1]-b[1]));x0,z0=a[0]+(b[0]-a[0])*t,a[2]+(b[2]-a[2])*t;R.append([round((x0+b[0])/2,2),round((z0+b[2])/2,2),round(math.hypot(b[0]-x0,b[2]-z0)/2,2),round(w/2,2),round(math.atan2(-(b[2]-z0),b[0]-x0),3)])
    return R
CAM=dict(pitch=48,dist=24,fov=46)
def cam(c,t=(0,1.,0)):a=math.radians(c['pitch']);return [round(t[0],3),round(t[1]+c['dist']*math.sin(a),3),round(t[2]+c['dist']*math.cos(a),3)]
def pos(k,p):                              # a point in a kiln's model space (front +X) set in the hall. The same as place() in 10_build.py
    s=k['s'];a=-p[2]*(-1 if k['mirror'] else 1);b=p[0];c,q=math.cos(k['ry']),math.sin(k['ry']);lo={'kiln':-.5,'kilnb':-.29}[k['model']];return [round((a*c+b*q)*s+k['x'],3),round((p[1]-lo)*s*k['hy']-.06,3),round((-a*q+b*c)*s+k['z'],3)]
MOUTH={'kiln':dict(z=-.006,half=.118,sill=-.405,spring=-.268,x=.385,back=.02),'kilnb':dict(z=.0,half=.090,sill=-.232,spring=-.140,x=.46,back=-.20)}
def puddles():
    from shapely.geometry import box
    from shapely.ops import unary_union
    g=.08;xs=np.arange(-18,18,g);zs=np.arange(-17,21,g);x,z=np.meshgrid(xs+g/2,zs+g/2);w=height(x,z)<WATER-.002;R=[]
    U=unary_union([box(xs[i],zs[j],xs[i]+g,zs[j]+g) for j,i in zip(*np.nonzero(w))]).buffer(.12).buffer(-.06)
    for p in(U.geoms if hasattr(U,'geoms') else [U]):
        if p.area<.35:continue
        q=p.buffer(.10).simplify(.035).exterior;c=np.asarray(q.coords)[:-1];i=w&(np.hypot(x-p.centroid.x,z-p.centroid.y)<6)
        R.append(dict(centre=[round(p.centroid.x,2),round(p.centroid.y,2)],area=round(p.area,1),deepest=round(float(WATER-height(np.array([p.representative_point().x]),np.array([p.representative_point().y]))[0]),3),outline=[[round(a,2),round(b,2)] for a,b in c]))
    return sorted(R,key=lambda r:-r['area'])
def anchors():
    KL=[]
    for k in KILNS:
        m=MOUTH[k['model']];h=m['half'];d=[round(math.sin(k['ry']),4),0,round(math.cos(k['ry']),4)];s=k['s'];KL.append(dict(id=k['id'],position=[k['x'],0,k['z']],rotationY=k['ry'],radius=round(kiln_r(k),2),height=round((1. if k['model']=='kiln' else .58)*s*k['hy']-.06,2),ruined=k['model']=='kilnb',
          mouth=dict(centre=pos(k,(m['x'],(m['sill']+m['spring']+h)/2,m['z'])),sill=pos(k,(m['x'],m['sill'],m['z']))[1],width=round(2*h*s,2),height=round((m['spring']+h-m['sill'])*s*k['hy'],2),direction=d,fire=pos(k,((m['x']+m['back'])/2-.02,m['sill']+.075,m['z'])),light=pos(k,(m['x']+.03,m['spring']+.01,m['z'])),spill=[round(k['x']+d[0]*(kiln_r(k)+1.6),2),0,round(k['z']+d[2]*(kiln_r(k)+1.6),2)]),
          nodes=dict(shell=k['id'],inside=k['id']+'_inside',embers=k['id']+'_embers'),vent=pos(k,(0,.5,0)) if k['model']=='kiln' else pos(k,(0,.25,0)),steam=[pos(k,(math.cos(a)*RAD[k['model']]*.92,.02,math.sin(a)*RAD[k['model']]*.92)) for a in(-1.2,-.6,.6,1.2)]))
    KL[2]['hole']=dict(position=pos(KILNS[2],(.10,.10,.24)),radius=1.3,note='the dome has fallen in here, toward the hall: firelight and sparks come out of it')
    F=FIGHT;R=[(-6.4,3.2),(-2.2,-1.5),(3.1,-3.8),(6.8,1.2),(.6,6.9),(-9.3,-3.0),(9.6,6.0),(-3.7,-7.4),(4.6,9.0),(-8.6,8.3),(1.2,1.9),(8.4,-5.2)]
    D=dict(units='metres, Y up, camera looks toward -Z. rotationY in radians, a piece with its front on +Z is turned by rotationY (three.js rotation.y)',
     fight=dict(centre=[0,0,0],min=[-F['x'],0,-F['z']],max=[F['x'],0,F['z']],floor=0,far_corners_cut=F['cut'],outline=[[-12,10],[12,10],[12,-6.8],[8.8,-10],[-8.8,-10],[-12,-6.8]],home=[0,0,-6.2],home_rotationY=0,note='clear floor. Nothing in it stands higher than 0.12 m (loose bricks at the torn places). The two far corners are cut off by 3.2 m for the kilns. The ground dips up to 6 cm where the rain stands and never rises above +0.012'),
     hall=dict(min=[-X,0,ZB],max=[X,PLATE,ZF],note='inner faces of the walls'),
     hero_entry=dict(position=[.2,0,19.0],rotationY=math.pi,through=[.2,0,ZF+.25],gap=[DOOR[0],DOOR[1]],into_fight=[.2,0,9.2],note='comes in from the dark yard through the gap in the broken front wall, the great kiln straight ahead'),
     camera=dict(game=dict(pitch=CAM['pitch'],dist=CAM['dist'],fov=CAM['fov'],position=cam(CAM),target=[0,1.,0],yaw=0,note='recommended for the fight: centred on the hero. With the hero in the middle all three kiln mouths are in the picture'),steep=dict(pitch=50,dist=20,fov=46,position=cam(dict(pitch=50,dist=20)),target=[0,1.,0]),
        picture=dict(position=[0,12.9,17.6],target=[0,.2,-3.6],fov=50,note='the angle of design/approved/place-door-glassworks.png: intro or establishing shot'),rule='nothing stands over the fight floor. For a hero anywhere on it, no timber, wall or prop comes between him and the game camera (checked by 25_check.py)'),
     kilns=KL,
     water=dict(level=WATER,note='flat, one height for all. The paving sinks under it by up to 6 cm. The outlines run about 10 cm outside the shore, so their edge is never seen',puddles=puddles()),
     rain=dict(note='the roof is gone over all of this; under the rafters along the walls and close to the kilns it is drier (COLOR_0.a in the files). hiss: where rain meets hot brick and turns to steam',open=dict(min=[-14.6,-14.0],max=[14.6,20]),strings=[dict(position=[x,8.5,z],falls_to=[x,0,z]) for x,z in R],hiss=[KL[i]['steam'][j] for i in range(3) for j in range(4)]+[KL[i]['mouth']['spill'] for i in range(3)]),
     windows=[dict(id=w['id'],wall=w['wall'],centre=[w['c'],round((w['sill']+w['spring']+w['w']/2)/2,2),ZB-.24] if w['wall']=='far' else [(-1 if w['wall']=='left' else 1)*(X+.24),round((w['sill']+w['spring']+w['w']/2)/2,2),w['c']],rotationY=0 if w['wall']=='far' else (math.pi/2 if w['wall']=='left' else -math.pi/2),width=w['w'],sill=w['sill'],spring=w['spring'],apex=round(w['spring']+w['w']/2,2),glass_left=w['left']) for w in WINDOWS],
     blockers=dict(note='circles (x, z, r) and boxes (centre x, z, half width, half depth, rotationY). The structure only; props with "blocks" in props/props.json add their own, listed turned and placed in props/dressing.json',circles=[[k['x'],k['z'],round(kiln_r(k)+.05,2)] for k in KILNS],
        boxes=[[0,ZB-.25,X+.5,.42,0],[-X-.25,(ZB+ZF)/2,.42,(ZF-ZB)/2+.5,0],[X+.25,(ZB+ZF)/2,.42,(ZF-ZB)/2+.5,0],[(-18.5+DOOR[0])/2,ZF+.25,(18.5+DOOR[0])/2,.36,0],[(18.5+DOOR[1])/2,ZF+.25,(18.5-DOOR[1])/2,.36,0],*fallen()]))
    return D
if __name__=='__main__':
    O=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','..','game','vista','assets','glassworks');D=anchors();js=lambda v:json.dumps(v,ensure_ascii=False)
    with open(O+'/anchors.json','w',encoding='utf-8',newline='\n') as f:f.write('{\n'+',\n'.join(f'  {js(k)}: '+(js(v) if not isinstance(v,dict) else '{\n    '+',\n    '.join(f'{js(a)}: '+(js(b) if not(isinstance(b,list) and b and isinstance(b[0],dict)) else '[\n      '+',\n      '.join(map(js,b))+'\n    ]') for a,b in v.items())+'\n  }' if not(isinstance(v,list) and v and isinstance(v[0],dict)) else '[\n    '+',\n    '.join(map(js,v))+'\n  ]') for k,v in D.items())+'\n}\n')
    # the ground one may walk on: the same height as the paving, flat outside
    W=os.environ['W'];g=.5;xs=np.arange(-18.5,18.51,g);zs=np.arange(-17.5,22.01,g);x,z=np.meshgrid(xs,zs);y=height(x,z);n=len(xs);I=np.arange(x.size).reshape(x.shape);a,b,c,d=I[:-1,:-1].ravel(),I[1:,:-1].ravel(),I[1:,1:].ravel(),I[:-1,1:].ravel();json.dump(dict(P=np.c_[x.ravel(),y.ravel(),z.ravel()].round(4).tolist(),F=np.r_[np.c_[a,b,c],np.c_[a,c,d]].tolist()),open(W+'/walk.json','w'));print('anchors',len(D['water']['puddles']),'puddles;',[p['area'] for p in D['water']['puddles']])
