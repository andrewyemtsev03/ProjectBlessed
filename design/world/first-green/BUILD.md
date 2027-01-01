# The First Green: build sheet

What stands where between the town's Shore Gate and the two mouths under the Hollow Sea, and then the rest of the section. It follows `../world.json`. All names are proposals.

## First: who lives here? Three rosters for the owner to pick from

The mainland has no dinosaurs: no living ones, no tracks, no carvings. They belong to the island, so that arriving there is a surprise. Here is who could live in the green instead. Every body is new and realistic. Each has to be told apart from above by its outline alone.

### A. The old animals (our advice)

Big warm-blooded beasts that have taken over what the carvers left. Nothing here hides from him.

| | From above | How it fights |
|---|---|---|
| Pack: **Tusk hogs** | dark wedges with a pale stripe of bristles | they charge in straight lines: step aside and they hit each other |
| Pack: **Bough apes** | rust-red, arms wider than the body is long | they drop from the trees and strike with both fists, while one sits back and throws stones |
| Water pack: **River otters** | long brown streaks, cream throat, a V of water before each | they shoot out of the water, bite, roll, and are gone; on dry ground they are slow |
| Lone: **The Moss Sloth** | a green boulder that stands up and is 4.5 m high | wide slow cuts with long claws; it turns slowly and is soft behind |
| Lone: **The Sun Cat** | gold with broken rings; mostly only its shadow in the grass | it circles at the rim of the picture, then one long leap. Whoever strikes as it lands has it |
| Boss: **The Quarry King** | a huge silver ape, white with stone dust, arms 5 m across | he swings a mason's block on its hauling rope, tears slabs out of the floor and throws them. Let the block stick in the ground, then go in |

**For it:** bright, fast, five clear outlines, nothing anyone has to feel bad about; the King carries the carvers' story in his hand. **Against it:** five new bodies. One is the boar that the town ring needs anyway.

### B. The people who stayed

The last of the carvers. They watch the island, let nobody near it, and are still hauling stone.

| | From above | How it fights |
|---|---|---|
| Pack: **Haulers** | bare dusty shoulders, a rope between each two | two run past him with the rope taut; cut it and both fall |
| Pack: **Rope men** | wide hats of leaves, a turning sling | they throw hooks from afar and pull him off his feet, and are weak close by |
| Water pack: **Shell divers** | dark heads in the surf, white shields of shell | they rise behind their shields, strike over them and dive |
| Lone: **The Mason** | a very broad man with a stone maul | three heavy blows, each a step forward; the third breaks the floor |
| Lone: **The Night Hunter** | a cloak of ferns, seen only when it moves | a spear from the ferns, then a change of place |
| Boss: **The Foreman** | a giant on a stone sledge drawn by eight men | first stop the sledge, then fight him on foot, chained to it |

**For it:** two or three bodies for everything, they use weapons and the stones, the most story. **Against it:** he kills villagers who defend their home. That can feel wrong in the brightest place of the game.

### C. What grew in the shells

Long ago small things became large here, and moved into the empty stone.

| | From above | How it fights |
|---|---|---|
| Pack: **Palm thieves** | land crabs a metre wide, blue-black and orange, a round shield with ten legs | they come sideways in a half-circle and pinch; a blow from below turns them on their backs |
| Pack: **Glass wings** | dragonflies with 1.5 m wings, and their shadows | they stand in the air, then dart in a dead straight line |
| Water pack: **Ford crabs** | pale, flat, the colour of sand | they lie buried in the shallows and close round his feet; the sand trembles first |
| Lone: **The Green Mantis** | a fern that is a little too regular | it stands still until he is near; two lightning cuts, then a long pause |
| Lone: **The Plated One** | a flat millipede 6 m long, rust-brown plates | it runs a ring round him and draws it tighter; he has to jump the ring where it is thinnest |
| Boss: **The Hermit** | a crab that wears the fallen head of a guardian, a stone face moving across the court | nothing hurts the face; he has to make it strike its claws into the floor, then the soft back comes out |

