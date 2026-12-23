# repeating surfaces cut from the painting -> painted/wild/*.webp
import sys;sys.path.insert(0,'/home/claude/work/wild')
from rect import *
import os
K=4608/1840;OUT='/home/claude/work/painted/wild/';os.makedirs(OUT,exist_ok=True)
def flat(im,s,keep=.35,warm=.75):  # take the painted light out, keep the ink
    f=im.astype(np.float32)+1;l=cv2.cvtColor(im,cv2.COLOR_BGR2GRAY).astype(np.float32)+4;b=cv2.GaussianBlur(l,(0,0),s,borderType=cv2.BORDER_REFLECT);m=np.median(l);g=(m/b)**(1-keep);f*=g[...,None]
    c=cv2.GaussianBlur(f,(0,0),s,borderType=cv2.BORDER_REFLECT);gray=c.mean(2,keepdims=True);f*=(gray/c)**warm*(np.median(f,(0,1))/np.median(f))**(warm*.6);return f
def seam(e):  # cheapest cut down a strip of differences
    h,w=e.shape;d=e.copy()
    for y in range(1,h):
        p=np.pad(d[y-1],1,constant_values=1e9);d[y]+=np.minimum(np.minimum(p[:-2],p[1:-1]),p[2:])
    c=[int(d[-1].argmin())]
    for y in range(h-2,-1,-1):
        x=c[-1];a,b=max(0,x-1),min(w,x+2);c.append(a+int(d[y,a:b].argmin()))
    return np.array(c[::-1])
def wrapx(f,o):  # overlap the right end with the left end along the least visible line
    h,w=f.shape[:2];a=f[:,-o:];b=f[:,:o];c=seam(((a-b)**2).sum(2));x=np.arange(o)[None];m=np.clip((x-c[:,None])/3+.5,0,1)[...,None];r=f[:,:-o].copy();r[:,:o]=a*(1-m)+b*m;return r
def tile(f,o):return wrapx(wrapx(f,o).transpose(1,0,2),o).transpose(1,0,2)
def save(n,f,sz,gain=None,q=82):
    if gain:f=f*(gain/np.percentile(f.mean(2),60))
    f=cv2.resize(np.clip(f,0,255),sz,interpolation=cv2.INTER_CUBIC if f.shape[1]<sz[0] else cv2.INTER_AREA);f=np.clip(f,0,255).astype(np.uint8);cv2.imwrite(OUT+n+'.webp',f,[cv2.IMWRITE_WEBP_QUALITY,q]);cv2.imwrite(f'/home/claude/work/wild/t_{n}.png',f);return f
A=128
if __name__=='__main__':
    L=[]
    im,ok,_,_=patch(1770*K,1107*K,4.9,2.25,A);L.append(save('stone',tile(flat(im,60),40),(512,256),92))
    im,ok,_,_=patch(498*K,63*K,4.2,3.5,A);L.append(save('slate',tile(flat(im,70),60),(512,512),84))
    im,ok,_,_=patch(1432,232,.95,1.5,A,win=18);cv2.imwrite('/home/claude/work/wild/p0.png',im);L.append(save('plaster',tile(flat(im,70),30),(256,512),120))
    c=W_of(1205*K,838*K);im,ok=rect([17.15,1.05,c[2]+1.3],[0,0,-1],[0,-1,0],2.6,.85,A);L.append(save('timber',tile(flat(im,50),30),(512,256),66))
    im,ok,_,_=patch(880,120,.5,.9,A,win=12);cv2.imwrite('/home/claude/work/wild/b0.png',im);L.append(save('brick',tile(flat(im,40),10),(256,512),84))
    im,ok=rect([20.4,3,-31.2],[1,0,0],[0,0,1],3.5,3.3,A);print('grass',ok.mean());g=save('grass',tile(flat(im,26,.1,.5),110),(1024,1024),74,80);L.append(g)
    im,ok=rect([20.8,0,-9.2],[1,0,0],[0,0,1],3.9,4.0,A);print('straw',ok.mean());L.append(save('dirt',tile(flat(im,26,.1,.8),110),(1024,1024),70,80))
    c=cv2.imread('/home/claude/work/street/img/cobble/painted.png');L.append(save('cobble',tile(flat(c,120,.1,.3),110),(1024,1024),84,80))
    v=[cv2.resize(np.tile(i,(2,2,1)),(520,520),interpolation=cv2.INTER_AREA) for i in L];cv2.imwrite('/home/claude/work/shots/B.jpg',np.vstack([np.hstack(v[:4]),np.hstack(v[4:8])]))
