"""The sounds the audit of the whole game found missing (design/SOUND-AUDIT.md), cut from the repository's own CC0 recordings with the knives of ../../shore-snd/kit.py: python tools/vista/sound/more/more.py [name ...]
   Writes game/vista/snd/fight/more/*.wav and used.json (which recordings each one is made of). Played by game/vista/js/more-snd.js. The same recipe gives the same file every time. Nothing here rings and nothing holds a note."""
import os, sys; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE+'/../../shore-snd'); import kit; from kit import *
HERE = os.path.dirname(os.path.abspath(__file__)) # kit has one of its own; without this the list went over the shore's used.json
import json, re, concurrent.futures as cf
kit.OUT = kit.SND+'/fight/more'
P = lambda k, i, n: N(k, 1+i % n)[0]
def ticks(ks, T, a, b, rng, L=.03, r=(.7, 1.2), lo=900, hi=14000, k_=60): return pulses(ks, T, ramp((0, a), (T, b)), rng, L, r, lo, hi, k_, .6)
def bright(x, dB, f=1200): """so many dB more above f, sloping"""; return even(eq(x, lambda q: lin(dB/(1+(f/np.maximum(q, 1))**2))))
# ---- the world ----
def steam(i, rng):
    """fire meets water: a slap of steam, then it hisses out"""
    T = 1.15; return cutto(add((shape(bed(P('glassworks/steam_puff', i, 6), T, 1.05, 500, 13000), [(0, -10), (.03, 0), (.3, -5), (T, -32)]), 0, 0), (shape(bed(P('glassworks/drop_sizzle', i*3, 14), T*.6, .8, 900, 14000), [(0, 0), (T*.6, -20)]), 0, -3), (blow(P('choir/candle_drown', i, 8), .3, .6, 200, 6000, 9), 0, -5), (blow(P('choir/step_water', i*4, 20), .3, .7, 120, 2500, 10), 0, -8)), T, .002, .5)
def burn(i, rng):
    """fire on a living thing: one lick of it, spitting"""
    T = .5; return cutto(add((shape(bed(P('glassworks/drop_sizzle', i*2+1, 14), T, .75, 600, 9000), [(0, -9), (.05, 0), (T, -22)]), 0, 0), (blow(P('fire_pop', i*3, 12), .1, .7, 300, 9000, 30), .02+.03*(i % 3), -4), (blow(P('field/stubble_spit', i*3, 16), .1, .8, 400, 9000, 30), .16+.04*(i % 2), -6), (shape(bed(P('field/stubble_flare', i, 8), T, 1.1, 120, 1500, at=.3), [(0, -14), (.1, 0), (T, -20)]), 0, -6)), T, .004, .2)
SHARD = N('glassworks/step_shards', *range(1, 23)); GRIT = N('choir/stone_grit', *range(1, 9)); SNOW = N('step_snow', *range(1, 11))
def frostway(i, rng):
    """the path of ice lets go: it creaks under its own weight, cracks run along it, it is crumbs"""
    T = 1.5; return cutto(add((shape(ticks(SHARD, T, 9, 42, rng, .04, (.55, 1.)), [(0, -16), (.8, -3), (1.1, 0), (T, -18)]), 0, 0), (blow(P('choir/snow_clump', i, 6), .5, .8, 200, 5000, 8), .92, -5), (shape(bed(P('choir/stone_grit', i, 8), .9, .8, 700, 9000), [(0, -20), (.5, -4), (.9, -22)]), .45, -7), (shape(bed(P('ossuary/root_creak', i, 7), .7, 1.25, 500, 6000), [(0, -10), (.5, 0), (.7, -20)]), .1, -12)), T, .02, .4)
def plunge(i, rng):
    """over the edge: the air comes up at him, faster and faster, and his cloak beats in it"""
    T = 1.; g = bend(rubs(P('wind_gust', i*2, 7), 1.5, 5.4, 1., 160, 9000, 4), [.8, 2.3], T); o = [(shape(g, [(0, -24), (.25, -10), (.8, 0), (T, -30)]), 0, 0)]; t = .1; j = 0
    while t < .85: o.append((blow(P('court/cloth_snap', i*5+j*3, 14), .12, .75+.25*t, 120, 7000, 22), t, -11+7*t)); t += .15-.07*t+rng.uniform(-.01, .02); j += 1
    return cutto(add(*o), T, .02, .12)
