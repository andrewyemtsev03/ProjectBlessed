# pack the loose pieces into the pictures the game loads
import cv2,numpy as np,json
D='/home/claude/work/lab/pieces/';out='/home/claude/work/bench/pieces/'
import os;os.makedirs(out,exist_ok=True)
def parts(n,minw=30):
    i=cv2.imread(D+n+'.png',-1);m=(i[...,3]>110).astype(np.uint8);k,l,s,c=cv2.connectedComponentsWithStats(cv2.dilate(m,np.ones((7,7))));B=[tuple(s[j][:4]) for j in range(1,k) if s[j][4]>6000];B.sort(key=lambda b:(b[1]//300,b[0]));return i,B
R={}
W,Hh=2048,3072;A=np.zeros((Hh,W,4),np.uint8);x=y=8;row=0
def put(n,im):
    global x,y,row
    h,w=im.shape[:2]
    if x+w+8>W:x=8;y+=row+10;row=0
    a=im[...,3:]/255.;A[y:y+h,x:x+w]=im;R[n]=[x/W,y/Hh,w/W,h/Hh,round(w/h,4)];x+=w+10;row=max(row,h)
def blood(im): # brown to dried blood
    im=im.copy().astype(np.float32);im[...,2]=im[...,2]*1.06;im[...,1]=im[...,1]*.62;im[...,0]=im[...,0]*.86;return np.clip(im,0,255).astype(np.uint8)
def grade(im,sat=1.,k=1.):
    c=im[...,:3].astype(np.float32);g=c.mean(2,keepdims=True);im=im.copy();im[...,:3]=np.clip((g+(c-g)*sat)*k,0,255);return im
for n,s in(('linen',.55),('dyed',.9)):
    i,B=parts(n)
    for j,(a,b,w,h) in enumerate(B):put(f'{n}{j}',grade(i[b:b+h,a:a+w],s if not(n=='linen' and j==6) else .4))
i,B=parts('poles')
for j,(a,b,w,h) in enumerate(sorted(B)):put(f'pole{j}',cv2.resize(i[b:b+h,a:a+w],None,fx=.6,fy=.6,interpolation=3))
i,B=parts('grass')
for j,(a,b,w,h) in enumerate(B):put(f'grass{j}',cv2.resize(blood(i[b:b+h,a:a+w]),None,fx=.72,fy=.72,interpolation=3))
x=8;y+=row+10;row=0
i,B=parts('great');a,b,w,h=max(B,key=lambda q:q[2]*q[3]);put('great',cv2.resize(grade(i[b:b+h,a:a+w],.8),None,fx=1.0,fy=1.0))
i,B=parts('pine')
for j,(a,b,w,h) in enumerate(sorted(B)): # the foot of the trunk is its hinge: where it stands in the cut-out
    q=i[b:b+h,a:a+w];f_=np.where(q[-12:,:,3].mean(0)>120)[0];put(f'pine{j}',cv2.resize(grade(q,.75,.82),None,fx=.54,fy=.54,interpolation=3));R[f'pine{j}'].append(round(float((f_[0]+f_[-1])/2/w),4))
# colour under the transparent parts, so that edges do not turn green or black when it is drawn smaller
f=A[...,3]>110;c=A[...,:3].astype(np.float32)*f[...,None];w_=f.astype(np.float32)
for s in(2,6,18):
    b_=cv2.GaussianBlur(c,(0,0),s);n_=cv2.GaussianBlur(w_,(0,0),s)[...,None];q=(w_[...,None]<.5)&(n_>.002);c=np.where(q,b_/np.maximum(n_,1e-4),c);w_=np.where(q[...,0],1,w_)
A[...,:3]=np.clip(c,0,255);cv2.imwrite(out+'pieces.webp',A,[64,92]);json.dump(R,open(out+'pieces.json','w'));print(y+row,{k:v[4:] for k,v in R.items() if 'pine' in k})
