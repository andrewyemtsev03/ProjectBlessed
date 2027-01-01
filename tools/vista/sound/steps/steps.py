"""THE HERO'S STEPS, from passages of one person in boots who really walks, runs and sprints on that ground (Astra: new recordings, separate gaits, real left and right, weight out of the boot itself).
   python -I steps.py <folder of the downloads> [ground ...]   ->  game/vista/snd/steps/<ground>/<gait>-<a|b><n>.mp3 and steps/sounds.json. a and b are his two feet, as they came one after the other in the recording.
   Nothing is layered but the sleeve that goes with the arm of the sprint. Recordings: ../real/sources.json"""
import sys, os, glob, json, subprocess, numpy as np, soundfile as sf
from scipy import signal
from scipy.ndimage import uniform_filter1d as u, minimum_filter1d, median_filter
H = os.path.dirname(os.path.abspath(__file__)); SR = 48000; OUT = os.environ.get('STEPS_OUT') or H+'/../../../../game/vista/snd/steps'; DL = sys.argv[1]
lin = lambda d: 10**(d/20); db = lambda x: 20*np.log10(np.maximum(x, 1e-9))
# ground: gait: (recording, from, to, seconds between two steps of it at most .., how long a step may last, high shelf dB (from_ which pitch on), body dB, how far the first instant may stand out, how many of each foot)
# out: takes the listener threw out (their numbers stay free). more: takes further down the row, chosen by eye: nothing falls or rattles after the landing. wait: of those, the ones nobody has listened to yet; they are cut, and not in sounds.json, so the game does not know them
# plus: steps just outside the passage (second, foot), filtered as it is; they come last in their foot's row. short: this take ends after so many seconds, before something ticks in it
# the author of wet stone's walk (and of both of the boards') has laid his passage end to end: the same steps come again on the other foot. Those copies are out
# clean: a step after which something still falls or crackles comes last in the row
# rest: the room that is still there after the first tenth of a second falls by so many dB more
# toe: (recording, from, to, dB under the step, when it begins): what the toe throws up as it leaves, out of a passage of somebody's feet in the same stuff; another bit of it for every step
# hear: the band in which a landing is looked for, where the snow is pushed before it gives way. lines: what the author's cleaning left ringing (Hz), taken down by 12 dB
# pops: after the first 40 ms nothing may stand more than so many dB above the fifth of a second round it: a lone crack of the crust is not a second landing
# onego: how far a hole between heel and sole is filled. falls: from that second on nothing gets louder again
# at: the steps named by hand. crack: in these takes a dry twig of fs_845991 (that second) breaks under the sole; the steps between have none
# ease: what the listener wanted softer in one take, its loudness stays: (seconds, dB, above Hz or 0)
# lull: the other way round, what comes after the landing: (from which second, dB, above Hz or 0)
# push: the step of a sprint: the ball of the foot, off again at once, and his sleeve. 'half': it lets go half as fast, where what he treads on goes on falling
# fade: [(seconds after the contact, dB) ..]: the loose movement that follows it goes down by so much
# bright: (Hz, dB): the finished take is that much brighter above it, as loud as before
# dab: one tap inside a take is softer: (from, to, dB, above Hz)
# spare: (another recording, [(second, foot) ..], options of its own): steps in reserve, where the passage holds too few; brought to the tone of the passage, as loud as the others of that foot, last in its row
# still: without the first of the sleeves, which ticks
# under: [(recording, [(from, to) ..], seconds, dB under the step, when it begins, lowest and highest Hz)]: what lies loose beneath the sole, another bit of it for every step. Only for bone: nobody has recorded boots that run over bones
# also: further recordings, where one does not hold enough steps. like: (ground, gait, how much): the tone of the whole set is brought that far towards a set that has passed: the same boots on the same floor
WAY = {
 'stone': {'walk': [('fs_777673', [(2.5, 15.5), (18, 36), (42, 52), (97, 108)]), dict(gap=.40, L=.34, air=-7, low=-3, over=2.5, n=7, out='a1 a6 b2 b3 b4 b5', more='b11')],
           'run': [('fs_777673', [(61.2, 74)]), dict(gap=.25, L=.27, air=-5, low=-3, n=8, out='a4 a7 b0 b3 b6')],
           'sprint': [('fs_777673', [(80, 89.4)]), dict(gap=.22, L=.235, air=-3, low=-3, n=6, push=True, out='b4 b5')]},
 'boards': {'walk': [('jv_bootwood', [(2, 13.9), (13.9, 21.6), (24.6, 30.3)]), dict(gap=.38, L=.34, air=5, from_=900, low=-7, n=7, out='a4 a5 b0 b2 b6', more='b11 b14')],
            'run': [('fs_766213', [(.3, 3.3), (4.1, 9.8)]), dict(gap=.23, L=.27, air=0, low=-6, n=6, like=('boards', 'walk', .8), rest=-9, out='a1 b5 a2 b2 b4')],
            'sprint': [('fs_565713', [(0, 60)]), dict(gap=.2, L=.235, air=3, low=-4, over=3, n=6, push=True, like=('boards', 'walk', .7), out='a0 b1 b3 b4 b5', more='b7')]},
 'paving': {'walk': [('fs_795517', [(10, 79)]), dict(gap=.38, L=.34, air=-8, low=-4, over=2.5, n=7, clean=True, out='a3 a6')],
            'run': [('fs_558812', [(20, 38)]), dict(gap=.25, L=.25, air=0, low=-2, over=2.5, n=7, clean=True, like=('paving', 'walk', .8), out='a5 a6 b6 b1 a4')],
            'sprint': [('fs_547276', [(28, 50), (68, 80)]), dict(gap=.2, L=.235, air=-3, low=-3, over=3, n=6, push=True, clean=True, like=('was', 'paving', .7), out='a3 b4 b5')]},
 'slab': {'walk': [('fs_205817', [(1, 40)]), dict(gap=.45, L=.36, air=-3, low=-5, over=2.5, n=7, clean=True, out='a0 a1 a3 b4')],
          'run': [('fs_547276', [(8, 27)]), dict(gap=.2, L=.24, air=-4, low=-4, over=3, n=7, clean=True, like=('slab', 'walk', .8), out='b2 a5')],
          'sprint': [('fs_547276', [(1, 8), (50, 68)]), dict(gap=.2, L=.235, air=-3, low=-4, over=3, n=6, push=True, clean=True, like=('slab', 'walk', .6), out='a3 b4')]},
 'snow': {'walk': [('fs_613849', [(0, 11.3)]), dict(gap=.5, L=.38, air=-4, from_=3000, low=-4, over=3, n=6, clean=True, like=('snow', 'run', .5), out='a0 b1 b3 a4')],
          'run': [('fs_452004', [(8, 31)]), dict(gap=.28, L=.29, air=-4, from_=3000, low=-4, over=3, n=8, clean=True, out='a3 a5 b3 a4 b7')],
          'sprint': [('fs_452004', [(1, 8), (31, 46)]), dict(gap=.26, L=.25, air=-3, from_=3000, low=-4, over=3, n=6, clean=True, push=True, out='a5 b1 b0 b2')]},
 'sand': {'walk': [('fs_571950', [(0, 14.4)]), dict(gap=.8, L=.55, air=0, low=0, over=4, n=7, lines=(250, 300, 610), also=[('fs_571945', [(0, 17)])])],
          'run': [('fs_571951', [(0, 15)]), dict(gap=.6, L=.32, air=0, low=0, over=4, n=7, lines=(250, 300, 610))],
          'sprint': [('fs_571948', [(0, 17)]), dict(gap=.6, L=.28, air=0, low=2, over=5, n=7, lines=(250, 300, 610))]},
 'deepsnow': {'walk': [('jv_rl1035', [(1, 32)]), dict(gap=.45, L=.42, air=-4, from_=2600, low=0, over=3, n=7, clean=True, rest=-6, like=('snow', 'walk', .3), out='a1 a3 a4 a5')],
              'run': [('fs_554326', [(134.25, 138.95), (140.3, 142.15)]), dict(gap=.34, L=.32, air=-2, low=0, over=3, n=7, clean=True, hear=(400, 9000), onego=.7, falls=.13, rest=-4, like=('deepsnow', 'walk', .3), out='a4 a5', ease={'b1': (.05, 3, 0), 'a3': (.045, 3, 0), 'b3': (.05, 4, 1800)})],
              'sprint': [('fs_187381', [(0, 6.6)]), dict(gap=.45, L=.25, air=-2, low=0, over=3, n=7, falls=.10, push=True, like=('deepsnow', 'walk', .4), at=[.80, 1.27, 1.83, 2.36, 2.90, 3.46, 3.97, 4.48, 4.97, 5.47, 5.98], still=True, out='a5')]},
 'wetstone': {'walk': [('fs_770085', [(1, 17)]), dict(gap=.38, L=.36, air=0, low=-3, over=3, n=7, like=('stone', 'walk', .5), out='a2 b2 a4 b4 a6 b0 b1 b3 b5', more='b7 b8 b10')],
              'run': [('fs_770085', [(18, 24.2)]), dict(gap=.28, L=.28, air=0, low=-3, over=3, n=6, like=('stone', 'walk', .5), out='a0 a2 a4 a5', plus=[(23.965, 0)], more='a6 a7', short={'a6': .17})],
              'sprint': [('fs_770085', [(24.2, 30)]), dict(gap=.28, L=.24, air=1, low=-2, over=4, n=6, push=True, like=('stone', 'walk', .5), out='b0 b1 b4')]},
 'tile': {'walk': [('fs_530588', [(0, 5.9)]), dict(gap=.9, L=.28, air=0, low=0, over=3, n=7, falls=.12, fade=[(.12, 0), (.18, -9), (.28, -24)], at=[.02, .95, 2.07, 3.03, 4.05], lull={'a2': (.10, 3, 0), 'b2': (.07, -4, 0), 'b3': (.07, -4, 0)}, bright=(600, 2), dab={'b2': (.080, .105, 8, 800)}, spare=('fs_813622', [(1.12, 1), (3.46, 1)], dict(falls=.05, fade=[(.18, 0), (.28, -14)], like=('tile', 'walk', 1))))],
          'run': [('fs_530588', [(5.9, 10.7)]), dict(gap=.9, L=.25, air=0, low=0, over=3, n=7, falls=.045, fade=[(.05, 0), (.10, -5), (.18, -13), (.25, -26)], at=[6.08, 7.02, 7.97, 8.97, 9.88], lull={'a2': (.030, 8, 0)}, bright=(600, 4))],
          'sprint': [('fs_558812', [(40, 46.6)]), dict(gap=.22, L=.235, air=0, low=-2, over=3, n=6, clean=True, push=True, like=('was', 'tile', .8), out='a2 a4')]},
 'mud': {'walk': [('fs_795680', [(10, 37)]), dict(gap=.35, L=.38, air=-3, low=0, over=3, n=7, pops=8, at=[10.46, 10.89, 11.33, 11.79, 12.24, 12.69, 13.11, 13.56, 14.13, 14.45, 14.93, 15.35, 32.22, 32.69, 33.17, 33.66, 34.52, 35.37])],
         'run': [('fs_795680', [(18, 30)]), dict(gap=.35, L=.31, air=-3, low=0, over=3, n=6, pops=8, falls=.2, like=('mud', 'walk', .5), at=[18.48, 18.94, 19.42, 19.89, 20.34, 20.78, 24.19, 24.62, 25.04, 25.47, 25.91, 26.34])],
         'sprint': [('fs_795680', [(24, 30)]), dict(gap=.35, L=.25, air=-3, low=1, over=3, n=6, pops=7, falls=.13, push='half', still=True, like=('mud', 'walk', .5), at=[24.19, 24.62, 25.04, 25.47, 25.91, 26.34, 26.77, 27.23, 27.66, 28.10, 28.53, 29.00])]},
 'brick': {'walk': [('fs_558812', [(0, 18)]), dict(gap=.5, L=.34, air=0, low=-3, over=3, n=7, like=('wetstone', 'walk', .6), out='b2 b3 a6')],
           'run': [('fs_558812', [(20, 38)]), dict(gap=.25, L=.27, air=0, low=-3, over=3, n=6, clean=True, like=('wetstone', 'walk', .6), out='b0 b2')],
           'sprint': [('fs_558812', [(46.6, 53)]), dict(gap=.22, L=.235, air=0, low=-2, over=3, n=6, push=True, like=('wetstone', 'walk', .5), out='a2 a4 b5')]},
 'was': {'tile': [('fs_555868', [(9.6, 16)]), dict(gap=.25, L=.27, air=0, low=-2, over=3, n=6, clean=True, like=('stone', 'run', .6), out='b5')],
         'paving': [('fs_273117', [(.5, 25.5)]), dict(gap=.32, L=.27, air=-3, low=-4, over=2.5, n=7, clean=True)]},
 'earth': {'walk': [('fs_264474', [(10, 17.4)]), dict(gap=.45, L=.34, air=-3, low=-3, over=3, n=7)],
           'run': [('fs_319225', [(7.5, 15)]), dict(gap=.25, L=.27, air=-3, low=-2, over=3, n=7, clean=True, out='a6 b3', falls=.13, like=('earth', 'walk', .5), ease={'b4': (.055, 4, 0), 'b6': (.09, 3.4, 1200)})],
           'sprint': [('fs_770095', [(27.7, 35.75)]), dict(gap=.24, L=.235, air=-2, low=0, over=4, n=7, push=True, falls=.12, like=('earth', 'run', .6), still=True)]},
 'rubble': {'walk': [('fs_530589', [(0, 11.4)]), dict(gap=.6, L=.40, air=-5, from_=2400, low=2, over=3, n=7, at=[2.15, 3.30, 4.24, 6.42, 8.40, 9.40], lull={'b1': (.045, 3.7, 700)})],
            'run': [('fs_530589', [(0, 11.4)]), dict(gap=.6, L=.28, air=-4, from_=2400, low=2, over=3, n=7, falls=.12, rest=-5, at=[2.15, 3.30, 4.24, 6.42, 8.40, 9.40], lull={'b1': (.045, 3.7, 700)})],
            'sprint': [('fs_530589', [(0, 11.4)]), dict(gap=.6, L=.235, air=-3, from_=2400, low=2, over=3, n=7, falls=.10, push=True, at=[2.15, 3.30, 4.24, 6.42, 8.40, 9.40], lull={'b1': (.045, 3.7, 700)})]},
 'glass': {'walk': [('fs_164457', [(1.2, 7)]), dict(gap=.5, L=.36, air=0, low=-6, over=3, n=6, falls=.12, rest=-14, at=[1.75, 2.64, 3.25, 4.21, 4.89, 5.81], ease={'a2': (.5, 3, 0)})],
           'run': [('fs_533871', [(0, 127)]), dict(gap=.5, L=.28, air=-3, low=-3, over=3, n=7, falls=.07, rest=-8, like=('glass', 'walk', .4), at=[5.20, 10.11, 14.82, 18.70, 23.44, 23.98, 40.54, 42.93, 68.83, 75.54, 79.03, 125.74], out='b0 b5', ease={'b3': (.03, 3.3, 0), 'b4': (.5, 3, 0)})],
           'sprint': [('fs_533871', [(0, 127)]), dict(gap=.5, L=.235, air=-2, low=-3, over=3, n=7, falls=.07, push=True, still=True, like=('glass', 'walk', .4), at=[5.20, 10.11, 14.82, 18.70, 23.44, 23.98, 40.54, 42.93, 68.83, 75.54, 79.03, 125.74], out='b0 b5', ease={'b3': (.03, 3.3, 0), 'b4': (.5, 3, 0)})]},
 'shards': {'walk': [('fs_676799', [(10.4, 31.1)]), dict(gap=.5, L=.40, air=-2, low=-2, over=3, n=7, rest=-9, falls=.13, out='a0 b0 b4', at=[10.4, 11.15, 12.25, 13.1, 13.63, 25.4, 26.06, 27.06, 28.33, 29.66], ease={'b1': (.09, 3.3, 1200), 'b3': (.09, 3.3, 1200)})],
            'run': [('fs_676799', [(0, 47)]), dict(gap=.5, L=.32, air=-3, low=-3, over=3, n=7, rest=-3, falls=.11, like=('shards', 'walk', .5), at=[28.33, 29.66, 12.25, 13.10, 13.63, 11.15, 14.48, 35.47])],
            'sprint': [('fs_676799', [(0, 47)]), dict(gap=.5, L=.27, air=-3, low=-3, over=3, n=7, falls=.10, push='half', still=True, like=('shards', 'walk', .5), at=[28.33, 29.66, 12.25, 13.10, 13.63, 11.15, 14.48, 35.47])]},
 'bone': {'walk': [('fs_770084', [(2.6, 13.3)]), dict(gap=.45, L=.34, air=-3, low=-3, over=3, n=7, clean=True, crack={'a1': 2.96, 'a4': 5.545, 'b2': 7.32, 'b5': 8.865})],
          'run': [('fs_770084', [(24, 32.3)]), dict(gap=.3, L=.27, air=-3, low=-3, over=3, n=7, clean=True, falls=.09, crack={'a2': 3.225, 'a5': 8.97, 'b1': 5.665, 'b4': 2.96})],
          'sprint': [('fs_770084', [(24, 32.3)]), dict(gap=.3, L=.235, air=-2, low=-2, over=3, n=7, falls=.07, push=True, crack={'a1': 5.545, 'a4': 7.32, 'b2': 3.225, 'b5': 8.865})]},
 'kilnsand': {'walk': [('fs_530589', [(0, 11.4)]), dict(gap=.6, L=.36, air=3, from_=2400, low=-9, over=2.5, n=7, at=[1.02, 2.15, 6.42, 7.35, 9.40, 10.40], ease={'a2': (.10, 3.6, 1000)})],
              'run': [('fs_530589', [(0, 11.4)]), dict(gap=.6, L=.26, air=3, from_=2400, low=-9, over=2.5, n=7, falls=.11, rest=-5, at=[1.02, 2.15, 6.42, 7.35, 9.40, 10.40], ease={'a2': (.10, 3.6, 1000)})],
              'sprint': [('fs_530589', [(0, 11.4)]), dict(gap=.6, L=.225, air=3, from_=2400, low=-8, over=2.5, n=7, falls=.10, push=True, at=[1.02, 2.15, 6.42, 7.35, 9.40, 10.40], ease={'a2': (.10, 3.6, 1000)})]}}