def depth(i, rng):
    """far below: something arrives, and stones after it"""
    return cutto(lp(add((blow(P('field/fall_earth', i*2+1, 7), .6, .5, 35, 600, 7), 0, 0), (blow(P('court/rock_far', i, 6), .9, .8, 40, 900, 4), .02, -3), (shape(ticks(N('court/pebble_fall', *range(1, 13)), 1.2, 16, 3, rng, .05, (.5, .8), 250, 2600, 40), [(0, 0), (1.2, -18)]), .2, -12)), 2400), 1.7, .003, .7)
# ---- the roll: cloth over whatever ground it is, and sand where there is sand ----
def cloak(i, rng):
    T = .62; return cutto(add((shape(bed(P('court/cloth_flap', i*2, 10), T, 1.25, 180, 7000), [(0, -12), (.08, 0), (.4, -5), (T, -24)]), 0, 0), (blow(P('court/cloth_snap', i*3+2, 14), .12, .7, 150, 6000, 20), .05, -5), (blow(P('court/cloth_snap', i*3+7, 14), .14, .6, 120, 5000, 18), .4, -7), (blow(P('court/pole_creak', i, 10), .1, 1.4, 500, 5000, 30), .22, -13)), T, .008, .2)
def rollsand(i, rng):
    T = .8; return cutto(add((bed(P('court/roll_drift', i, 7), T, 1.05, 60, 9000), 0, 0), (shape(bed(P('court/slide_drift', i, 6), T, 1.1, 300, 11000), [(0, -14), (.25, 0), (T, -24)]), .05, -6), (blow(P('court/fall_drift', i+2, 7), .25, 1.1, 50, 2500, 14), .08, -5)), T, .006, .25)
