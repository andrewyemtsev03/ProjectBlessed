"""Makes the sounds of the sting-tailed beast (game/vista/snd/scorpion/): a starved, eyeless, seven metre predator on four padded paws, with the tail of a scorpion. Kit: ../serpent/build_serpent.py and what that borrows.
   python build_scorpion.py <work folder with dl/> <repo root> [group ...]      dl/<key>.wav: sources.json (key -> archive.org item and file), all CC0
   Its VOICE is dogs, lions, a porcupine and a horse, slowed until they are as big as it is, dry and hoarse: more air and rattle than tone. Its TAIL is shell: bones, nuts, sherds. Its GROUND is stone and sand. Nothing is synthesised and nothing may hold a note (untune).
   Writes sounds.json: file, group, secs, loop, wind (the seconds of the wind-up a warning was made for)."""
import os, sys; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'serpent'))
from build_serpent import *
from build_serpent import seam, sf_k
OUT = f'{ROOT}/game/vista/snd/scorpion'
# ---- kit -------------------------------------------------------------------------------------------------------------------
SHELL = lambda: BONE(14)+SHERD()                                                     # what its armour is made of
def plate(i, L=.3, r=.6, k=14, hi=7000): b, s = BONE(14), SHERD(); return add((strike(*b[(i*3) % len(b)], L, r, 130, hi, k, 4), 0, 0), (strike(*s[(i*3+1) % len(s)], L, r*.85, 160, hi, k, 4), .001, -2))
def tick(T, rng, a, b, r=(.9, 1.5), g=0): return grains(NUT()+BONE(12), T, ramp((0, a), (T, b)), rng, .03, r, 1300, 15000, 65, lambda t: g, 7)
def quills(T, rng, a, b):
    """the rattle: hundreds of dry plate edges shaken against each other. Uneven in time and strength, so that it never hums"""
    n = int(T*SR); return hp(add((grains(SHELL()+NUT(), T, ramp((0, a), (T, b)), rng, .028, (.8, 1.35), 1100, 15000, 70, lambda t: 0, 8), 0, 0), (grains(SHERD(), T, ramp((0, a*.4), (T, b*.4)), rng, .05, (.5, .8), 500, 9000, 45), 0, -4))*rough(n, rng, 13, 31, 6), 420)
def slits(T, rng, i, r=.7, lo=1300): n = int(T*SR); return add((air('sr_hiss', [14.35, 27.0, 21.0, 33.0][i % 4], T, r, lo, 13000), 0, 0), (air('sr_exting', 20.9+i % 4*.9, T, r, lo, 12000), 0, -4))*rough(n, rng, 15, 38, 6)
def sand(T, i=0, r=.8, lo=250, hi=9000): return add((air('v_slide', [3, 9, 15, 21, 27][i % 5], T, r, lo, hi), 0, 0), (air('sr_gravdrag', [19.2, 28.0, 33.0, 23.2][i % 4], T, r, lo, hi), 0, -3), (air('q_mdirt', [3, 5.5, 8.2, 1][i % 4], T, r, lo*.6, hi*.7), 0, -4))
def pour(T, i=0): return add((air('a_debris', [2.0, 5.9, 11.0][i % 3], T, .9, 700, 12000, 5), 0, 0), (sand(T, i+1, 1.05, 900, 13000), 0, -1))            # sand running off something
def stone(i, L=.5, r=.6, hi=6000): c = COAL(); return add((strike(*c[i % len(c)], L, r, 55, hi, 8, 4), 0, 0), (strike('a_stone', [.6, 5.1][i % 2], L, r, 60, hi, 9, 4), .001, -1), (strike('sr_quake', onsets('sr_quake', 11, 33, 6, 200)[i % 6], L, .75, 60, hi, 9), .002, -4))
def chips(T, rng, a=40): return grains(COAL()+SHERD(), T, ramp((0, a), (T, 4)), rng, .035, (1., 1.7), 900, 14000, 50, lambda t: -14*t/T, 9)
# ---- its voice ---------------------------------------------------------------------------------------------------------------
def voice(k, a, L, r=.7, lo=110, hi=5200, tune=4., dep=6, rng=None):
    """L seconds of an animal from second a on, slowed; what sings in it is pressed down, and the throat rattles unevenly"""
    x = speed(untune(cut(k, a, a+L*r+.03), tune), r); x = fit(x, int(L*SR)); x = hp(x, lo); x = lp(x, hi) if hi < 15000 else x; return even(x*rough(len(x), rng, 17, 41, dep) if rng is not None else x)
