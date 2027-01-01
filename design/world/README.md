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
- Three ways lead to the red country: the long way round the south end of the Spine, the pass, and the goat path over Goatfall. A fourth goes under the mountain: the Miners' Stair.

## Danger without rings

Every zone says its own `danger`. The colour of the ground and the dotted lines are only a guide: how far he has **walked** from the town to stand there. That is really reckoned, on a net of squares of a hundredth of the radius (10 m at Journey). Water and crests (`ridges`) are closed, except where a road or track crosses; dungeons join their two ends. It may come out up to 3 % too long. It knows no heights, no fights and no cliffs inside a zone. Click a zone to see its way from the town and the nearest safe place. The check says where a zone is more or less dangerous than its distance; those cases are on purpose.

## Moving a zone

Glass Tarn should lie farther west. In `world.json` find `"id": "tarn"` and change its `at`:

```
"at": [8, -700]        before: 8 m east and 700 m north of the town
"at": [-20, -680]      after
```

Then run `node design/world/check.mjs` and reload the page. If the distance to the farthest zone changes, the check says which number in `sizes` to correct. A river and a track go to Glass Tarn: their end points stand under `rivers` (`meltwater`) and `tracks` (`tarn`) and have to follow by hand. Bigger or smaller: change the numbers in its `shape`.

## Rules of the numbers

- Metres. `[0, 0]` is the middle of the town. `+x` is east, `+z` is south, so north is `-z`. That is also how the game counts: its camera looks north.
- All positions (`at`, roads, lands, rim, bands) are written for a land whose coast lies **about 1000 m** from the town. The other sizes move them in proportion.
- `shape` is the outline around the zone's own middle. Proposed zones grow and shrink with the world. Built zones and the town keep their true size.
- `lands` may overlap: the later one in the list wins. The Thornheath lies under all the others.
- `subareas` and `landmarks` are named points; a landmark is something seen from far. `refuge: true` marks a smaller safe place.
- The shape of a built zone is measured from the game: the ground the hero can stand on. Walls, cliffs and scenery need more room; its `note` says how much where it matters. None of the built places is turned: they stand as they are lit and filmed today.
- A road or river can end inside a zone: `{"zone": "shore", "at": [33, -43]}` is counted from that zone's middle in true metres.
- `level` says how deep a zone lies: 0 or nothing is the open ground, `-1` is underground. Zones on different levels may lie over each other. An underground zone can have a `passage`: its `points` are the whole way from entrance to exit, `length_m` is its length at the recommended size (the check tells the right number).
- `islands` are ground apart in the sea. An island belongs to a `zone`, its `shape` is counted from that zone's middle in true metres, and like a built zone it keeps its size.
- `danger` rises with the way from the town. `bands` are the guide: in `world.json` metres walked, in `world-slices.json` straight rings.
- `lives`: `kind` is `boss`, `pack`, `lone` or `chest`; `status` is `exists` or `needed`. The names and notes of needed creatures are proposals. `reuse` marks a creature that exists and lives here a second time.
- `sizes`: the `numbers` have to agree with `radius`; the check tells the right ones.

## Size: what we recommend

| The continent | Compact | **Journey** | Vast |
|---|---|---|---|
| Coast about | 600 m | **1000 m** | 1600 m |
| Land | 0.99 km² | **2.72 km²** | 6.93 km² |
| Sprint to the farthest zone, the Lost Shore | 1 min 52 s | **2 min 50 s** | 3 min 58 s |
| Shore-sized zones (210 × 35 m) to fill all of it | 135 | **370** | 943 |
| The 51 proposed zones, counted in Lost Shores of ground | 25 | **69** | 176 |
| Water between the mainland and the Lost Shore | 37 m | **145 m** | 304 m |
| Built today | 2.41 % | **0.88 %** | 0.35 % |

**Journey.** At Compact the valleys become corridors. At Vast the same places lie far apart, and the long road round the mountains is a walk.

Honest warning: 69 Lost Shores is a great deal of hand work, 11 more than the slices needed, and the country between the zones comes on top. Build one region first. The best one is The First Green: it ends, through the Carvers' Deep, at the Lost Shore, the largest finished piece of land we have to explore.

## The Lost Shore is an island

The owner's decision. It lies in a wide bay of the south coast, in sight of the mainland. In the slices the coast bends in to make the same room.

The only way there is **the Carvers' Deep**, galleries under the sea bed: down a carved stair at the end of the Carved Road, up through the sea cave at the island's east end. No door, no loading. The island is danger band 5 because of the Tyrant and the Club-tails; its packs stay easy. Raftmakers' Cove looks across at it.

## Open decisions for the owner

1. **Continent or slices?** Our proposal: the continent.
2. **How big?** Compact, Journey or Vast. Our proposal: Journey.
3. **Where do the indoor places go?** Our proposal: the gallery, the Reliquary, the crypt and the glassworks are four buildings of one ruined, rainy city in the west, each deeper in and deadlier. You walk in from the street. Dungeons under the town would put bosses below the one safe place and need doors with loading; scattered over the wild they would carry their rain and night into every other land.
4. **What is the edge of the world?** Our proposal: coast all round, never the same: ice cliffs in the north, dunes and high cliffs in the east, a chalk edge under the wheat, a bright sea in the south, a storm sea in the west. Should walking off the chalk edge kill?
5. **How do death and the town belong together?** One life: when he dies, what is left? Does a new hero begin in the same town with nothing, does the town remember the dead one, and is the town really safe? This map only assumes that everybody starts there.
6. **Does every land keep its own hour and weather?** The map assumes yes: noon in the canyon, rain and night in the city, and the sky changes as you cross the border. The other way is one sun for the whole world, and then the built places would need new light.
7. **Should there be smaller safe places far out?** Four are drawn in green: Ferryman's Rest, the Salt Hospice, the Last Well and the Tree Inn. Nothing attacks inside. They make a long way out possible for somebody with one life, and they take some of its fear away. Whether one may rest, heal or trade there is open too.
8. **What else should be an island, or underground?** The Lost Shore is the first island and the Carvers' Deep the first dungeon. Four side dungeons are drawn now: the Miners' Stair, the Flour Cellars, the Bone Cellars and the Swallowed River. The Smoking Reef could stand in the sea too. More of them make the world richer, but each needs its own way in.
9. **Is the dungeon the only way to the island, every time?** Our proposal: yes the first time. Once the Tyrant is dead, the closed temple door on the beach could open as a shorter way back.
10. **The name of the town**, and all names on the map: proposals.