# ---- the interface: leather, a buckle, wood. Small, dry, near ----
def tap(i, r=1.): return add((blow(P('court/wood_tick', i*3, 16), .06, r, 180, 6000, 55), 0, 0), (blow(P('field/rope_tap', i*2, 12), .06, r, 120, 4000, 50), .002, -3))
def flap(i, T, r): return bed(P('court/cloth_flap', i, 10), T, r, 200, 6500)
def ui_open(i, rng): return cutto(add((tap(i, .85), 0, -3), (shape(flap(i+1, .34, .8), [(0, -16), (.16, 0), (.34, -20)]), .03, 0), (shape(bed(P('field/post_creak', i+2, 8), .2, 1.1, 300, 4500), [(0, -8), (.1, 0), (.2, -20)]), .06, -9)), .4, .002, .15)
def ui_close(i, rng): return cutto(add((shape(flap(i+4, .2, .95), [(0, -8), (.08, 0), (.2, -18)]), 0, 0), (tap(i+3, .7), .15, 1), (blow(P('ossuary/step_dust', i*3, 18), .1, .8, 90, 1500, 28), .15, -2)), .3, .002, .1)
def ui_lift(i, rng): return cutto(add((shape(flap(i+2, .12, 1.3), [(0, -8), (.03, 0), (.12, -22)]), 0, 0), (tap(i+5, 1.15), .012, -5)), .14, .002, .06)
def ui_put(i, rng): return cutto(add((blow(P('ossuary/step_dust', i*4+1, 18), .14, .95, 90, 3000, 26), 0, 0), (tap(i+8, .8), .004, -2), (blow(P('court/cloth_snap', i*2, 14), .08, .8, 200, 4000, 34), .01, -9)), .18, .001, .08)
def ui_no(i, rng): return cutto(add((blow(P('field/shutter_bang', i, 8), .12, 1.15, 90, 1300, 40, 4), 0, 0), (blow(P('ossuary/step_dust', i+2, 18), .1, .7, 80, 1200, 34), .001, -2), (blow(P('court/wood_tick', i*2+1, 16), .05, .6, 150, 2500, 60), .075, -5)), .17, .001, .06)
def ui_look(i, rng): return cutto(add((blow(P('ossuary/moth_jar', i*2, 10), .04, 1.1, 600, 6000, 80), 0, -4), (blow(P('court/cloth_snap', i*3+1, 14), .05, 1.2, 500, 6500, 70), 0, 0)), .055, .002, .03)
def card_turn(i, rng): return cutto(add((shape(bed(P('ribbon_flutter', i*2, 7), .4, 1.15, 250, 8000), [(0, -18), (.2, 0), (.3, -5), (.4, -24)]), 0, 0), (blow(P('court/cloth_snap', i*4+3, 14), .14, .75, 150, 6000, 24), .2, 1), (tap(i+2, .7), .215, -3)), .45, .006, .14)
def card_land(i, rng): return cutto(add((blow(P('field/shutter_bang', i+3, 8), .28, .7, 60, 1600, 18, 4), 0, 0), (blow(P('chain_clink', i*3, 9), .1, .55, 400, 4500, 48, 6), .012, -9), (blow(P('court/fall_drift', i, 7), .3, .7, 50, 1500, 12), 0, -1), (shape(bed(P('choir/stone_grit', i+3, 8), .3, 1., 900, 9000), [(0, -6), (.3, -26)]), .02, -14)), .42, .001, .18)
# ---- the skill tree: iron that is dead, in place of the Bellwraith's own bronze ----
def tree_iron(i, rng): return cutto(add((blow(P('chain_clink', i*2, 9), .16, .62, 250, 5000, 30, 7), 0, 0), (blow(P('lantern_creak', i, 6), .12, .8, 250, 4500, 34, 5), .004, -3), (blow(P('field/shutter_bang', i, 8), .2, .8, 70, 900, 24, 4), 0, -1)), .3, .001, .14)
def tree_deep(i, rng): return cutto(add((blow(P('field/shutter_bang', i*2+1, 8), .8, .4, 40, 1100, 7, 5), 0, 0), (blow(P('glassworks/kiln_settle', i, 7), .8, .6, 40, 1400, 6, 5), .01, -2), (blow(P('chain_clink', i*2+1, 9), .2, .42, 200, 3000, 20, 7), .004, -9), (shape(bed(P('glassworks/kiln_settle', i+3, 7), .9, .8, 200, 5000), [(0, -8), (.9, -30)]), .06, -12)), 1.1, .001, .5)
# ---- more of what is heard too often: brothers of what is there already, by the numbers of tools/vista/sound/audit ----
def wound(i, rng): return cutto(bright(add((blow(f'scorpion/hit{i}', .26, .85, 60, 9000, 13), 0, 0), (blow(P('field/fall_earth', i+3, 7), .26, .8, 45, 700, 13), 0, -1), (blow(P('court/cloth_snap', i*5+2, 14), .18, .85, 300, 12000, 20), .003, -2), (blow(f'scorpion/hit_tail{i}', .14, .8, 700, 12000, 26), 0, -5)), 9), .32, .001, .12)
def crit(i, rng): return cutto(add((blow(P('ossuary/step_bone_snap', i*4+1, 12), .18, .95, 300, 14000, 24), 0, 0), (blow(P('glassworks/step_shards', i*5, 22), .12, .9, 1800, 15000, 30), 0, -1), (blow(P('court/step_slab', i*4+2, 20), .18, .8, 50, 900, 20), 0, 0), (blow(P('court/cloth_snap', i*3, 14), .1, 1.2, 900, 14000, 34), .002, -3)), .2, .0005, .08)
def roll(i, rng): T = .74; return cutto(add((shape(bed(P('court/cloth_flap', i*3+2, 10), T, 1.4, 250, 8000), [(0, -12), (.1, 0), (T, -20)]), 0, 0), (shape(bed(P('court/slide_court', i*2, 6), T, 1.15, 500, 12000), [(0, -14), (.3, 0), (T, -22)]), 0, -1), (blow(P('ossuary/roll_tile', i, 7), .3, 1., 80, 2500, 12), .06, -5)), T, .01, .22)
def dig(i, rng): T = 1.05; return cutto(add((shape(bed(P('choir/snow_clump', i, 6), T, .85, 500, 12000), [(0, -10), (.2, 0), (T, -24)]), 0, 0), (shape(bed(P('field/drag_straw', i*2, 9), T, .75, 900, 12000), [(0, -12), (.18, 0), (.5, -5), (T, -26)]), 0, -2), (shape(bed(P('choir/stone_grit', i+2, 8), T, .9, 600, 12000), [(0, -16), (.25, 0), (T, -22)]), 0, -4)), T, .02, .35)
WOOD = {'dagger': (.14, 1.25, 400, 12000, 34, -9), 'sword': (.24, .95, 180, 9000, 20, -4), 'torch': (.24, .85, 140, 8000, 18, -5), 'thorn': (.42, .6, 110, 9000, 11, -2)}
def onwood(w):
    L, r, lo, hi, k_, deep = WOOD[w]
    def f(i, rng):
        o = [(blow(P('court/wood_splinter', i*3+len(w), 10), L, r, lo, hi, k_), 0, 0), (blow(P('ossuary/bone_shift', i*4+len(w), 14), L, r, lo, hi, k_), .001, -3), (blow(P('field/shutter_bang', i+len(w), 8), L, r, 60, 700, k_, 4), 0, deep)]
        if w == 'torch': o.append((shape(bed(P('field/stubble_spit', i*3, 16), .4, .9, 1200, 12000), [(0, 0), (.4, -20)]), .02, -8))
        if w in ('sword', 'thorn'): o.append((blow(P('court/stall_break', i, 5), L, r*1.2, 500, 11000, k_), .004, -4))
        return cutto(bright(add(*o), {'dagger': 8, 'sword': 4, 'torch': 4, 'thorn': 10}[w]), {'dagger': .17, 'sword': .31, 'torch': .45, 'thorn': .53}[w], .001, .1)
    return f
