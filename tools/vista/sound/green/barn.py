"""THE BARN HOGS: python barn.py <folder of the downloads>   ->  game/vista/snd/fight/shore/barn-<what>N.wav (js/hog-own-snd.js: BARN)
   The listener's third round (2027-01-02): they stay the Tusk hogs, 1.18 times as fast, and so does their warning. This is only what is a farm animal's own: how it feeds, a small grunt now and then, a short pain. The other snort she kept in reserve (08 at .15-.55) is not needed: the warning has to be one. Never funny: no oinking in a row, no squeal that climbs."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from knife import *
B = 'barn-hog'
def cutq(i, a, b, lo, hi, f, o, much=14, r=1): """a to b, with the yard behind it let down"""; x = quiet(seg(B, i, 0, b, 0), much)[int(a*SR):]; return fade(speed(band(x, lo, hi), r), f, o)
def feed():      # 06: the short breath before, the long one behind it, and the quiet sniffs; it has no grunt of its own in it but one small one
    return [cutq(6, a, b, 90, 7000, .03, .10, 10) for a, b in ((1.35, 1.99), (1.98, 2.30), (3.27, 3.66), (1.55, 1.99))]
def grunt(): return [cutq(1, a, b, 70, 6500, .006, .07) for a, b in ((.07, .34), (.69, .94), (1.71, 1.96))]      # single ones; the three are never put in a row
def pain():      # 10: the second lies at 2.20, .3 s before where she has it. Cut off before the throat climbs
    return [cutq(10, 1.66, 1.93, 110, 7500, .003, .05), cutq(10, 2.205, 2.54, 110, 7500, .012, .05), cutq(10, 1.66, 1.84, 110, 7500, .003, .05, r=1.06)]
LIST = dict(feed=(feed, -28), grunt=(grunt, -22.5), pain=(pain, -17.5))
if __name__ == '__main__':
    for n, (f, loud) in LIST.items():
        for p in glob.glob(f'{SND}/fight/shore/barn-{n}[0-9].wav'): os.remove(p)
        L = f(); T = [wav(x, f'fight/shore/barn-{n}{i}', loud) for i, x in enumerate(L)]; print(f' \'barn-{n}\':{len(L)},   {min(T):.2f}-{max(T):.2f} s')
    used('barn hogs')