**For it:** the strongest outlines from above, and a boss nobody forgets. **Against it:** giant crabs and insects are near to what he has ruled out (scorpions, frogs), and they are hard to make warm and alive.

**They can be mixed.** The sheet below names places, not animals: `pack_1`, `pack_2`, `pack_water`, `lone_1`, `lone_2`, `boss`. Another choice changes one line in `stretches.json` and nothing on the map. A good mix would be A with the Hermit in the court.

![The stretches](stretches.jpg)

| File | |
|---|---|
| `stretches.json` | every spot below as data: outlines, 250 groups of plants, landmarks, packs, chests, far sights, heights |
| `assets.md` | what exists, with its path, and the 39 things to make |
| `world-changes.json` | 50 notes for `world.json`: what must change there because only the island has dinosaurs |
| `check.mjs` | `node design/world/first-green/check.mjs`: proves the data against the plan and against the camera. After moving a spot: `--write`, then `picture.mjs` |

**How to read it.** Positions are `[x, z]` of the plan. "Metre 1222" is counted along the Carved Road from the Shore Gate. Right and left are his, walking away from the town. Minutes are running (4.6 m/s), without a fight.

## The camera decides

The game is isometric: the eye hangs 13 m above and behind him, looks down 50 degrees, and shows 11.6 m ahead, 5.4 m behind and about 10 m to each side. There is no horizon and no sky. So:

- **One direction for the whole mainland:** up the screen is south-west (`yaw: 135`). Then the Carved Road always runs up or to the upper left, and the sea lies to the upper right. Only on the far shore, at the Drowned Steps, does the view turn by a quarter to the south-east (`yaw: 225`), slowly, over the 360 m before it.
- **Behind him, toward the eye (north-east), only low things stand.** Whatever is tall is beside him or up the screen. The check holds every plant and statue against every step of the way, every fight and every chest. Only two chests are covered on purpose, for the moment he opens them.
- **No crown hangs over a place where he walks or fights.** Old trees stand 9 m or more from the edge of the way. What lies on the road is their shade.
- **A far sight needs land that drops away up the screen.** There are five in the normal view and two more with a lookout view; each is worked out in `stretches.json`. Nowhere else does this sheet promise a view.
- **The picture of a stretch is its floor:** slabs, water, sand, moss, and the shadows on them.

## What every stretch keeps to

- The look is `design/approved/place-lost-shore.png` without its animals, and the isometric pictures `first-green-iso-*.png` for how it is laid out. Where those still show dinosaurs, people and waves take their place.
- **The carvers were people.** Their reliefs show ferns, waves, shells, knot bands and small figures hauling stone. Their guardians are human and all look toward the sea. So he always comes up behind them and sees backs and shoulders. The only faces he ever sees are those of the fallen ones, looking up at him.
- Bright, clean, few things. If a place looks full, take something out. People place every tree, rock and group of plants; the computer only strews grass, litter and pebbles.
- **Plants come in groups** (`groups` in the data): *canopy* = two old trees with ferns at their feet, *fernbank* = tree ferns over ferns, *hedge* = a dense screen, *cycads* = three cycads, sago, two rocks, *wet* = horsetail, *lowfern* = nothing above 1.1 m. Between groups the ground stays open. No palms, no flowers.
- Packs are easy and fast, 24 m or more apart. Great beasts are the danger and have 12 m of clear ground. No animal comes within 60 m of a refuge.

## When he sees the sea

1. **Nowhere on the road.** He hears it from metre 1100 on. The island is not shown, only the sign over it from the town tower.
2. **The Watchers' Terrace, first time.** At metre 1222 a stone walk leaves the road and runs out level over the falling land, 171 m, on ever taller piers, to a half-moon 24 m above the surf. In the normal view the upper half of the picture is surf and turquoise water. If he stands still at the rim, the eye sinks to the lookout view: the near shore of the island and the lower half of its jungle at the upper edge, 380 m away, and winged shadows crossing the water below it. No sky. What makes them cannot be told from here.
3. **The Strand:** the surf itself, at his feet.
4. **The lip of the White Falls:** foam forty metres straight down.
5. **The Raftmakers' Cove** and **the Drowned Steps:** water at his feet.
6. **The top of the Steam Stair,** for whoever comes from the rain city: lookout view.

