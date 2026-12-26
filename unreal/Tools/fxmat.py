"""Ice, ribbons, coals and particle materials."""
from mat import *; from surfaces import GEO, cp, tobj, NOR, LIN, ALP
import wind
ICE = r'''
float3 n0 = normalize(VN); float3 an = abs(n0); float2 u = an.x > an.y ? WP.yz : WP.xz; float2 ux = an.x > an.y ? DX.yz : DX.xz, uy = an.x > an.y ? DY.yz : DY.xz;
float2 b1 = Texture2DSampleGrad(IceN, IceNSampler, u / 46, ux / 46, uy / 46).xy * 2 - 1, b2 = Texture2DSampleGrad(IceN, IceNSampler, u / 13, ux / 13, uy / 13).xy * 2 - 1;
float3 t = an.x > an.y ? float3(0,1,0) : float3(1,0,0); float3 n = normalize(n0 + (t * (b1.x * .55 + b2.x * .3) + float3(0,0,1) * (b1.y * .25 + b2.y * .2)) * Bump);
float nv = saturate(abs(dot(n, V))); float thick = pow(nv, .8);                    // rod: the middle is the long way through
float4 z = Texture2DSampleGrad(Noise, NoiseSampler, u / 57, ux / 57, uy / 57), z2 = Texture2DSampleGrad(Noise, NoiseSampler, u / 14, ux / 14, uy / 14);
float frost = saturate(smoothstep(.45, .8, z.r * .7 + z2.a * .3) + smoothstep(.35, .9, n0.z) * .9) * FrostAmt; float bub = smoothstep(.72, .9, z2.b) * smoothstep(.4, .8, z.g) * .5;
float3 deep = Deep.rgb, thin = Thin.rgb; float3 c = lerp(thin, deep, thick); c = lerp(c, float3(.72,.82,.90), saturate(frost + bub * .6));
Nrm = n; Rgh = lerp(.06, .6, frost); Opc = saturate(lerp(lerp(.34, .62, pow(1 - nv, 2.5)), .93, max(frost, bub * .7)) + thick * .18); IOR = lerp(1.0, 1.22, nv); Emi = lerp(thin, deep, thick) * Inner; return c;
'''
def ice():
    N = GEO + [('v', 'CameraVectorWS', None, None), tobj('tN', 'T_Ice_N', NOR), tobj('tZ', 'T_Noise', LIN), ('deep', 'VectorParameter', vector('Deep Colour', (.055, .088, .11)), None), ('thin', 'VectorParameter', vector('Thin Colour', (.40, .50, .57)), None), ('fr', 'ScalarParameter', scalar('Frosted', .32), None), ('bu', 'ScalarParameter', scalar('Bump', .8), None), ('inn', 'ScalarParameter', scalar('Inner Light', .05), None),
      ('w', 'Custom', custom(ICE, ['WP', 'DX', 'DY', 'VN', 'V', 'IceN', 'Noise', 'Deep', 'Thin', 'FrostAmt', 'Bump', 'Inner'], 'CMOT_Float3', [('Nrm', 'CMOT_Float3'), ('Rgh', 'CMOT_Float1'), ('Opc', 'CMOT_Float1'), ('IOR', 'CMOT_Float1'), ('Emi', 'CMOT_Float3')]), dict(WP='wp', DX='dx', DY='dy', VN='vn', V='v', IceN='tN', Noise='tZ', Deep='deep', Thin='thin', FrostAmt='fr', Bump='bu', Inner='inn'))]
    build('M_Shrine_Ice', N, dict(BaseColor='w', Normal='w.Nrm', Roughness='w.Rgh', Opacity='w.Opc', Refraction='w.IOR', EmissiveColor='w.Emi'), dict(BlendMode='BLEND_Translucent', bTangentSpaceNormal=False, TranslucencyLightingMode='TLM_SurfacePerPixelLighting', bScreenSpaceReflections=True, RefractionMethod='RM_IndexOfRefraction', bCastRayTracedShadows=False))
