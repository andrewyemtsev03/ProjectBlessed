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

## High taken apart, 31 December (unfinished: the whole picture has not been measured after the changes)

Before, shrine, 2560x1440, card 0 % and processor 5 % beforehand, running game: standing 95.3 fps, card 10.12 ms; sword fight 89.8 fps, 10.74 ms. Milliseconds per pass, standing / fight:

| pass | ms | pass | ms |
|---|---|---|---|
| light | 2.05 / 2.01 | temporal (air, near light, mirrors) | .40 / .40 |
| gbuffer | 1.67 / 1.76 | probes | .36 / .36 |
| shadows | .89 / .87 | taa | .28 / .29 |
| air | .67 / .78 | blur, resolve, medium, film, join, prep, heat | .10 to .18 each |
| mirror | .55 / .63 | snow | .13 / .27 (.43 in the held fight moment) |
| gi | .49 / .47 | gaps between passes | about .9 |

Changed. Each saving was measured by itself, in turns with the old way in one page, on a card others were using as well; the sum has not been measured:

| what | where | saves |
|---|---|---|
| near light: 1 slice instead of 2 | High, shrine | .17 |
| air at .36 of the width instead of .42 (measured at .35) | High, shrine | .165 |
| room light: 380 points a picture instead of 760 | High, shrine | .115 |
| hot air worked out only round the fires | wherever a place has no heat of its own | about .09 |
| snow: sheets and puffs stop where they add nothing | everywhere | about .08 |
| taa writes the drawn picture too, instead of a copy | shrine | not measured |

Look, shrine only: 32 pictures of one held moment averaged, before against after: 99.9 % of the pixels differ by less than 6 to 8 steps, .6 to 1.9 % by more than 2, brightness by .04 of 42. The old version against itself with another pattern of samples: less than 29 to 30 steps, 5 to 9 % by more than 2. Shimmer .589 / .811 / .622 before, .586 / .807 / .621 after.

Looked at, nothing to win: no shadow face to speak of is out of sight (1 of 32 standing, 0 of 31 in the fight); at most .26 ms of the G-buffer is overdraw; lamps in two rounds are slower; gathering instead of nine reads in temporal.wgsl is no faster; the blow pass is off while nothing happens.

Not finished: burning field and glassworks before and after, frames per second after, the 194 ms picture in sword + sword (two traced runs did not show it: longest 32 and 30 ms once the blows began).
