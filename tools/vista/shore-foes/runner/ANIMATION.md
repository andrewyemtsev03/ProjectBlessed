# The Carrion runner, animated

The interface is written at the top of `game/vista/js/runner.js`. Nothing in the game loads it yet.

| File in `game/vista/js/` | What |
|---|---|
| `runner.js` | the body as the rules see it: `create`, `Runner`, `travel`, `CLIPS` |
| `runner-clips.js` | the key tables, one per clip (names and lengths of DINOSAURS.md, section 3) |
| `runner-pose.js` | feet, legs, neck, tail, the limp body, the blends |
| `runner-alive.js` | breath, weight, glances, blinks; its own dice for each one |

To look and to measure (all in this folder, `HERO_MODULES=<node modules folder>`):

- `yard.mjs` films or takes stills in the real fight page (hero, sword, sand; the Beast hidden). `scenes.js` says who does what, `yard.js` leads them. This is a film set, not the pack's mind.
- `slide.mjs` how far the skin slides on the sand in a footfall. `pose.mjs [--all]` every clip, every clip after every other. `knee.mjs` knees against the back.
- `cost.mjs` none, 12 and 24 at 2560x1440.

**How big it is** stands once, in `SIZE.runner` (`game/vista/assets/shore/foes/body.js`, 1.3). The poses are made in the metres of the file; the size comes in on the way from and to the world, at the hips, in `travel()` and in the length of a stride. Change the constant and strides, footfalls and reaches follow. At the same speed a bigger one takes longer strides, not faster ones: legs k times as long swing the square root of k slower.

| At 1.3 | Stride | Time |
|---|---|---|
| walk 1.6 m/s | 1.5 m | .97 s |
| run 7 m/s | 3.5 m | .50 s |
| circle 2.4 m/s | 1.6 m | .65 s |

**Eyes** are the body's (`b.lid`, `b.blink`); `Runner.eyes` in `runner.js` says when: it blinks awake, stares in `notice`, `call` and the attacks, shuts them for a moment under a blow, and for good asleep (after 1.3 s) and dead (after .25 s). No clip touches the lids.

