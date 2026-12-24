# Grave Snail

Run `python -m http.server 8123` from the repository root and open [the preview](http://localhost:8123/tools/grave-snail/) in a WebGL 2 browser. Drag to orbit, scroll to zoom, press Space to pause and scrub the timeline to inspect a pose.

## Review the motion

- **Crawl** starts automatically. Select **Foot** and reduce playback to 0.5× to follow the wave from tail to head. Switch to **Scene** to see the crypt pitch and settle over the moving foot.
- **Little Funeral** raises the fallen Seamstress at 3.20 seconds. Strike the door with F or the button during the violet interval from 1.60 to 3.20 seconds. The door should slam shut and the body should stay down.
- **Stone Retreat** seals the crypt and withdraws the feelers. Strike the tail from 0.58 to 1.93 seconds to reopen the crypt. Both counters create a 1.30-second opening.

## Asset handoff

[Grave-Snail.glb](../../game/grave-snail/Grave-Snail.glb) contains five in-place clips, 34 joints and 12 morph targets. Preserve the position and normal targets when importing. At normal speed, move the actor along local +Z at 0.26 metres per second for the six-second crawl loop. The preview scrolls the paving to keep the actor in frame.

[Combat timings](../../game/grave-snail/Grave-Snail-Combat.json) use seconds from clip start. The interruption windows include the start and exclude the end. Reaction clips include the lead-in. On a strike, blend into the appropriate reaction at its `reactionStart` time.

The viewer reuses the game's Three.js module and the Last Door GLTFLoader. Rain, slime, lighting, the fallen Seamstress and her echo are preview effects. Enemy spawning, player hit detection and revival rules still need gameplay integration.

The model follows the [Grave Snail painting](concept.png) from The Funeral Procession. The owner approved pushing the revised crawl with stronger travelling ripples and delayed movement of the crypt.