GROWL = [('be_vic', 22.45), ('sr_snarl', 8.2), ('be_vic', 26.8), ('sr_snarl', 11.4), ('be_aggr2', 28.2), ('be_vic', 11.2)]       # from deep in the throat, mouth shut
SNARL = [('sr_snarl', 12.55), ('sr_snarl', 5.75), ('sr_roar3', 4.65), ('sr_snarl', 14.2), ('sr_lion', 7.95), ('be_lion1', 16.6), ('sr_snarl', 30.05)]
PORC = [14.32, 4.82, 12.05, .05]                                                       # a porcupine that huffs and shakes its quills: the dry rattle in the snarl
def growl_(i, L, rng, r=.62): k, a = GROWL[i % 6]; return voice(k, a, L, r, 70, 3200, 6.5, 6, rng)
def snarl_(i, L, rng, r=.7): k, a = SNARL[i % 7]; return add((voice(k, a, L, r, 120, 6000, 6.5, 6, rng), 0, 0), (voice('v_porc', PORC[i % 4], L, .8, 500, 13000, 6, 5, rng), 0, -5), (slits(L, rng, i, .62, 900), 0, -13))
def rasp(i, L, r, lo=350): a = loudest('sr_horse', 1.2, 5, 3, 31)[i % 5]; b = loudest('sr_deep', 1., 2, 0, 3)[i % 2]; return add((air('sr_horse', a, L, r, lo, 7000), 0, 0), (air('sr_deep', b, L, r*.9, lo, 6000), 0, -4), (air('sr_hiss', [14.4, 27.1, 21., 33.][i % 4], L, .5, 900, 8000), 0, -11))
def claws(n, rng, spread=.05, r=(.8, 1.2)): b = NUT()+BONE(12); return [(strike(*pieces(b, rng), .035, rng.uniform(*r), 1300, 14000, 60, 4), .004+rng.uniform(0, spread), -rng.uniform(0, 6)) for _ in range(n)]
def pad(i, L=.28, r=.6, hi=1500): return add((strike('a_body', [5.07, 10.65, 22.42][i % 3], L, r, 40, hi, 11), 0, 0), (strike('sr_thumps', [.52, 2.68, 3.4, 12.1][i % 4], L, r*1.1, 38, 700, 12), 0, -3))
# ---- paws ------------------------------------------------------------------------------------------------------------------
def step_stone(i, rng):
    """a paw as wide as a shield is laid on stone: soft and heavy, and then the claws, two or three clicks, never together"""
    return cutto(add((pad(i, .26), 0, 0), (strike('q_mdirt', onsets('q_mdirt', 1, 20, 10, 300)[i], .16, .8, 200, 3500, 20), .003, -9), *[(x, t+.012, g-1) for x, t, g in claws([3, 2, 4, 3, 2, 3, 4, 2][i], rng)], (shape(rubs('st_shoe', 2+i*1.7, 2.3+i*1.7, .9, 900, 9000)[:int(.14*SR)], [(0, -6), (.03, 0), (.14, -20)]), .05, -15)), .32, .0015, .12)
def step_sand(i, rng):
    """the same paw goes in to the wrist, sand runs back between the toes"""
    return cutto(add((pad(i+1, .28, .55, 900), 0, 0), (strike('q_sand', [6.41, 7.12, 7.73, 8.78, 11.2, 6.41, 8.78, 7.12][i], .3, [.72, .68, .76, .65, .72, .62, .8, .66][i], 60, 4500, 11), .002, 0), (strike('v_gravel', onsets('v_gravel', 1, 20, 12, 300)[i], .24, .75, 250, 8000, 13), .008, -5), (shape(pour(.36, i), [(0, -10), (.07, 0), (.36, -24)]), .04, -9)), .44, .002, .2)
# ---- it hunts with its nose and its ears -----------------------------------------------------------------------------------------
def breath(i, rng):
    """a dry rasp in through the teeth and out again, ribs working: too long for how thin it is"""
    a, b = [(.7, .95), (.62, .85), (.8, 1.05), (.55, .8), (.7, .9)][i]; return cutto(add((shape(rasp(i, a, .5, 600), [(0, -18), (a*.7, 0), (a, -16)]), 0, -4), (shape(rasp(i+1, b, .42, 260), [(0, -12), (.12, 0), (b*.5, -6), (b, -28)]), a+.06, 0), (shape(growl_(i, b, rng, .5), [(0, -10), (.15, 0), (b, -24)]), a+.06, -13)), a+b+.1, .06, .3)
