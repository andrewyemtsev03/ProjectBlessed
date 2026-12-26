"""Shrine surface materials. MF_ShrineWeather works on any mesh: give it the bare material, it adds snow, frost, melt and glaze."""
import json, sys; from mat import *
AT = 'editor_toolset.toolsets.asset.AssetTools'; OT = 'editor_toolset.toolsets.object.ObjectTools'; MT = 'editor_toolset.toolsets.material.MaterialTools'
MPC = '/Game/Materials/MPC_Shrine.MPC_Shrine'
def lc(v): return dict(R=v[0], G=v[1], B=v[2], A=v[3])
VEC = dict(Heat0=(-680, -570, 30, 470), GlazeA=(-520, -330, 0, 150), GlazeB=(120, 70, 0, 95), WindDir=(.93, .30, -.18, 1), SnowTint=(.70, .705, .73, 1))
SCA = dict(Snow=.69, Frost=.55, Wind=1.0, Gust=.0, FireFlicker=1.0)
def mpc():
    if not ue.call(AT, 'exists', dict(path='/Game/Materials/MPC_Shrine')): ue.call(MT, 'create_parameter_collection', dict(folder_path='/Game/Materials', asset_name='MPC_Shrine'))
    v = dict(VectorParameters=[dict(ParameterName=k, DefaultValue=lc(x)) for k, x in VEC.items()], ScalarParameters=[dict(ParameterName=k, DefaultValue=x) for k, x in SCA.items()])
    print('mpc', ue.call(OT, 'set_properties', dict(instance={'refPath': MPC}, values=json.dumps(v)))); ue.call(AT, 'save_assets', dict(asset_paths=['/Game/Materials/MPC_Shrine']))
def cp(n): return ('p' + n, 'CollectionParameter', dict(Collection={'refPath': MPC}, ParameterName=n), None)
def tobj(k, t, s='SAMPLERTYPE_Color', param=None):
    d = dict(Texture={'refPath': tex(t)}, SamplerType=s)
    if param: d['ParameterName'] = param; d['Group'] = 'Textures'
    return (k, 'TextureObjectParameter' if param else 'TextureObject', d, None)
LIN = 'SAMPLERTYPE_LinearColor'; NOR = 'SAMPLERTYPE_Normal'; MSK = 'SAMPLERTYPE_Masks'; ALP = 'SAMPLERTYPE_Alpha'

