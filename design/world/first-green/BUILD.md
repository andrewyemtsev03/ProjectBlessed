# The First Green: build sheet

What stands where between the town's Shore Gate and the two mouths under the Hollow Sea, and then the rest of the section. It follows `../world.json`. All names are proposals.

![The stretches](stretches.jpg)

| File | |
|---|---|
| `stretches.json` | every spot below as data: outlines, 243 groups of plants, landmarks, packs, chests, sight lines, heights |
| `assets.md` | what exists, with its path, and the 26 things to make |
| `check.mjs` | `node design/world/first-green/check.mjs`: proves the data against the plan. After moving a spot: `--write`, then `picture.mjs` |

**How to read it.** Positions are `[x, z]` of the plan. "Metre 1198" is counted along the Carved Road from the Shore Gate. Right and left are his, walking away from the town: on the Carved Road the sea is on the right. Minutes are running (4.6 m/s), without a fight.

## Rules for the whole section

- **The look** is `design/approved/place-lost-shore.png`: bright, clean, few things, each of them good. A stretch has one picture to remember and two or three landmarks. If a place looks full, take something out.
- **People place** every tree, rock, stone and group of plants. The computer only strews grass, litter and pebbles inside the ground that is painted here.
- **Plants come in groups** (`groups` in the data), never evenly spread: *canopy* = two old trees under three crowns, with ferns and bushes at their feet; *fernbank* = three tree ferns over ferns and umbrella leaves; *hedge* = a dense screen of bushes; *cycads* = three cycads, sago, two rocks; *wet* = horsetail; *lowfern* = nothing above 1.1 m. Between groups the ground stays open. No palms and no flowers.
- **Behind the groups** the jungle is a closed wall: crowns without trunks, from 25 m off the way.
- **Sight lines:** inside the five dashed shapes nothing stands higher than 1.2 m.
- **Nothing is cut away for the camera.** Trunks and statues stand 8 m or more from the middle of the road, except where the sheet says so.
- **Danger.** Packs are easy and fast. A single great beast is the danger, and there is one on the mainland. Packs are 24 m or more apart, a beast has 12 m of clear ground, no animal comes within 60 m of a refuge.
- **How the land warns:** to the Green Gate small birds stay on the road; on the Strand they fly up early; on the Carved Road there are losses (a dropped basket, a broken maul); beyond the camp there are no birds at all.

## When he sees the sea

1. **From the town** only the sign over the island, high in the air. No water.
2. **Metres 555 to 1185: nothing.** At metres 790 to 840 and again from 1090 on, the hills alone would let him see water. Trees have to hide it: the groups on the right at metres 786, 800, 1115 to 1164.
3. **The Turn, metre 1198, `[-394, 1095]`: everything at once.** Sea, surf and island, 670 m away, from 29 m above the water. This is the moment the section is built for.
4. From there to the camp the island stays on his right and never comes nearer.
5. Whoever takes the north path sees it first through the window at `[-565, 781]`, from 61 m up.

## The way, stretch by stretch

### 1. The Nine Arches
`[-45, 50]` to `[-371, 490]`, metres 0 to 555. 2.0 min. Danger 1. In the home ring; only what the way needs. Its fields belong to the town.
- **Picture:** the long stone bridge over the young river, and behind it, dark and very tall, the first wall of green.
- **Ground:** short grass, open sky. The wall of trees begins at metre 486, in four groups.
- **Landmarks:** the bridge, 96 m long and 6 m wide, nine arches, middle at `[-226, 318]`; the first waystone at metre 545.
- **Shape:** the deck lies 4 m over the river. Behind the bridge the road climbs 42 m in 150 (metres 400 to 550): lay it in two ramps with a landing at `[-340, 443]`, where he turns round and sees the town.
- **Lives there:** 3 Barn hogs (NEW; 3 runners stand in) at `[-286, 352]`, on open grass, seen from the bridge.
- **Chest:** under the last arch, `[-262, 322]`.

### 2. The Fern Cut
`[-371, 490]` to `[-346, 857]`, metres 555 to 905. 1.3 min. Danger 1.
- **Picture:** a road sunk between two banks of ferns, roofed by old trees, morning light standing in it like boards.
- **Ground:** wood floor, moss on the banks, trodden earth in the road. From metre 700 single temple slabs lie in it. Canopy left and right by turns every 30 m, so that light falls in from the other side; ferns on the banks between.
- **Landmarks:** the fallen giant on the right, 13.5 m, metre 740; the fork stone at metre 803, where the north path leaves to the right.
- **Shape:** banks 1.5 to 2 m high, 5 m from the middle of the road, flat again 30 m before the fork.
- **Lives there:** nobody. Three-toed prints cross the road at metres 690 and 760, each larger than his boot.
- **Chest:** behind the fallen giant, `[-413, 663]`.

