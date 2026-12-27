# The shrine on WebGPU

`game/vista/gpu.html` is the same shrine as `game/vista/index.html`, with a renderer of its own. Both stay playable, so that they can be compared. Needs a browser with WebGPU (current Chrome or Edge, Safari 26), from localhost or https; anything else gets a message in plain words. Keys as in the old version. `?tier=low|medium|high`, `?view=bridge` (names in `js/place-shrine.js`), `?shot` hides the panel, `?dpr=1`, `?live` ignores the baked file. G shows what each pass costs.

**Darkness**: N steps through five nights, from lighter (1) to darkest (5); 3 is the approved picture (`design/approved/vista-lighting-storm-night.png`) and the default. It is remembered; `?dark=4` sets it from the address. The five are one line each in `look.js` (`NIGHTS`). They change moon, sky, fog, exposure and how soon the film falls to black; what fire lights keeps its place.

## How it is put together

three.js (WebGPURenderer) loads the models and draws them once per frame into five pictures: colour, shape, movement, glow, and the film of water or ice on top. Everything after that is our own WGSL on the same device. `pipeline.js` holds the order, `frame.js` what every shader knows, `gfx.js` the thin layer below.

| File | What it does |
|---|---|
| `look.js` | **The place to tune the picture**: colours and strength of fires and moon, fog, mirrors, glare. Everything else comes from `js/place.js` |
| `material.js` | Surfaces, in three's node language: snow, frost, wet stone, ice, footprints. Same call as `js/material.js` |
| `world.js` | Takes what `place-shrine.js` describes and makes it run here. Counterpart of `js/world.js` |
| `baked/shrine.bin`, `unbake.js` | What was worked out beforehand: simpler shapes, the light copy for rays with its tree, where the bounced-light points stand. Unpacked aside, in a worker. **Bake again after changing the place** (below) |
| `stock.js` | Loading: pictures go to the card while others still arrive, instead of all at the end |
| `lod.js`, `wgsl/first.wgsl` | Which shape is drawn: full, 3.5 mm or 10 mm off, by how large that error would look (never more than 1.1 pixels). Still pieces far from the path are drawn as patches of 11 m. They are drawn as distance only first, so that nothing hidden is painted, and drifts can thin out over the stone below them |
| `stone.js`, `bvh.js`, `wgsl/rays.wgsl` | A light copy of the place that rays can be traced through |
| `probes.js`, `wgsl/probes*.wgsl`, `gi.wgsl` | Bounced light: a grid of points that look around with rays, a share of them every frame, plus near light from the screen |
| `shadows.js`, `wgsl/shadow.wgsl` | Shadow maps in all directions for every lamp; still things are drawn once, moving things every frame. A swinging lantern draws only the boxes of the place each of its six faces can see |
| `wgsl/light.wgsl` | All light on all surfaces |
| `wgsl/mirror.wgsl`, `resolve.wgsl` | Reflections: over the screen first, through the traced copy where the screen ends |
| `wgsl/medium.wgsl`, `medium-at.wgsl` | How thick haze, smoke and dust stand, worked out once per frame for a grid of 160 x 90 x 56 boxes |
| `wgsl/air.wgsl` | Fog, blowing dust and light shafts, with the shadows of every lamp |
| `fire.js`, `wgsl/fire.wgsl`, `flame*.wgsl` | Fire as a small gas simulation; the brazier and the torch |
| `snow.js`, `wgsl/snow.wgsl`, `trail.js` | The storm in the air, footprints |
| `wgsl/taa.wgsl`, `lens.wgsl`, `film.wgsl` | Clean edges, glare, film |
| `bend.js`, `wgsl/bend.wgsl` | The enemies' bodies, bent on the card (below) |
| `view.js` | The stage of `gpu-view.html` (below) |
| `foes/`, and the shaders named there | What an enemy needs of his own (below) |

`gpu.html` maps `js/pipeline.js`, `js/material.js` and `js/shadows.js` to the files here. All other modules of `js/` are shared and must not use WebGL. `wgsl/skin.wgsl` does what `SKIN` in `js/hero.js` does: change both together.

## Baking

`node tools/vista/gpu/bake.mjs` (half a minute; needs `npm i meshoptimizer` in `tools/vista`) writes `baked/shrine.bin`. Do it after anything in the place has moved, been added, tinted or modelled anew, and after changing how much snow lies or its colour in `look.js`. Lamps, fires and all other numbers in `look.js` do not need it. If it is forgotten nothing breaks: the game notices, says so in the console, works everything out while loading (10 seconds instead of 5) and draws the full shapes.

