"""The Tyrant: twelve metres of a plain animal, and nobody on this shore that it has to impress. No elephant, no lion of the pictures, no scream: air in great quantity through a wide throat, and a chest that opens and shuts under it. Its feet are felt more than heard. Design: design/shore/DINOSAURS.md, 6
   Open beach: every sound is dry, nothing hangs in the air."""
from kit import *
from club import weight, spray, EARTH, DRIFT, GRUNT, FEET, LOUD, EFFORT
HISS = N('court/vulture_hiss', 1, 3, 8, 5, 4, 7)
def gullet(x): return throat(x, (85, .55, 0), (230, .45, -1), (560, .4, -5), (1300, .42, -11), (2900, .4, -20), floor=-34)      # a wide throat, open
def deep(x): return throat(x, (75, .5, 0), (190, .45, -3), (430, .4, -9), (1000, .4, -17), floor=-40)                             # the same with the jaws shut
def beats(T, rng, a, b, r=.4): """the cords of it, so slow that one hears each"""; return pulses(GRUNT+['scorpion/growl1', 'scorpion/growl2'], T, ramp((0, a), (T*.5, max(a, b)), (T, b)), rng, .13, (r*.85, r*1.2), 38, 2400, 18, .2)
def gust(T, i=0, r=.5): """what a chest that size breathes"""; return add((bed(HISS[i % 6], T, r, 160, 5200, 4), 0, 0), (bed(N('glassworks/steam_puff', 1+i % 6)[0], T, r*1.1, 220, 6000, 4, .05), 0, -4), (bed(f'scorpion/breath{i % 5}', T, r*.9, 110, 3200, 4), 0, -3))
def bulk(i, T, rng, r=.42, dep=7):
    """the voice itself: big animals slowed to its size; steady, rough, without a pitch it could keep"""
    n = int(T*SR); K = ['scorpion/growl1', 'scorpion/fury0', 'scorpion/hurt1', 'scorpion/growl2', 'scorpion/hurt2']; f = lambda j, q: steady(bed(K[(i+j) % 5], T, q, 38, 3800, 3, .1), .2, .7)
    return even(add((f(0, r)*rough(n, rng, 11, 24, dep), 0, 0), (f(1, r*1.12)*rough(n, rng, 15, 33, dep), 0, -2), (f(2, r*.86)*rough(n, rng, 8, 19, dep), 0, -2)))
def step(i, rng):
    """six tons on three toes: the ground takes it, a short push from below, and the sand under the toes closes. No boom behind it"""
    return cutto(add((blow(EARTH[i+2], .42, .42, 28, 300, 9), 0, 0), (weight(i, .4, .5, 1700), 0, -1), (blow(f'scorpion/step_sand{i*2+1}', .34, .5, 50, 2600, 10), .006, -5), (shape(spray(.45, i, .7), [(0, -14), (.06, 0), (.45, -28)]), .03, -15)), .52, .003, .22)
def breath(i, rng):
    """awake and standing: in through the nose, a moment, and out, wider"""
    a, b = [(.7, 1.05), (.8, 1.2), (.62, .95)][i]; return cutto(add((shape(gust(a, i, .52), [(0, -20), (a*.7, 0), (a, -22)]), 0, -5), (shape(gust(b, i+2, .42), [(0, -14), (.16, 0), (b*.5, -6), (b, -32)]), a+.08, 0), (shape(deep(beats(b, rng, 15, 9)), [(0, -12), (.2, 0), (b, -26)]), a+.08, -9)), a+b+.1, .05, .35)
def asleep(i, rng):
    """asleep: a slow bellows, and at the end of it a loose flutter in the nose"""
    a, b = [(1.15, 1.6), (1.3, 1.75)][i]; return cutto(add((shape(gust(a, i+1, .38), [(0, -24), (a*.75, 0), (a, -24)]), 0, -6), (shape(gust(b, i+3, .33), [(0, -18), (.3, 0), (b*.5, -5), (b, -34)]), a+.2, 0), (shape(deep(beats(b, rng, 10, 7, .36)), [(0, -20), (b*.4, 0), (b, -24)]), a+.2, -8)), a+b+.25, .12, .6)
