# Handover, Broken Wheels polish, 31 December 2026 (before the restart)

**Done and proven** (on this code, before the last merge of main): everything in [POLISH.md](POLISH.md). Same dice: all 8 fights the same, except how the big one flies after his last blow (meant). Tests passed: wheel-win, wheel-rules, wheel-place, wheel-hero, pack rolls/struck/relics/ends/fair/runs, jams, hand, sound, death-sounds (no bell), frost-fights, check, check-small, the four quality levels. Real keys: four fights, four wins, no page errors.

**Not proven**
- Main was merged in afterwards (`gpu/fight-fx.js` had conflicts: the wheels' marks and Ember step are both in). Only syntax and `tools/check/check.mjs` were run on that, no browser. An earlier main (801977a6) plus this work passed frost-fights, pack struck/relics/ends and looked right.
- Pack test `the hooks for sound speak` failed once in the last run: the list had no `crash`. No wheel had run into anything in that fight, it passed twice before. Run `ends` again.
- `wheel-sound` fails with "22 of the weapons (152)": it fails the same way on the old game, the number in the test is old.
- What it costs the card, old against new: only the new was measured (2560x1440 High), the card was busy for the old.

**From the playtester, not begun or only looked at**
- The wheel goes through the lamp post at the bridge end: real. `fight-wheel.js`, `off()` and the loop that calls it (about line 76) keep only a circle of .26 to .34 m round his middle clear of the posts, but his rim reaches 1.3 m ahead and behind. When he turns beside a post or passes with his middle clear, the rim sweeps through it. A true fix moves him, so it changes the rules' places and the same-dice replay. Not changed.
- Brushes and throws into the crevasse: only counted in five recorded fights, see the report. A real count is the next step.

**Exact next step**
1. `node tools/vista/pack/test.mjs ends`, `node tools/vista/fight/test.mjs wheel-win wheel-rules`, `same.mjs check` for both, and one look at each fight, on the merged code.
2. Count over at least 40 bot fights with longsword and dagger and a late reaction: `hit` with `rush:false` (brush), `rush:true` (throw), `hero falls` within .6 s of a throw.
3. If the owner agrees to the post: keep two more points clear, .9 m ahead of and behind his middle along `f.face`, while he hunts.
