# The plan of the Sunken Crypt Choir: every measure the build scripts and the anchors share. Metres, Y up, camera looks toward -Z, screen right +X.
# az is the bearing seen from the middle of the floor, in degrees: 0 = far side (-Z), +90 = right (+X), 180 = the camera side.
#   python layout.py          writes game/vista/assets/choir/anchors.json
import json,math,os,sys
OUT=os.path.normpath(os.path.dirname(os.path.abspath(__file__))+'/../../../game/vista/assets/choir')
WATER=.085                      # surface of the water; the fight floor is y=0
R=11.0                          # the fight disc
KERB=11.5                       # a ring of kerb stones closes it
PR,PSH,PCAP=13.70,1.50,4.95      # ring of piers: radius of their centres, of a shaft, height of the top of the capitals
PL1=(2.15,.50);PL2=(1.80,.86)   # two steps of a pier's foot: radius, height
WR=16.2                         # inner face of the wall
SILL,NW,NSPR,NAPX,ND=.60,1.80,2.40,3.50,1.00  # wall niches: height of the sill, width, springing, apex, depth
LEDGE=(.35,.72)                 # the candle ledge under the niches, along the whole wall: height, how far its edge stands out from the wall
CORN=(3.80,4.10,.55)            # cornice above the arcade: underside, top, how far it stands out
STR2=6.55                       # upper string course, the vault leaves the wall here
PIERS=[-157.5,-112.5,-67.5,-22.5,22.5,67.5,112.5,157.5]
STUMP={-157.5:.98,157.5:.90}    # the two on the camera side are broken off
BAYS=[-90,-45,0,45,90]
BAYN={-90:'left',-45:'window',0:'far',45:'farright',90:'right'}
STEP=2.55/WR*180/math.pi        # niche to niche
WIN=dict(az=-45,sill=4.75,w=3.3,spring=7.55,apex=10.3)
STAIR=dict(az=174.,w=4.4,r0=13.7,rise=.16,tread=.42,n=14,y0=-.12,land=3.6)
BREAK=(-113.,113.)               # beyond these bearings the wall is broken down so that the camera looks in
def P(az,r,y=0.):a=math.radians(az);return [round(r*math.sin(a),3),round(y,3),round(-r*math.cos(a),3)]
def face(az):                   # rotationY of a piece at bearing az that looks at the middle
    t=-math.radians(az);return round(math.atan2(math.sin(t),math.cos(t)),4)
PIER_NICHE=dict(w=1.26,sill=.86,spring=2.68,apex=3.56,depth=.80)
def pier_face(p):               # the near ones are turned a little to the camera
    return {-112.5:62.,112.5:-62.}.get(p,-p)     # degrees, rotationY
def wall_niches():
    L=[]
    for b in BAYS:
        for i in range(4):
            az=b+(i-1.5)*STEP
            if az<BREAK[0]+3 or az>BREAK[1]-4:continue
            L.append((f'wall_{BAYN[b]}_{i+1}',az))
    return L
