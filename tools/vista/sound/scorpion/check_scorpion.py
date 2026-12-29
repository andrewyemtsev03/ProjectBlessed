"""Measures every sound of the sting-tailed beast and the same kinds of the fights that are already there. python check_scorpion.py <work with dl/> <repo> [folder for listen-scorpion.wav] [folder with manifest.json of the recordings ...]
   Writes report-scorpion.md; with a folder, one file to listen to and its list of seconds; with manifests, sources.json and snd/scorpion/CREDITS.md. (15 s; naming the recordings renders every recipe once more: 80 s)"""
import os, sys; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); sys.path.insert(0, HERE+'/../fight')
import build_scorpion as S, build as B, ton, json, glob, re, hashlib, urllib.parse, numpy as np, soundfile as sf, concurrent.futures as cf
from scipy import signal
SR = 48000; W, ROOT = sys.argv[1:3]; SND = f'{ROOT}/game/vista/snd/fight'; LIST = json.load(open(S.OUT+'/sounds.json')); BANDS = [(60, 250), (250, 1000), (1000, 4000), (4000, 14000)]
KIN = {'a warning': ('warn_*', ['serpent/warn*', 'wheel/strain*', 'crow/crowopen*', 'raise*']), 'its great blow': ('jaws, sting_*, land_*, crash', ['serpent/slam*', 'serpent/snap_*', 'serpent/crush*', 'wheel/crash*', 'hand/handsmash*', 'lady/*slam*']), 'a step': ('step_*', ['tread*', 'wheel/stud*', 'crow/*step*', 'hand/*step*']), 'it is struck': ('hit, hit_tail, wound', ['dent*', 'serpent/hide_*', 'serpent/wound_*', 'crow/crowhit*', 'hand/handhit*']), 'it dies': ('die, fall', ['serpent/die_*', 'serpent/falls*', 'fallen*'])}
def one(p):
    x = ton.load(p); r = ton.report(p); r['loud'] = S.loud(x); f, P = signal.welch(x, SR, nperseg=min(4096, len(x))); t = P[(f >= 60) & (f < 14000)].sum(); r['band'] = [100*P[(f >= a) & (f < b)].sum()/t for a, b in BANDS]
    e = S.env50(x, .005); r['at'] = int(np.argmax(e > .5*e.max()))/SR; return r
class Seen(dict):
    def __init__(s, d): super().__init__(d); s.keys_ = set()
    def __contains__(s, k): s.keys_.add(k); return dict.__contains__(s, k)
