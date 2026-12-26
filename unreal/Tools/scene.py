"""Places the blockout, instances and cameras in /Game/Maps/Shrine. scene.py [instances|meshes|light|cams|save ...]"""
import json, math, sys; from mat import instance, tex; import ue, layout as L
from import_mesh import put, X, g, B, AT, OT, SC, AC, SM
P = json.load(open(B + '/place.json')); M = '/Game/Materials/'; BO = '/Game/Blockout/'
W = M + 'M_Shrine_World.M_Shrine_World'; WF = M + 'M_Shrine_World_Flat.M_Shrine_World_Flat'
ROCK = {'Color': tex('T_RockA_C'), 'Normal': tex('T_RockA_N'), 'AO Rough': tex('T_RockA_M'), 'Height': tex('T_RockA_H')}
LICH = {'Color': tex('T_Lichen_C'), 'Normal': tex('T_Lichen_N'), 'AO Rough': tex('T_Lichen_M'), 'Height': tex('T_Lichen_H')}
def instances():
    instance('MI_Cliff', W, {'Tile cm': 310, 'Desaturate': .7, 'Lichen': .18, 'Snow Bias': .0}, {'Tint': (1.75, 1.75, 1.78)})
    instance('MI_Masonry', W, {'Tile cm': 170, 'Desaturate': .6, 'Lichen': .4, 'Snow Bias': -.16, 'SnowDepth': .26, 'StoneRelief': .14, 'Macro Normal': .3}, {'Tint': (1.7, 1.62, 1.5)}, LICH)
    instance('MI_Paving', W, {'Tile cm': 150, 'Desaturate': .5, 'Lichen': .12, 'Snow Bias': -.34, 'SnowDepth': .20, 'StoneRelief': .10, 'Macro Normal': .2}, {'Tint': (1.45, 1.47, 1.47)}, LICH)
    instance('MI_Carved', WF, {'Tile cm': 190, 'Desaturate': .75, 'Lichen': .12, 'Snow Bias': -.10, 'Macro Normal': .1, 'Normal Strength': .55}, {'Tint': (3.1, 3.0, 2.85)}, ROCK)
    instance('MI_ColdAsh', WF, {'Tile cm': 40, 'Desaturate': 1, 'Lichen': 0, 'Snow Bias': .42}, {'Tint': (.5, .5, .52)})
    instance('MI_FarCliff', WF, {'Tile cm': 1050, 'Desaturate': .6, 'Lichen': 0, 'Snow Bias': .06, 'Snow Noise Scale': 3.5, 'Normal Strength': 1.2}, {'Tint': (1.5, 1.55, 1.65)})
    instance('MI_Peaks', WF, {'Tile cm': 9000, 'Desaturate': .7, 'Lichen': 0, 'Snow Bias': .16, 'Snow Noise Scale': 45, 'Normal Strength': 1.4}, {'Tint': (.8, .88, 1.05)})
def setp(o, **k): return ue.call(OT, 'set_properties', dict(instance=o if isinstance(o, dict) else {'refPath': o}, values=json.dumps(k)))
def setmat(mesh, mat): m = {'refPath': f'{BO}{mesh}.{mesh}'}; s = ue.call(SM, 'get_material_slots', dict(mesh=m)); [ue.call(SM, 'set_material', dict(mesh=m, slot_name=q, material={'refPath': f'{M}{mat}.{mat}'})) for q in s]
MATS = dict(SM_Cliff_Shrine='MI_Cliff', SM_Cliff_Path='MI_Cliff', SM_Far_Cliffs='MI_FarCliff', SM_Peaks='MI_Peaks', SM_Paving='MI_Paving', SM_Stairs='MI_Paving', SM_Bridge='MI_Masonry', SM_Post='MI_Masonry', SM_Alcove='MI_Carved', SM_Statue='MI_Carved', SM_Waymarker='MI_Carved', SM_Brazier='M_Shrine_Iron', SM_Chains='M_Shrine_Iron')
def materials():
    for k, v in MATS.items(): setmat(k, v)
    ue.call(AT, 'save_assets', dict(asset_paths=[BO + k for k in MATS])); print('materials set')