CLOTH = r'''
float4 a = Texture2DSampleGrad(Noise, NoiseSampler, WP.xz / 23, DX.xz / 23, DY.xz / 23), b = Texture2DSampleGrad(Noise, NoiseSampler, (WP.yz + WP.x) / 4.1, DX.yz / 4.1, DY.yz / 4.1);
float weave = sin(WP.z * 9) * sin((WP.x + WP.y) * 9); float3 c = lerp(float3(.105,.011,.012), float3(.27,.030,.026), a.r) * (.75 + .4 * b.a); c *= 1 + weave * .10; float fr = Frost * smoothstep(.42, .72, a.g * .5 + b.r * .5); c = lerp(c, float3(.55,.60,.68), fr * .62); Rgh = lerp(.88, .55, fr); return c;
'''
SWAY = r'''float g = sin(T * 1.9 + WP.x * .013 + WP.y * .017) * .5 + sin(T * 4.7 + WP.x * .05) * .3 + sin(T * 11.0 + WP.z * .2) * .12; return Wind.xyz * g * 1.6 * W;'''
def cloth():
    N = GEO + [tobj('tZ', 'T_Noise', LIN), cp('Frost'), cp('WindDir'), cp('Wind'), ('t', 'Time', None, None), ('w', 'Custom', custom(CLOTH, ['WP', 'DX', 'DY', 'Noise', 'Frost'], 'CMOT_Float3', [('Rgh', 'CMOT_Float1')]), dict(WP='wp', DX='dx', DY='dy', Noise='tZ', Frost='pFrost')), ('s', 'Custom', custom(SWAY, ['WP', 'T', 'Wind', 'W'], 'CMOT_Float3'), dict(WP='wp', T='t', Wind='pWindDir', W='pWind')), ('ss', 'Constant3Vector', dict(Constant=dict(R=.20, G=.02, B=.015, A=1)), None), ('op', 'Constant', dict(R=.6), None)]
    build('M_Shrine_Ribbon', N, dict(BaseColor='w', Roughness='w.Rgh', WorldPositionOffset='s', SubsurfaceColor='ss', Opacity='op'), dict(ShadingModel='MSM_TwoSidedFoliage', TwoSided=True, bUsedWithNanite=True))
COAL = r'''
float4 a = Texture2DSampleGrad(Noise, NoiseSampler, WP.xy / 17 + WP.z / 21 + T * .006, DX.xy / 17, DY.xy / 17), b = Texture2DSampleGrad(Noise, NoiseSampler, WP.yz / 7, DX.yz / 7, DY.yz / 7), d = Texture2DSampleLevel(Noise, NoiseSampler, WP.xy / 60 + float2(T * .05, T * .03), 1);
float crack = smoothstep(.55, .95, a.g * .6 + b.g * .4) + smoothstep(.55, .9, d.r) * .55; float ash = smoothstep(.5, .8, a.r) * smoothstep(.0, .7, VN.z); Emi = lerp(float3(1.0,.10,.012), float3(1.0,.27,.04), saturate(crack * .7)) * crack * Glow * F * (.55 + .6 * d.r); return lerp(float3(.012,.011,.011), float3(.20,.19,.18), ash * .6) ;
'''
def coal():
    N = GEO + [tobj('tZ', 'T_Noise', LIN), cp('FireFlicker'), ('t', 'Time', None, None), ('gl', 'ScalarParameter', scalar('Glow', 3.2), None), ('r', 'Constant', dict(R=.93), None), ('w', 'Custom', custom(COAL, ['WP', 'DX', 'DY', 'VN', 'T', 'Noise', 'F', 'Glow'], 'CMOT_Float3', [('Emi', 'CMOT_Float3')]), dict(WP='wp', DX='dx', DY='dy', VN='vn', T='t', Noise='tZ', F='pFireFlicker', Glow='gl'))]
    build('M_Shrine_Coal', N, dict(BaseColor='w', EmissiveColor='w.Emi', Roughness='r'), dict(bUsedWithNanite=True))
