# The plan of the Reliquary Ossuary: every measure the build scripts and the anchors share. Metres, Y up, camera looks toward -Z, screen right +X.
# az is the bearing seen from the middle of the floor, in degrees: 0 = far side (-Z), +90 = right (+X), 180 = the camera side. A piece that looks at the middle has rotationY = -az.
#   python layout.py          writes game/vista/assets/ossuary/anchors.json
import json,math,os
OUT=os.path.normpath(os.path.dirname(os.path.abspath(__file__))+'/../../../game/vista/assets/ossuary')
R=11.0                            # the fight disc, flat at y 0
RINGS=[0,1.32,2.16,3.02,3.86,4.74,5.58,6.46,7.30,8.18,9.04,9.94,10.72,11.12,11.94,12.80]   # joints between the rings of tiles; the narrow one (10.72 to 11.12) is the edge of the fight
FR=12.75                          # front of the low tier: bone shelves under a long stone ledge
LEDGE=dict(y=1.28,nose=12.60,back=13.55)          # its top carries the jars
WR=13.62                          # face of the wall above, set back behind the ledge
PIERS=[-130,-110,-90,-70,-50,-30,-10,10,30,50,70,90,110,130]
PIER=dict(r=13.18,w=1.00,h=5.05)  # bundled shafts; the two outermost are broken off
TALL={-90:5.9,-70:6.6,-50:6.6,-30:6.6,-10:6.6,10:6.6,30:6.6,50:6.6,70:6.6,90:6.1}   # on the far half they go up into the dark and carry arches
STUMP={-130:1.62,130:2.05}
PH=lambda q:TALL.get(q,PIER['h'])
# the wall arches between the tall piers, how much of each half still stands (left of the bay, right of it): 1 = up to the top
ARCH={-80:(.35,.7),-60:(1,.45),-40:(1,1),-20:(1,1),0:(1,1),20:(1,1),40:(1,.55),60:(.62,1),80:(.8,.3)}
BAYS=list(range(-120,121,20))     # one between every two piers
OPEN=dict(w=3.44,spring=3.30,apex=5.35,base=LEDGE['y'])   # the pointed recess of a bay, full of bones
SHRINE=dict(spring=2.60,apex=5.62)                 # the bay in the middle is higher: the great window stands in it
CORBEL=[(-30,3.30),(-10,3.75),(10,3.95),(30,3.20),(50,3.60),(-50,3.85),(-70,3.10),(70,3.30),(90,3.75),(-90,3.60),(110,2.80),(-110,2.90),(-30,4.70),(30,4.55),(70,4.75),(-70,4.45)]     # carved brackets on the piers that carry a jar: bearing, top
SHELF=[2.04,2.78,3.52]            # tops of the thin stone shelves in it
PARA=dict(y=.98,front=12.80,back=13.50)           # the low wall on the camera side
GATE=dict(az=180.,w=2.5,r=17.55,steps=5,rise=.17,tread=.36,r0=12.95,spring=1.20,apex=2.55)
GTOP=GATE['steps']*GATE['rise']
# what each bay holds, chosen by hand, left to right. low: the rows of the low tier (three compartments); rows: from the ledge up; S skulls, E ends of long bones with skulls on them, U standing long bones with skulls on them
BAY={-120:dict(low='UEU',rows='S',kind='torn'),-100:dict(low='EUS',rows='EUES',kind='fallen'),-80:dict(low='UUE',rows='SEUS'),-60:dict(low='ESU',rows='UES',kind='root'),-40:dict(low='SUE',rows='EUSE'),-20:dict(low='USU',rows='SESE'),
     0:dict(low='S-S',rows='SSSS',kind='shrine'),20:dict(low='UES',rows='ESUS'),40:dict(low='EUU',rows='USES'),60:dict(low='SEU',rows='EUSE'),80:dict(low='UU E'.replace(' ',''),rows='--ES',kind='niche'),100:dict(low='USE',rows='SUES'),120:dict(low='EUE',rows='U',kind='torn')}
