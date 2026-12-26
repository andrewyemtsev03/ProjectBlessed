# Project Blessed

Dark fantasy action RPG in the browser (three.js, no build step). Three elements: Bless, Chaos, Fate. Normal health bar. The game is not about candles.

## Owner's taste
- Dark fantasy action RPG. Grim, never cartoony, never stylised-cute, never plastic.
- Sounds are never musical. Rain level in the painted game is right as it is.
- Worlds are crafted by hand, never procedurally generated.
- Given a choice of nine moods, the owner picked the frozen mountain shrine over the rainy town looks; given three layouts, picked the biggest and most dramatic one (stair and bridge over a crevasse) over the compact ones. Drama and spectacle win over safe and small.
- The owner judges by playing, not by screenshots: "I can't really tell unless I am actually playing." Every result must be something they can walk around in.
- After playing the first browser build (2026-12-26): "doesn't look impressive tbh. I think the lighting is the weakest part, and the whole scene doesn't feel alive, it doesn't have motion. For example those chains don't move." So: (1) flat, even, directionless light is a failure even if materials are good; lighting must be dramatic in every frame, with a strong key light, long shadows, contrast and several light sources. (2) A still scene is a dead scene: wind must visibly move chains, cloth, snow, fog, fire, and there should be small living details.

## What exists today (the "painted" game, in `game/`)
A painted isometric town (occult noir, rain, night, lantern light) with 3D characters drawn through the same camera, hero, Bellwraith, Coffin Hound, The Last Door, spells, skill tree on P. It works and stays untouched.

## Current goal: "The Vista" — a full-3D graphics showcase (decided 2026-12-26)
The owner wants to try the game WITHOUT painted environments: everything real-time 3D. The single goal is graphical fidelity. The reaction we are building for: "wow, we can actually make a good-looking game." Owner: "the goal is to make this small scene look as good as possible."

- Owner: "It doesn't have to look like it looks right now. I want it to be Action RPG Dark Fantasy style but I want it to look so good."
- The place (approved): a frozen mountain shrine. Blueprint from the game camera: `design/approved/vista-frozen-shrine-layout.png`. Mood and materials at eye level: `design/approved/vista-frozen-shrine-mood.png`. Single pieces: `design/approved/vista-props/`. A worn stair path climbs from the bottom right, crosses a short ancient stone bridge with icicles over a deep fog-filled crevasse, and reaches a small landing at the top left where a shrine alcove cut into the cliff holds a stone statue of a kneeling knight; an iron brazier with cross-shaped cut-outs burns there and has melted the snow into wet reflective stone. Stone posts with frozen chains and stiff red prayer ribbons, carved waymarker stones, a second brazier gone cold, snow blowing sideways, warm fire against cold blue.
- Camera (decided): from above, like the game now. Classic action RPG camera, high and angled (about 50 degrees down), following the hero, in perspective and close enough that materials read. A free inspect camera exists only as an extra.
- Two versions are being built to compare: Unreal Engine 5 in `unreal/Vista/` (the owner let the Director choose; Unreal has the higher ceiling) and the browser in `game/vista/`.
- Shared measures: metres, Y up in glTF, camera looks toward -Z, screen right is +X, origin at the centre of the bridge deck top. Terrain and props are bare of snow; the renderer adds snow, frost, ice and the melted wet ring.
- Small on purpose. No big world, no new gameplay. Every square metre must hold up to a close look.
- The bar is a modern game screenshot, not "good for a browser": physically based materials with real texture detail, dramatic convincing light, weather and particles that sit in the light, reflections where surfaces are wet or icy, film-like grading, and motion everywhere. No flat colours, no visible low-poly silhouettes, no repeating-tile look, no flicker or shimmer.
- The browser version lives in `game/vista/` with its own page, libraries and assets; no build step, no CDN at runtime; it must not change the painted game.
- Assets: hand-made here, free-to-use (CC0) scanned textures/models/skies such as Poly Haven and ambientCG, or generated from approved concept art with Meshy (owner allowed spending credits; the Director announces each batch; 6 credits left as of 2026-12-26). Credits files list every source. Nothing with an unclear licence. Nothing taken from another game.

## Working rules
- Owner, 2026-12-26: the branch/PR rules in AGENTS.md and CLAUDE.md do not apply to studio work; finished work goes to main through the Director. Still: stay in your own files, do not reformat files, do not touch the painted game.
- Prove what you claim with screenshots and, for anything that moves, video of the running scene, and say honestly what still looks weak.
