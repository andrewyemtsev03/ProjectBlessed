"""Measures every replaced and new fight sound, before and after. python check_fight.py <work with dl/> <repo> <out folder>
   report-fight.md (what went in, length, loudness, how much it holds a note), sources.json and credits.md (which recordings), and in <out> one wav per enemy: old, then new, each in turn, with a list of the seconds."""
import os, sys; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import build_fight as F, build as B, ton, json, numpy as np, soundfile as sf, concurrent.futures as cf, glob
W, ROOT, OUT = sys.argv[1:4]; SND = f'{ROOT}/game/vista/snd/fight'; OLD = f'{HERE}/old'; SR = 48000
class Seen(dict):                                                        # every recording a recipe opens
    def __init__(s, d): super().__init__(d); s.keys_ = set()
    def __contains__(s, k): s.keys_.add(k); return dict.__contains__(s, k)
def used(name): B._c = B.src.__globals__['_c'] = c = Seen({}); F.SETS[name][0](); return name, sorted(c.keys_)
def files(name, d): return sorted(glob.glob(f'{d}/{name}[0-9].*'))
def line(r): a = r['line']; return f"{r['sec']:.2f} s | {r['loud']:.1f} | {a[0]*1000:.0f} ms at {a[2]:.0f} Hz, +{a[4]:.0f} dB | {r['voiced']*1000:.0f} / {r['vtot']*1000:.0f} ms"
def put(p, x): return ton.report(p) if x is None else (sf.write(p, x, SR, subtype='PCM_16'), ton.report(p))[1]
def loud(p): x = ton.load(p); return F.loud(x)
def crowd(args):
    """several of one kind at once, each at its own moment and speed, as a pack does it"""
    title, fs, n, rates, spread, seed = args; rng = np.random.default_rng(seed); o = np.zeros(int(4*SR))
    for j in range(n):
        t = 0.
        while t < 2.6:
            x = ton.load(fs[int(rng.integers(0, len(fs)))]); x = B.speed(x, rng.uniform(*rates)); i = int((t+rng.uniform(0, spread))*SR); x = x[:len(o)-i]; o[i:i+len(x)] += x*10**(-rng.uniform(0, 5)/20); t += len(x)/SR*rng.uniform(.6, 1.3)+rng.uniform(0, spread)
    p = f"{OUT}/crowd_{title.replace(' ', '_').replace('/', '-')}_{seed}.wav"; return title, put(p, o*.5)
GROUPS = {'hero': ['fallen'], 'bellwraith': ['raise', 'clank', 'dent'], 'broken-wheel': ['wheel/strain', 'wheel/stud'], 'bottled-hand': ['hand/handslosh', 'hand/handhit', 'hand/handclink', 'hand/handsmash'], 'last-door': ['door/hinge', 'door/gate', 'door/light_out'], 'scythecrow': ['crow/crowopen', 'crow/crowhit', 'crow/wings']}
NEW = {'broken-wheel': ['wheel/smallskid', 'wheel/smallhop', 'wheel/smalldeath', 'wheel/smallclash'], 'weapons': [k for k in F.SETS if k.startswith('weapon/')]}
def compare(who):
    o, l, t = [np.zeros(int(.5*SR))], [], .5
    def say(p, tag):
        nonlocal t; x = ton.load(p); l.append(f'{int(t//60)}:{t%60:05.2f}  {tag:4s} {os.path.relpath(p, OLD if tag == "OLD" else SND)}'.replace('\\', '/')); o.append(x); g = np.zeros(int(.7*SR)); o.append(g); t += (len(x)+len(g))/SR
    if who == 'weapons':                                                 # what a listener heard before: the one swing slowed, and the shared dent
        for i in range(3): say(f'{OLD}/dent{i}.wav', 'OLD')
        for i in range(5): say(f'{SND}/dent{i}.wav', 'NEW')
    for n in GROUPS.get(who, []):
        for a, b in zip(files(n, OLD), files(n, SND)): say(a, 'OLD'); say(b, 'NEW')
    for n in NEW.get(who, []):
        for b in files(n, SND): say(b, 'NEW')
    x = np.concatenate(o); sf.write(f'{OUT}/compare-{who}.wav', x*min(1, .95/abs(x).max()), SR, subtype='PCM_16'); head = 'As loud against each other as in the files. OLD = before, NEW = now.' + (' There were no weapon sounds before: all weapons shared dent0-2 (played first here).' if who == 'weapons' else ''); open(f'{OUT}/compare-{who}.txt', 'w', encoding='utf8').write(head+'\n\n'+'\n'.join(l)+'\n'); return f'compare-{who}.wav {len(x)/SR:.0f} s, {len(l)} sounds'
