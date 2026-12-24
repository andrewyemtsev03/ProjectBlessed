# the whole world at game size: 19 x 19 pictures from the plan, four rounds, every later picture sees its finished neighbours
import sys;sys.path.insert(0,'/home/claude/work/lab/two');from ring import *
import tmask,time,threading
O2='/home/claude/work/open2';NX,NY=19,19;XS=np.linspace(0,WW-1536,NX).round().astype(int);YS=np.linspace(0,WH-1024,NY).round().astype(int)
NAME={'ash':'the ash meadows: deep dark ash raked by hand into long parallel curves, flat round burning places with red glowing cracks, black iron racks','quarry':'the headstone quarry: straight cut stone walls with torches, wide sawn stone floors with saw kerfs, timber ramps, cranes','wood':'the coffin wood: black pines in planted rows, floors of halved logs and boards laid in fans, rings and herringbone, stacked planks, plain coffins, iron fire baskets','water':'the long water: flat black boats moored side by side as wooden streets and places on a black river, iron ship lanterns','ring':'the ground at the foot of the town wall: dark wet slabs laid in long flowing curves, forecourts with brass patterns at the gates, a few bare trees','clay':'the clay pits: drying floors of broken tiles, low brick kilns with glowing mouths, one great domed kiln, round pits of wet ochre clay, black trodden clay','vigil':'the red vigil: gigantic dead knights in engraved iron armour with forge fires inside, beds of tall blood-red grass, trodden black earth, floors of riveted iron plates, a cliff above pale fog','shroud':'the shroud fields: washing floors of dark river slabs with narrow gutters of milky water, a wash house with arches, broad stairs into a black river','salt':'the salt pans: crooked pans of cracked pale salt and black brine between low plank dykes, salt heaps under black tarpaulins, the black sea'}
F1='''Use your built-in image generation tool to EDIT the first attached image. Do not write code or draw with scripts. Make exactly one image, landscape 1536x1024.
The first image is one screen of a dark isometric action game at night, but it is enlarged six times from a small map and therefore blurred ({n}). Paint it again as the sharp finished screen. A grown person would be 85 pixels tall at this scale, a door 110.
The second image is a finished screen of the same land, the third of the town: match their sharpness, their fine pen lines, their materials, darkness, deep blacks, wet shine and light.
Keep the composition: everything stays in its place, with its size, outline, colour and light. {f}What is only a blot becomes a thing made by a craftsman: single tiles with worn edges, single boards with seams and nails, bricks, iron, rope, single blades. Dark calm ground stays dark and calm: a few tracks and long soft reflections, never an even texture, no pebbles, no tufts.
The game adds living rain itself: paint NO rain streaks, no falling drops, no rings on the water.
No people, no text, no border, no candles, nothing new. When done, copy the resulting PNG to ./painted.png and print its pixel size.
'''
def land(x,y):x=int(x);y=int(y);c='lmr'[(x>8448)+(x>16128)];r='tmb'[(y>5600)+(y>10700)];return {'lt':'ash','mt':'quarry','rt':'wood','lm':'water','mm':'ring','rm':'clay','lb':'vigil','mb':'shroud','rb':'salt'}[c+r]
def start():
    S=np.lib.format.open_memmap(O2+'/sheet.npy','w+',np.uint8,(WH,WW,3));M=np.lib.format.open_memmap(O2+'/mask.npy','w+',np.uint8,(WH,WW))
    A=np.load('/home/claude/work/open/final.npy',mmap_mode='r');x0,y0=(CP.min(0)-20).astype(int);x1,y1=(CP.max(0)+20).astype(int);k=np.zeros((y1-y0,x1-x0),np.uint8);cv2.fillPoly(k,[np.round(CP-(x0,y0)).astype(int)],255);S[y0:y1,x0:x1][k>0]=np.array(A[y0-DY:y1-DY,x0-DX:x1-DX])[k>0];M[y0:y1,x0:x1]=k
    B=np.load('/home/claude/work/open/final_before_choir.npy',mmap_mode='r');m=tmask.mask(3.);m=cv2.resize(m,None,fx=2,fy=2,interpolation=cv2.INTER_NEAREST);x0,y0,x1,y1=tmask.R0;m=m[:y1-y0,:x1-x0];c=np.array(B[y0-DY:y1-DY,x0-DX:x1-DX]);S[y0:y1,x0:x1][m>0]=c[m>0];M[y0:y1,x0:x1][m>0]=255;S.flush();M.flush()
def up(P,x,y):u,v=np.meshgrid(((np.arange(x,x+1536)+.5)/6-.5).astype(np.float32),((np.arange(y,y+1024)+.5)/6-.5).astype(np.float32));return cv2.remap(P,u,v,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
def prep(P,S,M,i,j):
    x,y=XS[i],YS[j];d=f'{O2}/t/{i}_{j}';os.makedirs(d,exist_ok=True);m=np.array(M[y:y+1024,x:x+1536]);cv2.imwrite(d+'/guide.png',r.lay(up(P,x,y),np.array(S[y:y+1024,x:x+1536]),m,14));n=(m>0).mean()
    a=land(x+768,y+512);b={land(x+q,y+w) for q in(100,768,1436) for w in(80,512,944)}-{a};shutil.copy(f'{D}/{a if a!="ring" else "quarry"}_a/painted.png',d+'/ref1.png');b=[q for q in b if q!='ring'];shutil.copy(f'{D}/{b[0]}_a/painted.png' if b else D+'/ref_town.png',d+'/ref2.png')
    t=F1.format(n=NAME[a]+(''.join('; next to it '+NAME[q] for q in b)),f='Parts of the first image are already sharp and finished: leave them exactly as they are and let everything run on from them. ' if n>.02 else '')
    return d,t.replace('the third of the town','the third of the land next to it') if b else t
def run(jobs=10):
    P=cv2.imread(D+'/wplan.png');S=np.load(O2+'/sheet.npy',mmap_mode='r+');M=np.load(O2+'/mask.npy',mmap_mode='r+');DONE=O2+'/done.json';import json
    done=set(map(tuple,json.load(open(DONE)))) if os.path.exists(DONE) else set()
    for u,v in((0,0),(1,1),(1,0),(0,1)):
        J=[(i,j) for j in range(NY) for i in range(NX) if i%2==u and j%2==v and (i,j) not in done and (np.array(M[YS[j]:YS[j]+1024:4,XS[i]:XS[i]+1536:4])==0).mean()>.002];t0=time.time();lock=threading.Lock()
        def f(k):
            i,j=k;d=f'{O2}/t/{i}_{j}'
            if not os.path.exists(d+'/painted.png'):
                with lock:_,q=prep(P,S,M,i,j)
                return k,p.codex(d,q,['guide.png','ref1.png','ref2.png'],tries=3)
            return k,True
        bad=[]
        with ThreadPoolExecutor(jobs) as e:
            for k,ok in e.map(f,J):
                if not ok:bad.append(k);continue
                with lock:p.blend(S,M,cv2.imread(f'{O2}/t/{k[0]}_{k[1]}/painted.png'),XS[k[0]],YS[k[1]]);done.add(k)
        S.flush();M.flush();json.dump([list(map(int,k)) for k in done],open(DONE,'w'));print('round',u,v,len(J),'bad',bad,round(time.time()-t0),'s',flush=True)
if __name__=='__main__':
    if sys.argv[1]=='start':start()
    else:run(*map(int,sys.argv[2:]))
