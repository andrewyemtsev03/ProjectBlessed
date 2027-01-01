# The open world: the layout

One seamless continent, about 6 km across, with the town in its middle. One life. The farther he walks, the deadlier. This folder is the plan, not the game: nothing in `game/` uses it yet. All names and all creatures that are not built are proposals.

| File | What it is |
|---|---|
| `world.json` | The world. **The only file to edit**: heights, coast, rivers, lands, places, roads, sights, creatures |
| `index.html` | The map. Opens by double click or from any static server |
| `check.mjs` | `node design/world/check.mjs`: says in plain words what is wrong, and puts a fresh copy of `world.json` into `index.html` (a page opened from the disk may not read its neighbours). About ten seconds. **Run it after every edit** |
| `reckon.js`, `paint.js`, `viewer.js` | The sums (also used by the check), the painting of the ground, the page |
| `pictures.mjs` | `node design/world/pictures.mjs`: takes `preview.png` and `pictures/map-*.jpg` from the page again. Needs Playwright |
| `pictures/` | Close-ups of the map, and small copies of the approved pictures of the built places |

## What the world is

**Everything follows from one fold.** Two lands were pushed together and threw up the Long Spine, from the north-western moor to the south-east.

- **West of it, it rains.** The Weirwater collects that rain and has drowned half of Rainward behind the Long Weir.
- **On it lies snow.** A glacier runs down to the Ice Sea and has cut the Cold Sleeve, a fjord a kilometre deep. Under the ice of Glass Tarn begins the Meltwater: it leaps down Lantern Pass, runs under the town wall, and ends in the three arms of the Slow Water.
- **The town stands where it stands** because there is the lowest dry bridge over that river. Five roads meet.
- **East of it, no rain arrives.** Cold steppe, wheat, red canyon, sand: each one step drier than the last. The Red Step, the cliff under the wheat, is the last edge of the same fold. The Dry Red cut the canyon; its water now runs under the sand.
- **In the south-west lies a line of old fire:** the Hollow Sea (a drowned crater), the Green Crater, the Smoking Reef, the rocks called the Beads. The ground is still warm. That is why there is a jungle next to a cold city, and the Kettle Hills between them are where it shows.

| | |
|---|---|
| Across | 6.4 x 6.0 km, 26.9 km² of land, 35.6 km of coast, highest peak 632 m |
| Places | 133: 9 built, 124 proposed. Of the proposed ones 14 are refuges, 7 dungeons, and one is the hall where two of them meet |
| Crafted by hand, every metre | 1.15 km², 4.3 %, as much as 156 Lost Shores |
| Hand-directed wild country | 24.9 km², 92 %, in 56 countries |
| Roads and tracks | 13 km and 58 km |
| Farthest place on foot | The Last Mile, 5011 m: 11 min 8 s sprinting, without a fight |

The twelve lands, each with its light, weather, inhabitants, landmark, reason to go and way to kill him, are in `lands` and on the map under "Lands". Density differs on purpose: crowded in Rainward, the valley and the canyon; the Pale Reach has seven places on 2.4 km².

### Five ways out of the town

| Road | Character |
|---|---|
| The Valley Road, north | Honest: it climbs, gets colder, and one gate stands at the end |
| The City Road, west | The shortest way to a boss. Night, rain, walls, corners |
| The Carved Road, south-west | It closes in tree by tree, until the sea lies there and the island in it. **The first slice** |
| The Ferry Road, south | The slow one, with the river, until there is no road any more |
| The Harvest Road, east | Wide and bare: everything sees him, and he sees everything |

### The border between jungle and city

It used to be a line. Now it is a land of its own, **the Kettle Hills**: 300 to 400 m of laurel, steam and ruined baths, where the city went to get warm. Honestly told, the jungle is now one step warmer in the file than before, and the climate rule no longer lets it touch Rainward at all. Three ways lead over: the Steam Stair, the Bath Road, and the Furnace Ways below.

### Two dungeons under the Hollow Sea

Decided by the owner on 1 Jan 2027: "I want there to be two dungeons that interconnect so you can come in and come out from different sides." How they look and what they are called is our proposal.

