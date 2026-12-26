"""Shrine surface materials. MF_ShrineWeather works on any mesh: give it the bare material, it adds snow, frost, melt and glaze."""
import json, sys; from mat import *
import stage as ST, wind
AT = 'editor_toolset.toolsets.asset.AssetTools'; OT = 'editor_toolset.toolsets.object.ObjectTools'; MT = 'editor_toolset.toolsets.material.MaterialTools'
MPC = '/Game/Materials/MPC_Shrine.MPC_Shrine'
def lc(v): return dict(r=v[0], g=v[1], b=v[2], a=v[3])
NH = 16; HEATV = {f'Heat{i + 1}': h for i, h in enumerate((list(ST.HEATS) + [(0, 0, -99999, 1)] * NH)[:NH])}
VEC = dict(Heat0=ST.HEAT0, GlazeA=(-560, -350, 0, 175), GlazeB=(330, 206, 0, 120), WindDir=(*wind.DIR, -.18, 1), SnowTint=(.74, .76, .80, 1), **HEATV)
SCA = dict(Snow=.66, Frost=.55, Wind=1.0, Gust=.0, FireFlicker=1.0)
def mpc():
    if not ue.call(AT, 'exists', dict(path='/Game/Materials/MPC_Shrine')): ue.call(MT, 'create_parameter_collection', dict(folder_path='/Game/Materials', asset_name='MPC_Shrine'))
    get = lambda: json.loads(ue.call(OT, 'get_properties', dict(instance={'refPath': MPC}, properties=['VectorParameters', 'ScalarParameters']))); put = lambda **k: ue.call(OT, 'set_properties', dict(instance={'refPath': MPC}, values=json.dumps(k)))
    # the tool only accepts one kind of change at a time: first new entries at the end, one by one, then the values
    for f, want, conv in (('VectorParameters', VEC, lc), ('ScalarParameters', SCA, float)):
        have = get()[f]
        for n in [k for k in want if k not in [e['parameterName'] for e in have]]:
            e = dict(have[-1]); e.pop('id', None); e.update(parameterName=n, defaultValue=conv(want[n])); put(**{f: have + [e]}); have = get()[f]
        for e in have: e['defaultValue'] = conv(want[e['parameterName']]) if e['parameterName'] in want else e['defaultValue']
        put(**{f: have}); have = get()[f]; print(f, len(have), 'ids distinct', len({json.dumps(e.get('id')) for e in have}) == len(have))
    ue.call(AT, 'save_assets', dict(asset_paths=['/Game/Materials/MPC_Shrine']))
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
float3 hd = WP - Heat.xyz; hd.z *= 1.25; float hr = length(hd) / Heat.w; float4 HL[NHEAT] = { HLIST };
[unroll] for (int hi = 0; hi < NHEAT; hi++) { hd = WP - HL[hi].xyz; hd.z *= 1.25; hr = min(hr, length(hd) / HL[hi].w); } hr += (nz - .5) * .50 + (b.a - .5) * .07;
float melt = 1 - smoothstep(.80, .98, hr); float slush = smoothstep(.70, .9, hr) * (1 - smoothstep(1.0, 1.22, hr));
// ---- wind-swept, iced strip (bridge)
float3 gd = GB.xyz - GA.xyz; float gt = saturate(dot(WP - GA.xyz, gd) / dot(gd, gd)); float gr = length((WP - GA.xyz - gd * gt).xy) / lerp(GA.w, GB.w, gt) + (nz - .5) * 1.0;
float glaze = (1 - smoothstep(.65, 1.1, gr)) * step(abs(WP.z - GA.z), 60) * smoothstep(.6, .9, VN.z);
// ---- where snow rests: up-facing, drifted by wind, first in the hollows of the stone
float face = lerp(VN.z, NW.z, .30) + .16 * dot(VN, -Wind.xyz) * (1 - abs(VN.z));
float s = face + (nz - .5) * .30 - (H - .5) * .30 + (1 - AO) * .10 + (b.a - .5) * .06 + (Snow - .5) * .9 + Bias;
float cov = smoothstep(.60, .86, s) * smoothstep(.15, .45, VN.z + .1); float thick = smoothstep(.66, 1.25, s);
cov *= 1 - melt; cov *= 1 - glaze * .92; thick *= (1 - melt) * (1 - glaze); float dust = smoothstep(.40, .78, s) * (1 - melt) * .55;
// ---- snow
#define SN(t, d) (Texture2DSampleGrad(t, t##Sampler, WP.xy / (d * k), DX.xy / (d * k), DY.xy / (d * k)).xy * 2 - 1)
float2 sn = SN(SnowN, 236) * .85 + SN(CrustN, 71) * .55 + SN(SnowN, 1130) * .8; float3 side = float3(SN(CrustN, 83), 0) * .4;
float3 sN = normalize(lerp(VN, up, .35 * thick) + float3(sn, 0) * .62 + side * (1 - VN.z));
float sl = dot(Texture2DSampleGrad(SnowC, SnowCSampler, WP.xy / (236 * k), DX.xy / (236 * k), DY.xy / (236 * k)).rgb, .333); float3 sC = STint.rgb * clamp(.86 + (sl - .62) * .55, .55, 1) * lerp(.80, 1, saturate(thick * 1.4));
// ---- sparkle: single crystals that catch the light as the camera moves
float px = length(DX) + length(DY); float cz = exp2(ceil(log2(max(px * .8, .45)))); float3 cell = floor(WP / cz); float3 r3 = frac(sin(float3(dot(cell, float3(127.1,311.7,74.7)), dot(cell, float3(269.5,183.3,246.1)), dot(cell, float3(113.5,271.9,124.6)))) * 43758.5453);
float sp = step(.985, r3.x) * saturate(1.5 - px / 4); float3 spN = normalize(sN + (r3 - .5) * 1.5);
// ---- bare stone under it: frost, wet, puddles
float3 c = BC; float3 n = NW; float r = Ro;
float cold = 1 - saturate(melt + slush); float fr = Frost * cold * saturate(.25 + .55 * smoothstep(-.2, .8, VN.z) + .4 * smoothstep(.35, .75, nz)) * smoothstep(.28, .72, b.a * .55 + H * .45) * (1 - glaze * .92); dust *= 1 - glaze * .9; c = lerp(c, float3(.46,.53,.62), fr * .52); r = lerp(r, .62, fr); c = lerp(c, sC * .8, dust * smoothstep(.62, .30, H + (b.a - .5) * .3));
float wet = saturate(melt + slush * .8); float up01 = smoothstep(.35, .85, VN.z); c *= lerp(1, lerp(.62, .42, up01), wet * (1 - Me)); r = lerp(r, max(r * lerp(.80, .42, up01), .16), wet);
float pud = max(wet * smoothstep(.40, .60, nz * .75 + (1 - H) * .42) * smoothstep(.86, .97, VN.z), glaze * smoothstep(.25, .6, nz * .7 + (1 - H) * .5));
n = normalize(lerp(n, VN + float3(SN(CrustN, 190), 0) * .035, pud * .93)); r = lerp(r, lerp(.035, .11, glaze), pud); c *= lerp(1, .74, pud); c *= lerp(1, .50, glaze); r = lerp(r, max(r * .40, .17), glaze * (1 - pud) * .9);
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
    ins = ['WP', 'DX', 'DY', 'VN', 'BC', 'NW', 'Ro', 'AO', 'H', 'Me', 'Bias', 'NScale', 'Heat', 'GA', 'GB', 'Wind', 'STint', 'Snow', 'Frost', 'Noise', 'SnowN', 'SnowC', 'CrustN'] + list(HEATV)
    ex = [('Nrm', 'CMOT_Float3'), ('Rgh', 'CMOT_Float1'), ('Met', 'CMOT_Float1'), ('Spc', 'CMOT_Float1'), ('Aoc', 'CMOT_Float1'), ('Cov', 'CMOT_Float1'), ('SSS', 'CMOT_Float3'), ('Opc', 'CMOT_Float1')]
    N = GEO + [fin('BaseColor', 'Vector3', 0), fin('NormalWS', 'Vector3', 1), fin('Roughness', 'Scalar', 2), fin('Occlusion', 'Scalar', 3), fin('Height', 'Scalar', 4), fin('Metallic', 'Scalar', 5), fin('SnowBias', 'Scalar', 6), fin('NoiseScale', 'Scalar', 7)]
    N += [cp(x) for x in ('Heat0', 'GlazeA', 'GlazeB', 'WindDir', 'SnowTint', 'Snow', 'Frost', *HEATV)] + [tobj('tNo', 'T_Noise', LIN), tobj('tSN', 'T_Snow_N', NOR), tobj('tSC', 'T_Snow_C'), tobj('tCN', 'T_Crust_N', NOR)]
    src = dict(WP='wp', DX='dx', DY='dy', VN='vn', BC='BaseColor', NW='NormalWS', Ro='Roughness', AO='Occlusion', H='Height', Me='Metallic', Bias='SnowBias', NScale='NoiseScale', Heat='pHeat0', GA='pGlazeA', GB='pGlazeB', Wind='pWindDir', STint='pSnowTint', Snow='pSnow', Frost='pFrost', Noise='tNo', SnowN='tSN', SnowC='tSC', CrustN='tCN', **{k: 'p' + k for k in HEATV})
    N += [('w', 'Custom', custom(WEATHER.replace('NHEAT', str(NH)).replace('HLIST', ', '.join(HEATV)), ins, 'CMOT_Float3', ex), src)]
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
    # chain mesh: second UV = the joint its link starts at; place and roll come from the storm's film
    C = N + [('t', 'Time', None, None), ('q', 'WorldPosition', dict(WorldPositionShaderOffset='WPT_ExcludeAllShaderOffsets'), None), ('uv1', 'TextureCoordinate', dict(CoordinateIndex=1), None), ('vc', 'VertexColor', None, None), ('wpo', 'Custom', custom(LINK + 'float3 v = WP - (a0 + b0) * .5; v = TURN(v, k, sn, cs); v = TURN(v, e1, rs, rc); return (a1 + b1) * .5 + v - WP;', ['T', 'WP', 'UV', 'Rst', 'Mov'], 'CMOT_Float3'), dict(T='t', WP='q', UV='uv1', Rst='tR', Mov='tM'))]
    C += [STR, STM, ('vr', 'Custom', custom(LINK + 'float3 v = TURN(N, k, sn, cs); return TURN(v, e1, rs, rc);', ['T', 'N', 'UV', 'Rst', 'Mov'], 'CMOT_Float3'), dict(T='t', N='vn', UV='uv1', Rst='tR', Mov='tM'))]
    C = [(k, c, p, dict(i, VN='vr', WP='q', DX='qx', DY='qy') if k == 'rk' else i) for k, c, p, i in C] + [('qx', 'DDX', None, {'': 'q'}), ('qy', 'DDY', None, {'': 'q'})]
    build('M_Shrine_Chain', C, dict(weather_out(), WorldPositionOffset='wpo'), dict(BASE))
