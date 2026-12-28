# The baked pictures of a head, made into what the game wants: colour without the light in it; shade, roughness and the worn rims of the scales; and a mask: red what glows (fire), green the long fangs (rising from root to tip), blue the inside of the mouth.
#   python maps.py fire|ice bakefolder size
import sys,os
import numpy as np
from PIL import Image,ImageDraw
from scipy.ndimage import gaussian_filter
Image.MAX_IMAGE_PIXELS=None;name,d,N=sys.argv[1],sys.argv[2],int(sys.argv[3])
rd=lambda f:np.asarray(Image.open(f'{d}/{f}.png').convert('RGB').resize((N,N),Image.LANCZOS)).astype('f4')/255
h=np.load(f'{d}/head.npz');C,rm,ao,nm=rd('base'),rd('rm'),rd('ao')[:,:,0],rd('normal');lin=np.where(C<=.04045,C/12.92,((C+.055)/1.055)**2.4);R,G,B=lin[:,:,0],lin[:,:,1],lin[:,:,2]
p,uv,ix,jaw=h['p'],h['uv'],h['i'],h['jaw'];EYE={'fire':[(.684,.206,1.848),(-.693,.206,1.931)],'ice':[(.496,.232,2.36),(-.621,.28,2.237)]}[name]
c=p[ix].mean(1);n=np.cross(p[ix[:,1]]-p[ix[:,0]],p[ix[:,2]]-p[ix[:,0]])
def paint(sel,val=None):
 i=Image.new('L',(N,N));g=ImageDraw.Draw(i)
 for t in np.where(sel)[0]:k=255 if val is None else int(val[t]*255);g.polygon([(float(u*N),float((1-v)*N)) for u,v in uv[ix[t]]],fill=k,outline=k)
 return np.asarray(i).astype('f4')/255
near=np.minimum(*[np.linalg.norm(c-np.array(e),axis=1) for e in EYE]);eye=gaussian_filter(paint(near<.17),1);lum=.2126*R+.7152*G+.0722*B
# the long fangs: what hangs from the upper jaw far in front, lower than its small teeth
top={'fire':-.42,'ice':-.27}[name];bite=(jaw[ix].max(1)<.05)&(c[:,2]>{'fire':1.95,'ice':2.05}[name])&(c[:,1]<top);fang=gaussian_filter(paint(bite,np.clip(.35+.65*(top-c[:,1])/.75,0,1)),.8)
# worn and frosted rims are painted lighter than what lies round them
low=gaussian_filter(lum,N*.006);rims=np.clip((lum-low)/(low+.02)*1.1,0,1)
if name=='fire':
 heat=np.clip((R-1.9*B-.045)*2.6,0,1)*np.clip((R/(G+B+.02)-.75)*1.2,0,1)
 bright=np.clip((lum-.10)*3.2,0,1);glow=heat*(.25+.75*bright);glow*=1-eye
 red=np.clip((R/(G+.004)-2.6)*.5,0,1)*np.clip((R-.03)*8,0,1);mouth=gaussian_filter(np.clip(red,0,1),2)
 # what is not lit is burnt: the warm brown goes, soot and grey ash stay
 g=(R*.25+G*.5+B*.25)[:,:,None];soot=(g*.6+lin*.4)*np.array([1.0,.98,.96])*1.05;k=np.clip(heat*1.5,0,1)[:,:,None];col=soot*(1-k)+lin*np.array([.55,.45,.45])*k
else:
 mouth=gaussian_filter(np.clip((np.minimum(R,B)-G*1.01)*70,0,1),2.5);glow=np.zeros_like(R);g=lum[:,:,None];col=lin*(.55+.45*mouth[:,:,None])+g*np.array([.99,1.0,1.02])*.45*(1-mouth[:,:,None])
col=np.clip(col,0,1);S=np.where(col<=.0031308,col*12.92,1.055*col**(1/2.4)-.055);rough=rm[:,:,1]
# the tongue belongs to the mouth, whatever its colour
mouth=np.maximum(mouth,gaussian_filter(paint(h['tongue'][ix].max(1)>.01),1));sv=lambda a,f:Image.fromarray((np.clip(a,0,1)*255+.5).astype('u1')).save(f'{d}/{f}.png')
sv(S,'g_color');sv(np.stack([ao,rough,rims],2),'g_arm');sv(np.stack([np.maximum(glow,0),fang,mouth*(1-fang)],2),'g_mask');sv(nm,'g_normal');print(name,'glow',glow.mean().round(4),'fangs',(fang>.1).mean().round(4),'mouth',mouth.mean().round(3),'colour',col.mean((0,1)).round(3))
