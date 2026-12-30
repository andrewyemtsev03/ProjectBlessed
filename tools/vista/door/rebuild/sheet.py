import sys
from PIL import Image
out,h,*f=sys.argv[1:];h=int(h);I=[Image.open(x).convert('RGB') for x in f];I=[i.resize((int(i.width*h/i.height),h),3) for i in I]
o=Image.new('RGB',(sum(i.width for i in I),h));x=0
for i in I:o.paste(i,(x,0));x+=i.width
o.save(out,quality=88)