def onglass(w):
    L, r, lo, hi, k_, deep = {'dagger': (.16, 1.1, 1100, 9000, 28, -30), 'sword': (.26, .85, 500, 9000, 16, -12), 'torch': (.3, .75, 250, 8000, 14, -1), 'thorn': (.46, .6, 200, 8000, 9, -3)}[w]
    def f(i, rng): return cutto(add((blow(P('ossuary/step_glass_crack', i*5+len(w), 12), L, r, lo, hi, k_, 6), 0, 0), (blow(P('ossuary/glass_scatter', i*2+len(w), 9), L, r*.85, lo, hi, k_, 6), .006, -3), (blow(P('ossuary/bone_shift', i*3+len(w), 14), L, r, lo*.7, 5000, k_), 0, -2), (blow(P('court/step_slab', i*3+len(w), 20), L, r, 60, 700, k_), 0, deep)), {'dagger': .19, 'sword': .31, 'torch': .42, 'thorn': .52}[w], .001, .1)
    return f
def crowhit(i, rng): return cutto(add((blow(P('field/post_creak', i*2, 8), .3, .9, 200, 9000, 16), 0, -4), (blow(P('court/wood_splinter', i*3+1, 10), .3, .95, 200, 11000, 20), 0, 0), (blow(P('field/drag_straw', i*2+1, 9), .35, .9, 700, 13000, 12), .003, 0), (blow(P('field/fall_earth', i, 7), .2, .9, 60, 700, 20), 0, -3)), .42, .001, .15)
def handhit(i, rng): return cutto(add((blow(P('ossuary/step_glass_crack', i*4+1, 12), .3, .9, 700, 12000, 18, 6), 0, 0), (blow(P('ossuary/glass_belljar', i*2, 8), .3, .8, 300, 7000, 26, 7), .002, -5), (blow(P('ossuary/bone_shift', i*5, 14), .2, .9, 200, 6000, 24), 0, -2)), .34, .001, .12)
def handshut(i, rng): return cutto(add((blow(P('ossuary/bone_shift', i*3+2, 14), .3, .75, 200, 8000, 18), 0, 0), (blow(P('ossuary/bone_scatter', i*2, 12), .35, .85, 300, 9000, 14), .02, -2), (blow(P('ossuary/step_glass', i*5, 24), .2, .8, 150, 5000, 24, 6), .004, -3)), .42, .001, .16)
# name, recipe, how many, loudest twentieth of a second as measure.py has it (k50, dB)
LIST = [('steam', steam, 4, -19.7), ('burn', burn, 4, -25.7), ('frostway', frostway, 4, -22.7), ('plunge', plunge, 2, -18.7), ('depth', depth, 2, -23.7), ('cloak', cloak, 5, -27.7), ('rollsand', rollsand, 5, -24.7),
        ('ui_open', ui_open, 3, -26.7), ('ui_close', ui_close, 3, -26.7), ('ui_lift', ui_lift, 5, -28.7), ('ui_put', ui_put, 5, -26.7), ('ui_no', ui_no, 4, -26.7), ('ui_look', ui_look, 6, -37.7), ('card_turn', card_turn, 3, -23.7), ('card_land', card_land, 3, -20.7), ('tree_iron', tree_iron, 5, -29.7), ('tree_deep', tree_deep, 3, -17.7),
        ('wound', wound, 3, -16.6), ('crit', crit, 3, -17.7), ('roll', roll, 3, -25.0), ('dig', dig, 4, -20.9), ('crowhit', crowhit, 3, -19.5), ('handhit', handhit, 3, -21.1), ('handshut', handshut, 3, -20.9), *[(w+'wood', onwood(w), 3, g) for w, g in (('dagger', -21.2), ('sword', -17.7), ('torch', -19.2), ('thorn', -15.2))], *[(w+'glass', onglass(w), 3, g) for w, g in (('dagger', -22.7), ('sword', -20.2), ('torch', -21.2), ('thorn', -17.7))]]
