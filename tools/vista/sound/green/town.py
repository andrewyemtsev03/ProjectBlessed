"""THE TOWN: python town.py <folder of the downloads> [group ..]   ->  game/vista/snd/place/town/*.mp3, sounds.json (js/town-snd.js)
   The listener's sixth round (2027-01-02, design/SOUND-REVIEW.md): only the seconds she gave, each folder and number as she heard it. RESERVE is a second choice and stands behind the others, or under them.
   Nothing here is stereo: every one of these stands somewhere, and the page says where. A loop ends where it begins (ground.py: mono)."""
from ground import *
from roads import cut_, feet, takes
T_ = 'town-'; OUT = 'place/town/'
# ---- what runs on: [pieces], seconds, seconds each goes over the next, what is done to it
LOOPS = {
 # the inner ring, and the outer, quieter one: another stream. Its own splashes are let down, or one could count them
 # second time: 01 was a quick mechanical rattle. The inner one is now the same quiet stream as the outer, other seconds of it, smoother and a little lower, over the thin falls' even water
 'gutter_in': lambda: mono([(T_+'gutter', 2, .2, 1.9), (T_+'gutter', 2, 1.4, 3.1), (T_+'gutter', 2, 2.8, 4.5), (T_+'thin-falls', 1, 28.2, 29.9)], 17, .6, lambda x: speed(tame(shelf(band(even(x, .3, .6), 240, 9000), 4200, -4), 2), .88), 3),
 # (03, her second choice, is another place altogether: as a piece of the same loop one hears it come and go)
 'gutter_out': lambda: mono([(T_+'gutter', 2, 4.5, 6.6), (T_+'gutter', 2, 6, 8.1), (T_+'gutter', 2, 7.5, 9.6)], 15, .7, lambda x: tame(shelf(band(x, 220, 9000), 4200, -3), 4), 5),
 # five thin falls: two recordings (02, her second choice, stands hollow in its tub and is left out), and no two falls begin at the same place in one (js/town-snd.js)
 'fall_a': lambda: mono([(T_+'thin-falls', 1, 28, 31.6), (T_+'thin-falls', 1, 30.8, 34.3), (T_+'thin-falls', 1, 33.5, 37)], 17, 1.1, lambda x: band(even(x, .5, .5), 130, 11000), 7),
 'fall_b': lambda: mono([(T_+'thin-falls', 3, .2, 1.6), (T_+'thin-falls', 3, .9, 2.3), (T_+'thin-falls', 3, 1.5, 2.95)], 13, .5, lambda x: band(even(x, .5, .5), 130, 10000), 9),
 'vat': lambda: mono([(T_+'vats', 1, 27, 29.1), (T_+'vats', 1, 28.5, 30.5), (T_+'vats', 1, 29.9, 31.8)], 14, .5, lambda x: band(x, 60, 1300)+tame(band(x, 1300, 6000), 1)*.5, 11),
 'pot': lambda: mono([(T_+'vats', 5, 15, 17.2), (T_+'vats', 5, 16.7, 19), (T_+'vats', 5, 18.5, 20.73)], 15, .5, lambda x: band(x, 90, 8000), 13),
 'ember_low': lambda: mono([(T_+'embers', 4, 3.72, 5.4), (T_+'embers', 4, 5, 6.72)], 9, .45, lambda x: band(x, 450, 10000), 15),
 # the Crane House: the falls far below, up through the shaft: a dull rush without one splash of its own
 'crane_falls': lambda: mono([('crane-falls', 2, 5.79, 9.79), ('crane-falls', 3, 11.55, 15.55)], 21, 1.6, lambda x: shelf(tame(band(even(x, .5, .6), 60, 1900), 3), 700, -4), 27),
}
def cuts(s, P, lo, hi, much=0, line=0, top=0):
    """P: (file, from, to, comes in, goes out, how fast); much: the room behind it let down so many dB; line: what would hold a note let down to so many dB over its neighbours; top: treble from 4.2 kHz on"""
    o = []
    for i, a, b, f, e, *r in P:
        r = r[0] if r else 1; p = min(a, .35); x = seg(T_+s, i, a-p, b); x = quiet(x, much) if much else x; x = flat(x, line, 260) if line else x; x = band(x, lo, hi); x = shelf(x, 4200, top) if top else x; o.append(fade(speed(x, r)[int(p*SR/r):], f, e))
    return o
