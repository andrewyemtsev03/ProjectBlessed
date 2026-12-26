import sys,os,glob,concurrent.futures as cf;from PIL import Image
Image.MAX_IMAGE_PIXELS=None
W=sys.argv[1];os.makedirs(W+'/webp',exist_ok=True);use='mountainside namaqualand_cliff_02 coastal_cliff_02 boulder_01 namaqualand_boulder_03 namaqualand_boulder_04 rock_moss_set_01 rock_moss_set_02 rock_face_01 rock_face_02 namaqualand_stones_01 namaqualand_rocks_01 ground_path ground_shrine stones tile_soil tile_rock'.split()
def go(f):
    o=f.replace('/tex/','/webp/').replace('.png','.webp')
    v=f.replace('/tex/','/prev/').replace('.png','.jpg');os.makedirs(W+'/prev',exist_ok=True)      # small previews for the .blend
    if not os.path.exists(v) or os.path.getmtime(v)<os.path.getmtime(f):Image.open(f).convert('RGB').resize((1024,1024),Image.LANCZOS).save(v,quality=82)
    if os.path.exists(o) and os.path.getmtime(o)>os.path.getmtime(f):return
    im=Image.open(f).convert('RGB');b=os.path.basename(f)
    if b.startswith('coastal'):im=im.resize((max(1024,im.width//2),)*2,Image.LANCZOS)                  # only used for the far wall
    im.save(o,quality=88 if '_nor' in f else 84 if '_col' in f else 78,method=4,use_sharp_yuv=True)
if __name__=='__main__':
    with cf.ThreadPoolExecutor(6) as ex:list(ex.map(go,[f'{W}/tex/{u}_{k}.png' for u in use for k in('col','nor','orm')]))
    print(round(sum(os.path.getsize(f) for f in glob.glob(W+'/webp/*'))/1e6,1),'MB');[print(os.path.basename(f),round(os.path.getsize(f)/1e6,2)) for f in sorted(glob.glob(W+'/webp/*')) if os.path.getsize(f)>2e6]
