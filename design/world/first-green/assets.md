# What the First Green needs

**26 NEW** things for the whole section: 10 models, 5 plants, 1 ground, 3 creatures, 7 sounds. Piece 1 needs 3 of them. Everything else exists. Paths are under `game/vista/`. Sizes are length x height x depth in metres. NEW models are made the way the shore's were (`tools/vista/shore/props/`), one generation each.

**Before anything stands:** the shore's leaves, falls and roof of far trees are not in `world.html` yet (`js/wild/README.md`, "The finished places", 5). Piece 1 cannot be built without `js/shore-plants.js` and the plant shaders there. This is engine work, not an asset.

## Models: what stands there

| Name | | Where it is, or what to make | For |
|---|---|---|---|
| horned statue | EXISTS | `assets/shore/statue.glb` `assets/shore/plinth.glb` | the Green Gate, the Carved Road. Mossier than on the beach: tint, no second model. One with a horn taken off |
| broad stair | EXISTS | `assets/shore/stair.glb` | the Sunk Stair, the Dry Stair, the Drowned Steps, the Steam Stair |
| hewn gateway | EXISTS | `assets/shore/gateway.glb` | the Dry Stair, the tomb door |
| fallen giant | EXISTS | `assets/shore/giant.glb` | the Fern Cut |
| bleached tree | EXISTS | `assets/shore/wrack.glb` | the Strand, the cove |
| dead fish | EXISTS | `assets/shore/fish.glb` | the runners' meal on the Strand |
| rock spur, slab, boulder | EXISTS | `assets/shore/spur.glb` `assets/shore/slab.glb` `assets/shore/rock.glb` | the Three Teeth, stepping stones, everywhere |
| shelf, cliff, hollow wall | EXISTS | `assets/shore/shelf.glb` `assets/shore/cliff.glb` `assets/shore/hollow.glb` | the small falls, the cut wall, the White Falls, the Last Step |
| rock with a fall one walks behind | EXISTS | `assets/shore/grotto.glb` | the middle Fern Step |
| temple gate, arch | EXISTS | `assets/shore/gate.glb` `assets/shore/arch.glb` | the island only |
| chest | EXISTS | `assets/shrine/chest.glb` | every hidden chest, by `js/roam-chest.js` |
| lantern | EXISTS | `assets/shrine/props/lantern.glb` | the camp, the inn, the stilt house |
| sheets of falling water | EXISTS | `gpu/shore-paint.js` | `falling`; the sheets are laid by `tools/vista/shore/falls.mjs`, new ones for each fall |
| `waystone` | NEW | an upright slab of pale stone, 1 x 2.4 x .6, its edges worn round, in its face the sunk print of a three-toed foot as large as a shield, above it a small walking animal in relief; lichen on the north side. Five places | pieces 1, 2, 10 |
| `stone_longneck` | NEW | a long-necked dinosaur carved from one grey rock, 9 x 14 x 4, sitting, its neck straight up and its head turned to the sea; the tail runs into the ground, moss in the folds, one clean old crack round the neck | piece 1 |
| `stone_hunter` | NEW | a two-legged hunter in the style of the horned statue, 5 x 6 x 2.5, standing on a base that fits the plinth, jaws shut, small arms laid to the chest; strong legs and tail, no thin parts, so that it can also lie broken | piece 3 |
| `bridge_span` | NEW | one arch and one pier of an old stone bridge, 10.7 x 7 x 6, low parapets, a fisherman's iron ladder on the pier; nine in a row make the bridge | piece 2 |
| `leaf_roof` | NEW | a low open shelter: four crooked posts, a pitched roof of great dried fronds laid like tiles, 5 x 3.2 x 4, a raised bed of boughs under it | piece 3 |
| `camp_kit` | NEW | in one file: a dry round hearth, stone mauls, chisels and wedges laid in a row on a hide, a coil of rope, two leaf baskets, a water jar | piece 3 |
| `half_beast` | NEW | the head, shoulders and one foreleg of a horned dinosaur coming out of uncut rock, 8 x 6 x 5; chisel marks fresh on one side, its back a rough block that sinks into a bank. Turned round, the block side shows a second carving: a back and a tail | piece 5 |
| `raft` | NEW | in one file: a large raft half lashed, 9 x 2.5 x 6, with a stump of a mast, on four rollers; and a broken hull with bare ribs, 8 x 2.6 x 3.5; grey salt-dried wood, leaf rope | piece 7 |
| `warm_room` | NEW | a small round bath house of green-veined stone, 9 x 6 x 9, its dome whole, one low door, a bench round the inside | piece 10 |
| `stilt_house` | NEW | a one-room reed house on eight legs, 6 x 6 x 5, a ladder, an open door, a net over the rail | piece 10 |

## Plants: what grows there

| Name | | Where it is, or what to make | For |
|---|---|---|---|
| fern, tree fern, sago, cycad, broad bush, umbrella leaf, horsetail | EXISTS | `js/shore-plants.js` `assets/shore/leaf.avif` `assets/shore/trunk.glb` | all groups of `stretches.json` are made of these |
| old tree and its crown | EXISTS | `assets/shore/oldtree.glb` `js/shore-plants.js` | the roof of the jungle; deeper than 25 m from a way, crowns without trunks |
| `moss_grass` | NEW | short soft turf: blades a hand high in small curved tufts, fresh green with some yellow, moss between them; no meadow flowers | pieces 1 and on: every glade |
| `fig` | NEW | a strangler fig, 16 x 24 x 16: a trunk like a bundle of ropes, hollow at the foot so that a chest and a man fit in, roots as thick as a body running out 8 m on all sides and over stone; one root, cut off, as a second part for plinths | piece 3 |
| `mangrove` | NEW | a mangrove 9 m high on an arched cage of roots 4 m wide and 2 m high, small leathery leaves, a tide mark on the roots | piece 7 |
| `great_fig` | NEW | the Lone Fig, 70 x 62 x 70: its own model, trunk 14 m thick with a stair worn into it, hanging roots like columns, the platform of the inn 12 m up with a plank roof and lamps | piece 9 |
| `reed` | NEW | a clump of reeds 3.5 to 4 m high, green below, straw-coloured above, feathered heads; stands in water | piece 10 |

