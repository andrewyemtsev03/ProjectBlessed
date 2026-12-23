# From a walk map (green ground, blue water, red things) to heights, walls and what hides what: shared by every painted place
import cv2,numpy as np
P=.76;PXU=1024/15.5;KX=PXU*np.sqrt(.5);KY=KX*np.sin(P);KH=PXU*np.cos(P);OX,OY=-8448,-6144
def split(W):
    b,g,r=[W[...,i].astype(int) for i in range(3)];RED=((r>130)&(g<130)&(b<130)).astype(np.uint8);GRN=((g>120)&(r<130)&(b<140)).astype(np.uint8);RED=cv2.medianBlur(RED,3);return RED,cv2.morphologyEx(cv2.medianBlur(GRN,3),cv2.MORPH_CLOSE,np.ones((3,3),np.uint8))&(1-RED)
OFF=4 # same as in pack.py
class Frame: # a picture lying at AT on the sheet, S sheet pixels to a map pixel
    def __init__(s,at,S,size):s.AT,s.S,(s.mh,s.mw)=at,S,size
    def px(s,x,z,h):return (1792+KX*(x-z-17.6)-OX-s.AT[0])/s.S,(512+2.3*KH-KH*h+KY*(x+z-3.8)-OY-s.AT[1])/s.S
    def world(s,u,v,h=0):
        a=(u*s.S+s.AT[0]+OX-1792)/KX+17.6;c=(v*s.S+s.AT[1]+OY-512-2.3*KH+KH*h)/KY+3.8;return (a+c)/2,(c-a)/2
    def look(s,M,u,v,d=0):return np.where((u>=0)&(u<s.mw-1)&(v>=0)&(v<s.mh-1),M[np.clip(np.round(v),0,s.mh-1).astype(int),np.clip(np.round(u),0,s.mw-1).astype(int)],d)
    def plan(s,A,B,RED,IN,G): # every red thing stands on the line where it meets floor or water below it; arches rest on their legs
        mh,mw,S=s.mh,s.mw,s.S;yy,xx=np.mgrid[0:mh,0:mw];F=np.zeros((mh,mw),np.float32);n,lab,st,_=cv2.connectedComponentsWithStats(RED);run=np.zeros((mh,mw),np.int32);cur=np.zeros(mw,np.int32)
        for y in range(mh-1,-1,-1):
            red=RED[y]>0;below=RED[y+1]>0 if y+1<mh else np.zeros(mw,bool);cur=np.where(red&~below,y,cur);run[y]=np.where(red,cur,0)
        for i in range(1,n):
            a,d,cw,ch,ar=st[i];c,e=a+cw,d+ch
            if ar<12:continue
            m=lab[d:e,a:c]==i;ys,xs=np.where(m);foot=np.full(cw,-1.,np.float32);np.maximum.at(foot,xs,run[d:e,a:c][m].astype(np.float32));q=61;f=foot.copy();f[f<0]=e;line=cv2.erode(cv2.dilate(f[None],np.ones((1,q))),np.ones((1,q)))[0] if cw>8 else f
            R=run[d:e,a:c].astype(np.float32);L=line[None].repeat(ch,0);up=L-R;F[d:e,a:c][m]=np.where((up>6)&(up<150),L,R)[m]
        fy=np.clip(F.round().astype(int)+3,0,mh-1);base=G[fy,xx];x,y=s.AT;w,h=min(int(round(mw*S)),A.shape[1]-x),min(int(round(mh*S)),A.shape[0]-y);u=((np.arange(w)+.5)/S-.5).astype(np.float32);v=((np.arange(h)+.5)/S-.5).astype(np.float32)
        k3=np.ones((3,3));fill=np.where(RED>0,F,0).astype(np.float32);fill=np.maximum(fill,cv2.dilate(fill,k3)*(RED==0));bs0=np.where(RED>0,base,cv2.dilate(np.where(RED>0,base,0).astype(np.float32),k3)).astype(np.float32);rf=RED.astype(np.float32)
        for r0 in range(0,h,1024): # in strips, the picture is large
            V,U=np.meshgrid(v[r0:r0+1024],u,indexing='ij');red=cv2.remap(rf,U,V,cv2.INTER_LINEAR)>.5;ins=cv2.remap(IN,U,V,cv2.INTER_NEAREST)>0;H2=np.where(red,cv2.remap(bs0,U,V,cv2.INTER_NEAREST)+(cv2.remap(fill,U,V,cv2.INTER_NEAREST)-V+.5)*S/KH,cv2.remap(G,U,V,cv2.INTER_LINEAR))
            a=A[y+r0:y+r0+V.shape[0],x:x+w];c=B[y+r0:y+r0+V.shape[0],x:x+w];a[ins]=np.clip((H2[ins]+OFF)*1000,0,65535).astype(np.uint16);c[ins]=np.where(red[ins],2,1)
