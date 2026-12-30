# Skeletons, two hits to kill: where it stands (30 December 2026)

Delete this file when the list below is done.

**In the game:** `DEAD.hp` is 50 (`game/vista/js/fight-dead.js`, the one number). First blow: `Mind.bites` and class `Reel`; last blow: `Mind.apart`; both in `game/vista/js/bone-hits.js` (all numbers in `HITS`, top of the file). Where bones break: `bone-cut.js`. Loose pieces: `bone-rig.js`.

**Looked at** with `hits.mjs --strip` (headless, High, console clean): longsword right and left hand 2 blows each, three at once 2 strokes, off the bridge 2, dagger 3, Cinder Maw 1, Thorn-iron 1. Torch: 2 blows and the fire. Single scenes with chance damage, not a proof over the whole range 31-42.

**Known to fail:** `force/test.mjs`, "every hit there is one-shots a skeleton": the old rule, the test has to change.

**Not run since the change:** `dead/test.mjs` (expects one hit each; its part `leaves` strikes with 30, needs 50 or more), `swings.mjs` (first blow no longer throws: set `q.hp=1` before it), `sound.mjs`, `play.mjs`, `film.mjs`, `stills.mjs`, `rocks.mjs`, `fall-or-land.mjs`, `rock-watch.mjs`, `perf.mjs`, `fight/death-sounds.mjs`, `tools/check/check.mjs`, `relics/frost-kill|look|play.mjs` (need `q.hp=1` too). `remains.mjs` passed, but before the last changes to `bone-hits.js`: run it again. Speed is unmeasured. Not looked at: relics, death by burning alone, a skeleton struck in the ice who thaws.

**Next, in this order**
1. New `dead/blows.mjs`: real strokes with `ARMS.hands.rnd` set (first call: crit, second: damage), longsword 31 to 42 with both hands exactly two, and the table of blows for every weapon and relic. No crit: a crit (56-76) may still kill at once, by choice.
2. Bring the tests above up to date and run them. Watch in `dead/test.mjs` whether a careless hand still wins with twice the blows to strike.
3. Films with `hits.mjs --film` (never run yet; the line that keeps the slow pictures is clumsy, `new OffscreenCanvas(1,1).convertToBlob`): bones-hits.mp4, bones-hits-close.mp4 (`--dist 6`), strip bones-hits.jpg.
4. `README.md` here: 50 health, the new files, the table.
