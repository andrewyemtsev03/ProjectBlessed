# The flesh of a withered arm below the wrist: bones, wasted muscles and tendons as strands beside each other, with dead skin drawn over them. Gives a radius for every height and angle round the arm's own middle line.
#   section(A,ys,NA) -> R (heights x angles, metres), M (how strongly the skin hangs loose there)      A: an arm of arms.json; its "body" says how this one differs
# Angles: 90 the back of the arm (+Z, where the elbow points), 270 the side of the palm (-Z, the hollow of the elbow), 180 the thumb's side. Lengths in parts of the forearm (elbow to wrist = 1), heights from the elbow, up to the hand is plus.
import numpy as np
from scipy.interpolate import PchipInterpolator as PI
from scipy.ndimage import gaussian_filter as G,gaussian_filter1d as G1,grey_closing
# name: kind (b bone, m muscle, t tendon), then height, angle, distance from the middle, thickness
S={
 'core fore':('c',[[-.10,90,.010,.080],[.02,90,.0,.088],[.2,0,.0,.098],[.45,0,0,.080],[.72,0,0,.062],[1.1,0,0,.062]]),
 'core upper':('c',[[-2.2,0,0,.125],[-1,0,0,.108],[-.6,0,0,.092],[-.3,0,0,.078],[-.12,90,.008,.074],[.04,90,.01,.080]]),
 'olecranon':('b',[[-.115,92,.075,.030],[-.055,92,.118,.046],[-.005,90,.130,.047],[.05,86,.118,.036],[.14,78,.102,.028]]),
 'ulna':('b',[[.04,86,.112,.034],[.25,68,.100,.030],[.5,52,.082,.027],[.8,36,.076,.026],[1.05,28,.080,.028]]),
 'radius':('b',[[.0,196,.075,.045],[.10,186,.085,.038],[.4,160,.080,.032],[.75,162,.072,.032],[1.05,168,.080,.034]]),
 'epi thumb':('b',[[-.17,186,.072,.026],[-.055,184,.112,.040],[.0,182,.116,.038],[.07,178,.098,.030]]),
 'epi little':('b',[[-.24,356,.070,.026],[-.06,358,.124,.042],[-.01,0,.126,.038],[.06,2,.105,.030]]),
 'brachioradialis':('m',[[-.24,198,.062,.030],[-.05,202,.100,.044],[.13,206,.136,.062],[.27,208,.126,.060],[.45,208,.092,.036],[.6,206,.078,.020],[.95,204,.074,.012]]),
 'extensors':('m',[[.0,150,.090,.034],[.12,140,.118,.054],[.26,132,.116,.058],[.45,124,.088,.036],[.62,116,.074,.021],[.95,104,.066,.013]]),
 'flexors':('m',[[-.03,346,.110,.034],[.12,334,.130,.060],[.26,326,.128,.064],[.46,314,.092,.042],[.64,302,.074,.022],[.95,290,.068,.012]]),
 'flexor ulnaris':('m',[[.0,4,.118,.034],[.16,12,.124,.050],[.32,10,.110,.044],[.55,2,.082,.026],[.95,352,.080,.015]]),
 'palmaris':('t',[[.16,282,.060,.030],[.34,276,.086,.028],[.48,272,.082,.020],[.7,270,.074,.013],[1.0,268,.068,.012]]),
 'biceps':('m',[[-2.0,278,.080,.07],[-1.05,274,.090,.062],[-.72,271,.112,.076],[-.48,269,.126,.080],[-.32,267,.108,.054],[-.20,265,.092,.026],[-.08,260,.092,.0145],[.04,250,.078,.012],[.12,244,.06,.01]]),
 'brachialis':('m',[[-2.0,204,.05,.05],[-1.2,206,.070,.040],[-.85,208,.080,.036],[-.55,212,.092,.046],[-.32,216,.090,.044],[-.12,226,.076,.028],[.0,236,.05,.02]]),
 'triceps long':('m',[[-2.0,50,.09,.08],[-1.1,56,.106,.078],[-.75,62,.116,.076],[-.48,66,.102,.050],[-.28,78,.092,.026],[-.08,90,.100,.022]]),
 'triceps side':('m',[[-2.0,130,.09,.07],[-1.0,132,.104,.066],[-.62,130,.112,.060],[-.4,122,.100,.038],[-.22,108,.092,.022],[-.08,94,.098,.020]])}
def section(A,ys,NA):
 b=A['body'];L=b.get('L',2.8);EL=b.get('elbow',A['elbow']);t=(ys-EL)/L;th=(np.arange(NA)+.5)/NA*2*np.pi;tk=np.interp(t,*zip(*b.get('thick',[[0,1]])));tw=np.radians(G1(np.interp(t,*zip(*b.get('twist',[[0,0]]))),12));K=b.get('kinds',{});V=[];st=dict(S);st.update({n:(v[0],v[1]) for n,v in b.get('more',{}).items()});kx=b.get('soft',.012)
 for n,(kind,q) in st.items():
  if n in b.get('without',[]):continue
  q=np.array(q,float);k=K.get(kind,1)*b.get('each',{}).get(n,1);a=np.unwrap(np.radians(q[:,1]));x=PI(q[:,0],q[:,2]*np.cos(a))(np.clip(t,q[0,0],q[-1,0]));z=PI(q[:,0],q[:,2]*np.sin(a))(np.clip(t,q[0,0],q[-1,0]));r=PI(q[:,0],q[:,3])(np.clip(t,q[0,0],q[-1,0]))
  gone=np.maximum(np.maximum(q[0,0]-t,t-q[-1,0]),0)     # past its ends it sinks away
  if kind!='c':x,z=x*(.55+.45*k) if kind=='m' else x,z*(.55+.45*k) if kind=='m' else z
  r=r*k;ph=th[None]-tw[:,None];x,z,r=x[:,None],z[:,None],r[:,None];pr=x*np.cos(ph)+z*np.sin(ph);off=np.abs(x*np.sin(ph)-z*np.cos(ph));V.append(pr+np.sqrt(np.maximum(r*r-off*off,0))-1.6*np.maximum(off-r,0)-1.5*gone[:,None])
 V=np.array(V);m=V.max(0);R=m+kx*np.log(np.exp((V-m)/kx).sum(0));R=R-kx*.7
 # dead skin spans from ridge to ridge and sinks between them only in part
 deg=NA/360;tight=G(grey_closing(R,size=(1,int(46*deg)),mode='wrap'),[4,5*deg],mode=['nearest','wrap']);h=b.get('drawn',.38);R=R*(1-h)+np.maximum(R,tight)*h
 return R*tk[:,None]*L
