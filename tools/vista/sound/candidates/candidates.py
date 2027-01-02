"""SOURCES BEFORE CUTS: for every sound the listener sent back, what there is to make it from, laid out untouched, so that the listener picks the recording first and only then something is cut.
   python -I candidates.py <folder of the downloads> - list   ->  design/SOUND-SOURCES.md alone, no sound is written
   python -I candidates.py <folder of the downloads> <where to> [sound ...]   ->  <where to>/<sound>/01-<name>.wav .. and LIST.md, and design/SOUND-SOURCES.md
   Every file is ONE unbroken passage of ONE recording, in mono. Nothing is filtered, cleaned or layered; only its level is set, so that one can be compared with the next. The table is candidates.json; credits: ../real/sources.json, sources.json here. All CC0."""
import sys, os, glob, json, re, concurrent.futures as cf, numpy as np, soundfile as sf
from scipy import signal
H = os.path.dirname(os.path.abspath(__file__)); _a = sys.argv; sys.path.insert(0, H+'/../steps'); from steps import k50, lin, SR
DL, TO = _a[1:3]; C = json.load(open(H+'/candidates.json', encoding='utf8')); S = {**json.load(open(H+'/../real/sources.json', encoding='utf8')), **json.load(open(H+'/sources.json', encoding='utf8'))}
NB = 'FIRST CHOICE is a guess from pictures of the sound and from its page, not a judgement: nobody has heard these yet.'
title = lambda k: (S[k].get('title') or S[k]['file'].split('/')[-1]).strip(); by = lambda k: S[k].get('by') or 'USC School of Cinematic Arts / Sunset Editorial'; page = lambda k: S[k].get('page') or 'https://archive.org/details/'+S[k]['item']
def one(j):
    s, i, (k, a, b, name, note) = j; p = glob.glob(f'{DL}/{k}/a.*')[0]; I = sf.info(p); b = min(b or 1e9, I.duration)
    if TO == '-': return f'{i+1:02d}-{name}.wav', I.duration, a, b
    x, r = sf.read(p, always_2d=True, start=int(a*I.samplerate), stop=int(b*I.samplerate)); x = x.mean(1); g = np.gcd(r, SR); x = signal.resample_poly(x-x.mean(), SR//g, r//g) if r != SR else x-x.mean()
    x = x*min(lin(-20-k50(x)), .9/abs(x).max()); n = int(.01*SR); x[:n] *= np.linspace(0, 1, n); x[-n:] *= np.linspace(1, 0, n); f = f'{i+1:02d}-{name}.wav'; sf.write(f'{TO}/{s}/{f}', x, SR, subtype='PCM_16'); return f, I.duration, a, b
if __name__ == '__main__':
    ask = list(C) if TO == '-' else _a[3:] or list(C)
    for s in ask if TO != '-' else []:
        os.makedirs(f'{TO}/{s}', exist_ok=True)
    J = [(s, i, t) for s in ask for i, t in enumerate(C[s]['from'])]
    with cf.ProcessPoolExecutor(6) as ex: R = list(ex.map(one, J))
    for s in ask if TO != '-' else []:  # nothing is deleted here: what lies there and is not in the table any more is only named
        old = sorted({os.path.basename(p) for p in glob.glob(f'{TO}/{s}/[0-9][0-9]-*.wav')}-{f'{i+1:02d}-{t[3]}.wav' for i, t in enumerate(C[s]['from'])}); old and print('left over, to be removed by hand:', s, old)
    D = {}
    for (s, i, t), (f, L, a, b) in zip(J, R): D.setdefault(s, []).append(f"| `{f}` | {t[4]} | {'all of it' if a < .05 and b > L-.05 else f'{a:g} to {b:.0f} s'}, {b-a:.0f} s | [{title(t[0])}]({page(t[0])}), {by(t[0])} | `{t[0]}` |")
    head = '| file | what is on it | of the recording | recording, author (all CC0) | key |\n|---|---|---|---|---|\n'; text = {s: f"{C[s]['for']}\n\nHeard as: {C[s]['heard']}  \nWanted: {C[s]['wanted']}  \nFailed already, not here again: {C[s]['failed']}\n\n{head}"+'\n'.join(D[s])+'\n' for s in ask}
    for s in ask if TO != '-' else []: open(f'{TO}/{s}/LIST.md', 'w', encoding='utf8', newline='\n').write(f'# {s}\n\n{NB}\n\n'+text[s])
    if set(ask) == set(C): open(H+'/../../../../design/SOUND-SOURCES.md', 'w', encoding='utf8', newline='\n').write("# Sources to choose from\n\nFor every sound the listener sent back, recordings it could be made from, untouched: each file is one unbroken passage in mono, only its level set. The listener picks the recording, then it is cut. Made by `tools/vista/sound/candidates/candidates.py`; the files lie in the Director's media folder under `sources/<sound>/`, not in the repository. "+NB+"\n\n"+'\n'.join(f'## {s}\n\n{text[s]}' for s in C))
    print(len(R), 'files,', round(sum(b-a for _, _, a, b in R)/60, 1), 'minutes'); [print(f'  {s}: {len(D[s])}') for s in D]