ROCK = r'''
// biplanar projection: the two best-facing world planes, analytic gradients (safe for Nanite)
float3 p = WP / Tile, dx = DX / Tile, dy = DY / Tile, n = abs(VN);
float wob = (Texture2DSampleGrad(Noise, NoiseSampler, WP.xy / 900 + WP.z / 1300, DX.xy / 900, DY.xy / 900).r - .5); p += wob * .10;
int3 ma = (n.x > n.y && n.x > n.z) ? int3(0,1,2) : (n.y > n.z) ? int3(1,2,0) : int3(2,0,1);
int3 mi = (n.x < n.y && n.x < n.z) ? int3(0,1,2) : (n.y < n.z) ? int3(1,2,0) : int3(2,0,1);
int3 me = int3(3,3,3) - mi - ma;
// keep v pointing down on walls: plane axes are (u, v)
int au = ma.x == 0 ? 1 : 0, av = ma.x == 2 ? 1 : 2, bu = me.x == 0 ? 1 : 0, bv = me.x == 2 ? 1 : 2;
float sa = av == 2 ? -1 : 1, sb = bv == 2 ? -1 : 1;
float2 ua = float2(p[au], sa * p[av]), uax = float2(dx[au], sa * dx[av]), uay = float2(dy[au], sa * dy[av]);
float2 ub = float2(p[bu], sb * p[bv]) + .37, ubx = float2(dx[bu], sb * dx[bv]), uby = float2(dy[bu], sb * dy[bv]);
float2 w = saturate((float2(n[ma.x], n[me.x]) - .5773) / (1 - .5773)); w = pow(w, 1.4) + 1e-4; w /= w.x + w.y;
float4 ca = Texture2DSampleGrad(Col, ColSampler, ua, uax, uay), cb = Texture2DSampleGrad(Col, ColSampler, ub, ubx, uby);
float4 ra = Texture2DSampleGrad(Arm, ArmSampler, ua, uax, uay), rb = Texture2DSampleGrad(Arm, ArmSampler, ub, ubx, uby);
float ha = Texture2DSampleGrad(Hgt, HgtSampler, ua, uax, uay).a, hb = Texture2DSampleGrad(Hgt, HgtSampler, ub, ubx, uby).a;
float2 hw = w + float2(ha, hb) * .35 * step(.02, w); hw = max(hw - (max(hw.x, hw.y) - .22), 0); w = hw / (hw.x + hw.y);
float2 na = Texture2DSampleGrad(Nor, NorSampler, ua, uax, uay).xy * 2 - 1, nb = Texture2DSampleGrad(Nor, NorSampler, ub, ubx, uby).xy * 2 - 1;
float3 bend = 0; bend[au] += na.x * w.x; bend[av] += sa * na.y * w.x; bend[bu] += nb.x * w.y; bend[bv] += sb * nb.y * w.y;
float3 c = ca.rgb * w.x + cb.rgb * w.y; float3 arm = ra.rgb * w.x + rb.rgb * w.y; H = ha * w.x + hb * w.y;
// second, much larger scan breaks the repeat; strata and stains change the tone
float2 um = float2(p[au], sa * p[av]) * .23 + .11; float3 m = Texture2DSampleGrad(Mac, MacSampler, um, uax * .23, uay * .23).rgb; float2 mn = Texture2DSampleGrad(MacN, MacNSampler, um, uax * .23, uay * .23).xy * 2 - 1;
bend[au] += mn.x * .55 * MacroN; bend[av] += sa * mn.y * .55 * MacroN;
float lum = dot(m, float3(.3,.6,.1)); c = lerp(c, dot(c, float3(.3,.6,.1)), Desat); c *= lerp(1, clamp(lum / .13, .35, 1.9), .7);
float2 q = WP.xy / 1700 + WP.z / 2300; float4 big = Texture2DSampleGrad(Noise, NoiseSampler, q, DX.xy / 1700, DY.xy / 1700); c *= lerp(.68, 1.3, big.r);
// lichen: small ochre and pale grey crusts, as on the reference sheets
float4 l1 = Texture2DSampleGrad(Noise, NoiseSampler, ua * Tile / 62, uax * Tile / 62, uay * Tile / 62), l2 = Texture2DSampleGrad(Noise, NoiseSampler, ua * Tile / 240, uax * Tile / 240, uay * Tile / 240);
float li = smoothstep(.70, .80, l1.r * .72 + l1.a * .28) * smoothstep(.45, .8, l2.r) * Lichen; c = lerp(c, lerp(float3(.30,.155,.035), float3(.27,.27,.235), step(.5, l2.g * .5 + big.r * .5)) * (.6 + .8 * l1.a), li * .8);
Nrm = normalize(VN + bend * NStr); Rgh = lerp(saturate(arm.g), .92, li); AO = arm.r; return c * Tint;
'''
WEATHER = r'''
float3 up = float3(0,0,1); float k = NScale;
#define N2(d) Texture2DSampleGrad(Noise, NoiseSampler, WP.xy / (d * k), DX.xy / (d * k), DY.xy / (d * k))
float4 a = N2(610), b = N2(137); float nz = a.r * .6 + b.r * .4;                       // 0..1
// ---- heat: 1 = everything melted, slush ring, then cold
float3 hd = WP - Heat.xyz; hd.z *= 1.25; float hr = length(hd) / Heat.w + (nz - .5) * .50 + (b.a - .5) * .07;
float melt = 1 - smoothstep(.80, .98, hr); float slush = smoothstep(.70, .9, hr) * (1 - smoothstep(1.0, 1.22, hr));
// ---- wind-swept, iced strip (bridge)
float3 gd = GB.xyz - GA.xyz; float gt = saturate(dot(WP - GA.xyz, gd) / dot(gd, gd)); float gr = length((WP - GA.xyz - gd * gt).xy) / lerp(GA.w, GB.w, gt) + (nz - .5) * 1.0;
float glaze = (1 - smoothstep(.65, 1.1, gr)) * step(abs(WP.z - GA.z), 60) * smoothstep(.6, .9, VN.z);
// ---- where snow rests: up-facing, drifted by wind, first in the hollows of the stone
float face = lerp(VN.z, NW.z, .30) + .16 * dot(VN, -Wind.xyz) * (1 - abs(VN.z));
float s = face + (nz - .5) * .55 - (H - .5) * .34 - (1 - AO) * -.12 + (Snow - .5) * .9 + Bias;
float cov = smoothstep(.62, .80, s) * smoothstep(.15, .45, VN.z + .1); float thick = smoothstep(.62, 1.25, s);
cov *= 1 - melt; cov *= 1 - glaze * .92; thick *= (1 - melt) * (1 - glaze); float dust = smoothstep(.40, .78, s) * (1 - melt) * .55;
// ---- snow
#define SN(t, d) (Texture2DSampleGrad(t, t##Sampler, WP.xy / (d * k), DX.xy / (d * k), DY.xy / (d * k)).xy * 2 - 1)
float2 sn = SN(SnowN, 236) * .85 + SN(CrustN, 71) * .55 + SN(SnowN, 1130) * .8; float3 side = float3(SN(CrustN, 83), 0) * .4;
float3 sN = normalize(lerp(VN, up, .35 * thick) + float3(sn, 0) * .62 + side * (1 - VN.z));
float sl = dot(Texture2DSampleGrad(SnowC, SnowCSampler, WP.xy / (236 * k), DX.xy / (236 * k), DY.xy / (236 * k)).rgb, .333); float3 sC = STint.rgb * clamp(.86 + (sl - .62) * .55, .55, 1) * lerp(.80, 1, saturate(thick * 1.4));
// ---- sparkle: single crystals that catch the light as the camera moves
float3 cell = floor(WP / .55); float3 r3 = frac(sin(float3(dot(cell, float3(127.1,311.7,74.7)), dot(cell, float3(269.5,183.3,246.1)), dot(cell, float3(113.5,271.9,124.6)))) * 43758.5453);
float px = length(DX) + length(DY); float sp = step(.972, r3.x) * saturate(1.6 - px / .9); float3 spN = normalize(sN + (r3 - .5) * 1.5);
// ---- bare stone under it: frost, wet, puddles
float3 c = BC; float3 n = NW; float r = Ro;
float cold = 1 - saturate(melt + slush); float fr = Frost * cold * saturate(.25 + .55 * smoothstep(-.2, .8, VN.z) + .4 * smoothstep(.35, .75, nz)) * smoothstep(.28, .72, b.a * .55 + H * .45); c = lerp(c, float3(.46,.53,.62), fr * .52); r = lerp(r, .62, fr); c = lerp(c, sC * .8, dust * smoothstep(.62, .30, H + (b.a - .5) * .3));
float wet = saturate(melt + slush * .8); float up01 = smoothstep(.35, .85, VN.z); c *= lerp(1, lerp(.62, .42, up01), wet * (1 - Me)); r = lerp(r, max(r * lerp(.80, .42, up01), .16), wet);
float pud = max(wet * smoothstep(.40, .60, nz * .75 + (1 - H) * .42) * smoothstep(.86, .97, VN.z), glaze * smoothstep(.25, .6, nz * .7 + (1 - H) * .5));
n = normalize(lerp(n, VN + float3(SN(CrustN, 190), 0) * .035, pud * .93)); r = lerp(r, lerp(.035, .11, glaze), pud); c *= lerp(1, .74, pud); c = lerp(c, float3(.10,.15,.19), glaze * .35);
// ---- slush: grey, soaked, half transparent snow
float sm = slush * smoothstep(.30, .62, s * .6 + nz * .5); c = lerp(c, sC * .34, sm * .75); r = lerp(r, .22, sm * .7); n = normalize(lerp(n, sN, sm * .6));
Nrm = normalize(lerp(n, lerp(sN, spN, sp), cov)); Rgh = lerp(r, lerp(.72, .16, sp), cov); Met = Me * (1 - cov) * (1 - fr * .5);
Spc = lerp(lerp(.5, .30, wet), lerp(.35, .9, sp), cov); Aoc = lerp(AO, lerp(AO, 1, .7), cov); Cov = cov;
SSS = sC * float3(.55,.74,1.0) * cov; Opc = lerp(1, .55, cov); return lerp(c, sC, cov);
'''
DISP = r'''
float k = NScale; float4 a = Texture2DSampleLevel(Noise, NoiseSampler, WP.xy / (610 * k), 1), b = Texture2DSampleLevel(Noise, NoiseSampler, WP.xy / (137 * k), 2); float nz = a.r * .6 + b.r * .4;
float3 n = abs(VN); float2 u = n.z > n.x && n.z > n.y ? WP.xy : n.x > n.y ? float2(WP.y, -WP.z) : float2(WP.x, -WP.z); float h = Texture2DSampleLevel(Hgt, HgtSampler, u / Tile, 2).a;
float3 hd = WP - Heat.xyz; hd.z *= 1.25; float melt = 1 - smoothstep(.72, 1.05, length(hd) / Heat.w + (nz - .5) * .5);
float s = VN.z + (nz - .5) * .55 - (h - .5) * .30 + (Snow - .5) * .9 + Bias; float t = smoothstep(.64, 1.2, s) * (1 - melt) * smoothstep(.2, .5, VN.z);
float sh = Texture2DSampleLevel(SnowH, SnowHSampler, WP.xy / (236 * k), 2).a;
return saturate(.30 + (h - .5) * Rock * (1 - t) + t * (SnowDepth + (sh - .5) * .22 + (a.r - .5) * .3));
'''
def fin(n, t, i): return (n, 'FunctionInput', dict(InputName=n, InputType='FunctionInput_' + t, SortPriority=i, bUsePreviewValueAsDefault=True), None)
def fout(n, src, i): return ('o' + n, 'FunctionOutput', dict(OutputName=n, SortPriority=i), {'': src})
GEO = [('wp', 'WorldPosition', None, None), ('dx', 'DDX', None, {'': 'wp'}), ('dy', 'DDY', None, {'': 'wp'}), ('vn', 'VertexNormalWS', None, None)]
def functions():
    ins = ['WP', 'DX', 'DY', 'VN', 'BC', 'NW', 'Ro', 'AO', 'H', 'Me', 'Bias', 'NScale', 'Heat', 'GA', 'GB', 'Wind', 'STint', 'Snow', 'Frost', 'Noise', 'SnowN', 'SnowC', 'CrustN']
    ex = [('Nrm', 'CMOT_Float3'), ('Rgh', 'CMOT_Float1'), ('Met', 'CMOT_Float1'), ('Spc', 'CMOT_Float1'), ('Aoc', 'CMOT_Float1'), ('Cov', 'CMOT_Float1'), ('SSS', 'CMOT_Float3'), ('Opc', 'CMOT_Float1')]
    N = GEO + [fin('BaseColor', 'Vector3', 0), fin('NormalWS', 'Vector3', 1), fin('Roughness', 'Scalar', 2), fin('Occlusion', 'Scalar', 3), fin('Height', 'Scalar', 4), fin('Metallic', 'Scalar', 5), fin('SnowBias', 'Scalar', 6), fin('NoiseScale', 'Scalar', 7)]
    N += [cp(x) for x in ('Heat0', 'GlazeA', 'GlazeB', 'WindDir', 'SnowTint', 'Snow', 'Frost')] + [tobj('tNo', 'T_Noise', LIN), tobj('tSN', 'T_Snow_N', NOR), tobj('tSC', 'T_Snow_C'), tobj('tCN', 'T_Crust_N', NOR)]
    src = dict(WP='wp', DX='dx', DY='dy', VN='vn', BC='BaseColor', NW='NormalWS', Ro='Roughness', AO='Occlusion', H='Height', Me='Metallic', Bias='SnowBias', NScale='NoiseScale', Heat='pHeat0', GA='pGlazeA', GB='pGlazeB', Wind='pWindDir', STint='pSnowTint', Snow='pSnow', Frost='pFrost', Noise='tNo', SnowN='tSN', SnowC='tSC', CrustN='tCN')
    N += [('w', 'Custom', custom(WEATHER, ins, 'CMOT_Float3', ex), src)]
    N += [fout('BaseColor', 'w', 0)] + [fout(n, 'w.' + e, i + 1) for i, (n, e) in enumerate((('NormalWS', 'Nrm'), ('Roughness', 'Rgh'), ('Metallic', 'Met'), ('Specular', 'Spc'), ('Occlusion', 'Aoc'), ('SnowCover', 'Cov'), ('Subsurface', 'SSS'), ('Opacity', 'Opc')))]
    build('MF_ShrineWeather', N, fn=True, props=dict(Description='Snow, frost, melt ring, slush and ice glaze for any mesh. Feed the bare material.', bExposeToLibrary=True))
