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

## 3. A place

A line in `PLACES` and `anchors.json` handed on as `place.anchors`:

```json
{"start":{"position":[0,0,12],"rotationY":3.14},
 "pack":[{"id":"dunes","position":[-9,0,3],"radius":4,"kind":"raptor","size":6}],
 "lone":[{"id":"rex","position":[20,0,-5],"rotationY":1.5,"kind":"wheel"}],
 "chest":[{"id":"cave","position":[4,0,-13],"rotationY":0}]}
```

`kind` and `size` may be left out. A position is `[x,z]` or `[x,y,z]`. Keep `start` 13 m or more from the edge of the nearest pack, packs 12 m from each other's edges, a lone beast with 12 m of open ground. A chest opens towards its `rotationY` and needs 1.6 m free before it.

## 4. What is always so

- Two blows at once at the most in the whole place, never begun together; one side of the ring stays open, the way he is going.
- Nobody heals while he is about. Given up, they walk home; at home and he out of sight, they are whole.
- Nobody finds him before he has taken a step after he came or woke.
- The dead stay dead and the open chests open until he leaves the place. When he falls he wakes at `start`.

Tests: `tools/vista/roam/` (`bots.mjs` the rules in Node with seeds, `place.mjs hunt|death|wheel|chest`, `all.mjs dead|plain|wheel` every weapon and relic, `cost.mjs`, `film.mjs`). A new kind goes into `all.mjs <kind>` first.
