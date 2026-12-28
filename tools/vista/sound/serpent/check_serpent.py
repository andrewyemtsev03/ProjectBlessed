"""Measures the serpent's sounds. python check_serpent.py <work with dl/> <repo> <folder with real.wav and real.json of run-serpent.mjs real> [mix]
   mix: only the recording of the test page, printed. Without it also every file (length, loudness, tone), report-serpent.md, sources.json and the credits, and listen-serpent.wav with its list of seconds."""
import os, sys; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import build_serpent as S, build as B, ton, json, glob, numpy as np, soundfile as sf, concurrent.futures as cf
from scipy import signal
SR = 48000; W, ROOT, REAL = sys.argv[1:4]; SND = f'{ROOT}/game/vista/snd/fight'; LIST = json.load(open(S.OUT+'/sounds.json')); db = lambda x: 10*np.log10(x+1e-12)
BANDS = [(60, 250), (250, 700), (700, 1500), (1500, 3500), (3500, 8000), (8000, 14000)]; NAMES = ['60-250', '250-700', '700-1.5k', '1.5-3.5k', '3.5-8k', '8-14k']
def recording():
    x, r = sf.read(REAL+'/real.wav', always_2d=True); M = json.load(open(REAL+'/real.json'))['mark']; E = []
    for ch in ((0, 1), (2, 3)):                                          # energy per 20 ms and band, and weighted
        y = x[:, ch]; y = signal.resample_poly(y, 160, 147, axis=0) if r == 44100 else y; n = 960; k = len(y)//n
        e = [(signal.sosfilt(signal.butter(4, b, 'bp', fs=SR, output='sos'), y, axis=0)[:k*n]**2).sum(1).reshape(k, n).mean(1) for b in BANDS]+[(np.stack([S.sf_k(y[:, c].copy()) for c in (0, 1)], 1)[:k*n]**2).sum(1).reshape(k, n).mean(1)]; E.append(np.stack(e))
    return E, M, x, r
def mix():
    (F, V), M, x, r = recording(); amb = db(np.median(F, 1)); hi = db(np.percentile(F, 90, axis=1)); out = ['| | '+' | '.join(NAMES)+' | whole, weighted |', '|---|'+'---|'*7, '| the field, usual | '+' | '.join(f'{v:.0f}' for v in amb)+' |', '| the field, its loudest tenth | '+' | '.join(f'{v:.0f}' for v in hi)+' |']; score = {}
    for m in M:
        if not m[1].startswith('>'): continue
        n = m[1][1:]; L = max(l['secs'] for l in LIST if l['group'] == n); a = int((m[0]+.01)*50); b = min(V.shape[1], a+max(4, int(min(L, 1.2)*50))); k = V[:, a:b]
        if k.shape[1]: score.setdefault(n, []).append((np.r_[[db(np.percentile(q, 75)) for q in k[:6]], db(k[6].max())], m[2]))
    for n in sorted(score, key=lambda n: (not n.startswith('warn'), list(S.G).index(n))): v = np.mean([q for q, _ in score[n]], 0); out.append(f'| {n} ({np.mean([d for _, d in score[n]]):.0f} m) | '+' | '.join(f'{q:.0f}'+(f' **+{q-h:.0f}**' if q-h > 3 else '') for q, h in zip(v, hi))+' |')
    p = [20*np.log10(abs(x[:, c]).max()+1e-9) for c in ((0, 1), (2, 3))]; s = 20*np.log10(abs(x[:, :2]+x[:, 2:]).max()); return out, f'Peaks: field {p[0]:.1f} dBFS, serpent {p[1]:.1f}, both together {s:.1f}. Clipped samples in the sum: {int((abs(x[:, :2]+x[:, 2:]) >= 1).sum())} of {x.shape[0]*2}.', (F, V, M)
class Seen(dict):
    def __init__(s, d): super().__init__(d); s.keys_ = set()
    def __contains__(s, k): s.keys_.add(k); return dict.__contains__(s, k)
