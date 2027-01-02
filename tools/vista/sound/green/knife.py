"""What the sounds out of the listener's picks are cut with (hogs.py, ground.py, fall.py, twins.py). A passage is named as the listener names it: folder and number in the media folder `sources/`, and the seconds in that file.
   ../candidates/candidates.json says which recording that is and where the file begins in it, so everything is cut from the downloads themselves (<downloads>/<key>/a.*). Nothing is synthesised."""
import sys, os, glob, json, subprocess, numpy as np, soundfile as sf
from scipy import signal
from scipy.ndimage import uniform_filter1d as u, minimum_filter1d
H = os.path.dirname(os.path.abspath(__file__)); DL = sys.argv[1]; SND = os.path.abspath(os.environ.get('GREEN_OUT') or H+'/../../../../game/vista/snd'); sys.path.insert(0, H+'/../steps')
from steps import SR, k50, lin, db, soft, shelf, under as low_, rms
C = json.load(open(H+'/../candidates/candidates.json', encoding='utf8')); _raw = {}; USED = {}
def whole(s, i):
    k, a = C[s]['from'][i-1][:2]
    if k not in _raw: x, r = sf.read(glob.glob(f'{DL}/{k}/a.*')[0], always_2d=True); x = x.mean(1); g = int(np.gcd(r, SR)); _raw[k] = signal.resample_poly(x-x.mean(), SR//g, r//g) if r != SR else x-x.mean()
    return k, a, _raw[k]
def seg(s, i, a, b, pad=0):
    """seconds a to b of file i in folder s"""
    k, o, x = whole(s, i); USED.setdefault(k, set()).add(f'{s} {i:02d}'); return x[max(0, int((o+a-pad)*SR)):int((o+b+pad)*SR)].copy()
def band(x, lo=0, hi=0, n=2):
    p = np.pad(x, 4800)
    if lo: p = signal.sosfiltfilt(signal.butter(n, lo, 'high', fs=SR, output='sos'), p)
    if hi: p = signal.sosfiltfilt(signal.butter(n, hi, 'low', fs=SR, output='sos'), p)
    return p[4800:-4800]
def speed(x, r): """faster and higher by r"""; return x if r == 1 else np.interp(np.arange(0, len(x)-1, r), np.arange(len(x)), band(x, 0, min(22000, 21000/r)) if r > 1 else x)
def fade(x, i=.002, o=.03): x = x.copy(); a, z = max(1, int(i*SR)), max(1, int(o*SR)); a = min(a, len(x)//2); z = min(z, len(x)-a); x[:a] *= np.sin(np.linspace(0, np.pi/2, a))**2; x[-z:] *= np.cos(np.linspace(0, np.pi/2, z))**2; return x
def shape(x, P): """[(second, dB) ..]"""; t, g = zip(*P); return x*lin(np.interp(np.arange(len(x))/SR, t, g))
def at(x, d): """its loudest twentieth of a second at d"""; return x*lin(d-k50(x))
def add(*L):
    """(sound, second, dB): each is first brought to the same loudness"""
    L = [(at(x, -20+g), int(t*SR)) for x, t, g in L]; y = np.zeros(max(len(x)+t for x, t in L))
    for x, t in L: y[t:t+len(x)] += x
    return y
def quiet(x, much=12):
    """what runs on behind it is let down, not cut away"""
    f, t, S = signal.stft(x, SR, nperseg=1024, noverlap=768); P = abs(S)**2; n = np.percentile(u(P, 9, axis=1), 12, axis=1, keepdims=True)*2.2; g = np.maximum(1-n/np.maximum(P, 1e-15), 0)**.5; g = u(u(g, 3, axis=1), 3, axis=0); y = signal.istft(S*np.maximum(g, lin(-much)), SR, nperseg=1024, noverlap=768)[1]; return np.pad(y, (0, max(0, len(x)-len(y))))[:len(x)]
def flat(x, top=5, lo=230):
    """nothing rings on: a line that stands `top` dB out of what lies beside it, above lo Hz, is let down to that"""
    from scipy.ndimage import median_filter
    f, t, S = signal.stft(np.pad(x, (0, 2048)), SR, nperseg=2048, noverlap=1536); P = abs(S)+1e-9; m = median_filter(P, size=(23, 1)); g = np.minimum(1, m*lin(top)/P); g[f < lo] = 1; return signal.istft(S*g, SR, nperseg=2048, noverlap=1536)[1][:len(x)]
def longer(x, P, w=480, stray=.009):
    """time drawn out, pitch kept: P = [(second in the new one, second in the old one) ..]. For air only: short pieces over one another, each from a little beside its place, or the air would hold a note"""
    h = w//4; W = np.hanning(w); N = int(P[-1][0]*SR); y = np.zeros(N+w); q = np.zeros(N+w); x = np.pad(x, (w, 2*w)); a, b = zip(*P); R = np.random.default_rng(7)
    for o in range(0, N, h):
        t = o/SR; s = np.interp(t, a, b); i = int((s+(R.uniform(-stray, stray) if s-np.interp(t-.01, a, b) < .0095 else 0))*SR)+w-w//2; y[o:o+w] += x[i:i+w]*W; q[o:o+w] += W
    return (y/np.maximum(q, .2))[w//2:w//2+N]
def limit(x, top=.9):
    w = int(.004*SR)|1; return x*u(minimum_filter1d(np.minimum(1, top/np.maximum(abs(x), 1e-9)), 2*w+1), w)
def even(x, sec=.25, much=.7):
    """a bed without swells of its own: its slow rise and fall is taken out by so much"""
    e = np.sqrt(np.maximum(u(x**2, int(sec*SR), mode='nearest'), 1e-12)); m = np.median(e); return x*u((m/np.maximum(e, .05*m))**much, int(sec*SR/4))
def wav(x, way, loud, top=.9):
    """into the game: its loudest twentieth at `loud`"""
    x = limit(at(x, loud), top); p = f'{SND}/{way}.wav'; os.makedirs(os.path.dirname(p), exist_ok=True); sf.write(p, x, SR, subtype='PCM_16'); return len(x)/SR
def mp3(x, way, q='3'):
    p = f'{SND}/{way}'; os.makedirs(os.path.dirname(p), exist_ok=True); sf.write(p+'.wav', x, SR, subtype='PCM_16'); import imageio_ffmpeg
    subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(), '-v', 'error', '-y', '-i', p+'.wav', '-map_metadata', '-1', '-c:a', 'libmp3lame', '-q:a', q, p+'.mp3'], check=True); os.remove(p+'.wav')
def lufs(x):
    """over its whole length, for a bed"""
    b, a = [1.53512485958697, -2.69169618940638, 1.19839281085285], [1., -1.69065929318241, .73248077421585]; y = signal.lfilter([1., -2., 1.], [1., -1.99004745483398, .99007225036621], signal.lfilter(b, a, x)); return float(-.691+10*np.log10((y[SR//4:]**2).mean()+1e-12))
def used(part):
    """which recordings went into it: used.json, and a line each in CREDITS.md"""
    p = H+'/used.json'; U = json.load(open(p)) if os.path.exists(p) else {}; U[part] = {k: sorted(v) for k, v in sorted(USED.items())}; open(p, 'w', newline='\n').write(json.dumps(U, indent=1)+'\n')
    S = {**json.load(open(H+'/../real/sources.json', encoding='utf8')), **json.load(open(H+'/../candidates/sources.json', encoding='utf8'))}; L = ['# Out of the listener\'s picks: whose recordings these are', '', 'Cut and layered by `tools/vista/sound/green/`. All are Creative Commons Zero 1.0 (public domain), said so on their own pages when they were fetched (2027-01-02); nothing is synthesised.', '', '| used for | recording | author | picked from |', '|---|---|---|---|']
    for q, K in U.items():
        for k, v in K.items(): s = S.get(k, {}); L.append(f"| {q} | [{(s.get('title') or s.get('file', k)).split('/')[-1]}]({s.get('page') or 'https://archive.org/details/'+str(s.get('item'))}) | {s.get('by') or 'USC School of Cinematic Arts / Sunset Editorial'} | {', '.join(v)} |")
    open(H+'/CREDITS.md', 'w', encoding='utf8', newline='\n').write('\n'.join(L)+'\n')
