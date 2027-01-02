# THE WATCHER'S SEAT, out over the drowned face.   python watch_seat.py <works> <plain>      then works.mjs .. watch_seat
#   0: the middle of the deck's front edge, on its boards. +z: out over the water. The ring's middle is at z 3.7; the water 2.12 below the boards, and the white weight hangs a hand over it
import sys,os
me1=os.path.dirname(os.path.abspath(__file__));sys.argv=[os.path.join(me1,'ford.py'),sys.argv[1],sys.argv[2],'-'];exec(open(os.path.join(me1,'ford.py'),encoding='utf8').read())
R=rnd(601);L=[];RZ=3.7;RR=.64;WATER=-2.12
# two old trunks, their tails on the deck under a load of cut stone, for they carry a man nine feet out
for s in(-1,1):L+=log('beams',even(smooth(even(np.array([V(s*.50,.13,-1.75),V(s*.47,.12,0),V(s*.44,.17,1.8),V(s*.40,.24,3.15)]),.2),2),.16),np.linspace(.135,.095,len(even(smooth(even(np.array([V(s*.50,.13,-1.75),V(s*.47,.12,0),V(s*.44,.17,1.8),V(s*.40,.24,3.15)]),.2),2),.16))),R,K=10)
L+=pole((-.82,.31,-1.30),(.84,.30,-1.34),.06,R,'beams');L+=pole((-.78,.30,-.80),(.80,.31,-.78),.055,R,'beams')
st=[]
for x,y,z,w,tr in((-.43,None,-1.06,.46,.2),(.05,None,-1.05,.50,2.1),(.50,None,-1.07,.44,4.0),(-.18,1,-1.05,.42,1.2),(.30,1,-1.06,.38,5.1)):# each as broad as w, resting on the poles or on those under it
    q=dict(boulder(R,.5,.72,1.));P=q['P']@rot('y',tr).T;q['N']=(q['N']@rot('y',tr).T).astype('f4');P=(P-(P.max(0)+P.min(0))/2)*(w/max(np.ptp(P[:,0]),np.ptp(P[:,2])));base=.345 if y is None else .345+.72*min(np.ptp(m[:,1]) for m in st);P=P+np.array([x,base-P[:,1].min(),z]);st.append(P);q['P']=P.astype('f4');q['node']='stones';q['skin']='reef';q['U']=(q['U']*.3).astype('f4');q['C']=(np.ones_like(P)*R.uniform(.85,1.1)).astype('f4');L.append(q)
al=np.concatenate(st)
for x in(-.34,.06,.42):
    C=[(x,.27,-1.46),(x,.30,-1.38)]
    for z in np.linspace(-1.34,-.77,9):m=al[(abs(al[:,0]-x)<.07)&(abs(al[:,2]-z)<.07)];C.append((x+.01*math.sin(z*9),(m[:,1].max() if len(m) else .34)+.022,z))
    C=np.array(C+[(x,.30,-.72),(x,.27,-.66)]);C[2:-2,1]=np.maximum(C[2:-2,1],np.convolve(np.pad(C[2:-2,1],1,'edge'),[.25,.5,.25],'valid'));L.append(cord([tuple(c) for c in C],.021,R))
for s in(-1,1):
    for z in(-1.32,-.79):L.append(lash(V(s*.485,.16,z),(0,0,1),.15,R,4,.03))
# he goes out on split sticks, trodden pale in the middle
for i,z in enumerate(np.arange(-.10,3.02,.155)):
    if i in(13,):continue
    t=z/3.15;q=pole((-.60+R.normal()*.03,.285+.085*max(0,t)**2,z+R.normal()*.012),(.60+R.normal()*.03,.285+.085*max(0,t)**2,z+R.normal()*.012),.069*R.uniform(.9,1.1),R,'walk',.01,7,.22)
    for p in q:p['C']=(p['C']*(.88+.34*np.exp(-(p['P'][:,0:1]/.26)**2))).astype('f4')
    L+=q
for s in(-1,1):L.append(cord([(s*.52,.34,z) if i%2 else (s*.56,.24,z) for i,z in enumerate(np.arange(-.14,2.95,.078))],.011,R,step=.05,K=4))
# the chair: bent wood, a low round back, a seat plaited of cord, hollowed by all who sat in it
y0=.30;Z0,Z1=1.62,2.24;h=.47
for s in(-1,1):L+=pole((s*.36,y0,Z1),(s*.33,y0+h+.30,Z1+.02),.034,R,'chair');L+=pole((s*.34,y0,Z0),(s*.31,y0+h+.18,Z0-.06),.036,R,'chair');L+=pole((s*.345,y0+h,Z0-.02),(s*.335,y0+h,Z1+.03),.030,R,'chair');L+=pole((s*.35,y0+.15,Z0),(s*.35,y0+.17,Z1),.020,R,'chair')
for z in(Z0,Z1):L+=pole((-.36,y0+h-.01,z),(.36,y0+h,z),.030,R,'chair')
g=np.linspace(0,np.pi,19);back=lambda r,y,up:np.stack([np.cos(g)*r,y+up*np.sin(g)**2,Z0+.28-np.sin(g)*.46+(1-np.sin(g))*.34],-1)
L.append(tube('chair','timber',back(.37,y0+h+.30,.20),.034,K=8,turn=.9,col=1.1));L.append(tube('chair','timber',back(.345,y0+h+.13,.10),.020,K=6,turn=.9))
for a in np.linspace(.50,np.pi-.50,8):b=V(math.cos(a)*.31,y0+h,Z0+.26-math.sin(a)*.28);t=V(math.cos(a)*.37,y0+h+.30+.20*math.sin(a)**2,Z0+.28-math.sin(a)*.46+(1-math.sin(a))*.34);L+=pole(b,t,.015,R,'chair',.01,6)
for s in(-1,1):
    for z in(Z0,Z1):L.append(lash(V(s*.345,y0+h-.01,z),(0,1,0),.042,R,3,.014))