def sniff(i, rng):
    """nostrils as wide as a hand: two short pulls, one long. It has his scent on the side where it cannot see"""
    p = []; t = 0
    for j, L in enumerate([(.17, .2, .55), (.2, .16, .16, .5)][i]): p.append((shape(gust(L, i+j, .8), [(0, -14), (L*.6, 0), (L, -24)]), t, -4 if L < .3 else 0)); t += L+rng.uniform(.05, .12)
    return cutto(add(*p), t, .012, .06)
def growl(i, rng):
    """jaws shut, not yet meant: the chest runs, one beat after another, and the sand could feel it"""
    T = [1.9, 2.2][i]; return cutto(add((shape(deep(beats(T, rng, [13, 11][i], [17, 15][i], .38)), [(0, -16), (T*.35, -2), (T*.6, 0), (T, -26)]), 0, 0), (shape(deep(bulk(i, T, rng, .36)), [(0, -18), (T*.5, 0), (T, -26)]), 0, -2), (shape(gust(T, i, .36), [(0, -20), (T*.55, 0), (T, -26)]), 0, -14)), T, .06, .5)
def jaw(i, rng):
    """the tell of the bite, 1 s: the jaw comes down on its hinge, sinew and spit, the breath is already there"""
    T = 1.; n = int(T*SR); return cutto(add((shape(bed(N('ossuary/root_creak', 4, 6)[i], T, .55, 70, 2600, 3.5)*jolt(n, rng, 9, 15, .035), [(0, -14), (.35, 0), (.7, -6), (T, -22)]), 0, 0), (shape(gust(T, i+1, .5), [(0, -20), (.8, 0), (T, -18)]), 0, -4), (shape(gullet(beats(T, rng, 12, 21, .46)), [(0, -16), (.85, 0), (T, -14)]), 0, -4), (shape(bed(N('glassworks/drag_wet', 2, 7)[i], T, .5, 250, 4500)*jolt(n, rng, 8, 14, .02), [(0, -12), (.4, 0), (T, -16)]), 0, -12)), T, .02, .12)
def snap(i, rng):
    """the jaws meet: teeth like tent pegs, two halves of a skull, the air driven out at the sides. Short, and nothing after it"""
    return cutto(add((blow(N('field/shutter_bang', 2, 5, 8)[i], .24, .5, 45, 1600, 15, 4), 0, 0), (blow(N('court/wood_splinter', 1, 5, 8)[i], .18, .5, 80, 5000, 20), 0, 0), (blow(f'scorpion/jaws{i}', .16, .58, 180, 9000, 22), .003, -2), (blow(EARTH[i], .26, .6, 38, 500, 13), 0, -2), (shape(gust(.24, i, .9), [(0, 0), (.24, -28)]), .012, -10), (blow(N('glassworks/step_puddle', 4, 9, 13)[i], .14, .6, 200, 5000, 24), .02, -9)), .42, .0008, .18)
def lunge(i, rng):
    """it throws itself forward: the whole chest let go in one hoarse push. Not a roar, it has no time for one"""
    T = [.85, .95][i]; return cutto(add((shape(gullet(bulk(i+1, T, rng, .5, 6)), [(0, -14), (.07, 0), (T*.5, -3), (T, -30)]), 0, 0), (shape(gust(T, i, .62), [(0, -10), (.08, 0), (T, -28)]), 0, -4), (shape(gullet(beats(T, rng, 27, 14, .5)), [(0, -10), (.07, 0), (T, -26)]), 0, -3)), T, .008, .28)
def plough(i, rng):
    """the lower jaw through the beach: a bow wave of sand as high as he is"""
    T = [.95, 1.05][i]; n = int(T*SR); return cutto(shape(add((bed(N('field/slide_earth', 5, 2)[i], T, .5, 40, 2600)*jolt(n, rng, 12, 6, .05), 0, 0), (bed(N('court/slide_drift', 3, 6)[i], T, .6, 90, 7000), 0, 0), (bed(f'scorpion/rake_sand{i*2}', T, .62, 100, 7000), 0, -2), (spray(T, i+6, .9), 0, -3), (bed(N('court/roll_drift', 4, 6)[i], T, .45, 32, 500), 0, -1)), [(0, -10), (.09, 0), (.48, -2), (.62, -10), (T, -32)]), T, .006, .35)