SOFT = dict(BlendMode='BLEND_Translucent', bUsedWithNiagaraSprites=True, bCastRayTracedShadows=False)
def snowflake():
    code = 'float2 p = UV * 2 - 1; float r = length(p); float a = 1 - smoothstep(Hard, 1, r); return float4(PC.rgb, a * PC.a * DF);'
    for nm, hard, lit in (('M_FX_Snow', .15, 'TLM_VolumetricPerVertexNonDirectional'),):
        N = [('uv', 'TextureCoordinate', None, None), ('pc', 'ParticleColor', None, None), ('df', 'DepthFade', dict(FadeDistanceDefault=14.0), None), ('h', 'Constant', dict(R=hard), None), ('ek', 'ScalarParameter', scalar('Sky Glow', .075), None), ('em', 'Multiply', None, {'A': 'pc', 'B': 'ek'}), ('pa', 'AppendVector', None, {'A': 'pc', 'B': 'pc.A'}), ('w', 'Custom', custom(code, ['UV', 'PC', 'DF', 'Hard']), dict(UV='uv', PC='pa', DF='df', Hard='h')), ('rgb', 'ComponentMask', dict(R=True, G=True, B=True, A=False), {'': 'w'}), ('al', 'ComponentMask', dict(R=False, G=False, B=False, A=True), {'': 'w'})]
        build(nm, N, dict(BaseColor='rgb', Opacity='al', EmissiveColor='em'), dict(TranslucencyLightingMode=lit, **SOFT))
def drift():
    code = r'''float2 q = UV.yx; T = -T; float2 k = float2(1, Str); float a = Texture2DSample(Noise, NoiseSampler, q * float2(.55, .55) * k + PR + float2(-T * .11, 0)).r, b = Texture2DSample(Noise, NoiseSampler, q * float2(1.5, 1.3) * k + PR * 3.7 + float2(-T * .34, T * .03)).r, c = Texture2DSample(Noise, NoiseSampler, q * float2(4.0, 3.6) * k + PR * 1.3 + float2(-T * .9, 0)).a; float2 p = UV * 2 - 1; float m = pow(saturate(1 - dot(p, p)), 1.5); float d = saturate(a * .8 + b * .55 + c * .16 - Cut); return float4(PC.rgb, saturate(d * m * 1.9) * PC.a * DF);'''
    for nm, cut, fade, unl in (('M_FX_Drift', .50, 45, 0), ('M_FX_Bank', .42, 420, 0)):
        N = [('uv', 'TextureCoordinate', None, None), ('pc', 'ParticleColor', None, None), ('pr', 'ParticleRandom', None, None), ('t', 'Time', None, None), tobj('tZ', 'T_Noise', LIN), ('df', 'DepthFade', dict(FadeDistanceDefault=float(fade)), None), ('sp', 'ScalarParameter', scalar('Speed', 1.0 if fade < 100 else .10), None), ('ts', 'Multiply', None, {'A': 't', 'B': 'sp'}), ('cut', 'ScalarParameter', scalar('Cut', cut), None), ('ek', 'ScalarParameter', scalar('Sky Glow', .03 if fade < 100 else .11), None), ('em', 'Multiply', None, {'A': 'pc', 'B': 'ek'}), ('str', 'ScalarParameter', scalar('Streaks', 1.5 if fade < 100 else .8), None), ('pa', 'AppendVector', None, {'A': 'pc', 'B': 'pc.A'}),
             ('w', 'Custom', custom(code, ['UV', 'PC', 'DF', 'T', 'PR', 'Noise', 'Cut', 'Str']), dict(UV='uv', PC='pa', DF='df', T='ts', PR='pr', Noise='tZ', Cut='cut', Str='str')), ('rgb', 'ComponentMask', dict(R=True, G=True, B=True, A=False), {'': 'w'}), ('al', 'ComponentMask', dict(R=False, G=False, B=False, A=True), {'': 'w'})]
        build(nm, N, dict(BaseColor='rgb', Opacity='al', EmissiveColor='em'), dict(TranslucencyLightingMode='TLM_VolumetricPerVertexNonDirectional', **SOFT))
