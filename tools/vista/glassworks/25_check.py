# Measures the finished files against the plan and the anchors: node 24_dump.mjs && python 25_check.py
import os,sys,json,math,numpy as np
from embreex import rtcore_scene as rs
from embreex.mesh_construction import TriangleMesh
W=os.environ['W'];HERE=os.path.dirname(os.path.abspath(__file__));G=HERE+'/../../../game/vista/assets/glassworks';A=json.load(open(G+'/anchors.json',encoding='utf-8'));DR=json.load(open(G+'/props/dressing.json',encoding='utf-8'));B=open(W+'/final.bin','rb').read();V=[];F=[];O=[];M=[];at=o=0;WK=None;tri={}
for n,nv,nf,m in json.load(open(W+'/final.json')):
    v=np.frombuffer(B,np.float32,nv*3,at).reshape(-1,3);at+=nv*12;f=np.frombuffer(B,np.uint32,nf*3,at).reshape(-1,3).astype(np.int32);at+=nf*12;tri[n.split(':')[0]]=tri.get(n.split(':')[0],0)+nf
    if n.startswith('walk'):WK=(v,f);continue
    V.append(v);F.append(f+o);O+=[n]*nf;M+=[m]*nf;o+=nv
V=np.concatenate(V);F=np.concatenate(F);O=np.array(O);M=np.array(M);sc=rs.EmbreeScene();TriangleMesh(sc,V.copy(),F.copy());ws=rs.EmbreeScene();TriangleMesh(ws,WK[0].copy(),WK[1].copy())
def cast(o,d,L=99.,s=sc):o=np.atleast_2d(np.asarray(o,np.float32));d=np.broadcast_to(np.atleast_2d(np.asarray(d,np.float32)),o.shape).copy();r=s.run(o.copy(),d,output=True,dists=np.full(len(o),L,np.float32));return r['tfar'],r['primID']
bad=0
def say(ok,t):
    global bad;bad+=not ok;print('ok  ' if ok else 'BAD ',t)
print('triangles',tri)
def inside(x,z,P,g=0):
    c=np.zeros(len(x),bool);j=len(P)-1
    for i in range(len(P)):
        (a,b),(d,e)=P[i],P[j]
        if b!=e:c^=((b>z)!=(e>z))&(x<(d-a)*(z-b)/(e-b)+a)
        j=i
    return c
OUT=A['fight']['outline'];g=np.arange(-8.6,8.61,.04);x,z=[q.ravel() for q in np.meshgrid(g,g)];m=inside(x,z,OUT);x,z=x[m],z[m]
t,p=cast(np.c_[x,0*x+3,z],[0,-1,0]);p0=p;y=3-t;say((p>=0).all(),f'no hole in the fight floor ({len(x)} rays)');hi=y>.13;say(not hi.any(),f'highest thing on the fight floor {y.max()*100:.1f} cm ({O[p[y.argmax()]]}); 95% of it lies between {np.percentile(y,2.5)*100:.1f} and {np.percentile(y,97.5)*100:.1f} cm; {(y>.05).mean()*100:.2f}% stands above 5 cm')
t,p=cast(np.c_[x,0*x+.3,z],[0,1,0]);say((t>90).all(),f'nothing hangs over the fight floor ({(t<90).sum()} rays hit {set(O[p[t<90]])})')
t,_=cast(np.c_[x,0*x+3,z],[0,-1,0],s=ws);sys.path.insert(0,HERE);import layout as LY;d=(y-(3-t))[(LY.drain(x,z)>.2)&np.all([np.hypot(x-a,z-b)>1.2*r for a,b,r in LY.WOUNDS],0)&np.array([not q.startswith('prop') for q in O[p0]])];say(np.percentile(np.abs(d),98)<.03,f'walk mesh against the paving (the gutter, the torn places and what lies on it aside): middle {np.median(d)*1000:+.0f} mm, 98% within {np.percentile(np.abs(d),98)*1000:.0f} mm')
w=np.array([[q['centre'][0],q['centre'][1]] for q in A['water']['puddles']]);say(len(w)>5,f'{len(w)} puddles, together {sum(q["area"] for q in A["water"]["puddles"]):.0f} m2')
wet=np.zeros(len(x),bool)
for q in A['water']['puddles']:wet|=inside(x,z,q['outline'])
cell=np.floor(x/.3)*1000+np.floor(z/.3);u,iv=np.unique(cell,return_inverse=True);md=np.array([np.median(y[iv==i]) for i in range(len(u))]);wm=np.bincount(iv,wet)/np.bincount(iv);cx=np.bincount(iv,x)/np.bincount(iv);cz=np.bincount(iv,z)/np.bincount(iv);low=(md<A['water']['level']-.004)&np.all([np.hypot(cx-a,cz-b)>1.35*r+.15 for a,b,r in LY.WOUNDS],0);print('      outside:',[(round(a,1),round(b,1)) for a,b in zip(cx[low&(wm<.3)],cz[low&(wm<.3)])][:12]) if (low&(wm<.3)).any() else 0;say((low&(wm<.3)).sum()<.03*low.sum()+3,f'of {low.sum()} patches of 30 cm whose bricks lie under the water line (torn places aside) {(low&(wm>=.3)).sum()} are inside a puddle outline')
# the hero from the camera: everywhere on the floor and on the way in
hs=[np.array([a,0.,b]) for a in np.arange(-8.4,8.41,.42) for b in np.arange(-6.9,6.91,.42) if inside(np.array([a]),np.array([b]),OUT)[0]];E0=np.array(A['hero_entry']['position']);E1=np.array(A['hero_entry']['into_fight']);way=[E0*(1-k)+E1*k for k in np.linspace(0,1,24)]
for n in('game','steep'):
    c=A['camera'][n];K=np.array(c['position'])-c['target'];hid={}
    for lab,L in(('on the fight floor',hs),('on the way in',way)):
        k=0;who={}
        for h in L:
            for up in(.3,1.,1.7):
                T=h+[0,up,0];E=h+K+[0,1.,0];d=T-E;l=np.linalg.norm(d);t,p=cast(E,d/l,l-.25)
                if p[0]>=0 and t[0]<l-.3:k+=1;who[str(O[p[0]])]=who.get(str(O[p[0]]),0)+1
        say(k==0,f'camera {n}: hero {lab} hidden in {k} of {len(L)*3} looks (shin, chest, head) {who or ""}')