STAIR_TOP=STAIR['y0']+STAIR['rise']*STAIR['n']
STAIR_R1=STAIR['r0']+STAIR['tread']*(STAIR['n']-1)
def seg(id,a,b,depth,kind,**k):return dict(id=id,**{'from':a,'to':b},height=a[1],depth=depth,kind=kind,**k)
def ledges():
    L=[]
    for p in PIERS:
        c=P(p,PR)
        if p in STUMP:
            for i in range(12):
                a,b=math.radians(i*30),math.radians(i*30+30);r=1.96
                L.append(seg(f'pier_{p}_foot_{i+1}',[round(c[0]+r*math.sin(a),3),PL1[1],round(c[2]+r*math.cos(a),3)],[round(c[0]+r*math.sin(b),3),PL1[1],round(c[2]+r*math.cos(b),3)],.34,'pier_foot',pier=p))
            continue
        f=pier_face(p)
        for i in range(12):     # step 1 goes all round; where the niche is the saint stands behind it
            a,b=math.radians(f+i*30-15),math.radians(f+i*30+15);r=1.96
            L.append(seg(f'pier_{p}_foot_{i+1}',[round(c[0]+r*math.sin(a),3),PL1[1],round(c[2]+r*math.cos(a),3)],[round(c[0]+r*math.sin(b),3),PL1[1],round(c[2]+r*math.cos(b),3)],.34,'pier_foot',pier=p,at_niche=i==0))
    for b in BAYS:              # the long ledge above the arcade, in pieces of about 1.3 m between the wall shafts
        for i in range(8):
            a0=b-18+i*4.5;a1=a0+4.5
            if a0<BREAK[0] or a1>BREAK[1]:continue
            L.append(seg(f'cornice_{b}_{i+1}',P(a0,WR-.20,CORN[1]),P(a1,WR-.20,CORN[1]),.34,'cornice',bay=b))
    for n,az in wall_niches():  # the long ledge under the sill, in front of each saint
        d=NW/2/WR*180/math.pi*.8
        L.append(seg(f'sill_{n}',P(az-d,WR-LEDGE[1]+.12,LEDGE[0]),P(az+d,WR-LEDGE[1]+.12,LEDGE[0]),.34,'niche_sill',niche=n))
    for p in PIERS:             # on top of the capitals, toward the room: light here climbs the ribs
        if p in STUMP:continue
        c=P(p,PR);f=pier_face(p)
        for i,m in enumerate((-52,0,52)):
            a,b=math.radians(f+m-19),math.radians(f+m+19);r=PSH+.10;L.append(seg(f'pier_{p}_capital_{i+1}',[round(c[0]+r*math.sin(a),3),PCAP,round(c[2]+r*math.cos(a),3)],[round(c[0]+r*math.sin(b),3),PCAP,round(c[2]+r*math.cos(b),3)],.28,'capital',pier=p,note='a few candles here light the ribs from below'))
    w=WIN['w']/2-.2;d=w/WR*180/math.pi
    L.append(seg('window_sill',P(WIN['az']-d,WR-.05,WIN['sill']-.12),P(WIN['az']+d,WR-.05,WIN['sill']-.12),.45,'window_sill',note='snow and rubble lie here: hardly any candles'))
    return L