def ember():
    code = 'float2 p = UV * 2 - 1; float r = saturate(1 - length(p)); return PC.rgb * (pow(r, 3) * 2.2 + pow(r, 1.2) * .12) * PC.a;'
    N = [('uv', 'TextureCoordinate', None, None), ('pc', 'ParticleColor', None, None), ('pa', 'AppendVector', None, {'A': 'pc', 'B': 'pc.A'}), ('w', 'Custom', custom(code, ['UV', 'PC'], 'CMOT_Float3'), dict(UV='uv', PC='pa'))]
    build('M_FX_Ember', N, dict(EmissiveColor='w'), dict(ShadingModel='MSM_Unlit', BlendMode='BLEND_Additive', bUsedWithNiagaraSprites=True))
def haze():
    code = r'''float2 p = UV * 2 - 1; float m = pow(saturate(1 - dot(p, p)), 1.6); float2 n = Texture2DSample(Noise, NoiseSampler, UV * float2(.35, .22) + PR + float2(0, T * .55)).ra - .5; float2 k = Texture2DSample(Noise, NoiseSampler, UV * float2(.8, .5) + PR * 2 + float2(.03 * T, T * .9)).ra - .5; return float3((n + k * .5) * m * A * DF, 1);'''
    N = [('uv', 'TextureCoordinate', None, None), ('pc', 'ParticleColor', None, None), ('pr', 'ParticleRandom', None, None), ('t', 'Time', None, None), tobj('tZ', 'T_Noise', LIN), ('df', 'DepthFade', dict(FadeDistanceDefault=25.0), None), ('w', 'Custom', custom(code, ['UV', 'T', 'PR', 'Noise', 'A', 'DF'], 'CMOT_Float3'), dict(UV='uv', T='t', PR='pr', Noise='tZ', A='pc.A', DF='df')), ('o', 'Constant', dict(R=.004), None), ('z', 'Constant', dict(R=0), None), ('ior', 'ScalarParameter', scalar('Strength', 1.05), None)]
    build('M_FX_Haze', N, dict(EmissiveColor='z', Normal='w', Opacity='o', Refraction='ior'), dict(ShadingModel='MSM_Unlit', BlendMode='BLEND_Translucent', RefractionMethod='RM_PixelNormalOffset', bUsedWithNiagaraSprites=True))
CANDLE = wind.HLSL + r"""
float g = GUST(GU(O)); float ph = UV.y * 6.28 + O.x * .37 + O.y * .21; float t = UV.x; float s = sin(T * 9.1 + ph * 3) * .5 + sin(T * 17.3 + ph * 5) * .3 + sin(T * 3.7 + ph) * .5;
return (WD * (.5 + 2.6 * g) + float3(-WD.y, WD.x, 0) * s * .55) * t * t * Lean + float3(0, 0, -1) * t * (.9 * g + .35 * s) * Lean;
"""
def candle():
    """candle flames as little drops: bright heart, orange skin, blue foot. They lean, shrink and shiver in the gusts"""
    code = 'float nv = saturate(abs(dot(normalize(N), V))); float t = UV.x; float3 c = lerp(float3(1,.30,.045), float3(1,.72,.30), pow(nv, 1.5)); c = lerp(float3(.10,.22,1) * .35, c, smoothstep(.03, .26, t)); return c * (pow(nv, 1.2) * 1.0 + .10) * smoothstep(1.02, .72, t) * lerp(.35, 1, smoothstep(.08, .4, t)) * Gain * (.8 + .2 * F);'
    N = [('n', 'VertexNormalWS', None, None), ('v', 'CameraVectorWS', None, None), ('uv1', 'TextureCoordinate', dict(CoordinateIndex=1), None), ('t', 'Time', None, None), ('o', 'ObjectPositionWS', None, None), cp('FireFlicker'), ('g', 'ScalarParameter', scalar('Gain', 26), None), ('le', 'ScalarParameter', scalar('Lean', 1.0), None),
         ('w', 'Custom', custom(code, ['N', 'V', 'UV', 'Gain', 'F'], 'CMOT_Float3'), dict(N='n', V='v', UV='uv1', Gain='g', F='pFireFlicker')), ('p', 'Custom', custom(CANDLE, ['T', 'O', 'UV', 'Lean'], 'CMOT_Float3'), dict(T='t', O='o', UV='uv1', Lean='le'))]
    build('M_FX_Candle', N, dict(EmissiveColor='w', WorldPositionOffset='p'), dict(ShadingModel='MSM_Unlit', BlendMode='BLEND_Additive', TwoSided=False))
