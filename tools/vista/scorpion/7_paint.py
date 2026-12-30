# The baked pictures finished: matte dry hide, chitin a little closer to the light, shade in one picture with the roughness, no metal.   python 7_paint.py W -> W/scorpion_color|normal|orm.png
import sys,numpy as np;from PIL import Image,ImageFilter;W=sys.argv[1]+'/';o=lambda n:np.asarray(Image.open(W+f'bake_{n}.png').convert('RGB')).astype('f4')/255
c=o('color');rm=o('rm');ao=o('ao')[...,0];r=rm[...,1]
s=np.asarray(Image.fromarray((c*255).astype('u1')).resize(r.shape[::-1],Image.BOX)).astype('f4')/255;lum=s@np.array([.3,.59,.11],'f4');warm=s[...,0]-s[...,2];ch=np.clip((.34-lum)/.10,0,1)*np.clip((.13-warm)/.06,0,1)
print('roughness',np.percentile(r[r>0],[2,25,50,75,98]).round(2),'chitin share',ch.mean().round(2),'shade',np.percentile(ao,[2,25,50,75]).round(2),'chitin light',np.median(lum[ch>.8]).round(3),'hide',np.median(s[(ch<.1)&(lum>.2)],0).round(3))
m=np.median(r[r>0]);rough=np.clip(.84+(r-m)*.45-(ch*.17),.52,.97)
# a pale bluish spot the sculptor left on a back tooth
b_=np.clip((c@np.array([.3,.59,.11],'f4')-.36)/.06,0,1)*np.clip((c[...,2]-c[...,0]+.07)/.05,0,1);c=c+(np.array([.50,.41,.32],'f4')-c)*b_[...,None]
# teeth are bone all through, no cold tips
l0=c@np.array([.3,.59,.11],'f4');q_=np.clip((l0-.50)/.08,0,1);c[...,1]=np.minimum(c[...,1],c[...,1]*(1-q_)+c[...,0]*.90*q_);c[...,2]=np.minimum(c[...,2],c[...,2]*(1-q_)+c[...,0]*.74*q_)
# contrast of the hide a touch deeper in the folds, as in the approved sheet
L=np.asarray(Image.fromarray((ao*255).astype('u1')).resize(c.shape[1::-1],Image.BICUBIC)).astype('f4')/255;g=np.clip(.72+.28*np.clip(L*1.5,0,1),0,1)[...,None];c=c*g**np.array([.85,1,1.08])
# graded to the sheet: deeper hide, redder wounds, black chitin with rust along its broken edges
l=(c@np.array([.3,.59,.11],'f4'))[...,None];w_=c[...,:1]-c[...,2:];l=np.maximum(l,.004);k=np.clip((.34-l)/.10,0,1)*np.clip((.13-w_)/.06,0,1);k=np.asarray(Image.fromarray((k[...,0]*255).astype('u1')).filter(ImageFilter.GaussianBlur(1.2))).astype('f4')[...,None]/255
red=np.clip((c[...,:1]-c[...,1:2]-.104)/.05,0,1);keep=np.maximum(red,np.clip((l-.56)/.08,0,1)*np.clip((w_-.12)/.08,0,1))# wounds, gums and teeth keep their colour
# the hide itself goes to ashen bone: in the low sun of the arena, which triples red against blue, what is tan here is pink there
grey=np.array([.50,.42,.80],'f4');hide=.475*(l/.435)**1.12*(1+(c/l-1)*(grey+(1.05-grey)*keep));hide=hide*(1-red*np.array([.04,.22,.18],'f4'))
rust=np.clip((w_-.035)/.07,0,1)*np.clip((l-.11)/.08,0,1);dk=.60*l*(1+(c/np.maximum(l,.02)-1)*.6)*(1-rust)+rust*np.array([.148,.124,.106],'f4')*np.clip(l/.24,.5,1.35);c=hide*(1-k)+dk*k
# the teeth came out whiter than white, and clipping would take their red; and nothing pale may lean to green or blue
c=c*(.90/np.maximum(c.max(-1,keepdims=True),.90))
q_=np.clip((c@np.array([.3,.59,.11],'f4')-.24)/.06,0,1);c[...,1]=np.minimum(c[...,1],c[...,0]*(1-.085*q_)+(1-q_));c[...,2]=np.minimum(c[...,2],c[...,0]*(1-.19*q_)+(1-q_))
Image.fromarray((np.clip(c,0,1)*255+.5).astype('u1')).save(W+'scorpion_color.png',compress_level=1);Image.fromarray((np.stack([ao**.9,rough,np.zeros_like(ao)],-1)*255+.5).astype('u1')).save(W+'scorpion_orm.png',compress_level=1);n=Image.open(W+'bake_normal.png').convert('RGB').save(W+'scorpion_normal.png',compress_level=1)
