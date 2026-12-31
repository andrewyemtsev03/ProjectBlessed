# The BENCH flag: who may have the card to themselves
`A:\ProjectBlessed\tmp\bastian\BENCH` is a folder; while it is there somebody measures and nobody else starts a browser.
- Whoever raises it writes name and time into it (`BENCH/OWNER`): `/a/ProjectBlessed/tmp/bastian/flag.sh up <name>`, `down <name>`, `wait`, or nothing to see who holds it.
- At most 5 minutes a window. Its owner takes it down, also when the run fails.
- Older than 10 minutes it is stale: anyone may ignore or clear it.
- Nobody stands idle for a measurement: write, read or test without the card meanwhile.

# Loading stall and shrine frame rate: where it stands (Bastian, 31 December 2026)

## Loading stall: fixed (`game/vista/gpu/steady.js`, first import of `gpu/main.js`)
- Seen: loads that stay at "Lighting the fire" for 20 to 60 s. About 60 loads watched. Every slow one waited for the card's shaders, in the step after the mark `stone`; every one that was given the time finished (up to 38 s here, 59 s with Agent 151). A load that never ends was NOT reproduced.
- Why: a browser that has not kept the shaders (every test browser is new) has about 30 s of processor work spread over many threads. With 21 to 40 threads busy elsewhere a load takes 30 to 38 s instead of 10. In one trace the browser's graphics process was also held up for up to 3 s at a time while presenting a picture. A busy card alone did not do it (22 loads of 9 to 12 s, the card often at 90 to 100 %).
- Not the sound prepared early: the slow loads had not reached the line that makes the Ear.
- Test: `TEST_LIMIT=90 node tools/vista/gpu/steady.mjs plain file baked`, then `shader gone`, then `adapter once`.
- If it is seen again: the console says `[loading] nothing has come for 20 s .. Awaited: ..`, `LOADING()` tells the same, and the launcher prints it when a page is not ready in time.

## Shrine frame rate, 31 December 2026, 02:10 to 02:44
2560x1440, no limit on pictures, 60 dead in the fight, one run of 5 to 10 s each, everybody else quiet. 3337bc93, for the new smoke Death eab7d8a1. "Card" is the graphics card and "busy" the processor, both before the page opened; the Director's window drew 9 to 14 % of the card during some runs.

| | Medium | load before | High | load before |
|---|---|---|---|---|
| stands among them | 110 | card 15 %, busy 18 % | 95 | card 0 %, busy 5 % |
| sword fight | 108 | same run | 90 | same run |
| a frozen group | 110 | same run | 90 | same run |
| it shatters | 106 | same run | 90 | same run |
| Cinder Maw | 102 | card 16 %, busy 11 % | 89 | card 0 %, busy 8 % |
| sword then gun / gun then sword | 105 / 103 | same run | 87 / 89 | same run |
| sword and sword | 103 | card 19 %, busy 12 % | 86 | card 0 %, busy 7 % |
| sword then dagger / dagger then sword | 105 / 104 | same run | 88 / 93 | same run |
| Widow's Hook: held / swings / right click | 109 / 113 / 110 | card 16 %, busy 22 % | 93 / 89 / 89 | card 12 %, busy 9 % |
| scythe held, no Death | 106 | card 15 %, busy 10 % | 91 | card 14 %, busy 12 % |
| old Death (3337bc93): left clicks / full turn | 107 / 113 | same run | 91 / 91 | same run |
| first smoke Death (`death=smoke`, 3337bc93) | 104 / 103 | card 15 %, busy 8 % | 85 / 89 | card 18 %, busy 11 % |
| **new smoke Death (eab7d8a1, the only one in main)** | **96 / 93** | card 0 %, busy 7 % | **80 / 80** | card 0 %, busy 8 % |

Rows with Death count only the pictures in which he stands there. So Medium holds 100 everywhere but with the new Death, and High nowhere: without Death a picture there takes the card 10 to 11 ms (light 1.8 to 2.2, gbuffer 1.7 to 1.9, shadows .9 to 1.1), too much for 100. One run each: differences of 3 or 4 are noise.
NOT MEASURED: High against 121c098b; how even the pictures come on a real screen (without a limit 1 in 20 takes about 25 ms while the middle one takes 5 to 9; that may only be the hidden browser); the Fate gun, the frost breath and the rebuilt hook, which were not in main.

