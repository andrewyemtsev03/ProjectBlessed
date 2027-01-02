# The Slow Water (piece 17): where it stands, 2 January 2027

All three parts stand, metres 440 to 2110 of the Marshway.

| Metres | What | File (game/vista) |
|---|---|---|
| 440 - 612 | lanes, sunk milestones, Glass wings' ground `[567, 1773]` | `js/wild/dress/slow-water.js` |
| 612 - 1090 | the reed harvest `[611, 1980]` (Mantis), the lake and the Watcher's house `[640, 2216]` | the same, `js/slow-house.js` |
| 1198 - 1234 | the blind boats `[493, 2320.5]` | `js/wild/dress/slow-west.js` (`BOATS`), `js/slow-works.js` |
| 1262 - 1386 | the reed road | `slow-west.js` (`MASSES`) |
| 1386 - 1450 | the weir and the great lid `[289, 2306]`, chest `weir_lid` | `slow-west.js` (`WEIR`), `js/slow-works.js` |
| 1573 - 1597 | the west arm's ford | `slow-west.js` |
| 1610 - 2110 | the climb into the jungle, milestones rising | `slow-west.js` |

The face, masks and seat of the Watcher's house are Agent 188's (assets/world/green, kit.json group 17). Paints: `gpu/slow-paint.js`. Views: `harvest`, `watcher`, `brow` (on its deck), `boats`, `lid` in `js/wild/eye.js`. The reeds are Agent 188's (`assets/world/green/reeds.js`).

## Done since
- No stand-in reeds are left: low reed by the lanes is `reeds_low` made small.
- The Glass wings live at `[567, 1773]` (five, `perches` in `slow-water.js`).
- White rings round what only stands in a slow river are gone (`gpu/wgsl/wild-sea.wgsl`, `rim`).

## Open
- The rows (`js/slow-rows.js`): hung nets 645 to 688, keels 777 to 822, the coming water 839 to 919, the plank way 908 to 1028, eight faces 1606 to 1646. In each row that counts one place is empty.
- world.json, track `marshway`: [640,2110] to [610,2330] still runs through the drowned face. Inserting [643,2168], [643,2195], [651,2212], [642,2232], [636,2271] follows the planks, but makes the track 7 m longer: every metre after the lake in slow-water.js and slow-west.js would then have to move by 7.
- Metres 2101 to 2172 are the Long Drag (`DRAG`, `POSTS`, `ROCK`, `FANS` in slow-west.js, `drag` in js/slow-rows.js): the carvers' sledge way to the back of the Yard, and the eighth face beside it. It is laid of blocks at its foot (to 2120) and across the tipped ground under the rim (from 2144); between the two it is cut in the rock: four `yard_ramp`, end to end by level on a straight line, tilted 2 degrees to the slope there. Posts are `yard_post`, `yard_post_low` and one `yard_post_broken` below the face that slid. Three `spoil_fan` lie under the rim. Not used, but in the kit: `yard_steps`, `yard_steps_bend`, `yard_steps_bend_b` (the ramp has the men's holds in its middle, a stair beside it would be a second one; the bends turn 46 degrees, the road here 20).
- The bed of the coming water is `SHED` in slow-water.js, all in [metre, metres beside] (`co()` turns it into plan): four tide lines (one at each floor, one of this morning), five runnels with the hollows they end in, six pans of dried silt, six fields of ripples, the fence, the boat (900, -6.6) and the fish trap (909, 14). `shed` in js/slow-rows.js lays the litter, plates and ripples on those lines. The road is washed away from metre 866 to the lake (`fords`).
- The wet rim of a clear lake (here and at the weir) is where the ground stands less than about a hand over the water (js/wild/worker.js, one expression). It was painted in discs before, which drew a dark arc up the sand.
- The coming water is `COMING`: kerb, poles, three floors at y 6.3; bands of linen at y 5.95, on the house's posts too.
- The Green Mantis stands at `[601.6, 1985]` (`HERS` and `DELTA.reed_mantis` in `dress/slow-water.js`), in the front of a tongue of uncut reed that comes out of the standing wall (`hers` in `js/slow-rows.js`): reed at her sides and back, low reed before her feet. Her tongue leans with the same two waves as she does (`WAVE`, as in `js/mantis.js`). The marsh's other reeds do not: they only stir a few centimetres as gusts pass. Move her, and the tongue must go with her.
- After metre 2110 the track goes on into land nobody has laid out; the thickets end there.

