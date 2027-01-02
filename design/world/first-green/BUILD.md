# The First Green: build sheet

What stands where between the town's Shore Gate and the two mouths under the Hollow Sea, and then the rest of the section. It follows `../world.json`. All names are proposals.

## Who lives here: three grounds

The owner took all three rosters. So the mainland has three parts, and he feels under his feet when he goes from one to the next. Cards for every creature: `creatures.md`. No dinosaurs anywhere: they belong to the island.

| | The jungle | The works | The wet ground |
|---|---|---|---|
| **Who** | the old animals | the Watch: masked watchers under a vow. Nobody walks toward the island | what grew in the shells |
| **Where** | the Carved Road down to its court, the Fern Steps, the north path to the falls, the plain of the Lone Fig | the Watchers' Walk, the Carved Road behind the fallen guardian, camp, quarry, terraces, the mouth of the Deep, the rafts in the cove | the sand of the Strand, the Drowned Steps and the mouth of the Breath, the Kettle Hills, the delta |
| **Under his feet** | moss, earth rooted up in furrows, flattened ferns | swept stone, pale chips, straight edges, ropes laid in lines; no leaf lies where it fell | sand, mud, a hand of water, empty shells that get larger |
| **In his ears** | the jungle is loud | it goes quiet: rope creaking, one chisel far off | water, and a dry clicking that stops when he stops |
| **Packs** | Tusk hogs, Bough apes, River otters | Haulers, Rope men, Shell divers | Palm thieves, Ford crabs, Glass wings |
| **Alone** | the Moss Sloth, the Sun Cat | the Mason, the Night Hunter | the Green Mantis, the Plated One |
| **Great fight** | **the Quarry King** | **the Foreman** | **the Hermit** |

Two guests: the Barn hogs belong to the town's fields, the Drowned watchmen to the rain city; they stand only at the two edges of the section.

**Why this split.** The land gives it. The high inland side is jungle; the carvers' places lie together in the south-east round the stair, with one arm out to the sea; everything that is wet lies low. Two changes to the first idea: the **sand of the Strand** belongs to the shells but the **road above it** to the animals, so that the first piece has two grounds from the start; and **each dungeon mouth has its own keeper**, the Watch at the Deep, the shells at the Breath.

### The three great fights

| | Where | Why there |
|---|---|---|
| **The Quarry King holds the road** | the court on the Carved Road, `[-345, 1430]` | He is the plainest of the three: one body, open floor, one thing to watch, the block. He took the road from the Watch: behind him begins their ground, and they have not got it back. He can be passed along the beach |
| **The Foreman, a fight of his own** | the Carvers' Yard, `[-308, 1856]` | The sledge needs 38 m of level floor and rock to run into. Nobody has to go there. It is the hardest the section has above ground |
| **The Hermit, keeper of a dungeon** | the landing of the Drowned Steps, `[-1597, 1331]` | It needs a tide, slabs and sand side by side. It sits on the mouth of the Black Breath, so the hard way to the island is hard from its first step. The head it wears is the one that is missing at the Green Gate |

The Drowned Carver stays the end of the Carvers' Deep.

### Where two grounds meet

Four borders, each a thing he can see. At three of them two kinds are at war. They wake only when he comes near, their blows on each other do half, and never more than three blows reach him at once (`creatures.md`).

- **The Turn and the Watchers' Walk**, `[-411, 1111]`, the jungle and the works. He sees: the two posts of the Walk; behind them not one leaf lies on the slabs. What happens: nobody fights. Hogs follow him to the posts and stop.
- **The Strand**, `[-532, 1226]`, the jungle and the wet ground. He sees: where the grass ends: furrows above it, rings of little sand balls below it. What happens: hogs come down for crabs. When he wakes both, two hogs turn on the thieves: they throw them on their backs, and the thieves hold them by the legs.
- **The Carved Road**, `[-406, 1488]`, the jungle and the works. He sees: the fallen guardian across the road: stones thrown by apes lie on its north side, and its south side is swept. What happens: three apes throw stones over it at five of the Watch, who answer with slings. It goes on until he comes within 12 m; then the nearer side turns on him first, the other goes on fighting.
- **Raftmakers' Cove**, `[-1418, 980]`, the works and the wet ground. He sees: the broken hull: west of it crab holes, east of it ropes coiled and laid in a row. What happens: the divers keep the ford crabs off the rafts. If he draws the crabs over the line, one diver turns to them.

