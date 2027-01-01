# The sound of the whole game, checked by measurement

Nobody has heard any of this. Everything here was read from the code and measured; every judgement of how a thing sounds is still to be made by ears. What was measured, and with what, stands at each table. All tables can be made again: `tools/vista/sound/audit/`.

- [Every sound and where it is played from](../tools/vista/sound/audit/INVENTORY.md) (624 sounds, 2696 files)
- [Every file, worst first](../tools/vista/sound/audit/FILES.md)

## Lines for the owners of shared files

Nothing of `more-snd.js` is heard before line 1 is in. Lines 2 to 5 were tried on copies (the place is found exactly once, and the file can still be read); 5 to 7 were measured in the mix. **All seven are in** (2027-01-01), and `node tools/vista/sound/heard.mjs shore|lady|hand` shows the new sounds beginning on the real page. Since then Our Lady's sounds, the weapons in hide and the hits on the scorpion are cut from real recordings (`tools/vista/sound/real/`), so the numbers for them below are those of the old ones.

1. `gpu-fight.html`, after the line of `loot-reveal.js`:
   `<script type="module" src="./js/more-snd.js"></script>`
2. `js/sound.js`, first line inside `function canyon(..)`. Only together with 1: it ends the desert's wind and sand under the Lost Shore, whose own sea, river and jungle come with 1:
   `if (where === 'shore') { if ((tick -= dt) <= 0) { tick = .05; mixFires(fires); } burn(dt, fires, 0); return; }`
3. `js/fire-wet.js`, `hiss()`: `const w=fx.world,g=fx.g;` becomes
   `const w=fx.world,g=fx.g;globalThis.MORE?.steam(x,z,k);`
4. `js/skill-tree.js`, `play()`: the tree strikes the Bellwraith's own bronze. `clank:['fight/clank',5,'wav'],fall:['fight/fall',3,'wav']` becomes
   `clank:['fight/more/tree_iron',5,'wav'],fall:['fight/more/tree_deep',3,'wav']`
5. `js/fight-snd.js`, `raise()`: his swell before a blow is the quietest tell of the game. `this.play('raise',{at,` becomes
   `this.play('raise',{at,g:2.2,` (5 dB over the bed before, 12 after)
6. `js/fight-lady.js`, line 116: `cue('wind',{g:.85})` becomes `cue('wind',{g:1.35})` (2 dB over the rest before, 6 after)
7. `js/fight-hand.js`: `cue('tap',..)` 1.6 times as loud (1 dB over the rest before, 5 after)

## What made no sound, or the wrong one

| moment | before | now |
|---|---|---|
| any weapon on a dinosaur | wood, whichever weapon | hide or horn, one set for each of dagger, torch, sword, thorn-iron, 4 each. In the game already (`shore-snd.js`) |
| flyers give up and fly off | a low cry only | and five wingbeats going away. In the game already |
| the Lost Shore: surf, waves, wading, river, jungle, cave | recorded, never attached; the desert court's wind and sand played instead | lines 1, 2 |
| fire meets water | silent steam | line 3 |
| he goes over an edge | a wound, then nothing for .9 s | air and cloak, then far below; line 1 |
| the ice path breaks up | silent | line 1 |
| something burns | silent after the first flare | a lick of fire at each bite, one at a time; line 1 |
| the roll | one scrape on every dry ground | his cloak in it, and sand on sand; line 1 |
| inventory: opens, closes, over a thing, lifted, put, refused | silent, or one of nine chain clinks for everything | line 1 |
| the card of a find | silent | turns, lands, goes into the bag; line 1 |
| a relic that is not ready, an empty hand | silent | a dull knock, at most every .35 s; line 1 |
| skill tree | a struck bell, which is the Bellwraith's alone | line 4 |
| a chest's glint, seen from afar | silent | left silent: whatever glitters would ring |
| the serpent's `burnout` and `freeze` (by their names, for when one head dies) | made, played by no line | for the owner of `serpent-sound.js` |
| scorpion, serpent and Lady under different weapons | their own hit sound, the same for every weapon | open. The places to add are `MET` in `weapons-fight.js` and new sets like dagger-flesh |
| footsteps | right by ground everywhere; no cloth, belt or metal on him | open |

