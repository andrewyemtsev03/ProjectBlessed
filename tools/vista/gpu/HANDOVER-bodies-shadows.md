# Handover: thrown bodies, their shadows, the 25 ms pictures (Agent 153, 2026-12-31)

Delete this file when the job is finished; what is worth keeping goes into STEADY-STATE.md.

## Done and proven
- **25 ms pictures** (`gpu/main.js`, loop). Cause: with three pictures in flight the loop let the browser's call go by, and the next came about 17 ms later. Not garbage collection, not an upload, not a sort. Now the picture is drawn as soon as one comes back. Old and new in turns in one page, 1440p, pictures over 18 ms: Medium 64 > 22 at the screen's rate (partly disturbed), 187 > 68 unlimited; High 29 > 24 and 310 > 47. Game time against real time: within .03 %.
- **`js/thrown.js`**: same numbers bit for bit (`force/flights.mjs`: 60 throws at the shrine, 240 on made-up ground). In the real fight, old and new in turns on a loaded computer: 0, 6, 7 and 4 % cheaper. The quarter that flights.mjs shows by itself does not arrive in the game.
- **`gpu/casters.js`**: same runs (`runs.mjs`: 492,464 runs; `faces.mjs` in the game: 1.38 million questions at the shrine, 7,765 at the Court, none different). Sorting at the shrine .27 > .24 ms, loaded computer.

## Changed, not proven by itself
- **`gpu/shadows.js`**: a mover's matrix is written to the card only when it has changed; a pipeline already set is not set again. It ran in the game without errors, no more than that.

## Half done
- **Frozen moments** (`same.mjs`). Shrine High ran, but proves nothing: the same old files give another fight each time (20, 19, 18 bodies over the runs), old against old again is off by 15.6 to 16.4 of 255, old against new by 16.3 to 17.7. Shrine Medium: old and old again only, new did not load in time. Court: no pictures.
- No final before/after frame rates on a quiet card.
- Tests NOT run on the final code: force/test.mjs, dead/test.mjs and the other dead tests, wheel/check.mjs, wheel/check-small.mjs, tools/check/check.mjs.

## Left alone
- Kicked-up snow (.1 to .17 ms on the card) is drawn by `gpu/fight-fx.js` and `grain.wgsl`, open in the copies of agents 146 and 156. Body shadows on the card (.1 ms): nothing found yet that costs nothing to the eye.

## Next step
1. Make `same.mjs` repeatable. Likely causes, not checked: pictures drawn while the page loads, before `V.hold()`, and timers by the real clock. Or hold one moment in one page and swap old and new there, as weapons/harvester/lab.mjs does. Then shrine and Court (`enemy=pack`), Medium and High.
2. The tests above, then the frame rates under the BENCH flag.
Old files and helper scripts: `A:/ProjectBlessed/tmp/agent153` (`old/` works as OVERLAY; `sames.sh`, `live.mjs`, `turns.mjs`). Delete the folder afterwards.