sag=lambda x,z:-.055*math.cos(x/.34*1.5)*math.cos((z-(Z0+Z1)/2)/.31*1.5)
for i,x in enumerate(np.linspace(-.30,.30,17)):L.append(tube('plait','rope',np.array([(x,y0+h+.03+sag(x,z)+.009*(-1)**(i+j),z) for j,z in enumerate(np.linspace(Z0,Z1,9))]),.017,K=5,turn=.12,col=1.05))
for i,z in enumerate(np.linspace(Z0+.04,Z1-.04,14)):L.append(tube('plait','rope',np.array([(x,y0+h+.03+sag(x,z)-.009*(-1)**(i+j),z) for j,x in enumerate(np.linspace(-.33,.33,9))]),.017,K=5,turn=.12,col=.88))
# the ring he looks through: bent double, bound, two cords across it, so that the line falls always on the one place
ry_=.30;w=np.linspace(0,2*np.pi,49)
for dy,rr,r in((0,RR,.050),(.075,RR-.02,.036)):q=np.stack([np.cos(w)*rr,ry_+dy+.008*np.sin(w*3),RZ+np.sin(w)*rr],-1);L.append(tube('ring','timber',q,r,K=8,turn=.8,col=1.08))
for a in np.arange(8)/8*6.283+.39:c=V(math.cos(a)*(RR-.01),ry_+.035,RZ+math.sin(a)*(RR-.01));L.append(lash(c,(-math.sin(a),0,math.cos(a)),.088,R,4,.020))
for a in(.785,2.356):d=V(math.cos(a),0,math.sin(a))*RR;L.append(tube('ring','rope',np.array([V(0,ry_+.08,RZ)-d,V(0,ry_+.055,RZ),V(0,ry_+.08,RZ)+d]),.012,K=5,turn=.1))
for s in(-1,1):L.append(lash(V(s*.405,.27,3.10),(0,0,1),.125,R,5,.026))
for i,a in enumerate(np.linspace(-.35,np.pi+.35,9)):L.append(fan(R,V(math.cos(a)*(RR+.06),ry_-.035-.03*(i%2),RZ+math.sin(a)*(RR+.06)),(math.cos(a)*.5,.9,math.sin(a)*.5+.25),.15))
# the arm for the line, the line with a white knot to every hand, and the white weight
A=spline([V(.44,.25,2.88),V(.50,.80,3.02),V(.36,1.22,3.36),V(0,1.30,RZ)],.08);L.append(tube('arm','timber',A,np.linspace(.050,.026,len(A)),K=8,turn=.9,col=1.05));L.append(lash(V(.445,.30,2.90),(.06,1,.14),.062,R,6,.020));L.append(cord([(0,1.31,RZ),(.24,1.12,3.42),(.44,.52,2.95)],.011,R,K=5))
end=WATER+.34;L.append(tube('line','rope',np.array([(0,y,RZ) for y in np.linspace(1.30,end+.12,24)]),.014,K=5,turn=.1,col=1.1));WH=V(1.25,1.23,1.14)
for y in np.arange(1.02,end+.25,-.235):L.append(tube('line','split',np.array([(0,y-.045,RZ),(0,y-.022,RZ),(0,y,RZ),(0,y+.022,RZ),(0,y+.045,RZ)]),np.array([.012,.036,.043,.036,.012]),K=8,turn=.3,col=WH))
t=np.linspace(0,1,11);L.append(tube('line','split',np.stack([0*t,end+.17-.40*t,0*t+RZ],-1),np.maximum(.10*np.sin(np.pi*t**.75)**.8,.004),K=14,turn=.5,col=WH))
# by the chair: the staff for the knots already counted, and a coil
L+=pole((-.56,.28,2.30),(-.60,1.02,2.10),.022,R,'chair')
for i in range(6):L.append(tube('line','split',np.array([(-.565-.005*i,.42+i*.085,2.262-.023*i),(-.566-.005*i,.45+i*.085,2.254-.023*i)]),.030,K=7,turn=.3,col=WH))
L=[q for p in L for q in (p if isinstance(p,list) else [p])];write_model('watch_seat',L)
