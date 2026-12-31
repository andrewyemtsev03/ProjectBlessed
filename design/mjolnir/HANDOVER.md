# Mjolnir: handover, 31 December 2026

**Done and proven.** The new lightning is merged (4f80fa2c). On that code `test.mjs`, `test.mjs without`, `boss.mjs scorpion`, `boss.mjs door` and `tools/check/check.mjs` passed. Looked at on Medium: shrine, Court, crypt. On High: shrine. Sheets in `stills/lightning/`.

**Half done.** Nothing in the code. Two checks are owed:
1. What it costs the graphics card, Medium and High: UNMEASURED, the card was busy at every try. Forced runs on a busy card are no result.
2. A look at the Court, the crypt and the sundial on High with the final code. The High pictures of Court and crypt are from just before the last strengthening of the blows; the sundial was only seen on Medium, stage 1.

**Exact next step.** With the card quiet and the BENCH flag up (5 minutes at most, then down):
`node tools/vista/weapons/mjolnir/cost.mjs --tier Medium`, then `--tier High`. It prints the load before the test and says "unmeasured" by itself when the card is busy. Lines that matter: "in flight, three steps of lightning" and "the third step strikes from the sky".
If stage 3 costs more than about 1 ms: first the lit air (kind 3 in `mjolnir-bolt.wgsl`, large soft shapes, many pixels, radius `r` in `bolt()` of `mjolnir-fx.js`), for instance on the first stroke only; then the number of stretches (`fine` in `bolt()`).
Then the look, one place at a time: `node tools/vista/weapons/mjolnir/bolts.mjs <folder> --stage 3 --enemy pack|lady|scorpion --tier High --n 3 --moves gather,blow,slam,catch`. It needs HERO_MODULES and NODE_PATH set to a folder with playwright and three.
