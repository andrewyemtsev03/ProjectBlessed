# The open country in the game's own renderer

`world.html` (code: `gpu/wild/`, `js/wild/`). The plan of the world, walked with the light, shadows, air, water and film of the Lost Shore, on ground that is fetched round him. The grey page (`grey.html`) stays the tool for planning; both read the same `assets/world/grey.*`.

    world.html             his life begins between the lift and the hearth hall, in the same first picture as the town's own page (`START` in `gpu/wild/town.js` and `first` in `SPOTS` of `eye.js` say the same as `FIRST` in `js/place-town.js`: change all three), half past nine on a clear morning
    world.html?at=gate     lift gate road green walk shore camp, or x,z in metres of the plan. gate: outside the Shore Gate, where the page began before the town was joined
    ?town=0                without the town
    ?patch=1               with the small test place set into the ground beside the Carved Road, without the town (it lies where the gate is now)
    ?dev=1                 the read-out and its keys
    keys                   those of the fights (WASD Shift Space, both clicks, E, Q relic, middle click bag, L tree, P pause), wheel, 1 to 8 jump (1 the lift, 2 outside the Shore Gate, 8 the Drowned Steps), N hour, T stop the hour, X quality, M sound, H hide, shift G times of the card. U: the low look with horizon and sky, ONLY for building (there right button, comma and full stop turn it)

## What goes along with him

| | round him | file |
|---|---|---|
| ground | 160 m squares on a 2.5 m net, rougher and larger with the distance, to the edge of the plan | `squares.js`, `worker.js` |
| sun's shadows | fine 54 x 48 m in steps of 4 m, wide 224 m in steps of 16 m | `gpu/wild/sun.js` |
| light that comes back from the ground | 43 x 14 x 43 m, a point every 1.2 m, in steps of 4.8 m; beyond it sky and the mean colour of the ground | `gpu/wild/probes.js` |
| what stands on it | squares of 160 m: in at 300 m, out at 360 m (those with something in `far`: 470 and 530); each model in four lengths of its list of triangles. A model's file is fetched when the first square that has it comes, the nearest first, one being made at a time; before the first picture only what stands within 60 m of him (`AT_ONCE`). So a new model costs the start nothing unless it stands where he begins | `gpu/wild/dress.js`, `dresser.js`, `dress/` |
| leaves | drawn from 655,360 places on the card, thinned with the distance from 95 m, none beyond 560 m | `gpu/wild/leaves.js` |
| grass | tufts set by the card round him (30 m at High), where the stretch's `grass` says | `gpu/wild/grass.js` |
| water | waves and foam in 288 m, its surface in 2.3 km, the sea (height 0) everywhere | `gpu/wild/sea.js` |
| haze | near: counted from the ground under him. far: thins with the height over the sea | `gpu/wgsl/wild-haze.wgsl`, `FAR` in `gpu/wild/wild.js` |
| what he hears under his boots | `under` in `land.js`: slab, earth, leaves, mud, sand, water; on the road stone by stone, by the same sums as the picture. `place.js` gives it the ear's names (design/GREEN-SOUNDS.md) | `tread.js` |
| camera | isometric, the game's own (50 degrees down, 17.3 m, up the screen is south-west): `VIEWS.wild` in `js/views.js`; places with their own view: `SPOTS` in `eye.js`, the round floor over the sea (only while he stands still) and the town, whose own view runs over into this one from the last houses to the end of the gate's slabs (90 to 116 m from the lift) | `eye.js` |

**Shaders.** Where the open country needs something said another way than a shared shader says it, it has a file of its own, `gpu/wgsl/wild-*.wgsl`, and `OWN` in `gpu/wild/wild.js` gives that out under the shared one's name (`g.alias`). Its sea, sky, waves and wake are its own files too, so the shore's may change freely. Never search for a line in another topic's shader and replace it: that took the page down once.

**The Lost Shore from afar.** What he sees from the Watchers' Terrace is a picture of the island, not the place: `gpu/wild/isle.js` (roof of crowns, old trees, palms, the flyers; lists at its top, by hand) on the plan's ground, whose sand and wood stand in `ground` of `carved-road.js`. Surf, reef, depth, swell and glitter beyond some hundred metres are `gpu/wgsl/wild-far.wgsl`, fed by the wide picture of the water (`worker.js`, `wide`); the reef belongs to the island alone, the surf to every beach. Under the game's own look none of it is drawn. Nearer than 235 m to its middle the crowns are not shown: there the island itself has to be, and when it is set in, `isle.js` and its lines in `main.js` go.

Bounced light is one of these copies: `wild-gi.wgsl` is `gi.wgsl` plus the change at the edge of the points (without it far trunks had a pale foot). If the shared file gets better, carry it over by hand.

Numbers of the page count from `NOUGHT` (`gpu/wild/main.js`), not from the plan's nought: here = plan - NOUGHT. Heights are never shifted, 0 is the sea. NOUGHT is the middle of the Lost Shore.

## The fight, and who lives there

The page plays the fight of `gpu-fight.html`: the same files, chosen by its import map and its list of scripts. `js/wild/fight.js` joins them to a country without an end, and only what has to be said differently is ours:

- `js/wild/footing.js`: where one can stand, and ways round things, asked of the land and the dressing instead of a net over a whole place. What stops him, what stops a hog and what stops a walker without a fight is the one rule in `js/grey/walker.js`.
- `js/wild/packs.js`: the packs of the build sheet (`dress/sheet.js`, `packs`). The animal is fetched at 220 m, its pack is there at 150 m and gone again at 190. The dead stay dead and a cleared ground stays empty for as long as the page is open. He wakes at the nearest jump spot that lies 24 m off from every pack.
- **Who stands alone** (`ALONE` in `js/roam-places.js`, `js/roam-lone.js`): the Quarry King. `packs.js` makes his body once, when he comes within 220 m, hidden until every shader of it is ready; it stays for as long as the page is open, and beyond 190 m it is only not drawn. `yaw` in the list's `packs` says which way he looks as he waits. Who is too large for the country's view has his own while he fights: `GREAT` in `eye.js`.
- **The Foreman** (`yard_foreman`, called `foreman`) at the Carvers' Yard: 21 m round [-308, 1856] stay level and free but for the four dressed blocks he is led into.
- **Chests**: `chests:[{id, at, yaw, after, word, gold, chance}]` in a stretch's file. `packs.js` makes them (js/roam-chest.js) when he first comes within 220 m of one. `after`: the id of the lone one whose death opens it, `word`: what stands there until then.
- **A new kind**: its line in `KINDS` (`js/roam-places.js`), and its name on the sheet in `WHO` (`packs.js`). Kinds that do not exist yet leave their spots empty.
- **One pack otherwise than the sheet has it**: a line in the stretch's file, `packs:{road_hogs:{at:[x,z],r:5,size:3}}`, or `null` for none; `true` for one of the sheet on ground that is not dressed yet.
- **Bough apes** climb what the list's `packs` calls `trees`: [x, z, how thick, how high, how far it leans to x and to z with every metre]. In `carved-road.js` the tree ferns themselves and what the apes are told of them come from one list (`CLIMB`). Trunks up the picture from their ground, so that the eye sees who sits there; 3 m of even ground round each.
- **Haulers** come in pairs with a rope: an even size, some 14 m of level ground. `ties` and `frees` in `packs.js` give each pack its ropes as it comes and take them back.
- **Rope men** have a sling and hook each (`lines` of their herd), brought in with their own man. Some 12 m of even ground without stones; less than 14 m from a pack of Haulers they wake as one watch: `carved_ropes` and `carved_haulers`.
- `gpu/wild/floor.js`: the ground on which clods, sparks and blood come to lie, 48 m round him.
- The relic that stamps up the ground is not to be found here: `gpu/relic-stomp.js` has no ground of ours yet.

## What kind of ground lies where

Six materials (turf, earth, sand, rock, floor of a wood, shingle: `tools/vista/world/grounds.mjs`). `LANDS` and `COVERS` in `kinds.js` say how much of each a land of the plan has; ways, beaches, river beds and steep rock follow from the ground by themselves (`gpu/wild/ground.js`). Change a number there, and card, bounced light and footsteps follow.

## Dressing a stretch: what stands where

`js/wild/dress/carved-road.js` is the list for the Carved Road, from the town gate to the sea. Everything large is a line in it. **To add a tree**: find `things`, write a line, reload the page. Nothing has to be baked.

    ['oak',58,16,{s:1.15}]         58 m along the road from its beginning, 16 m to the right of it, 1.15 times its size
    ['fir',372,-15]                a minus is to the left, for who walks from the gate to the sea
    ['way',16,5,{turn:-90}]        turned, in degrees; 0 lies along the road. Left out: any way round
    ['rock','at',-1210,905,{}]     after 'at': metres of the plan. This one stands wherever the road may go

- **The build sheet.** From the Shore Gate to the end of the Strand (metre 1597) what is large comes from `design/world/first-green/stretches.json`. `node tools/vista/world/sheet.mjs` writes it to `dress/sheet.js`; `sheet:['arches','ferncut','greengate','turn','strand']` in the list says which of its stretches stand. Metres count from the Shore Gate, as in the sheet.
  - `dress/groups.js`: how each of its groups (canopy, fernbank, cycads, lowfern ...) is laid, by hand, as the player sees it: to the right, up the picture. What would grow on slabs is left out.
  - `groups:{'canopy -500,1112':{s:.8}}`: one of them laid otherwise, or `null` for not at all.
  - `more:[['cycads',-505,1186]]`: groups of the list's own, written as the sheet writes them.
  - `marks:{guard_west:[['watcher',0,0,{s:2.8}]]}`: what a landmark is made of, in metres from its middle. **When a model of the region's kit is in**: a line in `kit.js`, `kit.mjs`, and its name here; nothing else changes.
  - Packs and chests are in `sheet.js` with their places (packs: above); of the chests the yard's (`chests` in `carvers-yard.js`), the fig's (`court.js`: now beside the right guardian, in the sun) and the ledge's at the White Falls (`falls.js`) stand so far. No dinosaur may stand in.