def used(n): B._c = B.src.__globals__['_c'] = c = Seen({}); S._h.clear(); S.G[n][0](); return n, sorted(c.keys_)
def one(p): r = ton.report(p); x = ton.load(p); r['loud'] = S.loud(x); F, P = signal.welch(x, SR, nperseg=min(4096, len(x))); r['mid'] = 2**((np.log2(F[4:])*P[4:]).sum()/P[4:].sum()); return r
def listen():
    """for the owner: every kind once, ice and fire after each other, as loud against each other as in the files"""
    o, l, t = [np.zeros(SR//2)], [], .5; done = set()
    def put(g):
        nonlocal t; q = next(i for i in LIST if i['group'] == g); x = ton.load(f"{S.OUT}/{q['file']}"); done.add(g)
        if 'loop' in q: x = S.fade(x[:int(5*SR)], .2, .6)
        l.append(f'{int(t//60)}:{t%60:04.1f}  {g}{" (loop, a piece of it)" if "loop" in q else ""}'); o.extend([x, np.zeros(int(.6*SR))]); t += len(x)/SR+.6
    for q in LIST:
        g = q['group']
        if g in done: continue
        if g.endswith('_ice') or g.endswith('_fire'): b = g.rsplit('_', 1)[0]; put(b+'_ice'); put(b+'_fire')
        else: put(g)
    x = np.concatenate(o); sf.write(REAL+'/listen-serpent.wav', x*min(1, .95/abs(x).max()), SR, subtype='PCM_16'); open(REAL+'/listen-serpent.txt', 'w').write('\n'.join(l)+'\n'); y, r = sf.read(REAL+'/real.wav', always_2d=True); z = y[:, :2]+y[:, 2:]; sf.write(REAL+'/listen-field.wav', z*min(1, .97/abs(z).max()), r, subtype='PCM_16'); open(REAL+'/listen-field.txt', 'w').write('\n'.join(f'{int(m[0]//60)}:{m[0]%60:04.1f}  {m[1][1:]}' for m in json.load(open(REAL+'/real.json'))['mark'] if m[1][0] == '#')+'\n')
def main():
    table, peaks, _ = mix(); print('\n'.join(table)); print(peaks)
    if sys.argv[4:] == ['mix']: return
    P = [f"{S.OUT}/{l['file']}" for l in LIST]; ref = {k: sorted(glob.glob(f'{SND}/{k}[0-9].*')) for k in ('swing', 'dent', 'door/pound', 'hand/handsmash', 'crow/crowhit', 'weapon/thornbury', 'wheel/oak', 'raise')}
    with cf.ProcessPoolExecutor(8) as ex: use = ex.map(used, S.G); rep = list(ex.map(one, P)); rr = {k: list(ex.map(one, v)) for k, v in ref.items()}; use = dict(use); listen()
    man = {}
    for m in ('A:/ProjectBlessed/tmp/odile/manifest.json', 'A:/ProjectBlessed/tmp/marek/manifest.json', f'{W}/manifest.json'): man.update(json.load(open(m, encoding='utf8')))
    keys = sorted({k for v in use.values() for k in v}); gone = [k for k in keys if k not in man]; assert not gone, gone; assert all('publicdomain/zero' in man[k]['lic'] for k in keys)
    json.dump({k: {'item': man[k]['item'], 'file': man[k]['file']} for k in keys}, open(f'{HERE}/sources.json', 'w', encoding='utf8', newline='\n'), indent=1, ensure_ascii=False); stem = lambda k: os.path.splitext(os.path.basename(man[k]['file']))[0]
    open(REAL+'/credits.md', 'w', encoding='utf8', newline='\n').write('\n'.join(f"| {stem(k)} | {', '.join('serpent/'+n for n in S.G if k in use[n])} | {man[k].get('creator') or 'USC School of Cinematic Arts / Sunset Editorial'} | https://archive.org/details/{man[k]['item']} |" for k in keys)+'\n')
    L = ["# The serpent's sounds, measured", '', 'Made by `check_serpent.py`. Nobody has listened to them: these are numbers.', '', '## In the field', '', 'The test page in real time, the field on its own channels and the serpent on hers, both as they leave the game. dB. In bold: how far a sound stands above the loudest tenth of the field in that band, where that is more than 3 dB. The hero is at the number of metres given. Loops of hers that run meanwhile are in the numbers.', '', *table, '', peaks, '', '## The files', '', '- **loudness**: loudest twentieth of a second through the ear\'s filter, dB', '- **centre**: middle of its spectrum. Ice against fire is what tells the heads apart', '- **line**: longest time one narrow line stands 15 dB above its surroundings (a note: several hundred ms)', '- **pitch**: longest run of a clear pitch', '', '| file | length | loudness | centre | line | pitch |', '|---|---|---|---|---|---|']
    for l, r in zip(LIST, rep): L.append(f"| {l['file']}{' (loop)' if 'loop' in l else ''} | {r['sec']:.2f} s | {r['loud']:.1f} | {r['mid']:.0f} Hz | {r['line'][0]*1000:.0f} ms at {r['line'][2]:.0f} Hz | {r['voiced']*1000:.0f} ms |")
    L += ['', "Beside them, other fights' sounds: "+'; '.join(f"`{k}` {np.mean([r['loud'] for r in v]):.1f}" for k, v in rr.items() if v)+'.', '', '## What is in them', '']+[f"- `{n}`: {'; '.join(stem(k) for k in use[n])}" for n in S.G]
    open(f'{HERE}/report-serpent.md', 'w', encoding='utf8', newline='\n').write('\n'.join(L)+'\n'); print('lines over 150 ms:', [(l['file'], round(r['line'][0]*1000), round(r['line'][2])) for l, r in zip(LIST, rep) if r['line'][0] > .15] or 'none', '| pitch over 30 ms:', [l['file'] for l, r in zip(LIST, rep) if r['voiced'] > .03] or 'none'); print({k: round(float(np.mean([r['loud'] for r in v])), 1) for k, v in rr.items() if v}); print(len(keys), 'recordings')
if __name__ == '__main__': main()