def meshes():
    for n in ('SM_Cliff_Shrine', 'SM_Cliff_Path', 'SM_Far_Cliffs', 'SM_Peaks'): put(BO + n, n[3:], X(), 'Terrain')
    for n in ('SM_Paving', 'SM_Stairs', 'SM_Bridge', 'SM_Chains', 'SM_Ribbons', 'SM_Icicles'): put(BO + n, n[3:], X(), 'Shrine')
    p = P['alcove']; put(BO + 'SM_Alcove', 'Alcove', X(g(p['pos']), -p['yaw']), 'Shrine'); p = P['statue']; put(BO + 'SM_Statue', 'Statue', X(g(p['pos']), -p['yaw']), 'Shrine')
    b = g(P['brazier']['pos']); put(BO + 'SM_Brazier', 'Brazier_Fire', X(b), 'Shrine'); put(BO + 'SM_Coals', 'Coals_Fire', X(b), 'Shrine'); b = g(P['cold']['pos']); put(BO + 'SM_Brazier', 'Brazier_Cold', X(b, 20), 'Shrine'); put(BO + 'SM_Coals', 'Coals_Cold', X(b, 60), 'Shrine')
    for i, p in enumerate(P['posts']): put(BO + 'SM_Post', f'Post_{i:02d}', X(g(p), -L.HEAD + (i * 37 % 9 - 4), pitch=(i * 53 % 7 - 3) * .5, roll=(i * 29 % 7 - 3) * .6), 'Shrine/Posts')
    for i, p in enumerate(P['way']): put(BO + 'SM_Waymarker', f'Waymarker_{i}', X(g(p['pos']), -p['yaw'], p['s'], roll=(-5, 4, -4)[i], pitch=(3, -4, 5)[i]), 'Shrine')
    print('placed')
def cold(): a = [x for x in ue.call(SC, 'find_actors', dict(name='Coals_Cold', tag='', collision_channels=[]))][0]; setp(comp(a, 'StaticMeshComponent'), OverrideMaterials=[{'refPath': M + 'MI_ColdAsh.MI_ColdAsh'}])
def cls(c, label, xf, folder):
    for a in ue.call(SC, 'find_actors', dict(name=label, tag='', collision_channels=[])):
        if ue.call(AC, 'get_label', dict(actor=a)) == label: ue.call(SC, 'remove_from_scene', dict(actor=a))
    a = ue.call(SC, 'add_to_scene_from_class', dict(actor_type={'refPath': c if c.startswith('/') else '/Script/Engine.' + c}, name=label, xform=xf)); ue.call(SC, 'set_actor_folder', dict(actor=a, folder_path=folder)); return a
