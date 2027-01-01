# The open world: the layout

One seamless world with the town near its middle. The farther he walks, the deadlier. This folder is the plan, not the game: nothing in `game/` uses it yet.

- `world.json` is the layout, **the natural continent**, and the only file to edit. Everything on the map comes from it.
- `world-slices.json` is the first layout, one land for every direction. It is kept to compare; the page has a switch (`#layout=slices`).
- `index.html` shows it: open it through any static server, or straight from the disk. `viewer.js` draws it.
- `check.mjs` looks for mistakes (overlapping zones, a zone in the sea, wrong numbers) at all three sizes: `node design/world/check.mjs`. When the file is sound it also puts a fresh copy into `index.html`, because a page opened from the disk may not read `world.json` itself. **Run it after every edit.**
- `pictures/` are small copies of the approved place pictures; each zone names its source.

## How the continent is made

The land explains itself. Wet wind comes from the sea in the west and south-west, and a mountain chain, the Long Spine, catches it.

- **The Long Spine** starts in the north-west, bends over the valley and runs down the east side. The snow (The High White) lies on its heights, not "in the north".
- **The Meltwater** is born behind the Spine in Glass Tarn, cuts Lantern Pass through it, waters the farmland (The Near Fields) past the town and ends in a marsh, The Slow Water.
- **Behind the mountains no rain arrives**: the plateau of The Hourless Sand. An old river, now dry, has cut The Red Clefts through it. Desert lies on both sides of the canyon.
- **The Long Gold** is the flat south-east, out to a long cape. **The First Green** is the wet coast. **Rainward** stands on the estuary and a lake in the west. **The Thornheath** is the hill country between all of them.
- Three ways lead to the red country: round the south end of the Spine (the Cold Shoulder), through Lantern Pass, and over the Goat Path. A fourth goes under the mountain, the Miners' Stair; it is no shorter.

## Danger without rings

Every zone says its own `danger`. The colour of the ground and the dotted lines are only a guide: how far he has **walked** from the town to stand there. That is really reckoned, on a net of squares of a hundredth of the radius (30 m). Water and crests (`ridges`) are closed, except where a road or track crosses; dungeons join their two ends. It may come out up to 3 % too long. It knows no heights, no fights and no cliffs inside a zone. Click a zone to see its way from the town and the nearest safe place. The check says where a zone is more or less dangerous than its distance; those cases are on purpose.

## Moving a zone

Glass Tarn should lie farther west. In `world.json` find `"id": "tarn"` and change its `at`:

```
"at": [24, -2100]       before: 24 m east and 2100 m north of the town
"at": [-60, -2040]      after
```

Then run `node design/world/check.mjs` and reload the page. If distances change, the check says which numbers to correct (`sizes`, and the reckoned `worth` and `without`). A river and a track go to Glass Tarn: their end points stand under `rivers` (`meltwater`) and `tracks` (`tarn`) and have to follow by hand. Bigger or smaller: change the numbers in its `shape`.

## Rules of the numbers

- Metres. `[0, 0]` is the middle of the town. `+x` is east, `+z` is south, so north is `-z`. That is also how the game counts: its camera looks north.
- All positions (`at`, roads, lands, rim, bands) are true metres: the coast lies **about 3000 m** from the town. `world-slices.json` is written for 1000 m and has three sizes.
- `shape` is the outline around the zone's own middle. Proposed zones grow and shrink with the world. Built zones and the town keep their true size.
- `lands` may overlap: the later one in the list wins. The Thornheath lies under all the others.
- `landmarks` are things seen from far. `refuge: true` marks a smaller safe place.
- `subareas` are the countries inside a land: wild ground, hand-directed. `at` is the middle; until the borders are drawn by hand they run half way to the next one. `grows` is what gets painted there, `roams` what one meets between the zones, `step` when it is built (`build_order`).
- `crossings` are passes, bridges and fords. `worth` (also in a `passage`) is the longest detour any zone would have without it. `without`, at a safe place, is how far the loneliest zone would be from safety if it were missing. Both are reckoned; the check tells the right values.
- The shape of a built zone is measured from the game: the ground the hero can stand on. Walls, cliffs and scenery need more room; its `note` says how much where it matters. None of the built places is turned: they stand as they are lit and filmed today.
- A road or river can end inside a zone: `{"zone": "shore", "at": [33, -43]}` is counted from that zone's middle in true metres.
- `level` says how deep a zone lies: 0 or nothing is the open ground, `-1` is underground. Zones on different levels may lie over each other. An underground zone can have a `passage`: its `points` are the whole way from entrance to exit, `length_m` is its length at the recommended size (the check tells the right number).
- `islands` are ground apart in the sea. An island belongs to a `zone`, its `shape` is counted from that zone's middle in true metres, and like a built zone it keeps its size.
- `danger` rises with the way from the town. `bands` are the guide: in `world.json` metres walked, in `world-slices.json` straight rings.
- `lives`: `kind` is `boss`, `pack`, `lone` or `chest`; `status` is `exists` or `needed`. The names and notes of needed creatures are proposals. `reuse` marks a creature that exists and lives here a second time.
- `sizes`: the `numbers` have to agree with `radius`; the check tells the right ones.

