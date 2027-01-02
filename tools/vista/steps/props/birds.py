# THE WHITE BIRDS of the Drowned Steps: from the painting (art/birds.webp, a bird from above with its wings spread, and a fern's tip in the lower left corner) to the picture the game lays on them (game/vista/assets/steps/birds.webp, half as large)
#   python tools/vista/steps/props/birds.py          needs numpy, Pillow, scipy
# What is clear gets the colours of the nearest feather, so that no dark line stands round them; the leaf is taken down from lime to the green of the ferns here, or in the sun it is a light. It also says where the outline runs, in the painting's points: those numbers stand in game/vista/js/steps-birds.js (BODY, WING), which bends the bird.
import os,sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd
H=os.path.dirname(os.path.abspath(__file__));S=os.path.join(H,'..','art','birds.webp');G=os.path.join(H,'..','..','..','..','game','vista','assets','steps','birds.webp')
a=np.asarray(Image.open(S).convert('RGBA')).astype(float).copy();A=a[...,3];M=A>110
# the leaf
L=np.zeros(A.shape,bool);L[840:,:430]=True;a[L]=np.column_stack([a[L][:,0]*.70,a[L][:,1]*.71,a[L][:,2]*.9+15,a[L][:,3]])
# the outline, both sides taken together: how far out, the fore edge, the hind edge; then down the body, half as wide
if '--say' in sys.argv:
    def col(x):
        y=np.where(M[:700,x])[0];return int(y.min()),int(y.max())
    for o in (90,130,180,235,290,345,400,455,510,565,620,680,725,750):
        r,l=col(768+o),col(767-o);print('wing',o,round((r[0]+l[0])/2),round((r[1]+l[1])/2))
    for y in (12,32,60,84,93,104,120,140,165,190,480,520,560,597):
        x=np.where(M[y,600:940])[0]+600;print('body',y,round((x.max()-x.min())/2,1))
solid=A>200;i=nd.distance_transform_edt(~solid,return_distances=False,return_indices=True);C=np.where(solid[...,None],a[...,:3],a[...,:3][i[0],i[1]])
half=(a.shape[1]//2,a.shape[0]//2);small=lambda x:Image.fromarray(x.clip(0,255).astype('uint8')).resize(half,Image.LANCZOS)
r=small(C);r.putalpha(small(A));r.save(G,quality=90,alpha_quality=92,method=6,exact=True);print('birds.webp',half,round(os.path.getsize(G)/1e3),'KB')
