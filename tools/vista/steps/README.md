# The Drowned Steps (place `steps`)

Where the third great fight of the green region will stand and the hard way to the island begins: the carvers' broad stair comes down out of wet jungle to a landing in the shallow, clear Hollow Sea. After `design/world/first-green/BUILD.md` (stretch 12), `creatures.md` (the Hermit) and `design/world/deep/BUILD.md` (the Swallow begins at its Last Step). On the mainland: no dinosaur in any form, and the island only a far shape across the water.

Open it with `gpu-fight.html?place=steps` (nobody to fight; in the `?demo=1` row: The Drowned Steps) or `gpu-fight.html?roam=steps` (the roaming rules; the Hermit on his landing and the one chest).

180 x 95 metres, its middle at `[-1610, 1327.5]` in the plan; every number in its files counts from there: x east, out to sea, z south, 0 the sea at low tide, which is the plan's 0. To walk on: 3050 m2 (`walk.glb`), 43 % of it slabs and stairs.

## What is there

- **The way in**, a path under the trees from the north, and the **head of the stair** 16.2 m over the sea.
- **The great stair**, nine metres wide, steps of 17.5 by 42 cm, six flights of fifteen: three down to a floor half way, where the Watch keeps a corner swept and has its ropes, baskets and tools; there it turns to the east, and three more go down to the landing between walls with the carvers' ferns, waves, knots and small people.
- **The landing**: 36 great carved slabs that have shifted and sunk, pale sand between and around them. Dark stone with pale carving, and smooth pale sand: the two are told apart at a glance, dry and under water. 22.8 m wide from north to south at its inner end, 30.1 m at x -10, 36.4 m at 0, 43.8 m at 20, 52.3 m where he can wade no farther (x 38.2, to his knees at low tide).
- **The Hermit's bed** `[13, 3.5]`: a hollow in the sand with room for a stone face five metres long, clear for at least 17.4 m round it but for the two heights, which one walks up. Until he lies there himself a plain grey block does.
- **The two heights**, `slab_05` north of his bed and `slab_27` south of it: the sea has pushed each up over the next slab inland, and there it lies aslant. One runs up from his side and steps down behind. Their upper ends stand 1.17 m over low tide and .67 m over the full one: 8 and 6 square metres, 14 and 16 m from where his rules count, that stay over his wave at any tide.
- **The Last Step** `[-21.6, 3.3]`: a round mouth of black glass, 6.6 x 4.2 m, beside the lowest dry step. It breathes. Nobody gets in yet.
- **Two carved walls** behind it: men who haul a stone, and those who carry their lamps down the stair and under the waves.
- **The chest's niche** `[-34.3, 9.7]` in the wall beside the stair: dry only while the Last Step draws the sea in.

## The tide and the breath (`game/vista/js/steps-tide.js`, for the card `gpu/wgsl/steps-tide.wgsl`: what changes in the one changes in the other)

- **Tide**: a setting, 0 to 1. At 0, as it is at rest, the sea ends on the outer slabs. At 1 it stands half a metre higher and 21 of the 36 slabs lie under it, 10 to 56 cm deep; 15 stay dry. `anchors.json`, `slabs`, says for each from which tide on it is under water (`floods`, null: never).
  `place.setTide(v)` every picture while it changes, `place.tides.to(v, seconds)` goes there by itself.