## Tools (`tools/vista/gpu/`, Node; no window, no sound)

`shot.mjs` pictures, `strip.mjs` Unreal, old and new side by side, `film.mjs` a film while walking, `perf.mjs` speed, `stable.mjs` what flickers, `keys.mjs` presses every key, `quiet.mjs` frame rate per second next to what other programs draw, `storm.mjs` storm motion old against new, `soak.mjs` memory over time, `wgsl.mjs` compiles all shaders in seconds, `passes.mjs` what each pass costs whatever else the card is doing, `crowd.mjs` what one, two and three enemies cost, `bake.mjs` see above. `view.mjs` photographs an enemy in the viewer, plays his moves and says what each pass costs; `bend.mjs` holds every body bent on the card against the same body bent by the script, in mm. For the fight: `fight.mjs` runs code in it and takes pictures, `beside.mjs` puts WebGL and WebGPU next to each other, `fight-perf.mjs` frame rate while a bot fights, `fight-passes.mjs` what a toll, a rush and a turn of the scythes cost pass by pass, `fight-script.mjs` where the script's time goes, `versus.mjs` one shader (or number) against another in the very same moment of a fight: cost, and how far the pictures lie apart. The moments are in `moments.mjs`.

## The enemies one by one

`game/vista/gpu-view.html?who=hand|door|lady|wheel|crow|bell`: the shrine, the enemy, and the hero to walk round him. Buttons or 1 to 9 play his moves, V goes through the views (front, back lit, side, behind, above, then those of the shrine), C the camera of the game, X quarter speed, G what each pass costs. Nobody is hurt here. Door, wheel and crow bring the stages of their old viewers (`js/lastdoor-stage.js`, `brokenwheel-stage.js`, `scythecrow-view.js`); bell, hand and Lady have theirs in `view.js`. `&view=front`, `&shot`, `&tier=` as in `gpu.html`.

## The fight

`game/vista/gpu-fight.html` is `fight.html` with this renderer: the hero against the Bellwraith, the Broken Wheel, the Scythecrow or the Last Door, chosen on the page or with `?enemy=wheel`. N changes the darkness as in `gpu.html`, everything else is as in `fight.html`. Rules, enemies, sounds, bars and camera are the very same files (`js/fight*.js`, `js/bellwraith.js`, `js/brokenwheel.js`, `js/scythecrow.js`, `js/lastdoor.js`), unchanged. The page's import map hands them the files here wherever they ask for something that draws:

| They ask for | They get | What it does |
|---|---|---|
| `js/fight-fx.js` | `fight-fx.js` | Takes the original, lets it work everything out (rings, camera, lamps, every grain that is born), and draws what it worked out. `fight-shim.js` stands in for the WebGL pass the original would make |
| `js/bellwraith.js` | `foes/bellwraith.js` | The original, with cracks, glow, shiver and ash as node materials |
| `js/scythecrow-gl.js` | `foes/scythecrow-gl.js` | His cloth and its burning edge, the trails of the scythes, and the fire he ends in |
| `js/lastdoor.js` | `foes/lastdoor.js` | The original, with embers, cracks and ash as node materials |
| `js/lastdoor-light.js` | `foes/lastdoor-light.js` | The light behind him: seam, flood, spill, beam (`wgsl/door.wgsl`) |
| `js/bottledhand-gl.js` | `foes/bottledhand-gl.js` | Glass, fluid, eye, shards, splash (`surf`, `clear`, `bottle`, `shards`, `splash`, `caustic`) |
| `js/lady-gl.js` | `foes/lady-gl.js` | Her window, gaze, tears, loose panes, pillars (`window`, `window-map`, `lady`, `skirt`, `panes`, `high`) |
| `js/material.js`, `js/pipeline.js`, `js/shadows.js` | the ones here | as in `gpu.html`. The Broken Wheel needs nothing else |

Hand and Lady have no fight yet; their lines are in the page already. What each still needs is under "Bringing the next ones in".

What an effect is on this renderer:

