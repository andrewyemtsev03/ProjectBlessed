# Loading stall and shrine frame rate: where it stands (Bastian, 30 December 2026)

## Loading stall: fixed (`game/vista/gpu/steady.js`, first import of `gpu/main.js`)
- Seen: loads that stay at "Lighting the fire" for 20 to 60 s. About 60 loads watched. Every slow one waited for the card's shaders, in the step after the mark `stone`; every one that was given the time finished (up to 38 s here, 59 s with Agent 151). A load that never ends was NOT reproduced.
- Why: a browser that has not kept the shaders (every test browser is new) has about 30 s of processor work spread over many threads. With 21 to 40 threads busy elsewhere a load takes 30 to 38 s instead of 10. In one trace the browser's graphics process was also held up for up to 3 s at a time while presenting a picture. A busy card alone did not do it (22 loads of 9 to 12 s, the card often at 90 to 100 %).
- Not the sound prepared early: the slow loads had not reached the line that makes the Ear.
- Test: `TEST_LIMIT=90 node tools/vista/gpu/steady.mjs plain file baked`, then `shader gone`, then `adapter once`.
- If it is seen again: the console says `[loading] nothing has come for 20 s .. Awaited: ..`, `LOADING()` tells the same, and the launcher prints it when a page is not ready in time.

## Shrine frame rate: one run each, without the Harvester; no comparison with 121c098b yet, the Hook unmeasured
2560x1440, no limit on pictures, with b866caf, 60 dead in the fight. Medium (load before 4 %, the owner's browser 9 % and the Director's window 14 % meanwhile): stands among them 108.5 frames a second, sword fight 101.8, frozen 103.5, frozen ones break 103.1, sword then gun 94.2.
High, the Hook and the comparison with 121c098b: NOT MEASURED. 21:39 and 21:50 to 21:55 were spoilt, the second time by the owner's own browser (31 to 33 % of the card all along).
Known without a measurement: between 121c098b and d2670726 no shared part of the picture was changed (light, shadows, mirror, air, snow, gbuffer), only files of single effects.
Next step: in a quiet window, from `A:/ProjectBlessed/tmp/bastian`:
`WAIT=420 bash bench.sh "node shrine.mjs was Medium play" "node shrine.mjs now High play" "node shrine.mjs was High play" "node shrine.mjs now Medium hook" "node shrine.mjs now High hook"`
(`now`: this copy; `was`: 121c098b laid over it from `was/`. Bring main in first, Greer's new frost skin is b866caf, and make `was/` anew from `git diff --name-only 121c098b HEAD -- game`.) It prints frames a second, card time and longest picture for: standing among them, sword fight, frozen, frozen ones break, sword then gun, and the hook. Passes one by one: `m/shrine.jsonl`.

## First relic and first wound: halved, not gone (`js/fight-orb.js`: warm)
Both orbs are painted once part empty, at a hundredth of their strength, while the loading screen fades. New browser each time, 1920x1080, real page, longest picture: first Q 115, 123 ms before, 53 to 65 ms with it; first wound 107, 109 before, 41 to 65 with it. The longest picture during the fade rises from 113 to 144 ms to 200 to 260 ms, where nobody plays yet. The relic's picture in its waiting look was warmed as well: no gain, taken out.
Next step for the remaining 40 to 65 ms: a browser trace of the first Q with this version, to see which painter's pipeline is still made then (`A:/ProjectBlessed/tmp/bastian/m/orb.mjs new Q` is the scene).
