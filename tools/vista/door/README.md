# The Last Door, in full 3D

The painted game's enemy (`feature/enemies-polish`, `game/js/door.js`) as a finished character for the browser version. His design, moves and timings are the owner's; the model, the surfaces, the light and the way weight carries through him are new.

- `game/vista/js/lastdoor.js`: him. How to use him, every state, every number and every event stand at the top of the file.
- `game/vista/js/lastdoor-light.js`: what his light does in the air, drawn for the WebGL Vista from his plain data alone: the beam, the scar it leaves, the burning seam and the blade of light it lays on the ground while he is shut (`d.spill`), sparks, dust, the ring of a stamp. Another renderer draws its own from the same data.
- `game/vista/lastdoor.html`: look at him in the shrine. Keys and buttons play every state, "hunt me" lets him loose. `js/lastdoor-stage.js` is only for this page.
- `game/vista/assets/door/`: the model and its credits.

| Command (after `npm install` in `tools/vista`, and `npm install --no-save gltf-validator`) | Does |
|---|---|
| the six steps in `rebuild/` (see `rebuild/NOTES.md`) | make `door.glb` as it is now, 1.6 times as big as the first |
| `node tools/vista/door/check.mjs --from A:/ProjectBlessed/tmp/door-body` | without a browser: glTF validator, every state and its times, where blows land, hands on their rings, feet that do not slide, a step in every move, crushing leaves shut at the blow, hips that stay in the gate, a death out of his fall, shadows that move with him, nothing in the ground |
| `node tools/vista/door/anim.mjs --out dir [--body other/lastdoor.js] walkup beam ...` | films his clips from the game's camera, the same to the frame every time, so two versions of `lastdoor.js` can be laid side by side. Eight scenes a run at most. `sweeps breaks beats hangs face` are moves cut short by the next one, as the fight does it; `--near -.2` puts the hero closer, so the whole Door is in the picture |
| `node tools/vista/door/fight.mjs --out dir name="js" ...` | pictures and films of him in the glassworks, out of sight. Its first lines say how |
| `node tools/vista/door/vista.mjs name:js ...` | pictures of the real page, out of sight. Its first lines say how |
| `node tools/vista/wheel/movie.mjs out.webm 30 folder prefix` | makes a film of such pictures |

`build.mjs`, `source.mjs`, `mesh.mjs`, `parts.mjs`, `body.mjs` and `paint.mjs` made the FIRST, small body. Do not run `build.mjs`: it would write that one over the new `door.glb`.

Things to know:

- **His light is a lamp, not a trick.** Put `...d.lamps` into `place.lights` before the World is made and call `d.enter(world)` once. The lamp hangs behind the leaves and throws shadows, so the thin blades of light from the seam and the flood when he opens come by themselves. Without a World pass `light: true` for a three.js light in the same place.
- **Ash and glow need no shader.** The alpha of every base colour picture says when that spot turns to ash: raise the alpha cutoff from 0 to 1 and he is gone. It is not foliage. Glow is the emissive picture times the emissive colour, set every frame.
- **He weighs something.** `MOVE` says where the gate should be; `MASS` lets it get there late, too far, and back. `LEAD` reads the keys a little early so that blows still land on their frame. The fight moves him at once at full speed; `follow()` lets the gate you see lag and overshoot by up to .62 m and .42 rad, but not around a blow. `STEP` says which foot is set down where in each move. Each `footstep` event carries a `strength` from 0 to 1.
- **His legs hold him.** A leg reaches 1.7 m, no further. `tug()` lets the whole gate give way, turn and sink until both hips are in it; a move that wants to go further than his feet needs a step in `STEP`, or it is cut short.
- **His shadow is three pieces**, the gate and each leaf, each in a holder with `userData.shadowRoot` in the middle of it. Without that `gpu/shadows.js` takes him for one stiff box that never leans nor opens, and drops what lies more than two metres from its origin.
- **Phases 2 and 3 show while he stands**: he sinks to his west side, where the hinge burst, stoops and fetches his breath (`worn`).
- **From the game's camera** a deep bow hides his front, and small movements do not show at all. Keep him upright until just after his leaves meet. Judge a clip with `anim.mjs`, not from the side.
- **One move runs into the next.** Leaves, torn leaf, hands and feet start a clip from where the last one left them and go over within about half a second; nothing may begin from its own first pose. `knock` with `beats` runs in real seconds, because the fist has to land on the beats that hurt. `flinch` is as heavy as the weapon (`fight-door.js`, the longsword is 1). Whether he is still fought exactly as before: `old-foes/same.mjs save|check --who door`.
- **Some meshes stand in no scene** of the file: the coarse bodies for shadows. `lastdoor.js` fetches them by name.
- Arms and legs are bent on the processor, because the Vista needs to know where every point was a frame ago. On the WebGPU renderer the card does it (`gpu/bend.js`).
- He falls backward when he dies and needs about 6.5 m of free ground behind him. `play('die', {back: false})` lets him fall on his face; the ground presses his leaves shut. Killed while he falls or lies there, he dies on his face whatever `back` says: `d.prone` is then 1 (he lay) or 2 (he was in the air). `idle` or `walk` while he lies makes him get up first.

