"""All sound of the shrine. sound.py bring (136 recordings, falloffs, own submix)   actor (BP_ShrineSound)   place
Loudness follows the README beside the recordings: volume in dB = level - file loudness + 4.5, stored in every wave, so code only ever scales it."""
import json, os, sys; import ue, edpy
SRC = os.path.normpath(ue.TMP + '/../../ProjectBlessed/unreal/Source/shrine/snd').replace('\\', '/'); F = '/Game/Shrine/Sound'
# group: (file loudness, level, full within cm, gone by cm)
G = dict(wind_base=(-20, -25, 0, 0), wind_spindrift=(-21, -29, 0, 0), wind_crevasse=(-20, -28, 0, 0), wind_gust=(-16, -21, 0, 0), fire_loop=(-20, -25, 160, 3000), fire_roar=(-20, -22, 160, 3000), fire_flare=(-16, -27, 200, 2600), fire_pop=(-34, -41, 200, 1800),
    chain_creak=(-16, -30, 250, 2000), chain_clink=(-20, -33, 250, 2000), ribbon_flutter=(-24, -34, 200, 1400), ribbon_snap=(-26, -35, 200, 1600), step_snow=(-18, -27, 400, 3000), step_deepsnow=(-16, -26, 400, 3000), step_wetstone=(-19, -27, 400, 3000), step_stone=(-21, -28, 400, 3000),
    drip=(-26, -33, 200, 1300), snowslide=(-16, -28, 400, 4500), crack=(-16, -25, 1400, 14000), crow=(-17, -27, 800, 9000), wings=(-16, -31, 400, 4000), lantern_creak=(-19, -33, 200, 1400))
