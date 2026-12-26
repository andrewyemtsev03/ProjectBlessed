# bake.py: runs in Blender without a window (blender -b -P bake.py -- W size). Makes the cloth light enough for the game, lays it out flat, and bakes onto it: the folds of the fine shape (normal), how much sky every
# spot sees (ao), the colours of the painted sculpt (col), and where every texel lies (pos, nor). Also the shade on the hard parts. Out: W/low.npz, W/bake_*.npy
import bpy, sys, math, numpy as np
W, S = sys.argv[sys.argv.index('--') + 1:][:2]; S = int(S); TRIS = 21000
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; sc.render.engine = 'CYCLES'; pr = bpy.context.preferences.addons['cycles'].preferences
for kind in ('OPTIX', 'CUDA'):
    try: pr.compute_device_type = kind; pr.get_devices(); [setattr(d, 'use', True) for d in pr.devices]; sc.cycles.device = 'GPU'; break
    except Exception as e: print(kind, e)
h, hd, sk = np.load(W + '/hi.npz'), np.load(W + '/hard.npz'), np.load(W + '/sculpt.npz'); yz = lambda V: np.c_[V[:, 0], -V[:, 2], V[:, 1]]; zy = lambda V: np.c_[V[:, 0], V[:, 2], -V[:, 1]]
def obj(name, V, F, U=None):
    me = bpy.data.meshes.new(name); me.from_pydata(yz(V).tolist(), [], F.tolist()); me.shade_smooth()
    if U is not None: me.uv_layers.new(name='UV').data.foreach_set('uv', U[F.ravel()].astype('f4').ravel())
    o = bpy.data.objects.new(name, me); sc.collection.objects.link(o); return o
def pick(*o): bpy.ops.object.select_all(action='DESELECT'); [q.select_set(True) for q in o]; bpy.context.view_layer.objects.active = o[-1]
hi = obj('hi', h['V'], h['F']); low = obj('low', h['V'], h['F']); m = low.modifiers.new('d', 'DECIMATE'); m.ratio = TRIS / len(h['F']); pick(low); bpy.ops.object.modifier_apply(modifier='d')
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=.001); bpy.ops.object.mode_set(mode='OBJECT')
def charts():  # smart project leaves thousands of crumbs along the torn hems. Each crumb joins the neighbour it shares the longest border with, unless that one faces the other way
    me = low.data; T = len(me.polygons); g = lambda c, k, n, t='f4': (lambda a: (c.foreach_get(k, a), a)[1])(np.empty(n, t)); lv = g(me.loops, 'vertex_index', T * 3, 'i4').reshape(-1, 3); uv = g(me.uv_layers[0].data, 'uv', T * 6).reshape(-1, 3, 2); nr = g(me.polygons, 'normal', T * 3).reshape(-1, 3); ar = g(me.polygons, 'area', T); P = g(me.vertices, 'co', len(me.vertices) * 3).reshape(-1, 3); E = {}
    for t in range(T):
        for k in range(3): a, b = lv[t, k], lv[t, (k + 1) % 3]; E.setdefault((min(a, b), max(a, b)), []).append((t, uv[t, k] if a < b else uv[t, (k + 1) % 3], uv[t, (k + 1) % 3] if a < b else uv[t, k]))
    par = list(range(T))
    def find(a):
        while par[a] != a: par[a] = par[par[a]]; a = par[a]
        return a
    for l in E.values():
        if len(l) == 2 and abs(l[0][1] - l[1][1]).max() < 1e-5 and abs(l[0][2] - l[1][2]).max() < 1e-5: par[find(l[0][0])] = find(l[1][0])
    lab = np.array([find(t) for t in range(T)]); N, Ar, cnt, bor = {}, {}, {}, {}
    for t in range(T): l = lab[t]; N[l] = N.get(l, 0) + nr[t] * ar[t]; Ar[l] = Ar.get(l, 0) + ar[t]; cnt[l] = cnt.get(l, 0) + 1
    for (a, b), l in E.items():
        if len(l) == 2 and lab[l[0][0]] != lab[l[1][0]]: x, y = lab[l[0][0]], lab[l[1][0]]; L = float(np.linalg.norm(P[a] - P[b])); bor.setdefault(x, {}); bor.setdefault(y, {}); bor[x][y] = bor[x].get(y, 0) + L; bor[y][x] = bor[y].get(x, 0) + L
    was = len(N); go = {l: l for l in N}; import heapq; q = [(Ar[l], l) for l in N]; heapq.heapify(q)
    while q:
        a, l = heapq.heappop(q)
        if l not in N or a != Ar[l] or a > .0075 and cnt[l] > 24 or a > .02: continue
        u = lambda v: v / (np.linalg.norm(v) + 1e-12); best = [(L * (1.2 + u(N[l]) @ u(N[m])), m) for m, L in bor.get(l, {}).items() if u(N[l]) @ u(N[m]) > -.35]
        if not best: continue
        m = max(best)[1]; N[m] = N[m] + N.pop(l); Ar[m] += Ar.pop(l); cnt[m] += cnt.pop(l); go[l] = m; bl = bor.pop(l)
        for k, L in bl.items():
            bor[k].pop(l, None)
            if k != m: bor[k][m] = bor[k].get(m, 0) + L; bor[m][k] = bor[m].get(k, 0) + L
        heapq.heappush(q, (Ar[m], m))
    def end(l):
        while go[l] != l: l = go[l]
        return l
    lab = np.array([end(l) for l in lab]); print('islands', was, 'to', len(N)); seam = {k for k, l in E.items() if len(l) == 2 and lab[l[0][0]] != lab[l[1][0]]}
    for e in me.edges: e.use_seam = tuple(sorted(e.vertices)) in seam
