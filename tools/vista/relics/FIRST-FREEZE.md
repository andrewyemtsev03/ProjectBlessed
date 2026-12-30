# The stutter at the first freeze (open, 30 December 2026)

One picture of 110 to 180 ms, about 50 ms after the first freeze of a page. Seen with `frost-real.mjs --tier High`, every time.

- **It is not the frost.** Frost cast directly, in real time, with the HUD hidden: no picture over 28 ms. `gpu/frost-bind.js` (`warm`) draws each of its passes once, unseen, at the first picture.
- **It is the HUD.** A browser trace shows two pipelines of the browser's own page painter being made in that very moment: `TessellateStrokes + LinearGradient + AnalyticClip` and `HardwareImage + MatrixColorFilter`. That fits the relic orb leaving "full" (`js/fight-orb.js`: the gilded line `.tide`, the filters on the picture).
- The first wound does the same (113 to 178 ms), most likely the health orb's own line `.crest`.
- **Tried, not proven, taken out:** both orbs drawn part empty for 12 pictures while the loading screen fades. In the test it changed nothing, but the test launcher hides the HUD (`body.bare`) in just that time, so it was never really tried. Next step: the same, measured at the address a player opens (`frost-real.mjs` without `--tier`).