Never played by any line: `fight/door/{draught,gate,hinge,latch,light_out,shut,topple}` (an older door), `place/shore/old/*` (kept to compare), the serpent's two above. They cost nothing while playing, only space.

## The files

2696 files: none clipped, none with a DC offset, none above -.3 dBFS, no loop with a step at its seam. 22 blows did not begin at silence (a click of up to 11 % of their peak); 21 are mended (`mend.py`), `scorpion/fall0.mp3` would have to be coded a second time, as are the pistol's and the Maw's brothers, which lay up to 11 dB apart, and 3 s of silence at the end of the Wheel's crash. "Holds" is a line that stands still in the spectrum: a possible note. The Bellwraith's own bells are left out.

| file | s | peak dBFS | loudest 50 ms | silence head | tail | first / last sample | held line s | low mid high air % | fault |
|---|---|---|---|---|---|---|---|---|---|
| fight/wheel/dig0.wav | 1.11 | -11.5 | -20.9 | 0.01 | 0.03 | 0.00 / 0.00 | 0.71 | 0 2 57 41 | holds 0.71 s at 234 Hz |
| fight/lady/ladyturn1.wav | 0.94 | -8.5 | -16.2 | 0.01 | 0.13 | 0.00 / 0.00 | 0.49 | 4 17 59 20 | holds 0.49 s at 1207 Hz |
| fight/lady/ladydrag0.wav | 0.50 | -19.3 | -27.3 | 0.00 | 0.02 | 0.00 / 0.00 | 0.44 | 0 2 92 7 | holds 0.44 s at 949 Hz |
| fight/lady/ladydrag1.wav | 0.50 | -18.5 | -27.1 | 0.00 | 0.02 | 0.00 / 0.00 | 0.44 | 0 2 81 17 | holds 0.44 s at 1066 Hz |
| fight/lady/ladydrag2.wav | 0.50 | -18.0 | -27.0 | 0.00 | 0.02 | 0.00 / 0.00 | 0.43 | 0 2 78 20 | holds 0.43 s at 1184 Hz |
| chain_creak_05.mp3 | 1.96 | -6.3 | -17.2 | 0.02 | 0.02 | 0.00 / 0.00 | 0.41 | 3 47 50 1 | holds 0.41 s at 293 Hz |
| fight/lady/ladyturn0.wav | 0.93 | -5.8 | -16.0 | 0.01 | 0.13 | 0.00 / 0.00 | 0.41 | 5 16 55 25 | holds 0.41 s at 1207 Hz |
| chain_creak_02.mp3 | 1.80 | -5.5 | -14.5 | 0.01 | 0.02 | 0.00 / 0.00 | 0.40 | 5 32 50 13 | holds 0.40 s at 3047 Hz |
| fight/lady/ladyfall0.wav | 2.20 | -6.1 | -16.6 | 0.00 | 0.27 | 0.00 / 0.00 | 0.40 | 21 14 32 33 | holds 0.40 s at 4289 Hz |
| fight/lady/ladyrush0.wav | 0.75 | -6.2 | -15.5 | 0.00 | 0.06 | 0.00 / 0.00 | 0.38 | 6 20 47 27 | holds 0.38 s at 3809 Hz |
| chain_creak_03.mp3 | 1.90 | -7.7 | -16.9 | 0.01 | 0.03 | 0.00 / 0.00 | 0.36 | 1 27 71 1 | holds 0.36 s at 234 Hz |
| fight/lady/ladypour0.wav | 2.60 | -7.6 | -17.4 | 0.00 | 0.13 | 0.00 / 0.00 | 0.36 | 1 5 49 46 | holds 0.36 s at 5379 Hz |
| fight/lady/ladycrack0.wav | 0.45 | -8.1 | -18.9 | 0.00 | 0.11 | 0.00 / 0.00 | 0.35 | 0 15 47 38 | holds 0.35 s at 668 Hz |
| fight/lady/ladycrack1.wav | 0.45 | -10.2 | -16.8 | 0.00 | 0.12 | 0.00 / 0.00 | 0.33 | 0 3 8 89 | holds 0.33 s at 691 Hz |
| fight/lady/ladycrack3.wav | 0.45 | -11.1 | -18.6 | 0.00 | 0.14 | 0.00 / 0.00 | 0.32 | 0 3 36 61 | holds 0.32 s at 680 Hz |
| fight/wheel/hit1.wav | 0.38 | -14.3 | -24.6 | 0.00 | 0.05 | 0.00 / 0.00 | 0.32 | 10 54 35 2 | holds 0.32 s at 246 Hz |
| fight/lady/ladyshat1.wav | 1.50 | -5.5 | -16.5 | 0.00 | 0.12 | 0.00 / 0.00 | 0.31 | 27 7 39 28 | holds 0.31 s at 5754 Hz |
| fight/wheel/crash0.wav | 1.74 | -6.2 | -18.1 | 0.00 | 0.15 | 0.00 / 0.00 | 0.31 | 65 27 8 1 | holds 0.31 s at 1465 Hz |
| scorpion/fall0.mp3 | 1.86 | -2.4 | -12.7 | 0.00 | 0.47 | 0.04 / 0.00 | 0.01 | 41 22 28 9 | begins at 4 % of its peak |
| court/drag_court_08.mp3 | 0.45 | -3.3 | -15.7 | 0.03 | 0.02 | 0.00 / 0.00 | 0.01 | 0 14 86 1 | +3.6 dB beside its brothers |
| ringers/body_brushed_06.mp3 | 0.56 | -5.6 | -13.6 | 0.02 | 0.03 | 0.00 / 0.00 | 0.02 | 2 28 53 18 | +3.5 dB beside its brothers |
| crack_04.mp3 | 5.70 | -4.3 | -13.9 | 0.00 | 0.76 | 0.00 / 0.00 | 0.17 | 36 46 18 0 | +3.3 dB beside its brothers |

