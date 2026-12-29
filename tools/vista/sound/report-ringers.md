# Measured sounds of the ringers’ gallery

Made by `check_choir.py` (ringers) from the finished mp3 files, measured as in `report.md`. LUFS: loops over their whole length, single sounds at their loudest 0.4 s.

## The room (`gallery_ir.wav`, 0.9 s, stereo)

| band Hz | decay time T30, s | first 80 ms against the rest, dB |
|---|---|---|
| 125 | 0.5 | 9 |
| 250 | 0.5 | 8 |
| 500 | 0.6 | 5 |
| 1000 | 0.5 | 6 |
| 2000 | 0.4 | 7 |
| 4000 | 0.3 | 11 |
| 8000 | 0.3 | 14 |

Strongest narrow line 4.6 dB over its octave (noise 0.8): the room holds no note. Left and right alike: 0.05 (0 = wide, 1 = mono).

## Loop seams

"rank" = percent of 400 places inside the same loop that change less than the seam does; below about 95 nobody can point at it.

| loop | step at seam / largest inside | step rank | level change 21 ms (rank) | level change 0.5 s (rank) |
|---|---|---|---|---|
| gallery_air | 0.0004 / 0.0159 | 15 | 4.1 dB (94) | 1.0 dB (90) |
| shutter_wind | 0.0087 / 0.0216 | 97 | 0.0 dB (2) | 0.0 dB (7) |

## Groups

Line = dB by which the strongest narrow line stands over the octave around it, typical / worst moment. Plain noise 4 / 6; short sounds read a few dB higher by themselves; a whistled tune reads 14 and up, all the time.

| group | files | length s | ch | loudness | spread LU | peak dBFS | line |
|---|---|---|---|---|---|---|---|
| gallery_air | 1 | 41.00-41.00 | 2 | -20.0 | 0.0 | -11.2 | 4 / 7 |
| shutter_wind | 1 | 47.00-47.00 | 1 | -20.0 | 0.0 | -7.8 | 5 / 8 |
| clock_tick | 7 | 0.27-0.28 | 1 | -19.1 | 0.0 | -3.2 | 6 / 7 |
| clock_tock | 7 | 0.30-0.31 | 1 | -18.2 | 0.0 | -3.2 | 6 / 8 |
| clock_ratchet | 6 | 1.18-1.23 | 1 | -16.0 | 0.0 | -3.3 | 6 / 10 |
| rope_creak | 12 | 0.68-1.68 | 1 | -16.0 | 0.0 | -3.3 | 5 / 9 |
| body_brushed | 10 | 0.42-0.66 | 1 | -19.2 | 0.0 | -3.4 | 5 / 8 |
| body_struck | 9 | 0.45-0.47 | 1 | -17.1 | 0.0 | -3.3 | 5 / 8 |
| body_knocks | 9 | 0.37-0.40 | 1 | -16.0 | 0.0 | -3.3 | 5 / 8 |
| step_plank | 22 | 0.25-0.27 | 1 | -18.5 | 0.0 | -3.3 | 6 / 10 |
| plank_creak | 10 | 0.31-0.56 | 1 | -16.6 | 0.0 | -3.3 | 6 / 7 |
| timber_settle | 12 | 0.23-2.44 | 1 | -21.7 | 0.0 | -3.3 | 5 / 8 |

106 sounds and the room, 1.8 MB + 0.2 MB. Clipped, off-centre or with a click at an end: none. Listed but not there: 0; there but not listed: 0.
