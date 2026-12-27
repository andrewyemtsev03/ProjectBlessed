# Measured sounds of the red canyon court

Made by `check_choir.py` (court) from the finished mp3 files, measured as in `report.md`. LUFS: loops over their whole length, single sounds at their loudest 0.4 s.

## The two echoes (stereo)

| echo | answers after | half of its energy within | strongest narrow line (noise) |
|---|---|---|---|
| `canyon_ir.wav` | 126 ms (-10 dB), 421 ms (0 dB), 511 ms (-9 dB), 865 ms (-9 dB), 1325 ms (-19 dB) | 427 ms | 6.0 dB (1.5) |
| `arcade_ir.wav` | 16 ms (0 dB), 30 ms (-4 dB), 40 ms (-7 dB), 54 ms (-5 dB), 76 ms (-11 dB), 104 ms (-13 dB) | 20 ms | 5.0 dB (2.4) |

## Loop seams

"rank" = percent of 400 places inside the same loop that change less than the seam does; below about 95 nobody can point at it.

| loop | step at seam / largest inside | step rank | level change 21 ms (rank) | level change 0.5 s (rank) |
|---|---|---|---|---|
| court_air | 0.0018 / 0.0127 | 63 | 2.3 dB (70) | 0.5 dB (44) |
| canyon_wind | 0.0004 / 0.0244 | 12 | 3.3 dB (92) | 1.9 dB (83) |
| arcade_wind | 0.0003 / 0.0153 | 15 | 1.8 dB (57) | 1.2 dB (40) |
| sand_blown | 0.0007 / 0.4546 | 54 | 3.7 dB (34) | 8.4 dB (86) |
| sand_fall | 0.0009 / 0.4078 | 10 | 0.0 dB (2) | 0.2 dB (14) |
| cloth_luff | 0.0054 / 0.0849 | 93 | 0.4 dB (9) | 0.1 dB (1) |

## Groups

Line = dB by which the strongest narrow line stands over the octave around it, typical / worst moment. Plain noise 4 / 6; short sounds read a few dB higher by themselves; a whistled tune reads 14 and up, all the time.

| group | files | length s | ch | loudness | spread LU | peak dBFS | line |
|---|---|---|---|---|---|---|---|
| court_air | 1 | 43.00-43.00 | 2 | -20.0 | 0.0 | -10.4 | 4 / 7 |
| canyon_wind | 1 | 42.00-42.00 | 2 | -20.0 | 0.0 | -10.2 | 5 / 7 |
| arcade_wind | 1 | 37.00-37.00 | 2 | -20.0 | 0.0 | -7.2 | 5 / 7 |
| sand_blown | 1 | 34.00-34.00 | 2 | -27.0 | 0.0 | -2.2 | 4 / 6 |
| sand_fall | 1 | 39.00-39.00 | 1 | -20.4 | 0.0 | -2.1 | 4 / 6 |
| cloth_luff | 1 | 29.00-29.00 | 1 | -22.3 | 0.0 | -2.2 | 5 / 7 |
| canyon_gust | 7 | 4.20-7.78 | 2 | -16.0 | 0.0 | -8.4 | 5 / 12 |
| sand_gust | 8 | 2.13-3.88 | 1 | -19.2 | 0.0 | -3.4 | 4 / 9 |
| cloth_snap | 14 | 0.40-0.72 | 1 | -19.4 | 0.1 | -3.3 | 5 / 11 |
| cloth_flap | 10 | 1.46-2.34 | 1 | -16.0 | 0.0 | -5.4 | 5 / 9 |
| pole_creak | 10 | 0.93-2.31 | 1 | -16.0 | 0.0 | -3.6 | 6 / 10 |
| wood_tick | 16 | 0.07-0.28 | 1 | -25.3 | 0.0 | -3.2 | 6 / 12 |
| pebble_fall | 12 | 0.71-1.20 | 1 | -21.6 | 0.5 | -3.2 | 6 / 11 |
| rock_far | 6 | 2.10-3.20 | 1 | -16.0 | 0.0 | -3.9 | 6 / 8 |
| vulture_hiss | 8 | 0.91-1.42 | 1 | -16.0 | 0.0 | -3.6 | 6 / 9 |
| vulture_grunt | 10 | 0.29-1.57 | 1 | -20.6 | 0.0 | -3.3 | 6 / 11 |
| vulture_up | 7 | 4.00-4.15 | 1 | -16.0 | 0.1 | -4.6 | 6 / 13 |
| vulture_land | 6 | 1.38-1.51 | 1 | -16.0 | 0.0 | -4.5 | 5 / 8 |
| vulture_shake | 8 | 0.55-0.99 | 1 | -18.9 | 0.0 | -3.4 | 6 / 10 |
| step_drift | 20 | 0.35-0.45 | 1 | -16.0 | 0.0 | -3.4 | 5 / 10 |
| step_paving | 20 | 0.20-0.22 | 1 | -20.7 | 0.0 | -3.1 | 5 / 7 |
| step_slab | 20 | 0.12-0.18 | 1 | -23.6 | 0.0 | -3.4 | 5 / 9 |
| step_rubble | 24 | 0.18-0.27 | 1 | -21.5 | 0.0 | -3.2 | 5 / 10 |
| step_rubble_slip | 12 | 0.38-0.49 | 1 | -20.1 | 0.0 | -3.3 | 5 / 8 |
| roll_court | 7 | 1.01-1.05 | 1 | -16.0 | 0.0 | -4.8 | 5 / 9 |
| slide_court | 6 | 1.03-1.12 | 1 | -16.0 | 0.0 | -3.7 | 5 / 8 |
| fall_court | 7 | 1.26-1.36 | 1 | -16.0 | 0.0 | -3.9 | 5 / 9 |
| roll_drift | 7 | 1.02-1.06 | 1 | -16.0 | 0.1 | -5.7 | 5 / 8 |
| slide_drift | 6 | 1.28-1.30 | 1 | -16.0 | 0.0 | -4.1 | 5 / 8 |
| fall_drift | 7 | 1.11-1.25 | 1 | -16.0 | 0.0 | -4.7 | 5 / 9 |
| rise_court | 6 | 1.18-1.25 | 1 | -16.0 | 0.0 | -4.0 | 5 / 10 |
| drag_court | 9 | 0.40-0.62 | 1 | -21.3 | 0.0 | -3.3 | 5 / 9 |
| jar_small | 9 | 0.45-0.77 | 1 | -21.6 | 0.0 | -3.3 | 6 / 11 |
| jar_big | 8 | 1.20-1.29 | 1 | -18.9 | 0.1 | -3.4 | 5 / 8 |
| clay_scatter | 10 | 0.48-0.76 | 1 | -18.0 | 0.0 | -3.4 | 5 / 10 |
| wood_splinter | 10 | 0.33-0.51 | 1 | -16.0 | 0.0 | -3.4 | 6 / 11 |
| wagon_break | 6 | 2.13-2.69 | 1 | -16.0 | 0.1 | -3.7 | 6 / 10 |
| awning_fall | 6 | 2.19-2.35 | 1 | -16.0 | 0.0 | -6.3 | 5 / 9 |
| stall_break | 5 | 1.82-2.17 | 1 | -16.0 | 0.0 | -4.2 | 6 / 12 |

333 sounds and the two echoes, 7.9 MB + 0.4 MB. Clipped, off-centre or with a click at an end: none. Listed but not there: 0; there but not listed: 0.
