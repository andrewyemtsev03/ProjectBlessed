# The sculpt of the Surf stalker brought to the approved sheet: the sail came out with one long splinter leaning back over it, that is laid into the round of a dome; the sail stands a fifth higher and the tail, too short in the painted side view, is a seventh longer.   python 2_fit.py W   high_p,mid_p.bin -> fit_p.bin, mid_q.bin
import sys,numpy as np
W=sys.argv[1]+'/';LONG=1.16;Z0=-.80;MID=.16# the tail grows behind Z0; then the middle comes back over the origin
BASE=([-1.6,-.9,-.5,-.1,.2,.5,.8,1.1,1.4,1.7],[1.24,1.32,1.40,1.50,1.56,1.57,1.52,1.46,1.43,1.42])# where the sail leaves the back
def fit(p):
 q=p.copy().astype('f8');x,y,z=p.T;k=.10;h=np.where(y>1.98,y-1.98,0);on=(z>0)&(z<.8)&(y>1.98)
 q[:,1]=np.where(on,1.98+.22*k*np.log1p(h/k)+.06*h,y);q[:,2]=np.where(on,z+.70*h,z)
 b=np.interp(q[:,2],*BASE);u=np.clip((q[:,1]-b)/.12,0,1);w=np.clip((q[:,2]+.75)/.4,0,1)*np.clip((1.45-q[:,2])/.3,0,1)*(abs(x)<.12);q[:,1]+=.22*w*u*u*(3-2*u)*np.maximum(q[:,1]-b,0)
 q[:,2]=np.where(q[:,2]<Z0,Z0+(q[:,2]-Z0)*LONG,q[:,2])+MID;return q
if __name__=='__main__':
 for a,b in(('high_p','fit_p'),('mid_p','mid_q')):p=np.fromfile(W+a+'.bin','f4').reshape(-1,3);q=fit(p);q.astype('f4').tofile(W+b+'.bin');print(a,q.min(0).round(3),q.max(0).round(3))
