# The Tyrant uses his plough and his tail: handover, 1 January 2027

**Done.** Only when he chooses a move has changed (`choice`, `decide`, `swings`, `faces` in `game/vista/js/tyrant-rules.js`, and `from`/`off` of bite, plough and run). Damage, reach, speed and timing are as they were. How he chooses: `design/shore/DINOSAURS.md`, section 6, "What it chooses".

**Count** (`node tools/vista/roam/great.mjs 0 table`, 52 simulated fights, moves in one fight): plough 0 -> 2.6, tail 0 -> 2.2, run 0 -> 0.6, bite 1.1 -> 1.1, stamp 3.8 -> 1.8, slam 1.6 -> 0.7.

**To tune it.** `choice.weight` is how gladly he takes a move, `choice.fades` the seconds until one that has just been weighs all of it again. Then look at `table`.

**Open.**
- The film `tyrant-plough-tail.mp4` was taken one small step before the last weights (plough 4.2, run 1.6, breaks after 7 s; now 5, 1 and 6 s). The moves look the same, the plough now comes more often. Again: `great-film.mjs <out.mp4> --sec 36 --seed 5`.
- Whoever stands before him and never goes to his flank sees the tail seldom.
- In the wind-up of the long run a planted foot can be wrung round by up to 78 degrees if the hero runs round him (69 is the most he had before). Seen in numbers only; the cure would be in the steps of `run_wind` (`tyrant-pose.js`).
- Sten's slower walk while attacking is not in these numbers.

**Next.** The owner plays him.