## The way, stretch by stretch

### 1. The Nine Arches
The Carved Road, metres 0 to 555. 555 m, 2 min. Danger 1. In the home ring; only what the way needs. Its fields belong to the town.
- **Picture:** A pale stone ribbon across the picture with clear water sliding out from under it, and the shadow of nine arches on the water.
- **On the screen:** the road runs straight up the screen.
- **Landmarks, and how each reads from above:**
  - **Nine Arches** `[-226, 318]`, 96 x 7 x 6 m: the light deck between two low walls, the water on both sides, and on it the shadow of the arches: that is how he knows it is high.
  - **The first waystone** `[-371, 477]`, 1 x 2.4 x 0.6 m: a small upright thing with a shadow twice its length lying over the road.
- **Ground:** short grass, open sky. The wall of trees begins at metre 486.
- **Shape:** the deck lies 4 m over the river. Behind the bridge the road climbs 42 m in 150 (metres 400 to 550): two ramps with a landing at `[-340, 443]`.
- **Lives there:** 3 Barn hogs at `[-286, 352]`, on open grass.
- **Chest:** `[-262, 322]`, under the last arch on the far bank; from the deck only its shadow shows.

### 2. The Fern Cut
The Carved Road, metres 555 to 905. 350 m, 1.3 min. Danger 1. 
- **Picture:** Worn slabs striped with the shadows of fern fronds, a low carved wall, and a clear brook beside it with four stepping stones.
- **On the screen:** the road runs up and to the left; the brook lies on its right, up the screen, where nothing covers it.
- **Landmarks, and how each reads from above:**
  - **The brook and its four stepping stones** `[-411, 619]`, 5 x 1 x 190 m: a bright moving band along the road, pebbles seen through it; the stones are four pale squares across it.
  - **The fallen giant** `[-408, 682]`, 13.5 x 3 x 2.9 m: a mossy trunk as long as the picture is high, a bridge for ferns, its root plate like a hand.
  - **The fork stone** `[-385, 729]`, 1 x 2.4 x 0.6 m: it stands exactly where a paler path leaves the slabs.
- **Ground:** slabs begin one by one at metre 600. On the right a brook, 4 m wide and knee-deep, runs along the road from metre 590 to 785, with a low carved wall between. Ferns on the left never higher than a knee at the edge, tree ferns 10 m off.
- **Shape:** the brook is cut by hand and ends in a pool under the fork. Right bank 1.5 m high behind it.
- **Lives there:** nobody. Green beetles on the wall, birds that stay until he is beside them.
- **Chest:** `[-409, 696]`, behind the fallen giant; one goes in round its roots, and the trunk covers him while he opens it.

### 3. The Green Gate
The Carved Road, metres 905 to 1090. 185 m, 0.7 min. Danger 2. Danger 2 begins here.
- **Picture:** A round bright clearing after all the shade, and two long shadows of seated giants lying across the road.
- **On the screen:** the road runs up and to the left.
- **Landmarks, and how each reads from above:**
  - **The western guardian** `[-345, 909]`, 4.5 x 9 x 5 m: broad stone shoulders and the back of a bowed head below him at eye height, moss on both; its shadow reaches over the road.
  - **The eastern guardian, its head gone** `[-326, 901]`, 4.5 x 7 x 5 m: the same shoulders and between them a flat broken neck with a fern growing in it.
  - **The fern stone** `[-324, 920]`, 1 x 2.4 x 0.6 m: where a second path leaves the round.
- **Ground:** a round 44 m across, moss turf, worn slabs in the middle, cycads at the rim. After 300 m of shade it is bright.
- **Lives there:** nobody. The calm before the Walk is on purpose.
- **Chest:** `[-323, 891]`, behind the headless guardian, between its seat and the ferns.