## His fight

His rules are `game/vista/js/door-rules.js`: three phases (tears a hinge at .66, burns at .33), nine moves, every number and every shape on the floor. What is drawn, what hurts and what the tests ask are the same shapes. `js/fight-door.js` brings them into the fight, `gpu/foes/door-fx.js` with `gpu/wgsl/door-*.wgsl` is what oak, brick, glass and fire do, `js/door-sound.js` what is heard. He never heals while the hero lives.

| Command | Does |
|---|---|
| `node tools/vista/door/test.mjs rules` | without a browser, 3 s: every warning, whether a roll saves, phases, leash, no healing |
| `node tools/vista/door/test.mjs players` | without a browser, 50 s: a hundred fights each of a fair newcomer and a careful player, with where they lose |
| `FIGHT_PAGE=gpu-fight.html node tools/vista/fight/test.mjs door-win door-hits door-body door-rules door-hero` | the same in the real game (`ingame.mjs`). `DOOR_MOVES=kick,reap` for some moves only |
| `node tools/vista/door/play.mjs --out DIR --only clap,fall` | pictures of a move from the game's camera. `--pics`, `--cam x,y,z,tx,ty,tz,fov` |
| `node tools/vista/fight/marks.mjs --out DIR --what door` | THRESHOLD, the same to the picture every time: warning, blow, fire. `--phase 2`, `--film 200`, `--was COMMIT` for how it looked then, `--replay 25` writes down what the rules did, to compare two versions |
| `node tools/vista/door/warns.mjs --out DIR` | every warning on the floor, the same to the picture each time: 0.15 s in, halfway, before and after the blow. `--only`, `--tier`, `--film N`; `--fair 1` measures how much of the rule's edge shows and whether anything lies outside it; `--cost 1` what it costs the card; `OVERLAY=<old files>` for before |
| `node tools/vista/door/bricks.mjs` | writes `assets/door/bricks.bin`, where each brick of the floor lies. Again whenever `assets/glassworks/floor.glb` changes, or the warnings break bricks that are not there |
| `node tools/vista/door/sounds.mjs --only clap` | what is played at which moment, against the rules' clock |
| `node tools/vista/door/once.mjs [names]` | in the real demo, with the real keys: every weapon, special and relic burst hurts him once a blow, with one hit sound |
| `FIGHT_PAGE=gpu-fight.html node tools/vista/fight/film.mjs door-fight` (or `door-fight-close`) | the films. The hero there cannot die and strikes harder than in the game |

`moves.mjs` is the list of moves that pictures and sounds share. `DOOR_BODY=<another copy of the project>` (or `--body`) takes his body from there. His sounds are made by `../sound/door/`.
