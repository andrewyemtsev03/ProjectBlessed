# The one rope that goes from the drum over the kerb and down into the pit. Every bend set by hand.   python rope.py <out folder> <folder of green/ropes.py: its pictures>
import sys,os,json,math,shutil,numpy as np
out,old=sys.argv[1:3];R=.062
W=[(.55,1.02,-5.1),(.50,.50,-4.55),(.42,.10,-4.0),(.20,.07,-3.2),(-.16,.07,-2.4),(-.10,.07,-1.6),(.04,.09,-.95),(.02,.33,-.50),(0,.53,-.24),(0,.575,0),(0,.53,.24),(.01,.30,.39),(.02,-.4,.41),(.03,-1.6,.40),(.02,-3.0,.41),(.03,-4.6,.40)]
W=np.array(W,float);W=np.vstack([2*W[0]-W[1],W,2*W[-1]-W[-2]]);q=[]
for i in range(1,len(W)-2):
    a,b,c,d=W[i-1:i+3]
    for t in np.linspace(0,1,24,endpoint=False):q.append(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
q=np.array(q+[W[-2]]);L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(q,axis=0),axis=1))];n=int(L[-1]/.09);l=np.linspace(0,L[-1],n+1);C=np.stack([np.interp(l,L,q[:,k]) for k in range(3)],1);T=np.gradient(C,axis=0);T/=np.linalg.norm(T,axis=1,keepdims=True);K=9;P=[];N=[];U=[];I=[]
for i in range(n+1):
    sd=np.array([1.,0,0]);sd-=T[i]*(sd@T[i]);sd/=np.linalg.norm(sd);up=np.cross(sd,T[i])
    for k in range(K+1):a=2*math.pi*k/K;m=sd*math.cos(a)+up*math.sin(a);P.append(C[i]+m*R);N.append(m);U.append((k/K,l[i]/.27))
for i in range(n):
    for k in range(K):a=i*(K+1)+k;I+=[(a,a+1,a+K+2),(a,a+K+2,a+K+1)]
P,N,I=map(np.array,(P,N,I));g=np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]);bad=(g*N[I[:,0]]).sum(1)<0;I[bad]=I[bad][:,::-1]
os.makedirs(out,exist_ok=True);json.dump({'P':P.round(4).ravel().tolist(),'N':N.round(3).ravel().tolist(),'U':np.array(U).round(4).ravel().tolist(),'I':I.ravel().tolist()},open(out+'/rope.json','w'));[shutil.copy(f'{old}/rope_{k}.png',out) for k in 'cnr'];print('rope',round(L[-1],1),'m',len(I))
