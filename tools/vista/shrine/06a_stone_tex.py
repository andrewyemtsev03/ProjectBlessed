import sys,importlib,numpy as np;G=importlib.import_module('03_grade');W=sys.argv[1];from PIL import Image
if sys.argv[2]=='pre':
    for n,s,t,k in(('a','rock_boulder_dry',.14,dict(chroma=.6,flat=.4,contrast=1.2)),('b','seaside_rock',.10,dict(chroma=.4,contrast=1.1))):
        d=f'{W}/dl/{s}/';G.save(G.srgb(G.grade(G.lin(G.load(d+'diff.jpg',4096)),t,**k)),f'{W}/tex/stone_{n}_col.png')
        h=np.asarray(Image.open(d+'disp.png').convert('I').resize((2048,2048)),np.float32);a,b=np.percentile(h,[.5,99.5]);Image.fromarray((np.clip((h-a)/(b-a),0,1)*65535).astype(np.uint16)).save(f'{W}/tex/stone_{n}_h.png')
else:
    from scipy.ndimage import distance_transform_edt as edt
    c=np.asarray(Image.open(f'{W}/tex/stones_col.png').convert('RGB'));miss=c.max(-1)<6;ix=edt(miss,return_distances=False,return_indices=True)      # pixels no ray reached take their neighbour's colour
    print('missed',round(float(miss.mean()),3));Image.fromarray(c[ix[0],ix[1]]).save(f'{W}/tex/stones_col.png',compress_level=1)
    ao,ro=[G.load(f'{W}/tex/stones_{k}.png',None,'L') for k in('ao','rough')];lo=ao<.12;j=edt(lo,return_distances=False,return_indices=True);ao=np.clip(ao[j[0],j[1]],.45,1);ro=np.clip(ro[j[0],j[1]],.35,1);G.save(np.stack([ao,ro,0*ao],-1),f'{W}/tex/stones_orm.png')
