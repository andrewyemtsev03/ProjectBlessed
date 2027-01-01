# The open world: the layout

One seamless continent of five sections, one for each key, and a small home ring with the town in the middle where they meet. One life. Five roads lead to five pinnacle bosses. Each has a key that is never lost again, and five keys open the Sixth Gate in the town. This folder is the plan, not the game: nothing in `game/` uses it yet. All names, and all creatures and places that are not built, are proposals.

| File | What it is |
|---|---|
| `world.json` | The world. **The only file to edit** |
| `index.html` | The map. Opens by double click or from any static server |
| `check.mjs` | `node design/world/check.mjs`: says in plain words what is wrong, and puts a fresh copy of `world.json` and `town.json` into `index.html`. About fifteen seconds. **Run it after every edit** |
| `town.json` | The town at 1:1: walls, gates, streets, houses, places. Edited by hand like `world.json` |
| `town.js` | The sums, the rules and the drawing of the town |
| `reckon.js`, `paint.js`, `viewer.js` | The sums (also used by the check), the painting of the ground, the page |
| `pictures.mjs` | `node design/world/pictures.mjs`: takes `preview.png` and `pictures/map-*.jpg` from the page again. Needs Playwright |

## The structure

The owner, 2 Jan 2027: "I want the open world to have 5 pinnacle bosses, each pinnacle boss drops a key. If you collect all 5 keys then you can unlock the ultimate challenge in your town … Also I want a bunch of dungeons scattered throughout the map and each successful dungeon completion unlocks something that stays with you for all runs."

### Five sections, one key each

**Layout approved by the owner, 2 Jan 2027** ("I quite like it"). It is the basis now: nothing he has seen changes without cause. The north alone was drawn again the same day, on his word ("the key is on the highest point of the mountain").

The owner, 2 Jan 2027: "I think we need 5 distinct sections for 5 keys. Yes there could be different areas inside the section." So there is nothing else: every piece of ground belongs to one of the five or to the home ring.

| Section | Its landform | Areas inside it | Road, and the built boss on it | Where the key is | On foot |
|---|---|---|---|---|---|
| **The First Green**, south-west | The Hollow Sea: a round sea held inside the land, an island in it | jungle, Kettle Hills, Slow Water delta | Carved Road; the Tyrant | The Masters' Garden, on the island | 3151 m |
| **The Hourless Sand**, south-east | The Red Step, a wall of red cliffs; behind it dunes, and a spit that curls into the sea | Caravan Plain, Red Clefts, dunes | Caravan Road; the Broken Wheels, the Sting-Tailed Beast | The Bowl, at the very tip of the spit | 5278 m |
| **The Long Gold**, east | A plateau with cliffs that runs out into the White Blade, a chalk headland with pillars in the sea | wheat, Silver Grass | Harvest Road; the Serpent | The Brink, at the tip of the Blade | 3573 m |
| **The High White**, north | The Lantern: one mountain, 780 m, the highest ground in the world, seen from the town and from all five sections | larches, Lamp Slopes, snow | Valley Road, once round the whole mountain; the Lamplighter | The Bare Crown, the open summit | 4530 m |
| **Rainward**, west | A drowned estuary: three city islands on causeways, and a breakwater far out into the storm | city, Rain Moor | City Road; Bellwraith, Our Lady, the Last Door | The Long Mole, at the end of the breakwater | 3827 m |

**The Home Ring** is 1.2 km² of green fields closed by the Ring Wood, with five gaps for five roads.

**The size now:** 21.7 km² of land instead of 27.0, 6.7 x 5.8 km from tip to tip. Most of the width is the breakwater in the west and the headland in the east; the body is about 5 km.

### Why two quarters were interesting and the rest was not

1. The south-west and south-east had one landform each that the eye reads as a shape (a sea inside the land, a red wall, a curling spit), the other three were even fields of one colour.
2. Their goal lay where the eye goes anyway; the others had it at a far edge that looked like every other edge.
3. Their colour changed at a line one can see; elsewhere one land faded into the next, and some lands (Thornheath, Pale Reach, the strip south of the town) had no key and no job.

So now each section has one landform, its key at the point of that landform, and a border one can see.