HB=[-180,-150,-143,-138,-133,-128,-124,-119,-114,-109,-100,100,106,112,118,124,129,134,139,145,150,180]
HY=[0,0,1.1,1.6,2.5,2.4,3.4,3.9,5.0,5.7,5.95,5.95,5.8,6.0,4.6,4.3,3.0,3.1,1.8,1.2,0,0]     # how high the wall still stands, by bearing
def P(az,r,y=0.):a=math.radians(az);return [round(r*math.sin(a),3),round(y,3),round(-r*math.cos(a),3)]
def face(az):t=-math.radians(az);return round(math.atan2(math.sin(t),math.cos(t)),4)
CAMERA=dict(game=dict(pitch=47,dist=19,fov=46,yaw=0,position=[0,round(1+19*math.sin(math.radians(47)),3),round(19*math.cos(math.radians(47)),3)],target=[0,1.0,0],note='recommended for the fight: follows the hero, 19 m back. Closer than the crypt (24 m): the room is tight. Wide enough that the jars on the far ledge stay in the picture from the middle of the floor'),
  steep=dict(pitch=50,dist=19,fov=42,position=[0,round(1+19*math.sin(math.radians(50)),3),round(19*math.cos(math.radians(50)),3)],target=[0,1.0,0]),
  picture=dict(position=[0,12.6,18.4],target=[0,1.0,1.3],fov=54,note='the angle of design/approved/place-hand-reliquary-ossuary.png: intro or establishing shot'),
  rule='nothing hangs over the disc; the canopy of roots on the far half keeps outside r 12 and above y 5. Between bearings 145 and 215 nothing solid is higher than 2.4 m at r 13, so that the hero stays in sight at the near edge')
def ledges():
    L=[]
    for b in BAYS:
        d=math.degrees(OPEN['w']/2/13.1);L.append(dict(id=f'ledge_{b}',kind='ledge',bay=b,**{'from':P(b-d,12.95,LEDGE['y']),'to':P(b+d,12.95,LEDGE['y'])},height=LEDGE['y'],depth=.85))
    for i,(a,b) in enumerate(((133,146),(146,159),(159,171),(189,201),(201,214),(214,227))):L.append(dict(id=f'parapet_{i+1}',kind='parapet',**{'from':P(a,13.15,PARA['y']),'to':P(b,13.15,PARA['y'])},height=PARA['y'],depth=.6))
    return L
def anchors(blockers=()):
    g=GATE;z0=g['r0']+g['tread']*g['steps']
    return dict(units='metres, Y up, camera looks toward -Z. rotationY in radians, a piece with its front on +Z is turned by rotationY (three.js rotation.y)',
      fight=dict(centre=[0,0,0],radius=R,floor=0,home=[0,0,-7.5],home_rotationY=0,centre_piece=dict(prop='reliquary_shattered',position=[0,0,0],radius=1.32,height=2.27,note='the shattered reliquary the Hand came from stands in the middle of the disc. It is a prop of its own: leave it as a thing to run round, or let the first blow scatter it'),note='flat and free to r 11; the hero can stand as far as r 12.35 where no pedestal is'),
      hero_entry=dict(position=P(g['az'],z0+1.15,round(GTOP,3)),rotationY=face(g['az']),foot_of_stair=P(g['az'],g['r0']-.35),into_fight=P(g['az'],R-1.3),note='has come through the carved gate and goes down five steps, the camera behind him'),
      stair=dict(bearing=g['az'],width=g['w'],bottom=P(g['az'],g['r0']),top=P(g['az'],z0,round(GTOP,3)),steps=g['steps'],rise=g['rise'],tread=g['tread']),
      arch=dict(position=P(g['az'],g['r'],round(GTOP,3)),width=g['w'],spring=g['spring'],apex=g['apex'],note='the carved gate at the end of the passage; behind it the way has fallen in. Heights above the step it stands on'),
      camera=CAMERA,ledges=ledges(),
      piers=[dict(id=f'pier_{p}',bearing=p,position=P(p,PIER['r']),radius=round(PIER['w']/2,2),height=STUMP.get(p,PH(p))) for p in PIERS],
      wall=dict(low_front=FR,ledge=LEDGE,face=WR,recess=OPEN,shelves=SHELF,height=5.95,shrine_recess=SHRINE),
      corbels=[dict(bearing=q,position=P(q,12.42,y)) for q,y in CORBEL],
      blockers=list(blockers))
def write(A):
    def dump(o,ind=0):
        if isinstance(o,dict) and ind<2:return '{\n'+',\n'.join('  '*(ind+1)+json.dumps(k)+': '+dump(v,ind+1) for k,v in o.items())+'\n'+'  '*ind+'}'
        if isinstance(o,list) and o and isinstance(o[0],dict):return '[\n'+',\n'.join('  '*(ind+1)+json.dumps(v) for v in o)+'\n'+'  '*ind+']'
        return json.dumps(o)
    os.makedirs(OUT,exist_ok=True);open(OUT+'/anchors.json','w',newline='\n').write(dump(A)+'\n')
if __name__=='__main__':
    f=OUT+'/anchors.json';old=json.load(open(f)) if os.path.exists(f) else {};A=anchors(old.get('blockers',()));write(A);print(len(A['ledges']),'ledges',len(A['blockers']),'blockers (place.mjs writes them)')
