# The two-headed serpent of the burning field

Forty-seven metres, a head at each end, no tail: ice at end 0, fire at end 1. After `design/approved/boss-serpent-two-heads.png`.

**Look at her:** serve `game/`, open `/vista/serpent.html` (WebGPU). You stand in the wheat before the ring and she sleeps in it. Walk over the line of fire (W, shift to run): she wakes and hunts you. Keys `1`..`=`, `[`, `]`, `U B I O J K L ;` and the buttons play every move, `E` her face, `X` quarter speed, `V` views, `C` free camera, `1` puts her back to sleep, `B` lets her only hem you in, `;` lets her hunt. The hero cannot be hurt there and cannot hit: the rules of the fight are not hers.

| File | Is |
|---|---|
| `game/vista/js/serpent.js` | her: moves, temper, the waking, the death, what others ask her for. The interface stands at the top |
| `js/serpent-hunt.js` | her own head for a fight: hem, strike, follow, give up. `new Hunt(s)`, then `h.step(dt, {x, z})` before `s.update`. A fight may use other rules |
| `js/serpent-spine.js` | how she lies and bends. Plain numbers |
| `js/serpent-face.js` | her face: which numbers move it, and six states made of them. Plain numbers |
| `js/serpent-face-show.js` | the panel on `serpent.html` that shows them |
| `js/serpent-body.js` | what is built in code: icicles, molten drool, the living eyes, their lids and the folds of skin round them |
| `gpu/foes/serpent-gl.js`, `gpu/wgsl/serpent.wgsl` | her surfaces, and the pass on the card that bends all of it |
| `gpu/wgsl/serpent-face.wgsl`, `serpent-tongue.wgsl` | the pass before it, which shapes flesh and bone of the ice head, and the one after it, which lays out its tongue |
| `gpu/foes/serpent-bed.js`, `gpu/wgsl/serpent-bed.wgsl` | the soil she pushes up and the straw she crushes where she lies |
| `gpu/foes/serpent-field.js` | the wheat she presses flat, singes and marks as frozen |
| `js/serpent-stage.js`, `serpent.html` | only for looking at her |
| `assets/serpent/serpent.glb` | the ice head, her hide in two sheets, the crest, the sheet of rime, the ice on the teeth, where the lips draw back to, the burnt sheets of the fire head and of its neck, 36.7 MB |

## How big she is

Her body is 2.0 m thick (`GIRTH` 1.0 is the radius; `girth(s)`: .87 at the necks, 1.08 in the middle) and lies pressed flat, 1.6 to 1.7 m high: taller than the back of a horse. Either head is sculpted from the snout 6 m back, where the scales of the body begin; the skulls alone are some 3 m long. Whoever kept a number for how thick she is: read `s.body[i*4+3]` or `girth(s)` instead.

## How she is made

After `design/approved/boss-serpent-real-whole-body.png`. The ice head and the hide are approved. **New: the fire head**, bare: its cracks, drool and blend come after the owner has seen it.

