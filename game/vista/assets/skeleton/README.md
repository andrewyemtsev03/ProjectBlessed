# The plain skeleton

`skeleton.glb`: a bare human skeleton, in metres, Y up, standing on the origin between its feet, looking along **+Z**. Its own left is **+X**. 1.75 m tall when it stands straight (at rest), about 1.7 m in the stoop of its clips.

| Mesh | Triangles | What for |
|---|---|---|
| `skeleton` | 23,487 | near |
| `skeleton_low` | 6,832 | far. Uses the same corners as `skeleton` (only another index list) |
| `skeleton_shade` | 6,832 | shadows. Positions, joints and weights only, corners welded |

Pictures (WebP): colour 2048, normal 2048, and occlusion/roughness/metal in one, 1024. No glow, no metal.

## Bones

`root` (on the ground, never moves in a clip: move the enemy by its own group) > `Hips` >

- `Spine` > `Spine1` > `Spine2` (rib cage) > `Neck` > `Head` (skull) > `Jaw`
- `Spine2` > `LeftShoulder` (collarbone and shoulder blade) > `LeftArm` > `LeftForeArm` > `LeftHand` > `LeftThumb`, `LeftFingers` > `LeftFingerTips`
- `Hips` > `LeftUpLeg` > `LeftLeg` (shin, with the kneecap) > `LeftFoot` > `LeftToeBase`
- the same with `Right`

29 bones and `root`. Four fingers move together. The names are those of the hero, with jaw and fingers added.

## At rest

Arms hang out at an angle (A-pose), legs straight. **Every bone rests without any turn: its axes are those of the model.** So a bone's place at rest is the sum of the translations above it, and the inverse bind matrix is just that place taken away. Turning any bone round +X swings what hangs from it backwards when it hangs down (thigh, arm) and tips what stands on it forwards (spine, neck, head); the jaw opens round +X.

## One bone, one stiff piece

Every corner belongs to exactly one bone, and every piece is closed: the joint ends are there when a bone comes loose. The triangles are sorted by bone, and `geometry`'s mesh carries the ranges in `mesh.userData.parts`: `{ Head: [start, count], ... }`, in indices, for each of the three meshes. So it can be drawn as a skinned mesh, or as 29 stiff pieces, which need no skinning at all and can fly off one by one:

```js
// a stiff piece: geometry in the model's frame, hung on its bone
const piece=new THREE.Mesh(part(mesh.geometry,...mesh.userData.parts.Head),material);
piece.position.copy(headAtRest).negate();   // headAtRest: where the bone is in the model at rest
bones.Head.add(piece);
```

For a crowd, draw each of the 29 pieces once with an instance per skeleton.

## Clips

30 pictures a second, all on the spot. `idle`, `claw` and `flinch` keep both feet nailed to the same two places, and `rise` ends there, so they can follow each other without a slip.

| Clip | Seconds | |
|---|---|---|
| `rise` | 4.37 | Starts wholly under the ground (0.2 m and more below it). Right hand breaks through at 0.2 s, left at 0.5 s; both press down, the back comes up at about 1.2 s, on hands and knees at 1.8 s, upright at 3.4 s, ends in the first picture of `idle`. Needs a puff of snow at the start. May be played up to 1.5 times as fast |
| `idle` | 4.80 | loop, a slow sway, the jaw hangs and stirs |
| `walk` | 1.83 | loop, a limping shamble. **Goes with 0.474 m/s**; scale the clip's speed with the walking speed |
| `claw` | 2.37 | right hand. Wind-up from 0.2 s, held high from 0.55 to 0.9 s, **swipe from 0.95 to 1.3 s, hits at about 1.15 s** in front of the chest at 1.5 m height, about 0.9 m ahead. Starts and ends in `idle` |
| `flinch` | 0.90 | a blow on the breastbone from the front, worst at 0.1 s, starts and ends in `idle` |
| `lying` | still | limp on its back, head towards -Z, hips over the origin |
| `lying_front` | still | limp on its face, head towards +Z |

For a thrown skeleton stop the clip and turn the bones from code. To get up from `lying`, there is no clip: let it sink into the snow and play `rise`.
