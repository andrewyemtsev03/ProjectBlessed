"""Measures every sound file of the game: python tools/vista/sound/audit/measure.py [--write]      four minutes the first time; what has not changed since is remembered in the temp folder.
   Writes measured.json here (--write). What the numbers mean and which are faults: table.mjs"""
import os, sys; os.environ['OPENBLAS_NUM_THREADS'] = '1'; HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE+'/../../../..'); sys.path.insert(0, HERE+'/../fight'); import ton, json, glob, hashlib, tempfile, numpy as np, soundfile as sf, pyloudnorm, concurrent.futures as cf; from scipy import signal
SND = ROOT+'/game/vista/snd'; SR = 48000; M = pyloudnorm.Meter(SR); BANDS = [(40, 200), (200, 800), (800, 3000), (3000, 15000)]
def ear(x):
    for f in M._filters.values(): x = f.passband_gain*signal.lfilter(f.b, f.a, x, axis=0)
    return x
def top(k, s): n = int(s*SR); k = np.pad(k, ((0, max(0, n-len(k))), (0, 0))); c = np.cumsum(np.r_[0, (k**2).sum(1)]); return -.691+10*np.log10((c[n:]-c[:-n]).max()/n+1e-12)
LOOPS = {}
for j in glob.glob(SND+'/**/sounds.json', recursive=True):
    for l in json.load(open(j)):
        if 'loop' in l: LOOPS[os.path.relpath(os.path.join(os.path.dirname(j), l['file']), SND)] = l['loop']
def one(n):
    raw, r = sf.read(f'{SND}/{n}', always_2d=True); ch = raw.shape[1]; x = signal.resample_poly(raw, 160, 147, axis=0) if r == 44100 else raw if r == SR else signal.resample_poly(raw, SR, r, axis=0); lp = LOOPS.get(n); whole = x
    if lp: a, b = [int(round(t*SR)) for t in lp]; x = x[a:min(b, len(x))]
    p = abs(raw).max(1); k = ear(x); m = x.mean(1); q = dict(sec=len(x)/SR, ch=ch, rate=r, peak=20*np.log10(p.max()+1e-9), clip=int(sum(len(s) >= 3 for s in np.split(np.flatnonzero(p > .9995), np.flatnonzero(np.diff(np.flatnonzero(p > .9995)) > 1)+1))), dc=float(abs(raw.mean(0)).max()), k50=float(top(k, .05)), k400=float(top(k, .4)), lufs=float(-.691+10*np.log10((k**2).mean(0).sum()+1e-12)), loop=bool(lp))
    e = np.sqrt(np.convolve(m**2, np.ones(96)/96, 'same')); on = np.flatnonzero(e > e.max()*10**(-40/20)); q['head'] = float(on[0]/SR); q['tail'] = float((len(m)-on[-1])/SR); hot = np.flatnonzero(e > .5*e.max()); q['attack'] = float(hot[0]/SR)
    # a click at an end: the file begins or stops away from silence, beside its own peak
    q['start'] = float(p[0]/(p.max()+1e-9)); q['stop'] = float(p[-1]/(p.max()+1e-9)); d = np.abs(np.diff(m)); q['step'] = float(max(d[:48].max(initial=0), 0)/(d.max()+1e-9)) if len(d) > 48 else 0
    if lp: s = max(abs(whole[a, c]-whole[min(b, len(whole))-1, c]) for c in range(ch)); q['seam'] = float(s/(np.abs(np.diff(whole[a:b, 0])).mean()+1e-9))
    f, P = signal.welch(m, SR, nperseg=min(4096, len(m))); t = P[(f >= 40) & (f < 15000)].sum()+1e-20; q['band'] = [float(P[(f >= a) & (f < b)].sum()/t) for a, b in BANDS]; g = (f >= 60) & (f < 16000); q['centre'] = float((f[g]*P[g]).sum()/(P[g].sum()+1e-20))
    y = m[:8*SR]; L = ton.lines(y); q['line'], q['hz'] = (float(L[0][0]), float(L[0][2])) if L else (0., 0.); q['pitch'] = float(ton.voiced(y)[0]); return n, q
def main():
    fs = sorted(os.path.relpath(p, SND) for e in ('mp3', 'wav') for p in glob.glob(f'{SND}/**/*.{e}', recursive=True)); C = tempfile.gettempdir()+'/snd-audit.json'; had = json.load(open(C)) if os.path.exists(C) else {}; key = {n: hashlib.sha1(open(f'{SND}/{n}', 'rb').read()+str(LOOPS.get(n)).encode()+open(__file__, 'rb').read()).hexdigest() for n in fs}; todo = [n for n in fs if key[n] not in had]
    with cf.ProcessPoolExecutor(os.cpu_count()) as ex:
        for i, (n, q) in enumerate(ex.map(one, todo, chunksize=8)):
            had[key[n]] = q
            if i % 400 == 399: json.dump(had, open(C, 'w'))
    had = {key[n]: had[key[n]] for n in fs}; json.dump(had, open(C, 'w')); out = {n: {k: (round(v, 4) if isinstance(v, float) else [round(a, 3) for a in v] if isinstance(v, list) else v) for k, v in had[key[n]].items()} for n in fs}
    if '--write' in sys.argv: open(HERE+'/measured.json', 'w', newline='\n').write('{\n'+',\n'.join(f'{json.dumps(n)}:{json.dumps(q, separators=(",", ":"))}' for n, q in out.items())+'\n}\n')
    print(len(fs), 'files,', len(todo), 'measured now')
if __name__ == '__main__': main()
