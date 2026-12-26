"""Blueprints: game camera, walking figure, game mode, shot cameras. game.py camera traveller mode place"""
import json, math, sys; import ue, layout as L
from import_mesh import X, g, AT, OT, SC, AC
BT = 'editor_toolset.toolsets.blueprint.BlueprintTools'; V = '/Game/Vista'
def r(p): return {'refPath': p}
def bp(name, parent, variables, code):
    p = f'{V}/{name}'; b = r(f'{p}.{name}')
    if not ue.call(AT, 'exists', dict(path=p)): ue.call(BT, 'create', dict(folder_path=V, asset_name=name, asset_type=r(parent)))
    have = json.dumps(ue.call(BT, 'list_variables', dict(blueprint=b)))
    for n, t in variables.items():
        if f'"{n}"' not in have: ue.call(BT, 'add_variable', dict(blueprint=b, name=n, type_name=t)); ue.call(BT, 'set_variable_instance_editable', dict(blueprint=b, variable_name=n, instance_editable=True))
    ue.call(BT, 'compile_blueprint', dict(blueprint=b)); eg = r(f'{p}.{name}:EventGraph')
    if code and (code.count('(') != code.count(')')): raise SystemExit(f"{name}: {code.count('(')} opening and {code.count(')')} closing brackets")
    from mat import batch; batch([(BT + '.delete_node', dict(node=n if 'refPath' in n else n['node'])) for n in ue.call(BT, 'find_nodes', dict(graph=eg, title=''))])
    if code: print(name, ue.call(BT, 'write_graph_dsl', dict(graph=eg, code=code)))
    print(name, 'compiled', ue.call(BT, 'compile_blueprint', dict(blueprint=b))); ue.call(AT, 'save_assets', dict(asset_paths=[p])); return b
def cdo(b): return ue.call(BT, 'get_default_object', dict(blueprint=b))
def setp(o, **k): print('  set', list(k), ue.call(OT, 'set_properties', dict(instance=o, values=json.dumps(k))))
CAM = '''
(event EventBeginPlay
  (bind pc (Game|GetPlayerController 0))
  (Game|Player|SetViewTargetwithBlend :self pc :NewViewTarget self))
(event EventTick (DeltaSeconds)
  (bind pc (Game|GetPlayerController 0))
  (bind pawn (Game|GetPlayerPawn 0))
  (Utilities|FlowControl|Sequence
    (:then_0
      (Utilities|IsValid pawn
        (:"Is Valid"
          (bind want (+ (Transformation|GetActorLocation :self pawn) (Variables|Default|GetOffset)))
          (Transformation|SetActorLocation :self self :NewLocation (Math|Interpolation|VInterpTo :Current (Transformation|GetActorLocation :self self) :Target want :DeltaTime DeltaSeconds :InterpSpeed 4.0)))))
    (:then_1
      (bind snow (Actor|GetAllActorswithTag :Tag "CameraSnow"))
      (Utilities|FlowControl|Sequence
        (:then_0
          (for w snow
            (Transformation|SetActorLocation :self w :NewLocation (Camera|GetCameraLocation :self (Game|GetPlayerCameraManager 0)))))
        (:then_1
      (Variables|Default|SetView KEYS)
      (Utilities|FlowControl|Sequence
        (:then_0
          (bind cmd (Variables|Default|GetCommand))
          (if (> (Utilities|String|Len cmd) 0)
            (Development|ExecuteConsoleCommand :Command cmd)
            (Variables|Default|SetCommand "")))
        (:then_1
          (if (> (Utilities|String|Len (Variables|Default|GetView)) 0)
            (bind cams (Actor|GetAllActorswithTag :Tag (Utilities|String|StringToName (Variables|Default|GetView))))
            (Variables|Default|SetView "")
            (for c cams
              (Game|Player|SetViewTargetwithBlend :self pc :NewViewTarget c))))))))))
'''
SHOTS = {'One': 'Game', 'Two': 'Blueprint', 'Three': 'Crevasse', 'Four': 'Wet', 'Five': 'Alcove', 'Six': 'Mood', 'Seven': 'Fire'}
def camera():
    keys = '(Variables|Default|GetView)'
    for k, v in SHOTS.items(): keys = f'(select (Game|Player|WasInputKeyJustPressed :self pc :Key "{k}") "{v}" {keys})'
    return bp('BP_GameCamera', '/Script/Engine.CameraActor', dict(Offset='Vector', Command='string', View='string'), CAM.replace('KEYS', keys))
