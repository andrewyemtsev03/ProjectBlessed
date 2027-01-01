# What the First Green needs

**56 NEW** things for the whole section: 15 models, 5 plants, 1 ground, 20 creatures (13 bodies, 7 coats and gear), 15 sounds. Everything else exists. Paths are under `game/vista/`. Sizes are length x height x depth in metres. All three rosters, as the owner decided.

**No dinosaurs here.** From the shore's folder nothing may be used that shows one: not `statue`, `plinth`, `gate`, `door`, `ribs`, `skull`, `kill`, `nest`, `egg`, `scored`, `bones`, and not `gateway`: a three-toed print is carved over its door. `stair` is plain blocks and may be used (I looked at the pictures of both).

**Everything is seen from above,** 50 degrees down, from 13 m above him. So heads, shoulders, tops, floors and shadows carry the detail; the underside and the foot do not.

**Before anything stands:** the shore's leaves, falls and roof of far trees are not in `world.html` yet (`js/wild/README.md`, "The finished places", 5). Piece 1 needs `js/shore-plants.js` and the plant shaders there. This is engine work, not an asset.

## Models: what stands there

| Name | | Where it is, or what to make | For |
|---|---|---|---|
| broad stair | EXISTS | `assets/shore/stair.glb` | the Sunk Stair, the Dry Stair, the Drowned Steps, the Steam Stair |
| fallen giant | EXISTS | `assets/shore/giant.glb` | the Fern Cut |
| rock spur, slab, boulder | EXISTS | `assets/shore/spur.glb` `assets/shore/slab.glb` `assets/shore/rock.glb` | the Three Teeth, stepping stones, everywhere |
| shelf, cliff, hollow wall | EXISTS | `assets/shore/shelf.glb` `assets/shore/cliff.glb` `assets/shore/hollow.glb` | the small falls, the cut wall, the White Falls, the Last Step |
| rock with a fall one walks behind | EXISTS | `assets/shore/grotto.glb` | the middle Fern Step |
| chest | EXISTS | `assets/shrine/chest.glb` | every hidden chest, by `js/roam-chest.js` |
| lantern | EXISTS | `assets/shrine/props/lantern.glb` | the camp, the inn, the stilt house |
| sheets of falling water | EXISTS | `gpu/shore-paint.js` | `falling`; the sheets are laid by `tools/vista/shore/falls.mjs`, new ones for each fall |
| `guardian` | NEW | the carvers' guardian, with the kit artist: a seated human figure in pale grey stone, 4.5 x 9 x 5, broad shoulders, hands on the knees, head a little bowed, a knot band round the brow, a shell in the lap; moss on the shoulders. Made so that it also stands headless: the head of the Green Gate is the one the Hermit wears, so both come from one sculpt. Seven places | pieces 1, 3 |
| `guardian_fallen` | NEW | the same kind of figure lying on its back in three pieces, 14 x 3 x 5: face to the sky, arms folded, the breaks clean and old. Once worn smooth under water, once with moss | pieces 1, 3 |
| `half_guardian` | NEW | a great head, one shoulder and one arm coming out of uncut rock, 8 x 6 x 5, chisel lines fanning round the face; turned round, the block shows a back and a foot | pieces 3, 5 |
| `waystone` | NEW | an upright slab, 1 x 2.4 x .6, edges worn round; on its face a carved hand pointing the way over a band of waves; lichen on its top. Four places | pieces 1, 2, 10 |
| `road_wall` | NEW | a low wall for the outer side of the road, 3 x .9 x .6 a piece, broken in places; reliefs of ferns, waves, shells and small figures hauling stone; and a square end post 2.5 m high with a shell on top | pieces 1, 2, 3 |
| `watch_floor` | NEW | a half-moon of relief slabs, 24 x .3 x 14: rings of waves, shells, a knot band and a ring of small human figures pulling one rope; a low broken rim wall on the round side as a second part, the middle shell as a third | pieces 1, 3, 6 |
| `bridge_span` | NEW | one arch and one pier of pale stone, 10.7 x 7 x 6, low parapets; the pier can be drawn out to 24 m. Nine make the Nine Arches, fourteen the Watchers' Walk | pieces 1, 2 |
| `sledge` | NEW | a wooden sledge, 11 x 1.5 x 5: two long beams, cross timbers, six rollers, four thick ropes running out 12 m over the ground. The same sledge with a bare slab carries the Foreman; there it must take a hit against rock | pieces 3, 5 |
| `scaffold` | NEW | poles lashed with rope, two planks high, a ladder, 4 x 5 x 2, open to the eye from above | pieces 3, 5 |
| `rock_door` | NEW | a doorway cut into pale rock, 12 x 7.3 x 6.4, the opening 4 x 3.5, the same measures as the gateway of the sea cave so that a tunnel fits both; over the lintel a knot band and one wave, at each side a small kneeling figure with its back to the rock | pieces 3, 9 |
| `camp_kit` | NEW | in one file: a round fire pit for hardening chisels, stone mauls, chisels and wedges in a row on a hide, a coil of rope, two baskets of stone chips | pieces 3, 5 |
| `leaf_roof` | NEW | a low open shelter: four crooked posts, a pitched roof of great dried fronds laid like tiles, 5 x 3.2 x 4, open work floor with two dressed blocks under it | piece 3 |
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

Full cards, in this order of making, in `creatures.md`. Thirteen bodies, the rest are coats and gear.