### The Watch: what is shown and what not

They are masked, grown, all alike, and they strike first at whoever walks toward the water. They never speak, plead or flee. What he sees of them is work: ropes, stone, swept floors. No village, no beds, no food, no families, nothing that could be a home. The camp is a workplace they have left; they do not cross its ring of flat stones, and that is why it is a refuge. The rafts in the cove are not theirs: others wanted to reach the island, and the Watch broke them.

![The stretches](stretches.jpg)

| File | |
|---|---|
| `stretches.json` | every spot below as data: outlines, 250 groups of plants, landmarks, packs, chests, far sights, heights |
| `assets.md` | what exists, with its path, and the 56 things to make |
| `creatures.md` | a card for each of the 20 kinds, and the order of making |
| `world-changes.json` | notes for `world.json`; empty, all are done |
| `check.mjs` | `node design/world/first-green/check.mjs`: proves the data against the plan and against the camera. After moving a spot: `--write`, then `picture.mjs` |

**How to read it.** Positions are `[x, z]` of the plan. "Metre 1270" is counted along the Carved Road from the Shore Gate, 100 m from the middle of the town. Right and left are his, walking away from the town. Minutes are running (4.6 m/s), without a fight.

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
- Packs are easy and fast, 24 m or more apart. Lone beasts are the danger and have 12 m of clear ground. Nobody comes within 60 m of a refuge.

## When he sees the sea

1. **Nowhere on the road.** He hears it from metre 1147 on. The island is not shown, only the sign over it, from the bridge of the town.
2. **The Watchers' Terrace, first time.** At metre 1270 a stone walk leaves the road and runs out level over the falling land, 171 m, on ever taller piers, to a half-moon 24 m above the surf. In the normal view the upper half of the picture is surf and turquoise water. If he stands still at the rim, the eye sinks to the lookout view: the near shore of the island and the lower half of its jungle at the upper edge, 380 m away, and winged shadows crossing the water below it. No sky. What makes them cannot be told from here.
3. **The Strand:** the surf itself, at his feet.
4. **The lip of the White Falls:** foam forty metres straight down.
5. **The Raftmakers' Cove** and **the Drowned Steps:** water at his feet.
6. **The top of the Steam Stair,** for whoever comes from the rain city: lookout view.

## The way, stretch by stretch

### 1. The Nine Arches
The Carved Road, metres 0 to 602. 602 m, 2.2 min. Danger 1. In the home ring; only what the way needs. It begins at the Shore Gate, at the end of the town's Shore Arm (`../town.json`).
- **Picture:** A pale stone ribbon low over clear green water, the shadow of nine arches on it, and steep grass going up on both sides.
- **On the screen:** the road runs straight up the screen to the bridge; behind it, it swings to the right, turns once, and climbs up and to the left.
- **Landmarks, and how each reads from above:**
  - **Nine Arches** `[-226, 318]`, 96 x 7 x 6 m: the light deck between two low walls, clear water sliding out from under it, and on the water the shadow of the arches, close by: after the gorge under the town this is a bridge one could jump from.
  - **The first waystone** `[-375, 475]`, 1 x 2.4 x 0.6 m: a small upright thing with a shadow twice its length lying over the road.
- **Where the town ends:** towers, paving and the round place before them (to metre 30) belong to the town. Its floor already has roots and ferns in the joints; the road goes on from there as trodden earth with single slabs. The town's view turns by 3 degrees to ours and comes in from 22 to 17 m, over the first 30 m.
- **Ground:** short grass, open sky, and a deep green valley: the river comes out of the gorge and lies some 40 m below the gate. The wall of trees begins at metre 550, high on the far side.
- **Shape:** the plan has the road as it should be, never steeper than 20 in 100: down in a shallow cutting, over the river, behind the bridge to the right, round one bend near `[-334, 318]` at metre 430, and up. Where it climbs, the slope stands steep on its right and falls away on its left: a low wall there, nothing tall. The bridge stands on the floor of the valley, its deck at 15 m, 6 m over the water, 96 m long with its middle at `[-226, 318]`. It is low on purpose: the town was the bridge over the abyss, this is the one beside the water.
- **Before the bend:** on the right, where the road swings round, a meadow 20 m across, made level at 22 m, for the first fight.
- **Lives there:** 3 Barn hogs at `[-284, 334]`, on that meadow.
- **Chest:** `[-261, 344]`, at the foot of the last arch, on the upstream side of the far bank; from the deck only its shadow shows.