WALK = '''
(event EventTick (DeltaSeconds)
  (bind pc (Game|GetPlayerController 0))
  (bind x (- (select (Game|Player|IsInputKeyDown :self pc :Key "D") 1.0 0.0) (select (Game|Player|IsInputKeyDown :self pc :Key "A") 1.0 0.0)))
  (bind y (- (select (Game|Player|IsInputKeyDown :self pc :Key "S") 1.0 0.0) (select (Game|Player|IsInputKeyDown :self pc :Key "W") 1.0 0.0)))
  (bind k (select (Game|Player|IsInputKeyDown :self pc :Key "LeftShift") 1.0 0.45))
  (Pawn|Input|AddMovementInput :WorldDirection (Math|Vector|MakeVector :X x :Y y :Z 0.0) :ScaleValue k)
  (Pawn|Input|AddMovementInput :WorldDirection (Variables|Default|GetWalk) :ScaleValue 1.0))
'''
def traveller():
    b = bp('BP_Traveller', '/Script/Engine.Character', dict(Walk='Vector'), WALK); c = cdo(b); print(c)
    q = c['refPath']; M = '/Game/Characters/Mannequins'
    setp(r(q + ':CharacterMesh0'), SkeletalMeshAsset=r(M + '/Meshes/SKM_Manny_Simple.SKM_Manny_Simple'), RelativeLocation=dict(X=0, Y=0, Z=-90), RelativeRotation=dict(Pitch=0, Yaw=-90, Roll=0), AnimClass=r(M + '/Anims/Unarmed/ABP_Unarmed.ABP_Unarmed_C'), OverrideMaterials=[r('/Game/Materials/M_Traveller.M_Traveller')] * 2)
    setp(r(q + ':CollisionCylinder'), CapsuleHalfHeight=90.0, CapsuleRadius=34.0)
    setp(r(q + ':CharMoveComp'), MaxWalkSpeed=430.0, MaxAcceleration=1100.0, BrakingDecelerationWalking=1300.0, RotationRate=dict(Pitch=0, Yaw=520, Roll=0), bOrientRotationToMovement=True, bCanWalkOffLedges=False, MaxStepHeight=48.0)
    setp(c, bUseControllerRotationYaw=False, bUseControllerRotationPitch=False, bUseControllerRotationRoll=False, AutoPossessPlayer="Player0", SpawnCollisionHandlingMethod="AlwaysSpawn")
    ue.call(BT, 'compile_blueprint', dict(blueprint=b)); ue.call(AT, 'save_assets', dict(asset_paths=[V + '/BP_Traveller'])); return b
def figure():
    from mat import build; from surfaces import WF, BASE, weather_out
    # dark waxed cloth for the engine mannequin, only a stand-in for the hero
    N = [('c', 'Constant3Vector', dict(Constant=dict(R=.022, G=.021, B=.023, A=1)), None), ('n', 'VertexNormalWS', None, None), ('r', 'Constant', dict(R=.78), None), ('m', 'Constant', dict(R=0), None), ('s', 'Constant', dict(R=.42), None)]
    build('M_Traveller', N, dict(BaseColor='c', Roughness='r', Metallic='m', Specular='s'), dict(bUsedWithSkeletalMesh=True))