## The 57 frames a second with Death on Medium: a busy processor, not Death alone
- The version of that evening (d7b33c4d, 20:32) on a quiet computer: 110 on left clicks, 112 on the full turn. Nothing in it costs 57.
- The new Death on a quiet computer 96 / 93; the same page with 20 processor threads kept busy (53 % in all): **45 / 56**, and 64 with the scythe only held, before he comes. The script of a picture grows from 8.5 to 17 to 21 ms. The card's own passes stay the same (9.5 ms).
- The real crew at work did the same: 51 / 52 at only 1280x720, with the processor 67 % and the card 44 % busy.
- Another browser using 20 to 50 % of the card at the same time also brought him down, to 38 to 73 on High (runs thrown away for that reason).
- The size of the screen is not it: a 3840x2160 page gives 91 / 94, because the picture inside stays at 1440p.
So: 57 is what this game gives while agents test, bake or encode. Nobody measured the computer at the owner's moment, so this is the explanation that fits, not a recording of it. To check: look at the number again with the crew idle.

## What the new Death costs, for Agent 148
- Card: the pass `harvest body` 1.8 to 1.9 ms on Medium, 2.1 to 2.25 on High (`harvest fire` only .06 to .16). `harvest-death.wgsl` marches up to 140 steps for every pixel of the inner picture, on Medium the same as on High. Suggestion: march at half width and height and bring it up by depth (`tB`, `tZ`), as `harvest fire` already does; if claws and skull get too soft, only on Medium. Expected 1.2 ms or more, a guess.
- Processor: `harvester-fx.js` draw .45 ms a picture, of it `harvester-wisps.js` fill .40; step .34 (1280x720, processor 53 % busy). Suggestion: fill one typed array without new objects.
- The first blow with the scythe still has one long picture: 62 to 68 ms (the old body 128 to 137).
## For Sten
sword and sword on High had one picture of 194 ms (40 on Medium). Seen once, cause not looked for.
Hook and frost: nothing to fix, they cost no more than the sword fight.

## First relic and first wound: the relic's pause is gone (`js/fight-orb.js`: warm)
Both orbs are painted once part empty, at a hundredth of their strength, while the loading screen fades. That copy had missed the relic's liquid: its clip was left as it was (full), and as it had the same ids as the original, `url(#relic-level)` found the original's clip anyway. So the browser still made one painter's pipeline of 57 to 61 ms at the first cast (`AnalyticRRect + HardwareImage + MatrixColorFilter`, the gilt liquid). The copy now has its own ids and its own level.
New browser each time, 1920x1080, Medium, two pairs each, shared computer (card 0 to 100 %), longest picture: first Q 78, 65 ms before, 18, 22 after; Q after a wound 68, 64 before, 20, 15 after. First wound 49, 27 before, 46, 19 after: a trace shows no long pipeline there any more, the rest is the load.
To be seen: with the copy and without it a held picture differs by at most 2 of 255, for .9 s under the fading loading screen.

