"""The Club-tail: nine metres of horn on four pillars, and at the end of it a club as heavy as a man. It hunts nobody. Slow, broad, deep: sand under great weight, plates that grind, and a grazing animal's voice, all breath and belly. Design: design/shore/DINOSAURS.md, 7. The words its body says: MARKS in game/vista/js/clubtail-clips.js
   Open beach: every sound is dry and short, nothing hangs in the air."""
from kit import *
GRUNT = N('court/vulture_grunt', 5, 10, 2, 6, 8, 4); CREAK = N('ossuary/root_creak', 1, 3, 5, 7, 2, 6); EARTH = N('field/fall_earth', 1, 2, 3, 4, 5, 6, 7); DRIFT = N('court/fall_drift', 1, 2, 3, 4, 5, 6, 7)
FEET, LOUD, EFFORT = .45, .48, .33           # highest point of a footfall, of a cry, of a grunt. A foot steps back while there is a voice (js/great-snd.js), so that both together stay below the desk's limiter
def barrel(x): return throat(x, (115, .5, 0), (330, .42, -2), (820, .4, -7), (1900, .4, -15), floor=-32)          # a chest as wide as a cart, mouth nearly shut
def moan(i, T, rng, r=.5, lo=55, hi=2600, dep=6):
    """the voice: beasts' growls and breath, slowed until only the chest is left. Air first, then voice, and it never holds a pitch"""
    n = int(T*SR); a = bed(['scorpion/growl0', 'scorpion/growl2', 'scorpion/growl1'][i % 3], T, r, lo, hi, 3); b = bed(f'scorpion/breath{i % 5}', T, r*.9, 120, 3800, 4); c = bed(GRUNT[i % 6], T, r*.72, lo, 1800, 3.5)
    return even(add((barrel(steady(a, .16, .6))*rough(n, rng, 13, 27, dep), 0, 0), (barrel(steady(c, .16, .6))*rough(n, rng, 9, 21, dep), 0, -2), (shape(steady(b, .2, .6), [(0, 0), (T, 0)]), 0, -11)))
def weight(i, L=.5, r=.6, hi=3500): return add((blow(EARTH[i % 7], L, r, 32, 420, 8), 0, 0), (blow(DRIFT[i % 7], L, r*1.1, 40, hi, 9), 0, 0), (blow(f'scorpion/land_sand{i % 2}', L, r*1.05, 40, hi, 10), .003, -4))
def spray(T, i=0, r=.8): return add((bed(N('court/sand_gust', 1+i % 8)[0], T, r, 700, 12000, at=.8), 0, 0), (bed(N('court/slide_drift', 1+i % 6)[0], T, r, 200, 8000), 0, -2))
def horn(i, L=.16, r=.6, hi=3200): return add((blow(N('court/wood_splinter', 1+i % 10)[0], L, r, 90, hi, 26), 0, 0), (blow(N('field/shutter_bang', 1+i % 8)[0], L, r*1.05, 70, 1500, 26, 4), 0, -3), (blow(N('ossuary/step_bone', 1+(i*3) % 24)[0], L*.6, r, 200, 4200, 38, 4), .001, -5))
def plates(i, rng):
    """the plates of its back slide over each other: horn on horn, slow, it catches and gives"""
    T = [.9, 1.1, .8][i]; n = int(T*SR); return cutto(shape(add((bed(CREAK[i], T, .62, 90, 3200, 3.5)*jolt(n, rng, 11, 15, .03), 0, 0), (bed(N('court/wagon_break', 1+i)[0], T, .55, 120, 3500, 4)*jolt(n, rng, 8, 14, .03), 0, -8), *[(horn(i*3+j, .12, .55+.05*j, 2600), T*q, -9-j) for j, q in enumerate((.18, .43, .7))]), [(0, -12), (T*.25, 0), (T*.7, -3), (T, -26)]), T, .02, .25)
def step(i, rng):
    """a foot as wide as a barrel is set down: the sand gives under it, grains run back. No boom"""
    return cutto(add((weight(i+1, .34, .62, 1900), 0, 0), (blow(f'scorpion/step_sand{i*2}', .3, .62, 60, 3500, 11), .004, -3), (shape(spray(.34, i), [(0, -12), (.05, 0), (.34, -26)]), .02, -15)), .42, .002, .16)
