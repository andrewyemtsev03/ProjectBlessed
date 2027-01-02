"""THE FOREMAN: python foreman.py <folder of the downloads>   ->  game/vista/snd/fight/shore/fm-<what>N.wav (js/foreman-own-snd.js: LIST)
   The listener's fourth round (2027-01-02, design/SOUND-REVIEW.md). Nobody has a voice. The knock is a dead blow of wood: no ring, no second knock, no chips. The chain is links of iron and no longer stones (fifth round). What starts and what stops the sledge is never heard in what goes on.
   Not from her list: the staff in the air (foreman-pole-again 01, a real wooden staff; she asked for one), and his fall, which is a Hauler's body slowed, on the gravel she picked."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from watch import *
KN, FT, ME, SL, SS, CH, CB, RP, AL, ST, PO = 'foreman-knock', 'foreman-foot', 'foreman-men-breathe', 'foreman-sledge', 'foreman-sledge-strikes', 'foreman-chain', 'foreman-chain-breaks', 'foreman-ropes', 'foreman-air-and-leaves', 'foreman-steps', 'foreman-pole-again'
def part_(s, i, a, b, lo, hi, r=1, much=0, line=0):
    """seconds a to b, in a band; much: the room behind it let down; line: what stands so many dB out of it as well"""
    p = min(a, .4); x = seg(s, i, a-p, b); x = quiet(x, much) if much else x; x = flat(x, line, 260) if line else x; return speed(band(x, lo, hi), r)[int(p*SR/r):]
def blow(s, i, t, L, lo, hi, r=1, o=.1, line=5): """from the front of the blow beside t, for L seconds"""; return fade(flat(cut(s, i, t-.05, t+.05, L, lo, hi, r, rel=16, o=.004), line, 300), .0008, min(o, L*.7))
# ---- the warning
WOOD, BODY, ROOM, STONE = (.276, 5.022, 29.434, 32.271), (.164, 1.410, 2.700, 5.954), (.113, .990, 1.958, .113), (.488, 9.536, 16.014, 18.814)
def knock(): return [add((shape(blow(KN, 4, BODY[k], .18, 42, 5000, .94, .09), [(0, 0), (.08, -1), (.14, -7), (.18, -16)]), 0, 0), (shape(fade(part_(KN, 2, WOOD[k], WOOD[k]+.092, 130, 4200, .92, 0, 4), .002, .05), [(0, 0), (.035, -2), (.07, -10), (.1, -22)]), 0, -3), (shape(blow(KN, 1, ROOM[k], .15, 34, 190, 1, .09), [(0, 0), (.15, -10)]), .002, -9), (blow(KN, 3, STONE[k], .014, 900, 6000, 1, .01), 0, -19)) for k in range(4)]
def near(): return [fade(part_(KN, 2, t-.042, t-.002, 110, 1800, 1), .026, .008) for t in WOOD]      # .04 s in which the wood is on its way down; the contact itself is not in it
def man(t, L=.50, r=1): return fade(shape(part_(ME, 4, t, t+L*r, 240, 5600, r, 12, 3), [(0, -5), (L*.55, 0), (L*.8, -3), (L, -14)]), .07, .16)
def inhale():      # three or four of them, each a little after the last, all together behind them
    M = (1.68, 8.18, 15.315, 22.16); o = []
    for k, (P, q) in enumerate((((0, 1, 2), 1), ((3, 2, 0, 1), 3), ((1, 3, 0), 2))):
        T = (0, .045, .088, .125); g = fade(shape(part_(ME, q, 1.18, 1.18+.56, 260, 4200, 1, 12), [(0, -4), (.3, 0), (.56, -12)]), .09, .2); o.append(shelf(add(*[(man(M[p], .50, (1, .93, 1.06, .97)[n]), T[n], (0, -1.5, -2, -4)[n]) for n, p in enumerate(P)], (g, .02, -8.5)), 3200, -5))
    return o
# ---- ropes
def strand(k): a, b = ((13.20, 13.72), (15.35, 15.90), (31.65, 32.25))[k]; return fade(part_(RP, 2, a, b, 260, 4200, .8, 8, 5), .03, .25)
def tight():     # two ropes, not quite together
    T = (.507, 2.068, 3.224); return [add((blow(RP, 1, T[a], .26, 40, 5200, .84, .15), 0, 0), (blow(RP, 1, T[b], .24, 45, 5200, .9, .14), d, -4.5), (fade(part_(RP, 3, 5.955, 6.13, 70, 5000, .85, 6), .004, .09), .012, -6), (strand(k), .07, -15)) for k, (a, b, d) in enumerate(((0, 1, .024), (1, 2, .029), (2, 0, .021)))]
def strain(): return [add((strand(k), 0, 0), (fade(part_(RP, 2, 2.06, 2.50, 240, 3000, .72, 8, 5), .05, .25), .22, -4)) for k in range(3)]
# ---- the sledge
GO = ((2, 18.52, 19.40), (2, 23.56, 24.26), (2, 24.47, 25.20), (2, 30.44, 31.14), (3, 5.42, 6.20), (3, 6.02, 6.86), (3, 14.16, 14.98), (3, 14.80, 15.62), (4, .72, 1.62), (4, 1.50, 2.46), (4, 5.04, 5.90), (8, 8.60, 9.25))
def go(): return [fade(even(part_(SL, i, a, b, 48, 3600, (.84, .88, .80)[k % 3], 0, 3 if i == 8 else 6), .3, .5), .20, .28) for k, (i, a, b) in enumerate(GO)]      # each comes and goes by itself: what goes on is made of them in the game, never twice alike
def low(): return [fade(even(part_(SL, 1, a, b, 40, 330, .9), .3, .8), .5, .6) for a, b in ((12.20, 15.90), (21.90, 26.00), (32.50, 36.80))]
def chips(): return [fade(part_(SL, 6, a, b, 320, 5200, .92, 8, 5), .10, .18) for a, b in ((21.67, 22.37), (24.12, 24.78), (32.13, 32.74))]
def start(): return [add((fade(part_(SL, i, a, b, 44, 4200, .86, 0, 6), .004, .28), 0, 0), (fade(part_(RP, 2, 2.06, 2.45, 260, 2600, .75, 8, 5), .03, .2), .05, -16)) for i, a, b in ((2, 30.35, 30.95), (2, 18.43, 19.02), (4, .52, 1.10))]
def stop(): return [fade(shape(part_(SL, i, a, b, 44, 3800, .88, 0, 6), [(0, 0), (.15, -1), ((b-a)/.88, -14)]), .004, .18) for i, a, b in ((2, 25.755, 26.16), (2, 34.795, 35.16), (3, 16.05, 16.42))]
def swing(): return [fade(shape(add((part_(SL, 8, a, b, 55, 3000, .9, 0, 4), 0, 0), (part_(SL, 4, c, c+.80, 45, 2600, .84, 0, 6), 0, -3)), [(0, -4), (.35, 0), (.7, -1), (.95, -9)]), .08, .25) for a, b, c in ((11.76, 12.59, 1.55), (15.30, 16.18, .75))]
def pole(t, r, L=.42): return fade(part_(PO, 1, t-.10*r, t+(L-.10)*r, 62, 2300, r, 12), .055, .20)
def staff(): return [pole(t, r) for t, r in ((.530, .62), (3.455, .66), (7.375, .58))]      # one real staff each time, slowed; loudest .1 s in
BIG, ROCK = (3.918, 7.302, 8.572, 11.068), (4.505, 12.28, 16.052, 25.0)
def log(k, L=.30, r=.80): return blow(SS, 3, BIG[k], L, 36, 6000, r, .18, 6)
def rock(k, L=.065): return blow(SS, 1, ROCK[k], L, 70, 5200, .84, .045, 6)
def crash():     # stone for an instant, then the wood with all its weight, then the beams, then what has come loose
    return [add((rock(k), 0, -5), (log(a), .004, 0), (log(b, .24, .7), .035, -6), (fade(part_(SS, 5, c, c+.86, 70, 5000, .82, 0, 6), .02, .35), .10, -9), (fade(part_(SS, 8, d, d+.95, 60, 4200, .92), .12, .45), .48, -13)) for k, a, b, c, d in ((0, 0, 2, 13.10, 10.48), (1, 1, 3, 17.32, 28.95), (3, 3, 0, 22.80, 10.05))]
def side():      # swung into it: more breaks, more comes down
    return [add((rock(k, .07), 0, -4), (log(a, .30, .74), .003, 0), (log(b, .26, .84), .026, -4), (fade(part_(SS, 4, c, e, 110, 6500, .84, 0, 6), .002, .18), .03, -5), (fade(part_(SS, 5, f, f+.80, 75, 5000, .8, 0, 6), .02, .35), .16, -10), (fade(part_(SS, 8, d, d+1.5, 55, 5200, .88), .05, .7), .22, -8)) for k, a, b, c, e, f, d in ((1, 1, 0, 8.44, 8.80, 26.05, 20.08), (0, 3, 1, 14.53, 14.77, 23.06, 28.44), (2, 2, 3, 8.44, 8.80, 17.48, 20.08))]
# ---- the chain
# fifth round: what was here was rolling stone, wind and gravel. Now links that are heard as links: a loaded chain drawn and let go (foreman-chain-again 02), its tension and how it stops (01), the check of a thick one (03). What would ring in them is let down
CA = 'foreman-chain-again'
def iron(i, a, b, lo=230, hi=6500, r=1, much=6, line=5): """chain: its contact stays on top, or nobody knows what it is"""; p = min(a, .3); x = quiet(seg(CA, i, a-p, b), much); return speed(band(flat(x, line, 700), lo, hi), r)[int(p*SR/r):]
def chain(): return [fade(iron(2, a, b, 230, 6500, r), .05, .14) for a, b, r in ((9.14, 9.76, 1), (9.72, 10.36, .96), (9.42, 10.10, .90), (2.96, 3.54, 1), (2.60, 3.10, .94))]      # sixth round: 10.34-10.95 is out, a gulp after the catch
def loose_(): return [fade(iron(2, a, b, 420, 7500, r), .02, .16) for a, b, r in ((3.02, 3.54, 1), (9.14, 9.56, 1.1))]      # 10.50-10.95 is out as well: like a splash
def clash(k, r=1): a, b = ((9.845, 9.975), (18.612, 18.76))[k]; return shape(fade(part_(CB, 4, a, b, 60, 2600, r, 0, 4), .002, .09), [(0, 0), (.06, -1), (.14, -9)])
STOP = ((1, .930), (1, 5.980), (1, 11.075)); CHECK = ((3, 5.190, .92), (3, 17.680, .92), (3, 5.190, .84))
def check(k, L=.15, lo=420, hi=7000): i, t, r = CHECK[k]; return shape(fade(iron(i, t-.022, t+L*r, lo, hi, r, 8, 4), .012, .07), [(0, -4), (.022, 0), (.06, -5), (L, -16)])
def halt(k, pre=.165, L=.14, lo=200): i, t = STOP[k]; a = max({0: .75, 1: 5.76, 2: 10.96}[k], t-pre); x = iron(i, a, t+L, lo, 6500); return np.pad(fade(shape(x, [(0, -6), (t-a-.03, -4), (t-a, 0), (t-a+.05, -4), (t-a+L, -15)]), .02, .05), (int((pre-(t-a))*SR), 0))
def taut():      # the slack runs out over the links, then one short check of iron with the old dull clash under it
    return [add((halt(k), 0, 0), (check(k), .143, -1), (clash(c, r), .165, -4), (blow(CB, 2, 1.045, .12, 45, 900, .9, .08, 4), .167, -5)) for k, c, r in ((0, 0, 1), (1, 1, .94), (2, 0, .92))]
def parts():     # a link gives: the low blow of before, and over it iron that jumps free. Nothing. Then the links run off, the one end, and then the other
    return [add((shape(blow(CB, 2, t, .17, 42, 5200, .95, .10, 3), [(0, 0), (.06, -2), (.17, -18)]), 0, 0), (shape(fade(iron(1, *q, 600, 9000, .92, 4, 5), .0008, .08), [(0, 0), (.05, -1), (.16, -9)]), 0, -1), (check(k, .10, 900, 9000), 0, -5), (fade(iron(2, *a, 260, 7000), .01, .25), .27, -7), (fade(iron(2, *b, 260, 6500, .92), .02, .30), .62, -11)) for k, (t, q, a, b) in enumerate(((1.045, (11.054, 11.24), (9.14, 9.62), (2.60, 3.20)), (5.258, (.915, 1.09), (10.34, 10.86), (3.02, 3.54))))]
# ---- what he wears, and his feet
def cloak(): return [fade(part_(AL, 2, a, b, 260, 7000, .92, 8), .03, .14) for a, b in ((1.55, 1.96), (3.23, 3.90), (5.19, 5.80), (7.95, 8.40))]
def wide(): return [fade(part_(AL, 4, .95, 1.96, 230, 6500, .95, 10), .16, .4), fade(part_(AL, 5, 14.50, 15.45, 260, 6500, .92, 6), .16, .4)]
def shell(): return [fade(soft(part_(AL, 6, a, b, 500, 7500, .86), 7), .03, .10) for a, b in ((.12, .42), (2.20, 2.55), (3.28, 3.59), (6.53, 6.88))]
def crumbs(k): i, a, b = ((5, .33, .66), (4, .40, .86), (5, 1.39, 1.86), (4, 2.31, 2.77))[k % 4]; return fade(soft(part_(FT, i, a, b, 300, 6500, .95, 8), 7), .05, .22)
def chipped():   # the stone foot of the staff into the chips: hard, heavy, and they come down
    return [add((shape(blow(FT, 1, t, .34, 70, 8500, .9, .2, 7), [(0, 0), (.12, -3), (.34, -14)]), 0, 0), (blow(FT, 2, 2.18 if k % 2 == 0 else .153, .19, 40, 1100, .86, .11, 3), .001, -1), (crumbs(k), .13, -13)) for k, t in enumerate((10.190, 12.008, 13.82, 17.535))]
def foot_(): return [add((fade(soft(part_(FT, 6, t-.006, t+.22, 75, 4200, .84, 8), 8), .002, .14), 0, 0), (fade(part_(FT, 3, .388, .56, 36, 230, .9), .004, .12), 0, -3)) for t in (1.509, 2.104, 2.706, 3.890, 1.011, 3.326)]
def march(): return [fade(shelf(part_(ST, 1, t-.04, t+.195, 62, 2900, .94, 10), 1500, -4), .012, .12) for t in (2.813, 3.420, 4.415, 5.532, 6.614, 8.818, 9.927, 11.034)]
def slip(): return [fade(part_(ST, 4, a, b, 150, 4200, .9, 6), .05, .22) for a, b in ((.94, 1.56), (2.44, 3.06))]
def knees(): return [add((fade(part_(FT, 3, .385, .72, 38, 2600, .86), .003, .2), 0, 0), (crumbs(1), .07, -11))]
def fall():      # all of him, slowly; the leaves settle last
    return [add((shape(cut(F, i, a, b, .50, 36, 2200, .78, rel=12, o=.24), [(0, 0), (.16, 0), (.5, -14)]), 0, 0), (fade(part_(FT, 3, .385, .72, 36, 1800, .74), .003, .25), .004, -2), (crumbs(k), .12, -14), (fade(part_(AL, 3, .30, .78, 300, 6500, .8, 6), .05, .3), .06, -11)) for k, (i, a, b) in enumerate(((5, 1.52, 2.2), (1, 14.85, 15.55)))]
LIST = {'knock': (knock, -7.5), 'near': (near, -25), 'inhale': (inhale, -18), 'tight': (tight, -11), 'strain': (strain, -21), 'go': (go, -16), 'low': (low, -19), 'chips': (chips, -24), 'start': (start, -14), 'stop': (stop, -14), 'swing': (swing, -12), 'staff': (staff, -15), 'crash': (crash, -8), 'side': (side, -7.5),
 'chain': (chain, -21), 'loose': (loose_, -23), 'taut': (taut, -13), 'part': (parts, -8.5), 'cloak': (cloak, -22), 'wide': (wide, -20), 'shell': (shell, -27), 'chipped': (chipped, -9.5), 'foot': (foot_, -18), 'march': (march, -18), 'slip': (slip, -22), 'knees': (knees, -15), 'fall': (fall, -11.5)}
if __name__ == '__main__':
    ask = sys.argv[2:]
    for n, (f, loud) in LIST.items():
        if ask and n not in ask: continue
        for p in glob.glob(f'{SND}/fight/shore/fm-{n}[0-9]*.wav'): os.remove(p)
        L = f(); T = [wav(x, f'fight/shore/fm-{n}{i}', loud) for i, x in enumerate(L)]; print(f' \'fm-{n}\':{len(L)},   {min(T):.2f}-{max(T):.2f} s')
    if not ask: used('foreman')