def claws(i, rng):
    """before the run: a hind foot scrapes the ground once, three furrows, sand flies far behind"""
    T = .62; return cutto(shape(add((bed(f'scorpion/rake_sand{i}', T, .62, 90, 7000, at=.05), 0, 0), (bed(N('field/slide_earth', 1, 3, 6)[i], T, .6, 45, 3000), 0, 0), (spray(T, i+3, .95), .03, -5), (weight(i, .3, .55, 1200), 0, -5)), [(0, -8), (.1, 0), (.28, -4), (T, -30)]), T, .006, .25)
def lift(i, rng):
    """the tell of the stamp, .95 s: a leg goes up over him and hangs. Sand trickles from the claws, and the growl waits with it"""
    T = 1.; return cutto(add((shape(add((bed('court/sand_fall_loop', T, .9, 700, 11000, 4, [3, 9][i]), 0, 0), (pulses(N('court/pebble_fall', 1, 3, 6, 9), T, ramp((0, 32), (T, 9)), rng, .04, (.8, 1.2), 700, 9000, 60), 0, -6)), [(0, -12), (.16, 0), (T, -14)]), 0, 0), (shape(deep(beats(T, rng, 14, 20, .42)), [(0, -14), (.8, 0), (T, -8)]), 0, 0), (shape(bed(DRIFT[i+1], .3, .6, 50, 1500), [(0, 0), (.3, -26)]), 0, -7)), T, .012, .12)
def stamp(i, rng):
    """the foot comes down on the place where he was: the heaviest thing on this beach, and a ring of sand runs out from it"""
    return cutto(add((blow(EARTH[i+3], .8, .36, 26, 320, 5.5), 0, 0), (weight(i+4, .7, .44, 3200), 0, 0), (blow(f'scorpion/land_sand{i}', .6, .5, 38, 5000, 8), .002, -1), (shape(spray(1.05, i, .7), [(0, -10), (.09, 0), (.4, -6), (1.05, -32)]), .02, -4)), 1.15, .001, .5)
def tail(i, rng):
    """five metres of tail as thick as a horse go round behind it: air pushed, not cut, and sand taken along"""
    T = [.72, .8][i]; p = T*.42; return cutto(add((shape(bed(N('court/cloth_flap', 4, 7)[i], T, .42, 32, 520, 4), [(0, -20), (p, 0), (T, -28)]), 0, 0), (shape(bed(N('wings', 2, 4)[i], T, .45, 60, 1700, 4), [(0, -22), (p, 0), (T, -28)]), 0, -2), (shape(spray(T, i+5, .85), [(0, -24), (p+.07, 0), (T, -16)]), 0, -7)), T, .035, .25)
def slam(i, rng):
    """hip and shoulder thrown sideways: hide and ribs first, dull, then the weight arrives on one leg"""
    return cutto(add((weight(i+2, .6, .46, 2600), 0, 0), (blow(N('court/vulture_land', 6, 3)[i], .4, .5, 45, 2600, 9), 0, 0), (blow(N('court/cloth_snap', 6, 10)[i], .24, .5, 55, 3500, 15), 0, -3), (blow(EARTH[i+4], .7, .38, 28, 280, 6), .09, -1), (shape(spray(.8, i+2, .7), [(0, -12), (.1, 0), (.8, -30)]), .06, -8)), .95, .001, .4)
def crash(i, rng):
    """its run ends in stone or a trunk: a skull, a shoulder, and what comes down after"""
    return cutto(add((weight(i+3, .8, .42, 3200), 0, 0), (blow(f'scorpion/crash{i}', .8, .5, 45, 5500, 6), 0, 0), (blow(N('field/shutter_bang', 1, 4)[i], .3, .45, 45, 1800, 12, 4), 0, -2), (blow(N('court/rock_far', 2, 5)[i], .6, .7, 50, 3000, 6), .05, -5), (shape(pulses(N('court/pebble_fall', 1, 4, 7, 10, 12), 1., ramp((0, 34), (1., 4)), rng, .06, (.6, 1.), 300, 8000, 45), [(0, -6), (.12, 0), (1., -18)]), .1, -9)), 1.3, .001, .5)