def thud(i, rng):
    """the club comes down on dry sand: heavy and very short, and what it threw up falls back"""
    return cutto(add((weight(i, .4, .68, 4200), 0, 0), (horn(i+4, .1, .5, 1800), .002, -9), (shape(spray(.55, i+2), [(0, -10), (.05, 0), (.55, -28)]), .015, -9)), .62, .001, .25)
def furrow(i, rng):
    """the club is drawn through sand to one side, ploughing: a low push and a hiss of grains that grows until it lets go"""
    T = [.8, .9][i]; n = int(T*SR); return cutto(shape(add((bed(N('field/slide_earth', 2, 5)[i], T, .55, 50, 2600)*jolt(n, rng, 9, 7, .06), 0, 0), (bed(N('court/slide_drift', 1, 5)[i], T, .7, 80, 6000), 0, -1), (spray(T, i+4, .9), 0, -7)), [(0, -16), (.2, -6), (T*.7, 0), (T, -20)]), T, .03, .2)
def bury(i, rng):
    """the whole club goes into the sand and stays: a blow with the air taken out of it, then the crater runs in"""
    return cutto(add((weight(i+3, .6, .5, 3600), 0, 0), (blow(EARTH[i+4], .5, .42, 28, 260, 6), 0, -1), (horn(i+1, .14, .45, 1500), .002, -8), (shape(spray(1., i, .75), [(0, -9), (.07, 0), (.4, -9), (1., -30)]), .02, -6)), 1.05, .001, .45)
def tug(i, rng):
    """it pulls: horn strains, the sand holds"""
    T = .52; n = int(T*SR); return cutto(shape(add((bed(CREAK[i+2], T, .7, 90, 2800, 3.5)*jolt(n, rng, 14, 14, .025), 0, 0), (bed(N('field/slide_earth', 1, 4)[i], T, .6, 60, 2500)*jolt(n, rng, 10, 12, .04), 0, -1), (spray(T, i+1), 0, -14)), [(0, -14), (.24, 0), (.36, -5), (T, -26)]), T, .015, .15)
def torn(i, rng):
    """it comes free, with a barrow of sand behind it that rains down"""
    return cutto(add((blow(DRIFT[i+5], .4, .7, 50, 4500, 9), 0, 0), (blow(CREAK[i+3], .16, .8, 120, 3500, 20), 0, -5), (shape(spray(1.05, i+3, .95), [(0, -8), (.09, 0), (.4, -7), (1.05, -30)]), .01, 1), (shape(pulses(N('court/pebble_fall', 2, 5, 8, 11), .7, ramp((0, 40), (.7, 8)), rng, .04, (.7, 1.1), 500, 9000, 60), [(0, -12), (.15, 0), (.7, -16)]), .18, -12)), 1.1, .003, .4)
def scrape(i, rng):
    """a forefoot rakes the sand back, once. It means him"""
    T = .5; return cutto(shape(add((bed(f'scorpion/rake_sand{i}', T, .72, 110, 6500, at=.05), 0, 0), (bed(N('field/slide_earth', 3, 6, 2)[i], T, .7, 60, 3500), 0, -1), (spray(T, i+5, .9), 0, -8)), [(0, -14), (.1, 0), (.25, -3), (T, -28)]), T, .012, .18)
def inhale(i, rng):
    """it fills itself before it goes round: a long pull of air, and there it is held"""
    T = [.78, .85][i]; return cutto(add((shape(bed(f'scorpion/breath{i*2}', T, .55, 180, 5500), [(0, -18), (T*.8, 0), (T, -30)]), 0, 0), (shape(barrel(bed('scorpion/leaves0', T, .5, 70, 1500)), [(0, -22), (T*.8, 0), (T, -30)]), 0, -7)), T, .03, .08)
def breath(i, rng):
    """let go through the nose: warm, wide, tired, the plates sink with it"""
    T = [1.35, 1.55][i]; return cutto(add((shape(bed(f'scorpion/breath{i*2+1}', T, .5, 130, 4200), [(0, -16), (.14, 0), (T*.5, -6), (T, -32)]), 0, 0), (shape(moan(i, T, rng, .42, 50, 900), [(0, -14), (.2, 0), (T, -30)]), 0, -7)), T, .03, .4)
