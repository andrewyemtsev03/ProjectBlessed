# Bringing a creature into a place one can roam

The rules of such a place are done (`roam.js`, `roam-pack.js`, `roam-beast.js`, `roam-lone.js`, `roam-chest.js`). A creature is **one file** and **one line** in `roam-places.js`. Try it on the Court: `gpu-fight.html?roam=1&kind=<name>`.

## 1. A pack creature

`js/roam-raptor.js`, and in `roam-places.js`: `KINDS={...,raptor:()=>import('./roam-raptor.js')}`, then its name in the place's `packs`.

```js
export default {id:'raptor',name:'The Raptor',
 r:.35,h:1.2,hp:60,          // metres round, metres high, health
 light:false,                // true: a hit throws and breaks it like a skeleton's
 apart:.95,varies:.05,       // room to its neighbours; how much they differ in size
 pace:{walk:1.5,run:5.4,turn:7,quick:14},   // m/s, m/s, rad/s, m/s² (he walks 4.6, sprints 7.5)
 stride:{walk:1.5,run:5.4},  // m/s at which the clips' feet stand still on the ground
 sight:{far:12,arc:1.2,near:3},             // metres, half angle in radians, metres it hears him from
 pack:{size:[4,8],leash:16,patience:2.2,turns:2,ring:[3,4.4]},   // the rest: PACK in roam-pack.js
 moves:{idle:'idle',walk:'walk',run:'run',rest:'lie',feed:'eat',watch:'look',ready:'stalk',alert:'call',hurt:'flinch',fly:'thrown',down:'fallen',up:'rise',die:'die'},
 attacks:[{clip:'bite',hit:.55,len:1.1,reach:1.5,from:2.6,step:1.6,dmg:8,rest:[1.4,2.6]}],
 async load({ctx,place,n}){...return herd}}
```

Only `id`, `name`, `hp`, `moves.idle`, one attack and `load` must be there. A word missing in `moves` falls back (run to walk, feed/rest/watch to idle, up to hurt, down to die).

**An attack**: `clip`; `hit` seconds until it bites (a list for several bites); `len` whole length; `reach` how far it bites, `from` how far off it may begin, `near` not closer than this; `step` metres it comes forward; `over` seconds that step takes; `lock` seconds before the bite in which it no longer turns after him (.16); `aim`, `arc` half angles to begin and to bite; `dmg`, `big` (how hard he is knocked), `graze` (small teeth: he bleeds, his own blow goes on); `rest` seconds until it may again. **Give it at least .5 s before `hit`, and let the body show it:** that is all the warning the player has.

**Or an attack as the move tables of `design/shore/DINOSAURS.md` write it**: `times:[wind,lock,strike,rest]` instead of `hit`/`len`, and a `shape` (`roam-attack.js`):

| shape | fields | what it does |
|---|---|---|
| `'sector'` (default) | `inner,reach,arc,step`, `turned` (`Math.PI`: behind it) | meets him once, as the strike begins |
| `'spot'` | `r,high,slides` | lands where he stood at the lock |
| `'lane'` | `length,half,nose` (how far its nose is ahead of it) | runs along it; may meet him all the way |

With it: `from,near,aim` when it may begin; `dmg,push,graze`; `parry:false` cannot be parried; `firm` goes on though driven back; `single` one of these in a wave; `wet:3` only up to 3 m from the water; `air:true` only out of the air; `lame:false` not when lame; `cool:[a,b]` rest on top of the table's; `clips:[wind,strike,rest]` instead of `clip`. In the rest it is open to critical hits.

**What else a table can say** (all optional):

