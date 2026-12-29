# THE PLAN of the ringers' gallery. All measures stand here: metres, Y up, the game camera looks toward -Z, screen right is +X. python layout.py writes anchors.json, walk.json and says whether the plan holds
import json,math,os
H=10.5                  # half the room, wall to wall (inner face of the boards)
K=17.0                  # the four corners are cut off: |x|+|z| never gets larger
C=K-H                   # where a corner begins on a wall: 6.5
CEIL=7.6                # underside of the ceiling boards
BEAM=.46                # the great beams under it
DADO=1.10               # height of the panelled foot of the walls. What stands before the camera is cut down to this
MID=5.05                # rail over windows and boards
POST=(.40,.34)          # wide, proud of the wall
BAY=2.17                # the inner posts of a long wall
S2=math.sqrt(.5)
def W(id,c,n):n=[n[0],n[1]];return dict(id=id,c=c,n=n,u=[n[1],-n[0]])     # c: middle of the wall on the floor, n: into the room, u: to the right for whoever looks at it from inside
q=K/2;WALLS={w['id']:w for w in(W('n',[0,-H],[0,1]),W('ne',[q,-q],[-S2,S2]),W('e',[H,0],[-1,0]),W('se',[q,q],[-S2,-S2]),W('s',[0,H],[0,-1]),W('sw',[-q,q],[S2,-S2]),W('w',[-H,0],[1,0]),W('nw',[-q,-q],[S2,S2]))}
LONG=2*C;SHORT=(H-C)*math.sqrt(2)
def at(w,u,d=0.,y=0.):w=WALLS[w] if isinstance(w,str) else w;return[w['c'][0]+w['u'][0]*u+w['n'][0]*d,y,w['c'][1]+w['u'][1]*u+w['n'][1]*d]
yaw=lambda w:math.atan2(WALLS[w]['n'][0],WALLS[w]['n'][1])                     # a thing whose front is +Z, turned to look into the room from this wall
# posts: wall and u. The clock has a bay twice as wide. Corner posts stand on the corner between two walls
POSTS=[('n',-BAY),('e',-BAY),('e',BAY),('s',-BAY),('s',BAY),('w',-BAY),('w',BAY)]
CORNERS=[(s*C,-H*1.) for s in(-1,1)]+[(H,-C),(H,C),(C,H),(-C,H),(-H,C),(-H,-C)]
# what fills the bays: window (a pair of shutters twice), board (a blank dark board in a frame), plain, door, clock
BAYS=[('n',-C,-BAY,'window'),('n',-BAY,C,'clock'),('ne',-SHORT/2,SHORT/2,'board'),('e',-C,-BAY,'board'),('e',-BAY,BAY,'window'),('e',BAY,C,'plain'),('se',-SHORT/2,SHORT/2,'board'),('s',-C,-BAY,'plain'),('s',-BAY,BAY,'board'),('s',BAY,C,'plain'),('sw',-SHORT/2,SHORT/2,'board'),('w',-C,-BAY,'board'),('w',-BAY,BAY,'door'),('w',BAY,C,'window'),('nw',-SHORT/2,SHORT/2,'board')]
# shuttered windows: two beside each other in a bay. A window is two leaves; light comes in where leaves and boards no longer meet: slits, from the middle of the window, and how wide they gape
WIN=dict(w=1.16,sill=1.75,head=4.45,gap=1.52,deep=.30)
SLITS=[[(-.575,.018),(-.20,.022),(.0,.052),(.385,.030)],[(-.385,.016),(.0,.040),(.19,.026),(.575,.022)]]
def windows():
    L=[]
    for w,a,b,k in BAYS:
        if k=='window':
            for i,s in enumerate((-1,1)):u=(a+b)/2+s*WIN['gap']/2;L.append(dict(id=f'{w}_{i}',wall=w,u=u,slits=SLITS[i]))
    return L
