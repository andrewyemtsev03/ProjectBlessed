# The Hanged Man's Hand: models

Metres, Y up, origin at ground level, the arm rises along +Y, the palm faces -Z. All bones are unturned at rest (only moved), at most four weights per point. No glow. How they are made: `tools/vista/relics/hand/`. Stills: `tools/vista/relics/hand/shots/`.

| File | What | Triangles (skin + rope) | Bones | Skin picture | File size | Fingertip | Elbow | Wrist |
|---|---|---|---|---|---|---|---|---|
| `arm-a.glb` | heavy, near | 17,558 (11,326 + 6,232) | 37 | 3072 | 5.1 MB | 7.9 m | `fore6`, 2.62 m | 5.40 m |
| `arm-b.glb` | long, sinewy, clawed | 16,578 (9,916 + 6,662) | 42 | 2048 | 2.9 MB | 9.0 m | `fore6`, 3.40 m | 6.19 m |
| `arm-c.glb` | crooked, broken | 13,450 (8,220 + 5,230) | 35 | 2048 | 2.8 MB | 7.0 m | `fore7`, 3.00 m | 4.52 m |
| `arm-far.glb` | light arm A for the ones far behind | 3,032 (1,792 + 1,240) | 35 | 512 | 0.4 MB | 7.9 m | `fore6`, 2.62 m | 5.40 m |
| `relic.glb` | the severed hand he carries | 13,574 (8,154 + 5,004 + iron 416) | 21 | 1024 | 1.5 MB | 0.30 m | none | 0.05 m |

Colour and relief have the size in the table, roughness and shading half of it. Rope pictures are 512 x 1024 (far arm 128 x 256). The arms end 2.7 m below the ground. Fourteen arms from these files came to 147,500 triangles.

## Bones
`root`, `fore1`..`fore9`, `wrist`, `thumb1-3`, `index1-3`, `middle1-3`, `ring1-3`, `little1-3`. The relic has no `fore` bones.
Rope ends are chains that hang straight down at rest: A `rope1-6` (the hangman's knot) and `ropeB1-5`; B `rope1-7`, `ropeB1-5`, `ropeC1-4`; C and far `rope1-5`, `ropeB1-4`; relic `rope1-4` (the noose).

## Extras of the scene (`gltf.scene.userData`)
- `elbow`: the bone the arm bends at (arms only).
- `curl`: for every finger joint the axis it closes about; a positive angle closes it.
- `body`: where a round body of that radius lies in the `clenched` hand while the arm is straight; it lies along X (arms only).

## Clips (each one is a still pose)
- Arms: `open`, `reach`, `clenched` (closed round a body 2.5 m thick), `fist`. Relic: `open`, `reach`, `clenched`, `dig` (for driving it into the ground).
- The arms' `clenched` turns only the fingers and leaves the wrist to you; the other clips also set the wrist.
- No clip touches the forearm or the ropes. Those are moved by code.

## How far it may go
- Bend at the elbow: share the angle .22 / .56 / .22 over the bone before the elbow, the elbow and the bone after it. Looked at up to 88 degrees. Arm C has a second, broken bend near `fore5`.
- Twist: spread it evenly over the `fore` bones above the elbow and the wrist. Looked at up to 90 degrees. Never put it all on the wrist.
- Fingers: joints 1/2/3 up to 80 / 88 / 75 degrees, thumb 52 / 50 / 60. In `clenched` the last joint of the little finger stays below about 24.
- Ropes: turn the first bone of each chain back towards straight down when the arm bends, about three quarters of the way, and the others all the way; swing goes on top.
- Size: skin, nails and rope were looked at up to 1.7 times.

## Relic
The torn wrist is at the origin, the longest claw at 0.30 m, the noose hangs to 0.08 m below the origin. It follows `design/approved/relic-cards/hanged-hand.png`: four nails in the knuckles, rope round the wrist, small noose.