def prop(only=''):
    # for finished models with their own UVs: Base Color, Normal (OpenGL green by default), ORM (occlusion, roughness, metal), vertex colour. Same snow, frost, melt and glaze as the blockout stone
    def smp(k, t, st, n): return (k, 'TextureSampleParameter2D', dict(Texture={'refPath': tex(t)}, SamplerType=st, ParameterName=n, Group='Textures'), None)
    sc = lambda k, n, v: (k, 'ScalarParameter', scalar(n, v), None)
    N = [smp('bc', 'T_Lichen_C', 'SAMPLERTYPE_Color', 'Base Color'), smp('nm', 'T_Lichen_N', NOR, 'Normal'), smp('orm', 'T_Lichen_M', MSK, 'ORM'), ('tint', 'VectorParameter', vector('Tint', (1, 1, 1)), None), ('vc', 'VertexColor', None, None), sc('uvc', 'Vertex Colour', 1), sc('uao', 'ORM has AO', 0), sc('flip', 'OpenGL Normal', 1), sc('ns', 'Normal Strength', 1), sc('ra', 'Roughness Scale', 1), sc('bias', 'Snow Bias', 0), sc('nsc', 'Snow Noise Scale', 1),
         ('col', 'Custom', custom('return B.rgb * T.rgb * lerp(float3(1,1,1), C.rgb, U);', ['B', 'T', 'C', 'U'], 'CMOT_Float3'), dict(B='bc', T='tint', C='vc', U='uvc')), ('ao', 'Custom', custom('return lerp(1, M.r, U);', ['M', 'U'], 'CMOT_Float1'), dict(M='orm', U='uao')),
         ('nf', 'Custom', custom('return normalize(float3(N.x * S, N.y * S * lerp(1, -1, F), N.z));', ['N', 'F', 'S'], 'CMOT_Float3'), dict(N='nm', F='flip', S='ns')), ('nw', 'Transform', dict(TransformSourceType='TRANSFORMSOURCE_Tangent', TransformType='TRANSFORM_World'), {'': 'nf'}), ('ro', 'Multiply', None, {'A': 'orm.G', 'B': 'ra'}),
         ('wf', 'MaterialFunctionCall', dict(MaterialFunction=WF), dict(BaseColor='col', NormalWS='nw', Roughness='ro', Occlusion='ao', Height='orm.G', Metallic='orm.B', SnowBias='bias', NoiseScale='nsc'))]
    J = dict(M_Shrine_Prop=(N, {}, {}), M_Shrine_Prop_TwoSided=(N, {}, dict(TwoSided=True)))
    cpd = lambda k, i: (k, 'ScalarParameter', dict(ParameterName=k, DefaultValue=0.0, bUseCustomPrimitiveData=True, PrimitiveDataIndex=i, Group='Hanging'), None)
    W = N + [('t', 'Time', None, None), ('q', 'WorldPosition', dict(WorldPositionShaderOffset='WPT_ExcludeAllShaderOffsets'), None), ('op0', 'ObjectPositionWS', None, None), ('uv1', 'TextureCoordinate', dict(CoordinateIndex=1), None)]
    # prayer ribbons: custom primitive data 0-2 = first joint in the storm's film, length in metres, twist
    WS = W + [cpd('Joint', 0), cpd('Length', 1), cpd('Twist', 2), STR, STM]; SI = ['T', 'WP', 'O', 'UV', 'Node', 'Len', 'Tw', 'Rst', 'Mov']; SW = dict(T='t', WP='q', O='op0', UV='uv1', Node='Joint', Len='Length', Tw='Twist', Rst='tR', Mov='tM')
    WS += [('wpo', 'Custom', custom(STRIP + 'float3 v = float3(r.xy, 0); v = TURN(v, e0, rs, rc); v = TURN(v, k, sn, cs); return C + v - WP;', SI, 'CMOT_Float3'), SW), ('nr', 'Custom', custom(STRIP + 'float3 v = TURN(N, e0, rs, rc); return normalize(TURN(v, k, sn, cs));', SI + ['N'], 'CMOT_Float3'), dict(SW, N='nw'))]; WS = [(k, c, p, dict(i, NormalWS='nr') if k == 'wf' else i) for k, c, p, i in WS]
    J['M_Shrine_Streamer'] = (WS, dict(WorldPositionOffset='wpo'), dict(TwoSided=True))
    # grass, twigs
    J['M_Shrine_Plant'] = (W + [('len', 'ScalarParameter', scalar('Give', 9), None), ('wpo', 'Custom', custom(PLANT, ['T', 'WP', 'O', 'UV', 'Give'], 'CMOT_Float3'), dict(T='t', WP='q', O='op0', UV='uv1', Give='len'))], dict(WorldPositionOffset='wpo'), dict(TwoSided=True))
    # crow: wings turn about their shoulders (4 cm out, 3 cm up in the model's own axes)
    J['M_Shrine_Wings'] = (W + [('lp', 'TransformPosition', dict(TransformSourceType='TRANSFORMPOSSOURCE_World', TransformType='TRANSFORMPOSSOURCE_Local'), {'': 'q'}), ('lo', 'Custom', custom(WINGS, ['T', 'L', 'O', 'UV'], 'CMOT_Float3'), dict(T='t', L='lp', O='op0', UV='uv1')), ('wpo', 'Transform', dict(TransformSourceType='TRANSFORMSOURCE_Local', TransformType='TRANSFORM_World'), {'': 'lo'})], dict(WorldPositionOffset='wpo'), dict(TwoSided=True))
    # wax that glows where a flame burns above it
    J['M_Shrine_Wax'] = (N + [('wp', 'WorldPosition', None, None), ('ob', 'ObjectPositionWS', None, None), cp('FireFlicker'), ('gl', 'ScalarParameter', scalar('Glow', 1.0), None), ('wpos', 'ScalarParameter', scalar('Glow Height', 6.0), None), ('em', 'Custom', custom('float h = WP.z - O.z; return B.rgb * float3(1, .36, .09) * G * (.25 + .75 * saturate(h / (H * 3))) * F;', ['WP', 'O', 'B', 'G', 'H', 'F'], 'CMOT_Float3'), dict(WP='wp', O='ob', B='bc', G='gl', H='wpos', F='pFireFlicker'))], dict(EmissiveColor='em'), {})
    for k, (n, o, p) in J.items():
        if only in k: build(k, n, dict(weather_out(), **o), dict(BASE, **p))