### 3. The Green Gate
Middle `[-336, 905]`, metres 905 to 1090. 0.7 min. Danger 2 begins here.
- **Picture:** two horned beasts of stone, green with moss, one on each side of the road, the sky open over them.
- **Ground:** a clearing 48 m across, moss turf round worn slabs, cycads at its rim. After 120 m of shade it is bright.
- **Landmarks:** the two beasts on their plinths, 4.7 m high, 10 m left and right of the road, heads toward whoever comes from the town; the eastern one has lost a horn. The fern stone, where the Fern Steps branch off to the left.
- **Lives there:** nobody. The calm before the Turn is on purpose.
- **Chest:** behind the eastern beast, `[-316, 895]`.

### 4. The Turn
`[-329, 1008]` to `[-448, 1181]`, metres 1090 to 1300. 0.8 min. Danger 2.
- **Picture:** the road turns a corner, the trees stop, and there is a turquoise sea with an island in it.
- **Ground:** the trees close in on both sides to metre 1185 and roof the road. Then bare slabs, short moss, and on the sea side only low ferns. The slope below is open all the way to the sand.
- **Landmark:** the Long Neck, a sitting stone dinosaur 14 m high, 19 m to the left at metre 1206, looking at the island. He sees it from the whole Strand: it is his way back.
- **Shape:** a level lookout 11 m across at metre 1198 in a road that falls 30 m between metres 1100 and 1300.
- **Lives there:** 2 runners on the road below, metre 1258, dark against the sea. The first dinosaurs of his life, and they have not seen him.

### 5. The Strand
`[-448, 1181]` to `[-392, 1395]`, metres 1300 to 1550, and the beach below it. 0.9 min by road. Danger 2, at its south end 3.
- **Picture:** two hundred and fifty metres of clean pale sand, the surf, and the island straight across, not one step nearer.
- **Ground:** the road runs 13 m above the water and 110 m from it. On its left the jungle, on its right low ferns and three groups of cycads, then a meadow slope, then sand. On the sand nothing grows.
- **Landmarks:** the Sunk Stair, 8.6 m wide, `[-532, 1200]`, the way down; the Three Teeth, rocks 2.8 m high at the water, `[-574, 1292]`; one bleached tree on the tide line.
- **Shape:** the sand 25 to 30 m wide and nearly flat (at most 8 in 100). Before the south end, for the stalkers, shallows 7 m wide and .4 m deep, then a trough 1.15 m deep. The plan's sea floor drops to 1 m at once.
- **Lives there:** 6 runners on a dead fish, `[-562, 1222]`, on open sand: the first real pack. 3 Surf stalkers at `[-570, 1338]`, `extra`, south of the Teeth: he can leave them alone. 2 runners on the road, metre 1478.
- **Chest:** between the Three Teeth, seen only from the water side, `[-565, 1297]`.

### 6. The Carved Road
`[-392, 1395]` to `[-448, 1561]`, metres 1550 to 1775. 0.8 min. Danger 3.
- **Picture:** a paved avenue between stone dinosaurs, split open by the roots of one enormous fig.
- **Ground:** the whole road is paved here for the first time, 7 m wide, moss in the joints. Shade with holes in it; the sea shines between the trunks on the right.
- **Landmarks:** the Splitting Fig, 24 m high, on the left in the bend, `[-339, 1420]`, its roots across half the road. Six plinths in three pairs, 8 m from the middle of the road, 50 to 110 m between the pairs: a horned beast and a hunter; an empty plinth with three toes left on it, and the fallen hunter opposite; a hunter who looks out to sea and a horned beast held by roots.
- **Lives there:** 5 Canopy gliders (NEW; 5 Cliff flyers on the plinths stand in) at `[-358, 1436]`, in the crown of the fig. They drop one after the other, the shadow first.
- **Chest:** in the hollow under the fig, on the side away from the road, `[-332, 1421]`.

### 7. The Carvers' Camp and the Dry Stair
`[-448, 1561]` to `[-488, 1668]`, metres 1775 to 1935. 0.6 min. **Refuge.** Danger 3 up to its edge.
- **Picture:** roofs of leaves round a hearth, tools in a row, the island straight across the water. Forty steps on, a stair goes down into the rock.
- **Ground:** swept earth, a ring of flat stones, old trees close behind, the whole north-west open to the sea.
- **Landmarks:** three roofs of leaves round `[-428, 1650]`; the row of tools, one place in it empty; the Dry Stair at `[-488, 1668]`, the gateway from the sea cave over a broad stair.
- **Shape:** the camp level, 34 m across, at 19.5 m. The stair in a pit cut 10 x 16 m, open to the sky, its walls carved with walking beasts, 6 m down to the doorway.
- **Mouth of the Carvers' Deep,** the fair way to the island. 7.0 min from the town.
- **At night** a small light in the cave across the water.

