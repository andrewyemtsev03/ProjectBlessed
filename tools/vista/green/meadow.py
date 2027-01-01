# The pictures of the first meadow's small things, out of the painted ones in art/.   python meadow.py <out folder>
#   meadow: six grasses and, under them, six herbs (the last a shoot), thickened a little so that a stalk is still there seven metres up | earth, earth_b: a bare patch each, 4.4 x 3.2 and 4.4 x 1.7 m, laid of turned pieces of one painted ground, its edge crumbling away
import sys,os,math,numpy as np
sys.argv=[sys.argv[0],sys.argv[1],'none'];exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'boughs.py'),encoding='utf8').read())
def sheet(src,tones):
    a=Image.open(os.path.join(art,src+'.webp')).convert('RGBA');w=a.width/6;o=np.zeros((1024,2046,4),'f4')
    for q in range(6):
        t=a.crop((int(q*w)+2,0,int((q+1)*w)-2,a.height));b=np.asarray(t)[...,3]>60;y=np.where(b.any(1))[0];t=t.crop((0,y[0],t.width,y[-1]+1)).resize((337,1016),Image.LANCZOS);l=np.asarray(t,'f4')/255;A=np.clip((l[...,3]-.15)/.45,0,1);c=bleed(l[...,:3],A,4)
        A2=np.asarray(im(A).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(.8)),'f4')/255;x=q*341+2;o[4:1020,x:x+337,:3]=tone(c,*tones[q]);o[4:1020,x:x+337,3]=np.maximum(A,A2)
        o[:,x:x+2,3]=0;o[:,x+335:x+337,3]=0
    return o
g=sheet('meadow-grass',[(.62,.88,(.97,1,.96)),(.80,.92),(.75,.88),(.72,.82,(1.05,.97,1)),(.72,.90,(1,1,.94)),(.62,.86,(1.08,.95,1.05))]);h=sheet('meadow-herbs',[(.74,.80),(.74,.80),(.70,.88),(.70,.86),(.72,.84),(.66,.80,(1.05,.97,1))])
o=np.vstack([g,h]);gx,gy=relief(o[...,:3],o[...,3],1.2);write('meadow',o[...,:3],o[...,3],gx,gy)
# --- bare earth
E=np.asarray(Image.open(os.path.join(art,'trodden-earth.webp')).convert('RGB'),'f4')/255
def noise(h,w,cell,R):
    return np.asarray(Image.fromarray(R.random((max(2,h//cell+2),max(2,w//cell+2))).astype('f4')).resize((w,h),Image.BICUBIC),'f4')
def earth(name,W,D,px,seed):# W x D metres, px to the metre; the painted square is two metres wide
    R=np.random.default_rng(seed);w,h=int(W*px),int(D*px);k=int(2*px);P=Image.fromarray((E*255).astype('u1')).resize((k,k),Image.LANCZOS);C=np.zeros((h,w,3),'f4');S=np.zeros((h,w,1),'f4')+1e-4
    for i in range(int(W*D*1.5)):# turned pieces, each fading out into the next by an uneven edge
        r=P.rotate(R.uniform(0,360),Image.BICUBIC,expand=False);m=int(k*.15);l=np.asarray(r,'f4')[m:k-m,m:k-m]/255;n=l.shape[0];yy,xx=np.mgrid[0:n,0:n]/n*2-1;f=np.clip((1-np.hypot(xx,yy)+(noise(n,n,24,R)-.5)*.5)*6,0,1)[...,None]
        x=int(((i*.61803+.3)%1)*w-n/2);y=int((((i+.5)*.7548777)%1)*h-n/2);x0,y0,x1,y1=max(0,x),max(0,y),min(w,x+n),min(h,y+n)
        if x1<=x0 or y1<=y0:continue
        f=f[y0-y:y1-y,x0-x:x1-x];l=l[y0-y:y1-y,x0-x:x1-x];C[y0:y1,x0:x1]=C[y0:y1,x0:x1]*(1-f)+l*f;S[y0:y1,x0:x1]=np.maximum(S[y0:y1,x0:x1],f)
    bare=E.mean((0,1));C=C+(1-np.clip(S,0,1))*bare*.0;hole=S[...,0]<.5;C[hole]=np.asarray(P.resize((w,h)),'f4')[hole]/255
    yy,xx=np.mgrid[0:h,0:w].astype('f4');u=(xx+.5)/w*2-1;v=(yy+.5)/h*2-1;rim=1-(abs(u)**2.6+abs(v)**2.6)**(1/2.6);n1=noise(h,w,int(px*.55),R)-.5;n2=noise(h,w,int(px*.16),R)-.5;n3=noise(h,w,max(2,int(px*.03)),R)-.5
    e=rim+n1*.34+n2*.20-.13;A=np.clip((e+n3*.34)/.05,0,1);A[(rim<.02)]=0;deep=np.clip(e/.35,0,1)[...,None]
    C=tone(C,.70,.92,(1.03,.99,.88))*(.80+.20*deep)*(1+(noise(h,w,int(px*.8),R)[...,None]-.5)*.22);C=C*(1-.35*np.clip(1-e/.10,0,1)[...,None])# darker, damper where it goes into the grass
    gx,gy=relief(C,np.ones((h,w)),2.2,1.6);write(name,C,A,gx,gy)
earth('earth',4.4,3.2,440,5);earth('earth_b',4.4,1.7,440,9)
