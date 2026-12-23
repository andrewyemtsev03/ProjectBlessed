# sounds.py: makes the two sounds no library had: old hinges (creak0-2) and the light tearing loose (blaze0). Noise and friction only, no notes.
# Run from the repository root: python3 tools/last-door/sounds.py
import numpy as np, wave
from scipy.signal import butter, sosfilt, iirpeak, lfilter
SR = 44100
def save(n, x):
    x = x / np.abs(x).max() * .82; f = np.minimum(1, np.arange(len(x)) / 200) * np.minimum(1, (len(x) - np.arange(len(x))) / 2500); w = wave.open(f'game/snd/{n}.wav', 'wb'); w.setparams((1, 2, SR, 0, 'NONE', '')); w.writeframes((x * f * 32767).astype('<i2').tobytes()); w.close()
band = lambda x, a, b: sosfilt(butter(2, [a, b], 'band', fs=SR, output='sos'), x)
# wood sticks and slips: a run of tiny cracks whose rate wanders, ringing through the boards
def creak(seed, L, f0, f1):
    R = np.random.default_rng(seed); n = int(L * SR); x = np.zeros(n); t = 0.02
    while t < L - .08:
        q = t / L; rate = (f0 + (f1 - f0) * q) * (1 + .35 * np.sin(q * 9 + seed)) * R.uniform(.72, 1.35); amp = (.35 + .65 * np.sin(np.pi * q) ** .7) * R.uniform(.45, 1)
        if R.random() < .06: t += R.uniform(.02, .07)
        i = int(t * SR); k = min(n - i, 260); x[i:i + k] += amp * R.standard_normal(k) * np.exp(-np.arange(k) / R.uniform(14, 45)); t += 1 / rate
    y = np.zeros(n)
    for f, Q, g in ((187, 5, .9), (433, 7, 1), (811, 9, .75), (1370, 11, .5), (2240, 12, .28), (3490, 9, .12)):
        b, a = iirpeak(f * R.uniform(.94, 1.06), Q, fs=SR); y += g * lfilter(b, a, x)
    return y + .05 * band(x, 2500, 7000)
save('creak0', creak(3, 1.05, 34, 72)); save('creak1', creak(8, 1.3, 60, 28)); save('creak2', creak(15, .85, 42, 96))
R = np.random.default_rng(5); L = 1.75; n = int(L * SR); t = np.arange(n) / SR; w = R.standard_normal(n); slow = np.interp(t, np.arange(0, L + .05, .045), R.uniform(.55, 1, len(np.arange(0, L + .05, .045)))); env = np.minimum(1, t / .05) * np.where(t < 1.25, 1, np.exp(-(t - 1.25) * 7))
x = (band(w, 60, 240) * 2.6 + band(w, 240, 900) * 1.2 + band(w, 900, 4200) * .42) * slow * env + band(w, 40, 130) * 3.4 * np.exp(-t * 9)
for _ in range(90): i = int(R.uniform(.05, L - .1) * SR); k = 180; x[i:i + k] += R.uniform(.3, 1.3) * R.standard_normal(k) * np.exp(-np.arange(k) / 22) * env[i]
save('blaze0', np.tanh(x * .9))
