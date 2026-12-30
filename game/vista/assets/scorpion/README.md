# The Sting-Tailed Beast

`scorpion.glb`: metres, Y up, on the ground, looking along **+Z**, its left is **+X**. 7 m from nose to rump, 8.2 m with the tail, 5.1 m high, 2.2 m wide; the sting is 1.9 m long. The origin is under the middle of the whole length. 15.2 MB.

| Mesh | Triangles | |
|---|---|---|
| `scorpion` | 110,830 | near, 84,328 corners |
| `scorpion_low` | 30,000 | far, on the same corners: only another index list |
| `scorpion_shade` | 13,970 | positions, joints and weights only |

WebP: colour 4096, normal 4096, occlusion/roughness/metal 2048. No glow, no metal.

## In the game

This renderer does not bend a plain SkinnedMesh. `body.js` does what it wants:

```js
import {loadBeast} from './assets/scorpion/body.js';
const b=await loadBeast({assets});            // b.root, b.bones.Jaw ..., b.points.sting ..., b.mesh
world.join(b); world.own?.known?.(b.root);    // the second gives him the bounced light of the place: without it everything above 2.3 m is black in shade
b.bones.Jaw.rotation.x=.5; b.step();          // every picture, after the joints are turned; b.step(true) after a jump
```

If he joins after the start: `await VISTA.g.ready()` before the first picture. Far mesh: `b.mesh.geometry.setIndex(b.mesh.userData.simple.index)`; his shadow uses it already.

Points: `nose mouth throat sting sting_root chest pawL pawR hindL hindR`.

## Bones (58 and `root`)

`root` > `Hips` >
- `Spine` > `Spine1` > `Spine2` > `Neck` > `Neck1` > `Neck2` > `Head` > `Jaw` > `Tongue` > `Tongue1`; `LeftEar`, `RightEar` on `Head`; `Breath` on `Spine2` (scale it: the flanks swell)
- `Spine2` > `LeftShoulder` > `LeftArm` > `LeftForeArm` > `LeftHand` > `LeftFinger1`..`4` (one per clawed toe), and `Right`
- `LeftUpLeg` > `LeftLeg` > `LeftFoot` (hock down) > `LeftToeBase` > `LeftToe1`..`4`, and `Right`
- `Tail1` .. `Tail10` > `Sting` > `StingTip`: one for each ring of the tail

No bone is turned at rest. +X: what points forward dips, what hangs down swings back, the jaw opens.

**It can** open the jaw about 35°, move head and neck freely, crouch, reach and lift a paw, spread and curl single toes, swing the tail to the side and uncurl it, strike with the sting.

**It cannot**: move lips, eyelids or brow (no bones); bend a tail ring in the middle, only at the grooves; curl every tail ring by 13° or more at once, or the tail goes through the back; keep the full bulk of a shoulder or thigh at extreme angles (plain linear blending, no muscle shapes); slide its spines over each other. No inverse kinematics and **no clips**: it stands. Feet have to be planted by whoever animates it.
