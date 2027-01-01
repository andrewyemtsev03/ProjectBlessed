# The open world: the layout

One seamless continent, about 6 km across, with the town in its middle. One life. Five roads lead to five pinnacle bosses, each drops a key, and five keys open the Sixth Gate in the town. This folder is the plan, not the game: nothing in `game/` uses it yet. All names, and all creatures and places that are not built, are proposals.

| File | What it is |
|---|---|
| `world.json` | The world. **The only file to edit** |
| `index.html` | The map. Opens by double click or from any static server |
| `check.mjs` | `node design/world/check.mjs`: says in plain words what is wrong, and puts a fresh copy of `world.json` into `index.html`. About ten seconds. **Run it after every edit** |
| `reckon.js`, `paint.js`, `viewer.js` | The sums (also used by the check), the painting of the ground, the page |
| `pictures.mjs` | `node design/world/pictures.mjs`: takes `preview.png` and `pictures/map-*.jpg` from the page again. Needs Playwright |

## The structure

The owner, 2 Jan 2027: "I want the open world to have 5 pinnacle bosses, each pinnacle boss drops a key. If you collect all 5 keys then you can unlock the ultimate challenge in your town … Also I want a bunch of dungeons scattered throughout the map and each successful dungeon completion unlocks something that stays with you for all runs."

### Five journeys

| Region | Road | On the way | Pinnacle and its sign | Distance |
|---|---|---|---|---|
| **The First Green**, south-west | the Carved Road | the Carvers' Deep; Club-tail | **The Tyrant** on the Lost Shore. Flyers always circle over the island | 3057 m |
| **Rainward**, west | the City Road | Bellwraith, Our Lady | **The Last Door** in the Glassworks. Its kilns light the clouds | 3362 m |
| **The Long Gold**, east | the Harvest Road | Toll Fort, the burning avenue | **The Two-Headed Serpent** in the Burning Field. The Smoke | 3090 m |
| **The Hourless Sand**, south-east | the Caravan Road | the Broken Wheels in the Red Court | **The Sting-Tailed Beast** at the Sundial. A wall of sand that stands still | 3686 m |
| **The High White**, north | the Valley Road | the Frozen Shrine, the Lamplighter | **The White Mother**, NEW, at the Glacier's Mouth. A plume of breath over the ice | 2954 m |

All five signs are seen from the town wall; the check proves it over the heights. Four pinnacles are built. Each road has at least one gate that is a place, and danger never falls along it.

**The new one, the White Mother:** a mammoth as tall as a house, half blind, lamps of lost travellers frozen into her coat. In the clear ice behind her sleeps her calf. A living animal with weight, breath and a reason; the other four pinnacles have nothing like her.

**What had to move:** the Burning Field stands 430 m farther east, on the chalk cape, so that it is the end of its region. The Sundial stands 155 m farther east. The cliff between wheat and canyon now has one way down, the Step Road. A wall with the Nave Door makes the street to the Glassworks lead past the Lady. The places themselves are unchanged.

### The Sixth Gate

Five gates lead out of the town. The sixth stands alone in the middle of the square, with no wall on either side: an arch, two leaves of black iron, five different locks. One can walk round it. Every hero starts his life in front of it. When the fifth key has turned, it opens, and where there was paving a stair goes down.

Below waits **the Blessed**, the one who already did all this: the hero's own body, hood, weapons and moves, used against him, first with iron, then with Bless, Chaos and Fate. It needs no new body. ("The Blessed" is also a name in the skill tree; if they must stay apart: the First One.)

**How the world shows the keys**, without a word on the screen: a lamp burns over the town gate whose key is in its lock; the key stays in the lock; and out in the country the sign of that region goes out.

### Dungeons and what they unlock for ever

Fourteen, each with a mouth, rooms and an end. No journey needs one, except the Carvers' Deep, which is the way to the island.