FLOATS=[(-7.9,-9.2),(-3.4,-11.6),(-1.0,-12.6),(2.2,-10.4),(3.6,-12.9),(6.9,-9.6),(9.6,-8.9),(10.9,-7.3),(11.8,-2.2),(10.2,-1.0),(9.3,2.6),(11.9,1.6),(-10.9,-1.6),(-9.8,.9),(-11.9,1.4),(-9.0,4.6),(-7.6,6.8),(-10.0,7.7),(-5.6,8.9),(7.1,7.9),(8.9,6.4),(10.3,8.0),(5.8,9.6),(-2.8,11.9),(4.6,-14.3),(-13.6,-1.0),(13.9,.8),(14.4,-1.6),(-6.4,-7.3),(7.6,-6.0),(-9.6,-4.2),(-12.9,-8.6),(12.6,-8.7),(-3.0,-14.4),(0.6,-14.6),(8.8,-11.9)]
DRIPS=[(-52,11.7,10.6),(-31,11.8,9.7),(-22.5,11.55,11.2),(-9,12.1,12.6),(3,12.2,12.9),(14,12.0,12.2),(22.5,11.5,11.6),(38,12.1,12.5),(52,12.0,12.4),(67.5,11.6,10.4),(-67.5,11.6,9.6),(-6,15.6,7.6),(17,15.5,7.9),(33,15.6,7.4),(58,15.6,7.7),(80,15.6,7.2),(-80,15.6,7.0),(-58,15.6,7.3)]
OPEN=[(-2.1,-3.4),(3.3,-1.2),(-4.6,2.7),(1.4,4.9),(6.2,-4.4),(-6.8,-1.9),(5.1,6.6),(-.6,8.3)]   # out of the open crown of the dome, above the picture
def anchors():
    c=P(WIN['az'],WR,(WIN['sill']+WIN['apex'])/2);tgt=[0,WATER,0]
    v=[t-q for t,q in zip(tgt,c)];l=math.sqrt(sum(x*x for x in v));v=[round(x/l,4) for x in v]
    n=[dict(id=k,kind='wall',position=P(az,WR+.36,SILL),rotationY=face(az),width=NW,height=round(NAPX-SILL,2),spring=round(NSPR-SILL,2),depth=ND,fits='figure about 1.95 m tall, base within 1.40 x 0.80',bearing=round(az,2)) for k,az in wall_niches()]
    for p in PIERS:
        if p in STUMP:continue
        q=P(p,PR);f=math.radians(pier_face(p));q=[round(q[0]+math.sin(f)*(PSH-.40),3),PIER_NICHE['sill'],round(q[2]+math.cos(f)*(PSH-.40),3)]
        n.append(dict(id=f'pier_{p}',kind='pier',position=q,rotationY=round(f,4),width=PIER_NICHE['w'],height=round(PIER_NICHE['apex']-PIER_NICHE['sill'],2),spring=round(PIER_NICHE['spring']-PIER_NICHE['sill'],2),depth=PIER_NICHE['depth'],fits='figure about 1.95 m tall, base within 1.00 x 0.70',bearing=p))
    s=STAIR;import layout_extra as X
    A=dict(units='metres, Y up, camera looks toward -Z. rotationY in radians, a piece with its front on +Z is turned by rotationY (three.js rotation.y)',
     water=dict(level=WATER,note='flat, one surface. The stone under it: 0 inside the fight disc, +0.03 to -0.06 outside it, with three deeper sumps at the foot of the wall. The outline runs a little inside the wall and under the first steps, so its edge is never seen',outline=X.outline()),
     fight=dict(centre=[0,0,0],radius=R,floor=0,home=[0,0,-8.8],home_rotationY=0,pillar_ring=dict(radius=5.3,covers=18,first_bearing=0,step=20,note='18 cover slabs lie on this ring, one every 20 degrees, first one at the far side. A pillar (r 0.82) comes up in the middle of a slab when a0 in ARENA.pillars is a multiple of 20 degrees; slabs are 1.84 x 1.85 m')),
     hero_entry=dict(position=P(s['az'],STAIR_R1+1.5,round(STAIR_TOP,3)),rotationY=face(s['az']),foot_of_stair=P(s['az'],s['r0']-.6,-.03),into_fight=P(s['az'],R-1.2,0),note='comes down the stair with the camera behind him, the Lady straight ahead across the water'),
     stair=dict(bearing=s['az'],width=s['w'],bottom=P(s['az'],s['r0'],s['y0']),top=P(s['az'],STAIR_R1,round(STAIR_TOP,3)),steps=s['n'],rise=s['rise'],tread=s['tread']),
     camera=X.CAMERA,
     window=dict(id='west_window',position=c,rotationY=face(WIN['az']),width=WIN['w'],height=round(WIN['apex']-WIN['sill'],2),sill=WIN['sill'],spring=WIN['spring'],apex=WIN['apex'],arch='two centred: each side is a circle of radius arch_radius around a point on the springing line',arch_radius=round(((WIN['w']/2)**2+(WIN['apex']-WIN['spring'])**2)/WIN['w'],3),depth=1.35,splay='inside the tracery the jambs open from 3.3 m to 4.54 m at the face of the wall, with three shafts in them',plane='position lies on the inner face of the wall; set the tracery 0.45 m behind it (local z = -0.45), a rebate is cut there',broken_side='right half as the camera sees it (local +x)',
       shaft=dict(source=c,target=tgt,direction=v,elevation_deg=round(math.degrees(math.asin(-v[1])),1),width_at_window=[WIN['w'],round(WIN['apex']-WIN['sill'],2)],note='free of stone from the opening to the middle of the floor')),
     niches=n,candle_ledges=ledges(),
     floating_candles=[dict(position=[x,WATER,z],in_fight=math.hypot(x,z)<R) for x,z in FLOATS],
     braziers=X.BRAZIERS,
     drips=[dict(position=P(a,r,y),falls_to=P(a,r,WATER),kind='vault') for a,r,y in DRIPS]+[dict(position=[x,14.,z],falls_to=[x,WATER,z],kind='open_crown',note='starts above the picture') for x,z in OPEN])
    return A
def write(A):                    # one line per entry of a list
    def dump(o,ind=0):
        if isinstance(o,dict) and ind<2:return '{\n'+',\n'.join('  '*(ind+1)+json.dumps(k)+': '+dump(v,ind+1) for k,v in o.items())+'\n'+'  '*ind+'}'
        if isinstance(o,list) and o and isinstance(o[0],dict):return '[\n'+',\n'.join('  '*(ind+1)+json.dumps(v) for v in o)+'\n'+'  '*ind+']'
        return json.dumps(o)
    open(OUT+'/anchors.json','w',newline='\n').write(dump(A)+'\n')
if __name__=='__main__':
    os.makedirs(OUT,exist_ok=True);sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));A=anchors();write(A);print(len(A['niches']),'niches',len(A['candle_ledges']),'ledges')
