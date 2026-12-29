"""Makes the sounds of the great scorpion (game/vista/snd/scorpion/) from CC0 recordings. Kit: ../serpent/build_serpent.py and what that borrows.
   python build_scorpion.py <work folder with dl/> <repo root> [group ...]      dl/<key>.wav: sources.json (key -> archive.org item and file)
   It is DRY: shell, bone, sherds, stone, sand and pressed air. It has no voice and no throat; what it says it says with its plates, its mouthparts and its breathing slits. Nothing is synthesised, nothing may hold a note (untune), metal is only the rub of the shear and is choked at once.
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
# ---- legs -------------------------------------------------------------------------------------------------------------------
def step_stone(i, rng):
    """a leg as thick as a man comes down on its point: a hard dry peck, the weight behind it, a grain or two"""
    return cutto(add((plate(i, .2, [.62, .56, .68, .6, .72, .54, .65, .58][i], 22), 0, 0), (stone(i, .22, .8, 5000), .001, -3), (earth(.26, i, .8), .006, -4), (strike('mg_shovel', SHOV[i % 6], .08, .8, 400, 9000, 34), 0, -8), (chips(.2, rng, 26), .02, -14)), .3, .0008, .12)
def step_sand(i, rng):
    """the same point goes into sand: a stab, a crunch, sand runs back into the hole"""
    return cutto(add((strike('q_sand', [6.41, 7.12, 7.73, 8.78, 11.2, 6.41, 8.78, 7.12][i], .28, [.8, .75, .85, .7, .8, .68, .9, .72][i], 50, 5000, 12), 0, 0), (strike('v_gravel', onsets('v_gravel', 1, 20, 12, 300)[i], .24, .8, 160, 9000, 14), .004, -2), (earth(.26, i+1, .75), .004, -5), (plate(i, .1, .75, 34), 0, -11), (shape(pour(.32, i), [(0, -10), (.06, 0), (.32, -24)]), .03, -11)), .4, .001, .18)
# ---- at rest ---------------------------------------------------------------------------------------------------------------
def creak(i, rng):
    """plates as thick as a door shift on each other: sticks and gives, dry"""
    T = [.9, 1.1, .75, 1.25, .95][i]; n = int(T*SR); a = warp(rubs('sr_leath', [7.1, 7.9, 3.0, 11.2, 6.4][i], [8.4, 9.2, 4.3, 12.5, 7.7][i], 1, 120, 5000, 4), [.45, .75, .4, .6, .35], rng)
    return cutto(shape(add((fit(a, n)*jolt(n, rng, 11, 13, .035), 0, 0), (fit(rubs('n_crunch', [1., 3.2, 5.0, 7.4, 8.8][i], [1.9, 4.1, 5.9, 8.3, 9.7][i], .6, 250, 6000, 4), n)*jolt(n, rng, 9, 15, .03), 0, -4), (grains(SHELL(), T, ramp((0, 5), (T*.5, 14), (T, 4)), rng, .06, (.45, .7), 220, 5500, 30), 0, -3)), [(0, -9), (T*.35, 0), (T*.7, -4), (T, -22)]), T, .02, .25)
def click(i, rng):
    """mouthparts: a few quick dry clicks, a stop, one or two more. Two hands of hard shell picking at each other"""
    p = []; t = 0.; b = NUT()+BONE(10)
    for j in range([5, 7, 4, 6, 8, 5][i]):
        k = pieces(b, rng); p += [(strike(*k, .05, rng.uniform(.6, .85), 500, 13000, 48, 4), t, -rng.uniform(0, 7)), (strike(*pieces(b, rng), .03, rng.uniform(1., 1.4), 1500, 15000, 80, 4), t+rng.uniform(.012, .028), -5-rng.uniform(0, 5))]; t += rng.uniform(.045, .1) if rng.random() < .75 else rng.uniform(.18, .3)
    return cutto(add(*p), t+.08, .0006, .05)
def wake(i, rng):
    """it stands up out of the sand: plate after plate comes free, sand runs off its back, the slits open"""
    T = 2.2; return cutto(add((earth(1.1, 0, .5), 0, -4), (shape(pour(T, 0), [(0, -10), (.4, 0), (1.2, -7), (T, -28)]), 0, -4), (shape(grains(SHELL(), 1.7, ramp((0, 10), (.7, 36), (1.7, 10)), rng, .07, (.45, .75), 180, 7000, 26), [(0, -4), (.6, 0), (1.7, -10)]), .05, -1), (creak(3, rng), .25, -4), (shape(slits(1.3, rng, 1, .55, 800), [(0, -22), (.5, 0), (1.3, -24)]), .75, -3), (shape(quills(1., rng, 20, 60), [(0, -14), (.5, 0), (1., -18)]), .95, -2)), T, .006, .5)
# ---- warnings: the rattling hiss, each with something of its own that says which limb it is ------------------------------------
def warn(T, rng, i, own, a=26, b=90):
    n = T+.04; return cutto(shape(add((quills(n, rng, a, b), 0, 0), (shape(slits(n, rng, i), [(0, -9), (n*.7, 0), (n, -2)]), 0, -4), *own), [(0, -4), (.05, -1), (n*.45, -4), (n*.85, 0), (n, -12)]), n, .003, .05)
def warn_snap(i, rng):
    """.72 s: the pincer opens. Two hard clacks of the hinge over the rattle"""
    return warn(.72, rng, i, [(plate(i, .2, .75, 20, 9000), 0, 1), (plate(i+2, .2, .68, 20, 9000), .3, 0), (creak(2, rng), .03, -5)])
def warn_again(i, rng):
    """.47 s: the other one comes right after"""
    return warn(.47, rng, i+1, [(plate(i+4, .18, .85, 22, 10000), 0, 1)], 50, 100)
def warn_sweep(i, rng):
    """.95 s: the pincer is laid on the ground and drawn back: a long low rub under the rattle"""
    T = .95; n = int(T*SR); return warn(T, rng, i+2, [(shape(grind(T, rng, i, .8, 2400), [(0, -8), (.6, 0), (T, -6)]), 0, 2), (plate(i+1, .25, .5, 14, 5000), .02, -1)])
def warn_sting(i, rng):
    """1.05 s: the tail goes up joint by joint, five clacks that come closer together"""
    return warn(1.05, rng, i, [(plate(i+j, .16, .55+.07*j, 22, 8000), t, -1) for j, t in enumerate((.0, .29, .51, .68, .8))], 18, 110)
def warn_charge(i, rng):
    """.95 s: it sinks on its legs and stamps: eight points in the ground"""
    return warn(.95, rng, i+3, [(add((stone(j+i, .16, .8, 4000), 0, 0), (earth(.18, j, .8), 0, 0)), t+rng.uniform(-.012, .012), -5) for j, t in enumerate((.0, .12, .3, .39, .52, .61, .7, .77))])
# ---- pincers --------------------------------------------------------------------------------------------------------------------
def snap(i, rng):
    """a shear as long as a man: the edges rub past each other for .05 s, then it is shut, hard, with the whole arm behind it"""
    t = .05; rub = shape(rubs('mg_slide', [1.2, 6.2, 9.4, 13.6][i], [1.5, 6.5, 9.7, 13.9][i], 1.5, 900, 11000, 3)[:int(.07*SR)], [(0, -14), (.05, 0), (.07, -20)])
    return cutto(add((rub, 0, -7), (plate(i*2, .3, .8, 16, 13000), t, 0), (strike('n_snap', [2.17, 5.0, 2.26, 5.0][i], .22, [.6, .52, .7, .64][i], 160, 14000, 14, 5), t, 0), (strike('wo_knife', [4.52, 8.63, 15.52, 12.33][i], .14, .8, 250, 12000, 26, 4), t, -4), (strike('mg_shovel', SHOV[(i+2) % 6], .1, .7, 250, 9000, 30, 4), t+.001, -5), (earth(.3, i, .85), t+.001, -5), (plate(i+5, .14, 1.1, 30, 12000), t+.055, -10), (tick(.25, rng, 40, 6), t+.05, -15)), .48, .001, .2)
def scrape_(i, rng, on):
    """.36 s across, close over the ground, loudest in the middle, and what it threw up comes down"""
    T = .95; n = int(T*SR); sh = [(0, -12), (.1, -2), (.18, 0), (.33, -4), (.5, -17), (T, -34)]
    low = add((air('f_torch', [12.4, 9.7, 15.5][i], T, .75, 60, 1500), 0, -6), (grains(SHELL(), T, ramp((0, 40), (.36, 70), (T, 4)), rng, .05, (.5, .85), 300, 8000, 34), 0, -5))
    if on == 'stone': x = add((grind(T, rng, i, 1.05, 5200), 0, 0), (air('st_slide', [27.9, 10.2, 5.0][i], T, .8, 300, 8000)*jolt(n, rng, 26, 9, .02), 0, 0), (chips(T, rng, 70), 0, -5), (low, 0, 0))
    else: x = add((sand(T, i, 1.15, 200, 10000), 0, 0), (soil(T, i, .95, 7000), 0, -2), (low, 0, -1), (shape(pour(T, i), [(0, -30), (.3, -8), (.45, 0), (T, -14)]), 0, 1))
    return cutto(shape(x, sh), T, .004, .35)
def scrape_stone(i, rng): return scrape_(i, rng, 'stone')
def scrape_sand(i, rng): return scrape_(i, rng, 'sand')
# ---- tail -------------------------------------------------------------------------------------------------------------------------
def whip(i, rng):
    """six metres of tail come over in a tenth of a second: the air tears, the joints run out one after another"""
    T = .34; sh = [(0, -12), (.07, 0), (.11, -3), (.2, -18), (T, -36)]; return cutto(shape(add((air('f_torch', [12.4, 9.9, 15.5][i], T, 1.0, 90, 3800), 0, 0), (air('sr_flutter', [28.3, 11.2, 17.1][i], T, 1.1, 70, 1800), 0, -3), (strike('sw_whip', onsets('sw_whip', 0, 20, 6, 1500)[i], .07, .6, 500, 9000, 40, 4), .06, -7), (grains(SHELL(), .16, lambda t: 70, rng, .035, (.7, 1.1), 500, 10000, 50), 0, -7)), sh), T, .002, .12)
def sting_stone(i, rng):
    """the sting goes into the pavement and stays there"""
    T = 1.0; return cutto(add((stone(i+1, .7, .62, 9000), 0, 0), (strike('sr_quake', onsets('sr_quake', 11, 33, 6, 200)[i*2], .7, .7, 50, 8000, 7), 0, -1), (strike('a_slab', onsets('a_slab', 0, 3, 2, 200)[i % 2], .5, .8, 80, 9000, 9, 4), .001, -3), (earth(.7, i, .6), 0, -1), (plate(i+3, .2, .7, 20, 9000), 0, -3), (chips(.85, rng, 80), .02, -6), (shape(pour(.8, i), [(0, -4), (.1, 0), (.8, -26)]), .05, -12)), T, .0008, .4)
def sting_sand(i, rng):
    T = .85; return cutto(add((earth(.6, i+1, .6), 0, 0), (strike('q_sand', [7.12, 6.41, 8.78][i], .4, .62, 45, 4500, 8), 0, 0), (strike('v_gravel', onsets('v_gravel', 1, 20, 12, 300)[i+4], .4, .65, 120, 9000, 9), 0, -2), (plate(i+3, .14, .7, 26), 0, -8), (shape(pour(.8, i), [(0, -6), (.08, 0), (.8, -26)]), .02, -6)), T, .001, .35)
def pull(i, rng):
    """.45 s: it works the sting loose and tears it out"""
    T = .8; n = int(T*SR); return cutto(add((shape(grind(.45, rng, i, .9, 4200)*jolt(int(.45*SR), rng, 16, 14, .03), [(0, -9), (.36, 0), (.45, -14)]), 0, 0), (stone(i+2, .3, .95, 9000), .38, 0), (plate(i, .2, .8, 20), .38, -2), (chips(.4, rng, 60), .39, -5)), T, .004, .25)
# ---- the run ----------------------------------------------------------------------------------------------------------------------
def rush(i, rng):
    """.6 s and what is left of it: eight legs at a gallop, all of its armour shaking"""
    T = 1.15; p = [(add((stone(j+i, .16, .85, 5000), 0, 0), (earth(.2, j, .85), 0, 0), (plate(j, .1, .7, 30), 0, -2)), max(0, .02+j*.05+rng.uniform(-.014, .014)), -rng.uniform(0, 5)) for j in range(13)]
    return cutto(shape(add(*p, (grains(SHELL(), T, ramp((0, 60), (.6, 80), (T, 5)), rng, .05, (.55, .95), 300, 9000, 34), 0, -3), (soil(T, i, 1., 7000), 0, -4), (sand(T, i, 1.1), 0, -6)), [(0, -4), (.25, 0), (.62, -1), (.8, -11), (T, -30)]), T, .003, .35)
def crash(i, rng):
    """something stood in the way"""
    T = 1.5; return cutto(add((earth(1.1, i, .5), 0, 0), (stone(i+3, .9, .5, 7000), 0, 0), (strike('sr_quake', onsets('sr_quake', 11, 33, 6, 200)[i+1], 1., .6, 45, 7000, 5), .004, -1), (plate(i+2, .3, .5, 12), 0, -2), (plate(i+5, .3, .55, 14), .06, -5), (chips(1.3, rng, 70), .03, -6), (pour(1.2, i)*np.linspace(1, .03, int(1.2*SR)), .1, -11)), T, .001, .6)
# ---- under the sand ------------------------------------------------------------------------------------------------------------------
def dive(i, rng):
    """.95 s: legs shovel, it goes down head first, and the sand closes over it"""
    T = 2.0; p = [(add((strike('v_gravel', q, .3, .6, 90, 8000, 9), 0, 0), (strike('q_sand', [6.41, 7.12, 7.73, 8.78, 11.2][j % 5], .3, .7, 50, 4000, 10), 0, 0)), .02+j*.13+rng.uniform(-.02, .02), -3+.3*j) for j, q in enumerate(onsets('v_gravel', 1, 20, 12, 300)[:7])]
    return cutto(add(*p, (shape(sand(T, i, .85, 160, 9000), [(0, -12), (.5, -1), (.95, 0), (1.3, -9), (T, -30)]), 0, 0), (shape(pour(T, i), [(0, -16), (.8, -1), (1.1, 0), (T, -20)]), 0, -3), (shape(grains(SHELL(), 1., ramp((0, 34), (1., 8)), rng, .06, (.5, .8), 200, 7000, 28), [(0, 0), (1., -16)]), 0, -5), (earth(.9, i, .5), .82, -3)), T, .006, .6)
def dig(i, rng):
    """a loop: it comes, a deep uneven grinding under the feet and the sand running over it"""
    t = 8.8; n = int(t*SR); return add((air('sr_land2', 18, t, .6, 32, 900)*rough(n, rng, 5, 14, 7), 0, 0), (air('sr_bould', 13, t, .55, 40, 1100)*jolt(n, rng, 7, 9, .07), 0, 0), (air('sr_dragob', 14, t, .7, 80, 3200)*jolt(n, rng, 10, 9, .05), 0, -2), (sand(t, 0, .7, 300, 7000), 0, -4), (grains(COAL(), t, lambda q: 11, rng, .07, (.45, .75), 120, 4500, 26), 0, -5))
def swell(i, rng):
    """.95 s: the ridge stops and the ground comes up. Deep, nearer and nearer, the rattle already in it"""
    T = .99; n = int(T*SR); return cutto(shape(add((air('sr_land2', 30+i*4, T, .6, 34, 1000)*rough(n, rng, 9, 20, 7), 0, 0), (grind(T, rng, i, .8, 2600), 0, -1), (grains(COAL(), T, ramp((0, 16), (T, 70)), rng, .05, (.7, 1.2), 300, 8000, 35), 0, -3), (sand(T, i, .9, 300, 11000), 0, -1), (quills(T, rng, 14, 90), 0, -5)), [(0, -14), (.4, -6), (.9, 0), (T, -8)]), T, .006, .04)
def erupt(i, rng):
    """it breaks out: one blow from below, a wall of sand goes up, stands, and rains down"""
    T = 2.9; return cutto(add((earth(1.4, i, .42), 0, 0), (strike('sr_volc2', 7.45, 1.2, .9, 34, 1600, 4, 5), 0, 0), (strike('sr_quake', onsets('sr_quake', 11, 33, 6, 200)[i*2+1], 1., .65, 45, 8000, 5), .003, 0), (shape(sand(1.4, i, .8, 140, 11000), [(0, -2), (.1, 0), (.5, -9), (1.4, -32)]), 0, 1), (shape(grains(SHELL(), .8, ramp((0, 70), (.8, 8)), rng, .06, (.5, .9), 200, 9000, 28), [(0, 0), (.8, -14)]), .02, -3), (shape(quills(.8, rng, 90, 30), [(0, -6), (.15, 0), (.8, -22)]), .1, -4), (shape(pour(2.5, i), [(0, -26), (.35, -7), (.75, 0), (1.3, -5), (2.5, -30)]), .3, -4), (shape(chips(1.4, rng, 34), [(0, -8), (.3, 0), (1.4, -8)]), .6, -11)), T, .001, .9)
# ---- struck --------------------------------------------------------------------------------------------------------------------------
def hit(i, rng):
    """steel on a plate as thick as a hand: it bites and glances off"""
    return cutto(add((plate(i*2+1, .22, .85, 18, 12000), 0, 0), (strike('mg_foley', [5.14, 10.42, 12.83, 2.88][i], .1, .85, 400, 11000, 36, 4), 0, -6), (strike('mg_shovel', SHOV[i+1], .12, .8, 250, 9000, 26, 4), 0, -3), (strike(*COAL()[i], .16, .9, 120, 6000, 22, 4), 0, -3), (tick(.28, rng, 60, 8), .008, -8)), .4, .0006, .16)
def crack(i, rng):
    """while it lies open: the blade goes through the shell into what is under it"""
    return cutto(add((strike('n_snap', [2.17, 5.0, 2.26][i], .22, [.72, .6, .8][i], 160, 14000, 13, 5), 0, 0), (strike('wo_axe', [1.25, 11.58, 19.8][i], .3, .85, 60, 8000, 13), 0, -2), (strike('n_crunch', [4.95, 5.05, 9.1][i], .3, .75, 200, 12000, 10), .004, -1), (plate(i+6, .25, .65, 15), 0, -2), (strike('li_mud', [23.0, 28.35, 29.0][i], .25, .6, 90, 2200, 12, 4), .02, -8), (grains(SHELL(), .4, ramp((0, 80), (.4, 8)), rng, .04, (.8, 1.3), 700, 14000, 45), .02, -7)), .6, .0008, .24)
def hurt(i, rng):
    """it is thrown off its legs' beat: a plate splits, the air is driven out of its slits"""
    T = 1.25; return cutto(add((crack(i, rng), 0, 0), (shape(slits(1., rng, i, .8, 900), [(0, -16), (.07, 0), (.4, -7), (1., -30)]), .03, 0), (shape(quills(.9, rng, 95, 20), [(0, -4), (.12, 0), (.9, -20)]), .05, 0), (step_stone(i, rng), .19, -4), (step_stone(i+3, rng), .31, -5), (step_stone(i+4, rng), .4, -7), (creak([2, 0, 4][i], rng), .35, -7)), T, .001, .4)