def flesh(i, rng):
    """steel into a flank as thick as a wall: it goes in, and nothing answers"""
    return cutto(add((blow(f'scorpion/wound{i % 3}', .24, .7+.07*(i//3), 60, 5500, 15), 0, 0), (blow(f'scorpion/hit{i % 4}', .14, .75, 120, 6500, 22), 0, -3), (blow(N('glassworks/step_puddle', 15, 8, 6, 12, 3)[i], .18, .55, 70, 2600, 17), .003, -4), (blow(DRIFT[(i+3) % 7], .2, .7, 45, 700, 16), 0, -3)), .36, .0006, .15)
def pain(i, rng):
    """more anger than hurt: the breath catches, breaks open for a moment, and is shut again"""
    T = [.8, .72, .9][i]; return cutto(add((shape(gullet(bend(bulk(i+2, T*1.4, rng, .56, 8), (.85, 1.15, .8), T)), [(0, -12), (.05, 0), (T*.45, -5), (T, -32)]), 0, 0), (shape(gust(T, i+3, .72), [(0, -6), (.05, 0), (T, -28)]), 0, -5)), T, .005, .25)
def stagger(i, rng):
    """a leg does not hold: a grunt knocked out of it, two feet that look for the ground, breath"""
    T = 1.4; return cutto(add((shape(gullet(bulk(i, .7, rng, .52, 8)), [(0, -10), (.05, 0), (.35, -6), (.7, -30)]), 0, 0), (step(i, rng), .22, -3), (step(i+2, rng), [.52, .6][i], -5), (shape(gust(.8, i+2, .5), [(0, -18), (.25, 0), (.8, -30)]), .58, -5)), T, .005, .4)
def dazed(i, rng):
    """it stands and swims: loose breath in and out, a growl that does not get going"""
    T = [1.8, 1.95][i]; return cutto(add((shape(gust(T, i+1, .42), [(0, -10), (.3, 0), (.7, -14), (1.15, -1), (T, -30)]), 0, 0), (shape(deep(beats(T, rng, 9, 13, .4)), [(0, -20), (.45, -4), (.75, -18), (1.2, 0), (T, -26)]), 0, 0)), T, .04, .5)
def wake(i, rng):
    """2.4 s: the nose first, then a breath that fills all of it, then the legs, and the growl is there when it stands"""
    T = 2.6; return cutto(add((sniff(0, rng), 0, -5), (shape(gust(1., 2, .42), [(0, -20), (.7, 0), (1., -20)]), .55, -4), (shape(bed('court/roll_drift_05', 1.1, .5, 45, 3500), [(0, -14), (.4, 0), (1.1, -26)]), .7, -5), (weight(2, .4, .55, 1700), 1.25, -5), (weight(4, .4, .5, 1700), 1.7, -3), (shape(deep(beats(1.2, rng, 12, 17, .4)), [(0, -20), (.7, 0), (1.2, -24)]), 1.4, 0), (shape(spray(1.2, 4, .8), [(0, -14), (.3, 0), (1.2, -28)]), .85, -12)), T, .02, .5)
def grunt(i, rng):
    """effort: short, from low down, jaws half shut"""
    T = [.5, .56, .46][i]; return cutto(add((shape(deep(bulk(i, T, rng, [.55, .5, .6][i], 5)), [(0, -12), (.05, 0), (T*.4, -4), (T, -28)]), 0, 0), (shape(gust(T, i, .62), [(0, -8), (.05, 0), (T, -28)]), 0, -8)), T, .007, .15)
def inhale(i, rng):
    """the tell of the roar, .7 s: it stops, the head goes up, and it takes the air away from him"""
    T = [.74, .8][i]; return cutto(add((shape(gust(T, i, .6), [(0, -22), (T*.82, 0), (T, -26)]), 0, 0), (shape(deep(bed('scorpion/leaves0', T, .45, 50, 1600)), [(0, -24), (T*.8, 0), (T, -26)]), 0, -4)), T, .04, .07)
def roar(i, rng):
    """1.5 s, once in the fight. The mouth opens on it, it does not begin at its loudest and it does not scream: a wall of breath with a chest beating behind it, that breaks up toward the end into single beats and spit"""
    T = [2.05, 2.2][i]; n = int(T*SR); e = [(0, -13), (.13, -2), (.34, 0), (1.1, -1), (1.45, -6), (T, -34)]
    return cutto(shape(add((gullet(bulk(i, T, rng, [.44, .4][i], 8)), 0, 0), (gullet(beats(T, rng, [21, 19][i], 9, .42)), 0, 0), (steady(gust(T, i, .46), .2, .6)*rough(n, rng, 17, 41, 5), 0, -4), (shape(bed(N('court/roll_drift', 2, 5)[i], T, .42, 30, 260), [(0, 0), (T, 0)]), 0, -3), (shape(bed(N('glassworks/drag_wet', 3, 8)[i], T, .5, 300, 5000)*jolt(n, rng, 13, 15, .014), [(0, -14), (1.1, -4), (T, 0)]), 0, -13)), e), T, .012, .55)
def fall(i, rng):
    """the ground shakes once: the hip, the ribs, the skull after them, and then only sand coming down"""
    return cutto(add((blow(EARTH[3], 1.3, .3, 24, 260, 3.4), 0, 0), (weight(4, 1.1, .36, 2800), 0, 0), (blow('court/vulture_land_06', .8, .42, 38, 2600, 6), .05, -2), (weight(2, .8, .42, 2400), .21, -4), (blow('court/wood_splinter_05', .2, .4, 70, 2200, 16), .22, -9), (weight(6, .5, .6, 2600), .52, -7), (shape(spray(2., 2, .6), [(0, -12), (.16, 0), (.8, -9), (2., -34)]), .04, -6)), 2.3, .001, .9)
def die(i, rng):
    """over two steps that do not hold: it still wants him. The voice goes under, the breath runs on alone, stops, and once more"""
    T = 3.6; return cutto(add((shape(gullet(bend(bulk(2, 2.4, rng, .5, 8), (1.1, .95, .75, .55), 1.9)), [(0, -10), (.07, 0), (.8, -4), (1.9, -32)]), 0, 0), (shape(gullet(beats(1.9, rng, 22, 6, .44)), [(0, -8), (.1, 0), (1.9, -22)]), 0, -2), (shape(gust(1.6, 1, .42), [(0, -20), (.4, 0), (1.6, -30)]), 1.1, -6), (shape(gust(.9, 3, .36), [(0, -16), (.2, 0), (.9, -32)]), 2.65, -13)), T, .008, .8)
# not in the list: growl and roar. They are throats of real animals now (../sound/real/real.py); the recipes above are how they were, and the other sounds still borrow from them
LIST = [('tyrant-step', step, 4, -17.5, FEET), ('tyrant-breath', breath, 3, -21, EFFORT), ('tyrant-sleep', asleep, 2, -22, EFFORT), ('tyrant-sniff', sniff, 2, -19.5, EFFORT), ('tyrant-jaw', jaw, 2, -17.5, EFFORT), ('tyrant-snap', snap, 3, -11.5, .85), ('tyrant-lunge', lunge, 2, -15, LOUD), ('tyrant-plough', plough, 2, -12.5, .8), ('tyrant-claws', claws, 3, -15.5, .7), ('tyrant-lift', lift, 2, -17.5, EFFORT), ('tyrant-stamp', stamp, 2, -11.5, .85), ('tyrant-tail', tail, 2, -15, .7), ('tyrant-slam', slam, 2, -12.5, .85), ('tyrant-crash', crash, 2, -11.5, .85), ('tyrant-flesh', flesh, 5, -15, .8), ('tyrant-pain', pain, 3, -15.5, LOUD), ('tyrant-stagger', stagger, 2, -16, LOUD), ('tyrant-dazed', dazed, 2, -19, EFFORT), ('tyrant-wake', wake, 1, -16, LOUD), ('tyrant-grunt', grunt, 3, -18.5, EFFORT), ('tyrant-inhale', inhale, 2, -18.5, EFFORT), ('tyrant-fall', fall, 1, -11.5, .85), ('tyrant-die', die, 1, -15, LOUD)]
