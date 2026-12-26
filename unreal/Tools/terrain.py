"""The terrain artist's high-detail shrine (Source/shrine/*.gltf, only read) as Nanite meshes, every scan stored once and set down as instances.
terrain.py import [file ...] | place | list      one file at a time, watching memory. Meshes and pictures: /Game/Shrine/Terrain"""
import json, math, os, sys, time, numpy as np; import ue, glb2fbx
from import_mesh import AT, OT, SM, SC, AC, X, HERE
from import_glb import ram
from mat import instance, batch
SRC = os.path.normpath(HERE + '/../Source/shrine').replace('\\', '/'); CONV = os.path.normpath(HERE + '/../Source/converted').replace('\\', '/'); F = '/Game/Shrine/Terrain'
FILES = ['path_ground', 'path_stairs', 'landing_ground', 'landing_stones', 'crevasse_core', 'crevasse_mountainside', 'crevasse_strata', 'crevasse_ledges', 'far_cliffs', 'rocks', 'snow_ice']
camel = lambda s: ''.join(w[:1].upper() + w[1:] for w in s.replace('.', '_').split('_') if w and not (w.isdigit() and len(w) == 3))
def name(m): return 'SM_T_' + camel(m)
# what a surface wears: scalars for M_Shrine_Prop
LOOK = dict(rock_core={'Snow Bias': .02}, rock_rim={'Snow Bias': .02}, stones_floor={'Snow Bias': -.10}, stones_stairs={'Snow Bias': -.06}, ground_path={'Snow Bias': .10}, soil_outer={'Snow Bias': .12}, ground_shrine={'Snow Bias': .02})
def picture(f, kind):
    import import_tex as I; from PIL import Image; n = 'T_S_' + os.path.splitext(os.path.basename(f))[0].rsplit('_', 1)[0] + '_' + kind.upper(); p = f'{SRC}/{f}'; q = p
    if not ue.call(AT, 'exists', dict(path=f'{F}/{n}')):
        im = Image.open(p)
        if im.size[0] > 4096: q = f'{CONV}/{n}.png'; im.resize((4096, 4096), Image.BOX).save(q)      # 8K scans: 4K is already finer than a pixel from the game camera
        I.imp(n, q, kind, F); q != p and os.remove(q)
    return f'{F}/{n}.{n}'
def material(j, i):
    m = j['materials'][i]; k = m['name'].replace('rock_rock_', 'rock_').replace('rock_namaqualand_', 'rock_nama_'); q = m['pbrMetallicRoughness']; n = 'MI_S_' + k
    if k == 'snow_drift': return '/Game/Materials/M_Shrine_Drift.M_Shrine_Drift'
    if k == 'ice': return '/Game/Materials/M_Shrine_IceWall.M_Shrine_IceWall'
    if ue.call(AT, 'exists', dict(path=f'{F}/{n}')): return f'{F}/{n}.{n}'
    uri = lambda t: j['images'][j['textures'][t['index']]['source']]['uri']; T = {'Base Color': picture(uri(q['baseColorTexture']), 'c'), 'Normal': picture(uri(m['normalTexture']), 'n'), 'ORM': picture(uri(q['metallicRoughnessTexture']), 'm')}
    return instance(n, '/Game/Materials/M_Shrine_Prop.M_Shrine_Prop', {'ORM has AO': 1, 'Snow Bias': 0, **LOOK.get(k, {})}, {'Tint': tuple(q.get('baseColorFactor', (1, 1, 1)))[:3]}, T, folder=F)['refPath']
def imp(f):
    src = f'{SRC}/shrine_{f}.gltf'; data = glb2fbx.load(src); j = data[0]
    for i, m in enumerate(j['meshes']):
        n = name(m['name']); t = time.time()
        if ue.call(AT, 'exists', dict(path=f'{F}/{n}')): continue
        r = ram()
        if r[0] < 9.5: import edpy; print('   ', edpy.unload(F), flush=True); time.sleep(4); r = ram()
        for _ in range(40):      # other programs come and go
            if r[0] >= 5: break
            time.sleep(8); r = ram()
        if r[0] < 5 or r[1] < 4: raise SystemExit(f'stopping, only {r[0]} GB memory and {r[1]:.1f} GB on C: free')
        fbx = f'{CONV}/{n}.fbx'; glb2fbx.conv(src, fbx, mesh=i, data=data); mesh = ue.call(SM, 'import_file', dict(folder_path=F, asset_name=n, source_file=fbx, import_materials=False, import_textures=False, combine_meshes=True), 1500)[0]; os.remove(fbx)
        ue.call(SM, 'set_nanite_enabled', dict(mesh=mesh, enabled=True), 1500); slots = ue.call(SM, 'get_material_slots', dict(mesh=mesh)); used = sorted({p.get('material', 0) for p in m['primitives']})
        for k, u in enumerate(used): ue.call(SM, 'set_material', dict(mesh=mesh, slot_name=slots[min(k, len(slots) - 1)], material={'refPath': material(j, u)}))
        ue.call(AT, 'save_assets', dict(asset_paths=[f'{F}/{n}'])); p = f'{HERE}/../Vista/Content/Shrine/Terrain/{n}.uasset'; print(' ', n, slots, round(os.path.getsize(p) / 1e6), 'MB', round(time.time() - t), 's, free', ram(), flush=True)
def euler(R):          # rotation matrix in Unreal axes -> pitch, yaw, roll
    x, y, z = R[:, 0], R[:, 1], R[:, 2]; return math.degrees(math.atan2(x[2], math.hypot(x[0], x[1]))), math.degrees(math.atan2(x[1], x[0])), math.degrees(math.atan2(-y[2], z[2]))
SW = np.array([[1., 0, 0], [0, 0, 1], [0, 1, 0]])
def place(only=()):
    from dress import wipe, add; wipe('Terrain')
    for f in only or FILES:
        j = json.load(open(f'{SRC}/shrine_{f}.gltf', encoding='utf8')); I = []
        for n in j['nodes']:
            if 'mesh' not in n: continue
            M = glb2fbx.mat4(n); A = SW @ M[:3, :3] @ SW; s = np.linalg.norm(A, axis=0); p, y, r = euler(A / s); t = SW @ M[:3, 3] * 100
            I.append((f"{F}/{name(j['meshes'][n['mesh']]['name'])}", 'T_' + n['name'], X(tuple(map(float, t)), y, tuple(map(float, s)), p, r), 'Terrain/' + f, {}))
        for k in range(0, len(I), 60): add(I[k:k + 60])
if __name__ == '__main__':
    c, a = sys.argv[1], sys.argv[2:]
    if c == 'import': [(print(f, flush=True), imp(f)) for f in a or FILES]
    elif c == 'place': place(a)