### The climb

The owner, 2 Jan 2027: "I also definitely want the snowy area experience to be like the key is on the highest point of the mountain."

![The climb](pictures/map-climb-profile.jpg)

| Stage | Height | How he knows he is higher |
|---|---|---|
| Cairn of Lamps | 129 m | last bent larches, still air, the whole mountain above him |
| Lantern Pass | 189 m | the first snow; behind him the lamps, one under the other |
| The Frozen Shrine (built) | 268 m | deep snow on cut steps, cloud |
| The Salt Hospice, refuge | 393 m | he walks out of the top of the clouds; the golden plain below |
| The Blue Stairs | 502 m | steps across a hanging glacier, in shadow, over the black sea |
| The Knife | 596 m | a crest with a drop on both sides, wind in gusts |
| The Last Hearth, refuge | 650 m | bare rock; the town in the window, as small as a coin |
| The Bare Crown, the key | 780 m | no wind, a sky almost black, all five sections below |

- **One road, never steeper than 22 in a hundred**, the plan's limit. It is a ledge 20 m wide: rock above, a drop below. Each side of the mountain shows another part of the world.
- **No way round it.** Cliffs run above and below the road. The check also sends a walker over the bare heights who may go wherever he can stand (up to 1.15 steep, as in the grey world): from the gate he finds 3096 m where the road has 3160.
- **The dangers are the mountain's:** gusts on the Knife, the edge, ice that carries him and ice that does not (the Ice Bridge), snow cats, cliff flyers at the height of his eyes.
- On its flanks: the Ice Ship in the north-east, the Glass Tarn in the west, the Hanging Village on the fjord.

### Borders, and the ways across

| Between | The border is | The way across |
|---|---|---|
| North and east | a mountain wall, the East Arm and its spur | The Whistling Notch, 1468 m; under it the Miners' Stair |
| East and south-east | the Blackthorn, then the cliff down to the Red Bay | The Mill Track through the Thorn Gate, 1115 m |
| South-east and south-west | the Meltwater and its delta | The Delta Walk over the Flat Ferry, 2315 m |
| South-west and west | the Seam, a river cold on one side and steaming on the other | The Steam Stair, 1172 m |
| West and north | a mountain wall, the Larch Ridge and the Long Spine | The Cliff Road round the end of the mountains, 1645 m |

**Climate.** The ring works: snow lies between cold moor and pale grass, sand between dry plain and the sea. Snow and sand are more than 2 km apart. Two pairs need help and get it from their border: wheat and red plain meet along the Blackthorn, jungle and rain city along the warm Kettle Hills.

### Three sets of pinnacles to pick from

Every set uses the same five lairs, so the sets can also be mixed: one pinnacle from each region. On the map, "Keys" switches between them. None of them rings; on the island live dinosaurs only. In set C the built Serpent fight stays as it is, except for its last second: the body draws the beaten heads into the ground.

**Set A: What the land grew over.** Five living animals, older than the roads; each one made its country. No built boss is among them. **Our advice.**

