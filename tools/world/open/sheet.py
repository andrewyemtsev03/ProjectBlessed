import cv2,numpy as np,json,world as w,sys,os
def comp(kind,s,out):
    C=np.zeros((int(w.WH*s)+2,int(w.WW*s)+2,3),np.uint8)
    for i,j in json.load(open('tiles.json')):
        p=f'{w.O}/g/{i}_{j}.jpg' if kind=='g' else f'{w.O}/w/{i}_{j}/painted.png'
        if not os.path.exists(p):continue
        t=cv2.resize(cv2.imread(p),(int(w.TW*s),int(w.TH*s)),interpolation=cv2.INTER_AREA);y,x=int(j*w.SY*s),int(i*w.SX*s);C[y:y+t.shape[0],x:x+t.shape[1]]=t
    cv2.imwrite(out,C);return C
if __name__=='__main__':
    C=comp(sys.argv[1],.25,'/home/claude/work/shots/all.png');h,W=C.shape[:2]
    for n,(a,b) in enumerate([(0,0),(0,1),(1,0),(1,1)]):cv2.imwrite(f'/home/claude/work/shots/q{n}.jpg',C[a*(h//2-60):a*(h//2-60)+h//2+60,b*(W//2-60):b*(W//2-60)+W//2+60],[1,88])