WF = {'refPath': '/Game/Materials/MF_ShrineWeather.MF_ShrineWeather'}
BASE = dict(ShadingModel='MSM_Subsurface', bTangentSpaceNormal=False, bUsedWithNanite=True, bUsedWithInstancedStaticMeshes=True, bUsedWithStaticLighting=False)
def weather_out(): return dict(BaseColor='wf.BaseColor', Normal='wf.NormalWS', Roughness='wf.Roughness', Metallic='wf.Metallic', Specular='wf.Specular', AmbientOcclusion='wf.Occlusion', SubsurfaceColor='wf.Subsurface', Opacity='wf.Opacity')
def disp_nodes(hgt):
    return [('sdepth', 'ScalarParameter', scalar('SnowDepth', .42, 'Relief'), None), ('srock', 'ScalarParameter', scalar('StoneRelief', .28, 'Relief'), None), tobj('tSH', 'T_Snow_H', ALP), tobj('tNo2', 'T_Noise', LIN)] + [cp(x) for x in ('Heat0', 'Snow')] + [('dsp', 'Custom', custom(DISP, ['WP', 'VN', 'Hgt', 'SnowH', 'Noise', 'Tile', 'Heat', 'Snow', 'Bias', 'NScale', 'SnowDepth', 'Rock'], 'CMOT_Float1'), dict(WP='wp', VN='vn', Hgt=hgt, SnowH='tSH', Noise='tNo2', Tile='tile', Heat='pHeat0', Snow='pSnow', Bias='bias', NScale='nsc', SnowDepth='sdepth', Rock='srock'))]