# wet leaves, second time (the listener, 2027-01-02: of the first, all from a walk in wet leaves, one heard the leaves and no boot): the very steps of the trodden earth, and far under each of them leaves that are pressed, within the same contact
WAY['litter'] = {m: [WAY['earth'][m][0], {**WAY['earth'][m][1], 'under': [('fs_455063', [(.6, 8), (8, 16), (16, 24), (24, 32)], T, g, .014, 500, 5200)]}] for m, T, g in (('walk', .20, -9), ('run', .17, -9), ('sprint', .15, -8))}
WAY['litter']['run'][1]['less'] = {'b4': -4}      # a sharp tear in its leaves (the listener, second time): they lie 4 dB lower there, the boot as it was
# mud, second time: single contacts that she named, denser and softer than earth. It is mud by the little it holds the boot back, not by a pop at every step: the landing stays, what comes free after it is short. The sprint is the trodden earth's, and under each boot one of the firmest of them, by the same way as the leaves
_K = [('fs_487875', t) for t in (3.955, 4.645, 3.225, 1.645)]+[('fs_488076', t) for t in (1.155, 4.665, 8.585)]
WAY['mud'] = {'walk': [('fs_487875', [(0, 0)]), dict(L=.33, air=-5, low=0, over=2.5, n=5, hp=80, exact=True, pops=6, falls=.19, fade=[(0, 0), (.11, 0), (.18, -9), (.30, -30)], land={'a4': 0, 'b4': -1}, like=('earth', 'walk', .6), at=[.405, .925, 1.645, 3.225, 3.955, 4.645], also=[('fs_488068', [(0, 0)], dict(at=[.197, 1.115, 2.655, 4.28], falls=.16, L=.28))])],
              'run': [('fs_488076', [(0, 0)]), dict(L=.24, air=-4, low=0, over=2.5, n=3, hp=90, exact=True, pops=6, falls=.12, fade=[(0, 0), (.07, 0), (.14, -10), (.21, -28)], like=('mud', 'walk', .5), at=[1.178, 4.668, 5.460, 7.798, 8.582, 9.468])],
              'sprint': [WAY['earth']['sprint'][0], {**WAY['earth']['sprint'][1], 'press': (_K, .17, -8, .010, 110, 3600)}]}