# ---- the lift. Something below takes up the load: one deep jerk, a rattle that is dead after some three seconds, and then nothing
def chains():
    J = lambda r: cuts('lift-chain', ((2, 7.28, 7.77, .003, .16, r),), 32, 7000)[0]; R = lambda i, a, b, f, r=1: cuts('lift-chain', ((i, a, b, f, .5, r),), 60, 7500)[0]; dies = lambda x, n, g=-26: shape(x, [(0, 0), (.25, -1), (n*.6, -9), (n, g)])
    return [add((J(1), 0, 0), (dies(R(4, 1.72, 4.98, .02), 3.26), .16, -5)),
            add((J(.92), 0, 0), (dies(R(2, 10.35, 12.97, .02), 2.62), .18, -6), (R(4, 4.35, 4.98, .01), 2.5, -21)),
            add((J(1), 0, 0), (fade(cuts('lift-chain', ((7, .13, .87, .01, .3, .8),), 50, 5000)[0], .01, .3), .10, -9), (dies(R(4, 1.72, 4.98, .02, .92), 3.5, -28), .14, -6))]
S_ = {
 'cloth': lambda: cuts('wet-cloth', ((1, 18.36, 19.34, .02, .20), (2, 17.46, 18.19, .02, .18), (4, .76, 2.45, .03, .35)), 55, 8000, 8, 0, -2),
 'cloth_big': lambda: cuts('wet-cloth', ((3, .16, 1.18, .02, .25),), 50, 8000, 6, 0, -2),
 'creak': lambda: cuts('rope-creak', ((1, 9.42, 10.22, .03, .2), (1, 11.22, 12.87, .04, .35), (4, 12.36, 12.98, .03, .18)), 110, 6500, 8),
 'scale': lambda: cuts('scale-creak', ((1, 15.70, 16.22, .012, .12),), 120, 7000, 8),
 'chaff': lambda: cuts('chaff', ((2, 9.90, 11.83, .25, .6), (1, 11.10, 11.83, .10, .25)), 250, 10000, 8),
 'door': lambda: cuts('door-creak', ((1, 7.65, 8.40, .03, .12), (1, 13.65, 14.01, .02, .05), (4, 4.90, 6.20, .06, .3)), 90, 7000, 8),
 'shutter': lambda: cuts('shutters', ((3, 45.79, 46.45, .01, .2), (1, 11.74, 12.10, .01, .12)), 60, 8000, 6),
 'shutter_big': lambda: cuts('shutters', ((2, 1.38, 2.40, .03, .35),), 50, 8000, 4),
 'ember': lambda: cuts('embers', ((1, 59.79, 59.99, .002, .05), (2, .70, 1.05, .002, .08), (3, 8.59, 8.96, .003, .08)), 250, 12000, 8),
 'gull': lambda: cuts('gulls', ((1, 5.00, 9.00, .10, .6),), 420, 9000, 12, 0, -4),
 'gull_odd': lambda: cuts('gulls', ((3, 5.99, 6.98, .05, .25),), 420, 9000, 12, 0, -4),      # never regularly
 'wings': lambda: cuts('wings', ((1, 0, 1.30, .004, .35), (2, 17.12, 20.12, .02, 1.1)), 90, 8000, 8),
 'net': lambda: cuts('nets', ((2, 3.92, 4.88, .04, .25), (3, 26.85, 27.89, .04, .25), (1, 41.30, 42.47, .04, .3)), 160, 6500, 8, 0, -3),
 'bucket': lambda: cuts('well-bucket', ((2, 13.64, 15.25, .02, .3), (1, 1.94, 2.51, .01, .14), (4, 2.205, 2.42, .003, .09)), 70, 7000, 8),
 'pitch': lambda: cuts('pitch', ((3, .54, 1.51, .03, .15), (3, 9.00, 10.12, .05, .2), (3, 17.10, 18.42, .05, .11)), 40, 3200, 0, 0, -6),
 'drip': lambda: cuts('creel-drip', ((1, 3.40, 7.60, .03, .5), (2, 1.40, 2.84, .01, .3), (4, 3.01, 3.88, .01, .2)), 250, 9500, 6),
 'chains': chains,
 # ---- THE SMITHY (her seventh round): each breath of the bellows short, and only now and then (js); 01 holds a thin line at 4.5 s and buzzes from 10 s on, neither is in it
 'bellows_in': lambda: cut_('smithy-bellows', ((1, 2.01, 3.19, .08, .25), (1, 6.65, 7.94, .08, .3)), 80, 6000, 8, 6, -3),
 'bellows_out': lambda: cut_('smithy-bellows', ((2, 3.19, 4.11, .05, .3), (4, 2.33, 3.10, .05, .25, 1, -2)), 80, 6000, 8, 6, -3),
 'coals': lambda: cut_('smithy-coals', ((1, .53, 1.59, .2, .45), (2, 2.53, 3.50, .2, .4)), 70, 6500, 0, 0, -3)+[(soft(soft(x, 7), 7), g) for x, g in cut_('smithy-coals', ((4, 31.36, 33.05, .3, .5), (4, 33.2, 35.36, .5, .9)), 70, 6500, 0, 0, -3)],      # 04 snaps now and then: no harder than the rest of it
 'beam': lambda: cut_('smithy-beam', ((3, 15.62, 16.22, .02, .15), (1, 2.08, 2.31, .01, .08), (4, 6.85, 7.20, .01, .1, 1, -2)), 70, 5500, 8, 6),
 'quench': lambda: cut_('smithy-quench', ((1, .05, 3.90, .05, 1.2), (1, 4.35, 5.85, .15, .6), (4, 1.55, 3.50, .15, .7, 1, -2), (5, 30.34, 34.34, .6, 1.3, 1, -2)), 200, 9000, 6, 0, -4),
 'links': lambda: cut_('smithy-links', ((2, 5.71, 6.19, .004, .2), (2, 7.34, 7.74, .004, .16), (2, 8.93, 9.44, .004, .2), (1, 7.15, 7.50, .004, .15, 1, -2)), 45, 5000, 8, 5, -3),
 # ---- THE CRANE HOUSE
 'wheel': lambda: cut_('crane-wheel', ((3, 12.52, 13.36, .05, .25), (3, 13.94, 15.21, .05, .35), (4, .15, 1.40, .05, .35, 1, -2)), 45, 4200, 8, 5, -3),
 'strain': lambda: strains(),
 # (no drips: in her seconds of crane-drips 01 there is a bird call and hardly a drop. To be added when one is found that falls)
 # boards over a drop: other contacts than the North road's logs, each with the small movement of the sole that belongs to it
 'planks': lambda: feet('crane-planks', ((1, 2.70, 7.20), (1, 9, 15.20), (1, 19.80, 26.80), (2, 6.02, 9.51), (3, 7.70, 9.95)), 55, 8500, .46, .34, 8, -2, out=((1, 6.84), (2, 9.38)))}
