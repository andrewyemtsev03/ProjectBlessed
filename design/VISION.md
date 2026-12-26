# Project Blessed

Dark fantasy action RPG. Three elements: Bless, Chaos, Fate. Normal health bar. The game is not about candles.

## Owner's taste
- Dark fantasy action RPG. Grim, never cartoony, never stylised-cute, never plastic.
- Sounds are never musical. The Bellwraith only ever sounds like a bell and metal. Rain level in the painted game is right as it is.
- Worlds are crafted by hand, never procedurally generated.
- Drama and spectacle win over safe and small: of nine moods the owner picked the frozen mountain shrine, of three layouts the biggest (stair and bridge over a crevasse), of three lightings the darkest (storm night lit by fire).
- The owner judges by playing, not by screenshots: "I can't really tell unless I am actually playing." Every result must be something they can walk around in.
- Lighting matters most to them. Flat, even, directionless light is a failure even if materials are good.
- A still scene is a dead scene. They love a strong storm: "those chains move like crazy, and I actually like that." Wind must visibly throw chains, cloth, snow, fog and fire around.
- Sound approved by ear (Odile's storm mix): "sounds good!"
- The hero's combat moves and controls are the owner's own and stay exactly as in the painted game. Only his walk/run was disliked and is being replaced. The torch and the storm-blown coat are liked additions.
- Speed of development matters: Unreal felt "10 times slower" to them.

## DECIDED (owner, 2026-12-27): the game is built in the BROWSER, in full 3D
After playing both versions and the fight: "the browser option looks and fight is amazing... I am 100% certain that we are going with browser now." Unreal work has stopped; `unreal/` stays in the project as reference only (its shots in `unreal/Shots/` remain the lighting target to beat). Nobody works in Unreal any more.

Open question being answered now: move the browser renderer from three.js WebGL (current, `game/vista/js/`) to three.js WebGPU + TSL. Dynamo is building the same shrine on WebGPU next to the old one (`game/vista/gpu.html`, `game/vista/gpu/`) for a side-by-side comparison. Until the owner decides, the WebGL version stays the playable one and is not broken; new rendering effects should be written so they are easy to port, and gameplay code must stay independent of the renderer.

## What exists today
- The painted game in `game/`: a painted isometric town with 3D characters (hero, Bellwraith, Coffin Hound, The Last Door, spells, skill tree on P). It works and stays untouched. Its fight rules and timings (`game/js/game.js`, `hero.js`, `bell.js`) are the source of truth for combat.
- The Vista in `game/vista/` (three.js r188 vendored, no build step, no CDN at runtime): the frozen mountain shrine in a storm night, the owner's hero with storm cloth, the Bellwraith, and a playable fight (`fight.html`). This is the seed of the real game.

## The look
- The place (approved): a frozen mountain shrine. Blueprint from the game camera: `design/approved/vista-frozen-shrine-layout.png`. Mood: `design/approved/vista-frozen-shrine-mood.png`. Lighting target: `design/approved/vista-lighting-storm-night.png` (deep night in a snowstorm, lit almost only by fire: brazier, swinging lanterns, candle clusters, and a torch the hero carries; faint cold moon only for depth). Single pieces: `design/approved/vista-props/`.
- Camera (decided): from above, classic action RPG camera, about 50 degrees down, following the hero, in perspective and close enough that materials read.
- The bar is a modern game, not "good for a browser": physically based materials, dramatic convincing light, weather and particles that sit in the light, reflections where surfaces are wet or icy, film-like grading, motion everywhere. No flat colours, no visible low-poly silhouettes, no repeating-tile look, no flicker or shimmer.
- Fight effects are built for a lit 3D world (the toll as a real shockwave that moves snow, flames and chains; sparks on bronze; no painted strokes or outlines). Rules and timings stay as in the painted game unless the owner asks to tune them.

## Shared measures and assets
- Metres, Y up in glTF, camera looks toward -Z, screen right is +X, origin at the centre of the bridge deck top. Terrain and props are bare of snow; the renderer adds snow, frost, ice and the melted wet ring.
- Terrain and anchors `game/vista/assets/shrine/`, props `.../shrine/props/`, sound `game/vista/snd/`, hero `game/vista/assets/hero/`, Bellwraith `game/vista/assets/bell/`.
- Assets: hand-made here, CC0 scans (Poly Haven, ambientCG), or generated from approved concept art with Meshy (owner allowed spending credits; the Director announces each batch; 6 credits left). Credits files list every source. Nothing with an unclear licence. Nothing taken from another game.

## Working rules
- The branch/PR rules in AGENTS.md and CLAUDE.md do not apply to studio work (owner, 2026-12-26); finished work goes to main through the Director. Still: stay in your own files, do not reformat files, do not touch the painted game.
- For the Director (owner, 2026-12-27): never leave an agent's reasoning effort on the default. Judge every job and set it on purpose: low for simple mechanical jobs, medium for clear jobs with a finish line, high for jobs judged by eye or feel, extra high for the rare job that decides the outcome.
- Drive C: is tight, drive A: has room: heavy scratch files, caches and browser profiles go to `A:\ProjectBlessed\tmp\<name>`. The PC has 32 GB of memory and has run out before: one test browser at a time, closed when done.
- Prove what you claim with screenshots and, for anything that moves, film of the running scene, and say honestly what still looks weak.