- **It is seen from above.** The picture shows some 12 m before him and 10 m to each side, so what counts is the floor and what stands within 15 m. Nothing is see-through: after adding something tall run `node --no-warnings tools/vista/world/hides.mjs`; it says where he would be covered on the road, for how long and by which line. Great trees (jungle) carry their crowns over the eye, only trunk, roots and shade are seen; oaks, firs and poplars have theirs lower and belong beside the road or up the screen from it.
- **No dinosaur in any form on the mainland**, no track, no relief, no statue: they belong to the island. The road's carvings are ferns, waves, knots and a shell; its guardians are human and look to the sea.
- **Groups** (`bank`, `cycads`, `great`, `bush`, `low`, `row`, `wall` at the head of the file): five or six lines under one name, `...bank(1046,-9.2)`.
- **Kinds that grow** (`dress/grow.js`): oak, poplar, fir, jungle, young; cycad, treefern, fern, sago, umbrella, broad, reeds, dry. **Models** (`dress/kit.js`): rock, rockfall, slab, spur, giant, way, kerb_a b c, fence_a b, wattle, cart, hay, sheaf, wall_a b, stub, drum, shaft, pillar, parapet, blocks, ruin, watcher (the robed guardian).
- **The region's own stone** (`assets/world/green/`, placing in its `kit.json`): `guardian`, `waystone`, `road_wall` and so on, by their names. Low walls are written as a row of letters: `...wall(434,-5.4,'ifwpb..fw')` from metre 434 on, f ferns, w waves, p people, b broken, i post, . gap.
- `level` how high it stands whatever the ground is, `face` which way it looks in degrees of the plan (0 south, 90 east, 135 to the eye), `top` (jungle) how high its crown may reach.
- `s` how large, `turn` which way, `y` metres higher or lower, `h` and `r` height and width of a tree's or bush's leaves. Trunks, rocks, walls and fences stop him by themselves (`solid` in the kit); bushes and ferns do not. `solid` may be a list, for posts under a roof or the pieces of a camp.
- **Areas** are drawn by hand in one of three ways: `band:[from,to,left,right]` along the road, `spot:[along,beside,radius]`, or `ring:[[x,z],...]` in metres of the plan. `grass` (how thick, high, dry, how many flowers; the later line lies over the earlier), `ground` (another cover from `kinds.js`; the picture it is drawn into has a point every 7 m, and its edge runs out over ten and more, with `sharp:true` over seven: a small place has to reach some six metres farther than it is to be seen), `paving` (how whole the slabs are, from metre to metre). The slabs lie in the road's own direction, with a row of carved border stones along both edges (`slabs()` in `dress/plan.js`, `SLABS` and the carvings in `gpu/wild/ground.js`); only the first of `STRETCHES` has them so far.
- **`raised`**: a walk of stone that leaves the road level while the land falls away under it, with a round carved floor at its end: the Watchers' Walk. It is part of the land (`js/wild/soil.js`: `raise`, `deck`), nobody steps over its edge, and it needs no bake. The grey page does not have it, nor does `design/world/world.json` yet.
  - With `along:[from,to,height]` instead of an end it is a piece of the road itself that lies level (the Nine Arches, metres 228 to 350).
  - **`open:{from,to,half}`: between these metres it is a bridge with real arches.** The land under it stays as it is, the deck is a second floor over it (`soil.js`: `over`). Who is up there and who is below the page decides by how high he stands (`land.js`); he can walk through under it, and only there do its piers stop him. `half`: half its clear width. Its models are lines of their own: `['arch',m,0,{turn:-90,level:15,len:.9,wide:1.25}]`, one for each span, and the piers under it are set as far down as the land lies.
  - `instead`: the plan's way it replaces, so that no earth is heaped up for it. `valley:{from,to,soft,wide,deep}`: a ridge of the plan under it is taken out, from side to side. `end.face`, `back`: a half round floor; `end.floor`: the floor is a model that stands so many metres above the ground (`painted:0`: none is painted there); `end.more`: further round places beside it.
