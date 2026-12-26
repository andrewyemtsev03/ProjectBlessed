"""Builds Niagara systems whose particles are pure functions of time and their own random numbers (no simulation to go wrong, loops for ever)."""
import json, ue; from import_mesh import AT, OT; from mat import batch
N = 'NiagaraToolsets.NiagaraToolset_System'; TY = dict(f='/Script/Niagara.NiagaraFloat', v2='/Script/CoreUObject.Vector2f', v3='/Script/CoreUObject.Vector3f', p='/Script/Niagara.NiagaraPosition', c='/Script/CoreUObject.LinearColor', b='/Script/Niagara.NiagaraBool', i='/Script/Niagara.NiagaraInt32')
ZERO = dict(f=dict(value=0), v2=dict(x=0, y=0), v3=dict(x=0, y=0, z=0), p=dict(x=0, y=0, z=0), c=dict(r=0, g=0, b=0, a=0), b=dict(value=0), i=dict(value=0))
val = lambda t, v: dict(struct=dict(refPath=TY[t]), value=v if isinstance(v, dict) else dict(value=v))
hl = lambda e: dict(struct=dict(refPath='/Script/NiagaraEditor.NiagaraExt_StackInputData_HlslExpression'), value=dict(hlslExpression=' '.join(e.split())))
def ref(s, e='', sc='', m='', i=-1, st=()): return dict(system=s, emitterName=e, scriptName=sc, moduleName=m, rendererIndex=i, inputNameStack=list(st))
def call(t, **k): return ue.call(N, t, k, 200)
def mods(s, e, sc): return [m['moduleName'] for m in call('GetScriptStackInputValues', scriptRef=ref(s, e, sc))]
def enum(e, name): return dict(struct=dict(refPath='/Script/NiagaraEditor.NiagaraExt_StackInputData_Enum'), value=dict(enum=dict(refPath=e), enumName=name, displayName=''))
def system(name, folder='/Game/FX'):
    p = f'{folder}/{name}'; s = dict(refPath=f'{p}.{name}')
    if ue.call(AT, 'exists', dict(path=p)): [call('RemoveEmitter', emitterToRemove=ref(s, x['emitterName'])) for x in call('GetSystemSummary', system=s)['emitters']]
    else: call('CreateNiagaraSystem', assetName=name, assetPath=folder, templateSystem=dict(refPath='/Niagara/DefaultAssets/DefaultSystem.DefaultSystem')); [call('RemoveEmitter', emitterToRemove=ref(s, x['emitterName'])) for x in call('GetSystemSummary', system=s)['emitters']]
    return s
def setpar(s, e, sc, items):
    """items: (name, type, hlsl)"""
    have = mods(s, e, sc); call('AddSetParametersModule', moduleLocationRef=ref(s, e, sc), parameters=[dict(variable=dict(name='Particles.' + n, type=dict(classStructOrEnum=dict(refPath=TY[t]))), defaultValue=val(t, ZERO[t])) for n, t, _ in items])
    m = [x for x in mods(s, e, sc) if x not in have][0]
    batch([(N + '.SetStackInputData', dict(stackInputRef=ref(s, e, sc, m, st=['Particles.' + n]), inputData=hl(x))) for n, t, x in items])
# rand() in an expression leaves the particle undrawn, so every particle hashes its own number
RND = [('R1', 'v3', 'float3(frac(Particles.UniqueID * 0.6180340 + 0.31), frac(Particles.UniqueID * 0.7548777 + 0.17), frac(Particles.UniqueID * 0.5698403 + 0.73))'), ('R2', 'v3', 'float3(frac(sin(Particles.UniqueID * 1.313 + 0.5) * 437.5), frac(sin(Particles.UniqueID * 2.777 + 1.1) * 753.1), frac(sin(Particles.UniqueID * 3.491 + 2.3) * 291.7))')]
def emitter(s, e, count, material, spawn, update, bounds, align=True, facing='FaceCamera', gpu=True, sort=False):
    call('AddEmitter', system=s, templateEmitter=dict(refPath='/Niagara/DefaultAssets/Templates/Emitters/Fountain.Fountain'), emitterName=e)
    call('RemoveModule', moduleToRemove=ref(s, e, 'EmitterUpdateScript', 'SpawnRate'))        # the template's particle modules must stay: without them nothing is drawn; ours run after them and win
    call('SetStackInputData', stackInputRef=ref(s, e, 'EmitterUpdateScript', 'EmitterState', st=['Loop Duration']), inputData=val('f', 1e6))
    call('AddModule', moduleLocationRef=ref(s, e, 'EmitterUpdateScript'), moduleAsset=dict(refPath='/Niagara/Modules/Emitter/SpawnBurst_Instantaneous.SpawnBurst_Instantaneous')); b = [m for m in mods(s, e, 'EmitterUpdateScript') if 'Burst' in m][0]
    call('SetStackInputData', stackInputRef=ref(s, e, 'EmitterUpdateScript', b, st=['Spawn Count']), inputData=val('i', count)); call('SetStackInputData', stackInputRef=ref(s, e, 'ParticleUpdateScript', 'ParticleState', st=['Kill Particles When Lifetime Has Elapsed']), inputData=val('b', False))
    setpar(s, e, 'ParticleSpawnScript', RND + spawn)
    call('SetStackInputData', stackInputRef=ref(s, e, 'ParticleSpawnScript', 'InitializeParticle', st=['Sprite Rotation Angle Max']), inputData=val('f', 0.0))      # the template spins its sprites
    for stage in update: setpar(s, e, 'ParticleUpdateScript', stage)          # each stage may read what the one before it wrote
    lo, hi = bounds; call('SetEmitterData', emitter=ref(s, e), emitterData=dict(propertyValues=json.dumps(dict(SimTarget='GPUComputeSim' if gpu else 'CPUSim', CalculateBoundsMode='Fixed', FixedBounds=dict(min=dict(zip('xyz', lo)), max=dict(zip('xyz', hi)), isValid=True)))))
    call('SetRendererData', renderer=ref(s, e, i=0), rendererData=dict(propertyValues=json.dumps(dict(Material=dict(refPath=material), Alignment='VelocityAligned' if align == 'vel' else 'CustomAlignment' if align else 'Unaligned', FacingMode=facing, bCastShadows=False, SortMode='ViewDepth' if sort else 'None'))))
def done(s):
    c = call('GetSystemCompileState', system=s); bad = [(x['emitterName'], x['scriptName'], x['errorSummary'][:300], [str(v)[:300] for v in x['compileEvents'][:3]]) for x in c['scripts'] if x['errorSummary'] or 'Error' in x['lastCompileStatus']]
    ue.call(AT, 'save_assets', dict(asset_paths=[s['refPath'].split('.')[0]])); print(s['refPath'].split('.')[-1], 'errors' if bad else 'ok', c['aggregateStatus'], bad)
