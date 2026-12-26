"""Places the finished props after stage.py: dress.py clear props chains plants lamps crows. Orientation rule: glTF (x, y, z) m -> Unreal (x, z, y) x 100 cm, yaw = -glTF rotation, nothing else."""
import json, math, sys; import ue, stage as S
from import_mesh import X, OT, SC, AC, SM, AT, B
from mat import batch
PR = '/Game/Shrine/Props/'; MD = '/Game/Shrine/Made/'; M = '/Game/Materials/'
def r(p): return {'refPath': p}
def xf(o, dy=0.0, s=None): p = o['pos']; k = float(o.get('s', 1) if s is None else s); return X((float(p[0]) * 100, float(p[2]) * 100, float(p[1] + dy) * 100), -math.degrees(float(o.get('rot', 0))), k)
def folder(f): return ue.call(SC, 'get_actors_in_folder', dict(folder_path=f, recursive=True)) if f in json.dumps(ue.call(SC, 'get_folders', {})) else []
def wipe(f, only=''): a = [x for x in folder(f)]; batch([(SC + '.remove_from_scene', dict(actor=x)) for x in a]); return len(a)
def add(items):
    """items: (asset path, label, transform, folder, component properties)"""
    A = batch([(SC + '.add_to_scene_from_asset', dict(asset_path=a, name=n, xform=x)) for a, n, x, f, p in items]); J = []
    for a, (_, n, x, f, p) in zip(A, items): J += [(SC + '.set_actor_folder', dict(actor=a, folder_path=f)), (OT + '.set_properties', dict(instance=r(a['refPath'] + '.StaticMeshComponent0'), values=json.dumps(dict(dict(bUseDefaultCollision=False, BodyInstance=dict(CollisionProfileName='NoCollision', CollisionEnabled='NoCollision')), **p))))]
    batch(J); print(len(A), items[0][3] if items else ''); return A
def clear():
    # blockout pieces that finished models replace
    gone = ('Paving', 'Stairs', 'Icicles', 'Bridge', 'Alcove', 'Statue', 'Brazier_', 'Coals_', 'Post_', 'Waymarker_', 'Chains', 'Ribbons'); a = folder('Shrine'); lab = batch([(AC + '.get_label', dict(actor=x)) for x in a]); k = [x for x, l in zip(a, lab) if l.startswith(gone)]
    batch([(SC + '.remove_from_scene', dict(actor=x)) for x in k]); print('removed', len(k), 'blockout pieces')
def setmats():
    for n, m in dict(SM_ChainsHung='M_Shrine_Chain', SM_Cloak='M_Traveller_Cloak', SM_Hood='M_Traveller_Cloak', SM_SleeveUpper='M_Traveller_Cloak', SM_SleeveLower='M_Traveller_Cloak', SM_Flames_A='M_FX_Candle', SM_Flames_B='M_FX_Candle', SM_Flames_C='M_FX_Candle', SM_Flames_Lantern='M_FX_Candle', SM_LanternGlass='M_FX_LanternGlass').items():
        for s in ue.call(SM, 'get_material_slots', dict(mesh=r(f'{MD}{n}.{n}'))): ue.call(SM, 'set_material', dict(mesh=r(f'{MD}{n}.{n}'), slot_name=s, material=r(f'{M}{m}.{m}')))
        ue.call(AT, 'save_assets', dict(asset_paths=[MD + n]))
    print('own meshes dressed')
def props():
    wipe('Props'); I = [(PR + 'SM_Bridge', 'Bridge', X((0, 0, 0), math.degrees(-S.A32)), 'Props', {}), (PR + 'SM_Alcove', 'Alcove', xf(S.ALCOVE), 'Props', {}), (PR + 'SM_AlcoveBackWall', 'Alcove_Back', xf(S.ALCOVE), 'Props', {}), (PR + 'SM_Statue', 'Statue', xf(S.STATUE), 'Props', {})]
    for n, o in (('Fire', S.FIRE), ('Cold', S.COLD)): I += [(PR + 'SM_Brazier', 'Brazier_' + n, xf(o), 'Props', {}), ('/Game/Blockout/SM_Coals', 'Coals_' + n, xf(o), 'Props', dict(OverrideMaterials=[r(M + 'MI_ColdAsh.MI_ColdAsh')]) if n == 'Cold' else {})]
    I += [(PR + 'SM_Waymarker', f'Waymarker_{i + 1}', xf(o, -.04), 'Props', {}) for i, o in enumerate(S.WAY)] + [(PR + 'SM_Post', f'Post_{i:02d}', xf(o, -.03), 'Props/Posts', {}) for i, o in enumerate(S.POSTS)]
    I += [(PR + 'SM_LanternBracket', f'Crook_{i + 1}', X((l['pole'][0] * 100, l['pole'][2] * 100, l['pole'][1] * 100), -math.degrees(l['arm'])), 'Props', {}) for i, l in enumerate(S.LANTERNS)]
    k2 = dict(offerings='Offerings', sword_a='SwordA', sword_b='SwordB', sword_c='SwordC'); I += [(PR + 'SM_' + k2[o['kind']], f"{k2[o['kind']]}_{i}", dict(xf(o), rotation=dict(pitch=(-7, 5, 0, 8, -6)[i % 5] if 'sword' in o['kind'] else 0, roll=(6, -8, 0, 5, 9)[i % 5] if 'sword' in o['kind'] else 0, yaw=-math.degrees(o['rot']))), 'Props', {}) for i, o in enumerate(S.SWORDS + S.OFFER)]
    for i, c in enumerate(S.CANDLES): K = c['kind'].upper(); I += [(PR + f'SM_Candles{K}', f'Candles_{i:02d}', xf(c), 'Props/Candles', {}), (MD + f'SM_Flames_{K}', f'CandleFlames_{i:02d}', xf(c), 'Props/Candles', dict(CastShadow=False))]
    add(I)
def chains():
    """chains and ribbons ride on the simulated storm (storm.py): node = first joint in its film"""
    wipe('Hanging'); K = json.load(open(B + '/../converted/storm.json'))['ribbons']; kind = 'ABCBAC'; LEN = {}
    for k in 'ABC': b = ue.call(SM, 'get_bounds', dict(mesh=r(f'{PR}SM_Ribbon{k}.SM_Ribbon{k}'))); LEN[k] = -b['min']['z'] / 100
    I = [(MD + 'SM_ChainsHung', 'Chains', X(), 'Hanging', dict(bEvaluateWorldPositionOffsetInRayTracing=True, BoundsScale=1.3))]; print('ribbon lengths', LEN)
    for i, k in enumerate(K): p = k['pos']; q = kind[i % 6]; I.append((PR + 'SM_Ribbon' + q, f'Ribbon_{i:02d}', X((p[0] * 100, p[2] * 100, p[1] * 100), i * 77 % 360, float(k['len'] / LEN[q])), 'Hanging', dict(bEvaluateWorldPositionOffsetInRayTracing=True, BoundsScale=3.0, CustomPrimitiveData=dict(Data=[float(k['node']), float(k['len']), float(k['twist'])]))))
    add(I)
def plants():
    wipe('Plants'); k2 = dict(shrub='Shrub', grass_a='GrassA', grass_b='GrassB'); add([(PR + 'SM_' + k2[o['kind']], f'Plant_{i:02d}', xf(o, -.02), 'Plants', {}) for i, o in enumerate(S.PLANTS)])
if __name__ == '__main__':
    for k in sys.argv[1:]: globals()[k]()
