# The numbers the others need: game/vista/assets/field/anchors.json, out of plan.py. Run it again after the plan has changed (build.sh does)
import json,os,sys,numpy as np
import plan as p
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../game/vista/assets/field/')
h=lambda x,z:round(float(p.soft(np.array([float(x)]),np.array([float(z)]))[0]),3)
at=lambda x,z:[round(float(x),3),h(x,z),round(float(z),3)]
def cam(t,pitch,dist,fov,yaw=0,lift=1.):
    a,b=np.radians(pitch),np.radians(yaw);c=[t[0],lift,t[2]];return dict(pitch=pitch,dist=dist,fov=fov,yaw=yaw,position=[round(float(v),3) for v in (c[0]+np.sin(b)*np.cos(a)*dist,c[1]+np.sin(a)*dist,c[2]+np.cos(b)*np.cos(a)*dist)],target=c)
def dirn(b,e):b,e=np.radians(b),np.radians(e);return [round(float(v),4) for v in (np.sin(b)*np.cos(e),np.sin(e),-np.cos(b)*np.cos(e))]
ring=lambda R,n=72:[[round(float(R(i*360/n)*np.sin(np.radians(i*360/n))),3),round(float(-R(i*360/n)*np.cos(np.radians(i*360/n))),3)] for i in range(n)]
g=cam([0,0,0],50,18.5,36);road=p.spline(p.TRACKS[1][3],4.)[::-1]
A=dict(units='metres, Y up, camera looks toward -Z, screen right is +X. rotationY in radians, a piece with its front on +Z is turned by rotationY (three.js rotation.y). bearing: degrees, 0 far (-Z), 90 right (+X)',
 fight=dict(centre=[0,0,0],radius=p.FIGHT,floor=0,home=[0,0,-7.5],home_rotationY=0,note='walk.glb reaches to r 12.0. The soil lies within 10 cm of y 0 in there, the deepest ruts at -0.09'),
 hero_entry=dict(position=[0,0,10.0],rotationY=round(np.pi,4),note='he came up the foot path through the wheat from +Z, facing the post'),
 blockers=[dict(name='post',position=[0,0,0],radius=.32,height=3.2),dict(name='cart',position=[9.0,0,2.0],radius=1.55,height=1.5,note='circle round the overturned cart; take the outline of the prop once it stands'),dict(name='cart_hay',position=[7.6,0,2.9],radius=.9,height=.6,soft=True,note='loose hay in front of the cart, may be walked through')],
 post=dict(position=at(0,0),lean=dict(toward_bearing=300,degrees=8),note='straw lies thick round its foot in the soil itself'),
 cart=dict(position=at(9,2),last_track_from=[5.6,4.6],note='the tracks "last_round" end at it; loose straw is painted round it within 2.6 m'),
 fire_ring=dict(inner=12.0,outer=13.5,inner_edge=ring(lambda b:11.95),eaten_to=ring(lambda b:float(p.eaten(b))),tongues=[dict(line=[[round(float(v),3) for v in q] for q in p.spline(P,.5)],width=w) for P,w in p.TONGUES],note='ash lies between inner and eaten_to, 5 degrees a point starting at bearing 0, clockwise from above. Fire creeps best along eaten_to and down the tongues: that is where the wheat stands half eaten'),
 wind=dict(toward=list(p.WIND),note='the wheat models lean to their own +X; turned this way they lean with the wind and towards the moon side'),
 moon=dict(bearing=45,seen=dirn(45,10),light=dirn(45,27),note='directions TOWARDS the moon. seen: where it hangs, just over the rise. light: the same side but higher, so that the shadow of the post reaches the lower left as in the picture and does not cross the whole circle'),
 rise=dict(position=at(*p.RISE),farmhouse=dict(position=at(*p.HOUSE),rotationY=round(float(np.radians(-28)),4)),tree=dict(position=at(*p.TREE)),fence=[at(*q) for q in [(38,-70),(43,-67.5),(48.5,-66),(53,-62.5),(56,-55),(62.5,-51.5),(69,-50),(77,-46),(86,-41)]],road=[at(*q) for q in road],note='farmhouse and tree stand on soil that is level to 0.4 m under them. fence: a line that follows the top of the rise, broken where the road comes in'),
 lanes=[dict(name=n,width=w,line=[at(*q) for q in p.spline(P,2.)]) for n,P,w,_ in p.LANES],
 camera=dict(game=dict(**g,note='centred on the hero. These numbers stand on the middle of the circle'),picture=dict(position=[-5.4,6.6,17.2],target=[1.6,-.2,-3.0],fov=50,note='the approved picture, about')),
 stubble=[dict(position=[x,0,z],length=l,width=w,burnt=b) for x,z,l,w,_,b in p.STUBBLE])
def write(A):
    f=lambda v:json.dumps(v,ensure_ascii=False);o=[]
    for k,v in A.items():
        if isinstance(v,dict):o.append(f' {f(k)}: {{\n'+',\n'.join(f'  {f(a)}: '+('[\n'+',\n'.join('   '+f(q) for q in b)+']' if isinstance(b,list) and b and isinstance(b[0],dict) else f(b)) for a,b in v.items())+'\n }')
        elif isinstance(v,list):o.append(f' {f(k)}: [\n'+',\n'.join('  '+f(q) for q in v)+'\n ]')
        else:o.append(f' {f(k)}: {f(v)}')
    open(OUT+'anchors.json','w',encoding='utf-8',newline='\n').write('{\n'+',\n'.join(o)+'\n}\n')
if __name__=='__main__':write(A);print('rise',A['rise']['position'],'house',A['rise']['farmhouse']['position'],'tree',A['rise']['tree']['position'],os.path.getsize(OUT+'anchors.json'))
