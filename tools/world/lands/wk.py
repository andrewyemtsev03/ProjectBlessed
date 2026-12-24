import sys;sys.path.insert(0,'/home/claude/work/lab/two');from wbuild import *
S_=np.load(O2+'/sheet2.npy',mmap_mode='r');k_=np.load(O2+'/kind.npy',mmap_mode='r');sd=np.load(O2+'/sd.npy');HW=np.load(O2+'/ground.npz')['HW'].astype(np.float32);R=[]
for q in sys.argv[1:]:
    x,y,w,h=map(int,q.split(','));a=np.array(S_[y*6:(y+h)*6:3,x*6:(x+w)*6:3]);k=np.array(k_[y*6:(y+h)*6:3,x*6:(x+w)*6:3]);o=np.clip(a*1.5,0,255).astype(np.uint8);g=o.copy()
    v,u=np.mgrid[0:h*2,0:w*2];X,Z=F.world((x+u/2)*2.,(y+v/2)*2.,0.*u);s=cv2.remap(sd.astype(np.float32),((X-GX)*2).astype(np.float32),((Z-GZ)*2).astype(np.float32),1)
    g[s>.42]=(g[s>.42]*.6+np.array([0,90,0])).astype(np.uint8);g[(s>0)&(s<=.42)]=(g[(s>0)&(s<=.42)]*.6+np.array([0,90,90])).astype(np.uint8);g[k==2]=(g[k==2]*.6+np.array([0,0,100])).astype(np.uint8);R.append(np.hstack([o,g]))
W_=max(r.shape[1] for r in R);cv2.imwrite('/home/claude/work/shots/hv.jpg',np.vstack([cv2.copyMakeBorder(r,0,8,0,W_-r.shape[1],0) for r in R]),[1,90])