SN = [(.03, .19), (.27, .16), (1.13, .13), (1.28, .14), (1.7, .4), (2.5, .42)]
def sniff(i, rng):
    """the nose close over the ground: short ones, then a long one, and it has him"""
    p = []; t = 0.
    for j in [[0, 1, 4], [2, 3, 1, 5], [1, 0, 2, 3, 4], [4, 5], [3, 2, 0, 5]][i]: a, L = SN[j]; x = speed(untune(cut('be_sniff', a, a+L), 5), rng.uniform(.6, .72)); p.append((even(fade(hp(x, 260), .012, .05)), t, -rng.uniform(0, 4))); t += len(x)/SR+rng.uniform(.03, .11)
    return cutto(add(*p), t, .004, .06)
def growl(i, rng):
    """low, from far back in the throat, not yet meant"""
    T = [1.5, 1.9, 1.3][i]; return cutto(add((shape(growl_(i, T, rng, .55), [(0, -16), (.35, 0), (T*.6, -3), (T, -26)]), 0, 0), (shape(rasp(i, T, .4, 500), [(0, -20), (T*.5, 0), (T, -24)]), 0, -12)), T, .06, .5)
def tail(i, rng):
    """at rest: the segments settle against each other, one after another down the tail"""
    T = [.8, .6, 1., .7][i]; return cutto(add(*[(plate(i*3+j, .14, .5+.05*j, 26, 6500), j*rng.uniform(.06, .12), -rng.uniform(0, 8)) for j in range([6, 4, 7, 5][i])], (shape(quills(T, rng, 26, 8), [(0, -4), (T, -18)]), .02, -8)), T, .001, .2)
def wake(i, rng):
    """it lay under a skin of sand: a long sniff, it stands up, sand runs off, the tail unrolls, and it snarls"""
    T = 2.5; return cutto(add((sniff(3, rng), 0, -5), (shape(pour(2., 0), [(0, -14), (.5, 0), (1.2, -7), (2., -28)]), .2, -6), (pad(0, .4), .62, -4), (pad(1, .4), .78, -4), (tail(2, rng), .75, -2), (shape(growl_(1, 1.2, rng, .6), [(0, -22), (.7, -4), (1.2, 0)]), .5, -5), (shape(snarl_(0, .95, rng, .66), [(0, -10), (.12, 0), (.5, -2), (.95, -26)]), 1.5, 0)), T, .01, .5)
# ---- warnings: a low growl that breaks open into a starved rattling snarl, each with something of its own that says what comes ------------------
def warn(T, rng, i, own, r=.7, deep=0, open_=.45):
    """the growl is there from the first moment; the lips come off the teeth at open_ of the way, and it is loudest just before the blow"""
    n = T+.04; return cutto(shape(add((shape(growl_(i, n, rng, r*.9), [(0, 0), (n*open_, -2), (n, -8)]), 0, deep-1), (shape(snarl_(i, n, rng, r), [(0, -11), (n*open_, -4), (n*.8, 0), (n, -2)]), 0, 0), *own), [(0, -4), (.05, -1), (n*.4, -4), (n*.85, 0), (n, -12)]), n, .004, .05)
def teeth(T, rng, a, b): return grains(BONE(10), T, ramp((0, a), (T, b)), rng, .04, (.6, .85), 450, 9000, 45, lambda t: 0, 6)
def warn_snap(i, rng):
    """.8 s: jaws. The teeth chatter against each other"""
    return warn(.8, rng, i, [(teeth(.8, rng, 10, 26), 0, 0)], .74)
def warn_again(i, rng):
    """.72 s: they come a second time, and the snarl is there at once"""
    return warn(.72, rng, i+2, [(teeth(.72, rng, 22, 34), 0, 0)], .82, -3, .15)
def warn_rake(i, rng):
    """.95 s: the paw goes back over the ground, four claws drag"""
    T = .95; return warn(T, rng, i+1, [(shape(drag(T, i, rng, .7), [(0, -10), (.12, -2), (.6, 0), (T, -8)]), 0, 1), (pad(i, .3), .03, -3)], .66)
def warn_swipe(i, rng):
    """.9 s: the other paw, straight after"""
    T = .9; return warn(T, rng, i+3, [(shape(drag(T, i+2, rng, .9), [(0, -4), (.1, 0), (T, -6)]), 0, 1)], .78, -3, .15)
def warn_lash(i, rng):
    """1.05 s: he stands behind it. It blows, the tail is drawn over the ground to one side, segment on segment"""
    T = 1.05; return cutto(shape(add((shape(quills(T+.04, rng, 40, 80), [(0, -8), (.5, 0), (T, -3)]), 0, -2), (shape(drag(T+.04, i+1, rng, .55), [(0, -14), (.3, 0), (.8, -2), (T, -12)]), 0, 0), (shape(growl_(i, T+.04, rng, .7), [(0, 0), (T, -4)]), 0, -1), (shape(voice('v_porc', PORC[i], .5, .8, 400, 12000, 4.5), [(0, 0), (.5, -20)]), 0, 0), *[(plate(i*2+j, .18, .48+.03*j, 20, 6000), t, 0) for j, t in enumerate((.12, .34, .55, .74))]), [(0, -2), (.4, -3), (.85, 0), (T, -12)]), T+.04, .003, .05)