### 2. The Fern Cut
The Carved Road, metres 602 to 952. 350 m, 1.3 min. Danger 1. 
- **Picture:** Worn slabs striped with the shadows of fern fronds, a low carved wall, and a clear brook beside it with four stepping stones.
- **On the screen:** the road runs up and to the left; the brook lies on its right, up the screen, where nothing covers it.
- **Landmarks, and how each reads from above:**
  - **The brook and its four stepping stones** `[-411, 619]`, 5 x 1 x 190 m: a bright moving band along the road, pebbles seen through it; the stones are four pale squares across it.
  - **The fallen giant** `[-408, 682]`, 13.5 x 3 x 2.9 m: a mossy trunk as long as the picture is high, a bridge for ferns, its root plate like a hand.
  - **The fork stone** `[-385, 729]`, 1 x 2.4 x 0.6 m: it stands exactly where a paler path leaves the slabs.
- **Ground:** slabs begin one by one at metre 647. On the right a brook, 4 m wide and knee-deep, runs along the road from metre 637 to 832, with a low carved wall between. Ferns on the left never higher than a knee at the edge, tree ferns 10 m off.
- **Shape:** the brook is cut by hand and ends in a pool under the fork. Right bank 1.5 m high behind it.
- **Lives there:** nobody. Green beetles on the wall, birds that stay until he is beside them.
- **Chest:** `[-409, 696]`, behind the fallen giant; one goes in round its roots, and the trunk covers him while he opens it.

### 3. The Green Gate
The Carved Road, metres 952 to 1137. 185 m, 0.7 min. Danger 2. Danger 2 begins here.
- **Picture:** A round bright clearing after all the shade, and two long shadows of seated giants lying across the road.
- **On the screen:** the road runs up and to the left.
- **Landmarks, and how each reads from above:**
  - **The western guardian** `[-345, 909]`, 4.5 x 9 x 5 m: broad stone shoulders and the back of a bowed head below him at eye height, moss on both; its shadow reaches over the road.
  - **The eastern guardian, its head gone** `[-326, 901]`, 4.5 x 7 x 5 m: the same shoulders and between them a flat broken neck with a fern growing in it. He meets the head again at the Drowned Steps, on the Hermit.
  - **The fern stone** `[-324, 920]`, 1 x 2.4 x 0.6 m: where a second path leaves the round.
- **Ground:** a round 44 m across, moss turf, worn slabs in the middle, cycads at the rim. After 300 m of shade it is bright.
- **Lives there:** nobody. The calm before the Walk is on purpose.
- **Chest:** `[-323, 891]`, behind the headless guardian, between its seat and the ferns.

### 4. The Turn and the Watchers' Walk
The Carved Road, metres 1137 to 1347. 210 m, 0.8 min. Danger 2. The Walk adds 171 m each way. It is the moment the section is built for.
- **Picture:** A half-moon of carved stone over nothing: below its edge the crowns of trees, then white surf, then clear turquoise water with reefs in it.
- **On the screen:** the road runs straight up; the Watchers' Walk leaves it up and to the right, over the falling land.
- **Landmarks, and how each reads from above:**
  - **The two posts of the Watchers' Walk** `[-414, 1106]`, 7 x 3 x 1.5 m: two square tops with a shell on each; between them slabs go on where the ground does not.
  - **The Watchers' Walk** `[-500, 1143]`, 150 x 24 x 8 m: a straight pale deck with tree crowns below it on both sides, smaller with every step: he sees the height grow.
  - **The Watchers' Terrace** `[-575, 1150]`, 24 x 24 x 14 m: a half-moon of rings, wave, shell, knot, and its straight side is the walk he came by.
  - **Two guardians at the rim** `[-578, 1164]`, 4.5 x 9 x 5 m: heads and shoulders left and right of him, looking where he looks; their shadows point inland.
