# Handover, Broken Wheels polish, 31 December 2026

**Done and proven**: everything in [POLISH.md](POLISH.md). Same dice: all 8 fights the same, except how the big one flies after his last blow (meant). Tests passed: wheel-win, wheel-rules, wheel-place, wheel-hero, pack rolls/struck/relics/ends/fair/runs, jams, hand, sound, death-sounds (no bell), frost-fights, check, check-small, the four quality levels. Real keys: four fights, four wins, no page errors.

**On the merged code** (main with Ember step, the shatter and the see-through change): wheel-win, wheel-rules, pack rolls/struck/ends, frost-fights for both, same dice for all 8 fights, and both fights looked at. All good. `ends` had failed once before because no wheel happened to crash in that fight.

**Not proven**
- `wheel-sound` fails with "22 of the weapons (152)": it fails the same way on the old game, the number in the test is old.
- What it costs the card, old against new: only the new was measured (2560x1440 High), the card was busy for the old.

**From the playtester, waiting for the owner**
- The wheel goes through the lamp post at the bridge end: real. `fight-wheel.js`, `off()` and the loop that calls it (about line 76) keep only a circle of .26 to .34 m round his middle clear of the posts, but his rim reaches 1.3 m ahead and behind. When he turns beside a post or passes with his middle clear, the rim sweeps through it. A true fix moves him, so it changes the rules' places and the same-dice replay. Not changed.
- Brushes and throws into the crevasse: only counted in five recorded fights, see the report. A real count is the next step.

**Exact next step**
1. Count over at least 40 bot fights with longsword and dagger and a late reaction: `hit` with `rush:false` (brush), `rush:true` (throw), `hero falls` within .6 s of a throw.
2. If the owner agrees to the post: keep two more points clear, .9 m ahead of and behind his middle along `f.face`, while he hunts.