- **Sculpted, not laid in tiles.** Head, neck and two lengths of body were sculpted with Tripo from painted views (`ref/`). The body pieces are peeled off like bark (`peel.py`) into flat sheets with colour, lean, shade and height, and joined where the scales allow it (`compose.py`). Twelve metres from under the skull are nowhere repeated; then a length of 6.4 m goes on into itself.
- **One skin** (`shape.py`): 564 rings of 97 corners, closer round back and flanks than below. The corners stand as far off as the sculpture says. The neck is slim behind the skull and broad where it carries (`build(phi, s)`), with ridges of muscle. In a tight bend it lies in folds, drawn out the skin shows between the scales.
- **The skin of the head** (`face.py`): every texel of her sheets is worked out where it lies on the skull. The lumps inside the sculpted scales are taken out, some 500 small dry scales are laid over snout, brow and cheek (small in front, large behind), then horn grain, scratches, worn rims, a dark gum along the lips and painted flesh in the mouth. `arm.b` says where wet flesh is, `arm.g` how wet.
- **The crest**: 239 rough scales along a wandering ridge from the nape to 11 m down her neck, in torn groups, mostly short, a third of them broken off. Under frost like the rest of her. When she is angry they lift a little, no more.
- **What the years and the cold have laid on her** (`Skin.weather`, on head and hide alike): first mud and dust, then rime, last thin ice that thawed and set again. The rime grows from a painted sheet (`ref/rime.png`, `rime.py`), laid over her from above. It is one crust along the top of head, neck and back, thin and frayed where it ends, none on the flanks, less towards the middle of her, and a breath of it in the seams. It scatters light like snow and has no light of its own. `Skin.u.frost` 0 shows her bare.
- **Colours**: dark slate on back and flanks, old bone below. The steep rims of the scales are dark, never bright. She makes no light of her own but for the cracks of the fire end. The lamp in the ice mouth is out (`lamp('ice', ..., 0, 1)` in `js/serpent.js`); one faint lamp is left, the breath in `light()` of `gpu/foes/serpent-fx.js` (`.16` and `.035` for ice), which shimmers bluish on gums and nostrils. There is no hidden fill light any more (`Skin.pale` and `Skin.mirror` are gone).
- **The eyes of the ice head** (`Skin.eyeball`): the iris lies a third of the way down in the ball and shifts as one walks past, with a soft slit, a dark ring round it and the shadow of the brow over it. The one small light in each eye is a real flame: `Skin.sees` looks for the fire or torch whose light the ball would throw to the camera, and there is none if there is none.
- **The fire head is the ice head, burnt** (`char.py`, `Skin.burnt`; the target is `ref/fire-head.png`). The same skull, scales, folds, sockets, jaw and tongue, the same corners in the file, so it takes all nineteen numbers of the face. Its own are three sheets: a crazed crust of charcoal on every scale (`ref/char.png`), worn grey where the edges burnt through, flakes come off, ash in the folds, flesh raw and dark, fangs like old bone, brown at the root. Matte black all over, some 2 % of the light comes back. Eight tears are set by hand (`W` in `char.py`: from, to, how wide, how hot), where such a face has to give way: they run along the gaps between the scales, and only the bottom of them glows, here and there. Drawn out they gape and glow more. No crest, no plates, no crown of flames, nothing molten: `Skin.bald` tells `serpent-fx.js` and `serpent-gas.js` so. The lamp in its mouth is out like that of the ice head; deep in the throat it smoulders by itself, and swells before she breathes (`u.throat.y`).
- **Its neck** is the neck of the ice head turned round and burnt (`hide_fire`). It begins 13.7 m before the snout (`I.hide.turn`, rest place 33.3) and grows out of the coal of her middle over some two metres, ragged, no border.
- **Its eye** is the same eye, with an iris like an ember that is going out. It gives almost no light.
- **Folds** lie across her only where a bend presses her together, on its inside. How tight she may bend stands under "For whoever moves her".
- **No flashing rims**: in `Skin.wear` a normal never turns further from the eye than some 70 degrees, in the mouth less. Otherwise every fire behind her shone along the edge of each scale.
- **The mouth**: the long fangs and the gums round their roots fold back along the palate as it shuts (`serpent-face.wgsl`). Shut, the flesh between the lips is dark (`u.gape`).
- **The ice on her teeth** (`teeth.py`, mesh `teeth`, material `Skin.rimed`): a sheath round either fang, a crust of rime from the gum down that frays out, clear ice below it and past the tip, needles of hoar frost, five caps on the small lower teeth, and 62 icicles from fangs and lip (`icicles(.., alone)`, places in `heads.ice.hang`). `_HOLD` on its corners says how far each folds and with which fang, so the ice goes along with them; the icicles draw in, and in the last of the closing the sheath is pressed flat behind the lip. `_GUM` on the head says how much frost lies where flesh meets tooth and lip; it goes as the mouth shuts. No light of its own.
- **A face that acts** (`js/serpent-face.js`, names and ranges in `game/vista/gpu/README.md`, "Her face"). Nineteen numbers a head, and at rest is the approved head. `serpent-face.wgsl` moves flesh and bone in the skull's own frame, before she is bent: a smooth field of displacement, so nothing tears and nothing is swapped. Skin stretches and folds, what is hard (teeth, eyes, icicles, the ice on the fangs) goes along with its root and keeps its shape. `Skin.sits` says once for every corner which it is. How far skin is drawn out travels along as the length of its normal: beyond a tenth the darker skin between the scales shows. The lips are the one thing sculpted by hand (`lips.py`: `_LIP`, `_LIPN` in the glb). The tongue is a ribbon of its own that bends, forks and leaves through the notch of the shut lip. As long as nobody sends a face, `Skin.guess` makes one from `jaw`, `lid`, `slit`, `throat`, `rattle`, so she has it in the fight already.
- **What carries to where the hero stands** (a head is some 330 pixels long there at 1440p): how wide the mouth is, white bared teeth, how broad and flat the head is, a full throat, the tongue when it is long and moves, the spark in the eye (it is drawn larger the further away). Lids, brow, nostrils and pupil only speak up close. So every state has something large of its own; the small ones only support it.
- **Where she lies** (`serpent-bed.js`): soil stands up along both flanks and 620 crushed straws stay where they are while she slides over them. Both sink away where she lifts herself.
- **Weight:** what lies on the ground is flat below and broad at the sides (`A.a.w`).
- **The climate** (`Skin.climate`): one number wanders along her with noise in it, and everything reads it: frost, wet slate, coal, cracks. No border anywhere.

