import os, sys, time; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import ue
from PIL import Image
Image.MAX_IMAGE_PIXELS = None
R = os.path.normpath(os.path.dirname(os.path.abspath(__file__)) + '/../Source').replace('\\', '/'); C = R + '/cc0/'; B = R + '/blockout/'
def h2k(src, name):   # heights at 2K are enough for blending and displacement
    p = f'{B}{name}.png'
    if not os.path.exists(p):
        im = Image.open(src); im = im.convert('I;16') if im.mode != 'I;16' and im.mode.startswith('I') else im.convert('L') if im.mode != 'I;16' else im
        im.resize((2048, 2048), Image.BOX).save(p)
    return p
T = [('T_RockA_C', C+'dark_rock_02/dark_rock_02_diff_4k.jpg', 'c'), ('T_RockA_N', C+'dark_rock_02/dark_rock_02_nor_dx_4k.jpg', 'n'), ('T_RockA_M', C+'dark_rock_02/dark_rock_02_arm_4k.jpg', 'm'), ('T_RockA_H', h2k(C+'dark_rock_02/dark_rock_02_disp_4k.png', 'T_RockA_H'), 'h'),
     ('T_Lichen_C', C+'lichen_rock/lichen_rock_diff_4k.jpg', 'c'), ('T_Lichen_N', C+'lichen_rock/lichen_rock_nor_dx_4k.jpg', 'n'), ('T_Lichen_M', C+'lichen_rock/lichen_rock_arm_4k.jpg', 'm'), ('T_Lichen_H', h2k(C+'lichen_rock/lichen_rock_disp_4k.png', 'T_Lichen_H'), 'h'),
     ('T_RockB_C', C+'rock_face_03/rock_face_03_diff_4k.jpg', 'c'), ('T_RockB_N', C+'rock_face_03/rock_face_03_nor_dx_4k.jpg', 'n'),
     ('T_Snow_C', C+'snow_02/snow_02_diff_4k.jpg', 'c'), ('T_Snow_N', C+'snow_02/snow_02_nor_dx_4k.jpg', 'n'), ('T_Snow_H', h2k(C+'snow_02/snow_02_disp_4k.png', 'T_Snow_H'), 'h'),
     ('T_Crust_N', C+'snow_floor/snow_floor_nor_dx_4k.jpg', 'n'), ('T_Crust_C', C+'snow_floor/snow_floor_diff_4k.jpg', 'c'),
     ('T_FarSnow_C', C+'snow_field_aerial/snow_field_aerial_col_4k.jpg', 'c'), ('T_FarSnow_N', C+'snow_field_aerial/snow_field_aerial_nor_dx_4k.jpg', 'n'),
     ('T_Ice_C', C+'Ice003/Ice003_4K-JPG_Color.jpg', 'c'), ('T_Ice_N', C+'Ice003/Ice003_4K-JPG_NormalDX.jpg', 'n'), ('T_Ice_R', C+'Ice003/Ice003_4K-JPG_Roughness.jpg', 'h'), ('T_IceB_C', C+'Ice002/Ice002_4K-JPG_Color.jpg', 'c'), ('T_IceB_N', C+'Ice002/Ice002_4K-JPG_NormalDX.jpg', 'n'),
     ('T_Sky_Dusk', C+'qwantani_dusk_2_puresky/qwantani_dusk_2_puresky_4k.exr', 'hdr')]
SET = dict(c=dict(CompressionSettings='TC_BC7', SRGB=True), n=dict(CompressionSettings='TC_Normalmap', SRGB=False), m=dict(CompressionSettings='TC_Masks', SRGB=False), h=dict(CompressionSettings='TC_Alpha', SRGB=False), hdr=None)
AT = 'editor_toolset.toolsets.asset.AssetTools'; OT = 'editor_toolset.toolsets.object.ObjectTools'
def imp(n, src, kind, folder='/Game/Textures'):
    import json
    p = f'{folder}/{n}'
    if ue.call(AT, 'exists', {'path': p}): return
    t = time.time(); r = ue.call('editor_toolset.toolsets.texture.TextureTools', 'import_file', dict(folder_path=folder, asset_name=n, source_file=src)); ref = r[0]
    if SET.get(kind): ok = ue.call(OT, 'set_properties', dict(instance=ref, values=json.dumps(SET[kind]))); 
    else: ok = '-'
    ue.call(AT, 'save_assets', dict(asset_paths=[p])); print(n, ok, round(time.time() - t, 1), 's', flush=True)
if __name__ == '__main__':
    for a in T: imp(*a)
