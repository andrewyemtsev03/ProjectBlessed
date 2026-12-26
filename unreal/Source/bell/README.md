# The Bellwraith, for Unreal

| File | What |
|---|---|
| `bellwraith.glb` | The character: skinned, 10 clips, separate bell, clapper and mallet. 115,219 triangles, textures inside (body 4096, bell 4096 x 2048, iron 2048) |
| `bell_cracks.png` | The crack mask, on the bell's UVs. Also inside the glb, in the emissive slot of `bellwraith_bronze` with its strength at 0 |
| `bellwraith.json` | Durations, events and sizes as data, the same numbers as below |

Metres, Y up, facing +Z (glTF), pivot between the feet on the ground. 2.945 m tall, capsule radius 0.55 m. The size is baked in: import at scale 1 (Unreal's glTF import turns metres into centimetres).
Made by `tools/vista/bell/` from the painted game's `game/bell/`. The browser uses a lighter file with the same skeleton, clips and parts: `game/vista/assets/bell/bellwraith.glb`.

**Not yet imported into Unreal.** The file passes Khronos' glTF validator without errors or warnings and was checked in three.js only.

## Clips

| Clip | Seconds | Loops | Events (seconds into the clip) |
|---|---|---|---|
| `idle` | 1.833 | yes | |
| `sleep` | 3.333 | yes | |
| `walk` | 2.004 | yes | `foot_down` left 0.434, right 0.935, left 1.436, right 1.921 |
| `wake` | 0.950 | no | |
| `toll` | 2.700 | no | `mallet_hits_bell` 0.950; `foot_down` right 1.317 |
| `triple_toll` | 4.600 | no | `mallet_hits_bell` 0.800, 1.360, 2.100; `foot_down` right 2.460 |
| `reel` | 1.750 | no | `foot_down` right 0.367 |
| `stagger` | 0.720 | no | |
| `hit` | 0.550 | no | |
| `die` | 3.450 | no | `bell_breaks_loose` 1.320; `falls` 2.567 |

- glTF cannot carry events. Add them as notifies at these times.
- `walk` stays in place. The feet hold the ground at **1.95 m/s**; scale the play rate with the speed.
- In the painted game the blows reach 4.1 m (`toll`) and 3.2 / 4.3 / 5.6 m (`triple_toll`). He is open to blows from 0.95 to 2.70 in `toll` and from 2.10 to 4.60 in `triple_toll`.
- `triple_toll` has 50 keys a second, the other clips 60, so that every blow lies exactly on a key. **Import at the source rate. At 30 a second the mallet can miss the bell by centimetres.**
- `reel` and `triple_toll` turn him round on the spot (up to half a turn). Blend back to `idle` over about 0.4 s.
- The swing of bell and clapper and the arm's reach for the bronze are baked into the clips. For a live swing in Unreal, drive the bones `Bell` and `Clapper` yourself (below) and keep the arm from the clip.

## Skeleton and sockets

`root` > `Hips` > ... the painted game's 28 bones, and three more:

| Bone | Parent | Turns about |
|---|---|---|
| `Bell` | `Spine2` | its local X, on the axle through the yoke |
| `Clapper` | `Bell` | its local X; it touches the inside of the bell at 0.492 rad |
| `Mallet` | `RightHand` | stays in the hand |

Sockets are bones with nothing bound to them:

| Socket | Rides on | Where |
|---|---|---|
| `mallet_head` | `Mallet` | middle of the striking face |
| `bell_strike` | `Bell` | the scar on the bell that the face meets |
| `bell_rim` | `Bell` | the front of the rim |
| `bell_center` | `Bell` | middle of the bell |
| `chest` | `Spine2` | the breast |

## Materials

`bellwraith_body` (two-sided), `bellwraith_bronze`, `bellwraith_iron`. ORM is packed the glTF way: R occlusion, G roughness, B metal.
Meshes: `bellwraith_body`, `bellwraith_bell`, `bellwraith_clapper`, `bellwraith_mallet`.
Second UV set of the body, for wind in a vertex shader: U is how loose the rag is (0 firm, 1 free), V a phase, so the rags do not move together.

### The cracks

Import `bell_cracks.png` as a mask: **sRGB off, no colour compression that mixes channels** (BC7 or Masks). One number `Crack` from 0 (whole) to 1 (about to break), one `Glow` from 0 to 1.

| Channel | Meaning |
|---|---|
| R | how early the spot opens: it is open once `Crack > 1 - R` |
| G | 1 along the middle of a crack, 0 beside it |
| B | the soft light round a crack |

What the browser does, to be copied into the material:

```
open  = Crack * 1.02 - (1 - R)
on    = smoothstep(0, 0.035, open)
width = lerp(0.80, 0.16, smoothstep(0, 0.45, open))         // a crack widens with age
gap   = on * smoothstep(width, min(1, width + 0.22), G)
heart = on * smoothstep(width + 0.12, 1, G)

BaseColor = lerp(BaseColor, (0.006, 0.004, 0.003), gap)
Metallic  = Metallic * (1 - gap)
Roughness = lerp(Roughness, 0.95, gap)
Emissive  = (1, 0.33, 0.05) * heart * (0.16 * Crack + 2.6 * Glow * Glow)
          + (1, 0.26, 0.03) * on * B * (1 - gap) * 0.30 * Glow * Glow
```

The emissive numbers suit the browser's exposure; scale them to yours. `Glow` peaks at a toll and rests near 0.14.
