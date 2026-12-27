# Measured sounds of the Sunken Crypt Choir

Made by `check_choir.py` from the finished mp3 files, measured as in `report.md`. LUFS: loops over their whole length, single sounds at their loudest 0.4 s.

## The room (`room_ir.wav`, 4.4 s, stereo)

| band Hz | decay time T30, s | first 80 ms against the rest, dB |
|---|---|---|
| 125 | 3.1 | -2 |
| 250 | 3.5 | -0 |
| 500 | 3.4 | -1 |
| 1000 | 3.3 | -2 |
| 2000 | 2.8 | -0 |
| 4000 | 2.0 | 2 |
| 8000 | 1.5 | 4 |

Strongest narrow line 4.1 dB over its octave (noise 0.8): the room holds no note. Left and right alike: 0.05 (0 = wide, 1 = mono).

## Loop seams

"rank" = percent of 400 places inside the same loop that change less than the seam does; below about 95 nobody can point at it.

| loop | step at seam / largest inside | step rank | level change 21 ms (rank) | level change 0.5 s (rank) |
|---|---|---|---|---|
| room_air | 0.0012 / 0.0147 | 39 | 0.5 dB (18) | 0.1 dB (16) |
| room_storm | 0.0002 / 0.0112 | 10 | 0.9 dB (27) | 3.8 dB (95) |
| water_lap | 0.0107 / 0.1535 | 89 | 1.0 dB (26) | 1.1 dB (35) |
| water_trickle | 0.0046 / 0.4364 | 14 | 1.9 dB (52) | 1.1 dB (68) |
| candle_bed | 0.0007 / 0.0859 | 15 | 6.4 dB (68) | 5.5 dB (76) |
| snow_sift | 0.0021 / 0.3778 | 17 | 1.5 dB (58) | 0.8 dB (42) |

## Groups

Line = dB by which the strongest narrow line stands over the octave around it, typical / worst moment. Plain noise 4 / 6; short sounds read a few dB higher by themselves; a whistled tune reads 14 and up, all the time.

| group | files | length s | ch | loudness | spread LU | peak dBFS | line |
|---|---|---|---|---|---|---|---|
| room_air | 1 | 46.00-46.00 | 2 | -20.0 | 0.0 | -10.9 | 5 / 7 |
| room_storm | 1 | 38.00-38.00 | 2 | -20.0 | 0.0 | -8.5 | 4 / 7 |
| water_lap | 1 | 41.00-41.00 | 2 | -20.0 | 0.0 | -3.2 | 7 / 12 |
| water_trickle | 1 | 33.00-33.00 | 1 | -20.3 | 0.0 | -2.2 | 6 / 9 |
| candle_bed | 1 | 35.00-35.00 | 2 | -22.3 | 0.0 | -2.2 | 5 / 8 |
| snow_sift | 1 | 31.00-31.00 | 2 | -25.9 | 0.0 | -2.8 | 4 / 6 |
| window_gust | 6 | 4.43-7.72 | 2 | -16.0 | 0.0 | -8.4 | 5 / 7 |
| drip_water | 20 | 0.17-0.34 | 1 | -25.2 | 0.1 | -2.7 | 8 / 15 |
| drip_stone | 12 | 0.09-0.15 | 1 | -24.9 | 0.2 | -2.8 | 8 / 12 |
| candle_gutter | 9 | 0.49-1.25 | 1 | -16.0 | 0.1 | -4.1 | 5 / 10 |
| wax_tick | 12 | 0.05-0.12 | 1 | -30.6 | 0.1 | -3.2 | 7 / 8 |
| candle_drown | 8 | 0.30-0.70 | 1 | -19.0 | 0.0 | -2.8 | 4 / 7 |
| snow_clump | 6 | 0.85-0.85 | 1 | -16.0 | 0.1 | -3.3 | 6 / 11 |
| stone_settle | 5 | 2.25-4.30 | 1 | -16.0 | 0.0 | -9.6 | 5 / 9 |
| stone_grit | 8 | 0.81-2.47 | 1 | -20.7 | 0.1 | -3.3 | 5 / 13 |
| step_water | 20 | 0.48-0.55 | 1 | -19.6 | 0.2 | -3.3 | 5 / 11 |
| step_water_run | 22 | 0.42-0.53 | 1 | -19.0 | 0.0 | -3.4 | 5 / 10 |
| roll_water | 6 | 0.98-1.02 | 1 | -16.0 | 0.0 | -4.5 | 5 / 10 |
| slide_water | 5 | 1.63-1.78 | 1 | -16.0 | 0.0 | -5.4 | 5 / 11 |
| fall_water | 6 | 1.09-1.98 | 1 | -16.0 | 0.0 | -3.5 | 5 / 12 |
| rise_water | 5 | 2.61-2.95 | 1 | -16.0 | 0.0 | -3.2 | 7 / 13 |
| drag_water | 9 | 0.52-1.00 | 1 | -18.2 | 0.0 | -3.0 | 9 / 16 |

165 sounds and the room, 6.7 MB + 0.8 MB. Clipped, off-centre or with a click at an end: none. Listed but not there: 0; there but not listed: 0.