### 4. The Turn and the Watchers' Walk
The Carved Road, metres 1090 to 1300. 210 m, 0.8 min. Danger 2. The Walk adds 171 m each way. It is the moment the section is built for.
- **Picture:** A half-moon of carved stone over nothing: below its edge the crowns of trees, then white surf, then clear turquoise water with reefs in it.
- **On the screen:** the road runs straight up; the Watchers' Walk leaves it up and to the right, over the falling land.
- **Landmarks, and how each reads from above:**
  - **The two posts of the Watchers' Walk** `[-414, 1106]`, 7 x 3 x 1.5 m: two square tops with a shell on each; between them slabs go on where the ground does not.
  - **The Watchers' Walk** `[-500, 1143]`, 150 x 24 x 8 m: a straight pale deck with tree crowns below it on both sides, smaller with every step: he sees the height grow.
  - **The Watchers' Terrace** `[-575, 1150]`, 24 x 24 x 14 m: a half-moon of rings, wave, shell, knot, and its straight side is the walk he came by.
  - **Two guardians at the rim** `[-578, 1164]`, 4.5 x 9 x 5 m: heads and shoulders left and right of him, looking where he looks; their shadows point inland.
- **Ground:** the road falls 30 m between metres 1100 and 1300 through tree ferns. On the Walk bare stone, moss in the joints, no plant.
- **Shape:** a level place at metre 1222 where the Walk begins. Deck 6 m wide at 24 m, parapets a hand over the knee, so that he cannot fall but sees down. The Walk leads west: where it is high it hides who is under it or up to 28 m south of it, so nothing stands there.
- **Lives there:** nobody.

### 5. The Strand
The Carved Road, metres 1300 to 1550. 250 m, 0.9 min. Danger 2. Its south end is harder than the rest. He comes down by the Sunk Stair, or off the road wherever he likes.
- **Picture:** Clean pale sand with the surf drawing its line across the picture, and in the shallows a stone face as large as a boat, looking up at him through the water.
- **On the screen:** the road runs up and to the left, the beach lies to its right, and the surf comes in from the upper right corner.
- **Landmarks, and how each reads from above:**
  - **The Sunk Stair** `[-532, 1200]`, 10.6 x 3.1 x 7.7 m: broad stripes of light and shade that run out into smooth sand.
  - **The Drowned Watcher** `[-588, 1246]`, 14 x 3 x 5 m: a whole human figure lying in a hand of water: face, folded arms, and the foam that runs round them.
  - **The Three Teeth** `[-574, 1292]`, 9 x 2.8 x 5 m: three dark rocks with white rings of foam, the only dark thing on the beach.
- **Ground:** the road on its shelf, low ferns, a grass slope, then sand 25 to 30 m wide and nearly flat. On the sand nothing grows.
- **Shape:** the sand at most 8 in 100. Before the south end shallows 7 m wide and .4 m deep, then a trough 1.15 m deep: the plan's sea floor drops to 1 m at once. The Drowned Watcher lies in 30 cm.
- **Lives there:** 6 Tusk hogs at `[-556, 1216]`, rooting along the tide line: the first real pack, on open sand. 3 River otters at `[-570, 1338]`, south of the rocks; he can leave them alone. 3 Bough apes on the road at `[-448, 1351]`.
- **Chest:** `[-565, 1297]`, between the Three Teeth, in their shade.

### 6. The Carved Road
The Carved Road, metres 1550 to 1775. 225 m, 0.8 min. Danger 3. **The boss of the road stands here.**
- **Picture:** A round stone floor with a knot band for its rim, and the roots of one enormous fig running into it like rivers on a map.
- **On the screen:** the road comes in from the right, rounds the court, and leaves straight up.
- **Landmarks, and how each reads from above:**
  - **The court of the haulers** `[-345, 1430]`, 32 x 0.2 x 32 m: two half-moons make the circle; the relief is a ring of small human figures, all pulling one rope round the floor.
  - **The Splitting Fig** `[-385, 1433]`, 16 x 24 x 16 m: up the screen from the court, so it never covers him: he sees the roots and the foot of the trunk, the crown is out of the picture and lies on the floor as shade.
  - **Guardian, kneeling under a stone** `[-377, 1413]`, 4.5 x 9 x 5 m: shoulders and a square block on them.
  - **Its neighbour, grown over** `[-366, 1397]`, 4.5 x 9 x 5 m: a green shape that is a man only by its shadow.
  - **The one that fell across the road** `[-406, 1488]`, 14 x 3 x 5 m: a stone man lying over the slabs in three pieces; the road goes between chest and knees.
  - **Guardian, looking out to sea** `[-447, 1517]`, 4.5 x 9 x 5 m: back and shoulders; where it looks the light is brighter.
