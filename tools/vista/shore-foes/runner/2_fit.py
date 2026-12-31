# The sculpt of the runner brought to the approved sheet: the painted side view had made the legs too short. Shin and metatarsus grow by about a third, foot, arms and trunk stay as they are and ride up.   python 2_fit.py W   high_p,mid_p.bin -> fit_p.bin, mid_q.bin
import sys,numpy as np
W=sys.argv[1]+'/';UP=.14
def lift(y):# how far a height rises: nothing at the foot, all of it at the thigh, most of it between
 g=np.linspace(0,.9,1801);s=np.interp(g,[0,.045,.13,.34,.47,.9],[0,0,1,1,0,0]);c=np.cumsum(s);return np.interp(y,g,c/c[-1])*UP
def fit(p):
 q=p.copy();leg=1-np.clip((p[:,2]-.31)/.05,0,1)# in front of the legs hang arms, neck and head: they only ride up
 q[:,1]+=np.where(p[:,2]<.36,lift(p[:,1])*leg+UP*(1-leg),UP);return q
if __name__=='__main__':
 for a,b in(('high_p','fit_p'),('mid_p','mid_q')):p=np.fromfile(W+a+'.bin','f4').reshape(-1,3);q=fit(p);q.astype('f4').tofile(W+b+'.bin');print(a,q.min(0).round(3),q.max(0).round(3))
