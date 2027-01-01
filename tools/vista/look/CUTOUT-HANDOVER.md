# The flat black cut-outs: where it stands (1 Jan 2027, Agent 153)

Why they were black: iron that is all metal only mirrors, and a large blade mirrors one dark patch; charred wood, mud and oak were painted nearly black; and the shaded side of a large thing got no light back from the lit ground. No normal was missing and no shadow was drawn as the body. The cure is `game/vista/gpu/form.js` (`form`, `shade`), looks only.

- **Giant's Bone: done.** `gpu/bone-wear.js` (`plate`, `haft`): longsword and torch. Seen on the Court, the beach and the shrine by night. Dagger, Thorn-iron and hammer have their older treatment and were not looked at; the scythe belongs to the Harvester's job.
- **Hanged Man's Hand: done.** `gpu/relic-arm.js` (`lies`, colours of mud and soaked foot). The night light was halved after the Court pictures were taken; by day that part is next to nothing.
- **The large Broken Wheel: half done.** `gpu/foes/wheel-lit.js` (`WORN`). Two settings were seen: fill .34 was pale as plaster, fill .12-.15 still too dark. What stands there now (.18-.25) lies between them and HAS NOT BEEN SEEN.

Next: look at the wheel once, turn `fill`, `lift` and `edge` in `WORN` if needed, make `cutout-wheel-before-after.jpg`.
`TEST_LIMIT=70 node tools/vista/look/cutout.mjs wheel <out> --place wheel --near 6 --at .3,1.5,2.5,3.5` (`--before <folder>` lays older files over the game; needs playwright-core, as the other scripts here).
