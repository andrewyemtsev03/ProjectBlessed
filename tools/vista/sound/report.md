# Measured sounds of the Vista

Made by `check.py` from the finished files. Loudness: LUFS, loops over their whole length, single sounds at their loudest 0.4 s.

## Loops: is the seam clean?

"rank" = percent of 400 random places inside the same loop that change *less* than the seam does. A seam nobody can point at ranks anywhere below about 95.

| loop | file | step at seam | largest step inside | step rank | level change 21 ms (rank) | level change 0.5 s (rank) | spectrum change rank 21 ms / 0.5 s |
|---|---|---|---|---|---|---|---|
| wind_base | mp3 | 0.0096 | 0.0651 | 86 | 0.5 dB (32) | 0.7 dB (80) | 78 / 32 |
| wind_spindrift | mp3 | 0.0332 | 0.3642 | 72 | 0.7 dB (75) | 3.3 dB (87) | 2 / 91 |
| wind_crevasse | mp3 | 0.0002 | 0.0126 | 8 | 0.3 dB (10) | 0.2 dB (23) | 79 / 86 |
| fire | mp3 | 0.0031 | 0.2063 | 15 | 3.0 dB (68) | 0.8 dB (46) | 94 / 83 |
| fire_roar | mp3 | 0.0007 | 0.0179 | 54 | 3.2 dB (69) | 0.3 dB (20) | 29 / 46 |

Mp3 loops carry 0.4 s of extra sound on both sides. The two places the player jumps between differ by (dB relative to the sound itself): wind_base -180, wind_spindrift -8, wind_crevasse -28, fire -180, fire_roar -44.

## Is anything pitched?

dB by which the strongest narrow line stands over the octave around it: whole sound / typical moment / worst 5 % of moments. White noise measured the same way: 0.6 / 4.1 / 6.0. Rejected wind recordings are included for comparison when available.

| sound | whole | at | typical | worst 5 % |
|---|---|---|---|---|
| wind_base_loop.mp3 | 1.0 | 638 Hz | 4.8 | 7.0 |
| wind_spindrift_loop.mp3 | 0.2 | 2233 Hz | 4.1 | 6.4 |
| wind_crevasse_loop.mp3 | 1.6 | 182 Hz | 5.0 | 8.1 |
| fire_loop.mp3 | 0.8 | 7504 Hz | 4.8 | 6.9 |
| fire_roar_loop.mp3 | 0.6 | 1552 Hz | 4.4 | 6.6 |
| wind_gust_01.mp3 | 2.0 | 720 Hz | 4.9 | 7.0 |
| wind_gust_02.mp3 | 2.3 | 1036 Hz | 5.5 | 7.7 |
| wind_gust_03.mp3 | 1.5 | 720 Hz | 4.9 | 7.3 |
| wind_gust_04.mp3 | 3.0 | 638 Hz | 5.0 | 7.7 |
| wind_gust_05.mp3 | 1.5 | 284 Hz | 4.7 | 6.7 |
| wind_gust_06.mp3 | 2.6 | 638 Hz | 4.9 | 6.8 |
| wind_gust_07.mp3 | 1.5 | 720 Hz | 4.9 | 7.2 |

Archived reference measurements from the original wind recordings

| sound | whole | at | typical | worst 5 % |
|---|---|---|---|---|
| rejected: w_arctic | 2.6 | 813 Hz | 13.8 | 16.2 |
| rejected: w_winter | 2.1 | 321 Hz | 7.0 | 10.2 |

## Groups

