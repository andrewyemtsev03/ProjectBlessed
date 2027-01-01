# The flat black cut-outs: where it stands (1 Jan 2027, Agent 153)

Why they were black: iron that is all metal only mirrors, and a large blade mirrors one dark patch; charred wood, mud and oak were painted nearly black; and the shaded side of a large thing got no light back from the lit ground. No normal was missing and no shadow was drawn as the body. The cure is `game/vista/gpu/form.js` (`form`, `shade`), looks only.

- **Giant's Bone**: `gpu/bone-wear.js`: longsword `plate`, torch `haft`, dagger `short`, Thorn-iron `thorn`, hammer `iron1`. The scythe belongs to the Harvester.
- **Hanged Man's Hand**: `gpu/relic-arm.js` (`lies`).
- **The large Broken Wheel**: `gpu/foes/wheel-lit.js` (`WORN`).
- **His own small Thorn-iron blade and Widow's Hook**: `WARES` in `gpu/form.js`, by the name of the material; `gpu/material.js` `fromGLTF` puts it on whatever wears that material and has no `paint` of its own.

Walk through the weapons and relics of one place, one page load: `node tools/vista/look/walk.mjs <out> --place court|shore|sundial|dead --arms longsword,.. --bone dagger,.. --relics stomp,.. --at .12,.3` (relics in a run without `--bone`; in the sun arena relics do not go on this way). Needs playwright-core.