def world(name, tess):
    N = GEO + [tobj('col', 'T_RockA_C', param='Color'), tobj('nor', 'T_RockA_N', NOR, 'Normal'), tobj('arm', 'T_RockA_M', MSK, 'AO Rough'), tobj('hgt', 'T_RockA_H', ALP, 'Height'), tobj('mac', 'T_RockB_C', param='Macro Color'), tobj('macn', 'T_RockB_N', NOR, 'Macro Normal'), tobj('noi', 'T_Noise', LIN),
        ('tile', 'ScalarParameter', scalar('Tile cm', 230), None), ('nstr', 'ScalarParameter', scalar('Normal Strength', 1.0), None), ('macs', 'ScalarParameter', scalar('Macro Normal', 1.0), None), ('des', 'ScalarParameter', scalar('Desaturate', .35), None), ('lic', 'ScalarParameter', scalar('Lichen', .6), None), ('tint', 'VectorParameter', vector('Tint', (1, 1, 1)), None),
        ('bias', 'ScalarParameter', scalar('Snow Bias', 0), None), ('nsc', 'ScalarParameter', scalar('Snow Noise Scale', 1), None), ('zero', 'Constant', dict(R=0), None)]
    N += [('rk', 'Custom', custom(ROCK, ['WP', 'DX', 'DY', 'VN', 'Tile', 'Col', 'Nor', 'Arm', 'Hgt', 'Mac', 'MacN', 'Noise', 'NStr', 'MacroN', 'Desat', 'Lichen', 'Tint'], 'CMOT_Float3', [('Nrm', 'CMOT_Float3'), ('Rgh', 'CMOT_Float1'), ('AO', 'CMOT_Float1'), ('H', 'CMOT_Float1')]),
           dict(WP='wp', DX='dx', DY='dy', VN='vn', Tile='tile', Col='col', Nor='nor', Arm='arm', Hgt='hgt', Mac='mac', MacN='macn', Noise='noi', NStr='nstr', MacroN='macs', Desat='des', Lichen='lic', Tint='tint')),
          ('wf', 'MaterialFunctionCall', dict(MaterialFunction=WF), dict(BaseColor='rk', NormalWS='rk.Nrm', Roughness='rk.Rgh', Occlusion='rk.AO', Height='rk.H', Metallic='zero', SnowBias='bias', NoiseScale='nsc'))]
    o = weather_out(); p = dict(BASE)
    if tess:      # the editor tool cannot reach the Displacement output directly, a Make Material Attributes node can
        N += disp_nodes('hgt'); o['Displacement'] = 'dsp'; N.append(('mk', 'MakeMaterialAttributes', None, o)); o = dict(MaterialAttributes='mk'); p.update(bUseMaterialAttributes=True, bEnableTessellation=True, DisplacementScaling=dict(Magnitude=14.0, Center=.30))
    build(name, N, o, p)
