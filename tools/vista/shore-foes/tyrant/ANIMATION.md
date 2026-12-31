# The Tyrant, alive

Body: `game/vista/assets/shore/foes/tyrant/tyrant.glb`. Moves: `game/vista/js/tyrant*.js`. No rules, no damage, no sound in them.

| File | What |
|---|---|
| `js/tyrant.js` | `create({assets,seed})`, class `Tyrant`: puts the moves on the real body. **Its header is the interface, word by word** |
| `js/tyrant-great.js` | `createTyrant({assets})` for `js/fight-great.js` (`ROAM.md`, section 6): the same animal behind the rules' root |
| `js/tyrant-way.js` | eight tonnes behind a root that starts and stops dead: how the animal gets up to 12 m/s and out of it again |
| `js/tyrant-clips.js` | every clip as a table: seconds, events, keys for hips, back, neck, jaw, tail, the led foot |
| `js/tyrant-pose.js` | feet that stand in the world, legs, neck, tail, lying down |
| `js/tyrant-alive.js` | weight that comes late, breath, the one good eye, small doings of its own |

## In the fight

Nothing to change: as soon as `fight-great.js` is there, it finds `createTyrant`.

- `length` is **11** (times `SIZE.tyrant`), not the 12.0 m of its spine. The table's metres fit this body as they are: jaws reach 6.4 m (bite: 6.4), tail 5.7 to 6.0 (6.2), slam 5.7 (5.6). Told 12, every reach would go half a metre past its teeth.
- `at`: head, flank, leg_l, leg_r, tail: `[x,y,z]` of the real part. `fight-great.js` puts its zones there.
- The stamp comes down on `guide.at` (to 1.75 m from where the foot would land by itself; within .25 m of the spot in Node).
- After a run the root stops dead; the animal is then 1.2 m behind it, goes 1.3 m past it (plough .9), and is back over it while it gathers itself. It does not slide past into a rock, a ledge or after a `crash`.
- `reset()` puts it down anew; if it only goes to sleep where it stands, it lies down.
- What is heard of it, `onEvent(word,{x,z,v})`, `v` 0 to 1, the seven words of `js/tyrant-snd.js`: `foot_down` (.42 a shuffle, .5 to .76 a walk, 1 the run, .9 the knee), `body_down`, `snap` (the jaws have met: 1 the bite, .5 biting at nothing in the Hand, .15 idly), `breath` and `sleep` (asked for so long before the ribs are at their widest that the recording turns when they do), `sniff`, `growl`. Not told: the foot of the stamp and the one under the slam, for the fight says those (`lands`, `slam`); they leave their print. `voice.mjs` proves it. Other names (`scrape dig jaws lifts heave up ..`) are handed on too, for sand and dust; `lock strike hit roar` are not
- `skins` (`{tyrant:[material]}`): what `fate-execute.js` eats away. The rules never let it, he is a boss
- It opens round the hero when he stands under it (`see:'foe'` on its material). How far says `bulk()` in `fight-great.js` (`K.bulk` in `fight-tyrant.js`, the last of its parts is the head in a lunge), and `roam.js` hands that on, also once it is dead and lies on him

## Clips

Seconds as in `DINOSAURS.md`, section 6. `strike` is told in the first picture of the blow, `hit` where it lands.

| | s | | s |
|---|---|---|---|
| sleep (left side, blind eye open) | 6 loop | tail_wind_l, _r | 1.10 |
| wake | 2.4 | tail_l, _r (hit .20) | .38 |
| idle | 4 loop | tail_rest | 1.2 |
| sniff | 1.6 | run_wind | 1.3 |
| walk (2.1 m/s) | 1.8 loop | run (11 m/s) | .62 loop |
| turn_l / turn_r | 1.2 / 1.8 loop | run_rest | 1.5 |
| bite_wind / bite_again | 1.0 / .85 | slam_wind | 1.15 |
| bite (hit .112) / bite_rest | .16 / 1.2 | slam (hit .17) / slam_rest | .34 / 1.3 |
| plough_wind / plough / plough_rest | 1.2 / .45 / 1.3 | roar (from .70 to 2.2) | 2.6 |
| stamp_wind_l, _r | .95 | kneel / dazed / held | 1.2 / 2 loop / 2 loop |
| stamp_l, _r (hit .115) / stamp_rest | .12 / .9 | flinch (laid over) / die | .3 / 4.5 |

`tail_wind_l` bows the tail to its **right**, `tail_l` sweeps from there to its left: the rules' side 1 is `_l`, and their danger, the marks on the ground and `guide.tail` begin on its right (the Club-tail does the same). `stamp_l` is the left foot. The slam is always to its right. `run_wind` scrapes with the right foot. `kneel` drops the right knee.