# the kilns: the mouth can be looked into, the light reaches the floor
for k in A['kilns']:
    m=k['mouth'];c=np.array(m['centre']);d=np.array(m['direction'],float);s=np.array([d[2],0,-d[0]]);n=h=0
    for a in np.linspace(-.40,.40,7):
        for b in np.linspace(-.35,.25,6):q=c+d*.9+s*a*m['width']+[0,b*m['height'],0];t,p=cast(q,-d,20.);n+=1;h+=p[0]>=0 and ('_inside' in O[p[0]] or '_embers' in O[p[0]]) and t[0]>1.0
    q=np.array(m['light']);v=np.array(m['spill'])+[0,.15,0]-q;l=np.linalg.norm(v);t,p=cast(q,v/l,l);say(h/n>.8 and (p[0]<0 or t[0]>l-.1),f"{k['id']}: {h} of {n} looks through the mouth end inside; its light {'reaches the floor in front' if p[0]<0 or t[0]>l-.1 else 'is stopped by '+str(O[p[0]])+f' after {t[0]:.2f} of {l:.2f}'}")
    t,p=cast(np.array(m['fire'])+[0,.6,0],[0,-1,0],3.);say(p[0]>=0,f"    fire point lies {(t[0]-.6)*100:+.0f} cm over {O[p[0]]}")
# blockers: walking round them at every solid thing taller than knee height, the hero (r .4) never stands in anything
C=[*A['blockers']['circles'],*[b['circle'] for b in DR['blockers'] if 'circle' in b]];X=[*A['blockers']['boxes'],*[b['box'] for b in DR['blockers'] if 'box' in b]]
g=np.arange(-12.7,12.71,.1);gx,gz=[q.ravel() for q in np.meshgrid(g,np.arange(-14.9,10.4,.1))];free=np.ones(len(gx),bool)
for a,b,r in C:free&=np.hypot(gx-a,gz-b)>r
for a,b,wd,dp,ry in X:co,si=math.cos(ry),math.sin(ry);u=(gx-a)*co-(gz-b)*si;v=(gx-a)*si+(gz-b)*co;free&=~((np.abs(u)<wd)&(np.abs(v)<dp))
t,p=cast(np.c_[gx,0*gx+1.9,gz],[0,-1,0],1.45);hit=free&(p>=0);who={}
for q in O[p[hit]]:who[str(q)]=who.get(str(q),0)+1
say(hit.sum()<free.sum()*.012,f'{hit.sum()/free.sum()*100:.2f}% of the ground outside all blockers has something between 45 cm and 1.9 m over it: '+', '.join(f'{k} {v/100:.2f} m2' for k,v in sorted(who.items(),key=lambda q:-q[1])[:9]))
print('everything holds' if not bad else f'{bad} BAD');sys.exit(bad>0)