def metal():
    code = ROCK.replace('return c * Tint;', 'float ru = smoothstep(.42, .7, big.r * .5 + l2.r * .5); Rgh = lerp(.38 + .25 * l1.r, .86, ru); Met = lerp(.92, .25, ru); return lerp(float3(.075,.075,.08) * (.6 + .8 * lum / .13 * .5), float3(.13,.052,.022) * (.5 + l1.r), ru) * Tint;')
    N = GEO + [tobj('col', 'T_RockA_C'), tobj('nor', 'T_Lichen_N', NOR), tobj('arm', 'T_RockA_M', MSK), tobj('hgt', 'T_RockA_H', ALP), tobj('mac', 'T_RockB_C'), tobj('macn', 'T_RockB_N', NOR), tobj('noi', 'T_Noise', LIN)]
    N += [(k, 'Constant', dict(R=v), None) for k, v in (('tile', 60), ('nstr', .55), ('macs', 0), ('des', 1), ('lic', 0), ('one', 1))] + [('tint', 'VectorParameter', vector('Tint', (1, 1, 1)), None), ('bias', 'ScalarParameter', scalar('Snow Bias', -.12), None)]
    N += [('rk', 'Custom', custom(code, ['WP', 'DX', 'DY', 'VN', 'Tile', 'Col', 'Nor', 'Arm', 'Hgt', 'Mac', 'MacN', 'Noise', 'NStr', 'MacroN', 'Desat', 'Lichen', 'Tint'], 'CMOT_Float3', [('Nrm', 'CMOT_Float3'), ('Rgh', 'CMOT_Float1'), ('AO', 'CMOT_Float1'), ('H', 'CMOT_Float1'), ('Met', 'CMOT_Float1')]),
           dict(WP='wp', DX='dx', DY='dy', VN='vn', Tile='tile', Col='col', Nor='nor', Arm='arm', Hgt='hgt', Mac='mac', MacN='macn', Noise='noi', NStr='nstr', MacroN='macs', Desat='des', Lichen='lic', Tint='tint')),
          ('wf', 'MaterialFunctionCall', dict(MaterialFunction=WF), dict(BaseColor='rk', NormalWS='rk.Nrm', Roughness='rk.Rgh', Occlusion='one', Height='rk.H', Metallic='rk.Met', SnowBias='bias', NoiseScale='one'))]
    build('M_Shrine_Iron', N, weather_out(), dict(BASE))
