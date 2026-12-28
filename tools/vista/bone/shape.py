# From a generation as it lies there to the thing as the game holds it. Every function takes points (n,3) of the raw file and gives them back in metres, in the file's own frame. The thick and the thin mesh go through the same one, so that nothing slips between them.
import numpy as np
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((np.asarray(x)-a)/(b-a),0,1))
def run(t,K):
 """a length made of pieces with a scale of their own, the joints between them soft: K=[(from,scale),..]"""
 g=np.linspace(-.6,.6,4801);s=np.full(len(g),K[0][1],float);w=.014
 for (a,k),(b,l) in zip(K,K[1:]):s+=(l-k)*ss(b-w,b+w,g)
 Y=np.concatenate([[0],np.cumsum((s[1:]+s[:-1])/2*np.diff(g))]);return lambda x:np.interp(x,g,Y)
# THE LONGSWORD. Raw: the point to -z, the guard along y (its middle at .118), thin in x. The hilt is made for a fist of .42 m, the steel is drawn out more than it is widened. FIT: height in the grown sword -> the same place on his own (metres)
_y=run(0,[(-.6,4.5),(-.285,6.5),(-.15,7.4)]);_y0=_y(-.341)
def longsword(P):
 t=-P[:,2];x=P[:,1]-.1180;z=-P[:,0];wide=4.0-.7*ss(-.43,-.405,t)+3.2*ss(-.292,-.245,t)+.4*ss(-.15,-.02,t);thick=4.0-1.1*ss(-.43,-.405,t)+.9*ss(-.292,-.25,t);return np.stack([x*wide,_y(t)-_y0,z*thick],1)
SWORD_FIT=dict(y=[-.67,-.30,.275,.63,1.03,5.82],his=[-.153,-.060,.135,.185,.265,1.118])
# THE OTHER THREE lie in their generations as the sword does: the far end to -z, the edges along y, the flat along x. A weapon is: where the middle of the grip lies, how long, how wide and how thick every piece becomes, and FIT: height in the grown one -> the same place on his own, with his half width and half thickness there (measured on assets/weapons and assets/shrine/props/torch.glb)
def _weapon(mid,zero,long,wide,thick):
 y=run(0,long);o=y(zero);w,k=(lambda t,K=np.array(K,float):np.interp(t,K[:,0],K[:,1]) for K in(wide,thick))
 def f(P):t=-P[:,2];return np.stack([(P[:,1]-mid)*w(t),y(t)-o,-P[:,0]*k(t)],1)
 return f,lambda t:float(y(t)-o)
