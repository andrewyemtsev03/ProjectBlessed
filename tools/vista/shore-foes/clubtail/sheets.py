# Puts what pictures.sh took together: python sheets.py folder media-folder   -> clubtail-model-close, -gamecam, -poses.jpg
import sys;from PIL import Image,ImageDraw,ImageFont
I,M=sys.argv[1:3];o=lambda n:Image.open(f'{I}/{n}.jpg').convert('RGB');S=Image.new('RGB',(1920,2168));S.paste(o('close'),(0,0));S.paste(o('head'),(0,1088));S.save(M+'/clubtail-model-close.jpg',quality=92);o('gamecam').save(M+'/clubtail-model-gamecam.jpg',quality=93)
n=[('p1_stand','standing'),('p2_graze','grazing'),('p3_hammer','hammer: tail steep, club over the back'),('p4_sweep','tail bowed far to one side'),('p5_circle','wound up for the full circle'),('p6_shove','head tucked for the shove'),('p7_drop','on its side: the soft belly'),('p8_drop_back','the same from behind'),('p9_hunker','hunkered, tail coiled round')];f=ImageFont.truetype('C:/Windows/Fonts/segoeui.ttf',26);S=Image.new('RGB',(2888,1628))
for i,(k,t) in enumerate(n):p=o(k).resize((960,540),Image.LANCZOS);d=ImageDraw.Draw(p);d.text((15,501),t,font=f,fill=(30,20,12));d.text((14,500),t,font=f,fill=(255,244,226));S.paste(p,(i%3*964,i//3*544))
S.save(M+'/clubtail-model-poses.jpg',quality=92)