Weapons against each other (where the sound lies, how loud, how long). A dagger should be the thinnest and highest, the thorn-iron the heaviest. On wood the thorn-iron lies as high as the torch and higher than the sword: a fault in the old files, left as they are; its new brothers on wood lie lower (1180 Hz). Mended on 2027-01-01: wood, glass and straw are new for every weapon, the Thorn-iron on wood lies at 320-480 Hz (SOUND-REVIEW.md, "Sixth batch"); the rows wood and glass below are the old files.

| on | dagger | torch | sword | thorn-iron |
|---|---|---|---|---|
| bell | 3032 Hz, -21.7 dB, 0.21 s | 1549 Hz, -19.7 dB, 0.43 s | the bell's own dent | 954 Hz, -15.7 dB, 0.62 s |
| wood | 2367 Hz, -21.2 dB, 0.17 s | 1850 Hz, -19.2 dB, 0.45 s | 1405 Hz, -17.7 dB, 0.31 s | 1859 Hz, -15.2 dB, 0.53 s |
| glass | 3149 Hz, -22.7 dB, 0.19 s | 1638 Hz, -21.2 dB, 0.42 s | 2660 Hz, -20.2 dB, 0.31 s | 1812 Hz, -17.7 dB, 0.52 s |
| flesh | 1481 Hz, -20.7 dB, 0.14 s | 575 Hz, -18.7 dB, 0.37 s | 744 Hz, -17.7 dB, 0.27 s | 453 Hz, -15.2 dB, 0.45 s |
| horn | 1544 Hz, -21.2 dB, 0.12 s | 992 Hz, -19.2 dB, 0.34 s | 938 Hz, -18.2 dB, 0.21 s | 519 Hz, -15.7 dB, 0.42 s |

## Heard again too soon

Fewer than four, and begun more than once within five seconds in the fights below. `more-snd.js` brings three or four brothers each for the wound, the critical hit, the roll, the Wheel's dig, the Scythecrow's and the Hand's hit, the Hand's shutting, and each weapon on wood and glass (line 1). In the game already: five instead of three for club-flesh, tyrant-flesh, runner-nip, surf-part, flyer-clack.

| sound | files | in 5 s |
|---|---|---|
| fight/hand/handshut | 1 | 6 |
| fight/hand/handslosh | 3 | 11 |
| fight/crow/crowhit | 3 | 9 |
| fight/door/dr_rap | 3 | 9 |
| fight/hand/handclamp | 2 | 6 |
| fight/hand/handclink | 3 | 9 |
| fight/hand/handhit | 3 | 9 |
| fight/hand/handleap | 2 | 6 |
| fight/shore/surf-rattle | 2 | 6 |
| fight/wheel/hit | 3 | 9 |
| fight/wheel/oak | 3 | 9 |
| fight/crit | 3 | 8 |
| fight/shore/surf-belly | 2 | 5 |
| fight/shore/flyer-snap | 3 | 7 |
| fight/crow/crowfree | 1 | 2 |
| fight/raise | 3 | 6 |
| fight/shore/club-thud | 3 | 6 |
| fight/shore/flyer-beak | 2 | 4 |
| fight/shore/surf-fallsand | 1 | 2 |
| fight/shore/tyrant-growl | 2 | 4 |

