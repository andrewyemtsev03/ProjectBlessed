# The Drowned Steps (place `steps`)

Where the third great fight of the green region will stand and the hard way to the island begins: the carvers' broad stair comes down out of wet jungle to a landing in the shallow, clear Hollow Sea. After `design/world/first-green/BUILD.md` (stretch 12), `creatures.md` (the Hermit) and `design/world/deep/BUILD.md` (the Swallow begins at its Last Step). On the mainland: no dinosaur in any form, and of the island only what the birds tell.

Open it with `gpu-fight.html?place=steps` (nobody to fight; in the `?demo=1` row: The Drowned Steps) or `gpu-fight.html?roam=steps` (the roaming rules; the Hermit on his landing and the one chest). In the open country it stands by itself: `world.html`, or `world.html?at=steps` at the head of its stair.

180 x 95 metres, its middle at `[-1610, 1327.5]` in the plan; every number in its files counts from there: x east, out to sea, z south, 0 the sea at low tide, which is the plan's 0. To walk on: 3900 m2 (`walk.glb`), a third of it slabs and stairs.

## What is there

- **The way in**, a path under the trees from the north, and the **head of the stair** 16.2 m over the sea.
- **The great stair**, nine metres wide, steps of 17.5 by 42 cm, six flights of fifteen: three down to a floor half way, where the Watch keeps a corner swept and has its ropes, baskets and tools; there it turns to the east, and three more go down to the landing between walls with the carvers' ferns, waves, knots and small people.
- **The landing**: 36 great carved slabs that have shifted and sunk, pale sand between and around them. Dark stone with pale carving, and smooth pale sand: the two are told apart at a glance, dry and under water. 22.8 m wide from north to south at its inner end, 30.1 m at x -10, 36.4 m at 0, 43.8 m at 20, 52.3 m where he can wade no farther (x 38.2, to his knees at low tide).
- **The Hermit's bed** `[13, 3.5]`: a hollow in the sand with room for a stone face five metres long, clear for at least 17.4 m round it but for the two heights, which one walks up.
- **The two heights**, `slab_05` north of his bed and `slab_27` south of it: the sea has pushed each up over the next slab inland, and there it lies aslant. One runs up from his side and steps down behind. Their upper ends stand 1.17 m over low tide and .67 m over the full one: 8 and 6 square metres, 14 and 16 m from where his rules count, that stay over his wave at any tide.
- **The Last Step** `[-21.6, 3.3]`: a round mouth of black glass, 6.6 x 4.2 m, beside the lowest dry step. It breathes, and nobody gets in by it: its rim stops him. At high tide the sea stands over its sand up to the black rock and goes down it as into a funnel (`height`, `stands`).
- **The standing wave** `[-21.8, -2]`: the one claw of that glass which did close, 6.6 m long and 4.3 m high, between him and the eye. It leans over a level floor of its own, .52 m over low tide, and there the way down begins, for under it nobody sees him go (next heading).
- **The Watch's ropes** (`ROPES`, `DOWN`): one line shuts the corner between the stair, the wave's end and the water, the other runs along the far side of the wave's floor and round the hole to the landing's edge. Between them they are open: the stake that stood there has been pulled out and lies in the sand, its rope trails to it, and a tongue of sand, dark with the grit that is blown out, shows from above that it goes in there.
- **Two carved walls** behind it: men who haul a stone, and those who carry their lamps down the stair and under the waves.
- **The chest's niche** `[-34.3, 9.7]` in the wall beside the stair: dry only while the Last Step draws the sea in.
- **The white birds** (`js/steps-birds.js`): how the island is hinted at by a camera that never shows a horizon. Eleven plain sea birds with two long tail feathers, 1.6 m from tip to tip, rest on the slabs, five near the foot of the stair and six far out. At eight to ten metres one flies up, the others of its place after it, and all of them go the same way, out to sea along the sunken flight, toward the island. When it is quiet, by day, some come back from there every half minute to a minute, past him and up over the southern rocks, with a fern's green tip in the beak; some go out. While the Hermit hunts him they are gone. Their shadows are real. Where they sit and which way they go are numbers by hand at the top of the file (`SEATS`, `ROAD`, `NEST`).

## The way in under the standing wave

`WAVE` in `plan.mjs`, `under_wave` in `anchors.json`; Agent 154's `js/wild/under.js` (the `last step`) has the same numbers.