def warn_sting(i, rng):
    """1.1 s: little voice. The tail goes up segment by segment, clacks that come closer together over a rattle that grows"""
    T = 1.1; return cutto(shape(add((quills(T+.04, rng, 22, 110), 0, 0), (shape(snarl_(i+3, T+.04, rng, .6), [(0, -8), (.8, 0), (T, 0)]), 0, -6), *[(plate(i+j, .16, .55+.06*j, 22, 8000), t, 1) for j, t in enumerate((.0, .27, .47, .62, .73, .81))]), [(0, -3), (.05, -1), (.45, -4), (.9, 0), (T, -12)]), T+.04, .002, .05)
def warn_pounce(i, rng):
    """1 s: it goes down on its forelegs, the growl sinks with it, the claws look for a hold, twice"""
    T = 1.; return warn(T, rng, i+4, [(shape(drag(.2, i, rng, 1.1), [(0, 0), (.2, -14)]), .22, 0), (shape(drag(.16, i+1, rng, 1.25), [(0, 0), (.16, -14)]), .58, 0), (pad(i+1, .3), .2, -2), (pad(i+2, .3), .56, -2)], .58, 3, .6)
def warn_charge(i, rng):
    """1 s: it stamps with one paw, sand and claws, and the snarl has no growl before it"""
    T = 1.; return warn(T, rng, i+5, [(add((pad(i, .24), 0, 0), (shape(drag(.14, i, rng, 1.), [(0, 0), (.14, -14)]), .03, -4)), t, 0) for t in (.04, .36, .66)], .86, -4, .25)
# ---- jaws, claws, leap ----------------------------------------------------------------------------------------------------------------
def drag(T, i, rng, r=.9):
    """four claws as long as knives over stone: dry, gritty, it catches and lets go; never a squeal"""
    n = int(T*SR); return add((air('st_slide', [27.9, 10.2, 5.0, 31.][i % 4], T, r, 500, 9000, 3.5)*jolt(n, rng, 30, 10, .016), 0, 0), (air('sr_gravdrag', [19.2, 28.0, 33.0, 23.2][i % 4], T, r, 600, 9000, 4)*jolt(n, rng, 24, 9, .02), 0, -2), (grains(NUT()+COAL(), T, lambda t: 60, rng, .025, (.8, 1.3), 900, 11000, 60), 0, -4), (air('st_shoe', [3.1, 7.2, 11.4, 14.][i % 4], T, r*.8, 700, 8000, 3.5)*jolt(n, rng, 18, 9, .02), 0, -5))
def jaws(i, rng):
    """a mouth as long as an arm shuts at .04 s: teeth on teeth, dry bone, the air driven out behind them"""
    t = .04; return cutto(add((shape(voice('sr_snarl', [12.75, 5.85, 19.25, 30.1][i], .16, .85, 160, 6000, 4), [(0, -8), (.04, 0), (.16, -20)]), 0, -5), (strike(*BONE(14)[i*3], .16, .62, 300, 13000, 24, 5), t, 0), (strike('n_snap', [2.17, 5.0, 2.26, 5.0][i], .2, [.66, .58, .75, .7][i], 180, 13000, 17, 5), t, 0), (strike(*BONE(14)[(i*3+5) % 14], .1, .75, 500, 13000, 34, 5), t+.009, -3), (strike('wo_chop', [7.0, 16.15, 21.3, 7.0][i], .16, .75, 110, 3500, 22, 4), t, -3), (pad(i, .18, .8, 2200), t, -7), *[(x, t+.02+q*1.6, g-9) for x, q, g in claws(4, rng)], (shape(voice('v_porc', PORC[i], .3, .9, 500, 12000, 4.5), [(0, 0), (.3, -26)]), t+.01, -10)), .44, .001, .2)