| Lair | Pinnacle | What it is | How it fights | Key |
|---|---|---|---|---|
| The Masters' Garden | **The Pale Brooder** | A feathered dinosaur twelve metres tall on two legs, white as bone, a small head on a long neck, and on each hand three claws as long as scythes. Every animal on the island hatched under her. | She does not chase; she stands over her nest and mows. Long, slow, wide cuts that leave one way through, then a stamp, then the neck from above. Hurt, she lowers her arms like wings over him, and it gets dark inside. | The Third Claw: curved, white, and lighter than it looks |
| The Long Mole | **The False Light** | The Harbour Light still flashes, and nobody tends it. It hangs from the brow of a deep-sea thing as large as a ship, which has hauled itself on to the mole on two thick, wrong arms: wet grey hide, a mouth like a sluice, no eyes worth the name. | It lures, then puts out its light: in the dark one hears only the wet weight coming. It slams, drags itself in a half circle, floods the apron with a wave and swallows whole stones. The light that comes back always shows where it is not. | The Cold Lamp: the lure itself, still glowing, cold as a fish |
| The Brink | **Old Furrow** | A boar as high as a barn with two tusks on each side, ground to ploughshares. It was here before the farmers: every furrow of the Long Gold is its track, and people only learned to sow behind it. | It ploughs straight lines across the cape; the trenches stay and cut up the floor. It turns on the chalk edge and throws the ground itself. Whoever makes it miss at the brink sees a whole piece of the cape go. | The Share: the worn tip of a tusk, bright as a plough in spring |
| The Bowl | **The Patient One** | The Bowl is not a hollow, it is a trap. At its bottom something the size of a house lies under the sand, six long arms spread to the rim, hide like baked clay, a jaw that opens sideways. All the dunes lean toward it. | The floor is its weapon: it lets the sand slide, he runs uphill. Arms break out where the sand trembles, and throw whole slopes. In the last phase it empties the Bowl and climbs out on all six. | The Side Jaw: a hooked tooth of something like horn; sand always trickles toward it |
| The Bare Crown | **The Long Sleeper** | A beast as long as the cave, grown into the glacier. Only its front half is free: a blind, grey head as large as a house, two forelegs with the nails worn flat, ribs that lift the ice with every breath. | It fights lying down, with sweeps of the head, its weight, and a breath that whitens the air. Each wound cracks the ice that holds it; in the last phase it pulls itself out and for the first time stands up. | The Worn Nail: a claw as long as an arm, ground flat by ten thousand years of holding on |

**Set B: What people made.** Five giants of real skin, bone, iron, stone and straw, each built by the people of its region and never taken apart again. No built boss is among them.

| Lair | Pinnacle | What it is | How it fights | Key |
|---|---|---|---|---|
| The Masters' Garden | **The Temple-Bearer** | The carvers built a temple no enemy could reach: on the back of a living long-necked dinosaur, thirty metres from nose to tail. The chains have grown into its hide. It is old, sore and furious, and the temple is still on it. | Four feet like pillars, a tail that clears half the garden, the neck that comes down like a tree. Stones fall from its back and become cover. Break the chains, and temple and rage slide off: the last phase is the animal alone, free, and much quicker. | The Chain Pin: grown round with skin; it took a long time to come out |
| The Long Mole | **The Keelman** | The last work of the shipyard: a man of ship's ribs and boiled hide, sewn with rigging, drowned muscle on his arms, an anchor where the right hand should be. They built him to hold the harbour shut against the sea, and then walled him out. | He hauls: the anchor flies out, bites the stone and pulls him after it. He rips up bollards, wades off the apron and comes back over the other edge with a wave. Cut the seams, and his planks open on what still beats inside. | The Sail Needle: as long as a dagger, the thread still in it |
| The Brink | **The Harvest Home** | Every autumn the farmers built a giant of straw, old iron and the bones of their oxen and burned it on the cape. One year it did not burn up. It stands eleven metres high, black, with embers in its chest and ploughshares for fingers. | It mows with both hands, sheds burning sheaves that go on fighting, and sets the grass alight in strips. The more straw it loses, the faster the iron under it moves. Wind from the sea fans it, and he can use that. | The Last Sheaf: seven ears of wheat, burnt black, and not one grain has fallen |
| The Bowl | **The Owner of the Hand** | The stone hand at the Sundial belongs to somebody. He lies in the Bowl up to his chest: a king of red stone with sinews of dried hide and bronze, as tall as a tower, and he wants it back. | Only head, shoulders and one arm are free at first: the flat of the hand, the stump like a ram, sand swept over the whole floor. Then he gets his knees under him. Standing, he can only be reached at the sinews of the heels, until he kneels again. | The Ring Finger's Ring: bronze, wide as a belt: it fits the hand at the Sundial |
| The Bare Crown | **The Lampfather** | The pilgrims of the pass built a carrier for their greatest lamp: fourteen metres of iron bands and bound bone under a coat of a hundred pelts, hauling a lamp as big as a hut on a chain. It still walks its round. | The lamp is its weight and its weapon: dragged, swung, slammed. It lights only where the lamp is; outside the light the cold bites. In the last phase the chain breaks and it fights with bare iron hands, in the dark. | The Wick: a finger of plaited hair and iron, still glowing |

