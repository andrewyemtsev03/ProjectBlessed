# The Club-tail, alive

`game/vista/js/clubtail.js` (the body for the game: its head comment is the interface), `clubtail-pose.js` (feet, shell, neck, tail), `clubtail-clips.js` (every clip as a table, lengths as in design/shore/DINOSAURS.md, section 7). `js/fight-great.js` takes it by itself as soon as the file is there.

## What to know
- No fades. Any clip may follow any other; each part goes over with its own weight. Blows are held to their table.
- Feet stand in the world. The root may be moved and turned at will; steps follow. Walk: 1.7 s and 2.7 m a cycle at 1.6 m/s, shorter cycles above that.
- `_l`/`_r` of the sweep are the rules' (side 1 = `_l`): the club begins on its RIGHT. Of turn and drop they are its own left and right.
- `at.club` is the middle of the club; it is 0.55 m thick to every side.
- Lids: `eyes()` in clubtail.js, never a clip.

## Measured (`node measure.mjs`, no page)
- Slide of a planted sole in one whole stance: walk 0.8 to 0.9 cm on average, 1.7 at most; turning on the spot at 1.1 rad/s 1.2 on average, 7 at most; winding up and sweeping 1.8 on average, 6 at most.
- Sweep: the club is within 0.01 rad of the rules' angle as far as 1.25 rad from straight behind. It reaches 1.6 rad where it begins and 1.3 where it ends; the rules strike to 2.0. Tip 6.05 m out.
- Hammer: down at .12 s; within 0.2 m of its spot up to 6.8 m away, 0.6 m at 7.05 m far to the side (the blow is 1.25 m wide).
- Circle: straight behind it from .1 s on, tip 5.9 to 6.0 m. Warning: on the sand at .55 and 1.25 s.
- Script 0.3 ms a picture.

## Tools
`draw.mjs` poses in grey in seconds; `measure.mjs [feet|blows|ground|jumps]`; `film.mjs --scene life|attacks` in the real game (set.js, scenes.js); `cost.mjs --tier Medium|High` (raise the BENCH flag first).
