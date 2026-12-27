# The baked pictures of a head, made into what the game wants: colour without the light in it, shade + roughness + wetness, and a mask: red what glows, green the eyes, blue the inside of the mouth.
#   python maps.py fire|ice bakefolder size
import sys,os
import numpy as np
from PIL import Image,ImageDraw
from scipy.ndimage import gaussian_filter
Image.MAX_IMAGE_PIXELS=None;name,d,N=sys.argv[1],sys.argv[2],int(sys.argv[3])
rd=lambda f:np.asarray(Image.open(f'{d}/{f}.png').convert('RGB').resize((N,N),Image.LANCZOS)).astype('f4')/255
C,rm,ao,nm=rd('base'),rd('rm'),rd('ao')[:,:,0],rd('normal');lin=np.where(C<=.04045,C/12.92,((C+.055)/1.055)**2.4);R,G,B=lin[:,:,0],lin[:,:,1],lin[:,:,2]
h=np.load(f'{d}/head.npz');p,uv,ix,jaw=h['p'],h['uv'],h['i'],h['jaw'];EYE={'fire':[(.70,0,1.98),(-.63,0,2.12)],'ice':[(.44,-.23,2.38),(-.43,-.17,2.27)]}[name]
c=p[ix].mean(1);n=np.cross(p[ix[:,1]]-p[ix[:,0]],p[ix[:,2]]-p[ix[:,0]])
def paint(sel):
 i=Image.new('L',(N,N));g=ImageDraw.Draw(i)
 for t in np.where(sel)[0]:g.polygon([(float(u*N),float((1-v)*N)) for u,v in uv[ix[t]]],fill=255,outline=255)
 return np.asarray(i).astype('f4')/255
near=np.minimum(*[np.linalg.norm(c-np.array(e),axis=1) for e in EYE]);eye=gaussian_filter(paint(near<{'fire':.24,'ice':.17}[name]),1);lum=.2126*R+.7152*G+.0722*B
if name=='fire':
 heat=np.clip((R-1.9*B-.045)*2.6,0,1)*np.clip((R/(G+B+.02)-.75)*1.2,0,1)
 bright=np.clip((lum-.10)*3.2,0,1);glow=heat*(.25+.75*bright);eyes=eye*np.clip((R-.18)*2.2,0,1)*np.clip((R-2*B)*5,0,1)
 red=np.clip((R/(G+.004)-3)*.4,0,1)*np.clip((R-.03)*8,0,1);mouth=gaussian_filter(np.clip(red,0,1),2)
 # what is not lit is burnt: the warm brown goes, soot and grey ash stay
 g=(R*.25+G*.5+B*.25)[:,:,None];soot=g*np.array([1.03,1.0,.985])*.80;k=np.clip(heat*1.5,0,1)[:,:,None];col=soot*(1-k)+lin*np.array([.55,.45,.45])*k
else:
 eyes=eye*np.clip((B-R*1.12)*9,0,1)*np.clip((B-.05)*8,0,1);mouth=gaussian_filter(np.clip((R-G*1.12)*14,0,1),1.5);glow=np.zeros_like(R);g=lum[:,:,None];col=lin*(.55+.45*mouth[:,:,None])+g*np.array([.99,1.0,1.02])*.45*(1-mouth[:,:,None])
col=np.clip(col,0,1);S=np.where(col<=.0031308,col*12.92,1.055*col**(1/2.4)-.055);rough=rm[:,:,1]
sv=lambda a,f:Image.fromarray((np.clip(a,0,1)*255+.5).astype('u1')).save(f'{d}/{f}.png')
sv(S,'g_color');sv(np.stack([ao,rough,np.zeros_like(rough)],2),'g_arm');sv(np.stack([np.maximum(glow,0),eyes,mouth],2),'g_mask');sv(nm,'g_normal');print(name,'glow',glow.mean().round(4),'eyes',eyes.sum()/N/N,'mouth',mouth.mean().round(3),'colour',col.mean((0,1)).round(3))
