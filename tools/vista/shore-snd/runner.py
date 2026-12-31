"""The Carrion runner: as tall as his shoulder and never alone. Light, dry, quick. Its voice is a raven and a porcupine, slowed; its feet are claws, not pads. Lists of sounds: design/shore/DINOSAURS.md, 3"""
from kit import *
CROW = ['crow_04', 'crow_06', 'crow_01', 'crow_03', 'crow_02', 'crow_05']; GRUNT = N('court/vulture_grunt', 1, 9, 3, 7, 4); HISS = N('court/vulture_hiss', 2, 5, 7, 6); TAP = N('field/rope_tap', 1, 4, 7, 10, 5)
def beak(x): return throat(x, (820, .34, -3), (1650, .3, 0), (3300, .35, -7))        # a long narrow mouth
def hoarse(i, T, r, rng, rates=(1, 1), dep=9): k = CROW[i]; x = steady(bend(whole(k, r, 260, 9000, 1.5, opens(k)), rates, T), .06, .7); return even(beak(x)*rough(len(x), rng, 28, 74, dep))
def hide(i, g=0, r=1.): return add((blow(N('glassworks/step_puddle', 6, 7, 15, 8)[i % 4], .14, .8*r, 90, 3800, 20), 0, g-3), (blow(N('court/cloth_snap', 9, 12, 3, 11)[i % 4], .12, 1.15*r, 90, 6000, 24), 0, g), (blow(f'scorpion/hit{i % 4}', .12, 1.15*r, 200, 9000, 24), 0, g-4))
def tear(i, rng):
    """feet braced it pulls: wet meat gives, a sinew strains, holds, and goes"""
    T = [1.0, 1.25, .85][i]; n = int(T*SR); s = T*.66
    return cutto(add((shape(bed(N('choir/drag_water', 2, 5, 9)[i], T, .62, 160, 5000)*jolt(n, rng, 13, 11, .03), [(0, -10), (s*.6, -2), (s, 0), (s+.06, -9), (T, -26)]), 0, 0), (shape(bed(N('glassworks/drag_wet', 1, 4, 8)[i], T, .55, 200, 6000)*jolt(n, rng, 18, 12, .02), [(0, -14), (s, 0), (T, -24)]), 0, -2),
        (shape(bed(N('ossuary/root_creak', 3, 1, 6)[i], s+.05, 1.35, 300, 5000, 3.5)*jolt(int((s+.05)*SR), rng, 20, 14, .014), [(0, -20), (s*.4, -8), (s, 0), (s+.05, -20)]), 0, -5), (blow(N('court/wood_splinter', 9, 3, 7)[i], .1, 1.2, 380, 9000, 32), s, -4), (hide(i, 0, .8), s+.004, -4), *[(blow(N('glassworks/step_puddle', 2, 9, 12, 17)[j % 4], .1, rng.uniform(.6, .9), 200, 4500, 26), rng.uniform(.05, T*.85), -9-rng.uniform(0, 6)) for j in range(6)]), T, .012, .16)
def bone(i, rng):
    """a rib is knocked against another while they feed: two or three dry, dull knocks"""
    K = [2, 3, 13, 12, 6, 9]; t = 0; p = []
    for j in range([2, 3, 2][i]): p.append((add((blow(N('ossuary/bone_shift', K[(i*2+j) % 6])[0], .12, .74+.06*j, 220, 6000, 28, 4), 0, 0), (blow(N('ossuary/step_bone', 1+i*5+j)[0], .1, .8, 200, 7000, 30, 4), .001, -3)), t, -j*4)); t += rng.uniform(.09, .17)
    return cutto(add(*p), t+.12, .001, .06)
def click(i, rng):
    """far back in the throat, mouth shut: a handful of clicks that slow down. They talk to each other with it"""
    T = [.34, .44, .28][i]; x = pulses(TAP+N('ossuary/bone_shift', 11, 14), T, ramp((0, [27, 24, 30][i]), (T, [14, 11, 19][i])), rng, .03, (.62, .8), 300, 5000, 70, .16, ramp((0, -5), (T*.3, 0), (T, -7))); return cutto(add((throat(x, (760, .3, 0), (1900, .3, -5)), 0, 0), (shape(bed(GRUNT[i], T, .8, 200, 2500), [(0, -8), (T, -14)]), 0, -12)), T+.04, .001, .04)
def bark(i, rng):
    """one hoarse bark: the breath bursts out before the voice, the voice breaks, over"""
    T = [.36, .42, .31][i]; return cutto(add((shape(hoarse([0, 1, 5][i], T, [.62, .56, .66][i], rng, (.85, 1.12, .8, .62)), [(0, -14), (.022, 0), (T*.45, -2), (T*.7, -12), (T, -34)]), 0, 0), (shape(beak(bed(GRUNT[i], T, .82, 130, 5000, 4, opens(GRUNT[i]))), [(0, -6), (.03, 0), (T*.6, -7), (T, -30)]), 0, -1), (shape(bed(HISS[i], T, .85, 600, 9000), [(0, 0), (.03, -5), (T*.7, -12), (T, -30)]), 0, -3)), T, .002, .07)