def fury(i, rng):
    """half of it is gone: everything it has shakes at once, both pincers clack"""
    T = 1.7; return cutto(shape(add((quills(T, rng, 60, 130), 0, 0), (slits(T, rng, 1, .6, 800), 0, -1), (plate(2, .3, .6, 14), .12, 1), (plate(5, .3, .66, 14), .3, 1), (plate(1, .3, .6, 14), .62, 0), (plate(7, .3, .7, 14), .76, 0), (creak(1, rng), .1, -4)), [(0, -12), (.15, 0), (1., -1), (T, -28)]), T, .01, .5)
def die(i, rng):
    """the killing blow, the last air, and legs that beat the ground without it"""
    T = 3.6; ts = (.42, .55, .63, .8, .9, 1.12, 1.24, 1.5, 1.85, 2.4); return cutto(add((crack(0, rng), 0, 0), (crack(1, rng), .05, -3), (shape(slits(2.6, rng, 1, .5, 700), [(0, -12), (.1, 0), (.9, -4), (2.6, -34)]), .04, 0), (shape(quills(2.8, rng, 120, 8), [(0, -3), (.2, 0), (1.4, -9), (2.8, -24)]), .04, 0), *[(step_stone(j % 8, rng), t, -5-1.0*j) for j, t in enumerate(ts)], (creak(3, rng), .7, -5), (creak(1, rng), 1.7, -9), (click(4, rng), 2.5, -17)), T, .001, .8)
