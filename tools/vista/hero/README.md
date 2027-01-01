# The hero, from the painted game into the Vista

| File | |
|---|---|
| `build.mjs` | `game/hero/` to `game/vista/assets/hero/hero.glb` and `game/vista/assets/hero/hero.json` (11 s) |
| `grip.mjs`, `maps.mjs` | closes the open hands; makes the physically based textures |
| `record.mjs`, `hold.mjs` | runs the painted game's own hero without a browser and records its combos; puts the closed hands round the sword |
| `gait.mjs` | the new walk and run, both takes, made from curves: numbers for speed, length, lean and height at the top |
| `grabbed.mjs` | seized, held, thrown, knocked_flying, land_hard, rise, pulled, crushed: set by hand, moment by moment |
| `jaws.mjs` | in the jaws: seized, five ways of hanging there, three blows, fire, cold, falling, tumbling, two landings, and the layers of burning and freezing |
| `jawcheck.mjs` | checks all of that at 22, 60 and 144 frames a second with three sets of weapons: every press answered, waist on the grip, no jumps, blows land, back on his feet (40 s) |
| `jawlook.mjs` | films it on gpu-taken.html from the game camera and from near: `node tools/vista/hero/jawlook.mjs <folder> [sword\|thorn-fire\|cold\|torn-game\|near ...] [--strip]` (15 s each) |
| `strikes.mjs` | weapons in two hands: dagger and torch strikes, picking up, the left hand's way of carrying, and his own sword strikes in a mirror |
| `weapons.mjs` | `assets/weapons/dagger.glb` and `longsword.glb`; run after `build.mjs` |
| `twohand.mjs` | the Thorn-iron blade in both hands: how he carries it through every other clip (`two_*`), its six strikes, `pickup_two` |
| `pistol.mjs` | Cinder Maw, one shot from either hand: `pistol_r`, `pistol_l` |
| `thorn.mjs`, `thornshots.mjs` | `assets/weapons/thornblade.glb`, built after the approved picture (17 s); stills of it beside that picture, by a fire and in the dark |
| `whip.mjs` | the blade between its strikes, from the game's own page: how fast its point goes, how far round him, whether it sinks into the ground or jumps, how far he leaves the middle of the picture (parts by name, a minute each half) |
| `both.mjs` | checks the blade: `hold()`, the left fist on the hilt and the point over the ground in every gait and move, the strikes, the bury, picking up |
| `hands.mjs` | checks that every old move is joint for joint what it was in a given commit, `hold()`, the sockets, and the rhythm from hand to hand (25 s). `--from commit`, `--but clip,clip` for what was meant to change |
| `pairs.mjs` | films strikes, left right left right, and picking up in the Vista from the game's camera |
| `taken.mjs` | films him with the real Bottled Hand, Last Door and Broken Wheel in the Vista |
| `cloth.mjs` | checks the cloth: every move, lull and gust, 15 to 144 frames a second; depth in the body, stretch, cost |
| `tear.mjs` | reads back what the graphics card drew in a constant full gust and counts torn edges in hood, mantle, hem and tabard |
| `same.mjs` | compares the clips of two `hero.glb` key by key |
| `test.html` | him alone under one warm light, every clip and the live hero. `npx --yes http-server . -p 8131 -c-1` in the repository, then http://127.0.0.1:8131/tools/vista/hero/test.html |
| `feet.mjs` | checks that standing feet stand still, fails when they slide or the browser warns |
| `walksword.mjs` | the legs under every strike he may walk under (`--rate 30` or `144`: other pictures a second) (`js/sword-footwork.js`, `hero.walkSword`): every way against every aim, chains, turns, stops, a stair; fails when a foot slides, a leg jumps or the blade leaves its path. `node tools/vista/hero/walksword.mjs [part of a name] [--trace]` (2 s, no browser) |
| `walkswordsteps.mjs` | the steps heard under those strikes, also when a roll, a blow, a grip or his death breaks them off, against the steps he really takes, at 60 and 30 pictures a second (`--rate 144`, `--only sword` or `others`): fails on a silent step, a step heard twice or without a boot on the ground, or when sound, print and snow do not go together. `node tools/vista/hero/walkswordsteps.mjs [part of a name] [--trace] [--show]` (2 s, no browser) |
| `firststeps.mjs` | the first steps as he walks off after a standing cut, a roll, a wound, a throw or one of the moves of `?moves=1` and the walked swings of the Thorn-iron blade, at 30, 60 and 144 pictures a second: fails on a step heard twice, a silent one, one heard with the boot still up, or when sound, print and event do not go together. `node tools/vista/hero/firststeps.mjs [part of a name] [--trace] [--show]` (13 s, no browser) |
| `nopicture.mjs` | runs `js/hero.js` in plain Node, without browser or graphics card, for the three above; `HERO_JS=<file>` tries another hero.js |
| `walkswordlook.mjs` | strips, comparisons and a film of the same in the real fight: `node tools/vista/hero/walkswordlook.mjs <folder> [part ...] [--near] [--before] [--film]` (15 s each) |
| `moves/` | three moves out of movement for each of longsword, dagger, torch and Thorn-iron blade, and walking with the last (`?moves=1`): their poses, the maker of their clips, checks and films: [moves/README.md](moves/README.md) |
| `moves.mjs` | checks the moves: lengths, events once and in time at 22 to 144 frames a second, no jumps when chained |
| `rest.mjs` | him when he does not strike, from the game camera: standing, struck, thrown, dying, stopping, turning, picking up. Sheets, films, or numbers picture by picture (`--data`, absolute paths). `--query rest=0` is the game without `js/hero-rest.js` |
| `faces.mjs` | he faces the cursor (`game/vista/js/hero-faces.js`, numbers in `FACES`), with the browser's own mouse and keys: how late he is, whether he trembles, whether a boot slides, while the cursor jumps, circles at several speeds, lies on his boots or goes across him; walking, sprinting, rolling, striking. `--live 1` by the clock of the wall. `--query face=0`: without it. Sheets, films (`show`), numbers picture by picture |
| `strafe-make.mjs` | makes `assets/hero/strafe.json`: hips and legs for running and attack-walking 45, 90, 135 and 180 degrees off where his hips face, for one-handers, two-handers and the giant's arms. Numbers in `WAYS` and `CARRY`. The game side is `js/hero-strafe.js` (numbers in `STRAFE`; `?strafe=0`: the run clip turned and played backward). Seen with `faces.mjs`, scenes `ways strafe zig spin dash under`, with `daggers_ thorn_ harvester_ hook_ gun_ hammer_ giant_` before them |
| `faces.mjs wade_in,wade,wade_dash,wade_roll,wade_under` | he wades in the sea of the Lost Shore (`game/vista/js/hero-wade.js`, numbers in `WADES`; `js/cloth.js`: water; `gpu/hero-wet.js`: how wet he looks; `?wade=0`): into the water and out again, to the knees in it every way, sprinting, rolling, striking. With `thorn_`, `giant_`, `daggers_` .. before them |
| `faces.mjs way_w0,way_a90,.. --place "0&place=shrine" --live 1 --data out.json` | one key held (w a s d), the cursor at 0, 90, 180 or 270 degrees: every step that is heard is in `heard` of the data, [boot, only set down]. At a run one landing a boot and stride, left and right in turn, 250 to 330 ms apart; held back by a wall he goes along it or stands (`STRAFE.held` in `js/hero-strafe.js`). `side_90,side_-90` (also 80, 100): exactly sideways. `--fps 14`: as on a busy machine. Compare the ground he really covers (`p`), not the speed he is asked to go (`v`): that stays up against a wall |
| `faces.mjs raise,raise_ways,raise_zig,raise_under,raise_dash,raise_roll,raise_still,raise_wade` | the torch held up (`js/torch-raise.js`) while he runs every way, strikes with the other hand, sprints, rolls, stands, wades: the arm gives with his steps and turns (`RAISE.sway`, `RAISE.shoulder`) |
| `moves/rest-keys.mjs`, `moves/rest-make.mjs` | how he is struck (`reel_*`) and how he dies (`die_*`), moment by moment, written to `assets/hero/rest.json`; `hero.glb` is only read |
| `moves/rest-blade.mjs` | no blade or torch of his goes through him in those clips, and how high a dead man's fists lie |
| `moves/rest-keys2.mjs`, `moves/rest-make2.mjs` | the rest of it, into `assets/hero/rest-more.json` (540 KB). `rise_squat _side _worn` stand in for `rise` (same 1.70 s, same first and last picture; `hero-rest.js` exchanges the film, its name stays `rise`), `tumble_fly _land` for `knocked_flying` and `land_hard` when he is flung from behind, `burn_*` for `ail_burn` when his hands are full (`hero.burns`), `bone_sway_*` and `bone_giant_*` are blows and deaths under the giant's arms. `sway` lasts exactly .50 s, as `hit` does: `hero.blow` lets him strike with those arms only when it is over. |
| `hero-rest.js`: `REST.of`, `REST.poise` | how he stands with a one-handed weapon: `REST.of` (body) and `REST.poise` (fists) in `hero-rest.js`, laid by `hero.poised` after the arms, gone .07 s into a blow. `rest.mjs one_dagger,..` shows them, `--place lady` or `serpent` in the crypt or the field; `press_*` and `g_press` with `--data`, once with `--query rest=0`, prove that the rules are the same. |
| `shot.mjs`, `film.mjs` | pictures of the test page or the Vista, film of the Vista, headless |