# third time (the listener, 2027-01-02): what she kept stays; the takes she sent back are made as the sprint is: a landing of the trodden earth, and under it one of the contacts she kept (none of those she threw out). more_of: {their name: the earth's take it stands on}; how wet each of them is differs, so that it is not the same accent at every step (wet: dB)
_K3 = [('fs_487875', t) for t in (3.955, 3.225, 4.645)]+[('fs_488068', t) for t in (2.855, .397)]
_K4 = [('fs_488076', t) for t in (8.582, 1.178, 4.668)]+[('fs_487875', t) for t in (3.955, 3.225, 4.645)]
WAY['was']['mudwalk'] = [WAY['earth']['walk'][0], {**WAY['earth']['walk'][1], 'press': (_K3, .24, -9, .012, 90, 3000), 'wet': {'a1': -8, 'a3': -10, 'b0': -9.5, 'b2': -8}}]
WAY['was']['mudrun'] = [WAY['earth']['run'][0], {**WAY['earth']['run'][1], 'press': (_K4, .19, -9, .011, 100, 3200), 'wet': {'a0': -8, 'a1': -12, 'a2': -9.5, 'a3': -13, 'b0': -10, 'b1': -8, 'b2': -12.5, 'b4': -9, 'b5': -11}}]
WAY['mud']['walk'][1].update(out='a0 a4 b0 b1', lull={'b4': (.045, 3, 0), 'a1': (.05, 4, 500), 'a3': (.055, 3, 500)}, more_of=('mudwalk', {'a0': 'a1', 'a4': 'a3', 'b0': 'b0', 'b1': 'b2'}))
WAY['mud']['run'][1].update(out='a2 b0 b2', more_of=('mudrun', {'a2': 'a0', 'a3': 'a1', 'a4': 'a2', 'a5': 'a3', 'b0': 'b0', 'b2': 'b1', 'b3': 'b2', 'b4': 'b4', 'b5': 'b5'}))
# the loudest twentieth of a second, as the ear weighs it (../audit/measure.py), of each gait before the game's own level (js/sound.js: KIND). The same for every ground: the sets differ in KIND, not here
LOUD = -22.
SLEEVE = [('jv_clothes1', t) for t in (4.05, 7.85, 18.75, 23.2, 34.5)]+[('jv_clothes2', t) for t in (17.3, 21.85)]