- **`brooks`**: shallow water of the list's own, as a line of points with a width (the brook in the Fern Cut). **`level`**: round places made flat (`at`, `r`, `y`, `soft`), such as the meadow in the bend. Both are cut into the land when the page opens and need no bake; the grey page does not have them.
- **`humps`**: uneven ground, `{line:[[m,beside],...],r,h}`: a bank of `h` metres (minus: a hollow) that runs out `r` metres from its line; one point is a round one. Keep `beside` minus `r` at 4.4 or more, or it reaches the slabs. A point may be `['at',x,z]` too: the ledges and shoals under the terrace are such humps on the sea's floor (then run `coast.mjs`, and the surf runs round them; cover `reef` keeps the sand off). Like `level` it needs no bake and the grey page does not have it.
- **`torn`**: bare earth, `{line:[[m,beside],...],half}`: dug up or trodden, drawn with a brush `half` metres wide to each side. Up to .9 a furrow or a track; from 1.5 on its middle is wet mud, a wallow. Grass stays out of it by itself.
- **High grass stands in tussocks** from about .5 m on (`high`; `gpu/wgsl/wild-grass-cull.wgsl`), below that it is a lawn. `drift(m,beside,r,high,dry,flowers,long)`, `weeds(m,beside,s)` and `cairn(m,beside,s)` in `carved-road.js` are what an open meadow is made of.
- **`steps`**: stones on which he crosses water, `[x,z,how high he stands,how wide]`; the models `step_stone`, `_b`, `_c`, `_d` stand with their 0 on the water (`level`), he .22 above it.
- `solid:false` on a thing lets him walk through or over it (stepping stones).
- **`shore`**, **`stairs`**: a beach shaped by hand along a line of the sea (flat sand, shallows he can wade; a third number at a point: over how many times `sand` it goes up to the plan's ground; `troughs:[{line,half,soft,y}]`: a flat floor in the water, which the Shell divers need: .58 m in the Cove, they go under from .5 m on), and the ground under the temple's stair so that he walks up it (`js/wild/soil.js`: `beach`, `stair`). After a changed shore line run `coast.mjs`.
- **A fall over a ledge of rock** (`falls.js`: `LEDGE`, `EDGE`): the model is `falls_lip`; `POUR` and `SHELF` are its notches and shelves, out of `kit.json`. `over(L)` gives the falling sheets, `stands(L)` the water on the shelves (`pools` of a bank: [how high, ring]), `beats(L)` where it turns white. The river's line drops a hand before the edge, under the rock. `bank(kind, z, side, off, {sink})` lays a piece of bank along the river, turned with it.
- **The eye** (`js/wild/eye.js`): `ahead: [x, z]` puts the picture's middle so many metres before him; `within` names the wider place a view grows out of.
- **`far`**: like `things`, for what is seen over the water from a long way off: the wood on the island's near shore. Take it out when the Lost Shore itself is set in.
- **`spread`** is the only rule that sets plants by itself: ferns and low bushes, `every` so many metres inside such an area, a `share` of them, never on a way, never inside `not`. Nothing large goes in there. With `drift` it comes in broad masses with bare floor between them, so many metres from one to the next.
- **`beds`**: the fern of the deep jungle, each drift laid by hand: `[metres along, beside, half as long, half as wide, turned, {of, s, gap}]` or `['at', x, z, ...]`; `of`: fern, leaf, sago, moss (`groups.js`: bed). Tall in the middle, small at a ragged edge, never on a way or a floor of slabs.
- **`keep`**: `[x, z, metres]`, ground on which neither `beds` nor `spread` set anything: who lives there needs it.
- **`wood:true`** on an entry of `floors`: he walks on planks there. `land.under` says `wood` for it and for every `decks`, and the ear is told `boards` (`place.js`).
- **`decks`**: what lies in the water and is walked on, such as the moored raft in the Cove: `{at, face, y, deck:[x0,x1,z0,z1], logs:[half x, half z, y], ramp:{foot, head, half}}` in the model's own metres (`soil.js`: `over`). In a `shore` line the fourth number at a point is how wide the flat sand is there.
- **`thicket`** (`dress/thicket.js`): a line along which the wood is so dense that nobody goes through: it is planted five rows deep and stops him (`soil.js`: `barred`). Every dressed stretch in the wood should be closed to both sides by one, or by cliff and sea: beyond it nothing is laid out. So far: the north path from the Honeywater to the Drowned Steps. `over` leaves a gap for a road whose own stretch is not laid out yet; there a fallen trunk lies on it (the falls' way and the Steam Stair, both in `cove.js`): whoever lays those out takes trunk and gap away and opens the line.
- **Ground in the deep jungle** is `shade` (litter, wet earth, hardly a blade) and, where a little sun falls, `mossy`; `clearing` and `moss` are turf and look like lawn from above.
- **Another stretch**: copy the file, give it its own `id`, `way` (a name or an id in `grey.json`) and `long`, and put it into `STRETCHES` in `dress/plan.js`.
- **The edge of the jungle** is written like the walls, a letter a plant: `...hem(1150,-8.3,'BTFByF')` from metre 1150 on, 8.3 m to the left, one every 1.6 m; the letters are at `HEM` in `carved-road.js`. On the right of the road stands what throws its shade on the slabs (T 8 to 11 m off, L 12 to 15, g 14 to 24), on the eye's side only low things.
- **The kit's plants**: `treefern-8`, `treefern-12`, `cycad-2`, `cycad-3` (`crown` in `kit.js`: leaflets that sway and throw the shade of leaflets). `treefern` is the small one, 3 m high.
- **Never on the mainland**: what shows a dinosaur or its claws (`shore/scored`, `gateway` and the others named in `design/world/first-green/assets.md`).
- **The Carvers' Yard** is a stretch of its own, `dress/carvers-yard.js`, written as the picture shows it: `y(kind,u,v)` is u metres to the right and v up the picture from the middle of the floor. Its floor is the cover `chips`, over which a track is only faintly drawn. Nineteen metres round the middle stay free for the Foreman and his sledge.
- **What one still sees of a high thing.** The picture's upper edge looks down at 32 degrees: of something 4 m high he sees the top from 4 m before it, of something 6 m high only beside it. So a carved face lies or is sunk, no higher than four metres.
- **For the carvers' camp** (`sledge`, `sledge_ropes`, `rock_door`, `half_guardian`; `rock_door` stands at the foot of the Dry Stair): carved faces look toward +z, the sledge's front is +x. A load sits on the `sledge` at y 1.35: `half_guardian` at s .75 is the camp's landmark, `block` the Foreman's. `sledge_ropes` takes the sledge's place and turn, on level ground. `rock_door` has two solid shapes in its `kit.json`, one each side of the passage, and its grassy top runs into a slope.
- **A model that is not made yet** has `maybe:'another kind'` in `kit.js` (none at the moment): that kind stands for it. When its file is in `assets/world/green/<name>/<name>.glb`, run `kit.mjs` and it is used; nothing else changes.
- **Another model**: a line in `kit.js` with a file that is already under `assets/`, then `kit.mjs` (below).
- **Its floor as it was worked** is `dress/quarry.js`: the great opening right of the sledge's grooves, one row of wedge holes and one chisel line, each a line of numbers across (`b`) and along (`a`) the grooves. The grooves themselves, three small beds, the bored lines and the drawn blocks are models of the kit (`rock_track`, `cut_bed`, `wedge_line`, `mason_marks`). `gpu/wild/hewn.js` paints it (`quarry`): nothing of it stands up. `sq(kind,b,a)` in the yard's list sets a thing square to it.
- **Made by hand in code** (`tools/vista/world/works.mjs` writes `assets/world/works.glb`): chip heaps, wedges, levers, chopping block, the bar with cloths and masks, jars, the camp's coals, the Dry Stair. `made:{of:'chips'}` in `kit.js` says which paint of `hewn.js` they wear: hewn, chips, wood, iron, linen, clay, mask, coals.
- **`pits`** (`camp.js`: `PIT`): a stair cut down into the ground. `js/wild/soil.js` lowers his feet step by step, `worker.js` leaves the country's corners out of the hole, the model is its walls. `at` has to lie on the 2.5 m net. The Dry Stair goes 6.4 m down to a shut door: when the Carvers' Deep is joined, `dry_door` goes and its way in begins there.
- **The camp's fire** is `gpu/wild/hearth.js`, at `FIRE` in `camp.js`: flames, light and embers within 46 m of him, smoke within 170.
- **`bare`**: rings in which no group, drift or hem sets a plant of its own (the trodden ground before the camp); what is a line in `things` stays.
- **The set pieces of the two fights** (`king_*`, `chip_heap_l`, `roller_stack`, `split_block`, `block_rollers`, `sledge_lashing`): `king_scar*` lie on the carved floor .03 over its `level`, `king_groove*` in the road .05 under it, or their edge stands up like a plinth. `yard_ground` and `_b` are patches of real chips: they lie at 0 on level ground, never lifted (their edge has to go under), and throw no shadow; `chip_heap_s` he steps over, `_m` and `_l` stop him and stay outside the Foreman's 21 m. `sledge_track*` (the track worn into chips, every 6.00 m times its size) is whole too, but not used here: this yard's sledge runs in rock. `rock_track` lies every 7.98 m instead of 8.00, two centimetres over the next.
- **The Quarry King's court** is `dress/court.js`, and with it the way round him; the camp is `dress/camp.js`. Both are laid as the picture shows them (u to the right, v up it) and `carved-road.js` takes them in. 11 m round the middle of the court stay bare, its two guardians stay solid and nothing may hang there lower than 8 m.
- **The Wet Cliffs and the White Falls** (north path, metres 0 to 720) are `dress/falls.js`; its head tells the stretch metre by metre. What falls and foams is listed there as well: `FALLS` (high, torn to spray: the town's sheets of water), `STEPS` (thin strands beside them), `WHITE` (where it strikes the sea), `STEAM` (thin veils off the warm stones), `MIST` (over each step and the gorge), `BOW`. The steps of the river itself are not in these lists: they come from its line (next point but one). In the gorge the eye goes back and a little lower (`falls` in `js/wild/eye.js`). `gpu/wild/falls.js` and `gpu/wgsl/wild-falls.wgsl` draw it, each only from near. On the nose the eye goes back and turns (`lip` in `js/wild/eye.js`), for from the ordinary place one cannot look down a cliff.
- **Running water** (`js/wild/stream.js`; its head says how a line is written): `banks` in a stretch are lines down the water, each point with its height, the metres to either bank, the depth and how steep each bank is; the bed is cut into the land from them, in the game and on the grey page alike. Keep the bank toward the eye gentle (up to .9): the net of the land is 2.5 m, and a steep near bank shows it as teeth. Stones of the dressing that stand in water part the current by themselves: cushion before them, wake behind. A worker draws how the water goes round him (`flow`, a picture of 112 m), `gpu/wild/sea.js` and `wild-sea.wgsl` paint with it; this holds for every river and brook of the open country. Two heights that differ more than their distance are a step: white, and calm again after some 10 to 15 m.
- **Standing water**: `still: true` on a brook of `banks`: it hardly goes, is green-brown, and has no white rim: **`foam`**, 0 to 1 on any line of `banks`, says how white the water may be of its own (left out: 0 for `still`, 1 for what runs; where a fall strikes, `strikes`, it is white all the same). Its bed is sand where the ground round it is `sand` or `silt` (kinds.js), otherwise shingle. The borders of `ground` areas wander by up to some 15 m (gpu/wild/ground.js, push): what must be there exactly is `torn`, `banks` or a model.
- **The grounds of the shore kinds**: `dress/fords.js`, the ford of the Slow Water (a lane of standing water, `still:true`, in a marsh, ground `mire`: black mud, reeds drawn stand by stand in `STANDS`), and `dress/cove.js`, the Raftmakers' Cove (north path, metres 720 to 1200: the works, the tide line, Ford crabs and Shell divers). The Palm thieves are `strand_thieves` in `carved-road.js`, within twelve metres of the water, for farther up the sand they turn back. A diver's shell is fetched with him (`packs.js`). `place.water(x,z)` (metres to the water's edge, + on land) and `place.depth(x,z)` are there for every animal of the country (`land.js`: `shore`, `deep`).
- **The Slow Water** is `dress/slow-water.js`. Its lanes need no fence: reeds stand where the water is deeper than he wades (`DEEP`, `LIMITS.wade`), he walks on pale bars of the bed (`BARS`, given out as `shoals`), and `high()` lets the reeds between him and the eye grow only as fast as the eye's own line climbs, so he is never covered above the knee. A new lane is one line in `BARS`: reeds, clear water (`warm`) and ground follow. It stands before the ford in `STRETCHES`, for the card keeps one picture of grass at a time and this one carries the ford's own in it. Grounds for who lives there are in `DELTA`, with size and depth of water. `up:[x,y,z]` on a thing leans it (the milestones).
- **The halls on the town's square** (`gpu/wild/town.js`): their floors come from `FLOORS` in `gpu/town-bridge.js`; a hall added there can be walked into here as well. The shadows of cloth, signs and ropes are those of `gpu/town-sway.js`.
- **Water a stretch may change**, no bake but `coast.mjs` where it meets the sea: `banks` (a river or brook drawn by hand, in place of the last piece of a plan river or as a brook of its own: see below), `warm` (`[x,z,radius,how much]`: cloudy water, crust and algae at the waterline), `strikes` (where a fall comes down into it: white water, thinning out downstream), `spray` (rings in which rock is wet and dark), `fords` (`[from,to]`: no dam of earth under the way there), `shoals` (`line`, `half`, `y`: a bed he can wade), `free` (rings in which the plan's cliff line does not stop him: then the ground itself must be safe there).
- **Wet rock**: covers `wetrock` and `mossrock`. The eighth number of a cover says how wet it lies; it darkens and shines in tongues (`gpu/wild/ground.js`: soak).
- **The step stones** `warm_stone`, `_b`, `_c`, `_d` are the pale ones of the Warm Stones.
- **A floor of stone** (`floors` in a list: middle, radius, height, and the metres of the road it stands in for): he walks on it at that height, the road's own paving stops there, and `under` answers slab. `scored` in the kit grinds old tracks into a model's carving.
- **The meadow** between the gate and the Nine Arches has a list of its own, `js/wild/dress/meadow.js`, which `carved-road.js` takes in: field walls, hay, wallow, old stones, and `drift(m,beside,'abcy')`, a letter a tuft (a to d grasses, y yarrow, k knapweed, g agrimony). Its seven grasses are one file, `meadow.glb`, so that they share their picture.
- **A light form for the distance, made by hand**: `afar:['great_raft_far',35]` in the line of the heavy model: beyond 35 m from the eye that other model is drawn in its place, same spot, turn and size. The light one is an entry of its own with `shade:false` and is never written into a stretch. Good for heavy pieces: reeds, a great raft. The eye stands 17 m from him and sees the ground to about 25 m, so a light form only shows over a slope that falls away, or where the view is lifted.
- **More words in `kit.js`**: `node` (only that part of a file), `tint` (times its colour), `sway` (height in metres of what the wind moves), `far` (metres at which it gets simpler, the last one: gone), `thin` (how much leaf a point of the picture needs to be drawn), `shade:false` (throws no shadow) or `shade:{leaves:false}` (only its part `leaves` throws none).

## What is baked, and when to run it again

| after | run, from the project's folder | writes to `assets/world/` | takes |
|---|---|---|---|
| a new plan | `node tools/vista/world/grey.mjs`, then `coast.mjs` (waves follow its line), then `place.mjs` | `grey.*`, `coast.bin`, `places/*.bin` | |
| a changed hand-built place | `place.mjs` | `places/<id>.bin` | 15 s |
| a changed model, `file`, `base` or `cut` in the kit | `kit.mjs` | `kit.json`, `kit.bin` | 4 s |
| a new or changed meadow grass or herb (`assets/world/green/meadow_grass*`, `herb_*`) | `meadow.mjs`, then `kit.mjs` | `meadow.glb`, then the kit | 5 s |
| another rope or hair of the King (`court.mjs` draws them onto the guardian, the fig and the old tree) | `court.mjs`, then `kit.mjs` | `court.glb`, then the kit | 3 s |
| something in `works.mjs` | `works.mjs`, then `kit.mjs` | `works.glb`, then the kit | 5 s |
| a changed build sheet | `sheet.mjs` | `js/wild/dress/sheet.js` | 1 s |
| a changed `shore` line | `coast.mjs` | `coast.bin` | 2 s |
| a new bake of the town (`node tools/vista/gpu/bake.mjs town`), a changed gorge, an arm that gets ground of its own before its gate | `town.mjs` | `places/town.bin`, and `js/wild/town-rim.js` | 3 s |
| a changed dressing list | nothing | | |

`place.mjs` opens the page unseen (`?bake`), so it needs Playwright and http-server: `NODE_PATH` the `node_modules` they are in, `HERO_MODULES` the folder above it. `kit.mjs` needs `HERO_MODULES` only.

## The town

`gpu/wild/town.js` sets it in: the same `js/place-town.js` its own page shows, moved as a group so that its paving lies 56 m over the sea. It is built at the same time as the country round it, so the page opens in about the time the town alone needs. Nothing happens at the gate: both stand in one scene under one sun, haze, film and light that comes back.

- **Ground.** The plan's gorge is not used. The country ends before the rock and is brought to the town's own corners: `js/wild/rim.js` (heights), `town-rim.js` (made). From the rock to 12.6 m behind it lies a skin in the country's ground, made in `town.js`; then come the squares. An arm in `LANDS` (the west) keeps its own ground before the gate. How high he stands and where he may go: `y` and `barred` in `town.js`, asked by `land.js`.
- **Before the Shore Gate** the town has edge stones and green along a straight line, the road bends: `bend` takes them along with the road. The town's own slabs end ragged at 108.6 m from the lift (`HEAD`), there the Carved Road's begin.
- **Closed gates** hang a chain inside, where the town has it, and one outside: `CHAINS`. When a land is joined: its gate open in `js/town-streets.js`, here `[]` for its chains, and `barred`, `deck` and `trim` as for the Shore Gate.
- **Hooks in the town's files**, nothing else there knows of the country: `chains` in `build()` of `js/place-town.js`; `town-at.wgsl`, which says where the middle of the paving is, used by `town-water.wgsl` and listed in `gpu/town.js`. The gorge's mist and how little light comes down there are copied into `wild-haze.wgsl` and `wild-thru.wgsl` from `town-haze.wgsl` and `town-thru.wgsl`: if those change, carry it over by hand.

## Setting in a place built by hand

**The Drowned Steps are in** (`js/steps-patch.js`, its own README: `tools/vista/steps/README.md`), by one line in `gpu/wild/places.js`: 560 m before its rim it is asked for, and it stands long before he can see it; who begins nearer has it before the first picture. What an open country needs beside it: its spot in `SPOTS` (`eye.js`), which turns the view by a quarter over the last 260 m, the stretch `dress/drowned.js` up to its rim, and `in:'drowned steps'` at whoever lives or lies there (`packs.js`): the Hermit and the chest in the niche come only when the place stands, for its slabs and its tide are what he fights with. `footing.js` takes what a fight leaves lying (`sol`).

`gpu/wild/patch.js` does it, `test-place.js` is the example to copy (it is not in the plan). A place counts from its own middle and gives:

- `at`, `half`: where it lies and how large its ground is, both on the 2.5 m net; `cell`: how fine its own ground is (0.25 m)
- `height(x,z,land,way)`: its ground. Over the last 5 m it runs into the country by itself, and along the rim it is the country's own height and slope: no step, gap or line
- `more`: what its ground has that the country has not. All else is painted as outside, so ways and grass run on through its edge
- `things(as,ground)`: its models in `surface()` materials; `solids`: what stops him; `light`: its exposure and haze, blended in over `band` metres

Its models and shaders are made before the first picture (`early()`), its heights, corners, sun triangles and light copy come ready from `assets/world/places/<id>.bin`. At 420 m these are fetched. If the country under it has changed since the bake, the file no longer fits: the page says so in the console and works it out on the spot as before, which can be felt. Run `place.mjs` then. Then the workers learn its heights and the squares there are made anew with a hole; in the picture in which all of those are there its own ground is shown. Sun maps, bounced light, water and his feet take it from then on like the country.

### The finished places (not done yet, the way to do it)

1. **Their numbers stay as they are.** Set `NOUGHT` to the place's middle: then every position in its files holds, in shaders too. The Lost Shore lies unturned in the plan at NOUGHT already. One page can have one such place (one to a section); any other place must live with being moved as a group, as the test place is.
2. **Their ground becomes the patch.** Instead of a formula `height` reads the place's own heights (the shore: `js/shore-land.js`), at a rim where the country has been brought to it. The plan must have the country there at the place's height, or 5 m are too few.
3. **What was worked out beforehand stays useful.** `baked/<place>.bin` has the shorter lists of triangles and the light copy: to be given to `shadow` and `copy` of the patch, or let `place.mjs` bake it like the test place.
4. **Its light** is a row of numbers like `light` in the test place, over a band of 12 to 40 m.
5. Its own shaders (the shore's river, jungle roof and plants) are not in this page; they come in with the place, within its bounds.

## The ground under the ground

The dungeons lie beneath the country, and the country has one height at each place. So he has a LEVEL: up, or down in one stretch. `js/wild/under.js` has the rules and the two lists (doors, stretches), `gpu/wild/under.js` what is drawn and lit. There is no loading screen, no cut of the camera and no fade: the level changes in one picture, as he crosses a line on the floor under a rock that hides him from the eye. The same happens on his way back up.

**To see it:** `world.html?at=-1628.2,1320.6&under=1`. Walk round the near side of the grey rock and in under it. There are two doors: the Last Step of the Drowned Steps (the Black Breath) and the Dry Stair at the Carvers' Camp, `world.html?at=-489,1667.5&under=1` (the Carvers' Deep), which goes in under the real mossy rock. Behind them lies the whole net of 18 stretches, in plain grey: one can walk from either door to the hall of the Open Hand, where both dungeons meet. Both doors say `open:false`: without `?under=1` no file of all this is loaded and nothing is different.

What happens, in this order:

1. The place the door belongs to stands (`needs`) and he is nearer than 230 m: the rock comes. Nearer than 90 m: the stretch comes, its shaders, its copy for the light and its own points of indirect light. Until all that is ready the door is shut to him, like rock.
2. He crosses the line: the country's meshes, plants, sea and creatures are taken out of the picture and the stretch is set in; sun and sky go out; height, water, what stops him and the sound of his boots are the stretch's. What was worked out on the other ground is forgotten.
3. He crosses it back: all of it the other way. Falling, waking and being set somewhere else bring him up too.

### To dress a stretch

A module in `js/deep/` with `make({land,door})`, one line for it in `STRETCHES`. What it gives is written at the head of `js/wild/under.js`. `js/deep/swallow.js` is the example; `js/deep/pipe.js` makes a winding way out of the points of `stretches.json` and answers height and edge along it.

- Everything hangs in `root`, in the numbers of the page (`land.here(x,z)` of the plan), in the game's own surfaces. Put pieces of your own in there, the grey ones go.
- Floor and door have the same height for `back` metres before the line and `on` metres behind it, and level.
- Lamps: as many as it likes. The nearest 27 burn, beside the torch, the belt and the fight's three; the country's own 18 are lent to it while he is down and have their places back when he comes up. The stretch's own throw no shadow; the torch does. Everything else is as dark as `light(p)` says.
- The floor has to answer with a number a metre beyond the edge too.
- What closes the view over him does not belong there: nothing is cut away and nothing is see-through, so a ceiling between him and the eye hides him. Build the far side and the floor, as the grey trial does.

**The net** is `js/deep/net.js`, made by `node tools/vista/deep/net.mjs` out of `design/world/deep/stretches.json`. Do not write in it. A stretch without a module is made in grey straight from its line there (`js/deep/grey.js`), so a builder can replace one while all the others stay as they are.

- **Where two meet.** Both end at the same node, at the same height, as wide as the narrower of the two. `open(node)` says whether the other stands there now: then the floor goes on for a metre past the node and neither end is closed. `beyond(node)` is the sheet's line of the other, so that a winding way can arrive in its direction (`pipe.js`: before, after). View and light go over from one into the other by themselves.
- **Water.** `waters` is what one sees: level rounds that floor and walls cut. `water(x,z)` is what he wades in. With `body` of 2 or more it is black water without a bed. `swirl` turns it round a hole, as in the drain of the Swallow.
- **A floor that moves** (the Counterweight) hangs in `moving`, and `step(dt,p)` sets its place; `ground` has to answer with its height of this moment. Nobody but he may stand on it.
- **Creatures and chests** are the sheet's: packs by their name there (`NAMES` in `gpu/wild/under-life.js`), the rules those of the open country. The bodies are shared with the packs above. Who is after him stops before the level floor under the rock, on both grounds; comes he back within 6 seconds it is still after him, later it has gone home. What his fight cannot do down there is done by no second set of rules: a creature that works above works below, if the floor is wide enough for it.
- **Sound.** The country's surf, wind, birds and town are silent down there. `js/wild/under-snd.js` has `VOICES`, empty, for the sound engineer; how a voice looks is said at its head.

**Not there yet:** Shell divers (they want a trough .55 to .61 m deep four metres from dry floor), the Drowned Carver and the Plated One; the Rope men on the sinking floor; the two stairs up to the island, whose doors want the Lost Shore in this page first (one line each in `DOORS`, nodes of `cove_mouth` and `cave_mouth`); a stretch that reaches under another one.

### To open another door

One entry in `DOORS`, and the rock. The rule: **at the moment he crosses, he is wholly covered by something that really stands there.** `V.under.covered` says how much of his outline was covered as he last crossed, 1 is all of it. The rock stands in both pictures (`both`), and so should all that lies round him on the side he comes from: the same slabs, sand and walls, shown from below at the same spot (`below`; `before` in `js/deep/mouth.js` cuts them out of a place built by hand, `js/deep/dry-mouth.js` takes them from the dressing), under lamps that are as bright there as the day was. Never a fade. What may not be shown is anything that would lie over the way down.

What the rock has to be, when the eye looks down at 50 degrees:

- It stands on the eye's side of the line (at the Steps that is north-west, lower on the screen), and he walks in from the side, left or right on the screen.
- A point h over the floor and d metres behind a wall is covered by a wall h + 1.19 d high. So it has to lean over him: a straight wall would be far too high.
- At the Last Step: 6.6 m long from south-west to north-east, its foot 1.3 m from the line's middle and 1.8 m thick, 4.3 m high, its lip 4.0 to 4.3 m up and .15 to .45 m to the eye's side of the line's middle. Under it a level floor 2.1 m wide, from 2.4 m before the line to 2.2 m behind it. Open to the north-east, closed at its south-west end.
- He needs to be hidden about a metre before the line and a metre behind it.

The mouth of the Last Step as it stands hides nothing: it is a sheer pipe with the sea in it, its crest at most half a metre over the sand. `js/deep/mouth.js` is a grey stand-in beside it that has the measures above. When the real rock is there, `rock` points at its module, whose `below` is `await before(door,land,env.sets)`, `open` becomes true, and the stand-in goes.
