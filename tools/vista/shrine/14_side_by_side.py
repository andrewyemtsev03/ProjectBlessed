import os,sys;from PIL import Image
H=os.path.dirname(os.path.abspath(__file__));T=H+'/renders/';w=832;S=Image.new('RGB',(1672,944),(20,20,20))
for p,f in((0,H+'/../../../design/approved/vista-frozen-shrine-layout.png'),(1,T+'layout.jpg'),(2,T+'browser_layout.jpg'),(3,T+'snow_preview.jpg')):S.paste(Image.open(f).convert('RGB').resize((w,468),Image.LANCZOS),(p%2*840,p//2*476))
S.save(T+'side_by_side.jpg',quality=91)