MOON=[-.58,.44,-.685]    # towards the moon: north-west, low. Only the windows of the walls n and w see it
# the way out: an arch in the west wall, a landing of stone, nine steps down, a second landing, a passage to the north that ends at a barred door
DOOR=dict(wall='w',w=2.6,spring=2.25,apex=3.75,deep=.80)
LAND=dict(x0=-15.3,x1=-H-DOOR['deep'],z0=-2.05,z1=2.05,h=4.3)
STEP=dict(n=9,rise=.17,run=.36)
LOW=-STEP['n']*STEP['rise'];SX=LAND['x0']-STEP['n']*STEP['run']                  # foot of the stair
HALL=dict(x0=-22.2,x1=SX,z0=-2.05,z1=2.05,h=LOW+3.7)
PASS=dict(x0=-22.2,x1=-18.9,z0=-10.6,z1=-2.05,h=LOW+3.7)
def ground(x,z):
    if x>LAND['x0']:return 0.
    if x<=SX:return LOW
    return -STEP['rise']*min(STEP['n'],math.floor((LAND['x0']-x)/STEP['run'])+1)
# lanterns on brackets: name, where the flame burns, which way the bracket sticks out. The two of the near side vanish with their wall when the camera stands behind it, their light stays
LY=3.15;LD=.74
def lan(n,w,u,**o):p=at(w,u,LD,LY);return dict(id=n,flame=[round(v,4) for v in p],wall=w,rotationY=yaw(w),**o)
LANTERNS=[lan('door_s','w',-BAY),lan('door_n','w',BAY),lan('north','n',-BAY),lan('clock','n',C-.34),lan("north_west","nw",SHORT/2-.42),lan('east','e',-BAY),lan('east_near','e',C-.45),lan('west_near','w',.45-C)]
LANTERNS+=[dict(id='south',flame=[-.95,2.36,8.75],wall='floor',rotationY=-.35)]          # on an iron stand before the bench: the big lantern hangs behind the two in front, this is the one that shines on their heads and hands
LANTERNS+=[dict(id='landing',flame=[-13.4,2.55,LAND['z0']+LD],wall='landing',rotationY=0.),dict(id='passage',flame=[PASS['x0']+LD,LOW+2.45,-4.6],wall='passage',rotationY=math.pi/2)]
LANTERNS+=[dict(id='middle',flame=[.3,4.25,-.5],wall='ceiling',rotationY=.3)]                  # the big one on its chain over the ringers' floor: it throws the shadow of every one of them outwards, long over the boards
# the clock keeper's two, on iron stands to the left and to the right before the works: dial, wheels and weights stand in front of the lanterns on the wall, these shine on their faces, and neither stands before the pendulum
LANTERNS+=[dict(id='works',flame=[-.62,2.36,-8.62],wall='floor',rotationY=.2),dict(id='keeper',flame=[4.72,2.36,-8.42],wall='floor',rotationY=.5)]
# the dead hang in the room: a loose ring round the floor the ringers stood on, and three more within it. No two are alike or hang as high, none under a great beam. 1 and 2 hang where the moon comes through the shutters
# where the rope goes through the ceiling, how high the soles hang, which way they look, who
RINGERS=[dict(id='ringer_1',at=[-7.0,-1.32],sole=.24,yaw=.75,who='habit_bare'),dict(id='ringer_2',at=[-1.05,-6.95],sole=.42,yaw=-.45,who='work_a'),dict(id='ringer_3',at=[4.45,-4.25],sole=.86,yaw=.25,who='habit_hood'),dict(id='ringer_4',at=[5.85,1.35],sole=.62,yaw=-1.0,who='habit_old',scale=.97),dict(id='ringer_5',at=[2.95,4.55],sole=.50,yaw=.55,who='work_b'),dict(id='ringer_6',at=[-3.7,3.75],sole=.30,yaw=-.35,who='work_e'),
 dict(id='ringer_7',at=[-3.25,-3.5],sole=.72,yaw=.95,who='habit_dark',scale=1.05),dict(id='ringer_8',at=[2.85,-1.05],sole=.36,yaw=-.70,who='work_c',scale=1.03),dict(id='ringer_9',at=[-2.8,.30],sole=.95,yaw=.10,who='habit_torn',scale=.95),dict(id='ringer_10',at=[6.95,5.75],sole=.44,yaw=-.60,who='work_d',scale=.97)]
