# Test bench: lay any painting into the real game without touching the world. place(name, painting, x, y, scale, walk) writes only the blocks it covers to work/bench/<name>
import sys,os;O2=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,O2+'/../open');os.chdir(O2+'/../open')
import cv2,numpy as np,json
import pack as K,world as w
B='/home/claude/work/bench'
def place(name,P,x,y,scale=1.,walk=None,edge=90):
    P=cv2.imread(P) if isinstance(P,str) else P
    if scale!=1:P=cv2.resize(P,None,fx=scale,fy=scale,interpolation=cv2.INTER_CUBIC)
    h,ww=P.shape[:2];S=np.load(w.O+'/final.npy',mmap_mode='r');A=np.load(w.O+'/hgt.npy',mmap_mode='r');Bk=np.load(w.O+'/kind.npy',mmap_mode='r')
    n=K.SQ+2*K.AP;b0,b1=max(0,(x-40)//2048),(x+ww+40)//2048;c0,c1=max(0,(y-40)//2048),(y+h+40)//2048;os.makedirs(f'{B}/{name}',exist_ok=True)
    X0,Y0=b0*2048-64,c0*2048-64;X1,Y1=min(w.WW,(b1+1)*2048+64),min(w.WH,(c1+1)*2048+64);X0,Y0=max(0,X0),max(0,Y0)
    C=np.array(S[Y0:Y1,X0:X1]);a=np.array(A[Y0:Y1,X0:X1]);k=np.array(Bk[Y0:Y1,X0:X1]);m=np.zeros((h,ww),np.uint8);m[1:-1,1:-1]=1;m=np.clip(cv2.distanceTransform(m,cv2.DIST_L2,5)/edge,0,1)[...,None] if edge else np.ones((h,ww,1),np.float32)
    v=C[y-Y0:y-Y0+h,x-X0:x-X0+ww];v[:]=(v*(1-m)+P[:v.shape[0],:v.shape[1]]*m).astype(np.uint8)
    if walk is None:a[y-Y0:y-Y0+h,x-X0:x-X0+ww]=4000;k[y-Y0:y-Y0+h,x-X0:x-X0+ww]=1
    else:walk(a,k,X0,Y0)
    class Off: # the slices pack.py asks for, answered from memory
        def __init__(s,M):s.M=M
        def __getitem__(s,q):r,c=q;return s.M[r.start-Y0:r.stop-Y0,c.start-X0:c.stop-X0]
    names=[]
    for j in range(c0,c1+1):
        for i in range(b0,b1+1):
            U=np.zeros((2*n,2*n,3),np.uint8);Q=U.copy()
            for q in((0,0),(1,0),(0,1),(1,1)):
                I,J=i*2+q[0],j*2+q[1]
                if I>18 or J>12:continue
                x0,y0=I*K.SQ-K.AP,J*K.SQ-K.AP;xs=np.clip(np.arange(x0-4,x0+n+4),X0,X1-1);ys=np.clip(np.arange(y0-4,y0+n+4),Y0,Y1-1);c=C[np.ix_(ys-Y0,xs-X0)];u=cv2.addWeighted(c,1.45,cv2.GaussianBlur(c,(0,0),.8),-.45,0)[4:-4,4:-4];u=K.lift(u,x0,y0)
                U[q[1]*n:q[1]*n+n,q[0]*n:q[0]*n+n]=u;Q[q[1]*n:q[1]*n+n,q[0]*n:q[0]*n+n]=K.strip(Off(a),Off(k),x0,y0,n,n) if 16<=x0<w.WW-n-16 and 16<=y0<w.WH-n-16 else 0
            cv2.imwrite(f'{B}/{name}/{i}_{j}.webp',U,[64,84]);cv2.imwrite(f'{B}/{name}/{i}_{j}p.webp',Q,[64,101]);names.append(f'{i}_{j}')
    json.dump(names,open(f'{B}/{name}/names.json','w'));return names
if __name__=='__main__':print(place(sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]),float(sys.argv[5]) if len(sys.argv)>5 else 1.))