FLICK = """
(event EventTick (DeltaSeconds)
  (bind t (Utilities|Time|GetGameTimeinSeconds))
  (bind a (Math|Trig|Sin(Radians) (* t 6.7)))
  (bind b (Math|Trig|Sin(Radians) (+ (* t 11.3) (* a 1.4))))
  (bind c (Math|Trig|Sin(Radians) (+ (* t 23.9) (* b 1.9))))
  (bind slow (Math|Trig|Sin(Radians) (+ (* t 1.7) (* a 0.6))))
  (bind f (+ 1.0 (* (Variables|Default|GetFlicker) (+ (+ (* a 0.07) (* b 0.10)) (+ (* c 0.06) (* slow 0.09))))))
  (Rendering|Components|Light|SetIntensity :self (Variables|Light|GetLightComponent) :NewIntensity (* (Variables|Default|GetCandelas) f))
  (Transformation|SetActorLocation :self self :NewLocation (+ (Variables|Default|GetHome) (Math|Vector|MakeVector :X (* b 3.5) :Y (* c 3.0) :Z (+ (* a 5.0) (* slow 4.0)))))
  (Rendering|Material|SetScalarParameterValue :Collection "/Game/Materials/MPC_Shrine.MPC_Shrine" :ParameterName "FireFlicker" :ParameterValue f))
"""
def firelight():
    """the fire's light: leaps and gutters like the flames, shadows move with it. Candelas, Flicker (0..1) and Home can be set per placed light"""
    import look, scene; b = bp('BP_FireLight', '/Script/Engine.PointLight', dict(Candelas='float', Flicker='float', Home='Vector'), FLICK); p = g(json.load(open(scene.B + '/place.json'))['brazier']['pos'])
    for label, z, v, k in (('Fire_Light', 132, look.FIRE, 1.0), ('Fire_Bowl', 72, look.BOWL, 1.0)):
        a = scene.cls(V + '/BP_FireLight.BP_FireLight_C', label, X((p[0], p[1], z)), 'Fire'); setp(a, Candelas=v['Intensity'], Flicker=k, Home=dict(X=p[0], Y=p[1], Z=z)); c = scene.comp(a, 'PointLightComponent'); setp(c, Mobility='Movable', CastShadows=True, bCastVolumetricShadow=True, **v)
    q = g(scene.P['statue']['pos']); h = (q[0] + 60, q[1] + 130, 160); a = scene.cls(V + '/BP_FireLight.BP_FireLight_C', 'Alcove_Fill', X(h), 'Fire')   # firelight thrown back into the recess, no shadow
    setp(a, Candelas=look.FILL['Intensity'], Flicker=.6, Home=dict(X=h[0], Y=h[1], Z=h[2])); setp(scene.comp(a, 'PointLightComponent'), Mobility='Movable', CastShadows=False, **look.FILL)
    look.refs(True)
def mode():
    b = bp('BP_VistaMode', '/Script/Engine.GameModeBase', {}, ''); setp(cdo(b), DefaultPawnClass=r(V + '/BP_Traveller.BP_Traveller_C')); ue.call(BT, 'compile_blueprint', dict(blueprint=b)); ue.call(AT, 'save_assets', dict(asset_paths=[V + '/BP_VistaMode']))
# x y z pitch yaw, horizontal field of view
VIEWS = dict(Blueprint=(200, 2059, 2194, -48, -90, 57), Crevasse=(-150, 420, 640, -78, -70, 62), Wet=(-330, -250, 75, -4, -153, 55), Alcove=(-760, 40, 210, -4, -104, 45), Mood=(-890, 260, 105, 5, -72, 68), Fire=(-520, -290, 190, -16, -120, 50))
OFF = (-190, 1090, 1330); GAMEVIEW = (-50, -96, 60)          # 17.3 m from the figure
def start(): (x, z), _ = L.path_at(6.5); return (x * 100, z * 100, float(L.path_y(6.5)) * 100)
def cams():
    import scene
    s = start(); scene.cls('PlayerStart', 'Start', X((s[0], s[1], s[2] + 140), -120), 'Play')
    a = scene.cls(V + '/BP_GameCamera.BP_GameCamera_C', 'Game_Camera', X((s[0] + OFF[0], s[1] + OFF[1], s[2] + 90 + OFF[2]), GAMEVIEW[1], pitch=GAMEVIEW[0]), 'Play')
    setp(a, Offset=dict(X=OFF[0], Y=OFF[1], Z=OFF[2])); cam(a, GAMEVIEW[2]); ue.call(AC, 'add_tag', dict(actor=a, tag='Game'))
    for n, (x, y, z, p, w, f) in VIEWS.items():
        a = scene.cls('CameraActor', 'Shot_' + n, X((x, y, z), w, pitch=p), 'Play/Shots'); cam(a, f); ue.call(AC, 'add_tag', dict(actor=a, tag=n))
def cam(a, f):
    c = [k for k in ue.call(AC, 'get_components', dict(actor=a, component_type=r('/Script/Engine.CameraComponent')))][0]; setp(c, FieldOfView=float(f), AspectRatio=16 / 9, bConstrainAspectRatio=True)
def solid():
    """walkable blockout pieces collide with their own triangles"""
    for n in ('Paving', 'Stairs', 'Bridge', 'Cliff_Shrine', 'Cliff_Path', 'Alcove', 'Statue', 'Post', 'Brazier', 'Waymarker'):
        p = f'/Game/Blockout/SM_{n}'; q = f'{p}.SM_{n}'; b = json.loads(ue.call(OT, 'get_properties', dict(instance=r(q), properties=['BodySetup'])))['BodySetup']; setp(b, CollisionTraceFlag='CTF_UseComplexAsSimple'); ue.call(AT, 'save_assets', dict(asset_paths=[p]))
if __name__ == '__main__':
    for k in sys.argv[1:]: globals()[k]()
