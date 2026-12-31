# draws what sketch.mjs has bent: python sketch.py <files> out.png
import sys,json,numpy as np;from PIL import Image,ImageDraw;from concurrent.futures import ProcessPoolExecutor
T=sys.argv[1]
def one(a):
 i,o=a;I=np.fromfile(T+'.idx','u4').reshape(-1,3);n=I.max()+1;P=np.memmap(T+'.bin','f4','r').reshape(-1,n,3)[i].astype('f8');m=o['meta'][i];y=np.radians(float(o['yaw']))+m['yaw'];p=np.radians(float(o['pitch']));D=np.array([np.sin(y)*np.cos(p),np.sin(p),np.cos(y)*np.cos(p)]);X=np.array([np.cos(y),0,-np.sin(y)]);U=np.cross(D,X);C=np.array(m['c']);w=int(o['px']);h=int(w*.58);k=w/float(o['wide'])
 im=np.zeros((h,w,3),'u1');zb=np.full((h,w),-1e9);im[:]=(176,182,190)
 # the sand, with a line every metre
 g=np.stack(np.meshgrid(np.arange(-14,14.01,.04),np.arange(-14,14.01,.04)),-1).reshape(-1,2);b=np.stack([np.round(C[0])+g[:,0],0*g[:,0],np.round(C[2])+g[:,1]],1);q=b-C;u=(q@X*k+w/2).astype(int);v=(h/2-q@U*k).astype(int);f=(u>=0)&(v>=0)&(u<w)&(v<h);ln=(np.abs(b[:,0]-np.round(b[:,0]))<.03)|(np.abs(b[:,2]-np.round(b[:,2]))<.03);im[v[f],u[f]]=np.where(ln[f][:,None],(150,132,105),(188,172,142));zb[v[f],u[f]]=(q@D)[f]
 t=P[I];nn=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]);nn/=np.maximum(np.linalg.norm(nn,axis=1),1e-12)[:,None];L=np.array([.35,.85,.2])@np.stack([X,U,D]);s=.22+.62*np.clip(nn@L,0,1)+.14*np.clip(nn@D,0,1);col=s[:,None]*np.array([150,120,92]);cen=t.mean(1);r=cen@np.array([np.cos(m['yaw']),0,-np.sin(m['yaw'])]) # its left side a little redder than its right
 for g in np.random.default_rng(1).dirichlet((1,1,1),26):
  q=np.einsum('k,ikj->ij',g,t)-C;u=(q@X*k+w/2).astype(int);v=(h/2-q@U*k).astype(int);f=(u>=0)&(v>=0)&(u<w)&(v<h);u,v,d,c=u[f],v[f],(q@D)[f],col[f];z=np.argsort(d);u,v,d,c=u[z],v[z],d[z],c[z];b=d>=zb[v,u]-1e-3;zb[v[b],u[b]]=d[b];im[v[b],u[b]]=c[b]
 im=Image.fromarray(im);d=ImageDraw.Draw(im);d.text((4,2),f"{m['t']:.2f}  {m['n']} {m['k']:.2f}  {'L' if m['on'][0] else '-'}{'R' if m['on'][1] else '-'}  low {P[:,1].min():.2f}",fill=(0,0,0));return im
if __name__=='__main__':
 o=json.load(open(T+'.json'));N=len(o['meta']);c=int(o['cols'])
 with ProcessPoolExecutor(min(12,N)) as e:R=list(e.map(one,[(i,o) for i in range(N)]))
 w,h=R[0].size;S=Image.new('RGB',(c*w,-(-N//c)*h))
 for i,r in enumerate(R):S.paste(r,(i%c*w,i//c*h))
 S.save(sys.argv[2])
