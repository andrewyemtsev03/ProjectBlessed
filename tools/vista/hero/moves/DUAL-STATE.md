# Two of the same weapon: where it stands (1 January 2027)

**Done:** all sixteen moves are built and wired in (`game/vista/js/hero-dual.js`, clips `dual-keys.mjs`); the old endless chain is gone. Rules and tools: README.md here.

| Controls | left click | left held | right click | right held |
|---|---|---|---|---|
| two swords | both cut inward and cross | whirls round, both blades out | both rip outward from the cross | leaps, both come down overhead into the ground |
| two daggers | both stab in together | a storm of stabs, last one with both | both tear outward | dashes through them, blades out to both sides |
| two torches | claps them together, fire bursts forward | wheel of fire round him | sweeps a fan of fire | both slammed into the ground |
| two guns | quick wide shot | both at once, he is pushed back | narrow long shot | leap, both fired downward |

**With the cursor (js/hero-faces.js):** all sixteen go with it while it sweeps. They keep the way they began only in the air or in the dash (the fall .30 to 1.02 s, the wings .25 to .55, the hail .13 to .73) and while the torches of the pound lie in the ground (`down` in MOVES, .45 to .80).

**By day** the trail of bare steel has a broader bright line and a dark wake, or it is lost on sand (chain-arc.wgsl, `day`).

**Feet:** his legs in these moves are the footwork's (sword-footwork.js), not the clip's: what L and R say in dual-keys.mjs is only seen off the ground.

**Film:** `same-weapon-new.mp4`, made with `dual-film.mjs`. `dual-look.mjs --place shore --sweep 4` looks at a move by day with the cursor going round him and prints locks, lag and boots.

**Known fault, not mended (Effects' file):** by day a narrow shot (dual_brace, gun_gut, gun_fuse: under about 29 degrees to a side) shows flat pale wedges beside the fire. `stream` in gpu/wgsl/gun-stream.wgsl: `(1.-.30*a*a)` goes below nought where |a| > 1.83. `(1.-.30*min(a*a,2.))` mends it and leaves everything within |a| < 1.41 as it is.
