# Sounds for the shrine, Unreal

The same sounds as the browser version, uncompressed: 48 kHz, 16 bit. Sources and licences (all CC0): `game/vista/snd/CREDITS.md`.
Files with `_loop` in the name are seamless from the first sample to the last: tick *Looping* on the Sound Wave. Everything else is a single shot. `_01, _02 ...` are variations of one sound at one loudness: put each group in a Random node (no repeats), with pitch 0.93 to 1.07 and volume +-2 dB.

"Level" is where the browser mix puts it, in LUFS at the reference distance, before 4.5 dB on everything. Volume in dB = level minus file loudness, plus 4.5.

| files | channels | file loudness | level | for |
|---|---|---|---|---|
| wind_base_loop | stereo | -20 | -38 calm to -25 storm | the mountain wind, always on, not spatialised |
| wind_spindrift_loop | stereo | -21 | -50 to -35, +8 dB in gusts | blown snow hissing over stone; follow wind strength |
| wind_crevasse_loop | stereo | -20 | -38 to -28 | hollow low wind from the gorge; full within 4 m of the bridge, gone by 18 m |
| wind_gust_01-07 | stereo | -16 | -21 | one per gust, start it as the gust begins; swells by itself over 4 to 8 s |
| fire_loop | mono | -20 | -25 | brazier crackle, spatialised, full within 1.6 m, silent at 30 m |
| fire_roar_loop | mono | -20 | -29, +9 dB in gusts | low roar of the same fire |
| fire_flare_01-06 | mono | -16 | -27 | wind getting into the fire |
| fire_pop_01-12 | mono | -34 | -41 | single cracks, about one every two seconds, random |
| chain_creak_01-08 | mono | -16 | -30 | chain under load, when it swings |
| chain_clink_01-09 | mono | -20 | -33 | links knocking, dulled by ice |
| ribbon_flutter_01-07, ribbon_snap_01-08 | mono | -24, -26 | -34, -35 | prayer ribbons |
| step_snow_01-10 | mono | -18 | -27 | packed snow; the attack is at the very start of every step |
| step_deepsnow_01-09 | mono | -16 | -26 | drifts |
| step_wetstone_01-09 | mono | -19 | -27 | the melted ring round the brazier |
| step_stone_01-09 | mono | -21 | -28 | swept stone, stairs |
| drip_01-09 | mono | -26 | -33 | meltwater near the fire |
| snowslide_01-05 | mono | -16 | -28 | snow slipping off a ledge, 2 to 4 s |
| crack_01-05 | mono | -16 | -25 at 14 m | rock or ice cracking down in the gorge; the echo is already in it |
| crow_01-07, wings_01-05 | mono | -17, -16 | -27 at 8 m, -31 | a raven; rare, a minute or two apart |
| lantern_creak_01-06 | mono | -19 | -33 | small iron handle, if a lantern is ever hung |

In the alcove: wind -6 dB and a low-pass near 2 kHz.
