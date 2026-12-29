# Three moves out of movement (?moves=1)

A trial for the longsword in his right hand. `gpu-fight.html?enemy=dead&moves=1`; without `moves=1` nothing of it is loaded. The rules are `game/vista/js/hero-moves.js` (its numbers stand at the top, `TRY`), the clips `game/vista/assets/hero/moves.json`. hero.glb and hero.json are untouched.

| Move | How | What |
|---|---|---|
| Sprint cut | hold Shift and a direction until he sprints, right click | one flat cut from behind his right hip round to his left, at the full 7.5 m/s; he sprints on out of it |
| Roll cut | Space, right click before the roll is over | up out of the roll from low left to high right, the way he rolled; from the cut on WASD steers |
| Turning cut | walk away from the cursor, right click | once round on his way; the blade meets everybody about him |

| File | What |
|---|---|
| `keys.mjs` | the poses: hips, chest, head, sword arm, blade, by the second |
| `solve.mjs` | finds elbow, wrist and grip for them: the wrist as straight as it can be, the edge first |
| `make.mjs` | writes `moves.json`; `--say` lists wrist, edge, speed and way of the blade |
| `check.mjs` | `[part of a case] [--show]`: 990 cases of the real fight without a browser: every move broken off by frost cast, roll, wound, throw, grip and death at every moment. About 45 s, a third of it with `"sprint_cut "`, `"roll_cut "` or `"turning_cut "` |
| `bench.mjs` | the fight in plain Node that it stands on |
| `look.mjs` | `<folder> [sprint\|roll\|turning] [--near] [--film]`: sheets of pictures or films from the shrine's bridge |

All want `HERO_MODULES` (see `../modules.mjs`). His legs are the stride's (`sword-footwork.js`); its one line for the turning cut is `whirl`, set only from here.

What is seen and heard of them (second half of `hero-moves.js`): each has its own way of the blade in the air (`TRY.*.trail`; the fight's own strip, drawn broader by `broad()` in `gpu/wgsl/edge.wgsl`), snow or dust off the ground (`stirs`, the fight's own grains), a pull on the cloak (`flies`) and its whooshes (`TRY.*.sound`, the fight's own recordings). None of it touches a rule.