- **In the plan:** the Walk and its terrace are real places there (`watcherswalk`, `watchers`); the ground stands in for the piers. In the game it is a deck one can walk under.
- **Ground:** the road falls 30 m between metres 1147 and 1347 through tree ferns. On the Walk bare stone, moss in the joints, no plant.
- **Shape:** a level place at metre 1270 where the Walk begins. Deck 6 m wide at 24 m, parapets a hand over the knee, so that he cannot fall but sees down. The Walk leads west: where it is high it hides who is under it or up to 28 m south of it, so nothing stands there.
- **Lives there:** at the middle of the Walk, `[-497, 1142]`, 2 Haulers stand like posts, one on each side, and let him pass. He may look at the sea as long as he likes. On his way back their rope lies across the deck. They come with piece 3; until then the Walk is empty.

### 5. The Strand
The Carved Road, metres 1347 to 1597. 250 m, 0.9 min. Danger 2. Its south end is harder than the rest. He comes down by the Sunk Stair, or off the road wherever he likes.
- **Picture:** Clean pale sand with the surf drawing its line across the picture, and in the shallows a stone face as large as a boat, looking up at him through the water.
- **On the screen:** the road runs up and to the left, the beach lies to its right, and the surf comes in from the upper right corner.
- **Landmarks, and how each reads from above:**
  - **The Sunk Stair** `[-532, 1200]`, 10.6 x 3.1 x 7.7 m: broad stripes of light and shade that run out into smooth sand.
  - **The Drowned Watcher** `[-588, 1246]`, 14 x 3 x 5 m: a whole human figure lying in a hand of water: face, folded arms, and the foam that runs round them.
  - **The Three Teeth** `[-574, 1292]`, 9 x 2.8 x 5 m: three dark rocks with white rings of foam, the only dark thing on the beach.
- **Ground:** the road on its shelf, low ferns, a grass slope, then sand 25 to 30 m wide and nearly flat. On the sand nothing grows.
- **Shape:** the sand at most 8 in 100. Before the south end shallows 7 m wide and .4 m deep, then a trough 1.15 m deep: the plan's sea floor drops to 1 m at once. The Drowned Watcher lies in 30 cm.
- **Lives there:** *above the sand, the jungle:* 6 Tusk hogs on the grass slope, `[-502, 1238]`, and 4 on the road, `[-448, 1351]`. *On the sand, the wet ground:* 7 Palm thieves along the tide line, `[-560, 1222]`, and 3 Ford crabs buried south of the rocks, `[-570, 1338]`. The hogs alone make the piece playable; the crabs follow.
- **Chest:** `[-565, 1297]`, between the Three Teeth, in their shade.

### 6. The Carved Road
The Carved Road, metres 1597 to 1822. 225 m, 0.8 min. Danger 3. **The boss of the road stands here.**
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
- **Lives there:** the Quarry King at `[-345, 1430]`. He sits on his block in the middle and watches; he gets up at 9 m. Behind him 3 Bough apes, `[-382, 1471]`, throw stones over the fallen guardian at the Watch beyond it: 3 Rope men, `[-428, 1509]`, and 2 Haulers beside them.
- **Here the ground changes:** north of the fallen guardian roots, dung and thrown stones; south of it the slabs are swept.
- **Round him:** along the beach from the south end of the Strand, and up to the camp. He holds the road, not the country.
- **Chest:** `[-393, 1421]`, between two roots of the Splitting Fig, on the far side from the court.

