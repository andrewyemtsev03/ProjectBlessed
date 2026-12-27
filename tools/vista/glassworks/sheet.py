# several stills on one sheet: sheet.py out.jpg columns width still still ..
import sys;from PIL import Image
o,c,w,*L=sys.argv[1:];c,w=int(c),int(w);I=[Image.open(l).convert('RGB') for l in L];h=[round(i.height*w/i.width) for i in I];H=max(h);S=Image.new('RGB',(c*w,-(-len(I)//c)*H))
for n,i in enumerate(I):S.paste(i.resize((w,h[n]),Image.LANCZOS),(n%c*w,n//c*H))
S.save(o,quality=88)
