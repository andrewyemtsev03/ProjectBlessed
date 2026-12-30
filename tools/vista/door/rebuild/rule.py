import sys
from PIL import Image,ImageDraw
f,x0,x1,y0,y1,st=sys.argv[1],*map(float,sys.argv[2:7]);i=Image.open(f).convert('RGB');d=ImageDraw.Draw(i);import math
k=math.ceil(x0/st)
while k*st<x1:
  X=(k*st-x0)/(x1-x0)*i.width;d.line((X,0,X,i.height),fill=(255,220,0) if k%5==0 else (120,110,40));d.text((X+2,2),f'{k*st:.2f}',fill=(255,255,0));k+=1
k=math.ceil(y0/st)
while k*st<y1:
  Y=i.height-(k*st-y0)/(y1-y0)*i.height;d.line((0,Y,i.width,Y),fill=(0,220,255) if k%5==0 else (40,110,120));d.text((2,Y+1),f'{k*st:.2f}',fill=(0,255,255));k+=1
i.save(f)
