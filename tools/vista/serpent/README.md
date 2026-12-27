# The two-headed serpent of the burning field

Forty-seven metres, a head at each end, no tail: ice at end 0, fire at end 1. After `design/approved/boss-serpent-two-heads.png`.

**Look at her:** serve `game/`, open `/vista/serpent.html` (WebGPU). You stand in the wheat before the ring and she sleeps in it. Walk over the line of fire (W, shift to run): she wakes and hunts you. Keys `1`..`=`, `[`, `]`, `U B I O J K L ;` and the buttons play every move, `X` quarter speed, `V` views, `C` free camera, `1` puts her back to sleep, `B` lets her only hem you in, `;` lets her hunt. The hero cannot be hurt there and cannot hit: the rules of the fight are not hers.

| File | Is |
|---|---|
| `game/vista/js/serpent.js` | her: moves, temper, the waking, the death, what others ask her for. The interface stands at the top |
| `js/serpent-hunt.js` | her own head for a fight: hem, strike, follow, give up. `new Hunt(s)`, then `h.step(dt, {x, z})` before `s.update`. A fight may use other rules |
| `js/serpent-spine.js` | how she lies and bends. Plain numbers |
| `js/serpent-body.js` | lays 113,000 triangles of armour along her out of two sculpted scales, hangs the icicles |
| `gpu/foes/serpent-gl.js`, `gpu/wgsl/serpent.wgsl` | her surfaces, and the one pass on the card that bends all of it |
| `gpu/foes/serpent-field.js` | the wheat she presses flat, singes and marks as frozen |
| `js/serpent-stage.js`, `serpent.html` | only for looking at her |
| `assets/serpent/serpent.glb` | two heads, one sheet of scales, 12.2 MB |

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

Measured by `moves.mjs` in 180 fights (4.6 m/s, no roll, he starts to run after some seconds of fighting). One who looks for the hole is out after 2 to 16 s, mostly 3 to 5. One who runs one way whatever stands there, after 2 to 46 s, mostly 5 to 8. If she never strikes and only guards, 2 to 29 s, mostly 8. Longest without any way out at all: 4.2 s.

**The place has to play along:** no bounds round the ring, and ground to walk on out to 50 m and more. On her page the field's own ground ends 56 m from the middle, and there he stops.

**The waking** (`s.play('wake')`, 8.9 s): `tremble` 0, `ice_head_up` 1.7, `ice_eyes_open` 2.9, `fire_head_up` 3.9, `fire_eyes_open` 4.35, `both_see` 5.5, `scream` 6.35, `scream_ends` 8.1, `moving` 8.15 (from here `state` is `'fight'` and she hems him in).
**The end** (12.5 s): `dying` 0, `turn_on_each_other` 1.5, `bite_each_other` 3.35, `freezes` and `burns` 3.5, `falls` 7.1 (her ring falls open until 9), `falls_still` 8.0, `dead` 12.5.
**Other events:** `bite_winds/goes/hits`, `slam_winds/goes/hits`, `head_lies`, `head_rises`, `ground_hit {strength, r}`, `breath_winds/on/off`, `rears`, `hisses`, `recoils`, `stunned`, `head_falls`, `sweep_winds/goes/ends`, `loop_winds/goes/shuts/opens`, `swap_goes/ends`, `twin_winds`, `turns_round`, `tires`, `recovers`, `uncoils`, `sleeps`.
**Pace:** he runs 4.6 m/s; she chases at 6.4 (4.0 far from home), circles at 4.6, hems him in at 5.2 and up to 8.2 when he runs for the hole, rushes at 12.5, goes home at 4.8.

## For whoever draws frost, fire, steam and breath

`s.heads.x`: `mouth`, `fangs[2]`, `eyes[2]`, `dir`, `jaw`, `throat`, `breath {on, k, origin, dir, reach, half}`. `s.body` with `s.count` points `x y z radius`; place along her `k = i / (count - 1)`: up to .4 ice, .4 to .6 steams, from .6 fire. `s.speed[i]`, `s.shiver`, `s.breathing`, `s.press` (what she lies on and which way she goes). The wheat's clumps carry how frozen they are, 0..1, in the twelfth number of `world.own.wheat.I`: `wheat.wgsl` does not read it yet.

## Tools

| Command | Does |
|---|---|
| `node tools/vista/serpent/moves.mjs [move]` | plays every move without a picture and measures her: length, tightest bend, where bites land, when events come. Then 70 fights with somebody who wants to get away, and 24 deaths round him. Half a minute, its tests side by side. `moves.mjs out 300` plays other fights |
| `bash tools/vista/serpent/shots.sh out [names]` | the stills and strips of `shots/`, out of sight, some minutes for all. `escape.jpg`: played with real keys, from the fire to the wheat |
| `node tools/vista/serpent/see.mjs name:js` | any picture of her page |
| `heads.py`, `bake_head.py`, `scales.py`, `maps.py`, `pack.mjs` | from Tripo's files to `serpent.glb` |

## Budget

| | Triangles |
|---|---|
| Armour, near / far | 113,832 / 14,688 |
| Hide beneath, icicles | 5,400 + 4,935 |
| Ice head, near / far / shadow | 43,590 / 14,999 / 10,370 |
| Fire head, near / far / shadow | 43,927 / 15,000 / 5,063 |
| All of her at her fullest / what throws shadows | about 212,000 / 22,057 |

At 2560x1440, High, RTX 4070: she costs .1 to .6 ms on the card and .4 ms on the processor.

## Done

- Both heads, armour, blend, icicles, eyes, opening jaws, tongues
- Asleep, waking, idle and tracking, threat, bite, both at once, breath pose, slam, sweep, loop, swap, circling, chasing, going home, hurt, stunned, death
- Lanes in the wheat, singed behind the fire end; earth and embers where she strikes
- She opens before the hero, stands in his way, and lets go of him
- Hems him in inside the ring, always with a way past; gives up when he is far; her corpse never shuts him in

## Next

- Breath, freezing mist, steam, flames on her flanks and molten drops: data is there, nothing is drawn
- Frost on the wheat behind the ice end: the number is written, the wheat's shader has to read it
- Wheat in front of her does not yet part before she touches it
- When she crosses her own body quickly the crossing neck can hop up within one picture (seen in the sweep inside her lair)
- Sound, and the rules of the fight