- **The Carvers' Deep** goes down at the Carvers' Camp on the eastern shore: carved, with green light, still water and beasts of stone. Everything that lives in it is in the game today.
- **The Black Breath** goes down at the Drowned Steps in the western mangroves. Nobody carved it: it is a pipe the fire left, black glass, warm, without a light, and the tide breathes through it. Blind runners hunt by sound and want him to stand still; the water wants him to run. Danger 5.
- **They meet under the Unfinished Beast**, the largest beast the carvers ever began, half out of the rock. Here they broke through into the pipe and stopped, all on one day. It is no refuge, but its keeper, the Drowned Carver, lets him pass unless he touches the stone.
- **From there two stairs go up to the island**: one to the arrival cove in the west (`start` in the place's `anchors.json`), one to the back of the sea cave in the east (`cave`).

What that means with one life:

1. **The fair first way:** in beside the refuge, through the Deep, out at the cove in front of an easy pack.
2. **The hard way:** in from the west, blind. It joins the Deep under the stone head, so it too can come up at the cove.
3. **Only from within:** the Lamp Stone at the back of the sea cave. From below it does not move, so nobody surfaces by mistake beside the hardest stalker pack. Pushed aside once from the beach, it stays open, and then every mouth leads to every other. It is the eighth short cut; the separate tunnel behind the temple door (the Beast Gate) is gone, and that door stays shut.
4. **Home after the Tyrant:** back to the cove, 1148 m from his lair to the Carvers' Camp; or on past the last pack and down behind the lamp, 1046 m. To the western shore it is 1166 or 1064 m.

What the built place needs: a flooded stair in the rocks behind the cove, and a slab at the back of the sea cave, where the small chest has to move aside. `design/VISION.md` still names one dungeon; that line is the owner's.

## The rules the world obeys

The check enforces all of these.

**Ground**
- Two lands that touch differ by one step of `climate` at most (`warmth` 0 to 5, `dryness` 0 to 4). Snow stays 600 m from canyon and sand; it is more than 1200 m now.
- Every river runs downhill from point to point and ends in the sea, a lake or another river. It does not run under the ground.
- Roads and tracks stay dry and are not too steep (`grades`). Where a way crosses a crest, the ground is cut down to that grade: the cut is the pass.
- A way goes through a crest, a cliff, a city wall or the Blackthorn only where a named gate stands (`crossings`). Gates are places, and each has a `tells`: what he sees there that says it gets worse.
- Every land has 3 to 6 countries, exactly one main landmark, and all its words. Zones do not overlap, stand in water or in the wrong land.

**One life**
- A refuge is **safe, rest and save** (decided by the owner, 1 Jan 2027): nothing attacks inside, and he can stop playing there and come back to the same door. No trade.
- No place lies farther than 1350 m (three minutes of sprinting) from a door that closes, except one that says `dead_end`. Two refuges stand at least 450 m apart.
- A zone's `danger` follows the distance **walked** from the town (`bands`). Where it does not, `why_danger` says why.
- Where danger jumps by two between neighbours, `told` says how he can know. There is one such place, Goatfall.
- A place of danger 4 or 5 with a single way in says in `dead_end` how the land tells him.
- Where two dungeons meet, every mouth can be reached from the meeting place once the short cuts are open.
- A short cut saves at least 300 m between its ends. So does a dungeon that calls itself a `short cut`.

**Sights**
- Each of the 40 sight lines is reckoned over the heights; if a hill hides the landmark, the check names the hill. Trees are not reckoned: along a sight line they have to be kept low.

**Map**
- At the first view every name that should be there has room, overlaps nothing and does not run under a panel, at 1600 x 1000 and 1920 x 1080.

## Underground

| Dungeon | Purpose | Length | What it gives |
|---|---|---|---|
| The Carvers' Deep | gate | 1070 m | The fair way to the Lost Shore: 660 m to the Unfinished Beast, 410 m on |
| The Black Breath | gate | 938 m | The hard way, from the western shore: 678 m to the Unfinished Beast, 260 m on |
| The Miners' Stair | short cut | 792 m | 349 m less to the cold plain, out of the wind and off the ledges |
| The Flour Cellars | short cut | 386 m | 1048 m less: through the Red Step instead of round it |
| The Bone Cellars | short cut | 923 m | 637 m less: under the Grey Mere and the Inner Wall |
| The Swallowed River | short cut | 1342 m | 375 m less: under the Standing Dune to the White Wells |
| The Furnace Ways | treasure | 559 m | Iron, and a warm way from the baths into the jungle |

## Short cuts that open from the far side

Eight ways are shut until he has reached their other end: the Bolted Way, the Whistling Notch, the Moor Gate, the Harbour Sluice, the Caravan Lift, the Lamp Stone, the Ferryman's Raft, the Dune Ladder. They count in no distance unless "short cuts already open" is ticked.

## Who lives there, and what is really new

`creatures` names every kind once.

- **16 exist** in the game.
- **39 need only a new coat**: skin, sound and temper on a body that exists or is made anyway. 21 of them stand on bodies we already have.
- **9 new bodies** have to be made: boar, wolf, ram, crab, wader, digger, spider, fish, giant man. The other 18 coats stand on these.

Of the 124 proposed places 20 can be filled today, 65 need only coats, 20 need a new body first, 19 are quiet. Every creature that is not built names a `stand_in`, a built one that can hold its place, so that the grey world can be walked and fought before the new ones exist. Which coat fits which body is judged from the descriptions; nobody has tried it on the models.

## Build order

Nine steps, in `build_order` and on the map under "Build". **Step 1**, the first slice, holds the town, the Carved Road, the Carvers' Deep, the Unfinished Beast and both stairs to the island; a rockfall shuts the western pipe. **Step 2** goes round the Hollow Sea: the mangroves, a new wet path to them from Raftmakers' Cove, and the Black Breath. Then the rockfall goes and the loop is closed.

## Editing

Metres. `[0, 0]` is the middle of the town, `+x` east, `+z` south (north is `-z`, as in the game).

- **Move a place:** change its `at`. Roads and tracks that name it in their points (`"larch"`, or `{"zone": "hedge", "at": [-60, 215]}` counted from its middle) follow by themselves. A dungeon that meets another names the meeting place in `meets` and among its points. Then run the check; it tells which numbers to correct (`numbers`, `worth`, `without`).
- **Heights:** `spots` are spot heights `[x, z, metres]`; the ground runs softly between them. `ranges`, `peaks` and `scarps` stand on it, `coast`, `lakes` and `rivers` cut into it. A river point is `[x, z, height, steepness of the banks]`.
- **What grows where:** `covers` are painted areas over a land; the later one wins. The same holds for `lands`.
- **Built places** keep their true size and are not turned: they stand as they are lit today.
- Spurs of mountains, single trees, roofs and furrows on the map are drawing. They are the same at the same place every time, and no fact about the world. The mountain spurs do count in the heights.
- Not reckoned: fights, climbing (a metre uphill counts like any other), forests, and how far the game's camera really looks.

The address of the page can hold a view: `#zone=shore`, `#to=sundial`, `#tint=height`, `#show=sights,life`, `#view=x0,z0,x1,z1&clean=names`.

## Open decisions for the owner

1. **A faster way to travel?** The owner decides later. Nothing drawn here depends on it. A: none; the short cuts he has opened are the reward. B: from refuge to refuge, once both are found.
2. **Does the Lamp Stone open only from the beach?** A: yes (drawn, our advice): the first time he always comes up at the cove. B: it opens from below too, and whoever takes that stair meets the hardest pack at once.
3. **Do opened short cuts stay open for the next hero after a death?** A: yes, the world remembers (our advice: it is the one thing a dead hero leaves behind). B: no, everything shuts.
4. **Does walking off the chalk cliffs kill?** A: yes, with an edge that crumbles and shows itself. B: no, he is held back.
5. **Does every land keep its own hour and weather?** A: yes, the sky changes at the gates (the map assumes it; the built places keep their light). B: one sun for the whole world, and the built places are lit again.
6. **Is the camera allowed to lift at lookouts?** The 40 sight lines are true over the ground, but the game looks down at the hero. A: at marked lookouts it rises and shows the view. B: it never does; then landmarks must be made for the near view only.
7. **Is the count of nine new bodies right?** If fewer: fish and spider are used least (one and two places).
8. **The names**: the town has none, and all others are proposals.