def bring():
    print(edpy.run(f'''
import glob, os
G = {G!r}; F = {F!r}; T = unreal.AssetToolsHelpers.get_asset_tools(); L = unreal.EditorAssetLibrary; n = 0
def new(name, cls, fac): return L.load_asset(F + '/' + name) if L.does_asset_exist(F + '/' + name) else T.create_asset(name, F, cls, fac)
mix = new('SMX_Shrine', unreal.SoundSubmix, unreal.SoundSubmixFactory()); files = sorted(glob.glob({SRC!r} + '/*.wav')); J = []
for f in files:
    b = os.path.splitext(os.path.basename(f))[0]
    if L.does_asset_exist(F + '/SW_' + b): continue
    t = unreal.AssetImportTask(); t.set_editor_property('filename', f); t.set_editor_property('destination_path', F); t.set_editor_property('destination_name', 'SW_' + b); t.set_editor_property('automated', True); t.set_editor_property('save', False); t.set_editor_property('replace_existing', True); J.append(t)
T.import_asset_tasks(J); att = {{}}; cc = {{}}
for g, (loud, lev, near, far) in G.items():
    if far:
        a = new('ATT_' + g, unreal.SoundAttenuation, unreal.SoundAttenuationFactory()); s = a.get_editor_property('attenuation')
        for k, v in dict(attenuate=True, spatialize=True, attenuation_shape_extents=unreal.Vector(near, 0, 0), falloff_distance=float(far - near), distance_algorithm=unreal.AttenuationDistanceModel.NATURAL_SOUND, db_attenuation_at_max=-50.0, attenuate_with_lpf=True, lpf_radius_min=float(near * 2), lpf_radius_max=float(far * 1.3), lpf_frequency_at_max=5200.0, non_spatialized_radius_start=float(near * .6)).items():
            try: s.set_editor_property(k, v)
            except Exception as x: out += str(x)[:120] + '\\n'
        a.set_editor_property('attenuation', s); att[g] = a
for f in files:
    b = os.path.splitext(os.path.basename(f))[0]; w = L.load_asset(F + '/SW_' + b); g = [k for k in sorted(G, key=len, reverse=True) if b.startswith(k)][0]; loud, lev, near, far = G[g]
    w.set_editor_property('volume', 10 ** ((lev - loud + 4.5) / 20)); w.set_editor_property('looping', '_loop' in b); w.set_editor_property('sound_submix_object', mix); w.set_editor_property('virtualization_mode', unreal.VirtualizationMode.PLAY_WHEN_SILENT if '_loop' in b else unreal.VirtualizationMode.DISABLED)
    if g in att: w.set_editor_property('attenuation_settings', att[g])
    n += 1
unreal.EditorAssetLibrary.save_directory(F, False, True); out += str(n) + ' recordings in'
''', 240))
# ---- everything the wind sets off is written down for one LOOP of the storm: when, where, how strong, which recording
def files(g): return sorted(f[:-4] for f in os.listdir(SRC) if f.startswith(g) and f.endswith('.wav') and '_loop' not in f)
def schedule():
    import random, wind, numpy as np, stage as S; R = random.Random(7); st = json.load(open(ue.TMP + '/../../ProjectBlessed/unreal/Source/converted/storm.json')); E = []; W = lambda p: wind.gust(p[0], p[1], 0)
    def pick(g, last={}): f = [x for x in files(g) if x != last.get(g)]; last[g] = R.choice(f); return last[g]
    def thin(ev, gap, own):      # strongest first, keeping distance to its neighbours
        keep = []
        for e in sorted(ev, key=lambda e: -e[3] + R.random() * .25):
            if all(min(abs(e[0] - k[0]), wind.LOOP - abs(e[0] - k[0])) > (own if e[4] == k[4] else gap) for k in keep): keep.append(e)
        return keep
    for k, g, gap, own in ((0, 'chain_creak', .42, 1.3), (1, 'chain_clink', .20, .7)): E += [(t, tuple(st['spans'][s][k_] for k_ in (0, 2, 1)), pick(g), v * .8 + .3) for t, s, _, v, _ in thin([(t, s, q, v, s) for t, s, q, v in st['events'] if q == k], gap, own)]
    ts = np.arange(0, wind.LOOP, .1); rib = [tuple(np.array(r['pos'])[[0, 2, 1]] * 100) for r in st['ribbons']]
    fl = [(t + R.random() * .1, i, 0, wind.gust(*p[:2], t), i) for i, p in enumerate(rib) for t in ts if wind.gust(*p[:2], t) > .5 and R.random() < .06]; sn = [e for e in fl if e[3] > .72]
    E += [(t, rib[i], pick('ribbon_flutter'), v) for t, i, _, v, _ in thin(fl, .33, 1.4)] + [(t + .05, rib[i], pick('ribbon_snap'), v) for t, i, _, v, _ in thin(sn, .30, .9)]
    def rise(p, lim, gap): o = []; [o.append(t) for t in ts if wind.gust(*p[:2], t - .1) < lim <= wind.gust(*p[:2], t) and (not o or t - o[-1] > gap)]; return o
    E += [(t, (0, 0, 200), pick('wind_gust'), .75 + .5 * max(wind.gust(0, 0, t + d) for d in (1, 2, 3))) for t in rise((0, 0), .50, 4)]
    f = S.U(S.FIRE['pos']); E += [(t + .15, (f[0], f[1], 110), pick('fire_flare'), .7 + .5 * R.random()) for t in rise(f, .55, 1.5)]
    for l in S.LANTERNS: h = tuple(map(float, S.U(l['hook']))); E += [(t + R.random() * .5, h, pick('lantern_creak'), .5 + .6 * wind.gust(*h[:2], t)) for t in np.arange(R.random() * 2, wind.LOOP, 2.1)]
    return sorted(((float(t) % wind.LOOP, tuple(float(v) for v in p), w, min(1.25, float(v))) for t, p, w, v in E), key=lambda e: e[0])
# things that happen by themselves: group, seconds between two (least, most), places in metres of the glTF world
def odd():
    import stage as S; I = S.inside; f = S.FIRE['pos']
    return dict(fire_pop=(.5, 3.2, [(f[0], 1.0, f[2])]), drip=(.7, 3.4, [I(-1.1, .1, 1.2), I(-.2, .1, 1.2), I(.8, .1, 1.2), I(1.7, .1, 1.2), (f[0] + 2.2, 0, f[2] + 1.6), (f[0] - 2.4, 0, f[2] + 1.0)]), snowslide=(22, 60, [I(0, 4.5, 0), (9, 6, -4), (-6, 5, -10), (13, 5, 5)]), crack=(28, 80, [(3, -14, -8), (-6, -16, 6), (8, -12, -14)]), crow=(55, 130, [(-3, 5.2, 1.5), (6, 4.6, .5), (1.5, 6.6, -3)]), wings=(45, 120, [(2, 4, 1), (-6, 4, -2)]))