charts(); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.unwrap(method='ANGLE_BASED', fill_holes=True, margin=.001); bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.average_islands_scale(); bpy.ops.uv.pack_islands(rotate=True, rotate_method='ANY', scale=True, margin_method='FRACTION', margin=.0011, shape_method='CONCAVE'); bpy.ops.object.mode_set(mode='OBJECT')
def node(o, name, img=None):
    mt = bpy.data.materials.new(name); mt.use_nodes = True; o.data.materials.clear(); o.data.materials.append(mt); return mt.node_tree
nt = node(low, 'low'); tex = nt.nodes.new('ShaderNodeTexImage'); nt.nodes.active = tex
def bake(name, kind, own=None, **k):
    im = bpy.data.images.new(name, S, S, float_buffer=True, alpha=True); im.colorspace_settings.name = 'Non-Color'; im.generated_color = (0, 0, 0, 0); (own or tex).image = im; bpy.ops.object.bake(type=kind, margin=0, use_clear=True, **k); a = np.empty(S * S * 4, 'f4'); im.pixels.foreach_get(a); a = a.reshape(S, S, 4)[::-1]; np.save(f'{W}/bake_{name}.npy', a.astype('f2')); bpy.data.images.remove(im); print('baked', name, a[..., 3].mean())
sc.cycles.samples = 1; pick(low)
nt.links.new(nt.nodes.new('ShaderNodeEmission').outputs[0], nt.nodes['Material Output'].inputs[0]); em = nt.nodes['Emission']; geo = nt.nodes.new('ShaderNodeNewGeometry')
nt.links.new(geo.outputs['Position'], em.inputs[0]); bake('pos', 'EMIT'); nt.links.remove(em.inputs[0].links[0]); bake('nor', 'NORMAL', normal_space='OBJECT')
pick(hi, low); bake('normal', 'NORMAL', normal_space='TANGENT', use_selected_to_active=True, cage_extrusion=.006, max_ray_distance=.014)
# the painted colours, straight across from the sculpt
old = obj('old', sk['V'], sk['F'], np.c_[sk['UV'][:, 0], 1 - sk['UV'][:, 1]]); n2 = node(old, 'old'); t2 = n2.nodes.new('ShaderNodeTexImage'); t2.image = bpy.data.images.load(W + '/c_painted.png'); t2.image.colorspace_settings.name = 'Non-Color'; e2 = n2.nodes.new('ShaderNodeEmission'); n2.links.new(t2.outputs[0], e2.inputs[0]); n2.links.new(e2.outputs[0], n2.nodes['Material Output'].inputs[0])
pick(old, low); bake('col', 'EMIT', use_selected_to_active=True, cage_extrusion=.02, max_ray_distance=.045); old.hide_render = True; hi.hide_render = True
# shade: he is baked with everything he wears. The hard parts get theirs per point
hard = [obj(str(k), hd[str(k) + '_V'], hd[str(k) + '_F']) for k in hd['names']]; sc.world = bpy.data.worlds.new('w'); sc.world.light_settings.distance = .55; sc.cycles.samples = 48; pick(low); bake('ao', 'AO'); shade = {}
for o in hard:
    o.data.color_attributes.new('ao', 'FLOAT_COLOR', 'POINT'); o.data.color_attributes.active_color_index = 0; o.data.attributes.active_color_name = 'ao'; pick(o); sc.render.bake.target = 'VERTEX_COLORS'; node(o, o.name); bpy.ops.object.bake(type='AO', target='VERTEX_COLORS'); a = np.empty(len(o.data.vertices) * 4, 'f4'); o.data.attributes['ao'].data.foreach_get('color', a); shade['ao_' + o.name] = a[::4]
me = low.data; me.calc_loop_triangles(); T = len(me.loop_triangles); lp = np.empty(T * 3, 'i4'); me.loop_triangles.foreach_get('loops', lp); lv = np.empty(len(me.loops), 'i4'); me.loops.foreach_get('vertex_index', lv); P = np.empty(len(me.vertices) * 3, 'f4'); me.vertices.foreach_get('co', P); N = np.empty(len(me.vertices) * 3, 'f4'); me.vertices.foreach_get('normal', N); U = np.empty(len(me.loops) * 2, 'f4'); me.uv_layers[0].data.foreach_get('uv', U)
np.savez(W + '/low.npz', V=zy(P.reshape(-1, 3)), N=zy(N.reshape(-1, 3)), F=lv[lp].reshape(-1, 3), LU=(U.reshape(-1, 2)[lp] * (1, -1) + (0, 1)).reshape(-1, 3, 2).astype("f4"), **shade); print('cloth for the game:', len(me.vertices), 'points', T, 'triangles')
