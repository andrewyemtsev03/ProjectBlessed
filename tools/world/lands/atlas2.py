# pack the loose pieces into the one picture the game loads
import sys;sys.path.insert(0,'/home/claude/work/lab/two');from plan import *
import json
PD=D+'/pieces/';OUT='/home/claude/work/bench/world/';W_,H_=2048,3072;A=np.zeros((H_,W_,4),np.uint8);R={};x=y=8;row=0
def parts(n,area=3500,grow=9):
    i=cv2.imread(PD+n+'.png',-1);m=(i[...,3]>110).astype(np.uint8);k,l,s,c=cv2.connectedComponentsWithStats(cv2.dilate(m,np.ones((grow,grow))));B=[tuple(s[j][:4]) for j in range(1,k) if s[j][4]>area];B.sort(key=lambda b:(round((b[1]+b[3])/170),b[0]));return i,B
def put(n,im):
    global x,y,row
    im=im.copy();c=im[...,:3].astype(np.float32);m_=np.maximum(c[...,0],c[...,2]);c[...,1]=np.minimum(c[...,1],m_ if n[:3]=='red' else np.maximum(m_*.97,(c[...,0]+c[...,2])*.5))
    if n.startswith('post') and int(n[4:])<6:c*=.62
    im[...,:3]=np.clip(c,0,255)
    m=im[...,3]>110;ys,xs=np.where(m);im=im[ys.min():ys.max()+1,xs.min():xs.max()+1];h,w=im.shape[:2]
    if x+w+8>W_:x=8;y+=row+10;row=0
    A[y:y+h,x:x+w]=im;R[n]=[x/W_,y/H_,w/W_,h/H_,round(w/h,4)];x+=w+10;row=max(row,h)
sc=lambda i,f:cv2.resize(i,None,fx=f,fy=f,interpolation=cv2.INTER_AREA)
i,B=parts('veil',20000);a,b,w,h=max(B,key=lambda q:q[2]*q[3]);put('veil',i[b:b+h,a:a+w])
x=8;y+=row+10;row=0
i,B=parts('lit',20000);B.sort(key=lambda b:(b[1]>500,b[0]));print('lit',len(B))
for j,(a,b,w,h) in enumerate(B):put(('lit%d' if j<4 else 'dim%d')%(j%4),i[b:b+h,a:a+w])
i,B=parts('posts',5000);B.sort(key=lambda b:b[0]);print('posts',len(B))
for j,(a,b,w,h) in enumerate(B):put(f'post{j}',sc(i[b:b+h,a:a+w],.62))
i,B=parts('urns',2500,15);B=sorted(B,key=lambda b:b[1]+b[3]);rows=[sorted(B[q:q+6],key=lambda b:b[0]) for q in range(0,24,6)];print('urns',len(B))
for r_,n in enumerate(('urn0','urn1','foot','heap')):
    for j,(a,b,w,h) in enumerate(rows[r_]):put(f'{n}{j}',sc(i[b:b+h,a:a+w],.62))
i,B=parts('reds',5000);B.sort(key=lambda b:(round((b[1]+b[3])/340),b[0]));print('reds',len(B))
for j,(a,b,w,h) in enumerate(B):
    q=i[b:b+h,a:a+w].astype(np.float32);q[...,2]*=.92;put(f'red{j}',sc(np.clip(q,0,255).astype(np.uint8),.72))
f=A[...,3]>110;c=A[...,:3].astype(np.float32)*f[...,None];w_=f.astype(np.float32)
for s in(2,6,18):
    b_=cv2.GaussianBlur(c,(0,0),s);n_=cv2.GaussianBlur(w_,(0,0),s)[...,None];q=(w_[...,None]<.5)&(n_>.002);c=np.where(q,b_/np.maximum(n_,1e-4),c);w_=np.where(q[...,0],1,w_)
A[...,:3]=np.clip(c,0,255);cv2.imwrite(OUT+'pieces.webp',A,[64,92]);json.dump(R,open(OUT+'pieces.json','w'));print('used',y+row,'of',H_)
