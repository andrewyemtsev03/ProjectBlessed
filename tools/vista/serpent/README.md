# The two-headed serpent of the burning field

Forty-seven metres, a head at each end, no tail: ice at end 0, fire at end 1. After `design/approved/boss-serpent-two-heads.png`.

**Look at her:** serve `game/`, open `/vista/serpent.html` (WebGPU). You stand in the wheat before the ring and she sleeps in it. Walk over the line of fire (W, shift to run): she wakes and hunts you. **`1` plays the piece**: twenty-six seconds without a cut in which she watches, glides across the ring, gathers, strikes with the ice head, lies open and rises. The buttons and the keys written on them play every move (since the piece came first every key is one further on), `X` quarter speed, `V` views, `C` free camera. The hero cannot be hurt there and cannot hit: the rules of the fight are not hers.

| File | Is |
|---|---|
| `game/vista/js/serpent.js` | her: moves, temper, the waking, the death, what others ask her for. The interface stands at the top |
| `js/serpent-hunt.js` | her own head for a fight: hem, strike, follow, give up. `new Hunt(s)`, then `h.step(dt, {x, z})` before `s.update`. A fight may use other rules |
| `js/serpent-spine.js` | how she lies and bends: `Way` (her way over the ground), `Neck` (the old necks, posed: sweep, loop, slam, breath, waking, death), `Flesh` (what runs through her lengthwise when she pushes, stops or is hit), `Spine` (all of it as 256 cross-sections). Plain numbers |
| `js/serpent-neck.js` | the living neck: twenty metres of her as a chain with weight, the skull goes before and the neck follows. Everything while a head idles, glides or bites |
| `js/serpent-life.js` | what makes each head an animal of its own: where it holds itself, what it looks at, breath, tongue, throat, temper, and the small things it does (`ACTS`). `s.heads.fire.life.cue('hiss')` makes it do one now |
| `js/serpent-body.js` | her hide: rows of broad keeled scales laid like tiles, belly shields, the crest; icicles, hoarfrost, molten drool, the living eyes and their lids. Everything is computed once, at the start (a tenth of a second) |
| `gpu/foes/serpent-gl.js`, `gpu/wgsl/serpent.wgsl` | her surfaces, and the one pass on the card that bends all of it |
| `gpu/foes/serpent-field.js` | the wheat she presses flat, singes and marks as frozen |
| `js/serpent-stage.js`, `serpent.html` | only for looking at her |
| `assets/serpent/serpent.glb` | two heads, one sheet with four scales (frosted, wet, burnt, belly), 14.1 MB |

## What her motion needs from a new head (for whoever sculpts it)

Written by Vesna, who moves her. Everything is in the frame of the skull: metres, `+Z` toward the snout, `+Y` up, `X` to the side, **the origin is the seat**, the joint where the skull turns on the neck.