## Killing grounds for the dense packs (not filled; they wait for Agent 195's rules)
Middle in metres of the plan, r in metres (so 2r across), the metre of the Marshway it lies beside, and how far off the road. Each is level (at most 2.6 m from its lowest to its highest), within reach of the road, off the planks, and free of anything over his waist. None reaches into the crab ford (613 to 636) or the rows.

| # | Middle | r | Metre | Off the road | Ground | Kind |
|---|---|---|---|---|---|---|
| 1 | `[541, 1693]` | 18 | 440 | 22 | dry turf and sand, water 21 m off | Glass wings |
| 2 | `[603, 1755]` | 18 | 510 | 37 | sand, 1/6 under shallow water | Ford crabs |
| 3 | `[533, 1789]` | 18 | 536 | 34 | sand, 1/5 under shallow water | Ford crabs |
| 4 | `[611, 1805]` | 15 | 552 | 43 | sand, 1/6 under shallow water | Palm thieves |
| 5 | `[529, 1825]` | 18 | 570 | 39 | mud and sand, water 13 m off | Glass wings |
| 6 | `[611, 1931]` | 18 | 690 | 22 | dry tufts, behind the hung nets | Glass wings (*) |
| 7 | `[571, 1951]` | 18 | 692 | 22 | dry tufts | Glass wings (*) |
| 8 | `[663, 2155]` | 18 | 912 | 21 | beach of the lake, water 18 m off | Palm thieves |
| 9 | `[613, 2155]` | 18 | 912 | 29 | beach of the lake, water 14 m off | Ford crabs |
| 10 | `[621, 2199]` | 18 | 956 | 21 | in the lake, .1 to .4 m of clear water, planks 13 m off | Drowned watchmen |
| 11 | `[677, 2243]` | 18 | 994 | 36 | shore of the lake, water 13 m off | Palm thieves |
| 12 | `[601, 2257]` | 18 | 1020 | 36 | shore of the lake, water 15 m off | Glass wings |
| 13 | `[523, 2365]` | 18 | 1176 | 33 | river bank; pool `[501, 2363]` | River otters |
| 14 | `[467, 2281]` | 18 | 1250 | 30 | river bank; pool `[489, 2281]` | River otters |
| 15 | `[325, 2305]` | 16 | 1384 | 22 | outer beach of the weir | Palm thieves |
| 16 | `[285, 2251]` | 18 | 1432 | 22 | dry sand and short grass | Glass wings (*) |
| 17 | `[169, 2225]` | 18 | 1558 | 22 | dry grass | Glass wings (*) |
| 18 | `[113, 2277]` | 17 | 1596 | 43 | bank of the west arm; pool `[133, 2277]` | River otters |

(*) Dry and without water: of the five kinds only the Glass wings can live there. A kind of dry land would be better.
- Otters: each pool is at least 16 x 5 m and over .6 m deep; the bank is under .5 m over the water only for the first 10 m from the pool's middle, so they strike between there and the middle of the ground. Their round (`swim`) is not drawn yet.
- The land sows tall reed of its own between metres 590 and 650 (gpu/wild/dress.js), which no list of ours knows: `[549, 1853]`, `[583, 1847]`, `[555, 1895]` are not clear for that reason.
- Not grounds: 1262 to 1386 (reed walls to both sides), 1690 to 2168 (thickets to both sides, steep), inside the weir (wattle every 4 m), the Mantis's harvest (she stays alone: nothing within 40 m).
- The sheet's own `reed_wings` `[567, 1773]` lies 37 to 54 m from 2, 3 and 4; 3 and 5 touch at their rims (36 m). If packs of ten wake one another over that distance, leave 3 out. `reed_fords` `[572, 1880]` has 70 m to the nearest of these.