## Ground: what he walks on

| Name | | Where it is, or what to make | For |
|---|---|---|---|
| turf, earth, sand, rock, wood floor, shingle | EXISTS | `assets/world/grounds.avif` `assets/world/groundsn.avif` | the six of `js/wild/kinds.js` |
| the shore's fine sand with its ripples, pebbles, leaf litter, black earth, worn rock | EXISTS | `assets/shore/relief.avif` `assets/shore/ripple.avif` `assets/shore/shingle.avif` `assets/shore/litter.avif` `assets/shore/humus.avif` `assets/shore/shelf.avif` | hand-made ground (patches) |
| `paving_moss` | NEW | the temple road: irregular pale slabs .6 to 1.4 m, worn hollow in the middle, moss and small ferns in the joints, some tipped; 4 m square, with height; fades to single slabs in earth | piece 3; single slabs already from piece 1 |

## Creatures: who lives there

| Name | | Where it is, or what to make | For |
|---|---|---|---|
| Carrion runner | EXISTS | `assets/shore/foes/runner/runner.glb` | the easy packs |
| Surf stalker | EXISTS | `assets/shore/foes/stalker/stalker.glb` | Strand, cove, Drowned Steps, reeds |
| Cliff flyer | EXISTS | `assets/shore/foes/flyer/flyer.glb` | stands in for the gliders until they have their coat |
| Club-tail | EXISTS | `assets/shore/foes/clubtail/clubtail.glb` | the Yard |
| Tyrant | EXISTS | `assets/shore/foes/tyrant/tyrant.glb` | the island only |
| `Canopy gliders` | NEW | a coat on the Cliff flyer: moss-green and bark-brown feathers, a fan at the end of the tail, feathered fore-wings with the claws free, eyes amber; two added moves, letting go of a trunk and climbing back up it | pieces 3, 6 |
| `Barn hogs` | NEW | a body: a half-wild pig 1.5 m long and .9 high, bristled grey-brown hide with mud to the belly, short tusks, heavy in front; slow to turn | piece 2; runners stand in |
| `Drowned watchmen` | NEW | a coat on `assets/skeleton/skeleton.glb`: swollen grey skin over the bones, rags of a city watch coat, a boat hook 2.5 m long | piece 10 |

The dungeons need three more coats (Blind runners, Feathered hunters, the Drowned Carver). They are under the ground and not counted here.

## Sound: what he hears

| Name | | Where it is, or what to make | For |
|---|---|---|---|
| jungle, insects, gusts in leaves, calls from far off | EXISTS | `snd/place/shore/jungle_loop.mp3` `snd/place/shore/insects_loop.mp3` `snd/place/shore/leaf_gust_*` `snd/place/shore/far_call_*` | everywhere under trees. `far_call` only from danger 3 on |
| sea, surf, wading, rocks | EXISTS | `snd/place/shore/surf_loop.mp3` `snd/place/shore/surf_edge_loop.mp3` `snd/place/shore/run_up_*` `snd/place/shore/draw_back_*` `snd/place/shore/wade_slow_*` `snd/place/shore/rock_slap_*` `snd/place/shore/beach_wind_loop.mp3` | Strand, cove, Drowned Steps |
| small running water | EXISTS | `snd/place/shore/river_loop.mp3` `snd/place/shore/pools_loop.mp3` | Fern Steps, Nine Arches, fords |
| steps on stone, paving, earth, boards, rubble | EXISTS | `snd/steps/stone` `snd/steps/paving` `snd/steps/earth` `snd/steps/boards` `snd/steps/rubble` | everywhere; sand waits for the owner |
| the five dinosaurs | EXISTS | `snd/fight/shore/runner-*` `snd/fight/shore/surf-*` `snd/fight/shore/flyer-*` `snd/fight/shore/club-*` `snd/fight/shore/tyrant-*` | |
| `big_fall_loop` | NEW | a fall of forty metres from 100 m and from close by, two layers: a broad dark rush, and water striking rock; no hiss alone. The small falls use the near layer, quiet | pieces 4, 6; the glade on the island is silent for want of it too |
| `steps_leaves` | NEW | a boot on damp leaf litter and moss, 9 takes, soft, now and then a twig | piece 2 on; `snd/steps/earth` stands in |
| `glider voice` | NEW | claws letting go of bark, feathers opening, a short dry rattle as the warning, claws climbing; 3 takes each, recordings of real birds | pieces 3, 6 |
| `hog voice` | NEW | grunt, warning snort, squeal cut short, body falling; real pigs, 3 to 5 takes each | piece 2 |
| `watchman voice` | NEW | wet cloth, water running out of a coat, a hook dragged over stone, bones under wet skin; no voice | piece 10 |
| `steam_loop` | NEW | steam leaving the ground at three distances, uneven, with drops falling back; no whistle | piece 10 |
| `reeds_loop` | NEW | dry reeds moving against each other, a light wind, far water birds taking off once in a while | piece 10 |