- **Where**: the middle of the door's line lies at `[-21.8, -2]` on the floor, in the plan `[-1631.8, 1325.5]`, .52 m high. He goes in toward `[-.707, .707]`, south-west; the sculpt is turned by -135 degrees, its right hand is the way in. He comes to it from the landing or from the stair, round the wave's north-east end.
- **The floor** is level from 2.4 m before the line to 2.2 m behind it, 1.05 m to each side. The sand lies over its broken edges, and where he comes in as far in as one can see (`at` in `land.mjs`). It stays dry at any tide and in every wave of the hole: the sea comes to .51 m.
- **How far he gets**: to 1.2 m before the line (`shut`), as long as nobody opens a door there; who does lets him on and says himself how high the floor is. From about two metres before the line on he is out of sight, before that the way in shows him.
- **What stands in his way** is drawn by hand round the sculpt, as two outlines (`solid`): its faces stand so upright that the net which finds the other things' feet lets him through.
- **Three things** in `things.json`, parts of one file: `standing` (the wave), `standing_floor`, `standing_end` (what shuts its south-west end above the ground). The Swallow knows them by these names, so they keep them. They are painted `bare`: as they were made, nothing laid over them.
- **Beside it**: the first slab lies aside for it, with the wave's foot on its edge, and the southern post of the stair's foot stands in its closed end.

## The tide and the breath (`game/vista/js/steps-tide.js`, for the card `gpu/wgsl/steps-tide.wgsl`: what changes in the one changes in the other)

- **Tide**: a setting, 0 to 1. At 0, as it is at rest, the sea ends on the outer slabs. At 1 it stands half a metre higher and 21 of the 36 slabs lie under it, 10 to 56 cm deep; 15 stay dry. `anchors.json`, `slabs`, says for each from which tide on it is under water (`floods`, null: never).
  `place.setTide(v)` every picture while it changes, `place.tides.to(v, seconds)` goes there by itself.
