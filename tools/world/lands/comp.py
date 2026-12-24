# one world picture at a sixth: lands + ring + the real town and cathedral on top
import sys;sys.path.insert(0,'/home/claude/work/lab/two');from ring import *
def build(ring='1'):
    o,M,c,a=base();B=cv2.imread(D+'/ring_band.png',0);r=cv2.imread(f'{D}/wp_ring_{ring}/painted.png')
    K=np.zeros((PH,PW),np.uint8);K[Y:Y+1024,X:X+1536]=B[Y:Y+1024,X:X+1536]
    # the painter's picture is pulled onto the finished surroundings, then it fills the band; everything outside stays
    C=o.copy();al=(a/255.)[...,None];C=np.clip(C*(1-al)+c*al,0,255).astype(np.uint8);MM=np.where((B>0)&(a<128),0,255).astype(np.uint8);w=C.copy();m2=MM.copy();m2[:Y]=255;p.blend(w,m2,r,X,Y);cv2.imwrite(D+'/wplan.png',w);return w
if __name__=='__main__':
    w=build(*(sys.argv[1:]));cv2.imwrite('/home/claude/work/shots/a.jpg',cv2.resize(np.clip(w[700:2050,1100:3000]*1.25,0,255).astype(np.uint8),None,fx=1,fy=1),[1,88])