def rake_(i, rng, on):
    """the paw goes across in .36 s: loudest in the middle"""
    T = .9; sh = [(0, -11), (.08, -2), (.17, 0), (.32, -3), (.45, -17), (T, -36)]; wind_ = (air('f_torch', [12.4, 9.7, 15.5][i], T, .85, 70, 2000), 0, -6)
    x = add((drag(T, i, rng, 1.05), 0, 0), (grind(T, rng, i, 1.05, 4200), 0, -6), (chips(T, rng, 60), 0, -6), wind_) if on == 'stone' else add((sand(T, i, 1.1, 220, 10000), 0, 0), (soil(T, i, .95, 7000), 0, -2), (shape(pour(T, i), [(0, -30), (.3, -8), (.45, 0), (T, -12)]), 0, 1), wind_)
    return cutto(add((shape(x, sh), 0, 0), (shape(voice('sr_snarl', [19.2, 22.1, 14.3][i], .5, .72, 130, 5000, 4, 6, rng), [(0, -6), (.08, 0), (.5, -24)]), 0, -7)), T, .003, .3)
def rake_stone(i, rng): return rake_(i, rng, 'stone')
def rake_sand(i, rng): return rake_(i, rng, 'sand')
def rush(i, rng):
    """.7 s at a gallop: pairs of paws, claws, breath in time with them, and what is left of the run"""
    T = 1.25; p = [(add((pad(j, .2, .72, 2200), 0, 0), *[(x, t, g-3) for x, t, g in claws(3, rng, .03)], (shape(drag(.09, j, rng, 1.2), [(0, 0), (.09, -16)]), .015, -5)), t+rng.uniform(-.008, .008), g) for j, (t, g) in enumerate([(.01, 0), (.07, -2), (.21, 0), (.28, -2), (.41, 0), (.47, -2), (.6, 0), (.67, -3), (.84, -8), (.98, -12)])]
    return cutto(shape(add(*p, (voice('v_porc', PORC[i], .75, .85, 400, 11000, 4.5, 8, rng), 0, -5), (voice('sr_snarl', [8.4, 11.6][i], .75, .75, 90, 3500, 4, 8, rng), 0, -4), (tail(2, rng), .1, -7), (soil(T, i, 1., 6000), 0, -9)), [(0, -3), (.1, 0), (.68, 0), (.85, -7), (T, -26)]), T, .002, .3)
def leap(i, rng):
    """the hind legs throw it: claws tear out of the ground, a short hoarse bark of breath, the hide goes through the air"""
    T = .8; return cutto(add((pad(i, .3, .7), 0, 0), (shape(drag(.22, i, rng, 1.3), [(0, 0), (.05, -1), (.22, -22)]), 0, 0), (shape(voice('sr_snarl', [5.8, 30.1][i], .5, .78, 130, 5500, 4, 6, rng), [(0, -6), (.05, 0), (.22, -4), (.5, -26)]), .01, 1), (shape(air('f_torch', [12.4, 9.9][i], .7, .7, 60, 1800), [(0, -16), (.2, 0), (.7, -24)]), .04, -3), (tail(i, rng), .1, -7)), T, .001, .3)
def land_(i, rng, on):
    """four paws and all its bones come down"""
    T = 1.1; p = [(pad(i, .5, .48), 0, 0), (earth(.7, i, .6), 0, 1), (pad(i+1, .4, .52), .055, -2), (shape(voice('v_porc', PORC[i+1], .5, .75, 300, 9000, 4.5), [(0, 0), (.5, -26)]), .02, -8), (tail(i+1, rng), .06, -7)]
    p += [(shape(drag(.4, i, rng, .95), [(0, -2), (.06, 0), (.4, -24)]), .012, -1), (chips(.8, rng, 50), .02, -8), *[(x, t+.01, g-4) for x, t, g in claws(8, rng, .09)]] if on == 'stone' else [(strike('q_sand', [7.12, 6.41][i], .5, .55, 45, 4000, 7), 0, 0), (shape(sand(.9, i, .9, 200, 10000), [(0, 0), (.15, -4), (.9, -28)]), .005, 0), (shape(pour(1., i), [(0, -8), (.1, 0), (1., -28)]), .06, -5)]
    return cutto(add(*p), T, .001, .45)
def land_stone(i, rng): return land_(i, rng, 'stone')
def land_sand(i, rng): return land_(i, rng, 'sand')
def crash(i, rng):
    """something stood in the way: ribs on stone"""
    T = 1.4; return cutto(add((pad(i, .6, .45), 0, 0), (earth(1.1, i, .5), 0, 0), (stone(i+3, .8, .55, 6000), .002, -2), (strike('n_crunch', [4.95, 9.1][i], .3, .7, 200, 9000, 10), .004, -6), (shape(voice('sr_roar3', [4.7, 10.1][i], .6, .75, 130, 5000, 4, 7, rng), [(0, -5), (.05, 0), (.6, -26)]), .03, -2), (tail(i, rng), .05, -5), (chips(1.2, rng, 60), .03, -8)), T, .001, .55)
