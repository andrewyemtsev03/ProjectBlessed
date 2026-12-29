"""Measures the sounds of a place that is not the shrine. python check_choir.py <work> <repo> [choir|field|glassworks|ossuary|court|ringers] -> report-<place>.md"""
from check import *
PLACE = (sys.argv[3:] or ['choir'])[0]; C = f'{ROOT}/game/vista/snd/{PLACE}'; IR = dict(choir='room_ir', field='field_ir', glassworks='hall_ir', ossuary='tomb_ir', court='canyon_ir', ringers='gallery_ir')[PLACE]
def ranks(y):
    y = y[:, 0]; step = abs(y[0]-y[-1]); st = np.abs(np.diff(y)); full = np.concatenate([y, y[:SR]]); z = np.concatenate([y[-2*SR:], y[:2*SR]]); at = np.random.default_rng(1).integers(SR//2, len(y)-SR//2, 400); out = [step, st.max(), (st < step).mean()*100]
    for n in (1024, 24000):
        J = lambda q, i: abs(db(np.sqrt((q[i-n:i]**2).mean()))-db(np.sqrt((q[i:i+n]**2).mean()))); s = J(z, 2*SR); out += [s, np.mean([J(full, i) < s for i in at])*100]
    return out
def one(d):
    x = mp3(f"{C}/{d['file']}"); loop = 'loop' in d
    if loop: a, b = [int(round(t*SR)) for t in d['loop']]; x = x[a:b]
    return dict(d, sec=len(x)/SR, ch=x.shape[1], peak=db(abs(x).max()), l=loud(x, loop), ends=max(abs(x[0]).max(), abs(x[-1]).max()), dc=abs(x.mean()), tone=tone(x.mean(1)), seam=ranks(x) if loop else None, kb=os.path.getsize(f"{C}/{d['file']}")/1024)
def far_slap():
    y, _ = sf.read(f'{C}/{IR}.wav'); q = signal.fftconvolve((y**2).sum(1), np.ones(480)/480, 'same'); k = signal.find_peaks(q, height=q.max()*.03, distance=4800)[0]; near = (y[:12000]**2).sum()/(y**2).sum(); t = tone(y.mean(1))
    return ['## The echo (`field_ir.wav`, stereo)', '', 'No room. Slaps from the far rise at '+', '.join(f'{i/SR:.2f} s ({10*np.log10(q[i]/q.max()):.0f} dB)' for i in k)+f'; {near*100:.0f} % of the energy is scatter from the ground nearby. Strongest narrow line {t[0]:.1f} dB over its octave (noise {tone(np.random.default_rng(0).standard_normal(SR*2))[0]:.1f}).', '']
def slaps():
    o = ['## The two echoes (stereo)', '', '| echo | answers after | half of its energy within | strongest narrow line (noise) |', '|---|---|---|---|']
    for g in ('canyon_ir', 'arcade_ir'):
        y, _ = sf.read(f'{C}/{g}.wav'); e = (y**2).sum(1); q = signal.fftconvolve(e, np.ones(288)/288, 'same'); k = signal.find_peaks(q, height=q.max()*.01, distance=480 if g[0] == 'a' else 3600)[0][:6]; c = np.cumsum(e)/e.sum(); o.append(f"| `{g}.wav` | "+', '.join(f'{i/SR*1000:.0f} ms ({10*np.log10(q[i]/q.max()):.0f} dB)' for i in k)+f" | {np.argmax(c > .5)/SR*1000:.0f} ms | {tone(y.mean(1))[0]:.1f} dB ({tone(np.random.default_rng(0).standard_normal(len(y)))[0]:.1f}) |")
    return o+['']
def room():
    y, _ = sf.read(f'{C}/{IR}.wav'); o = [f'## The room (`{IR}.wav`, {len(y)/SR:.1f} s, stereo)', '', '| band Hz | decay time T30, s | first 80 ms against the rest, dB |', '|---|---|---|']
    for f in (125, 250, 500, 1000, 2000, 4000, 8000):
        b = signal.sosfiltfilt(signal.butter(3, [f/2**.5, f*2**.5], 'bp', fs=SR, output='sos'), y[:, 0]); e = np.cumsum(b[::-1]**2)[::-1]; e = 10*np.log10(e/e[0]+1e-12); i, j = np.argmax(e < -5), np.argmax(e < -35); o.append(f"| {f} | {(j-i)/SR*2:.1f} | {10*np.log10((b[:3840]**2).sum()/(b[3840:]**2).sum()):.0f} |")
    t = tone(y.mean(1)); lr = np.corrcoef(y[4800:, 0], y[4800:, 1])[0, 1]; return o+['', f'Strongest narrow line {t[0]:.1f} dB over its octave (noise {tone(np.random.default_rng(0).standard_normal(SR*4))[0]:.1f}): the room holds no note. Left and right alike: {lr:.2f} (0 = wide, 1 = mono).', '']
if __name__ == '__main__':
    L = [d for d in json.load(open(f'{C}/sounds.json')) if not d.get('ir')]
    with cf.ProcessPoolExecutor(2) as ex: R = list(ex.map(one, L, chunksize=6))
    G = collections.OrderedDict(); [G.setdefault(r['group'], []).append(r) for r in R]; n = tone(np.random.default_rng(0).standard_normal(SR*30))
    o = [dict(choir='# Measured sounds of the Sunken Crypt Choir', field='# Measured sounds of the burning field', glassworks='# Measured sounds of the glassworks', ossuary='# Measured sounds of the reliquary ossuary', court='# Measured sounds of the red canyon court', ringers='# Measured sounds of the ringers’ gallery')[PLACE], '', 'Made by `check_choir.py`'+(f' ({PLACE})' if PLACE != 'choir' else '')+' from the finished mp3 files, measured as in `report.md`. LUFS: loops over their whole length, single sounds at their loudest 0.4 s.', '']+(far_slap() if PLACE == 'field' else slaps() if PLACE == 'court' else room())+['## Loop seams', '', '"rank" = percent of 400 places inside the same loop that change less than the seam does; below about 95 nobody can point at it.', '', '| loop | step at seam / largest inside | step rank | level change 21 ms (rank) | level change 0.5 s (rank) |', '|---|---|---|---|---|']
    for r in R:
        if r['seam']: s = r['seam']; o.append(f"| {r['group']} | {s[0]:.4f} / {s[1]:.4f} | {s[2]:.0f} | {s[3]:.1f} dB ({s[4]:.0f}) | {s[5]:.1f} dB ({s[6]:.0f}) |")
    o += ['', '## Groups', '', f'Line = dB by which the strongest narrow line stands over the octave around it, typical / worst moment. Plain noise {n[2]:.0f} / {n[3]:.0f}; short sounds read a few dB higher by themselves; a whistled tune reads 14 and up, all the time.', '', '| group | files | length s | ch | loudness | spread LU | peak dBFS | line |', '|---|---|---|---|---|---|---|---|']
    for g, v in G.items(): l = [r['l'] for r in v]; o.append(f"| {g} | {len(v)} | {min(r['sec'] for r in v):.2f}-{max(r['sec'] for r in v):.2f} | {v[0]['ch']} | {np.mean(l):.1f} | {max(l)-min(l):.1f} | {max(r['peak'] for r in v):.1f} | {np.median([r['tone'][2] for r in v]):.0f} / {max(r['tone'][3] for r in v):.0f} |")
    bad = [r['file'] for r in R if r['peak'] > -.1 or r['dc'] > .002 or (not r['seam'] and r['ends'] > .003)]; o += ['', f"{len(R)} sounds and the {'echo' if PLACE == 'field' else 'two echoes' if PLACE == 'court' else 'room'}, {sum(r['kb'] for r in R)/1024:.1f} MB + {os.path.getsize(f'{C}/{IR}.wav')/2**20:.1f} MB. Clipped, off-centre or with a click at an end: "+(', '.join(bad) or 'none')+'.']
    names = {d['file'] for d in json.load(open(f'{C}/sounds.json'))}; there = {f for f in os.listdir(C) if f.endswith(('.mp3', '.wav'))}; o[-1] += f' Listed but not there: {len(names-there)}; there but not listed: {len(there-names)}.'
    open(os.path.join(os.path.dirname(os.path.abspath(__file__)), f'report-{PLACE}.md'), 'w', encoding='utf8', newline='\n').write('\n'.join(o)+'\n')
