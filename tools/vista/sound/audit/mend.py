"""Small faults in finished files, mended in place: python tools/vista/sound/audit/mend.py      A second run finds nothing to do. Whoever makes one of these files again with its own recipe has to run this once more.
   - a file that does not begin at silence clicks: its first half millisecond fades in (measure.py: start > .04). Only wav files: an mp3 would have to be coded a second time
   - brothers that differ by more than 3 dB from the middle of them are brought to it, never above -1 dBFS (LEVEL)
   - silence of more than a second at the end is cut away: it holds a voice of the desk for nothing"""
import json, os, re, numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__)); SND = os.path.abspath(HERE+'/../../../../game/vista/snd'); M = json.load(open(HERE+'/measured.json')); LEVEL = ('fight/weapon/pistolset', 'fight/weapon/mawdry', 'fight/weapon/mawfeed', 'fight/weapon/mawbreak'); done = 0
for f, q in M.items():
    if not f.endswith('.wav') or f.startswith('place/shore/old/'): continue
    x, r = sf.read(f'{SND}/{f}', always_2d=True); y = x.copy(); what = []; g = re.sub(r'\d+\.wav$', '', f); p = abs(x).max()
    if abs(x[0]).max() > .04*p: n = int(.0005*r); y[:n] *= (.5-.5*np.cos(np.pi*np.arange(n)/n))[:, None]; what.append(f'fades in (began at {abs(x[0]).max()/p:.0%} of its peak)')
    if g in LEVEL:
        k = [M[h]['k50'] for h in M if re.sub(r'\d+\.wav$', '', h) == g]; want = float(np.median(k)); d = min(want-q['k50'], -1-20*np.log10(p))
        if abs(d) > .5: y *= 10**(d/20); what.append(f'{d:+.1f} dB')
    if q['tail'] > 1.05 and '_ir' not in f and not q.get('seam'):
        n = min(len(y), int((q['sec']-q['tail']+.15)*r)); y = y[:n]; m = int(.05*r); y[-m:] *= np.linspace(1, 0, m)[:, None]; what.append(f'{(len(x)-n)/r:.2f} s of silence cut')
    if what: sf.write(f'{SND}/{f}', y, r, subtype=sf.info(f'{SND}/{f}').subtype); done += 1; print(f, '; '.join(what))
print(done, 'mended')