def prop():
    # for finished models with their own UVs: Base Color, Normal (OpenGL green by default), ORM (occlusion, roughness, metal). Same snow, frost, melt and glaze as the blockout stone
    def smp(k, t, st, n): return (k, 'TextureSampleParameter2D', dict(Texture={'refPath': tex(t)}, SamplerType=st, ParameterName=n, Group='Textures'), None)
    N = [smp('bc', 'T_Lichen_C', 'SAMPLERTYPE_Color', 'Base Color'), smp('nm', 'T_Lichen_N', NOR, 'Normal'), smp('orm', 'T_Lichen_M', MSK, 'ORM'), ('tint', 'VectorParameter', vector('Tint', (1, 1, 1)), None), ('flip', 'ScalarParameter', scalar('OpenGL Normal', 1), None), ('ns', 'ScalarParameter', scalar('Normal Strength', 1), None), ('ra', 'ScalarParameter', scalar('Roughness Scale', 1), None), ('bias', 'ScalarParameter', scalar('Snow Bias', 0), None), ('nsc', 'ScalarParameter', scalar('Snow Noise Scale', 1), None),
         ('col', 'Multiply', None, {'A': 'bc', 'B': 'tint'}), ('nf', 'Custom', custom('return normalize(float3(N.x * S, N.y * S * lerp(1, -1, F), N.z));', ['N', 'F', 'S'], 'CMOT_Float3'), dict(N='nm', F='flip', S='ns')), ('nw', 'Transform', dict(TransformSourceType='TRANSFORMSOURCE_Tangent', TransformType='TRANSFORM_World'), {'': 'nf'}), ('ro', 'Multiply', None, {'A': 'orm.G', 'B': 'ra'}),
         ('wf', 'MaterialFunctionCall', dict(MaterialFunction=WF), dict(BaseColor='col', NormalWS='nw', Roughness='ro', Occlusion='orm.R', Height='orm.R', Metallic='orm.B', SnowBias='bias', NoiseScale='nsc'))]
    build('M_Shrine_Prop', N, weather_out(), dict(BASE)); build('M_Shrine_Prop_TwoSided', N, weather_out(), dict(BASE, TwoSided=True))
S = dict(prop=prop, functions=functions, mpc=mpc, world=lambda: world('M_Shrine_World', True), flat=lambda: world('M_Shrine_World_Flat', False), metal=metal)
if __name__ == '__main__':
    for k in sys.argv[1:]: S[k]()