def fall(i, rng):
    """nine metres of shell lie down for good"""
    T = 2.4; p = [(earth(1.3, i+1, .45), 0, 0), (strike('sr_quake', onsets('sr_quake', 11, 33, 6, 200)[3], 1., .6, 45, 7000, 4), .003, -1), (stone(2, .9, .5, 6000), 0, -1), (earth(.9, 0, .55), .34, -5), (plate(3, .3, .5, 12), .35, -5)]
    for j in range(9): p.append((plate(int(rng.integers(0, 14)), .25, rng.uniform(.42, .62), 16, 6000), .012+j*rng.uniform(.025, .05), -4-j*.9))
    return cutto(add(*p, (shape(pour(2.1, i), [(0, -3), (.2, 0), (.9, -9), (2.1, -30)]), .05, -7), (shape(grains(SHELL(), 1.8, ramp((0, 40), (1.8, 2)), rng, .05, (.5, .9), 250, 8000, 32), [(0, 0), (1.8, -18)]), .1, -8)), T, .001, .8)
def leaves(i, rng):
    """he is out of reach: a last hiss that sinks, and plates settling"""
    T = 1.9; return cutto(add((shape(slits(1.6, rng, 2, .5, 800), [(0, -14), (.15, 0), (.7, -7), (1.6, -30)]), 0, 0), (shape(quills(1.4, rng, 70, 8), [(0, -5), (.1, 0), (1.4, -22)]), 0, -2), (creak(4, rng), .7, -4)), T, .01, .5)
