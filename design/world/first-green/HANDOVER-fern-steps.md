# Handover, Agent 186, 2 January 2027: cove rafts, far form, Fern Steps, reeds

Delete this file when the points under "Open" are done.

## Done
- The Cove's two unfinished rafts: `raft_decking` and `raft_bed`, size 1 (`dress/cove.js`, `RAFTS`). Looked at once.
- The slot for a far form made by hand: `afar:['great_raft_far',35]` on the heavy model in `dress/kit.js`; the far one is an entry of its own with `shade:false`. Code: `AFAR` in `gpu/wild/dress.js`. Described in `js/wild/README.md`. Numbers checked: whole raft to 34 m, far form from 36 m.
- `kit.mjs` has been run; `kit.json` and `kit.bin` fit `kit.js`.

## Half done: the Fern Steps (piece 4, stretch 8), `js/wild/dress/fern-steps.js`
Laid out over all 614 m. Seen in the game: the pools and falls only, metres 180 to 270, once, before the last round of changes. NOT SEEN since that round:
- ground now `mossy` all along, turf and more grass at the pools, more fern beds, small tree ferns on the eye's side (-8 to -10 m);
- less white in the water (`foam` .34 above, .6 below);
- rocks on the far shore that hid him taken away (the spot is about -236, 1105);
- the view `beck` in `eye.js`: now `ahead:[-6.4,-1.2]`, `dist:25`, so that the fall is not in the right corner.

## Open, in this order
1. The reed set (Agent 189 waits for it). NOT WIRED.
   - `kit.js`: for each of reeds_tall, _b, _c, reeds_mid, _b, reeds_low, _b, reeds_edge, _b, reeds_broken: `{file:'world/green/<name>/<name>',sway:.10,afar:['<name>_far',45]}`, and `<name>_far` with the same file form, `sway:.10` and `shade:false`.
   - `gpu/wild/dress.js`: `ROOM` for each near clump AND each `_far` one (default 120; 300 was Agent 188's test; the Slow Water is 1,670 m).
   - Then `HERO_MODULES=<folder> node tools/vista/world/kit.mjs`.
2. One look at the Fern Steps: -216,1096 / -236,1105 / the hollow behind the fall at -238.2,1093.2 with its chest / -225,1058.6 / -236.6,1066 / -217,1130, and for the first time the hogs' glade -269,990, the otters' meadow -227,1163, the grey stones -262,1313 and the end -345,1427.
3. Walk down from metre 252 over the four stones and through the edge of the fall to the chest: nobody has tried it.
4. `node --no-warnings tools/vista/world/hides.mjs 40` for the way `ferns`: not run.
5. Pool colours: three greens come from the depth alone.

## The 404 in the console
Most likely `assets/world/places/drowned-steps.bin`, the file worked out beforehand for the Drowned Steps, which does not exist (`place.mjs` writes it). It comes together with the page's own warning about it; the address itself was not caught.
