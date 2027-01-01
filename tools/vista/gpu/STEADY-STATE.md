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

## Lady, Last Door and the new effects, 31 December 2026

**Lady and Last Door, old (0d8b66e5) against new.** 1440p, torch and longsword, one clean run each, card 0 % and processor 11 to 17 % busy before. Standing / fighting, card ms in brackets.

| | High | Medium |
|---|---|---|
| Lady old | 92.5 (10.70) / 76.7 (14.14) | 109.1 (8.61) / 91.2 (10.46) |
| Lady new | 98.8 (9.87) / 84.4 (12.07) | 115.7 (8.00) / 100.1 (9.49) |
| Last Door old | 104.6 (8.91) / 95.7 (10.47) * | 113.4 (6.94) / 102.2 (8.98) * |
| Last Door new | 106.9 (8.40) / 94.6 (10.18) | 117.5 (6.78) / 105.8 (8.68) |

\* fighting: from the table above, an earlier run; the run of the same evening was disturbed. The Lady's 100.1 is one run and has no margin.

**What the Lady's fight adds** (High, held moment, passes switched off in turns): the lamp at her face .44 ms of the light, the lamp at her heart .10, the 180 groups of candles .6, of which .08 to .33 for asking which body stands before which candle. Glass .91 to 1.05, nearly all of it her light (`lady.wgsl`): on surfaces .33, the wall of her gaze .14, the haze .10. Mirrored crypt .83, most of it lighting stone that other stone covers.

**Won back, not to be seen.** `pool.js`, `pool-mirror.wgsl`: the mirrored stone is drawn for its distance first and lit once: .83 to .43 ms. `crypt.js`, `wax.wgsl`: every candle group carries a mask of the bodies that can stand in its light at all. Proof: one held moment, merged version against new, High and Medium, standing and two moments of the fight: .003 to .18 % of the pixels more than 2 of 255 apart, noise alone .7 to 2.8 %. One moment still settling: 3.4 to 3.9 % apart, but there the old version drifts from itself by 1.6 to 3.8 %.

**Trades to be seen, not made.** Mirror rays in the crypt for one pixel in four instead of two: .6 ms on High, 1.4 % darker standing. No mirror rays on thin film at all: .8 to 1.1 ms, 6 % darker (`A:/ProjectBlessed/tmp/bastian/stills/d1/choir_start.png` now, `stills/dT/choir_start.png` without). Fewer steps in her light: .07 ms, not worth it.

**What the new effects cost** (shrine, 60 dead, 1440p, `m/eff.mjs`, 3.6 s each, one run; card 0 to 13 % busy before the page, processor 11 to 43 %). fps, card ms in brackets; the first number of a pair is the same weapon only held, in the same page. Between two such runs of the same thing there are some 3 % and .5 ms, so smaller steps mean nothing. Pictures of each effect while it plays: `m/see/sheet_*.png`.

| effect | version | Medium held > used | High held > used | what it adds |
|---|---|---|---|---|
| Mjolnir, charged swing | main 5c7f4b02 | 116 (8.4) > 112 (8.8) | 96 (9.1) > 104 (9.7) | .4 to .6 ms |
| Mjolnir, throw and call | main 5c7f4b02 | > 120 (9.1) | > 99 (10.5) | .7 to 1.4 ms |
| Widow's Hook, dash | main 5c7f4b02 | 121 (7.7) > 122 (8.4) | 100 (9.4) > 103 (9.5) | .2 to .7 ms |
| Death, full turn, while he stands there | main 5c7f4b02 | 115 (8.1) > **97** (10.0) | 99 (9.7) > **88** (11.8) | `harvest body` 1.24 / 1.44 ms, `flames` .23 |
| Death, full turn, after the work on him (Agent 153, 31 December, rate.mjs, means of 3 or 4 undisturbed runs each, single ones up to 6 apart) | old > new | 102 > **108**; three blows 102 > 106 | 88 > 90; three blows 88 > 90 | `harvest body` in the turn 1.26 > .90 / 1.60 > 1.14 ms |
| dagger + dagger, both orders | main 5c7f4b02 | 118 (8.4) > 113 (9.2) | 96 (10.1) > 98 (9.8) | nothing to .8 ms |
| gun then dagger | main 5c7f4b02 | 88 (9.9) > 86 (12.5) * | 97 (9.9) > 106 (10.2) | `maw fire` .17 to .19 |
| dagger then gun | main 5c7f4b02 | > 89 (9.6) * | > 96 (10.3) | `maw fire` .20 |
| Giant's Bone, blows with a longsword | Agent 155's copy, 03f11213 and its open work of 09:12 | 119 (8.1) > 110 (10.1) | 96 (10.0) > 93 (10.3) | about .3 ms in the passes, the rest gaps; script .5 to .9 ms |

