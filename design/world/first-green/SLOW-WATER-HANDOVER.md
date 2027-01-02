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
- Metres 2101 to 2172 are the Long Drag (`DRAG` in slow-west.js, `drag` in js/slow-rows.js): the carvers' sledge way to the back of the Yard, and the eighth face beside it. To be sculpted for it, in this order: a rope-worn post, a course of the way (steps, two greased grooves), the face with open eyes on its sledge, a spoil tip that runs down a slope.
- The coming water is `COMING`: kerb, poles, three floors at y 6.3; bands of linen at y 5.95, on the house's posts too.
- The Green Mantis stands at `[601.6, 1985]` (`HERS` and `DELTA.reed_mantis` in `dress/slow-water.js`), in the front of a tongue of uncut reed that comes out of the standing wall (`hers` in `js/slow-rows.js`): reed at her sides and back, low reed before her feet. Her tongue leans with the same two waves as she does (`WAVE`, as in `js/mantis.js`). The marsh's other reeds do not: they only stir a few centimetres as gusts pass. Move her, and the tongue must go with her.
- After metre 2110 the track goes on into land nobody has laid out; the thickets end there.