### Beside the painting

Mean brightness, 0 to 255, of the same places in the painting, in the game before and now, rearing before the game's camera (2560x1440, the field's light untouched):

| | Painting | Before | Now |
|---|---|---|---|
| Frosted crown | 59 | 113 | 52 |
| Frosted nape | 60 | 137 | 46 |
| Dark side of the neck | 20 | 93 | 19 |
| Throat | 58 | 101 | 41 |
| Face | 57 | 138 | 41 |
| Body on the ground | 41 | 114 | 61 |
| Wheat | 35 | 58 | 60 |
| Cape of the hero | 16 | 46 | 47 |

She was two to three times too bright. Now crown, nape and flank are near the painting, throat and face somewhat darker, and her frosted back on the ground brighter, in a field that is brighter than painted. On the side of the moon the frost is white (`ice_close.jpg`), on the side of the fires it takes their colour (`beside_target.jpg`).

`shots/beside_target.jpg` (painting above, game below), `hide_rearing_before_after.jpg`, `hide_close_before_after.jpg`, `ice_game.jpg`, `ice_close.jpg`, `ice_face.jpg`, `ice_eye.jpg`, `ice_mouth.jpg`, `ice_lying.jpg`, `ice_ground.jpg`, `ice_turn.jpg` (the head turns after him, a picture every .22 s). `new_head_game.jpg` and `new_head_close.jpg` are her unfinished state before the frost. All other pictures in `shots/` still show her old look.

### For whoever moves her

