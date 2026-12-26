"""Brings Source/blockout/<name>.fbx into /Game/Shrine/Made (again): made.py SM_Hood ..."""
import sys, ue
from import_mesh import AT, SM, B
D = '/Game/Shrine/Made'
def made(n):
    if ue.call(AT, 'exists', dict(path=f'{D}/{n}')): ue.call(AT, 'delete', dict(path=f'{D}/{n}'))
    m = ue.call(SM, 'import_file', dict(folder_path=D, asset_name=n, source_file=f'{B}/{n}.fbx', import_materials=False, import_textures=False, combine_meshes=True), 300)[0]; ue.call(SM, 'set_nanite_enabled', dict(mesh=m, enabled=not n.startswith(('SM_Flames', 'SM_LanternGlass'))), 300); print(m)
if __name__ == '__main__':
    for n in sys.argv[1:]: made(n)
    import dress; dress.setmats()
