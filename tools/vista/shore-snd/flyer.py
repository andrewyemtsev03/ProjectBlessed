"""The Cliff flyer: five metres of torn skin on finger bones. Leather, wind, and a dry throat with no chest under it. Its voice is a goose's hiss, a raven and a porcupine, drawn out. Lists of sounds: design/shore/DINOSAURS.md, 5"""
from kit import *
HISS = N('court/vulture_hiss', 5, 2, 7, 6); TAP = N('field/rope_tap', 1, 4, 7, 10, 5); FLAP = N('court/cloth_flap', 1, 5, 8, 10)
def horn(x): return throat(x, (1150, .3, -2), (2350, .28, 0), (4300, .3, -7), floor=-20)           # a beak as long as an arm, open
def snap(i, rng):
    """a wing is thrown open: the skin fills and cracks tight, once, like a wet sail"""
    t = .05; T = .58; return cutto(add((shape(bed(FLAP[i], T, .9, 60, 2600), [(0, -20), (t, 0), (.22, -9), (T, -30)]), 0, -3), (blow(N('court/cloth_snap', 3, 8, 12)[i], .3, .72, 70, 7000, 12), t, 0), (blow(N('ribbon_snap', 1, 4, 6)[i], .12, .6, 300, 9000, 24), t+.002, -3), (blow(N('court/cloth_snap', 11, 9, 4)[i], .2, .8, 90, 5000, 18), t+[.07, .09, .06][i], -8), (shape(bed(N('ribbon_flutter', 2, 4, 7)[i], .4, .75, 250, 6000), [(0, -4), (.4, -28)]), t+.05, -9)), T, .006, .2)
def beat(i, rng):
    """one slow stroke: air pushed down, the skin follows, a little creak of leather on the way up"""
    T = .74; return cutto(add((shape(bed(FLAP[i], T, .62, 50, 1500), [(0, -16), (.2, 0), (.38, -8), (T, -28)]), 0, 0), (shape(bed(N('wings', 1, 3, 5, 2)[i], T, .5, 80, 2800), [(0, -18), (.2, 0), (.36, -9), (T, -26)]), 0, -5), (blow(N('court/cloth_snap', 5, 2, 13, 10)[i], .2, .6, 60, 1800, 16), .17, -5), (shape(bed(N('court/vulture_shake', 1, 3, 6, 8)[i], .3, .8, 200, 3500), [(0, -14), (.1, 0), (.3, -20)]), .42, -13)), T, .03, .2)
def wind(i, rng):
    """it goes over him: wind in the holes of the skin, a dry flutter, no whistle"""
    T = [1.5, 1.75][i]; e = [(0, -24), (T*.42, 0), (T*.55, -3), (T, -30)]; return cutto(shape(add((bed(N('ribbon_flutter', 5, 3)[i], T, .85, 180, 6000), 0, 0), (bed(N('court/canyon_gust', 2, 5)[i], T, 1.1, 120, 4200, 3, at=.8), 0, -2), (bed(N('ribbon_flutter', 1, 6)[i], T, 1.2, 600, 9000), 0, -6), (bed(FLAP[i+1], T, .8, 60, 700), 0, -8)), e), T, .05, .4)
def scream(i, rng):
    """the tell of the dive, 1.00 s and a tail: there at once, dry, no note in it, like a nail in slate far away; it cracks near the end and falls off"""
    T = 1.32; n = int(T*SR); e = [(0, -9), (.05, -1), (.3, 0), (.62, -2), (.86, 0), (1.0, -7), (T, -34)]; rates = [(.75, 1.0, .95, .85, .55), (.7, .92, 1., .8, .5), (.8, 1.05, .9, .92, .55)][i]
    a = steady(bend(bed(HISS[i], 2.2, 1.15, 500, 14000, 3), rates, T)); c = steady(bend(bed(['crow_07', 'crow_03', 'crow_02'][i], 2., .82, 500, 9000, 2.5, at=.04), rates, T)); g = steady(bend(bed(N('court/vulture_grunt', 5, 10, 6)[i], 2.2, 1.5, 500, 8000, 3), rates, T))
    x = steady(add((horn(a)*rough(n, rng, 34, 82, 9), 0, 0), (horn(c)*rough(n, rng, 26, 70, 12), 0, -1), (horn(g)*rough(n, rng, 40, 90, 8), 0, -5), (bed('court/sand_gust_04', T, 1.2, 3000, 14000, at=1.), 0, -13)), .12, .7); return cutto(shape(x, e), T, .008, .28)
