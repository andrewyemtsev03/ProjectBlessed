"""Blueprints that live: BP_FireLight (flicker), BP_Lantern (swings on its hook, light and shadows with it), BP_Traveller (torch in the raised hand, cloak, footprints), BP_Crow. life.py shell lights lantern traveller crows place"""
import json, math, sys; import ue, wind, stage as S, look
from import_mesh import X, g, OT, SC, AC, AT
from game import bp, r, cdo, setp, BT, V
from dress import PR, MD, M, xf, wipe
SHELL = {'BP_Lantern': ('/Script/Engine.StaticMeshActor', [('Glass', 'StaticMeshComponent'), ('Flame', 'StaticMeshComponent'), ('Lamp', 'PointLightComponent')]),
         'BP_Traveller': (None, [('Pose', 'PoseableMeshComponent'), ('Cloak', 'StaticMeshComponent'), ('Hood', 'StaticMeshComponent'), ('SleeveUpper', 'StaticMeshComponent'), ('SleeveLower', 'StaticMeshComponent'), ('Torch', 'StaticMeshComponent'), ('TorchFire', '/Script/Niagara.NiagaraComponent'), ('TorchLight', 'PointLightComponent')]),
         'BP_Crow': ('/Script/Engine.StaticMeshActor', [])}
def comps(b): return {c['refPath'].rsplit(':', 1)[-1].rsplit('.', 1)[-1].replace('_GEN_VARIABLE', ''): c for c in ue.call(AC, 'get_components', dict(actor=cdo(b), component_type=r('/Script/Engine.ActorComponent')))}
def shell():
    for n, (parent, C) in SHELL.items():
        p = f'{V}/{n}'; b = r(f'{p}.{n}')
        if not ue.call(AT, 'exists', dict(path=p)): ue.call(BT, 'create', dict(folder_path=V, asset_name=n, asset_type=r(parent)))
        have = comps(b)
        for k, t in C:
            if k not in have: ue.call(AC, 'add_component', dict(owner=b, component_type=r(t if t.startswith('/') else '/Script/Engine.' + t), name=k))
        ue.call(BT, 'compile_blueprint', dict(blueprint=b)); ue.call(AT, 'save_assets', dict(asset_paths=[p])); print(n, list(comps(b)))
SIN = lambda e: f'(Math|Trig|Sin(Radians) {e})'
VEC = lambda x, y, z: f'(Math|Vector|MakeVector :X {x} :Y {y} :Z {z})'
NC = dict(bUseDefaultCollision=False, BodyInstance=dict(CollisionProfileName='NoCollision', CollisionEnabled='NoCollision'))
FLICK = f"""
  (bind a {SIN('(+ (* t 6.7) s)')})
  (bind b {SIN('(+ (* t 11.3) (+ (* a 1.4) s))')})
  (bind c {SIN('(+ (* t 23.9) (* b 1.9))')})
  (bind slow {SIN('(+ (* t 1.7) (+ (* a 0.6) s))')})
  (bind f (- (+ 1.0 (* (Variables|Default|GetFlicker) (+ (+ (* a 0.09) (* b 0.12)) (+ (* c 0.08) (* slow 0.12))))) (* (* g g) (* 0.32 (Variables|Default|GetFlicker)))))"""
