# take the machine out of a finished land: hold colours to the ink design, wipe the fish-scale grain, keep ink lines, give it paper
import sys;sys.path.insert(0,'.')
import cv2,numpy as np,land as L,vigil as r
# per land: how its darks are lifted (from, to) and its tint (b,g,r)
GRADE={'shroud':([0,8,20,34,70,150,255],[0,8,34,49,78,152,250],(1.07,1.01,.95))}
# per land: ink colour -> the painted colour it must have on average (b,g,r), and how firmly that is held
HOLD={'vigil':(.92,[((33,28,93),(27,25,39),30),((34,26,128),(24,17,60),24),((96,100,190),(52,52,78),60)])}
def clean(n,k=.4,thin=3):
    P=cv2.imread(f'{L.W}/{n}/three.png');h,w=P.shape[:2];ink=cv2.imread(f'{L.W}/{n}/two.png');K=cv2.resize(L.known(.125),(w//8,h//8),interpolation=cv2.INTER_NEAREST)
    T=L.fit()(cv2.resize(ink,(w//8,h//8),interpolation=cv2.INTER_AREA)).astype(np.float32);S=cv2.resize(P,(w//8,h//8),interpolation=cv2.INTER_AREA).astype(np.float32)
    # a fresh fit for this land: what the painter on the whole made of each ink colour
    m=(cv2.erode((K==0).astype(np.uint8),np.ones((9,9)))>0);X=lambda q:np.hstack([q,q**2,np.sqrt(np.maximum(q,0)),q[:,:1]*q[:,1:2],q[:,1:2]*q[:,2:],q[:,:1]*q[:,2:],np.ones((len(q),1),np.float32)]);I=cv2.resize(ink,(w//8,h//8),interpolation=cv2.INTER_AREA).astype(np.float32)/255;a=I[m];b=S[m]/255
    for _ in range(4):c,_,_,_=np.linalg.lstsq(X(a),b,rcond=None);e=np.abs(X(a)@c-b).max(1);g=e<np.percentile(e,88);a,b=a[g],b[g]
    T=np.clip(X(I.reshape(-1,3))@c,.015,1).reshape(I.shape)*255;k,rules=HOLD.get(n,(k,[]))
    for ci,co,sp in rules:d_=np.linalg.norm(cv2.GaussianBlur(I*255,(0,0),1.5)-np.array(ci,np.float32),axis=2);a_=np.exp(-(d_/sp)**2)[...,None];T=T*(1-a_)+np.array(co,np.float32)*a_
    bl=lambda i:cv2.GaussianBlur(i,(0,0),5);w0=(K==0).astype(np.float32);N=bl(w0)[...,None]+1e-3;R=np.clip((bl(T*w0[...,None])/N+5)/(bl(S*w0[...,None])/N+5),.55,1.8)**k;R=1+(R-1)*np.clip(cv2.GaussianBlur(w0,(0,0),4)*2-1,0,1)[...,None]
    # an ink shape is one colour, so its painted shape is one colour too
    S2=S*R;li=I.max(2)*255;lab=cv2.connectedComponentsWithStats(((li>52)&(K==0)).astype(np.uint8),connectivity=4)
    for i in range(1,lab[0]):
        x,y,ww,hh,ar=lab[2][i]
        if ar<220:continue
        q=lab[1][y:y+hh,x:x+ww]==i;s_=S2[y:y+hh,x:x+ww];iq=I[y:y+hh,x:x+ww];med=np.median(iq[q],0);q2=q&(np.abs(iq-med).max(2)<.11)
        if q2.sum()<160:continue
        c_=np.median(s_[q2],0);wq=q2.astype(np.float32);wn=cv2.GaussianBlur(wq,(0,0),4)[...,None]+1e-3;lo=cv2.GaussianBlur(s_*wq[...,None],(0,0),4)/wn;g_=np.clip((c_+4)/(lo+4),.5,2)**(.88 if ar<30000 else .45);dv=cv2.GaussianBlur(np.abs(lo/(c_+4)-1).max(2),(0,0),3)[...,None];g_=1+(g_-1)*np.clip((dv-.07)/.13,0,1);aq=np.clip(cv2.GaussianBlur(q2.astype(np.float32),(0,0),1.2)*1.6-.45,0,1)[...,None];R[y:y+hh,x:x+ww]*=1+(g_-1)*aq
    R=cv2.GaussianBlur(R,(0,0),1.2)
    out=np.empty_like(P);rng=np.random.default_rng(3);paper=cv2.GaussianBlur(rng.normal(0,1,(1024,1024)).astype(np.float32),(0,0),1.1);paper+=cv2.GaussianBlur(rng.normal(0,1,(1024,1024)).astype(np.float32),(0,0),14)*9;paper=paper/paper.std()*.013
    kn=cv2.resize(L.known(1/4),(w,h),interpolation=cv2.INTER_LINEAR)
    for y in range(0,h,1024):
        y0,y1=max(0,y-24),min(h,y+1024+24);q=P[y0:y1];f=cv2.bilateralFilter(q,9,26,4);f=cv2.bilateralFilter(f,9,20,4);f=cv2.dilate(f,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(thin,thin)));f=cv2.addWeighted(f,1.25,cv2.GaussianBlur(f,(0,0),1.6),-.25,0).astype(np.float32)
        gx=((np.arange(w)+.5)/8-.5).astype(np.float32);gy=((np.arange(y0,y1)+.5)/8-.5).astype(np.float32);rr=cv2.remap(R.astype(np.float32),*np.meshgrid(gx,gy),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE);t=paper[np.arange(y0,y1)%1024][:,np.arange(w)%1024][...,None];f=f*rr*(1+t);g=GRADE.get(n)
        if g:f=np.interp(f,g[0],g[1])*(1+(np.array(g[2])-1)*np.clip(1.2-f.mean(2,keepdims=True)/120,0,1))
        if n=='vigil':l_=f.mean(2,keepdims=True);q_=np.clip((l_-58)/40,0,1)*.78;f=f*(1-q_)+l_*np.array([.93,.97,1.06])*.8*q_ # pale things are dust and iron, not pink
        a_=(kn[y0:y1,:,None]/255.);f=f*(1-a_)+q*a_;out[y:min(h,y+1024)]=np.clip(f,0,255).astype(np.uint8)[y-y0:y-y0+min(1024,h-y)]
    cv2.imwrite(f'{L.W}/{n}/clean.png',out);return P,out
if __name__=='__main__':
    P,o=clean(sys.argv[1]);cv2.imwrite('/home/claude/work/shots/a.jpg',cv2.resize(o,None,fx=.19,fy=.19,interpolation=3),[1,92]);cv2.imwrite('/home/claude/work/shots/b.jpg',np.vstack([P[3700:4300,4400:6000],o[3700:4300,4400:6000]]),[1,92])