def used(n): B._c = B.src.__globals__['_c'] = c = Seen({}); S.onsets.__globals__['_h'].clear(); S.G[n][0](); return n, sorted(c.keys_)
def source(m, k): return {'item': m['item'], 'file': m['file'], 'url': f"https://archive.org/download/{m['item']}/"+urllib.parse.quote(m['file'], safe="/!'()*~"), 'licence': m['lic'], 'sha256': hashlib.sha256(open(glob.glob(f'{W}/dl/{k}.*')[0], 'rb').read()).hexdigest()}
def main():
    fs = [f"{S.OUT}/{l['file']}" for l in LIST]; kin = {k: sorted({p for g in v[1] for p in glob.glob(f'{SND}/{g}') if p.endswith(('.wav', '.mp3'))}) for k, v in KIN.items()}; todo = fs+sorted({p for v in kin.values() for p in v})
    with cf.ProcessPoolExecutor(12) as ex: rep = dict(zip(todo, ex.map(one, todo)))
    ms = lambda v: f'{v*1000:.0f}'; L = ['# The sting-tailed beast, measured', '', 'Made by `check_scorpion.py` from the finished files. Numbers, not ears.', '', '- **loudness**: the loudest twentieth of a second through the ear\'s filter (K weighting), dB. **attack**: when it first reaches half of its loudest.', '- **longest line**: how long one narrow line stands 15 dB or more over its surroundings (a struck or bowed note: several hundred ms). **pitch**: longest unbroken stretch with one clear pitch (a real animal\'s throat has some; it may not hold one).', '- **where**: share of the power in 60-250 / 250-1000 / 1000-4000 / 4000-14000 Hz.', '', '## Against the other fights', '', '| kind | the beast | others: quietest / middle / loudest |', '|---|---|---|']
    for k, (names, _) in KIN.items():
        pat = re.compile('^('+'|'.join(n.strip().replace('*', r'[a-z_]*') for n in names.split(','))+')$'); mine = [rep[f"{S.OUT}/{l['file']}"]['loud'] for l in LIST if pat.match(l['group'])]; o = [rep[p]['loud'] for p in kin[k]]; L.append(f'| {k} (`{names}`) | {min(mine):.1f} to {max(mine):.1f} | {min(o):.1f} / {np.median(o):.1f} / {max(o):.1f} ({len(o)} files) |')
    L += ['', '## Every file', '', '| file | s | loudness | peak | attack ms | longest line ms (Hz) | pitch ms | where % |', '|---|---|---|---|---|---|---|---|']
    for l in LIST: r = rep[f"{S.OUT}/{l['file']}"]; a = r['line']; L.append(f"| {l['file']} | {r['sec']:.2f} | {r['loud']:.1f} | {r['peak']:.1f} | {ms(r['at'])} | {ms(a[0])} ({a[2]:.0f}) | {ms(r['voiced'])} | {' / '.join(f'{b:.0f}' for b in r['band'])} |")
    open(HERE+'/report-scorpion.md', 'w', encoding='utf8', newline='\n').write('\n'.join(L)+'\n'); print('\n'.join(L[9:17]))
    print('over 60 ms of pitch or a line over 150 ms:', [(l['file'], ms(r['voiced']), ms(r['line'][0]), round(r['line'][2])) for l in LIST for r in [rep[f"{S.OUT}/{l['file']}"]] if r['voiced'] > .06 or r['line'][0] > .15] or 'none'); print('files at full scale:', [l['file'] for l in LIST if rep[f"{S.OUT}/{l['file']}"]['peak'] > -.1] or 'none')
    if len(sys.argv) > 3:
        o, t, txt = [np.zeros(SR//2)], .5, []
        for l in LIST:
            x = ton.load(f"{S.OUT}/{l['file']}"); x = S.fade(x[:4*SR], .1, .5) if 'loop' in l else x; txt.append(f"{int(t//60)}:{t%60:04.1f}  {l['file']}"); o += [x, np.zeros(int(.5*SR))]; t += len(x)/SR+.5
        x = np.concatenate(o); sf.write(sys.argv[3]+'/listen-scorpion.wav', x*min(1, .95/abs(x).max()), SR, subtype='PCM_16'); open(sys.argv[3]+'/listen-scorpion.txt', 'w').write('\n'.join(txt)+'\n')
    if len(sys.argv) > 4:
        man = {}
        for d in sys.argv[4:]: man.update(json.load(open(d if d.endswith('.json') else d+'/manifest.json', encoding='utf8')))
        with cf.ProcessPoolExecutor(12) as ex: use = dict(ex.map(used, S.G))
        keys = sorted({k for v in use.values() for k in v}); assert not [k for k in keys if k not in man], [k for k in keys if k not in man]; assert all('publicdomain/zero' in man[k]['lic'] for k in keys), [k for k in keys if 'publicdomain/zero' not in man[k]['lic']]
        open(HERE+'/sources.json', 'w', encoding='utf8', newline='\n').write('{\n'+',\n'.join(f' {json.dumps(k)}: {json.dumps(source(man[k], k), ensure_ascii=False, separators=(",", ":"))}' for k in keys)+'\n}\n')
        by = lambda k: man[k].get('creator') or ('USC School of Cinematic Arts / Sunset Editorial' if man[k]['item'].startswith(('SSE_', 'Red_')) else 'Nicholas A. Judy' if 'Designers-Choice' in man[k]['item'] else '')
        open(S.OUT+'/CREDITS.md', 'w', encoding='utf8', newline='\n').write('# Sound credits: the sting-tailed beast (id `scorpion`)\n\nCut and layered for Project Blessed from the recordings below (recipes: `tools/vista/sound/scorpion/build_scorpion.py`). No synthesis, nothing from a game. Every one is marked Creative Commons 0 (https://creativecommons.org/publicdomain/zero/1.0/) in the licence field of its archive.org item. No credit is asked for; they are listed because they earned it.\n\n| recording | used in | by | page |\n|---|---|---|---|\n'+'\n'.join(f"| {os.path.splitext(os.path.basename(man[k]['file']))[0]} | {', '.join(n for n in S.G if k in use[n])} | {by(k)} | https://archive.org/details/{man[k]['item']} |" for k in keys)+'\n'); print(len(keys), 'recordings, all CC0')
if __name__ == '__main__': main()
