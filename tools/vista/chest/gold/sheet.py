# Beside the approved sheets.   python sheet.py folder-with-c_front.png,c_back.png,c_open.png   (look.py makes them)
import sys,os
from PIL import Image,ImageDraw,ImageFont
H=os.path.dirname(os.path.abspath(__file__));O=sys.argv[1];S=Image.new('RGB',(1920,1960),(24,22,20));d=ImageDraw.Draw(S);F=ImageFont.truetype('C:/Windows/Fonts/georgia.ttf',26)
d.text((20,6),'approved sheet',fill=(225,210,180),font=F);d.text((980,6),'the model, chest-gold.glb',fill=(225,210,180),font=F)
for i,(a,b) in enumerate([('closed-front','front'),('closed-back','back'),('open','open')]):
 for k,p in enumerate([f'{H}/../../../../design/approved/shrine-chest-gold-sheet-{a}.png',f'{O}/c_{b}.png']):S.paste(Image.open(p).convert('RGB').resize((956,637),3),(k*964,44+i*640))
os.makedirs(H+'/shots',exist_ok=True);S.save(H+'/shots/compare.jpg',quality=88)
