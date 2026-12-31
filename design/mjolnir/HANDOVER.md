# Mjolnir: lightning, both owed checks done, 31 December 2026

**Look on High, final code, stage 3:** Court, sundial, crypt; charge, blow, slam, catch. Holds in all three: `stills/lightning/high-court-sundial-crypt.jpg`.

**Cost, `cost.mjs`, 2560x1440, BENCH flag up, medians of six pairs, in ms:**

| run (load before, %) | three steps in flight | third step strikes from the sky |
|---|---|---|
| Medium 16:45 (7 7 9 10) | 0.86, disturbed | 0.40 |
| Medium 16:50 (0 0 0 0) | 0.19 | 0.58, disturbed |
| High 16:46 (16 10 13 11) | 0.30 | 0.00 |
| High 16:52 (2 0 0 0) | 0.67 | 2.42, worthless: its blocks went from -8 to +8 |
| High 17:01 (0 0 0 0) | 0.45 | 0.26 |

Other work came back onto the card during most runs, so read this as "a few tenths of a millisecond, under 1", not to the hundredth. No saving was needed. If one ever is: the lit air first (kind 3 in `mjolnir-bolt.wgsl`, radius `r` in `bolt()`), then the number of stretches (`fine` in `bolt()`).