| | |
|---|---|
| `light:true` | thrown by the table of the light. Lives it, it only goes back `back` metres; `tips` seconds on its side, open; `bowls` damage to one it is thrown against |
| nothing | `small` |
| `boss:true` | neither. A real boss is a lone beast (2) |
| `bodies:[{ahead,r,h}]` | several places to strike, one health. A stroke through both costs it once, a relic too |
| `open:true` | open to critical hits while it lies |
| `pack.turns` | a number, `n=>n>4?3:2` for so many alive, or `{air:1,foot:1}` |
| `pack.together,apart,sides` | a wave lands within `together` s (at most .3; 0: each by itself), the next `apart` later (never under .8); those of a wave stand `sides` radians apart |
| `pack.hold,circle` | `{many:4,at:[2.2,3.2]}` stand close, `{at:[4.5,6]}` the others run round. Without: all on `ring` |
| `pack.late` | `{many:4,below:.5}` the last 4 of its number keep out of sight until half of the others are dead |
| `pack.flinch` | `{within:2.5,sec:.4,back:.6}` when one beside it dies |
| `pack.from:'water'` | `leash` is counted from the waterline, and along the shore from their ground. With `pace.wade` (m/s in the wet), `pace.dry:{beyond,turn}`, `circle.wet` |
| `fly` | `{height,most,lame,stays,up,down,lies,pace,dips,reach,ring}` (`FLY` in `roam-beast.js`): at most `most` of them up, never again below `lame` of its health, struck or frozen it falls |

`js/roam-trial.js` holds the runner, the flyer and the stalker of the design in these words, on skeletons: `&kind=flyer&many=6`. Take your table from there. The runner is there no more in name: `&kind=runner` is the animal itself (`js/roam-runner.js`, the first real creature, a pattern for the others), the skeleton `runner_trial`.

**The herd** that `load` gives back:

| | |
|---|---|
| `body(i)` | body number i, see below |
| `root` | what holds the meshes. Hang it into `place.root` yourself |
| `enter(world)` | once, when the place starts: `world.join({root})`, shaders made ready |
| `begin(F,host)` | optional, when the rules start |
| `step(dt,raw,beasts)` | optional, every picture, once for all of them |
| `show(raw,dt,heroPos)` | optional, only what is seen |
| `Sound` | optional, a class like those of the fights (`fight-snd.js`) |
| `size` | optional, a factor on every one's size |

**A body**: `place(x,y,z,face)`, `play(clip,{fade,from,speed,keep})`, `pace(k)` (how fast the clip runs), `step(dt)`, `hide()`, and `size` is set on it. The far ones are stepped seldom and with a longer `dt`; do not animate by yourself.

**Behaviours of its own** (`own:{}`, all optional, `q` is the `Beast`): `hurt(q,blow)`, `burn(q,dmg)`, `bowled(q,way,by)`, `dies(q,blow)` take the whole thing over. `held(q,dt)` returns `[dx,dz]` as long as its feet are its own affair, else null. `step(q,dt)`, `ices(q)`, `mends(q)`. `hears`: `{calls,alert,gives_up,cleared,steps,draws,swipes,wounds,struck,lands,wall,dies}` to names your Sound's `hear(name,{id,x,z})` knows, or one function. `roam-dead.js` uses nearly all of them; its `plain` uses none and is a full creature.

Given to you without a line: hit force and throwing, freezing, Fate's execution, every relic and weapon, taking turns, going round rocks, leash and way home. Do not name a field of `q` `lives`, `dead`, `iced`, `tow` or `hp` for something else: the weapons read those.

## 2. A beast that stands alone

It is a whole enemy of the fights (`fight-foe.js`: `cast`, `enter`, `Mind`, `Sound`), so build it as one, with its own rules. Then one small file as `roam-wheel.js`, and a line in `ALONE`:

`{id,name,leash,patience,sees, load(), settle(M,[x,z,yaw]), may?(M), calm?(M), homeward?(M,dt,at)}`

`settle` puts it asleep at its spot; `may` says whether it can leave off just now (not in the middle of a charge); `homeward` its own way home, true when there. Without it, it walks after an empty point at its spot by its own rules. Its state `f` needs `x,y,z,face,hp,state` (`'sleep'` until it wakes), `dead`, `st`. It must not take the hero's place as the middle of the arena, or anything else, for granted.

Two more words: `view:'far'` takes the picture from 20 m instead of 17.3 while it fights, eased over 1.8 s each way (the Tyrant). `warns:{at:7,near:4.5,sec:2}` lets him pass: it warns from `at` metres, and fights only when he stays nearer than `near` for `sec` seconds, or strikes it (the Club-tail). `warn(M,on,dt)` is called while it warns, to show it; `provoke(M)` must wake it. Try both: `&one=warner`.