def comp(a, kind=''): return [c for c in ue.call(AC, 'get_components', dict(actor=a, component_type={'refPath': '/Script/Engine.' + (kind or 'SceneComponent')}))][0]
col = lambda r, g, b, a=1: dict(R=r, G=g, B=b, A=a)
byte = lambda r, g, b: dict(R=r, G=g, B=b, A=255)
def light():
    a = put('/Engine/BasicShapes/Sphere', 'SkyDome', X((0, 0, 0), 0, 9000), 'Light'); c = comp(a, 'StaticMeshComponent'); setp(c, OverrideMaterials=[{'refPath': M + 'M_Sky.M_Sky'}], CastShadow=False, bAffectDynamicIndirectLighting=False, bUseDefaultCollision=False, BodyInstance=dict(CollisionProfileName='NoCollision', CollisionEnabled='NoCollision'))
    a = cls('DirectionalLight', 'Dusk_Key', X((0, 0, 3000), 128, pitch=-42), 'Light'); setp(comp(a, 'DirectionalLightComponent'), Intensity=KEY['i'], LightColor=byte(150, 190, 235), LightSourceAngle=9.0, LightSourceSoftAngle=6.0, VolumetricScatteringIntensity=.6, bCastVolumetricShadow=True, bAtmosphereSunLight=False, ContactShadowLength=.03, ContactShadowLengthInWS=False)
    a = cls('SkyLight', 'Dusk_Sky', X((0, 0, 1500)), 'Light'); setp(comp(a, 'SkyLightComponent'), Mobility='Movable', bRealTimeCapture=True, Intensity=KEY['sky'], VolumetricScatteringIntensity=.8, bLowerHemisphereIsBlack=False)
    a = cls('ExponentialHeightFog', 'Fog', X((0, 0, -1700)), 'Light'); setp(comp(a, 'ExponentialHeightFogComponent'), **FOG)
    a = cls('PostProcessVolume', 'Grade', X(), 'Light'); setp(a, bUnbound=True, Settings=GRADE)
    b = g(P['brazier']['pos']); a = cls('PointLight', 'Fire_Light', X((b[0], b[1], 128)), 'Fire'); setp(comp(a, 'PointLightComponent'), **FIRE)
    a = cls('PointLight', 'Fire_Bowl', X((b[0], b[1], 72)), 'Fire'); setp(comp(a, 'PointLightComponent'), **{**FIRE, 'Intensity': 260.0, 'AttenuationRadius': 700.0, 'SourceRadius': 9.0, 'VolumetricScatteringIntensity': .5}); print('lit')
KEY = dict(i=1.1, sky=1.0)
FIRE = dict(Mobility='Movable', IntensityUnits='Candelas', Intensity=820.0, LightColor=byte(255, 137, 54), AttenuationRadius=2600.0, SourceRadius=22.0, SoftSourceRadius=20.0, CastShadows=True, VolumetricScatteringIntensity=1.6, bCastVolumetricShadow=True)
FOG = dict(FogDensity=.055, FogHeightFalloff=.16, SecondFogData=dict(FogDensity=.010, FogHeightFalloff=.012, FogHeightOffset=0), FogInscatteringLuminance=col(.045, .075, .098), FogMaxOpacity=.985, StartDistance=0, bEnableVolumetricFog=True, VolumetricFogScatteringDistribution=.35, VolumetricFogAlbedo=byte(205, 222, 240), VolumetricFogExtinctionScale=1.0, VolumetricFogDistance=9000.0)
_G = dict(AutoExposureMethod='AEM_Manual', AutoExposureApplyPhysicalCameraExposure=False, AutoExposureBias=1.2, BloomMethod='BM_SOG', BloomIntensity=.42, BloomThreshold=-1.0, VignetteIntensity=.42, FilmGrainIntensity=.16, FilmGrainTexelSize=1.2, SceneFringeIntensity=.12, MotionBlurAmount=.25,
     ColorSaturation=dict(X=1, Y=1, Z=1, W=.95), ColorContrast=dict(X=1, Y=1, Z=1, W=1.10), ColorSaturationShadows=dict(X=1, Y=1, Z=1, W=.9), ColorGainShadows=dict(X=.86, Y=1.0, Z=1.12, W=1), ColorGainHighlights=dict(X=1.05, Y=1.0, Z=.95, W=1), FilmSlope=.90, FilmToe=.56, FilmShoulder=.27, FilmBlackClip=0.0, FilmWhiteClip=.04, LumenSceneLightingQuality=2.0, LumenSceneDetail=2.0, LumenFinalGatherQuality=2.0, LumenReflectionQuality=2.0, LumenMaxTraceDistance=20000.0, LocalExposureHighlightContrastScale=.8, LocalExposureShadowContrastScale=.85)
GRADE = {**_G, **{('bOverride_' + k): True for k in _G}}
def save(): print('saved', ue.call(AT, 'save_assets', dict(asset_paths=['/Game/Maps/Shrine'])))
if __name__ == '__main__':
    import scene
    for k in sys.argv[1:]: getattr(scene, k)()
