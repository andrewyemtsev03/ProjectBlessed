"""Makes the sounds of the Lost Shore itself: python tools/vista/shore-snd/build_place.py [group ...]      Nothing is fetched. Recipes: place.py. Writes game/vista/snd/place/shore/*.mp3, sounds.json (group, loudness, loop points: as in every place of js/sound.js) and CREDITS.md. (a minute)"""
import os, sys; os.environ.setdefault('OPENBLAS_NUM_THREADS', '1'); sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import kit as K, place as P, json, re, subprocess, tempfile, numpy as np, soundfile as sf, concurrent.futures as cf
from scipy import signal
SEA = ('surf', 'surf_edge', 'cave_surf', 'run_up', 'draw_back', 'rock_slap')      # recorded, made by sea.py: never written from here. Nor is cave_drip: real drops, by ../sound/real/real.py. `build_place.py -` writes only the lists and CREDITS.md
OUT = K.SND+'/place/shore'; SR = K.SR; B = K.B; PAD = B.PAD
def loud(x, loop):
    """LUFS: a loop over its whole length, a single sound at its loudest .4 s. (Not build.py's: it lets the ear's filter run across the channels and not along the time.)"""
    x = x.reshape(len(x), -1); n = int(.4*SR); x = np.concatenate([x[-SR:], x]) if loop else np.pad(x, ((0, max(0, n-len(x))), (0, 0)))
    for f in B._m._filters.values(): x = f.passband_gain*signal.lfilter(f.b, f.a, x, axis=0)
    if loop: return float(-.691+10*np.log10((x[SR:]**2).mean(0).sum()))
    c = np.cumsum(np.vstack([np.zeros((1, x.shape[1])), x**2]), 0); return float(-.691+10*np.log10(((c[n:]-c[:-n])/n).sum(1).max()+1e-12))
def calm(x):
    """a ring may be cut anywhere: where it changes least from one moment to the next, so that not even a drop falls on the seam"""
    n = len(x); best = None
    def spec(c, i, N): z = np.abs(np.fft.rfft(c[(i+np.arange(N)) % n]*np.hanning(N)))**2; e = np.unique(np.geomspace(4, N//4, 24).astype(int)); v = 10*np.log10(np.add.reduceat(z, e)[:-1]/np.diff(e)+1e-12); return np.maximum(v, v.max()-45)          # what lies deeper than that is not heard
    for i in np.linspace(0, n, 240, endpoint=False).astype(int):
        d = max(np.abs(spec(c, i-N, N)-spec(c, i, N)).mean()/w for c in x.T for N, w in ((1024, 3.), (8192, 1.5)))
        if best is None or d < best[0]: best = (d, i)
    return np.roll(x, -best[1], 0)
def save(x, stem, loop):
    y = np.concatenate([x[-int(PAD*SR):], x, x[:int(PAD*SR)]]) if loop else x; t = f'{tempfile.gettempdir()}/shore-{stem}.wav'; sf.write(t, y, SR, subtype='PCM_24'); subprocess.run([B.FF, '-v', 'error', '-y', '-i', t, '-map_metadata', '-1', '-c:a', 'libmp3lame', '-q:a', '4' if loop else '3', f'{OUT}/{stem}.mp3'], check=True); os.remove(t)
def make(j):
    j, i = j; loop = j < len(P.LOOPS); name, fn = (P.LOOPS+P.SHOTS)[j][:2]; K.CUTS.used.clear()
    # a loop: -22 LUFS over its whole length, a single sound: -20 at its loudest .4 s; peaks never over -2.5 dB, taken down before they come and not bent
    x = calm(fn()) if loop else K.hp(fn(i, K.R(12000+sum(map(ord, name))*7+i*13)), 35); want = -22 if loop else -20
    for _ in range(10):
        x = x*K.lin(want-loud(x, loop)); p = abs(x).reshape(len(x), -1).max(1)
        if p.max() <= .75: break
        w = int(.004*SR)|1; m = 'wrap' if loop else 'nearest'; g = K.uniform_filter1d(K.minimum_filter1d(np.minimum(1, .74/np.maximum(p, 1e-9)), 2*w+1, mode=m), w, mode=m); x = (x.T*g).T
    if not loop: x = K.fade(x, .0006, .01)
    stem = f'{name}_loop' if loop else f'{name}_{i+1:02d}'; save(x, stem, loop); d = {'file': stem+'.mp3', 'group': name, 'lufs': round(loud(x, loop), 1)}
    if loop: d['loop'] = [PAD, PAD+len(x)/SR]
    return d, sorted(K.CUTS.used)
if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True); names = [q[0] for q in P.LOOPS+P.SHOTS]; ask = [n for n in sys.argv[1:] or names if n not in SEA+('cave_drip',)]; jobs = [(j, i) for j, q in enumerate(P.LOOPS+P.SHOTS) if q[0] in ask for i in range(1 if j < len(P.LOOPS) else q[2])]
    with cf.ProcessPoolExecutor(os.cpu_count()) as ex: made = list(ex.map(make, jobs))
    J = OUT+'/sounds.json'; U = K.HERE+'/used-place.json'; old = json.load(open(J)) if os.path.exists(J) else []; use = json.load(open(U)) if os.path.exists(U) else {}; C = OUT+'/CREDITS.md'; foot = '<!-- sea -->'+open(C, encoding='utf8').read().split('<!-- sea -->')[1]; use.update({d['file']: u for d, u in made}); L = sorted([d for d in old if d['group'] not in ask and d['group'] in names]+[d for d, _ in made], key=lambda d: (names.index(d['group']), d['file']))
    open(J, 'w', newline='\n').write('[\n'+',\n'.join(' '+json.dumps(d) for d in L)+'\n]\n'); use = {d['file']: use[d['file']] for d in L if d['file'] in use}; open(U, 'w', newline='\n').write('{\n'+',\n'.join(f' {json.dumps(f)}: {json.dumps(u)}' for f, u in use.items())+'\n}\n')
    grp = {}
    for f, ks in use.items():
        if re.sub(r'_(\d+|loop)\.mp3$', '', f) in SEA: continue
        for k in ks: g = grp.setdefault(re.sub(r'(?<=\D)_?\d+$', '', k), [set(), set()]); g[0].add(k); g[1].add(re.sub(r'_(\d+|loop)\.mp3$', '', f))
    open(C, 'w', encoding='utf8', newline='\n').write('# Sound credits: the Lost Shore, the place itself\n\nCut, slowed and layered for Project Blessed from the finished recordings of this project named below (recipes: `tools/vista/shore-snd/place.py`; the exact files of each sound: `used-place.json` there). No synthesis, nothing from a game. **The sea itself (`surf`, `surf_edge`, `run_up`, `draw_back`, `rock_slap`, `cave_surf`) is recorded: its five recordings stand at the foot of this page.** Every one of those was itself cut from recordings marked Creative Commons 0 (https://creativecommons.org/publicdomain/zero/1.0/); who recorded them, with links, stands in the credits of its folder. No credit is asked for. (`far_call`, and `cave_drip` also pass through two of the project\'s own echoes, `field/field_ir.wav` and `ossuary/tomb_ir.wav`.)\n\n| from `game/vista/snd/` | used in | recorded by |\n|---|---|---|\n'+'\n'.join(f"| {g} ({len(a)}) | {', '.join(sorted(b))} | [{os.path.dirname(g) or 'snd'}/CREDITS.md](../../{os.path.dirname(g)+'/' if os.path.dirname(g) else ''}CREDITS.md) |" for g, (a, b) in sorted(grp.items()))+'\n\n'+foot); print(len(made), 'files made,', len(L), 'in the list')