- **Toll** (`wgsl/toll.wgsl`): the ring is a hoop of light. `light.wgsl` lets it fall on stone, snow, bodies and the wet film, `air.wgsl` on fog and torn-up dust, `sprite.wgsl` on every flake. The last two rings have shadow maps of their own (`world.tolls`, two more places behind the 32 lamps), so posts and the hero throw shadows that turn as the ring passes. The enemy it came from throws none. `blow.wgsl` lays the sharp line of the front, the bent air, the warning before the blow, the marks on the ground and the stun over the finished picture; it only runs while one of them is there.
- **Grains and clouds** (`grain-move.wgsl`, `grain.wgsl`): only births are sent, the card moves them, lets them land on the ground and stay there. Sparks light what they fly past. With every flake the rules ask for go two finer ones.
- **The bell before the blow** (`gleam.wgsl`): light wells up under the rim and stands in the driven snow, driven by the same `glow` that heats the bronze.
- **Blade** (`edge.wgsl`), **scythes** (`steel.wgsl`): triangle strips in the flames pass.
- **The hole round the hero**: `surface({see:'props'|'foe'})`, grain by grain in the G-buffer; the big flame opens too.
- **A burning body**: a third gas simulation, fed by up to 16 spots (`fires.add({points:16})`, `sim.fuel`).
- **The Last Door** (`door.wgsl`): the doorway is a sheet of light of its own shape, not a lamp: surfaces get what of it they can see, past the leaves. His two lamps carry the shadows, so posts and hero throw long ones that swing with the leaves. The beam lights snow and stone as a line, stands in the fog as thick as the haze is there, and every flake that drifts through it lights up (`uRayA/B/C`, `rayAir` in `toll.wgsl`).
- **The Bottled Hand** (`bottle.wgsl`): drawn over the finished picture ("clear glass" pass) from a copy of it. Every pixel follows its ray through glass, fluid, eye and out again, and looks up in the copy where it leaves; the fluid swallows red and blue on the way (`SIG`), so it is dark where it is deep and clear at the rim. The surface of the fluid is a plane that tilts with him, with a meniscus that climbs the glass. The lamps' light through all that lies on the ground as a caustic (`caustic.wgsl`). The shards are clear pieces with the same refraction (`shards.wgsl`).
- **The Lady** (`window*.wgsl`, `lady.wgsl`): her skirt is shut to every lamp's shadow map; what comes through her panes is laid on top in their colours, from the fire inside her and from lamps outside, on snow, stone, wet film and in the haze. The fire inside has a second shadow map that leaves her out, so hero and pillars stand dark in the colours. Her gaze is a fan of light with the shadows of its lamp, also in the air. Tears light what they fly over.

**Bodies are bent on the card** (`bend.js`, `bend.wgsl`). Every enemy brings a `Bend` of his own in his file; its `run` stays the truth. `world.bends(enemy)` takes the loop over the points out of it and does it in a compute pass that reads the same bones, waves, shiver and flinches and writes place, place before and normal into the buffers three draws from. Same corners to within .001 mm (crow .6 mm, in cloth that flies). **Whoever changes a formula in one of those loops changes `bend.wgsl` as well** and runs `bend.mjs`; until that is done `?bend=0` in the address lets the script bend again.

