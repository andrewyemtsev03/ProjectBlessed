"""small.py in.png out.jpg [width] [x0 y0 x1 y1 as fractions]: a small copy to look at."""
import sys
from PIL import Image
i=Image.open(sys.argv[1]).convert('RGB'); a=sys.argv
if len(a)>4: b=list(map(float,a[4:8])); i=i.crop((int(b[0]*i.width),int(b[1]*i.height),int(b[2]*i.width),int(b[3]*i.height)))
w=int(a[3]) if len(a)>3 else 1400
i.resize((w,int(i.height*w/i.width)),Image.LANCZOS).save(a[2],quality=90)