## Measured

In Node, on the real bones and skin:

- **Feet** (`slide.mjs`). Walk 1.2 to 3 m/s, run 7 and 11 m/s, both turns: what lies on the sand moves 2.0 to 2.4 cm in a whole footfall (the pads pressing out as the weight goes over them), the middle claw 0.1 cm. Under a blow the toes are pressed harder: stamp 3.5, run_rest 5.1, bite 7.2, plough 7.6, run_wind, slam, tail and roar 9.3 at most over the whole clip, the claw .7 at most
- **Blows** (`pose.mjs`): every `strike` within one picture of the table's time
- **The real rules** (`fight.mjs`): the stamp's foot .01 to .30 m from its spot; nothing but the blows themselves changes speed suddenly. With `SHAKE=1` (to its knee again and again out of anything) one more: a bite stopped dead in the middle of the snap
- **Standing before him**, its quietest four seconds: the head goes 14 to 26 cm, the hips 9 to 18
- **Slopes** of 12 degrees and dunes: it lies on them and stands on them as on the flat

- **Turning** (`alive.mjs`): the hips are pushed round by each step, no two steps alike (±5 %), the tail is left behind and swings from root to tip (.3 of a stride later at the end). No planted foot is wrung round by more than 69 degrees in five fights (`fight.mjs`; it was 120)
- **Held** (the Hanged Man's Hand): the middle of the head stays within .5 m of the grip of the rules, 4.6 m ahead and 1.6 m up

Price in the real fight (`cost-fight.mjs`), 2560x1440, him against the same page without him, card at 0 % and processor at 10 % before: **High** at rest .31 ms of the card, in run and slam .69; **Medium** .19 and .41. Processor .2 to .3 ms, of that his body .2

## Tools (all need `HERO_MODULES`)

- `node sketch.mjs out.png "bite_wind:4" --yaw 72`: a contact sheet without a browser (`sketch.py` draws it)
- `node pose.mjs [--all --part 1/3]`: jumps, ground, times of the blows, any clip after any other
- `node slide.mjs [names]`: how far a planted foot slides
- `node fight.mjs [seed] [seconds]`: the real rules with this body behind them (`SHAKE=1`: brought to its knee out of anything), and how far a planted foot is wrung round
- `node --import ../../hero/modules.mjs court.mjs under out.jpg`: the real page and the real rules, the hero beneath it from every side: how far it opens; `court.mjs film out.mp4 [--sec 44] [--fps 60] [--size 1920x1080]`: somebody plays the whole fight (its health is cut to half and to nothing, a player needs minutes)
- `node yard.mjs out.mp4 --scene life|attacks|show`: films and stills in the real renderer; scenes in `scenes.js`
- `node alive.mjs`: is anything mechanical in how it goes and turns: each part's swing and lag, the bend of the tail, how unlike each other the steps are
- `node voice.mjs [--all]`: every word of its voice, when and how loud, with the real rules and the real sounds; whether anything is heard twice
- `node --import ../../hero/modules.mjs arms.mjs <group> out.jpg [case ..]`: every weapon, pairing and relic against it in the real page: what landed, for how much, and pictures from the game's camera. `ONE=clubtail`: the same against the Club-tail, with its own group `own` (club stuck, shut up, on its back)
- `body.at[part]` is `[x,y,z,half]` for both great beasts: where the part really is, and half its thickness there. The Widow's Hook bites at that height and on that skin; any part without the fourth number is treated as a man
- A foot still flying when the next clip takes over keeps its speed (to 24 m/s) and is braked over the first tenth of a second (`f.stiff`), never stopped dead
- `node --import ../../hero/modules.mjs court.mjs natural out.mp4 | --stills 2,4 out.jpg`: it stands, follows, turns after him to both sides
- `node --import ../../hero/modules.mjs cost-fight.mjs --tier Medium|High`: its price in the real fight, card and processor (BENCH flag first)
- `node cost.mjs --tier Medium|High`: its price a picture
- `node --import ../../hero/modules.mjs seen.mjs hero|marks|fight|film [out]`: how much of the hero and of the warning marks is seen under it, from the game's far camera (`ONE=clubtail`, `TIER=High`, `OLD=1`: as it was). How it opens: `game/vista/gpu/README.md`, "Great beasts"
- `node --import ../../hero/modules.mjs over.mjs`: the shape of the opening over a mark, without a page; `cost-seen.mjs --tier Medium|High`: what that opening costs, old and new in turns (BENCH flag first)
