# Measured sounds of the glassworks

Made by `check_choir.py` (glassworks) from the finished mp3 files, measured as in `report.md`. LUFS: loops over their whole length, single sounds at their loudest 0.4 s.

## The room (`hall_ir.wav`, 1.2 s, stereo)

| band Hz | decay time T30, s | first 80 ms against the rest, dB |
|---|---|---|
| 125 | 2.3 | 4 |
| 250 | 2.0 | 6 |
| 500 | 1.4 | 7 |
| 1000 | 1.1 | 7 |
| 2000 | 0.7 | 18 |
| 4000 | 0.6 | 15 |
| 8000 | 0.4 | 18 |

Strongest narrow line 3.8 dB over its octave (noise 0.8): the room holds no note. Left and right alike: 0.23 (0 = wide, 1 = mono).

## Loop seams

"rank" = percent of 400 places inside the same loop that change less than the seam does; below about 95 nobody can point at it.

| loop | step at seam / largest inside | step rank | level change 21 ms (rank) | level change 0.5 s (rank) |
|---|---|---|---|---|
| rain_open | 0.0300 / 0.3263 | 65 | 0.6 dB (67) | 0.1 dB (14) |
| rain_brick | 0.0445 / 0.4338 | 93 | 0.9 dB (40) | 1.1 dB (94) |
| rain_puddle | 0.0027 / 0.3455 | 10 | 1.0 dB (43) | 0.7 dB (82) |
| rain_glass | 0.0051 / 0.5351 | 67 | 0.1 dB (2) | 0.0 dB (2) |
| rain_timber | 0.0218 / 0.4312 | 76 | 0.5 dB (22) | 0.5 dB (66) |
| rain_kiln | 0.0720 / 0.5945 | 92 | 2.0 dB (61) | 0.5 dB (11) |
| kiln_roar | 0.0000 / 0.0076 | 0 | 1.7 dB (58) | 0.7 dB (50) |
| kiln_mouth | 0.0018 / 0.2042 | 49 | 0.0 dB (0) | 0.2 dB (3) |

## Groups

Line = dB by which the strongest narrow line stands over the octave around it, typical / worst moment. Plain noise 4 / 6; short sounds read a few dB higher by themselves; a whistled tune reads 14 and up, all the time.

| group | files | length s | ch | loudness | spread LU | peak dBFS | line |
|---|---|---|---|---|---|---|---|
| rain_open | 1 | 47.00-47.00 | 2 | -20.0 | 0.0 | -9.3 | 5 / 8 |
| rain_brick | 1 | 37.00-37.00 | 2 | -20.0 | 0.0 | -5.4 | 4 / 7 |
| rain_puddle | 1 | 41.00-41.00 | 1 | -20.0 | 0.0 | -6.3 | 6 / 9 |
| rain_glass | 1 | 35.00-35.00 | 1 | -28.2 | 0.0 | -2.3 | 6 / 8 |
| rain_timber | 1 | 33.00-33.00 | 1 | -22.3 | 0.0 | -2.2 | 5 / 8 |
| rain_kiln | 1 | 31.00-31.00 | 1 | -20.2 | 0.0 | -2.3 | 5 / 8 |
| kiln_roar | 1 | 43.00-43.00 | 1 | -20.0 | 0.0 | -9.5 | 5 / 7 |
| kiln_mouth | 1 | 29.00-29.00 | 1 | -22.4 | 0.0 | -2.3 | 5 / 7 |
| roof_gust | 6 | 4.03-6.76 | 2 | -16.0 | 0.0 | -9.1 | 5 / 9 |
| far_thunder | 6 | 10.37-17.31 | 2 | -16.0 | 0.0 | -11.6 | 7 / 12 |
| kiln_tick | 14 | 0.06-0.24 | 1 | -28.1 | 0.0 | -3.2 | 7 / 8 |
| kiln_settle | 7 | 1.01-1.10 | 1 | -16.1 | 0.0 | -3.2 | 5 / 12 |
| drop_sizzle | 14 | 0.41-1.08 | 1 | -18.0 | 0.0 | -3.0 | 5 / 7 |
| steam_puff | 6 | 1.68-2.50 | 1 | -17.5 | 0.0 | -3.4 | 6 / 9 |
| beam_drip | 18 | 0.07-0.18 | 1 | -29.1 | 0.1 | -3.0 | 5 / 8 |
| glass_drop | 14 | 0.13-0.26 | 1 | -20.3 | 0.0 | -3.1 | 9 / 16 |
| shard_slide | 9 | 0.73-1.07 | 1 | -16.0 | 0.0 | -3.7 | 7 / 15 |
| bottle_roll | 7 | 1.73-3.65 | 1 | -17.0 | 0.1 | -3.3 | 8 / 14 |
| slate_shift | 7 | 0.82-0.93 | 1 | -21.2 | 0.0 | -3.4 | 6 / 11 |
| pipe_shift | 8 | 0.49-0.99 | 1 | -21.3 | 0.0 | -3.3 | 7 / 15 |
| step_brick | 20 | 0.20-0.22 | 1 | -23.7 | 0.0 | -3.3 | 5 / 8 |
| step_puddle | 20 | 0.29-0.38 | 1 | -22.5 | 0.1 | -2.6 | 6 / 10 |
| step_shards | 22 | 0.22-0.39 | 1 | -17.6 | 0.1 | -2.2 | 7 / 11 |
| step_grind | 27 | 0.19-0.35 | 1 | -19.9 | 0.0 | -3.3 | 6 / 12 |
| step_sand | 14 | 0.27-0.33 | 1 | -16.5 | 0.0 | -3.4 | 5 / 7 |
| roll_brick | 7 | 0.80-0.87 | 1 | -16.0 | 0.1 | -4.4 | 5 / 10 |
| slide_brick | 6 | 0.99-1.08 | 1 | -16.0 | 0.1 | -3.6 | 4 / 10 |
| fall_brick | 7 | 0.50-1.05 | 1 | -16.0 | 0.0 | -3.7 | 6 / 14 |
| rise_brick | 6 | 1.30-1.44 | 1 | -19.9 | 0.0 | -3.3 | 6 / 10 |
| drag_wet | 9 | 0.38-0.62 | 1 | -16.0 | 0.0 | -3.7 | 6 / 14 |
| glass_flask | 9 | 0.42-0.71 | 1 | -22.5 | 0.1 | -2.4 | 9 / 26 |
| glass_bottle | 10 | 0.78-0.98 | 1 | -20.1 | 0.1 | -3.1 | 8 / 16 |
| glass_carboy | 7 | 1.48-2.64 | 1 | -16.0 | 0.1 | -3.4 | 6 / 19 |
| glass_rack | 5 | 4.49-4.65 | 1 | -16.0 | 0.0 | -5.8 | 7 / 20 |
| shard_scatter | 10 | 0.51-1.09 | 1 | -21.0 | 0.0 | -2.4 | 6 / 15 |

303 sounds and the room, 8.7 MB + 0.2 MB. Clipped, off-centre or with a click at an end: none. Listed but not there: 0; there but not listed: 0.