### 7. The Carvers' Camp and the Dry Stair
The Carved Road, metres 1822 to 1982. 160 m, 0.6 min. Danger 3. **Refuge.**
- **Picture:** Three roofs of dry leaves round the fire where chisels were hardened, a giant on a wooden sledge with its ropes still tight, and a black stair going down into pale rock.
- **On the screen:** the road runs up and to the left into the camp; the stair lies to the right of it.
- **Landmarks, and how each reads from above:**
  - **Three roofs of leaves** `[-441, 1676]`, 5 x 3.2 x 4 m: three ribbed brown squares in a ring, up the screen from the fire; one goes round them, not under.
  - **The guardian on the sledge, half finished** `[-462, 1634]`, 11 x 5 x 5 m: a man of stone to the waist, the rest a block, on two long beams; four ropes run over the grass to where the haulers dropped them.
  - **The Dry Stair** `[-488, 1668]`, 12 x 7.3 x 6.4 m: a pit cut into pale rock, each step darker than the last: the one black thing in a bright place.
- **Ground:** swept earth, a ring of flat stones, old trees behind it up the screen.
- **Shape:** the camp level, 34 m across, at 19.5 m. The stair in a pit of 10 x 16 m, 6 m down to the doorway, its walls carved with a line of hauling figures going down with him. The roofs are not for walking under.
- **Mouth of the Carvers' Deep,** the fair way to the island. 7.2 min from the Shore Gate.

### 8. The Fern Steps
The fern track, metres 0 to 614. 614 m, 2.2 min. Danger 2. The green way round: it leaves the Green Gate on the left and comes into the court of the Carved Road. About as long as the road.
- **Picture:** Three pools one below the other, each another green, with white water between them and round fern crowns like wheels beside the path.
- **On the screen:** the path runs up and to the left; the stream and its falls lie on its right, up the screen, their faces to him.
- **Landmarks, and how each reads from above:**
  - **Upper step, 2 m** `[-248, 1057]`, 6 x 2 x 3 m: a white line, and below it rings in green water.
  - **Middle step, 5.5 m: one can walk in behind it** `[-243, 1087]`, 14.3 x 7.9 x 12.6 m: the stream on top of the rock, the white sheet, the pool: all three in one picture, because the land drops toward him.
  - **Lower step, 2 m** `[-236, 1122]`, 6 x 2 x 3 m: a second white line; the stream ends in a dark crack.
- **Ground:** rock, moss, pebbles; horsetail at the pools.
- **Shape:** the plan has it: the Fern Beck, from a spring at `[-266, 1016]` down three steps (2, 5 and 2 m) to a crack in the rock at `[-231, 1142]`, its pools at 42.4, 37.2 and 35.3 m. By hand come the sheer faces of the steps: the net of the plan is 10 m wide and shows them as slopes.
- **Lives there:** 4 Tusk hogs where the path leaves the glade, `[-270, 990]`. 4 River otters at the low pool, `[-227, 1163]`. And at `[-273, 1313]`, 17 m from the path, the Moss Sloth, asleep: one green boulder among grey ones. Nobody has to wake it.
- **Chest:** `[-249, 1087]`, in the hollow of the rock behind the middle fall; its iron glints through the water.

### 9. The Carvers' Yard
The south track, metres 75 to 460. 385 m, 1.4 min. Danger 4. **A great fight. Nobody has to take it.** The middle of the floor is 250 m from the camp.
- **Picture:** A white floor of stone chips, and giants of stone lying half in the rock round it, and across it the two straight tracks of a sledge.
- **On the screen:** the track runs up and to the left, then past the floor; the cut rock stands at the top of the picture.
- **Landmarks, and how each reads from above:**
  - **Half a guardian, head and one arm out of the rock** `[-294, 1883]`, 8 x 6 x 5 m: a great face on its side at the top of the picture, chisel lines fanning round it like rays.
  - **A back and a foot, the rest still mountain** `[-315, 1888]`, 8 x 6 x 5 m: long smooth curves in rough rock.
  - **The cut wall** `[-304, 1897]`, 11.4 x 5.1 x 5 m: straight steps in the rock: nothing else in the jungle is straight.
- **Ground:** trees to metre 215, then white sun on pale chips. The track to the terraces and the delta crosses the floor; whoever does not want the fight leaves it before and goes round.
- **Shape:** a level floor 38 m across at 68 m, on the flat shoulder of the hill. Cut the rock on its south side 6 m high.
- **Lives there:** the Foreman on his sledge, `[-308, 1856]`, with the 8 Haulers who draw it. The tracks of the sledge are worn into the floor and show where it runs. On the way there, beside the track, a glade of knee-high ferns: one of them is the Night Hunter, `[-389, 1814]`.
- **Chest:** `[-284, 1877]`, in the crook of the stone arm, where the chisels lie. It opens only after the fight.

