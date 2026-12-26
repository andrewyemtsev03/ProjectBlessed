# Project Blessed

Dark fantasy action RPG in the browser (three.js, no build step). Three elements: Bless, Chaos, Fate. Normal health bar. The game is not about candles.

## Owner's taste
- Dark fantasy action RPG. Grim, never cartoony, never stylised-cute, never plastic.
- Sounds are never musical. Rain level in the painted game is right as it is.
- Worlds are crafted by hand, never procedurally generated.
- Given a choice of nine moods, the owner picked the frozen mountain shrine over the rainy town looks; given three layouts, picked the biggest and most dramatic one (stair and bridge over a crevasse) over the compact ones. Drama and spectacle win over safe and small.

## What exists today (the "painted" game, in `game/`)
A painted isometric town (occult noir, rain, night, lantern light) with 3D characters drawn through the same camera, hero, Bellwraith, Coffin Hound, The Last Door, spells, skill tree on P. It works and stays untouched.

## Current goal: "The Vista" — a full-3D graphics showcase (decided 2026-12-26)
The owner wants to try the game WITHOUT painted environments: everything real-time 3D. The single goal is graphical fidelity. The reaction we are building for: "wow, we can actually make a good-looking game."

- Owner: "It doesn't have to look like it looks right now. I want it to be Action RPG Dark Fantasy style but I want it to look so good."
- The place (approved): a frozen mountain shrine at blue hour. Blueprint from the game camera: `design/approved/vista-frozen-shrine-layout.png`. Mood and materials at eye level: `design/approved/vista-frozen-shrine-mood.png`. A worn stair path climbs from the bottom right, crosses a short ancient stone bridge with icicles over a deep fog-filled crevasse, and reaches a small landing at the top left where a shrine alcove cut into the cliff holds a stone statue of a kneeling knight; an iron brazier with cross-shaped cut-outs burns there and has melted the snow into wet reflective stone. Stone posts with frozen chains and stiff red prayer ribbons, carved waymarker stones, a second brazier gone cold, snow blowing sideways, warm fire against cold blue.
- Camera (decided): from above, like the game now. Classic action RPG camera, high and angled (about 50 degrees down), following the hero, in perspective and close enough that materials read. A free inspect camera exists only as an extra.
- Shared measures: metres, Y up, camera looks toward -Z, screen right is +X, origin at the centre of the bridge deck top. Terrain and props are bare of snow; the renderer adds snow, frost, ice and the melted wet ring.
- Small on purpose. No big world, no new gameplay. Every square metre must hold up to a close look.
- The bar is a modern game screenshot, not "good for a browser": physically based materials with real texture detail, convincing light (soft shadows, contact shadows, bounce, volumetric fog), weather and particles that sit in the light, reflections where surfaces are wet or icy, film-like grading. No flat colours, no visible low-poly silhouettes, no repeating-tile look, no flicker or shimmer.
- It lives in its own folder `game/vista/` with its own page (`game/vista/index.html`), its own libraries and assets. It must not change or depend on files of the painted game; it may read them (for example the hero).
- No build step, no CDN at runtime: everything vendored inside `game/vista/`. Must run from the same static server as the game, in Chrome, at a smooth frame rate on a normal gaming PC, with a lower quality tier that still looks good.
- Assets: hand-made here, free-to-use (CC0) scanned textures/models/skies such as Poly Haven and ambientCG, or generated from approved concept art with Meshy (owner allowed spending credits; the Director announces each batch). Credits files list every source. Nothing with an unclear licence. Nothing taken from another game.

## Working rules
- Owner, 2026-12-26: the branch/PR rules in AGENTS.md and CLAUDE.md do not apply to studio work; finished work goes to main through the Director. Still: stay in your own files, do not reformat files, do not touch the painted game.
- Prove what you claim with screenshots of the running page, and say honestly what still looks weak.
