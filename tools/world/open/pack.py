# cut the finished painting into squares for the game, together with the map of how high every pixel stands
import cv2,numpy as np,json,os,sys,subprocess,world as w
from concurrent.futures import ThreadPoolExecutor
O=w.O;G='/home/claude/project-blessed/game/art';SQ,AP=1024,16;N=840;PXU=1024/15.5;P=.76;Y=np.pi/4
KX=PXU*np.sqrt(.5);KY=KX*np.sin(P);KH=PXU*np.cos(P)
subprocess.run(['node','export.mjs'],check=True,cwd=os.path.dirname(os.path.abspath(__file__)));LAY=json.load(open(O+'/lay.json'));HW=np.fromfile(O+'/H.f32',np.float32).reshape(N,N);FR=np.fromfile(O+'/F.u8',np.uint8).reshape(N*2,N*2)
import choir,vigil_map as vm;HW,FR=vm.ground(HW,FR);HW,FR=choir.ground(HW,FR);old=lambda x,z:choir.clear(x,z) or vm.clear(x,z);HW=HW.astype(np.float32)
sd=cv2.distanceTransform(FR,cv2.DIST_L2,5)-cv2.distanceTransform(1-FR,cv2.DIST_L2,5);sd=cv2.GaussianBlur(sd*.25,(0,0),1.2)[::2,::2]
ZONES=vm.ZONES+[['The Drowned Choir','The great window fell first. It still remembers the sun.',-46,81,13],['The Singers\u2019 Loft','Seven mouths open. Listen for the one that is breathing.',-41.9,57.7,7.5]]
LIGHTS=[[-64.2,2.2,79,11,1.3],[-48,2.6,61.5,12,1.2],[-41.5,2.5,54,10,.8],[-46,.6,80.7,14,.5]]
def heights():
    os.makedirs(G,exist_ok=True);v=np.clip(np.round((HW+4)*64),0,65535).astype(np.uint16);f=np.clip(sd*24+128,0,255).astype(np.uint8);cv2.imwrite(G+'/land.webp',np.dstack([f,(v&255).astype(np.uint8),(v>>8).astype(np.uint8)]),[cv2.IMWRITE_WEBP_QUALITY,101])
    L=json.load(open(O+'/land.json'));T=json.load(open(G+'/town.json'));r=lambda q:round(float(q),3);at=lambda x,z:sd[int(np.clip((z+218)*2,0,N-1)),int(np.clip((x+215)*2,0,N-1))]
    new=[c for c in L['tcols'] if (abs(abs(c['x'])-43.6)<.1 and (c['z']<-20 or abs(c['z']-35.4)<.1 and c.get('disc'))) or c['z']<-55]
    new=[c for c in new if not(c.get('hw')==2.5 and c.get('hd')==.8)]
    cols=[];
    for c in L['cols']+new:
        if c not in new and old(c['x'],c['z']):continue
        if abs(c['x']+99.4)<.05 and abs(c['z']-40)<.05:c['x']=-98.7 # the lamp on the jetty leaves room to pass
        if c not in new and at(c['x'],c['z'])<-c['r']-1.5:continue
        cols.append([r(c['x']),r(c['z']),r(c['r']),r(c.get('y') or 0),r(c.get('h',3))] if c.get('disc') else [r(c['x']),r(c['z']),r(c['hw']),r(c['hd']),r(c['c']),r(c['s']),r(c.get('y') or 0),r(c.get('h',3))])
    # roots, bones, stone fingers: whatever lies low on the ground is stepped around, not on
    import base64;M=json.load(open('../town3d/wild/models.json'))
    for n in('ribs','hollow','hand','sainthead','log','barge'):
        p=np.frombuffer(base64.b64decode(M[n]['p']),np.float32).reshape(-1,3);i=np.frombuffer(base64.b64decode(M[n]['i']),np.uint32).reshape(-1,3);t=p[i];p=np.concatenate([p]+[t@np.array(b,np.float32) if 0 else (t*np.array(b,np.float32)[None,:,None]).sum(1) for b in([.34,.33,.33],[.6,.2,.2],[.2,.6,.2],[.2,.2,.6],[.5,.5,0],[0,.5,.5],[.5,0,.5])])
        for x,y,z,s,a in dict((k,v) for k,v in L['trees'])[n]:
            X=x+s*(p[:,0]*np.cos(a)+p[:,2]*np.sin(a));Z=z+s*(-p[:,0]*np.sin(a)+p[:,2]*np.cos(a));Y=y+s*p[:,1];g=np.array([HW[int(np.clip((c+218)*2,0,N-1)),int(np.clip((b+215)*2,0,N-1))] for b,c in zip(X,Z)]);k=(Y>g+.18)&(Y<g+1.5)
            for q in {(round(b/.8),round(c/.8)) for b,c in zip(X[k],Z[k])}:
                if at(q[0]*.8,q[1]*.8)>-.6 and not old(q[0]*.8,q[1]*.8):cols.append([r(q[0]*.8),r(q[1]*.8),.42,r(y),1.2])
    lights=[[r(l[k]) for k in('x','y','z','r','i')] for l in L['lights'] if not old(l['x'],l['z'])]+LIGHTS;L['fx']=[f for f in L['fx'] if not old(f[0],f[2])];LAY['hard']=[h for h in LAY['hard'] if not old(h[0],h[1])];LAY['zones']=ZONES+[z for z in LAY['zones'] if not old(z[2],z[3])];json.dump({**LAY,'cols':cols,'lights':lights,'fx':[[r(v) for v in f] for f in L['fx']],'shelf':{n:l for n,l in L['trees'] if not n.startswith('tree') and n not in('rocks','spruce','willow','grave')}},open(G+'/land.json','w'),separators=(',',':'));print('things in the way',len(cols),'lights',len(lights))
