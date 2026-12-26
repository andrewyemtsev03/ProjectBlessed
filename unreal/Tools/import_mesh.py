"""Imports blockout GLBs as Nanite meshes and places them. import_mesh.py [names...] replaces existing ones' geometry by deleting and re-importing."""
import json, os, sys, time; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import ue
B = os.path.normpath(HERE + '/../Source/blockout').replace('\\', '/'); AT = 'editor_toolset.toolsets.asset.AssetTools'; OT = 'editor_toolset.toolsets.object.ObjectTools'; SM = 'editor_toolset.toolsets.static_mesh.StaticMeshTools'; SC = 'editor_toolset.toolsets.scene.SceneTools'; AC = 'editor_toolset.toolsets.actor.ActorTools'
NON_NANITE = {'SM_Icicles'}
def ref(p): n = p.rsplit('/', 1)[1]; return {'refPath': f'{p}.{n}'}
def imp(n, folder='/Game/Blockout'):
    p = f'{folder}/{n}'; t = time.time()
    if ue.call(AT, 'exists', {'path': p}): return False
    import glb2obj; glb2obj.conv(f'{B}/{n}.glb'); r = ue.call(SM, 'import_file', dict(folder_path=folder, asset_name=n, source_file=f'{B}/{n}.obj', import_materials=False, import_textures=False, combine_meshes=True), 600)
    got = [x['refPath'] for x in r]
    if f'{p}.{n}' not in got: print('  imported as', got)
    ue.call(SM, 'set_nanite_enabled', dict(mesh=r[0], enabled=n not in NON_NANITE), 600); b = ue.call(SM, 'get_bounds', dict(mesh=r[0]))
    ue.call(AT, 'save_assets', dict(asset_paths=[got[0].split('.')[0]])); print(n, 'slots', ue.call(SM, 'get_material_slots', dict(mesh=r[0])), [round(b['min'][k]) for k in 'xyz'], [round(b['max'][k]) for k in 'xyz'], round(time.time() - t, 1), 's', flush=True); return True
def X(loc=(0, 0, 0), yaw=0, s=1, pitch=0, roll=0):
    s = (s, s, s) if not hasattr(s, '__len__') else s
    return dict(location=dict(x=loc[0], y=loc[1], z=loc[2]), rotation=dict(pitch=pitch, yaw=yaw, roll=roll), scale=dict(x=s[0], y=s[1], z=s[2]))
g = lambda p: (p[0] * 100, p[2] * 100, p[1] * 100)          # glTF metres -> Unreal cm
def put(asset, label, xf, folder):
    old = ue.call(SC, 'find_actors', dict(name=label, tag='', collision_channels=[]))
    for a in old:
        if ue.call(AC, 'get_label', dict(actor=a)) == label: ue.call(SC, 'remove_from_scene', dict(actor=a))
    a = ue.call(SC, 'add_to_scene_from_asset', dict(asset_path=asset, name=label, xform=xf)); ue.call(SC, 'set_actor_folder', dict(actor=a, folder_path=folder)); return a
if __name__ == '__main__':
    names = sys.argv[1:] or sorted(f[:-4] for f in os.listdir(B) if f.endswith('.glb'))
    for n in names: imp(n)