- **Breath**, by the time of the world alone: every 50 seconds the Last Step draws the sea in for five (the trench before it and the chest's niche fall dry, foam runs into it from all sides), is silent for two and a half, then a wave comes up it, runs out over the sand and drains back. Between two of those it breathes three times lightly, and a wind blows out of it that one sees on the water.
- **What a body does to the water** and the water to him is the Lost Shore's: wake, ring of foam, tint over what is under it, and it slows him by 15 in a hundred once it reaches his knee (`js/shore-wade.js`).

In the address: `?at=landing|niche|last|floor|foot|sea` he begins there; `?tide=0..1` it stands there from the beginning; `?tide=hermit` it comes every twenty seconds for eight, as in the Hermit's second phase; `?hermit=0` no block.

## The tools

`plan.mjs` is the place, every number of it drawn by hand. Change it there, then:

1. `HERO_MODULES=<folder with node_modules> node --no-warnings --max-old-space-size=6000 tools/vista/steps/lay.mjs` writes `assets/steps/`: `land.bin` (the ground), `walk.glb` (where he stands: ground, slabs, stairs), `things.json`, `plants.json`, `anchors.json`. Ten seconds.
2. `node tools/vista/gpu/bake.mjs steps` works out the shorter lists of triangles and the light copy (`gpu/baked/steps.bin`). Needed when stones, stairs or the ground have changed; not for plants' leaves, water or colours.

| File | What for |
|---|---|
| `plan.mjs` | where it lies, the stair, the edge of the floor, the 36 slabs, the Last Step, the niche, the sea's floor |
| `land.mjs` | makes the ground of it: how high, where one can walk, slab or sand |
| `things.mjs` | what stands there, line by line; the walls along the stair as rows of letters |
| `plants.mjs` | what grows there, the same way; the kinds are the Lost Shore's |
| `lay.mjs` | writes what the game reads |
| `map.mjs` | the place from above as a picture, to look at while laying out (`TIDE=1` with the flood) |
| `art/` | the paintings the new pieces were made from, and the one that showed how the landing was to look (`concept-landing`) |
| `props/` | how the new pieces were made |

`anchors.json` has `start, lone` (the Hermit: `position` where his rules count from, `stone` the middle of the head, `head` its size), `last_step, chest, slabs, refuge` (the two heights: `at` where to stand, `foot` where one runs up), `stairs, terrace, ropes, way` (the path from the north), `reach` (how far out he can wade), `tide, heard` (for the ear) and `packs_near` (the Glass wings, 65 m north of this place).

## The new pieces

**No Tripo generation is in them.** All five that were ordered were refused before they began, the account had run out of credits. So the stones are made out of their paintings by hand-written tools, which suits flat carved slabs better anyway:

- **Slabs** (`slabs.glb`, five kinds): a painting of each, laid flat as seen from straight above, and a second painting of its heights, which becomes its relief. `props/slabs.py`, then `props/pack.mjs`. The outlines were read off by hand (`slab-edges.json`).
- **The two walls and the Last Step** (`frieze.glb`, `laststep.glb`): the same way with real depth, then thinned like a sculpt: `props/frieze.py`, then `PLACE=steps ... node tools/vista/shore/props/thin.mjs <raw folder> frieze|laststep`.
- **The flight** (`flight.glb`): fourteen steps cut out of the sculpt of the island temple's stair, stretched to these measures (`props/fit.mjs`).

Everything else is there already: the region's green kit (`assets/world/green/`), the Lost Shore's rock, sand, leaves and water.

**What should get a proper generation once there are credits again**, in this order. Their pictures are in `art/`, cut out and ready:

1. **The Last Step** (`laststep.webp`, seen from above `laststep-top.webp`): a painting pressed into the third dimension has no undercut, and that is what flowing glass lives on. The way into the Swallow will lead through it.
2. **The two carved walls** (`down-front.webp`, `haul-front.webp`; whole: `frieze-down.webp`, `frieze-haul.webp`): their people are as deep as a coin. From the game's eye it holds; real figures would throw real shadows.

The slabs and the flight need none.

## For whoever fights here (the Hermit)

Three functions of the place, in its own metres (in the open country in the page's, on `world.place`):

| | |
|---|---|
| `place.slab(x,z)` | slab or sand: `true` on a carved slab, a tread or paving, `false` on sand |
| `place.depth(x,z)` | how deep the water stands there now, in metres, with tide and breath; 0 on dry ground |
| `place.setTide(v)` | the tide, 0 out .. 1 in; every picture while it changes |

These are the words of `js/hermit-rules.js`; `mouth(open)` is not offered, the Last Step stays shut. Tried with him from `main`: he sleeps in the hollow, wakes, his claw jams on a slab, and in his second phase he brings the tide.

**His wave** passes under whoever stands .45 m over the water at his feet (`stair` in his rules), and he throws it mostly while the tide is in. Then the two heights are the way out of it, besides rolling through (tried: nothing lost on either of them, 16 on the sand beside). At low tide the 15 highest slabs do as well. By the numbers of his rules (`yard`, `moves.claw`) his claw still reaches the heights from the edge of his ground, so that nobody can stand there and throw at him unpunished, and a claw that comes down there jams; nobody has played that yet. In the open country one walks over them as well (`climb` in `js/grey/walker.js` allows twice what they ask).

## For the open country (`world.html`)

`js/steps-patch.js` gives the place in the form `gpu/wild/patch.js` asks for. Two lines in `gpu/wild/main.js` bring it in, where the test place stands now:

    const {steps}=await import('../../js/steps-patch.js');
    sets.push(new Patch(await steps(as,land,world),env));

and one in `SPOTS` of `js/wild/eye.js` turns the view there (the sheet wants the turn spread over the 360 m before it; `ease` is how far):

    {id:'steps',at:[-1625,1324],r:88,ease:26,yaw:225,pitch:50,dist:17.3,fov:36}

Tried that way, without changing a file of the open country: it stands there as on its own page, tide and breath go, its sea and the country's run into each other without a line, and he walks from the path in the north down to the sea's edge without being stopped (791 spots, no step higher than 26 cm).

- **When to call it.** `steps()` fetches 11.7 MB and makes its shaders as soon as it is called. Called before the first picture, as tried, it only makes the loading longer. Called while he walks, its longest single piece of work is about a second and would be felt; then it should come in pieces, the way `gpu/wild/town.js` does it (`parts`, `copies`).
- **Do not bake it** with `place.mjs` as it is: its shadows are one list of 3.4 million triangles, which would make a file of some 80 MB.
- **What it hangs on the page** (its head says it in full): `land.ground, water, barred, under, hue`, `world.own.water, before, step, known`, and on `world.place` `slab, depth, setTide, tides` in the page's own numbers. `slab` is undefined outside the place.
- **Inside its rim only its own ground can be walked on**: the way in is the path, which crosses the rim at plan `[-1690.4, 1280]`. Beside it he stands before the wood five metres inside the rim. Of the sheet's groups `mangroves` at `[-1574, 1346]` lies inside and must go.
- **The Hermit** has to be put among the packs of the open country; his numbers are `lone[0]` in `anchors.json`, in the plan `[-1598.4, 1330.1]`, his stone `[-1597, 1331]`.
- **Not handed over**: the crowns of its trees as points for the bounced light.
- **The morning.** The open country begins at half past nine, with the sun before this camera; the place by itself has the early afternoon, with the sun behind it. So that slab and sand stay two things at that hour as well, the swell then breaks into sparks, as the country's own sea does, and wet stone and sand shine dull (`facing` in `gpu/wgsl/steps-sea.wgsl` and `gpu/steps-paint.js`).

## What the plan has to change (`design/world/world.json`, `stretches.json`)

| Entry | Now | As built |
|---|---|---|
| `laid`, `drowned_landing` | one line, `half` 7 | two: the stair `[[-1690.6,1304.6,16.17],[-1670.2,1320.3,8.3],[-1662.7,1321.5,8.3],[-1636,1321.5,0.42]]` with `half` 5, and the landing `[[-1634,1329,0.5],[-1610,1331,0.4],[-1590,1331,0.05],[-1572,1331,-0.3]]` with `half` 16 |
| `tracks`, `northshore` | ends at `mangrove`, `[-1690,1290]` | goes on to the head of the stair, `[-1690.6,1304.6]` |
| `covers`, `The Tide Woods` (mangrove) | over the hill as well, with patches of sand between the leaves | forest floor above some three metres, mangrove only along the water |
| `zones`, `mangrove` | `proposed`; its shape round `[-1690,1290]` | built, `place: "steps"`, `walkable_m2` 3050 (`walk.glb`); its shape 180 x 95 m round `[-1610,1327.5]`. `at` can stay: it lies on the path, fifteen metres before the stair |
| `stretches.json`, `side_niche` | `[-1655,1320]` | `[-1644.3,1337.2]`, in the wall at the foot of the stair: only there does the sea reach it |
| `stretches.json`, `drowned_stair` | `[-1664,1324]`, straight | it turns half way: floor at `[-1667,1321.5]` |

The Last Step `[-1631.6, 1330.8]` and the Hermit's stone stand where the plan has them. After that the ground is reckoned anew (`grey.mjs`, `coast.mjs`). The line of the sea can stay as it is: over the last 22 m before its northern and its southern rim the place's sea floor runs out into the country's (`EVEN` in `plan.mjs`), and the beach goes on in one line. Nothing here waits for the plan either: as long as it is the old one, one sees the track end fifteen metres before the stair, and sand between the leaves on the hill.

## Who else is asked

- **Sound**: the sea is heard with the shore's voice. Nobody has recorded the breath's wind, out of a deep pipe; `place.tides.now` says when: `wind` 0 to 1, `pull` -1 out .. 1 in, `after` seconds since the last wave came up.
- **The Swallow** (`design/world/deep/BUILD.md`) begins under the hole's shaft, which is three metres deep and dark. What opens it is the Hermit's end.
