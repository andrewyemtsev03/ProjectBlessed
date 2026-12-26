# Project Blessed

Dark fantasy action RPG. Three elements: Bless, Chaos, Fate. Normal health bar. The game is not about candles.

## Owner's taste
- Dark fantasy action RPG. Grim, never cartoony, never stylised-cute, never plastic.
- Sounds are never musical. The Bellwraith only ever sounds like a bell and metal. Rain level in the painted game is right as it is.
- Worlds are crafted by hand, never procedurally generated.
- Drama and spectacle win over safe and small: of nine moods the owner picked the frozen mountain shrine, of three layouts the biggest (stair and bridge over a crevasse), of three lightings the darkest (storm night lit by fire).
- The owner judges by playing, not by screenshots: "I can't really tell unless I am actually playing." Every result must be something they can walk around in.
- Lighting matters most to them. Flat, even, directionless light is a failure even if materials are good. After playing both versions (2026-12-27): "UE version has way better lighting and reflections and character... lighting in UE is 100 times better."
- A still scene is a dead scene. They love a strong storm: "in browser we have this very strong storm feeling, those chains move like crazy, and I actually like that." Wind must visibly throw chains, cloth, snow, fog and fire around.
- Sound approved by ear (Odile's storm mix): "sounds good!"

## What exists today (the "painted" game, in `game/`)
A painted isometric town (occult noir, rain, night, lantern light) with 3D characters drawn through the same camera: the hero (red hood and cape, tabard, belt lantern, longsword), Bellwraith, Coffin Hound, The Last Door, spells, skill tree on P. It works and stays untouched. Its fight rules and timings (`game/js/game.js`, `hero.js`, `bell.js`) are the source of truth for combat.

## Current goal: "The Vista" — a full-3D showcase that decides the engine
The owner wants to try the game WITHOUT painted environments: everything real-time 3D, as good-looking as possible. "The goal is to make this small scene look as good as possible." The reaction we are building for: "wow, we can actually make a good-looking game."

- The same scene is built twice, in the browser (`game/vista/`, three.js) and in Unreal Engine 5 (`unreal/Vista/`). The owner will pick ONE engine for the whole game after playing both.
- The test (owner, 2026-12-27): a FIGHT, their own hero against the Bellwraith, on the shrine, in both versions. "That's how I will judge with what we are going. But of course the fight needs to be adjusted visually because it was made for the painted game." Rules and timings stay as in the painted game; every effect is rebuilt for a lit 3D world (the toll as a real shockwave that moves snow, flames and chains; sparks on bronze; no painted strokes or outlines).
- The place (approved): a frozen mountain shrine. Blueprint from the game camera: `design/approved/vista-frozen-shrine-layout.png`. Mood: `design/approved/vista-frozen-shrine-mood.png`. Lighting target: `design/approved/vista-lighting-storm-night.png` (deep night in a snowstorm, lit almost only by fire: brazier, swinging lanterns, candle clusters, and a torch the hero carries; faint cold moon only for depth). Single pieces: `design/approved/vista-props/`.
- Camera (decided): from above, classic action RPG camera, about 50 degrees down, following the hero, in perspective and close enough that materials read.
- Shared measures: metres, Y up in glTF, camera looks toward -Z, screen right is +X, origin at the centre of the bridge deck top. Terrain and props are bare of snow; the renderers add snow, frost, ice and the melted wet ring.
- Shared assets, made once for both: terrain and anchors (`game/vista/assets/shrine/`, full detail in `unreal/Source/shrine/`), props and dressing (`.../shrine/props/`), sound (`game/vista/snd/`, WAV in `unreal/Source/shrine/snd/`), hero (`game/vista/assets/hero/`, `unreal/Source/hero/`), Bellwraith (`game/vista/assets/bell/`, `unreal/Source/bell/`). Full-detail Unreal source models are kept on drive A: and not in git.
- The bar is a modern game, not "good for a browser": physically based materials, dramatic convincing light, weather and particles that sit in the light, reflections where surfaces are wet or icy, film-like grading, motion everywhere. No flat colours, no visible low-poly silhouettes, no repeating-tile look, no flicker or shimmer.
- The browser version: own page, libraries and assets inside `game/vista/`; no build step, no CDN at runtime; it must not change the painted game.
- Assets: hand-made here, CC0 scans (Poly Haven, ambientCG), or generated from approved concept art with Meshy (owner allowed spending credits; the Director announces each batch; 6 credits left). Credits files list every source. Nothing with an unclear licence. Nothing taken from another game.

## Working rules
- The branch/PR rules in AGENTS.md and CLAUDE.md do not apply to studio work (owner, 2026-12-26); finished work goes to main through the Director. Still: stay in your own files, do not reformat files, do not touch the painted game.
- For the Director (owner, 2026-12-27): never leave an agent's reasoning effort on the default. Judge every job and set it on purpose: low for simple mechanical jobs, medium for clear jobs with a finish line, high for jobs judged by eye or feel, extra high for the rare job that decides the outcome.
- The owner asked for the next new agent to be named Dynamo.
- Drive C: is tight, drive A: has room: heavy scratch files, caches and browser profiles go to `A:\ProjectBlessed\tmp\<name>`. The PC has 32 GB of memory and has run out before: load big scenes in pieces.
- Prove what you claim with screenshots and, for anything that moves, film of the running scene, and say honestly what still looks weak.
