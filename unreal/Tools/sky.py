"""Blue-hour sky dome: painted gradient, last orange light on the horizon, clouds from the CC0 dusk sky."""
from mat import *
SKY = r'''
float3 d = normalize(WP - Cam); float e = d.z; float2 h = normalize(d.xy + 1e-5); float g = saturate(dot(h, normalize(Glow.xy)));
float2 uv = float2(atan2(d.y, d.x) / 6.2831853 + .5 + Spin, acos(clamp(e, -1, 1)) / 3.14159265); float3 hd = Texture2DSampleLevel(Sky, SkySampler, uv, 0).rgb;
float cl = saturate(log2(dot(hd, float3(.3,.55,.15)) * 2.2 + 1.0));
float3 zen = float3(.012,.042,.062), mid = float3(.032,.092,.122), hor = float3(.115,.165,.19);
float3 c = lerp(hor, mid, smoothstep(-.02, .22, e)); c = lerp(c, zen, smoothstep(.12, .8, e));
float bank = smoothstep(.25, .75, cl) * smoothstep(-.02, .1, e); c *= lerp(.62, 1.35, bank);
float2 q = uv * float2(7, 26); float st = Texture2DSampleLevel(Noise, NoiseSampler, q * float2(.35, .5) + .1, 1).r * .6 + Texture2DSampleLevel(Noise, NoiseSampler, q * float2(.9, 1.7), 1).r * .4;
float band = exp(-pow((e - .15) / .085, 2)) * pow(g, 5); c += Warm.rgb * band * (.35 + 1.5 * smoothstep(.42, .75, st)); c += float3(.10,.055,.04) * exp(-abs(e) * 5) * pow(g, 2);
c *= lerp(1, .55, smoothstep(.35, .7, st) * smoothstep(.02, .2, e) * (1 - .6 * g));
return lerp(c, float3(.055,.085,.105), smoothstep(.01, -.08, e)) * Gain;
'''
build('M_Sky', [('wp', 'WorldPosition', None, None), ('cam', 'CameraPositionWS', None, None), ('tS', 'TextureObject', dict(Texture={'refPath': tex('T_Sky_Dusk')}, SamplerType='SAMPLERTYPE_LinearColor'), None), ('tN', 'TextureObject', dict(Texture={'refPath': tex('T_Noise')}, SamplerType='SAMPLERTYPE_LinearColor'), None),
  ('glow', 'VectorParameter', vector('Glow Direction', (.62, -.78, 0)), None), ('warm', 'VectorParameter', vector('Horizon Fire', (1.9, .62, .17)), None), ('gain', 'ScalarParameter', scalar('Gain', .085), None), ('spin', 'ScalarParameter', scalar('Spin', .1), None),
  ('s', 'Custom', custom(SKY, ['WP', 'Cam', 'Sky', 'Noise', 'Glow', 'Warm', 'Gain', 'Spin'], 'CMOT_Float3'), dict(WP='wp', Cam='cam', Sky='tS', Noise='tN', Glow='glow', Warm='warm', Gain='gain', Spin='spin'))], dict(EmissiveColor='s'), dict(ShadingModel='MSM_Unlit', TwoSided=True, bIsSky=True))