- **Frame**: that of the skull, as described for the motion. Snout at 3.05 m, seat at 3.08 m from the end, neck of the head piece to z .30, there it goes under the hide. The hinge of the jaw is y -.25, z .30.
- **On every corner of the ice head**: `_JAW` x how far it goes with the lower jaw, y how far out on the tongue; `_SOFT` throat, jaw muscle, upper jaw, rim of the eye; `_FANG` how far out on a long fang. All three shapes of the head (near, far, shadow) share one list of corners.
- **Shut** is a turn of .45 (`shut` in `Skin.pose`). The mouth is sculpted wide open.
- **Her face**: send `face: [ice, fire]` to `Skin.pose`. Whatever bulges or stretches the skull itself is there already (`muscle`, `throat`, `skew`, `gape`, `spread`, `swallow`); doing it in `serpent.wgsl` as well does it twice. Both heads take all of them.
- **The first 2.6 m of hide behind the ice skull** hang on the skull (`KIND.ice`) and are let go bit by bit. Whatever `serpent.wgsl` does to the hide alone (`kind==0u`), such as a bulge of muscle, has to come in for `KIND.ice` behind z 0 as well, or there is a step at 2.6 m.
- **How tight she may bend**, measured on the line through her middle: no tighter than 2.0 m within 8 m of a skull, 2.5 m further back. Her neck is .87 m thick to each side there, so below 2.0 m the inside of the bend is pressed to less than 55 of 100 and folds into itself like a hose. Today: threat and breath 1.4, hurt 1.3, bite 1.1 (4 m behind the snout), sweep 1.0, circling 1.2. She does not tear there, she only looks like a hose for that moment.
- The folds of skin round the ice eyes are `KIND.ice`, not lids; the lids turn in front of them.

## Wanted by the fight

`js/fight-serpent.js` makes do with what there is. Better would be, from her motion:

- **A limp head that is dragged.** One head is beaten long before the other. Wanted: `s.play('limp', {head})`, which stays until `reset()`: it drops, eyes shut, jaw slack, tongue out, slides behind on the ground wherever the other pulls, never climbs over her own coils, does no breath, no look, no hiss. Until then the fight plays `stun` for 2.2 s, then sets `h.act = 'asleep'` (her sleeping pose) and caps `s.floor` for that neck at .5 m, so where it crosses her own coils it can cut into them.
- **The living end leads and heaves.** With one head dead: `s.drive.lead` stays with the living one (the fight sets it every step) and one should see the weight.
- **A death with one head long dead.** `die` is made for two living heads that turn on each other. The fight keeps the dead one lying (act `asleep`), so the other bites a head that is long dead. Wanted: `s.play('die', {only: 'ice' | 'fire'})`, in which only the living one dies.
- **A low neck before the eye.** Heads that wait close to the camera must not stand between it and the hero. Wanted: `s.update(dt, {hero, eye})` and necks that bow and swing aside by themselves. Until then the fight wraps `s.want`.
- **A scream of both heads** as a move of its own (rear, jaws wide, 2.3 s). Until then: `threat` held at its height.

What the fight reaches into, so please keep it or tell us: `s.want`, `s.hides`, `s.floor(x, z, e)`, `s.necks[e].base`, `.x/.z`, `h.act`, `h.t`, `h.a`, the acts `idle threat bite slam breath stun asleep`, `s.bristle`, `s.drive.lead`, `s.uncoil`, `s.body`, `s.spine.S[i*12+11]` (the floor under a row), `s.press`.

## For the fight

`createSerpent({assets})`, `s.enter(world)`, then every frame `s.update(dt, {hero})`. Put `s.lamps` into `place.lights` before the World is made. She renders nobody hurt, she only says what hits:

- `s.hits`: what is dangerous **in this moment**, new every step: `{id, kind, head, x, z, x2, z2, r, y, dir}`, a capsule on the ground. Hurt once per `id`. `breath` also has `reach` and `half` (a cone, radians to each side).
- `s.blocks(x, z, p)`: would he stand in her there (p: where he stands now, so that he can always step out)? `s.shove(p, dt)`: pushes him out of her way as fast as she comes. Both are all a hero needs; a ground that asks them needs no other wall.
- `s.near(x, z)`: her hide as a target: `d` metres to it (negative: inside), `part` `'body' | 'ice' | 'fire'`, `s`, normal `nx, nz`. What hangs higher than 1.7 m does not count.
- `s.heads.ice.open`: the head lies on the ground and can be hit. `s.play('hurt', {head})`, `s.play('stun', {head})`, `s.play('die')` answer to blows.
- `s.play(name, {head, to})` returns seconds, or 0 when she cannot now. `s.move({mode: 'still' | 'go' | 'chase' | 'circle' | 'hem' | 'home', to, r, pace, lead})`: over the ground.
- `s.hides(eye)`: 0..1, how much she stands before the hero. Put it into `frame.uSee.value.y` and her hide opens round him, but only where she stands nearer to the camera than he does (`Skin.opens`). The common opening for foes (`see: 'foe'`) is not used on her any more: it cut a round dark hole into her when she lay behind him.

