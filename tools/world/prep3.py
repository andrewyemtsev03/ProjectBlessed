import cv2,numpy as np,json
X0,Y0,W,H=1024,1280,4608,2944;PXU=1024/15.5;Y,P=np.pi/4,.76
R=np.array([np.cos(Y),0,-np.sin(Y)]);B=np.array([np.sin(Y)*np.cos(P),np.sin(P),np.cos(Y)*np.cos(P)]);U=np.cross(B,R);AT=np.array([10.7,2.3,-6.9])
def px(x,y,z):q=np.stack(np.broadcast_arrays(x,y,z),-1)-AT;return 1792+q@R*PXU,512-q@U*PXU
def world(lx,ly,h): # point at height h under a logical pixel
    a=(lx-1792)/PXU;b=(512-ly)/PXU;p0=AT+a[...,None]*R+b[...,None]*U;t=(h-p0[...,1])/B[1];return p0+t[...,None]*B
def heightAt(x,z):
    o=np.zeros_like(x);o=np.where((z<=-17)&(x>-14.2)&(x<30.2),3.,o);r=(x>24.5)&(x<28.5)&(z>-25)&(z<-16);o=np.where(r,3*(-16-z)/9,o);b=(x>-3.6)&(x<3.6)&(z>16.4)&(z<25.6);o=np.where(b,1.15*np.sin((z-16.4)/9.2*np.pi),o);s=(x>-6.2)&(x<6.2)&(z>-17)&(z<-9);o=np.where(s,3*(-9-z)/8,o);return o,(r|b|s)
if __name__=='__main__':
    C=cv2.imread('world/world.png');u=cv2.addWeighted(C,1.45,cv2.GaussianBlur(C,(0,0),.8),-.45,0);0 and cv2.imwrite('painted/art/town.webp',u,[cv2.IMWRITE_WEBP_QUALITY,86])
    h=np.load('world/height.npy').astype(np.float32)/1000-5;ly,lx=np.mgrid[0:H,0:W].astype(np.float32);lx+=.5-X0;ly+=.5-Y0;w=world(lx,ly,h);g,sl=heightAt(w[...,0],w[...,2]);obj=h>g+np.where(sl,.55,.3)
    # the cages the 3D braziers have but the painted ones do not
    T=json.load(open('world/town.json'))
    for x,y,z,S in json.load(open('world/braziers.json')):
        cx,cy=px(x,y+1.0,z);a=(np.hypot(lx-cx,ly-cy)<70)&(h>y+1.27*S)&(np.hypot(w[...,0]-x,w[...,2]-z)<.95);obj&=~a
    # the saint's corner was painted first and freer than the plan: there the outlines I drew by hand decide what is solid
    m=cv2.imread('painted_v4/art/masks.png');house=np.zeros((H,W),bool);house[Y0:Y0+1024,:3584]=m[...,2]>127;hand=np.maximum(m[...,2],m[...,0])>127
    full=np.zeros((H,W),bool);full[Y0:Y0+1024,:3584]=hand;reg=((lx>1490)&(lx<1990)&(ly>40)&(ly<640))|((lx>1400)&(lx<1790)&(ly>700)&(ly<985))
    # heights for hand-drawn pixels the plan calls ground: borrow the nearest solid one
    d,lab=cv2.distanceTransformWithLabels((~obj).astype(np.uint8),cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL);ys,xs=np.where(obj);lut=np.zeros(lab.max()+1,np.int64);lut[lab[ys,xs]]=ys*W+xs;hn=h.ravel()[lut[lab]]
    o2=np.where(reg,full,obj|house);h2=np.where(o2&~obj,hn,h);gw=world(lx,ly,np.zeros_like(h))
    # pixels no longer solid lie on the ground beneath: settle them onto it
    gy=np.zeros_like(h)
    for _ in range(8):q=world(lx,ly,gy);gy,_s=heightAt(q[...,0],q[...,2])
    drop=(~o2)&obj;h2=np.where(drop,gy,h2);print('solid',o2.mean(),'dropped',drop.mean())
    hb=cv2.medianBlur(h2.astype(np.float32),5);gr=(np.roll(hb,3,0)-np.roll(hb,-3,0))/(6/(PXU*np.cos(P)));up=cv2.GaussianBlur(cv2.medianBlur(np.clip(gr,-.2,1.1).astype(np.float32),5),(0,0),2.2);flag=np.where(o2,np.clip(90+165*(up-.55)/.4,90,255),0).astype(np.uint8) # 90 = looks at the sky, 255 = stands upright
    v=np.clip(np.round((h2+4)*64),0,65535).astype(np.uint16);out=np.dstack([flag,(v&255).astype(np.uint8),(v>>8).astype(np.uint8)]);cv2.imwrite('painted/art/plan.png',out,[cv2.IMWRITE_PNG_COMPRESSION,9])
    d=C.copy();d[o2]=(d[o2]*.5+np.array((255,120,0))*.5).astype(np.uint8);cv2.imwrite('shots/up.jpg',cv2.resize(flag,None,fx=.4,fy=.4,interpolation=cv2.INTER_AREA));cv2.imwrite('shots/plan.jpg',cv2.resize(d,None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA))
