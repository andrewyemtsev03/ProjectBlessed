"""THE SLOW WATER AND THE FOUR ROADS OUT OF THE TOWN: python roads.py <folder of the downloads> [group ..]   ->  game/vista/snd/place/road/*.mp3, sounds.json (js/road-snd.js)
   The listener's seventh and eighth rounds (2027-01-02, design/SOUND-REVIEW.md): only the seconds she gave, each folder and number as she heard it. What is her second choice stands 2 dB lower (the last number of a line).
   Nothing in here is stereo: every one of these stands somewhere, and the page says where. Nothing is deleted: files that are in no list are named at the end.
   STEPS: feet() finds every contact in a passage of one walker and cuts it out whole, with the small movement of the sole that belongs to it; the two feet are every second one, _a and _b."""
from ground import *
from steps import contacts
OUT_ = 'place/road/'
def cut_(s, P, lo, hi, much=0, line=0, top=0):
    """P: (file, from, to, comes in, goes out, how fast, dB); much: the room behind it let down so many dB; line: what would hold a note let down to so many dB over its neighbours; top: treble from 4.2 kHz on"""
    o = []
    for i, a, b, f, e, *r in P:
        q = r[0] if r else 1; g = r[1] if len(r) > 1 else 0; p = min(a, .35); x = seg(s, i, a-p, b+.05); x = quiet(x, much) if much else x; x = flat(x, line, 260) if line else x; x = band(x, lo, hi); x = shelf(x, 4200, top) if top else x; x = speed(x, q)[int(p*SR/q):]; o.append((fade(x[:int((b-a)*SR/q)], f, e), g))
    return o
def steps_in(s, P, lo, hi, L, gap, much, top, out=()):
    """every contact of the passages: (sound, which foot). out: seconds of contacts that are left out"""
    o = []
    for i, a, b in P:
        k, off, x = whole(s, i); USED.setdefault(k, set()).add(f'{s} {i:02d}'); A = max(0, off+a-.5); x = x[int(A*SR):int((off+b+1.2)*SR)]; x = shelf(band(quiet(x, much) if much else x, lo, hi), 4200, top); T = [t+A-off for t in contacts(x[:int((off+b-A)*SR)], gap)]; T = [t for t in T if a-.03 <= t <= b-.12]
        for n, t in enumerate(T):
            if any(abs(t-q) < .1 and i == j for j, q in out): continue
            z = min([L, b+.15-t]+[u_-t-.03 for u_ in T[n+1:n+2]]); y = x[int((t+off-A-.010)*SR):int((t+off-A+z)*SR)]; o.append((fade(soft(y, 6), .006, min(.12, z*.4)), n % 2, (i, t)))
    return o
def feet(s, P, lo, hi, L=.36, gap=.3, much=10, top=0, n=7, out=(), under=None, tail=0, line=0):
    """under: (folder, passages, dB, lowest, highest Hz, later): another contact lies under each, so many dB softer"""
    R = steps_in(s, P, lo, hi, L, gap, much, top, out); K = np.array([k50(x) for x, _, _ in R]); m = np.median(K); U_ = steps_in(under[0], under[1], under[3], under[4], L, gap, 10, 0) if under else []; o = {0: [], 1: []}; keep = sorted(range(len(R)), key=lambda j: abs(K[j]-m))
    for q in (0, 1): o[q] = sorted(j for j in [j for j in keep if R[j][1] == q][:n] if K[j] > m-9)
    d = []
    for q in (0, 1):
        for c, j in enumerate(o[q]):
            x = R[j][0]; x = flat(x, line, 260) if line else x; x = at(shape(x, [(0, 0), (.22, 0), (.70, -tail)]) if tail else x, -20)
            if U_: x = add((x, 0, 0), (U_[(c*2+q) % len(U_)][0], under[5], under[2]))
            d.append((x, 'ab'[q], float(np.clip((K[j]-m)*.5, -1.5, 1.5))))
    print(f'   {s}: {len(R)} contacts, {[len(o[q]) for q in (0, 1)]} kept:', *['ab'[q]+' '+' '.join(f'{R[j][2][0]}:{R[j][2][1]:.2f}' for j in o[q]) for q in (0, 1)]); return d
