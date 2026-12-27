# THE PLAN of the glassworks. Every measure lives here; `python layout.py` writes anchors.json. Metres, Y up, the camera looks toward -Z, the hero comes in from +Z.
import math,json,os,sys,numpy as np
X=13.2;ZB=-15.4;ZF=10.9;T=.5               # inner faces of the hall: side walls at x +-X, far wall at z ZB, broken front wall at z ZF (its inner face); T thickness
FIGHT=dict(x=8.5,z=7.0,cut=3.4)            # the clear floor, its two far corners cut off for the kilns
PLATE=7.0                                  # top of the wall, where the roof sat
DOOR=(-2.9,3.3)                            # the gap in the front wall
# name, x, z, turn (its mouth looks along +Z turned by this), which model, scale (metres per model unit), mirrored, height factor
KILNS=[dict(id='kiln_far',x=0.,z=-12.1,ry=0.,model='kiln',s=8.8,mirror=False,hy=.98),dict(id='kiln_left',x=-10.2,z=-9.0,ry=.80,model='kilnc',s=8.5,mirror=False,hy=1.02),dict(id='kiln_right',x=9.75,z=-9.7,ry=-.80,model='kilnb',s=7.6,mirror=False,hy=1.06)]
RAD={'kiln':.44,'kilnb':.50,'kilnc':.455};LO={'kiln':-.5,'kilnb':-.29,'kilnc':-.363};TOP={'kiln':1.,'kilnb':.58,'kilnc':.726}               # radius of the plinth in model units
def kiln_r(k):return RAD[k['model']]*k['s']
# the ground: hollows where the rain stands (x, z, rx, rz, turn, depth)
HOLLOWS=[(-3.2,-1.6,1.9,1.5,.35,.062),(-3.6,4.7,1.7,2.1,-.2,.064),(4.6,1.7,2.6,1.2,.10,.064),(3.0,-4.6,1.8,.9,.1,.050),(7.0,4.6,1.2,1.6,.4,.052),(-7.0,2.0,1.1,1.7,.3,.054),(6.9,-1.9,1.1,.9,.8,.046),(-6.2,-4.3,1.3,.9,0,.044),(1.6,6.0,1.7,.8,.1,.056),(-10.9,1.0,1.1,1.8,.1,.045),(11.2,3.0,1.1,1.6,-.2,.05),(.8,13.0,2.4,1.1,.2,.07),(-6.6,6.9,1.2,.8,-.3,.046)]
# where frost and roots have pushed the paving up (x, z, r, height)
HEAVES=[(-5.4,-1.0,1.3,.026),(2.2,3.9,1.2,.024),(6.2,-3.4,1.0,.022),(-1.0,1.2,1.1,.020),(7.7,1.6,1.0,.026),(-7.6,-1.9,1.0,.024),(-1.2,-5.2,1.0,.018),(4.2,6.4,.9,.022)]
# the gutter that led the quenching water out: down the floor at x, and a branch across at z, both `w` wide between stone kerbs; an iron grate where they meet. Everything on the floor drains to it, so the puddles stand along it
DRAIN=dict(x=-3.3,z0=-7.0,z1=11.2,bz=1.6,x1=13.0,w=.30,kerb=.24,deep=.046,sump=.62)
def drain(x,z):                            # how near the middle of the gutter: metres from its axis
    D=DRAIN;a=np.where((z>D['z0'])&(z<D['z1']),np.abs(x-D['x']),9.);b=np.where((x>D['x'])&(x<D['x1']),np.abs(z-D['bz']),9.);return np.minimum(a,b)