def done(b, n): ue.call(BT, 'compile_blueprint', dict(blueprint=b)); ue.call(AT, 'save_assets', dict(asset_paths=[f'{V}/{n}']))
def lights():
    """a flame's light: leaps, gutters when a gust hits, leans downwind, so every shadow it throws moves. Main = the brazier, which also drives the glow of coals and wax"""
    k = lambda e: f'(* k {e})'
    bp('BP_FireLight', '/Script/Engine.PointLight', dict(Candelas='float', Flicker='float', Home='Vector', Seed='float', Main='bool'), f"""
(event EventTick (DeltaSeconds)
  (bind loc (Variables|Default|GetHome))
  (bind s (Variables|Default|GetSeed)){wind.BP}{FLICK}
  (Rendering|Components|Light|SetIntensity :self (Variables|Light|GetLightComponent) :NewIntensity (* (Variables|Default|GetCandelas) f))
  (bind k (select (Variables|Default|GetMain) 1.0 0.12))
  (Transformation|SetActorLocation :self self :NewLocation (+ loc {VEC(k(f'(+ (* b 5.0) (* g {34 * wind.DIR[0]:.2f}))'), k(f'(+ (* c 4.0) (* g {34 * wind.DIR[1]:.2f}))'), k('(- (+ (* a 7.0) (* slow 6.0)) (* g 14.0))'))}))
  (if (Variables|Default|GetMain)
    (Rendering|Material|SetScalarParameterValue :Collection "/Game/Materials/MPC_Shrine.MPC_Shrine" :ParameterName "FireFlicker" :ParameterValue f)))
""")
def lantern():
    b = bp('BP_Lantern', '/Script/Engine.StaticMeshActor', dict(Candelas='float', Flicker='float', Home='Vector', Seed='float', Yaw='float'), f"""
(event EventTick (DeltaSeconds)
  (bind loc (Variables|Default|GetHome))
  (bind s (Variables|Default|GetSeed)){wind.BP}
  (bind lean (+ (+ 2.0 (* g 19.0)) (* (+ 4.0 (* g 17.0)) {SIN('(+ (* t 3.15) s)')})))
  (bind cross (* (+ 4.0 (* g 15.0)) {SIN('(+ (* t 2.72) (* s 2.0))')}))
  (bind rv {VEC(f'(+ (* lean {wind.DIR[1]}) (* cross {wind.DIR[0]}))', f'(- (* cross {wind.DIR[1]}) (* lean {wind.DIR[0]}))', '0.0')})
  (bind q (Math|Vector|RotatorfromAxisandAngle :Axis (Math|Vector|Normalize rv) :Angle (Math|Vector|VectorLength rv)))
  (bind twist (+ (Variables|Default|GetYaw) (* (+ 6.0 (* g 20.0)) {SIN('(+ (* t 0.83) s)')})))
  (Transformation|SetActorRotation :self self :NewRotation (Math|Rotator|CombineRotators :A (Math|Rotator|MakeRotator :Roll 0.0 :Pitch 0.0 :Yaw twist) :B q)){FLICK}
  (Rendering|Components|Light|SetIntensity :self (Variables|Default|GetLamp) :NewIntensity (* (Variables|Default|GetCandelas) f)))
""")
    C = comps(b); setp(C['StaticMeshComponent0'], StaticMesh=r(PR + 'SM_Lantern.SM_Lantern'), Mobility='Movable', **NC)
    setp(C['Glass'], StaticMesh=r(MD + 'SM_LanternGlass.SM_LanternGlass'), CastShadow=False, **NC); setp(C['Flame'], StaticMesh=r(MD + 'SM_Flames_Lantern.SM_Flames_Lantern'), CastShadow=False, **NC)
    setp(C['Lamp'], RelativeLocation=dict(X=0, Y=0, Z=-31.0), Mobility='Movable', CastShadows=True, bCastVolumetricShadow=True, **look.LAMP); done(b, 'BP_Lantern')
def mix(*t):          # sum of vector * factor, written out as three numbers
    def one(k):
        e = [f'(* (.{k} {v}) {f})' for v, f in t]; o = e[-1]
        for q in reversed(e[:-1]): o = f'(+ {q} {o})'
        return o
    return VEC(*map(one, 'xyz'))