### 10. The Wet Cliffs and the White Falls
The north path, metres 0 to 720. 720 m, 2.6 min. Danger 2. The north path, from the fork at metre 850.
- **Picture:** A river that reaches the edge of the land beside his feet and is gone; far below it white water spreads on turquoise, with a piece of rainbow over it.
- **On the screen:** the path runs up and to the right; the cliff and the sea lie to its left, where the land drops away up the screen.
- **Landmarks, and how each reads from above:**
  - **The White Falls: a step of 6 m, then 38 m into the sea** `[-899, 836]`, 16 x 44 x 8 m: he stands on the lip: dark water slides to an edge, and the next thing in the picture is foam forty metres down.
  - **The Warm Stones: nine flat stones through the river** `[-925, 740]`, 14 x 0.5 x 2 m: nine pale dots across a smooth band, steam curling between them.
  - **The ring of shells** `[-985, 750]`, 8 x 0.1 x 8 m: one carved shell in the moss, as wide as four men, worn by feet.
- **Ground:** canopy and ferns by turns along a shelf, wet rock, then the open moss of the terrace.
- **Shape:** the plan has the face: 60 m wide, from 46.5 m down to the sea. By hand come its rock and the ledge beside the lip.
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
- **Lives there:** 3 Shell divers, `[-1388, 974]`, who keep the rafts from the water. West of the broken hull 3 Ford crabs, `[-1446, 976]`.
- **Chest:** `[-1351, 928]`, behind the great raft, under the logs that were to finish it.

### 12. The Drowned Steps
The north path, metres 1200 to 1562. 362 m, 1.3 min. Danger 4. 
- **Picture:** A carved stair going down into green glass: with every breath of the sea two more steps are seen, and then they are gone.
- **On the screen:** the view has turned a quarter (looking south-east): the path runs up and to the right, the stair and the sea lie up and to the left.
- **Landmarks, and how each reads from above:**
  - **The Drowned Steps: a hewn stair 9 m wide from the path down to the tide** `[-1664, 1324]`, 9 x 8 x 40 m: a ladder of light bands that turn green one by one.
  - **The Last Step, the mouth of the Black Breath** `[-1632, 1330]`, 6 x 4 x 5 m: a round black hole beside the lowest dry step; foam is drawn into it and blown out again.
- **Ground:** jungle on the land side, mangroves along the water, green light from below.
- **Shape:** the plan has the cut stair, from `[-1690, 1312]` down to the mouth at 0.5 m, and the landing before it at the height of the sea, open to the east, 14 m wide. For the fight the landing is made 32 m wide by hand round `[-1600, 1331]`. Its outer half stands .4 m under water. The mouth lies dry for one breath out of two. Keep the mangroves on the landing to its two sides.
- **Lives there:** 4 Glass wings over the path, `[-1656, 1215]`. On the landing, `[-1597, 1331]`, the Hermit: a sleeping stone face in shallow water. Slabs in the middle of the landing, 9 m across, sand round them: on the slabs its claw jams.
- **Chest:** `[-1655, 1320]`, in a niche of the stair wall, dry only when the sea breathes in.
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
- **Lives there:** 8 Tusk hogs at `[-2120, 890]`, the largest pack of the mainland, with room to run. Behind them the Sun Cat at its Sunning Stone, `[-2250, 870]`, one flat warm rock worn smooth. The hogs run from it.

### 15. The Sun Terraces
The south track, metres 460 to 826. 366 m, 1.3 min. Danger 4. Climbs from 54 to 150 m.
- **Picture:** Green steps in long curves, like the lines of a map drawn on the hill itself.
- **On the screen:** the track runs up and to the right, along the hill.
- **Landmarks, and how each reads from above:**
  - **The door of the Masters' Tombs** `[-780, 2165]`, 12 x 7.3 x 6.4 m: a dark square in the lowest green step.
