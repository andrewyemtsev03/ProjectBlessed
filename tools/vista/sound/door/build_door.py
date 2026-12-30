"""Makes the sounds of the Last Door (game/vista/snd/fight/door/, the files that sounds.json there names): a church gate of six metres that holds itself shut. Kit: ../serpent/build_serpent.py and what that borrows.
   python build_door.py <work folder with dl/> <repo root> [group ...]      dl/<key>.wav: sources.json (key -> archive.org item and file), all CC0
   He is OAK and IRON and what burns behind them: ram, castle gate, giant doors, a mine that caves in; a prison door, girders, chains; furnace, flame thrower, gas jets, steam. The works around him are BRICK and GLASS. He has no voice: what groans is timber.
   Nothing is synthesised, nothing may hold a note (untune), nothing rings. Writes sounds.json: file, group, secs, loop, wind (the seconds of the wind-up a warning was made for)."""
import os, sys; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'serpent'))
from build_serpent import *
from build_serpent import seam, sf_k
OUT = f'{ROOT}/game/vista/snd/fight/door'
# ---- kit: a blow out of a recording, wherever its clearest ones are ------------------------------------------------------------------
def hits(k, n, i, L=.6, r=.7, lo=35, hi=9000, damp_=6, gap=.45, onlo=90, tune=5.): o = onsets(k, 0, 1e9, n, onlo, gap); return strike(k, o[i % len(o)], L, r, lo, hi, damp_, tune)
def part(k, n, i, L, r=.8, lo=60, hi=12000, tune=4.5): a = loudest(k, L*r, n, 0, 1e9, 100, 9000); return air(k, a[i % len(a)], L, r, lo, hi, tune)
def ram(i, L=.9, r=.62): return add((hits('wo_ram', 6, i, L, r, 32, 5000, 4), 0, 0), (hits('im_hollow', 8, i*3+1, L, r*.85, 30, 1400, 6), .002, -2))
def oak(i, L=.5, r=.75, hi=9000): return add((hits('wo_castle', 8, i, L, r, 45, hi, 7), 0, 0), (hits('wo_put', 6, i+1, L, r*.9, 45, hi*.6, 8), .001, -4))
def split(i, L=.7, r=.75): return add((hits('wo_limb', 6, i, L*.6, r, 110, 13000, 9), 0, 0), (hits('wo_smash', 8, i+2, L, r*.9, 70, 11000, 6), .004, -1), (hits('wo_splint', 8, i+1, L, r, 300, 14000, 6), .02, -5))
def iron(i, L=.5, r=.7, hi=7000): return add((hits('mg_metdoor', 8, i, L, r, 60, hi, 10, tune=2.5), 0, 0), (hits('mg_hits', 8, i+3, L*.7, r, 90, hi, 14), .002, -3))
def boom(i, L=1.1, r=.5): return add((earth(L, i, r), 0, 0), (hits('sr_quake', 6, i, L, r, 28, 700, 4), .001, -2), (hits('sr_mine', 6, i+1, L, r*.9, 28, 900, 3.5), .004, -4))
def brick(T, i=0, r=.8, g=20): return add((shape(part('sr_rocks', 5, i, T, r, 140, 9000), [(0, 0), (.12, -5), (T, -g)]), 0, 0), (shape(part('a_debris', 5, i+1, T, r, 300, 12000), [(0, -3), (.2, -6), (T, -g-6)]), .01, -3))
def groan(T, i, rng, r=.5, hi=4500):
    """timber under far too much weight: it sticks, gives, sticks"""
    k = ['wo_giant', 'wo_vlarge', 'wo_boat', 'v_boat'][i % 4]; n = int(T*SR); a = loudest(k, T*.9, 3, 0, 1e9, 120, 5000)[(i//4) % 3]; x = warp(rubs(k, a, a+T*1.05, 1, 45, hi, 3.5), rng.uniform(r*.7, r*1.5, 9)); return even(fit(x, n)*jolt(n, rng, 13, 10, .035))
def hinge(T, i, rng, r=.7): n = int(T*SR); return add((fit(warp(part('mg_girder', 4, i, T*1.3, 1, 90, 6000, 3), rng.uniform(r*.7, r*1.4, 7)), n)*jolt(n, rng, 15, 13, .025), 0, 0), (part('mg_rdrag', 4, i, T, r, 160, 6500, 3.5)*jolt(n, rng, 10, 10, .04), 0, -4))
def chain(T, i, r=.8): return add((part('c_drag', 5, i, T, r, 260, 9000, 3.5), 0, 0), (part('mg_gear1', 4, i, T, r*.8, 350, 8000, 3.5), 0, -6))
def draw(T, i=0, r=.7): return add((part('w_blust', 3, i, T, r, 90, 3200), 0, 0), (part('sw_tent', 5, i, T, r*.6, 70, 2200), 0, -3), (part('sr_exting', 3, i, T, r*.5, 300, 5000), 0, -9))
def flame(T, i=0, r=.75, hi=5000): return add((part('sr_thrower', 4, i, T, r, 50, hi), 0, 0), (air('h_furn', 1+i % 4*2.2, T, r, 40, 900), 0, -1), (part('f_torch', 5, i, T, r*.8, 70, hi*.8), 0, -5))
def gust(i, L=.8, r=.6): return add((hits('f_flare', 3, i, L, r, 45, 6000, 3.2), 0, 0), (hits('sr_burst', 3, i, L, r, 60, 7000, 5), .004, -3), (hits('sr_volc2', 5, i, L, r*.8, 30, 1400, 3), 0, -3))
def crackle(T, rng, a, b): return grains(EMB(), T, ramp((0, a), (T, b)), rng, .05, (.6, 1.1), 500, 14000, 38, tune=0)
def hiss(T, i=0, r=.7): return add((part('sr_steam', 3, i, T, r, 500, 11000), 0, 0), (part('sr_sizz', 3, i, T, r, 900, 13000), 0, -4))
def glass(i, L=.9, r=.9): return add((hits('g_big', 5, i, L, r, 300, 15000, 4, onlo=800), 0, 0), (hits('g_win', 6, i+1, L, r*.9, 250, 14000, 5, onlo=800), .012, -3), (hits('g_many', 8, i+2, L, r, 600, 15000, 5, onlo=1200), .05, -6))
def sherds(T, rng, a, b): return grains([('g_small', t) for t in onsets('g_small', 0, 1e9, 14, 2000)]+[('gl_wall', t) for t in onsets('gl_wall', 0, 1e9, 10, 2000)], T, ramp((0, a), (T, b)), rng, .09, (.7, 1.2), 1200, 15000, 26, tune=3)
def up(x, T, a=-20, k=.75): return shape(x, [(0, a), (T*.35, a*.55), (T*k, a*.18), (T, 0)])
def pres(x, T, d=.05, g=-14): return shape(x, [(0, g), (d, 0), (T*.5, -3), (T, -28)])
# ---- before anybody has knocked, and between two blows ------------------------------------------------------------------------------------
def settle(i, rng):
    """he stands and holds: a plank gives a little, a link slides over the iron"""
    T = [1.7, 2.1, 1.5, 1.9][i]; return cutto(add((shape(groan(T, i, rng, .42, 2600), [(0, -16), (.4, 0), (T*.6, -5), (T, -28)]), 0, 0), (shape(chain(.7, i, .7), [(0, -14), (.1, 0), (.7, -26)]), .5+.2*i, -10), (oak(i+2, .35, .55, 2500), .3, -9)), T, .05, .5)
def step(i, rng):
    """a foot as long as a man's leg, and a second later nothing: only the frame that shakes in its joints"""
    return cutto(add((hits('a_body', 3, i, .5, .5, 36, 1500, 8), 0, 0), (earth(.6, i, .5), 0, -1), (hits('sr_thumps', 8, i*2, .5, .55, 32, 900, 9), .001, -3), (brick(.35, i, .8, 26), .012, -13), (oak(i, .3, .6, 3000), .035, -9), (chain(.4, i, .9)*np.linspace(1, 0, int(.4*SR))**2, .05, -15)), .75, .001, .3)
def rap(i, rng):
    """a knock from the inside of the gate, answering. Each harder than the one before it"""
    return cutto(add((ram(i, 1.1, [.72, .64, .54][i]), 0, 0), (boom(i, 1.0, .55), 0, [-9, -5, -1][i]), (iron(i, .5, .6, 4000), .006, [-12, -8, -5][i]), (brick(.8, i, .8), .05, [-24, -17, -11][i]), (chain(.5, i, .9), .06, -16)), 1.3, .001, .6)
def wake(i, rng):
    """3 s: his grip slips and the light bursts out at .43, both leaves drag apart, and at 3.05 he slams himself shut again"""
    T = 4.; return cutto(add((oak(1, .5, .6), 0, -9), (gust(0, 1.4, .5), .43, 0), (split(1, .6, .6), .43, -5), (iron(4, .6, .6, 7000), .432, -5), (shape(flame(2.7, 0, .6), [(0, 0), (.9, -7), (2.3, -10), (2.7, -24)]), .45, -4), (up(hinge(1.6, 1, rng, .6), 1.6), 1.43, -5), (up(groan(1.6, 0, rng, .5), 1.6), 1.43, -5), (ram(4, 1., .55), 3.05, 0), (iron(2, .6, .55, 4500), 3.053, -3), (boom(1, 1.0, .5), 3.05, -2), (chain(.8, 1), 3.15, -13)), T, .001, .6)
# ---- warnings: each says with its own stuff what comes, grows to the blow and stops there -------------------------------------------------------
def warn(T, rng, *p): return cutto(add(*p), T, .02, .03)
def warn_pull(i, rng): T = 1.2; return warn(T, rng, (up(draw(T, i, .8), T, -24), 0, 0), (up(hinge(T, i, rng, .7), T, -10), 0, -3), (up(groan(T, i+1, rng, .6), T, -8), 0, -5), (up(flame(T, i, .6, 1600), T, -26), 0, -6))
def warn_kick(i, rng): T = .95; return warn(T, rng, (hits('mg_metdoor', 8, i*2+1, .3, .8, 90, 6000, 14, tune=2.5), 0, -4), (up(hinge(T, i+2, rng, .85), T, -9), 0, 0), (up(groan(T, i+2, rng, .7), T, -9), 0, -3))
def warn_stamp(i, rng): T = 1.1; return warn(T, rng, (shape(groan(T, i*4, rng, .45), [(0, -4), (.5, 0), (T, -5)]), 0, 0), (chain(T, i, .8), 0, -5), (brick(.6, i, .7), .25, -10), (up(draw(T, i+1, .5), T, -26, .85), 0, -5))
def warn_clap(i, rng): T = 1.2; return warn(T, rng, (oak(i, .5, .6), 0, -2), (iron(i+1, .4, .7), .01, -6), (shape(hinge(T, i+1, rng, .9), [(0, 0), (.45, -4), (.7, -12), (T, 0)]), 0, -1), (up(flame(T, i, .7, 3000), T, -16), 0, -4), (up(draw(T, i, .9), T, -30, .85), 0, -1))
def warn_fall(i, rng): T = 1.35; return warn(T, rng, (up(groan(T, 0, rng, .4), T, -12), 0, 0), (up(groan(T, 5, rng, .62), T, -14), 0, -2), (oak(i+3, .4, .6), .3, -5), (split(i, .4, .7), .62, -7), (chain(T, i+2, .8), 0, -9), (up(draw(T, i, .5), T, -36, .85), 0, 0))
def warn_beam(i, rng): T = 1.75; return warn(T, rng, (up(flame(T, i, .6, 3500), T, -26), 0, 0), (up(hinge(T, i, rng, .55), T, -12), 0, -4), (up(hiss(T, i, .6), T, -24), 0, -7), (up(crackle(T, rng, 6, 50), T, -14), 0, -8), (up(groan(T, i+3, rng, .5), T, -8), 0, -6))
def warn_reap(i, rng): T = 1.15; n = int(T*SR); return warn(T, rng, (shape(part('mg_scrape', 4, i, T, .6, 140, 7000, 3)*jolt(n, rng, 14, 11, .03), [(0, -6), (.5, -2), (T, 0)]), 0, 0), (part('wg_drag', 4, i, T, .7, 60, 4000)*jolt(n, rng, 9, 9, .05), 0, -1), (up(groan(T, i+1, rng, .6), T, -10), 0, -5), (brick(T, i, .8, 8), 0, -9))
def warn_knock(i, rng): T = .8; return warn(T, rng, (up(groan(T, i+2, rng, .7), T, -6), 0, 0), (chain(T, i, 1.), 0, -3), (up(draw(T, i, .8), T, -26), 0, -4))
def warn_brace(i, rng): T = 1.35; return warn(T, rng, (ram(i, .5, .7), 0, -3), (iron(i, .4, .7), .004, -5), (shape(chain(T, i, 1.), [(0, 0), (.4, -9), (T, -3)]), 0, -6), (up(hiss(T, i, .5), T, -20), 0, -3), (up(flame(T, i+1, .5, 1200), T, -22), 0, 0), (up(groan(T, i, rng, .8), T, -9), 0, -5))
def warn_again(i, rng): T = .8; return warn(T, rng, (up(hinge(T, i+1, rng, 1.05), T, -7), 0, 0), (up(groan(T, i+[3, 0, 0][i], rng, .9), T, -8), 0, -5))
# ---- the blows: everything at once at 0 s ----------------------------------------------------------------------------------------------------
def draught(i, rng):
    """.85 s: all the air of the hall goes into him, and what lies loose goes with it"""
    T = .95; return cutto(add((shape(draw(T, i, 1.05), [(0, -8), (.15, 0), (.7, 0), (T, -16)]), 0, 0), (shape(part('v_slide', 5, i, T, 1.1, 400, 9000), [(0, -10), (.3, 0), (T, -18)]), 0, -8), (sherds(T, rng, 10, 30), 0, -13), (shape(flame(T, i, .9, 1800), [(0, -14), (.4, 0), (T, -14)]), 0, -6)), T, .03, .12)
def slam(i, rng):
    """two leaves of oak and iron come together on whoever stands between them"""
    return cutto(add((ram(i, 1.3, .58), 0, 0), (iron(i, .7, .58, 6000), .001, -2), (boom(i, 1.2, .5), 0, -2), (oak(i+1, .5, .7), .002, -4), (hits('q_wslam', 4, i, .6, .7, 70, 9000, 7), .001, -5), (split(i, .6, .8), .01, -9), (chain(.8, i, .9), .05, -13), (brick(1.1, i), .06, -13)), 1.7, .0008, .8)
def kick(i, rng):
    """one leaf goes out and stops dead on its hinge"""
    return cutto(add((shape(part('sw_tent', 6, i, .32, 1., 90, 5000), [(0, -9), (.12, 0), (.32, -14)]), 0, -4), (gust(i, .5, .9), 0, -9), (oak(i, .6, .62), .2, 0), (iron(i+2, .5, .62, 6500), .2, -1), (earth(.7, i, .6), .2, -3), (split(i+2, .5, .9), .205, -9), (hits('mg_girder', 6, i, .5, .7, 90, 6000, 8, tune=3), .22, -7)), 1.1, .002, .45)
def stamp(i, rng):
    """the whole gate comes down on its foot"""
    return cutto(add((boom(i, 1.6, .42), 0, 1), (ram(i+2, 1.4, .5), 0, -1), (hits('a_slab', 3, i, 1.2, .6, 35, 6000, 4), 0, -2), (iron(i, .5, .55, 4000), .002, -8), (split(i+1, .6, .7), .006, -8), (brick(1.6, i, .75, 24), .03, -6), (chain(.9, i, .8), .05, -14), (sherds(1.2, rng, 26, 4), .2, -18)), 2.2, .0008, 1.)
def clap(i, rng):
    """both leaves meet: oak on oak with iron between, and all the air out of the middle"""
    return cutto(add((hits('wo_ram', 6, i+1, .8, .8, 40, 9000, 5), 0, 0), (split(i, .9, .85), 0, 0), (iron(i+1, .7, .66, 8000), .001, -1), (boom(i+1, 1.2, .55), 0, -1), (gust(i, 1., .7), .004, -4), (brick(1.2, i+1), .04, -10), (crackle(1.0, rng, 40, 4), .05, -14)), 1.8, .0008, .8)
def splint(i, rng):
    """what broke runs on along the floor"""
    T = .95; return cutto(add((shape(part('wo_splint', 6, i, T, 1., 200, 13000), [(0, 0), (.3, -3), (T, -22)]), 0, 0), (grains([('n_snap', t) for t in (1.43, 1.8, 3.07, 4.03)]+[('n_pops', t) for t in onsets('n_pops', 0, 1e9, 10, 800)], T, ramp((0, 60), (T, 8)), rng, .05, (.5, 1.), 300, 13000, 34), 0, -1), (shape(brick(T, i, 1.), [(0, 0), (T, -12)]), 0, -3)), T, .001, .3)
def fall(i, rng):
    """thirteen square metres of oak lie down flat"""
    return cutto(add((boom(0, 2., .36), 0, 2), (boom(2, 1.6, .5), .002, -1), (ram(0, 1.6, .46), 0, 0), (hits('wo_beam', 4, 0, 1.6, .7, 35, 8000, 2.5), 0, -1), (hits('a_slab', 3, 1, 1.3, .55, 35, 6000, 3.5), .003, -3), (split(0, 1., .6), .004, -4), (iron(3, .7, .5, 4000), .004, -7), (gust(1, 1.3, .45), .01, -7), (brick(2.2, 0, .7, 26), .04, -5), (brick(1.8, 2, .8, 26), .15, -9), (ram(3, .7, .5), .24, -11), (chain(1.2, 0, .8), .08, -13), (sherds(1.8, rng, 30, 3), .18, -17)), 3.1, .0008, 1.4)
def beam(i, rng):
    """the light gets out: it bursts, and then it stands there and burns. As long as it is let"""
    T = 4.2; return cutto(add((gust(2, 1.4, .55), 0, 0), (boom(1, 1.2, .5), 0, -4), (shape(flame(T, 1, .9, 7000), [(0, -3), (.2, 0), (T, -2)]), 0, -2), (shape(hiss(T, 1, .8), [(0, -10), (.4, 0), (T, 0)]), 0, -6), (crackle(T, rng, 40, 40), 0, -11), (shape(part('t_lfe', 2, 0, T, .8, 28, 160), [(0, -4), (T, 0)]), 0, -3)), T, .001, .3)
def reap(i, rng):
    """the torn leaf goes round: iron over brick for .42 s, and then its edge bites"""
    T = .46; n = int(T*SR); return cutto(add((up(part('mg_scrape', 4, i+1, T, 1.05, 180, 11000, 3)*jolt(n, rng, 26, 8, .015), T, -9), 0, -2), (up(part('sw_tent', 6, i+2, T, .8, 60, 4000), T, -12), 0, 0), (up(brick(T, i, 1.1, 0), T, -8), 0, -4), (hits('wo_axe', 6, i, .6, .6, 50, 8000, 8), .42, 0), (oak(i, .6, .6), .42, -1), (iron(i, .5, .6, 7000), .423, -4), (earth(.7, i, .6), .42, -4), (brick(1.0, i+1), .44, -8), (split(i, .5, .9), .43, -8)), 1.5, .004, .6)
def fist(i, rng):
    """he beats on the floor, three times, and above him the roof answers"""
    return cutto(add((earth(.9, i, [.62, .55, .48][i]), 0, 1), (hits('a_stone', 2, i, .7, .6, 45, 6000, 6), 0, -1), (hits('a_slab', 3, i, .9, [.8, .7, .6][i], 40, 6000, 6), .001, -3), (brick(1.0, i, .85), .03, -7), (shape(groan(1.0, i+1, rng, .5), [(0, -14), (.2, 0), (1., -24)]), .12, -13), (sherds(1.0, rng, [14, 24, 40][i], 3), .12, [-19, -16, -13][i])), 1.6, .0008, .7)
def jet(i, rng):
    """fire goes out under the shut gate, all of it at once"""
    T = 1.25; return cutto(add((gust(i, 1., .85), 0, 0), (shape(part('sr_jets', 4, i, T, .75, 50, 8000), [(0, -6), (.05, 0), (.45, -2), (T, -30)]), 0, 0), (shape(flame(T, i+1, 1.1, 9000), [(0, -4), (.06, 0), (.5, -4), (T, -30)]), 0, -1), (boom(i, .8, .6), 0, -6), (shape(hiss(T, i, 1.), [(0, -26), (.35, -6), (T, -14)]), 0, -7)), T, .001, .4)
def ring(i, rng):
    """the floor jumps, and the wave runs out"""
    T = 1.15; return cutto(add((shape(part('sr_land', 3, i, T, .8, 45, 5000), [(0, 0), (.6, -4), (T, -24)]), 0, 0), (shape(brick(T, i, .9, 6), [(0, 0), (T, -14)]), 0, -2), (shape(flame(T, i, .8, 4000), [(0, -2), (.5, -3), (T, -26)]), 0, -3)), T, .004, .4)
# ---- glass ---------------------------------------------------------------------------------------------------------------------------------
def pane(i, rng):
    """up in the roof a pane lets go: it cracks, before it falls"""
    T = .7; return cutto(add((hits('g_sm2', 8, i, .3, .9, 900, 14000, 12, onlo=1500), 0, 0), (sherds(T, rng, 18, 6), .03, -6), (hits('mg_girder', 6, i, .5, .9, 200, 5000, 9, tune=3), 0, -11)), T, .001, .25)
def shatter(i, rng):
    """and there it is"""
    return cutto(add((glass(i, 1., [.8, .9, .75, .85][i]), 0, 0), (hits('a_stone', 2, i, .3, .8, 80, 5000, 14), 0, -9), (sherds(1.2, rng, 60, 3), .06, -7), (split(i, .3, 1.), .004, -15)), 1.4, .0008, .6)
def fly(i, rng):
    """loose glass goes past, a hand's breadth over the floor"""
    T = .75; return cutto(add((shape(sherds(T, rng, 50, 50), [(0, -12), (.35, 0), (T, -18)]), 0, 0), (shape(part('sw_tent', 6, i, T, 1.1, 300, 7000), [(0, -14), (.35, 0), (T, -20)]), 0, -6)), T, .01, .2)
# ---- when he fails ---------------------------------------------------------------------------------------------------------------------------
def breaks(i, rng):
    """his grip goes: links snap, both leaves fly to the stops and the furnace is open"""
    T = 2.6; return cutto(add((iron(4, .7, .7, 8000), 0, 0), (hits('c_hit', 5, 0, .5, .7, 200, 9000, 9, tune=3), 0, -2), (chain(1., 2, 1.1), .02, -6), (split(2, .7, .7), .04, -3), (gust(0, 1.5, .5), .16, 1), (ram(1, .9, .6), .34, -2), (ram(5, .9, .66), .40, -4), (boom(0, 1.2, .5), .34, -4), (shape(flame(2.2, 2, .7), [(0, 0), (1., -5), (2.2, -24)]), .3, -4)), T, .0008, .8)
def tear(i, rng):
    """the upper hinge of the west leaf: an iron as thick as an arm bursts out of the frame, then the lower, and the leaf hangs"""
    T = 2.4; return cutto(add((hits('mg_girder', 6, 1, .9, .7, 70, 9000, 5, tune=2.5), 0, 0), (iron(5, .8, .55, 8000), .0, 0), (split(3, 1., .6), .004, 0), (boom(2, 1., .55), 0, -4), (iron(1, .7, .62, 7000), .16, -3), (split(4, .8, .7), .165, -3), (shape(hinge(1.2, 3, rng, .6), [(0, -4), (.3, 0), (1.2, -22)]), .25, -4), (ram(2, .9, .55), .62, -4), (brick(1.2, 1), .1, -9), (gust(1, 1., .6), .1, -7), (chain(.9, 3), .7, -11)), T, .0008, .8)
def rage(i, rng):
    """what he held back all this time comes out of every crack he has"""
    T = 3.; return cutto(add((gust(0, 1.6, .42), 0, 2), (gust(2, 1.4, .55), .14, -1), (boom(1, 1.8, .4), 0, 0), (shape(flame(2.8, 0, .6, 7000), [(0, 0), (1.4, -3), (2.8, -26)]), .02, -1), (split(1, .9, .6), .01, -5), (crackle(2.4, rng, 70, 6), .1, -9), (shape(groan(2.2, 0, rng, .45), [(0, -5), (.5, 0), (2.2, -24)]), .1, -5), (shape(hiss(2.6, 2, .8), [(0, -12), (.8, 0), (2.6, -22)]), 0, -9)), T, .0008, 1.1)
def rise(i, rng):
    """1.25 s: he puts his hands to the floor and lifts all of himself off it"""
    T = 1.4; return cutto(add((shape(groan(T, 4, rng, .45), [(0, -10), (.5, 0), (T, -8)]), 0, 0), (brick(T, 2, .7, 10), 0, -5), (chain(T, 1, .8), .1, -7), (oak(3, .5, .55), 1.15, -2), (earth(.6, 1, .5), 1.15, -2)), T+.3, .02, .4)
def shut(i, rng):
    """he has himself in hand again: both leaves close"""
    return cutto(add((shape(hinge(.4, i, rng, .9), [(0, -10), (.4, 0)]), 0, -5), (oak(i, .7, .6), .38, 0), (iron(i, .5, .6, 5000), .383, -3), (hits('latch', 3, i, .3, .6, 150, 8000, 14) if os.path.exists(f'{W}/dl/latch.wav') else iron(i+3, .3, .9), .5, -7), (earth(.6, i, .6), .38, -6)), 1.05, .01, .4)
def hit(i, rng):
    """steel in shut oak: the gate behind the blade, hollow and heavy"""
    return cutto(add((hits('wo_axe', 8, i, .3, .8, 70, 9000, 14), 0, 0), (hits('im_hollow', 8, i*2, .45, .7, 45, 1600, 10), 0, -3), (chain(.3, i, 1.1)*np.linspace(1, 0, int(.3*SR))**2, .02, -16)), .55, .0008, .25)
def burn(i, rng):
    """and into him while he stands open: a dull bite, and the fire spits"""
    return cutto(add((hits('wo_axe', 8, i+2, .25, .7, 60, 6000, 14), 0, -2), (gust(i, .6, 1.), .0, 0), (crackle(.7, rng, 70, 6), .01, -6), (shape(hiss(.6, i, 1.), [(0, -4), (.1, 0), (.6, -26)]), .01, -8)), .85, .0008, .4)
def die(i, rng):
    """2.6 s till he falls: the last links go one after another, everything he held back leaves him, and the light goes out"""
    T = 3.6; return cutto(add((split(0, 1., .6), 0, 0), (iron(4, .8, .55, 7000), 0, -1), (chain(1.2, 2, .9), .02, -5), (gust(0, 1.8, .4), .35, 2), (boom(0, 1.6, .42), .35, -1), (shape(flame(3., 0, .55, 6000), [(0, 0), (.9, -2), (2., -10), (3., -34)]), .4, -1), (iron(2, .5, .6, 5000), .9, -7), (iron(6, .5, .55, 5000), 1.25, -8), (up(groan(1.7, 0, rng, .38), 1.7, -12), 1.1, 1), (up(groan(1.7, 5, rng, .5), 1.7, -14), 1.1, -2)), T, .0008, .5)
def ash(i, rng):
    """what is left of him glows, cracks and falls in"""
    T = 4.; return cutto(add((shape(crackle(T, rng, 22, 3), [(0, -4), (.5, 0), (T, -24)]), 0, 0), (shape(brick(T, 1, .7, 14), [(0, -10), (1., 0), (T, -18)]), 0, -6), (split(2, .8, .5), .9, -9), (oak(2, .7, .45, 3000), 1.6, -6), (split(4, .8, .45), 2.3, -12), (shape(hiss(T, 0, .6), [(0, -16), (1., 0), (T, -22)]), 0, -12)), T, .1, 1.4)
def fire(i, rng):
    """a loop: what one hears of the furnace behind him as long as he stands open"""
    T = 9.; return add((flame(T, 3, .6, 3500), 0, 0), (crackle(T, rng, 12, 12), 0, -10), (part('f_rumble', 2, 0, T, .8, 35, 900), 0, -2))
# ---- the list: recipe, how many, loudness (loudest 50 ms through the ear's filter; the loop: the same, typical) ----------------------------------------
L_ = [(settle, 4, -23), (step, 5, -19), (rap, 3, -13), (wake, 1, -12), (warn_pull, 2, -13.5), (warn_kick, 2, -13.5), (warn_stamp, 2, -13.5), (warn_clap, 2, -13.5), (warn_fall, 2, -13), (warn_beam, 2, -13.5), (warn_reap, 2, -13.5), (warn_knock, 2, -14.5), (warn_brace, 2, -13.5), (warn_again, 3, -14), (draught, 2, -14), (slam, 3, -11), (kick, 3, -12), (stamp, 3, -10.5), (clap, 3, -10.5), (splint, 3, -15.5), (fall, 2, -9.5), (beam, 1, -13), (reap, 3, -11.5), (fist, 3, -12), (jet, 3, -12), (ring, 2, -13),
      (pane, 4, -20), (shatter, 4, -14.5), (fly, 2, -17.5), (breaks, 1, -10.5), (tear, 1, -10.5), (rage, 1, -10), (rise, 1, -16), (shut, 2, -15), (hit, 5, -16.5), (burn, 4, -15), (die, 1, -10.5), (ash, 1, -18), (fire, 1, -24, 'loop')]
WIND = {'warn_pull': 1.2, 'warn_kick': .95, 'warn_stamp': 1.1, 'warn_clap': 1.2, 'warn_fall': 1.35, 'warn_beam': 1.75, 'warn_reap': 1.15, 'warn_knock': .8, 'warn_brace': 1.35, 'warn_again': .8}
G = {f.__name__: (one(f, n), l, *k) for f, n, l, *k in L_}; LONG = ('settle', 'wake', 'ash', 'beam', 'die', 'fire', 'breaks', 'tear', 'rage', 'rise', *WIND)                         # mp3; everything that has to be there on the instant is wav
def make(name):
    fn, want, *k = G[name]; loop = bool(k); out = []
    for i, x in enumerate(fn()):
        x = hp(untune(x, 7), 28)                                                       # the layers together may hold a line that none of them held
        if loop: x, L = seam(x); c = env50(sf_k(x)); x = x*lin(want-db(np.percentile(c[2400:-2400], 75))); x = np.clip(squash(x, .92), -.95, .95)
        else:
            x = x*lin(want-loud(x))
            for _ in range(5): y = squash(x, .92); x = x*lin(want-loud(y))
            x = np.clip(squash(x, .92), -.95, .95)
        ext = 'mp3' if name in LONG else 'wav'; f = f'dr_{name}{i}.{ext}'; y = signal.resample_poly(x, 147, 160)
        if ext == 'wav': sf.write(f'{OUT}/{f}', y, HZ, subtype='PCM_16')
        else: t = f'{W}/{name}{i}.tmp.wav'; sf.write(t, y, HZ, subtype='PCM_24'); subprocess.run([FF, '-v', 'error', '-y', '-i', t, '-map_metadata', '-1', '-c:a', 'libmp3lame', '-q:a', '3', f'{OUT}/{f}'], check=True); os.remove(t)
        out.append({'file': f, 'group': name, 'secs': round(len(x)/SR, 2), **({'loop': [.4, round(.4+L, 4)]} if loop else {}), **({'wind': WIND[name]} if name in WIND else {})})
    return out
if __name__ == '__main__':
    todo = [n for n in G if not sys.argv[3:] or n in sys.argv[3:]]; p = f'{OUT}/sounds.json'; old_ = json.load(open(p)) if os.path.exists(p) else []
    with cf.ProcessPoolExecutor(10) as ex: new = [l for r in ex.map(make, todo) for l in r]
    keep = [l for l in old_ if l['group'] in G and l['group'] not in todo]; order = list(G); L = sorted(keep+new, key=lambda l: (order.index(l['group']), l['file'])); open(p, 'w', newline='\n').write('[\n'+',\n'.join(' '+json.dumps(l) for l in L)+'\n]\n'); print(len(new), 'files made,', len(L), 'in the list')