# ---- the list: recipe, how many, loudness (loudest 50 ms through the ear's filter; the loop: the same, typical), and for a warning the wind-up it was made for --------
L_ = [(step_stone, 8, -20), (step_sand, 8, -20.5), (creak, 5, -23), (click, 6, -24), (wake, 1, -14), (warn_snap, 3, -12.5), (warn_again, 2, -12.5), (warn_sweep, 2, -12.5), (warn_sting, 2, -12.5), (warn_charge, 2, -12.5), (snap, 4, -11), (scrape_stone, 3, -13), (scrape_sand, 3, -13.5), (whip, 3, -16), (sting_stone, 3, -11), (sting_sand, 3, -12.5), (pull, 2, -16), (rush, 2, -13.5), (crash, 2, -11), (dive, 2, -14.5), (swell, 2, -12.5), (erupt, 2, -10.5), (hit, 4, -16), (crack, 3, -14), (hurt, 3, -13.5), (fury, 1, -13), (die, 1, -11.5), (fall, 1, -11), (leaves, 1, -16)]
WIND = {'warn_snap': .72, 'warn_again': .47, 'warn_sweep': .95, 'warn_sting': 1.05, 'warn_charge': .95, 'swell': .95}
G = {f.__name__: (one(f, n), l) for f, n, l in L_}; G['dig'] = (one(dig, 1), -17, 'loop')
LONG = ('dig', 'wake', 'erupt', 'dive', 'die', 'fall', 'leaves', 'fury')                  # mp3; everything that has to be there on the instant is wav
def make(name):
    fn, want, *k = G[name]; loop = bool(k); out = []
    for i, x in enumerate(fn()):
        x = hp(x, 30)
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
    with cf.ProcessPoolExecutor(8) as ex: new = [l for r in ex.map(make, todo) for l in r]
    keep = [l for l in old_ if l['group'] in G and l['group'] not in todo]; order = list(G); L = sorted(keep+new, key=lambda l: (order.index(l['group']), l['file'])); open(p, 'w', newline='\n').write('[\n'+',\n'.join(' '+json.dumps(l) for l in L)+'\n]\n'); print(len(new), 'files made,', len(L), 'in the list')