- **Lives there:** the Mason, `[-664, 2122]`, cutting a step that is longer than all the others.
- **What it was: the bread gardens.** Whoever hauled the guardians to the sea had to be fed, and the people of the Carved Road fed them from this one hill. They cut the steps, 43 of them, each as high as a man's hip. Water begins at the top, and everything on the hill follows its way down:
  - **The Pourer** `[-787, 2156]`, top, right of the tomb's door: a stone figure over the spring, which comes out of the rock between two posts. Its bowl is gone. The masters are buried beside it, where the water begins.
  - **The sun basins** `[-747, 2160]`, top, left of the track: six stone basins in two ranks. The spring is too cold for what grew here, so it lay in them for a day, a foot deep, in the sun.
  - **The channel and the water stair**, four to eight metres right of the track from the first step to the last: one straight line of stone down the whole hill, a chute and a flight of six steps in every edge. The sign of the place from above.
  - **The beds** `[-566, 2077]`, steps 81 to 84, left: four treads over each other between field walls, for bread palms in rows. Their water comes under the road, and down beside them from wall to wall.
  - **The grinding floor** `[-547, 2059]`, step 78, left: paved, two carved rollers that crushed the dried pith.
  - **The washing troughs** `[-534, 2055]`, steps 75 and 76, left: the meal is poison until it has lain in running water for five days.
  - **The drying floor** `[-506, 2035]`, step 68, left: paved, as wide as three treads, walls below and above it. **The store** `[-520, 2022]`, step 72, right: gourds and jars, as they were left.
- **What the Watch has done:** shut the spring (a white block before its mouth, five masks on posts), so the channel is dry to the bottom and only rain stands in the basins. Nothing is broken. The turf is clipped over what was sown. The beds are being cleared from the lowest up, each left in its rows: a white stone for each palm, stumps, palms cut short, palms that still bear. The trunks lie stacked, as rollers for the blocks. On the drying floor they dry their hauling ropes. A white stone at the end of each step: they count here too.
- **The way up:** the track, a ramp for sledges through all steps; beside it the water stair, which he can climb as well.
- **Open ground for packs**, off the track: `tread_low [-597, 2106]` above the beds, left; `tread_middle [-705, 2160]` above the Mason, left; `tread_high [-753, 2127]` under the top, right. Each 11 m round and level. The Mason alone at metre 690.

### 16. The Kettle Hills
The hill track, metres 316 to 1116; the Steam Stair down, metres 0 to 305; the bath road, metres 29 to 719. 1795 m, 6.5 min. Danger 3. From the Ring Wood over Honey Ford to the Steam Stair, down to the cove, and west to the sleeping Warm Room.
- **Picture:** White steam that drifts over wet steps and opens for a moment on green far below.
- **On the screen:** the track runs up and to the right; down the south side straight up and to the left.
- **Landmarks, and how each reads from above:**
  - **The Steam Stair** `[-1335, 450]`, 6 x 60 x 160 m: a dark wet ribbon, one side in drizzle, one in sun: the line lies across the upper landing.
  - **Honey Ford** `[-978, 540]`, 15 x 0.4 x 6 m: pale stones, steam, butterflies on them.
  - **The Warm Room, asleep until the Furnace Ways wake it** `[-1985, 290]`, 9 x 6 x 9 m: a green dome with one round hole, and when it is awake smoke out of it.
- **Lives there:** the Plated One in the warm mud above Honey Ford, `[-880, 500]`. 5 Drowned watchmen on the one level landing, `[-1335, 450]`: the last of Rainward. **Chest:** `[-1327, 464]`, under the fallen roof of the customs post.

### 17. The Slow Water
The marsh track, metres 440 to 2110. 1670 m, 6.1 min. Danger 3. From the Flat Ferry to the back of the Yard.
- **Picture:** Lanes of still water between straw-coloured reeds: a maze he sees from above and cannot read from within.
- **On the screen:** the track runs up and to the left, then right along the coast.
- **Landmarks, and how each reads from above:**
  - **The milestone that only shows its number** `[559, 1723]`, 1 x 2.4 x 0.6 m: the top of a stone in a ring of still water.
  - **The house on stilts** `[654, 2245]`, 6 x 6 x 5 m: a reed roof over its own reflection.