The Vista with him, without touching its files: http://127.0.0.1:8131/game/vista/hero.html (key **T**: how he walks; on the test page key **G**; or `?gait=stalk`, `trudge`, `old`)

Packages: `npm i` in `tools/vista`, or point `HERO_MODULES` at a folder that has them.

## When something stronger has him

| Clip | Seconds | What | Events |
|---|---|---|---|
| `seized` | 0.42 | snatched off his feet; goes on as `held` | `gripped` 0, `lift_off` 0.12 |
| `held` | 1.24 | fights a grip round his trunk; repeats until something else is played | - |
| `thrown` | 0.64 | let go, once round over his heels; goes on as `land_hard` | `released` 0 |
| `knocked_flying` | 0.6 | struck by something massive, flat through the air; goes on as `land_hard` | `struck` 0, `lift_off` 0.04 |
| `land_hard` | 1.1 | shoulders, hips, slides on his back; goes on as `rise` | `body_down` 0, `body_down` 0.24, `slides` 0.3, `stops` 0.95 |
| `rise` | 1.7 | elbow, knee, stands; ends in his idle | `hand_down` 0.34, `foot_down` 0.62, `foot_down` 1.24 |
| `pulled` | 0.8 | dragged towards something, heels dug in; repeats | `skids` 0, `foot_down` 0.22, `foot_down` 0.62 |
| `crushed` | 1.6 | pressed together, let go, down on a knee, up; ends in his idle | `crushes` 0.04, `released` 0.36, `knee_down` 0.56, `foot_down` 1.16 |

