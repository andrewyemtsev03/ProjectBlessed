# Project Blessed

Dark fantasy action RPG in the browser (three.js, no build step). Three elements: Bless, Chaos, Fate. Normal health bar. The game is not about candles.

## Owner's taste
- Dark fantasy action RPG. Grim, never cartoony, never stylised-cute, never plastic.
- Sounds are never musical. Rain level in the painted game is right as it is.
- Worlds are crafted by hand, never procedurally generated.

## What exists today (the "painted" game, in `game/`)
A painted isometric town (occult noir, rain, night, lantern light) with 3D characters drawn through the same camera, hero, Bellwraith, Coffin Hound, The Last Door, spells, skill tree on P. It works and stays untouched.

## Current goal: "The Vista" — a full-3D graphics showcase (decided 2026-12-26)
The owner wants to try the game WITHOUT painted environments: everything real-time 3D. The single goal is graphical fidelity. The reaction we are building for: "wow, we can actually make a good-looking game."

- Owner, 2026-12-26: "It doesn't have to look like it looks right now. I want it to be Action RPG Dark Fantasy style but I want it to look so good." So the showcase is NOT bound to the painted game's rain/night/lantern look. Any dark fantasy mood is allowed (ruin, crypt, snow, dusk, rain); the place and mood are being chosen with concept art.
- Small on purpose. One small hand-crafted place, a few metres to a few tens of metres across. No big world, no new gameplay. Every square metre must hold up to a close look.
- The bar is a modern game screenshot, not "good for a browser": physically based materials with real texture detail, convincing light (soft shadows, contact shadows, bounce, volumetric shafts and fog), weather and particles that sit in the light, reflections where surfaces are wet or polished, film-like grading. No flat colours, no visible low-poly silhouettes, no repeating-tile look, no flicker or shimmer.
- It lives in its own folder `game/vista/` with its own page (`game/vista/index.html`), its own libraries and assets. It must not change or depend on files of the painted game; it may read them (for example the hero).
- No build step, no CDN at runtime: everything vendored inside `game/vista/`. Must run from the same static server as the game, in Chrome, at a smooth frame rate on a normal gaming PC, with a lower quality tier that still looks good.
- Assets: hand-made here, or free-to-use (CC0) scanned textures/models/skies such as Poly Haven and ambientCG, with a `game/vista/CREDITS.md` listing every source. Nothing with an unclear licence. Nothing taken from another game.

## Working rules
- Follow CLAUDE.md and AGENTS.md. Do not reformat files. Stay in your own files.
- Prove what you claim with screenshots of the running page, and say honestly what still looks weak.