## A warning is always heard

`js/tell-mix.js`: while an enemy's warning sounds, all else the fight plays steps back and comes back softly; the numbers for each enemy stand in its table `TELLS`. Rain and place are not touched. It needs one line in `gpu-fight.html`, after `more-snd.js`: `<script type="module" src="./js/tell-mix.js"></script>`. Its numbers count on lines 5 to 7 above; without them the Bellwraith and the Hand stay at 26 and 27 % hidden.

Eight runs of each fight with chances the numbers were not made with (`mix.mjs --from=20 --runs=8`, the Bellwraith, the Hand and the Lady with `--gain=raise:2.2`, `hand/handtap:1.6`, `lady/ladywind:1.6`, which are lines 5 to 7). Before and after are the same run, heard twice. Broken off: he was struck down or began something else before half of the warning was heard. The means of eight runs; one run alone can lie up to 2 dB off.

| fight | warnings | hidden before % | hidden after % | after, without those broken off % | dB over all else | loudest | median | limiter % of the time | limiter most dB | steps back dB, all along / in the loudest .4 s |
|---|---|---|---|---|---|---|---|---|---|---|
| bellwraith | 272 | 100 | **3** | 3 | -4.3 / 12.7 | -9.9 / -10.3 | -21.5 / -22.2 | 0 / 0 | 0.8 / 0.9 | 3 / 12 |
| hand | 269 | 78 | **4** | 4 | 4 / 11.5 | -11.5 / -12 | -22.8 / -23.3 | 0.1 / 0.1 | 1.4 / 1.5 | 2 / 5 |
| crow | 37 | 68 | **0** | 0 | -4.6 / 11.5 | -12.4 / -11.9 | -22.8 / -22.8 | 0.1 / 0.2 | 1.7 / 1.8 | 2 / 12 |
| lady | 344 | 21 | **1** | 1 | 10.4 / 13.3 | -12.6 / -13.4 | -21.5 / -21.5 | 0 / 0 | 0.2 / 0 | 2 / 5 |
| flyer | 152 | 27 | **9** | 9 | 14.8 / 16.5 | -11.9 / -12.3 | -22.6 / -22.9 | 0.1 / 0.1 | 1.8 / 1.6 | 2 / 13 |
| stalker | 322 | 35 | **9** | 9 | 7.8 / 14.1 | -9.5 / -10.8 | -18.9 / -19.5 | 1.1 / 0.3 | 3.7 / 2.7 | 2 / 10 |
| clubtail | 377 | 29 | **3** | 3 | 11 / 15.6 | -10.6 / -11.2 | -22.9 / -22.9 | 0.2 / 0.1 | 3 / 2.4 | 2 / 6 |
| runner | 136 | 35 | **7** | 2 | 8.7 / 12.7 | -13.2 / -13.8 | -25.6 / -26.4 | 0 / 0 | 1 / 0.7 | 2 / 6 |
| door | 107 | 17 | **3** | 3 | 12 / 14.5 | -8.8 / -9.3 | -18.8 / -18.7 | 1.9 / 1.5 | 4.7 / 4.5 | 1 / 4 |
| scorpion | 220 | 8 | **1** | 0 | 18.7 / 20.8 | -8.6 / -9.3 | -18.8 / -18.5 | 1.1 / 1.2 | 3.8 / 3.3 | 1 / 5 |
| tyrant | 429 | 14 | **12** | 0 | 16.1 / 18.3 | -10.6 / -10.9 | -23 / -23 | 0.4 / 0.4 | 4.5 / 4.2 | 2 / 6 |
| wheel | 0 | - | **-** | - | - / - | -13.3 / -13.3 | -25.6 / -25.6 | 0 / 0 | 1.1 / 1.1 | 2 / 6 |

Two faults of the first measurement are mended here: a critical hit was counted twice, and the flyers' idle beak (the same recording as their warning, played softly) was counted as a warning. The table under "The mix" is still the first one.