- **Ground:** the whole road is paved, 7 m wide, moss in the joints, the low wall on its outer side. Shade with holes in it. The Fern Steps come into the court from the left.
- **Shape:** the court level, 32 m across, at 25 m. West of it the ground falls; the fig holds that edge.
- **Lives there:** the Quarry King at `[-345, 1430]`. He sits on a block in the middle and watches; he gets up at 9 m. 5 Bough apes at `[-425, 1506]`, beyond the fallen guardian; they do not help him.
- **Round him:** along the beach from the south end of the Strand, and up to the camp. He holds the road, not the country.
- **Chest:** `[-393, 1421]`, between two roots of the Splitting Fig, on the far side from the court.

### 7. The Carvers' Camp and the Dry Stair
The Carved Road, metres 1775 to 1935. 160 m, 0.6 min. Danger 3. **Refuge.**
- **Picture:** Three roofs of dry leaves round a hearth, a giant on a wooden sledge with its ropes still tight, and a black stair going down into pale rock.
- **On the screen:** the road runs up and to the left into the camp; the stair lies to the right of it.
- **Landmarks, and how each reads from above:**
  - **Three roofs of leaves** `[-441, 1676]`, 5 x 3.2 x 4 m: three ribbed brown squares in a ring, up the screen from the hearth; one goes round them, not under.
  - **The guardian on the sledge, half finished** `[-462, 1634]`, 11 x 5 x 5 m: a man of stone to the waist, the rest a block, on two long beams; four ropes run over the grass to where the haulers dropped them.
  - **The Dry Stair** `[-488, 1668]`, 12 x 7.3 x 6.4 m: a pit cut into pale rock, each step darker than the last: the one black thing in a bright place.
- **Ground:** swept earth, a ring of flat stones, old trees behind it up the screen.
- **Shape:** the camp level, 34 m across, at 19.5 m. The stair in a pit of 10 x 16 m, 6 m down to the doorway, its walls carved with a line of hauling figures going down with him. The roofs are not for walking under.
- **Mouth of the Carvers' Deep,** the fair way to the island. 7.0 min from the town.

### 8. The Fern Steps
The fern track, metres 0 to 614. 614 m, 2.2 min. Danger 2. The green way round: it leaves the Green Gate on the left and comes into the court of the Carved Road. About as long as the road.
- **Picture:** Three pools one below the other, each another green, with white water between them and round fern crowns like wheels beside the path.
- **On the screen:** the path runs up and to the left; the stream and its falls lie on its right, up the screen, their faces to him.
- **Landmarks, and how each reads from above:**
  - **Upper step, 2 m** `[-248, 1057]`, 6 x 2 x 3 m: a white line, and below it rings in green water.
  - **Middle step, 5.5 m: one can walk in behind it** `[-243, 1087]`, 14.3 x 7.9 x 12.6 m: the stream on top of the rock, the white sheet, the pool: all three in one picture, because the land drops toward him.
  - **Lower step, 2 m** `[-236, 1122]`, 6 x 2 x 3 m: a second white line; the stream ends in a dark crack.
- **Ground:** rock, moss, pebbles; horsetail at the pools.
- **Shape:** the plan falls here only gently, 6 m in 160, and has no stream. Raise the head pool to 45 m, sink the pool under the middle fall to 37.5 m and the last one to 35.5 m, in a gully 12 m wide. The stream begins in a spring and ends in a crack of the rock.
- **Lives there:** 4 Tusk hogs drinking at the low pool, `[-226, 1162]`.
- **Chest:** `[-246, 1087]`, in the hollow of the rock behind the middle fall; its iron glints through the water.

