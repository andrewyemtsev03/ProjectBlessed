# The flat black cut-outs: where it stands (1 Jan 2027, Agent 153)

Why they were black: iron that is all metal only mirrors, and a large blade mirrors one dark patch; charred wood, mud and oak were painted nearly black; and the shaded side of a large thing got no light back from the lit ground. No normal was missing and no shadow was drawn as the body. The cure is `game/vista/gpu/form.js` (`form`, `shade`), looks only.

- **Giant's Bone**: `gpu/bone-wear.js`: longsword `plate`, torch `haft`, dagger `short`, Thorn-iron `thorn`, hammer `iron1`. The scythe belongs to the Harvester.
- **Hanged Man's Hand**: `gpu/relic-arm.js` (`lies`).
- **The large Broken Wheel**: `gpu/foes/wheel-lit.js` (`WORN`).
- **His own small Thorn-iron blade and Widow's Hook**: `WARES` in `gpu/form.js`, by the name of the material; `gpu/material.js` `fromGLTF` puts it on whatever wears that material and has no `paint` of its own.

Walk through the weapons and relics of one place, one page load: `node tools/vista/look/walk.mjs <out> --place court|shore|sundial|dead --arms longsword,.. --bone dagger,.. --relics stomp,.. --at .12,.3` (relics in a run without `--bone`; in the sun arena relics do not go on this way). Needs playwright-core.

- **The hero by day** (`hero`, `him` in `gpu/form.js`, by the names of his materials `hero_*` and his armour's `worn_*`): bounce from the sunlit ground and a rim toward the sun, both parts of the sun, so nothing by night. Same moment with and without it: `node tools/vista/look/hero-light.mjs <out> --place court|shore|sundial`, `--set 1.5,2` tries other strengths.
- **The Hanged Hand's water in the sea** (`deeps` in `gpu/relic-flood.js`): the shore has no ground to ask for where the sea is deep, and the water broke off there in steps. It now thins out in tongues before that.
- **The hero where there is no strong sun** (`KEYS` in `gpu/hero-rim.js`, by the name of the place; `gpu/wgsl/hero-rim.wgsl`): a soft neutral light on him alone that gives him only what he lacks of `to`; `k` how strong. In the crypt `hot` adds to it near the Lady's glass (`hot` in `gpu/crypt.js`). Before the Last Door, awake, `hot` in `gpu/glassworks.js` does the same. In the burning field `hot` (`gpu/field.js`: flames on him, round him or the ring behind him) goes over to `KEYS.field.fire`, cooler and more of it, turns his warm edge cool, and the flames right before him thin out further (`ho` in `gpu/wgsl/blaze-draw.wgsl`). In sun and beside lamps it is nothing. With and without it, at rest and in the fight: `node tools/vista/look/reads.mjs <out> --place lady --ab --at 3` (also `--hold widowhook`, `--wear iron`).
- **Seeing the hero through things is removed** (1 Jan 2027): no enemy, giant weapon, wall or pillar opens, thins or is cut away for him any more. What stands before him covers him, solid.
  Why: the owner does not want to lose immersion, and it is fine that one cannot see him while he is covered. Do not bring it back.
- **The Court's shade**: `KEYS.court` (`to` .74, since the meter counts him at .43 in that shade), and steel there has more of the sky (`lit` in `gpu/wgsl/pair-cut.wgsl`).