## The mix

The real rules of each fight against a simple hero who strikes about twice a second, every sound they start summed with its distance and every turning down, then the fight's limiter as arithmetic (`mix.mjs`, `fights.mjs`). The place under it is one steady number, not its real beds. Not in it: echo, stereo, and what a body says by itself in the middle of a clip, so the Wheel and the Scythecrow show few or no tells. The Broken Wheels, the Frozen Dead and the Serpent could not be run without their bodies. Two runs differ by a few dB in the last column. LUFS over a twentieth of a second (median and quiet: a second).

| fight | s | median | loudest, and what sounds then | quiet | highest point dBFS | limiter works / most | tells | over the bed | over all else | hidden | worst tells |
|---|---|---|---|---|---|---|---|---|---|---|---|
| bellwraith | 32 | -21.1 | -8.3 (tollc + swing + dying + dent + crit) | -38 | 2.3 | 0.5 % / 4.1 dB | 34 | 5.4 | -9.1 | 100 % | raise -10.5, haul -5.1 |
| wheel | 45 | -24.5 | -10.2 (swing + hit + oak + crit) | -33.6 | 2.4 | 0.7 % / 3.8 dB | 0 | - | - | - % |  |
| crow | 45 | -22.6 | -10.6 (wings + swing + crowhit + oak + crit) | -26.3 | 2.2 | 0.8 % / 4.3 dB | 5 | 9.1 | 6.9 | 40 % | crowfree 6.9 |
| hand | 34 | -23.2 | -10 (roll + handclamp + handslosh + handshut + handleap) | -42 | 2.6 | 0.4 % / 4 dB | 34 | 19 | 3 | 85 % | handtap 1.4, handshut 3.4 |
| lady | 45 | -21.2 | -10.7 (ladyblaze + ladywind + ladyturn + wound + swing) | -29 | 1.8 | 0.6 % / 2.9 dB | 42 | 16.3 | 9.1 | 36 % | ladywind 2, ladyopen 10.8, ladyturn 11.9 |
| door | 45 | -17.8 | -8.8 (door-fire + door-warn_pull + door-rap + door-burn + door-draught) | -35.3 | 5.1 | 2.1 % / 4.8 dB | 14 | 19.5 | 12.5 | 7 % | door-warn_pull 0.4, door-warn_clap 12, door-warn_beam 12.1 |
| scorpion | 45 | -17.4 | -8.6 (beast-warn_sting + swing + beast-hit + beast-whip + wound) | -27.5 | 4.9 | 2 % / 4.5 dB | 26 | 24.4 | 20 | 12 % | beast-warn_swipe 13.5, beast-growl 15.9, beast-warn_sting 17.5 |
| runner | 31 | -26.6 | -14.8 (runner-nip + runner-yelp) | -37 | -2 | 0 % / 0 dB | 17 | 13.9 | 8.4 | 18 % | runner-nip 8.4, runner-scrape 14.4 |
| stalker | 45 | -18.6 | -10.1 (surf-part + surf-rattle + surf-runoff + surf-choke + surf-belly) | -35.2 | 2.5 | 1.4 % / 4.6 dB | 39 | 17.9 | 8.9 | 28 % | surf-runoff 1.8, surf-hiss 8.7, surf-rattle 10.6 |
| flyer | 35 | -22.4 | -11.9 (flyer-wind + runner-body + flyer-snap + flyer-scream + flyer-beat) | -38 | 1 | 0.1 % / 1.6 dB | 28 | 17.3 | 10.8 | 32 % | flyer-clack 9, flyer-scream 18 |
| clubtail | 98 | -23.2 | -10.7 (club-groan + club-step + club-heave + club-bury + runner-body) | -36.6 | 1 | 0.2 % / 2.6 dB | 47 | 17.4 | 12.1 | 26 % | club-furrow 0.1, club-tug 4, club-scrape 6.8 |
| tyrant | 116 | -23.4 | -9.8 (tyrant-flesh + sword-flesh + tyrant-grunt + tyrant-stamp + runner-body) | -37 | 2 | 0.5 % / 5.6 dB | 52 | 16.6 | 16.2 | 17 % | tyrant-growl 10.3, tyrant-inhale 12.7, tyrant-lift 16.7 |