### 8. The Fern Steps (the green way round)
Leaves the Green Gate on the left and joins the Carved Road at the fig. 614 m, 2.2 min instead of 2.4 by the road. Danger 2. Who goes here sees the sea only at its end.
- **Picture:** a stream that comes down through tree ferns in three steps, the morning sun standing in the spray of the middle one.
- **Ground:** rock, moss, wood floor, pebbles. Tree ferns close to the path, horsetail at the pools, a screen in the east.
- **Landmarks:** the three falls, 20 m left of the path: 2 m at metre 178, 5.5 m at metre 216, 2 m at metre 258. Behind the middle one he can walk.
- **Shape:** the plan falls here only gently, 6 m in 160, and has no stream. Raise the head pool to 45 m, sink the pool under the middle fall to 37.5 m and the last one to 35.5 m, in a gully 12 m wide. The stream begins in a spring and ends in a crack of the rock.
- **Lives there:** 4 runners drinking at the low pool, `[-218, 1160]`, under open sky. 2 runners asleep at metre 430.
- **Chest:** behind the middle fall, `[-191, 1083]`.

### 9. The Carvers' Yard
From the camp up the south track, 225 m to the floor; the stretch is 345 m, 1.3 min. **Danger 4. This is the only great beast on the mainland, and nobody has to pass it.**
- **Picture:** a quiet quarry full of animals that are still half mountain, and one that is not stone.
- **Ground:** trees to metre 185, then white sun on pale stone chips, a rim of old trees behind.
- **Landmarks:** half a horned beast coming out of the rock, 6 m high; a back and a tail; the cut wall between them.
- **Shape:** a level floor 38 m across round `[-314, 1860]`, at 67 m. This is the flat shoulder of the hill; the middle of the place in the plan lies on a slope.
- **Lives there:** one Club-tail, grazing. Seen from metre 185, 40 m before it warns. Chips of stone on its back: for a breath he takes it for a statue.
- **Chest:** in the cut behind the half beast, `[-283, 1848]`, where he can get without a fight if he stays 8 m away from the beast.

### 10. The Wet Cliffs and the White Falls (the north path)
From the fork `[-380, 720]` to `[-1078, 774]`. 720 m, 2.6 min. Danger 2.
- **Picture:** a warm river that walks over the edge of the land and falls forty metres into the sea, a rainbow in it.
- **Ground:** canopy and ferns by turns along a shelf, wet rock on the land side. Two openings: the window at metre 205 and the terrace of the falls.
- **Landmarks:** the White Falls, a step of 6 m and then 38 m, at `[-899, 836]`; the Warm Stones, nine flat stones through the river, `[-924, 739]`; the terrace `[-985, 757]`, 40 m across, the best view of the island.
- **Shape:** the plan's river runs down a steep slope: cut a sheer face here. A ledge 2 m wide behind the upper step, reached from the west.
- **Lives there:** 5 Canopy gliders at the terrace, `[-985, 750]`.
- **Chest:** on the ledge behind the water, `[-921, 799]`.

### 11. Raftmakers' Cove
`[-1078, 774]` to `[-1501, 993]`. 480 m, 1.7 min. Danger 3.
- **Picture:** a small beach full of half-built rafts, all pointing at the island, none of them launched.
- **Ground:** down through trees to pale sand and chips of wood, low cliffs in the east.
- **Landmarks:** the great raft on its rollers, `[-1368, 934]`; a broken hull, ribs up, with bites in the wood.
- **Shape:** shallows and trough as on the Strand.
- **Lives there:** 3 Surf stalkers between the wrecks, `[-1388, 974]`.
- **Chest:** under the great raft, `[-1352, 930]`.

### 12. The Drowned Steps
`[-1501, 993]` to `[-1690, 1290]` and down to the water. 362 m, 1.3 min. **Danger 4.**
- **Picture:** mangroves over clear green water, and a carved stair that the sea covers and uncovers as if it were breathing.
- **Ground:** jungle on the right, mangroves below on the left, green light from the water. No birds.
- **Landmarks:** the stair, 9 m wide, from the path down to the tide, `[-1660, 1306]`; the Last Step, `[-1632, 1330]`.
- **Shape:** the plan has the mouth 8 m above the sea. So the stair runs down in a cut 14 m wide with stepped walls to a landing at the height of the sea, open to the east, 55 m long. Its outer half stands .4 m under water. The mouth lies dry for one breath out of two.
- **Lives there:** 4 Surf stalkers on the landing, `[-1592, 1306]`. Water on three sides, little dry ground: the hardest pack of the mainland.
- **Chest:** in a niche of the stair wall, `[-1652, 1288]`.
- **Mouth of the Black Breath,** the hard way to the island. 2.4 km and 9 min from the town.

