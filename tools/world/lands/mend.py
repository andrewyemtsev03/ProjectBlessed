# repair places of the world plan: black out a mask, let the painter fill it, take only the mask
import sys;sys.path.insert(0,'/home/claude/work/lab/two');from ring import *
QM='''Use your built-in image generation tool to EDIT the attached image. Do not write code or draw with scripts. Make exactly one image, landscape 1536x1024.
It is a part of the map of a dark isometric action game, at night in the rain: a FIXED orthographic camera looks down at 45 degrees; no horizon, no perspective. Everything is FINISHED and stays exactly as it is, same place, same size, except the flat empty black patches: they are missing. Fill only these patches, so that the ground, the things and the reflections around them simply run on and nobody can see that anything was missing. {t}
SCALE: a person is 14 pixels tall. MANNER: exactly like the surroundings: deep black wet night, inked and painted by hand, no even texture, no fog.
No people, no text, no border, nothing new. When done, copy the resulting PNG to ./painted.png and print its pixel size.
'''
def mend(name,x,y,K,t,v='1',src=None,dst=None,q=QM):
    src=src or D+'/wplan.png';W=cv2.imread(src);d=f'{D}/mend_{name}_{v}';os.makedirs(d,exist_ok=True);g=W[y:y+1024,x:x+1536].copy();k=K[y:y+1024,x:x+1536]
    if not os.path.exists(d+'/painted.png'):
        g[k>0]=(14,11,9);cv2.imwrite(d+'/guide.png',g)
        if not p.codex(d,q.replace('{t}',t),['guide.png']):print(name,'failed');return
    return d
def take(name,x,y,K,v='1',src=None,dst=None):
    src=src or D+'/wplan.png';W=cv2.imread(src);m=np.where(K>0,0,255).astype(np.uint8);p.blend(W,m,cv2.imread(f'{D}/mend_{name}_{v}/painted.png'),x,y);cv2.imwrite(dst or src,W)
if __name__=='__main__':
    B=cv2.imread(D+'/ring_band.png',0);c,a=town6();Z=np.zeros((PH,PW),np.uint8)
    top=Z.copy();top[400:875]=B[400:875];top[835:880,1290:2800]=255;top[a>100]=0
    gr=Z.copy();cv2.fillPoly(gr,[np.array([(2080,690),(2500,690),(2500,880),(2080,880)])],255);gr[a>100]=0;top|=gr
    left=Z.copy();left[1200:1560,1255:1310]=255;left[880:1200,1255:1300]=0;left[a>100]=0
    right=Z.copy();right[1080:1500,2780:2850]=255
    J=[('top',1280,300,top,'It is the ground behind the town: long dark sawn stone slabs, wet, with long reflections, a few bare trees and pines close behind the houses. The thin golden ring around the church spire stays.'),
       ('left',700,850,left,''),('right',2100,850,right,'')]
    with ThreadPoolExecutor(6) as e:list(e.map(lambda k:mend(k[0],k[1],k[2],k[3],k[4],k[5]),[j+(v,) for j in J for v in('1','2')]))
    np.savez_compressed(D+'/mend_masks.npz',top=top,left=left,right=right)
    F=[]
    for j in J:
        for v in('1','2'):F.append(np.clip(cv2.imread(f'{D}/mend_{j[0]}_{v}/painted.png')*1.25,0,255).astype(np.uint8))
    cv2.imwrite('/home/claude/work/shots/a.jpg',np.vstack([np.hstack(F[i:i+2]) for i in(0,2,4)]),[1,85])
