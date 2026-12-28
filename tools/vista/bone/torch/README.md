# Giant's Bone torch

Run `node tools/vista/bone/torch/serve.mjs` from the project root. Open the printed local URL in a WebGPU browser. Space pauses or resumes and V swaps between a wider inspection view and the fight camera. The loop shows growth, idle, the right sweep into the slam, another sweep, and a reverse growth over 0.54 s at the eight-second mark.

The server adds `demo.js` to its local response for the WebGPU fight page. The preview uses both arms, longsword and torch from `../wear.js`, plus the swing sequence from `../../hero/movelook.mjs`. All harness changes are local to this page. Append `&old` after the redirect to compare the enlarged gas simulation. Append `&view=near` for the original close framing, which loses the raised head above the top of the screen.

## Hookup for the skill

```js
import {BoneTorch} from './bone-torch.js';

// Once while loading the world and weapon, after the renderer has its common shaders.
const fire = await BoneTorch.make(world, arm.flame);

// Once per frame after posing and before World.before().
const size = worn.steel ?? Math.max(0, Math.min(1, 2 * worn.grow - 1));
const matrix = size > 0 ? arm.mesh.matrixWorld : hero.torchModel.matrixWorld;
fire.step(dt, matrix, size, hero.giant && hero.torchHeld);
```

- Pass the original `flame` node from `assets/relics/bone/torch.glb`. The module copies its local translation, `small`, `radius` and `height`. The matrix belongs to the visible weapon and already includes the hero's scale. Pass unsmoothed weapon size from 0 to 1 and seconds of simulation time. The module applies the same smoothstep as the rig.
- The optional fourth argument defaults to `size > 0`. Keep it true through the arm animation if the weapon is still small. Set it false or call `fire.clear()` on cancellation, unequip or reset. Clearing drops the wake and sparks immediately. Call `fire.dispose()` when unloading to detach both callbacks and free the buffer and volume.
- The caller owns lamp placement and energy. Keep the demo's lamp behavior and omit its gas enlargement. While `fire.active`, suppress the small torch gas and spark draws after `Torch.step` and before the fire simulation. Restore the normal socket and restart the ordinary spark history on return. See the isolated adapter in `demo.js`. The module itself never writes to the ordinary torch, lamps, hero or weapon.
- `world.early` builds a 48³ envelope along the rising path. `world.shine` ray marches it against scene depth and draws up to 144 sparks. The four `gpu/wgsl/bone-*.wgsl` files load through `BoneTorch.make`. No new art or light source is needed.

## Verification

With the existing `tools/vista` dependencies installed, run `node tools/vista/bone/torch/capture.mjs` from the root. The harness uses muted headless Edge and 566 fixed steps at 1/60 s. It checks the anchor against the posed node and torch bed, visibility of both fires, finite data and callback removal. Use `--live` for the preview controls. Use `--view=game`, `--view=near`, `--old`, `--still=path.jpg --at=3.68` or `--film=absolute-path.mp4` for captures. Keep films in Director media.

The 1600 × 900 stills show the fast swing in `giant-torch.jpg` and the idle fight view in `game.jpg`. The silent Director film `giants-bone-torch-comparison.mp4` first pairs two matched inspection views, then replays the new flame full frame. Captured from `crew/tilda-vwy5` at `eadceaaf` with the isolated changes in this copy.
