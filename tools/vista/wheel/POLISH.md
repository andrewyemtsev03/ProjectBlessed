# The Broken Wheel at the shrine and the Broken Wheels in the red court, polish of December 2026

Played in `gpu-fight.html?demo=1&enemy=wheel` and `&enemy=pack` with real keys, real mouse buttons and a quarter of a second of reaction (`play.mjs`): longsword in both, then Mjolnir against the big one and Widow's Hook against the pack. Then looked at stepped, from the game's camera and from near by (`look.mjs`, `--near 1`), and measured (`look.mjs --torn 1`).

In every pair of pictures below, `before-*` is the old code and `after-*` the new, at the same moments.

## What was below the Bellwraith and the Lady, worst first

1. **Their shadows do not belong to them.** The shadow of a wheel never turned, leaned or fell with it, and it stayed when the wheel was gone: after the last of the pack three dark bars lie on the sunny floor for good. The big one's did the same, only darker ground hid it. (`shots/before-last.jpg`)
2. **The lane of the big one's charge is a golden plank** with cut corners that lies in the air over the snow, stairs and posts. (`shots/before-lane.jpg`)
3. **In full sun the pack hardly warns.** Red iron and a puff behind it, far from the hero; two at once say nothing about where they will cross. (`shots/before-pair.jpg`)
4. **The death of the big one weighs nothing.** Killed standing, he leaves the picture at 17 m/s, in some places he flew straight up into the sky (79 m), and the fight ends on an empty bridge. (`shots/before-death.jpg`)
5. **Every impact is a ball of cotton.** Big opaque clouds hide the wheel in the very moment he hits a post, falls or is broken. (`shots/before-snow.jpg`)
6. **Blows do not reach them.** A sword that takes a tenth of his health does not move him; lying, he is a table. (`shots/before-hits.jpg`)
7. **They start, stop, turn and climb from one picture to the next.** Numbers below.
8. **He breaks without breaking**: nothing of the big one comes off.

Nothing to complain of: both bodies, the glow of the iron, the rider and the chain, the thin black smoke of burning grease off a hot rim, the way a small one bursts into spokes, the Court, their sounds (iron, wood, stone; no bell among them).

## What was done

Animation and effects only. Film, before left and after right: `broken-wheels-before-after.mp4` in the studio's media folder.

1. **Shadows** turn, lean, fall and burn away with the wheel, spokes and all. The renderer joins all stiff parts that hang on the same root; they now hang on the part that moves (`userData.shadowRoot`). (`shots/after-last.jpg`)
2. **The lane** is two ruts that burn into the ground toward the hero, exactly as wide and as long as the rule, with a scorched round end. It lies on snow, stone and steps, on nothing that stands, and is gone a quarter of a second after he has passed. (`shots/after-lane.jpg`) Later: roaming he still had the golden plank; now he has the ruts everywhere, dug into the ground with a slope, dark by day, and faintly there in full length from the first moment. (`shots/charge-mark-before-after.jpg`)
3. **The pack** has the same mark as one narrow scorched furrow with an ember in it: dark in the sun, glowing in the shade, one for each that comes, so two at once cross under the hero's feet. Along it the loose sand hops. (`shots/after-pair.jpg`, `shots/after-ram.jpg`)
4. **Death.** The blow throws him over, heavy, onto ground if there is any; he comes down in the picture, his iron hoop springs off, and he burns to ash where he lies. Over the edge he falls into the crevasse. (`shots/after-death.jpg`)
5. **Snow and sand** fly low, small and thin, with many heavy grains, and are gone within the second. (Only the dust of a small one's last blow is as it was: he flies out of it before he breaks.) (`shots/after-snow.jpg`)
6. **Weight** (`game/vista/js/wheel-weight.js`): a blow leans them and they sway themselves upright again; the rider is thrown against the spokes; lying, a side of the wheel jumps and slaps down. Starts and stops push them back or on, they come round instead of being turned, and roll over a step instead of standing on it. When the rim meets the hero there is an impact.
7. Not touched: Court, bridge, sounds, health, damage, times, reach.

## Measured (`look.mjs --torn 1`, 60 pictures a second)

The most that any part of them changes its speed within one picture, in m/s. What is left where they run into a post, the hero or the last blow is the blow.

| | before | after |
|---|---|---|
| big: runs into the wall | 10.7 | 6.6 |
| big: rages | 4.1 | 2.6 |
| big: rolls | 3.0 | 2.5 |
| big: the last blow, lying | 37.3 | 15.5 |
| big: the last blow, standing | 25.0 | 16.2 |
| small: rises | 10.7 | 6.3 |
| small: goes round him | 3.2 | 2.5 |
| small: pretends to come | 5.6 | 3.5 |
| small: two at once, skids after it | 15.8 | 10.3 (the head; the wheel 13.0 to 4.3) |
| small: skids beside another | 12.1 | 12.2 (the head; the wheel 11.1 to 3.5) |
| small: the last blow | 20.2 | 10.6 |
| big: charge ends at a post | 13.4 | 12.9 |
| small: hits the hero | 20.6 | 20.6 |

A struck small one now does move: 3.8 before, 7.7 after. A thrown one starts with 11.2 instead of 9.0.

## The same fight

`same.mjs` plays fights with the same dice through the old game and this one: every event, every place, every loss of health. `node same.mjs check --who wheel|pack`