| group | files | length s | loudness | spread LU | highest peak dBFS | line: typical / worst |
|---|---|---|---|---|---|---|
| wind_base | 1 | 42.00-42.00 | -20.0 | 0.0 | -10.9 | 5 / 7 |
| wind_spindrift | 1 | 31.00-31.00 | -20.0 | 0.0 | -5.2 | 4 / 6 |
| wind_crevasse | 1 | 37.00-37.00 | -20.0 | 0.0 | -11.4 | 5 / 8 |
| fire | 1 | 39.00-39.00 | -20.0 | 0.0 | -4.4 | 5 / 7 |
| fire_roar | 1 | 29.00-29.00 | -20.0 | 0.0 | -8.6 | 4 / 7 |
| wind_gust | 7 | 4.22-7.98 | -16.0 | 0.0 | -7.3 | 5 / 8 |
| fire_flare | 6 | 1.11-2.00 | -16.0 | 0.0 | -7.2 | 6 / 12 |
| fire_pop | 12 | 0.17-0.22 | -34.1 | 0.2 | -1.6 | 7 / 9 |
| chain_creak | 8 | 1.50-2.18 | -16.0 | 0.0 | -3.5 | 8 / 20 |
| chain_clink | 9 | 0.33-0.64 | -20.1 | 0.0 | -3.4 | 6 / 16 |
| ribbon_flutter | 7 | 1.69-2.05 | -23.7 | 0.1 | -3.3 | 6 / 11 |
| ribbon_snap | 8 | 0.18-0.34 | -25.8 | 0.1 | -2.7 | 7 / 11 |
| step_snow | 10 | 0.34-0.52 | -18.0 | 0.1 | -2.8 | 6 / 10 |
| step_deepsnow | 9 | 0.69-0.81 | -16.0 | 0.0 | -3.6 | 6 / 10 |
| step_wetstone | 9 | 0.33-0.38 | -19.0 | 0.0 | -3.2 | 5 / 9 |
| step_stone | 9 | 0.31-0.33 | -21.3 | 0.0 | -3.2 | 6 / 17 |
| drip | 9 | 0.09-0.13 | -25.8 | 0.1 | -2.6 | 8 / 9 |
| snowslide | 5 | 2.31-4.09 | -16.0 | 0.0 | -4.8 | 6 / 10 |
| crack | 5 | 5.01-6.10 | -16.0 | 0.0 | -4.3 | 6 / 11 |
| crow | 7 | 0.47-2.09 | -16.6 | 0.0 | -3.3 | 10 / 22 |
| wings | 5 | 2.03-2.44 | -16.0 | 0.0 | -3.4 | 6 / 9 |
| lantern_creak | 6 | 0.35-0.54 | -18.5 | 0.0 | -3.3 | 8 / 15 |

## Every file

