# The plan of the red canyon court: every measure the build scripts, the anchors and the dressing share. Metres, Y up, the camera looks toward -Z, screen right is +X.
#   python plan.py          writes game/vista/assets/court/anchors.json
import json,math,os,sys,numpy as np
HERE=os.path.dirname(os.path.abspath(__file__));OUT=os.path.normpath(HERE+'/../../../game/vista/assets/court')
FX,FZ=13.,11.                    # half the fighting ground
# ---- the sun. It stands high over the back-left; TRAVEL is the way the light goes
AZ=(.32,math.sqrt(1-.32**2));TAN=math.tan(math.radians(60))
TRAVEL=np.array([AZ[0],-TAN,AZ[1]]);TRAVEL/=np.linalg.norm(TRAVEL)
UT=lambda x,z:(np.asarray(x)*AZ[1]-np.asarray(z)*AZ[0],np.asarray(x)*AZ[0]+np.asarray(z)*AZ[1])     # across the light, along the light
# the edge of the shadow on the floor, taken off the approved picture by hand (x, z): down the right side of the sunlit field, round its tip, and back along the near side
EDGE=[(-4.2,-14.6),(-3.6,-12.9),(-2.7,-12.3),(-2.3,-10.9),(-1.4,-10.6),(-1.1,-9.2),(.2,-8.9),(.7,-7.8),(1.7,-7.7),(2.1,-6.8),(3.3,-6.7),(3.7,-5.5),(4.7,-5.4),(5.0,-4.2),(5.7,-3.9),(5.9,-2.7),(7.2,-2.5),(7.5,-1.4),(8.4,-1.1),(8.6,.4),(9.2,.7),(9.35,2.0),(9.6,2.9),(10.3,3.4),(10.5,4.7),(11.0,5.9)]
BACK=[(11.0,5.9),(8.9,6.7),(8.2,7.5),(6.6,7.9),(5.6,9.0),(3.9,9.9),(2.9,11.1),(1.4,11.6),(.3,12.4),(-1.3,12.7),(-3.2,13.9),(-5.5,14.3),(-9,16.6),(-14,18.9)]   # thrown by the rock bridge high above
_u,_t=UT(*np.array(EDGE).T);_u=np.maximum.accumulate(_u+np.arange(len(_u))*1e-4)
def LIT(u):                      # how far along the light the first shadow reaches, by u: what stands there may not be higher than this lets it
    return np.interp(u,np.r_[-90,-25,-21,-18.9,-14.8,-10.6,_u[0]-.6,_u,_u[-1]+.35,_u[-1]+1.5,90],np.r_[60,60,10,6,-6,-17.6,-16.2,_t,_t[-1]+7,30,30])
