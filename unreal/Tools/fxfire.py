"""NS_ShrineFire: flames, embers, sparks, heat haze. Origin = foot of the brazier, coals about 75 cm up. fxfire.py tex mat sys place"""
import json, sys; import nia, ue; from mat import *; from surfaces import tobj, LIN, cp
FLAME = r'''
float f = frac(T * FPS / 64 + PR * 7.31) * 64, a = frac(f); float i0 = floor(f), i1 = fmod(i0 + 1, 64);
float2 uv = float2(saturate(PR * 13.7 % 1 > .5 ? UV.x : 1 - UV.x), UV.y) * float2(.992, .996) + float2(.004, .002);
float2 u0 = (float2(fmod(i0, 8), floor(i0 / 8)) + uv) / 8, u1 = (float2(fmod(i1, 8), floor(i1 / 8)) + uv) / 8; float2 dx = ddx(UV) / 8, dy = ddy(UV) / 8;
float3 s = lerp(Texture2DSampleGrad(Tx, TxSampler, u0, dx, dy).rgb, Texture2DSampleGrad(Tx, TxSampler, u1, dx, dy).rgb, a); s *= s; float h = s.r;
float3 c = lerp(float3(1, .085, .006), float3(1, .30, .035), smoothstep(.05, .45, h)); c = lerp(c, float3(1, .62, .20), smoothstep(.45, 1.0, h));
float e = pow(h, 1.25) * (1 + 1.6 * smoothstep(.55, 1.0, h)); float foot = smoothstep(1.0, .90, UV.y); return c * e * foot * Gain * F * PA * DF;
'''
def tex_():
    import import_tex as I; I.SET['flame'] = dict(CompressionSettings='TC_BC7', SRGB=False, AddressX='TA_Clamp', AddressY='TA_Clamp'); I.imp('T_Flame', I.B + 'T_Flame.png', 'flame')
def mat():
    N = [('uv', 'TextureCoordinate', None, None), ('pr', 'ParticleRandom', None, None), ('pc', 'ParticleColor', None, None), ('t', 'Time', None, None), tobj('tx', 'T_Flame', LIN), cp('FireFlicker'), ('df', 'DepthFade', dict(FadeDistanceDefault=8.0), None), ('fps', 'ScalarParameter', scalar('Frames per second', 34), None), ('gain', 'ScalarParameter', scalar('Gain', 1.15), None),
         ('w', 'Custom', custom(FLAME, ['UV', 'T', 'PR', 'PA', 'Tx', 'FPS', 'Gain', 'F', 'DF'], 'CMOT_Float3'), dict(UV='uv', T='t', PR='pr', PA='pc.A', Tx='tx', FPS='fps', Gain='gain', F='pFireFlicker', DF='df'))]
    build('M_FX_Flame', N, dict(EmissiveColor='w'), dict(ShadingModel='MSM_Unlit', BlendMode='BLEND_Additive', bUsedWithNiagaraSprites=True, TwoSided=True))
