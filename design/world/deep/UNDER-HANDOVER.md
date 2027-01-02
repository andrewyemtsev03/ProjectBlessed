# The second ground under world.html: where it stands (Agent 154, 2 Jan 2027)

**State: both dungeons can be walked in grey, with `?under=1` only.** Doors: `world.html?at=-1628.2,1320.6&under=1` (the Last Step) and `world.html?at=-489,1667.5&under=1` (the Dry Stair). Without it nothing is loaded. How it works, how to dress a stretch and how to open a door: `game/vista/js/wild/README.md`, The ground under the ground.

- All 18 stretches of `stretches.json` stand, joined at their nodes; the two dungeons meet in `open_hand`. The Counterweight sinks (14.6 m in 30 s) and comes when it is called.
- Files: `js/wild/under.js` (rules, doors, stretches), `gpu/wild/under.js` (drawing, light, lamps), `gpu/wild/under-water.js`, `gpu/wild/under-life.js` (creatures, chests), `js/wild/under-snd.js` (silence, and the hook for voices), `js/deep/net.js` (made by `tools/vista/deep/net.mjs`), `js/deep/grey.js`, `pipe.js`, `swallow.js`, `mouth.js` (the grey stand-in rock), `dry-mouth.js`, four marked places in `gpu/wild/main.js`.

## Next steps

1. **The real rock at the Last Step** (Agent 188 makes it, Marlow sets it in). Then `rock` in `DOORS` points at it and `open` becomes true, on the Director's word.
2. The Dry Stair has its real rock already; `open` is one word.
3. Dress the stretches, one module each, in place of the grey.
4. The voices below (`VOICES`).
5. Shell divers, the Drowned Carver, the Plated One, Rope men on the sinking floor.
6. The island's two doors, when the Lost Shore stands in world.html.
