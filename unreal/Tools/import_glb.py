"""Brings finished models (GLB or glTF, metres, Y up, own UVs, base + normal + ORM pictures) into the project as Nanite meshes wearing the shrine's materials.
import_glb.py file.glb [more.glb ...]   ->  /Game/Shrine/Props. Keeps vertex colour and the wind weights in the second UV set.
Files are only read; pictures and converted meshes go to Source/converted (not in git). Identical pictures are stored once."""
import hashlib, json, os, shutil, subprocess, sys, time; import ue, glb2fbx
from import_mesh import AT, OT, SM, HERE
from mat import instance
CONV = os.path.normpath(HERE + '/../Source/converted').replace('\\', '/'); F = '/Game/Shrine/Props'
# colour corrections the prop artist gave, and which material a part wears: parent, scalars
TINT = dict(statue=(.86, .885, .93), alcove=(.97, 1, 1.07), waymarker=(.93, .96, 1.02))
NOSNOW = {'Snow Bias': -3}
SPECIAL = {'cloth_red': ('M_Shrine_Streamer', {'Snow Bias': -.55}), 'straw': ('M_Shrine_Plant', {'Snow Bias': -.10, 'Give': 9}), 'bark': ('M_Shrine_Plant', {'Snow Bias': .05, 'Give': 16}), 'wax': ('M_Shrine_Wax', NOSNOW), 'wick': ('M_Shrine_Prop', NOSNOW)}
PER = {('crow_flying', 'feather'): ('M_Shrine_Wings', NOSNOW), ('crow_perched', 'feather'): ('M_Shrine_Prop_TwoSided', {'Snow Bias': -.6}), ('statue', 'statue'): ('M_Shrine_Prop', {'Snow Bias': -.20}), ('lantern', 'iron'): ('M_Shrine_Prop', {'Snow Bias': -.45}), ('bridge', 'stone'): ('M_Shrine_Prop', {'Snow Bias': -.12, 'ORM has AO': 1}), ('post', 'stone'): ('M_Shrine_Prop', {'Snow Bias': .02, 'ORM has AO': 1}), ('post', 'rust'): ('M_Shrine_Prop', {'Snow Bias': -.2, 'ORM has AO': 1}), ('alcove_back_wall', 'stone'): ('M_Shrine_Prop', {'Snow Bias': -.2, 'ORM has AO': 1})}
NON_NANITE = ()
def ram():
    r = subprocess.run(['powershell', '-NoProfile', '-Command', '[math]::Round((Get-CimInstance Win32_OperatingSystem).FreeVirtualMemory/1MB,1)'], capture_output=True, text=True).stdout.strip(); return float(r.replace(',', '.') or 0), shutil.disk_usage('C:/').free / 1e9
def go(src, folder=F):
    m, c = ram()
    if m < (2.5 if os.path.getsize(src) < 6e7 else 5) or c < 4: raise SystemExit(f'not importing now: {m} GB memory and {c:.1f} GB on C: free')
    t = time.time(); key = os.path.splitext(os.path.basename(src))[0]; name = 'SM_' + ''.join(w.capitalize() for w in key.split('_')); os.makedirs(CONV, exist_ok=True)
    fbx = f'{CONV}/{name}.fbx'; j, b = glb2fbx.conv(src, fbx, skip_mats=('glass',)); T0 = f'{CONV}/tex.json'; seen = json.load(open(T0)) if os.path.exists(T0) else {}
    def pic(i, kind, nm):
        im = j['images'][j['textures'][i]['source']]
        if 'uri' in im: d = open(os.path.join(os.path.dirname(src), im['uri']), 'rb').read()
        else: v = j['bufferViews'][im['bufferView']]; o = v.get('byteOffset', 0); d = b[o:o + v['byteLength']]
        h = hashlib.sha1(d + kind.encode()).hexdigest()
        if h not in seen:
            import import_tex as I; p = f'{CONV}/{nm}.' + ('png' if d[:4] == b'\x89PNG' else 'jpg'); open(p, 'wb').write(d); I.imp(nm, p, kind, folder); os.remove(p); seen[h] = f'{folder}/{nm}.{nm}'; json.dump(seen, open(T0, 'w'), indent=1)
        return seen[h]
    if ue.call(AT, 'exists', dict(path=f'{folder}/{name}')): ue.call(AT, 'delete', dict(path=f'{folder}/{name}'))
    r = ue.call(SM, 'import_file', dict(folder_path=folder, asset_name=name, source_file=fbx, import_materials=False, import_textures=False, combine_meshes=True), 900); mesh = r[0]
    ue.call(SM, 'set_nanite_enabled', dict(mesh=mesh, enabled=key not in NON_NANITE), 900); slots = ue.call(SM, 'get_material_slots', dict(mesh=mesh)); used = [m for m in j['materials'] if m['name'] != 'glass']
    for k, m in enumerate(used):
        q = m['pbrMetallicRoughness']; mn = f"{name[3:]}_{m['name']}"; T = {'Base Color': pic(q['baseColorTexture']['index'], 'c', f'T_{mn}_C'), 'Normal': pic(m['normalTexture']['index'], 'n', f'T_{mn}_N'), 'ORM': pic(q['metallicRoughnessTexture']['index'], 'm', f'T_{mn}_M')}
        par, sc = PER.get((key, m['name'])) or SPECIAL.get(m['name']) or ('M_Shrine_Prop_TwoSided' if m.get('doubleSided') else 'M_Shrine_Prop', {})
        f = q.get('baseColorFactor', (1, 1, 1)); g = TINT.get(key, (1, 1, 1)); mi = instance(f'MI_{mn}', f'/Game/Materials/{par}.{par}', dict(sc), {'Tint': tuple(x * y for x, y in zip(f, g))}, T, folder=folder)
        slot = next((s for s in slots if s.startswith(m['name'])), slots[min(k, len(slots) - 1)]); ue.call(SM, 'set_material', dict(mesh=mesh, slot_name=slot, material=mi))
    ue.call(AT, 'save_assets', dict(asset_paths=[f'{folder}/{name}'])); bb = ue.call(SM, 'get_bounds', dict(mesh=mesh)); os.remove(fbx)
    print(name, 'slots', slots, '| in Unreal', [round(bb['min'][k], 1) for k in 'xyz'], [round(bb['max'][k], 1) for k in 'xyz'], round(time.time() - t), 's, free', ram(), flush=True); return f'{folder}/{name}'
if __name__ == '__main__':
    for a in sys.argv[1:]: go(os.path.abspath(a).replace('\\', '/'))
