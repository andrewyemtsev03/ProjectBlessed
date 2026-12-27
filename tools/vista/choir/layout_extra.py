# The parts of the anchors that follow from the plan: outline of the water, cameras, braziers.
import math
import layout as L
def outline():
    o=[]
    for i in range(96):
        az=-180+i*3.75;r=L.WR+.12
        o.append([v for j,v in enumerate(L.P(az,r)) if j!=1])
    # the stair: the water ends under its second step
    s=L.STAIR;o=[p for p in o if abs((math.degrees(math.atan2(p[0],-p[1]))-s['az']+180)%360-180)>9]
    a=math.radians(s['az']);d=(math.sin(a),-math.cos(a));t=(-d[1],d[0]);r=s['r0']+.75;w=s['w']/2+.1
    k=min(range(len(o)),key=lambda i:-(( math.degrees(math.atan2(o[i][0],-o[i][1]))-s['az'])%360))
    mouth=[[round(d[0]*q+t[0]*e,3),round(d[1]*q+t[1]*e,3)] for q,e in ((L.WR+.12,-w),(r,-w),(r,w),(L.WR+.12,w))]
    o=o[k+1:]+o[:k+1];b=lambda p:(math.degrees(math.atan2(p[0],-p[1]))-s['az'])%360
    o.sort(key=b);mouth.sort(key=lambda p:0);return mouth_in(o,mouth)
def mouth_in(o,m):  # o runs clockwise from just after the stair to just before it
    q=lambda a,b:math.hypot(a[0]-b[0],a[1]-b[1])
    if q(o[-1],m[0])>q(o[-1],m[3]):m=m[::-1]
    return o+m
def cam(pitch,dist,fov,look=(0,1.0,0)):
    a=math.radians(pitch);return dict(pitch=pitch,dist=dist,fov=fov,position=[look[0],round(look[1]+dist*math.sin(a),3),round(look[2]+dist*math.cos(a),3)],target=list(look))
CAMERA=dict(game=dict(cam(44,24,48),yaw=0,note='recommended for the fight: follows the hero, 24 m back. Wide enough that the far piers, the arcade and the springing of the vault stay in the picture. With pitch 50 and fov 36 only the floor and the foot of the far wall are seen'),
 steep=cam(50,24,36),picture=dict(position=[0,12.6,19.6],target=[0,1.6,-3.2],fov=46,note='the angle of design/approved/choir-sunken-crypt.png: intro or establishing shot'),
 rule='nothing stands above the fight disc, and nothing higher than 1.0 m stands on the camera side between bearings 140 and 220')
BRAZIERS=[dict(position=[round(v,3) for v in L.P(L.STAIR['az']+s*8.6,L.STAIR_R1+.9,L.STAIR_TOP)],rotationY=0,note='head of the stair, optional') for s in (-1,1)]+[dict(position=L.P(p,L.PR,h),rotationY=0,note='on the broken pier beside the stair, optional: a wide low bowl') for p,h in L.STUMP.items()]
