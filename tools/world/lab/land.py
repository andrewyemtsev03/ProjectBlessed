# From an ink design to a finished land: ground (take out what will be alive), two (ink at person size), three (paint the ink in the town's materials, held to one tone)
import cv2,numpy as np,os,sys,shutil
from concurrent.futures import ThreadPoolExecutor
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))+'/../open');os.chdir(os.path.dirname(os.path.abspath(__file__))+'/../open')
import place as p,vigil as r,world as w
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from lands import INK
W='/home/claude/work/lab/land'
def known(t):
    M=np.zeros((round(r.H*t),round(r.W*t)),np.uint8)
    for q in(r.CP,r.TW):cv2.fillPoly(M,[np.round((q-(r.X,r.Y))*t).astype(int)],255)
    return M
def fit(): # how ink colours turn into painted night colours, learned from the finished samples
    A,B=[],[]
    for s in('shroud','salt'):
        a,b=[cv2.resize(cv2.GaussianBlur(cv2.imread(f'/home/claude/work/lab/look/{s}_{n}/painted.png'),(0,0),6),(192,128),interpolation=3).reshape(-1,3).astype(np.float32)/255 for n in('ink','ink_render')];A.append(a);B.append(b)
    A,B=np.vstack(A),np.vstack(B);X=lambda q:np.hstack([q,q**2,np.sqrt(np.maximum(q,0)),np.ones((len(q),1),np.float32)]);c,_,_,_=np.linalg.lstsq(X(A),B,rcond=None);return lambda i:np.clip(X(i.reshape(-1,3).astype(np.float32)/255)@c,.02,1).reshape(i.shape)*255
def low(i,s=60):return cv2.resize(cv2.GaussianBlur(cv2.resize(i.astype(np.float32),None,fx=.125,fy=.125,interpolation=cv2.INTER_AREA),(0,0),s/8),(i.shape[1],i.shape[0]))
def level(name,t,src,out,q,ref,nx,ny,tone=None,strength=.8,jobs=6):
    D=f'{W}/{name}';os.makedirs(D,exist_ok=True);C=r.base(t);K=known(t);h,ww=K.shape;U=cv2.resize(cv2.imread(src),(ww,h),interpolation=cv2.INTER_CUBIC);M=K.copy();xs=np.linspace(0,ww-1536,nx).round().astype(int);ys=np.linspace(0,h-1024,ny).round().astype(int)
    Tn=None if tone is None else cv2.GaussianBlur(tone(cv2.resize(U,None,fx=.125,fy=.125,interpolation=cv2.INTER_AREA)).astype(np.float32).mean(2),(0,0),7.5)
    for u,v in((0,0),(1,1),(1,0),(0,1)):
        J=[(i,j) for j in range(ny) for i in range(nx) if i%2==u and j%2==v and (K[ys[j]:ys[j]+1024,xs[i]:xs[i]+1536]==0).mean()>.004]
        def f(k):
            i,j=k;x,y=xs[i],ys[j];d=f'{D}/{out}_{i}_{j}';os.makedirs(d,exist_ok=True)
            if os.path.exists(d+'/painted.png'):return k,True
            m=M[y:y+1024,x:x+1536];g=r.lay(U[y:y+1024,x:x+1536],C[y:y+1024,x:x+1536],m,14);cv2.imwrite(d+'/guide.png',g);shutil.copy(ref,d+'/ref.png');n=(m>0).mean()
            return k,p.codex(d,q.format(f='Part of the first image is already finished in the final manner: leave that part exactly as it is and match it. ' if n>.03 else ''),['guide.png','ref.png'],tries=3)
        with ThreadPoolExecutor(jobs) as e:R=list(e.map(f,J))
        bad=[k for k,ok in R if not ok];print(name,out,u,v,len(J),'missing',bad,flush=True)
        for (i,j),ok in R:
            if not ok:continue
            P=cv2.imread(f'{D}/{out}_{i}_{j}/painted.png');x,y=xs[i],ys[j]
            if Tn is not None:
                T=cv2.remap(Tn,*np.meshgrid(((np.arange(x,x+1536)+.5)/8-.5).astype(np.float32),((np.arange(y,y+1024)+.5)/8-.5).astype(np.float32)),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE);L=low(P).mean(2);kk=(K[y:y+1024,x:x+1536]>0).astype(np.float32);a=np.clip((T+3)/(L+3),.55,1.8)**strength;a=a*(1-low(np.dstack([kk]*3))[...,0])+low(np.dstack([kk]*3))[...,0];P=np.clip(P*a[...,None],0,255).astype(np.uint8)
            p.blend(C,M,P,x,y)
        if bad:sys.exit(1)
    cv2.imwrite(f'{D}/{out}.png',C)