## The rest, shorter

### 13. Coming up on the island
The built Lost Shore, middle `[-1050, 1290]`, danger 5. Nothing is added; its animals, chests and perches are in `assets/shore/anchors.json`. He comes up by the flooded stair in the west (`[-1146, 1292]`, in work) and sees from the first step what he looked at from the Turn, now the other way round: on a clear day the Long Neck stands on the far shore. Keep that line free. The temple gate stays shut, the Masters' Garden behind it waits for the pinnacles and is not in this sheet.

### 14. The Lone Fig and Horn Plain
From the Drowned Steps uphill, 445 m, 1.6 min, danger 4. One tree as wide as a village, 62 m, on a trodden plain with black pools; in its crown the Tree Inn, **refuge**, `[-1965, 765]`. 8 runners on the open plain, `[-2170, 880]`: room to run, the largest pack of the mainland.

### 15. The Sun Terraces
On from the Yard, 367 m, 1.3 min, climbing to 140 m, danger 4. Grass steps 1.5 m high, cycads, wind, the whole island below. Nobody outside. The door of the Masters' Tombs is at `[-780, 2165]`; the Club-tail walled in behind it is one he has already learnt in the Yard.

### 16. The Kettle Hills
From the Ring Wood over Honey Ford `[-978, 540]` to the Steam Stair `[-1335, 425]`, down to the cove, and west to the sleeping Warm Room `[-1985, 290]`. 1825 m, 6.6 min, danger 3. White steam between mossy trees; on the upper landing the drizzle stops and the sea lies below. 5 Drowned watchmen (NEW) on the one level landing, `[-1335, 450]`, a chest under the fallen roof of their post.

### 17. The Slow Water
From the Flat Ferry through the delta to the back of the Yard. 1670 m, 6.1 min, danger 3. Reeds twice his height, still water, one house on legs with its door open. 4 Surf stalkers in the heart of the maze `[572, 1880]`, two chests: in a sunk boat, and on a hump of mud inside a ring of reeds.

## Where danger rises

| | Who he meets | What is new |
|---|---|---|
| Nine Arches, 1 | 3 hogs | striking and stepping aside |
| Green Gate to Strand, 2 | 2, then 6, then 2 runners | a pack; 3 stalkers at the edge if he wants them |
| Fern Steps, 2 | 4, then 2 runners | close quarters |
| Carved Road, 3 | 5 gliders | danger from above |
| Drowned Steps, 4 | 4 stalkers | their ground, not his |
| Carvers' Yard, 4 | 1 Club-tail | **a great beast** |
| the Deep 4, the Breath 5, the island 5 | | the Tyrant |

By road he meets 20 animals to the stair, 7 of them only if he goes looking: the hogs stand off the road at the bridge, and so do the stalkers.

## Order of building

Each piece can be played on its own when it is done.

| | Piece | Stretches | It is done when |
|---|---|---|---|
| **1** | **The first sight** | 3, 4, 5 | he starts between the stone beasts, sees the sea at the Turn, goes down the stair and clears the beach. Needs 3 new things |
| 2 | From the town | 1, 2 | he walks from the Shore Gate to the Strand without a seam. What Agent 186 has dressed is brought to this sheet |
| 3 | To the stair | 6, 7 | he rests at the camp and stands before the Dry Stair |
| 4 | The green way round | 8 | there are two ways, and he chooses at the Green Gate |
| 5 | The first great beast | 9 | the Club-tail can be fought, and left alone |
| 6 | The north path | 10 | the falls |
| 7 | The hard way down | 11, 12 | he stands on the Last Step when it falls dry |
| 8 | Joining the island | 13 | the Lost Shore lies in the sea he has been looking at. Together with the Carvers' Deep; can come right after piece 3 |
| 9 | The far green | 14, 15 | |
| 10 | The edges | 16, 17 | the Kettle Hills together with Rainward, as in `build_order` |

**For piece 1, two views** for `SPOTS` in `js/wild/eye.js`, proposals, not tried: the Turn `{at:[-400,1105], r:40, pitch:14, dist:12, fov:56, yaw:102}`; the Strand is the `shore` view that is there already.

## For the owner

1. **Does resting at a refuge fill his health?** Nothing heals him today, and by road there can be 20 animals before the first bed. Our advice: yes, a rest fills it, and nothing else does.
2. **More easy packs by the sea than the plan had.** The approved plan names no pack between the Green Gate and the Carved Road, only runners "in twos". Here there are ten runners and three stalkers. Our advice: keep them; you wanted to run around and clear packs, and this is the first beach you see.
