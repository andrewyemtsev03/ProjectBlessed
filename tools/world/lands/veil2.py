# the great Veil at twice the sharpness: six overlapping pictures from the first one
import sys;sys.path.insert(0,'/home/claude/work/lab/two');from pieces2 import *
import world as w0
Q2='''Use your built-in image generation tool to EDIT the attached image. Do not write code or draw with scripts. Make exactly one image, landscape 1536x1024.
It is an enlarged, blurry piece of ONE gigantic sheet of burial linen that hangs in the rain at night; two fires burn far behind it and glow through the cloth. {f}Paint the same piece again, perfectly sharp: every fold, every edge, every colour and brightness stays exactly in its place. Close up one sees now: coarse wet weave, seams where many bed-wide lengths of cloth were sewn together, small darned holes, water running down in thin dark lines, frayed threads at the lower edge, iron rings at the upper edge.
Where the picture is flat pure green (0,255,0) it stays flat pure green, with a clean edge and no green on the cloth. No text, no border, nothing new. When done, copy the resulting PNG to ./painted.png and print its pixel size.
'''
i=cv2.imread(PD+'/veil/painted.png');G=cv2.resize(i,(3072,2048),interpolation=cv2.INTER_CUBIC);XS_=[0,768,1536];YS_=[0,1024];C=G.copy();M=np.zeros((2048,3072),np.uint8)
def f(k):
    a,b,n=k;x,y=XS_[a],YS_[b];d=f'{PD}/veil_{a}_{b}';os.makedirs(d,exist_ok=True)
    if not os.path.exists(d+'/painted.png'):
        m=M[y:y+1024,x:x+1536];g=r.lay(G[y:y+1024,x:x+1536],C[y:y+1024,x:x+1536],m,14);cv2.imwrite(d+'/guide.png',g);p.codex(d,Q2.format(f='The left and right parts are already sharp: leave them exactly as they are and let everything run on from them. ' if n else ''),['guide.png'],tries=3)
    return a,b
for J in([(0,0,0),(2,0,0),(0,1,0),(2,1,0)],[(1,0,1),(1,1,1)]):
    with ThreadPoolExecutor(4) as e:
        for a,b in e.map(f,J):p.blend(C,M,cv2.imread(f'{PD}/veil_{a}_{b}/painted.png'),XS_[a],YS_[b])
M[:]=255;M[1024-80:1024+80]=0;M[:,1536-80:1536+80]=0
QH="""Use your built-in image generation tool to EDIT the attached image. Do not write code or draw with scripts. Make exactly one image, landscape 1536x1024.
It is a piece of ONE gigantic sheet of burial linen, lit from behind by fires. Everything is finished and stays exactly as it is, except along a straight strip of black: there cloth is missing. Fill only the strip, so that folds, weave, glow and water lines run on through it and nobody can see that anything was missing. Where the picture is flat pure green (0,255,0) it stays flat pure green. No text, nothing new, no iron. When done, copy the resulting PNG to ./painted.png and print its pixel size.
"""
def h(k):
    n,x,y=k;d=f'{PD}/veilh_{n}';os.makedirs(d,exist_ok=True)
    if not os.path.exists(d+'/painted.png'):g=C[y:y+1024,x:x+1536].copy();g[(M[y:y+1024,x:x+1536]==0)&~((g[...,1]>200)&(g[...,0]<90)&(g[...,2]<90))]=0;cv2.imwrite(d+'/guide.png',g);p.codex(d,QH,['guide.png'],tries=3)
    return k
for J in([('m',768,512)],[('t',768,0),('b',768,1024)],[('l',0,512),('r',1536,512)]):
    with ThreadPoolExecutor(2) as e:
        for n,x,y in e.map(h,J):p.blend(C,M,cv2.imread(f'{PD}/veilh_{n}/painted.png'),x,y)
os.makedirs(PD+'/veil2',exist_ok=True);cv2.imwrite(PD+'/veil2/painted.png',C)
im=cut('veil2').astype(np.float32);a=im[...,3]>110;ys,xs=np.where(a);im=im[ys.min():ys.max()+1,xs.min():xs.max()+1];c=im[...,:3];c[...,1]=np.minimum(c[...,1],np.maximum(np.maximum(c[...,0],c[...,2])*.97,(c[...,0]+c[...,2])*.5));f_=(im[...,3]>110).astype(np.float32);q=c*f_[...,None]
for s in(2,8,30):
    b_=cv2.GaussianBlur(q,(0,0),s);n_=cv2.GaussianBlur(f_,(0,0),s)[...,None];t=(f_[...,None]<.5)&(n_>.002);q=np.where(t,b_/np.maximum(n_,1e-4),q);f_=np.where(t[...,0],1,f_)
im[...,:3]=q;o=cv2.resize(np.clip(im,0,255).astype(np.uint8),(2800,1600),interpolation=cv2.INTER_AREA);cv2.imwrite('/home/claude/work/bench/world/veil.webp',o,[64,90]);print('aspect',im.shape[1]/im.shape[0]);v=o.astype(np.float32);cv2.imwrite('/home/claude/work/shots/a.jpg',(v[...,:3]*(v[...,3:]/255)+np.float32([40,20,30])*(1-v[...,3:]/255)).astype(np.uint8),[1,86])