### 9. The Carvers' Yard
The south track, metres 75 to 420. 345 m, 1.3 min. Danger 4. **A great beast. Nobody has to pass it.** The floor is 225 m from the camp.
- **Picture:** A white floor of stone chips, and giants of stone lying round it, still half in the rock, one of which breathes.
- **On the screen:** the track runs up and to the left, then past the floor; the cut rock stands at the top of the picture.
- **Landmarks, and how each reads from above:**
  - **Half a guardian, head and one arm out of the rock** `[-294, 1883]`, 8 x 6 x 5 m: a great face on its side at the top of the picture, chisel lines fanning round it like rays.
  - **A back and a foot, the rest still mountain** `[-315, 1888]`, 8 x 6 x 5 m: long smooth curves in rough rock.
  - **The cut wall** `[-304, 1897]`, 11.4 x 5.1 x 5 m: straight steps in the rock: nothing else in the jungle is straight.
- **Ground:** trees to metre 185, then white sun on pale chips.
- **Shape:** a level floor 38 m across at 68 m, on the flat shoulder of the hill; the middle of the place in the plan lies on a slope. Cut the rock on its south side 6 m high.
- **Lives there:** the Moss Sloth, asleep at `[-308, 1856]`, one green boulder among grey ones. At 8 m the boulder breathes in.
- **Chest:** `[-284, 1877]`, in the crook of the stone arm, where the chisels lie. He can get there without a fight if he stays 8 m away.

### 10. The Wet Cliffs and the White Falls
The north path, metres 0 to 720. 720 m, 2.6 min. Danger 2. The north path, from the fork at metre 803.
- **Picture:** A river that reaches the edge of the land beside his feet and is gone; far below it white water spreads on turquoise, with a piece of rainbow over it.
- **On the screen:** the path runs up and to the right; the cliff and the sea lie to its left, where the land drops away up the screen.
- **Landmarks, and how each reads from above:**
  - **The White Falls: a step of 6 m, then 38 m into the sea** `[-899, 836]`, 16 x 44 x 8 m: he stands on the lip: dark water slides to an edge, and the next thing in the picture is foam forty metres down.
  - **The Warm Stones: nine flat stones through the river** `[-925, 740]`, 14 x 0.5 x 2 m: nine pale dots across a smooth band, steam curling between them.
  - **The ring of shells** `[-985, 750]`, 8 x 0.1 x 8 m: one carved shell in the moss, as wide as four men, worn by feet.
- **Ground:** canopy and ferns by turns along a shelf, wet rock, then the open moss of the terrace.
- **Shape:** the plan's river runs down a steep slope. Cut a sheer face from the lip to the water, 60 m wide; without it the lip shows only hillside.
- **Lives there:** 5 Bough apes at `[-985, 750]`.
- **Chest:** `[-921, 799]`, on the wet ledge beside the lip, behind the spray of the upper step.

### 11. Raftmakers' Cove
The north path, metres 720 to 1200. 480 m, 1.7 min. Danger 3. 
- **Picture:** A small pale bay with rafts lying in rows, all pointing the same way, none of them with a track down to the water.
- **On the screen:** the path runs up and to the right; the little beach and the sea lie to its left.
- **Landmarks, and how each reads from above:**
  - **The great raft on its rollers** `[-1366, 932]`, 9 x 2.5 x 6 m: a grid of logs and lashings, half of it still missing: a drawing of a raft.
  - **A broken hull, ribs up** `[-1412, 958]`, 8 x 2.6 x 3.5 m: a row of ribs like an open hand, their shadows longer than they are.
- **Ground:** down through trees to pale sand and chips of wood.
- **Shape:** shallows and trough as on the Strand.
- **Lives there:** 3 River otters between the wrecks, `[-1388, 974]`.
- **Chest:** `[-1351, 928]`, behind the great raft, under the logs that were to finish it.