def side(i, rng):
    """all of it on its flank at once: sand, a rib cage, spikes that go in"""
    return cutto(add((weight(i+2, .8, .46, 3200), 0, 0), (blow(EARTH[i+5], .7, .38, 28, 300, 5), .01, -1), *[(horn(i*4+j, .16, .5+.05*j, 2600), .03+.045*j, -7-j*2) for j in range(4)], (shape(spray(1.1, i+1, .7), [(0, -10), (.1, 0), (1.1, -30)]), .02, -6), (shape(moan(i, .5, rng, .55), [(0, 0), (.5, -26)]), .03, -9)), 1.2, .001, .5)
def belly(i, rng):
    """it drops flat: the belly plate settles into sand and shuts"""
    return cutto(add((weight(4, .6, .52, 2400), 0, 0), (blow(DRIFT[1], .5, .6, 45, 2500, 8), .07, -4), (plates(1, rng)[:int(.7*SR)], .1, -8), (shape(spray(.8, 6, .7), [(0, -12), (.1, 0), (.8, -28)]), .02, -10)), .95, .002, .4)
def haunch(i, rng):
    """the hind legs give way: a dull double drop"""
    return cutto(add((weight(i, .5, .55, 2400), 0, 0), (weight(i+3, .5, .5, 1800), [.11, .15][i], -4), (horn(i+6, .14, .5, 2200), [.12, .16][i], -10), (shape(spray(.7, i, .7), [(0, -12), (.12, 0), (.7, -28)]), .03, -11)), .85, .002, .35)
def fall(i, rng):
    """it settles like a hut falling in: the belly, one flank, plate after plate, and then only sand running"""
    return cutto(add((weight(5, 1., .4, 3000), 0, 0), (blow(EARTH[3], .9, .34, 26, 260, 4), .02, 0), (weight(2, .7, .5, 2400), .24, -5), *[(horn(j*2+1, .2, .46+.04*(j % 4), 2600), .08+.1*j+.02*(j % 3), -8-j*1.6) for j in range(8)], (shape(plates(1, rng), [(0, 0), (1.1, -14)]), .3, -9), (shape(spray(1.9, 2, .6), [(0, -10), (.15, 0), (.8, -10), (1.9, -32)]), .03, -7)), 2.1, .001, .8)
def chin(i, rng): return cutto(add((weight(6, .3, .72, 1800), 0, 0), (shape(bed('scorpion/breath3', .7, .55, 150, 3500), [(0, -14), (.1, 0), (.7, -28)]), .05, -9), (shape(spray(.4, 0, .8), [(0, -8), (.4, -26)]), .01, -14)), .8, .002, .35)
def roll(i, rng):
    """the club rolls half a turn in its own hollow and lies still"""
    T = .9; n = int(T*SR); return cutto(shape(add((bed('court/roll_drift_03', T, .55, 45, 3000)*jolt(n, rng, 7, 8, .08), 0, 0), (horn(2, .16, .46, 1500), .34, -9), (spray(T, 3, .7), 0, -12)), [(0, -14), (.3, 0), (.5, -6), (T, -30)]), T, .03, .4)
def air(i, rng):
    """a ton of tail goes through the air an arm above the sand: a wide low push, no whistle"""
    T = [.62, .7, .55][i]; p = T*.42; return cutto(add((shape(bed(N('court/cloth_flap', 3, 6, 9)[i], T, .5, 38, 700, 4), [(0, -20), (p, 0), (T, -28)]), 0, 0), (shape(bed(N('wings', 1, 3, 5)[i], T, .55, 70, 2200, 4), [(0, -22), (p, 0), (T, -28)]), 0, -3), (shape(spray(T, i+2, 1.), [(0, -26), (p+.06, 0), (T, -18)]), 0, -9)), T, .03, .2)