# the torch: a trunk of about 4 m, its grip as thick as every other one
torch,torch_at=_weapon(.0927,-.316,[(-.6,3.4),(-.392,3.2),(-.246,4.45)],[(-.49,3.3),(-.40,3.05),(-.25,3.05),(-.19,3.9),(.5,3.95)],[(-.49,3.0),(-.40,2.85),(-.25,2.85),(-.19,3.9),(.5,3.95)])
TORCH_FIT=dict(y=[torch_at(t) for t in(-.49,-.386,-.246,.168,.215,.43,.49)],his=[-.193,-.066,.062,.308,.33,.471,.514],hy=[-.193,-.115,.0,.135,.25,.29,.31,.335,.385,.435,.485,.514],hx=[.021,.020,.0225,.020,.022,.030,.045,.056,.056,.049,.040,.020],hz=[.018,.016,.0205,.020,.022,.034,.052,.058,.056,.054,.048,.028])
# the dagger: about 3 m, a sword for anybody else
dagger,dagger_at=_weapon(.1165,-.343,[(-.6,2.2),(-.431,2.45),(-.255,2.6),(-.143,3.42)],[(-.49,1.85),(-.27,1.85),(-.215,2.75),(-.15,2.9),(-.10,3.3),(.5,3.3)],[(-.49,1.80),(-.28,1.80),(-.22,2.3),(-.12,2.3),(-.06,2.9),(.5,2.9)])
DAGGER_FIT=dict(y=[dagger_at(t) for t in(-.49,-.431,-.255,-.185,-.143,.49)],his=[-.0815,-.058,.045,.055,.064,.358],hy=[-.0815,-.07,-.055,.040,.050,.058,.066,.074,.20,.29,.325,.345,.358],hx=[.012,.018,.018,.018,.047,.048,.040,.0235,.0215,.019,.015,.008,.001],hz=[.010,.014,.015,.015,.015,.015,.010,.004,.005,.005,.005,.004,.001])
# the Thorn-iron blade: about 7 m, a grip for two of the giant's fists: the right one at the origin under the guard, the left one LEFT below it
thornblade,thorn_at=_weapon(.1118,-.3225,[(-.6,4.5),(-.431,6.2),(-.283,7.45)],[(-.49,4.9),(-.42,4.75),(-.30,4.6),(-.25,6.9),(.5,6.9)],[(-.49,4.8),(-.42,4.6),(-.30,4.5),(-.25,3.9),(-.10,3.4),(.5,3.3)])
THORN_LEFT=.44
THORN_FIT=dict(y=[thorn_at(t) for t in(-.49,-.431,-.283,-.20,.49)],his=[-.41,-.265,.10,.25,1.345],hy=[-.41,-.36,-.27,-.255,.06,.10,.16,.24,.34,.44,.54,.74,.94,1.04,1.14,1.24,1.345],hx=[.02,.062,.050,.024,.024,.20,.28,.318,.322,.30,.25,.247,.201,.194,.089,.040,.002],hz=[.02,.062,.050,.024,.024,.030,.048,.051,.054,.054,.054,.057,.049,.032,.024,.020,.002])
FIT={'torch':TORCH_FIT,'dagger':DAGGER_FIT,'thornblade':THORN_FIT}
# THE ARM. Raw: the shoulder at +z, the fingers to -z, the back of the hand to +x, the thumb down (-y): a left one. It leaves here as a right one, in the frame of his own arm bone: the shoulder joint at the origin, +Y down to the hand, +X the back of the hand, +Z the side of the thumb. The left arm is made of the same generation, with other proportions and another turn of the upper arm, and stays a right one until pack.py turns it over.
from scipy.interpolate import PchipInterpolator as _P
MID=np.array([(-.49,0,.150),(-.45,0,.153),(-.39,.004,.155),(-.33,.002,.143),(-.27,0,.141),(-.21,0,.143),(-.15,.001,.139),(-.097,.003,.135),(-.04,.004,.138),(.03,.003,.143),(.10,.002,.146),(.17,.001,.142),(.25,0,.146),(.5,0,.146)])
# his shoulder joint, the point of the elbow and the wrist (behind the rope), raw
ROOT,EL,WR=-.42,-.097,.231
_a=run(0,[(-.6,1.15),(-.435,1.98),(-.097,2.0),(.222,2.45)]);_a0=_a(ROOT);height=lambda t:_a(t)-_a0
# how much wider than raw: narrow where it comes out from under his coat, a ball at the shoulder, thin where bone lies bare, thick in the bellies
WIDE={'r':[(-.49,.30),(-.462,.80),(-.42,1.40),(-.385,1.66),(-.325,1.52),(-.25,1.64),(-.18,1.58),(-.135,1.58),(-.095,1.64),(-.045,1.66),(.01,1.70),(.07,1.58),(.13,1.42),(.165,1.46),(.205,1.70),(.25,2.05),(.31,2.42),(.5,2.42)],'l':[(-.49,.30),(-.462,.80),(-.42,1.38),(-.385,1.62),(-.325,1.50),(-.24,1.68),(-.18,1.60),(-.135,1.58),(-.095,1.64),(-.045,1.64),(.015,1.74),(.075,1.60),(.13,1.42),(.165,1.46),(.205,1.70),(.25,2.05),(.31,2.42),(.5,2.42)]}
# how it is turned about its length (degrees): the point of the elbow lies on the back of the hand in the generation, but his elbow bends toward (-.5,.86) in x,z, so the point belongs to (.5,-.86); and the knuckles belong in one line along z
TURN={'r':[(-.49,-44),(-.30,-46),(-.15,-50),(-.07,-50),(.05,-30),(.14,-6),(.21,7),(.5,7)],'l':[(-.49,-30),(-.30,-36),(-.15,-48),(-.07,-50),(.05,-30),(.14,-6),(.21,7),(.5,7)]}
_f=lambda K:(lambda K:(lambda c:lambda t:c(np.clip(t,K[0,0],K[-1,0])))(_P(K[:,0],K[:,1])))(np.array(K,float));_mid=[_f(MID[:,[0,k]]) for k in(1,2)];_wide={k:_f(v) for k,v in WIDE.items()};_turn={k:_f(v) for k,v in TURN.items()}
# the ball of the shoulder sits a little outside and on top of his own, not in his ribs
_out=_f([(-.49,-.02),(-.46,-.005),(-.40,.026),(-.30,.026),(-.17,.006),(-.10,.0),(.01,.012),(.09,.008),(.20,0),(.5,0)])
_g=np.linspace(-.6,.6,2401);middle=lambda y:np.interp(y,_a(_g)-_a0,_out(_g))
def arm(P,side='r'):
 from flesh import bellies
 t=-P[:,2];x=P[:,0]-_mid[0](t);z=-(P[:,1]-_mid[1](t));k=_wide[side](t);r=np.radians(_turn[side](t));c,s=np.cos(r),np.sin(r);return bellies(np.stack([(x*c-z*s)*k+_out(t),_a(t)-_a0,(x*s+z*c)*k],1),side,middle,float(height(.175)))
# the joints of the hand, raw: root, middle, last joint, tip
HAND=dict(thumb=[(-.004,.1165,-.2452),(-.004,.0761,-.2808),(-.001,.0427,-.3160),(-.013,.0092,-.3581)],index=[(.014,.1187,-.3334),(.0149,.1078,-.4050),(-.0013,.1035,-.4428),(-.0166,.0978,-.4700)],middle=[(.011,.1569,-.3356),(.0131,.1577,-.4137),(-.0046,.1534,-.4558),(-.0196,.1491,-.4860)],ring=[(.0065,.1955,-.3264),(-.0054,.2033,-.3920),(-.0312,.2003,-.4333),(-.0486,.1934,-.4570)],pinky=[(.001,.2250,-.3017),(-.0116,.2437,-.3503),(-.0353,.2489,-.3885),(-.0628,.2446,-.4215)])
SHAPES={'longsword':longsword,'torch':torch,'dagger':dagger,'thornblade':thornblade,'arm-r':arm,'arm-l':lambda P:arm(P,'l'),'asis':lambda P:P}