def turn(bone, child, want, n):   # swing a bone so that it points along `want`, whatever its own axes are
    G = lambda w, k: f'(Components|PoseableMesh|GetBone{k}byName :self (Variables|Default|GetPose) :BoneName "{w}" :BoneSpace "WorldSpace")'
    return f"""
  (bind p{n} {G(bone, 'Location')})
  (bind e{n} {G(child, 'Location')})
  (bind d{n} (Math|Vector|Normalize (- e{n} p{n})))
  (bind r{n} {G(bone, 'Rotation')})
  (Components|PoseableMesh|SetBoneRotationbyName :self (Variables|Default|GetPose) :BoneName "{bone}" :InRotation (Math|Rotator|CombineRotators :A r{n} :B (Math|Vector|RotatorfromAxisandAngle :Axis (Math|Vector|Normalize (Math|Vector|CrossProduct d{n} {want})) :Angle (Math|Trig|Acos(Degrees) (Math|Vector|DotProduct d{n} {want})))) :BoneSpace "WorldSpace")"""
def feet(comp='(Variables|Default|GetPose)', names=('foot_l', 'foot_r'), low=15.0, high=19.0):
    """a foot lands when its ankle comes back down to the ground: ask the ground what it is (tag of the walk piece), sound the step, press a print into snow"""
    o = ''
    for i, n in enumerate(names):
        snd = lambda k: f'(Audio|PlaySoundatLocation :Sound (Utilities|Array|RandomArrayItem (Variables|Default|GetStep{k.title()})) :Location ft{i} :VolumeMultiplier (+ 0.55 (* sp 0.0014)) :PitchMultiplier (Math|Random|RandomFloatinRange 0.94 1.06))'
        mat = ('/Game/Materials/MI_FX_Footprint_L.MI_FX_Footprint_L', '/Game/Materials/M_FX_Footprint.M_FX_Footprint')[i]
        dec = f'(Rendering|Decal|SpawnDecalatLocation :DecalMaterial "{mat}" :DecalSize {VEC("14.0", "8.5", "17.0")} :Location (+ hp{i} {mix(("fw", 6.0))}) :Rotation (Math|Rotator|MakeRotator :Roll 0.0 :Pitch -90.0 :Yaw (Math|Trig|Atan2(Degrees) (.y fw) (.x fw))) :LifeSpan 90.0)'
        o += f"""
  (bind ft{i} (Transformation|GetSocketLocation :self {comp} :InSocketName "{n}"))
  (bind (hr{i} ok{i}) (Collision|LineTraceByChannel :Start (+ ft{i} {VEC('0.0', '0.0', '25.0')}) :End (- ft{i} {VEC('0.0', '0.0', '90.0')}) :TraceChannel "Visibility" :bTraceComplex true :bIgnoreSelf true))
  (bind (bh{i} ip{i} ti{i} di{i} hp{i} ipt{i} nn{i} inn{i} pm{i} ha{i}) (Collision|BreakHitResult hr{i}))
  (bind up{i} (- (.z ft{i}) (.z hp{i})))
  (if (and ok{i} (> up{i} {high})) (Variables|Default|SetAir{i} true))
  (if (and (and ok{i} (Variables|Default|GetAir{i})) (and (< up{i} {low}) (> sp 25.0)))
    (Variables|Default|SetAir{i} false)
    (if (Actor|ActorHasTag :self ha{i} :Tag "snow")
      {snd('snow')}
      {dec}
      (elif (Actor|ActorHasTag :self ha{i} :Tag "deepsnow")
        {snd('deepsnow')}
        {dec}
        (elif (Actor|ActorHasTag :self ha{i} :Tag "wetstone")
          {snd('wetstone')}
          (else {snd('stone')})))))"""
    return o
