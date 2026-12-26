"""Blowing snow in layers. NS_ShrineSnow (stands at the world origin): far flakes, ground drift over landing and bridge, spindrift torn off edges, slow fog wisps in the crevasse.
NS_SnowNear: big soft flakes in a box that travels with the camera. fxsnow.py shrine near place"""
import json, sys; import nia, ue, wind, stage as ST
M = lambda n: f'/Game/Materials/{n}.{n}'
D = wind.DIR                       # wind heading, same as MPC_Shrine WindDir
def wrap(lo, box, vel, sway):        # endless box: start + speed * time, folded back into the box
    return 'float3(' + ', '.join(f'{lo[i]:.1f} + {box[i]:.1f} * frac(Particles.R1.{c} + ({vel[i]}) * Engine.Time / {box[i]:.1f}) + {sway[i]}' for i, c in enumerate('xyz')) + ')'
SW = wind.n_swept('Engine.Time')                    # distance swept by the gusts so far: flakes race in a gust and never jump
def sweep(lo, box, dis, sway): return 'float3(' + ', '.join(f'{lo[i]:.1f} + {box[i]:.1f} * frac(Particles.R1.{c} + ({dis[i]}) / {box[i]:.1f}) + {sway[i]}' for i, c in enumerate('xyz')) + ')'
def GP(p='Particles.Position'): return wind.n_gust(wind.n_u(p + '.x', p + '.y'))
def shrine():
    s = nia.system('NS_ShrineSnow'); B = ((-3500, -4500, -3500), (4000, 3200, 3000))
    sp = '(300.0 + 330.0 * Particles.R2.x)'; fall = '(55.0 + 75.0 * Particles.R2.y)'
    lo, box = (-2400, -1700, -1500), (4900, 3900, 3700)
    nia.emitter(s, 'Flakes', 120000, M('M_FX_Snow'), [], [[('Position', 'p', sweep(lo, box, (f'{D[0]} * {sp} * (0.35 * Engine.Time + 1.9 * {SW})', f'{D[1]} * {sp} * (0.35 * Engine.Time + 1.9 * {SW})', f'-1.0 * {fall} * Engine.Time'), ('55.0 * sin(Engine.Time * 0.31 + Particles.R2.z * 3.0)', '22.0 * sin(Engine.Time * (0.7 + Particles.R2.x) + Particles.R2.z * 40.0)', '14.0 * sin(Engine.Time * (0.9 + Particles.R2.y) + Particles.R1.x * 60.0)')))],
        [('SpriteSize', 'v2', f'float2(1.0, 1.0) * (1.8 + 2.6 * Particles.R2.z * Particles.R2.z * Particles.R2.z) + float2(0.0, {sp} * (0.35 + 1.9 * {GP()}) / 210.0)'), ('SpriteAlignment', 'v3', f'normalize(float3({D[0]} * {sp} * (0.35 + 1.9 * {GP()}), {D[1]} * {sp} * (0.35 + 1.9 * {GP()}), -1.0 * {fall} + 20.0 * sin(Engine.Time * (0.9 + Particles.R2.y) + Particles.R1.x * 60.0)))'),
         # sheets of thicker and thinner snow pass through
         ('Color', 'c', 'float4(0.80, 0.86, 0.92, 0.95 * (0.35 + 0.65 * saturate(0.5 + 0.9 * sin(Particles.Position.x * 0.0031 + Particles.Position.y * 0.0017 - Engine.Time * 1.15) * sin(Particles.Position.z * 0.0043 + Particles.Position.y * 0.0023 + Engine.Time * 0.37 + 1.0))))')]], B)
    # ---- ground drift: starts on the paving, crosses it, pours over the far edge and is torn down into the crevasse
    a, n = (.848, .530), (.530, -.848); d = D; life = '(1.7 + 1.3 * Particles.R2.x)'
    nia.emitter(s, 'Drift', 260, M('M_FX_Drift'), [], [[('A', 'f', f'frac(Engine.Time / {life} + Particles.R1.x)'), ('Q', 'f', f'frac(sin(floor(Engine.Time / {life} + Particles.R1.x) * 7.13 + Particles.R2.y * 91.7) * 437.5)')],
        [('S0', 'f', '-1250.0 + 1650.0 * Particles.Q'), ('N0', 'f', '(Particles.Q < 0.42 ? -330.0 : -150.0) + 230.0 * Particles.R2.z')],
        [('X', 'v3', f'float3({a[0]} * Particles.S0 + {n[0]} * Particles.N0 + {d[0]} * 950.0 * Particles.A, {a[1]} * Particles.S0 + {n[1]} * Particles.N0 + {d[1]} * 950.0 * Particles.A, 0.0)')],
        [('W', 'f', f'max(Particles.X.x * {n[0]} + Particles.X.y * {n[1]} - 158.0, 0.0)')],
        [('Position', 'p', 'float3(Particles.X.x, Particles.X.y, 9.0 + 7.0 * Particles.R2.z + 5.0 * sin(Particles.A * 9.0 + Particles.R1.y * 6.0) - 0.0042 * Particles.W * Particles.W - 0.22 * Particles.W)'),
         ('SpriteSize', 'v2', 'float2(46.0 + 46.0 * Particles.R1.z + 0.34 * Particles.W, 120.0 + 110.0 * Particles.R1.y + 0.2 * Particles.W)'), ('SpriteAlignment', 'v3', f'normalize(float3({d[0]}, {d[1]}, -0.0011 * Particles.W - (Particles.W > 0.0 ? 0.10 : 0.0)))'), ('MaterialRandom', 'f', 'frac(Particles.R1.x + Particles.Q)'),
         ('Color', 'c', 'float4(0.62, 0.80, 1.0, 0.30 * saturate(Particles.A * 6.0) * saturate((1.0 - Particles.A) * 3.0) * (0.10 + 1.9 * pow(GPX, 1.5)))'.replace('GPX', GP('Particles.X')))]], B)
    # ---- grains: single flakes hopping over the stone in snaking streams, then falling with the drift
    nia.emitter(s, 'Grains', 26000, M('M_FX_Snow'), [], [[('A', 'f', f'frac(Engine.Time / {life} * 1.3 + Particles.R1.x)'), ('Q', 'f', f'frac(sin(floor(Engine.Time / {life} * 1.3 + Particles.R1.x) * 5.31 + Particles.R2.y * 71.3) * 437.5)'), ('H', 'f', f'frac(sin(floor(Engine.Time / {life} * 1.3 + Particles.R1.x) * 3.77 + Particles.R1.y * 53.9) * 291.3)')],
        [('S0', 'f', '-1300.0 + 1750.0 * Particles.Q'), ('N0', 'f', '(Particles.Q < 0.42 ? -420.0 : -160.0) + 300.0 * Particles.H')],
        [('X', 'v3', f'float3({a[0]} * Particles.S0 + {n[0]} * Particles.N0 + {d[0]} * 1000.0 * Particles.A, {a[1]} * Particles.S0 + {n[1]} * Particles.N0 + {d[1]} * 1000.0 * Particles.A, 0.0)')],
        [('W', 'f', f'max(Particles.X.x * {n[0]} + Particles.X.y * {n[1]} - 158.0, 0.0)'), ('E', 'f', f'dot(Particles.X.xy, float2({-d[1]}, {d[0]}))')],
        [('Position', 'p', f'float3(Particles.X.x + {-d[1]} * 14.0 * sin(Particles.X.x * 0.021 + Engine.Time * 2.3), Particles.X.y + {d[0]} * 14.0 * sin(Particles.X.x * 0.021 + Engine.Time * 2.3), 2.0 + (3.0 + 26.0 * Particles.R2.z * Particles.R2.z * Particles.R2.z) * abs(sin(Particles.A * (14.0 + 9.0 * Particles.R1.y) + Particles.R1.z * 6.0)) - 0.0036 * Particles.W * Particles.W - 0.16 * Particles.W)'),
         ('SpriteSize', 'v2', 'float2(0.9, 2.6) * (0.8 + 0.9 * Particles.R2.x)'), ('SpriteAlignment', 'v3', f'normalize(float3({d[0]}, {d[1]}, -0.0072 * Particles.W + 0.001))'),
         ('Color', 'c', 'float4(0.86, 0.90, 0.95, 0.9 * saturate(Particles.A * 7.0) * saturate((1.0 - Particles.A) * 4.0) * saturate(0.5 + 1.2 * sin(Particles.E * 0.045 + 1.7 * sin(Particles.X.x * 0.006 - Engine.Time * 1.1) + Engine.Time * 0.6)) * saturate(0.1 + 1.5 * pow(GPX, 1.6)))'.replace('GPX', GP('Particles.X')))]], B)
    # ---- spindrift: plumes from ridges and ledges
    P = [(-340, -300, 118), (-67, -195, 118), (205, -25, 118), (-340, -520, 8), (475, 146, 110), (50, 222, 118), (-247, 37, 118), (330, 160, 10)]
    pick = lambda i: ''.join(f'Particles.G < {k + .5} ? {float(p[i])} : ' for k, p in enumerate(P[:-1])) + f'{float(P[-1][i])}'
    life = '(2.6 + 2.2 * Particles.R2.x)'
    nia.emitter(s, 'Spindrift', 120, M('M_FX_Drift'), [('G', 'f', f'fmod(Particles.UniqueID * 1.0, {len(P)}.0)')], [[('A', 'f', f'frac(Engine.Time / {life} + Particles.R1.x)')], [('X', 'v3', f'float3({pick(0)}, {pick(1)}, {pick(2)})')],
        [('Position', 'p', f'Particles.X + float3({D[0]} * 620.0 * Particles.A + 170.0 * (Particles.R2.y - 0.5), {D[1]} * 620.0 * Particles.A + 300.0 * (Particles.R2.z - 0.5), 24.0 * Particles.R1.y + 40.0 * Particles.A - 230.0 * Particles.A * Particles.A)'),
         ('SpriteSize', 'v2', 'float2(60.0 + 210.0 * Particles.A, 90.0 + 300.0 * Particles.A)'), ('SpriteAlignment', 'v3', f'normalize(float3({D[0]}, {D[1]}, 0.06 - 0.55 * Particles.A))'), ('MaterialRandom', 'f', 'Particles.R1.y'),
         ('Color', 'c', 'float4(0.62, 0.80, 1.0, 0.32 * saturate(Particles.A * 7.0) * (1.0 - Particles.A) * (1.0 - Particles.A) * (0.08 + 2.0 * pow(GPX, 1.5)))'.replace('GPX', GP('Particles.X')))]], B)
    # ---- fog wisps: under the bridge and between the far walls
    def wisps(name, cnt, lo, box, size, alpha, speed):
        nia.emitter(s, name, cnt, M('M_FX_Bank'), [], [[('Position', 'p', wrap(lo, box, (f'{n[0]} * {speed} * (0.6 + 0.8 * Particles.R2.x)', f'{n[1]} * {speed} * (0.6 + 0.8 * Particles.R2.x)', '0.0'), ('0.0', '0.0', '60.0 * sin(Engine.Time * 0.05 + Particles.R2.z * 6.0)')))],
            [('F', 'f', f'(Particles.Position.x - ({lo[0]:.1f})) / {box[0]:.1f}'), ('F2', 'f', f'(Particles.Position.y - ({lo[1]:.1f})) / {box[1]:.1f}')], [('SpriteSize', 'v2', f'float2(0.55, 1.0) * {size} * (0.7 + 0.7 * Particles.R2.y)'), ('SpriteAlignment', 'v3', 'normalize(float3(0.53, -0.848, 0.5 * (Particles.R2.z - 0.5)))'), ('MaterialRandom', 'f', 'Particles.R2.z'),
             ('Color', 'c', f'float4(0.46, 0.60, 0.74, {alpha} * saturate(Particles.F * 6.0) * saturate((1.0 - Particles.F) * 6.0) * saturate(Particles.F2 * 5.0) * saturate((1.0 - Particles.F2) * 5.0))')]], B, sort=True)
    wisps('Wisps', 40, (-2300, -900, -1500), (4200, 2300, 850), '1000.0', '0.66', '150.0'); wisps('FarWisps', 30, (-900, -4200, -1100), (4600, 3000, 1300), '1500.0', '0.62', '95.0')
    nia.done(s)