| Dungeon | Region | Danger | In one line | Proposed unlock |
|---|---|---|---|---|
| The Tithe Vault | home | 2 | Somebody is still counting the grain | start: two plain daggers |
| The Chalk Warren | home | 2 | Tunnels that get larger the deeper they go | tree: the constellation Iron |
| The Carvers' Deep | First Green | 4 | Carved halls under the sea | refuge: the hall under the Unfinished Beast |
| The Black Breath | First Green | 5 | A blind pipe the tide breathes through | find: Ember Step |
| The Masters' Tombs | First Green | 4 | They walled their guardian in alive | find: the Giant's Bone |
| The Bone Cellars | Rainward | 4 | Ends in the built Reliquary: the Bottled Hand | find: the Hanged Man's Hand |
| The Furnace Ways | Rainward | 3 | Somebody still feeds the boilers | refuge: the Warm Room |
| The Miners' Stair | Long Gold | 3 | The lamps went out from the far end first | short cut: the Wind Door |
| The Quiet Barrow | Long Gold | 4 | Buried with its tolls | start: a plain gun |
| The Flour Cellars | Hourless Sand | 3 | Dust that burns, and a millstone that still turns | find: the Chaos Harvester |
| The Sunken Ferry | Hourless Sand | 4 | Air in the corners; the floor is a wall | short cut: the Ferryman's Raft |
| The Blue Cistern | Hourless Sand | 5 | The only shade in the desert, and it is taken | tree: the constellation Still Water |
| The Hanging Village | High White | 4 | The best loot hangs the lowest | short cut: the Bolted Way |
| The Ice Ship | High White | 5 | It carried something cold, on purpose | find: the Still Heart |

**The menu** (`unlocks`): a starting choice, a find, a short cut for ever, a refuge that wakes, a constellation. None raises a number. Torch and longsword stay the default start.

### How long is a run?

On foot, running, without a fight: 31.6 km (1 h 54 min) going home after every key, 21.9 km (1 h 19 min) in one round. With fights we guess 3.3 to 5.1 hours; nobody has played a journey yet. He can stop and come back at every refuge.

**Nothing forces an order.** Every pinnacle can be reached without a key, a short cut or a finished dungeon from elsewhere; the check proves it. A sensible player learns in the two home dungeons, then takes Rainward or the First Green, then north and east, and the sand last. Back ways join the regions: the Steam Stair (rain to jungle), the Goat Path and the plain (valley to the east), the Mill Track (gold to sand).

### If keys are kept after death, or not

Both fit. **Kept:** keys stay in the locks, lamps and signs stay out for the next hero, and the lairs stay empty or hold a weaker heir. **All in one life:** at his death the locks spring open, the lamps go dark, the signs are lit again. Nothing on the map changes.

### What was cut

133 places became 68. Each that is left has a `role`: pinnacle, boss, way, refuge, sight or dungeon. Gone are the moor and the western capes, eight streets of Rainward, the far snow, the northern canyon, the outer dunes, the ocean side of the jungle, and fillers near the town. `cut` in the file, and "Regions" on the map, name every one and say why. Their ground remains, as wild country without places. Five proposed bosses went too (Hoar Ram, Char Bull, Anchor Man, Butcher, Sailback): five pinnacles are enough.

New bodies to make: 5 instead of 9 (boar, wolf, digger, giant man, mammoth). 17 more creatures need only a new coat, among them the Blessed. 16 exist.

## Why the land looks as it does

Everything follows from one fold, the Long Spine. West of it, it rains, and the Weirwater has drowned half of Rainward. On it lies snow; under the ice of Glass Tarn begins the Meltwater, which runs past the town and ends in the Slow Water. The town stands at its lowest dry bridge. East of it no rain arrives, and each country is one step drier than the last, down to the sand. In the south-west lies a line of old fire: the Hollow Sea is a drowned crater, and the ground of the Kettle Hills is still warm. That is why there is a jungle next to a cold city.

The twelve `lands` are still there, but only as ground and climate. What counts for the player are the `regions`; each of the 45 countries (`subareas`) belongs to one.