- **Lives there:** 5 Glass wings over the first lanes, `[566, 1772]`; 4 Ford crabs in the heart of the maze, `[572, 1880]`; at its far end the Green Mantis, `[622, 1975]`, a bundle of reeds that stands a little too regularly. **Chests:** `[604, 1852]`, in a sunk boat, two lanes off the path; `[545, 1922]`, on a hump of dry mud inside a ring of reeds.

## Where danger rises

| | Who he meets | What is new |
|---|---|---|
| Nine Arches, 1 | 3 Barn hogs | striking and stepping aside |
| Strand, 2 | 6 and 4 Tusk hogs; 7 Palm thieves and 3 Ford crabs if he goes on to the sand | a real pack; two kinds at war |
| Fern Steps, 2 | 4 hogs, 4 otters; the Moss Sloth if he wakes it | water; letting something lie |
| Carved Road, 3 | **the Quarry King**, then apes and Watch | the first boss; can be gone round |
| Raftmakers' Cove, 3 | 3 Shell divers, 3 Ford crabs | an enemy behind a shield |
| Drowned Steps, 4 | 4 Glass wings, **the Hermit** | a floor that goes under |
| Carvers' Yard, 4 | the Night Hunter, **the Foreman** | the hardest above ground; nobody has to go |
| Trodden plain, 4 | 8 hogs, the Sun Cat | both at once, if he is careless |
| the Deep 4, the Breath 5, the island 5 | | and then the dinosaurs |

## Order of building

Each piece can be played on its own when it is done.

| | Piece | Stretches | Needs first | It is done when |
|---|---|---|---|---|
| **1** | **The first sight** | 3, 4, 5 | Tusk hogs | he starts between the two guardians, walks out to the terrace, sees the sea, goes down to the beach and fights one pack. Places with `guardian`, `bridge_span`, `watch_floor` |
| 2 | From the town | 1, 2 | Barn hogs (coat) | he walks from the Shore Gate to the Strand without a seam |
| 3 | To the stair | 6, 7 | Haulers, Rope men (gear), the Quarry King | the King can be fought and gone round; he rests at the camp and stands before the Dry Stair |
| 4 | The green way round | 8 | nobody new: the hogs are there | there are two ways, and he chooses at the Green Gate |
| 5 | The great fight of the Watch | 9 | the Foreman | the sledge can be stopped, and the Yard left alone |
| 6 | The north path | 10 | Bough apes | he stands on the lip |
| 7 | The hard way down | 11, 12 | Shell divers (gear), the Hermit | the Hermit is beaten and the Last Step falls dry |
| 8 | Joining the island | 13 | nobody new | with the Carvers' Deep; can come right after piece 3 |
| 9 | The far green | 14, 15 | the Mason (gear); hogs are there | |
| 10 | The edges | 16, 17 | Drowned watchmen (coat), Ford crabs | the Kettle Hills together with Rainward, as in `build_order` |

Seven new bodies make all ten pieces playable: hog, masked man, Quarry King, Foreman, ape, Hermit, ford crab. The other six (otter, sloth, cat, dragonfly, mantis, millipede) fill them up. Full order: `creatures.md`.

**For piece 1 in the engine:** `js/wild/eye.js` and `VIEWS.wild` still hold low views with a horizon (pitch 15 to 19 along the road). The mainland wants `{pitch:50, dist:17.3, fov:36, yaw:135}` everywhere, and at `[-575, 1150]`, radius 14, standing still, `{pitch:28, dist:20, fov:54, yaw:112}`. Worked out, not tried.

## For the owner

1. **Health and damage** of every creature in `creatures.md` are proposals for you to set when you have played them.
2. **The lookout view.** At two places, the Watchers' Terrace and the top of the Steam Stair, may the eye sink while he stands still, so that the island comes into the picture? Our advice: yes, there and nowhere else. Without it he sees water, surf and the flying shadows, but never the island itself.
3. **Does resting at a refuge fill his health?** Nothing heals him today, and the first bed comes after the first boss. Our advice: yes, a rest fills it, and nothing else does.
