# The open world: the layout

One seamless, round world with the town in the middle. The farther out, the deadlier. This folder is the plan, not the game: nothing in `game/` uses it yet.

- `world.json` is the only file to edit. Everything on the map comes from it.
- `index.html` shows it: open it through any static server, or straight from the disk. `viewer.js` draws it.
- `check.mjs` looks for mistakes (overlapping zones, a zone in the sea, wrong numbers) at all three sizes: `node design/world/check.mjs`. When the file is sound it also puts a fresh copy into `index.html`, because a page opened from the disk may not read `world.json` itself. **Run it after every edit.**
- `pictures/` are small copies of the approved place pictures; each zone names its source.

## Moving a zone

Glass Tarn should lie farther west. In `world.json` find `"id": "tarn"` and change its `at`:

```
"at": [302, -620]      before: 302 m east and 620 m north of the town
"at": [180, -660]      after
```

Then run `node design/world/check.mjs` and reload the page. A river and a track go to Glass Tarn: their end points stand under `rivers` (`meltwater`) and `tracks` (`t_tarn`) and have to follow by hand. Bigger or smaller: change the numbers in its `shape`.

## Rules of the numbers

- Metres. `[0, 0]` is the middle of the town. `+x` is east, `+z` is south, so north is `-z`. That is also how the game counts: its camera looks north.
- All positions (`at`, roads, lands, rim, bands) are written for a world of **1000 m radius**. The other sizes move them in proportion.
- `shape` is the outline around the zone's own middle. Proposed zones grow and shrink with the world. Built zones and the town keep their true size.
- The shape of a built zone is measured from the game: the ground the hero can stand on. Walls, cliffs and scenery need more room; its `note` says how much where it matters. None of the built places is turned: they stand as they are lit and filmed today.
- A road or river can end inside a zone: `{"zone": "shore", "at": [33, -43]}` is counted from that zone's middle in true metres.
- `level` says how deep a zone lies: 0 or nothing is the open ground, `-1` is underground. Zones on different levels may lie over each other. An underground zone can have a `passage`: its `points` are the whole way from entrance to exit, `length_m` is its length at the recommended size (the check tells the right number).
- `islands` are ground apart in the sea. An island belongs to a `zone`, its `shape` is counted from that zone's middle in true metres, and like a built zone it keeps its size.
- `danger` goes with the distance (`bands`). The check says so when the two disagree; it may be on purpose.
- `lives`: `kind` is `boss`, `pack`, `lone` or `chest`; `status` is `exists` or `needed`. The names and notes of needed creatures are proposals. `reuse` marks a creature that exists and lives here a second time.
- `sizes`: the `numbers` have to agree with `radius`; the check tells the right ones.

## Size: what we recommend

| | Compact | **Journey** | Vast |
|---|---|---|---|
| Radius | 600 m | **1000 m** | 1600 m |
| Area | 1.13 km² | **3.14 km²** | 8.04 km² |
| Town to the rim, sprinting straight | 1 min 20 s | **2 min 13 s** | 3 min 33 s |
| Shore-sized zones (210 × 35 m) to fill all of it | 154 | **427** | 1094 |
| The 39 proposed zones, counted in Lost Shores of ground | 21 | **58** | 149 |
| Water between the mainland and the Lost Shore | 29 m | **122 m** | 259 m |
| Length of the Carvers' Deep, the tunnel to it | 251 m | **466 m** | 802 m |
| Built today | 2.12 % | **0.76 %** | 0.30 % |

**Journey (1000 m).** A danger band is then about 200 m deep, as deep as the Lost Shore is long, so each step outward holds a real place. At 600 m a band is 125 m and the island almost touches the coast. At 1600 m the same places lie far apart: either he runs through empty country, or two and a half times as much has to be made by hand.

Honest warning: even Journey is a great deal of hand work, and the country between the zones comes on top of the 58. It need not be finished at once. Build one slice from the town to the rim first, and the best one is the First Green: it ends, through the Carvers' Deep, at the Lost Shore, the largest finished piece of land we have to explore, and the runners and stalkers can already live along the way.

## The Lost Shore is an island

The owner's decision. The world stays one circle of the same radius and the **coast bends in** to make room. Pushing the edge out instead would have made one side of the world longer than the others, and the danger bands and travel times would no longer be true there. The price is some jungle coast.

The only way there is **the Carvers' Deep**, galleries under the sea bed: down a carved stair at the end of the Carved Road, up through the sea cave at the island's east end. No door, no loading. The island is danger band 5 because of the Tyrant and the Club-tails; its packs stay easy. Where the shore used to meet the mainland there is now Raftmakers' Cove.

## Open decisions for the owner

1. **How big?** Compact, Journey or Vast. Our proposal: Journey.
2. **Where do the indoor places go?** Our proposal: the gallery, the Reliquary, the crypt and the glassworks are four buildings of one ruined, rainy city in the west, each deeper in and deadlier. You walk in from the street. Dungeons under the town would put bosses below the one safe place and need doors with loading; scattered over the wild they would carry their rain and night into every other land.
3. **What is the edge of the world?** Our proposal: five natural ones. A glacier wall in the north, a broken-off plain above the clouds in the east, a wall of sand in the south-east, a bright sea in the south-west, a storm sea in the west. Should walking off the eastern edge kill?
4. **How do death and the town belong together?** One life: when he dies, what is left? Does a new hero begin in the same town with nothing, does the town remember the dead one, and is the town really safe? This map only assumes that everybody starts there.
5. **Does every land keep its own hour and weather?** The map assumes yes: noon in the canyon, rain and night in the city, and the sky changes as you cross the border. The other way is one sun for the whole world, and then the built places would need new light.
6. **What else should be an island, or underground?** The Lost Shore is the first island and the Carvers' Deep the first dungeon. The Smoking Reef could stand in the sea too; the Blue Cistern and the Sunken Crypt could lie on level -1. More of them make the world richer, but each needs its own way in.
7. **Is the dungeon the only way to the island, every time?** Our proposal: yes the first time. Once the Tyrant is dead, the closed temple door on the beach could open as a shorter way back.
8. **The name of the town**, and all names on the map: proposals.
