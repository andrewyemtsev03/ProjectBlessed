# The body in hard poses, to prove the weights: python pose.py W poses.json name out.npy [mid|game]     degrees round x, y, z of each joint (order ZYX as in three: 'ZYX'). Prints how much the skin is stretched at the worst places
import sys,json,numpy as np;W=sys.argv[1]+'/';PO=json.load(open(sys.argv[2]))[sys.argv[3]];B=json.load(open(W+'bones.json'));which=sys.argv[5] if len(sys.argv)>5 else 'mid'
if which=='mid':P=np.fromfile(W+'mid_q.bin','f4').reshape(-1,3).astype('f8');I=np.fromfile(W+'mid_i.bin','u4').reshape(-1,3);M=np.load(W+'mid_w.npy')
else:L=np.load(W+'low.npz');P,I,M=L['p'].astype('f8'),L['i'],L['w']
def R(d):
 a,b,c=np.radians(d);cx,sx,cy,sy,cz,sz=np.cos(a),np.sin(a),np.cos(b),np.sin(b),np.cos(c),np.sin(c);X=np.array([[1,0,0],[0,cx,-sx],[0,sx,cx]]);Y=np.array([[cy,0,sy],[0,1,0],[-sy,0,cy]]);Z=np.array([[cz,-sz,0],[sz,cz,0],[0,0,1]]);return Z@Y@X
def bend(P,M,B,PO):
 J={n:np.array(p) for n,_,p in B};T={};Q=np.zeros_like(P)
 for i,(n,par,p) in enumerate(B):
  A=np.eye(4);A[:3,:3]=R(PO.get(n,[0,0,0]));A[:3,3]=J[n]-(J[par] if par else 0);T[n]=T[par]@A if par else A
  X=T[n].copy();X[:3,3]-=X[:3,:3]@J[n];w=M[:,i:i+1];Q+=w*(P@X[:3,:3].T+X[:3,3])
 return Q
if __name__=='__main__':
 Q=bend(P,M,B,PO);np.save(sys.argv[4],Q.astype('f4'));e=np.unique(np.sort(np.r_[I[:,[0,1]],I[:,[1,2]]],1),axis=0);a=np.linalg.norm(P[e[:,0]]-P[e[:,1]],axis=1);b=np.linalg.norm(Q[e[:,0]]-Q[e[:,1]],axis=1);s=b/np.maximum(a,1e-6);u=a>.0015;o=np.where(u)[0][np.argsort(-s[u])[:3]];N=[q[0] for q in B];print(sys.argv[3],'lowest',Q[:,1].min().round(3),'longer than 2x:',(s[u]>2).sum(),'shorter than .3x:',(s[u]<.3).sum(),[(round(float(s[k]),1),N[M[e[k,0]].argmax()],P[e[k,0]].round(2).tolist()) for k in o])
