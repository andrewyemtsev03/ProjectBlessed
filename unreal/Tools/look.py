"""All light, fog and grading values of the Shrine level. look.py [key sky fog grade fire bowl dome] sets them in the open level and in a running play session."""
import json, os, sys; import ue
from import_mesh import OT, SC, AC
HERE = os.path.dirname(os.path.abspath(__file__)); C = HERE + '/../Vista/Saved/refs.json'
col = lambda r, g, b, a=1: dict(R=r, G=g, B=b, A=a)
byte = lambda r, g, b: dict(r=r / 255, g=g / 255, b=b / 255, a=1)      # the editor tool wants light colours as 0..1
lin = lambda r, g, b: dict(r=r, g=g, b=b, a=1)
KEY = dict(Intensity=.60, LightColor=lin(.76, .815, 1.0), LightSourceAngle=16.0, LightSourceSoftAngle=8.0, VolumetricScatteringIntensity=.6)
SKY = dict(Intensity=7.2, LightColor=lin(1.0, .775, .72), VolumetricScatteringIntensity=1.0)
FILL = dict(IntensityUnits='Candelas', Intensity=3.6, LightColor=lin(1, .56, .26), AttenuationRadius=420.0, SourceRadius=40.0, SoftSourceRadius=40.0, VolumetricScatteringIntensity=.0, SpecularScale=.35)   # firelight thrown back into the alcove
FIRE = dict(IntensityUnits='Candelas', Intensity=38.0, LightColor=lin(1, .55, .22), AttenuationRadius=2400.0, SourceRadius=20.0, SoftSourceRadius=18.0, VolumetricScatteringIntensity=.45)
BOWL = dict(IntensityUnits='Candelas', Intensity=10.0, LightColor=lin(1, .42, .12), AttenuationRadius=700.0, SourceRadius=9.0, SoftSourceRadius=6.0, VolumetricScatteringIntensity=.3)
FOG = dict(FogDensity=2.6, FogHeightFalloff=2.4, SecondFogData=dict(FogDensity=.038, FogHeightFalloff=.02, FogHeightOffset=0), FogInscatteringLuminance=col(.086, .106, .124), FogMaxOpacity=.97, StartDistance=0, bEnableVolumetricFog=True, VolumetricFogScatteringDistribution=.3, VolumetricFogAlbedo=lin(.84, .88, .95), VolumetricFogExtinctionScale=1.0, VolumetricFogDistance=9000.0)
_G = dict(AutoExposureMethod='AEM_Manual', AutoExposureApplyPhysicalCameraExposure=False, AutoExposureBias=2.0, BloomIntensity=.55, VignetteIntensity=.42, FilmGrainIntensity=.10, SceneFringeIntensity=.12, MotionBlurAmount=.15, WhiteTemp=6500.0,
  ColorSaturation=dict(X=1, Y=1, Z=1, W=.80), ColorContrast=dict(X=1, Y=1, Z=1, W=1.15), ColorGainShadows=dict(X=.96, Y=.98, Z=1.07, W=1.0), ColorGammaShadows=dict(X=1, Y=1, Z=1, W=1.02), ColorGainHighlights=dict(X=1.05, Y=1.0, Z=.95, W=1.0), FilmToe=.52, FilmSlope=.86, FilmShoulder=.28,
  LumenSceneLightingQuality=2.0, LumenSceneDetail=2.0, LumenFinalGatherQuality=2.0, LumenReflectionQuality=2.0)
WHAT = dict(key=('Dusk_Key', 'DirectionalLightComponent', KEY), sky=('Dusk_Sky', 'SkyLightComponent', SKY), fog=('Fog', 'ExponentialHeightFogComponent', FOG), fire=('Fire_Light', 'PointLightComponent', FIRE), bowl=('Fire_Bowl', 'PointLightComponent', BOWL), fill=('Alcove_Fill', 'PointLightComponent', FILL), grade=('Grade', '', None))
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
    r = batch(J); print(list(names) or 'all', [x for x in r if x is not True])
if __name__ == '__main__':
    if 'refs' in sys.argv: refs(True); sys.argv.remove('refs')
    apply(sys.argv[1:])
