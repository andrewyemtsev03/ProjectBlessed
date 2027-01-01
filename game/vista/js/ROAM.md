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
| `see:1` | for a body so large that he can stand behind it: it opens round him wherever one of its `bodies` is near him. Its skin needs `see:'foe'` (`prime`) |
| `fly` | `{height,most,lame,stays,up,down,lies,pace,dips,reach,ring}` (`FLY` in `roam-beast.js`): at most `most` of them up, never again below `lame` of its health, struck or frozen it falls |

`js/roam-trial.js` holds the runner, the flyer and the stalker of the design in these words, on skeletons: `&kind=stalker_trial&many=5`. Take your table from there. The runner is there no more in name: `&kind=runner` is the animal itself (`js/roam-runner.js`, the first real creature, a pattern for the others), the skeleton `runner_trial`; so is `&kind=flyer` (`js/roam-flyer.js`), its skeleton `flyer_trial`, and `&kind=stalker` (`js/roam-stalker.js`), its skeleton `stalker_trial`.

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

Two more words: `view:'far'` takes the picture from 20 m instead of 17.3 while it fights, eased over 1.8 s each way (the Tyrant). `warns:{at:7,near:4.5,sec:2}` lets him pass: it warns from `at` metres, and fights only when he stays nearer than `near` for `sec` seconds, or strikes it (the Club-tail). `warn(M,on,dt,[x,z],near)` is called every moment while it warns, after its own step, to show it (where he stands; whether he is too near); `warned?(M)` says whether he has been told yet: before that nobody is attacked for standing near; a spot in `anchors.json` may have its own `warns` (beside the clutch: `"warns":{"at":9}`); `provoke(M)` must wake it. Try both: `&one=warner`. `low:true` puts its health bar at the foot of the picture, as the Last Door's.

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
- No chest opens while anybody hunts him; standing at one he then reads "Not while you are hunted".
- He is held at a chest only until its lid is up (1.8 s after E): then a step, a click or a roll sets him free while gold and card play on. A roll or a blow before that breaks it off, the lid falls shut, and the same is in it the next time. Left alone he looks in and gets up by himself (4.8 s). The golden chest of the shrine keeps its own times (`free` of `HeroOpens` left out).
- A hidden chest can be found: gold coins lie on the way to it from `start` (`TRAIL` in `roam-chest.js`, none in water; he gets them with the chest), and now and then light runs along its iron or a coin (`GLINT`). The place says its name and "0 of 6 hidden chests found" as he comes, every opened one "2 of 6 chests".
- What is in the chests is drawn as he comes, all at once (`plan` in `roam-loot.js`): each by `LOOT.chance`, but at least `LOOT.least` (2) of them hold a thing, none twice, none he owns, never a Mythic by that promise. It can only be kept if there is something he does not own: `LOOT.hides` takes the five iron pieces out of the bag he comes with, `'demo'` with `?demo=1` only, `'all'` for everybody, `''` never. `least:0` and `hides:''` is how it was. `drops.mjs` counts it.
- One blow may kill all of a pack that can be seen: its late ones come all the same, and hunt.
- **Nothing here heals the hero** (the owner's word): no chest, no kill, no rest.
- No creature heals while he is about. Given up, they walk home; at home and he out of sight, they are whole.
- Nobody finds him before he has taken a step after he came or woke.
- The dead stay dead and the open chests open until he leaves the place. When he falls he wakes at `start`, and whoever hunted him lets go of him, however soon he is up.

**What a pack may cost.** These rules run for every animal in every picture. So: nothing is made anew in a step that could be kept (lists, small objects, closures); lengths are `len(x,z)` of `js/len.js`, not `Math.hypot`; whoever stands still does not ask the walls again; a new field of an animal gets its empty value in the constructor of `Beast` (animals of one shape are twice as quick). `W.near(b)` gives the same list to everybody: use it up before you ask again. Who changes the rules for speed proves that nothing else changed: `same.mjs` (Node) and `same-page.mjs` (the game) hold an older copy of `js/` against the present one, to the last bit.

Tests: `tools/vista/roam/` (`bots.mjs all` the rules in Node with every seed that must pass, `bots.mjs <seed>` one of them, `same.mjs`, `same-page.mjs`, `place.mjs hunt|death|wheel|chest|refuse`, `leash.mjs [kind]` where on the Court he can shake them off, `all.mjs dead|plain|wheel|runner|stalker` every weapon and relic, `trial.mjs long|warner|look <kind> <many>` and `trial.mjs air circle|edge|fate|hand` for the flyers, `seen.mjs glide|edge|beyond|hand|fate|circle|shore|chest|late|fall|long|clock` each fix staged, with captioned pictures in `shots/seen-*.jpg`, `cost.mjs`, `film.mjs`, `drops.mjs [shores] [seed]` in Node what the chests of so many shores hold, `shore-chests.mjs times|old|look|film` finding and opening them with real keys). A new kind goes into `all.mjs <kind>` first.

The tables of the runner, the flyer and the stalker are in the metres of the finished bodies: keep a pack's `size` at 1 for them. It would make them taller and quicker, but not their reach longer.

## 5. For the dinosaurs: what is done and what is not

**Done and tested**: packs of 12, or 8 + 4 late; waves and turns; hold, circle, gap; flinching; one pack at a time; leash and speed by the water; two bodies; half in the air, dive, falling, lame; the three shapes, no-parry, firm; warning and provoking; the far view; no opening while hunted.

**Not there. Whoever builds the creature does it**, in `own`, in his herd, or for the big ones in his own `Mind`:

- Marks on the ground for pack blows. The body has to show the tell.
- Hiding under water: the rules have no word for it. The stalkers do it themselves (`js/stalker-mind.js`): under when he is first seen and while they come, waiting with sail, eyes and nostrils out, up again within 4.6 s when he is near. They can be struck all the while.
- Flyers perching or gliding while calm (they stand on the ground), and taking off with the wing blow (they take off by turns).
- A carcass is in place for packs of runners from five up, in the middle of their ground. A place may say where: `carcass:[x,z,degrees]` at the pack in its anchors, or `false` for none.
- The look of ice breaking. Struck in ice a light one dies; the splinters are the herd's.

## 6. The Tyrant and the Club-tail: what their bodies have to bring

The fights are done: `tyrant-rules.js`, `clubtail-rules.js` (numbers and rules, no picture), `great-rules.js` (what both share), `fight-great.js` (how the rules meet the fight), `fight-tyrant.js`, `fight-clubtail.js` (clips and words). Until a body exists, `great-plain.js` stands in: capsules and boxes. Try them: `gpu-fight.html?roam=1&packs=0&one=tyrant` or `one=clubtail`; `&shapes=1` draws the ground of every blow (yellow: it warns, orange: fixed, red: hurts now, blue: where a weapon meets it, white: ring of sand).

**To plug a body in**, write `js/tyrant.js` with `export async function createTyrant({assets})`, or `js/clubtail.js` with `createClubtail`. Nothing else has to change. Their sounds are on: `js/clubtail-sound.js` and `js/tyrant-sound.js` hand on the classes of `clubtail-snd.js` and `tyrant-snd.js` (design/shore/SOUNDS.md); `GreatMind.step` calls `snd.beds` for breath, chewing and growls, and a breath gives way when a tell begins. The names looked for: `js/tyrant-sound.js` with `TyrantSound`, `js/clubtail-sound.js` with `ClubtailSound`, both extending `GreatVoice` (`fight-great.js`), with `cue(name,{x,z,k})`.

The body:

| | |
|---|---|
| `root` | an Object3D. The rules set its place and turn every step; it looks along +z, its feet at 0, the middle between its hips and shoulders at the origin |
| `length,height` | metres as it stands. **Every reach grows with `length`** against 11 (Tyrant) and 8 (Club-tail): give the full length from snout to tail end, `SIZE` included |
| `clips` | the names it has. One that is missing plays `idle` |
| `play(name,{fade,loop,speed})` | starts it and returns its seconds at that speed |
| `update(dt,{wind})` | once a step. `guide({..})` comes just before it, see below |
| `flinch('flinch' or 'glance',x,z)` | a small jerk laid over the clip. `glance`: the blow slid off horn |
| `onEvent(f)` | `f(name,{x,z,v})`, see below |
| optional | `enter(world)`, `reset()`, `still()` (each step in the ice), `lamps`, `told(what,data)` (all that the rules tell), `at` `{head:[x,y,z],club:..}` (where a part really is, so that weapons meet it there) |

**The clips.** A tell, a blow or a rest is stretched to the seconds of the rules, so keep the design's lengths (`CLIPS` in `great-plain.js`). Below half its health the Tyrant's tells are a tenth shorter.

- Tyrant, looped: `sleep idle sniff walk turn_l turn_r run dazed held`. Once: `wake` 2.4, `bite_wind` 1.0, `bite_again` .85 (the second of two), `bite` .16, `bite_rest` 1.2, `plough_wind` 1.2, `plough` .45, `plough_rest` 1.3, `stamp_wind_l/_r` .95, `stamp_l/_r` .12, `stamp_rest` .9, `tail_wind_l/_r` 1.1, `tail_l/_r` .38, `tail_rest` 1.2, `run_wind` 1.3, `run_rest` 1.5, `slam_wind` 1.15, `slam` .34, `slam_rest` 1.3 (it throws itself to its right: chest and head come round from the front, the hip goes out 2.2 m, the tail comes in from behind at the very end; `parts` in tyrant-rules.js), `roar` 2.6 (one clip, wind to rest; the roar itself begins at .7), `kneel` 1.2 (also .8 to 1.6 when the Stomp shakes it), `die` 4.5.
- Club-tail, looped: `graze idle walk turn_l turn_r shove hammer_stuck drop_lie hunker dazed held`. Once: `warn` 1.6 (**it must be unmistakable**: the tail high, then the club on the sand at .55 and 1.25. The body plays `turn_l/_r` until the tail can reach round to him, then `warn`, then `idle` for 1.8 s, and again as long as he stays; without the pause when he is within 4.5 m. `told('warns',{round})` and `told('beats',{bend})` come with it, the dust, the shake and the thud are the rules'), `sweep_wind_l/_r` 1.0 (.85 the second time), `sweep_l/_r` .36, `sweep_rest` 1.1, `hammer_wind` 1.15, `hammer` .12, `hammer_free` .5, `circle_wind` 1.3, `circle` .6, `circle_rest` 1.5, `shove_wind` 1.0, `shove_rest` 1.0, `drop_wind_l/_r` .95, `drop_l/_r` .18, `drop_up` .5, `hunker_in` .6, `hunker_out` .5, `sag` 1.0, `die` 3.6.
- `_l` and `_r`: the foot that stamps, the side it drops to, and for the two that swing a tail the side it goes **to**: `_l`/`_r` follow the rules' side (`side` 1 = `_l`). **`tail_l` of the Tyrant and `sweep_l` of the Club-tail start on the animal's RIGHT** and sweep through behind it to its left, `_r` the other way. `guide.tail` + is its right too. Do not "correct" one without the other.
- **On the spot, all of them.** The rules carry the root through `run`, `plough` and `shove`, and turn it once round in `circle`: that clip only bends, it must not turn.
- The place a blow falls on is fixed .35 to .45 s before it. From then on the body should look committed.

**`guide({..})`, what no clip can know**: `to` {x,z} the hero, `look` how far to turn the head to him (radians, + to its left), `speed` m/s, `side` 1 left / -1 right, `p` 0 to 1 through the tell, `at` {x,z} where the foot or the club has to come down (null otherwise), `tail` radians from straight behind while it swings or, warning, how far the tail is bent to him, `head:'down'`, `lies` 1 left / -1 right / 0. Tyrant also: `foot,up`, `slam` (what of its right side strikes just now, radians from straight ahead), `lean` (1 over its left leg, -1 thrown to its right), `blind` (he stands on its blind side). Club-tail also: `lift` (club up, 0 to 1), `stuck` {x,z} while the club is in the sand, `low`, `angry`.

**Events it needs back** through `onEvent`: `foot_down` {x,z,v} at each step (print, thud, slight shake), `body_down` {x,z} when the dying beast hits the ground (dust, shake). Any other name is handed to the sound. No event decides whether somebody is hurt: the rules do that by their own clock, so a blow has to land at the **end** of `stamp` and `hammer`, and at once in `bite` and `drop`.

**The Club-tail hits where its tail is.** The sweep and its mark are one shape: ±2.0 rad round the ROOT of the tail (`hub`, 1.76 m behind its middle), 3.45 m out, because that is the ground the real tail covers; on the side where the club begins it is .3 rad wider (`early`), for there the tail brushes along the flank. It only sweeps at a man who stands in that shape. `guide.tail` turns the rules' angle round the root into the body's angle round its middle (`swung`). The hammer is aimed no farther than `reach`, and less far to the side (`bent`): so far the club comes down within .2 m of its mark. The full circle reaches as far as the club does (`R` 5.27 times his size, 6.0 m), and less far in its first fifth, while the tail is still coiled (`coil`: `short` metres less, `by` radians ahead of the even turn). Whoever changes the body or these numbers runs `node tools/vista/roam/reach.mjs` (rules against the real skin, no page; `slam`: the Tyrant's) and `great-view.mjs clubtail fair` and `fair circle`.

**One blow, one wound.** Hurt once, the hero is safe for 1.15 s. `F.wound()` keeps to that only if it is told `again:false`; without the word it takes the rule of the bells, by which every ring hurts. So every enemy with rules of its own hands its blows on with `{again:false,...w}` (`fight-great.js`, `fight-scorpion.js`, `fight-door.js`), and only what must come all the same says `again:true` (the throw out of the Beast's jaws). A blow with a `ring` (the stamp, the hammer) marks how far its sand runs (`mark({..,ring})`), and whom the blow met its sand does not meet as well.

Tests: `tools/vista/roam/great.mjs [seed] rules|dodge|fights|table` (Node, no browser; table: which of the Tyrant's moves come in 52 fights and whom they hit; `RULES=<file>` other rules than the game's), `great-play.mjs <out.json> flank,head,back` (the Tyrant fought with real keys on the running clock), `great-film.mjs <out.mp4>` (such a fight from the game's camera, `--sheet tail,plough=<jpg>` their tells in pictures), `reach.mjs [slam|stamp|..]` (Node: is the hit where the body and the mark are), `idle.mjs [tyrant|clubtail] [all]` (Node: the hero held 20 s at every place round it; it may stand still nowhere), `great-view.mjs tyrant|clubtail moves|rules|dodge|fight|hand` and `great-view.mjs clubtail warn|fair|fair circle`, `great-view.mjs tyrant fair` (the slam), `tyrant stamp` (the stamp and its sand), `great-sound.mjs tyrant|clubtail` (do their sounds begin and end with what they do) (in the game; `moves` makes `shots/great-<kind>.jpg`), `reel.mjs tyrant|clubtail` (the Stomp), `all.mjs tyrant|clubtail` (every weapon and relic).
