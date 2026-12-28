# The Hanged Man's Hand: models

Metres, Y up, origin at ground level, the arm rises along +Y, the palm faces -Z. All bones are unturned at rest (only moved), at most four weights per point. No glow. How they are made: `tools/vista/relics/hand/`. Stills: `tools/vista/relics/hand/shots/`.

| File | What | Triangles (skin + rope) | Bones | Skin picture | File size | Fingertip | Elbow | Wrist |
|---|---|---|---|---|---|---|---|---|
| `arm-a.glb` | heavy, near | 17,566 (11,446 + 6,120) | 37 | 3072 | 4.0 MB | 7.9 m | `fore6`, 2.62 m | 5.40 m |
| `arm-b.glb` | long, sinewy, clawed | 16,698 (10,036 + 6,662) | 42 | 2048 | 2.6 MB | 9.0 m | `fore6`, 3.40 m | 6.19 m |
| `arm-c.glb` | crooked, broken | 13,616 (8,400 + 5,216) | 35 | 2048 | 2.3 MB | 7.0 m | `fore7`, 3.00 m | 4.52 m |
| `arm-far.glb` | light arm A for the ones far behind | 3,072 (1,840 + 1,232) | 35 | 512 | 0.3 MB | 7.9 m | `fore6`, 2.62 m | 5.40 m |
| `relic.glb` | the severed hand he carries | 13,574 (8,154 + 5,004 + iron 416) | 21 | 1024 | 1.5 MB | 0.30 m | none | 0.05 m |

Colour and relief have the size in the table, roughness and shading half of it. Rope pictures are 512 x 1024 (far arm 128 x 256). The arms end 2.7 m below the ground. Fourteen arms from these files came to 148,500 triangles.

Below the wrist each arm is a wasted human arm: the forearm swells below the elbow and narrows to the wrist, the elbow is a bony point at the back (+Z) with loose skin over it and a hollow in front (-Z), below it biceps and triceps on their tendons. No arm is straight at rest: each bows from the ground to the elbow and back to the wrist, so the `fore` bones do not stand exactly above each other (up to about 0.4 m aside). In C the true elbow is at `fore5` (1.75 m) and the forearm is broken at `fore7` (3.00 m). The lowest two metres are black with wet mud, in the pictures themselves: colour near black, roughness .4 to .8, with runs up to about 2.6 m. A bigger arm has more of it.

## Bones
`root`, `fore1`..`fore9`, `wrist`, `thumb1-3`, `index1-3`, `middle1-3`, `ring1-3`, `little1-3`. The relic has no `fore` bones.
Rope ends are chains that hang straight down at rest: A `rope1-6` (the hangman's knot) and `ropeB1-5`; B `rope1-7`, `ropeB1-5`, `ropeC1-4`; C and far `rope1-5`, `ropeB1-4`; relic `rope1-4` (the noose).

## Extras of the scene (`gltf.scene.userData`)
- `elbow`: the bone the arm bends at (arms only).
- `bend`: how a bend is best shared over the bones, `{fore3: .10, ..}`, together 1 (arms only).
- `curl`: for every finger joint the axis it closes about; a positive angle closes it.
- `body`: where a round body of that radius lies in the `clenched` hand while the arm is straight; it lies along X (arms only).

## Clips (each one is a still pose)
- Arms: `open`, `reach`, `clenched` (closed round a body 2.5 m thick), `fist`. Relic: `open`, `reach`, `clenched`, `dig` (for driving it into the ground).
- The arms' `clenched` turns only the fingers and leaves the wrist to you; the other clips also set the wrist.
- No clip touches the forearm or the ropes. Those are moved by code.

## How far it may go
- Bend: share it over the bones in `bend`, so that the arm goes over in an arch and not in a corner. A, B and far: `fore3` to `fore9` .10 .19 .17 .15 .16 .15 .08. C: `fore3` to `fore8` .09 .17 .22 .16 .21 .15 (elbow and break together). Each bone turns by its share of the whole angle; everything above it goes along. Looked at up to 88 degrees. The older way, .22 / .56 / .22 over the bone before the elbow, the elbow and the one after, still works and looks right, only tighter.
- With two straight lines from the ground to the elbow and from there to the wrist (as `gpu/relic-arm.js` does it): let bone i look along slerp(lower line, upper line, sum of the shares up to and with i) and set each bone where the one before it carries it. The arch cuts the corner, so the wrist lands short; move the elbow of the two lines outward by what is missing and do it once more.
- Twist: spread it evenly over the `fore` bones above the elbow and the wrist. Looked at up to 90 degrees. Never put it all on the wrist.
- Fingers: joints 1/2/3 up to 80 / 88 / 75 degrees, thumb 52 / 50 / 60. In `clenched` the last joint of the little finger stays below about 24.
- Ropes: turn the first bone of each chain back towards straight down when the arm bends, about three quarters of the way, and the others all the way; swing goes on top.
- Size: skin, nails and rope were looked at up to 1.7 times.

## Relic
The torn wrist is at the origin, the longest claw at 0.30 m, the noose hangs to 0.08 m below the origin. It follows `design/approved/relic-cards/hanged-hand.png`: four nails in the knuckles, rope round the wrist, small noose.