| | Needed | Why (what the heads of 2026-12-28 cannot do) |
|---|---|---|
| **Seat, length** | skull from z 0 to the snout at about 3.0 (`HEAD` in `serpent-spine.js`; tell me if it changes, it is one number per head). The neck goes on behind it to z -3.5 at least and there is as thick as the hide (r .87) | the skull is stiff in front of z 0, everything behind it bends |
| **The nape, z -1.6 to +.2** | a ring of points every .10 m or closer, evenly spread. No spike or plate longer than .35 m rooted here, none that crosses z 0 | the head turns on the neck by up to 60 degrees right here. Today's crown is long stiff plates: they fan apart like a hand of cards |
| **Jaw hinge** | far back, under the temple: about y -.25, **z .30**. The corner of the mouth about z .85, so well in front of it | today the hinge is at z .75 / .55, in the middle of the mouth: the jaw flaps like a lid. A snake's jaw hangs from the very back of the skull |
| **Sculpted pose** | mouth about 35 degrees open, face at rest, both sides alike | I shut it by 35 and open it to 95. Half open tears least either way |
| **Weights** | `_JAW` as now: x how much a point goes with the lower jaw (0..1, soft from the hinge over cheek and throat, at least .6 m wide), y the tongue (0 root .. 1 tip). **New, `_SOFT`**, four numbers 0..1: x throat and the skin under the jaw (swells), y the jaw muscle behind the eye (bulges when it bites), z the upper jaw with the fangs in front of the eyes (tilts up when it gapes), w brow and the rim of the eye | without `_SOFT` I have to guess all of this from places in space |
| **The two halves of the lower jaw** | joined at the chin by skin only, no bone or plate across it | they spread and walk by turns when she swallows or sets her jaw right again |
| **Mouth** | five loops or more along the lips, running **round the corner of the mouth** and not into it; between upper and lower lip behind the corner a folded pleat of skin, .3 m of slack. Inside of cheeks and throat closed as far back as z -.5 | the skin has to come along when the jaw drops, not tear or stretch like rubber |
| **Eye** | four loops round it, ball free in its socket, one middle and one axis for each (`EYE`), room for two lids. Slit pupil | lids, looking, the narrow look before a bite |
| **Throat, z -2.5 to 1.2, underneath** | points .08 m apart, folds running lengthwise, soft skin between small scales | it swells with every breath, pumps when she hisses, a gulp runs down it |
| **Fangs** | each a piece of its own with its root marked (place and axis), short enough to lie flat along the palate or to stand outside a shut mouth without going through the lower jaw | they swing forward when she strikes |
| **Tongue** | its own piece from z -.2, a point every .06 m, forked, 1.6 m or longer, narrow enough to slip out between shut lips | a snake licks with its mouth shut |
| **All levels of detail** | the same weights | |
| **Nostrils** | an own ring of points round each, .12 m wide or more, and its two middles noted like the eyes' | they shall open with every breath and stand wide in a hiss. Today there is no nostril I could find in the mesh, so they do not move |
| **On the neck** | scales as in the hide, lying close. Muscle, not armour, gives the shape | the wave of a strike and every breath have to be seen on it |
| **The raised 12 m** (z -.2 to -12) | a row of points at least every .25 m, twenty round her or more; back, sides and belly shields all go by their place along her (the `s` they are held at), nothing stiff longer than .35 m except single plates | the ice end lifts 7.5 m of neck and 4.5 m of forebody. It bends round no less than 2.0 m within 8 m of the snout and 2.5 m further back, down to 1.4 m for a moment in the blow itself |
| **How the flesh moves there** | by place along her, the same for skull mesh and hide (no step where one ends and the other begins, whatever `KIND` a piece has) | inside of a bend up to 13 % thicker, outside 5 % flatter; where the raised neck stands on her 19 % broader and 9 % lower; what is held up 5 % narrower; breath up to 5 % |

## How big she is

Her body is 2.0 m thick (`GIRTH` 1.0 is the radius; `girth(s)`: .87 at the necks, 1.08 in the middle) and lies pressed flat, 1.6 to 1.7 m high: taller than the back of a horse. Either head is sculpted from the snout 6 m back, where the scales of the body begin; the skulls alone are some 3 m long and 2.8 m wide over their horns. Whoever kept a number for how thick she is: read `s.body[i*4+3]` or `girth(s)` instead.

## How her hide is made

- **The lattice** (`serpent-body.js`): a row every `PITCH` .42 m, ten scales round her, every second row half a scale further, each scale 1.2 m long and nearly 1 m wide: every place is covered two to three times. The tips point away from the heads. At the middle the ice coat lies over the fire coat.
- **She bends, they slide.** `wgsl/serpent.wgsl` holds a scale at its root and lays it along her as far as it is long. On the outside of a bend the rows draw apart, on the inside they run in under each other; nothing is stretched. How far they have drawn apart goes to the surface as the length of the normal.
- **Shade and glow between scales** need no neighbour: the surface knows the lattice and works out how far it is to the rim of the scales on top, and to its own.
- **Weight:** what lies on the ground is flat below and broad at the sides (`A.a.w`).
- **The climate** (`Skin.climate`): one number wanders along her with noise in it, and everything reads it: frost and rime, clear ice, wet slate, coal, hair cracks, open seams. No border anywhere.
- **White, not blue** (`Skin.pale`, `Skin.mirror`): rime is a nearly neutral white and lies on what looks up and on every rim; blue stands only in the gaps between scales. Rime scatters light, so in her own shadow it stays pale: a light that comes from above, weaker on side faces, none in the hollows, as strong as the moon at that hour (`u.sky`). Where the ice is wet, one spot after another catches the bright breaks in the smoke; icicles and fangs also mirror the ring of fire (`u.ring`, as high as the field's fires at that hour). Beside the approved picture, before and after: `shots/frost_game.jpg` (the game's camera), `shots/frost_close.jpg` (torch, burning field, moon, her own shadow).