**Set C: The Serpent and the hunters.** Keeps the Serpent and raises it: the two heads in the Burning Field are only its front. With it four great hunters, each of which hunts him in another way. The least new work.

| Lair | Pinnacle | What it is | How it fights | Key |
|---|---|---|---|---|
| The Masters' Garden | **The Long Wing** | The flyers on the beach are its young. On the ground it is as tall as a house and walks on the knuckles of its folded wings; in the air its shadow covers the garden. Skin like old sails, a beak like a ship's bow. | It lands on him. It spears, vaults over him on its wings, beats the trees flat and him with them. It climbs, and only the shadow says where it will come down. Torn wings keep it on the ground, where it is slower and much worse. | The Wing Spur: a hooked thumb as long as a sword |
| The Long Mole | **The Harbour Hound** | The city's watchdog, bred in the walls for generations until it was as high as the houses: hairless, wet, scarred, with a ship's chain round its neck that ends in the mole. They walled it out. It still guards. | The chain decides the floor: he learns how far it reaches, and it learns to use it, as a sweep, a snare, a whip. It feints, circles, pins. In the last phase the ring tears out of the stone, and there is no safe side any more. | The Collar Tongue: the iron tongue of a collar that two men could stand in |
| The Brink | **The Serpent Entire** | In the Burning Field he has beaten two heads. The body drew them back into the ground, and the furrow it tore leads to the cape: there the rest of it comes out of the chalk, as thick as a tower, scarred, half of it burnt and half of it frozen. | The ground is its first weapon: coils rise, close, and leave a shrinking ring. Then both heads come again, one from each side of the cape, fire where it was frost. The end is fought along its back while it slides toward the edge. | The Twin Scale: one half hot, one half cold; they have grown together |
| The Bowl | **Noon** | A lioness nine metres long, starved to rope and bone. Lightning has burned the sand into her hide: she wears a mane and flanks of green glass that cracks and grows with every move. | She hunts out of the light: glare first, then she is there. Long stalking circles, a leap across the whole Bowl, three blows, gone. Splinters stay on the floor and cut. Break the glass and she bleeds; then she no longer hides. | The Green Splinter: warm, and never dull |
| The Bare Crown | **The Floe-Breaker** | A tusked sea beast as heavy as thirty oxen, scarred grey hide over a hand of fat, that swims under the glacier and breaks the floor of its cave wherever it wants to breathe. | He sees its shadow under the clear ice; then the floor bursts. It heaves itself out, hacks with both tusks, rolls its weight over the cave and slides back. Every hole stays open, and the floor gets smaller. | The Short Tusk: broken long ago on something harder than ice |

### The Sixth Gate

The owner, 2 Jan 2027: "this shouldn't be a locked door but more like a locked underground elevator that puts you into the underground". So it is a **lift**: a round platform of iron and bronze in the middle of the square, held by five different locks. Every hero starts his life beside it. When the fifth key has turned, it takes him down. "The Sixth Gate" is only its name in the files; proposals: The Descent, The Long Chain, The Fivefold Lock, The Undergate.

Below waits **the Blessed**, the one who already did all this: the hero's own body, hood, weapons and moves, used against him, first with iron, then with Bless, Chaos and Fate. It needs no new body. ("The Blessed" is also a name in the skill tree; if they must stay apart: the First One.)

**How the world shows the keys**, without a word on the screen: a lamp burns over the town gate whose key is in its lock; the key stays in the lock; and out in the country the sign of that region goes out for good.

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
| The Sunken Ferry | Rainward | 4 | Air in the corners; the floor is a wall | short cut: the Ferryman's Raft |
| The Blue Cistern | Hourless Sand | 5 | The only shade in the desert, and it is taken | tree: the constellation Still Water |
| The Hanging Village | High White | 4 | The best loot hangs the lowest | short cut: the Bolted Way |
| The Ice Ship | High White | 5 | It carried something cold, on purpose | find: the Still Heart |

**The menu** (`unlocks`): a starting choice, a find, a short cut for ever, a refuge that wakes, a constellation. None raises a number. Torch and longsword stay the default start.

### The town

![The town](pictures/town-plan.jpg)

