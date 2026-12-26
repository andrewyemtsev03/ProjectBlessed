"""Measures the finished sounds. python check.py <work folder> <repo root>   -> report.md next to this file, pictures in the work folder"""
import os; os.environ.setdefault("OPENBLAS_NUM_THREADS", "1")   # small footprint: other programs share this machine
import sys, json, io, subprocess, collections, concurrent.futures as cf
import numpy as np, soundfile as sf, pyloudnorm, imageio_ffmpeg
from scipy import signal; from scipy.ndimage import median_filter
W, ROOT = sys.argv[1], sys.argv[2]; SR = 48000; S = f'{ROOT}/game/vista/snd'; U = f'{ROOT}/unreal/Source/shrine/snd'; FF = imageio_ffmpeg.get_ffmpeg_exe(); db = lambda v: 20*np.log10(max(float(v), 1e-9)); m_ = pyloudnorm.Meter(SR)
def mp3(p): b = subprocess.run([FF, '-v', 'error', '-i', p, '-f', 'wav', '-c:a', 'pcm_f32le', '-ar', str(SR), '-'], capture_output=True, check=True).stdout; return sf.read(io.BytesIO(b), always_2d=True)[0]
def loud(x, loop):
    n = int(.4*SR); x = np.pad(x, ((0 if loop else n,)*2, (0, 0)))
    for f in m_._filters.values(): x = f.apply_filter(x)
    if loop: return -.691+10*np.log10((x[SR//2:]**2).mean(0).sum())
    c = np.cumsum(np.vstack([np.zeros((1, x.shape[1])), x**2]), 0); return -.691+10*np.log10(((c[n:]-c[:-n])/n).sum(1).max()+1e-12)
def tone(x, nf=8192):
    """dB by which the strongest narrow line stands over the octave around it: over the whole sound, and typical / worst third of a second"""
    nf = min(nf, len(x)); F, T, P = signal.spectrogram(x, SR, nperseg=nf, noverlap=nf//2); e = np.geomspace(110, 9000, 110); c = np.sqrt(e[1:]*e[:-1]); B = 10*np.log10(np.array([P[max(0, np.searchsorted(F, a)-1):np.searchsorted(F, b)+1].mean(0) for a, b in zip(e, e[1:])])+1e-15)
    pr = lambda v: v-median_filter(v, 17, mode='nearest'); l = pr(10*np.log10((10**(B/10)).mean(1))); f = np.array([pr(B[:, i]).max() for i in range(B.shape[1])]); return l.max(), c[l.argmax()], np.median(f), np.percentile(f, 95)
def one(d):
    x = mp3(f"{S}/{d['file']}"); stem = d['file'][:-4]; w, r = sf.read(f'{U}/{stem}.wav', always_2d=True); assert r == SR; o = dict(d); loop = 'loop' in d; o['ch'] = w.shape[1]
    if loop: a, b = [int(round(t*SR)) for t in d['loop']]; whole, x = x, x[a:b]; assert b-a == len(w), (b-a, len(w))
    o.update(sec=len(w)/SR, peak=db(abs(x).max()), wpeak=db(abs(w).max()), l=loud(x, loop), wl=loud(w, loop), kb=os.path.getsize(f"{S}/{d['file']}")/1024, mb=os.path.getsize(f'{U}/{stem}.wav')/1e6, dc=abs(w.mean()), ends=max(abs(w[0]).max(), abs(w[-1]).max()), tone=tone(x.mean(1)))
    if loop:
        o['seam'] = {}
        for kind, y in (('mp3', x), ('wav', w)):
            y = y.mean(1) if y.shape[1] == 1 else y[:, 0]; step = abs(y[0]-y[-1]); st = np.abs(np.diff(y)); z = np.concatenate([y[-4*SR:], y[:4*SR]]); full = np.concatenate([y, y[:SR]])
            # spectrum change and level change across the seam, ranked among the same measure at 400 other places in the loop
            def jump(q, i, n): A, B = [np.log(np.abs(np.fft.rfft(v*np.hanning(n)))[4:n//4]+1e-6) for v in (q[i-n:i], q[i:i+n])]; g = lambda v: np.convolve(v, np.ones(9)/9, 'same'); return np.abs(g(A)-g(B)).mean(), abs(db(np.sqrt((q[i-n:i]**2).mean()))-db(np.sqrt((q[i:i+n]**2).mean())))
            at = np.random.default_rng(1).integers(SR//2, len(y)-SR//2, 400); r = {}
            for n, lab in ((1024, '21ms'), (24000, '500ms')): J = np.array([jump(full, i, n) for i in at]); s = jump(z, 4*SR, n); r[lab] = (s[1], (J[:, 1] < s[1]).mean()*100, (J[:, 0] < s[0]).mean()*100)
            o['seam'][kind] = (step, (st < step).mean()*100, st.max(), r)
        n = SR//10; q = whole[:, 0]; o['shift'] = db(np.sqrt(np.mean((q[a-n:a]-q[b-n:b])**2))/np.sqrt(np.mean(q[a-n:a]**2)))
    return o
if __name__ == '__main__':
    L = json.load(open(f'{S}/sounds.json'))
    with cf.ProcessPoolExecutor(2) as ex: R = list(ex.map(one, L, chunksize=4))
    G = collections.OrderedDict(); [G.setdefault(r['group'], []).append(r) for r in R]; out = ['# Measured sounds of the Vista', '', 'Made by `check.py` from the finished files. Loudness: LUFS, loops over their whole length, single sounds at their loudest 0.4 s.', '', '## Loops: is the seam clean?', '', '"rank" = percent of 400 random places inside the same loop that change *less* than the seam does. A seam nobody can point at ranks anywhere below about 95.', '', '| loop | file | step at seam | largest step inside | step rank | level change 21 ms (rank) | level change 0.5 s (rank) | spectrum change rank 21 ms / 0.5 s |', '|---|---|---|---|---|---|---|---|']
    for r in R:
        for k, (st, rk, mx, j) in r.get('seam', {}).items(): out.append(f"| {r['group']} | {k} | {st:.4f} | {mx:.4f} | {rk:.0f} | {j['21ms'][0]:.1f} dB ({j['21ms'][1]:.0f}) | {j['500ms'][0]:.1f} dB ({j['500ms'][1]:.0f}) | {j['21ms'][2]:.0f} / {j['500ms'][2]:.0f} |")
    out += ['', 'Mp3 loops carry 0.4 s of extra sound on both sides. The two places the player jumps between differ by (dB relative to the sound itself): '+', '.join(f"{r['group']} {r['shift']:.0f}" for r in R if 'shift' in r)+'.', '', '## Is anything pitched?', '', 'dB by which the strongest narrow line stands over the octave around it: whole sound / typical moment / worst 5 %% of moments. White noise measured the same way: %.1f / %.1f / %.1f. The rejected whistling recordings "Cold Arctic wind" and "Big Cold Winter Wind" are the yardstick for a melody you can hear.' % tuple(tone(np.random.default_rng(0).standard_normal(SR*30))[i] for i in (0, 2, 3)), '', '| sound | whole | at | typical | worst 5 % |', '|---|---|---|---|---|']
    row = lambda n, t: out.append(f'| {n} | {t[0]:.1f} | {t[1]:.0f} Hz | {t[2]:.1f} | {t[3]:.1f} |')
    for r in R:
        if r['group'].startswith(('wind', 'fire_roar')) or r['group'] == 'fire': row(r['file'], r['tone'])
    for k in ('w_arctic', 'w_winter'): x = mp3(f'{W}/dl/{k}.wav'); row('rejected: '+k, tone(x.mean(1)))
    out += ['', '## Groups', '', '| group | files | length s | loudness | spread LU | highest peak dBFS | line: typical / worst |', '|---|---|---|---|---|---|---|']
    for g, v in G.items(): l = [r['l'] for r in v]; out.append(f"| {g} | {len(v)} | {min(r['sec'] for r in v):.2f}-{max(r['sec'] for r in v):.2f} | {np.mean(l):.1f} | {max(l)-min(l):.1f} | {max(r['peak'] for r in v):.1f} | {np.median([r['tone'][2] for r in v]):.0f} / {max(r['tone'][3] for r in v):.0f} |")
    out += ['', '## Every file', '', '| file | s | ch | mp3 peak | mp3 LUFS | wav peak | wav LUFS | mp3 kB | wav MB |', '|---|---|---|---|---|---|---|---|---|']+[f"| {r['file'][:-4]} | {r['sec']:.2f} | {r['ch']} | {r['peak']:.1f} | {r['l']:.1f} | {r['wpeak']:.1f} | {r['wl']:.1f} | {r['kb']:.0f} | {r['mb']:.2f} |" for r in R]
    out += ['', f"Mp3 total {sum(r['kb'] for r in R)/1024:.1f} MB, wav total {sum(r['mb'] for r in R):.0f} MB."]
    bad = [r['file'] for r in R if r['peak'] > -.1 or r['dc'] > .002 or ('loop' not in r and r['ends'] > .003)]; out.append('Clipped, off-centre or with a click at an end: '+(', '.join(bad) or 'none')+'.')
    open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'report.md'), 'w', encoding='utf8', newline='\n').write('\n'.join(out)+'\n')