| Name | | What to make | For piece |
|---|---|---|---|
| `Tusk hogs` | NEW | **being made now.** A wild boar 1.9 m long, dark, a pale crest, long tusks | 1, 4, 9 |
| `Barn hogs` | NEW | a coat on it: smaller, grey-brown, no crest | 2 |
| `Haulers` | NEW | the masked man: broad, bent, plain white mask, leaf skirt, cord; comes in pairs with one rope. First try the bones and the walk of the Frozen Dead | 3, 1, 5 |
| `Rope men` | NEW | mask and gear on him: sling, crossed ropes, hooks | 3 |
| `The Quarry King` | NEW | a silver ape 4.6 m upright, with its block and rope | 3 |
| `The Foreman` | NEW | the giant man, 2.5 m: leaf cloak, wooden fan, staff, chain. Stands on `sledge` | 5 |
| `Bough apes` | NEW | a lean grey-brown ape 1.6 m high, on the King's bones, scaled | 6, 3 |
| `Shell divers` | NEW | gear on the masked man: clam shell 1.3 m, which breaks into three; a shell blade | 7 |
| `The Hermit` | NEW | a hermit crab 9 m across in a broken stone head; the face splits in two; soft back under it | 7 |
| `River otters` | NEW | a giant otter 3.4 m long, wet and dry | 4 |
| `Ford crabs` | NEW | a flat sand-coloured crab, shell 1.6 m wide | 7, 1, 10 |
| `Palm thieves` | NEW | a coat on it, scaled to 95 cm: higher, blue-black, rust edges; its own legs if the rig allows | 1 |
| `The Mason` | NEW | gear on the giant man: collar, cracked mask, maul | 9 |
| `The Night Hunter` | NEW | gear on the masked man: fern cloak, green mask, spear | 5 |
| `The Moss Sloth` | NEW | a ground sloth 5 m long with living moss on it | 4 |
| `The Sun Cat` | NEW | a lean tawny cat 3.2 m long | 9 |
| `Drowned watchmen` | NEW | a coat on `assets/skeleton/skeleton.glb`: grey skin, rags of a watch coat, a boat hook | 10 |
| `Glass wings` | NEW | a dragonfly, wings 2.6 m across, clear with dark veins | 7, 10 |
| `The Green Mantis` | NEW | a mantis 3.8 m high | 10 |
| `The Plated One` | NEW | a millipede 8 m long, forty plates, a row of them breaks off at each third | 10 |

No dinosaur may stand in for any of them on the mainland: until a body is there, the place stays empty, or `The Frozen Dead` stand in for a test. The dungeons need only the Drowned Carver besides; it is under the ground and not counted here.

## Sound: what he hears

| Name | | Where it is, or what to make | For |
|---|---|---|---|
| jungle, insects, gusts in leaves | EXISTS | `snd/place/shore/jungle_loop.mp3` `snd/place/shore/insects_loop.mp3` `snd/place/shore/leaf_gust_*` | everywhere under trees. not `far_call_*`: that is the island's |
| sea, surf, wading, rocks | EXISTS | `snd/place/shore/surf_loop.mp3` `snd/place/shore/surf_edge_loop.mp3` `snd/place/shore/run_up_*` `snd/place/shore/draw_back_*` `snd/place/shore/wade_slow_*` `snd/place/shore/rock_slap_*` `snd/place/shore/beach_wind_loop.mp3` | Strand, cove, Drowned Steps |
| small running water | EXISTS | `snd/place/shore/river_loop.mp3` `snd/place/shore/pools_loop.mp3` | Fern Steps, Nine Arches, fords |
| steps on stone, paving, earth, boards, rubble | EXISTS | `snd/steps/stone` `snd/steps/paving` `snd/steps/earth` `snd/steps/boards` `snd/steps/rubble` | everywhere; sand waits for the owner |
| `big_fall_loop` | NEW | a fall of forty metres from 100 m and from close by, two layers: a broad dark rush, and water striking rock; no hiss alone. The small falls use the near layer, quiet | pieces 4, 6; the glade on the island is silent for want of it too |
| `steps_leaves` | NEW | a boot on damp leaf litter and moss, 9 takes, soft, now and then a twig | piece 2 on; `snd/steps/earth` stands in |
| `hog voice` | NEW | grunt, hard warning snort, squeal cut short, hooves, two skulls meeting; real pigs | piece 1, 2 |
| `Watch voice` | NEW | no voice: breath in step, stamp, rope jumping tight and creaking, sling in the air, hook over stone, shell rim on ground, maul on rock, staff on stone, sledge beams, chain. One set for all six | piece 3 on |
| `ape voice` | NEW | low cough, rising hoot as the warning, palms on stone and bark, a stone let go; the King an octave lower, with block and rope and one roar | piece 3, 6 |
| `crab voice` | NEW | many dry feet, a claw closing, a shell rocking, sand sucking; for the Hermit a stone head dragged, water out of a hollow, the face splitting | piece 7, 1 |
| `otter voice` | NEW | wet snort, chattering growl, a body entering and leaving water | piece 4 |
| `sloth voice` | NEW | slow breath, a groan from the belly, claws through earth | piece 4 |
| `cat voice` | NEW | one sawing cough, grass parting, the leap; no roar | piece 9 |
| `dragonfly voice` | NEW | dry wings, a rattle that climbs, paper and glass; no hum, no tone | piece 7, 10 |
| `mantis voice` | NEW | a rustle as of reeds that stops, joints clicking | piece 10 |
| `millipede voice` | NEW | hundreds of feet like heavy rain, plates sliding | piece 10 |
| `watchman voice` | NEW | wet cloth, water out of a coat, a hook over stone | piece 10 |
| `steam_loop` | NEW | steam leaving the ground at three distances, uneven, with drops falling back; no whistle | piece 10 |
| `reeds_loop` | NEW | dry reeds moving against each other, a light wind, far water birds taking off once in a while | piece 10 |