def steel(i, rng):
    """a blade on its plates: dull, like wet wood, and dead at once"""
    return cutto(add((horn(i*2+1, .11, .8, 4200), 0, 0), (blow(f'scorpion/hit_tail{i % 3}', .09, .72, 160, 5000, 34), 0, -3), (blow(EARTH[i], .1, 1., 60, 600, 28), 0, -5), *[(blow(N('court/pebble_fall', 1+i*3+j)[0], .03, .95, 900, 8000, 80), .03+.03*j+rng.uniform(0, .02), -14-j*2) for j in range(3)]), .24, .0006, .1)
def flesh(i, rng):
    """behind the plates: the blade goes into something thick and soft"""
    return cutto(add((blow(f'scorpion/wound{i % 3}', .22, .78+.07*(i//3), 70, 5200, 16), 0, 0), (blow(N('glassworks/step_puddle', 6, 7, 15, 4, 11)[i], .16, .62, 80, 2800, 18), .002, -4), (blow(DRIFT[i+1], .16, .8, 60, 900, 18), 0, -4)), .34, .0006, .14)
def crack(i, rng):
    """half its strength is gone and the club splits: one dry crack through a thing as thick as a tree"""
    return cutto(add((blow('court/wood_splinter_08', .2, .5, 90, 6000, 14), 0, 0), (blow('court/wood_splinter_02', .22, .62, 120, 8000, 16), .035, -2), (blow('crack_03', .3, .7, 80, 4500, 14, 4), 0, -5), (horn(4, .2, .42, 1800), 0, -3), (weight(1, .4, .6, 1800), 0, -5), (shape(pulses(N('court/wood_tick', 2, 5, 9, 12), .5, ramp((0, 28), (.5, 5)), rng, .05, (.6, .9), 300, 6000, 40), [(0, 0), (.5, -14)]), .08, -11)), .75, .0008, .3)
def crash(i, rng):
    """its shoulder runs into rock: horn, stone, and grit coming down"""
    return cutto(add((weight(i+1, .6, .5, 3000), 0, 0), (blow(f'scorpion/crash{i}', .6, .62, 60, 6000, 7), 0, -1), (horn(i*3, .2, .48, 3000), .002, -2), (horn(i*3+4, .16, .55, 3000), .07, -7), (shape(pulses(N('court/pebble_fall', 1, 4, 7, 10), .8, ramp((0, 34), (.8, 5)), rng, .05, (.7, 1.1), 400, 9000, 50), [(0, -6), (.1, 0), (.8, -16)]), .08, -10)), 1.05, .001, .45)
def groan(i, rng):
    """the warning: from the belly, jaws shut, long and unwilling. It swells, it says: go"""
    T = [1.45, 1.6, 1.35][i]; return cutto(add((shape(moan(i, T, rng, [.5, .46, .54][i]), [(0, -20), (T*.3, -4), (T*.62, 0), (T, -26)]), 0, 0), (shape(barrel(pulses(GRUNT, T, ramp((0, 9), (T*.6, 14), (T, 8)), rng, .11, (.36, .5), 50, 1500, 22, .25)), [(0, -18), (T*.6, 0), (T, -22)]), 0, -4)), T, .05, .4)
def grunt(i, rng):
    """effort, with the jaws shut: the breath is pushed out by the blow it strikes"""
    T = [.46, .52, .42, .5][i]; return cutto(add((shape(moan(i+1, T, rng, [.66, .6, .72, .63][i], 70, 3200, 5), [(0, -12), (.045, 0), (T*.4, -4), (T, -28)]), 0, 0), (shape(bed(f'scorpion/breath{i}', T, .8, 300, 6000), [(0, -6), (.05, 0), (T, -28)]), 0, -9)), T, .006, .14)
def heave(i, rng):
    """everything it has: for the hammer, and once round"""
    T = [.8, .92][i]; return cutto(add((shape(moan(i, T, rng, [.6, .55][i], 60, 3600, 7), [(0, -14), (.1, 0), (T*.5, -2), (T, -28)]), 0, 0), (shape(barrel(bed(['scorpion/hurt1', 'scorpion/hurt2'][i], T, .5, 80, 3200, 3, at=.08)), [(0, -14), (.1, 0), (T, -26)]), 0, -3), (shape(bed(f'scorpion/breath{i+2}', T, .7, 300, 6500), [(0, -8), (.1, 0), (T, -28)]), 0, -9)), T, .008, .25)
def pain(i, rng):
    """it has been reached: a short bellow, cracked, and a breath drawn after it"""
    T = [.72, .64, .8][i]; return cutto(add((shape(barrel(bend(bed(['scorpion/hurt2', 'scorpion/hurt0', 'scorpion/hurt1'][i], T*1.4, .62, 90, 4200, 3, at=.06), (.9, 1.12, .8), T)), [(0, -10), (.05, 0), (T*.5, -7), (T, -30)]), 0, 0), (shape(moan(i+2, T, rng, .7, 70, 3600, 8), [(0, -10), (.05, 0), (T*.55, -8), (T, -30)]), 0, -2)), T, .005, .22)
def dazed(i, rng):
    """it does not know where it is: loose breath, a groan that starts twice and gives up"""
    T = [1.6, 1.75][i]; return cutto(add((shape(moan(i, T, rng, .47, 50, 2000, 8), [(0, -14), (.2, -3), (.48, -16), (.8, 0), (T, -28)]), 0, 0), (shape(bed(f'scorpion/breath{4-i}', T, .55, 200, 4500), [(0, -8), (.3, -2), (.6, -12), (1., 0), (T, -28)]), 0, -6)), T, .03, .4)
def die(i, rng):
    """the last of its air: a groan that sinks with the tail, breaks, and goes on as breath alone until there is none"""
    T = 2.9; return cutto(add((shape(bend(moan(0, T*1.2, rng, .58, 50, 2800, 7), (1.05, .95, .8, .62), T), [(0, -10), (.12, 0), (.9, -3), (1.6, -13), (T, -36)]), 0, 0), (shape(barrel(bed('scorpion/hurt1', 1.1, .5, 80, 3000, 3, at=.08)), [(0, -8), (.08, 0), (1.1, -26)]), 0, -3), (shape(bed('scorpion/breath2', 1.9, .42, 130, 3800), [(0, -20), (.6, 0), (1.9, -30)]), 1., -8)), T, .01, .9)
def chew(i, rng):
    """it grazes: a tuft torn off, and the jaws grind it, unhurried"""
    p = [(shape(bed(N('field/drag_straw', 2, 5, 8)[i], .3, .8, 250, 6500), [(0, -14), (.16, 0), (.3, -22)]), 0, 0)]; t = .42
    for j in range(3): p += [(shape(bed(N('field/step_stubble', 2+i*5+j)[0], .2, .7, 160, 4500), [(0, -12), (.07, 0), (.2, -22)]), t, -4-j), (blow(N('glassworks/step_puddle', 1+i*4+j)[0], .1, .55, 120, 2200, 26), t+.05, -11)]; t += rng.uniform(.3, .4)
    return cutto(add(*p), t, .01, .1)
# not in the list: groan, grunt and die. They are throats of real animals now (../sound/real/real.py); the recipes above are how they were
LIST = [('club-step', step, 4, -20, FEET), ('club-thud', thud, 3, -13, .8), ('club-furrow', furrow, 2, -17, .6), ('club-bury', bury, 2, -11.5, .85), ('club-tug', tug, 2, -19, .6), ('club-torn', torn, 2, -14.5, .7), ('club-scrape', scrape, 3, -17, .6), ('club-inhale', inhale, 2, -19, EFFORT), ('club-breath', breath, 2, -21, EFFORT), ('club-side', side, 2, -12, .85), ('club-belly', belly, 1, -15.5, .7), ('club-haunch', haunch, 2, -15.5, .7), ('club-fall', fall, 1, -11.5, .85), ('club-chin', chin, 1, -20, .5), ('club-roll', roll, 1, -21, .5), ('club-air', air, 3, -15.5, .7), ('club-plates', plates, 3, -21, .5), ('club-horn', steel, 4, -15.5, .8), ('club-flesh', flesh, 5, -15, .8), ('club-crack', crack, 1, -12, .85), ('club-crash', crash, 2, -12, .85), ('club-heave', heave, 2, -15.5, LOUD), ('club-pain', pain, 3, -15.5, LOUD), ('club-dazed', dazed, 2, -18.5, EFFORT), ('club-chew', chew, 3, -26)]