def HMAX(x,z):u,t=UT(x,z);return TAN*(LIT(u)-t)
# ---- the buildings
BAY=3.70;OPEN=2.72;SPR,APX=2.35,4.02      # an arcade bay, its opening, springing and apex
TOP=5.15;PAR=5.85;DEPTH=4.2               # the roof terrace, the parapet, how deep the arcade is
BZ=-13.4;RX=15.4                          # faces of the back and the right arcade
BACK_BAYS=[-3.10+BAY*i for i in range(5)];BACK_X=(-5.2,RX)
RIGHT_BAYS=[-9.70+BAY*i for i in range(5)];RIGHT_Z=(BZ,9.0)
PASS_B=2;PASS_R=2                         # the bays that open into the rock: the wheels come through
PASS_LEN=9.                               # how far those ways go in
GATE=dict(x=-9.6,z=-14.5,w=8.6,h=10.2,open=4.4,spring=3.9,apex=7.3,depth=2.6,inner=3.3,ispring=2.7,iapex=4.7)
LX=-15.6;LEFT_Z=(-13.7,2.0);LEFT_BAYS=[-11.40+BAY*i for i in range(4)]          # the left building: four arches and what is left of the storey over them; from there to the front only a broken wall
LEFT_UP=-17.45                            # face of that upper storey, set back behind a gallery
LZ=[2.0,2.9,3.5,4.1,5.2,5.9,6.8,8.4,10.4,12.2,13.6];LH=[4.7,4.3,3.4,3.1,2.9,2.1,1.7,1.5,1.0,1.2,.8]
NZ=13.5;NX=[-15.8,-13.5,-11,-9.2,-7.4,-5.2,-3.9,-3.2,4.4,5.0,6.4,8.6,10.6,12.8,14.4,16.4];NH=[1.0,1.25,.95,1.15,.85,1.05,.6,.15,.15,.6,1.0,.8,1.15,1.3,1.7,2.2]     # the near wall, broken where the hero comes in
ENTRY=(.6,16.8)
# ---- the canyon: plan lines of the foot of the rock, walked with the court on the right-hand side of the traveller (front faces the court)
CLIFF=[(-36,-27),(-26,-23.6),(-19.5,-21.6),(-16.4,-20.6),(-15.7,-18.8),(-17.8,-16.4),(-21.5,-14.0),(-23.6,-8),(-23.0,-1),(-24.6,7),(-25.6,15),(-28,23),(-33,32)]        # the near side of the road, round the corner, then down the left side
PROM=[(32,36),(27.5,26),(25.0,15),(23.6,8),(24.4,1.6),(21.5,.2),(21.3,-4.8),(23.0,-7),(22.6,-13),(20.6,-18.2),(15,-19.4),(9.5,-18.9),(4,-19.9),(-.8,-19.7),(-4.2,-20.2),(-6.0,-22.2),(-5.4,-26),(-4.5,-32)]   # up the right side, along the back, round the corner into the road
ROAD_END=[(-1,-25.5),(-6,-27.6),(-11,-28.6),(-18,-31),(-26,-34),(-36,-38)]          # where the road bends away to the left: it keeps the gate in the shade
BRIDGE_Y=45.0                    # underside of the rock bridge that throws the near shadow
# ---- sand: tongues [centre x, z, half length, half width, turn, height, sharp side]. Placed after the picture; low inside the fight
DUNES=[(-12.6,-6.6,7.6,2.2,-.10,.40),(-15.0,-9.9,3.6,3.4,.2,.62),(-9.8,-9.8,4.2,1.1,-.12,.24),(-12.2,1.6,6.6,1.8,.16,.38),(-9.9,4.5,7.0,1.35,.24,.38),(-5.4,7.4,4.6,.85,.24,.25),(-13.6,6.4,4.6,2.4,.30,.50),(-13.6,11.6,4.4,1.9,.10,.40),(-5.4,11.8,4.2,1.0,.05,.22),
 (-9.6,-14.6,4.2,2.6,.0,.36),(3.0,-13.1,9.6,.85,.0,.30),(9.8,-12.6,4.6,1.2,.05,.42),(14.4,-9.6,1.4,3.8,.0,.46),(13.9,-1.6,1.7,4.4,.08,.44),(14.6,4.6,1.3,3.8,.0,.40),(12.8,11.6,4.2,1.5,-.15,.42),(4.2,12.2,4.4,1.1,-.05,.20),
 (10.6,-7.6,2.8,1.1,.35,.07),(-2.6,-5.6,3.2,.85,.16,.06),(8.2,8.6,2.6,.8,.3,.06),
 (12.9,.2,1.5,.8,.5,.22),(-12.6,-4.4,1.5,.7,.3,.30),(-10.2,11.0,2.2,.75,.1,.26),(-6.0,-12.6,1.6,.8,.2,.34),(12.2,8.4,1.7,.8,-.4,.26),(5.4,11.6,1.3,.7,.3,.24)]
SAND_FALLS=[dict(id='left_wall',top=[-15.2,5.24,-11.9],to=[-14.40,.62,-11.7],width=1.7),dict(id='left_top',top=[-17.0,9.42,-12.0],to=[-16.6,5.2,-12.0],width=1.7,note='from the top of the upper storey onto the gallery, over the edge of which left_wall goes on'),dict(id='left_wall_thin',top=[-15.15,5.52,-1.5],to=[-14.45,.42,-1.4],width=.6),dict(id='right_a',top=[15.05,5.34,-3.2],to=[14.45,.55,-3.2],width=1.0),dict(id='right_b',top=[15.1,5.16,-1.0],to=[14.5,.5,-1.0],width=.5),dict(id='gate_side',top=[-13.55,10.15,-14.2],to=[-13.4,.45,-13.6],width=.9),dict(id='rim',top=[-6.2,13.0,-21.6],to=[-6.0,5.5,-19.4],width=1.4,note='from the ledge above the gate onto the arcade roof')]
CAMERA=dict(game=dict(pitch=44,dist=24,fov=48,yaw=0),picture=dict(position=[-8.6,11.8,24.6],target=[2.2,.4,-2.6],fov=52))
def cam():
    g=CAMERA['game'];a=math.radians(g['pitch']);p=[0,round(1+g['dist']*math.sin(a),3),round(g['dist']*math.cos(a),3)]
    return dict(game=dict(g,position=p,target=[0,1,0],note='centred on the hero at all times'),picture=dict(CAMERA['picture'],note='the angle of the approved picture, for stills'))