## 3. A place

A line in `PLACES` and `anchors.json` handed on as `place.anchors`:

```json
{"start":{"position":[0,0,12],"rotationY":3.14},
 "pack":[{"id":"dunes","position":[-9,0,3],"radius":4,"kind":"raptor","size":6}],
 "lone":[{"id":"rex","position":[20,0,-5],"rotationY":1.5,"kind":"wheel"}],
 "chest":[{"id":"cave","position":[4,0,-13],"rotationY":0}]}
```

`kind` and `size` may be left out. A position is `[x,z]` or `[x,y,z]`. A pack may have `late:[x,z]`, where its late ones come from; a chest `gold:[40,70]` and `chance:.8` of its own. The waterline: `place.water(x,z)` (metres from it, below 0 in the wet) or `"water":{"line":[[x,z],..],"sea":[x,z]}` with one point out in it. Keep `start` 13 m or more from the edge of the nearest pack, packs 24 m from each other, a lone beast with 12 m of open ground. A chest opens towards its `rotationY` and needs 1.6 m free before it.

## 4. What is always so

- The blows of a pack reach him within .30 s of each other or at least .80 s apart, in the whole place, so that every one can be read. One side of the ring stays open, the way he is going.
- A creature turns to him in its tell, so it may begin a blow running beside him: `aim` is widened by what `pace.turn` can make good before the lock. A blow that is a lane comes alone, for nobody knows when it meets a man who runs.
- Lone beasts share that clock: before a blow the `Mind` asks `F.turns?.fits(s)` (seconds until it can first meet him) and waits if it says no; as it begins, `F.turns?.says(s)` (until it can last meet him). Then `clock:true` in the kind's file. Without it the packs hold back as long as `may` says no.
- A dive begins only where the player sees the flyer (`VIEW` of camera.js), and `late` ones come only from where he does not.
- Who flies comes down only on good ground; struck out of the air beyond the edge it falls onto the nearest.
- If he stands where none of them can come up to him, they give up after `pack.level` seconds (5) and their `patience`.
- As long as one pack hunts him, the others do not come by sight: only if he walks into them, or strikes one.
- No chest opens while a pack hunts him.
- **Nothing here heals the hero** (the owner's word): no chest, no kill, no rest.
- No creature heals while he is about. Given up, they walk home; at home and he out of sight, they are whole.
- Nobody finds him before he has taken a step after he came or woke.
- The dead stay dead and the open chests open until he leaves the place. When he falls he wakes at `start`, and whoever hunted him lets go of him, however soon he is up.

Tests: `tools/vista/roam/` (`bots.mjs` the rules in Node with seeds, `place.mjs hunt|death|wheel|chest`, `all.mjs dead|plain|wheel|runner|stalker` every weapon and relic, `trial.mjs long|warner|look <kind> <many>`, `cost.mjs`, `film.mjs`). A new kind goes into `all.mjs <kind>` first.

## 5. For the dinosaurs: what is done and what is not

**Done and tested**: packs of 12, or 8 + 4 late; waves and turns; hold, circle, gap; flinching; one pack at a time; leash and speed by the water; two bodies; half in the air, dive, falling, lame; the three shapes, no-parry, firm; warning and provoking; the far view; no opening while hunted.

**Not there. Whoever builds the creature does it**, in `own`, in his herd, or for the big ones in his own `Mind`:

- Marks on the ground for pack blows. The body has to show the tell.
- Rings and shock waves, armour by side, belly free, anger by health: Tyrant and Club-tail, in their `Mind`.
- Stalkers going under water and hiding there. They circle and wait in sight.
- Flyers perching or gliding while calm (they stand on the ground), and taking off with the wing blow (they take off by turns).
- A carcass is in place for packs of runners from five up, in the middle of their ground. A place may say where: `carcass:[x,z,degrees]` at the pack in its anchors, or `false` for none.
- The look of ice breaking. Struck in ice a light one dies; the splinters are the herd's.
