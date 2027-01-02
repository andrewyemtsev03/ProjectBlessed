"""THE FALLS OF THE OPEN COUNTRY: python falls.py <folder of the downloads> [name ..]   ->  game/vista/snd/place/falls/*.mp3, sounds.json (js/falls-snd.js)
   The Fern Steps (5.6 m into a pool, and from behind the water; two low ledges) and the White Falls (42 m into the sea, and the steps above them). Out of water the listener has passed (glade-fall 06, town-thin-falls 01, green-stream 01), of her reserve (glade-fall 03), and for the White Falls out of falls-great 01 and 02 (her ninth round). All is sewn as in ground.py."""
from ground import *
OUT = 'place/falls/'
G, C6 = 'glade-fall', [('glade-fall', 6, .3, 4.3), ('glade-fall', 6, 25.5, 30.6)]
deep = lambda *P: [(G, 3, a, b) for a, b in P]
def mix(*L):
    """(two channels, dB) ..: each first equally loud"""
    return sum(x*lin(g-10*np.log10(np.mean([10**(lufs(c)/10) for c in x.T])*2)) for x, g in L)
# the creek that lies under three of them has a faint steady place at 240 Hz: let down to what lies beside it
def body(lo, hi, r=1): return lambda x: dip(speed(band(even(x, .5, .5), lo, hi), r), 240*r, .07, -5)
def narrow(x, k):
    """two channels drawn together by k: behind the sheet it is all one wall"""
    m = x.mean(1, keepdims=True); return m*k+x*(1-k)
LOOPS = {
 # one sheet of 5.6 m, free all the way, into water a man deep: weight from the creek, its strands from the small fall. The hollow round 2 kHz as in the glade
 'fern_fall': lambda: dip(mix((wide(deep((4, 12), (21, 29), (38, 46)), 34, 2, body(60, 9000), 3), 0), (wide(C6, 34, 1.2, lambda x: band(even(x, .5, .5), 900, 14000), 5), -5)), 2100, .55, -4),
 # the same water from the wrong side: close, all round, no spray, hardly anything above 2 kHz. No echo of the hollow laid over it: on a sound that never changes an echo is only a colour, and that colour hummed at 275 Hz
 'fern_behind': lambda: narrow(shelf2(mix((wide(deep((12, 20), (29, 37), (46, 54)), 30, 2, body(55, 5200, .92), 11), 0), (wide(C6, 30, 1.2, lambda x: band(even(x, .5, .5), 350, 4200), 13), -9)), 1500, -7), .35),
 # a white line over a ledge of a metre and a half
 'fern_ledge': lambda: mix((wide([('town-thin-falls', 1, 1, 9), ('town-thin-falls', 1, 12, 20), ('town-thin-falls', 1, 19, 27)], 28, 1.5, lambda x: band(even(x, .5, .5), 190, 10500), 17), 0), (wide([('green-stream', 1, 44, 52), ('green-stream', 1, 60, 68)], 28, 1.5, lambda x: dip(tame(band(x, 200, 7000), 3.5), 165, .1, -6), 19), -4)),
 # forty metres, heard from above or from the path. Ninth round: the slowed creek lacked the deep distant mass and hummed like an engine. Now a real one: falls-great 01, its slow unrest left in
 'big_fall': lambda: wide([('falls-great', 1, 20, 25.5), ('falls-great', 1, 23.3, 28.8), ('falls-great', 1, 26.5, 32)], 34, 2.2, lambda x: band(x, 32, 7000), 23),
 # and as one comes to the edge, the lip of a large fall: falls-great 02
 'big_fall_lip': lambda: wide([('falls-great', 2, 5, 9.8), ('falls-great', 2, 8.4, 13.4), ('falls-great', 2, 12.8, 18)], 31, 2, lambda x: band(x, 45, 11000), 31),
 # and the steps above it: water that strikes rock
 'big_fall_near': lambda: dip(mix((wide(deep((57, 65), (66, 74), (75, 83)), 36, 2, body(80, 10000, .88), 37), 0), (wide(C6, 36, 1.2, lambda x: band(even(x, .5, .5), 700, 14000), 41), -3)), 2100, .6, -3),
}
def shelf2(x, f, g): return np.stack([shelf(c, f, g) for c in x.T], 1)
if __name__ == '__main__':
    ask = sys.argv[2:] or list(LOOPS); p = f'{SND}/{OUT}sounds.json'; L = [l for l in (json.load(open(p)) if os.path.exists(p) else []) if l['group'] in LOOPS and l['group'] not in ask]
    for n in ask:
        x = LOOPS[n](); x = x*lin(-22-10*np.log10(np.mean([10**(lufs(c)/10) for c in x.T])*2)); x = np.stack([limit(c, .8) for c in x.T], 1); q = int(PAD*SR); mp3(np.concatenate([x[-q:], x, x[:q]]), OUT+n+'_loop', '4'); L.append(dict(file=n+'_loop.mp3', group=n, lufs=-22.0, loop=[PAD, round(PAD+len(x)/SR, 4)])); print(n, round(len(x)/SR, 2), 's')
    L.sort(key=lambda l: list(LOOPS).index(l['group'])); open(p, 'w', newline='\n').write('[\n'+',\n'.join(' '+json.dumps(l) for l in L)+'\n]\n')
    if set(ask) == set(LOOPS): used('falls')