"Over the bed" is the middle one of a fight's tells: 9 dB or more everywhere but with the Bellwraith (5 dB, line 5). "Over all else": the best .2 s of the tell against his blows and everything else at that moment; "hidden": the share under 6 dB there. The limiter works at most 2 % of the time: the mix is loud, not crushed.

Loudness second by second, as minus LUFS (the first minute):

- bellwraith: `38 38 38 21 24 21 23 21 24 21 24 19 24 20 22 20 24 17 23 21 17 25 19 18 25 17 21 20 18 19 30 34`
- wheel: `38 36 34 22 22 24 33 23 26 24 25 23 24 26 27 24 25 24 32 20 26 24 27 25 23 30 25 24 26 24 27 24 25 25 26 24 25 26 22 23 33 23 26 24`
- crow: `37 25 22 21 25 21 26 22 23 22 26 20 24 21 26 22 23 20 21 26 22 23 21 25 32 22 21 25 23 26 22 22 23 23 21 24 22 23 25 20 23 23 22 23`
- hand: `42 35 21 26 21 27 19 27 21 25 21 25 24 22 23 21 26 20 24 19 27 19 27 20 27 20 26 20 23 22 22 42 42`
- lady: `39 39 26 22 21 21 25 20 21 21 25 20 27 18 29 20 23 20 27 20 27 20 26 20 22 20 23 20 26 21 26 20 24 20 22 21 22 20 19 22 19 24 20 28`
- door: `36 36 35 32 23 22 21 18 17 21 16 18 15 16 16 19 21 17 27 15 18 17 16 20 15 17 16 19 17 22 23 15 16 18 14 18 21 17 17 21 17 21 17 20`
- scorpion: `40 24 17 22 16 15 27 16 21 21 14 17 20 17 13 26 17 20 21 17 24 14 16 22 17 22 14 16 17 20 15 23 18 24 15 15 25 15 14 23 19 22 28 15`
- runner: `37 37 37 22 33 26 24 22 23 24 23 21 22 21 27 27 23 21 24 26 36 37 37 37 37 37 37 37 37 37`
- stalker: `36 36 35 28 27 18 17 19 17 18 18 22 18 18 16 22 18 21 17 19 15 18 15 19 18 19 18 19 21 18 19 18 17 17 21 15 24 19 24 19 32 20 24 18`
- flyer: `38 38 37 22 20 25 23 20 17 16 17 17 18 21 20 21 26 26 23 17 21 24 29 21 22 26 28 28 25 27 27 22 22 21`
- clubtail: `38 37 37 38 23 25 19 23 23 22 23 30 29 34 31 25 19 21 29 29 31 24 19 31 32 28 32 23 22 30 34 29 31 26 22 30 31 31 29 25 32 38 24 20 26 20 24 22 18 22 24 22 19 21 23 24 21 18 21 22`
- tyrant: `38 38 35 32 38 36 31 32 26 26 21 17 29 31 29 23 29 30 22 21 30 24 20 29 29 30 23 32 35 22 22 33 26 36 23 21 29 28 21 29 33 21 17 33 30 30 22 29 30 26 19 24 22 22 19 20 18 20 22 21`

## Real recordings that would help most (CC0)

None could be fetched from the cloud. In this order:

1. A blade into meat and hide: knife, sword and axe into a carcass, melon or wet leather, ten each, dry and close. Every hit on a dinosaur, the scorpion and the serpent hangs on this, and it is now cut from cloth, wet steps and gravel.
2. Heavy leather and cloth of one who moves: cloak, belt, buckles, a roll on the ground, a bag opened and shut. For steps, roll and inventory.
3. A man falling and hitting ground at a distance, and wind rushing past a falling microphone.
4. Water thrown on hot iron or embers, single hisses of 1 to 3 s.
5. Ice on a lake or a pan: cracks that run, plates that break.
6. A big animal's breath, growl and pain: crocodile, elephant, camel, lion. All dinosaur voices are vultures and the scorpion slowed down.
7. Large bird wings, single beats: swan, goose, vulture.
8. Heavy oak struck with an axe and with iron, close, without room: 8 each. For the thorn-iron on wood.
9. Sword and dagger drawn, swung and struck on stone, damped so that they do not ring.
10. Surf from 50 m and jungle insects at dusk, a minute each without voices or motors.
