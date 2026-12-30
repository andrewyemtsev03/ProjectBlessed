"""Measures every sound of the Last Door and the same kinds of the fights that are there already. python check_door.py <work with dl/> <repo> [manifest.json ...]      Writes report-door.md; with manifests sources.json and snd/fight/door/CREDITS.md too.
   Numbers, not ears: loudness, attack, the longest line that stands still (a note), the longest run of a clear pitch, where the sound lies."""
import os, sys; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); sys.path.insert(0, HERE+'/../scorpion'); import build_door as S, build as B, ton, json, glob, hashlib, urllib.parse, re, numpy as np, concurrent.futures as cf
from scipy import signal
SR = 48000; W, ROOT = sys.argv[1:3]; SND = f'{ROOT}/game/vista/snd'; LIST = json.load(open(S.OUT+'/sounds.json')); BANDS = [(30, 120), (120, 500), (500, 2500), (2500, 14000)]
KIN = {'a warning': ('warn_', ['fight/serpent/warn*', 'scorpion/warn_*']), 'a great blow': ('slam|clap|stamp|fall|reap|jet', ['fight/serpent/slam*', 'fight/serpent/crush*', 'scorpion/land_*', 'scorpion/jaws*']), 'a step': ('step', ['fight/tread*', 'scorpion/step_*']), 'steel on him': ('hit|burn', ['fight/wheel/oak*', 'scorpion/hit*'])}
def one(p):
    x = ton.load(p); r = ton.report(p); r['loud'] = S.loud(x); f, P = signal.welch(x, SR, nperseg=min(4096, len(x))); t = P[(f >= 30) & (f < 14000)].sum(); r['band'] = [100*P[(f >= a) & (f < b)].sum()/t for a, b in BANDS]; e = S.env50(x, .005); r['at'] = int(np.argmax(e > .5*e.max()))/SR; return r
class Seen(dict):
    def __init__(s): super().__init__(); s.keys_ = set()
    def __contains__(s, k): s.keys_.add(k); return dict.__contains__(s, k)
def used(n): B._c = B.src.__globals__['_c'] = c = Seen(); S.onsets.__globals__['_h'].clear(); S.G[n][0](); return n, sorted(c.keys_)
def main():
    fs = [f"{S.OUT}/{l['file']}" for l in LIST]; kin = {k: sorted({p for g in v[1] for p in glob.glob(f'{SND}/{g}') if p.endswith(('.wav', '.mp3'))}) for k, v in KIN.items()}; todo = fs+sorted({p for v in kin.values() for p in v})
    with cf.ProcessPoolExecutor(10) as ex: rep = dict(zip(todo, ex.map(one, todo)))
    L = ['# The Last Door, measured', '', '**Nobody has listened to these.** Made by `check_door.py` from the finished files.', '', '- **loudness**: the loudest twentieth of a second through the ear\'s filter, dB. **attack**: when it first reaches half its height. **line**: how long one narrow line stands out (a note would). **pitch**: longest run of a clear pitch. **where**: % in 30-120, 120-500, 500-2500, 2500-14000 Hz.', '', '| kind | here | in the other fights |', '|---|---|---|']; span = lambda v: f'{min(v):.1f} to {max(v):.1f}'
    for k, (pat, _) in KIN.items(): L.append(f"| {k} | {span([rep[f]['loud'] for f, l in zip(fs, LIST) if re.match(pat, l['group'])])} | {span([rep[p]['loud'] for p in kin[k]])} |")
    L += ['', '| file | s | loudness | peak | attack ms | line ms (Hz) | pitch ms | where % |', '|---|---|---|---|---|---|---|---|']; ms = lambda v: f'{v*1000:.0f}'
    for f, l in zip(fs, LIST): r = rep[f]; a = r['line']; L.append(f"| {l['file']} | {r['sec']:.2f} | {r['loud']:.1f} | {r['peak']:.1f} | {ms(r['at'])} | {ms(a[0])} ({a[2]:.0f}) | {ms(r['voiced'])} | {' / '.join(f'{b:.0f}' for b in r['band'])} |")
    open(HERE+'/report-door.md', 'w', encoding='utf8', newline='\n').write('\n'.join(L)+'\n'); print('\n'.join(L[6:13]))
    bad = [(l['file'], 'pitch', ms(r['voiced']), 'line', ms(r['line'][0]), round(r['line'][2])) for f, l in zip(fs, LIST) for r in [rep[f]] if r['voiced'] > .08 or r['line'][0] > .15]; print('over 80 ms of pitch or a line over 150 ms:', bad or 'none'); print('blows whose attack is late:', [(l['file'], ms(rep[f]['at'])) for f, l in zip(fs, LIST) if l['group'] in ('slam', 'stamp', 'clap', 'fall', 'jet', 'fist', 'hit', 'burn', 'shatter', 'step', 'rap', 'breaks', 'tear') and rep[f]['at'] > .06] or 'none'); print('at full scale:', [l['file'] for f, l in zip(fs, LIST) if rep[f]['peak'] > -.2] or 'none')
    if len(sys.argv) < 4: return
    man = {}
    for d in sys.argv[3:]: man.update(json.load(open(d, encoding='utf8')))
    with cf.ProcessPoolExecutor(10) as ex: use = dict(ex.map(used, S.G))
    keys = sorted({k for v in use.values() for k in v}); miss = [k for k in keys if k not in man]; print('recordings:', len(keys), 'without a known source:', miss or 'none', 'not CC0:', [k for k in keys if k in man and 'publicdomain/zero' not in man[k]['lic']] or 'none'); keys = [k for k in keys if k in man]
    url = lambda m: f"https://archive.org/download/{m['item']}/"+urllib.parse.quote(m['file'], safe="/!'()*~"); row = lambda k: {'item': man[k]['item'], 'file': man[k]['file'], 'url': url(man[k]), 'licence': man[k]['lic'], 'sha256': hashlib.sha256(open(f'{W}/dl/{k}.wav', 'rb').read()).hexdigest()}
    open(HERE+'/sources.json', 'w', encoding='utf8', newline='\n').write('{\n'+',\n'.join(f' {json.dumps(k)}: {json.dumps(row(k), ensure_ascii=False, separators=(",", ":"))}' for k in keys)+'\n}\n')
    by = lambda k: man[k].get('creator') or ('USC School of Cinematic Arts / Sunset Editorial' if man[k]['item'].startswith(('SSE_', 'Red_')) else 'Nicholas A. Judy' if 'Designers-Choice' in man[k]['item'] else '')
    open(S.OUT+'/CREDITS.md', 'w', encoding='utf8', newline='\n').write('# Sound credits: the Last Door (files `dr_*`)\n\nCut and layered for Project Blessed from the recordings below (recipes: `tools/vista/sound/door/build_door.py`). No synthesis, nothing from a game. Every one is marked Creative Commons 0 on its archive.org page. The older files beside them are credited in `../CREDITS.md`.\n\n| recording | used in | by | page |\n|---|---|---|---|\n'+'\n'.join(f"| {os.path.splitext(os.path.basename(man[k]['file']))[0].replace('|', '/')} | {', '.join(n for n in S.G if k in use[n])} | {by(k)} | https://archive.org/details/{man[k]['item']} |" for k in keys)+'\n')
if __name__ == '__main__': main()