TWO='''Use your built-in image generation tool to EDIT the first attached image. Do not write code or draw with scripts. Make exactly one image, landscape 1536x1024.
The first image is an enlarged, blurry piece of the finished design of one land in a dark isometric action game{what}. The second image is another screen of the same land style, at this scale, drawn as sharp as this one must become. A person is 32 pixels tall here, a door 42.
Redraw the first image sharp at this scale. Everything keeps its place, size, outline and colour. {f}
{INK}
What was only a blot becomes a clear thing drawn by someone who knows how it is built and used: joints, knots, planks of uneven width, worn edges, tracks where people walk most. The open ground stays one flat calm colour with only a few brush strokes and tracks: do NOT fill it with pebbles, tufts, cracks or puddles. Add no new things.
No people, no text, no border. When done, copy the resulting PNG to ./painted.png and print its pixel size.
'''
THREE='''Use your built-in image generation tool to EDIT the first attached image. Do not write code or draw with scripts. Make exactly one image, landscape 1536x1024.
The first image is an enlarged piece of the finished ink design of one land in a dark isometric action game{what}: its shapes, shadows and empty areas are exactly right. The second image is a finished screen of the same land and shows the rendering: materials, darkness, ink outline. A person is 85 pixels tall here.
Render the design in that manner, with restraint. {f}Keep every shape, outline, shadow and empty area exactly in its place and size, and keep the crisp ink outlines and solid dark shadows. Give things their material: worn wet wood, heavy cloth, salt, stone, earth. The calm ground stays calm: a soft uneven tone of wet earth and a few faint tracks, NO pebbles, NO grass blades, NO puddle highlights, NO rain streaks. Night colours, cold and muted, exactly as dark as the second image. Add nothing: no lamps, no new objects, no ornament.
No people, no text, no border. When done, copy the resulting PNG to ./painted.png and print its pixel size.
'''
FOUR='''Use your built-in image generation tool to EDIT the first attached image. Do not write code or draw with scripts. Make exactly one image, landscape 1536x1024.
The first image is one screen of a dark isometric action game{what}, seen from a fixed camera; a person is 85 pixels tall here. It is drawn too flat, with outlines that are too thick, like a cartoon. The second image is a finished screen of the same game: it shows HOW FINELY to paint, not what and not which colours.
Repaint the first image ONE STEP finer, in that manner, and no further:
- Outlines of things become thin, and break where the light hits. Patches of ground have no outline at all, they simply meet. Solid black stays only where there is real shadow.
- {mat}
- Two thirds of the open ground stay calm and quiet, so that fighters stand out: broad soft wet strokes, a rut or a scrape here and there. The dull shine of rain in ONE or two places only, never spread evenly. No puddle rings, no pebbles, no scale or net pattern.
{f}Every shape stays exactly in its place and size, with its colour and its darkness. No new objects, no lamps, no people, no text, no border. When done, copy the resulting PNG to ./painted.png and print its pixel size.
'''
MAT={'quarry':'The pale ground is sawn stone: worn smooth, dusty, damp and darker in soft patches, a few straight scratches. Cliff faces are cut rock with fine upright saw marks, damp streaks and chipped top edges. Timber is old wet wood with grain and nails.',
'vigil':'The low red ground is short trampled grass lying flat, painted in broad soft strokes. Tall grass is long fine blades leaning one way with deep shadow between them, dark blood red, not bright. Iron is old thick plate: dull scratches, rivets, rust where it was sawn. The pale tracks are two worn ruts of dust. Timber is old wet wood.',
'salt':'Mud is wet and heavy with a dull shine. Dykes are heaped mud with spade marks and crumbling edges. Water in the basins is dark and still with a faint cold gleam, its salt rim a thin broken crust. The white floors are dry cracked salt, dirty grey, with shallow cracks. Timber is old wet wood, sailcloth is heavy and patched.',
'shroud':'The dark open ground is bare wet earth, trodden flat, almost black blue-grey. The ash circle is soft burnt ash. The plank floor is worn wood with uneven boards. Linen in the mud is soaked and dirty. Stone basins are rough hewn, stained white by lye.'}
MAT['wood']='The dark areas are a thick soft floor of old pine needles, rust brown and black, in broad soft strokes, thinning out raggedly where they meet the sawdust. The pale clearings are wet trampled sawdust and bark, dull grey ochre, with shallow drag marks. Logs, boards and coffins are fresh or weathered wood with grain, split ends and knots. The gigantic fallen tree is bare grey wood, deeply cracked, with torn roots. The river is black and still.'
MAT['border']=MAT['salt'].split(' Dykes')[0]+' '+MAT['vigil'].split(' Iron')[0]+' '+MAT['salt'][MAT['salt'].index('Dykes'):]+' '+MAT['vigil'][MAT['vigil'].index('Iron'):]
WHAT={'wood':' (the floor of a wood where coffins are made: rust-brown pine needles and pale sawdust clearings)','quarry':' (a quarry of pale stone cut into broad terraces, where headstones are made)','vigil':' (a land of blood-red grass where the iron armour of dead giants is sawn up)','shroud':' (bare slopes where burial linen is washed and dried)','salt':' (a salt marsh of shallow basins, dykes and channels)'}
def ref(s,r_,f):
    if not os.path.exists(f'/home/claude/work/lab/look/{s}_{r_}/painted.png'):s='shroud'
    o=f'{W}/ref_{s}_{r_}_{f}.png'
    if not os.path.exists(o):cv2.imwrite(o,cv2.resize(cv2.imread(f'/home/claude/work/lab/look/{s}_{r_}/painted.png'),None,fx=f,fy=f,interpolation=cv2.INTER_AREA if f<1 else cv2.INTER_CUBIC)[:1024,:1536])
    return o
