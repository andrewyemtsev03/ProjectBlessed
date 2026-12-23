# where one can walk in a lab land, read from its ink stage
import cv2,numpy as np,os,sys
from concurrent.futures import ThreadPoolExecutor
sys.path.insert(0,'.');sys.path.insert(0,'/home/claude/work/first')
import land as L,place as p
from mask import B,T
X={'border':' On the left: mud, mud dykes, white salt patches, shallow basins with a pale rim (blue, lilac, red) and plank bridges are all green; the wide shallow grey-blue water with white foam lines and posts is green too; ONLY the narrow almost black channels and the black deep water at the lower left are blue; posts and sluice gates are red. In the middle: the brown mud, the salt patches, the tracks and all red ground and red grass are green. On the right: the giant in armour, the iron boots, the timber scaffolding and the stack of plates are red, each one solid shape without holes; single flat plates on the ground are green.',
'quarry':' All flat pale stone ground, the terraces, the white dust, the scratches and the four timber ramps are green. The vertical dark-grey cut cliff faces between the terraces are red, exactly as high as they are drawn. The shed with its roof and posts and the huge sawn block with the saw are red. The cut outer edge face at the left and lower border and the black water are blue.',
'salt':' Mud dykes, trampled yards, white cracked salt crust, grey or lilac or red shallow basins with a pale rim, plank bridges and the wooden runways are all green. The wide shallow grey-blue water with white foam lines at the left, where posts stand, is green too. ONLY the narrow almost black channels, the black deep water and black mud at the left and lower edge are blue. Posts, sluice gates, open sheds with their roofs, stacks, baskets, sledges, the salt hill and its sailcloth are red.',
'vigil':' The red ground, all red grass low and tall, the pale tracks and single flat plates lying on the ground are green. The giants in armour, the loose helmet, the timber scaffolding and the stack of plates are red, each one solid shape without holes. The black cliff, the grey fog and everything beyond the edge are blue.',
'shroud':' The dark open ground, the tracks, the black ash circle, the plank floor, the white runoff on the ground and the pale linen lying on the ground are all green. The black river with its pale lines is blue. The stone basins, the carts and the stacks of folded linen are red.'}
def one(k):
    n,i,j=k;d=f'{L.W}/{n}/read_{i}_{j}';os.makedirs(d,exist_ok=True);I=cv2.resize(cv2.imread(f'{L.W}/{n}/two.png'),(3072,2048),interpolation=cv2.INTER_AREA);cv2.imwrite(d+'/out.png',I[j*1024:j*1024+1024,i*1536:i*1536+1536]);return k,p.codex(d,B.format(t=T['walk']+X[n],o='painted'),['out.png'])
with ThreadPoolExecutor(8) as e:print(list(e.map(one,[(n,i,j) for n in sys.argv[1:] for i in(0,1) for j in(0,1)])))
for n in sys.argv[1:]:
    R=np.vstack([np.hstack([cv2.imread(f'{L.W}/{n}/read_{i}_{j}/painted.png') for i in(0,1)]) for j in(0,1)]);cv2.imwrite(f'{L.W}/{n}/walk.png',R);I=cv2.resize(cv2.imread(f'{L.W}/{n}/two.png'),(1536,1024),interpolation=cv2.INTER_AREA);cv2.imwrite(f'/home/claude/work/shots/walk_{n}.jpg',cv2.addWeighted(I,.75,cv2.resize(R,(1536,1024)),.45,0))
