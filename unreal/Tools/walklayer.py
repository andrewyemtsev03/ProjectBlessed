"""Invisible walking ground for the shrine: landing, bridge, stair ramps and the walls that keep the figure on them. Follows layout.py, so it stays right when the real terrain replaces the blockout."""
import json, math, numpy as np, ue, layout as L
from import_mesh import OT, SC, AC, X
from mat import batch
CUBE = '/Engine/BasicShapes/Cube'; J = []
def box(name, c, size, yaw=0, pitch=0): J.append((name, X([float(v) * 100 for v in c], float(yaw), [float(v) for v in size], float(pitch))))
def wall(name, p, q, z0, z1=None, h=3.0):
    z1 = z0 if z1 is None else z1; d = np.subtract(q, p); n = float(np.hypot(*d)); box(name, ((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (z0 + z1) / 2 + h / 2 - .6), (n + .1, .12, h), math.degrees(math.atan2(d[1], d[0])))
P = L.LANDING; cx = sum(p[0] for p in P) / len(P); cz = sum(p[1] for p in P) / len(P)
for i in range(1, len(P)): wall(f'Wall_Landing_{i:02d}', P[i], P[(i + 1) % len(P)], 0)
wall('Wall_Bridge_A', L.br(-4.6, 1.38), L.br(5.2, 1.38), 0); wall('Wall_Bridge_B', L.br(-4.6, -1.38), L.br(5.2, -1.38), 0)
S = np.arange(0, 16.01, .8); C = [L.path_at(s) for s in S]; Y = [float(L.path_y(s)) + .13 for s in S]; Y[0] = 0.02
for i in range(len(S) - 1):
    (a, ta), (b, tb) = C[i], C[i + 1]; d = b - a; n = float(np.hypot(*d)); dz = Y[i + 1] - Y[i]; yaw = math.degrees(math.atan2(d[1], d[0])); pit = math.degrees(math.atan2(dz, n))
    for k, side in (('A', 1), ('B', -1)):
        na, nb = np.array([-ta[1], ta[0]]) * 1.45 * side, np.array([-tb[1], tb[0]]) * 1.45 * side
        if i: wall(f'Wall_Path_{k}{i:02d}', a + na, b + nb, Y[i], Y[i + 1])
wall('Wall_Path_End', C[-1][0] + np.array([-C[-1][1][1], C[-1][1][0]]) * 1.6, C[-1][0] - np.array([-C[-1][1][1], C[-1][1][0]]) * 1.6, Y[-1])
import stage; bz = stage.FIRE['pos']; box('Block_Brazier', (bz[0], bz[2], 1), (1.0, 1.0, 2.4))
def ground():
    for a in [x for k in ('snow', 'deepsnow', 'wetstone', 'stone') for x in ue.call(SC, 'find_actors', dict(name='Walk_' + k, tag='', collision_channels=[]))]: ue.call(SC, 'remove_from_scene', dict(actor=a))
    for k in ('snow', 'deepsnow', 'wetstone', 'stone'):      # the real ground with its snow, simplified (snow.py); the tag tells a footstep what it lands on
        a = ue.call(SC, 'add_to_scene_from_asset', dict(asset_path='/Game/Shrine/Terrain/SM_Walk_' + k, name='Walk_' + k, xform=X()))
        batch([(AC + '.add_tag', dict(actor=a, tag=k)), (SC + '.set_actor_folder', dict(actor=a, folder_path='Walk')), (OT + '.set_properties', dict(instance=a, values=json.dumps(dict(bHidden=True)))), (OT + '.set_properties', dict(instance={'refPath': a['refPath'] + '.StaticMeshComponent0'}, values=json.dumps(dict(CastShadow=False, bVisible=False, bAffectDynamicIndirectLighting=False, bAffectDistanceFieldLighting=False, bVisibleInRayTracing=False))))])
def build():
    old = 'Walk' in json.dumps(ue.call(SC, 'get_folders', {})) and ue.call(SC, 'get_actors_in_folder', dict(folder_path='Walk', recursive=True)); batch([(SC + '.remove_from_scene', dict(actor=a)) for a in old]) if old else None
    r = batch([(SC + '.add_to_scene_from_asset', dict(asset_path=CUBE, name=n, xform=x)) for n, x in J]); Q = []
    for a in r: Q += [(SC + '.set_actor_folder', dict(actor=a, folder_path='Walk')), (OT + '.set_properties', dict(instance=a, values=json.dumps(dict(bHidden=True)))), (OT + '.set_properties', dict(instance={'refPath': a['refPath'] + '.StaticMeshComponent0'}, values=json.dumps(dict(CastShadow=False, bVisible=False, bAffectDynamicIndirectLighting=False, bAffectDistanceFieldLighting=False, bVisibleInRayTracing=False))))]
    batch(Q)
    ground(); print(len(r) + 4, 'walk pieces')
def visual():
    # the visual stone no longer collides
    A = []; [A.extend(ue.call(SC, 'get_actors_in_folder', dict(folder_path=f, recursive=True))) for f in ('Terrain', 'Shrine')]
    batch([(OT + '.set_properties', dict(instance={'refPath': a['refPath'] + '.StaticMeshComponent0'}, values=json.dumps(dict(bUseDefaultCollision=False, BodyInstance=dict(CollisionProfileName='NoCollision', CollisionEnabled='NoCollision'))))) for a in A]); print(len(A), 'visual pieces without collision')
if __name__ == '__main__':
    import sys
    for k in sys.argv[1:]: globals()[k]()
