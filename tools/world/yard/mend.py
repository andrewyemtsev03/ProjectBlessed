# mend.py: small flaws in the finished painting, painted again. Only the marked spots are taken from the new picture
import sys;sys.path.insert(0,__file__.rsplit('/',1)[0]);from yard import *;from paint import codex
P=os.path.dirname(os.path.abspath(__file__))+'/picture/full.webp'
SAY='''Use your built-in image generation tool to EDIT the attached image. Do not write code. Make exactly one image, landscape 1536x1024.
It is one finished screen of a dark hand-inked isometric game at night. Leave EVERYTHING exactly as it is, line for line, same place, colour and light, except this: %s
No new objects, no text, no rain, no cloth, no people. When done, copy the resulting PNG to ./painted.png and print its pixel size.
'''
JOBS=dict(lanes=((1750,1900),'the shallow puddles between the cobbles are drawn as hard parallel white stripes, like a barcode. Paint each one again in the same place and size as real still rainwater lying between the stones: dark, nearly black, with a soft irregular edge that follows the cobbles, a few cobbles rising out of it, and only two or three faint broken cold glints of the night sky.',[(2000,2205,110,60),(2450,2285,110,72),(2800,2170,130,75)]),
 gallery=((1750,900),'a long straight dark crack runs diagonally across the herringbone brick floor to the left of the first copper kettle. Remove it: the brick pattern simply runs on, unbroken, wet and sooty like the rest.',[(2290,1270,70,60),(2330,1340,75,70),(2375,1420,75,70),(2410,1480,60,50)]))
if __name__=='__main__':
    from concurrent.futures import ThreadPoolExecutor
    S=cv2.imread(OUT+'full.png')
    def f(k):
        (x,y),say,_=JOBS[k];d=OUT+'mend_'+k;os.makedirs(d,exist_ok=True);cv2.imwrite(d+'/guide.png',S[y:y+1024,x:x+1536]);return k,codex(d,SAY%say,['guide.png'])
    with ThreadPoolExecutor(2) as e:print(list(e.map(f,JOBS)))
    for k,((x,y),_,spots) in JOBS.items():
        n=cv2.imread(OUT+f'mend_{k}/painted.png')
        if n is None:continue
        n=cv2.resize(n,(1536,1024)).astype(np.float32);m=np.zeros((1024,1536),np.float32)
        for a,b,r,q in spots:cv2.ellipse(m,(a-x,b-y),(r,q),0,0,360,1,-1)
        m=cv2.GaussianBlur(m,(0,0),12)[...,None];o=S[y:y+1024,x:x+1536]
        if k=='lanes':w=np.clip((38-cv2.GaussianBlur(n.max(2),(0,0),7))/14,0,1)[...,None];sky=cv2.GaussianBlur(o.astype(np.float32),(0,0),sigmaX=30,sigmaY=15);n=n+sky*w*.55 # still water holds a little of the sky, or it reads as a hole
        o[:]=np.clip(o*(1-m)+n*m,0,255)
    cv2.imwrite(OUT+'full_mended.png',S)