### 12. The Drowned Steps
The north path, metres 1200 to 1562. 362 m, 1.3 min. Danger 4. 
- **Picture:** A carved stair going down into green glass: with every breath of the sea two more steps are seen, and then they are gone.
- **On the screen:** the view has turned a quarter (looking south-east): the path runs up and to the right, the stair and the sea lie up and to the left.
- **Landmarks, and how each reads from above:**
  - **The Drowned Steps: a hewn stair 9 m wide from the path down to the tide** `[-1660, 1306]`, 9 x 8 x 40 m: a ladder of light bands that turn green one by one.
  - **The Last Step, the mouth of the Black Breath** `[-1632, 1330]`, 6 x 4 x 5 m: a round black hole beside the lowest dry step; foam is drawn into it and blown out again.
- **Ground:** jungle on the land side, mangroves along the water, green light from below.
- **Shape:** the plan has the mouth 8 m above the sea. So the stair runs down in a cut 14 m wide to a landing at the height of the sea, 55 m long and open to the east. Its outer half stands .4 m under water. The mouth lies dry for one breath out of two. Keep the mangroves on the landing to its two sides.
- **Lives there:** 4 River otters on the landing, `[-1592, 1306]`. Water on three sides: the hardest pack of the mainland.
- **Chest:** `[-1654, 1287]`, in a niche of the stair wall, dry only when the sea breathes in.
- **Mouth of the Black Breath,** the hard way to the island. 2.4 km and 9 min from the town.

## The rest, shorter

### 13. Coming up on the island
Danger 5. The built Lost Shore stays exactly as it is, and its dinosaurs are the first of the whole game. The dungeon must not give them away. The temple gate stays shut; the Masters' Garden behind it waits for the pinnacles and is not in this sheet.
- **Picture:** A flooded stair, a strip of daylight, and in the sand before him a print with three toes, longer than he is.
- **On the screen:** its own cameras (js/views.js); nothing is changed.
- **Landmarks, and how each reads from above:**
  - **Top of the flooded stair (in work: Marlow)** `[-1146, 1292]`, 10.6 x 3.1 x 7.7 m: as built.

### 14. The Lone Fig and the trodden plain
The inn path, metres 170 to 615. 445 m, 1.6 min. Danger 4. **Refuge** in the crown of the fig.
- **Picture:** Short grass with black pools in it like ink, and crossing all of it the shadow of a single tree.
- **On the screen:** the path runs up and to the right out of the trees.
- **Landmarks, and how each reads from above:**
  - **The Lone Fig** `[-1965, 800]`, 70 x 62 x 70 m: first only its shade, a hundred steps of it; then roots like walls with lamps between them. The eye stays under the crown, which begins 25 m up.
- **Lives there:** 8 Tusk hogs at `[-2120, 890]`, the largest pack of the mainland, with room to run. Behind them the Sun Cat, `[-2250, 870]`.

### 15. The Sun Terraces
The south track, metres 420 to 787. 367 m, 1.3 min. Danger 4. Climbs from 54 to 150 m. Nobody outside.
- **Picture:** Green steps in long curves, like the lines of a map drawn on the hill itself.
- **On the screen:** the track runs up and to the right, along the hill.
- **Landmarks, and how each reads from above:**
  - **The door of the Masters' Tombs** `[-780, 2165]`, 12 x 7.3 x 6.4 m: a dark square in the lowest green step.

### 16. The Kettle Hills
The hill track, metres 345 to 1150; the Steam Stair down, metres 0 to 330; the bath road, metres 0 to 690. 1825 m, 6.6 min. Danger 3. From the Ring Wood over Honey Ford to the Steam Stair, down to the cove, and west to the sleeping Warm Room.
- **Picture:** White steam that drifts over wet steps and opens for a moment on green far below.
- **On the screen:** the track runs up and to the right; down the south side straight up and to the left.
- **Landmarks, and how each reads from above:**
  - **The Steam Stair** `[-1335, 425]`, 6 x 60 x 160 m: a dark wet ribbon, one side in drizzle, one in sun: the line lies across the upper landing.
  - **Honey Ford** `[-978, 540]`, 15 x 0.4 x 6 m: pale stones, steam, butterflies on them.
  - **The Warm Room, asleep until the Furnace Ways wake it** `[-1985, 290]`, 9 x 6 x 9 m: a green dome with one round hole, and when it is awake smoke out of it.
