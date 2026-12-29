"""python check_frost.py <folder of wavs>: length, peak, loudness, attack time, held lines and pitch (../fight/ton.py). Fails on anything that rings."""
import sys, os, glob; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'fight'))
from ton import *; bad = 0
for f in sorted(glob.glob(sys.argv[1]+'/*.wav')):
    x = load(f); r = report(f); at = np.argmax(abs(x) > .5*abs(x).max())/48; S = np.abs(np.fft.rfft(x))**2; c = np.sum(np.fft.rfftfreq(len(x), 1/48000)*S)/S.sum(); L = r['line']; b = [n for n, q in (('held line', L[0] > .15), ('pitch', r['voiced'] > .06), ('clip', r['peak'] > -.9), ('late', 'rush' not in f and 'thaw' not in f and at > 12), ('tail', abs(x[-48:]).max() > .003)) if q]; bad += len(b)
    print(f"{os.path.basename(f):14} {r['sec']:.2f} s  peak {r['peak']:6.1f}  loud {r['loud']:6.1f}  half peak at {at:5.1f} ms  centre {c:5.0f} Hz  longest line {L[0]:.2f} s at {L[1+1]:.0f} Hz  pitch {r['voiced']:.2f} s  {'FAIL '+', '.join(b) if b else 'ok'}")
sys.exit(bad > 0)
