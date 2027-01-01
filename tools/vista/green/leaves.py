# Cuts the side leaves out of a painted frond, lays each out straight and packs them into one picture: eight rows, foot of the leaf at the left, tip at the right.
#   python -I leaves.py <out folder>      writes fern_c.png (colour, leaf or none) fern_n.png (how the surface leans), cycad_c.png cycad_n.png
# Rows 0 to 5 green, 6 withered, 7 the stalk (solid). plants.mjs hangs them on the fronds one by one.
import sys,os,numpy as np
from PIL import Image
from scipy import ndimage as N
here=os.path.dirname(os.path.abspath(__file__));out=sys.argv[1];W,H=1024,128
lin=lambda v:np.where(v<=.04045,v/12.92,((v+.055)/1.055)**2.4);srgb=lambda v:np.where(v<=.0031308,v*12.92,1.055*np.clip(v,1e-7,1)**(1/2.4)-.055)
# file | half the stalk, pixels | how high a row the leaf fills | mean colour it is to have, linear (the shore's, tools/vista/shore/leaves.mjs, and lighter by what the corners of the crowns take away again) | dry
KIND={'fern':('art/frond-giant.webp',15,.92,(.140,.205,.020),(.135,.080,.036)),'cycad':('../shore/art/frond-cycad2.webp',11,.92,(.122,.185,.024),(.150,.100,.045))}
for name,(file,rib,fill,mean,dry) in KIND.items():
    a=np.asarray(Image.open(os.path.join(here,file)).convert('RGBA')).astype(np.float32)/255;A=a[...,3];C=lin(a[...,:3]);h,w=A.shape;solid=A>.5
    r=np.where(solid[int(h*.93)])[0];cx=int((r.min()+r.max())/2);m=solid.copy()
    for y in range(h):# the stalk is not quite upright: follow it
        k=np.where(solid[y,max(0,cx-26):cx+27])[0];m[y,cx-rib:cx+rib+1]=False
    l,n=N.label(m);o=N.find_objects(l);s=N.sum(m,l,range(1,n+1));rows=[]
    fits=[k for k in range(n) if (o[k][1].stop-o[k][1].start)<w*.53 and (o[k][0].stop-o[k][0].start)<h*.11]
    for k in sorted(fits,key=lambda k:-s[k]):
        q=o[k];ww=q[1].stop-q[1].start;hh=q[0].stop-q[0].start
        rows.append(k)
    rows=rows[:6];print(name,'side leaves',[(int(s[k]),o[k][1].stop-o[k][1].start) for k in rows]);assert len(rows)==6
    col=np.zeros((1024,1024,3),np.float32);al=np.zeros((1024,1024),np.float32)
    def straight(k):
        M=l==k+1;M=N.binary_dilation(M,iterations=2)&(A>0)|M;q=o[k];x0,x1=q[1].start,q[1].stop;right=(x0+x1)/2>cx;ys=np.arange(h);xs=np.arange(x0,x1)
        mid=np.array([ (ys[M[:,x]].mean() if M[:,x].any() else np.nan) for x in xs]);wide=np.array([np.ptp(ys[M[:,x]]) if M[:,x].any() else 0 for x in xs]);ok=~np.isnan(mid)
        f=np.polynomial.Polynomial.fit(xs[ok],mid[ok],5);c=f(xs);t=np.gradient(c);arc=np.concatenate([[0],np.cumsum(np.hypot(1,t))[1:]])
        if not right:arc=arc[-1]-arc
        u=(np.arange(W)+.5)/W*arc.max();order=np.argsort(arc);X=np.interp(u,arc[order],xs[order]);Y=f(X);T=f.deriv()(X);nn=np.hypot(1,T);half=(np.percentile(wide/np.hypot(1,t),97)/2+3)/fill
        v=((np.arange(H)+.5)/H*2-1)*half;sx=X[None]+(-T/nn)[None]*v[:,None]*(1);sy=Y[None]+(1/nn)[None]*v[:,None]
        mask=np.where(M,A,0);B=N.map_coordinates(mask,[sy,sx],order=1);P=[N.map_coordinates(C[...,e]*mask,[sy,sx],order=1)/np.maximum(B,.02) for e in range(3)];return np.stack(P,-1),np.clip(B,0,1)
    for i,k in enumerate(rows):
        c,b=straight(k);g=c[b>.9].mean(0);c=np.array(mean)*np.maximum(c/g,1e-3)**.95;col[i*H:(i+1)*H]=c;al[i*H:(i+1)*H]=b
    lum=col[H:2*H]@np.array([.2126,.7152,.0722],np.float32);e=lum[al[H:2*H]>.9].mean();col[6*H:7*H]=np.array(dry)*((lum/e)**.8)[...,None];al[6*H:7*H]=al[H:2*H]
    if name=='fern':pa=C[int(h*.90):int(h*.985),cx-rib+4:cx+rib-3];pa=np.asarray(Image.fromarray((np.clip(srgb(pa),0,1)*255).astype(np.uint8)).rotate(90,expand=True).resize((W,H),Image.LANCZOS)).astype(np.float32)/255;stalk=lin(pa)*.55
    # both carry the stalk of the fern: the cycad's is too thin in the painting
    col[7*H:]=stalk;al[7*H:]=1
    # what lies between the leaves takes their colour
    idx=N.distance_transform_edt(al<.6,return_distances=False,return_indices=True);col=col[idx[0],idx[1]]
    d=N.distance_transform_edt(al>.5);lim=7 if name=='fern' else 16;dome=np.sqrt(1-(1-np.clip(d/lim,0,1))**2)*lim*.55;L=srgb(col@np.array([.2126,.7152,.0722],np.float32));L=np.where(al>.5,L,L[al>.5].mean());Z=N.gaussian_filter(dome,1.5)+(N.gaussian_filter(L,1)-N.gaussian_filter(L,9))*(26 if name=='fern' else 34)
    gy,gx=np.gradient(Z);s=np.hypot(gx,gy);q=np.minimum(1,1.0/np.maximum(s,1e-6));gx*=q;gy*=q;z=1/np.sqrt(gx*gx+gy*gy+1);nrm=np.stack([.5-.5*gx*z,.5+.5*gy*z,.5+.5*z],-1)
    Image.fromarray(np.dstack([(np.clip(srgb(col),0,1)*255+.5),al*255]).astype(np.uint8),'RGBA').save(f'{out}/{name}_c.png');Image.fromarray((nrm*255+.5).astype(np.uint8)).save(f'{out}/{name}_n.png')