def main():
    os.makedirs(OUT, exist_ok=True); old = [p for n in F.SETS for p in files(n, OLD)]; new = [p for n in F.SETS for p in files(n, SND)]
    kinds = [('4 small wheels strain', files('wheel/strain', SND), 4, (1.25, 1.5), .5), ('OLD 4 small wheels strain', files('wheel/strain', OLD), 4, (1.25, 1.5), .5), ('4 small wheels studs', files('wheel/stud', SND), 4, (1.1, 1.5), .12), ('OLD 4 small wheels studs', files('wheel/stud', OLD), 4, (1.1, 1.5), .12), ('4 small wheels skid', files('wheel/smallskid', SND), 4, (.95, 1.3), .4), ('4 small wheels clash', files('wheel/smallclash', SND), 4, (.9, 1.2), .5)]
    jobs = [(*k, s) for k in kinds for s in (1, 2, 3)]
    with cf.ProcessPoolExecutor(4) as ex:
        rep = dict(zip(old+new, ex.map(ton.report, old+new))); lou = dict(zip(old+new, ex.map(loud, old+new))); use = dict(ex.map(used, F.SETS)); cr = list(ex.map(crowd, jobs)); cmp_ = list(ex.map(compare, list(GROUPS)+['weapons']))
    for p, r in rep.items(): r['loud'] = lou[p]
    man = {}
    for m in ('A:/ProjectBlessed/tmp/odile/manifest.json', f'{W}/manifest.json'): man.update(json.load(open(m, encoding='utf8')))
    keys = sorted({k for v in use.values() for k in v}); assert not [k for k in keys if k not in man], [k for k in keys if k not in man]; assert all('publicdomain/zero' in man[k]['lic'] for k in keys)
    open(f'{HERE}/sources.json', 'w', encoding='utf8').write('{\n'+',\n'.join(f' {json.dumps(k)}: {json.dumps({"item": man[k]["item"], "file": man[k]["file"]}, ensure_ascii=False)}' for k in keys)+'\n}\n')
    stem = lambda k: os.path.splitext(os.path.basename(man[k]['file']))[0]; by = {k: man[k].get('creator') or '' for k in keys}
    open(f'{OUT}/credits.md', 'w', encoding='utf8').write('\n'.join(f"| {stem(k)} | {', '.join(n for n in F.SETS if k in use[n])} | {by[k]} | https://archive.org/details/{man[k]['item']} |" for k in keys)+'\n')
    L = ['# Measured fight sounds: before and after', '', 'Made by `check_fight.py` from the finished files. Nobody has listened to them yet: these are numbers and spectrograms, not ears.', '',
         '- **loudness**: the loudest twentieth of a second, through the ear\'s filter (K weighting), dB.', '- **longest line**: how long one narrow line (a partial, sliding or not) stands 15 dB or more above its surroundings, where, and how far. A struck or bowed note reads several hundred ms.', '- **pitch**: longest unbroken stretch with one clear pitch / all of them together. A noise or a dull blow reads 0.', '']
    for n in F.SETS:
        doc = ' '.join((F.SETS[n][0].__doc__ or '').split()); a, b = files(n, OLD), files(n, SND); L += [f'## `{n}`', '', *( [doc, ''] if doc else []), 'Layered from: '+'; '.join(f'{stem(k)}' for k in use[n])+('; the first third of a second of the old file (Kenney, CC0)' if n == 'door/gate' else '')+'.', '', '| file | | length | loudness | longest line | pitch |', '|---|---|---|---|---|---|']
        for i, q in enumerate(b): f = os.path.basename(q); L += ([f'| {f} | before | {line(rep[a[i]])} |'] if i < len(a) else [])+[f'| {f} | {"after" if i < len(a) else "new"} | {line(rep[q])} |']
        L += ['']
    L += ['## Several at once', '', 'Four of a pack, each at its own moment and sped up as `brokenwheel-small.js` asks (three different throws of the dice each).', '', '| what | length | loudness | longest line | pitch |', '|---|---|---|---|---|']+[f'| {t} | {line(r)} |' for t, r in cr]
    open(f'{HERE}/report-fight.md', 'w', encoding='utf8').write('\n'.join(L)+'\n')
    print('\n'.join(cmp_)); print('new files with a clear pitch longer than 30 ms:', [os.path.basename(p) for p in new if rep[p]['voiced'] > .03] or 'none'); print('new files with a line over 150 ms:', [(os.path.basename(p), round(rep[p]['line'][0]*1000), round(rep[p]['line'][2])) for p in new if rep[p]['line'][0] > .15]); print('loudness moved more than 3.5 dB:', [(os.path.basename(a), round(rep[b]['loud']-rep[a]['loud'], 1)) for n in F.SETS for a, b in zip(files(n, OLD), files(n, SND)) if abs(rep[b]['loud']-rep[a]['loud']) > 3.5] or 'none')
    for t, r in cr: print(f'{t:28s}', line(r))
if __name__ == '__main__': main()