# benches: wall, u, length
BENCHES=[('nw',-.55,3.0),('n',-4.33,3.0),('e',-4.33,3.0),('e',4.2,2.7),('s',0.,3.0),('sw',-.4,2.7),('w',-4.35,3.0),('ne',.3,2.7)]
BD=.44;BH=.47
# the clock: an iron frame on oak sleepers. x: its middle, z0: its back, z1: its front
CLOCK=dict(x=1.45,w=3.7,z0=-H+.16,z1=-H+1.12,y0=.34,y1=3.55,dial=[1.45,4.22,1.32])
WEIGHTS=[dict(x=4.42,y=1.42,r=.215,h=1.30),dict(x=4.96,y=2.40,r=.205,h=1.20),dict(x=5.46,y=.98,r=.190,h=1.10),dict(x=6.00,y=1.86,r=.225,h=1.36)];WZ=-H+.62
# what lies behind the panelling. The camera follows the hero to the very wall and then looks over it: a core of rough stone, cut off at the height of the panelled foot. Beyond it there is nothing: the owner wants to see the room and no outside
CORE=(.27,.98);CUT=1.06
def wall_d(x,z):return min((x-w['c'][0])*w['n'][0]+(z-w['c'][1])*w['n'][1] for w in WALLS.values())
def blockers():
    B=[];c=[]
    k=CLOCK;B.append(dict(id='clock',box=[k['x']+.08,(k['z0']+k['z1'])/2+.08,k['w']/2+.20,(k['z1']-k['z0'])/2+.18,0]))
    B.append(dict(id='weights',box=[5.21,WZ-.02,1.10,.36,0]));B.append(dict(id='pendulum',box=[3.62,-H+1.20,.60,.22,0]))
    for i,(w,u,l) in enumerate(BENCHES):p=at(w,u,BD/2+.12);B.append(dict(id=f'bench_{i}',box=[p[0],p[2],l/2,BD/2,yaw(w)]))
    for w,u in POSTS:p=at(w,u,POST[1]/2);B.append(dict(id=f'post_{w}_{u:+.0f}',box=[p[0],p[2],POST[0]/2,POST[1]/2,yaw(w)]))
    for l in LANTERNS:
        if l['wall']=='floor':c.append([l['flame'][0],l['flame'][2],.22])
    for x,z in CORNERS:r=math.hypot(x,z);c.append([x*(1-.08/r),z*(1-.08/r),.30])
    return B,c
def walk():                                  # where the hero may stand: the room, the threshold, stair and passage. He is .24 wide on every side (world.js)
    e=.03;h=H-e;c=C-e*.4;P=[[c,0,-h],[h,0,-c],[h,0,c],[c,0,h],[-c,0,h],[-h,0,c],[-h,0,-c],[-c,0,-h],[0,0,0]];F=[[8,(i+1)%8,i] for i in range(8)]
    def quad(x0,x1,z0,z1,y):k=len(P);P.extend([[x0,y,z0],[x0,y,z1],[x1,y,z1],[x1,y,z0]]);F.extend([[k,k+1,k+2],[k,k+2,k+3]])
    d=DOOR['w']/2-.04;quad(LAND['x1']-.1,-H+.2,-d,d,0.);quad(LAND['x0'],LAND['x1'],LAND['z0']+e,LAND['z1']-e,0.)
    # the stair as a slope: feet and camera glide over it, no step is higher than he can take
    k=len(P);z0,z1=LAND['z0']+.12,LAND['z1']-e;x0,x1=SX,LAND['x0'];P.extend([[x0,LOW,z0],[x0,LOW,z1],[x1,0,z1],[x1,0,z0]]);F.extend([[k,k+1,k+2],[k,k+2,k+3]])
    quad(HALL['x0']+e,HALL['x1'],HALL['z0'],HALL['z1']-e,LOW);quad(PASS['x0']+e,PASS['x1']-e,PASS['z0']+.12,PASS['z1']+.1,LOW);return P,F
