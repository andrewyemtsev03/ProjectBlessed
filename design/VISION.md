# Project Blessed

Dark fantasy action RPG in the browser (three.js, no build step). Three elements: Bless, Chaos, Fate. Normal health bar. The game is not about candles.

## Look and feel (owner's taste)
- Grim painted occult noir: rain, night, warm lantern light against cold blue-black. Never cartoony, never stylised-cute, never plastic.
- Sounds are never musical. Rain level is right as it is.
- Worlds are crafted by hand, never procedurally generated.

## What exists today (the "painted" game, in `game/`)
A painted isometric town with 3D characters drawn through the same camera, hero, Bellwraith, Coffin Hound, The Last Door, spells, skill tree on P. It works and stays untouched.

## Current goal: "The Vista" — a full-3D graphics showcase (decided 2026-12-26)
The owner wants to try the game WITHOUT painted environments: everything real-time 3D. The single goal is graphical fidelity. The reaction we are building for: "wow, we can actually make a good-looking game."

- Small on purpose. One small hand-crafted place, a few metres to a few tens of metres across. No big world, no new gameplay. Every square metre must hold up to a close look.
- The bar is a modern game screenshot, not "good for a browser": physically based materials with real texture detail, wet surfaces that reflect lanterns, soft shadows, contact shadows/ambient occlusion, volumetric light in rain and fog, rain that hits the ground, film-like grading. No flat colours, no visible low-poly silhouettes, no repeating-tile look, no flicker or shimmer.
- Same mood as the painted game: rain, night, warm lantern light, grim occult noir.
- It lives in its own folder `game/vista/` with its own page (`game/vista/index.html`), its own libraries and assets. It must not change or depend on files of the painted game; it may read them (for example the hero).
- No build step, no CDN at runtime: everything vendored inside `game/vista/`. Must run from the same static server as the game, in Chrome, at a smooth frame rate on a normal gaming PC, with a lower quality tier that still looks good.
- Assets: hand-made here, or free-to-use (CC0) scanned textures/models/skies such as Poly Haven and ambientCG, with a `game/vista/CREDITS.md` listing every source. Nothing with an unclear licence. Nothing taken from another game.

## Working rules
- Follow CLAUDE.md and AGENTS.md. Do not reformat files. Stay in your own files.
- Prove what you claim with screenshots of the running page, and say honestly what still looks weak.
