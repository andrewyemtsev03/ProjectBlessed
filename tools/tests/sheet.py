import sys
from PIL import Image
o,cols,*n=sys.argv[1:];cols=int(cols);w,h=960,540;s=min(1,1900/(w*cols));r=-(-len(n)//cols);W=Image.new('RGB',(int(w*s)*cols,int(h*s)*r))
for i,k in enumerate(n):
    im=Image.open(f'/home/claude/work/shots/{k}.jpg').resize((int(w*s),int(h*s)),Image.LANCZOS);W.paste(im,((i%cols)*int(w*s),(i//cols)*int(h*s)))
W.save('/home/claude/work/shots/'+o+'.jpg',quality=88)
