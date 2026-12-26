"""The one wind of the shrine. Everything that moves asks the same formula: gust strength 0..1 at a place and time.
Gusts roll across the scene along DIR at 9 m/s, a strong one about every 12 s, and the whole storm repeats after LOOP seconds (so simulated chains can be stored). HLSL for materials, HLSL for Niagara, node text for blueprints, plain Python for tests."""
import math
DIR = (.883, -.469); V = 900.0; LOOP = 60.0; K = 2 * math.pi / LOOP                       # heading (Unreal x, y), cm/s of the gust fronts
W = ((.36, round(5 * K, 6), 0.0), (.22, round(11 * K, 6), 1.0), (.13, round(23 * K, 6), 2.1)); BASE = .44     # frequencies are whole turns per LOOP
# materials: needs an input T (Time). GU(p) = local wind time, GUST(u) = strength
HLSL = f'#define GU(p) (T - dot((p).xy, float2({DIR[0]}, {DIR[1]})) / {V})\n#define GUST(u) saturate({BASE}' + ''.join(f' + {a} * sin({w} * (u) + {p})' for a, w, p in W) + f')\n#define WD float3({DIR[0]}, {DIR[1]}, 0)\n'
# Niagara: u as an expression; the swept distance is the integral, so particles speed up in gusts and never jump back
def n_u(x='0.0', y='0.0', t='Engine.Time'): return f'({t} - (({x}) * {DIR[0]} + ({y}) * {DIR[1]}) / {V})'
def n_gust(u): return f'saturate({BASE}' + ''.join(f' + {a} * sin({w} * {u} + {p})' for a, w, p in W) + ')'
def n_swept(u): return f'({BASE} * {u}' + ''.join(f' - {a / w:.5f} * cos({w} * {u} + {p})' for a, w, p in W) + ')'
# blueprints: binds `u` and `g` for a place loc (a vector already bound)
BP = f'''
  (bind t (Utilities|Time|GetGameTimeinSeconds))
  (bind u (- t (/ (+ (* (.x loc) {DIR[0]}) (* (.y loc) {DIR[1]})) {V})))
  (bind g (Math|Float|Clamp(Float) :Value (+ {BASE} (+ (* {W[0][0]} (Math|Trig|Sin(Radians) (* u {W[0][1]}))) (+ (* {W[1][0]} (Math|Trig|Sin(Radians) (+ (* u {W[1][1]}) {W[1][2]}))) (* {W[2][0]} (Math|Trig|Sin(Radians) (+ (* u {W[2][1]}) {W[2][2]})))))) :Min 0.0 :Max 1.0))
'''
def gust(x, y, t): u = t - (x * DIR[0] + y * DIR[1]) / V; return min(1, max(0, BASE + sum(a * math.sin(w * u + p) for a, w, p in W)))
# ---- how a hanging chain swings: h = how far this point hangs under the straight line between its posts (cm), S = flat unit vector across the span, P = phase of the span
SWING = HLSL + r'''
float gu = GUST(GU(Q)), om = 4.0 + 1.7 * frac(P * 7.3), sd = dot(S.xy, WD.xy);
float th = sd * (.06 + .62 * gu) + (.05 + .26 * gu) * sin(om * T + P * 6.2832) + .05 * sin(2.31 * om * T + P * 11);
float3 off = H * (float3(S.xy, 0) * sin(th) + float3(0, 0, 1 - cos(th))) + float3(0, 0, sin(dot(Q.xy, WD.xy) * .05 - T * 10 + P * 9) * gu * gu * 1.3 * saturate(H / 10));
'''
if __name__ == '__main__': print([round(gust(0, 0, t), 2) for t in range(0, 40, 2)])
