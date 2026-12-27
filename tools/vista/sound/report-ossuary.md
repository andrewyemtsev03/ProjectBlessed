# Measured sounds of the reliquary ossuary

Made by `check_choir.py` (ossuary) from the finished mp3 files, measured as in `report.md`. LUFS: loops over their whole length, single sounds at their loudest 0.4 s.

## The room (`tomb_ir.wav`, 0.8 s, stereo)

| band Hz | decay time T30, s | first 80 ms against the rest, dB |
|---|---|---|
| 125 | 0.5 | 12 |
| 250 | 0.4 | 11 |
| 500 | 0.4 | 12 |
| 1000 | 0.3 | 16 |
| 2000 | 0.3 | 18 |
| 4000 | 0.2 | 25 |
| 8000 | 0.1 | 33 |

Strongest narrow line 6.3 dB over its octave (noise 0.8): the room holds no note. Left and right alike: -0.05 (0 = wide, 1 = mono).

## Loop seams

"rank" = percent of 400 places inside the same loop that change less than the seam does; below about 95 nobody can point at it.

| loop | step at seam / largest inside | step rank | level change 21 ms (rank) | level change 0.5 s (rank) |
|---|---|---|---|---|
| tomb_air | 0.0003 / 0.0115 | 13 | 3.2 dB (85) | 0.8 dB (78) |
| lamp_bed | 0.0001 / 0.0570 | 24 | 7.6 dB (60) | 2.5 dB (34) |
| lamp_near | 0.0002 / 0.0846 | 43 | 0.3 dB (2) | 0.5 dB (8) |
| root_sift | 0.0042 / 0.3171 | 80 | 0.2 dB (4) | 0.1 dB (4) |

## Groups

Line = dB by which the strongest narrow line stands over the octave around it, typical / worst moment. Plain noise 4 / 6; short sounds read a few dB higher by themselves; a whistled tune reads 14 and up, all the time.

| group | files | length s | ch | loudness | spread LU | peak dBFS | line |
|---|---|---|---|---|---|---|---|
| tomb_air | 1 | 43.00-43.00 | 2 | -20.0 | 0.0 | -11.2 | 4 / 7 |
| lamp_bed | 1 | 37.00-37.00 | 2 | -28.2 | 0.0 | -2.2 | 5 / 8 |
| lamp_near | 1 | 31.00-31.00 | 1 | -25.7 | 0.0 | -2.2 | 6 / 9 |
| root_sift | 1 | 39.00-39.00 | 1 | -29.6 | 0.0 | -2.2 | 5 / 8 |
| earth_settle | 6 | 2.20-4.24 | 1 | -16.0 | 0.0 | -10.2 | 6 / 9 |
| grit_fall | 14 | 0.65-2.04 | 1 | -22.2 | 0.1 | -2.9 | 5 / 9 |
| bone_shift | 14 | 0.12-0.80 | 1 | -25.7 | 0.0 | -3.1 | 6 / 10 |
| lamp_tick | 16 | 0.04-0.20 | 1 | -31.8 | 0.1 | -2.4 | 6 / 10 |
| lamp_breath | 10 | 0.51-1.03 | 1 | -16.0 | 0.0 | -4.3 | 6 / 9 |
| glass_tick | 16 | 0.02-0.29 | 1 | -29.2 | 0.1 | -2.9 | 7 / 12 |
| moth_jar | 10 | 0.85-2.15 | 1 | -21.6 | 0.1 | -3.3 | 5 / 12 |
| root_creak | 7 | 0.90-1.13 | 1 | -16.0 | 0.0 | -3.9 | 6 / 11 |
| step_tile | 20 | 0.16-0.19 | 1 | -22.8 | 0.0 | -3.3 | 5 / 7 |
| step_dust | 18 | 0.39-0.49 | 1 | -18.0 | 0.0 | -3.3 | 6 / 10 |
| step_bone | 24 | 0.18-0.30 | 1 | -20.3 | 0.0 | -3.3 | 5 / 9 |
| step_bone_snap | 12 | 0.26-0.38 | 1 | -21.3 | 0.0 | -3.3 | 5 / 8 |
| step_glass | 24 | 0.16-0.36 | 1 | -20.5 | 0.0 | -3.1 | 5 / 11 |
| step_glass_crack | 12 | 0.16-0.36 | 1 | -19.1 | 0.1 | -2.8 | 6 / 8 |
| roll_tile | 7 | 1.01-1.05 | 1 | -16.0 | 0.0 | -4.6 | 5 / 9 |
| slide_tile | 6 | 1.03-1.12 | 1 | -16.0 | 0.0 | -4.0 | 5 / 9 |
| fall_tile | 7 | 1.21-1.34 | 1 | -16.0 | 0.0 | -4.2 | 6 / 9 |
| rise_tile | 6 | 1.18-1.26 | 1 | -16.0 | 0.0 | -4.4 | 5 / 8 |
| drag_dry | 9 | 0.34-0.63 | 1 | -16.5 | 0.0 | -3.3 | 4 / 10 |
| glass_belljar | 8 | 0.82-1.02 | 1 | -18.5 | 0.1 | -2.7 | 7 / 12 |
| reliquary_break | 7 | 0.70-0.97 | 1 | -17.8 | 0.1 | -3.2 | 5 / 9 |
| bone_collapse | 6 | 2.44-3.16 | 1 | -16.0 | 0.1 | -5.1 | 5 / 8 |
| bone_scatter | 12 | 0.41-0.69 | 1 | -20.8 | 0.2 | -3.3 | 7 / 13 |
| glass_scatter | 9 | 0.41-1.07 | 1 | -17.6 | 0.0 | -3.1 | 5 / 13 |

284 sounds and the room, 4.2 MB + 0.1 MB. Clipped, off-centre or with a click at an end: none. Listed but not there: 0; there but not listed: 0.