# ---- HER NINTH ROUND: what moves round the foot lies UNDER the landing, never in its place
def earth(n=7):
    """the boot on earth she has passed (snd/steps/earth: his own, running, the left and the right one)"""
    return [(sf.read(p)[0], f, 0) for f in 'ab' for p in sorted(glob.glob(f'{SND}/steps/earth/run-{f}*.mp3'))[:n]]
def below(L, W, much, later=.03, each=1):
    """under every `each`th landing of L one of W, `much` dB softer: a number, or several that take turns. W goes round in steps that share nothing with its length, so that no foot gets the same one twice running"""
    o = []; m = much if isinstance(much, tuple) else (much,)
    for k, (x, f, g) in enumerate(L):
        if W and k % each == 0: w = W[(k*3) % len(W) if len(W) % 3 else (k*2+k//len(W)) % len(W)]; x = add((x, 0, 0), (w, later*(.7+.6*((k*5) % 7)/6), m[k % len(m)]))
        o.append((x, f, g))
    return o
def bits(s, P, lo, hi, much=6, line=0, top=0, rise_=.02, calm_=0):
    """(file, from, to): short pieces as they are, nothing that stands out of them as one bubble"""
    o = [x for x, _ in cut_(s, [(i, a, b, rise_, (b-a)*.55) for i, a, b in P], lo, hi, much, line, top)]; return [tame(x, calm_, .2) if calm_ else x for x in o]
def even_(L): """so many left and right"""; return [(x, 'ab'[k % 2], g) for k, (x, *_, g) in enumerate(L)]
def near_(s, P, lo, hi, L, gap, much, top, n=99, out=()): return [(at(x, -20), 'ab'[f], 0) for x, f, _ in steps_in(s, P, lo, hi, L, gap, much, top, out)][:n]
LOOPS = {
 # ---- South: the potters' kiln: a fire behind brick, heard at its mouth
 'south_kiln': lambda: mono([('south-kiln-fire', 1, 7.5, 10.2), ('south-kiln-fire', 1, 9.9, 12.6), ('south-kiln-fire', 1, 56.01, 58.2), ('south-kiln-fire', 1, 57.8, 60.01)], 17, .6, lambda x: tame(band(even(x, .5, .4), 70, 7000), 8), 21),
 # ---- North: behind the wall of stacked wood the wind has dropped; the lamp in its niche
 'north_stack': lambda: mono([('north-stack-wind', 3, 6, 10), ('north-stack-wind', 3, 13.66, 16.3), ('north-stack-wind', 3, 15.9, 18.66)], 19, 1, lambda x: band(even(x, .6, .4), 50, 3200), 23),
 'north_lamp': lambda: mono([('north-lamp-flame', 1, 45.5, 48), ('north-lamp-flame', 1, 47.6, 50.5)], 11, .7, lambda x: tame(band(x, 90, 6000), 8), 25),
}
S_ = {
 # ==== THE SLOW WATER ====
 'slow_reeds': lambda: cut_('slow-reeds-wind', ((4, 7.86, 10.92, .7, 1.2), (4, 22, 25, .8, 1.3), (2, 8.58, 11.67, .8, 1.3, 1, -2), (2, 16.03, 18.83, .8, 1.2, 1, -2)), 160, 9000, 0, 0, -5),
 'slow_touch': lambda: cut_('slow-reeds-touch', ((1, 1.70, 3.40, .08, .4), (1, 4.20, 5.90, .08, .4), (1, 6.09, 7.70, .08, .4), (3, 3.46, 6.25, .2, .8), (2, 9.30, 10.65, .08, .3, 1, -2), (2, 12, 13.30, .08, .3, 1, -2), (4, 5.15, 6.30, .08, .3, 1, -2), (5, 10.30, 11.45, .08, .3, 1, -2)), 220, 9000, 8, 0, -3),
 # the one she passed for the jungle, thinner: short swells with nothing between them, each from another side
 'slow_hum': lambda: [(fade(quiet(x, 6), .7, 1.1), 0) for x, _ in cut_('green-insects', ((3, 6, 8.6, .1, .1), (3, 8.9, 11.1, .1, .1), (3, 11.4, 14.4, .1, .1), (3, 14.8, 16.9, .1, .1), (3, 17.1, 20, .1, .1)), 2600, 12000)],
 'slow_near': lambda: cut_('slow-insects', ((4, 6.80, 9.41, .25, .7),), 900, 12000, 10),
 # ninth round: an isolated round gloop gave the recording away. Only her quiet seconds, and what still stands out of its own pitch for a moment is let down
 'slow_lap': lambda: [(flat(tame(x, 7, .2), 5, 3000), g) for x, g in cut_('slow-lapping', ((2, .25, 1.20, .08, .4), (2, 2.70, 3.88, .1, .5), (2, 30, 32.2, .25, .7), (2, 32, 34.3, .25, .7), (4, 1.10, 3.30, .25, .7)), 110, 7500, 6, 0, -3)],
 'slow_under': lambda: [(tame(x, 5, .2), g) for x, g in cut_('slow-under-floor', ((1, 4.40, 6.37, .15, .5), (1, 11, 13.3, .2, .6), (1, 13.1, 15.5, .2, .6), (1, 26.8, 29.1, .2, .6)), 70, 3600, 6, 0, -4)],
 # (02 13.20-13.65, in her second choice, is silence in the recording)
 'slow_creak': lambda: cut_('slow-plank-creak', ((4, 29.62, 30.23, .02, .15), (2, 4, 4.20, .01, .06, 1, -2), (3, 16.90, 17.29, .02, .1, 1, -2)), 110, 6500, 10, 6),
 'slow_cord': lambda: cut_('slow-cord-knock', ((2, 15.69, 16.31, .004, .2), (2, 17.03, 17.25, .004, .08), (2, 19.16, 19.88, .004, .2), (2, 20.27, 20.84, .004, .2)), 120, 7000, 10, 6),
 'slow_planks': lambda: feet('slow-planks', ((1, .40, 6.10), (1, 8.20, 13.40), (1, 14.64, 18.76), (1, 21.30, 26.80), (4, 16, 18.10), (4, 18.55, 19.29)), 60, 9000, .42, .34, 10, -2, out=((4, 17.52),)),
 # the lanes of sand under a hand or two of water (ninth round: a round pop where the weight should be). Now the boot on earth lands, and 8 dB under it the water moves round it
 'slow_wade': lambda: below(earth(), bits('slow-mud-wade', ((1, 25.03, 25.43), (1, 26.35, 26.79), (1, 27, 27.5), (1, 27.55, 28.05), (1, 28, 28.5), (2, .10, .68), (2, .68, 1.20), (2, 1.20, 1.80), (2, 1.80, 2.40), (2, 5.10, 5.60), (2, 5.58, 6.20), (2, 11.86, 12.40)), 180, 7000, 6, 0, -4, .03, 7), (-8, -9, -7.5, -10), .035),
 # ---- its new rows and the house's small things (2027-01-02). THE SOUND ENGINEER'S FIRST CHOICES, measured and not heard: the listener has not been through these folders yet. What she says of rows-* and watcher-* goes before this
 'rows_tick': lambda: cut_('rows-linen', ((1, .67, .86, .003, .10), (3, 2.17, 2.30, .003, .07), (3, 3.03, 3.13, .003, .05), (3, 3.21, 3.33, .003, .06), (3, 3.33, 3.44, .003, .06), (2, 1.11, 1.28, .003, .09)), 230, 7000, 6, 6, -3),
 'rows_flutter': lambda: cut_('rows-linen', ((3, 2.38, 3.62, .15, .45), (2, .40, 1.28, .08, .25), (3, 1.20, 2.05, .10, .30, .94)), 180, 6000, 6, 0, -5),
 'rows_net': lambda: cut_('rows-nets', ((1, .70, 1.14, .04, .20), (1, 4.02, 4.45, .04, .20), (1, 15.38, 15.95, .05, .28), (1, 16.36, 16.78, .04, .20)), 200, 6000, 8, 0, -8),
 # the blind's flat wood, and the two darkest of the chain's: its bright ones would tinkle
 'rows_floats': lambda: cut_('rows-nets', ((4, 2.09, 2.28, .002, .09), (4, 3.56, 3.74, .002, .09), (4, 4.88, 5.05, .002, .08), (4, 5.32, 5.55, .002, .12), (4, 8.765, 8.96, .002, .10), (3, 6.62, 6.79, .002, .08), (3, 6.97, 7.20, .002, .11)), 240, 4200, 8, 4, -6),
 # boards over shallow water: the walker of 01, and under each landing the hollow of 04, another one each time
 'rows_board': lambda: below(feet('rows-boards', ((1, 0, 30),), 120, 6500, .40, .36, 8, -3), [x for x, _ in cut_('rows-boards', [(4, t-.01, t+.24, .004, .14) for t in (2.12, 3.12, 4.00, 4.93, 5.72, 6.50)], 110, 1400, 8, 5)], (-7, -9, -6, -8), .008),
 # only the hull: what the blade and the knuckles do in front of it is taken off, and it does not ring
 'rows_hull': lambda: [(fade(shape(x, [(0, 0), (.10, 0), (.32, -14)]), .009, .12), g) for x, g in cut_('rows-keels', ((1, .15, .52, .004, .1), (1, 2.50, 2.88, .004, .1), (1, 5.17, 5.52, .004, .1, 1, -2), (2, 2.69, 3.10, .004, .1), (2, 9.17, 9.55, .004, .1), (2, 12.07, 12.48, .004, .1)), 62, 850, 8, 5)],
 # the plumb line: dry clicks of a small block, each by itself; the place at 2.6 kHz that all of them have let down
 'house_plumb': lambda: [(fade(speed(dip(x, 2590, .11, -15), r), .001, .04), 0) for a, b, r in ((1.58, 1.68, .84), (8.14, 8.27, .9), (9.52, 9.65, .8), (10.99, 11.12, .88), (13.23, 13.35, .82), (20.51, 20.63, .92), (24.15, 24.28, .86)) for x, _ in cut_('watcher-plumb', ((1, a, b, .002, .06),), 260, 4600, 8, 4, -6)],
 'house_mask': lambda: cut_('watcher-masks', ((1, 1.89, 2.10, .003, .11), (1, 4.92, 5.13, .003, .11), (1, 11.52, 11.66, .003, .07), (1, 13.77, 14.05, .003, .14), (1, 17.93, 18.13, .003, .10), (1, 22.69, 22.99, .003, .14)), 130, 5000, 8, 5, -3),
 'house_seat': lambda: [(dip(x, 100, .18, -6), g) for x, g in cut_('watcher-seat', ((2, .20, 1.76, .03, .10), (1, 4.60, 5.80, .10, .30), (1, 12.42, 13.10, .05, .22), (1, 21.20, 21.96, .05, .25)), 75, 3600, 8, 5)],
 # ==== WEST, THE CITY ROAD ====
 # ninth round: the long strains rolled like a motor that starts. Single checks of the wood, a third of a second each; the silence between them is the page's
 'west_rib': lambda: cut_('west-ark-timbers', ((3, 34.34, 34.70, .01, .16), (3, 34.74, 34.92, .006, .09), (3, 35.08, 35.50, .01, .2), (3, 38.20, 38.42, .006, .1), (3, 38.60, 38.84, .006, .1), (3, 38.95, 39.44, .01, .2)), 50, 5000, 10, 5),
 'west_trestle': lambda: cut_('west-ark-timbers', ((1, 21.28, 22.60, .03, .3), (1, 2.73, 3.92, .03, .3)), 70, 6000, 8, 5),
 'west_cloth': lambda: cut_('west-ark-cloth', ((4, 5.31, 6.45, .06, .25), (4, 6.3, 7.35, .06, .25), (4, 5.31, 7.35, .06, .3, .9)), 90, 8000, 8, 0, -2),
 'west_boat': lambda: cut_('west-boat-knocks', ((2, 1.53, 2.62, .01, .35), (2, 1.53, 2.62, .01, .35, .88)), 55, 4200, 6, 6),
 'west_reeds': lambda: cut_('west-reeds-wind', ((2, 6.20, 10, .9, 1.4), (2, 26.19, 28.73, .7, 1.1)), 160, 9000, 0, 0, -5),
 'west_trickle': lambda: cut_('west-trickle', ((2, 40.15, 42.43, .5, .8), (2, 40.15, 41.6, .35, .6, .95), (2, 41.1, 42.43, .35, .6, 1.05)), 250, 9000, 0, 0, -2),
 # ninth round: it was a hand in water, the boot was lost. The boot of the turf beside it lands, and a smaller spray goes up under it
 'west_creek': lambda: below(feet('west-turf-steps', ((1, 6, 15.9), (3, .75, 1.24), (3, 2.10, 3.80)), 70, 8000, .40, .34, 10, -2), bits('west-creek-wade', ((2, 3.60, 3.95), (4, 7.04, 7.50), (4, 7.48, 7.95), (2, 3.94, 4.30), (4, 7.92, 8.36), (4, 8.34, 8.78)), 300, 9000, 6, 0, -3, .025, 8), (-7, -9, -8, -10), .03),
 'west_turf': lambda: feet('west-turf-steps', ((1, 6, 15.9), (3, .75, 1.24), (3, 2.10, 3.80)), 70, 8000, .40, .34, 10, -2),
 # ==== SOUTH, THE CARAVAN ROAD ====
 'south_cloth': lambda: cut_('south-cloth-lines', ((3, 16.20, 18.80, .1, .5), (3, 19.50, 20.62, .06, .3), (3, 22, 24.45, .1, .5), (4, .40, 1.60, .05, .3)), 70, 7500, 8, 0, -3),
 'south_drip': lambda: cut_('south-dye-drips', ((1, 35.27, 35.57, .003, .1), (1, 37.19, 37.65, .003, .15)), 200, 8000, 10, 6),
 'south_pit': lambda: cut_('south-pit-drip', ((3, 25.65, 25.79, .002, .08), (3, 28.71, 28.85, .002, .08)), 320, 6500, 10, 4),
 # ninth round: the same papery crack at every step. Weight from 02 alone, the loose edge 4 dB lower, and only under every second one, another each time
 'south_drymud': lambda: below(even_([(speed(shelf(x, 800, -4), r), f, g) for r in (1, .95) for x, f, g in near_('south-dry-mud-steps', ((2, 5.15, 6.61), (2, 8.25, 11.90)), 65, 6500, .34, .32, 10, -7)]), [x for x, *_ in near_('south-dry-mud-steps', ((5, 3.53, 4.70), (5, 8.94, 10.34), (5, 13.20, 15.80)), 500, 7500, .26, .32, 10, -3)], (-12, -14, -13), .012, 2),
 # ninth round: it sprayed. 01 alone, darker, and a little of 03 under every second one
 'south_clay': lambda: below(even_([(speed(x, r), f, g) for r in (1, .93) for x, f, g in near_('south-clay-steps', ((1, 1.10, 4.95),), 65, 4200, .40, .36, 10, -6)]), bits('south-clay-steps', ((3, 2.60, 2.98),), 120, 3800, 8, 0, -4, .01), (-9, -11), .02, 2),
 # ==== EAST, THE LONG GOLD ====
 'gold_sail': lambda: cut_('gold-mill-sails', ((3, 11.29, 11.94, .12, .25), (5, 13.44, 14.58, .25, .5), (1, .0, .99, .15, .4, 1, -2)), 50, 3800, 0, 0, -6),
 # ninth round: run together it was rain. Short movements out of 01 alone; what hisses evenly between the stalks is let down, so that they stand apart
 'gold_corn': lambda: [(apart(x), g) for x, g in cut_('gold-corn-wind', ((1, 23, 24.5, .3, .7), (1, 24.4, 25.5, .2, .5), (1, 25.5, 27.2, .35, .8), (1, 27.1, 28, .2, .45), (1, 27.9, 29, .25, .5)), 220, 7000, 12, 0, -9)],
 'gold_chalk': lambda: feet('gold-chalk-steps', ((4, .13, 4.91), (4, 5.25, 10.25)), 65, 9000, .36, .32, 10, -1, under=('gold-chalk-steps', ((2, 12.01, 15.12),), -11, 900, 9000, .010)),
 # ninth round: a wet crunch that came again and again. A dry landing (the chalk's, without its grit), quietly the breaking stalks of 01 under it, and the brushing of 02 as the foot goes on
 'gold_straw': lambda: straw(),
 # ==== NORTH, THE LANTERN ROAD ====
 'north_firs': lambda: cut_('north-fir-wind', ((1, 14.4, 30.4, 4, 5.5),), 90, 6000, 0, 0, -5),      # ninth round: the same swell came again and again. One long passage round the seconds she gave, with its own slow rise and fall
 'north_slide': lambda: cut_('north-log-slides', ((3, 6.30, 8.20, .05, .4), (1, 12.40, 13.35, .03, .25), (2, 0, 1.20, .01, .3, 1, -2), (4, 2.90, 3.35, .01, .15, 1, -2)), 50, 6500, 8, 6),
 'north_tick': lambda: ticks(),
 'north_rope': lambda: cut_('north-rope-pegs', ((1, .10, 1.03, .03, .25), (2, 0, .412, .02, .12)), 130, 6500, 8, 6),
 # (2 1.89 rang hollow and came round twice, 3 8.71 has a second knock in front of it: both out)
 'north_gravel': lambda: feet('north-gravel-steps', ((2, .10, 4.80), (3, 6.47, 11.47)), 70, 9500, .38, .32, 8, -2, out=((2, 1.89), (3, 8.71)), line=6),
 'north_bark': lambda: feet('north-bark-steps', ((2, 0, 5), (1, 7.43, 12.43)), 80, 9000, .40, .34, 8, -2),
 'north_barkrun': lambda: feet('north-bark-steps', ((3, 11.07, 16.07),), 80, 9000, .30, .24, 8, -2),
 'north_logs': lambda: logs(),
}
def logs():
    """ninth round: one hollow knock at several speeds. Now the sole is what one hears (the bark's landings, which she has passed, without their litter), each another; the wood answers under it, each time another contact of 03 or 02, short, without what rings in it, and under two of them not at all"""
    L = [(shelf(band(x, 90, 5200), 2200, -5), f, g) for x, f, g in feet('north-bark-steps', ((2, 0, 5), (1, 7.43, 12.43)), 80, 7000, .30, .34, 10, -3, n=6)]; W = [fade(flat(band(seg('north-log-steps', i, t-.008, t+d), 60, hi), 4, 180), .003, d*.7) for i, t, d, hi in ((3, .40, .16, 2400), (2, 11.02, .09, 4000), (3, 1.73, .12, 1500), (2, 11.38, .15, 3000), (3, 3.08, .20, 1900), (2, 11.13, .10, 2600), (3, 4.39, .10, 3200))]; o = []
    for k, (x, f, g) in enumerate(L): o.append((x if k in (3, 8) else add((x, 0, 0), (W[(k*3+1) % 7], .004, (-5, -8, -6.5, -9)[k % 4])), f, g))
    return o
def apart(x):
    """what stands out stays, what runs on between is let down"""
    e = np.sqrt(np.maximum(u(x**2, int(.006*SR), mode='nearest'), 1e-12)); m = np.sqrt(np.maximum(u(x**2, int(.12*SR), mode='nearest'), 1e-12)); return x*u(np.clip(e/m, .2, 2)**3, 96, mode='nearest')
def straw():
    """a landing without grit; 01 breaks under it, quietly; 02 brushes past as he goes on"""
    L = [(band(x, 60, 1500), f, g) for x, f, g in feet('gold-chalk-steps', ((4, .13, 4.91), (4, 5.25, 10.25)), 65, 9000, .30, .32, 10, -1, n=6)]; B = [x for x, *_ in near_('gold-straw-steps', ((1, 25.96, 30.96),), 500, 7500, .22, .34, 10, -5)]; S = bits('gold-straw-steps', ((2, 29.70, 30.20), (2, 31.05, 31.55), (2, 33.65, 34.15), (2, 30.15, 30.60), (2, 34.10, 34.60)), 400, 7000, 6, 0, -5, .12, 8); print('   breaks', len(B))
    return below(below(L, B, (-8, -11, -9, -13), .006), S, (-10, -12, -11), .07)
def ticks():
    """single splinters: what lies between them is not in it. And the one of 02, which stays rare (js)"""
    x = band(quiet(seg('north-wood-ticks', 3, 8.0, 13.3), 12), 300, 9000); e = db(rms(x, 3)); I, q = signal.find_peaks(e, height=np.median(e)+12, distance=int(.18*SR), prominence=9); I = [i for i in I if .15*SR < i < len(x)-.2*SR]; I = sorted(sorted(I, key=lambda i: -e[i])[:6]); print('   splinters at', [round(8+i/SR, 2) for i in I]); return [(fade(flat(x[i-int(.006*SR):i+int(.11*SR)], 6, 300), .002, .07), 0) for i in I]+cut_('north-wood-ticks', ((2, 32.95, 33.20, .004, .1, 1, -1),), 200, 8000, 10)
def one(j):
    n, k = j
    if k == 'loop': x = LOOPS[n](); x = limit(x*lin(-22-lufs(x)), .8); p = int(PAD*SR); mp3(np.concatenate([x[-p:], x, x[:p]]), OUT_+n+'_loop', '4'); return [dict(file=n+'_loop.mp3', group=n, lufs=-22.0, loop=[PAD, round(PAD+len(x)/SR, 4)])], {k: sorted(v) for k, v in USED.items()}
    return takes(n, S_[n](), OUT_), {k: sorted(v) for k, v in USED.items()}
def takes(n, L, out):
    """a shot (sound, dB) or a step (sound, 'a' or 'b', dB)"""
    o = []; c = {}
    for x, *q in L: g = n+'_'+q[0] if len(q) > 1 else n; c[g] = c.get(g, 0)+1; f = f'{g}_{c[g]:02d}'; mp3(limit(at(x, -20+q[-1]), .9), out+f); o.append(dict(file=f+'.mp3', group=g, lufs=-20.0))
    return o
def run(names, ask, out, part, loops):
    """cuts what is asked for, keeps the rest of the list; a whole run writes down whose recordings they are"""
    import concurrent.futures as cf; J = [(n, 'loop' if n in loops else 'shot') for n in names if n in ask]; os.makedirs(f'{SND}/{out}', exist_ok=True); p = f'{SND}/{out}sounds.json'; old = json.load(open(p)) if os.path.exists(p) else []; of = lambda g: g if g in names else g[:-2]
    with cf.ProcessPoolExecutor(6) as ex: R = list(ex.map(one if part == 'roads' else sys.modules['__main__'].one, J))
    L = sorted([l for l in old if of(l['group']) not in ask and of(l['group']) in names]+[l for r, _ in R for l in r], key=lambda l: (names.index(of(l['group'])), l['file'])); open(p, 'w', newline='\n').write('[\n'+',\n'.join(' '+json.dumps(l) for l in L)+'\n]\n'); print(len(L), 'in the list; files that are in no list:', sorted({os.path.basename(f) for f in glob.glob(f'{SND}/{out}*.mp3')}-{l['file'] for l in L}))
    if set(ask) == set(names):
        USED.clear()
        for _, q in R:
            for k, v in q.items(): USED.setdefault(k, set()).update(v)
        used(part)
if __name__ == '__main__': names = [*LOOPS, *S_]; run(names, sys.argv[2:] or names, OUT_, 'roads', LOOPS)
