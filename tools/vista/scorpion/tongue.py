# The tongue: long, thin, dry, a groove down the middle, lying on the floor of the mouth. Its own closed shape on two bones.   tongue(rings, across) -> points, triangles, weights (Jaw, Tongue, Tongue1)
import numpy as np
LINE=np.array([(3.17,1.965,.062,.030),(3.25,1.935,.066,.032),(3.357,1.893,.066,.030),(3.447,1.812,.062,.028),(3.546,1.732,.056,.026),(3.640,1.676,.050,.024),(3.715,1.640,.042,.020),(3.775,1.614,.027,.014),(3.800,1.602,.010,.006)])# z, height of the middle, half width, half thickness
def tongue(R=26,A=16):
 s=np.r_[0,np.cumsum(np.hypot(*np.diff(LINE[:,:2],axis=0).T))];u=np.linspace(0,1,R)**.9*s[-1];from_=lambda k:np.interp(u,s,LINE[:,k]);z,y,w,h=(from_(k) for k in range(4));k_=np.array([.25,.5,.25])
 for q in(z,y,w,h):
  for _ in range(3):q[1:-1]=np.convolve(q,k_,'valid')
 d=np.stack([np.gradient(z),np.gradient(y)],1);d/=np.linalg.norm(d,axis=1)[:,None];a=np.arange(A)/A*2*np.pi;c,n=np.cos(a),np.sin(a);P=[]
 for i in range(R):
  top=n*h[i]-np.where(n>0,.45*h[i]*np.exp(-(c*3.2)**2),0)+.25*h[i]*c*c# edges stand up a little, groove in the middle
  P.append(np.stack([c*w[i]*(1+.03*np.sin(i*1.7+c*2)),y[i]+top*d[i,0],z[i]-top*d[i,1]],1))
 P=np.concatenate(P+[[[0,y[0],z[0]-.01]],[[0,y[-1]-.002,z[-1]+.012]]]);T=[]
 for i in range(R-1):
  for j in range(A):p,q=i*A+j,i*A+(j+1)%A;T+=[(p,q,p+A),(q,q+A,p+A)]
 e=R*A
 for j in range(A):T+=[(e,(j+1)%A,j),(e+1,(R-1)*A+j,(R-1)*A+(j+1)%A)]
 T=np.array(T);v=P[T];vol=np.einsum('ij,ij->i',v[:,0],np.cross(v[:,1],v[:,2])).sum()
 if vol<0:T=T[:,::-1]
 st=lambda a,b:(lambda t:t*t*(3-2*t))(np.clip((P[:,2]-a)/(b-a),0,1));t1=st(3.24,3.40);t2=st(3.46,3.66)
 return P,T,np.stack([1-t1,t1*(1-t2),t1*t2],1)
