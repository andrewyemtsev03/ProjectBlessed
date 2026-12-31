# Eyelids: over each eye a small dome that just clears whatever the sculpt has there, its rim sunk into the skin, wearing a piece of hide from beside the eye. One bone each (LeftLid, RightLid, under Head, on the upper edge of the eye): squeezed up to nothing and drawn into the skull the eye is open; body.js does that (b.lid, 0 open .. 1 shut).
# rig.EYES=(y, z, half its length along z, half its height)      8_dump.py calls add()
import numpy as np
NU,NV=9,7
def hits(P,I,sd,y,z):# the outermost skin seen from the side at these places: x (away from the middle), triangle, and where in it
 a,b,c=(P[I[:,k]] for k in range(3));d=(b[:,2]-a[:,2])*(c[:,1]-a[:,1])-(c[:,2]-a[:,2])*(b[:,1]-a[:,1]);ok=abs(d)>1e-12;X=np.full(len(y),-9.);T=np.full(len(y),-1);W=np.zeros((len(y),3))
 for i,(yy,zz) in enumerate(zip(y,z)):
  with np.errstate(all='ignore'):s=((zz-a[:,2])*(c[:,1]-a[:,1])-(c[:,2]-a[:,2])*(yy-a[:,1]))/d;t=((b[:,2]-a[:,2])*(yy-a[:,1])-(zz-a[:,2])*(b[:,1]-a[:,1]))/d
  m=np.where(ok&(s>=-1e-6)&(t>=-1e-6)&(s+t<=1+1e-6))[0]
  if len(m):x=(a[m,0]+s[m]*(b[m,0]-a[m,0])+t[m]*(c[m,0]-a[m,0]))*sd;k=x.argmax();X[i]=x[k];T[i]=m[k];W[i]=[1-s[m[k]]-t[m[k]],s[m[k]],t[m[k]]]
 return X,T,W
def add(rig,P,N,UV,I,M,B):
 ey,ez,ha,hb=rig.EYES;h=max(ha,hb);out=[P],[N],[UV],[I];n0=len(P);cols=[];col=len(B);near=I[(np.hypot(P[I].mean(1)[:,1]-ey,P[I].mean(1)[:,2]-ez)<h*7)];up=[]
 v,u=np.mgrid[0:1:NV*1j,-1:1:NU*1j];w=np.sqrt(np.clip(1-(2*v-1)**2,0,1));gz=np.sign(u)*abs(u)*np.maximum(w,.32);gy=1-2*v;r=np.clip(np.hypot(gz,gy),0,1)
 for s,(S,sd) in enumerate((('Left',1),('Right',-1))):
  y,z=(ey+gy*hb).ravel(),(ez+gz*ha).ravel();side=near[(P[near].mean(1)[:,0]*sd>0)];X,_,_=hits(P,side,sd,y,z);R=r.ravel();rim=R>.93;Q=np.c_[np.ones(len(y)),y-ey,z-ez,(z-ez)**2,(y-ey)**2];c=np.linalg.lstsq(Q[rim],X[rim],rcond=None)[0];base=Q@c;yy,zz=np.mgrid[-1:1:41j,-1:1:41j];q=np.hypot(yy,zz)<.93;fy,fz=ey+yy[q]*hb,ez+zz[q]*ha;D,_,_=hits(P,side,sd,fy,fz);q2=1-np.hypot(yy[q],zz[q])**2;need=(D-np.c_[np.ones(len(fy)),fy-ey,fz-ez,(fz-ez)**2,(fy-ey)**2]@c+.035*h)/np.maximum(q2,.13);b=np.clip(np.percentile(need,97),.10*h,.55*h);x=base+b*(1-R**2);x=np.where(R>.93,np.minimum(X,base)-.06*h,np.maximum(x,X+.03*h));V=np.c_[x*sd,y,z]
  # faces outward on both sides
  g=np.arange(NU*NV).reshape(NV,NU);f=np.r_[np.c_[g[:-1,:-1].ravel(),g[1:,:-1].ravel(),g[1:,1:].ravel()],np.c_[g[:-1,:-1].ravel(),g[1:,1:].ravel(),g[:-1,1:].ravel()]];fn=np.cross(V[f[:,1]]-V[f[:,0]],V[f[:,2]]-V[f[:,0]]);f=f if (fn[:,0]*sd).sum()>0 else f[:,::-1];f=f[np.linalg.norm(np.cross(V[f[:,1]]-V[f[:,0]],V[f[:,2]]-V[f[:,0]]),axis=1)>1e-9];fn=np.cross(V[f[:,1]]-V[f[:,0]],V[f[:,2]]-V[f[:,0]]);n=np.zeros_like(V);[np.add.at(n,f[:,k],fn) for k in range(3)];n/=np.linalg.norm(n,axis=1)[:,None]+1e-20
  # its hide: the nearest place beside the eye that lies in one piece of the pictures
  E=np.unique(np.sort(np.r_[f[:,:2],f[:,1:]],1),axis=0);best=None
  for sc in(1,.75,.55,.4,.3):
   for dist in np.arange(1.7,6,.3):
    for an in np.radians(np.arange(0,360,15)):
     Y,Z=ey+dist*h*np.sin(an)+gy.ravel()*hb*sc,ez+dist*h*np.cos(an)+gz.ravel()*ha*sc;X2,T,W=hits(P,side,sd,Y,Z)
     if (T<0).any():continue
     t=side[T];uv=(UV[t]*W[:,:,None]).sum(1);p3=(P[t]*W[:,:,None]).sum(1);l=np.linalg.norm(uv[E[:,0]]-uv[E[:,1]],axis=1)/np.maximum(np.linalg.norm(p3[E[:,0]]-p3[E[:,1]],axis=1),1e-6);
     if l.max()<2.2*np.median(l) and np.ptp(X2)<2.2*h*sc and (N[t][:,:,0]*sd).mean()>.45:best=(uv,sc,dist,np.degrees(an));break
    if best:break
   if best:break
  assert best,'no hide for the lid'
  print(S+'Lid','bulge',round(b,4),'hide taken',[round(float(q),2) for q in best[1:]],'to the size of',best[1]);top=np.array([(base[NU//2])*sd,ey+hb,ez]);out[0].append(V);out[1].append(n);out[2].append(best[0]);out[3].append(f+n0+s*NU*NV);up.append([S+'Lid','Head',top.tolist()])
 w=np.zeros((n0+2*NU*NV,M.shape[1]+2));w[:n0,:M.shape[1]]=M
 for s in(0,1):w[n0+s*NU*NV:n0+(s+1)*NU*NV,col+s]=1
 return [np.concatenate(q) for q in out]+[w,B+up,{'in':round(.9*h,5),'over':round(.045*h,5)},len(out[3][1])*2]