STR = tobj('tR', 'T_Storm_Rest', LIN); STM = tobj('tM', 'T_Storm_Move', LIN)
# ---- the storm's film (storm.py): column = joint, row = moment
FILM = f"""#define REST(i) Texture2DSampleLevel(Rst, RstSampler, float2(((i) + .5) / 1024., .5), 0).xyz
#define MOVE(i) Texture2DSampleLevel(Mov, MovSampler, float2(((i) + .5) / 1024., frac(T / {wind.LOOP}) + .5 / 2048.), 0)
"""
TURN = "#define TURN(v, k, s, c) ((v) * (c) + cross(k, v) * (s) + (k) * dot(k, v) * (1 - (c)))\n"
LINK = FILM + TURN + r"""
float i = floor(UV.x + .25); float3 a0 = REST(i), b0 = REST(i + 1); float4 da = MOVE(i), db = MOVE(i + 1); float3 a1 = a0 + da.xyz, b1 = b0 + db.xyz;
float3 e0 = normalize(b0 - a0), e1 = normalize(b1 - a1); float3 k = cross(e0, e1); float sn = length(k), cs = dot(e0, e1); k = sn > 1e-4 ? k / sn : float3(0, 0, 1); float rs = sin(da.a), rc = cos(da.a);
"""
STRIP = FILM + TURN + wind.HLSL + r"""
float3 r = WP - O; float L = Len * 100; float b = saturate(-r.z / L * .995); float j = b * 8; float i = min(floor(j), 7), f = j - i; float q0 = Node + max(i - 1, 0), q1 = Node + i, q2 = Node + i + 1, q3 = Node + min(i + 2, 8);
float3 p0 = REST(q0) + MOVE(q0).xyz, p1 = REST(q1) + MOVE(q1).xyz, p2 = REST(q2) + MOVE(q2).xyz, p3 = REST(q3) + MOVE(q3).xyz; if (i < .5) p0 = 2 * p1 - p2; if (i > 6.5) p3 = 2 * p2 - p1;
float3 C = .5 * ((2 * p1) + (p2 - p0) * f + (2 * p0 - 5 * p1 + 4 * p2 - p3) * f * f + (3 * p1 - p0 - 3 * p2 + p3) * f * f * f); float3 e1 = normalize((p2 - p0) + (4 * p0 - 10 * p1 + 8 * p2 - 2 * p3) * f + (9 * p1 - 3 * p0 - 9 * p2 + 3 * p3) * f * f + 1e-3);
float3 e0 = float3(0, 0, -1); float3 k = cross(e0, e1); float sn = length(k), cs = dot(e0, e1); k = sn > 1e-4 ? k / sn : float3(0, 1, 0); float g = GUST(GU(O)); float tw = b * (Tw - 3.14) * .35 + b * (.25 + .7 * g) * sin(T * (6 + 3 * floor(frac(Tw * 7) * 3)) - b * 4 + Tw * 5); float rs = sin(tw), rc = cos(tw);
"""
PLANT = wind.HLSL + r"""
float b = UV.x * UV.x; float g = GUST(GU(O)); float ph = UV.y * 6.28 + O.x * .1; return (WD * (.25 + 1.3 * g + .22 * sin(T * (5 + 4 * g) + ph)) + float3(-WD.y, WD.x, 0) * .20 * sin(T * 7.3 + ph * 1.7) - float3(0, 0, .45 * g * g)) * b * Give;
"""
WINGS = wind.HLSL + r"""
float s = L.x < 0 ? -1 : 1; float d = abs(L.x) - 4; float k = smoothstep(0, 2.5, d); if (k <= 0) return 0; float ph = O.z * 0 + UV.y * 0;
float beat = saturate(.62 + .8 * sin(T * .61 + ph)); float w = T * 21; float a = (.10 + beat * (.30 + .62 * sin(w))) + beat * .42 * sin(w - 1.1) * saturate(d / 50) + UV.x * .25 * beat * sin(w - 1.6);
float x = d * cos(a) - (L.z - 3) * sin(a), z = d * sin(a) + (L.z - 3) * cos(a); return float3(s * (x - d), 0, z - (L.z - 3)) * k;
"""
DRIFT = r"""
// lying snow: VC.r = depth / 10 cm, VC.g = wetness near warmth, VC.b = lee of something
#define SN(t, d) (Texture2DSampleGrad(t, t##Sampler, WP.xy / (d), DX.xy / (d), DY.xy / (d)).xy * 2 - 1)
#define NO(d) Texture2DSampleGrad(Noise, NoiseSampler, WP.xy / (d), DX.xy / (d), DY.xy / (d))
float4 a = NO(640), b = NO(150), c = NO(37); float3 vc = min(VC.g, VC.b) > .99 ? float3(1, 0, .5) : VC.rgb; float th = vc.r; bool own = min(VC.g, VC.b) <= .99; float hr = length((WP - Heat.xyz) * float3(1, 1, 1.25)) / Heat.w + (b.r - .5) * .35; float wet = own ? smoothstep(.05, .9, vc.g + (b.r - .5) * .3) : 1 - smoothstep(1.0, 1.35, hr);
// the last centimetre breaks up into crumbs instead of ending in a line; drifts without their own depth simply melt near the fire
Msk = own ? step(.5, saturate((th - .10) * 2.4) + (b.a * .25 + c.a * .45 + NO(9).a * .3 - .5) * 1.7) : step(1.0, hr);
// the wind combs fine ribs across its own way
float2 w = normalize(Wind.xy), q = float2(dot(WP.xy, w), dot(WP.xy, float2(-w.y, w.x))); float2 qx = float2(dot(DX.xy, w), dot(DX.xy, float2(-w.y, w.x))), qy = float2(dot(DY.xy, w), dot(DY.xy, float2(-w.y, w.x))); float2 sc = float2(1 / 58., 1 / 190.);
float r0 = Texture2DSampleGrad(Noise, NoiseSampler, q * sc, qx * sc, qy * sc).r, r1 = Texture2DSampleGrad(Noise, NoiseSampler, (q + float2(2.2, 0)) * sc, qx * sc, qy * sc).r; float rib = (r1 - r0) * smoothstep(.25, .7, a.g) * smoothstep(.1, .5, th) * (1 - wet) * .9;
float2 g = SN(SnowN, 118) * .30 + SN(CrustN, 61) * .30 * (1 - vc.b * .6) + SN(CrustN, 17) * .20; float3 n = normalize(VN + float3(g - w * rib, 0) * lerp(1, .5, wet));
float sl = dot(Texture2DSampleGrad(SnowC, SnowCSampler, WP.xy / 236, DX.xy / 236, DY.xy / 236).rgb, .333); float3 s = STint.rgb * clamp(.95 + (sl - .62) * .45, .7, 1.08) * lerp(.90, 1.04, a.r);
float px = length(DX) + length(DY), cz = exp2(ceil(log2(max(px * .8, .35)))); float3 cell = floor(WP / cz), r3 = frac(sin(float3(dot(cell, float3(127.1,311.7,74.7)), dot(cell, float3(269.5,183.3,246.1)), dot(cell, float3(113.5,271.9,124.6)))) * 43758.5453); float sp = step(.982, r3.x) * saturate(1.5 - px / 4) * (1 - wet) * smoothstep(.1, .3, th); float3 spN = normalize(n + (r3 - .5) * 1.5);
// where it thins out it is grey and icy, near the fire soaked slush
float edge = smoothstep(.02, .30, th + (c.a - .5) * .16); s = lerp(s * float3(.40, .43, .48), s, edge); s *= lerp(1, lerp(.42, .60, edge), wet); Rgh = lerp(lerp(.48, .80, edge), .20 + .15 * c.a, wet * .9); n = normalize(lerp(n, VN, wet * .55));
Nrm = normalize(lerp(n, spN, sp)); Rgh = lerp(Rgh, .14, sp); Spc = lerp(.35, .9, sp); SSS = s * float3(.62, .80, 1.0); Opc = lerp(.85, .45, edge * (1 - wet)); return s;
"""
def drift():
    N = GEO + [cp('Heat0'), cp('WindDir'), cp('SnowTint'), ('vc', 'VertexColor', None, None), tobj('tNo', 'T_Noise', LIN), tobj('tSN', 'T_Snow_N', NOR), tobj('tSC', 'T_Snow_C'), tobj('tCN', 'T_Crust_N', NOR), ('w', 'Custom', custom(DRIFT, ['Heat', 'WP', 'DX', 'DY', 'VN', 'VC', 'Wind', 'STint', 'Noise', 'SnowN', 'SnowC', 'CrustN'], 'CMOT_Float3', [('Nrm', 'CMOT_Float3'), ('Rgh', 'CMOT_Float1'), ('Spc', 'CMOT_Float1'), ('SSS', 'CMOT_Float3'), ('Opc', 'CMOT_Float1'), ('Msk', 'CMOT_Float1')]), dict(Heat='pHeat0', WP='wp', DX='dx', DY='dy', VN='vn', VC='vc', Wind='pWindDir', STint='pSnowTint', Noise='tNo', SnowN='tSN', SnowC='tSC', CrustN='tCN'))]
    build('M_Shrine_Drift', N, dict(BaseColor='w', Normal='w.Nrm', Roughness='w.Rgh', Specular='w.Spc', SubsurfaceColor='w.SSS', Opacity='w.Opc', OpacityMask='w.Msk'), dict(BASE, BlendMode='BLEND_Masked', OpacityMaskClipValue=.5))