# these two are no brothers: they took the place of the old ones, which rang and popped (snd/fight/old)
INTO = {'crit': '../', 'handshut': '../hand/'}
def work(j): n, f, k, want = LIST[j]; return [(os.path.basename(a), n, s, u) for a, _, s, u in kit.make(f, INTO.get(n, '')+n, k, want+.7, 23000+sum(map(ord, n))*7)]
if __name__ == '__main__':
    ask = sys.argv[1:]; todo = [j for j, l in enumerate(LIST) if not ask or any(l[0].startswith(a) for a in ask)]
    with cf.ProcessPoolExecutor(os.cpu_count()) as ex: made = [q for r in ex.map(work, todo) for q in r]
    p = HERE+'/used.json'; old = json.load(open(p)) if os.path.exists(p) else {}; old.update({f: u for f, _, _, u in made}); names = [f'{l[0]}{i}.wav' for l in LIST for i in range(l[2])]
    open(p, 'w', newline='\n').write('{\n'+',\n'.join(f' {json.dumps(f)}: {json.dumps(old[f])}' for f in names if f in old)+'\n}\n'); print(len(made), 'files made')
    by = {}
    for f, u in json.load(open(p)).items():
        for k in u: by.setdefault(k.rsplit('_', 1)[0] if '_' in k.split('/')[-1] else k.rstrip('0123456789'), [set(), set()]); q = by[k.rsplit('_', 1)[0] if '_' in k.split('/')[-1] else k.rstrip('0123456789')]; q[0].add(k); q[1].add(re.sub(r'\d+\.wav$', '', f))
    open(kit.OUT+'/CREDITS.md', 'w', encoding='utf8', newline='\n').write('# Sound credits: what the game did without a sound\n\nCut, slowed and layered for Project Blessed from the finished recordings of this project named below (recipes: `tools/vista/sound/more/more.py`; the exact files of each sound: `used.json` there). No synthesis, nothing fetched. Every one of those was itself cut from recordings marked Creative Commons Zero (CC0); who made them stands in the CREDITS.md beside them.\n\n| from `game/vista/snd/` | used in |\n|---|---|\n'+''.join(f'| {k} ({len(a)}) | {", ".join(sorted(b))} |\n' for k, (a, b) in sorted(by.items())))
