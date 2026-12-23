# paint.py i_j : hands one guide to the painter and waits. Needs open/w/i_j/guide.png (made by world.py)
import json,sys,os,subprocess,cv2
O='/home/claude/work/open'
KIND={'treeA':'leafless black dead trees with crooked branches and clawing roots','treeB':'leafless pale twisted dead trees','spruce':'dark ragged spruce trees, dense needles, almost black (the guide shows their branches as big flat leaves: paint real drooping spruce boughs with needles)','willow':'weeping willows (the guide shows them as smooth green domes: paint real willows with long thin hanging branches, sparse and dying, dark trunks visible)','rocks':'mossy boulders'}
REG=[('quarry',lambda x,z:(x-14)**2+(z+134)**2<26**2,'a stone quarry floor of pale grey rock dust, chips and wet puddles; the rock faces around it are rough natural grey cliffs in steps'),('ossuary',lambda x,z:(x-22)**2+(z+88)**2<24**2,'cracked old flagstones sunk in dead grass'),('fen',lambda x,z:z>70 and x<14 and x>-70 or z>100 and x<30,'black peat, sedge and dead reeds; sour, drowned, cold'),('ash',lambda x,z:x>34 and z>38,'burnt farmland: ash-grey soil, black stubble, grey dead grass'),('lime',lambda x,z:10<x<=40 and z>58,'chalk-stained ground, grey dead grass'),('wood',lambda x,z:x>70 and -70<z<32,'deep forest floor: thick rust-brown dead leaves, roots, moss, ferns gone brown'),('moor',lambda x,z:x<-50 and z<24,'open windswept moor: pale dead grass, dark heather, bog puddles'),('north',lambda x,z:z<-58,'cold upland: thin grey grass, stones, pine needles'),('',lambda x,z:True,'wet dark grass, mud, roots and dead leaves')]
import math as q
def ground(X,Y):
    K=1024/15.5*q.sqrt(.5);a=(X-1792)/K+17.6;b=(Y-512-2.3*1024/15.5*q.cos(.76))/(K*q.sin(.76))+3.8;return (a+b)/2,(b-a)/2
def region(k):
    i,j=map(int,k.split('_'));x,z=ground(-8448+i*1280+768,-6144+j*832+512);return next((n,t) for n,f,t in REG if f(x,z)),(x,z)
def words(m,k):
    s=[]
    for x,y,t in sorted(m['feats'],key=lambda f:(f[1],f[0])):
        v='top' if y<.34 else 'bottom' if y>.67 else 'middle';h='left' if x<.34 else 'right' if x>.67 else 'centre';s.append(f'{t} ({"at the edge, " if not(.03<x<.97 and .03<y<.97) else ""}{v} {h})')
    g=[KIND[k] for k in ('treeA','treeB','spruce','willow','rocks') if m['near'].get(k)]
    if m['near'].get('mourner') and not any('mourner' in q for q in s):s.append('a hooded stone mourner statue')
    if g:s.append(', '.join(g))
    (rn,rt),(x,z)=region(k)
    if m['road']>.02:s.append('an old cobbled road, wet stones sunk in mud, with wheel ruts and puddles' if max(abs(x)-44,z-36,-58-z)<22 and rn not in('fen','ossuary') else 'a muddy cart road with wheel ruts and puddles')
    if m['wet']>.04:s.append('black still water with rain rings, reeds at the banks')
    if m['town']>.08:s.append('part of the walled town: a high dark stone town wall with battlements, round towers with cone slate roofs, packed gothic timber houses with steep slate roofs')
    s.append('ground: '+rt);s.append('here and there a crooked wooden post with one small lit lantern, only where the guide shows it');return '; '.join(s)
def prompt(k,m,edges,styles):
    fin=f'Along its {" and ".join(edges)} side it is already a finished painting; the rest is a rough 3D guide.' if edges else 'It is a rough 3D guide with placeholder textures.'
    return f"""Use your built-in image generation tool to EDIT the first attached image (guide.png). Do not write code or draw with scripts. Make exactly one image, landscape 1536x1024.

The first image is a piece of a big game map seen from a fixed isometric camera. {fin} The other attached {'image is' if styles==1 else 'images are'} finished parts of the same map, for style only.

Repaint the whole first image as one finished painting in exactly the style of the finished parts: dark gothic occult-noir painting, realistic materials, heavy black ink shadows, wet surfaces, cold blue-grey rain light at night, small pools of warm orange lantern light, grim medieval mood. Muted colours: black, slate, cold grey-green, brown. Grass is dull and cold, never bright green. The open ground catches a little cold rain light, so its shapes stay readable: dark, but not black.

What is in it: {words(m,k)}.

Rules:
- Keep the camera, isometric angle, scale and framing identical. Everything in the guide stays exactly where it is, with the same outline and size: every tree, trunk, rock, wall, post, building, shoreline and path edge. Things cut off by the picture's edge stay cut off.
{"- Leave the finished part exactly as it is, and continue its light, colour, line weight and brushwork into the rest with no visible join." if edges else "- Paint right up to all four edges."}
- The guide is lit too brightly and too evenly. The final picture must be as dark and moody as the finished parts: deep shadows, warm light only close to lanterns, windows and fires that are in the guide.
- Replace the placeholder 3D textures and flat plain surfaces with rich painted detail: bark, needles, wet planks, chipped stone, moss, puddles, tufts of dead grass.
- No people, no animals, no text, no signature, no border, no fog banks hiding the ground, no new objects that are not in the guide.

When done, copy the resulting PNG to ./painted.png and print its pixel size.
"""
def run(k,tries=2):
    d=f'{O}/w/{k}';m=json.load(open(f'{O}/g/{k}.json'));e=json.load(open(d+'/edges.json'));st=[s for s in ('style1.jpg','style2.jpg') if os.path.exists(f'{d}/{s}')];open(d+'/p.txt','w').write(prompt(k,m,e,len(st)))
    for t in range(tries):
        if os.path.exists(d+'/painted.png'):os.remove(d+'/painted.png')
        cmd=['codex','exec','--skip-git-repo-check','-s','workspace-write','-i','guide.png']+sum([['-i',s] for s in st],[])+['-']
        with open(d+'/p.txt') as i,open(d+'/run.log','w') as o:
            try:subprocess.run(cmd,cwd=d,stdin=i,stdout=o,stderr=subprocess.STDOUT,timeout=480)
            except subprocess.TimeoutExpired:pass
        p=cv2.imread(d+'/painted.png') if os.path.exists(d+'/painted.png') else None
        if p is not None and p.shape==(1024,1536,3):return True
        log=open(d+'/run.log').read()
        if 'usage limit' in log.lower():print('LIMIT',log[-300:]);return None
    return False
if __name__=='__main__':
    for k in sys.argv[1:]:print(k,run(k))