| file | s | ch | mp3 peak | mp3 LUFS | mp3 kB |
|---|---|---|---|---|---|
| wind_base_loop | 42.00 | 2 | -10.9 | -20.0 | 868 |
| wind_spindrift_loop | 31.00 | 2 | -5.2 | -20.0 | 686 |
| wind_crevasse_loop | 37.00 | 2 | -11.4 | -20.0 | 738 |
| fire_loop | 39.00 | 1 | -4.4 | -20.0 | 434 |
| fire_roar_loop | 29.00 | 1 | -8.6 | -20.0 | 244 |
| wind_gust_01 | 4.82 | 2 | -9.8 | -16.0 | 95 |
| wind_gust_02 | 6.21 | 2 | -10.6 | -16.0 | 121 |
| wind_gust_03 | 7.38 | 2 | -7.3 | -16.0 | 145 |
| wind_gust_04 | 4.22 | 2 | -9.2 | -16.0 | 82 |
| wind_gust_05 | 7.98 | 2 | -9.0 | -16.0 | 155 |
| wind_gust_06 | 5.83 | 2 | -9.2 | -16.0 | 111 |
| wind_gust_07 | 6.81 | 2 | -7.9 | -16.0 | 134 |
| fire_flare_01 | 1.42 | 1 | -8.7 | -16.0 | 18 |
| fire_flare_02 | 1.11 | 1 | -8.6 | -16.0 | 15 |
| fire_flare_03 | 1.65 | 1 | -8.9 | -16.0 | 20 |
| fire_flare_04 | 1.83 | 1 | -9.0 | -16.0 | 23 |
| fire_flare_05 | 1.74 | 1 | -7.3 | -16.0 | 25 |
| fire_flare_06 | 2.00 | 1 | -7.2 | -16.0 | 27 |
| fire_pop_01 | 0.19 | 1 | -5.5 | -34.1 | 4 |
| fire_pop_02 | 0.22 | 1 | -6.6 | -34.1 | 4 |
| fire_pop_03 | 0.21 | 1 | -3.5 | -34.1 | 4 |
| fire_pop_04 | 0.22 | 1 | -4.4 | -34.0 | 4 |
| fire_pop_05 | 0.17 | 1 | -4.1 | -34.2 | 3 |
| fire_pop_06 | 0.21 | 1 | -8.3 | -34.1 | 3 |
| fire_pop_07 | 0.20 | 1 | -5.5 | -34.1 | 3 |
| fire_pop_08 | 0.21 | 1 | -6.2 | -34.1 | 4 |
| fire_pop_09 | 0.20 | 1 | -3.1 | -34.1 | 3 |
| fire_pop_10 | 0.20 | 1 | -2.0 | -34.3 | 3 |
| fire_pop_11 | 0.20 | 1 | -1.6 | -34.1 | 3 |
| fire_pop_12 | 0.22 | 1 | -4.3 | -34.1 | 4 |
| chain_creak_01 | 2.14 | 1 | -7.6 | -16.0 | 21 |
| chain_creak_02 | 1.80 | 1 | -5.5 | -16.0 | 20 |
| chain_creak_03 | 1.90 | 1 | -7.7 | -16.0 | 19 |
| chain_creak_04 | 1.50 | 1 | -3.7 | -16.0 | 16 |
| chain_creak_05 | 1.96 | 1 | -6.3 | -16.0 | 19 |
| chain_creak_06 | 1.51 | 1 | -6.5 | -16.0 | 16 |
| chain_creak_07 | 2.18 | 1 | -3.5 | -16.0 | 24 |
| chain_creak_08 | 2.15 | 1 | -4.5 | -16.0 | 23 |
| chain_clink_01 | 0.38 | 1 | -5.2 | -20.1 | 5 |
| chain_clink_02 | 0.46 | 1 | -4.4 | -20.1 | 5 |
| chain_clink_03 | 0.64 | 1 | -6.4 | -20.0 | 6 |
| chain_clink_04 | 0.35 | 1 | -4.7 | -20.1 | 5 |
| chain_clink_05 | 0.54 | 1 | -3.8 | -20.1 | 6 |
| chain_clink_06 | 0.34 | 1 | -3.6 | -20.1 | 5 |
| chain_clink_07 | 0.41 | 1 | -3.5 | -20.1 | 5 |
| chain_clink_08 | 0.33 | 1 | -4.1 | -20.1 | 4 |
| chain_clink_09 | 0.62 | 1 | -3.4 | -20.1 | 7 |
| ribbon_flutter_01 | 1.95 | 1 | -7.9 | -23.7 | 24 |
| ribbon_flutter_02 | 1.69 | 1 | -6.7 | -23.7 | 21 |
| ribbon_flutter_03 | 1.85 | 1 | -6.3 | -23.7 | 24 |
| ribbon_flutter_04 | 1.91 | 1 | -3.3 | -23.7 | 25 |
| ribbon_flutter_05 | 1.84 | 1 | -7.9 | -23.7 | 24 |
| ribbon_flutter_06 | 2.05 | 1 | -4.9 | -23.7 | 27 |
| ribbon_flutter_07 | 1.96 | 1 | -8.8 | -23.7 | 25 |
| ribbon_snap_01 | 0.21 | 1 | -3.1 | -25.8 | 4 |
| ribbon_snap_02 | 0.25 | 1 | -2.7 | -25.8 | 4 |
| ribbon_snap_03 | 0.34 | 1 | -5.6 | -25.8 | 6 |
| ribbon_snap_04 | 0.18 | 1 | -3.5 | -25.8 | 3 |
| ribbon_snap_05 | 0.30 | 1 | -3.8 | -25.8 | 4 |
| ribbon_snap_06 | 0.22 | 1 | -4.5 | -25.9 | 4 |
| ribbon_snap_07 | 0.28 | 1 | -4.4 | -25.8 | 4 |
| ribbon_snap_08 | 0.23 | 1 | -8.5 | -25.8 | 4 |
| step_snow_01 | 0.38 | 1 | -3.9 | -18.0 | 5 |
| step_snow_02 | 0.45 | 1 | -3.6 | -18.0 | 6 |
| step_snow_03 | 0.47 | 1 | -2.8 | -18.0 | 6 |
| step_snow_04 | 0.50 | 1 | -3.4 | -18.0 | 7 |
| step_snow_05 | 0.38 | 1 | -3.1 | -18.1 | 5 |
| step_snow_06 | 0.34 | 1 | -3.9 | -18.1 | 5 |
| step_snow_07 | 0.38 | 1 | -3.2 | -18.1 | 5 |
| step_snow_08 | 0.52 | 1 | -3.6 | -18.0 | 7 |
| step_snow_09 | 0.51 | 1 | -4.0 | -18.0 | 7 |
| step_snow_10 | 0.41 | 1 | -3.8 | -18.1 | 6 |
| step_deepsnow_01 | 0.69 | 1 | -3.8 | -16.0 | 7 |
| step_deepsnow_02 | 0.71 | 1 | -3.9 | -16.0 | 8 |
| step_deepsnow_03 | 0.77 | 1 | -4.7 | -16.0 | 10 |
| step_deepsnow_04 | 0.76 | 1 | -4.7 | -16.0 | 10 |
| step_deepsnow_05 | 0.79 | 1 | -4.2 | -16.0 | 10 |
| step_deepsnow_06 | 0.71 | 1 | -3.6 | -16.0 | 9 |
| step_deepsnow_07 | 0.79 | 1 | -4.3 | -16.0 | 10 |
| step_deepsnow_08 | 0.80 | 1 | -5.0 | -16.0 | 10 |
| step_deepsnow_09 | 0.81 | 1 | -3.6 | -16.0 | 10 |
| step_wetstone_01 | 0.36 | 1 | -3.2 | -19.0 | 5 |
| step_wetstone_02 | 0.36 | 1 | -3.4 | -19.0 | 5 |
| step_wetstone_03 | 0.38 | 1 | -3.4 | -18.9 | 6 |
| step_wetstone_04 | 0.33 | 1 | -3.6 | -19.0 | 4 |
| step_wetstone_05 | 0.36 | 1 | -3.6 | -18.9 | 5 |
| step_wetstone_06 | 0.37 | 1 | -3.5 | -19.0 | 5 |
| step_wetstone_07 | 0.36 | 1 | -3.4 | -18.9 | 5 |
| step_wetstone_08 | 0.35 | 1 | -3.2 | -19.0 | 5 |
| step_wetstone_09 | 0.37 | 1 | -3.3 | -19.0 | 5 |
| step_stone_01 | 0.32 | 1 | -3.8 | -21.3 | 5 |
| step_stone_02 | 0.33 | 1 | -3.7 | -21.3 | 5 |
| step_stone_03 | 0.33 | 1 | -3.9 | -21.3 | 5 |
| step_stone_04 | 0.32 | 1 | -4.2 | -21.3 | 5 |
| step_stone_05 | 0.31 | 1 | -4.5 | -21.3 | 5 |
| step_stone_06 | 0.33 | 1 | -4.0 | -21.3 | 5 |
| step_stone_07 | 0.32 | 1 | -5.1 | -21.3 | 5 |
| step_stone_08 | 0.32 | 1 | -3.2 | -21.3 | 5 |
| step_stone_09 | 0.32 | 1 | -3.6 | -21.3 | 5 |
| drip_01 | 0.13 | 1 | -5.7 | -25.8 | 3 |
| drip_02 | 0.10 | 1 | -3.5 | -25.8 | 3 |
| drip_03 | 0.13 | 1 | -3.8 | -25.8 | 3 |
| drip_04 | 0.12 | 1 | -6.5 | -25.8 | 3 |
| drip_05 | 0.09 | 1 | -4.2 | -25.8 | 3 |
| drip_06 | 0.13 | 1 | -4.7 | -25.8 | 3 |
| drip_07 | 0.10 | 1 | -4.5 | -25.8 | 3 |
| drip_08 | 0.09 | 1 | -2.6 | -25.8 | 3 |
| drip_09 | 0.11 | 1 | -3.3 | -25.8 | 3 |
| snowslide_01 | 2.64 | 1 | -6.3 | -16.0 | 30 |
| snowslide_02 | 3.33 | 1 | -6.5 | -16.0 | 38 |
| snowslide_03 | 2.31 | 1 | -6.0 | -16.0 | 26 |
| snowslide_04 | 4.09 | 1 | -6.1 | -16.0 | 46 |
| snowslide_05 | 3.00 | 1 | -4.8 | -16.0 | 34 |
| crack_01 | 5.68 | 1 | -8.0 | -16.0 | 32 |
| crack_02 | 6.10 | 1 | -7.9 | -16.0 | 37 |
| crack_03 | 5.01 | 1 | -9.2 | -16.0 | 29 |
| crack_04 | 5.70 | 1 | -4.3 | -16.0 | 37 |
| crack_05 | 5.91 | 1 | -8.0 | -16.0 | 36 |
| crow_01 | 0.82 | 1 | -3.6 | -16.6 | 10 |
| crow_02 | 1.08 | 1 | -3.7 | -16.6 | 12 |
| crow_03 | 1.87 | 1 | -3.9 | -16.6 | 17 |
| crow_04 | 0.47 | 1 | -3.9 | -16.6 | 6 |
| crow_05 | 1.23 | 1 | -3.9 | -16.6 | 14 |
| crow_06 | 1.05 | 1 | -3.8 | -16.6 | 12 |
| crow_07 | 2.09 | 1 | -3.3 | -16.6 | 21 |
| wings_01 | 2.03 | 1 | -4.6 | -16.0 | 24 |
| wings_02 | 2.17 | 1 | -5.1 | -16.0 | 25 |
| wings_03 | 2.19 | 1 | -3.5 | -16.0 | 24 |
| wings_04 | 2.44 | 1 | -3.4 | -16.0 | 32 |
| wings_05 | 2.17 | 1 | -5.7 | -16.0 | 22 |
| lantern_creak_01 | 0.42 | 1 | -4.2 | -18.5 | 6 |
| lantern_creak_02 | 0.49 | 1 | -4.8 | -18.5 | 7 |
| lantern_creak_03 | 0.47 | 1 | -5.5 | -18.5 | 6 |
| lantern_creak_04 | 0.35 | 1 | -5.2 | -18.5 | 5 |
| lantern_creak_05 | 0.42 | 1 | -7.2 | -18.5 | 5 |
| lantern_creak_06 | 0.54 | 1 | -3.3 | -18.5 | 7 |

Mp3 total 5.1 MB.
Clipped, off-centre or with a click at an end: none.
