# Blows out of a roll (?moves=1)

**Since 1 Jan 2027 only the roll has moves of its own** (the third column of the table). Those out of a sprint and for a click behind him are gone at the owner's word: there it is the plain blow, and a sprint ends with the click. How fast he walks under any blow is one constant, `ATTACK_WALK` in `game/vista/js/fight.js`: .30 of his run (1.4 m/s), daggers 1 (as ever), Thorn-iron .22 (1.0 m/s). `plain-real.mjs [--only longsword,..]` plays all of that with real keys, for every weapon. The rest of this section tells how the clips were made; `keys.mjs` still makes all twelve.

A trial for the one-handed weapons in either hand and the Thorn-iron blade in both. `gpu-fight.html?enemy=dead&moves=1`; without `moves=1` nothing of it is loaded. The click is the one of the hand that holds the weapon. The rules are `game/vista/js/hero-moves.js` (its numbers stand at the top, `TRY`; which weapon has which move, `OWN`), the clips `game/vista/assets/hero/moves.json`. hero.glb and hero.json are untouched. Cinder Maw, the Giant's Bone and the moves of both clicks stay as they are. `&hold=thornblade` (any weapon in his bag) puts that one in his hand as the fight begins.

| | hold Shift and a direction until he sprints, click | Space, click before the roll is over | walk away from the cursor, click |
|---|---|---|---|
| Longsword | `sprint_cut`: one flat cut from behind his hip round to the other side, at the full 7.5 m/s | `roll_cut`: up out of the roll from low to high, the way he rolled | `turning_cut`: once round on his way; the blade meets everybody about him |
| Dagger | `dagger_lunge`: flat out through them behind his own point, which draws one straight line; they are left behind him | `dagger_low`: a flat slash at the shins, still down from the roll | `dagger_back`: he drops and whips once round over his other shoulder than with the sword, the back of the hand first; the steel climbs round him from the snow to over his head |
| Torch | `torch_sweep`: the fire low over the ground from one side to the other, running | `torch_rise`: the fire up off the ground, a shower of sparks at the top | `torch_ring`: once round; the fire closes a ring for an instant |
| Thorn-iron blade, either button | `thorn_drag`: he runs with the point ploughing behind him and tears it up out of the ground, through them and over his head | `thorn_reap`: still low, flat round from behind him to his other side | `thorn_whirl`: once round, leaning out against the weight |

In the left hand each is the mirrored clip, `<name>_l`, solved for the left arm and its own grip.

**Walking with the Thorn-iron blade** (`HEAVY` in hero-moves.js): with a key held he goes on through its six plain swings at 1.0 m/s; .75 m/s while he hauls it back, 1.1 as it comes round. While the blade sticks in the ground (`thorn_bury`) he stands. In the held charge he creeps, 1.25 m/s down to 0.8 as it grows. The guard and shove, the answer to a caught blow and the released charge stay planted. The clips are his own, made ready when the fight begins (`walked()`: `thorn_1_w` and so on): no leap and no lunge of the hips, and the full turn of `thorn_3` is the fight's, so that his legs go round with him.

| File | What |
|---|---|
| `keys.mjs` | the poses: hips, chest, head, arms, blade, by the second |
| `solve.mjs` | finds elbow, wrist and grip for them: the wrist as straight as it can be, the edge first; `mirror` for the other hand |
| `make.mjs` | writes `moves.json`; `--say [part of a name]` lists wrist, edge, speed and way of the blade |
| `check.mjs` | `[part of a case [weapon]] [--show]`: 14,748 cases of the real fight without a browser: every move in either hand, and the walked swings and charge of the Thorn-iron blade, broken off by frost cast, roll, wound, throw, grip and death at every moment. Quickest as parts side by side: `"sprint_cut "`, `"torch_ring_l "` and so on |
| `off.mjs` | the game without `moves=1`, joint for joint: run it as it is and with `CAND=<another copy>` and compare the lists |
| `bench.mjs` | the fight in plain Node that both stand on |
| `look.mjs` | `<folder> [run\|roll\|away\|left\|right\|charge] [--with longsword\|dagger\|torch\|thornblade] [--hand r\|l] [--near [--other]] [--film] [--set "roll_cut.trail.dark=0"]`: sheets of pictures or films from the shrine's bridge |

All want `HERO_MODULES` (see `../modules.mjs`). His legs are the stride's (`sword-footwork.js`); its one line for the full turns is `whirl` (`spin` in keys.mjs: from, to, and -1 for the other way round), set only from here.

