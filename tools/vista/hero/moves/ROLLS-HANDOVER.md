# Rolling out of every attack: handover (31 December 2026, Karel)

**No game file is changed yet.** Only tests and tools.

## Done and proven
- Hook leftovers, on main at dc973477: `carry`, `ways` and `hook-crowd` run clean; `hook-review` saves, shake, again pass; bosses pass for bellwraith, serpent, wheel; ground passes for one third of the shrine.
- `hook-game.mjs` "the words say what to press": the card is right, the test was hasty. Sampled: the plate is looked after every 200 ms and fades in over .25 s, full after .45 s; the test read it at once. It now waits for it. Its click line now waits for the game's own words, not wall time. After the fix the `trial` part passes whole.
- `hook-review.mjs ground` takes `PART=1/3` with `WHERE=dead|pack|crow`, for it does not fit into 90 s on a busy card.
- The roll snap is there with every plain weapon (old code, 736 rolls, no browser): up to 144 m/s in one picture, over 30 in 551 of them; his chest turns up to 180 degrees in one picture. Worst: dagger (134 to 144), longsword second blow (108 to 136), gun walking (131). Always worst when he rolls straight back.

## Half done
- `rolls.mjs` (core: `rolls-core.mjs`). `--set plain` works. `pairs,specials,thorn` was stopped before it ended: not measured. `mjolnir`, `harvester`, `widowhook` (in the page) have never been run: expect to have to mend them.
- "early" and "hit" give the same number for some blows: check that the early roll really comes in the wind-up.

## Exact next step
1. `node tools/vista/hero/moves/rolls.mjs --set plain --json old.json` before touching anything (mine: A:/ProjectBlessed/tmp/karel/w/ra0.json, same code), then the other sets.
2. The likely fix, not tried: one line in `hero.js` `step`, where `this.yaw=D0.yaw`. When a roll has just begun and he has neither a two-hander nor the giant's arms, set `shown` to the old yaw, so that the existing `comes`/`settle` turn him; the turn as quick as the hook's (`unique/hook.js` joins: 44 rad/s, 1040 rad/s2, about .1 s). `fight.js` and its rules stay as they are. Then take the hook's own roll line out and measure again.
3. See whether the arms still snap (roll fade is .05 s); if so, the spring of `limber` in `unique/hook.js`.
4. `--against old.json` must say that every roll is the same to the rules.
5. Still open from the job: hit in mid dash (36 m/s) and the dash aimed right behind him (29); `ground` for the rest; bosses crow, hand, door, lady, scorpion; films old left, new right; each weapon's tests; `check.mjs`.