def glass():
    code = 'float4 a = Texture2DSample(Noise, NoiseSampler, WP.xz * 0 + UV * 2.3), b = Texture2DSample(Noise, NoiseSampler, UV * 7); float nv = saturate(abs(dot(N, V))); float soot = smoothstep(.35, .8, a.r * .7 + b.a * .3); return float3(1, .40, .10) * (.35 + .65 * nv) * lerp(1, .35, soot) * Gain * F;'
    N = [('n', 'VertexNormalWS', None, None), ('v', 'CameraVectorWS', None, None), ('uv', 'TextureCoordinate', None, None), ('wp', 'WorldPosition', None, None), tobj('tZ', 'T_Noise', LIN), cp('FireFlicker'), ('g', 'ScalarParameter', scalar('Gain', 2.6), None), ('w', 'Custom', custom(code, ['N', 'V', 'UV', 'WP', 'Noise', 'Gain', 'F'], 'CMOT_Float3'), dict(N='n', V='v', UV='uv', WP='wp', Noise='tZ', Gain='g', F='pFireFlicker'))]
    build('M_FX_LanternGlass', N, dict(EmissiveColor='w'), dict(ShadingModel='MSM_Unlit', BlendMode='BLEND_Additive', TwoSided=True))
CLOAKP = wind.HLSL + r"""
float b = UV.x * UV.x; float g = GUST(GU(O)); float ph = UV.y * 6.28; float wv = T * (5.5 + 5 * g + 4 * Sp) - UV.x * 5 + ph * 2;
return (WD * (4 + 34 * g) - float3(FX, FY, 0) * Sp * 30 + float3(0, 0, 1) * (7 * g + 6 * Sp + 3 * sin(wv * .7)) + normalize(VN) * sin(wv) * (1.5 + 5 * g + 3 * Sp) + float3(-WD.y, WD.x, 0) * sin(wv * .6 + 1) * (2 + 6 * g)) * b;
"""
def cloak():
    """heavy dark wool of the traveller: streams with the gusts and trails behind the walk (custom primitive data 0 speed, 1-2 heading)"""
    code = r"""float4 a = Texture2DSample(Noise, NoiseSampler, UV * float2(1.3, .8)), b = Texture2DSample(Noise, NoiseSampler, UV * 6), d = Texture2DSample(Noise, NoiseSampler, UV * 23); float w = sin(UV.x * 900) * sin(UV.y * 900);
float3 c = lerp(float3(.115,.094,.076), float3(.235,.195,.158), a.r * .7 + b.r * .4) * (.75 + .35 * d.a) * (1 + .12 * w) * VC.rgb; float wet = smoothstep(.55, 1, B.x + (a.g - .5) * .5); c *= lerp(1, .55, wet); float ice = smoothstep(.42, .75, b.r * .5 + d.a * .5) * (smoothstep(.55, .95, VN.z) * .75 + smoothstep(.86, 1.0, B.x) * .5); c = lerp(c, float3(.42,.46,.52), ice * .55); Rgh = lerp(lerp(.93, .62, wet), .55, ice * .5); return c;"""
    cpd = lambda k, i: (k, 'ScalarParameter', dict(ParameterName=k, DefaultValue=0.0, bUseCustomPrimitiveData=True, PrimitiveDataIndex=i, Group='Walk'), None)
    N = [('uv', 'TextureCoordinate', None, None), ('uv1', 'TextureCoordinate', dict(CoordinateIndex=1), None), ('vc', 'VertexColor', None, None), ('vn', 'VertexNormalWS', None, None), ('t', 'Time', None, None), ('o', 'ObjectPositionWS', None, None), tobj('tZ', 'T_Noise', LIN), cpd('Speed', 0), cpd('HeadX', 1), cpd('HeadY', 2), ('sp', 'Constant', dict(R=.25), None),
         ('w', 'Custom', custom(code, ['UV', 'B', 'VC', 'VN', 'Noise'], 'CMOT_Float3', [('Rgh', 'CMOT_Float1')]), dict(UV='uv', B='uv1', VC='vc', VN='vn', Noise='tZ')), ('p', 'Custom', custom(CLOAKP, ['T', 'O', 'UV', 'VN', 'Sp', 'FX', 'FY'], 'CMOT_Float3'), dict(T='t', O='o', UV='uv1', VN='vn', Sp='Speed', FX='HeadX', FY='HeadY'))]
    build('M_Traveller_Cloak', N, dict(BaseColor='w', Roughness='w.Rgh', Specular='sp', WorldPositionOffset='p'), dict(TwoSided=True, bUsedWithNanite=True))