def traveller():
    K = lambda k, v: f'(select (Game|Player|IsInputKeyDown :self pc :Key "{k}") {v} 0.0)'
    att = lambda c, bone: f'\n  (Transformation|AttachComponentToComponent :self (Variables|Default|Get{c}) :Parent (Variables|Default|GetPose) :SocketName "{bone}" :LocationRule "KeepWorld" :RotationRule "KeepWorld" :ScaleRule "KeepWorld" :bWeldSimulatedBodies false)'
    cpd = lambda i, v: f'\n  (Rendering|Material|SetCustomPrimitiveDataFloat :self (Variables|Default|GetCloak) :DataIndex {i} :Value {v})'
    import sound; sound.arrays(V + '/BP_Traveller', {'Step_' + k: 'object' for k in sound.STEPS})
    b = bp('BP_Traveller', '/Script/Engine.Character', dict(Walk='Vector', Candelas='float', Flicker='float', Seed='float', Pace='float', Air0='bool', Air1='bool'), f"""
(event EventBeginPlay
  (Components|PoseableMesh|CopyPosefromSkeletalComponent :self (Variables|Default|GetPose) :InComponentToCopy (Variables|Character|GetMesh)){att('Hood', 'head')})
(event EventTick (DeltaSeconds)
  (bind pc (Game|GetPlayerController 0))
  (bind x (- {K('D', 1.0)} {K('A', 1.0)}))
  (bind y (- {K('S', 1.0)} {K('W', 1.0)}))
  (bind k (select (Game|Player|IsInputKeyDown :self pc :Key "LeftShift") 1.0 0.45))
  (Pawn|Input|AddMovementInput :WorldDirection (Math|Vector|MakeVector :X x :Y y :Z 0.0) :ScaleValue k)
  (Pawn|Input|AddMovementInput :WorldDirection (Variables|Default|GetWalk) :ScaleValue 1.0)
  (bind loc (Transformation|GetActorLocation :self self))
  (bind s (Variables|Default|GetSeed)){wind.BP}{FLICK}
  (bind vel (Transformation|GetVelocity :self self))
  (bind fw (Transformation|GetActorForwardVector :self self))
  (bind rt (Transformation|GetActorRightVector :self self))
  (bind up {VEC('0.0', '0.0', '1.0')})
  (Components|PoseableMesh|CopyPosefromSkeletalComponent :self (Variables|Default|GetPose) :InComponentToCopy (Variables|Character|GetMesh))
  (bind w1 (Math|Vector|Normalize {mix(('fw', .66), ('rt', .52), ('up', -.18))}))
  (bind w2 (Math|Vector|Normalize {mix(('fw', .34), ('rt', .16), ('up', .92))})){turn('upperarm_r', 'lowerarm_r', 'w1', 1)}{turn('lowerarm_r', 'hand_r', 'w2', 2)}
  (bind w3 (Math|Vector|Normalize {mix(('fw', .10), ('rt', .16), ('up', -1.0))}))
  (bind w4 (Math|Vector|Normalize {mix(('fw', .55), ('rt', .72), ('up', .22))})){turn('upperarm_l', 'lowerarm_l', 'w3', 3)}{turn('lowerarm_l', 'hand_l', 'w4', 4)}
  (bind sh (Components|PoseableMesh|GetBoneLocationbyName :self (Variables|Default|GetPose) :BoneName "upperarm_r" :BoneSpace "WorldSpace"))
  (bind el (Components|PoseableMesh|GetBoneLocationbyName :self (Variables|Default|GetPose) :BoneName "lowerarm_r" :BoneSpace "WorldSpace"))
  (Transformation|SetWorldLocationAndRotation :self (Variables|Default|GetSleeveUpper) :NewLocation (+ sh {mix(('w1', -3.0))}) :NewRotation (Math|Rotator|MakeRotfromZ w1) :bSweep false :bTeleport false)
  (Transformation|SetWorldLocationAndRotation :self (Variables|Default|GetSleeveLower) :NewLocation (+ el {mix(('w2', -2.0))}) :NewRotation (Math|Rotator|MakeRotfromZ w2) :bSweep false :bTeleport false)
  (bind h (Components|PoseableMesh|GetBoneLocationbyName :self (Variables|Default|GetPose) :BoneName "hand_r" :BoneSpace "WorldSpace"))
  (Transformation|SetWorldLocationAndRotation :self (Variables|Default|GetTorch) :NewLocation (+ h {mix(('w2', 8.0), ('fw', 2.0))}) :NewRotation (Math|Vector|RotatorfromAxisandAngle :Axis rt :Angle (+ 15.0 (* a 1.5))) :bSweep false :bTeleport false)
  (Transformation|SetRelativeLocation :self (Variables|Default|GetTorchLight) :NewLocation {VEC('(* b 2.2)', '(* c 2.0)', '(+ 66.0 (* a 3.0))')} :bSweep false :bTeleport false)
  (Rendering|Components|Light|SetIntensity :self (Variables|Default|GetTorchLight) :NewIntensity (* (Variables|Default|GetCandelas) f))
  (bind sp (Math|Vector|VectorLength vel))
  (Variables|Default|SetPace (+ (* (Variables|Default|GetPace) 0.93) (* sp 0.000163))){cpd(0, '(Variables|Default|GetPace)')}{cpd(1, '(.x fw)')}{cpd(2, '(.y fw)')}
{feet()})
""")
    C = comps(b); MQ = '/Game/Characters/Mannequins'; NB = dict(BodyInstance=NC['BodyInstance'])
    setp(C['CharacterMesh0'], bVisible=False, VisibilityBasedAnimTickOption='AlwaysTickPoseAndRefreshBones', CastShadow=False)
    setp(C['Pose'], SkinnedAsset=r(MQ + '/Meshes/SKM_Manny_Simple.SKM_Manny_Simple'), RelativeLocation=dict(X=0, Y=0, Z=-90), RelativeRotation=dict(Pitch=0, Yaw=-90, Roll=0), OverrideMaterials=[r(M + 'M_Traveller.M_Traveller')] * 2, **NB)
    setp(C['Cloak'], StaticMesh=r(MD + 'SM_Cloak.SM_Cloak'), RelativeLocation=dict(X=-1, Y=0, Z=-91), RelativeRotation=dict(Pitch=0, Yaw=-90, Roll=0), **NC); setp(C['Hood'], StaticMesh=r(MD + 'SM_Hood.SM_Hood'), RelativeLocation=dict(X=2, Y=0, Z=78), RelativeRotation=dict(Pitch=0, Yaw=-90, Roll=0), **NC)
    for k in ('SleeveUpper', 'SleeveLower'): setp(C[k], StaticMesh=r(f'{MD}SM_{k}.SM_{k}'), RelativeLocation=dict(X=0, Y=20, Z=40), **NC)
    for k in ('TorchLight', 'TorchFire'): ue.call(AC, 'set_parent_component', dict(component=C[k], parent=C['Torch']))
    C = comps(b); setp(C['Torch'], StaticMesh=r(PR + 'SM_Torch.SM_Torch'), RelativeLocation=dict(X=40, Y=25, Z=40), CastShadow=False, **NC); setp(C['TorchLight'], RelativeLocation=dict(X=0, Y=0, Z=66), Mobility='Movable', CastShadows=True, bCastVolumetricShadow=True, **look.TORCH)
    if ue.call(AT, 'exists', dict(path='/Game/FX/NS_Torch')): setp(C['TorchFire'], Asset=r('/Game/FX/NS_Torch.NS_Torch'), RelativeLocation=dict(X=0, Y=-.7, Z=40))
    setp(cdo(b), Candelas=look.TORCH['Intensity'], Flicker=1.0, Seed=2.0); done(b, 'BP_Traveller'); sound.steps(V + '/BP_Traveller')