## For the fight

`createSerpent({assets})`, `s.enter(world)`, then every frame `s.update(dt, {hero})`. Put `s.lamps` into `place.lights` before the World is made. She renders nobody hurt, she only says what hits:

- `s.hits`: what is dangerous **in this moment**, new every step: `{id, kind, head, x, z, x2, z2, r, y, dir}`, a capsule on the ground. Hurt once per `id`. `breath` also has `reach` and `half` (a cone, radians to each side).
- `s.blocks(x, z, p)`: would he stand in her there (p: where he stands now, so that he can always step out)? `s.shove(p, dt)`: pushes him out of her way as fast as she comes. Both are all a hero needs; a ground that asks them needs no other wall.
- `s.near(x, z)`: her hide as a target: `d` metres to it (negative: inside), `part` `'body' | 'ice' | 'fire'`, `s`, normal `nx, nz`. What hangs higher than 1.7 m does not count.
- `s.heads.ice.open`: the head lies on the ground and can be hit. `s.play('hurt', {head})`, `s.play('stun', {head})`, `s.play('die')` answer to blows.
- `s.play(name, {head, to})` returns seconds, or 0 when she cannot now. `s.move({mode: 'still' | 'go' | 'chase' | 'circle' | 'hem' | 'home', to, r, pace, lead})`: over the ground.
- `s.hides(eye)`: 0..1, how much she stands before the hero. Put it into `frame.uSee.value.y` and her hide opens round him.

| Move | Wind-up | Hurts | Afterwards | All of it | Hurts where |
|---|---|---|---|---|---|
| `threat` | rears .42, hisses | nothing | | 1.55 s | |
| `bite` | 1.30, the last .24 of it dead still | 1.30 to 1.46, lands 1.43 | head lies open 1.47 to 3.28 | 4.43 s | snout to skull, r 1.15, where the skull really is. Reaches 9 m, with a dash of the whole body 14 m |
| `breath` | .95 | .95 to 4.25 | | 5.0 s | cone 11 m, 14 degrees to each side, sweeps 100 degrees |
| `slam` | .92 + .16 hanging | 1.08 to 1.39, lands 1.33 | lies open 1.36 to 2.58 | 3.38 s | the whole neck, r 1.0 |
| `twin` | as `bite`, the second .16 later | | both lie open | 4.59 s | as `bite` |
| `shove` (no move: a running head) | she comes | while she goes faster than 3.8 m/s | | | the leading neck, r .95. A push more than a wound |
| `sweep` | .85 | .85 to 1.66 | | 2.35 s | 16 m of neck and body, r 1.05. Low: he can roll over it |
| `loop` | .55 | `rush` while she runs; `crush` once at `loop_shuts`, about 3.1 | springs open .65 after shutting | 4.9 s | the racing head r 1.0; everything within 2.2 m of where he stood at the start |
| `swap` | none | nothing | the heads have changed sides | 2.6 s | |
| `hurt` / `stun` | | | stunned: lies open .60 to 2.70 | .62 / 3.6 s | |

**Changed on 2026-12-28 (sounds are cut to these):** `bite_goes` .66 to 1.30, `bite_hits` .86 to 1.43, `head_lies` .90 to 1.47, `head_rises` 2.71 to 3.28, all of it 3.51 to 4.43 s; `twin` 3.67 to 4.59 s. The opening is as long as it was (1.81 s). Every other move keeps its times.

While one head hammers (`slam`) the other one gets up out of the way: the ground beside him stays free. While she dies she draws back from him.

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

`s.heads.x`: `mouth`, `fangs[2]`, `eyes[2]`, `dir`, `jaw`, `throat`, `breath {on, k, origin, dir, reach, half}`. `s.body` with `s.count` points `x y z radius`; place along her `k = i / (count - 1)`: up to .4 ice, .4 to .6 steams, from .6 fire. `s.speed[i]`, `s.shiver`, `s.breathing`, `s.press` (what she lies on and which way she goes), `h.lid`, `h.gaze`, `h.slit`, `h.rattle`. Of the face besides: `h.clench` (the jaw muscles), `h.skew` (which half of the jaw walks ahead), `h.pouch` (the throat full of air); they go to the card in the fourth numbers of `A.eye` (0..3 ice, 4..7 fire: clench, skew, pouch, jaw).