def nip(i, rng):
    """the tell of the nip, .60 s: a hiss through the teeth that sharpens, and then the teeth"""
    t = .6; T = .8; a = [(0, -11), (.05, -7), (.36, -3), (.54, 0), (.6, -9), (.66, -24), (T, -40)]; b = bed(HISS[(i+1) % len(HISS)], T, [1.02, .95, 1.1, .98, 1.06][i], 700, 13000); return cutto(add((shape(throat(b, (1500, .4, -4), (3600, .5, 0))*rough(int(T*SR), rng, 22, 55, 6), a), 0, 0), (shape(pulses(TAP, .56, ramp((0, 16), (.56, 34)), rng, .025, (.8, 1.1), 700, 7000, 80, .3), [(0, -8), (.56, 0)]), 0, -11), (blow(f'scorpion/jaws{i % 4}', .1, 1.45-.12*(i//4), 500, 13000, 36), t, -1), (blow(N('ossuary/bone_shift', 8, 1, 10, 5, 12)[i], .07, 1.1, 700, 12000, 48), t, -4)), T, .006, .08)
def step(i, rng):
    """a narrow foot comes down at a run: three claws bite into sand and throw a little of it behind"""
    t = [0, .009, .019]; return cutto(add((blow(N('court/step_drift', 6, 7, 18, 3, 14, 10)[i], .16, 1.45, 130, 7000, 20), 0, 0), *[(blow(N('court/pebble_fall', 1+(i*3+j) % 12)[0], .03, rng.uniform(1.1, 1.5), 1300, 12000, 85), t[j]+rng.uniform(0, .006), -9-j*2) for j in range(3)], (shape(bed(N('court/sand_gust', 1+i)[0], .15, 1.1, 900, 11000, at=.8), [(0, -14), (.03, 0), (.15, -26)]), .012, -9)), .19, .001, .07)
def scrape(i, rng):
    """the tell of the leap, .75 s: down on its haunches, the hind claws tear sand backwards, twice, the second time harder"""
    T = .82; p = []
    for j, t in enumerate([(.03, .37), (.06, .42)][i]):
        L = .3; p += [(shape(bed(f'scorpion/rake_sand{(i+j) % 3}', L, 1.25, 300, 10000, at=.06), [(0, -10), (.05, 0), (.13, -5), (L, -28)]), t, j*3-3), (shape(bed(N('field/slide_earth', 1+i*2+j)[0], L, 1.3, 260, 9000), [(0, -9), (.06, 0), (L, -26)]), t, j*3-5), (shape(bed(N('court/sand_gust', 4+i+j)[0], .4, 1., 900, 12000, at=1.), [(0, -20), (.1, 0), (.4, -22)]), t+.05, j*3-9)]
        p += [(blow(N('court/pebble_fall', 1+(i*5+j*3+q) % 12)[0], .035, rng.uniform(.9, 1.3), 1000, 12000, 70), t+.02+rng.uniform(0, .14), -9-rng.uniform(0, 6)) for q in range(6)]
    return cutto(add(*p), T, .004, .12)
def yelp(i, rng):
    """the blade is in it before it can cry: a slap in the hide, a high cracked yelp, and it stops as if cut off"""
    T = [.25, .21, .29, .23][i]; a = .018; return cutto(add((hide(i), 0, 0), (shape(hoarse([4, 2, 3, 0][i], T, [.98, .88, 1.05, .93][i], rng, [(.8, 1.3, 1.15), (.9, 1.35, .85), (.75, 1.2, 1.3, .8), (1., 1.4, 1.)][i], 7), [(0, -16), (.025, 0), (T-.03, -2), (T, -30)]), a, 1), (shape(bed(HISS[i], T, 1.15, 900, 10000), [(0, -4), (.05, -6), (T-.03, -8), (T, -26)]), a, [-3, -6, -6, -6][i])), T+a, .0008, .02)
def body(i, rng):
    """thrown, it comes down limp: a dull drop in sand, the tail whips after, and it slides"""
    T = .85; return cutto(add((blow(N('court/fall_drift', 1, 4, 7)[i], .4, 1.18, 50, 5000, 9), 0, 0), (blow(N('court/vulture_land', 6, 3, 1)[i], .3, 1.1, 60, 4000, 12), 0, -5), (hide(i+1, 0, .85), .002, -7), (blow(N('court/cloth_snap', 8, 4, 9)[i], .16, .95, 150, 5000, 20), [.12, .15, .1][i], -9), (shape(bed(N('court/slide_drift', 2, 4, 6)[i], .7, 1.1, 180, 8000), [(0, -8), (.08, 0), (.3, -8), (.7, -30)]), .06, -6), (blow(N('ossuary/bone_shift', 6, 13, 2)[i], .1, .8, 200, 5000, 30), .004, -11)), T, .001, .3)
# recipe, how many, loudness. A dozen of them run at once, so a foot is far below everybody else's
LIST = [('runner-tear', tear, 3, -23), ('runner-bone', bone, 3, -24), ('runner-click', click, 3, -23), ('runner-bark', bark, 3, -14), ('runner-nip', nip, 5, -16.5), ('runner-step', step, 6, -27), ('runner-scrape', scrape, 2, -16), ('runner-yelp', yelp, 4, -14.5), ('runner-body', body, 3, -16)]
