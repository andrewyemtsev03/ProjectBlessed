"""All light, fog and grading values of the Shrine level. look.py [key sky fog grade fire bowl dome] sets them in the open level and in a running play session."""
import json, os, sys; import ue
from import_mesh import OT, SC, AC
HERE = os.path.dirname(os.path.abspath(__file__)); C = HERE + '/../Vista/Saved/refs.json'
col = lambda r, g, b, a=1: dict(R=r, G=g, B=b, A=a)
byte = lambda r, g, b: dict(r=r / 255, g=g / 255, b=b / 255, a=1)      # the editor tool wants light colours as 0..1
lin = lambda r, g, b: dict(r=r, g=g, b=b, a=1)
# STORM NIGHT: near things live by fire; a weak cold moon behind the storm stands over the far wall and rims what the fire does not reach
KEYDIR = (-38.0, -40.0)      # pitch, yaw: from the left and in front, over the figure's shoulder into the gorge
KEY = dict(Intensity=.40, LightColor=lin(.62, .84, 1.0), LightSourceAngle=4.0, LightSourceSoftAngle=3.0, VolumetricScatteringIntensity=1.2, LightingChannels=dict(bChannel0=True, bChannel1=True, bChannel2=False))
SKY = dict(SourceType='SLS_SpecifiedCubemap', bRealTimeCapture=False, bLowerHemisphereIsBlack=False, Cubemap={'refPath': '/Engine/EngineResources/GrayLightTextureCube.GrayLightTextureCube'}, Intensity=.032, LightColor=lin(.62, .83, 1.0), VolumetricScatteringIntensity=.3)
FIRE = dict(IntensityUnits='Candelas', Intensity=110.0, LightColor=lin(1, .73, .49), AttenuationRadius=3200.0, SourceRadius=16.0, SoftSourceRadius=14.0, VolumetricScatteringIntensity=0.5)
BOWL = dict(IntensityUnits='Candelas', Intensity=22.0, LightColor=lin(1, .48, .17), AttenuationRadius=900.0, SourceRadius=8.0, SoftSourceRadius=6.0, VolumetricScatteringIntensity=0.25)
TORCH = dict(IntensityUnits='Candelas', Intensity=30.0, LightColor=lin(1, .73, .49), AttenuationRadius=1900.0, SourceRadius=5.0, SoftSourceRadius=5.0, VolumetricScatteringIntensity=0.8)
LAMP = dict(IntensityUnits='Candelas', Intensity=26.0, LightColor=lin(1, .72, .47), AttenuationRadius=1300.0, SourceRadius=1.6, SoftSourceRadius=1.5, VolumetricScatteringIntensity=1.0)
CANDLE = dict(IntensityUnits='Candelas', Intensity=4.0, LightColor=lin(1, .60, .28), AttenuationRadius=420.0, SourceRadius=7.0, SoftSourceRadius=5.0, VolumetricScatteringIntensity=0.4)
FOG = dict(FogDensity=2.6, FogHeightFalloff=2.4, SecondFogData=dict(FogDensity=.038, FogHeightFalloff=.02, FogHeightOffset=0), FogInscatteringLuminance=col(.0045, .0072, .0088), FogMaxOpacity=.97, StartDistance=0, bEnableVolumetricFog=True, VolumetricFogScatteringDistribution=.3, VolumetricFogAlbedo=lin(.84, .88, .95), VolumetricFogExtinctionScale=1.0, VolumetricFogDistance=9000.0)
_G = dict(AutoExposureMethod='AEM_Manual', AutoExposureApplyPhysicalCameraExposure=False, AutoExposureBias=-0.1, BloomIntensity=.55, VignetteIntensity=.42, FilmGrainIntensity=.10, SceneFringeIntensity=.12, MotionBlurAmount=.15, WhiteTemp=6500.0,
  ColorSaturation=dict(X=1, Y=1, Z=1, W=.90), ColorContrast=dict(X=1, Y=1, Z=1, W=1.15), ColorGainShadows=dict(X=.94, Y=1.03, Z=1.03, W=1.0), ColorGammaShadows=dict(X=1, Y=1, Z=1, W=1.02), ColorGainHighlights=dict(X=1.05, Y=1.0, Z=.95, W=1.0), FilmToe=.52, FilmSlope=.86, FilmShoulder=.28,
  LumenSceneLightingQuality=1.0, LumenSceneDetail=1.0, LumenFinalGatherQuality=1.0, LumenReflectionQuality=1.0)
WHAT = dict(key=('Dusk_Key', 'DirectionalLightComponent', KEY), sky=('Dusk_Sky', 'SkyLightComponent', SKY), fog=('Fog', 'ExponentialHeightFogComponent', FOG), fire=('Fire_Light', 'PointLightComponent', FIRE), bowl=('Fire_Bowl', 'PointLightComponent', BOWL), grade=('Grade', '', None))
def refs(fresh=False):
    if os.path.exists(C) and not fresh: return json.load(open(C))
    o = {}
    for k, (label, cls, v) in WHAT.items():
        for a in ue.call(SC, 'find_actors', dict(name=label, tag='', collision_channels=[])):
            if ue.call(AC, 'get_label', dict(actor=a)) == label: o[k] = a['refPath'] if not cls else ue.call(AC, 'get_components', dict(actor=a, component_type={'refPath': '/Script/Engine.' + cls}))[0]['refPath']
    json.dump(o, open(C, 'w')); return o
def apply(names=()):
    from mat import batch
    R = refs(); live = ue.call('EditorToolset.EditorAppToolset', 'IsPIERunning', {}); J = []
    for k in names or WHAT:
        v = WHAT[k][2] if k != 'grade' else dict(bUnbound=True, Settings={**_G, **{'bOverride_' + n: True for n in _G}})
        for p in [R[k]] + ([R[k].replace('/Game/Maps/Shrine.', '/Game/Maps/UEDPIE_0_Shrine.')] if live else []): J.append((OT + '.set_properties', dict(instance={'refPath': p}, values=json.dumps(v))))
    if not names or 'key' in names:
        a = R['key'].rsplit('.', 1)[0]; J += [(AC + '.set_actor_transform', dict(actor={'refPath': q}, xform=dict(location=dict(x=0, y=0, z=3000), rotation=dict(roll=0, pitch=KEYDIR[0], yaw=KEYDIR[1]), scale=dict(x=1, y=1, z=1)))) for q in [a] + ([a.replace('/Game/Maps/Shrine.', '/Game/Maps/UEDPIE_0_Shrine.')] if live else [])]
    r = batch(J); print(list(names) or 'all', [x for x in r if x is not True])
if __name__ == '__main__':
    if 'refs' in sys.argv: refs(True); sys.argv.remove('refs')
    apply(sys.argv[1:])
