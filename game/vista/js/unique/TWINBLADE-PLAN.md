# The twin blade

One unique type, two items: `twinchaos` "Ruinwheel" (Chaos) and `twingrace` "Vesper Halo" (Grace; the inner id of the element stays `Bless`). Both names are proposals. Both are in the demo bag. To try one at once: `gpu-fight.html?enemy=dead&arsenal=1&hold=twinchaos` or `hold=twingrace`.

| Button | Move |
|---|---|
| left click, three times | across from his right with blade A; over the top with blade B; the haft turned over once beside him, A then B |
| right held | the spin, as long as it is held, walking where the keys say. A tap is one turn |
| let go | he goes on round to the cursor, a step too far, and stands |
| left click in the spin | the last turn carries him up, and he comes down with blade A on the cursor; fire breaks out of the ground. Right still held: he goes on spinning |
| roll in the spin | breaks it at any moment |

All numbers the owner sets are `NUMBERS` at the top of `twinblade.js`; how it feels is `FEEL` below it. Hit-stop is in `js/hit-stop.js` (both .08): chain and finisher hold, the spin holds nothing, its turn drags instead (`FEEL.drag`).

## To put the modeller's pieces in
In `TWINS` (twinblade.js) two values for each item, nothing else:

    twinchaos   model: assets/weapons/twinblade-chaos/twinblade.glb     about: Math.PI
    twingrace   model: assets/weapons/twinblade-grace/twinblade.glb     about: 0

Chaos was seen in the game like that (the film shows it). Then `standin-*.glb` and `tools/vista/weapons/twinblade/standin.mjs` can go.
A model lies so: metres, middle of the haft at the origin, +Y to blade A, flat in X-Y, 2.30 m from tip to tip, room for two fists .21 m above and below the middle; blade A bulges to +X (`about` turns it there).

## Files
- `twinblade.js` rules, the spin, his body and boots in it. `twinblade-fx.js` the air. `assets/twinblade/moves.json` clips, written by `tools/vista/weapons/twinblade/clips.mjs`; `shape.mjs` there is the weapon in numbers.
- The spin's clip does not turn: the code turns him, and sets his boots one by one (`feet`). `s.spins()` on a strike tells `hero-faces.js` to leave his facing alone.
- Pictures: `tools/vista/weapons/twinblade/item.mjs` cuts the approved paintings, `tools/vista/ui/items.mjs` makes the sizes.

## Open
- Sound: all borrowed (Thorn-iron). Wanted: a heavy double-bladed whoosh that can come 2.4 times a second without sounding like a machine (6 takes), getting it moving (2), running out (2), a quick cut in passing on bone, flesh, wood and bell (4 each, shorter than a full blow), the finisher into stone (3).
- The Giant's Bone refuses it ("finds no hold"): it has no giant form.