def anchors():
    G=GATE;f3=lambda v:[round(float(x),3) for x in v];a=0.
    solids=[dict(id='gate_left',shape='box',at=[G['x']-(G['w']/2+G['open']/2)/2,G['z']-1.6],half=[(G['w']/2-G['open']/2)/2,1.75]),dict(id='gate_right',shape='box',at=[G['x']+(G['w']/2+G['open']/2)/2,G['z']-1.6],half=[(G['w']/2-G['open']/2)/2,1.75]),dict(id='left_wall',shape='box',at=[LX-.30,-.2],half=[.80,14.]),dict(id='near_wall_left',shape='box',at=[-9.8,NZ+.5],half=[6.3,.62]),dict(id='near_wall_right',shape='box',at=[10.4,NZ+.5],half=[6.0,.62]),dict(id='right_end',shape='box',at=[16.2,11.4],half=[.6,2.3]),dict(id='corner_tower',shape='box',at=[15.1,-13.05],half=[1.75,1.6]),dict(id='gate_pier',shape='box',at=[-5.5,-13.75],half=[.42,.45]),dict(id='back_blind',shape='box',at=[BACK_BAYS[3],BZ-.35],half=[OPEN/2,.25]),dict(id='right_blind',shape='box',at=[RX+.35,RIGHT_BAYS[3]],half=[.25,OPEN/2])]     # the blind ones: bays with a wall and a grille in them
    ed=[BACK_X[0]]+[b for c in BACK_BAYS for b in(c-OPEN/2,c+OPEN/2)]+[RX]
    for i in range(0,len(ed),2):solids.append(dict(id=f'back_pier_{i//2}',shape='box',at=[(ed[i]+ed[i+1])/2,BZ-.30],half=[(ed[i+1]-ed[i])/2,.75]))
    ed=[BZ]+[b for c in RIGHT_BAYS for b in(c-OPEN/2,c+OPEN/2)]+[RIGHT_Z[1]]
    for i in range(0,len(ed),2):solids.append(dict(id=f'right_pier_{i//2}',shape='box',at=[RX+.30,(ed[i]+ed[i+1])/2],half=[.75,(ed[i+1]-ed[i])/2]))
    solids[-1].update(at=[RX+.05,solids[-1]['at'][1]],half=[.5,solids[-1]['half'][1]])
    for s in solids:s['at']=f3(s['at']);s['half']=f3(s['half'])
    bx=BACK_BAYS[PASS_B];rz=RIGHT_BAYS[PASS_R]
    ways=[dict(id='gate',**{'from':[-10.6,0,-24.5]},mouth=[G['x'],0,-13.6],into=[-6.4,0,-7.6],width=G['inner'],height=4.6,note='the tall arch in the back-left corner; the road through the rock lies behind it'),dict(id='back_arch',**{'from':f3([bx,0,BZ-DEPTH-PASS_LEN+1])},mouth=f3([bx,0,BZ+.4]),into=f3([bx-.4,0,-7.5]),width=2.5,height=3.1,note='a dark way into the rock behind the middle arch of the back row'),dict(id='right_arch',**{'from':f3([RX+DEPTH+PASS_LEN-1,0,rz])},mouth=f3([RX-.4,0,rz]),into=f3([8.8,0,rz+.8]),width=2.5,height=3.1,note='the same behind the middle arch of the right row')]
    c=cam();
    return dict(units='metres, Y up, camera looks toward -Z, screen right +X. rotationY in radians (three.js rotation.y)',
     fight=dict(centre=[0,0,0],size=[2*FX,2*FZ],floor=0,note='open ground: nothing higher than .40 m (sand) or .17 m (loose stones) stands inside. The tops of the flagstones lie at y 0 or up to .05 under it'),
     hero_entry=dict(position=[ENTRY[0],round(.12,3),ENTRY[1]],rotationY=round(math.pi,4),into_fight=[.4,0,9.6],note='through the breach in the near wall'),
     camera=c,
     sun=dict(travel=[round(float(v),4) for v in TRAVEL],elevation=60,azimuth='from the back-left: the light goes toward +Z and a little toward +X',cast_box=dict(min=[-36,-1,-40],max=[33,62,34]),note='travel is the way the light goes. The rim of the rock, canyon.glb up to 60 m, and canyon_bridge at 45 m must throw shadow, or the picture is lost: the shadow camera has to reach up to them',
      edge=[list(p) for p in EDGE],near_edge=[list(p) for p in BACK[:-1]],lit_note='edge and near_edge: the border of the sunlit field on the floor (x, z), from the gate down to its tip on the right and back along the near side'),
     sand_falls=SAND_FALLS,ways_in=ways,solids=solids,
     perches=[dict(id='left_upper',position=[-18.0,8.20,-6.2],rotationY=.3),dict(id='left_roof',position=[-15.85,5.62,2.35],rotationY=-.75),dict(id='left_wall_low',position=[-16.1,1.79,6.3],rotationY=.15),dict(id='right_ruin',position=[16.45,8.96,-8.4],rotationY=2.9),dict(id='gate_top',position=[-6.0,10.58,-14.8],rotationY=-1.1)],
     walk='walk.glb: floor of the court at y 0, the arcades, the three ways in and the ramp to the entry. Not drawn. The sand (up to .40 m in the fight) lies above it and slows nobody')
def write(A,path):
    def dump(o,ind=0):
        if isinstance(o,dict) and ind<1:return '{\n'+',\n'.join('  '*(ind+1)+json.dumps(k)+': '+dump(v,ind+1) for k,v in o.items())+'\n}'
        if isinstance(o,list) and o and isinstance(o[0],dict):return '[\n'+',\n'.join('    '+json.dumps(v) for v in o)+'\n  ]'
        return json.dumps(o)
    open(path,'w',newline='\n').write(dump(A)+'\n')
if __name__=='__main__':os.makedirs(OUT,exist_ok=True);write(anchors(),OUT+'/anchors.json');print('anchors written')