**Under the Hollow Sea** two dungeons meet below the Unfinished Beast and come up at both ends of the island (the owner's decision). The fair way is the Carvers' Deep, from the refuge to the arrival cove. The hard one is the Black Breath, from the western mangroves. The Lamp Stone in the sea cave opens only from the beach. The built place needs a flooded stair behind the cove and a slab at the back of the cave.

## The rules the world obeys

The check enforces all of these.

**Keys**
- Five regions with a pinnacle, five roads, five town gates, five keys, one to one. Each region says its boss, sign, key, gates and what changes afterwards.
- The pinnacle lies at the far end of its region: everything else in it, dungeons too, is nearer on foot. It is danger 5.
- Along a journey the distance grows and the danger does not fall, and the way really leads through the gates it names. No journey needs a short cut.
- Every sign of a pinnacle is seen from somewhere, and no hill hides it.
- Two or three dungeons in each region, one or two at home. Each has an entrance, rooms, an end and an unlock from the menu. A short cut or refuge it unlocks must exist and agree.
- Every place has a `role`. A country without places is called `wild`.

**Ground**
- Two lands that touch differ by one step of `climate` at most; snow stays 600 m from canyon and sand.
- Every river runs downhill and arrives. Roads and tracks stay dry and are not too steep (`grades`).
- A way goes through a crest, a cliff, a wall or the Blackthorn only where a named gate stands.
- Places do not overlap, stand in water or in the wrong land.

**One life**
- A refuge is **safe, rest and save** (decided by the owner): nothing attacks inside, and he can stop playing there and come back. No trade. One refuge, the Warm Room, sleeps until a dungeon wakes it and counts for nothing until then.
- No place lies farther than 1350 m (three minutes of sprinting) from a refuge, except one that says `dead_end`. Two refuges stand at least 450 m apart.
- `danger` follows the distance walked from the town; a place that differs says `why_danger`. A dungeon may be one worse than its mouth. Where danger jumps by two, `told` says how he can know.
- A short cut saves at least 300 m.

**Sights and names**
- Every sight line is reckoned over the heights. Trees are not: along a sight line they have to be kept low.
- At the first view every name has room, at 1600 x 1000 and 1920 x 1080.

## Build order

Nine steps (`build_order`). One journey, one key, one step: 1 the first slice, town to Tyrant, with the first key and the Sixth Gate standing in the square; 2 the rest of the First Green; 3 home; 4 Rainward; 5 the Long Gold; 6 the Hourless Sand; 7 the High White, last because the White Mother has to be made; 8 the Sixth Gate; 9 the wild edges, rough ground only.

## Editing

Metres. `[0, 0]` is the middle of the town, `+x` east, `+z` south (north is `-z`, as in the game).

- **Move a place:** change its `at`. Roads and tracks that name it in their points (`"larch"`, or `{"zone": "hedge", "at": [-60, 215]}` counted from its middle) follow by themselves. Regions, distances and journeys are worked out from where it stands. A dungeon that meets another names the meeting place in `meets` and among its points. Then run the check; it tells which numbers to correct (`numbers`, `worth`, `without`).
- **Heights:** `spots` are spot heights `[x, z, metres]`; the ground runs softly between them. `ranges`, `peaks` and `scarps` stand on it, `coast`, `lakes` and `rivers` cut into it. A river point is `[x, z, height, steepness of the banks]`.
- **What grows where:** `covers` are painted areas over a land; the later one wins. The same holds for `lands`.
- **Built places** keep their true size and are not turned: they stand as they are lit today.
- Spurs of mountains, single trees, roofs and furrows on the map are drawing. They are the same at the same place every time, and no fact about the world. The mountain spurs do count in the heights.
- Not reckoned: fights, climbing (a metre uphill counts like any other), forests, and how far the game's camera really looks.

The address of the page can hold a view: `#zone=shore`, `#to=sundial`, `#tab=lands&tint=region`, `#show=sights,life`, `#view=x0,z0,x1,z1&clean=names`.

## Open decisions for the owner

1. **Are keys kept after death?** A: all five in one life. B: a key, once won, stays in its lock. The map fits both.
2. **Are these the right five pinnacles?** Four are built. The fifth, the White Mother, is a proposal. Other candidates: Our Lady instead of the Last Door, or the Hoar Ram instead of the mammoth.
3. **The ultimate challenge:** is the Sixth Gate right, and is it himself who waits behind it?
4. **The unlocks:** which kinds from the menu does he want, and is anything in the table wrong? May a relic or unique be missing from the world until its dungeon is finished?
5. **Do pinnacles come back?** If keys are kept: is the lair empty for the next hero, or does a weaker heir live there?
6. **A faster way to travel?** He decides later. Nothing drawn depends on it.
7. **Does the Lamp Stone open only from the beach?** A: yes (drawn, our advice). B: also from below.
8. **Do short cuts he opens himself stay open after a death?** A: no, only those a dungeon unlocks (drawn). B: all of them.
9. **Does walking off the chalk cliffs kill?** A: yes, with an edge that crumbles and shows itself. B: no.
10. **Does every land keep its own hour and weather?** A: yes, the sky changes at the gates (assumed). B: one sun for the whole world, and the built places are lit again.
11. **May the camera rise at lookouts?** The signs are true over the ground, but the game looks down at the hero. If it never rises, the signs have to work another way: light, sound, ash in the wind.
12. **The names:** the town has none, and all others are proposals.