```js
hero.play('seized'); hero.carry = hand.sockets.grip;      // held by itself afterwards; his sockets.grip hangs at that object. Update the holder before the hero
hero.carry = null;   hero.play('thrown');                 // land_hard, rise and standing follow by themselves
hero.drive = {x: vx, z: vz, yaw: Math.atan2(-vx, -vz)};   // the way over the ground is the game's: he flies backwards. 7 m/s for the hand, 12 for the wheel
hero.play('thrown', {speed: 1.2, then: ['land_hard', {speed: 1.1}]});   // then: null stops the chain
```

- No way over the ground is in the clips, but the height is: he rises, flies and falls by himself. Keep `p` on the ground. At the end of `land_hard` his hips lie .42 m behind his point; `rise` brings him back over it.
- While he slides, let the speed die within .95 s of `land_hard` (event `stops`). From `timing.free` on (`rise` 1.35, `crushed` 1.15) he can be given back to the player.
- `pulled`: he faces what draws him, `drive` goes the way he faces.
- He keeps the torch, held away from him. Its light goes with him.
- The clips have no recorded cape in the file: his cloth is simulated anyway. `test.html` shows the bare clip in the list with a stiff cape.

## Weapons in two hands

| Clip | Seconds | Hits | Other hand from | Same hand from | Lunge, m | Reach, m |
|---|---|---|---|---|---|---|
| `torch_1` | 0.66 | 0.175 | 0.25 | 0.4 | 0.65 | 1.25 |
| `torch_2` | 0.62 | 0.155 | 0.23 | 0.38 | 0.5 | 1.23 |
| `torch_3` | 0.92 | 0.275 | 0.4 | 0.58 | 0.85 | 1.28 |
| `dagger_r_1` | 0.44 | 0.115 | 0.165 | 0.25 | 0.45 | 1.07 |
| `dagger_r_2` | 0.42 | 0.11 | 0.16 | 0.24 | 0.35 | 1.06 |
| `dagger_r_3` | 0.5 | 0.13 | 0.19 | 0.31 | 0.8 | 1.12 |
| `attack` | 0.94 | 0.2095 | 0.27 | 0.44 | 1.34 | 1.81 |
| `attack_back` | 0.52 | 0.1824 | 0.26 | 0.42 | 1.34 | 1.58 |
| `pickup_r` | 0.48 | takes 0.2 | 0.34 | 0.34 | - | - |

`dagger_l_*`, `torch_r_*`, `pickup_l`, `attack_l`, `attack_back_l`, `thrust_l_*` are the mirrors, with the same seconds. `data.weapons` lists whose is which. Everything to call is written at the bottom of `js/hero.js`.

## The Thorn-iron blade, for both hands

| Clip | Seconds | Winds up to | Hits | Cuts to | Other button from | Same button from | Impact: strength, hold | Lunge, m | Reach, m |
|---|---|---|---|---|---|---|---|---|---|
| `thorn_1` | 1.46 | 0.335 | 0.47 | 0.54 | 0.65 | 0.765 | 0.75, 0.05 s | 1.15 | 2.32 |
| `thorn_2` | 1.35 | 0.295 | 0.425 | 0.495 | 0.6 | 0.72 | 0.75, 0.05 s | 1.05 | 2.32 |
| `thorn_3` | 1.845 | 0.38 | 0.52 | 0.595 | 0.87 | 0.97 | 1, 0.06 s | 1.35 | 2.39 |
| `thorn_rip` | 1.53 | 0.395 | 0.54 | 0.605 | 0.695 | 0.885 | 0.85, 0.045 s | 0.95 | 2.25 |
| `thorn_bury` | 1.735 | 0.325 | 0.54 | 0.57 | 1 | 1.04 | 1, 0.115 s, ground | 1.25 | 2.46 |
| `thorn_lunge` | 1.55 | 0.335 | 0.54 | 0.61 | 0.79 | 0.925 | 0.9, 0.065 s | 1.75 | 2.72 |

Left button `thorn_1..3`: wide sweeps, the third turns him once round. Right button `thorn_rip` (up out of the ground), `thorn_bury` (overhead; events `buries` 0.57, `frees` 0.99), `thorn_lunge` (heaved up, falls level at his hip by 0.455, then goes straight out a knee off the ground). `pickup_two`: 1.3 s, takes 0.34, free 0.98; its `at` is where the GRIP lies.