# ---- tail -------------------------------------------------------------------------------------------------------------------------
def whip(i, rng):
    """six metres of tail come over in a tenth of a second: the air tears, the joints run out one after another"""
    T = .34; sh = [(0, -12), (.07, 0), (.11, -3), (.2, -18), (T, -36)]; return cutto(shape(add((air('f_torch', [12.4, 9.9, 15.5][i], T, 1.0, 90, 3800), 0, 0), (air('sr_flutter', [28.3, 11.2, 17.1][i], T, 1.1, 70, 1800), 0, -3), (strike('sw_whip', onsets('sw_whip', 0, 20, 6, 1500)[i], .07, .6, 500, 9000, 40, 4), .06, -7), (grains(SHELL(), .16, lambda t: 70, rng, .035, (.7, 1.1), 500, 10000, 50), 0, -7)), sh), T, .002, .12)
def lash(i, rng):
    """.44 s: the whole tail goes round behind it, flat over the ground: air, segments, and what it takes with it"""
    T = 1.; return cutto(shape(add((air('f_torch', [12.4, 9.7, 15.5][i], T, .72, 55, 2400), 0, 0), (air('sr_flutter', [28.3, 11.2, 17.1][i], T, .8, 50, 1200), 0, -3), (grains(SHELL(), T, ramp((0, 50), (.44, 80), (T, 4)), rng, .05, (.5, .85), 280, 8000, 34), 0, -2), (drag(T, i, rng, .8), 0, -6), (sand(T, i, 1., 300, 9000), 0, -5), (shape(pour(T, i), [(0, -30), (.35, -8), (.55, 0), (T, -14)]), 0, -2)), [(0, -12), (.12, -2), (.24, 0), (.4, -4), (.56, -17), (T, -34)]), T, .003, .3)
def sting_stone(i, rng):
    """the sting goes into the pavement and stays there"""
    T = 1.0; return cutto(add((stone(i+1, .7, .62, 9000), 0, 0), (strike('sr_quake', onsets('sr_quake', 11, 33, 6, 200)[i*2], .7, .7, 50, 8000, 7), 0, -1), (strike('a_slab', onsets('a_slab', 0, 3, 2, 200)[i % 2], .5, .8, 80, 9000, 9, 4), .001, -3), (earth(.7, i, .6), 0, -1), (plate(i+3, .2, .7, 20, 9000), 0, -3), (chips(.85, rng, 80), .02, -6), (shape(pour(.8, i), [(0, -4), (.1, 0), (.8, -26)]), .05, -12)), T, .0008, .4)
def sting_sand(i, rng):
    T = .85; return cutto(add((earth(.6, i+1, .6), 0, 0), (strike('q_sand', [7.12, 6.41, 8.78][i], .4, .62, 45, 4500, 8), 0, 0), (strike('v_gravel', onsets('v_gravel', 1, 20, 12, 300)[i+4], .4, .65, 120, 9000, 9), 0, -2), (plate(i+3, .14, .7, 26), 0, -8), (shape(pour(.8, i), [(0, -6), (.08, 0), (.8, -26)]), .02, -6)), T, .001, .35)
def pull(i, rng):
    """.45 s: it works the sting loose and tears it out"""
    T = .8; n = int(T*SR); return cutto(add((shape(grind(.45, rng, i, .9, 4200)*jolt(int(.45*SR), rng, 16, 14, .03), [(0, -9), (.36, 0), (.45, -14)]), 0, 0), (stone(i+2, .3, .95, 9000), .38, 0), (plate(i, .2, .8, 20), .38, -2), (chips(.4, rng, 60), .39, -5)), T, .004, .25)
# ---- struck --------------------------------------------------------------------------------------------------------------------------
def hit(i, rng):
    """steel into hide that is stretched over ribs: a dry slap, bone under it"""
    return cutto(add((strike('mg_hits', onsets('mg_hits', 1, 16, 8, 300)[i*2], .2, .8, 90, 8000, 18, 5), 0, 0), (strike('wo_knife', [4.52, 8.63, 15.52, 12.33][i], .16, .85, 200, 11000, 22, 4), 0, -2), (strike(*BONE(14)[i*2+1], .14, .7, 250, 9000, 26, 4), .002, -3), (pad(i, .2, .75, 1800), 0, -3), (strike('li_mud', [23.0, 28.35, 29.0, 23.0][i], .16, .65, 120, 2500, 18, 4), .008, -9)), .36, .0006, .15)
