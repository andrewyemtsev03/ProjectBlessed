# The Club-tail, alive

`game/vista/js/clubtail.js` (the body for the game: its head comment is the interface), `clubtail-pose.js` (feet, shell, neck, tail), `clubtail-clips.js` (every clip as a table, lengths as in design/shore/DINOSAURS.md, section 7). `js/fight-great.js` takes it by itself as soon as the file is there.

## What to know
- No fades. Any clip may follow any other; each part goes over with its own weight. Blows are held to their table.
- Feet stand in the world. The root may be moved and turned at will; steps follow. Walk: 1.7 s and 2.7 m a cycle at 1.6 m/s, shorter cycles above that.
- `_l`/`_r` of the sweep are the rules' (side 1 = `_l`): the club begins on its RIGHT. Of turn and drop they are its own left and right.
- `at.club` is the middle of the club; it is 0.55 m thick to every side.
- Lids: `eyes()` in clubtail.js, never a clip.

## Why it does not look like a machine
- One table a clip still, but every part reads it late: `LAGS` (haunches, shell, plates, neck, head; the head first in a turn), `told_()` in the pose. `FIRM` names what must not be late or varied, so blows start and land where the rules have them.
- No round is the last one again: `LOOSE` (strength, lateness and pace wander), `WAYS` (graze, drink, dazed, held, hammer_stuck, drop_lie choose another way each round, either side).
- `ACTS`/`DOES`: it looks round, sniffs, shakes, sighs, shifts, flicks its tail and chews of itself, about every 5 s at rest.
- `mass()`: head and tail hang on what carries them. `shock()`: a landing goes through body, head and belly. The weight goes over before a foot is lifted (`about`). In a turn the shell follows its feet (`byfeet`).
- Eyes lead the head (`eyes()` in the pose), lids half down in peace.
- A leg in the air is never quite straight (`gives`), so the knee does not snap out when it lands.

## Measured (`node measure.mjs`, no page)
- Slide of a planted sole in one whole stance: walk 0.7 to 0.8 cm on average, 1.6 at most; turning on the spot at 1.1 rad/s 1.0 on average, 5.4 at most; winding up and sweeping 1.7 on average, 4.1 at most.
- Lowest in the sand: lying 6 cm (spikes, club), dying 7 cm (a leg), drinking 8 cm (the beak, in water).
- Sweep: the club is within 0.01 rad of the table's angle as far as 1.25 rad from straight behind. It reaches 1.58 rad where it begins and 1.29 where it ends. Tip 6.06 m out.
- Hammer: down at .12 s, within 0.02 m of its mark wherever he stands (roam/reach.mjs), also one after another, and it does not move while stuck. If the mark is farther than the tail is long, the haunches come after it (`give`); if it is nearer, the tail stands in a bow.
- Circle: straight behind it from .1 s on, tip 5.9 to 6.0 m. Warning: on the sand at .55 and 1.25 s.
- `jumps` FAILS on purpose at 14 m/s: a fall cut off in the air by hunkering still changes a knee's speed by 15.8 m/s (a footfall is 11). The fight never cuts a fall that way.
- Script 0.15 to 0.3 ms a picture.

## Tools
`draw.mjs` poses in grey in seconds; `measure.mjs [feet|blows|ground|jumps]`; `film.mjs --scene life|attacks` in the real game (set.js, scenes.js); `motion.mjs [overlap|loops|mirror|still]` when each part moves, whether rounds repeat, left against right, how long it is dead still; `film.mjs --scene compare --old <folder with the three older files>` two of them side by side; `under.mjs out.jpg` he stands behind it, from the game's camera; `cost.mjs --tier Medium|High` (raise the BENCH flag first).