def world(lx,ly,h):a=(lx-1792)/KX+17.6;b=(ly-512-2.3*KH+KH*h)/KY+3.8;return (a+b)/2,(b-a)/2
def plan():
    # stitch every picture's heights (they come from one model, so they simply agree)
    A=np.lib.format.open_memmap(O+'/hgt.npy','w+',np.uint16,(w.WH,w.WW));B=np.lib.format.open_memmap(O+'/kind.npy','w+',np.uint8,(w.WH,w.WW))
    for i,j in json.load(open('tiles.json')):
        z=np.load(f'{O}/g/{i}_{j}.npz');y,x=j*w.SY,i*w.SX;A[y:y+w.TH,x:x+w.TW]=z['h'];B[y:y+w.TH,x:x+w.TW]=z['f']+1
    vm.plan(A,B);choir.plan(A,B);A.flush();B.flush()
OLD=cv2.imread(G+'/plan.png') if os.path.exists(G+'/plan.png') else cv2.imread(O+'/plan_town.png')
OFF=4 # how far below the square heights begin (4 in the world, more in a land that goes deep)
def strip(A,B,x0,y0,W,H): # plan for a rectangle of the sheet, as the three numbers per pixel the game reads
    pad=8;X0,Y0=x0-pad,y0-pad;xs=np.clip(np.arange(X0,X0+W+2*pad),0,w.WW-1);ys=np.clip(np.arange(Y0,Y0+H+2*pad),0,w.WH-1);h=A[ys[0]:ys[-1]+1,xs[0]:xs[-1]+1][np.ix_(ys-ys[0],xs-xs[0])].astype(np.float32)/1000-OFF;k=B[ys[0]:ys[-1]+1,xs[0]:xs[-1]+1][np.ix_(ys-ys[0],xs-xs[0])]
    lx=(xs+w.OX+.5).astype(np.float32)[None];ly=(ys+w.OY+.5).astype(np.float32)[:,None];wx,wz=world(lx,ly,h);g=cv2.remap(HW,((wx+215)*2).astype(np.float32),((wz+218)*2).astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE);obj=(k==2)&(h>g+.28);h=np.where(k==0,0,h)
    hb=cv2.medianBlur(h.astype(np.float32),5);gr=(np.roll(hb,3,0)-np.roll(hb,-3,0))/(6/KH);up=cv2.GaussianBlur(cv2.medianBlur(np.clip(gr,-.2,1.1).astype(np.float32),5),(0,0),2.2);fl=np.where(obj,np.clip(90+165*(up-.55)/.4,90,255),0).astype(np.uint8)
    q=np.where(obj,np.round((h+OFF)*16)*4,np.round((h+OFF)*8)*8);v=np.clip(q,0,65535).astype(np.uint16);o=np.dstack([fl//8*8,(v&255).astype(np.uint8),(v>>8).astype(np.uint8)])[pad:-pad,pad:-pad]
    # the town keeps the map it has
    tx,ty=-1024-w.OX,-1280-w.OY;a0,a1=max(x0,tx+40),min(x0+W,tx+4608-40);b0,b1=max(y0,ty+40),min(y0+H,ty+2944-40)
    if a0<a1 and b0<b1:
        keep=OLD[b0-ty:b1-ty,a0-tx:a1-tx];gx,gy=w.GATE[0]-w.OX,w.GATE[1]-w.OY;m=np.ones(keep.shape[:2],bool);m[max(0,gy-b0):max(0,gy+w.GATE[3]-b0),max(0,gx-a0):max(0,gx+w.GATE[2]-a0)]=False;d=o[b0-y0:b1-y0,a0-x0:a1-x0]
        if OFF!=4:kv=keep[...,1].astype(np.int32)+keep[...,2].astype(np.int32)*256+(OFF-4)*64;keep=np.dstack([keep[...,0],(kv&255).astype(np.uint8),(kv>>8).astype(np.uint8)])
        d[m]=keep[m]
    return o
def lift(c,x0,y0,st=1): # out in the country the night is a touch lighter, so the ground reads
    h,ww=c.shape[:2];q=8;lx=(np.arange(0,ww+q,q)*st+x0+w.OX).astype(np.float32)[None];ly=(np.arange(0,h+q,q)*st+y0+w.OY).astype(np.float32)[:,None];x,z=world(lx,ly,0);d=np.maximum.reduce([-44.6-x,x-44.6,-58-z,z-36.6]);t=np.clip(d/16,0,1);t=t*t*(3-2*t);t=cv2.resize(t.astype(np.float32),None,fx=q,fy=q,interpolation=cv2.INTER_LINEAR)[:h,:ww,None];L=(255*(np.arange(256)/255.)**.89).astype(np.float32);return np.clip(c*(1-t)+L[c]*t,0,255).astype(np.uint8)
def far(S,fade):t=lift(np.array(S[::2,::2]),0,0,2);t=cv2.resize(t,(2432,1584),interpolation=cv2.INTER_AREA);t=(t*cv2.resize(fade.astype(np.float32),(2432,1584))[...,None]).astype(np.uint8);cv2.imwrite(G+'/far.webp',t,[cv2.IMWRITE_WEBP_QUALITY,72])
def squares(only=None):
    _,M=w.sheets('r');S=np.load(O+'/final.npy',mmap_mode='r+');vm.paint(S);S.flush();A=np.load(O+'/hgt.npy',mmap_mode='r');B=np.load(O+'/kind.npy',mmap_mode='r');os.makedirs(G+'/w',exist_ok=True);has=[];sm=cv2.resize(np.array(M[::8,::8]),None,fx=1,fy=1);ed=cv2.distanceTransform(cv2.copyMakeBorder((sm>0).astype(np.uint8),1,1,1,1,cv2.BORDER_CONSTANT,value=1),cv2.DIST_L2,5)[1:-1,1:-1]*8;fade=np.clip(ed/150,0,1);fade=fade*fade*(3-2*fade)
    def one(ij):
        i,j=ij;x0,y0=i*SQ-AP,j*SQ-AP;n=SQ+2*AP;xs=np.clip(np.arange(x0-4,x0+n+4),0,w.WW-1);ys=np.clip(np.arange(y0-4,y0+n+4),0,w.WH-1);m=np.array(M[ys[0]:ys[-1]+1,xs[0]:xs[-1]+1])
        if not m.any():return None
        c=np.array(S[ys[0]:ys[-1]+1,xs[0]:xs[-1]+1])[np.ix_(ys-ys[0],xs-xs[0])];u=cv2.addWeighted(c,1.45,cv2.GaussianBlur(c,(0,0),.8),-.45,0)[4:-4,4:-4];u=lift(u,x0,y0)
        f=cv2.remap(fade.astype(np.float32),*np.meshgrid(((np.arange(x0,x0+n)+.5)/8-.5).astype(np.float32),((np.arange(y0,y0+n)+.5)/8-.5).astype(np.float32)),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
        if f.min()<1:u=(u*f[...,None]).astype(np.uint8)
        return [i,j],u,strip(A,B,x0,y0,n,n)
    # four squares travel together in one file
    def block(b):
        n=SQ+2*AP;U=np.zeros((2*n,2*n,3),np.uint8);Q=U.copy();got=[]
        for k in((0,0),(1,0),(0,1),(1,1)):
            i,j=b[0]*2+k[0],b[1]*2+k[1]
            if i>18 or j>12:continue
            r=one((i,j))
            if r:got.append(r[0]);U[k[1]*n:k[1]*n+n,k[0]*n:k[0]*n+n]=r[1];Q[k[1]*n:k[1]*n+n,k[0]*n:k[0]*n+n]=r[2]
        cv2.imwrite(f'{G}/w/{b[0]}_{b[1]}.webp',U,[cv2.IMWRITE_WEBP_QUALITY,82]);cv2.imwrite(f'{G}/w/{b[0]}_{b[1]}p.webp',Q,[cv2.IMWRITE_WEBP_QUALITY,101]);return got
    L=[(i,j) for j in range(7) for i in range(10) if not only or (i,j) in only]
    with ThreadPoolExecutor(2) as ex:has=[r for g in ex.map(block,L) for r in g]
    if not only:
        json.dump([f'{i}_{j}' for i,j in has],open(G+'/squares.json','w'),separators=(',',':'));far(S,fade)
    print(len(has),'squares')
if __name__=='__main__':
    a=sys.argv[1:] or ['heights','plan','squares']
    for f in a:globals()[f]()