- **Lives there:** 5 Drowned watchmen on the one level landing, `[-1335, 450]`. **Chest:** `[-1327, 464]`, under the fallen roof of the customs post.

### 17. The Slow Water
The marsh track, metres 440 to 2110. 1670 m, 6.1 min. Danger 3. From the Flat Ferry to the back of the Yard.
- **Picture:** Lanes of still water between straw-coloured reeds: a maze he sees from above and cannot read from within.
- **On the screen:** the track runs up and to the left, then right along the coast.
- **Landmarks, and how each reads from above:**
  - **The milestone that only shows its number** `[559, 1723]`, 1 x 2.4 x 0.6 m: the top of a stone in a ring of still water.
  - **The house on stilts** `[654, 2245]`, 6 x 6 x 5 m: a reed roof over its own reflection.
- **Lives there:** 4 River otters in the heart of the maze, `[572, 1880]`. **Chests:** `[604, 1852]`, in a sunk boat, two lanes off the path; `[545, 1922]`, on a hump of dry mud inside a ring of reeds.

## Where danger rises

| | Who he meets | What is new |
|---|---|---|
| Nine Arches, 1 | 3 Barn hogs | striking and stepping aside |
| Strand, 2 | 6 hogs, 3 apes; 3 otters if he wants them | a pack; something that throws |
| Fern Steps, 2 | 4 hogs | less room |
| Carved Road, 3 | **the Quarry King**, then 5 apes | the first boss; can be gone round |
| Carvers' Yard, 4 | **the Moss Sloth** | a great beast; can be left asleep |
| Drowned Steps, 4 | 4 otters | their ground, not his |
| Trodden plain, 4 | 8 hogs, **the Sun Cat** | both at once, if he is careless |
| the Deep 4, the Breath 5, the island 5 | | and then the dinosaurs |

## Order of building

Each piece can be played on its own when it is done.

| | Piece | Stretches | It is done when |
|---|---|---|---|
| **1** | **The first sight** | 3, 4, 5 | he starts between the two guardians, walks out to the terrace, sees the sea, goes down to the beach and fights one pack. First the places with `guardian`, `bridge_span` and `watch_floor`, then the Tusk hogs, then the other two packs |
| 2 | From the town | 1, 2 | he walks from the Shore Gate to the Strand without a seam. What Agent 186 has dressed is brought to this sheet |
| 3 | To the stair | 6, 7 | the King can be fought and gone round; he rests at the camp and stands before the Dry Stair |
| 4 | The green way round | 8 | there are two ways, and he chooses at the Green Gate |
| 5 | The first great beast | 9 | the Sloth can be fought, and left asleep |
| 6 | The north path | 10 | he stands on the lip |
| 7 | The hard way down | 11, 12 | he stands on the Last Step when it falls dry |
| 8 | Joining the island | 13 | with the Carvers' Deep; can come right after piece 3 |
| 9 | The far green | 14, 15 | |
| 10 | The edges | 16, 17 | the Kettle Hills together with Rainward, as in `build_order` |

**For piece 1 in the engine:** `js/wild/eye.js` and `VIEWS.wild` still hold low views with a horizon (pitch 15 to 19 along the road). The mainland wants `{pitch:50, dist:17.3, fov:36, yaw:135}` everywhere, and at `[-575, 1150]`, radius 14, standing still, `{pitch:28, dist:20, fov:54, yaw:112}`. Worked out, not tried.

## For the owner

1. **Who lives here:** A, B, C, or a mix. Our advice: A.
2. **The lookout view.** At two places, the Watchers' Terrace and the top of the Steam Stair, may the eye sink while he stands still, so that the island comes into the picture? Our advice: yes, there and nowhere else. Without it he sees water, surf and the flying shadows, but never the island itself.
3. **Does resting at a refuge fill his health?** Nothing heals him today, and the first bed comes after the first boss. Our advice: yes, a rest fills it, and nothing else does.
