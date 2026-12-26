"""Brings a finished GLB (metres, Y up, own UVs, base + normal + ORM pictures) into the project as a Nanite mesh wearing the shrine's snow material.
import_glb.py file.glb [content folder]   e.g. import_glb.py ../Source/shrine/props/brazier.glb /Game/Shrine/Props
The file is only read; pictures and the converted mesh go to Source/converted (not in git)."""
import json, os, struct, sys, time; import ue, glb2obj
from import_mesh import AT, OT, SM, HERE
from mat import instance
CONV = os.path.normpath(HERE + '/../Source/converted').replace('\\', '/')
def tex(n, src, folder, kind):
    import import_tex as I; I.imp(n, src, kind, folder); return f'{folder}/{n}.{n}'
def go(src, folder='/Game/Shrine/Props', bias=0.0):
    t = time.time(); name = 'SM_' + ''.join(w.capitalize() for w in os.path.basename(src)[:-4].split('_')); os.makedirs(CONV, exist_ok=True)
    with open(src, 'rb') as f: f.read(12); n, _ = struct.unpack('<II', f.read(8)); j = json.loads(f.read(n)); n, _ = struct.unpack('<II', f.read(8)); b = f.read(n)
    def pic(i, key):
        im = j['images'][j['textures'][i]['source']]; v = j['bufferViews'][im['bufferView']]; o = v.get('byteOffset', 0); p = f"{CONV}/{name}_{key}.{'png' if 'png' in im['mimeType'] else 'jpg'}"; open(p, 'wb').write(b[o:o + v['byteLength']]); return p
    obj = glb2obj.conv(src, f'{CONV}/{name}.obj'); r = ue.call(SM, 'import_file', dict(folder_path=folder, asset_name=name, source_file=obj, import_materials=False, import_textures=False, combine_meshes=True), 600); mesh = r[0]
    ue.call(SM, 'set_nanite_enabled', dict(mesh=mesh, enabled=True), 600); slots = ue.call(SM, 'get_material_slots', dict(mesh=mesh)); print(name, 'slots', slots)
    for k, m in enumerate(j['materials']):
        q = m['pbrMetallicRoughness']; mn = f"{name[3:]}_{m['name']}"; T = {'Base Color': tex(f'T_{mn}_C', pic(q['baseColorTexture']['index'], m['name'] + '_C'), folder, 'c'), 'Normal': tex(f'T_{mn}_N', pic(m['normalTexture']['index'], m['name'] + '_N'), folder, 'n'), 'ORM': tex(f'T_{mn}_M', pic(q['metallicRoughnessTexture']['index'], m['name'] + '_M'), folder, 'm')}
        par = 'M_Shrine_Prop_TwoSided' if m.get('doubleSided') else 'M_Shrine_Prop'; mi = instance(f'MI_{mn}', f'/Game/Materials/{par}.{par}', {'Snow Bias': bias}, {}, T, folder=folder)
        slot = next((s for s in slots if s.startswith(m['name'])), slots[min(k, len(slots) - 1)]); ue.call(SM, 'set_material', dict(mesh=mesh, slot_name=slot, material=mi))
    ue.call(AT, 'save_assets', dict(asset_paths=[f'{folder}/{name}'])); b = ue.call(SM, 'get_bounds', dict(mesh=mesh)); print(name, [round(b['min'][k]) for k in 'xyz'], [round(b['max'][k]) for k in 'xyz'], round(time.time() - t), 's'); return f'{folder}/{name}'
if __name__ == '__main__': go(os.path.abspath(sys.argv[1]).replace('\\', '/'), *(sys.argv[2:3]))