| Move | Wind-up | Hurts | Afterwards | All of it | Hurts where |
|---|---|---|---|---|---|
| `threat` | rears .42, hisses | nothing | | 1.55 s | |
| `bite` | .66 | .66 to .90, lands .86 | head lies open .90 to 2.71 | 3.51 s | snout to skull, r 1.15. Reaches 8.3 m, with a dash of the whole body 14 m |
| `breath` | .95 | .95 to 4.25 | | 5.0 s | cone 11 m, 14 degrees to each side, sweeps 100 degrees |
| `slam` | .92 + .16 hanging | 1.08 to 1.39, lands 1.33 | lies open 1.36 to 2.58 | 3.38 s | the whole neck, r 1.0 |
| `twin` | as `bite`, the second .16 later | | both lie open | 3.67 s | as `bite` |
| `shove` (no move: a running head) | she comes | while she goes faster than 3.8 m/s | | | the leading neck, r .95. A push more than a wound |
| `sweep` | .85 | .85 to 1.66 | | 2.35 s | 16 m of neck and body, r 1.05. Low: he can roll over it |
| `loop` | .55 | `rush` while she runs; `crush` once at `loop_shuts`, about 3.1 | springs open .65 after shutting | 4.9 s | the racing head r 1.0; everything within 2.2 m of where he stood at the start |
| `swap` | none | nothing | the heads have changed sides | 2.6 s | |
| `hurt` / `stun` | | | stunned: lies open .60 to 2.70 | .62 / 3.6 s | |

`loop` aims at where he stood when it began: whoever runs or rolls out in three seconds is free.

## Nothing keeps him in but her

The owner's rule: she may stand in his way, and getting away may be hard, but there is no wall that is not her, and there is always a way past.

- **`hem`**: she goes round the ring of fire between him and the wheat (`HEM.r`, 10.8 m from the middle, up to 15 when he stands near the edge). She is 47 m long and the way round is 68 m, so a hole of some 20 m travels round between her two heads.
- **How he gets out:** while he stands or fights, the hole comes past him of itself; he runs just behind the last head. If he runs for it too early the first head races to shut it (`PACE.surge`). If he runs for the other side of it, she has to brake and go the other way (`turns_round`): that is the moment.
- **It takes her breath.** Running, racing him along the ring and every turning round cost some of it (`HEM.run`, `race`, `round`). When it is gone (`tires`, `s.spent`) both heads hang and pant and she crawls for some four seconds, and `Hunt` strikes nothing: his moment, to go or to hit. Without this she kept the hole shut for ever, as good as any wall.
- **Closed round him**, or with him wedged between two coils, she stays at most `PACE.mercy` seconds (2) and starts nothing new; then she springs open by herself (`uncoils`, 1.15 s). `s.ringed(p)` and `s.pinched(p)` say whether he is.
- **Out in the wheat** she runs him down and circles him. From 26 m from her ring she gets slower, at 46 m (`FAR`) she turns back, coils up and sleeps. Come within 18 m of her on her way and she turns on you again.
- **Dead** her ring falls open: he never stands inside a corpse.

Measured by `moves.mjs` in 210 fights (4.6 m/s, no roll, he starts to run after some seconds of fighting). One who looks for the hole is out after 1 to 11 s, mostly 3 to 5. One who runs one way whatever stands there (and picks another after ten seconds before a wall), after 1 to 32 s, mostly 4 to 6. If she never strikes and only guards, 2 to 42 s, mostly 4 to 10. Longest without any way out at all: 4.8 s.

