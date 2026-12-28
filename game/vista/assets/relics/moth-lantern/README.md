# The Moth Lantern: models

Metres, Y up, bare, no glow. Made by `tools/vista/relics/moth-lantern/`, stills in `tools/vista/relics/moth-lantern/shots/`. The lantern follows `design/approved/relic-cards/moth-lantern.png`.

| File | What | Triangles | File size |
|---|---|---|---|
| `lantern.glb` | the relic: a cage of ribs on a twisted wire, moths inside | 26,449 (bone 10,599, wire 7,978, moths 7,872) | 1.7 MB |
| `moth-near.glb` | one moth, near | 262 | 157 kB |
| `moth-far.glb` | one moth, far | 8 | 143 kB |
| `moth-crust.glb` | 128 settled moths, about 0.39 m across and 7 cm high | 5,120 | 525 kB |
| `moths.webp` | the wing sheet on its own, 1024 x 1024, four patterns | | 159 kB |

The three moth files carry the same picture as `moths.webp`. Load it once and share it.

## Lantern
Origin at the bottom of the cage, y = 0, front to +Z. 0.22 m wide, 0.17 m deep, 0.42 m high with its wire. Three meshes, three materials.

**Where it is held:** the bone `grip` at (0, 0.4186, 0), the top of the wire, also `userData.grip` of the scene. Always let it hang straight down from there, by gravity and not by the turn of the hand.
- In the hand (first choice): `grip` in his left fist, `sockets.hand_l`; turn it to his yaw + 90 degrees so that the front looks outward. His torch hangs in the same hand and has to go away first.
- On the belt: 0.25 m to his left of `Hips`, 0.06 m above it, 0.03 m behind it, yaw + 80 degrees. The cape often covers it there.

| Bone | What it does |
|---|---|
| `root` | the base |
| `grip` | the wire; turn it to swing the whole lantern |
| `cage` | hangs on the wire by the holes in the shoulders; a small swing of its own that comes later than the wire's |
| `ribL1-5`, `ribR1-5` | the front halves of the ribs, hinged at the sides, 1 is the top one |
| `inside` | the moths in the cage; shrink it to nothing as they leave |
| `sit1`, `sit2` | two moths sitting outside on the ribs; shrink them to nothing when they fly |

`userData.open.rib`: for every rib the axis it opens about, a positive angle opens it. Looked at up to about 100 degrees. Clips, each a still pose of the ribs only: `shut`, `ajar`, `open`. No clip touches `inside`; hide it yourself. Every point hangs on exactly one bone.

## Moths
Head to +Z, back to +Y, wings along X, 0.12 m from tip to tip (life size of a death's-head), origin in the body.

**Pattern:** add (0,0), (.5,0), (0,.5) or (.5,.5) to the uv.

**Flapping:** attribute `_FLAP` (three.js calls it `_flap`): x side, -1 or 1 on a wing and 0 on the body; y 0 at the root to 1 at the tip; z 0 forewing, 1 hindwing; w 0 front edge to 1 rear edge. `userData.hinge` = [x, y, z of the forewing, z of the hindwing]. For every point with |side| > .5:

```
o    = (side * hinge[0], hinge[1], hind ? hinge[3] : hinge[2])
back = (hind ? .98 : 1.38) * settle * side          // about Y, folded back as it sits
up   = side * (beat - .30 * settle + lift)          // about Z
p    = Rz(up) * Ry(back) * (p - o) + o
p.y += settle * (hind ? .00033 : .0021)
n    = Rz(up) * Ry(back) * n
```
- In flight: `settle` 0, `lift` 0, `beat` from -.55 (down) to .9 (up), radians. For a softer wing take `y` off the phase, so that the tips come late.
- Sitting: `settle` 1, `beat` 0, `lift` 0 to .5 for a shiver. Half open: `settle` .62, `lift` 1.1.
- The far moth takes the same formula. Change over at about 9 m from the camera, where a moth is a few pixels wide.
- Both sides of the wings are drawn. The wings are thin: a moth exactly edge-on is a line.

**How many, how large:** looked at from the game camera round an ice head. 700 at 1.5 times life size are only a thin sprinkle; 3,500 at 1.3 times read as a swarm. Take several thousand at 1.3 to 1.6 times, thickest on the skin of the head. One draw with instances; 3,500 far ones are 28,000 triangles.

## Crust
Lies on the plane y = 0, +Y away from the skin. For places where they sit thick: several, turned and scaled differently, sunk a little into the skin and overlapping. It is flat, so on a strong curve bend it to the surface or use smaller ones.
- `_LIFT` (`_lift`): position + `xyz` * k opens the wings, k from 0 to 1; `w` is a random number of each moth, for its own time.
- `COLOR_0` darkens the deep ones; multiply the picture with it.

Points moved by a shader need their place of the frame before as well, or they smear.