def strains():
    """ninth round: the rope ticked like a ratchet and ran up into a buzz. Single catches, lower, and a rope's own pause between them: nothing here comes twice at the same distance"""
    A = lambda r: cut_('crane-rope', ((1, 4.295, 4.44, .004, .09, r),), 110, 5000, 10, 6)[0][0]; B = lambda r: cut_('crane-rope', ((2, 12.872, 12.912, .003, .02, r),), 110, 5000, 10, 6)[0][0]; C = lambda r: cut_('crane-rope', ((2, 12.69, 12.735, .003, .025, r),), 110, 5000, 10, 6)[0][0]
    return [(x, 0) for x in (A(.8), add((B(.7), 0, -4), (A(.72), .31, 0)), add((A(.86), 0, 0), (C(.66), .47, -7)), add((C(.72), 0, -2), (B(.6), .23, -6)))]
LESS = {('wings', 1): -2}      # dB, by her word
def one(j):
    n, k = j
    if k == 'loop': x = LOOPS[n](); x = limit(x*lin(-22-lufs(x)), .8); p = int(PAD*SR); mp3(np.concatenate([x[-p:], x, x[:p]]), OUT+n+'_loop', '4'); return [dict(file=n+'_loop.mp3', group=n, lufs=-22.0, loop=[PAD, round(PAD+len(x)/SR, 4)])], {k: sorted(v) for k, v in USED.items()}
    o = []; L = S_[n]()      # nothing is deleted: what an earlier cut had more of is named at the end
    if isinstance(L[0], tuple): return takes(n, L, OUT), {k: sorted(v) for k, v in USED.items()}
    for i, x in enumerate(L): f = f'{n}_{i+1:02d}'; mp3(limit(at(x, -20+LESS.get((n, i), 0)), .9), OUT+f); o.append(dict(file=f+'.mp3', group=n, lufs=-20.0))
    return o, {k: sorted(v) for k, v in USED.items()}
if __name__ == '__main__':
    import concurrent.futures as cf; names = [*LOOPS, *S_]; ask = sys.argv[2:] or names; J = [(n, 'loop' if n in LOOPS else 'shot') for n in names if n in ask]; os.makedirs(f'{SND}/{OUT}', exist_ok=True); p = f'{SND}/{OUT}sounds.json'; old = json.load(open(p)) if os.path.exists(p) else []; of = lambda g: g if g in names else g[:-2]      # planks_a, planks_b: his two feet
    with cf.ProcessPoolExecutor(6) as ex: R = list(ex.map(one, J))
    L = sorted([l for l in old if of(l['group']) not in ask and of(l['group']) in names]+[l for r, _ in R for l in r], key=lambda l: (names.index(of(l['group'])), l['file'])); open(p, 'w', newline='\n').write('[\n'+',\n'.join(' '+json.dumps(l) for l in L)+'\n]\n'); print(len(L), 'in the list; files that are in no list:', sorted({os.path.basename(f) for f in glob.glob(f'{SND}/{OUT}*.mp3')}-{l['file'] for l in L}))
    if set(ask) == set(names):
        USED.clear()
        for _, q in R:
            for k, v in q.items(): USED.setdefault(k, set()).update(v)
        used('town')