def clack(i, rng):
    """the long beak shuts on nothing: horn on horn, hollow and dry, and once more, smaller"""
    t = [.0, .0, .0][i]; d = [.075, .1, .06][i]; k = lambda j, g, s: [(blow(N('ossuary/bone_shift', 1, 8, 10, 14, 9)[(i+j) % 5], .07, .82, 450, 9000, 46, 4), s, g), (blow(N('court/wood_tick', 2, 5, 9, 12, 14)[(i*2+j) % 5], .07, .7, 280, 6000, 40, 4), s, g-2), (blow(TAP[(i+j) % 5], .06, .7, 300, 5000, 50), s+.001, g-4)]; return cutto(add(*k(0, 0, t), *k(2, -7, t+d)), d+.13, .0008, .05)
def beak(i, rng):
    """the stab goes into the sand and sticks: a short thrust, and it works itself loose"""
    T = .8; return cutto(add((blow(N('court/fall_drift', 6, 7)[i], .22, 1.3, 70, 5000, 16), 0, 0), (blow(f'scorpion/sting_sand{i}', .3, 1.2, 100, 9000, 14), 0, -1), (blow(N('ossuary/bone_shift', 6, 2)[i], .07, .8, 300, 5000, 40), 0, -7), (shape(bed(f'scorpion/rake_sand{i}', .34, 1.05, 260, 8000, at=.1)*jolt(int(.34*SR), rng, 15, 14, .025), [(0, -14), (.2, 0), (.34, -20)]), .34, -9), (shape(bed(N('court/sand_gust', 2, 8)[i], .5, 1.1, 900, 11000, at=.7), [(0, -4), (.5, -26)]), .03, -11)), T, .001, .2)
def knuckle(i, rng):
    """on all fours: the knuckles of a folded wing press into the sand, the skin creaks"""
    return cutto(add((blow(N('court/step_drift', 2, 13, 19, 7)[i], .24, .92, 70, 3500, 14), 0, 0), (blow(f'scorpion/step_sand{i*2}', .24, 1.1, 80, 5000, 14), .004, -4), (shape(bed(N('court/vulture_shake', 2, 5, 7, 4)[i], .24, .75, 300, 4000), [(0, -16), (.08, 0), (.24, -22)]), .03, -9), (blow(N('ossuary/bone_shift', 4, 7, 5, 9)[i], .05, .8, 500, 5000, 50), .02, -14)), .32, .002, .12)
def tear(i, rng):
    """steel in the wing: a slap, then the skin runs open to the edge, stitch by stitch, and it squawks once, hoarse"""
    T = [.62, .7, .56][i]; L = T-.1; return cutto(add((blow(N('court/cloth_snap', 8, 12, 9)[i], .16, 1., 110, 8000, 20), 0, 0), (blow(f'scorpion/hit{i}', .12, 1.05, 220, 9000, 24), 0, -4), (shape(pulses(N('ribbon_snap', 2, 6, 8, 3, 5), L, ramp((0, 70), (L, 34)), rng, .022, (.9, 1.5), 700, 12000, 90, .35), [(0, -4), (.1, 0), (L, -18)]), .015, -3), (shape(bed(N('glassworks/drag_wet', 4, 6, 9)[i], L, 1.1, 600, 10000)*jolt(int(L*SR), rng, 34, 10, .009), [(0, -6), (.08, 0), (L, -26)]), .015, -6), (shape(horn(bend(whole(['crow_04', 'crow_01', 'crow_06'][i], .8, 500, 9000, 2.5, opens(['crow_04', 'crow_01', 'crow_06'][i])), (.8, 1.15, .6), .3))*rough(int(.3*SR), rng, 32, 75, 11), [(0, -16), (.03, 0), (.18, -4), (.3, -30)]), .05, -2)), T, .0008, .16)
def rattle(i, rng):
    """a dying breath: air goes out of a long neck over loose cords, the clicks come slower and slower, and stop"""
    T = [1.7, 1.95][i]; n = int(T*SR); return cutto(add((shape(pulses(TAP+N('ossuary/bone_shift', 11, 14, 7), T-.1, ramp((0, 26), (T*.5, 13), (T, 5)), rng, .035, (.55, .75), 250, 5000, 60, .25, ramp((0, 0), (T, -13))), [(0, -8), (.12, 0), (T-.1, -8)]), 0, 0), (shape(horn(bed(HISS[i+2], T, .68, 350, 8000))*rough(n, rng, 14, 34, 9), [(0, -12), (.18, 0), (T*.5, -7), (T, -34)]), 0, -2), (shape(bed(f'scorpion/breath{i+1}', T, .75, 200, 4500), [(0, -14), (.25, 0), (T, -28)]), 0, -7)), T, .012, .3)
LIST = [('flyer-snap', snap, 3, -15), ('flyer-beat', beat, 4, -21), ('flyer-wind', wind, 2, -18), ('flyer-scream', scream, 3, -12.5), ('flyer-clack', clack, 3, -18), ('flyer-beak', beak, 2, -14.5), ('flyer-knuckle', knuckle, 4, -26), ('flyer-tear', tear, 3, -14.5), ('flyer-rattle', rattle, 2, -17)]