# repairs: rectangles of another bond (x, z, half width, half depth, turn, kind, tone, how far the patch has settled)
PATCHES=[(-6.0,-.3,1.75,1.45,.05,'herring',(.78,.66,.62),-.010),(4.9,-2.1,2.2,1.5,-.06,'basket',(1.10,1.0,.92),0.),(.4,4.4,1.8,1.15,.09,'small',(.66,.62,.64),-.012),(6.3,4.6,1.5,1.9,-.08,'edge',(.80,.70,.66),.004),(-6.5,4.2,1.35,1.7,.12,'tile',(1.0,.93,.84),-.014),(-.3,-1.6,1.7,1.05,-.11,'run_z',(1.30,.92,.74),.006),(2.9,-5.4,1.6,.8,.07,'small',(.9,.8,.74),0.),(6.9,-.2,1.2,.85,.30,'tile',(.80,.76,.74),-.008),(-1.1,7.6,1.5,1.3,.04,'basket',(.76,.68,.66),-.006),(3.7,7.9,1.5,.9,-.13,'herring',(1.0,.84,.76),.004),(-6.8,7.6,1.6,.9,-.09,'run_x',(1.22,.96,.80),0.),(1.9,1.1,.95,.0+.28,.02,'small',(1.2,.95,.8),0.),(-10.9,3.5,1.6,2.4,.03,'small',(.8,.75,.75),0.),(11.0,-1.5,1.6,2.2,-.05,'herring',(.9,.8,.75),0.),(-7.9,-2.7,.8,.7,.5,'edge',(.7,.66,.66),-.01),(11.1,6.8,1.7,1.8,.06,'run_z',(.9,.8,.74),0.)]
# sand and ash that were spilled and trodden in (x, z, half length, half width, turn, how thick, what)
DRIFTS=[(9.2,3.9,1.9,1.2,.3,.030,'sand'),(7.3,5.4,1.5,.7,.9,.020,'sand'),(-8.7,-2.6,1.6,1.0,-.4,.028,'sand'),(-6.9,-1.5,1.3,.5,.6,.018,'sand'),(9.0,-3.2,1.5,.9,-.6,.026,'sand'),(0.2,-6.3,1.7,1.0,.1,.024,'ash'),(-5.6,-4.7,1.5,.8,.8,.022,'ash'),(5.4,-5.1,1.4,.8,-.8,.022,'ash'),(.9,-3.8,.7,1.6,.15,.016,'ash'),(2.6,.0,1.2,.5,.5,.014,'ash'),(-9.6,6.6,1.4,1.0,.3,.028,'sand'),(4.4,8.6,1.6,.8,.1,.022,'sand')]
# the ways the coal barrows went: black lines from the kilns to the gate and to each other
TRAILS=[[(0,-8),(.6,-4),(-.2,0),(.5,4),(.2,11)],[(-7.4,-6.2),(-4.2,-3.4),(-1.2,-.6),(.3,3)],[(7.0,-7),(4.4,-4),(1.8,-.4),(.4,3.4)],[(-7.4,-6.2),(-3.4,-6.6),(0,-7.6),(3.6,-6.8),(7,-7)]]
WATER=-.019                                # where the water stands in them
# places where the paving is torn up (x, z, r)
WOUNDS=[(-4.9,.95,.50),(2.6,-.5,.44),(5.7,3.1,.58),(-1.9,3.4,.46),(7.6,-3.0,.50),(-7.8,5.9,.62),(3.6,-6.4,.36),(-1.4,-3.9,.44),(8.2,2.7,.55),(-7.7,.6,.50),(.6,2.3,.34),(-2.0,6.3,.42),(5.3,6.2,.46),(.3,9.6,.7),(-9.9,2.0,.8),(9.9,5.0,.8),(3.6,12.6,1.0),(-4.0,12.8,1.1)]
def _imp():
    sys.path.append(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','choir'));import stonelib;return stonelib
fbm=_imp().fbm
def height(x,z):
    x=np.asarray(x,float);z=np.asarray(z,float);s=x.shape;x=x.ravel();z=z.ravel();p=np.c_[x,0*x,z];h=.010*fbm(p*.42,3,3)+.004*fbm(p*1.7,4,2);wx=1.15*fbm(p*.62,5,4);wz=1.15*fbm(p*.62,6,4)
    for a,b,rx,rz,t,d in HOLLOWS:
        u=x+wx-a;v=z+wz-b;c,q=math.cos(t),math.sin(t);r=np.hypot((u*c+v*q)/rx,(-u*q+v*c)/rz);h-=d*np.clip(1-r*r*.62,0,1)**1.1*(.85+.35*fbm(p*.9,7,2))
    for a,b,r,u in HEAVES:h+=u*np.clip(1-((x+.6*wx-a)**2+(z+.6*wz-b)**2)/r**2,0,1)**.8
    d=drain(x,z);w=DRAIN['w']/2;h=h-.012*np.exp(-(d/.55)**2);h=np.where(d<w,-.019-DRAIN['deep'],h)          # everything falls a little toward the gutter
    h-=.006*np.exp(-(x/1.5)**2)*(z>-10)                       # the way everybody walked, from the gate to the great kiln
    return np.clip(h,-.066,.022).reshape(s)
# windows: wall, middle along the wall, width, sill, springing (half round above it), how much of the glass is left
WINDOWS=[dict(id='far_1',wall='far',c=-9.2,w=2.4,sill=1.2,spring=5.0,left=.74),dict(id='far_2',wall='far',c=-5.35,w=2.4,sill=1.2,spring=5.0,left=.72),dict(id='far_3',wall='far',c=5.35,w=2.4,sill=1.2,spring=5.0,left=.80),dict(id='far_4',wall='far',c=9.2,w=2.4,sill=1.2,spring=5.0,left=.6),
 dict(id='left_1',wall='left',c=-3.6,w=2.0,sill=2.5,spring=4.9,left=.62),dict(id='left_2',wall='left',c=.0,w=2.0,sill=2.5,spring=4.9,left=.5),dict(id='right_1',wall='right',c=-3.9,w=2.0,sill=2.5,spring=4.9,left=.6),dict(id='right_2',wall='right',c=-.3,w=2.0,sill=2.5,spring=4.9,left=.42)]
def wall_top(wall,u):                      # how high the wall still stands; u runs along x for the far and front wall, along z for the sides
    n=lambda s:fbm(np.c_[np.ravel(u)*.55,0*np.ravel(u),0*np.ravel(u)],s,3).reshape(np.shape(u))
    jag=lambda u,s:.55*fbm(np.c_[np.floor(np.ravel(u)*2.1)*1.7,0*np.ravel(u),0*np.ravel(u)],s,2).reshape(np.shape(u))-.05       # torn out in lumps, not in steps
    if wall=='far':return np.interp(u,[-13.7,-11,-3.2,-2.2,2.2,3.2,8.0,9.4,13.7],[PLATE,PLATE,PLATE,6.4,6.2,PLATE,PLATE,6.4,5.7])+np.where((np.abs(u)<2.8)|(u>8.6),.35*n(1),0)
    if wall=='left':return np.interp(u,[-16,2.2,3.0,4.6,7.4,9.5,11.4],[PLATE,PLATE,6.1,5.2,3.9,3.0,2.3])+np.where(u>2.4,.45*n(2)+jag(u,5),0)
    if wall=='right':return np.interp(u,[-16,-13,-11,1.6,2.4,4.0,6.4,9,11.4],[5.7,6.4,PLATE,PLATE,5.9,4.9,3.7,2.8,2.0])+np.where(u>1.8,.45*n(3)+jag(u,6),0)
    return np.interp(u,[-13.7,-3.6,-2.9,3.3,4.4,13.7],[1.3,1.1,1.25,.9,1.2,1.4])+.22*n(4)
# rain comes in everywhere the roof is gone: straight down over the open floor, in strings from the ends of the broken timbers
# the broken front wall: which wall of the generated ruin, from x, to x, mirrored, height, out of line
FRONT=[('A',-13.7,-9.7,0,1.,0.),('C',-10.1,-6.1,0,.85,.03),('B',-6.6,-2.9,0,.92,0.),('D',3.3,7.0,0,.8,.02),('C',6.7,10.5,1,1.05,-.03),('A',10.0,13.7,1,.95,0.)]
# the big timbers that came down: from the high end to the low end (splintered), width, roll. At the sides they lean steeply, for nothing beyond x 9.1 can come between the hero and the camera; along the near side they stay under the camera's line
FALLEN=[('fallen_left_1',(-13.5,6.3,1.6),(-9.55,.22,4.0),.56,.4),('fallen_left_2',(-13.4,3.6,6.6),(-9.7,.24,9.3),.52,1.9),('fallen_left_3',(-13.5,6.8,-4.6),(-11.2,.9,-2.3),.46,1.1),('fallen_right_1',(13.5,6.4,2.8),(9.6,.22,.3),.56,2.2),('fallen_right_2',(13.4,3.7,6.2),(9.75,.24,8.8),.52,.8),('fallen_near_1',(-11.6,4.0,11.9),(-6.0,.26,8.35),.52,1.4),('fallen_near_2',(12.0,4.3,12.0),(6.7,.26,8.6),.52,.2),('fallen_right_3',(13.5,6.7,-5.2),(11.7,1.78,-2.45),.44,2.0)]
def fallen():                              # only the part a man cannot walk under
    R=[]
    for _,a,b,w,_r in FALLEN:t=max(0,(a[1]-2.2)/(a[1]-b[1]));x0,z0=a[0]+(b[0]-a[0])*t,a[2]+(b[2]-a[2])*t;R.append([round((x0+b[0])/2,2),round((z0+b[2])/2,2),round(math.hypot(b[0]-x0,b[2]-z0)/2,2),round(w/2,2),round(math.atan2(-(b[2]-z0),b[0]-x0),3)])
    return R
CAM=dict(pitch=48,dist=24,fov=46)
def cam(c,t=(0,1.,0)):a=math.radians(c['pitch']);return [round(t[0],3),round(t[1]+c['dist']*math.sin(a),3),round(t[2]+c['dist']*math.cos(a),3)]
def pos(k,p):                              # a point in a kiln's model space (front +X) set in the hall. The same as place() in 10_build.py
    s=k['s'];a=-p[2]*(-1 if k['mirror'] else 1);b=p[0];c,q=math.cos(k['ry']),math.sin(k['ry']);lo=LO[k['model']];return [round((a*c+b*q)*s+k['x'],3),round((p[1]-lo)*s*k['hy']-.06,3),round((-a*q+b*c)*s+k['z'],3)]
MOUTH={'kiln':dict(z=-.006,half=.118,sill=-.405,spring=-.268,x=.385,back=.02),'kilnb':dict(z=.0,half=.090,sill=-.232,spring=-.140,x=.46,back=-.20),'kilnc':dict(z=.017,half=.080,sill=-.315,spring=-.228,x=.37,back=.09)}
def puddles():
    from shapely.geometry import box
    from shapely.ops import unary_union
    g=.08;xs=np.arange(-X,X,g);zs=np.arange(ZB,15,g);x,z=np.meshgrid(xs+g/2,zs+g/2);w=height(x,z)<WATER-.002;R=[]
    U=unary_union([box(xs[i],zs[j],xs[i]+g,zs[j]+g) for j,i in zip(*np.nonzero(w))]).buffer(.12).buffer(-.06)
    for p in(U.geoms if hasattr(U,'geoms') else [U]):
        if p.area<.35:continue
        q=p.buffer(.10).simplify(.035).exterior;c=np.asarray(q.coords)[:-1];i=w&(np.hypot(x-p.centroid.x,z-p.centroid.y)<6)
        R.append(dict(centre=[round(p.centroid.x,2),round(p.centroid.y,2)],area=round(p.area,1),deepest=round(float(WATER-height(np.array([p.representative_point().x]),np.array([p.representative_point().y]))[0]),3),outline=[[round(a,2),round(b,2)] for a,b in c]))
    return sorted(R,key=lambda r:-r['area'])
def anchors():
    KL=[]
    for k in KILNS:
        m=MOUTH[k['model']];h=m['half'];d=[round(math.sin(k['ry']),4),0,round(math.cos(k['ry']),4)];s=k['s'];KL.append(dict(id=k['id'],position=[k['x'],0,k['z']],rotationY=k['ry'],radius=round(kiln_r(k),2),height=round(TOP[k['model']]*s*k['hy']-.06,2),ruined=k['model']=='kilnb',
          mouth=dict(centre=pos(k,(m['x'],(m['sill']+m['spring']+h)/2,m['z'])),sill=pos(k,(m['x'],m['sill'],m['z']))[1],width=round(2*h*s,2),height=round((m['spring']+h-m['sill'])*s*k['hy'],2),direction=d,fire=pos(k,((m['x']+m['back'])/2-.02,m['sill']+.075,m['z'])),light=pos(k,(m['x']+.03,m['spring']+.01,m['z'])),spill=[round(k['x']+d[0]*(kiln_r(k)+1.6),2),0,round(k['z']+d[2]*(kiln_r(k)+1.6),2)]),
          nodes=dict(shell=k['id'],inside=k['id']+'_inside',embers=k['id']+'_embers'),vent=pos(k,(0,{'kiln':.5,'kilnb':.25,'kilnc':.363}[k['model']],0)),steam=[pos(k,(math.cos(a)*RAD[k['model']]*.92,.02,math.sin(a)*RAD[k['model']]*.92)) for a in(-1.2,-.6,.6,1.2)]))
    KL[2]['hole']=dict(position=pos(KILNS[2],(.10,.10,.24)),radius=1.3,note='the dome has fallen in here, toward the hall: firelight and sparks come out of it')
    F=FIGHT;R=[(-6.6,2.2),(-3.0,-1.5),(3.1,-4.4),(4.8,1.8),(1.4,5.9),(-6.2,-4.2),(7.0,4.4),(-3.6,4.6),(4.4,8.0),(-9.4,7.3),(9.4,.6),(7.0,-1.9)]
    D=dict(units='metres, Y up, camera looks toward -Z. rotationY in radians, a piece with its front on +Z is turned by rotationY (three.js rotation.y)',
     fight=dict(centre=[0,0,0],min=[-F['x'],0,-F['z']],max=[F['x'],0,F['z']],floor=0,far_corners_cut=F['cut'],outline=[[-F['x'],F['z']],[F['x'],F['z']],[F['x'],-F['z']+F['cut']],[F['x']-F['cut'],-F['z']],[-F['x']+F['cut'],-F['z']],[-F['x'],-F['z']+F['cut']]],home=[0,0,-4.4],home_rotationY=0,note='clear floor. Nothing in it stands higher than 0.12 m (loose bricks at the torn places). The two far corners are cut off by 3.4 m for the kilns. The ground dips up to 6.6 cm where the rain stands and in the gutter, and never rises above +0.022'),
     hall=dict(min=[-X,0,ZB],max=[X,PLATE,ZF],note='inner faces of the walls'),
     hero_entry=dict(position=[.2,0,15.0],rotationY=math.pi,through=[.2,0,ZF+.25],gap=[DOOR[0],DOOR[1]],into_fight=[.2,0,6.2],note='comes in from the dark yard through the gap in the broken front wall, the great kiln straight ahead'),
     camera=dict(game=dict(pitch=CAM['pitch'],dist=CAM['dist'],fov=CAM['fov'],position=cam(CAM),target=[0,1.,0],yaw=0,note='recommended for the fight: centred on the hero. With the hero in the middle all three kiln mouths are in the picture'),steep=dict(pitch=50,dist=20,fov=46,position=cam(dict(pitch=50,dist=20)),target=[0,1.,0]),
        picture=dict(position=[0,10.4,14.2],target=[0,.3,-3.4],fov=52,note='the angle of design/approved/place-door-glassworks.png: intro or establishing shot'),rule='nothing stands over the fight floor. For a hero anywhere on it, no timber, wall or prop comes between him and the game camera (checked by 25_check.py)'),
     kilns=KL,
     fallen=[dict(name=n_,high=list(a),low=list(b),width=w) for n_,a,b,w,_ in FALLEN],
     gutter=dict(axis_x=DRAIN['x'],from_z=DRAIN['z0'],to_z=DRAIN['z1'],branch_z=DRAIN['bz'],branch_to_x=DRAIN['x1'],width=DRAIN['w'],bottom=round(WATER-DRAIN['deep'],3),grate=[DRAIN['x'],DRAIN['bz']],note='the channel in the paving: always full, its outline is among the puddles'),
     water=dict(level=WATER,note='flat, one height for all. The paving sinks under it by up to 6 cm. The outlines run about 10 cm outside the shore, so their edge is never seen',puddles=puddles()),
     rain=dict(note='the roof is gone over all of this; under the rafters along the walls and close to the kilns it is drier (COLOR_0.a in the files). hiss: where rain meets hot brick and turns to steam',open=dict(min=[-10.4,-12.6],max=[10.4,16]),strings=[dict(position=[x,8.0,z],falls_to=[x,0,z]) for x,z in R],hiss=[KL[i]['steam'][j] for i in range(3) for j in range(4)]+[KL[i]['mouth']['spill'] for i in range(3)]),
     windows=[dict(id=w['id'],wall=w['wall'],centre=[w['c'],round((w['sill']+w['spring']+w['w']/2)/2,2),ZB-.24] if w['wall']=='far' else [(-1 if w['wall']=='left' else 1)*(X+.24),round((w['sill']+w['spring']+w['w']/2)/2,2),w['c']],rotationY=0 if w['wall']=='far' else (math.pi/2 if w['wall']=='left' else -math.pi/2),width=w['w'],sill=w['sill'],spring=w['spring'],apex=round(w['spring']+w['w']/2,2),glass_left=w['left']) for w in WINDOWS],
     blockers=dict(note='circles (x, z, r) and boxes (centre x, z, half width, half depth, rotationY). The structure only; props with "blocks" in props/props.json add their own, listed turned and placed in props/dressing.json',circles=[[k['x'],k['z'],round(kiln_r(k)+.05,2)] for k in KILNS]+[[p[0],p[2],.62] for k in KILNS if k['model']=='kilnc' for q in(.80,1.96,4.31,5.49) for p in[pos(k,(.45*math.cos(q),0,.45*math.sin(q)))]],      # the kilns, and the four buttresses of the left one
       
        boxes=[[0,ZB-.25,X+.5,.42,0],[-X-.25,(ZB+ZF)/2,.42,(ZF-ZB)/2+.5,0],[X+.25,(ZB+ZF)/2,.42,(ZF-ZB)/2+.5,0],[(-X-.5+DOOR[0])/2,ZF+.25,(X+.5+DOOR[0])/2,.36,0],[(X+.5+DOOR[1])/2,ZF+.25,(X+.5-DOOR[1])/2,.36,0],*fallen()]))
    return D
if __name__=='__main__':
    O=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','..','game','vista','assets','glassworks');D=anchors();js=lambda v:json.dumps(v,ensure_ascii=False)
    with open(O+'/anchors.json','w',encoding='utf-8',newline='\n') as f:f.write('{\n'+',\n'.join(f'  {js(k)}: '+(js(v) if not isinstance(v,dict) else '{\n    '+',\n    '.join(f'{js(a)}: '+(js(b) if not(isinstance(b,list) and b and isinstance(b[0],dict)) else '[\n      '+',\n      '.join(map(js,b))+'\n    ]') for a,b in v.items())+'\n  }' if not(isinstance(v,list) and v and isinstance(v[0],dict)) else '[\n    '+',\n    '.join(map(js,v))+'\n  ]') for k,v in D.items())+'\n}\n')
    # the ground one may walk on: the same height as the paving, flat outside
    W=os.environ['W'];g=.4;xs=np.arange(-14,14.01,g);zs=np.arange(-16,18.01,g);x,z=np.meshgrid(xs,zs);y=height(x,z);n=len(xs);I=np.arange(x.size).reshape(x.shape);a,b,c,d=I[:-1,:-1].ravel(),I[1:,:-1].ravel(),I[1:,1:].ravel(),I[:-1,1:].ravel();json.dump(dict(P=np.c_[x.ravel(),y.ravel(),z.ravel()].round(4).tolist(),F=np.r_[np.c_[a,b,c],np.c_[a,c,d]].tolist()),open(W+'/walk.json','w'));print('anchors',len(D['water']['puddles']),'puddles;',[p['area'] for p in D['water']['puddles']])