Picked by the owner, 2 Jan 2027: **a bridge of five arms over a round gorge** (`design/approved/town-five-armed-bridge.png`). 200 m from gate to gate. **Even, like the picture** (the owner: "it should look more like this so it is all even"): five arms 72 degrees apart (222, 294, 6, 78, 150), all 12 m clear and equally long, the same houses along both edges, a round gorge. On the map: the tab "Town", or zoom in. Side cut: `pictures/town-section.jpg`.

- **One view.** The game's steep isometric camera looks south-west, always. Everything is laid out for it: one arm runs straight up the picture, two go up to the sides, two down to the sides.
- **Houses.** On the far side of an arm they stand. On the camera's side they hang over the drop: roofs 2.2 m over the paving, and at least three openings in each row. Shore Arm runs exactly with the view, so there both sides may stand.
- **In the middle the lift** (approved: `design/approved/town-lift-in-play.png`), 14 m across, on a square of 46 m. Five spokes with five locks point down the five arms. The winding wheel hangs above the camera. Every life starts beside it. With five keys it goes down through the middle pier into the underground.
- **Each arm shows its land before its gate:** what lies on the floor, what the houses do, the light (`floor`, `stands`, `light`).
- **Built first:** the square and Shore Arm (`pictures/town-first-walk.jpg`).
- **Falling:** on paving a parapet holds him everywhere. He can fall only where he has left the stone: the crane's stage, the hanging walks, the pier stair. All of them are for later.
- **The gorge** is 46 m deep from the square to the water. Deeper is not possible while the Meltwater still has to reach the sea; mist hides the bottom.

**Editing `town.json`.** Metres of the world, `[x, z]`.
- `rows`: the houses of one side of one arm. `pieces` are `[from, to, height]`, counted from the middle of the town along the arm.
- `streets` are the arms, with `[x, z, height]` and the clear `width`. `places` with `stands` have a front that faces the camera.
- To move a gate, change its `bearing` in `world.json` first, then the gate and its arm here. The gorge and the river are in `world.json` (`lakes`, `rivers`); its exact rim is here (`gorge.rim`).
- Then run the check.

**The check says so when:** a gate stands beside its place, its road or the rim; the town is not even (angles, widths, footprints, the round of the gorge); an arm is narrower than 12 m or steeper than 10 in a hundred; things stand in each other or in the way; something is so high that it hides him from the camera; the camera's side has too few openings; he cannot get from the start to a gate or a place; fewer than 3 m of a spoke and band, or not every lock, are seen from the start; the gorge, its water or the river differ from `world.json`.

### Keys stay for ever

Decided by the owner, 2 Jan 2027: "Keys stay forever".

- A key counts from the moment the pinnacle falls. He need not carry it home.
- The next hero finds the lock turned, the lamp lit and the sign gone.
- So a life is one journey: one road, one key, perhaps a dungeon. Nobody has to win all five in one life.
- Once five locks have turned, any later hero may go down at once, with torch and longsword. We advise to allow it: the fight is no easier for it, and the way back to it is short.
- The regions stay alive: packs, bosses on the way and dungeons are there in every life.

**Fighting a pinnacle again, our advice:** it stays away until he asks for it. In the town he lays his hand on its turned lock. For this life its lamp goes dark, its sign stands again and the beast is back. Beating it gives a find, no second key. The key is never at risk and the Sixth Gate does not close.

### How long is a life?

Running there takes 11 to 19 minutes, without a fight; the First Green is nearest, the spit farthest, the summit takes 16. With the fights we guess half an hour to an hour for a journey; nobody has played one yet. All five in one life would be a guess of 3.5 to 5 hours, and nobody has to. He can stop at every refuge.

**Nothing forces an order.** Every pinnacle can be reached without a key or a finished dungeon from elsewhere. A sensible player learns in the two home dungeons, then takes the First Green or Rainward, then north and east, and the sand last.

### What was cut

From the continent itself: the Thornheath with the whole north-western cape, two thirds of the Pale Reach, the Bare Shoulders, the far snow west of the fjord, and the strip south of the town as a land of its own. What was left of them has a job: the moor is the wet road from the rain to the snow, the pale grass is the high end of the gold, the south of the old fields is the red Caravan Plain.