- **Breath**, by the time of the world alone: every 50 seconds the Last Step draws the sea in for five (the trench before it and the chest's niche fall dry, foam runs into it from all sides), is silent for two and a half, then a wave comes up it, runs out over the sand and drains back. Between two of those it breathes three times lightly, and a wind blows out of it that one sees on the water. What comes out of the hole goes round the standing wave and not through it (`lee`). On a slab's upright side foam only clings to the water's edge (`steps-sea.wgsl`): its lace is laid on from above and would run down there in bars.
- **What a body does to the water** and the water to him is the Lost Shore's: wake, ring of foam, tint over what is under it, and it slows him by 15 in a hundred once it reaches his knee (`js/shore-wade.js`).

In the address, with `place=steps`: `&at=landing|niche|last|floor|foot|sea` he begins there (`last`: before the way in under the standing wave; with `roam=steps` he always begins at the head of the stair); `?tide=0..1` it stands there from the beginning; `?tide=hermit` it comes every twenty seconds for eight, as in the Hermit's second phase.

## The tools

`plan.mjs` is the place, every number of it drawn by hand. Change it there, then:

1. `HERO_MODULES=<folder with node_modules> node --no-warnings --max-old-space-size=6000 tools/vista/steps/lay.mjs` writes `assets/steps/`: `land.bin` (the ground), `walk.glb` (where he stands: ground, slabs, stairs), `things.json`, `plants.json`, `anchors.json`, and `wild.bin` (what the open country needs of it besides). Ten seconds.
2. `node tools/vista/gpu/bake.mjs steps` works out the shorter lists of triangles and the light copy (`gpu/baked/steps.bin`). Needed when stones, stairs or the ground have changed; not for plants' leaves, water or birds. One file serves the place by itself, with the Hermit in it, and in the open country.

| File | What for |
|---|---|
| `plan.mjs` | where it lies, the stair, the edge of the floor, the 36 slabs, the Last Step, the standing wave with its floor, the ropes, the niche, the sea's floor |
| `land.mjs` | makes the ground of it: how high, where one can walk, slab or sand |
| `things.mjs` | what stands there, line by line; the walls along the stair as rows of letters |
| `plants.mjs` | what grows there, the same way; the kinds are the Lost Shore's |
| `lay.mjs` | writes what the game reads |
| `map.mjs` | the place from above as a picture, to look at while laying out (`TIDE=1` with the flood) |
| `art/` | the paintings the new pieces were made from, and the one that showed how the landing was to look (`concept-landing`) |
| `props/` | how the slabs, the flight and the birds' picture (`birds.py`) were made. The two walls, the Last Step and the standing wave are `tools/vista/green/`'s |

`anchors.json` has `start, lone` (the Hermit: `position` where his rules count from, `stone` the middle of the head, `head` its size), `last_step, under_wave` (the way in under the standing wave), `chest, slabs, refuge` (the two heights: `at` where to stand, `foot` where one runs up), `stairs, terrace, ropes` (`lines` of stakes, and `down`, the one that lies there), `way` (the path from the north), `reach` (how far out he can wade), `tide, heard` (for the ear) and `packs_near` (the Glass wings, 65 m north of this place).

## The new pieces

**No Tripo generation is in them.** All five that were ordered were refused before they began, the account had run out of credits. So they are made by hand-written tools:

- **Slabs** (`slabs.glb`, five kinds): a painting of each, laid flat as seen from straight above, and a second painting of its heights, which becomes its relief. `props/slabs.py`, then `props/pack.mjs`. The outlines were read off by hand (`slab-edges.json`).
- **The two walls and the Last Step** (`frieze.glb` with its parts `haul` and `down`, `laststep.glb`): carved as numbers, every limb, wave and fern a solid, 35 cm deep, after the paintings in `art/`: `tools/vista/green/steps.py` with `steps_mouth.py`, then `tools/vista/green/steps.mjs`; how, says `tools/vista/green/README.md`. Of everything about them this place decides only the paint: where a picture is (`relief` in `js/steps-kit.js`), its hollows are darkened and what stands out is bleached when the wall is made (`aged` in `js/steps-things.js`), for they look north and no sun ever draws them.
- **The standing wave** (`standing_wave.glb`, with its parts `wave`, `wave_floor` and `wave_end`): sculpted the same way, by `tools/vista/green/steps_wave.py`; its way down belongs to the Swallow.
- **The flight** (`flight.glb`): fourteen steps cut out of the sculpt of the island temple's stair, stretched to these measures (`props/fit.mjs`).

Everything else is there already: the region's green kit (`assets/world/green/`), the Lost Shore's rock, sand, leaves and water.

**What could get a proper generation once there are credits again:** the two carved walls and the Last Step, whose pictures are in `art/`, cut out and ready. They hold as they are; the slabs and the flight need none.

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

`gpu/steps-wild.js` is the place set in there, `js/steps-patch.js` its door, and one line in `gpu/wild/places.js` names it. It is no `Patch` of `gpu/wild/patch.js`: what that one does in one piece takes most of a second here, and he is walking meanwhile. Its head says where it meets the country, one by one: ground, sea, feet, leaves, lighter copies, rays, the Hermit, who wades.

- **When.** Asked for at 560 m (`FETCH` in `places.js`), one thing after the other: files, models, leaves, ground, lighter copies, shaders, sea, then set in. Two workers do the heavy part (`js/steps-worker.js`, `gpu/unbake.js`); the rest waits for the next picture after 4 to 24 ms. From the north path at 24 m/s it stood 274 m before he came. Who begins there (`?at=steps`) has all of it before the first picture.
- **What it gives**: `id` 'drowned steps', `at`, `half`, `box`, `what`, `state` (far, comes, waits, stands; broken), `step(p)`, `early()`, `closed(x,z,pad)`, `away(p)` (metres from its rim), `parts` (who throws a shadow), `copies(x,z)` (for the rays).
- **What it hangs on the page** once it stands: `land.ground, water, barred, under, hue`, and on `world.place` `slab, depth, sea, setTide, tides` in the page's own numbers. `slab` is undefined outside the place.
- **Inside its rim only its own ground can be walked on**: the way in is the path, which crosses the rim at plan `[-1690.4, 1280]`. Beside it he stands before the wood five metres inside the rim.
- **Whoever stirs the country's water in here stirs this sea** (`stirs`): his feet, the Hermit's, what falls in. Nobody has to know of it.
- **The Hermit** is among the country's packs; his numbers are `lone[0]` in `anchors.json`, in the plan `[-1598.4, 1330.1]`, his stone `[-1597, 1331]`.
- **The morning.** The open country begins at half past nine, with the sun before this camera; the place by itself has the early afternoon, with the sun behind it. So that slab and sand stay two things at that hour as well, the swell then breaks into sparks, as the country's own sea does, and wet stone and sand shine dull (`facing` in `gpu/wgsl/steps-sea.wgsl` and `gpu/steps-paint.js`).
- **The plan** (`design/world/world.json`, `stretches.json`) has the place as it is built. Over the last 22 m before its northern and its southern rim its sea floor runs out into the country's (`EVEN` in `plan.mjs`), and the beach goes on in one line.

## Who else is asked

- **Sound**: the sea is heard with the shore's voice. Nobody has recorded the breath's wind, out of a deep pipe; `place.tides.now` says when: `wind` 0 to 1, `pull` -1 out .. 1 in, `after` seconds since the last wave came up. In the open country nothing of the Last Step is heard at all yet: `js/steps-heard.js` speaks through the shore's voice (`MORE.shore`: `surge`, `drawBack`, `runUp`), and there the green region's is heard (`js/green-snd.js`, `world.place.snd`), which has no files for those three. The white birds have no voice either (`js/ear.js` has `tell('bird', ..)` for the court's vultures; a bird going up is `state` 'flies' with `t` near nought).
- **The Swallow** (`design/world/deep/BUILD.md`) begins under the standing wave: its door and all that lies below are Agent 154's (`js/wild/under.js`, `design/world/deep/UNDER-HANDOVER.md`). The shaft of the Last Step beside it stays what one looks into: three metres deep and dark.