- `two_idle`, `two_walk`, `two_run` are whole clips, used by themselves while he holds the blade; the other `two_*` are arms only, over the clip of the same name. Hero.js keeps the point over the ground and the left fist on the hilt, lets the blade come round later than he does and draws its furrow.
- Joints may be blended, a long blade at the end of them may not: it whirls round him. So hero.js reads where the fist and the blade are out of the clips (`track`), takes the blade from one clip's place to the next's by the short way (`passes`), never faster than `HAUL` (12.5 m/s) outside a strike, and the arms follow it (`wields`). He also turns with it as such a weight allows: `shown` is the way he is seen to face, `yaw` stays the game's. `whip.mjs` proves it: stops, starts, reversals, rolls eight ways (`rolls`), rolls up and down ledges (`ledges`), leaving a strike, a click behind him, chains, steps.
- What is seen of the point has a limit of its own, over the ground and in height: `POINT` (14.5 m/s) while he carries it and rolls, `WIND` (19.5) in a wind-up. The blade then takes the place nearest to where it should be that the point can reach in time, so when his fists drop off a ledge the point hangs back; at a wall higher than itself it climbs. In a roll to his left he turns no farther ahead of the blade than `AHEAD`, or it would come through his legs.
- Size: the point is 1.70 m from the grip. The file is 1.335; `ITEMS.thornblade.grow` in held.js stretches it above the guard when it is loaded, the hilt keeps the size of his fists. `TIP` in twohand.mjs has to be the same number.
- `surge` [from,to]: his body hangs back while he winds up and is there with the blow, whatever way the game pushes him; never more than `OFF` (0.25 m) from the game's place, so he stays in the middle of the picture. `plant` {l,r}: when a foot stands fast. Both are hero.js's business, p stays the game's.
- `thornlook.mjs` films it on gpu-weapons.html by the real rules and lays before and after under each other (`shots/thorn-*-before-after.jpg`: old row, new row).
- Key `A` in a move sets the blade itself in the world: azimuth, height, roll. Its flat is what shows the branches; keep it towards the camera.
- Glow: `item.glow` is the rules' (1 as it is), `item.swell` the clip's (record `flare`), `ITEMS.thornblade.glow` the look.

## Cinder Maw, one shot

`pistol_r` and `pistol_l`, 0.55 s. Level from .10 to .135, `strike_hits` (side right or left) at .12, highest at .19 (38 degrees up), back at his side by .5. Roll from .15, other hand from .22, walk from .26, same hand from .40. No lunge, no reach: a gun meets nothing with a point. The other hand keeps what it holds and only sways with the kick.

- In the fist, the same in both hands: +Y of the socket up the grip, the bore towards +X, looking `RAKE` (25) degrees up from it, because the painted handle is raked. The item has to be turned by that about its own Z (`ITEMS.pistol` in held.js); without it he shoots 25 degrees into the ground. Change one, change both.
- The aim is held a little past the shot: at 60 pictures a second the event is heard at .133, and the flash must still leave a level muzzle. `moves.mjs` checks that in both hands, standing and running, at 30, 60 and 144.
- `shots/pistol-*.jpg` (with a stand-in for the gun): from the game's camera drawn close, running, a dagger in the left; from the front, the torch in the right.

## Both hands together, and the relics

| Clip | Seconds | What | Impact at | Strength, hold, on |
|---|---|---|---|---|
| `cross_parry` | 0.66 | dagger + longsword: both blades crossed hard before him; held while the guard lasts | 0.06 | 0.5, 0.03 s, air |
| `cross_caught` | 0.8 | the caught blow runs through him, he holds, throws it aside | 0.02 | 1, 0.05 s, body |
| `riposte_sword` | 0.92 | the answer of the sword | 0.165 | 1, 0.06 s, body |
| `riposte_dagger` | 0.8 | the answer of the dagger | 0.135 | 0.9, 0.06 s, body |
| `brand_torch` | 0.8 | the torch thrust into the face | 0.19 | 0.7, 0.05 s, body |
| `brand_sword` | 1.1 | the sword after it, the whole body turning | 0.215 | 1, 0.08 s, body |
| `gout` | 0.8 | the torch whipped past the dagger hand, the fire flies off it | 0.15 | 0.8, 0.05 s, air |
| `shears_1` | 0.5 | two daggers: shut across each other | 0.085 | 0.6, 0.03 s, body |
| `shears_2` | 0.76 | torn open | 0.095 | 0.8, 0.05 s, body |
| `mill_1` | 0.8 | two swords: both the same way round | 0.145 | 0.8, 0.04 s, body |
| `mill_2` | 1.02 | and back | 0.135 | 1, 0.07 s, body |
| `torches_1` | 0.8 | the same with torches; any pair without a clip of its own | 0.145 | 0.8, 0.04 s, body |
| `torches_2` | 1.02 | and back | 0.135 | 1, 0.07 s, body |
| `thorn_guard` | 2 | Thorn-iron blade: point driven in, shoulder behind it; may be held up to `frees` | 0.15 | 0.7, 0.05 s, ground |
| `thorn_shove` | 1.42 | the blade thrown forward | 0.27 | 0.9, 0.07 s, body |
| `thorn_answer` | 1.52 | the same after a caught blow, which shudders through it first | 0.37 | 0.9, 0.07 s, body |
| `invoke` | 0.72 | a relic held up in the left fist: back, head and left arm only, his feet go on | 0.2 | 0.8, 0.05 s, air |
| `ember_step` | 0.7 | a low lunge, not there during `gone`, out of it skidding | 0.19 | 0.6, 0.04 s, air |
| `thorn_step` | 0.8 | the same with the Thorn-iron blade | 0.19 | 0.6, 0.04 s, air |
| `stagger_ring` | 1.05 | up, and down on both feet, arms flung wide | 0.27 | 1, 0.09 s, ground |
| `thorn_ring` | 1.36 | the Thorn-iron blade slammed into the ground | 0.27 | 1, 0.09 s, ground |
| `stomp` | 1.85 | the Stomp: he plants himself, the knee high, a held breath from .33 to .50, the right heel comes down; he sinks a second time at .83, as the ground does, stays low to 1.14 | 0.60 | 1, 0.09 s, ground |
| `thorn_stomp` | 1.95 | the same, the iron over his shoulder and then far out behind him | 0.60 | 1, 0.09 s, ground |
| `kneel` | 2.0 | the Hanged Man's Hand: the left fist up at .25, then left knee and fist down together; he strains on it until 1.30, rises | 0.42 (side left) | 1, 0.07 s, ground |
| `thorn_kneel` | 2.1 | the same: the left hand lets go of the hilt and is back on it at 1.70 | 0.42 (side left) | 1, 0.07 s, ground |

