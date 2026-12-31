# See-through closing checks and torch flame: handover, 31 Dec 2026

Game code here is the approved see-through (e986ee04) plus main. No game code of this job is switched on.

## Done
1. Wall openings, old code (259461c3) against current, five spots each in Court, glassworks and sundial, High, 1080p, game camera: no change for the worse. Pixels over 12/255 in the middle of the picture: at most 0.04 %, one Court spot 0.64 %. That spot looks the same in close-up; the cause of the difference was not traced. Stills: `../shots/see-hero/walls-*-before-after.jpg` (left old, right current).
   The glassworks kilns never open, by design (js/place-glassworks.js), so behind a kiln he is hidden, before and after alike. Whether a player can walk to those spots was not checked.
2. Medium: Threshold and the Lady's pillar show him more clearly than before; the giant hand is about the same. Still: `../shots/see-hero/medium-threshold-pillar-hand-before-after.jpg`.

## Half done: 3. the tan patch by the Last Door's lamp
- Cause: at that spot the ground is a smooth hearth apron, without bricks for most of it (seen with the Door moved away), so there is little texture to win back. What is wrong is the brightness, and a brighter ring at the edge, where the holding back (`meek`) fades out with the opening.
- `lamp-patch-unproven.diff` (gpu/wgsl/see-join.wgsl): holds back the light level of the neighbourhood instead of every pixel, for the hero too, and at full strength across the edge. NOT in the game. An earlier version with weaker numbers ran without errors and was only slightly better. The numbers in the diff (.02 and 30) have never been seen: both test loads timed out on a full graphics card.
- Next: `git apply tools/vista/gpu/see-hero-next/lamp-patch-unproven.diff`, look at `door` (1.0 and 1.5 m) and `stamp` against main; the coat must keep its red and its folds. Then the Beast, the serpent and the Lady's pillar, then cost.

## Not started in code: 4. the torch flame
- Likely cause, from reading gpu/fire.js and wgsl/fire.wgsl, not yet tested: the gas box is 0.59 m wide and moves with the hand. At 4.6 to 7.5 m/s the gas is swept to its side before it can rise and is faded to nothing there; a thin slab at the foot is left.
- Plan, in `Torch.step`: (a) hand speed felt by the flame unchanged below 1 m/s and saturating above (about 1.9 at a run, 2.7 at a sprint); (b) box moved back against the way he goes by up to 0.17 m, the bed staying on the torch, so the flame has room to trail; the shift's own speed must be added to the box velocity `u`; (c) `hot()` in flame.wgsl leans its noise and centres its rim on the shifted bed. (b) needs two more numbers in `Sim` (now 96 bytes; fire, flame, flame-field; look at glassworks-flame and foes/serpent-gas.js too).
- Leave the field alone (`hold` is not 1 there). Standing must stay the same.
- Then stills standing, running and sprinting, before and after, in two places.

## Left after that
Cost on a quiet card, `node tools/check/check.mjs`, README note.
Scratch tools: A:\ProjectBlessed\tmp\bastian\v (walls.mjs, find.mjs, case.mjs), old code in A:\ProjectBlessed\tmp\bastian\pre.