**Where a file of an enemy can hook in** (all lists on `world`): `early(encoder)` before the shadows; `lays(pass)` adds light onto the lit picture, before haze and smoothing; `shine(pass,depth)` adds onto the finished one; `clear {on(),draw(pass,depth,picture)}` for glass; `aside` shadow maps that leave somebody out (then `world.setTier(world.tier)`). `userData.noShadow`, `userData.lamp=i` (not in that lamp's map), `userData.shadowRoot` (falls on its own).

### Bringing the next ones in

- **Last Door**: is in, with everything.
- **Bottled Hand**: nothing on this side. The day `fight-foes.js` lists him he is on this page; his fight must put `hand.lamp` into `place.lights` and call `hand.enter(world)`, as for WebGL. If his fight writes GLSL of its own beside `bottledhand-gl.js`, that needs a counterpart.
- **Lady**: the same: `lady.lamps` (two) into `place.lights`, `lady.enter(world)`, `pillar.enter(world)` for each pillar, `setArena`. She needs the camera further out (19 m in the viewer against 14.5).

**A new enemy** needs nothing here if his surfaces come from `fromGLTF`/`surface` of `./material.js`, he changes them only through `material.uniforms` (`uEmit uAlpha uSnowK uTint uSat uMetal uRough uNS`), and he comes in through his own `enter(world)`: `world.dress()` gives stiff parts, bent bodies (`userData.own`, attribute `aPrev`) and chains (InstancedMesh with `aPrevM`) their shaders and shadows. GLSL of his own needs a file in `foes/` with the same exports and a line in the import map; `surface({paint})` is where such a surface puts its marks. Things that only shine set `root.userData.shine = world => (pass, depth) => draw`, or push such a function into `world.shine`.

### What reaches into WebGL and should not

These places in the shared files work here only because a file here pretends to be what they expect. They are worth cleaning up on that side:

1. `fight.js`, `Arena`: reads heights with `world.r.readRenderTargetPixels(world.shadows.roof …)`. Should be `world.top(x,z)`, given by both worlds.
2. `fight-fx.js` is two files in one: what happens (rings, booms, camera, lamps, births) and GLSL. The numbers of the hole and of the cold edge (`U`, `SEE`, `SKIN`) are private; they are got out of it here by handing it three dummy materials.
3. Its constructor takes `pipe.p.haze`, `pipe.t`, `pipe.G`, `weather.scene`, `weather.u.uOut` and `world.flame` for itself.
4. Flames are pushed by writing `uLean`, `uAt`, `uPow` into `world.cards[].uniforms` and `torch.card.material.uniforms`, `torch.lv`. Should be one call, `fire.shove(x,z,k)`.
5. `bellwraith.js`, `scythecrow-gl.js`, `lastdoor-light.js`, `bottledhand-gl.js`, `lady-gl.js`: marks are patched into the shader text by replacing lines of it. The pattern of `scythecrow-gl.js` (all GLSL in one file that can be swapped) is the good one; `bellwraith.js` keeps its patch in the same file as his body.
6. `fight-cast.js` has no way to pass `material` or `gl` to an enemy, so the swap has to happen by file name.
7. `lastdoor-light.js` takes `world.pipe.G`, `weather.u.uOut` and `world.flame` for itself; it runs here against a stand-in (`foes/lastdoor-light.js`).
8. Sums that exist twice, once in a shared file and once in WGSL: the loop in every enemy's `Bend.run` and `bend.wgsl`; the cut of the Lady's skirt (`js/lady.js`) and `window.wgsl`; `SKIN` in `js/hero.js` and `skin.wgsl`. Nothing warns when only one is changed, but `bend.mjs` finds the first.
9. `js/lady.js`, `Drops`: tears are wound inside out and their normals point inwards. Harmless while they only glow.
10. `tools/vista/lady/stage.mjs` and `hand/stage.mjs` show neither hero nor torch, so pictures from there and from here differ in light.
11. `tools/vista/fight/lib.mjs` opens `vista/fight.html` by name. With `process.env.FIGHT_PAGE||'fight.html'` there, all its tests, films and stills run on this page.

### What it costs

High, 1920 x 1080, RTX 4070, a bot playing (`fight-perf.mjs`). fps: only the seconds in which no other program drew are counted. ms: the whole picture on the card, first pass to last (`fight-passes.mjs`); "before" is the round in which the three fights came over.

| | fps | ms before | ms now |
|---|---|---|---|
| Bellwraith, waiting | 126 | 9.7 | 7.8 |
| Bellwraith, one toll | 115 | 10.2 | 8.5 |
| Bellwraith, third of three tolls | | 10.3 | 8.5 |
| Broken Wheel, rush | 109 | 10.0 | 8.4 |
| Broken Wheel, crash | | 10.1 | 8.3 |
| Scythecrow, scythes | 112 | 9.5 | 8.2 |
| Scythecrow, burning | | 9.7 | 8.1 |
| Last Door, waiting | 128 | | 8.1 |
| Last Door, beam | 116 | | 8.9 |
| Bottled Hand, camera of the game (viewer, full size) | | | 9.0, close up 11.7 |
| Lady, standing / her gaze (viewer, full size) | | | 10.4 / 11.1 |

Where it went, third of three tolls, ms before > now: light 2.26 > 1.47, G-buffer 2.27 > 1.89, mirrors .86 > .59, air .72 > .57, probes .42 > .35, near light .31 > .26, smoothing .33 > .28, shadows .79 > .84. About half of it is less work in the shaders, the other half this: **in a fight High draws at .9 of the screen in each direction** and `taa.wgsl` adds the frames up to its full size (one line in `fight-fx.js`; `?full` in the address draws every pixel). In the same frozen moment the two pictures lie .6 of 255 apart, two pictures of the same size .2; pixels that stir while nothing moves go from .16 to .24 %. `gpu.html` and the viewer draw every pixel.

The script takes 6 to 8 ms of a picture with other programs at work beside it. What bending the bodies costs there, before > now: Bellwraith 1.9 > .04 ms, Broken Wheel 1.4 > .04, Scythecrow 1.3 > .14, Last Door .7 > .02, Bottled Hand .9 > .04, Lady 2.0 > .08.

When another game runs on the same card, a picture takes two to three times as long.
