# From a generation as it lies there to the thing as the game holds it. Every function takes points (n,3) of the raw file and gives them back in metres, in the file's own frame. The thick and the thin mesh go through the same one, so that nothing slips between them.
import numpy as np
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((np.asarray(x)-a)/(b-a),0,1))
def run(t,K):
 """a length made of pieces with a scale of their own, the joints between them soft: K=[(from,scale),..]"""
 g=np.linspace(-.6,.6,4801);s=np.full(len(g),K[0][1],float);w=.014
 for (a,k),(b,l) in zip(K,K[1:]):s+=(l-k)*ss(b-w,b+w,g)
 Y=np.concatenate([[0],np.cumsum((s[1:]+s[:-1])/2*np.diff(g))]);return lambda x:np.interp(x,g,Y)
# THE LONGSWORD. Raw: the point to -z, the guard along y, thin in x. The hilt is made for a fist of .42 m, the steel is drawn out more than it is widened. FIT: height in the grown sword -> the same place on his own (metres), and how wide and thick his own is there
_y=run(0,[(-.6,5.2),(-.155,7.4)]);_y0=_y(-.355)
def longsword(P):
 t=-P[:,2];x=P[:,1]-.1324;z=-(P[:,0]-np.interp(t,[-.49,0,.49],[0,.0018,.002]));Y=_y(t)-_y0
 wide=4.4+.5*ss(-.32,-.28,t)+1.4*ss(-.15,-.02,t);thick=4.2-.3*ss(-.32,-.27,t)-1.15*ss(-.13,.02,t);return np.stack([x*wide,Y,z*thick],1)
SWORD_FIT=dict(y=[-.70,-.262,.286,.70,1.04,5.82],his=[-.153,-.060,.135,.185,.265,1.118])
# THE ARM. Raw: the shoulder at +z, the fingers to -z, the back of the hand to +x, the thumb down (-y): a left one. It leaves here as a right one, in the frame of his own arm bone: the shoulder joint at the origin, +Y down to the hand, +X the back of the hand, +Z the side of the thumb.
# MID: where the middle of it runs (height z, x, y). ROLL: the generation has the point of the elbow on the back of the hand; his elbow bends toward (-.5,.86) in x,z, so the point belongs to (.5,-.86), and the knuckles belong in one line along z
MID=np.array([(-.49,-.012,.121),(-.45,-.012,.1225),(-.39,-.004,.125),(-.33,.012,.1245),(-.27,.027,.1185),(-.21,.036,.1165),(-.15,.040,.1155),(-.09,.040,.1165),(-.03,.034,.1195),(.03,.031,.1225),(.09,.032,.1245),(.15,.029,.1265),(.21,.023,.1275),(.28,.031,.139),(.343,.040,.151),(.40,.042,.153),(.5,.042,.153)])
_a=run(0,[(-.6,1.75),(-.36,2.0),(-.07,2.1),(.235,2.6)]);_a0=_a(-.40);height=lambda t:_a(t)-_a0
def arm(P,mirror=True):
 t=-P[:,2];x=P[:,0]-_mid(t,1);z=-(P[:,1]-_mid(t,2));k=1.75+.65*ss(-.40,-.20,t)+.10*ss(-.10,.08,t)-.10*ss(.12,.20,t)+.20*ss(.215,.27,t);r=np.radians(-75+102*ss(-.02,.215,t));c,s=np.cos(r),np.sin(r);return np.stack([(x*c-z*s)*k,_a(t)-_a0,(x*s+z*c)*k],1)
from scipy.interpolate import PchipInterpolator as _P
_mids=[None]+[_P(MID[:,0],MID[:,k]) for k in(1,2)];_mid=lambda t,k:_mids[k](np.clip(t,-.49,.5))
# the joints of the hand, raw: root, middle, last joint, tip. The generation grew a sixth finger on the palm side of the little one: SIXTH, cut off by sculpt.py
HAND=dict(thumb=[(.023,.105,-.245),(.042,.0644,-.3002),(.067,.0355,-.3291),(.079,.004,-.368)],index=[(.058,.1115,-.3415),(.070,.1049,-.4055),(.060,.0991,-.4418),(.055,.092,-.476)],middle=[(.048,.1504,-.3426),(.054,.1504,-.4152),(.043,.1474,-.4553),(.037,.142,-.492)],ring=[(.028,.1848,-.3357),(.0265,.1906,-.3974),(.009,.1867,-.436),(.0005,.176,-.472)],pinky=[(.0045,.2098,-.3195),(-.0017,.2264,-.3658),(-.020,.2311,-.4013),(-.038,.223,-.435)])
SIXTH=[(-.030,.193,-.283),(-.047,.2071,-.3137),(-.0575,.2129,-.3369),(-.069,.2206,-.3600),(-.074,.2245,-.3831),(-.0845,.2233,-.4005),(-.090,.222,-.412)]
SHAPES={'longsword':longsword,'arm':arm,'asis':lambda P:P}
