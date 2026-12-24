import sys;sys.path.insert(0,'/home/claude/work/lab/two');from wbuild import *
A=np.load(O2+'/hgt.npy',mmap_mode='r');B=np.load(O2+'/kind.npy',mmap_mode='r');S=np.load(O2+'/sheet2.npy',mmap_mode='r')
s=np.array(S[2:WH:6,2:WW:6][:PH,:PW]);k=np.array(B[2:WH:6,2:WW:6][:PH,:PW]);H=np.array(A[2:WH:6,2:WW:6][:PH,:PW]).astype(np.float32)/1000-4
np.savez_compressed('/tmp/aud.npz',s=s,k=k,H=H)
G=np.load(O2+'/ground.npz');
c=cv2.applyColorMap(np.clip(H*28+10,0,255).astype(np.uint8),cv2.COLORMAP_TURBO);o=np.clip(s*1.7,0,255).astype(np.uint8);m=k==2;o[m]=(o[m]*.45+c[m]*.55).astype(np.uint8)
for j in range(3):
    for i in range(3):
        x,y=i*1365,j*910;t=cv2.resize(o[y:y+912,x:x+1368],None,fx=1.45,fy=1.45,interpolation=cv2.INTER_CUBIC)
        for q in range(0,1368,100):cv2.putText(t,str(x+q),(int(q*1.45),12),0,.4,(255,255,255),1);cv2.line(t,(int(q*1.45),0),(int(q*1.45),5),(255,255,255),1)
        for q in range(0,912,100):cv2.putText(t,str(y+q),(0,int(q*1.45)+4),0,.4,(255,255,255),1)
        cv2.imwrite(f'/home/claude/work/shots/aud{j}{i}.jpg',t,[1,85])