def crows():
    b = bp('BP_Crow', '/Script/Engine.StaticMeshActor', dict(Home='Vector', Radius='float', Rate='float', Seed='float'), f"""
(event EventTick (DeltaSeconds)
  (bind loc (Variables|Default|GetHome))
  (bind s (Variables|Default|GetSeed)){wind.BP}
  (bind w (+ (* t (Variables|Default|GetRate)) s))
  (bind R (* (Variables|Default|GetRadius) (+ 1.0 (* 0.22 {SIN('(+ (* t 0.23) s)')}))))
  (bind cx (Math|Trig|Cos(Radians) w))
  (bind sx {SIN('w')})
  (bind sg (select (> (Variables|Default|GetRate) 0.0) 1.0 -1.0))
  (bind dip {SIN('(* w 1.7)')})
  (Transformation|SetActorLocationAndRotation :self self :NewLocation (+ loc {VEC('(+ (* R cx) (* g 60.0))', '(* (* R 0.62) sx)', '(- (* 130.0 dip) (* g 50.0))')}) :NewRotation (Math|Rotator|CombineRotators :A (Math|Rotator|MakeRotator :Roll (* 9.0 dip) :Pitch (* sg -24.0) :Yaw 0.0) :B (Math|Rotator|MakeRotator :Roll 0.0 :Pitch 0.0 :Yaw (- (Math|Trig|Atan2(Degrees) (* sg (* 0.62 cx)) (* sg (- 0.0 sx))) 90.0))) :bSweep false :bTeleport false))
""")
    setp(comps(b)['StaticMeshComponent0'], StaticMesh=r(PR + 'SM_CrowFlying.SM_CrowFlying'), Mobility='Movable', **NC); done(b, 'BP_Crow')
