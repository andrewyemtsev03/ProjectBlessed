"""Measures every sound of the dinosaurs beside sounds of the project that are known not to be musical, and beside its bell, which is: python tools/vista/shore-snd/check_shore.py [name ...] [--write] [--pictures folder]      name: runner, surf, flyer, club, tyrant or one sound; none: all of them
   --write puts the tables into design/shore/SOUNDS.md, between its two marks, and the credits beside the sounds. Ends with 1 when a file is missing, clips, clicks at an end, misses its loudness or sings more than the project's own dry sounds do. (30 s)"""
import os; os.environ.setdefault('OPENBLAS_NUM_THREADS', '1')          # one core each: they are measured side by side
import kit, runner, surf, flyer, club, tyrant, ton, json, hashlib, tempfile, glob, os, sys, re, numpy as np, soundfile as sf, concurrent.futures as cf
from scipy import signal; from scipy.ndimage import median_filter
from kit import SND, OUT, SR
LIST = runner.LIST+surf.LIST+flyer.LIST+club.LIST+tyrant.LIST
# what stands beside them: dry bone, the Beast (its voice too), sand, water, wood. And the only thing here that may ring
DRY = ['ossuary/bone_shift', 'ossuary/bone_collapse', 'ossuary/step_bone_snap', 'scorpion/warn_', 'scorpion/hurt', 'scorpion/jaws', 'scorpion/growl', 'scorpion/rake_', 'court/fall_drift', 'choir/fall_water']; BELL = ['fight/toll', 'fight/tollc', 'fight/fall']
def one(p):
    x = ton.load(p); raw, sr = sf.read(p, always_2d=True); L = ton.lines(x); q = dict(sec=len(raw)/sr, peak=20*np.log10(abs(raw).max()+1e-9), loud=kit.loud(x), clip=int((abs(raw) > .999).sum()), ends=float(max(abs(raw[0]).max(), abs(raw[-1]).max())), dc=float(abs(raw.mean())))
    f, P = signal.welch(x, SR, nperseg=min(4096, len(x)), noverlap=min(4096, len(x))*3//4); b = (f >= 60) & (f < 16000); q['centre'] = float((f[b]*P[b]).sum()/P[b].sum())
    # flatness of each moment, 120 to 8000 Hz, after its colour is taken out (each line over the average of the half octave round it): deep or bright does not count, only whether lines stand in it. Moments that are heard, louder ones counting more. Noise .56, a tone towards 0
    F, _, S = signal.stft(x, SR, nperseg=4096, noverlap=3072); S = abs(S)**2+1e-14; lo, hi = np.searchsorted(F, F/1.19), np.searchsorted(F, F*1.19)+1; hi = np.minimum(hi, len(F)); C = np.vstack([np.zeros((1, S.shape[1])), np.cumsum(S, 0)]); c = (F >= 120) & (F < 8000); W = S/((C[hi]-C[lo])/(hi-lo)[:, None]); E = S[c].sum(0); on = E > E.max()*1e-3
    # every half octave weighs as much as it has power: silence above a deep sound says nothing
    U = np.log2(F[c]/120)*2//1; num = den = 0
    for u in range(int(U.max())+1): m = U == u; e = S[c][m][:, on].sum(0); num += (e*np.exp(np.log(W[c][m][:, on]).mean(0))/W[c][m][:, on].mean(0)).sum(); den += e.sum()
    q['flat'] = float(num/den)
    # how far the strongest single line of the whole sound stands above the third of an octave round it
    D = 10*np.log10(P+1e-16); best = 0
    for i in np.flatnonzero((f >= 120) & (f < 8000) & (D > D.max()-25)): w = (f > f[i]/1.2) & (f < f[i]*1.2); best = max(best, D[i]-np.median(D[w])) if w.sum() >= 5 else best
    q['stands'] = float(best); q['line'], q['hz'] = (L[0][0], L[0][2]) if L else (0, 0); q['pitch'] = ton.voiced(x)[0]
    return q
def picture(folder, rep, ASK):
    import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
    for who in ('runner', 'surf', 'flyer', 'club', 'tyrant'):
        if ASK and not any(a.startswith(who) for a in ASK): continue
        fs = [f'{n}{i}.wav' for n, _, k, *_ in LIST for i in range(k) if n.startswith(who)]; w = 6; h = -(-len(fs)//w); fig, ax = plt.subplots(h, w, figsize=(w*3.2, h*2)); [a.axis('off') for a in ax.flat]
        for a, f in zip(ax.flat, fs): x = ton.load(f'{OUT}/{f}'); F, T, S = signal.stft(x, SR, nperseg=1024, noverlap=896); D = 20*np.log10(abs(S)+1e-7); a.axis('on'); a.pcolormesh(T, F/1000, D, vmin=D.max()-65, vmax=D.max(), cmap='magma', rasterized=True); a.set_ylim(.06, 14); a.set_yscale('log'); a.set_title(f, fontsize=8); a.tick_params(labelsize=6); e = kit.env50(x, .01); a.twinx().plot(np.arange(len(e))/SR-.005, e, 'c', lw=.7)
        fig.tight_layout(); fig.savefig(f'{folder}/{who}.png', dpi=75); plt.close(fig)
def main():
    ASK = [a for j, a in enumerate(sys.argv[1:], 1) if a[0] != '-' and sys.argv[j-1] != '--pictures']; assert not (ASK and '--write' in sys.argv), 'the table is written for all of them at once'
    names = [(n, i, want) for n, _, k, want, *_ in LIST for i in range(k) if not ASK or any(n == a or n.startswith(a+'-') for a in ASK)]; mine = [f'{OUT}/{n}{i}.wav' for n, i, _ in names]; gone = [p for p in mine if not os.path.exists(p)]; assert not gone, gone
    G = {'dry': sorted(p for g in DRY for p in glob.glob(f'{SND}/{g}*')), 'bell': sorted(p for g in BELL for p in glob.glob(f'{SND}/{g}[0-9].wav'))}
    # the others do not change: measured once, kept in the temp folder under what the file is and how it was measured
    key = lambda p: hashlib.sha1(open(p, 'rb').read()+open(__file__, 'rb').read()).hexdigest(); C = tempfile.gettempdir()+'/shore-snd-others.json'; had = json.load(open(C)) if os.path.exists(C) else {}; ref = {p: key(p) for p in G['dry']+G['bell']}
    with cf.ProcessPoolExecutor(os.cpu_count()) as ex: A = mine+[p for p in ref if ref[p] not in had]; rep = dict(zip(A, ex.map(one, A)))
    rep.update({p: had[k] for p, k in ref.items() if k in had}); json.dump({k: rep[p] for p, k in ref.items()}, open(C, 'w'), default=float)
    # the limits are not chosen: they are what the project's own dry sounds reach
    col = lambda g, k: np.array([rep[p][k] for p in G[g]]); LIM = {'flat': col('dry', 'flat').min(), 'stands': col('dry', 'stands').max(), 'line': col('dry', 'line').max(), 'pitch': max(.05, col('dry', 'pitch').max())}
    bad = []
    for (n, i, want), p in zip(names, mine):
        q = rep[p]; why = [w for w, no in [('clips', q['clip']), ('does not begin and end in silence', q['ends'] > .004), ('stands off zero', q['dc'] > .002), (f"loudness {q['loud']:.1f}, wanted {want}", abs(q['loud']-want) > 1), ('flatness', q['flat'] < LIM['flat']), ('a line stands out', q['stands'] > LIM['stands']), ('a line is held', q['line'] > LIM['line']), ('a pitch is held', q['pitch'] > LIM['pitch'])] if no]
        if why: bad.append((os.path.basename(p), why, {k: round(q[k], 3) for k in ('flat', 'stands', 'line', 'hz', 'pitch')}))
    row = lambda name, q: f"| {name} | {q['sec']:.2f} | {q['peak']:.1f} | {q['loud']:.1f} | {q['centre']:.0f} | {q['flat']:.2f} | {q['stands']:.0f} | {q['line']*1000:.0f} | {q['pitch']*1000:.0f} |"
    span = lambda g: '| '+' | '.join([{'dry': f"**the project's dry sounds** ({len(G['dry'])} files), least to most", 'bell': f"**the Bellwraith's bell** ({len(G['bell'])} files), least to most"}[g]]+[f"{col(g, k).min()*s:{f}} to {col(g, k).max()*s:{f}}" for k, s, f in (('sec', 1, '.2f'), ('peak', 1, '.1f'), ('loud', 1, '.1f'), ('centre', 1, '.0f'), ('flat', 1, '.2f'), ('stands', 1, '.0f'), ('line', 1000, '.0f'), ('pitch', 1000, '.0f'))])+' |'
    T = ['| file | s | peak dBFS | loudness dB | centroid Hz | flatness | strongest line dB | longest line ms | held pitch ms |', '|---|---|---|---|---|---|---|---|---|', span('bell'), span('dry')]+[row(f'`{n}{i}`', rep[p]) for (n, i, _), p in zip(names, mine)]
    print('\n'.join(T)); print('\nlimits', {k: round(float(v), 3) for k, v in LIM.items()}); [print('FAILS', *b) for b in bad]; print(f'{len(bad)} FAILED' if bad else f'all good: {len(mine)} files')
    if '--pictures' in sys.argv: picture(sys.argv[sys.argv.index('--pictures')+1], rep, ASK)
    if '--write' in sys.argv and not bad:
        f = kit.ROOT+'/design/shore/SOUNDS.md'; s = open(f, encoding='utf8').read(); s, k = re.subn(r'(<!-- table -->\n).*?(<!-- /table -->)', lambda m: m[1]+'\n'.join(T)+'\n'+m[2], s, flags=re.S); assert k == 1; open(f, 'w', encoding='utf8', newline='\n').write(s)
        use = json.load(open(kit.HERE+'/used.json')); by = {}
        for w, ks in use.items(): [by.setdefault(k, set()).add(re.sub(r'\d+\.wav$', '', w)) for k in ks]
        grp = {}
        for k, v in by.items(): grp.setdefault(re.sub(r'_?\d+$', '', k), [set(), set()]); g = grp[re.sub(r'_?\d+$', '', k)]; g[0].add(k); g[1] |= v
        open(OUT+'/CREDITS.md', 'w', encoding='utf8', newline='\n').write('# Sound credits: the dinosaurs of the Lost Shore\n\nCut, slowed and layered for Project Blessed from the finished recordings of this project named below (recipes: `tools/vista/shore-snd/`; the exact files of each sound: `used.json` there). No synthesis, nothing fetched, nothing from a game. Every one of those was itself cut from recordings marked Creative Commons 0 (https://creativecommons.org/publicdomain/zero/1.0/); who recorded them, with links, stands in the credits of its folder. No credit is asked for.\n\n| from `game/vista/snd/` | used in | recorded by |\n|---|---|---|\n'+'\n'.join(f"| {g} ({len(a)}) | {', '.join(sorted(b))} | [{os.path.dirname(g) or 'snd'}/CREDITS.md](../../{os.path.dirname(g)+'/' if os.path.dirname(g) else ''}CREDITS.md) |" for g, (a, b) in sorted(grp.items()))+'\n')
    sys.exit(bool(bad))
if __name__ == '__main__': main()