\* The computer was busy (processor 43 % before the page): script 10.5 ms a picture against 7.5 in the first part of the same page and 8.4 on High. Not a cost of the gun.
First use: the first shot of gun + dagger on Medium and High ends in a picture of 41 to 46 ms, at the moment `maw fire` gets its texture. NOT MEASURED: the Fate gun Severance (not in main), Giant's Bone with other weapons.
Agent 153's own count of the dash: .70 / .74 / .14 ms on Medium for throw, pull and landing, .17 / .18 / .06 on High.

**`ahead()` of `js/chain-fx.js`, cold.** `m/cold.mjs`: new browser profile, and every number in the shaders moved by a few parts in ten million so that no shader cache of the browser or the driver knows them (188 of 229 shaders). Sword + sword on High at the shrine, 7 to 12 specials, both orders, in every direction. With it the longest picture was 42 and 38 ms, without it 32; nothing was made during the blows either way. Without it he was also set down at 32 places up to 15 m round the start: still nothing made, longest 47 ms (card disturbed). So the 194 ms picture is not there, but it is not there without `ahead()` either: this does not show that `ahead()` cured it. What it costs: it begins .4 s after the place is ready, takes .14 to .15 s and makes 14 surfaces in the background, 26 to 33 ms each; ready after 11.6 s with it, 12.0 and 12.2 without, so nothing is added to the loading. NOT MEASURED: other places, Medium, the walk with `ahead()`.

## The 25 ms pictures, and thrown bodies with their shadows (Agent 153, 2026-12-31)

**The 25 ms pictures** (1 in 20) were ours: with three pictures on their way the loop (main.js) let the browser's call go by, and the next came about 17 ms later. No garbage collection (longest .7 ms), no upload, no sort. Now the next picture is drawn the moment one comes back. Old and new in turns in one page, 1440p, the screen's rate, pictures over 18 ms, old > new: shrine Medium 157 > 43, High 40 > 37 (both partly disturbed); Court Medium 0 > 0, High 24 > 2. Game time against real time: 0.00 %.

**Bodies and shadows**, nothing to see: thrown.js the same to the last bit (force/flights.mjs), 0 to 7 % cheaper in the real fight; the sorting of the shadows .27 > .24 ms at the shrine. Every point of every shadow map the same: 130 pictures of a fight each at the shrine and the Court, Medium and High, 7.7 thousand million points drawn, none differs (gpu/maps.mjs). One held moment, old / old again / new: design/bodies-shadows/old-again-new.jpg.

Bodies thrown again and again (gpu/kills.mjs, 1440p, no limit, a new browser each time, card at most 17 % busy before all but one: the first old run at the Court on Medium had one reading of 33):

| | old | new |
|---|---|---|
| shrine Medium | 102, 103 fps | 109 |
| shrine High | 69 | 93 (one pair, disturbed by others) |
| Court Medium | 290 | 293, 261 |
| Court High | 229 | 257, 268 |

Tools: gaps.mjs (what the long pictures are), runs.mjs and faces.mjs (the pieces a lamp sees, against another casters.js), maps.mjs, kills.mjs, same.mjs, ../force/flights.mjs.