**Nobody stays inside her:** whoever two coils close on is thrown clear to the nearest free place by `s.shove`, within .13 s.

**The place has to play along:** no bounds round the ring, and ground to walk on out to 50 m and more. On her page the field's own ground ends 56 m from the middle, and there he stops.

**The waking** (`s.play('wake')`, 8.9 s): `tremble` 0, `ice_head_up` 1.7, `ice_eyes_open` 2.9, `fire_head_up` 3.9, `fire_eyes_open` 4.35, `both_see` 5.5, `scream` 6.35, `scream_ends` 8.1, `moving` 8.15 (from here `state` is `'fight'` and she hems him in).
**The end** (12.5 s): `dying` 0, `turn_on_each_other` 1.5, `bite_each_other` 3.35, `freezes` and `burns` 3.5, `falls` 7.1 (her ring falls open until 9), `falls_still` 8.0, `dead` 12.5.
**Other events:** `bite_winds/goes/hits`, `slam_winds/goes/hits`, `head_lies`, `head_rises`, `ground_hit {strength, r}`, `breath_winds/on/off`, `rears`, `hisses`, `recoils`, `stunned`, `head_falls`, `sweep_winds/goes/ends`, `loop_winds/goes/shuts/opens`, `swap_goes/ends`, `twin_winds`, `turns_round`, `tires`, `recovers`, `uncoils`, `sleeps`, `rattle {head}` (the scales of that neck begin to rattle: threat, scream, slam, the wind-up of bite and breath).
**Pace:** he runs 4.6 m/s; she chases at 6.4 (4.0 far from home), circles at 4.6, hems him in at 5.2 and up to 8.2 when he runs for the hole, rushes at 12.5, goes home at 4.8.

## For whoever draws frost, fire, steam and breath

`s.heads.x`: `mouth`, `fangs[2]`, `eyes[2]`, `dir`, `jaw`, `throat`, `breath {on, k, origin, dir, reach, half}`. `s.body` with `s.count` points `x y z radius`; place along her `k = i / (count - 1)`: up to .4 ice, .4 to .6 steams, from .6 fire. `s.speed[i]`, `s.shiver`, `s.breathing`, `s.press` (what she lies on and which way she goes), `h.lid`, `h.gaze`, `h.slit`, `h.rattle`.

Her materials: `s.skin.mat.ice` and `.fire` (the heads), `.plate` (hide, lids, needles of rime), `.cold` (icicles), `.eye`. Each `userData.o.paint` leaves `o.mask = {k, cold, hot, ice, glow, wet}` for whoever wraps it, all 0..1 at this place: `k` along her, `cold` how thick with frost, `hot` how much of her fire comes through, `ice` how much clear ice (1: icicle, fang, rime needle; up to .6 in the gaps between scales; rime does not count), `glow` how hot a crack is, `wet` a skin of water (the middle that steams, the inside of the mouths). `w.serpent` is she, once she has entered. The wheat's clumps carry how frozen they are, 0..1, in the twelfth number of `world.own.wheat.I`: `wheat.wgsl` does not read it yet.

## Tools