def load(k):
    x, s = sf.read(glob.glob(f'{DL}/{k}/a.*')[0], always_2d=True); x = x.mean(1); g = np.gcd(s, SR); return signal.resample_poly(x-x.mean(), SR//g, s//g) if s != SR else x-x.mean()
def sos(x, f, kind, n=2): return signal.sosfiltfilt(signal.butter(n, f, kind, fs=SR, output='sos'), x)
def quiet(x, much=14):
    """the street or the room between his steps is let down, not cut away: what stands out of it stays whole"""
    f, t, S = signal.stft(x, SR, nperseg=1024, noverlap=768); P = abs(S)**2; n = np.percentile(u(P, 9, axis=1), 12, axis=1, keepdims=True)*2.2; g = np.maximum(1-n/np.maximum(P, 1e-15), 0)**.5; g = u(u(g, 3, axis=1), 3, axis=0); y = signal.istft(S*np.maximum(g, lin(-much)), SR, nperseg=1024, noverlap=768)[1]; return np.pad(y, (0, max(0, len(x)-len(y))))[:len(x)]
def contacts(x, gap, dyn=17, hear=(70, 9000)):
    """the moment each boot touches: where the sound first stands out"""
    y = sos(x, list(hear), 'band'); e = np.sqrt(np.maximum(u(y**2, 288), 0))[::48]; d = db(e); S = 10*np.log10(u(e**2, 60)+1e-12); w = int(gap*600); pk = np.percentile(S, 98.5); T = []
    for i in range(3, len(S)-3):
        a = max(0, i-w)
        if S[i] == S[a:i+w].max() and S[i] > pk-dyn: a = max(0, i-90); q = d[a:i+40]; h = int(np.argmax(q > q.max()-9)); T.append((a+h)/1000)
    return T
def even(x, W):
    """what rings in the floor (or in the room) over the rest of it is let down by W, the same for every step of the passage"""
    return np.fft.irfft(np.fft.rfft(x, 2**16)*W, 2**16)[:len(x)]
def floor_(C):
    f = np.fft.rfftfreq(2**16, 1/SR); P = np.mean([abs(np.fft.rfft(c, 2**16))**2/(c**2).sum() for c in C], 0); g = np.geomspace(70, 5000, 110); Q = 10*np.log10([P[(f >= q*.975) & (f < q*1.025)].mean()+1e-20 for q in g]); e = np.clip(Q-u(Q, 27, mode='nearest')-1.5, 0, 12)*.85; return lin(-np.interp(np.log(np.maximum(f, 1)), np.log(g), u(e, 3), 0, 0)), float((Q-u(Q, 27, mode='nearest')).max())
def shelf(x, f, g): """all above f by g dB"""; n = len(x)+4096; F = np.fft.rfft(x, n); q = np.fft.rfftfreq(n, 1/SR); return np.fft.irfft(F*lin(g/(1+(f/np.maximum(q, 1))**3)), n)[:len(x)]
def under(x, f, g): """all below f by g dB"""; n = len(x)+4096; F = np.fft.rfft(x, n); q = np.fft.rfftfreq(n, 1/SR); return np.fft.irfft(F*lin(g/(1+(np.maximum(q, 1)/f)**4)), n)[:len(x)]
def soft(x, over=5.):
    """the first instant may stand `over` dB above the forty thousandths round it, no more: a boot is set down, it does not strike"""
    p = np.sqrt(np.maximum(u(x**2, 96), 1e-14)); s = np.sqrt(np.maximum(u(x**2, 1920), 1e-14)); g = np.minimum(1, s*lin(over)/p); return x*u(minimum_filter1d(g, 96), 96)
def asis_(k, t): y = sos(load(k), 250, 'high')[int((t-.004)*SR):int((t+.10)*SR)]; return soft(y, 5)*np.interp(np.arange(len(y))/SR, [0, .003, .04, .10], [0, 1, .6, 0])
def ease(x, t, g, lo):
    """the first t seconds of a finished take g dB softer: all of it, or what lies above lo"""
    y = shelf(x, lo, -g) if lo else x*lin(-g); w = np.interp(np.arange(len(x))/SR, [0, t, t+.03], [1, 1, 0]); return y*w+x*(1-w)
def lull(x, t, g, lo): return x-ease(x, t, g, lo)+(shelf(x, lo, -g) if lo else x*lin(-g))
def rms(x, ms): return np.sqrt(np.maximum(u(x**2, int(ms*48)), 1e-14))
def onego(x, much):
    """heel and sole sink in one go: a hole between them in the first .15 s is filled up to what is round it, out of the recording itself"""
    a = rms(x, 10); n = np.arange(len(x))/SR; s = np.interp(n, [0, .15, .2], [1, 1, 0]); g = np.clip(rms(x, 90)/a, .5, 8)**(much*s); return x*u(g, 480)
def falls(x, t):
    """from second t on it only gets less: no crack of the crust, no clod, comes after the landing"""
    i = int(t*SR); e = rms(x, 4); r = rms(x, 30); m = np.r_[np.full(i, 1e9), np.minimum.accumulate(r[i:])*lin(2)]; return x*u(np.minimum(1, m/e), 96)
def calm(x, much):
    p = np.sqrt(np.maximum(u(x**2, 240), 1e-14)); s = np.sqrt(np.maximum(median_filter(p[::48], 201, mode='nearest'), 1e-7)); s = np.interp(np.arange(len(x)), np.arange(len(s))*48, s); g = np.minimum(1, s*lin(much)/p); g[:int(.05*SR)] = 1; return x*u(minimum_filter1d(g, 192), 144)
def k50(x):
    b, a = [1.53512485958697, -2.69169618940638, 1.19839281085285], [1., -1.69065929318241, .73248077421585]; y = signal.lfilter([1., -2., 1.], [1., -1.99004745483398, .99007225036621], signal.lfilter(b, a, np.pad(x, (0, 2400)))); return 10*np.log10(u(y**2, 2400).max()+1e-12)
def feel(c): X = abs(np.fft.rfft(c, 2**14))**2; f = np.fft.rfftfreq(2**14, 1/SR); return np.array([10*np.log10(X[(f >= a) & (f < b)].sum()/X.sum()+1e-6) for a, b in zip((60, 150, 300, 600, 1200, 2400, 4800), (150, 300, 600, 1200, 2400, 4800, 12000))])
def litter(c): """what is still loud above 2 kHz after the boot has come down; and a boot whose weight comes later than the moment it is heard"""; h = 10*np.log10(u(sos(c, [2000, 14000], 'band')**2, 240)+1e-13); z = int(.11*SR); b = u(c**2, 480); return float(max(0, h[z:-int(.05*SR)].max()-h[:z].max()+14)+max(0, np.argmax(b)/SR-.045)*500)
def chirps(c): """a bird, a voice: one pitch that stands alone between 1.5 and 7 kHz"""; f, t, S = signal.stft(c, SR, nperseg=2048, noverlap=1536); P = abs(S[(f > 1500) & (f < 7000)])**2; return float(np.median(10*np.log10(P.max(0)/(np.median(P, 0)+1e-15))))

def pool(ground, gait):
    """every step of the passages, filtered, each with its foot"""
    (key, spans), o = WAY[ground][gait]; raw = []
    for key, spans, *own in [(key, spans), *o.get('also', [])]: raw += passage(key, spans, {**o, **(own[0] if own else {})})
    return raw
def tone(C):
    f = np.fft.rfftfreq(2**15, 1/SR); P = np.mean([abs(np.fft.rfft(c, 2**15))**2/(c**2).sum() for c in C], 0); g = np.geomspace(70, 11000, 40); return f, g, u(10*np.log10([P[(f >= q*.9) & (f < q*1.1)].mean()+1e-20 for q in g]), 3, mode='nearest')
def passage(key, spans, o):
    X = quiet(load(key)); X = sos(X, o.get('hp', 55), 'high'); raw = []; lead = .2 if o.get('at') and o['at'][0] < .2 else 0; X = np.pad(X, (int(lead*SR), 0))     # a recording that begins with the step itself
    for s, (a, b) in enumerate(spans):
        if 'at' in o:       # named by hand: where he stands still between two steps, or something else is louder than a step
            for k, t in enumerate(o['at']):
                t += lead
                if o.get('exact'): raw.append(dict(t=t, s=s, foot=k % 2, c=X[int((t-.008)*SR):int((t+o['L'])*SR)].copy(), gap=1.)); continue
                y = rms(X[int((t-.12)*SR):int((t+.16)*SR)], 8); t += int(np.argmax(y > y.max()*.5))/SR-.12-.002; raw.append(dict(t=t, s=s, foot=k % 2, c=X[int((t-.014)*SR):int((t+o['L'])*SR)].copy(), gap=1.))
            continue
        T = [t+a for t in contacts(X[int(a*SR):int(b*SR)], o['gap'], hear=o.get('hear', (70, 9000)))]; g = np.median(np.diff(T)); k = 0
        for i, t in enumerate(T[:-1]):
            if i: k += max(1, round((t-T[i-1])/g))       # which foot: every second one, also where one was not heard
            if T[i+1]-t < g*.72 or T[i+1]-t > g*1.6: continue
            L = min(o['L'], T[i+1]-t-.045); c = X[int((t-.014)*SR):int((t+L)*SR)].copy(); raw.append(dict(t=t, s=s, foot=k % 2, c=c, gap=g))
    W, hol = floor_([r['c'] for r in raw]); q = np.fft.rfftfreq(2**16, 1/SR)
    for h in o.get('lines', ()): W = W*lin(-12*np.exp(-(np.log(np.maximum(q, 1)/h)/.045)**2))
    raw += [dict(t=t, s=0, foot=q, c=X[int((t-.014)*SR):int((t+o['L'])*SR)].copy(), gap=raw[0]['gap'], plus=True) for t, q in o.get('plus', ())]
    for r in raw:
        c = soft(even(r['c'], W), o.get('over', 5)); c = calm(c, o['pops']) if 'pops' in o else c; c = under(shelf(c, o.get('from_', 3200), o['air']), 130, o['low']); n = len(c); a, z = int(.010*SR), int(.07*SR); c[:a] *= np.sin(np.linspace(0, np.pi/2, a))**2; c[-z:] *= np.cos(np.linspace(0, np.pi/2, z))**2
        if o.get('push'):      # the ball of the foot, not the heel: it is off the ground again at once
            t = np.arange(n)/SR; c *= lin(np.interp(t, [0, .10, .17, .235], [0, 0, -5, -14])*(.5 if o['push'] == 'half' else 1))
        if o.get('onego'): c = onego(c, o['onego'])
        if o.get('falls'): c = falls(c, o['falls'])
        if o.get('fade'): c *= lin(np.interp(np.arange(n)/SR-.012, *zip(*o['fade'])))
        if o.get('rest'): c *= lin(np.interp(np.arange(n)/SR, [0, .1, n/SR], [0, 0, o['rest']]))
        r['c'] = c; r['f'] = feel(c); r['k'] = k50(c); r['b'] = chirps(c)
    # two walks of one passage may begin on different feet: each is laid so that its feet fit those of the first
    ref = None
    for s in range(len(spans)):
        M = [np.mean([r['f'] for r in raw if r['s'] == s and r['foot'] == q], 0) if any(r['s'] == s and r['foot'] == q for r in raw) else None for q in (0, 1)]
        if M[0] is None or M[1] is None: continue
        if ref is None: ref = M; continue
        if sum(abs(M[q]-ref[q]).sum() for q in (0, 1)) > sum(abs(M[1-q]-ref[q]).sum() for q in (0, 1)):
            for r in raw:
                if r['s'] == s: r['foot'] ^= 1
    for r in raw: r['hol'] = hol; r['key'] = key
    if o.get('like'):
        lg, lm, much = o['like']; f, g, A = tone([r['c'] for r in pool(lg, lm)]); _, _, B = tone([r['c'] for r in raw if 'plus' not in r]); D = A-B; D = np.clip((D-np.median(D))*much, -12, 12); W = lin(np.interp(np.log(np.maximum(f, 1)), np.log(g), D))
        for r in raw: a, z = int(.008*SR), int(.05*SR); c = np.fft.irfft(np.fft.rfft(r['c'], 2**15)*W, 2**15)[:len(r['c'])]; c[:a] *= np.linspace(0, 1, a)**.5; c[-z:] *= np.linspace(1, 0, z); r['c'] = c; r['f'] = feel(c); r['k'] = k50(c); r['b'] = chirps(c)
        kk = np.median([r['k'] for r in raw if 'plus' not in r])
        for r in raw: r['c'] = r['c']*lin(-30-kk); r['k'] += -30-kk
    return raw
def make(ground, gait, to=None):
    """to: (ground, gait, {its take here: its name there})"""
    (key, spans), o = WAY[ground][gait]; raw = pool(ground, gait); hol = raw[0]['hol']; add = [r for r in raw if 'plus' in r]; raw = [r for r in raw if 'plus' not in r]; lv = np.median([r['k'] for r in raw]); got = []; rest = []; no = lambda k: set(o.get(k, '').split())
    for q in (0, 1):
        R = [r for r in raw if r['foot'] == q]; me = np.median([r['f'] for r in R], 0); R.sort(key=lambda r: abs(r['f']-me).mean()+.5*abs(r['k']-lv)+max(0, r['b']-16)*.6+(litter(r['c'])*.5 if o.get('clean') else 0)); got.append(R[:o['n']]); rest.append(R+[r for r in add if r['foot'] == q])
    lv = [np.mean([r['k'] for r in R]) for R in got]
    if o.get('spare'):
        sk, T, own = o['spare']; S = passage(sk, [(0, 0)], {**o, **own, 'at': [t for t, _ in T]}); m = np.mean([r['k'] for r in S])
        for r, (_, q) in zip(S, T): r['foot'] = q; r['k'] += lv[q]-m; rest[q].append(r)
    dif = np.clip((lv[0]-lv[1])/2, -1, 1); d = f'{OUT}/{to[0] if to else ground}'; os.makedirs(d, exist_ok=True); [os.remove(p) for p in glob.glob(f'{d}/{gait}-*') if not to]; L = []
    import imageio_ffmpeg; ff = imageio_ffmpeg.get_ffmpeg_exe()
    for q, R in enumerate(rest):
        for i, r in enumerate(R):
            c = r['c']; me = f'{"ab"[q]}{i}'
            if me in no('out') or i >= o['n'] and me not in no('more') or to and me not in to[2]: continue
            if me in o.get('short', {}): t = o['short'][me]; c = c[:int((t+.03)*SR)]*np.interp(np.arange(int((t+.03)*SR))/SR, [0, t-.03, t+.03], [1, 1, 0])
            if o.get('toe'):
                k, a, b, g, at = o['toe']; rg = np.random.default_rng([100*q+i, len(gait)]); y = quiet(load(k)[int(a*SR):int(b*SR)]); T = .2; j = int(rg.uniform(0, len(y)-T*SR)); y = soft(sos(y, [700, 5000], 'band')[j:j+int(T*SR)], 4); y = y*np.interp(np.arange(len(y))/SR, [0, .05, .1, T], [0, 1, .6, 0]); z = int(at*SR); c = np.pad(c, (0, max(0, z+len(y)-len(c)))); c[z:z+len(y)] += y*lin(k50(c)+g-k50(y))
            for v, (k, sp, T, g, at, lo, hi) in enumerate(o.get('under', ())):
                rg = np.random.default_rng([100*q+i, len(gait), v]); a, b = sp[(i*2+q+len(gait)) % len(sp)]; y = load(k); s = rg.uniform(a, b-T-.02); y = soft(sos(y[int(max(0, s-.05)*SR):int((s+T+.05)*SR)], [lo, hi], 'band'), 4); y = calm(y, 1)[int(min(s, .05)*SR):][:int(T*SR)]; y = y*np.interp(np.arange(len(y))/SR, [0, .02, T*.45, T], [0, 1, .6, 0]); z = int(at*SR); c = np.pad(c, (0, max(0, z+len(y)-len(c)))); c[z:z+len(y)] += y*lin(k50(c)+g+o.get('less', {}).get(me, 0)-k50(y))
            if me in o.get('land', {}):      # she kept it for what is wet in it; the foot that comes down under it is that of the best one
                y = sos(quiet(load(_K[0][0]))[int((_K[0][1]-.008)*SR):int((_K[0][1]+.12)*SR)], [70, 380], 'band')*np.interp(np.arange(int(.128*SR))/SR, [0, .004, .05, .128], [0, 1, .7, 0]); c[:len(y)] += y*lin(k50(c)+o['land'][me]-k50(y))
            if o.get('press'):      # mud: one contact of a boot in it, its pressure and how it comes free, together with this one
                K, T, g, at, lo, hi = o['press']; g = o.get('wet', {}).get(me, g); k, s = K[(i*2+q) % len(K)]; y = soft(sos(quiet(load(k))[int((s-.008)*SR):int((s+T)*SR)], [lo, hi], 'band'), 4); y = falls(y, .08)*np.interp(np.arange(len(y))/SR, [0, .004, T*.5, T], [0, 1, .7, 0]); z = int(at*SR)-int(.008*SR); c = np.pad(c, (0, max(0, z+len(y)-len(c)))); c[z:z+len(y)] += y*lin(k50(c)+g-k50(y))
            if me in o.get('crack', {}):      # something gives way under the sole, once, inside the contact
                y = asis_('fs_845991', o['crack'][me]); z = int(.022*SR); y = y[:len(c)-z]; c[z:z+len(y)] += y*lin(k50(c)-3-k50(y))
            if o.get('push'):
                k, t = SLEEVE[1+(i*2+q) % 6] if o.get('still') else SLEEVE[(i*2+q) % 7]; y = load(k)[int(t*SR):int((t+.26)*SR)]; y = sos(y, [250, 5000], 'band'); y = np.pad(y*np.interp(np.arange(len(y))/SR, [0, .07, .16, .26], [0, 1, .5, 0]), (0, 0)); c = np.pad(c, (0, max(0, len(y)-len(c)))); c[:len(y)] += y*lin(k50(c)-15-k50(y))
            if me in o.get('dab', {}): a, b, g, lo = o['dab'][me]; w = np.interp(np.arange(len(c))/SR, [a-.006, a, b, b+.008], [0, 1, 1, 0]); c = shelf(c, lo, -g)*w+c*(1-w)
            if o.get('bright'): c = shelf(c, *o['bright'])
            # each keeps something of how loud it was: 1.5 dB either way, and the heavier foot stays the heavier
            want = LOUD+(dif if q == 0 else -dif)+np.clip((r['k']-lv[q])*.5, -1.5, 1.5); c = c*lin(want-k50(c)); c = ease(c, *o['ease'][me]) if me in o.get('ease', {}) else c; c = lull(c, *o['lull'][me]) if me in o.get('lull', {}) else c; assert abs(c).max() < .98, (ground, gait, abs(c).max()); c = np.pad(c, (0, int(.01*SR)))
            n = f'{to[1]}-{to[2][me]}' if to else f'{gait}-{me}'; w = f'{d}/{n}.wav'; sf.write(w, c, SR); subprocess.run([ff, '-v', 'error', '-y', '-i', w, '-map_metadata', '-1', '-c:a', 'libmp3lame', '-q:a', '3', w[:-3]+'mp3'], check=True); os.remove(w)
            if me not in no('wait'): g_, m_ = to[:2] if to else (ground, gait); L.append({'file': f'{g_}/{n}.mp3', 'group': f'{g_}_{m_}_{"ab"[q]}', 'lufs': LOUD})
    if o.get('more_of'): w, N = o['more_of']; M, K = make('was', w, (ground, gait, {v: k for k, v in N.items()})); L = sorted(L+M, key=lambda l: l['file'])
    print(f'{ground} {gait}: {len(raw)} steps {raw[0]["gap"]*1000:.0f} ms apart, in the game {[sum(l["group"][-1] == q for l in L) for q in "ab"]}, waiting {len(no("wait"))}, rang {hol:.1f} dB, feet differ {abs(np.mean([r["f"] for r in got[0]], 0)-np.mean([r["f"] for r in got[1]], 0)).mean():.1f} dB, {lv[0]-lv[1]:+.1f} loud', flush=True); return L, [key]+[v[0] for v in o.get('also', [])]+([o['toe'][0]] if o.get('toe') and o['toe'][0] != key else [])+[v[0] for v in o.get('under', ())]+(sorted({k for k, _ in o['press'][0]}) if o.get('press') else [])+([o['spare'][0]] if o.get('spare') else [])+(['fs_845991'] if 'crack' in o else [])+(K if o.get('more_of') else [])+(sorted({k for k, _ in SLEEVE}) if o.get('push') else [])

if __name__ == '__main__':
    import concurrent.futures as cf; ask = sys.argv[2:] or [g for g in WAY if g != 'was']; jobs = [(g, m) for g in ask for m in WAY[g]]; p = OUT+'/sounds.json'; os.makedirs(OUT, exist_ok=True); old = json.load(open(p)) if os.path.exists(p) else []
    with cf.ProcessPoolExecutor(6) as ex: R = list(ex.map(make, *zip(*jobs)))
    L = [l for l in old if l['file'].split('/')[0] not in ask]+[l for r, _ in R for l in r]; open(p, 'w', newline='\n').write('[\n'+',\n'.join(' '+json.dumps(l) for l in L)+'\n]\n')
    S = json.load(open(H+'/../real/sources.json', encoding='utf8')); q = H+'/used.json'; U = json.load(open(q)) if os.path.exists(q) else {}
    for (g, m), (_, k) in zip(jobs, R): U[f'{g}/{m}'] = k
    if 'STEPS_OUT' not in os.environ: open(q, 'w', newline='\n').write(json.dumps(U, indent=1)+'\n')
    ks = sorted({k for v in U.values() for k in v}); miss = [k for k in ks if k not in S]
    line = lambda k: f"| {k} | [{S[k].get('title') or S[k]['file'].split('/')[-1]}]({S[k].get('page') or 'https://archive.org/details/'+S[k]['item']}) | {S[k].get('by') or 'the archive named on its page'} |" if k in S else f'| {k} | ? | ? |'
    open(OUT+'/README.md', 'w', encoding='utf8', newline='\n').write('# The hero\'s steps\n\nMade by `tools/vista/sound/steps/steps.py`: single footfalls out of passages in which one person walks, runs and sprints in boots. Cut, filtered, set to one level; nothing is synthesised. All recordings are Creative Commons Zero 1.0 (public domain), said so on their own pages when they were fetched (2027-01-01).\n\n| set | recordings |\n|---|---|\n'+''.join(f'| {k} | {", ".join(v)} |\n' for k, v in sorted(U.items()))+'\n| recording | title | author |\n|---|---|---|\n'+'\n'.join(map(line, ks))+'\n'); print(len(L), 'takes listed', *(['MISSING IN sources.json:', *miss] if miss else []))