def anchors():
    B,c=blockers();r=lambda v:[round(x,4) for x in v]
    cam=dict(pitch=41,dist=19.5,fov=45);a=math.radians(41);f=cam['dist']
    return{'units':'metres, Y up, camera looks toward -Z. rotationY in radians: a piece with its front on +Z is turned by it (three.js rotation.y)',
     'fight':{'centre':[0,0,0],'min':[-8,0,-8],'max':[8,0,8],'radius':8.0,'home':[0,0,-4.2],'home_rotationY':0,'outline':[[C,H],[H,C],[H,-C],[C,-H],[-C,-H],[-H,-C],[-H,C],[-C,H]],'note':'16 by 16 m of bare boards. Ten ringers hang over it, three of them within 4.8 m of the middle: they swing aside and stop nobody. The room itself is 21 by 21 with its corners cut off'},
     'hall':{'half':H,'corner':K,'ceiling':CEIL,'dado':DADO,'walls':[{'id':w['id'],'middle':r(w['c']),'normal':r(w['n'])} for w in WALLS.values()]},
     'hero_entry':{'position':[-13.2,0,0],'rotationY':math.pi/2,'through':[-H,0,0],'into_fight':[-4.6,0,1.2],'note':'up the stair, over the landing, through the arch in the west wall'},
     'way_out':{'door':{'position':[-H,0,0],'width':DOOR['w'],'apex':DOOR['apex']},'landing':LAND,'stair':{'from':[LAND['x0'],0],'to':[round(SX,3),round(LOW,3)],**STEP},'lower':HALL,'passage':PASS,'far_end':[-20.5,round(LOW,3),-9.6],'length_from_centre':round(H+DOOR['deep']+(LAND['x1']-LAND['x0'])+(LAND['x0']-SX)+(SX+20.5)+9.6,1)},
     'camera':{'game':cam,'picture':{'position':[.4,9.6,16.6],'target':[-.1,1.55,-3.2],'fov':44}},
     'lanterns':LANTERNS,'ringers':[{**q,'hole':[q['at'][0],CEIL,q['at'][1]]} for q in RINGERS],'windows':[{**w,'middle':r(at(w['wall'],w['u'],0,(WIN['sill']+WIN['head'])/2)),'width':WIN['w'],'sill':WIN['sill'],'head':WIN['head'],'moon':w['wall'] in('n','w')} for w in windows()],
     'moon':MOON,'clock':{**CLOCK,'weights':[{**w,'z':WZ} for w in WEIGHTS]},'blockers':{'boxes':B,'circles':c}}
if __name__=='__main__':
    import numpy as np
    R=os.environ['R'];A=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../game/vista/assets/ringers/');os.makedirs(A+'props',exist_ok=True);J=anchors();json.dump(J,open(A+'anchors.json','w'),indent=1);P,F=walk();json.dump(dict(P=P,F=F),open(R+'/walk.json','w'))
    for q in RINGERS:print(q['id'],'to the wall',round(wall_d(*q['at']),2),'from the middle',round(max(map(abs,q['at'])),2))
    for i,a in enumerate(RINGERS):
        for b in RINGERS[:i]:d=math.dist(a['at'],b['at']);assert d>3.0,(a['id'],b['id'],d)
        r=math.hypot(*a['at']);assert 2.7<r<9.1 and min(abs(abs(v)-b) for v in a['at'] for b in(BAY,C))>.37,(a['id'],'too near the middle or the wall, or a great beam in the way of the rope',r)
    for b in J['blockers']['boxes']:x,z,hx,hz,t=b['box'];r=max(abs(x)-math.hypot(hx,hz)*.0-abs(hx*math.cos(t))-abs(hz*math.sin(t)),abs(z)-abs(hx*math.sin(t))-abs(hz*math.cos(t)));assert r>8.0 or abs(x)+abs(z)>16,(b,r)
    print('way out',J['way_out']['length_from_centre'],'m, stair foot',round(SX,2),round(LOW,2))