def hit_tail(i, rng):
    """steel on the tail: shell as thick as a hand"""
    return cutto(add((plate(i*2+1, .22, .85, 18, 12000), 0, 0), (strike('mg_foley', [5.14, 10.42, 12.83][i], .1, .85, 400, 11000, 36, 4), 0, -6), (strike('mg_shovel', SHOV[i+1], .12, .8, 250, 9000, 26, 4), 0, -3), (strike(*COAL()[i], .16, .9, 120, 6000, 22, 4), 0, -3), (tick(.28, rng, 60, 8), .008, -8)), .4, .0006, .16)
def wound(i, rng):
    """while it lies open: the blade goes in, and it gives a short dry cough"""
    return cutto(add((strike('wo_axe', [1.25, 11.58, 19.8][i], .3, .85, 60, 8000, 13), 0, 0), (strike('n_crunch', [4.95, 5.05, 9.1][i], .3, .75, 200, 11000, 11), .003, -1), (strike('mg_hits', onsets('mg_hits', 1, 16, 8, 300)[i*2+1], .2, .75, 80, 7000, 16, 5), 0, -1), (strike('li_mud', [23.0, 28.35, 29.0][i], .25, .6, 90, 2200, 12, 4), .015, -5), (shape(voice('v_porc', PORC[i], .4, .7, 250, 9000, 4.5), [(0, -10), (.05, 0), (.4, -24)]), .05, -5)), .6, .0008, .24)
PAIN = [('sr_roar3', 4.68), ('sr_lion', 8.62), ('be_big', 2.1), ('sr_roar3', 10.08)]
def pain(i, L, rng, r=.86): k, a = PAIN[i % 4]; return add((voice(k, a, L, r, 170, 6500, 6, 7, rng), 0, 0), (voice('v_porc', PORC[i % 4], L, .7, 350, 11000, 6, 6, rng), 0, -6), (rasp(i, L, .7, 700), 0, -7))
def hurt(i, rng):
    """it staggers: the breath is knocked out of it as a hoarse broken cry, and the paws hunt for the ground"""
    T = 1.35; return cutto(add((wound(i, rng), 0, -2), (shape(pain(i, 1., rng, [.9, .84, .95][i]), [(0, -12), (.05, 0), (.3, -2), (.5, -9), (1., -30)]), .03, 0), (step_stone(i, rng), .3, -5), (step_stone(i+3, rng), .43, -6), (tail(i, rng), .35, -5), (shape(rasp(i+1, .7, .5, 400), [(0, -18), (.3, 0), (.7, -20)]), .62, -8)), T, .001, .4)
def fury(i, rng):
    """half of it is gone: it shakes itself from the skull to the sting, and all of its hunger comes out"""
    T = 2.; return cutto(shape(add((snarl_(2, T, rng, .72), 0, 0), (growl_(0, T, rng, .7), 0, -1), (quills(T, rng, 50, 120), 0, -4), (teeth(T, rng, 20, 12), 0, -4)), [(0, -12), (.2, 0), (1.2, -1), (T, -28)]), T, .01, .5)
def die(i, rng):
    """the killing blow, a cry that breaks, paws that run lying down, three breaths, each less, and then none"""
    T = 4.6; ts = (.75, .9, 1.02, 1.3, 1.45, 1.8, 2.3); return cutto(add((wound(0, rng), 0, 0), (wound(1, rng), .04, -3), (shape(pain(0, 1.6, rng, .78), [(0, -10), (.06, 0), (.5, -1), (.9, -8), (1.6, -30)]), .03, 1), (shape(pain(2, 1., rng, .7), [(0, -14), (.1, 0), (1., -28)]), 1.05, -6), *[(step_stone(j % 8, rng), t, -7-j) for j, t in enumerate(ts)], (tail(2, rng), .9, -6), *[(shape(rasp(j, .8, .42-.03*j, 260), [(0, -14), (.12, 0), (.8, -28)]), t, g) for j, (t, g) in enumerate([(2., -7), (2.85, -11), (3.75, -15)])]), T, .001, .7)
def fall(i, rng):
    """nothing but hide and bones lies down, and the tail after it"""
    T = 2.3; p = [(pad(0, .7, .42), 0, 0), (earth(1.1, i+1, .5), 0, 0), (strike('a_body', 10.65, .6, .5, 45, 3500, 6), .12, -3), (strike('n_crunch', 5.05, .3, .6, 150, 6000, 9), .01, -9)]
    for j in range(8): p.append((plate(j*3, .22, .46+.02*j, 17, 6500), .42+j*.055, -3-abs(j-3)*1.3))
    return cutto(add(*p, (earth(.7, 0, .6), .55, -4), (shape(pour(1.8, i), [(0, -4), (.2, 0), (.9, -9), (1.8, -30)]), .06, -8), (shape(rasp(1, .9, .4, 260), [(0, -4), (.1, 0), (.9, -28)]), .05, -7)), T, .001, .8)