| Command | Does |
|---|---|
| `node tools/vista/serpent/moves.mjs [move]` | plays every move without a picture and measures her: length, tightest bend, where bites land, when events come. Then 70 fights with somebody who wants to get away, and 24 deaths round him. Half a minute, its tests side by side. `moves.mjs out 300` (`outeyes`, `outslow`, `outhem`, `outrun`) plays other fights |
| `bash tools/vista/serpent/shots.sh out [names]` | the stills and strips of `shots/`, out of sight, some minutes for all. `beside_approved`, `heads_before_after`, `blend` (six places along her) and `bend` (her tightest bends on the ground) are put together from single stills of `see.mjs`. `escape.jpg`: played with real keys, from the fire to the wheat |
| `node tools/vista/serpent/see.mjs name:js` | any picture of her page |
| `build.sh` | from the peeled pieces to `serpent.glb`, two minutes: `rime.py`, `compose.py`, `shape.py`, `face.py`, `teeth.py`, `lips.py`, `pack.mjs` |
| `face.py head shape out [try]` | the skin of the ice head, see above. `try` takes up the last run's places and is quicker |
| `teeth.py head face shape` | the ice on the teeth and the frost on the gum, four seconds. After `face.py`, before `pack.mjs` |
| `lips.py head face shape` | where each corner of the lips goes when they draw back, some seconds. After `face.py`, before `pack.mjs` |
| `char.py head face coat out [head\|hide]` | the burnt skin of the fire head and of its neck, a minute each, side by side. After `face.py` and `compose.py`, before `pack.mjs` |
| `film.mjs out.mp4 [--head fire] [--strip sheet.jpg]` | films the six states of the face of either head, from the game's camera and beside her head |
| `head_shape.py`, `head_bake.py` (`skull.py`, `peel.py`, `thin_head.mjs`) | from Tripo's sculpted ice head to the head and the hide of its neck |
| `unroll.py` | from a sculpted straight length of her to a flat sheet |
| `heads.py`, `bake_head.py`, `maps.py` | the first fire head. Nothing uses it any more |
| `scales.py` | the old sheet of single scales. Nothing uses it any more |

## Budget

| | Triangles |
|---|---|
| Hide, near / far | 108,096 / 27,072 |
| Crest, icicles (those in the mouth too), eyes with lids and folds | 5,019 + 5,947 + 3,288 |
| Ice head, near / far / for the shadow | 45,820 / 15,000 / 4,799 |
| The ice on the teeth (icicles in the mouth not counted) | 9,356 |
| Fire head, near / far / for the shadow | the same |
| Soil and straw where she lies | 9,736 |
| All of her at her fullest / what throws shadows | about 233,000 / 15,982 |

Graphics card, 2560x1440, High, RTX 4070, the ice head threatening, the whole picture with her in it: 6.9 ms before the game's camera (7.6 with her old look), 7.7 ms with the head filling the picture (7.4). Each is the lowest of twelve samples over two pages, old and new by turns, the card quiet; other programs on it can double any of these. Soil and straw: .02 ms of processor a picture.

The same card and size later, the ice head threatening, the passes of the whole picture added up (lowest of six bursts; load of the card before the page opened): with the ice on her teeth 6.7 ms in the game's view, 6.3 beside the head (3 %); with the face 6.8 and 6.3 (14 %); with the burnt head 6.7 and 6.3 (4 %), and with the burnt head threatening and filling the picture 6.9 and 5.6 (3 %).

**Pictures of the burnt head** in `shots/`: `fire_head_close`, `fire_head_open`, `fire_head_game` (threatening), `fire_head_neck`, `fire_head_torch` (after a bite, beside the torch), `both_heads`, `fire_face_six_close`, `fire_face_six_game`. Older pictures there (`fire`, `both`, `heads`, `bite_fire`, `blend`, `burning` and others) still show the first fire head.

## Done

- The ice head and the hide of the whole body, sculpted; frost, mud, eyes, folding fangs, the soil she lies in
- The fire head, the same animal burnt, with the same face
- Asleep, waking, idle and tracking, threat, bite, both at once, breath pose, slam, sweep, loop, swap, circling, chasing, going home, hurt, stunned, death
- Lanes in the wheat, singed behind the fire end; earth and embers where she strikes
- She opens before the hero, stands in his way, and lets go of him
- Hems him in inside the ring, always with a way past; gives up when he is far; her corpse never shuts him in

## Next

- The fire head after the owner has seen it: where it is torn and how much of that glows, spit on the fangs, the place where her middle turns into the burnt neck
- Breath, freezing mist, steam, flames on her flanks and molten drops: data is there, nothing is drawn
- Frost on the wheat behind the ice end: the number is written, the wheat's shader has to read it
- Wheat in front of her does not yet part before she touches it
- Sound, and the rules of the fight