Not made: kicked-up snow (.1 to .17 ms on the card, fight-fx.js and grain.wgsl) and body shadows on the card (.1 ms; what no lamp's face sees was left out already).

## Every place in a real fight moment, 1 January 2027 (Bastian, `truth.mjs`)
2560x1440, no limit on pictures, a new browser for each moment, BENCH flag held, card 0 to 12 % busy before all but one run, nobody else at 8 % or more of the card during it (such runs are thrown away). `fps` is pictures by time: pictures come in pairs, so the middle one alone flatters. One run each: 3 to 5 % between two runs mean nothing.

**A hidden browser runs on the slow cores of this processor.** i7-14700KF: 8 fast cores, 12 slow ones. Same page, same moment (34 stalkers, High), the page's process held to one or the other: fast cores 118 fps and 5.9 ms of script, slow cores 92 and 10.2, left to Windows 90 to 101 and 9.0 to 10.8. So every number a hidden test browser gave until now has about 1.8 times the script time a window in front should have (NOT CHECKED in a visible window: we may not open one). `truth.mjs` now puts its own page and graphics process on the fast cores; `--cores any` leaves it as it was.

**The low numbers of the playtests** (ossuary 25, Hook 9, Tyrant on the shore 12, shore 12 to 52) do not come back on a quiet card: 119, 111, 159, 151 to 169 on High. Runs of ours disturbed by another browser fell the same way: the shrine's toll to 23, the Ember step to 42.

| moment | High fps | middle / 1 in 20 ms | card ms | script ms | Medium fps | middle / 1 in 20 ms | card ms | script ms | High on the slow cores, before | largest passes on High |
|---|---|---|---|---|---|---|---|---|---|---|
| lady | **86** | 11.3 / 18.0 | 10.7 | 4.8 | **99** | 10.9 / 17.9 | 9.6 | 4.7 | 86 | light 2.62, shadows 1.01, glass 0.80, gbuffer 0.76, water 0.70 |
| bellshrine | **94** | 11.1 / 17.5 | 10.8 | 4.3 | **112** | 5.4 / 11.8 | 8.8 | 4.5 | 91 | light 2.58, gbuffer 1.46, shadows 1.41, mirror 0.74, air 0.53 |
| door | **95** | 10.6 / 18.0 | 10.7 | 3.2 | **105** | 10.5 / 12.2 | 9.9 | 3.4 | 97 | light 2.54, gbuffer 1.15, mirror 0.83, door floor 0.65, shadows 0.63 |
| fx_torch | **103** | 11.1 / 12.0 | 9.7 | 4.8 | **121** | 6.6 / 12.4 | 8.1 | 5.7 | 101 | light 2.29, gbuffer 1.47, shadows 0.97, mirror 0.63, air 0.50 |
| wheel | **105** | 10.8 / 12.4 | 9.7 | 4.7 | **124** | 4.2 / 11.3 | 7.8 | 3.8 | 104 | light 1.97, gbuffer 1.57, shadows 1.03, air 0.71, mirror 0.65 |
| fx_harvester | **106** | 6.1 / 12.3 | 9.1 | 5.3 | **126** | 5.4 / 12.1 | 7.9 | 5.1 | 104 | light 1.87, gbuffer 1.36, shadows 0.91, mirror 0.53, air 0.39 |
| fx_ember | **107** | 6.3 / 12.3 | 8.7 | 5.4 | **130** | 4.9 / 11.7 | 7.3 | 4.5 | 96 | light 1.83, gbuffer 1.44, shadows 0.95, mirror 0.58, air 0.50 |
| fx_fate | **109** | 10.9 / 11.6 | 9.0 | 4.2 | **129** | 4.4 / 11.4 | 7.8 | 4.1 | 110 | light 1.86, gbuffer 1.65, shadows 0.89, mirror 0.62, air 0.51 |
| dead | **111** | 5.7 / 12.1 | 8.9 | 4.9 | **129** | 4.8 / 11.8 | 7.9 | 4.5 | 108 | light 2.00, gbuffer 1.36, shadows 1.08, mirror 0.60, temporal 0.39 |
| fx_hook | **111** | 5.5 / 11.9 | 9.3 | 4.7 | **132** | 5.3 / 12.1 | 7.6 | 5.0 | 110 | light 1.99, gbuffer 1.51, shadows 1.03, mirror 0.61, air 0.44 |
| bellwraith | **115** | 10.1 / 10.8 | 8.7 | 2.7 | **148** | 3.0 / 10.7 | 6.8 | 2.7 | 112 | light 2.43, air 1.05, shadows 0.72, gbuffer 0.69, temporal 0.42 |
| fx_mjolnir | **115** | 5.1 / 11.8 | 8.5 | 4.6 | **133** | 5.1 / 11.9 | 7.3 | 4.8 | 105 | light 1.84, gbuffer 1.47, shadows 0.91, mirror 0.59, air 0.45 |
| hand | **119** | 10.1 / 10.8 | 8.5 | 2.6 | **143** | 2.9 / 10.7 | 7.0 | 2.5 | 118 | light 2.01, clear glass 1.02, gbuffer 0.81, air 0.51, gi 0.47 |
| court_stalker | **136** | 5.8 / 12.1 | 7.2 | 5.5 | **156** | 6.3 / 7.3 | 6.1 | 6.0 | 97 | light 1.03, gbuffer 0.81, gi 0.50, air 0.45, temporal 0.34 |
| scorpion | **140** | 2.9 / 10.7 | 6.6 | 2.5 | **154** | 3.5 / 10.8 | 5.5 | 3.0 | 152 | light 1.00, scorpion floor 0.87, gbuffer 0.65, gi 0.41, temporal 0.35 |
| court_runner | **143** | 5.1 / 11.8 | 6.7 | 4.7 | **170** | 4.7 / 11.4 | 5.3 | 4.3 | 128 | light 0.94, gbuffer 0.87, gi 0.45, air 0.45, temporal 0.33 |
| serpent | **144** | 3.9 / 11.2 | 6.9 | 3.6 | **143** | 3.9 / 11.3 | 6.8 | 3.7 | 132 | light 1.23, gbuffer 0.80, air 0.62, wheat 0.58, taa 0.31 |
| court_flyer | **147** | 4.8 / 11.7 | 6.4 | 4.4 | **184** | 5.2 / 6.1 | 5.1 | 4.8 | 117 | light 0.98, gbuffer 0.67, air 0.46, gi 0.44, temporal 0.34 |
| pack | **148** | 3.3 / 11.1 | 6.7 | 3.1 | **164** | 3.3 / 11.1 | 5.5 | 3.0 | 143 | light 0.95, gbuffer 0.80, gi 0.48, air 0.38, temporal 0.34 |
| court_clubtail | **148** | 3.3 / 10.9 | 6.7 | 3.0 | **163** | 3.9 / 11.4 | 5.3 | 3.6 | 142 | light 0.93, gbuffer 0.67, gi 0.47, air 0.45, temporal 0.34 |
| shore_forecourt | **151** | 5.5 / 12.3 | 6.3 | 5.2 | **174** | 5.4 / 7.3 | 5.9 | 5.2 | 151 | light 1.00, gbuffer 0.56, sea 0.55, temporal 0.39, gi 0.35 |
| court_tyrant | **153** | 3.1 / 10.9 | 6.5 | 2.8 | **164** | 3.1 / 11.1 | 5.3 | 2.9 | 144 | light 0.94, gbuffer 0.65, air 0.47, gi 0.42, temporal 0.33 |
| shore_cave | **154** | 3.9 / 11.3 | 6.3 | 3.7 | **174** | 3.7 / 11.1 | 4.9 | 3.5 | 148 | light 1.04, gbuffer 0.56, sea 0.44, gi 0.41, temporal 0.38 |
| crow | **157** | 2.1 / 10.4 | 6.4 | 1.9 | **162** | 2.2 / 10.4 | 6.1 | 1.9 | 153 | light 1.67, air 0.65, gbuffer 0.63, flames 0.55, taa 0.30 |
| shore_clubtail | **157** | 3.7 / 11.3 | 6.1 | 3.5 | **179** | 3.6 / 11.2 | 4.8 | 3.4 | 150 | light 1.04, gbuffer 0.61, temporal 0.36, gi 0.36, taa 0.29 |
| fx_frost | **158** | 3.3 / 11.3 | 6.2 | 3.2 | **174** | 3.4 / 11.2 | 5.0 | 3.3 | not measured | light 0.82, gbuffer 0.50, sea 0.50, frost jet 0.42, temporal 0.37 |
| shore_tyrant | **159** | 3.5 / 11.2 | 5.9 | 3.4 | spoilt, not counted | | | | 160 | light 1.01, gbuffer 0.58, gi 0.41, temporal 0.34, taa 0.29 |
| shore_river | **159** | 3.1 / 11.3 | 6.0 | 3.0 | **174** | 3.4 / 11.2 | 4.6 | 3.3 | 151 | light 0.99, sea 0.60, gbuffer 0.56, temporal 0.38, gi 0.35 |
| shore_beach | **164** | 5.0 / 11.4 | 5.8 | 4.7 | **192** | 5.0 / 6.5 | 5.2 | 4.7 | 139 | light 1.00, gbuffer 0.59, gi 0.35, temporal 0.34, taa 0.28 |
| shore_headland | **169** | 5.4 / 8.5 | 5.5 | 5.1 | **187** | 5.2 / 6.8 | 5.1 | 4.9 | 134 | light 1.00, gbuffer 0.59, gi 0.39, temporal 0.34, taa 0.28 |

The column "slow cores, before" was measured earlier in the same night with the old light pass; it is not a before and after of the light pass. That is here, both on the fast cores, High, old > new: Lady 88 > 86 fps, card 11.3 > 10.7 ms, light 3.17 > 2.62; toll 94 > 94, 10.8 > 10.8, 2.63 > 2.58; Last Door 93 > 95, 11.3 > 10.7, 2.78 > 2.54. The frame rate does not move beyond the noise.

**Below 100 fps** are only the Lady on both (Medium 99 and, another run with the old light pass, 110), the toll and the Last Door on High. All three wait for the card, not for the script. By far the largest pass is the light, and in it the soft shadows of the lamps (40 to 65 %).
- Changed, not to be seen (`light.wgsl`): a lamp that hardly counts at a spot is asked fewer times for its shadow, and the faintest are left out a little sooner. In one held moment by turns: Lady 3.30 > 2.87 ms, toll 3.02 > 2.82, door 1.96 > 1.88, ossuary 1.70 > 1.65, field 1.74 > 1.70. Pixels more than 2 of 255 apart, old against new / old against old: Lady 4.6 / 5.9 %, toll 3.5 / 3.7, door 2.6 / 2.7, field 9.8 / 10.5, ossuary .28 / .32, shrine on Medium 3.1 / 3.5. Stills: `shots/speed-lamps-before-after.jpg`, `shots/speed-lamps-full-size.jpg`.
- Tried, nothing won: fewer samples by a loop of changing length (slower), one turn for all samples, the contact walk in the space of the screen.
- **To be seen, not made, for the owner:** High in fights at .82 of the screen's width instead of .9: Lady 101, toll 103, Last Door 96 (one run each, the new light pass). A little softer. The mirror rays in the crypt (above): .6 to 1.1 ms, darker wet stone.

**First use** (`truth.mjs <case> --first 30`, new browser, High, longest picture). Below 30 to 32 ms: Still Heart 39 (before the cast), the Hook's dash 30 to 32, the Harvester 29, torch move 32, Tyrant 32, Club-tail and Tyrant in the Court none. Mjolnir 33 to 37: nothing is made there, the script itself takes 12 to 13 ms; left. Three things did stall:
| what | before | after |
|---|---|---|
| "E · Open the golden chest" comes up (found because the Ember step carries him there): the browser makes the painter for its dark band | 107 to 126 ms | cure in `fight-orb.js`: warm. NOT MEASURED, no browser was to be had any more |
| a weapon from the bag comes into his hand for the first time: its surface is made then | dagger 74, Fate gun 41, thornblade 196 | dagger none, Fate gun 28 or less, thornblade 76 to 93 (one more surface is still made late) |
| a second longsword in his left hand | 73 | 58 to 75: not cured |

**Loading**, new browser without any kept shaders, seconds from the start of the page to the fight: gallery 7, pack 9, ossuary, crypt, Last Door, field with the crow, sun arena 10 to 11, Court 10 to 17 (once 25), shrine 13 to 18, field with the serpent 13 to 17, shore 15 to 18 (once 24 and once 32 with the processor at 45 to 52 % before). The shore's loading is Marlow's.

Not measured: Tyrant on the shore on Medium (somebody else drew; before, on the slow cores: 185), the first use on Medium but for the Ember step.

## Lady, toll and Last Door towards 100 on High, 1 January 2027 (Bastian)
2560x1440, `truth.mjs`, card 0 % before each run. Before: the table above and the runs after it.

| moment | before | now | 1 in 20, before > now | card ms now |
|---|---|---|---|---|
| lady | 86 to 91 | 98, 98 | 18.0 > 12.1, 15.3 | 10.1, 10.2 |
| bellshrine | 94 | 95, 94 | 17.5 > 11.8, 17.7 | 10.4, 10.5 |
| door | 87 to 95 | 87 | 18.0 > 18.1 | 11.1 |

The Lady, 900 pictures of one seeded fight, sum of all passes, old against new files: 10.27 > 9.43 ms (light 2.73 > 1.96).

**Made.** light.wgsl `shadow1`: a lamp of which less than .04 arrives is asked once instead of 7 to 13 times; what lies under the crypt's water counts only as far as it is seen; metal is always asked in full. casters.js `Bent`: enemies' bodies go into the lamps' maps limb by limb, as the hero did. shadows.js `same`: a map in which nothing moved is neither copied nor drawn. The last two change no point of any map (maps.mjs: Lady, toll, Door, dead; 1.9 to 3.8 thousand million points each, none differs; harvester and wheel only for the first of the two). maps.mjs says FAIL at bellshrine because fewer faces are marked as taken, which is the purpose; its points are the same.

**Where the time is.** Lamps' shadows in the light pass: Lady 1.7 of 2.9 ms, Door 1.0 of 2.3, shrine .8 of 1.9. Toll: shadow maps 1.3 to 1.5, half of it the stone drawn anew for lamps that move (1.25 to 1.5 M triangles; a third lies outside the face it is drawn for), .25 to .6 the bodies. Copies of whole maps: about .35 in the gaps between passes. Door: door floor .74 (and .2 of copies), flames .87 (1.4 at the height), mirrors .88.

**Tried, not kept.** An index for the stone's shared corners: same maps, no gain, 96 ms more loading. Calling a place dark when all five looks for blockers meet something: .1 to .2 ms, but up to 10 of 255 steps darker at shadow edges.

**Old and new on the same day, after the merge** (`truth.mjs`, High, 2560x1440; card load before the run in brackets; other agents were working, so only the pairs compare):

| moment | old | new |
|---|---|---|
| lady | 92 (1 to 24 %), 86 (9 to 12 %) | 98 (0 %), 93 (15 to 18 %) |
| bellshrine | 92 (0 %), 90 (6 to 8 %), 89 (1 to 5 %) | 91 (4 to 5 %), 87 (11 to 14 %) |
| door | 89 (0 %) | 87 (0 %) |

So the Lady gains 6 to 7 pictures a second; the toll and the Door gain nothing one could measure. The same seeded fight picture for picture, the smaller of two times of each: Lady 12.28 > 11.29 ms from the first to the last pass, toll 11.16 > 10.96, Door 13.82 > 14.04 (no difference).

**Made after that.** The Door's floor fire (door-floor.wgsl) is added to what shines there (gfx.js: `blend` may be a list, one for each target, and `'lay'`) instead of reading a copy of it: one full-screen copy less, 12.27 > 12.15 ms, at most 1 of 255 steps different in seven stills.

**Tried, not kept.** Restoring single tiles of a map instead of copying whole ones: same pictures, but what the copy no longer takes (.12) the drawing takes (.10). Asking less of the Door's flame and smoke where they end up empty: same picture, flames .07 slower. Heaps of 300 or 120 triangles instead of 900 for the stone of moving lamps: .03 and .04 less in the maps, nothing in the whole.

**What is left is to be seen.** Smallest first: mirror rays for one point in 4 only (.6 ms, mirrors 1.4 % darker); no rays on thin films of water (.8 to 1.1 ms, 6 % darker). Neither alone brings the Door (1 to 2 ms too much) to 100.