What is seen and heard of them (second half of `hero-moves.js`): each has its own way of the blade in the air (`TRY.*.trail`; the fight's own strip, drawn by `broad()` in `gpu/wgsl/edge.wgsl`, with `dark` for an edge that stands against lit snow, `full` for one that begins dark low over it, and `line` for the straight way of a point, `thrust()`) or of the torch's flame (`torn()` there, in the colours of the torch's own flame; it lights nothing, the light is the torch's), snow or dust off the ground (`stirs`), embers (`burns`), a pull on the cloak (`flies`) and its whooshes (`TRY.*.sound`, the fight's own recordings). The grains are the fight's own. None of it touches a rule: the torch burns whom it burns by the weapon's own rule.

# Hand into hand (in the game; ?combo=0 leaves it away)

A blow that comes right after one of the other hand is that weapon's follow-up, not its plain blow. Rules and numbers: `game/vista/js/hero-combo.js` (`COMBO` at the top), clips `game/vista/assets/hero/combo.json`. How the first blow's clip has turned his chest decides between two: `_in` (the striking shoulder is behind) and `_out` (it is in front). Only the clip and its times are changed: harm, weight, reach, place in the chain, lunge or walk are the plain blow's. Cinder Maw's two are made at the start of the fight out of its own clip (`pistol_r`, `pistol_l`), so whoever changes that one changes these. Two-handed weapons and Widow's Hook's own throw stay as they are.

**Specials** (`game/vista/js/hero-chain.js`; so far sword and gun, sword and sword, sword and dagger, dagger and gun, dagger and dagger): a plain blow, then the other hand's special, and with that it is over. The next click is a plain blow with its own times, and may itself open the next special. There is never a third beat (the owner, 30 Dec 2026); the same holds for the pairings that still have `_in` and `_out`. The other hand's click counts up to .85 s after the plain blow has landed, and a click made during the special is kept until he may strike again. Three heavy moves that once ended the chains are in `parked/`.

| | special |
|---|---|
| sword, then gun | `gun_drop`: leaps over the first of them toward the pointer (1.6 to 3 m) and fires straight down; the fire runs out to all sides, x1.5 |
| gun, then sword | `sword_lance`: in after his own fire, low along the ground behind the point, through all who stood in the way of the shot (2.4 to 4.8 m), and out with a cut to the side, x1.7; the gun is loaded again .45 s after it begins |
| sword, then dagger | `dagger_needles`: one long step inside their guard, three quick stabs a tenth of a second apart and, after a breath, a lunge (x.62 each, x1.3 the last) that goes up to 1 m farther after whoever the three have thrown back and runs through all in line up to 2.5 m ahead; he may walk under it |
| dagger, then sword | `sword_ebb`: one step in, then a long low leap back (2.4 m) while the sword sweeps the ground he gives up, everybody it goes by, x1.5 |
| dagger, then gun | `gun_gut`: the dagger's fist hooks round behind the first of them, the bell goes in under the ribs and goes off with nothing between: a narrow, deep fan, x1.6; the kick sets him down 1.25 m farther back |
| gun, then dagger | `dagger_flood`: low through all of them behind the point (2.6 to 6.2 m), only a hair of light on each as he goes by; he stands still behind them, flicks the blade, and .62 s after it began everybody he has passed is struck at once, x3.4 (and whoever stands within 1.35 m ahead of him); the gun is loaded again .45 s after it begins. Has the shot killed whoever stood on his line, the dash turns (66 degrees at most) to those who are left within its 6.2 m; with somebody big before him never |
| two daggers, left, right, left, right ... | since 31 Dec 2026 no two-press special but a chain without end (`js/hero-flow.js`, numbers in `FLOW`): `flow_rise`, `flow_fall`, `flow_whirl` (4th), `flow_sweep`, and from the 8th on every 4th `flow_storm`. Every link up to the 12th is quicker, wider and harder; `dagger_shears` and `dagger_fangs` are asleep. A clip of the chain is made with `joins:true` and `after`: it starts where the one before it ends, arm for arm |
| two swords, left, right, left, right ... | the same chain, slower and heavier: `hew_fall`, `hew_rise`, `hew_cleave` (4th), `hew_wide`, and from the 8th on every 4th `hew_fell`. `FLOWS.sword.own` holds its numbers; `sword_wheel` is asleep, its turn in the air is in the fell |
| both buttons within .05 s in a running chain of two of a kind | the flourish of that place at once, x1.3 (`FLOW.together`, `FLOW.call`), and the chain is spent: the next click is a plain blow |
| sword, then torch | `torch_pyre`: the head goes down to the snow behind him and is scooped up through them; a wall of fire stands up before him. x1.9, the fire 2.5 m, 46 degrees to either side, x.85 to x.6 of that |
| torch, then sword | `sword_brand`: he draws the blade through the torch's flame and cuts backhand, all the way round, with it burning. x1.3 and it sets them alight for 2 s |
| dagger, then torch | `torch_stoke`: a low lunge, the head rammed in under the ribs; the fire comes out at their backs, 3 m, 26 degrees to either side. x2.3 |
| torch, then dagger | `dagger_cinder`: the torch wipes a veil of fire across, he dives through it (2.9 m at most) and the dagger comes up burning. x2.9, alight for 2 s |
| gun, then torch | `torch_wick`: over the shoulder and down into the smoke of the shot, which goes up: 3.2 m, 58 degrees to either side, x2.2; it throws him back .75 m |
| torch, then gun | `gun_fuse`: he fires through the torch's flame: narrower (-14 degrees), farther (x1.4), x1.35, alight for 2 s, 1 m of kick |

The fire of those six is gas (`js/chain-gas.js`, `gpu/wgsl/chain-gas*.wgsl`): one box of 60 x 36 x 60 cells, only while it burns (1.4 s at most), nothing of it on the ground. `MOVES[..].fire` says how it burns, `blazes()` in `js/hero-chain.js` feeds it along the way of what burns, `MOVES[..].blast` whom it reaches. It is the colour of fire; a sword or dagger with an element gives it that one, a gun does not (its shot has it already). He is never lost in it: `chain-gas-fire.wgsl` and the flames on whoever burns (`pair-burn.wgsl`) thin out before him (`F.uSubj`, his place in every world; `F.uDraft` is not set in the shrine), and who burns close before him burns low while he strikes (`torches()`).

To try a pair at once: `gpu-fight.html?enemy=dead&bag=0&hands=longsword+longsword` (left+right: `longsword`, `dagger`, `torch`, `pistol`). Only with `bag=0`, so nothing the player has saved is read or written.

They belong to the ordered pair of weapon **types** (`TYPES`, `typeOf`; a weapon may say `"type"` itself in weapons.json), never to one weapon; what takes both hands has no part in it. `ELEMENTS` has the colours of Chaos, Bless and Fate, `F.combo.chain.elementOf(strike)` says which one a move has: put another function there to give a single sword one.

A clip with `air: [from, to]` and `lands` leaves the ground: there his legs are the clip's (`L`, `R` in the keys), he only travels in the air, and stands still from landing until the next blow may come.

`leap` in `MOVES` says how far: toward the pointer between `least` and `most`, `past` over the first enemy, `through` beyond the last one in the lane; big ones he stops in front of.

Fire, smoke, dust and scorch are `game/vista/js/chain-fx.js` (`burst('drop'|'lane'|'thud')`, `scorch`; shaders `chain-burst.wgsl`, `chain-scorch.wgsl`), one palette per element, plain powder for a gun without one; bare steel makes no fire, only sparks and snow. Keep `fx.pair.light` weak and short: a strong lamp colours the whole snow floor and hides the shape of the fire. No special leaves anything on the ground: `scorch` marks are soft and gone within a second everywhere (the owner: "no after burner"), and the dust takes the colour of the ground it stands on.

`kick` takes him back from the blow. `stabs` lets one move strike everybody anew at each of those moments, `deep` makes the last of them go through a line of them, and `trail: {steel: true}` leaves the plain ribbon away: the move draws its own with `fx.steel` (glint, pierce, burst) and, with `arc`, `fx.arc` (the crescent of a sweep), both in js/chain-fx.js, chain-steel.wgsl and chain-arc.wgsl. Bare steel is the fifth palette there, an element takes its own. `steps` goes the way in pushes instead of one glide, `after` lets the last one reach for the next in line, `lane` strikes whoever he has gone by, all together at `hit`; `flies` keeps a `kick` at an even pace until he lands.

A new pair is a line in `MOVES`, one in `NEXT`, its keys in `combo-keys.mjs` (`gun: true` the striker is a gun, `gun2` the other hand holds one) and what flies in `stirs()`. These pairs no longer use `_in` and `_out`. What glows takes its colour from `CHAOS` in `maw-fx.js`.

| File | What |
|---|---|
| `breath-keys.mjs` | the breath of The Still Heart, one clip for a thing in either hand and one for a hilt in both; `make.mjs --breath` writes `breath.json` (js/still-breath.js) |
| `combo-keys.mjs` | the poses, seen for the right hand; `make.mjs --combo` writes `combo.json`, `make.mjs --combo --say` lists wrist, edge, speed |
| `combo-check.mjs` | `[part of a case's name]`: every pairing in both orders, broken off at every moment, without a browser. Quickest as parts side by side: `"torch+dagger l"` and so on |
| `combo-set.mjs` | `<folder> [moves]`: all fifteen specials as one set, a sheet (wind-up, contact, half a second after) and one film; `--element Fate`, `--gun <id>` for another gun |
| `combo-rest.mjs` | `<folder> <enemy> [moves]`: what a special leaves behind: before it and .5, 1, 2 and 5 s after its contact, in the place of that enemy (dead shrine, crow field, pack Court, door glassworks, lady crypt, hand ossuary, bellwraith gallery, scorpion sundial); `--crop .5`, `--at .5,1,2,5`, `--spot x,z,deg`. Prints how long marks still last. The keys that bring each special are in `combo-order.mjs` |
| `combo-boss.mjs` | `["gun and dagger"]`, one line of its list alone: the specials, and the plain blow after them, against the real serpent: one place harmed once a blow, nobody thrown |
| `combo-dash.mjs` | the gun, then the dash among skeletons of ordinary health: it goes for those the shot has left standing |
| `combo-real.mjs` | the same pairings with the browser's own mouse and keys; `--off` with ?combo=0; `--left dagger` (or `rest`) a part of it, all of it takes about two minutes |
| `combo-look.mjs` | sheets and films from the shrine's bridge; `--plain` compares with the plain blows, `--rate` megabits of a film |
| `pair-order.mjs` | the moves of both buttons together (and the plain dagger and torch) as a list of presses. What one sees at their hits is `game/vista/js/hero-pair.js`: `HEAVY` says how much each has; not with ?combo=0. A pairing with a gun has no such move: each hand acts for itself |
| `pair-set.mjs` | `<folder> <enemy> [names]`: 24 pictures and a piece of film of each; `GAME=` another copy, `--crop .3` for the crypt; three names a run |
| `pair-film.mjs` | `<folder after> [<folder before>] [--film "dead-mill ..."]`: those as one sheet and one film |
| `pair-check.mjs` | every move of both buttons, both blows, guard and answer, broken off by cast, roll and wound at every moment, without a browser |
| `pair-real.mjs` | all sixteen pairings with the browser's own two mouse buttons |
| `flow-check.mjs` | env WEAPON=longsword for two swords. `[part of a case's name, "l walks" .. or end]`: the chain of two of a kind, 16 clicks, broken off in every link, without a browser. The six parts and `end` side by side: a minute and a half |
| `flow-real.mjs` | `[--weapon longsword] [--l, --r, --rest]`: the same with the browser's own mouse, at four paces |
| `flow-boss.mjs` | `[--weapon longsword] [--l, --r] [--way]`: on the serpent's stunned heads |
| `flow-look.mjs` | `<picture.jpg>`: how hot the blades are at links 1, 4, 7, 10, 13 and after |
| `flow-film.mjs` | `<folder> <dead or serpent> [seconds] [--weapon longsword --gap .3]`, then `<folder> --join`: film and sheet from the game camera |

## Over the brink (31 December 2026)
`fall-keys.mjs` + `make.mjs --fall` write `game/vista/assets/hero/fall.json`; `game/vista/js/hero-fall.js` plays it (`fall`, `fall_back`: thrown backwards; `_two`: one hilt in both hands). New in the keys: `tilt` turns all of him in the air, the fifth number of a foot lets its toes hang, `every: 4` keeps 30 moments a second. `fallfilm.mjs` shows it (`--close 2 --hour 12` to see the body, `--jump 1` for pops and the end, `--foe wheel` for the Wheel's rush). `lip.mjs` counts which of his own rolls go over the open lip: only one steered within 35 degrees of straight out that would carry him .9 m past the edge (`fight.js` `leaves`). Blows are as they were. Sheet: `design/rolls/hero-fall.jpg`.

## The edge (31 December 2026)
`edge.mjs` (a bot fights at the bridge's rail for two minutes with one weapon set and counts the falls; `--old` for the code before), `edge-keys.mjs` (the same with real keys, 50 s), `edgefilm.mjs` (film or sheet), and `rail`, `fall` in `tools/vista/fight/test.mjs`. Every fall was a roll: `fight.js` `leaves` let any roll with enough way in it cross the edge. Now `Arena.railed` stops it where a chain of the place hangs (`place.rails`, `[x0,z0,x1,z1]`) or where the map of heights ends, and `leaves` where no key was held. Open brink left on the shrine: the lip of the landing below the alcove (x -8 to -5, z 1 to 1.5). All other places are closed.
