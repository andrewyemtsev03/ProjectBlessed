# The Giant's Bone: the arms and the grown weapons

**State (2026-12-29).** `longsword.glb` is approved and unchanged. Both arms are made anew: separate bellies, black gaps, bare elbow, tendons as cords of their own. The torch, the dagger and the Thorn-iron blade are finished and looked at in the giant's fists. Names, frames, joints and nodes are fixed.
Metres, no light in them, no glow. **In the game: `game/vista/gpu/bone-wear.js`, which does all of this on the graphics card; how it is called stands at its top.** How it is worn: `tools/vista/bone/wear.js` (a working pattern of everything below, no rules and no effects in it). Pictures: `tools/vista/bone/shots/`.

| File | Size | Triangles | Pictures |
|---|---|---|---|
| `arm-r.glb`, `arm-l.glb` | shoulder to elbow .640, elbow to wrist .660, shoulder to knuckles 1.73 | 22,917 and 22,814 | 2048: colour (alpha = order of growing), normal, ORM |
| `longsword.glb` | 6.5: pommel -.67, grip -.30 to .27, guard 1.54 across, striking part of the blade 1.15 to 5.87 | 24,827 | the same |
| `torch.glb` | about 4: burning end at 3.52; node `flame` | 23,633 | the same |
| `dagger.glb` | about 3: point at 2.67 | 14,580 | the same |
| `thornblade.glb` | about 6.9: point at 6.00; node `left` for the second fist | 39,489 | the same |

On screen together: both arms, longsword and torch 94,191 triangles; both arms and the Thorn-iron blade 85,220 (limit 120,000).

## The weapon
Frame like his own weapons in `../../weapons/`: the middle of the grip at the origin, blade along +Y, its flat to +Z. The node's `extras`: `base`, `tip` (where the blade strikes, grown), `was` (the same two on his own sword), `grip` (half the thickness of the grip, made for the giant's fist). It hangs at 0,0,0 without a turn on the node `grip` of the arm.
- `torch.glb`: the node `flame` is the middle of the burning coal (`extras`: `small` = its place at size 0, `radius`, `height`). His `H.torch` belongs .21 above it; `wear.js` also makes the fire itself 3.6 times as large and the torch's lamp 3 times as strong (range x 1.7): the flame is four metres from the arms, with his small torch's light they stand in the dark. His small torch's fire is only stretched there: its box is too small for a flame that flies four metres from his hand, and in fast swings the flame is cut off straight. The skill needs a fire of its own.
- `thornblade.glb`: `extras.two`; the right fist at the origin, the left one at the node `left`, .44 below it. The left fist may turn freely about the grip: `wear.js` (`ease()`) turns it until the wrist is straight, or it folds over like a hook.

## The arm
Drawn in the frame of his bone `RightArm` (`LeftArm`; the left arm is the mirror image of this frame, +X stays the back of the hand turned over: see the node `grip`, which already lies right): the shoulder joint at the origin, +Y down the arm, +X the back of the hand, +Z the side of the thumb. No joint has a turn of its own at rest, so the frames of all of them are the same. **It rests in a closed fist** round a grip of .074 (the fingers were closed joint by joint until they touched): for holding, no finger needs to be moved.

How each bone follows his (all turns in the world, `qX` = the turn of his bone X):

| Bone | Its place | Its turn |
|---|---|---|
| `cap` (what lies over the shoulder) | his `RightArm` | 60 % of the way from `q(RightShoulder)` x rest turn of `RightArm` (`HOME` in `wear.js`, for both sides) to `q(RightArm)` |
| `upper` | his `RightArm` | `q(RightArm)` |
| `fore1`, `fore2`, `fore3` | end of the bone before it (own lengths, not his) | `q(RightForeArm)` and then .17, .50, .83 of the turn of his hand about the length of the forearm (the twist part of `q(RightForeArm)^-1 q(RightHand)` about Y). That is what keeps it from wringing |
| `wrist` | end of `fore3`, along `q(RightForeArm)` | `q(RightHand)` |
| `thumb1-3`, `index1-3`, `middle1-3`, `ring1-3`, `pinky1-3` | rigid with `wrist` | rigid with `wrist` (rest = the fist) |
| `grip` (a node, no bone) | in the fist, child of `wrist` | lies as his `hand_r` lies in `RightHand` |

Skin the arm with **dual quaternions** (`wear.js`: `skin()`), not with blended matrices: his elbow bends past a right angle, and matrices would pinch the giant's to a thread there. The arms are two meshes of about 20,000 corners, bent once a picture: 2 ms of the processor for both in `wear.js` (measured on a busy computer). In the skill that belongs on the graphics card: 21 joints an arm, two vec4 each.

Four things whoever builds the skill has to do on the hero (`wear.js` does them for the pictures, without touching his files):
1. **His own forearm, hand and sword must not be drawn** while the arm is grown: his elbow is only a third of the way down the giant's upper arm. `wear.js` draws everything from `RightForeArm` down in to the elbow (scale to .03 there, in the matrices of the skin only) and hides `swordMesh`.
2. **The fist would go through the ground** when his hand hangs: the arm is 1.7 long and he is 1.9 tall. `wear.js` lifts the whole arm outward until the fist is .36 above the ground, and turns the wrist until the point of the blade lies on the ground.
3. **In the fight he is drawn a tenth larger than his bones are** (`hero.js`: `modelScale`), about the ground under his feet, and what he holds with him. Draw the arms and the grown weapons through the same dilation (`wear.js`: `larger()`), or his shoulders stand out of them.
4. Reach: measure hits with `base`/`tip` of the grown sword on `grip`, not with his `sword_tip`.

## Growing: `grow` from 0 to 1, and back
Two things, both in the file:
- **Shape.** Attribute `_SMALL` (`_small` in three.js) is the place of every corner at size 0: the arm drawn in to his own arm (just thick enough to cover it), the sword as big as his own. `POSITION` is grown. Mix the length (y) with `smoothstep(size)`, the thickness (x, z) with `smoothstep(1.7 size - .7 a)`, `a` = how far along it is (0 near, 1 far): so it swells outward from the shoulder. The bones: `extras.small` is a joint's place at size 0, its `translation` the grown one; mix them with `smoothstep(size)`.
- **What is there yet.** The alpha of the colour picture is the order in which the surface comes: 1 first, 0 last, in ragged lumps. Draw where alpha >= 1 - .985 cover (in the renderer: `cut` in the material, `uniforms.uAlpha`; -1 when it is all there). On the sword the steel has 1, it is there from the first moment and only stretches; bone and sinew creep over it.

One `grow` drives it, as in `wear.js` (half a second for all of it):

| grow | |
|---|---|
| 0 to .5 | the arm's `cover` 0 to 1: bone creeps over his arm, shoulder to knuckles, still as thin as it |
| .35 to 1 | the arm's `size` 0 to 1: it swells and grows long |
| .44 to .54 | his own forearm and hand are drawn in to the elbow |
| .5 (`bone-wear.js`: .35, so that it moves with the swelling fist; its grip is there at once) | his own sword goes, the grown one takes its place at the same size |
| .5 to 1 | the sword's `size` and `cover` 0 to 1 |

Backwards it crumbles: bone off the blade, sword and arm shrink, the bone falls off his arm from the hand up. Crumbs and dust are the skill's work, there are none in these files. Pictures: `tools/vista/bone/shots/growing.jpg`.

## Rebuilding
`tools/vista/bone/README.md`.