**Reach.** The nose is 2.5 m from where the root stood when the nip is at its farthest (the design's 0.5 to 2.5), 2.25 m at the `strike`. The slide after a leap is 1 m.

**Asleep** (channel `dn`) neck, head and tail lie on the ground as it slopes. It takes about 1.5 s to lie down: `play('sleep',{fade:0})` for one that is asleep when it is first seen.

Measured on 31 December 2026 at 1.3: slide in walk, run and circle .03 to .19 cm a footfall (median), worst .25; .31 and .44 while turning. Cost at the FIRST size (1.0), High, 2560x1440, card idle before the test: 12 cost .60 ms a picture, 24 cost 1.34 ms (script .91 and 1.69 ms). At 1.3, once, card at 0 % before it but disturbed in the middle: 24 cost 1.41 to 1.58 ms in four of five turns (script 1.78 ms); 12 came out between .5 and 1.5 ms and is not to be relied on (script 1.14 ms). Worth repeating on a quiet card: `cost.mjs`.

**No two alike** (1 January 2027). `Pose.mien` is how one carries itself all its life (a few degrees and centimetres on top of every clip). `idle`, `ready` (the ring), `row` (two of a pack face to face: `idle`, not alert, looking at somebody), `guard`, `sleep`, `notice`, `flinch`, `reel`, `thrown` and `land_a/b/c` have several forms in `runner-clips.js`; `Pose.takes` picks one, and standing about it changes every 1 to 4 s. `reel`: form 0 from the side, 1 from before, 2 from behind; `Runner.way` picks by the blow told in `hit()`.

**The others.** `runner.js` keeps a list of all runners of the page (`ALL`). `shock`: whoever is struck or dies is felt by those within 3.1 m, each after a moment of its own; not in a strike, not asleep. `minds`: neck and tail bend away from a neighbour (`shyN`, `shyT`, `shyE`); trunks are kept apart by `roam-runner.js` alone.

**Death.** `limp`: four ways to go over in the air, known from how it really flies after .03 s; who was not thrown lets its legs give way (`I.fell`). `I.die`, bits: 1 its legs still run, 2 its head comes up once more, 4 its tail beats the sand; all over 1.5 s after it lies. Dead, neck and tail stay as they fell, and no joint of them goes farther than about 40 degrees.

**Out of the ice** it shivers and shakes itself (`thaw` in `runner-alive.js`): the rules do not move a frozen one, so 45 pictures drawn and not moved, and no pause, are taken for ice.

**To look at any pack animal in any scene from the game's camera:** `../watch.mjs <scene> [--kind runner|flyer|stalker] [--sheet|--film|--data] [--old js/runner.js=<file>;..]`, the same dice each time; `../watch-numbers.mjs a.json b.json` makes numbers of `--data`; `../beside.mjs` lays two films side by side (ffmpeg, no browser).

## In a fight: `js/roam-runner.js`

`gpu-fight.html?roam=1&kind=runner&many=12`. The table (`RUNNER`) has the numbers of DINOSAURS.md; `Body` turns the words of the rules into clips, `Herd` has what is theirs alone: the carcass and the seats at it, being thrown, ice, Fate, sand, blood, sounds.

- **On foot** the clip follows from how fast it really goes, not from the word: `run` from 3.8 m/s and until 2.2, at least .55 s each. It turns on a spring (11 rad/s at most), so the rules may turn it at once, also out of a run into a tell.
- **The bite** lands .06 s into `nip` (`at:.06` in the table). Its mouth is thrown up to .95 m farther than the rules' step if he stands that far off: the picture only.
- **Trunks** keep .62 m apart (`apart`), measured along the body; the rules know only a circle in its middle.
- **Ground** is what one sees: where sand lies on the walking ground (the Court, up to .35 m) one height picture from above is taken as it enters (`sands`).
- **A foot left far behind** by a shove lets go and follows (`runner-pose.js`, body); before, the hips fell .4 m in one picture.

Tests, one at a time: `bite.mjs stands|runs|fights` (when and where the jaws meet, jumps, trunks), `pack.mjs calm|wild|home` and `ends.mjs <folder>` (pictures: eating, hunting, going home; thrown, burnt, frozen, held, taken, sinking), `film.mjs one|two|three <out.mp4>` (played with keys and mouse; wants mp4-muxer, `MP4_MUXER=<its .js>`), `../../roam/all.mjs runner <names>` (twelve weapons a run: they run out).

## The head at the carcass (feed.mjs)

`node feed.mjs measure [--sec 60] [--seed 5] [--with <folder with js/>]` lets eight eat under the game's own rules and reports how fast the point of the beak goes from one picture to the next, and how hard that changes. `film out.mp4` and `strip out.jpg` show it.

- What was wrong: the food lay farther than the neck reaches (1.46 m from the root, the mouth comes to about 1.2), and the way of the neck was sought anew in every picture. It found one bend, then the other. On top of that the hold came on in a tenth of a second from an upright neck.
- Now `Pose.ik` keeps what the neck gives from one moment to the next, `pinw` comes on and goes like a weight, `goalW` goes over to another piece of food, and what the neck cannot reach the body leans in for (`reach`, up to 17 cm). Seats are 1.30 m from the bite.
- Down to the food takes .72 s, up from it .62; among their own the head looks round and the body turns (2.8 rad/s) at the pace of a heavy animal. Hunting nothing of that is slower.
- Setting off in a turn it takes quicker steps (`hurry`), and the hips go to meet a foot before it stands: they used to drop by up to 36 cm.

`turn.mjs` looks at the turn out of a run into the bite's tell (numbers by angle, or `--strip`), `walk.mjs` plays with real keys and counts what a walking player is hit by. The rules' own table with the real numbers: `node --import ./tools/vista/hero/modules.mjs tools/vista/roam/bots.mjs`, the lines "runner as it is in the game".

## What a hunting pack costs, and every weapon against it

31 December 2026, on the trial ground, hunted by the real rules. Processor for a whole picture (`rate.mjs --proc`, two runs each, old and new in turns): 24 runners 10.4 / 12.0 ms before, 8.8 / 8.9 now; 12 runners 8.5 / 9.4 before, 7.4 / 7.2 now; none 6.1 / 6.8 before, 5.5 / 5.4 now.

- `rate.mjs [--tier High]` none, 12 and 24 at 2560x1440 on a quiet card; `--proc` the processor alone; `--who [--pic] [--heap]` which function takes the time, or makes the rubbish. One run differs from the next by 15 %: only runs taken in turns can be compared.
- `same.mjs <old folder>` holds the old and the new pose code against each other, bone by bone. Run it after every change that is only meant to be quicker.
- Do not use `Math.hypot`, arrays or closures in what runs for every body in every picture. The tables are numbers in one array (`Says`): `x.hy` by name, `x.a[i]` in loops.
- three.js does not walk over the joints a second time (`walks` in runner.js). Whoever turns a joint from outside has to call `update` or `still` afterwards.
- A dead one sleeps some two to four seconds after it came down and is then neither posed nor bent again.
- `all.mjs` every weapon and relic (names, about seven a page; `PICS=folder` for stills), `live.mjs cross|guard|hand|ice|fate` in a real hunt, `hides.mjs` whether they hide the hero (never half of him).
