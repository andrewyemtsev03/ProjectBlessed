# Two more poses out of the open hand, finger by finger: python 05_hands.py -> W/models/hand_talon|hand_reach.json + .bin (same picture as hand_open). Run after 03_models.mjs
# A finger is a line from its knuckle to its tip (measured on the model, front view, metres for a hand 1 high); every joint turns what lies beyond it toward the palm (+Z).
import os,json,math,numpy as np
W=os.environ['W'];sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
J=json.load(open(W+'/models/hand_open.json'));B=open(W+'/models/hand_open.bin','rb').read()
F=dict(thumb=((-.135,.500),(-.290,.690)),index=((-.055,.680),(-.112,.965)),middle=((.012,.690),(.030,1.0)),ring=((.072,.670),(.180,.940)),little=((.135,.600),(.300,.775)))
# degrees at the knuckle, the middle joint and the last one; then how far the finger leans aside
POSE=dict(hand_talon=dict(thumb=(28,34,34,6),index=(26,62,48,-4),middle=(20,70,46,0),ring=(28,58,52,5),little=(34,56,44,8),wrist=-17,lean=4),
 hand_reach=dict(thumb=(8,22,30,-8),index=(-10,36,20,-7),middle=(-4,34,34,2),ring=(12,46,34,3),little=(20,46,20,10),wrist=12,lean=-7))
def bend(P,N,q):
    P=P.copy();N=N.copy();names=list(F);A=np.array([F[n][0] for n in names]);T=np.array([F[n][1] for n in names]);L=np.linalg.norm(T-A,axis=1);D=(T-A)/L[:,None]
    r=P[:,None,:2]-A;t=(r*D).sum(2);s=np.abs(r[...,0]*D[:,1]-r[...,1]*D[:,0]);d=np.where(t>0,s,np.hypot(*(r).transpose(2,0,1))+.05);k=d.argmin(1);P0,N0=P.copy(),N.copy()
    for i,n in enumerate(names):
        a=q[n];m=(k==i)&(t[:,i]>-.045)&(s[:,i]<.075);x=t[m,i];l=L[i];zc=np.median(P0[m&(np.abs(t[:,i]-l*.4)<l*.25),2]) if (m&(np.abs(t[:,i]-l*.4)<l*.25)).any() else 0.
        ang=lambda v:math.radians(a[0])*sm(-.045,.05,v)+math.radians(a[1])*sm(l*.40-.035,l*.40+.035,v)+math.radians(a[2])*sm(l*.70-.03,l*.70+.03,v)
        g=np.linspace(-.045,l*1.12,400);th=ang(g);dg=g[1]-g[0];cu=np.r_[0,np.cumsum((np.cos(th[1:])+np.cos(th[:-1]))/2*dg)]-.045;cz=np.r_[0,np.cumsum((np.sin(th[1:])+np.sin(th[:-1]))/2*dg)]
        w=ang(x);h=P0[m,2]-zc;u=np.interp(x,g,cu)-np.sin(w)*h;z=zc+np.interp(x,g,cz)+np.cos(w)*h;sd=(r[m,i]@np.array([D[i][1],-D[i][0]]));al=math.radians(a[3])*sm(-.045,.06,x);dx=D[i][0]*np.cos(al)+D[i][1]*np.sin(al);dy=-D[i][0]*np.sin(al)+D[i][1]*np.cos(al)
        P[m]=np.c_[A[i][0]+dx*u+dy*sd,A[i][1]+dy*u-dx*sd,z];nu=(N0[m,:2]@D[i]);ns=N0[m,:2]@np.array([D[i][1],-D[i][0]]);nz=N0[m,2];n2=np.cos(w)*nu-np.sin(w)*nz;N[m]=np.c_[dx*n2+dy*ns,dy*n2-dx*ns,np.sin(w)*nu+np.cos(w)*nz]
    for ax,deg in ((0,q['wrist']),(2,q['lean'])):       # the wrist: what lies above it tips back or forth and aside
        w=math.radians(deg)*sm(.24,.46,P[:,1]);c,s_=np.cos(w),np.sin(w);y0=.34;y=P[:,1]-y0
        for V,yy in ((P,y),(N,N[:,1].copy())):
            if ax==0:z=V[:,2].copy();V[:,2]=c*z+s_*yy;V[:,1]=c*yy-s_*z
            else:x=V[:,0].copy();V[:,0]=c*x+s_*yy;V[:,1]=c*yy-s_*x
        P[:,1]+=y0
    return P,N
for name,q in POSE.items():
    out=[];buf=b'';lo=hi=None
    for L in J['levels']:
        a=L['at'];nv,nf=L['nv'],L['nf'];f=lambda c,o:np.frombuffer(B,np.float32,nv*c,o).reshape(-1,c).astype(np.float64);P,N,U=f(3,a),f(3,a+nv*12),f(2,a+nv*24);I=np.frombuffer(B,np.uint32,nf*3,a+nv*32);P,N=bend(P,N,q)
        if lo is None:lo,hi=P.min(0),P.max(0)
        P=(P-[(lo[0]+hi[0])/2*.4,lo[1],(lo[2]+hi[2])/2*.5])/(hi[1]-lo[1]);N/=np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-9);out.append(dict(nv=nv,nf=nf,at=len(buf),err=L['err']));buf+=P.astype(np.float32).tobytes()+N.astype(np.float32).tobytes()+U.astype(np.float32).tobytes()+I.tobytes()
    open(f'{W}/models/{name}.bin','wb').write(buf);json.dump(dict(name=name,atlas='hand',size=[round(float(v),4) for v in (hi-lo)/(hi[1]-lo[1])],levels=out),open(f'{W}/models/{name}.json','w'));print(name,((hi-lo)/(hi[1]-lo[1])).round(2))