WALLICE = r"""
float3 an = abs(VN); float2 u = an.x > an.y ? WP.yz : WP.xz, ux = an.x > an.y ? DX.yz : DX.xz, uy = an.x > an.y ? DY.yz : DY.xz; float2 b1 = Texture2DSampleGrad(IceN, IceNSampler, u / 170, ux / 170, uy / 170).xy * 2 - 1, b2 = Texture2DSampleGrad(IceN, IceNSampler, u / 41, ux / 41, uy / 41).xy * 2 - 1;
float3 t = an.x > an.y ? float3(0,1,0) : float3(1,0,0); float3 n = normalize(VN + t * (b1.x * .35 + b2.x * .18) + float3(0,0,1) * (b1.y * .16 + b2.y * .12)); float4 z = Texture2DSampleGrad(Noise, NoiseSampler, u / 210, ux / 210, uy / 210), y = Texture2DSampleGrad(Noise, NoiseSampler, u / 33, ux / 33, uy / 33);
float fr = saturate(smoothstep(.30, .85, VN.z) + smoothstep(.55, .85, z.r * .7 + y.a * .3) * .7); float deep = smoothstep(.25, .8, z.g * .6 + (1 - saturate(dot(n, V))) * .5); float3 c = lerp(float3(.30,.40,.46), float3(.10,.17,.21), deep); c = lerp(c, STint.rgb * .92, fr); Nrm = n; Rgh = lerp(.10 + .14 * y.a, .7, fr); SSS = lerp(float3(.16,.34,.42), STint.rgb * .7, fr); Opc = lerp(.22, .6, fr); return c;
"""
def wallice():
    N = GEO + [cp('SnowTint'), ('v', 'CameraVectorWS', None, None), tobj('tNo', 'T_Noise', LIN), tobj('tIN', 'T_Ice_N', NOR), ('w', 'Custom', custom(WALLICE, ['WP', 'DX', 'DY', 'VN', 'V', 'STint', 'Noise', 'IceN'], 'CMOT_Float3', [('Nrm', 'CMOT_Float3'), ('Rgh', 'CMOT_Float1'), ('SSS', 'CMOT_Float3'), ('Opc', 'CMOT_Float1')]), dict(WP='wp', DX='dx', DY='dy', VN='vn', V='v', STint='pSnowTint', Noise='tNo', IceN='tIN'))]
    build('M_Shrine_IceWall', N, dict(BaseColor='w', Normal='w.Nrm', Roughness='w.Rgh', SubsurfaceColor='w.SSS', Opacity='w.Opc'), dict(BASE))
S = dict(drift=drift, wallice=wallice, prop=prop, functions=functions, mpc=mpc, world=lambda: world('M_Shrine_World', True), flat=lambda: world('M_Shrine_World_Flat', False), metal=metal)
if __name__ == '__main__':
    for k in sys.argv[1:]: S[k]()
