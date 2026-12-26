"""Rebuilt blockout meshes back into the open level: delete, import, material, place. reimport.py NAME..."""
import sys, scene, ue; from import_mesh import imp, AT; from mat import batch
MATS = {**scene.MATS, 'SM_Icicles': 'M_Shrine_Ice', 'SM_Ribbons': 'M_Shrine_Ribbon', 'SM_Coals': 'M_Shrine_Coal'}
def go(names, place=True):
    batch([(AT + '.delete', dict(path='/Game/Blockout/' + n)) for n in names])
    for n in names: imp(n); scene.setmat(n, MATS[n]); ue.call(AT, 'save_assets', dict(asset_paths=['/Game/Blockout/' + n]))
    if place: scene.meshes()
if __name__ == '__main__': go(sys.argv[1:])