def near():
    s = nia.system('NS_SnowNear'); O = 'Engine.Owner.Position'; b = 900.0; f = []
    for i, c in enumerate('xyz'):
        v = (f'{D[0]} * (430.0 + 380.0 * Particles.R2.x) * (0.35 * Engine.Time + 1.9 * {SW})', f'{D[1]} * (430.0 + 380.0 * Particles.R2.x) * (0.35 * Engine.Time + 1.9 * {SW})', '-1.0 * (70.0 + 80.0 * Particles.R2.y) * Engine.Time')[i]
        f.append(f'{b} * (frac(Particles.R1.{c} + ({v}) / {b} - {O}.{c} / {b}) - 0.5)')
    nia.emitter(s, 'Near', 1000, M('M_FX_Snow'), [], [[('X', 'v3', f'float3({f[0]}, {f[1]}, {f[2]})')], [('Position', 'p', f'{O} + Particles.X + float3(0.0, 9.0 * sin(Engine.Time * 1.3 + Particles.R2.z * 40.0), 7.0 * sin(Engine.Time * 1.7 + Particles.R2.x * 40.0))'), ('SpriteSize', 'v2', 'float2(1.0, 1.7) * (0.55 + 0.95 * Particles.R2.z)'),
        ('SpriteAlignment', 'v3', f'normalize(float3({D[0]} * 500.0, {D[1]} * 500.0, -110.0 + 40.0 * sin(Engine.Time * 1.7 + Particles.R2.x * 40.0)))'), ('Color', 'c', 'float4(0.80, 0.86, 0.92, 0.55 * saturate((length(Particles.X) - 170.0) / 110.0) * saturate((450.0 - length(Particles.X)) / 120.0))')]], ((-600, -600, -600), (600, 600, 600)))
    nia.done(s)
