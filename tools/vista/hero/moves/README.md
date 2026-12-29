# Nine moves out of movement (?moves=1)

A trial for the one-handed weapons in either hand. `gpu-fight.html?enemy=dead&moves=1`; without `moves=1` nothing of it is loaded. The click is the one of the hand that holds the weapon. The rules are `game/vista/js/hero-moves.js` (its numbers stand at the top, `TRY`; which weapon has which move, `OWN`), the clips `game/vista/assets/hero/moves.json`. hero.glb and hero.json are untouched. Two-handers, Cinder Maw and the moves of both clicks stay as they are.

| | hold Shift and a direction until he sprints, click | Space, click before the roll is over | walk away from the cursor, click |
|---|---|---|---|
| Longsword | `sprint_cut`: one flat cut from behind his hip round to the other side, at the full 7.5 m/s | `roll_cut`: up out of the roll from low to high, the way he rolled | `turning_cut`: once round on his way; the blade meets everybody about him |
| Dagger | `dagger_lunge`: flat out through them behind his own point, which draws one straight line; they are left behind him | `dagger_low`: a flat slash at the shins, still down from the roll | `dagger_back`: he drops and whips once round over his other shoulder than with the sword, the back of the hand first; the steel climbs round him from the snow to over his head |
| Torch | `torch_sweep`: the fire low over the ground from one side to the other, running | `torch_rise`: the fire up off the ground, a shower of sparks at the top | `torch_ring`: once round; the fire closes a ring for an instant |

In the left hand each is the mirrored clip, `<name>_l`, solved for the left arm and its own grip.

| File | What |
|---|---|
| `keys.mjs` | the poses: hips, chest, head, arms, blade, by the second |
| `solve.mjs` | finds elbow, wrist and grip for them: the wrist as straight as it can be, the edge first; `mirror` for the other hand |
| `make.mjs` | writes `moves.json`; `--say [part of a name]` lists wrist, edge, speed and way of the blade |
| `check.mjs` | `[part of a case [weapon]] [--show]`: 5,940 cases of the real fight without a browser: every move in either hand broken off by frost cast, roll, wound, throw, grip and death at every moment. Quickest as parts side by side: `"sprint_cut "`, `"torch_ring_l "` and so on |
| `off.mjs` | the game without `moves=1`, joint for joint: run it as it is and with `CAND=<another copy>` and compare the lists |
| `bench.mjs` | the fight in plain Node that both stand on |
| `look.mjs` | `<folder> [run\|roll\|away] [--with longsword\|dagger\|torch] [--hand r\|l] [--near] [--film] [--set "roll_cut.trail.dark=0"]`: sheets of pictures or films from the shrine's bridge |

All want `HERO_MODULES` (see `../modules.mjs`). His legs are the stride's (`sword-footwork.js`); its one line for the full turns is `whirl` (`spin` in keys.mjs: from, to, and -1 for the other way round), set only from here.

What is seen and heard of them (second half of `hero-moves.js`): each has its own way of the blade in the air (`TRY.*.trail`; the fight's own strip, drawn by `broad()` in `gpu/wgsl/edge.wgsl`, with `dark` for an edge that stands against lit snow, `full` for one that begins dark low over it, and `line` for the straight way of a point, `thrust()`) or of the torch's flame (`torn()` there, in the colours of the torch's own flame; it lights nothing, the light is the torch's), snow or dust off the ground (`stirs`), embers (`burns`), a pull on the cloak (`flies`) and its whooshes (`TRY.*.sound`, the fight's own recordings). The grains are the fight's own. None of it touches a rule: the torch burns whom it burns by the weapon's own rule.