def sys_():
    s = nia.system('NS_ShrineFire'); M = lambda n: f'/Game/Materials/{n}.{n}'; O = 'Engine.Owner.Position'
    B = ((-250, -250, -20), (250, 250, 500))
    # tongues: two tall in the middle, the rest lower round the rim
    nia.emitter(s, 'Flames', 7, M('M_FX_Flame'), [('K', 'f', 'Particles.UniqueID < 2 ? 1.0 : 0.62 + 0.2 * frac(Particles.UniqueID * 0.618)')], [[
        ('Position', 'p', f'{O} + float3(cos(Particles.UniqueID * 2.4) * (Particles.K > 0.9 ? 6.0 : 17.0), sin(Particles.UniqueID * 2.4) * (Particles.K > 0.9 ? 6.0 : 17.0), 66.0 + Particles.K * 66.0)'),
        ('SpriteSize', 'v2', 'float2(66.0, 150.0) * Particles.K * (1.0 + 0.07 * sin(Engine.Time * 3.1 + Particles.R1.x * 6.0))'), ('SpriteAlignment', 'v3', 'normalize(float3(0.10 + 0.05 * sin(Engine.Time * 1.3 + Particles.R1.y * 6.0), 0.04 * sin(Engine.Time * 1.7 + Particles.R1.z * 6.0), 1.0))'),
        ('MaterialRandom', 'f', 'Particles.R1.x'), ('Color', 'c', 'float4(1.0, 1.0, 1.0, Particles.K > 0.9 ? 1.0 : 0.7)')]], B)
    # embers climb, wander, get carried off by the wind and die
    nia.emitter(s, 'Embers', 90, M('M_FX_Ember'), [], [[('A', 'f', 'frac(Engine.Time / (1.6 + 2.4 * Particles.R1.x) + Particles.R1.y)'), ('Q', 'f', 'floor(Engine.Time / (1.6 + 2.4 * Particles.R1.x) + Particles.R1.y)')],
        [('Position', 'p', f'''{O} + float3((Particles.R2.x - 0.5) * 52.0 + Particles.A * Particles.A * (110.0 + 130.0 * Particles.R1.z) + 16.0 * sin(Engine.Time * 2.3 + Particles.R2.y * 40.0 + Particles.Q) * Particles.A,
          (Particles.R2.y - 0.5) * 52.0 + Particles.A * Particles.A * 34.0 + 16.0 * sin(Engine.Time * 1.9 + Particles.R2.x * 40.0 + Particles.Q * 1.7) * Particles.A, 80.0 + Particles.A * (120.0 + 190.0 * Particles.R2.z) + 6.0 * sin(Engine.Time * 5.0 + Particles.R1.z * 50.0))'''),
         ('SpriteSize', 'v2', 'float2(0.9, 1.7) * (0.5 + 1.0 * Particles.R2.z)'), ('SpriteAlignment', 'v3', 'normalize(float3(0.6 * Particles.A + 0.35 * cos(Engine.Time * 2.3 + Particles.R2.y * 40.0 + Particles.Q), 0.2, 1.0))'),
         ('Color', 'c', 'float4(1.0, 0.30 - 0.18 * Particles.A, 0.045 - 0.03 * Particles.A, saturate(Particles.A * 14.0) * saturate((1.0 - Particles.A) * 2.2) * (0.45 + 0.55 * saturate(sin(Engine.Time * 17.0 + Particles.R1.z * 80.0) + 0.7)) * 16.0)')]], B)
    # sparks: short, fast, thin, in irregular bursts
    nia.emitter(s, 'Sparks', 26, M('M_FX_Ember'), [], [[('A', 'f', 'frac(Engine.Time / (0.5 + 0.5 * Particles.R1.x) + Particles.R1.y)'), ('Q', 'f', 'frac(sin(floor(Engine.Time / (0.5 + 0.5 * Particles.R1.x) + Particles.R1.y) * 12.99 + Particles.R2.x * 78.2) * 437.5)')],
        [('Position', 'p', f'{O} + float3(cos(Particles.Q * 44.0) * (14.0 + 95.0 * Particles.A * Particles.R2.y), sin(Particles.Q * 44.0) * (14.0 + 95.0 * Particles.A * Particles.R2.y), 82.0 + 210.0 * Particles.A * (0.5 + 0.5 * Particles.R2.z) - 130.0 * Particles.A * Particles.A)'),
         ('SpriteSize', 'v2', 'float2(0.8, 9.0 - 6.0 * Particles.A)'), ('SpriteAlignment', 'v3', 'normalize(float3(cos(Particles.Q * 44.0) * 95.0 * Particles.R2.y, sin(Particles.Q * 44.0) * 95.0 * Particles.R2.y, 210.0 * (0.5 + 0.5 * Particles.R2.z) - 260.0 * Particles.A))'),
         ('Color', 'c', 'float4(1.0, 0.42, 0.10, (Particles.Q > 0.62 ? 1.0 : 0.0) * saturate((1.0 - Particles.A) * 2.0) * 22.0)')]], B)
    nia.emitter(s, 'Haze', 3, M('M_FX_Haze'), [], [[('Position', 'p', f'{O} + float3(8.0 + 6.0 * Particles.UniqueID, 0.0, 165.0 + 24.0 * Particles.UniqueID)'), ('SpriteSize', 'v2', 'float2(120.0, 200.0)'), ('SpriteAlignment', 'v3', 'float3(0.08, 0.0, 1.0)'), ('MaterialRandom', 'f', 'Particles.R1.x'), ('Color', 'c', 'float4(1.0, 1.0, 1.0, 0.10)')]], B)
    nia.done(s)
def place():
    from import_mesh import put, X, g, B; b = g(json.load(open(B + '/place.json'))['brazier']['pos']); print(put('/Game/FX/NS_ShrineFire', 'Fire_Flames', X(b), 'Fire'))
if __name__ == '__main__':
    F = dict(tex=tex_, mat=mat, sys=sys_, place=place)
    for k in sys.argv[1:]: F[k]()