Of 133 places 77 stand. Four are new: the Knife, the Last Hearth, the Watchers' Terrace, the Sunning Stone. `cut` in the file, and "Sections" on the map, name the others and say why.

**Dinosaurs live only on the island** (the owner, 2 Jan 2027). Five places elsewhere wait for a new creature: in the file they say "To be proposed".

New bodies to make: fourteen for packs, lone beasts and dungeons (ten of them from the three rosters of the First Green, see `first-green/`), and five pinnacles, whichever set he picks. 21 more creatures need only a new coat, 16 exist.

## Why the land looks as it does

One fold, the Long Spine, catches the rain: the west drowned, the east dried out. In the north the fold and the cold sea pushed against each other until one mountain stood up, the Lantern. Down its south side hangs the Ice Fall; from under it comes the Meltwater, falls into the gorge under the town, leaves it through a cleft and ends in the delta. In the south-west lies a line of old fire: the Hollow Sea is a drowned crater, and the ground of the Kettle Hills is still warm.

`regions` are the five sections and home, `lands` the areas inside them (each says its `region`), `subareas` the countries inside an area, `borders` the lines between the sections, `links` the ways across.

**Under the Hollow Sea** two dungeons meet below the Unfinished Beast and come up at both ends of the island (the owner's decision). The fair way is the Carvers' Deep, from the refuge to the arrival cove. The hard one is the Black Breath, from the western mangroves. The Lamp Stone in the sea cave opens only from the beach. The built place needs a flooded stair behind the cove and a slab at the back of the cave.

## The rules the world obeys

The check enforces all of these.

**Sections**
- Five sections and the home ring, nothing else. Every area names its section, and no ground lies outside one. Two to four areas each, one at home. Home is 1.5 km² at most, and no section is more than about three times as large as another.
- Each border runs between its two sections and says what it is made of. Each section has one way across to each of its two neighbours, away from the town, and at least a fifth shorter than going by the town.
- Each section says its landform. Ground without a place is `wild` and must say why it is there.

**Keys**
- Five regions with a lair, five roads, five town gates, five keys, one to one.
- Three sets, each with a pinnacle for every lair: what it is, how it fights, key, sign, what changes afterwards. None is a boss that is built, none stands in two sets, none needs more room than its lair has, and the one on the island is a dinosaur.
- The lair lies at the far end of its region: everything else in it, dungeons too, is nearer on foot. It is danger 5.
- Along a journey the distance grows and the danger does not fall, and the way really leads through the gates it names. No journey needs a short cut.
- Every sign of a pinnacle is seen from somewhere, and no hill hides it.
- Two to four dungeons in each region, one or two at home. Each has an entrance, rooms, an end and an unlock from the menu. A short cut or refuge it unlocks must exist and agree.
- Every place has a `role`. A country without places is called `wild`.

**The climb** (`climb`)
- The key of the north stands on the highest ground of the world.
- Every stage stands at least 20 m higher than the last and not more than 60 m from the road, and says its ground, weather and view.
- The road up is never steeper than `grades.road`, and the heights leave no way up that is a fifth shorter.

**Ground**
- Two lands that touch differ by one step of `climate` at most; snow stays 600 m from canyon and sand.
- Every river runs downhill and arrives, and its water never lies above its bed or the ground beside it. Roads and tracks stay dry and are not too steep (`grades`), measured over every 20 m. Ways of sections that are not built yet stand in `grades.over_20m.not_laid_yet` with the worst they have; they may not get worse.
- A gate that says `must` cannot be walked round: without it nobody reaches the key. The Red Court is one: two canyon walls run together on it, and the Red Step is closed from sea to sea.
- A way goes through a crest, a cliff, a dune or the Blackthorn only where a named gate stands.
- Places do not overlap, stand in water or in the wrong land.

**One life**
- A refuge is **safe, rest and save** (decided by the owner): nothing attacks inside, and he can stop playing there and come back. No trade. One refuge, the Warm Room, sleeps until a dungeon wakes it and counts for nothing until then.
- No place lies farther than 1350 m (three minutes of sprinting) from a refuge, except one that says `dead_end`. Two refuges stand at least 450 m apart.
- `danger` follows the distance walked from the town; a place that differs says `why_danger`. A dungeon may be one worse than its mouth. Where danger jumps by two, `told` says how he can know.
- A short cut saves at least 300 m.

**Sights and names**
- A sight with `outside_picture` is free of hills but never in the isometric picture in play.
- Every sight line is reckoned over the heights. Trees are not: along a sight line they have to be kept low.
- At the first view every name has room, at 1600 x 1000 and 1920 x 1080.

## Build order

Nine steps (`build_order`): 1 the first slice, town to Tyrant, with the Sixth Gate standing in the square; 2 the first pinnacle, and the rest of the First Green with the delta; 3 the rest of the home ring; 4 Rainward; 5 the Long Gold; 6 the Hourless Sand; 7 the High White; 8 the Sixth Gate; 9 two pieces of view without places, the Throat and the Green Cape.

## Editing

Metres. `[0, 0]` is the middle of the town, `+x` east, `+z` south (north is `-z`, as in the game).

- **Move a place:** change its `at`. Roads and tracks that name it in their points (`"larch"`, or `{"zone": "hedge", "at": [-60, 215]}` counted from its middle) follow by themselves. Regions, distances and journeys are worked out from where it stands. A dungeon that meets another names the meeting place in `meets` and among its points. Then run the check; it tells which numbers to correct (`numbers`, `worth`, `without`).
- **Heights:** `spots` are spot heights `[x, z, metres]`; the ground runs softly between them. `ranges`, `peaks` and `scarps` stand on it, `coast`, `lakes` and `rivers` cut into it. A river point is `[x, z, height, steepness of the banks]`.
- **The climb:** `climb.points` are `[x, z, height]`; the ground is laid to them as a ledge, and `terraces` `[x, z, height, radius]` are level ground beside it. The mountain is the peak of `kind: "great"` (`profile` is its height by distance from the summit). A barrier with a `step` is a cliff: metres its `high` side stands up, metres the other falls.
- **Ground laid by hand:** `laid`, after everything else. Along `points` `[x, z, height]` (or a stretch of a way with a `grade`) the ground is level for `half` metres to each side and then no steeper than `slope`. `only`: down cuts, up fills. The net of heights is 10 m wide, so nothing narrower shows.
- **What grows where:** `covers` are painted areas over a land; the later one wins. The same holds for `lands`.
- **Moving a border:** the lands on both sides and the entry in `borders` share the same points; change all three. `hard: true` means the outline is drawn straight from point to point.
- **Built places** keep their true size and are not turned: they stand as they are lit today.
- Spurs of mountains, single trees, roofs and furrows on the map are drawing. They are the same at the same place every time, and no fact about the world. The mountain spurs do count in the heights.
- Not reckoned: fights, climbing (a metre uphill counts like any other), forests, and how far the game's camera really looks.

The address of the page can hold a view: `#zone=shore`, `#to=sundial`, `#tab=lands&tint=region`, `#show=sights,life`, `#view=x0,z0,x1,z1&clean=names`.

## Still the owner's to decide

1. **The walk to the spit:** 5.3 km from the town, the longest by far. A: as drawn. B: a shorter road through the dunes.
2. **The Caravan Plain:** red as drawn, or gold as it was before.
3. **The pinnacles:** parked by him. Three sets are ready (A, B, C, or a mix); nothing on the map depends on the choice. The texts for the north were written for a cave in a glacier (the Long Sleeper, the Floe-Breaker) and have to be fitted to an open summit when he takes them up. With them wait two smaller questions: how a beaten one can be fought again, and whether a hero may go through the Sixth Gate in his first minute once five keys are held.
4. **The Lamp Stone:** does it open only from the beach (drawn, our advice), or also from below?
5. **The unlock kinds:** which of the five on the menu does he want, and is anything in the dungeon table wrong?
6. **Faster travel:** he decides later. Nothing drawn depends on it.

Older questions, not urgent: whether short cuts he opens himself outlast a death; whether the chalk cliffs kill; whether every section keeps its own hour and weather (the map assumes it); whether the camera may rise at lookouts; whether the Sixth Gate and the one behind it are right; all names, the town's first.