def footprint():
    """one boot print pressed into the snow: decal, x along the foot"""
    code = r"""float2 p = (UV - .5) * float2(2, 2); p.x *= Side; float2 q = p; float so = length((q - float2(.02, -.34)) / float2(.52, .50)) - 1; float he = length((q - float2(-.02, .52)) / float2(.38, .34)) - 1; float d = min(so, he) + (Texture2DSample(Noise, NoiseSampler, UV * .6 + Side * .3).r - .5) * .28;
float in_ = smoothstep(.10, -.14, d); float rim = smoothstep(.34, .10, d) * (1 - in_); float e = .02; float2 g = 0; float dx = min(length((q + float2(e,0) - float2(.02, -.34)) / float2(.52, .50)), length((q + float2(e,0) - float2(-.02, .52)) / float2(.38, .34))) - 1, dy = min(length((q + float2(0,e) - float2(.02, -.34)) / float2(.52, .50)), length((q + float2(0,e) - float2(-.02, .52)) / float2(.38, .34))) - 1; float d0 = min(so, he); g = float2(dx - d0, dy - d0) / e;
float wall = smoothstep(.22, .02, d) * smoothstep(-.42, -.06, d); Nrm = normalize(float3(-g * wall * .9, 1)); Opc = saturate(in_ * .72) * Fade; return float3(.085,.080,.076);"""
    N = [('uv', 'TextureCoordinate', None, None), tobj('tZ', 'T_Noise', LIN), ('side', 'ScalarParameter', scalar('Side', 1), None), ('fade', 'DecalLifetimeOpacity', None, None), ('r', 'Constant', dict(R=.6), None), ('w', 'Custom', custom(code, ['UV', 'Noise', 'Side', 'Fade'], 'CMOT_Float3', [('Nrm', 'CMOT_Float3'), ('Opc', 'CMOT_Float1')]), dict(UV='uv', Noise='tZ', Side='side', Fade='fade'))]
    build('M_FX_Footprint', N, dict(BaseColor='w', Normal='w.Nrm', Opacity='w.Opc', Roughness='r'), dict(MaterialDomain='MD_DeferredDecal', BlendMode='BLEND_Translucent'))
    instance('MI_FX_Footprint_L', '/Game/Materials/M_FX_Footprint.M_FX_Footprint', {'Side': -1})
if __name__ == '__main__':
    for k in sys.argv[1:]: globals()[k]()