def place():
    """every lamp, candle light and crow into the level"""
    import scene; from dress import add; wipe('Lamps'); wipe('Crows'); G = lambda p: tuple(float(v) for v in S.U(p)); H = lambda p: dict(X=p[0], Y=p[1], Z=p[2])
    def light(label, p, v, cand, flick, seed, main=False, shadow=True, folder='Lamps'):
        a = scene.cls(V + '/BP_FireLight.BP_FireLight_C', label, X(p), folder); setp(a, Candelas=float(cand), Flicker=flick, Home=H(p), Seed=float(seed), Main=main); setp(scene.comp(a, 'PointLightComponent'), **dict(v, Mobility='Movable', CastShadows=shadow, bCastVolumetricShadow=shadow, Intensity=float(cand)))
    f = G(S.FIRE['pos']); light('Fire_Light', (f[0], f[1], 138), look.FIRE, look.FIRE['Intensity'], 1.0, 0, True, folder='Fire'); light('Fire_Bowl', (f[0], f[1], 60), look.BOWL, look.BOWL['Intensity'], 1.0, .7, folder='Fire')
    for a in ue.call(SC, 'find_actors', dict(name='Alcove_Fill', tag='', collision_channels=[])): ue.call(SC, 'remove_from_scene', dict(actor=a))
    for i, l in enumerate(S.LANTERNS):
        h = G(l['hook']); a = scene.cls(V + '/BP_Lantern.BP_Lantern_C', f'Lantern_{i + 1}', X(h, -math.degrees(l['arm']), S.LS), 'Lamps'); setp(a, Candelas=look.LAMP['Intensity'], Flicker=.6, Home=H(h), Seed=1.3 + 2.1 * i, Yaw=-math.degrees(l['arm']))
    for i, c in enumerate(S.CANDLES): p = G(c['pos']); k = c['kind']; light(f'Candle_{i:02d}', (p[0], p[1], p[2] + dict(a=27, b=31, c=22)[k] * c['s']), look.CANDLE, look.CANDLE['Intensity'] * dict(a=1.5, b=1.0, c=.62)[k], .8, 3.7 * i)
    for i, (h, rad, rate, sd) in enumerate((((-3.0, 5.2, 1.5), 900, .52, 0), ((1.5, 6.6, -3.0), 1250, -.41, 2), ((6.0, 4.6, .5), 760, .58, 4))): p = G(h); a = scene.cls(V + '/BP_Crow.BP_Crow_C', f'Crow_{i}', X(p), 'Crows'); setp(a, Home=H(p), Radius=float(rad), Rate=rate, Seed=float(sd))
    add([(PR + 'SM_CrowPerched', f'CrowSitting_{i}', xf(o), 'Crows', {}) for i, o in enumerate(S.CROWS)]); look.refs(True)
if __name__ == '__main__':
    for k in sys.argv[1:]: globals()[k]()