def two(n):level(n,3840/r.W,f'{W}/{n}/one.png','two',TWO.replace('{what}',WHAT[n]).replace('{INK}',INK),ref(n,'ink',.5),3,3)
def three(n):level(n,1,f'{W}/{n}/two.png','three',THREE.replace('{what}',WHAT[n]),ref(n,'ink_render',1.36),8,8,tone=fit())
# a land without clean.png: which night colour each flat ink colour gets (ink b,g,r -> night b,g,r, reach)
NIGHT={'wood':[((22,27,58),(27,38,58),30),((96,116,134),(72,82,90),30),((105,150,190),(88,108,124),46),((12,10,8),(20,15,11),16)]}
def night0(n,t):
    s=cv2.resize(t,(r.W//8,r.H//8),interpolation=cv2.INTER_AREA);a=fit()(s).astype(np.float32);b=cv2.GaussianBlur(s.astype(np.float32),(0,0),.7)
    for q,o,e in NIGHT[n]:k=np.exp(-(np.linalg.norm(b-np.array(q,np.float32),axis=2)/(e*1.3))**4)[...,None];a=a*(1-k)+np.array(o,np.float32)*k
    o=cv2.resize(np.clip(a,0,255).astype(np.uint8),(r.W,r.H),interpolation=cv2.INTER_LINEAR);k=known(1)>0;o[k]=r.base(1)[k];cv2.imwrite(f'{W}/{n}/clean.png',o);return o
def night(n,known_=None): # the ink at full size in night colours: colours over wide areas as clean.png has them -> night.png, what the painter is shown
    t=cv2.imread(f'{W}/{n}/two.png');C=cv2.imread(f'{W}/{n}/clean.png');C=night0(n,t) if C is None else C;Hh,Ww=C.shape[:2];ft=fit();s=lambda i:cv2.resize(i,(Ww//8,Hh//8),interpolation=cv2.INTER_AREA);a=ft(s(t)).astype(np.float32);b=s(C).astype(np.float32);w=((a.max(2)>18)&(b.max(2)>16)).astype(np.float32);G=np.ones_like(a);bl=lambda i,q:cv2.GaussianBlur(i,(0,0),q)
    for q in(16,6):v=bl(w,q)[...,None];G*=1+(np.clip((bl(b*w[...,None],q)+2*v+.02)/(bl(a*G*w[...,None],q)+2*v+.02),.4,2.4)-1)*np.clip(v*4,0,1)
    o=np.empty_like(C);sx,sy=t.shape[1]/Ww,t.shape[0]/Hh
    for y in range(0,Hh,512):
        h=min(512,Hh-y);X_,Y_=np.meshgrid(np.arange(Ww,dtype=np.float32),np.arange(y,y+h,dtype=np.float32));u=cv2.remap(t,(X_+.5)*sx-.5,(Y_+.5)*sy-.5,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE);g=cv2.remap(G,(X_+.5)/8-.5,(Y_+.5)/8-.5,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE);o[y:y+h]=np.clip(ft(u)*g,0,255).astype(np.uint8)
    cv2.imwrite(f'{W}/{n}/night.png',o)
def direct(n,jobs=6):
    jobs=int(jobs)
    if not os.path.exists(f'{W}/{n}/night.png'):night(n)
    level(n,1,f'{W}/{n}/night.png','five',FOUR.replace('{what}',WHAT[n]).replace('{mat}',MAT[n]).replace('{f}','The first image is slightly blurred: draw it sharp. {f}'),W+'/ref_step.png',8,8,tone=lambda i:i,jobs=jobs)
def four(n):level(n,1,f'{W}/{n}/clean.png','four',FOUR.replace('{what}',WHAT[n]).replace('{mat}',MAT[n]),W+'/ref_step.png',8,8,tone=lambda i:i)
ALIVE={'shroud':'''Remove ALL hanging linen from this picture: every rope, every pole and mast, every hanging sheet, large and small, and all their shadows. Where they stood there is only the same flat calm dark ground with its few brush strokes. The linen that lies fallen in the mud (lower left) stays, but without its poles and ropes. Everything else stays exactly as it is, same place, same size, same colours: the cathedral, the town, the stone basins with their white runoff, the plank floor with carts and stacks, the black ash circle, the tracks, the river and its bank.''',
'quarry':'''Remove ALL the small standing headstones from this picture, every single one, everywhere, together with their small shadows. Where they stood there is only the same flat calm pale stone ground with its few scratches. Everything else stays exactly as it is, same place, same size, same colours: the cathedral, the town, the terraces with their cliffs, the four ramps, the shed with the white dust, the huge sawn block with the saw, the edge above the black water.'''}
def ground(n,v): # the design without what will be alive in the game
    d=f'{W}/{n}/ground';os.makedirs(d,exist_ok=True);cv2.imwrite(d+'/guide.png',cv2.imread(f'{W}/{n}_{v}/painted.png'));q='''Use your built-in image generation tool to EDIT the attached image. Do not write code or draw with scripts. Make exactly one image, landscape 1536x1024.
{what}
No people, no text, no border. When done, copy the resulting PNG to ./painted.png and print its pixel size.
''';print(p.codex(d,q.replace('{what}',ALIVE[n]),['guide.png']));shutil.copy(d+'/painted.png',f'{W}/{n}/one.png')
if __name__=='__main__':
    a=sys.argv[1:]
    if a[0]=='ground':ground(a[1],a[2])
    else:globals()[a[0]](*a[1:])