LOOPS = dict(WindBase='wind_base_loop', Spindrift='wind_spindrift_loop', Crevasse='wind_crevasse_loop', FireCrackle='fire_loop', FireRoar='fire_roar_loop')
cc = lambda k: k.title().replace('_', '')      # as the graph tool spells a variable
STEPS = ('snow', 'deepsnow', 'wetstone', 'stone')
def arrays(asset, V):
    """adds array variables a blueprint tool call cannot make: name -> object | float | vector"""
    print(edpy.run(f"""
b = unreal.load_asset({asset!r}); L = unreal.BlueprintEditorLibrary; have = [str(x) for x in L.list_member_variable_names(b)] if hasattr(L, 'list_member_variable_names') else []
for n, t in {V!r}.items():
    e = dict(object=lambda: L.get_object_reference_type(unreal.SoundBase), float=lambda: L.get_basic_type_by_name('real'), vector=lambda: L.get_struct_type(unreal.Vector.static_struct()))[t]()
    if n not in have: out += n + ' ' + str(L.add_member_variable(b, n, L.get_array_type(e))) + '; '; L.set_blueprint_variable_instance_editable(b, n, True)
L.compile_blueprint(b); unreal.EditorAssetLibrary.save_loaded_asset(b)"""))
def steps(asset):
    print(edpy.run(f"""
b = unreal.load_asset({asset!r}); c = unreal.get_default_object(b.generated_class())
for k, g in {({k: files('step_' + k) for k in STEPS})!r}.items(): c.set_editor_property('Step_' + k, [unreal.load_asset('{F}/SW_' + n) for n in g]); out += k + str(len(g)) + ' '
unreal.EditorAssetLibrary.save_loaded_asset(b)"""))
def live(eg):
    """the graph text cannot tell an audio component's SetVolumeMultiplier from a synthesizer's, so it writes the plain variable and each of those is exchanged for the real call here"""
    from game import BT, r; N = ue.call(BT, 'get_node_infos', dict(nodes=ue.call(BT, 'find_nodes', dict(graph=eg, title='')))); PINS = dict(VolumeMultiplier='SetVolumeMultiplier', LowPassFilterFrequency='SetLowPassFilterFrequency'); n = 0; swap = {}; key = lambda p: (p['node']['refPath'], p['direction'], p['index_id'])
    todo = [x for x in N if 'K2Node_VariableSet' in x['node']['refPath'] and any(p['name'] in PINS for p in x['input_pins'])]; made = []
    for x in todo:
        k = [p['name'] for p in x['input_pins'] if p['name'] in PINS][0]; new = ue.call(BT, 'create_node', dict(graph=eg, type_id='Audio|Components|Audio|' + PINS[k], pos=dict(x=x['position']['x'], y=x['position']['y'] + 4), declaring_class=r('/Script/Engine.AudioComponent'))); i = ue.call(BT, 'get_node_infos', dict(nodes=[new]))[0]; made.append((x, i))
        for p in x['input_pins'] + x['output_pins']:
            q = [z for z in i['input_pins'] + i['output_pins'] if z['name'] == p['name'] or (p['name'] == k and z['name'] in (k, 'In' + k, 'New' + k))]
            if q and q[0]['pin_id']['direction'] == p['pin_id']['direction']: swap[key(p['pin_id'])] = q[0]['pin_id']
    J = {}
    for x, i in made:
        for p in x['input_pins'] + x['output_pins']:
            if key(p['pin_id']) not in swap: continue
            for c in p['connected_pins']: a, b = swap[key(p['pin_id'])], swap.get(key(c), c); o, d = (a, b) if a['direction'] == 'EGPD_Output' else (b, a); J[(key(o), key(d))] = (o, d)
    from mat import batch; batch([(BT + '.delete_node', dict(node=x['node'])) for x in todo]); LINKS = list(J.values()); print(len(todo), 'live values,', len(LINKS), 'wires'); return LINKS