Her materials: `s.skin.mat.ice` and `.fire` (the heads), `.plate` (hide, lids, needles of rime), `.cold` (icicles), `.drool`, `.eye`. Each `userData.o.paint` leaves `o.mask = {k, cold, hot, ice, glow, wet}` for whoever wraps it, all 0..1 at this place: `k` along her, `cold` how thick with frost, `hot` how much of her fire comes through, `ice` how much clear ice (1: icicle, fang, rime needle; up to .6 in the gaps between scales; rime does not count), `glow` how hot a crack or the drool is, `wet` a skin of water (the middle that steams, the inside of the mouths). `w.serpent` is she, once she has entered. The wheat's clumps carry how frozen they are, 0..1, in the twelfth number of `world.own.wheat.I`: `wheat.wgsl` does not read it yet.

## Tools

| Command | Does |
|---|---|
| `node tools/vista/serpent/moves.mjs [move]` | plays every move without a picture and measures her: length, tightest bend, where bites land, when events come. Then 70 fights with somebody who wants to get away, and 24 deaths round him. Half a minute, its tests side by side. `moves.mjs out 300` (`outeyes`, `outslow`, `outhem`, `outrun`) plays other fights |
| `node tools/vista/serpent/film.mjs out.mp4 [--show piece] [--cam game\|close\|js] [--secs 26] [--size 1920x1080] [--fps 60] [--mbps 7] [--sheet name --every .5]` | films a move out of sight, picture by picture at a fixed step, so that it runs in real time however busy the card is. Films do not go into a change |
| `bash tools/vista/serpent/shots.sh out [names]` | the stills and strips of `shots/`, out of sight, some minutes for all. `beside_approved`, `heads_before_after`, `blend` (six places along her) and `bend` (her tightest bends on the ground) are put together from single stills of `see.mjs`. `escape.jpg`: played with real keys, from the fire to the wheat |
| `node tools/vista/serpent/see.mjs name:js` | any picture of her page |
| `heads.py`, `bake_head.py`, `scales.py`, `maps.py`, `pack.mjs` | from Tripo's files to `serpent.glb` |

## Budget

| | Triangles |
|---|---|
| Hide, near / far | 94,254 / 9,602 |
| Tube beneath, icicles, rime, eyes and lids, drool | 5,400 + 14,351 + 348 + 1,720 + 1,482 |
| Ice head, near / far | 46,659 / 15,000 |
| Fire head, near / far | 46,057 / 15,000 |
| All of her at her fullest / what throws shadows | about 210,000 / 18,778 |

Processor: .6 to .9 ms a picture with the living necks (.46 before), single peaks 2 to 7. Graphics card, 2560x1440, High, RTX 4070, both heads threatening before the game's camera: 10.3 ms the whole picture with her, 10.0 without, so about .3 ms (the fastest quarter of 10 samples each; the card was not idle all the time). The white ice end against the one before, on an idle card, only the ice head threatening: she costs .45 ms instead of .39, and .70 instead of .57 with the ice head filling the picture.

## Done

- Both heads, armour, blend, icicles, eyes, opening jaws, tongues
- Asleep, waking, idle and tracking, threat, bite, both at once, breath pose, slam, sweep, loop, swap, circling, chasing, going home, hurt, stunned, death
- Lanes in the wheat, singed behind the fire end; earth and embers where she strikes
- She opens before the hero, stands in his way, and lets go of him
- Hems him in inside the ring, always with a way past; gives up when he is far; her corpse never shuts him in

- Living necks and heads (watching, gliding, gathering, bite, lying open, rising)

## Next

- The other moves with the living neck: slam, breath, sweep, loop, swap, hurt, stunned, waking, death. They are still the old poses and only joined on softly. What the measurements found in them stays open until then: the sweep is a stiff bar, the dying coil goes through him, on waking the fire snout lies in the ice neck
- `flinch` (from the torch) is there and nobody cues it yet

- Breath, freezing mist, steam, flames on her flanks and molten drops: data is there, nothing is drawn
- Frost on the wheat behind the ice end: the number is written, the wheat's shader has to read it
- Wheat in front of her does not yet part before she touches it
- Sound, and the rules of the fight