## Size and the three kinds of ground

About 6 km across is the owner's decision, so the continent has one size now. The smaller presets are gone: with 113 zones at true size they would only be crowded. The slices keep theirs.

| The continent | |
|---|---|
| Across | 5.7 x 5.6 km, land 24.3 km² (bays and capes take about 4 km² off a full circle) |
| Coast | 1.8 to 3.6 km from the town as the crow flies |
| Farthest zone on foot, the Brink | 3294 m: 7 min 19 s sprinting, 11 min 56 s running, without a fight |
| **Crafted** (zones, every metre by hand) | 1.12 km², 4.6 %: as much as **152 Lost Shores**. Built today: 3 |
| **Hand-directed** (shaped by hand, planted by painted areas) | 22.6 km², 93 %, in 49 countries. 0.8 km² of it are crests nobody climbs |
| **Roads and tracks** | 62 km, 0.26 km², 1 % |
| Underground | 0.16 km² more, five dungeons |

There are 113 zones: 9 built, 104 proposed (11 of them safe places, 5 dungeons). From one zone to the next it is about a minute of sprinting.

## One life at this size

- With the town as the only safe place, the way back could be 3.3 km. With the 11 smaller ones nobody is ever farther than 1324 m, just under three minutes of sprinting, from a door that closes.
- Six of them cannot be left out without breaking those three minutes: the Carvers' Camp, the Firewatch House, the Tree Inn, Ferryman's Rest, the Salt Hospice and the Last Lit House.
- Ways that save a minute or more: the Flat Ferry, the Bolted Way, Lantern Pass, the Cold Shoulder, the Long Weir. The Carvers' Deep is the only way to the Lost Shore.
- The four side dungeons save no time. They are worth it for what is in them, or they have to be moved.

**Does the game need a faster way to travel?** We think yes, but not for the first slice. Town to Lost Shore is about six and a half minutes of pure sprinting, and that first journey should be walked. But one life means starting again from the town each time: the same first three or four minutes after every death, and up to seven to reach a far country he already knows. With the second or third region that becomes a chore. It is an open decision; nothing is designed.

## Build order

The map has a layer for it. First the slice from the town to the Lost Shore, as the Director proposed: the map argues for nothing better. It is one whole journey from safe to deadly, needs 13 zones (1 built) and 2.0 km² of directed ground, and ends at the largest built place. Then Rainward early, because four places and four bosses are already built there.

## The Lost Shore is an island

The owner's decision. It lies in a wide bay of the south coast, in sight of the mainland. In the slices the coast bends in to make the same room.

The only way there is **the Carvers' Deep**, galleries under the sea bed: down a carved stair at the end of the Carved Road, up through the sea cave at the island's east end. No door, no loading. The island is danger band 5 because of the Tyrant and the Club-tails; its packs stay easy. Raftmakers' Cove looks across at it.

## Open decisions for the owner

1. **Does the game need a faster way to travel?** See above. Our opinion: yes, from the second or third region on.
2. **Is the build order right?** See above and the map.
3. **Where do the indoor places go?** Our proposal: the gallery, the Reliquary, the crypt and the glassworks are four buildings of one ruined, rainy city in the west, each deeper in and deadlier. You walk in from the street. Dungeons under the town would put bosses below the one safe place and need doors with loading; scattered over the wild they would carry their rain and night into every other land.
4. **What is the edge of the world?** Our proposal: coast all round, never the same: ice cliffs in the north, dunes and high cliffs in the east, a chalk edge under the wheat, a bright sea in the south, a storm sea in the west. Should walking off the chalk edge kill?
5. **How do death and the town belong together?** One life: when he dies, what is left? Does a new hero begin in the same town with nothing, does the town remember the dead one, and is the town really safe? This map only assumes that everybody starts there.
6. **Does every land keep its own hour and weather?** The map assumes yes: noon in the canyon, rain and night in the city, and the sky changes as you cross the border. The other way is one sun for the whole world, and then the built places would need new light.
7. **Should there be smaller safe places far out?** Eleven are drawn in green. At 6 km we think the game needs them; six are necessary to stay within three minutes of safety. Whether one may rest, heal or trade there is open too.
8. **What else should be an island, or underground?** The Lost Shore is the first island and the Carvers' Deep the first dungeon. Four side dungeons are drawn now: the Miners' Stair, the Flour Cellars, the Bone Cellars and the Swallowed River. The Smoking Reef could stand in the sea too. More of them make the world richer, but each needs its own way in.
9. **Is the dungeon the only way to the island, every time?** Our proposal: yes the first time. Once the Tyrant is dead, the closed temple door on the beach could open as a shorter way back.
10. **The name of the town**, and all names on the map: proposals.