Tools: `A:/ProjectBlessed/tmp/bastian/m`: `shrine.mjs`, `prof.mjs` (script by function), `orbt2.mjs` (which painter's pipelines are made), `orbm.mjs` (before and after), `orbsee.mjs` (to be seen or not); `bench.sh` waits for a quiet card and repeats spoilt runs.

## High taken apart, 31 December

Shrine, screen 2560x1440. A fight on High is worked out at 2304x1296 and brought up to the screen (fight-fx.js: .9). Card 0 % before every run, processor 10 to 33 %; new version 3 runs, old version 2, in turns. Milliseconds on the card:

| pass | standing, before | after | sword fight, before | after |
|---|---|---|---|---|
| light | 2.03 | 2.03 | 2.03 | 2.03 |
| gbuffer | 1.66 | 1.59 | 1.70 | 1.58 |
| shadows | .86 | .89 | .91 | .93 |
| air | .74 | .52 | .80 | .50 |
| mirror | .59 | .58 | .61 | .55 |
| gi | .48 | .30 | .49 | .31 |
| temporal | .40 | .38 | .41 | .39 |
| probes | .36 | .24 | .36 | .24 |
| taa | .29 | .32 | .29 | .32 |
| snow | .28 | .15 | .23 | .18 |
| lens heat | .10 | 0 | .11 | 0 |
| blur, blow, resolve, medium, film, fire jac, join, prep, distance first, glare, tiles, flames | 1.5 | 1.5 | 1.4 | 1.4 |
| first to last, with the gaps | 10.55 | 9.82 | 10.58 | 9.43 |
| frames per second | 93.3 | 98.6 (97.8, 97.8, 100.1) | 93.0 | 100.9 (98.6, 101.7, 102.3) |

Two swords: 91.5 before, 96.8 and 99.4 after. Frozen skeletons: 87 before, 91 to 94 after.

What was changed: at the shrine on High one slice for the near light instead of two, 380 points of room light a picture instead of 760, the air at .36 of the width instead of .42 (pipeline.js: spare, setTier); at the shrine taa.wgsl writes the drawn picture along with the remembered one; everywhere without a heat of its own the hot air is worked out only round the fires; the flakes' sheets and puffs stop where they add nothing.

Look. Shrine: 32 pictures of one held moment averaged, before against after: 99.9 % of the pixels differ by less than 6 to 8 steps, .6 to 1.9 % by more than 2, brightness by .04 of 42; the old version against itself with another pattern of samples: 29 to 30 steps, 5 to 9 % by more than 2. Shimmer the same. Glassworks with the Last Door: the same to the last bit, three moments. Burning field: it does not repeat itself exactly, something there moves without the seed; the old version differs from itself in .10 to .16 % of the pixels by more than 2 steps, the new from the old in .10 to .16 %. Outside those spots one run stands out in 0 to 6 pixels of 3.7 million (old) and 0 to 10 (new). snow.wgsl is not drawn there.

A visible trade, not made: High at .8 instead of .9 (2048x1152): 105.2 standing, 108.8 in the fight (one run). 12 to 13 % of the pixels change by more than 2 steps, 2 to 3 % by more than 8.

Nothing to win: no shadow face to speak of is out of sight (1 of 32 standing, 0 of 31 in the fight); at most .26 ms of the G-buffer is overdraw; lamps in two rounds are slower; gathering instead of nine reads in temporal.wgsl is no faster.

The 194 ms picture seen once with two swords did not come back in five more runs of that fight (longest once the blows began: 32, 30, 31, 34, and 44 ms with the old files). Cause unknown.

## Every fight of the row, 31 December 2026

1440p, `?demo=1`, torch and longsword, one run each, before the changes below. Card 0 to 4 % and processor 5 to 27 % busy before the start. Standing / fighting, card ms in brackets.

| fight | High | Medium |
|---|---|---|
| Lady, crypt | 91.9 (10.77) / 74.0 (12.89) | 108.0 (8.65) / 92.2 (10.13) |
| Serpent, field | 120.4 (7.73) / 111.1 (8.37) | 118.0 (7.72) / 109.2 (8.84) |
| Scythecrow, field | 109.7 (8.70) / 119.0 (7.70) | 112.7 (8.44) / 121.9 (7.42) |
| Hand, ossuary | 108.4 (8.22) / 107.2 (8.88) | 114.8 (6.84) / 115.6 (7.20) |
| Last Door, glassworks | 103.7 (8.70) / 95.7 (10.47) | 115.6 (7.05) / 102.2 (8.98) |
| Bellwraith, gallery | 137.7 (6.38) / 109.3 (8.31) | 132.4 (5.36) / 117.6 (6.78) |
| Broken Wheels, court | 122.2 (6.78) / 121.3 (6.98) | 143.6 (5.37) / 140.0 (5.51) |
| Beast, sun arena | 129.1 (6.11) / 122.4 (6.22) | 135.3 (4.79) / 134.2 (5.27) |
| Broken Wheel, shrine | 97.4 (10.20) / 95.9 (10.14) | 106.1 (8.76) / 106.2 (8.86) |
| Bellwraith, shrine | 96.1 (10.43) / 91.7 (10.84) | 104.2 (9.13) / 104.1 (9.39) |
| Frozen Dead, shrine | 97.8 (10.06) / 97.4 (10.09) | 108.8 (8.46) / 110.2 (8.19) |

**Crypt and glassworks now ask for `Pipeline.spare()` too.** Proof: one held moment in one page, old and new in turns, standing and at four moments of the fight, on High. Pixels more than 2 of 255 apart: glassworks .08 to .10 %, crypt .10 to .11 % and once 2.6 %; another throw of the noise alone gives 3.9 to 5.9 % and .7 to 4.6 %. Two runs of a fight may take different courses, so stills of two runs prove nothing. On Medium: glassworks at most .02 %, crypt at most .04 % and once 3.4 % (noise alone there: 5.3 %). The shrine is identical to the pixel. The burning field takes one of two courses in its fight; on the same course old and new differ as little as old and old (.14 %). The frame rate afterwards is not measured yet: four tries in a five minute window on 31 December, 07:00, were spoilt by other work on the card.

**The .2 s picture in the Lady's fight** was her first pillar: what is hidden while the place loads had its surfaces made when it was first shown (rising, cracking, falling apart). `userData.soon` on a hidden body has `World.shaders()` make them ready. Besides, each of the 22 pieces of a pillar had a shader of its own; now they share (`perMesh` false, `World.move`), pixel for pixel the same picture. First pillar up, falling apart, cracked: 203, 284 and 78 ms became 110, 40 and 36 on a busy card, the rest of the first is the test setting the scene; loading takes about .15 s longer. The cracks in the Bottled Hand had the same fault: 74 ms became 29.

**What the frost costs** (Agent 154, `tools/vista/relics/frost-passes.mjs`, 1440p, a held fight with and without it, card 0 to 15 % busy before): High breath .77 ms, frozen .45, broken .51; Medium .73, .38, .43. Before the finishing pass, High: 1.11, .61, .51.