def actor():
    import wind, stage as S, math; from game import bp, cdo, BT, V as VD, r; from import_mesh import AT, AC, OT; o = odd(); name = 'BP_ShrineSound'; p = f'{VD}/{name}'; b = r(f'{p}.{name}')
    if not ue.call(AT, 'exists', dict(path=p)): ue.call(BT, 'create', dict(folder_path=VD, asset_name=name, asset_type=r('/Script/Engine.Actor')))
    have = json.dumps(ue.call(AC, 'get_components', dict(actor=cdo(b), component_type=r('/Script/Engine.AudioComponent'))))
    [ue.call(AC, 'add_component', dict(owner=b, component_type=r('/Script/Engine.AudioComponent'), name=k)) for k in LOOPS if k + '_GEN' not in have]; ue.call(BT, 'compile_blueprint', dict(blueprint=b))
    arrays(p, dict(When='float', Where='vector', What='object', Strength='float', **{'S_' + k: 'object' for k in o}, **{'P_' + k: 'vector' for k in o}))
    G_ = lambda n: f'(Variables|Default|Get{n})'; at = lambda a, i: f'(Utilities|Array|Get(acopy) {G_(a)} {i})'; pitch = '(Math|Random|RandomFloatinRange 0.93 1.07)'
    vol = lambda c, e: f'\n  (Class|AudioComponent|SetVolumeMultiplier :self {G_(c)} :VolumeMultiplier {e})'; pit = lambda c, e: f'\n  (Audio|Components|Audio|SetPitchMultiplier :self {G_(c)} :NewPitchMultiplier {e})'
    al = S.U(S.ALCOVE['pos']); odds = ''.join(f"""
  (if (> t {G_('N' + cc(k))})
    (Audio|PlaySoundatLocation :Sound (Utilities|Array|RandomArrayItem {G_('S' + cc(k))}) :Location (Utilities|Array|RandomArrayItem {G_('P' + cc(k))}) :VolumeMultiplier (Math|Random|RandomFloatinRange 0.7 1.2) :PitchMultiplier {pitch})
    (Variables|Default|SetN{cc(k)} (+ t (Math|Random|RandomFloatinRange {float(lo)} {float(hi)}))))""" for k, (lo, hi, _) in o.items())
    bp(name, '/Script/Engine.Actor', dict(Next='int', Last='float', Late='bool', **{'N_' + k: 'float' for k in o}), f"""
(event EventBeginPlay{''.join(f'''
  (Variables|Default|SetN{cc(k)} (Math|Random|RandomFloatinRange {lo * .4:.1f} {float(hi):.1f}))''' for k, (lo, hi, _) in o.items())})
(event EventTick (DeltaSeconds)
  (bind pc (Game|GetPlayerController 0))
  (bind loc (Transformation|GetActorLocation :self (Game|GetPlayerPawn 0)))
  (Game|Audio|SetAudioListenerOverride :self pc :Location (+ loc (Math|Vector|MakeVector :X 0.0 :Y 0.0 :Z 70.0)) :Rotation (Camera|GetCameraRotation :self (Game|GetPlayerCameraManager 0))){wind.BP}
  (bind in (Math|Float|Clamp(Float) :Value (/ (- 420.0 (Math|Vector|VectorLength (- loc (Math|Vector|MakeVector :X {al[0]:.1f} :Y {al[1]:.1f} :Z 90.0)))) 160.0) :Min 0.0 :Max 1.0))
  (bind open (- 1.0 (* 0.5 in)))
  (bind gorge (Math|Float|Clamp(Float) :Value (/ (- 1800.0 (Math|Vector|VectorLength loc)) 1400.0) :Min 0.0 :Max 1.0)){vol('WindBase', '(* open (+ 0.42 (* 0.62 g)))')}{pit('WindBase', '(+ 0.94 (* 0.12 g))')}{vol('Spindrift', '(* open (+ 0.12 (* 1.15 (* g g))))')}{vol('Crevasse', '(* (* open gorge) (+ 0.38 (* 0.70 g)))')}{pit('Crevasse', '(+ 0.93 (* 0.14 g))')}{vol('FireCrackle', '(+ 0.85 (* 0.25 g))')}{vol('FireRoar', '(+ 0.35 (* 0.85 (* g g)))')}
  (Class|AudioComponent|SetLowPassFilterFrequency :self {G_('WindBase')} :LowPassFilterFrequency (- 18000.0 (* 16000.0 in)))
  (Class|AudioComponent|SetLowPassFilterFrequency :self {G_('Spindrift')} :LowPassFilterFrequency (- 18000.0 (* 16000.0 in)))
  (bind m (Math|Float|%(Float) t {wind.LOOP}))
  (if (< m {G_('Last')}) (Variables|Default|SetNext 0))
  (Variables|Default|SetLast m){odds}
  (for k (range 5)
    (bind i {G_('Next')})
    (if (and (< i (Utilities|Array|Length {G_('When')})) (<= {at('When', 'i')} m))
      (Variables|Default|SetNext (+ i 1))
      (if (< (- m {at('When', 'i')}) 0.3)
        (Audio|PlaySoundatLocation :Sound {at('What', 'i')} :Location {at('Where', 'i')} :VolumeMultiplier {at('Strength', 'i')} :PitchMultiplier {pitch})))))
""")
    from mat import batch; eg = r(f'{p}.{name}:EventGraph'); batch([(BT + '.connect_pins', w) for w in [dict(output_pin=o_, input_pin=i_) for o_, i_ in live(eg)]]); ue.call(BT, 'compile_blueprint', dict(blueprint=b))
    q = json.loads(json.dumps(E_ := schedule())); f = S.FIRE['pos']; print(len(q), 'events in', wind.LOOP, 's', {g: sum(e[2].startswith(g) for e in q) for g in ('chain_creak', 'chain_clink', 'ribbon_f', 'ribbon_s', 'wind', 'fire', 'lantern')})
    data = dict(When=[e[0] for e in q], Where=[e[1] for e in q], What=[e[2] for e in q], Strength=[e[3] for e in q]); pl = {k: [[p_[0] * 100, p_[2] * 100, p_[1] * 100] for p_ in map(lambda v: [float(x) for x in v], ps)] for k, (_, _, ps) in o.items()}
    print(edpy.run(f"""
import json
D = json.loads({json.dumps(json.dumps(data))}); P = json.loads({json.dumps(json.dumps(pl))}); W = lambda n: unreal.load_asset('{F}/SW_' + n); v3 = lambda p: unreal.Vector(*p)
b = unreal.load_asset('{p}'); c = unreal.get_default_object(b.generated_class())
c.set_editor_property('When', D['When']); c.set_editor_property('Strength', D['Strength']); c.set_editor_property('Where', [v3(p) for p in D['Where']]); c.set_editor_property('What', [W(n) for n in D['What']])
for k, g in {({k: files(k) for k in o})!r}.items(): c.set_editor_property('S_' + k, [W(n) for n in g]); c.set_editor_property('P_' + k, [v3(p) for p in P[k]])
out = str(len(c.get_editor_property('What')))
unreal.EditorAssetLibrary.save_loaded_asset(b)"""))
    C = {c['refPath'].rsplit('.', 1)[-1].rsplit(':', 1)[-1].replace('_GEN_VARIABLE', ''): c for c in ue.call(AC, 'get_components', dict(actor=cdo(b), component_type=r('/Script/Engine.AudioComponent')))}
    for k, w in LOOPS.items(): ue.call(OT, 'set_properties', dict(instance=C[k], values=json.dumps(dict(Sound=r(f'{F}/SW_{w}.SW_{w}'), bAutoActivate=True, bAllowSpatialization='Fire' in k, bEnableLowPassFilter='Fire' not in k, RelativeLocation=dict(X=f[0] * 100, Y=f[2] * 100, Z=100.0) if 'Fire' in k else dict(X=0, Y=0, Z=0)))))
    ue.call(BT, 'compile_blueprint', dict(blueprint=b)); ue.call(AT, 'save_assets', dict(asset_paths=[p]))
def place():
    import scene; from import_mesh import X; from dress import wipe; wipe('Sound'); print(scene.cls('/Game/Vista/BP_ShrineSound.BP_ShrineSound_C', 'Sound', X(), 'Sound'))
if __name__ == '__main__':
    for k in sys.argv[1:]: globals()[k]()