def drips():
    """melt water: drops let go of the ice over the alcove and off the bridge edge near the fire, fall and burst on the stone"""
    P = [(*ST.U(ST.inside(x, y, 1.18)), 2.0) for x, y in ((-1.1, 3.0), (-.7, 3.2), (-.2, 3.3), (.35, 3.28), (.8, 3.15), (1.25, 2.95), (1.7, 2.8), (-1.65, 2.8))]; s = nia.system('NS_Drips'); n = len(P); pick = lambda i: ''.join(f'Particles.G < {k + .5} ? {float(p[i]):.1f} : ' for k, p in enumerate(P[:-1])) + f'{float(P[-1][i]):.1f}'
    nia.emitter(s, 'Drops', 24, M('M_FX_Snow'), [('G', 'f', f'fmod(Particles.UniqueID * 1.0, {n}.0)')], [[('S', 'f', '(1.6 + 2.6 * Particles.R1.x) * frac(Engine.Time / (1.6 + 2.6 * Particles.R1.x) + Particles.R1.y)'), ('X', 'v3', f'float3({pick(0)}, {pick(1)}, {pick(2)})')], [('F', 'f', 'sqrt(max(Particles.X.z - 3.0, 1.0) / 490.0)')],
        [('Position', 'p', 'Particles.S < Particles.F ? Particles.X - float3(0.0, 0.0, 490.0 * Particles.S * Particles.S) : float3(Particles.X.x + (Particles.R2.x - 0.5) * 40.0 * (Particles.S - Particles.F), Particles.X.y + (Particles.R2.y - 0.5) * 40.0 * (Particles.S - Particles.F), 3.0 + 60.0 * (Particles.S - Particles.F) - 300.0 * (Particles.S - Particles.F) * (Particles.S - Particles.F))'),
         ('SpriteSize', 'v2', 'Particles.S < Particles.F ? float2(0.7, 1.2 + 12.0 * Particles.S) : float2(3.0, 2.0) * (1.0 + 6.0 * (Particles.S - Particles.F))'), ('SpriteAlignment', 'v3', 'float3(0.0, 0.0, 1.0)'), ('Color', 'c', 'float4(0.95, 0.97, 1.0, Particles.S < Particles.F ? 0.95 : 0.8 * saturate(1.0 - (Particles.S - Particles.F) * 5.0))')]], ((-1500, -1000, -50), (-500, -200, 500))); nia.done(s)
def place():
    from import_mesh import put as _p, X as _x; _p('/Game/FX/NS_Drips', 'Drips', _x(), 'Weather')
    from import_mesh import put, X
    put('/Game/FX/NS_ShrineSnow', 'Snow_Wind', X(), 'Weather'); import game; from import_mesh import AC; a = put('/Game/FX/NS_SnowNear', 'Snow_Near', X((game.start()[0], game.start()[1] + 1000, 1200)), 'Weather'); ue.call(AC, 'add_tag', dict(actor=a, tag='CameraSnow')); print('placed')
if __name__ == '__main__':
    for k in sys.argv[1:]: globals()[k]()