def leaves(i, rng):
    """he is out of reach: it blows through its nose, growls after him and turns"""
    T = 2.1; return cutto(add((shape(rasp(2, .7, .55, 300), [(0, -4), (.06, 0), (.7, -26)]), 0, 0), (shape(growl_(3, 1.5, rng, .55), [(0, -14), (.4, 0), (1.5, -26)]), .45, -2), (tail(1, rng), 1.1, -7)), T, .004, .5)
# ---- the list: recipe, how many, loudness (loudest 50 ms through the ear's filter; the loop: the same, typical), and for a warning the wind-up it was made for --------
L_ = [(step_stone, 8, -21), (step_sand, 8, -21.5), (breath, 5, -23.5), (sniff, 5, -22), (growl, 3, -21), (tail, 4, -24), (wake, 1, -13.5), (warn_snap, 3, -12.5), (warn_again, 2, -12.5), (warn_rake, 2, -12.5), (warn_swipe, 2, -12.5), (warn_lash, 2, -12.5), (warn_sting, 2, -12.5), (warn_pounce, 2, -12.5), (warn_charge, 2, -12.5), (jaws, 4, -11.5), (rake_stone, 3, -13), (rake_sand, 3, -13.5), (lash, 3, -13), (rush, 2, -13.5), (leap, 2, -14), (land_stone, 2, -11), (land_sand, 2, -12), (whip, 3, -16), (sting_stone, 3, -11), (sting_sand, 3, -12.5), (pull, 2, -16), (crash, 2, -11.5), (hit, 4, -16), (hit_tail, 3, -16), (wound, 3, -14), (hurt, 3, -13), (fury, 1, -12.5), (die, 1, -11.5), (fall, 1, -12), (leaves, 1, -16)]
WIND = {'warn_snap': .8, 'warn_again': .72, 'warn_rake': .95, 'warn_swipe': .9, 'warn_lash': 1.05, 'warn_sting': 1.1, 'warn_pounce': 1., 'warn_charge': 1.}
G = {f.__name__: (one(f, n), l) for f, n, l in L_}
LONG = ('wake', 'die', 'fall', 'leaves', 'fury', 'breath', 'growl')                  # mp3; everything that has to be there on the instant is wav
SANG = ('wake', 'warn_sting', 'hurt', 'fury')                                          # where the layers together still held a line: once more over the whole
def make(name):
    fn, want, *k = G[name]; loop = bool(k); out = []
    for i, x in enumerate(fn()):
        x = hp(untune(x, 6) if name in SANG else x, 30)
        if loop: x, L = seam(x); c = env50(sf_k(x)); x = x*lin(want-db(np.percentile(c[2400:-2400], 75))); x = np.clip(squash(x, .92), -.95, .95)
        else:
            x = x*lin(want-loud(x))
            for _ in range(5): y = squash(x, .92); x = x*lin(want-loud(y))
            x = np.clip(squash(x, .92), -.95, .95)
        ext = 'mp3' if name in LONG else 'wav'; f = f'{name}{i}.{ext}'; y = signal.resample_poly(x, 147, 160); os.makedirs(OUT, exist_ok=True)
        if ext == 'wav': sf.write(f'{OUT}/{f}', y, HZ, subtype='PCM_16')
        else: t = f'{TMP}/{name}{i}.tmp.wav'; sf.write(t, y, HZ, subtype='PCM_24'); subprocess.run([FF, '-v', 'error', '-y', '-i', t, '-map_metadata', '-1', '-c:a', 'libmp3lame', '-q:a', '2', f'{OUT}/{f}'], check=True); os.remove(t)
        out.append({'file': f, 'group': name, 'secs': round(len(x)/SR, 2), **({'loop': [.4, round(.4+L, 4)]} if loop else {}), **({'wind': WIND[name]} if name in WIND else {})})
    return out
TMP = os.environ.get('SCORPION_TMP', W)
if __name__ == '__main__':
    todo = [n for n in G if not sys.argv[3:] or n in sys.argv[3:]]; p = f'{OUT}/sounds.json'; old_ = json.load(open(p)) if os.path.exists(p) else []
    with cf.ProcessPoolExecutor(14) as ex: new = [l for r in ex.map(make, todo) for l in r]
    keep = [l for l in old_ if l['group'] in G and l['group'] not in todo]; order = list(G); L = sorted(keep+new, key=lambda l: (order.index(l['group']), l['file'])); open(p, 'w', newline='\n').write('[\n'+',\n'.join(' '+json.dumps(l) for l in L)+'\n]\n'); print(len(new), 'files made,', len(L), 'in the list')