The first seven exist as `_r` and `_l`: the hand that holds the sword (cross, brand_sword, riposte_sword), the torch (brand_torch, gout) or the dagger (riposte_dagger). They are in `joint.mjs`, the ones with the Thorn-iron blade in `twohand.mjs`.

- The Stomp: `STOMP.lift` (js/relic-stomp.js) and the event `stomp` in weapons.json stand at the `hits` of `stomp`/`thorn_stomp`. Move one, move all.
- The kneel, for whoever calls it: `"clip":"kneel","clip_two":"thorn_kneel"`, the event at `t .42`, `"free":1.30`, `"end":1.62`. From .42 to 1.30 the fist does not move: .19 to his left, .46 ahead of him (metres), its middle 7 cm above the ground, in all pairs (`hero.b.hand_l`). What the left hand holds lies flat along the ground; he has no fingers of his own to spread, so the withered hand belongs under the fist.
- The sprint: `sprint`, `two_sprint`, `carry_sprint` (gait.mjs: 7.5 m/s, 4.5 m a stride, both feet in the air for more than half of it). hero.js lets it in over the run between 4.6 and 7.5 m/s (`dash` 0..1), so it needs no call; `burst` is the push-off, and torch, blades and cape go behind him. The speed is `SPRINT.k` in js/fight.js: change it together with `v` of the two takes, or the steps no longer fit. T has to be a whole number of frames.
- Out of the sprint into standing hero.js plays `skid_r` / `skid_l` (which foot is in front) or `thorn_skid` by itself (`skids`): only when he brakes straight on. Going on, a roll, a stroke or a relic ends it at once. The metre he slides is `SPRINT.skid`.
- His arms in `sprint`, `carry_sprint` and the two skids do not come from hero.glb: `sprintarms.mjs` solves them for the whole stride at once and writes `game/vista/assets/hero/sprint-arms.json`, hero.js lays them over the clips. Run it again after any rebuild that changes the body of these clips. `heft` (0..1, hero.js) follows `dash` like something heavy: how far what he holds has come behind him.
- `sprinthold.mjs <folder> torch+longsword ...` measures how it sits in his fists in the real fight (gap, flick, shake, lag; `--uneven` for a jumping frame rate), `sprintfilm.mjs` takes the pictures.
- `legflips.mjs` asks, without a browser, whether his legs go on from picture to picture: every way of going and turning, flat, broken ground, stairs, sword and Thorn-iron (`HERO_JS=` asks another hero.js). `strides` in hero.js carries the way of his stride over softly when it turns about; a new gait has to go through it.
- `movelook.mjs <folder> stomp-sword-game sprint-thorn-side kneel-daggers-near ...` films these moves in the real fight, or lays a sheet of pictures with `--strip n`.
- `whole` in `hero.json`: both arms belong to the clip, hero.js gives none back to the walk or to the raised torch.
- `gone` [from,to]: hero.js hides him between these seconds. `strike_hits` is only on blows that land with a blade; `impact` is on every one.
- Bent forward or turned, directions in the frame of the chest dip with him: a weapon that has to stay level takes `dw:1` / `LD:1` (the world's frame).
- `jointlook.mjs shoot <dir> <take ...>` films them on gpu-weapons.html by the real rules, `strip` and `pair` lay the pictures side by side, before over after (`shots/joint-*.jpg`).

## All strikes

- A strike is a list of moments in `strikes.mjs`; the numbers are explained in `grabbed.mjs`. R, L, Rd, Ld are meant in the frame of the chest: the further he bends, the more they point down.
- Strikes carry no way over the ground. Lunge is what the game moves him between `from` and `to`.
- A new weapon needs: a model in the same frame, a line in `ITEMS` of `js/held.js`, strikes in `strikes.mjs` and its line in `WEAPONS` of `build.mjs`.

## In the jaws (hero-taken.js)

`hero.taken` is there on every hero and does nothing until it is asked. Its calls are written at the top of `game/vista/js/hero-taken.js`; `js/taken-view.js` (page `gpu-taken.html`) uses all of them.

```js
const T=hero.taken;
T.seize({p,q,v});                 // the jaws meet. p between her lips, .35 m behind the tip of the snout; q: +Z out of the mouth, +Y to the upper jaw, +X to her left
T.hold({p,q,v});                  // every frame, before hero.step
T.struggle(near);                 // at every press of the key, near 0..1: how close he is to being free. T.near=x when it leaks away in between
T.escape();                       // he has done it: out by himself, on his feet. Open her jaws at 'released' {how:'torn'}
T.struggle('r');                  // one whole blow without a press; seconds until it lands, 0 if it waits. hero.onEvent hears jaw_struck
T.breath('fire',1,mouth);         // until breath('',0)
T.release(v);                     // slower than 3.2 m/s over the ground he drops, else he is flung
T.afflict('fire',1);              // over walk and run, until it is called with less: he beats it out in his roll ('fire_beaten')
T.afflict('cold',1,4.5);          // the same, and wears off by itself in 4.5 s
T.state; T.free; T.pace; T.clear();
```

- His waist is hers: the point on his hips is set on `p` every frame, nothing is eased there after the first tenth of a second. Everything else is the pose from `jaws.mjs` pulled about by pendulums (`swing`): weight, what the head does (from how `p` moves), her breath, against his muscles. So the same clip never looks the same twice, and a shake of her head whips him.
- A press starts no clip: it throws his limbs (`press`), so any number of them add up. Beyond that a fist goes to her lip and is torn back off it by the next one, and every .75 to 1.5 seconds a whole blow comes, the oftener the nearer he is. How often he must press, how it leaks and how long she waits belong to the rules; `NEED`, `LEAK` and `WAIT` in `taken-view.js` only stand in for them.
- How he comes out: `drop` falls on hands and knees, `flung` tumbles and lies there, `torn` lands on both feet facing her and is free after .6 seconds.
- `steady` is the last word on arms and legs: how fast they may turn and how quickly that may change. `round` keeps the way he is turned into her mouth from changing sides.
- What he does while he hangs is drawn by lot (`ACTS`), never the same twice running, at another speed each time.
- The blow lands where `JAW` says (top of the snout, side, chin), in her frame; the hand is led there. If her head is another size: `T.jaw={...}`, the same names. `rolls` are the lips his limbs and his coat are kept out of.
- He lies across her mouth with his belly on the lower lip. Bitten from the front he is turned round in the first fifth of a second; that is hidden best when her head comes rolled over by 60 to 90 degrees.
- The fight camera of the field looks from low (21 degrees): he is only seen when her mouth is turned towards it. From behind or above her own snout covers him.
- While he is held or in the air `hero.p` is ours and goes up with him, so the camera follows. On the ground he slides by `hero.drive`, which is let go when he is up.

## The Giant's Bone (bone.mjs)
Longsword right and torch left. Still to come: the dagger as a giant weapon (it would move like the torch now), the Thorn-iron blade in both hands.

- `hero.giant=true` with `play('bone_grow')`; `hero.giant=false` with `play('bone_crumble')`. In between he stands (`bone_idle`), walks (`bone_walk`, 1.9 m/s) and runs (`bone_run`, 4.2 m/s) under the weight, without a sprint, and turns no faster than 4.4 radians a second (8 in a blow, 13 in a roll).
- `hero.blow('r'|'l'|'both')` begins the next blow and gives its name, or null while he cannot yet: ask again. From `chain` to `late` it grows out of the one before, from `home` on it begins afresh.
- `bone_grow` 1.20 s, in hand at .90 (`grown`); `bone_crumble` 1.00 s. How grown the models are goes evenly over `clips[name].grow` ([.10,.64] and [.68,.14]).
- The fight draws him 1.1 times as big from the ground up, his bones stay in metres. Rurik's `wear.js` does the same to arms and weapons (`larger`). Whatever does not go through that can use `hero.swell(group)` each step; never both.

What a blow leaves (last column) decides how the next begins; the letter is the end of the clip's name, none = he stands. S: the sweep has thrown him round. G: the sword lies in the ground beside him. T: the torch does. U: the torch's swing has thrown him round the other way. W: both lie in the ground.

| Clip | Seconds | Can still be left until | Hit | Roll from | Next blow from | Afresh from | Leaves |
|---|---|---|---|---|---|---|---|
| `bone_sweep_r` | 2.15 | 0.5 | 0.645 | 1 | 0.88 to 1.16 | 1.86 | S |
| `bone_slam_r_S` | 1.95 | 0.54 | 0.685 | 1.04 | 1.04 to 1.24 | 1.66 | G |
| `bone_sweep_r_G` | 2.32 | 0.67 | 0.815 | 1.17 | 1.05 to 1.33 | 2.03 | S |
| `bone_smash_l` | 1.75 | 0.46 | 0.6 | 0.96 | 0.96 to 1.14 | 1.5 | T |
| `bone_sweep_r_T` | 2.25 | 0.6 | 0.745 | 1.1 | 0.98 to 1.26 | 1.96 | S |
| `bone_swing_l_T` | 2 | 0.5 | 0.66 | 0.92 | 0.92 to 1.14 | 1.74 | U |
| `bone_sweep_r_U` | 2.21 | 0.56 | 0.705 | 1.06 | 0.94 to 1.22 | 1.92 | S |
| `bone_both` | 2.25 | 0.66 | 0.8 | 1.2 | 1.2 to 1.4 | 1.95 | W |
| `bone_sweep_r_W` | 2.32 | 0.67 | 0.815 | 1.17 | 1.05 to 1.33 | 2.03 | S |
| `bone_smash_l_S` | 2.07 | 0.78 | 0.92 | 1.28 | 1.28 to 1.46 | 1.82 | T |
| `bone_smash_l_G` | 1.91 | 0.62 | 0.76 | 1.12 | 1.12 to 1.3 | 1.66 | T |
| `bone_smash_l_U` | 1.93 | 0.64 | 0.78 | 1.14 | 1.14 to 1.32 | 1.68 | T |
| `bone_smash_l_W` | 1.93 | 0.64 | 0.78 | 1.14 | 1.14 to 1.32 | 1.68 | T |
| `bone_both_S` | 2.27 | 0.68 | 0.82 | 1.22 | 1.22 to 1.42 | 1.97 | W |
| `bone_both_G` | 2.39 | 0.8 | 0.94 | 1.34 | 1.34 to 1.54 | 2.09 | W |
| `bone_both_T` | 2.37 | 0.78 | 0.92 | 1.32 | 1.32 to 1.52 | 2.07 | W |
| `bone_both_U` | 2.39 | 0.8 | 0.94 | 1.34 | 1.34 to 1.54 | 2.09 | W |
| `bone_both_W` | 2.39 | 0.8 | 0.94 | 1.34 | 1.34 to 1.54 | 2.09 | W |

- Right button: sweep, slam, sweep, ... without an end. Left: smash, swing, smash, ... Both: everything over his head and down.
- After a blow into the ground nothing stands still: he goes on after it, the iron springs and throws him back, he falls into it again (all of it before `chain`, where he must be in the pose the next blow begins with), then he drags it round through the earth, straightens too far and settles. A key right after the hit bends the elbow's plan for the hit itself: look at `edge first` in giant.mjs when one is changed.
- What is asked for in a great blow (`js/relic-bone.js`: `hands`): a click grows old by the blow's own time (`st`), so a hit that stops the fight takes nothing from it, neither in a great blow nor in a weapon's own move; in the last moment before `late` it does not wait for the other button; a roll asked for after the hit is kept until `dodge`. `giant-ask.mjs [--foe 0]` asks at 29 moments and says when it comes; `giant-hold.mjs` measures when he is free in the running fight; `giant-film.mjs` films it.
- `blow-still.mjs [--bone 1] [--ask 1]`: every weapon's last blow and heavy move, the rule's times beside what the body does, and whether clicks and rolls are kept through a hit stop (the ordinary weapons' queue in `weapons.js` runs on the fight's own time and never had that fault). `giant-dps.mjs`: ten seconds of the Bone for every weapon set, held, clicked, one early click to a blow. `boss-keys.mjs <scorpion|door|tyrant> [--arms swords] [--film f.mp4]`: a whole fight with real keys, every click accounted for.
- `bone_roll`, `bone_hit`, `bone_seized` ... are arms only, laid over his own clips by `pose`. Out of a blow it is `bone_roll_<what it leaves>`: the arms turn from where that has left them.
- The arms are posed for the giant's lengths and fist (`hold.giant`), written on the turns of his own bones: hang the models on them as Rurik's `wear.js` does and they are where they were set. If a length or the `grip` changes, change it in hold.mjs, giant.mjs and build again.
- Elbow and forearm are planned over the whole move (`planned`), never from picture to picture. Walk, run and idle must keep nearly the same turn (the build prints `giant arm`), else the arm folds when they are mixed.
- A key with `_:1` moves only what it names; everything else goes on its way past it.
- `giant.mjs [regex] [--path]` measures the clips: blade, guard and arms against his body and each other, the point, the edge, the feet. `HERO_DRAFT=<file> HERO_DRAFT_OF=<regex>` for build.mjs and giant.mjs does a few clips in seconds and leaves hero.glb alone.
- `giantgame.mjs --bone <project with the models> "grow,r,r,at:1.04,roll:0:-1,done" ...` measures the seams between moves in the running fight. `movelook.mjs <folder> bone-sword-near --bone <...> --do <the same words>` films them (near, game, side, front; `--foe pack`: the court, open ground).
- **A blow broken off** (struck, or a roll out of the wind-up): `lets()` and `lower()` in hero.js. Every joint of both arms turns about the upright, always round the front of him, and only what is left is mixed; the farther the blade has to come, the longer it takes (.2 to .4 s). Mixed joint by joint the blade took the short way, 4 m under the ground. While it comes home he turns more slowly, and the lean the fight gives him under a blow (fight.js, `pose`) is not taken on (`upright()`).
- `giantgame.mjs --bone <...> --suite wound | hurt | roll [--part 1/2] [--hz 30,60,120] [--raise 0,1]` breaks every blow off at 56 moments and measures the points themselves, once a picture: how far they go, how low they get. `wound` is the fight's own blow (knock, stop, turn), `hurt` only the clip, `--raise 1` with the ground correction of wear.js. It ends with 1 if a point goes more than .25 m under the ground or faster than 150 m/s (230 in a roll). `--trace 1` prints where the points are. `--steps 1` prints how far the point goes from picture to picture. Run `--part 1/4` to `4/4` one after the other, never in the background of a shell that may end first: a killed run leaves the browser lock behind. After `--limit` seconds (40) it closes by itself and names what it has not measured. Stills of a sweep broken off at .88 s: `shots/bone-interrupted-*.jpg`.

## How a blow feels

- `js/hero-feel.js`: what his body does under a blow beyond its clip (drawn back, thrown in, the shock when it meets somebody, carried on, coming to rest). All springs, in the player's time, so he goes on giving while a hit stops the fight. Until the cut is over the striking fist is held where the clip has it: whom the blade meets does not change. The numbers to try are in `FEEL`. `?feel=0` leaves it away.
- It is on for the plain blows of the longsword, the dagger and the torch, plain shots, the Thorn-iron, the moves of both buttons (not the parry), every chain of two of a kind, every special (`mine` in `js/hero-combo.js`), Mjolnir's three blows, the Widow's Hook and every blow with the Giant's Bone and for the Chaos Harvester, Mjolnir's throw, call and charge (`whole` there says which kind). Severance is a gun like the Maw. The casts of the relics have it too while he stands (`FEEL.casts`, `casts` in `js/hero-combo.js`; walking he only moves an arm, and the Hanged Man's Hand has none). Another weapon: add it there, to `plain` (the stride's legs under a blow struck standing) and to `FEEL.of` (how much of it, how much quicker). Only the longsword has the longer way into a blow (`COMBO.ready`).
- `fight.js` takes more than 16 m/s for a jump to another place, and his boots are dragged. So a long lunge with a short blow has a flatter pace (`far` in `js/hero-combo.js`).
- `feel.mjs <folder> [--only plain,chain,..] [--sheet 1] [--film 1] [--tier Medium]`: rows of blows with real clicks, and for each blow the speed of the point, how far he turns, how far standing boots slip, jolts, dead time. `--read 1` prints them again, `--join <before> <after>` lays two runs side by side as a film, `--over <folder>` plays old files.
- `giant-dps.mjs --bone 0 --each 1`: every blow with its time and harm. `SEED=.5` fixes the gun's spread and leaves out the bonuses a gun is rolled as the page begins: two runs are the same. The clock of his hands is set to `CLOCK` (100) as each run begins: it is a sum of pictures, and whether a gun is loaded on this picture or the next hangs on its last digits.
- A type can have phases of its own in `FEEL.of`: the gun sets him behind it and then throws all of him back (`shot`); the Thorn-iron has `raise`, `slam`, `stuck` and `heave`.
- The uniques have moments the rule does not know (the hook flies by itself): `beats` in `js/hero-combo.js` says when he draws back, meets and lets go. Mjolnir is always in the right fist, whichever button calls it. What the hook tells (`taut`, `lands`) gives him speeds of its own.
- The Giant's Bone: its rule measures the weapon as it is drawn. So his shoulders keep the height the clip gives them (`bears`), the Thorn-iron hangs from the clip's hips (`wields`), and how far the layer has carried them along the ground is taken off for `meets` (`rule`). Any change there: `SEED=.5 QUERY=feel=0` and `feel=1` of `giant-dps.mjs --each 1` have to print the same, at 2.4 m and at `--far 4.6`.
- The Chaos Harvester: the haft hangs from his hips, and Death copies his bones. How far the layer has carried his hips is taken off for both his own blade (`swept`) and Death (`keep`, in `copies`). Any change there: `feel.mjs <folder> --only reap,reapr,reaphold,reapwalk --hits 1`, with `--query feel=0` and without, has to print the same hits in the same pictures. `elbows` and `slides` keep his elbows and the haft from leaping from one side of him to the other.
- The gout of fire (torch and dagger, both buttons): `gouts` takes the way behind his back out of the clip of `hero.glb` as the game loads.
- Shot out of a leap: he does not reach for the gun to load it until he has landed (`loads`), and the arm takes the landing (`falls`). Check: `weapons/maw-after.mjs --go combo`.
- Clips that lean far over already (Mjolnir, the giant's slams) need next to no `lean`, or his back lies flat like a table.
- Boots: `haul` lifts those under the Thorn-iron and caps their speed, and `home` walks them back when its blow ends; `steps` has him step home after a move of both buttons, where the clip drags both boots; `lift.sets` does it for the eighth blow of two daggers. `comes`: how fast the arm that loads the gun may turn.
- `feel-cost.mjs`: what the hero's step costs without a browser, and `--pose <file>` writes or compares his pose, to make the layer cheaper without changing it. Turn bones in `lay` through `bend` and `turns`, which work the line of bones out once; `hero.rot` does the whole skeleton anew each time.
