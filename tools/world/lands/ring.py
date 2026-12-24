# the ground around the town wall: everything else is finished, only a band around the walls is painted
import sys;sys.path.insert(0,'/home/claude/work/lab/two');from wplan import *
import tmask
def town6(): # the town alone at a sixth: colours and its silhouette
    if not os.path.exists(D+'/tmask6.npz'):
        M=tmask.mask(3.);x0,y0,x1,y1=tmask.R0;S=np.load('/home/claude/work/open/final_before_choir.npy',mmap_mode='r');c=np.array(S[y0-DY:y1-DY,x0-DX:x1-DX]);fw,fh=PW,PH
        A=np.zeros((WH//2,WW//2),np.uint8);A[y0//2:y0//2+M.shape[0],x0//2:x0//2+M.shape[1]]=M*255;a=cv2.resize(A,(PW,PH),interpolation=cv2.INTER_AREA);C=np.zeros((WH//2,WW//2,3),np.uint8);h=cv2.resize(c,None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA);C[y0//2:y0//2+h.shape[0],x0//2:x0//2+h.shape[1]]=h;c6=cv2.resize(C,(PW,PH),interpolation=cv2.INTER_AREA);np.savez(D+'/tmask6.npz',a=a,c=c6)
    z=np.load(D+'/tmask6.npz');return z['c'],z['a']
def base():
    o,M=canvas('ring');c,a=town6();o=np.where(M[...,None]>0,o,np.uint8([14,11,9]));return o,M,c,a
def band(M,a,w=95):
    d=cv2.distanceTransform((a<128).astype(np.uint8),cv2.DIST_L2,5);B=((d<w)&(a<200)).astype(np.uint8);B|=(M==0).astype(np.uint8);t=np.zeros_like(B);cv2.fillPoly(t,[np.round(TWN/6).astype(int)],1);B|=cv2.dilate(t,np.ones((7,7)))
    # what the ring must not touch: the cathedral
    k=np.zeros_like(B);cv2.fillPoly(k,[np.round(CP/6).astype(int)],1);k=cv2.dilate(k,np.ones((9,9)));B[k>0]=0;return cv2.morphologyEx(B,cv2.MORPH_CLOSE,np.ones((25,25)))&(1-k)&(a<200)
QR='''Use your built-in image generation tool to EDIT the attached image. Do not write code or draw with scripts. Make exactly one image, landscape 1536x1024.
It is the middle of the map of a dark isometric action game, at night in the rain: a FIXED orthographic camera looks down at 45 degrees; no horizon, no perspective. The walled town in the middle, the ruined cathedral at the left and the lands all around are FINISHED and stay exactly as they are, same place, same size. Only the empty flat black band around the town is missing. Paint this band, so that town and lands become one place without any visible border.
SCALE: a person is 14 pixels tall, a door 18, a lantern post 25.
THE BAND is the open ground at the foot of the town wall, over which all the dead are brought in:
- Dark wet slabs laid in long flowing curves that follow the wall. In front of each of the four town gates (left, lower left, lower right, upper right) they widen into a forecourt with a pattern in the paving, worn brass in black stone: a sun, a ring of bells, a wheel, a star.
- At its outer side the paving loosens and runs into whatever ground lies there, in long irregular tongues: at the left a stone quay edge above the black water with its boats; at the top the sawn slabs of the quarry; at the upper right wood floor and pine needles; at the right trodden clay; at the bottom the river slabs with their milky gutters and the red grass.
- A pair of iron lantern posts at each gate with long broken reflections, otherwise dark. A few bare trees close to the wall, as there are now.
- Calm, dark, wide and EMPTY: nothing else stands on it. No second wall, no fence, no new building, no steps.
MANNER: like the finished parts, deep black wet night, inked and painted by hand, no even texture, no fog.
No people, no text, no border, no candles. When done, copy the resulting PNG to ./painted.png and print its pixel size.
'''
X,Y=1280,853
def guide():
    o,M,c,a=base();B=band(M,a);al=(a/255.)[...,None];o[B>0]=(14,11,9);o=np.clip(o*(1-al)+c*al,0,255).astype(np.uint8);return o,B,a
def one(v):
    d=f'{D}/wp_ring_{v}';os.makedirs(d,exist_ok=True)
    if os.path.exists(d+'/painted.png'):return v,True
    shutil.copy(D+'/ring_guide.png',d+'/guide.png');return v,p.codex(d,QR,['guide.png'])
if __name__=='__main__':
    if sys.argv[1]=='guide':
        o,B,a=guide();cv2.imwrite('/home/claude/work/shots/a.jpg',np.clip(o[Y:Y+1024,X:X+1536]*1.3,0,255).astype(np.uint8))
    else:
        o,B,a=guide();cv2.imwrite(D+'/ring_guide.png',o[Y:Y+1024,X:X+1536]);cv2.imwrite(D+'/ring_band.png',B*255);del o,B,a
        with ThreadPoolExecutor(6) as e:print(list(e.map(one,sys.argv[1:])))
