# The shrine on WebGPU

This is **the** renderer of the game (decided in `design/VISION.md`). `game/vista/gpu.html` is the shrine on it, `gpu-fight.html` the fights, `gpu-view.html` the enemies one by one. The WebGL pages (`index.html`, `fight.html`) stay playable until everything runs here. Needs a browser with WebGPU (current Chrome or Edge, Safari 26), from localhost or https; anything else gets a message in plain words. Keys as in the old version. `?tier=low|medium|high`, `?view=bridge` (names in `js/place-shrine.js`), `?shot` hides the panel, `?dpr=1`, `?live` ignores the baked file. G shows what each pass costs.

## The clock

How dark it is follows a clock in the game, `world.clock` (`clock.js`; also `VISTA.clock`). It is plain data, nothing of the renderer is in it, and rules may read and set it at any time:

| | |
|---|---|
| `hours` | 0 to 24, 22.5 is half past ten at night. This is the approved picture (`design/approved/vista-lighting-storm-night.png`) and where a first visit starts |
| `rate` | minutes of the game for one real second. .7: from dusk at 17:00 to first light at 7:36 in 21 real minutes |
| `paused`, `pause(yes)` | time stands still; `pause()` changes over |
| `set(h)`, `step(n)` | at once; or n hours on or back, gliding there within about a second |
| `on(h, fn)` | calls `fn(clock)` whenever the running clock passes that hour; gives back a function that takes the call away |
| `dark`, `name`, `text` | 0 to 1 (1 at three at night), "the deepest hour", "03:00" |
| `day`, `haste` | between 8:30 and 16:15 time runs six times as fast, so nobody waits for the night. `haste=1` makes it even |

Keys on all three pages: **N** an hour on, **Shift+N** back, **T** stops time and lets it go on. Address: `?time=22.5`, `?rate=0` (the old `?dark=1..5` still works: an hour of that darkness, standing still). The hour is remembered between visits, unless the address gave it. The tools open the page with the clock standing at half past ten (`lib.mjs`), so that pictures can be compared; `keys.mjs`, `fight-perf.mjs` and `quiet.mjs` let it run as for a player.

**The look at each hour** is one line in `look.js` (`HOURS`): how many times the approved picture's moon, sky, fog, snow in the air, exposure, how early the film falls to black, firelight, how far the air carries it. `hours.js` lays one smooth curve through the lines, round the clock, and writes the result once a frame into numbers the shaders read anyway, so it costs the card nothing. It never gets sunny: by day it is the same storm, grey and full of snow. The later the darker, and the darker the stronger the fires.

**Moon and shadows** wander with the hour (`MOON` in `look.js`: up at 16:00, down at 8:36, 112 degrees round). Its shadow map is drawn anew when it has gone .1 degree, about every two seconds; one redraw costs .23 ms in that one frame. The picture stirs no more with the clock running than with it standing (`stable.mjs`, 120 frames, share of pixels off by more than 24 of 255: bridge .067 / .068 %, landing .046 / .047, path .225 / .226). **Bounced light** needs nothing: the probes look round with rays all the time and take the moon and sky as they are, so they follow by themselves: even after a leap from 22:30 to 7:36 the picture is within a second as bright as if it had always been that hour. The baked file holds no light.

## How it is put together

three.js (WebGPURenderer) loads the models and draws them once per frame into five pictures: colour, shape, movement, glow, and the film of water or ice on top. Everything after that is our own WGSL on the same device. `pipeline.js` holds the order, `frame.js` what every shader knows, `gfx.js` the thin layer below.

| File | What it does |
|---|---|
| `look.js` | **The place to tune the picture**: colours and strength of fires and moon, fog, mirrors, glare, and how all of it changes with the hour (`HOURS`, `MOON`). Everything else comes from `js/place.js` |
| `clock.js`, `hours.js` | What time it is, and the look that follows it (above) |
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

## The Sunken Crypt Choir

`gpu.html?place=choir` is the crypt by itself, `gpu-fight.html?enemy=lady` the Lady's fight in it. The place is described in `js/place-choir.js`, like the shrine in `js/place-shrine.js`: stone from `assets/choir/`, the 256 pieces of `props/dressing.json`, lamps, camera. What only this place can do on the card is one class it names as `own`: `Crypt` in `crypt.js`. `world.js` and `pipeline.js` ask `own` at a handful of spots and do nothing different where a place has none.

| File | What it does |
|---|---|
| `crypt.js` | Puts it together. `Wax`: the candles as light. `Pane`: the broken window. The look at each hour (`DAY`). `prepare()` swaps three shader files for this place (`thru` for `thru-window`, `wax-none` for `wax`, `shaft-none` for `shaft`), so the shrine does not pay for any of it |
| `wgsl/wax*.wgsl` | 810 flames are gathered into at most 256 small lamps (groups on piers, sills and cornice, the light in every niche, the swimming ones). Each knows once and for all how far it sees in every direction (rays, `wax-see`), each 16 pixel square of the picture knows which of them reach it (`wax-tiles`), and a small box of the room holds all of them together for haze and water (`wax-room`). They flicker, and lean where somebody runs past |
| `wgsl/thru-window.wgsl` | The one light from outside: which colour of the window (`props/window_light.webp`) falls where. `stain()` in `crypt.js` makes that picture fit for it first: soot along the frame, so that the colours end in loose panes instead of a cut, and shards in the broken half, so that they lie as wide as the beam. `aglow`: snow dust in the shaft sends its light sideways on vault, piers and water; it alone shows the stone where no candle reaches |
| `wgsl/shaft.wgsl` | The shaft in the air, exact in its edges, and the light over the round window when she dies |
| `pool.js`, `wgsl/pool*.wgsl` | The water, at y .085. Waves run in a 1024 square map 60 times a second (`drop, drag, ring, push`); the crypt is drawn a second time upside down at half size from the light copy of the stone, with everything that moves and every flame; `pool.wgsl` puts floor, murk, colours of the window and mirror picture together. Nothing in it is drawn by lot, so still water stands still |
| `floats.js` | Candles that swim: they bob on the waves, are pushed aside, go out when something rushes past, and burn again 16 s later |
| `motes.js`, `wgsl/mote.wgsl` | In place of the storm: snow and dust in the shaft, drops from the vault with their rings, splashes at feet and hem |
| `lady-fx.js`, `wgsl/lady-marks.wgsl` | What `js/fight-lady.js` tells of the fight, drawn on the water: gaze, safe wedges, tears, panes, the window in the floor (below, "The Lady in the crypt") |
| `baked/choir.bin` | As `baked/shrine.bin` |

**The clock in the crypt.** It lies under the ground: the hour changes only the window. At three at night its shaft has a third of the light of the approved hour (22:30), from there it grows to a cold pale at first light (1.5 times at 7:36), by day it is storm grey, at most 1.9 times, and at dusk still 1.5. It never moves, for the stone is built round it. While she looks, and already while she raises her head, it dies back to a sixth (`Pane.step`, `hush`; `lady-fx.js` tells it how hard she looks) and returns slowly: at noon, the worst hour, it adds 2 to 14 % to her light on the water where its colours lie. Candles, haze, exposure and all rules of the fight stay as they are: the candles carry this place at every hour. The table is `DAY` in `crypt.js`.

**Tuning.** Candle colour and strength, tints of the stone, water (`dark`, `window`: how bright the window lies in the mirror), her gaze in this room (`look.gaze`) and the pale fill (`look.glint`) stand in `js/place-choir.js`. After changing a tint or moving a piece: `node tools/vista/gpu/bake.mjs choir`.

**Another place** needs a module like the two there are, a line in `main.js` that loads it, and a bake. Only if it has light or water of its own kind does it need an `own` class with `start()`, `step(dt,t)`, `before(e,dt)`, `resize(w,h)`, `tiles(e,t,w,h)`, and, if it wants them, `hours`, `gaze`, `static weather(w)`, `eye()`, `water(e,t,room,tD,prev)`, `res`.

## The Reliquary Ossuary

`gpu.html?place=ossuary` is the hall by itself, `gpu-fight.html?enemy=hand` the Bottled Hand's fight in it (on this page alone: the line `gpu` in `js/fight-foes.js`; `fight.html` keeps the shrine). `js/place-ossuary.js` describes it: stone from `assets/ossuary/`, what `props/dressing.json` says stands where, every flame, every vessel. Its `own` class is `Ossuary` in `ossuary.js`. It borrows from the crypt how small lamps are listed and looked up (`wax-list`, `wax-tiles`, `wax-room`), nothing else: there is no water here.

| File | What it does |
|---|---|
| `ossuary.js` | Puts it together, holds the clock (`DAY`), and has what the fight may call (below). `Lamps`: 131 flames (ten more never were lit), each a light of its own with a life of its own: a slow swell, a tremble, a tick when the wick spits; they duck when somebody runs past or a wave of the Hand's goes out |
| `wgsl/ossuary-thru.wgsl` | Night falls in through ten holes in the roots, laid by hand (`HOLE`: where on the floor, how wide, how strong). `roofIn`: the same holes as pale patches in the polished slabs. `aglow`: the dust in the shafts sends their light sideways, on arches and piers no lamp reaches |
| `wgsl/ossuary-wax.wgsl`, `-see`, `-shaft` | The lamps on every pixel, soft shadows of whoever stands before one, the cold mirror patches / how far a lamp sees from inside its jar / the shafts in the air |
| `ossuary-glass.js`, `wgsl/ossuary-glass.wgsl`, `-web` | All glass is one list of corners, one draw a vessel, farthest first, on the lit picture before the air. The film of dirt catches the flame from within, more on the far wall than on the near one: that is what the hand stands dark against. Cobwebs the same way |
| `ossuary-air.js`, `wgsl/ossuary-mote.wgsl` | In place of the storm: dust in shafts and round lamps, dry earth that runs from the roots, three moths. What can be heard of it goes to the sound when it is seen (`calls`, taken up by `js/ear.js`) |
| `baked/ossuary.bin` | As `baked/shrine.bin` |

**For the fight,** `world.own`: `jar(i,'broken' | 'gone' | 'whole')` one vessel with its hand, its lamps, its shadow and the sound of it; `lamp(i,on)` one flame (`on` null: the clock decides again); `near(x,z,r)` which vessels and lamps are within reach; `gust(x,z,k,r)` flames duck; `body({id,x,z,r,top,vx,vz})` every frame for anyone else who shall throw soft shadows (hero and enemy do already); `burning` how each flame burns just now. What a vessel is stands in `place.jars[i]`: `kind, at, height, lamps, group`. Broken forms there are for great, tall, crown, bell and small jars, eight of each kind at a time; other kinds simply go. The nine big soft lamps follow the flames of their bay: put those out and that side of the hall is dark.

**The clock in the ossuary.** Nobody fills these lamps. At dusk all of them burn; from midnight on one after the other burns down, at three 79 are left of 131, by day 57 (those in the great jars last). The holes do the opposite: at three nearly nothing falls in, at first light a grey twice as strong as at night, and by day the pale storm stands in the hall in shafts. 22:30 is the approved picture.

**What to look at:** `gpu.html?place=ossuary&view=` `picture middle entry far left right near jar jar_far shelf window shaft floor centre`. Pictures: `tools/vista/gpu/shots/ossuary-*.jpg`.

**Tuning.** The order that makes the picture: jars brightest and most orange, walls behind them brown and darker, floor cold. Tints, big lamps, night (`sun`), floor (`floor$`) stand in `js/place-ossuary.js`; how strong and how far the small lamps are (`EACH`, `REACH`), how brightly the floor mirrors (`wx.n.w`) in `ossuary.js`. After changing a tint or moving a piece: `node tools/vista/gpu/bake.mjs ossuary`.

## Baking


`node tools/vista/gpu/bake.mjs` (half a minute; needs `npm i meshoptimizer` in `tools/vista`) writes `baked/shrine.bin`. Do it after anything in the place has moved, been added, tinted or modelled anew, and after changing how much snow lies or its colour in `look.js`. Lamps, fires and all other numbers in `look.js` do not need it. If it is forgotten nothing breaks: the game notices, says so in the console, works everything out while loading (10 seconds instead of 5) and draws the full shapes.

## Tools (`tools/vista/gpu/`, Node; no window, no sound)

`shot.mjs` pictures, `strip.mjs` Unreal, old and new side by side, `film.mjs` a film while walking, or of the night going by (`--time 17 --rate 38`), `hours.mjs` a sheet of places at hours (`hours.mjs out.jpg --hours 17,22.5,3 bridge landing`), `perf.mjs` speed, `stable.mjs` what flickers (`HOUR=20 TIME=.7`: while the clock runs), `keys.mjs` presses every key, `quiet.mjs` frame rate per second next to what other programs draw, `storm.mjs` storm motion old against new, `soak.mjs` memory over time, `wgsl.mjs` compiles all shaders in seconds, `passes.mjs` what each pass costs whatever else the card is doing, `crowd.mjs` what one, two and three enemies cost, `bake.mjs` see above. `view.mjs` photographs an enemy in the viewer, plays his moves and says what each pass costs; `bend.mjs` holds every body bent on the card against the same body bent by the script, in mm. For the fight: `fight.mjs` runs code in it and takes pictures, `beside.mjs` puts WebGL and WebGPU next to each other, `fight-perf.mjs` frame rate while a bot fights, `fight-passes.mjs` what a toll, a rush and a turn of the scythes cost pass by pass, `fight-script.mjs` where the script's time goes, `seen.mjs` whether the hero is to be seen while an enemy passes before him, `versus.mjs` one shader (or number) against another in the very same moment of a fight: cost, and how far the pictures lie apart. The moments are in `moments.mjs`.

## The enemies one by one

`game/vista/gpu-view.html?who=hand|door|lady|wheel|crow|bell`: the shrine, the enemy, and the hero to walk round him. Buttons or 1 to 9 play his moves, V goes through the views (front, back lit, side, behind, above, then those of the shrine), C the camera of the game, X quarter speed, G what each pass costs. Nobody is hurt here. Door, wheel and crow bring the stages of their old viewers (`js/lastdoor-stage.js`, `brokenwheel-stage.js`, `scythecrow-view.js`); bell, hand and Lady have theirs in `view.js`. `&view=front`, `&shot`, `&tier=` as in `gpu.html`.

## The fight

`game/vista/gpu-fight.html` is `fight.html` with this renderer: the hero against the Bellwraith, the Broken Wheel, the Scythecrow, the Last Door, the Bottled Hand or Our Lady of the Fallen Window, chosen on the page or with `?enemy=wheel`. The clock is the one of `gpu.html`, everything else is as in `fight.html`. Rules, enemies, sounds, bars and camera are the very same files (`js/fight*.js`, `js/bellwraith.js`, `js/brokenwheel.js`, `js/scythecrow.js`, `js/lastdoor.js`, `js/bottledhand.js`), unchanged. The page's import map hands them the files here wherever they ask for something that draws:

| They ask for | They get | What it does |
|---|---|---|
| `js/fight-fx.js` | `fight-fx.js` | Takes the original, lets it work everything out (rings, camera, lamps, every grain that is born), and draws what it worked out. `fight-shim.js` stands in for the WebGL pass the original would make |
| `js/bellwraith.js` | `foes/bellwraith.js` | The original, with cracks, glow, shiver and ash as node materials |
| `js/scythecrow-gl.js` | `foes/scythecrow-gl.js` | His cloth and its burning edge, the trails of the scythes, and the fire he ends in |
| `js/lastdoor.js` | `foes/lastdoor.js` | The original, with embers, cracks and ash as node materials |
| `js/lastdoor-light.js` | `foes/lastdoor-light.js` | The light behind him: seam, flood, spill, beam (`wgsl/door.wgsl`) |
| `js/bottledhand-gl.js` | `foes/bottledhand-gl.js` | Glass, fluid, eye, shards, splash (`surf`, `clear`, `bottle`, `shards`, `splash`, `caustic`) |
| `js/lady-gl.js` | `foes/lady-gl.js` | Her window, gaze, tears, loose panes, pillars (`window`, `window-map`, `lady`, `skirt`, `panes`, `high`) |
| `js/fight-choir.js` | `../js/place-choir.js` | The Sunken Crypt Choir in place of the bare floor (above) |
| `js/material.js`, `js/pipeline.js`, `js/shadows.js` | the ones here | as in `gpu.html`. The Broken Wheel needs nothing else |

Should an enemy fail to load, the page says so in plain words and the menu leads on to the others.

What an effect is on this renderer:

- **Toll** (`wgsl/toll.wgsl`): the ring is a hoop of light. `light.wgsl` lets it fall on stone, snow, bodies and the wet film, `air.wgsl` on fog and torn-up dust, `sprite.wgsl` on every flake. The last two rings have shadow maps of their own (`world.tolls`, two more places behind the 32 lamps), so posts and the hero throw shadows that turn as the ring passes. The enemy it came from throws none. `blow.wgsl` lays the sharp line of the front, the bent air, the warning before the blow, the marks on the ground and the stun over the finished picture; it only runs while one of them is there.
- **Grains and clouds** (`grain-move.wgsl`, `grain.wgsl`): only births are sent, the card moves them, lets them land on the ground and stay there. Sparks light what they fly past. With every flake the rules ask for go two finer ones.
- **The bell before the blow** (`gleam.wgsl`): light wells up under the rim and stands in the driven snow, driven by the same `glow` that heats the bronze.
- **Warnings on the ground** (`blow.wgsl`): the landing circle, the reach of a toll, the lane of a rush, the sector of a kick, the eye and the pulses of the Hand, split stone. The rules only give numbers (`uTell`, `uBand`, `uMark`, `uEye`, `uPulse`, `uSplit` in `js/fight-fx.js`, copied by `fight-fx.js`). A line has to be read in the brightest spot there is: it burns the brighter the brighter the ground is (`LIFT`), and a dark seam runs beside it (`seam`). Line against ground, WebGL > here: landing circle by the fire 4.7 > 5.3, on torch-lit snow 2.5 > 3.6; reach of the toll 3.1 > 4.2, its ring 2.8 > 3.1. **A new kind of mark in `js/fight-fx.js` needs its lines in `blow.wgsl`.**
- **No light on enemies but the place's own**: nothing outlines them, in no colour (the owner's rule, design/VISION.md). They are read by fires, lamps, moon and candles, and by the warnings on the ground. `MIST` in `fight-fx.js` keeps the Bellwraith's own light out of the air in front of him.
- **Blade** (`edge.wgsl`), **scythes** (`steel.wgsl`): triangle strips in the flames pass. The scythes leave seven thin threads of brushed steel, bright only where a fire, lamp or the moon really mirrors in them, a short smear right behind the blade, and driven snow; no surface that one could take for glass.
- **The hole round the hero**: `surface({see:'props'|'foe'})`, grain by grain in the G-buffer; the big flame opens too.
- **A burning body**: a third gas simulation, fed by up to 16 spots (`fires.add({points:16})`, `sim.fuel`).
- **The Last Door** (`door.wgsl`): the doorway is a sheet of light of its own shape, not a lamp: surfaces get what of it they can see, past the leaves. His two lamps carry the shadows, so posts and hero throw long ones that swing with the leaves. The beam lights snow and stone as a line, stands in the fog as thick as the haze is there, and every flake that drifts through it lights up (`uRayA/B/C`, `rayAir` in `toll.wgsl`).
- **The Bottled Hand** (`bottle.wgsl`): drawn over the finished picture ("clear glass" pass) from a copy of it. Every pixel follows its ray through glass, fluid, eye and out again, and looks up in the copy where it leaves; the fluid swallows red and blue on the way (`SIG`), so it is dark where it is deep and clear at the rim. The surface of the fluid is a plane that tilts with him, with a meniscus that climbs the glass. The lamps' light through all that lies on the ground as a caustic (`caustic.wgsl`). The shards are clear pieces with the same refraction (`shards.wgsl`).
- **The Lady** (`window*.wgsl`, `lady.wgsl`): her skirt is shut to every lamp's shadow map; what comes through her panes is laid on top in their colours, from the fire inside her and from lamps outside, on snow, stone, wet film and in the haze. The fire inside has a second shadow map that leaves her out, so hero and pillars stand dark in the colours. Her gaze is a fan of light with the shadows of its lamp, also in the air. Tears light what they fly over.
- **The Lady in the crypt** (`lady-fx.js`, `lady-marks.wgsl`): a pass between her light on the floor and her glass, only while something is there. *Gaze*: a warning first draws the outline of the fan from her feet outward, the shadows of the pillars already in it; then all water in it burns gold and glitters, and the wedge behind a pillar is black to its very end with a thin bright edge, brighter where the hero stands in it. *Tears*: a ring of coals as wide as it will burn, a second one closes in, then crusted fire on the water. *Panes*: a cold line runs out from each the way it will fly. *Her death*: the round window (`assets/choir/rose_window.webp`) burns its way through the water from the middle outward; vault, piers and hero are lit by it from below (`aglow`), he most of all, and the glass under him goes dark in his outline as the camera sees it; it stands in the haze (`shaft.wgsl`, `risen`). Warnings that other enemies use as well (landing circles, lanes, reach) come from `blow.wgsl` as everywhere.

**Bodies are bent on the card** (`bend.js`, `bend.wgsl`). Every enemy brings a `Bend` of his own in his file; its `run` stays the truth. `world.bends(enemy)` takes the loop over the points out of it and does it in a compute pass that reads the same bones, waves, shiver and flinches and writes place, place before and normal into the buffers three draws from. Same corners to within .001 mm (crow .6 mm, in cloth that flies). **Whoever changes a formula in one of those loops changes `bend.wgsl` as well** and runs `bend.mjs`; until that is done `?bend=0` in the address lets the script bend again.

**Where a file of an enemy can hook in** (all lists on `world`): `early(encoder)` before the shadows; `lays(pass)` adds light onto the lit picture, before haze and smoothing; `shine(pass,depth)` adds onto the finished one; `clear {on(),draw(pass,depth,picture)}` for glass; `aside` shadow maps that leave somebody out (then `world.setTier(world.tier)`). `userData.noShadow`, `userData.lamp=i` (not in that lamp's map), `userData.shadowRoot` (falls on its own).

### Bringing the next ones in

- **Last Door**: is in, with everything.
- **Bottled Hand**: is in, with everything.
- **Lady**: is in, with everything, in a place of her own.

**A new enemy** needs nothing here if his surfaces come from `fromGLTF`/`surface` of `./material.js`, he changes them only through `material.uniforms` (`uEmit uAlpha uSnowK uTint uSat uMetal uRough uNS`), and he comes in through his own `enter(world)`: `world.dress()` gives stiff parts, bent bodies (`userData.own`, attribute `aPrev`) and chains (InstancedMesh with `aPrevM`) their shaders and shadows. GLSL of his own needs a file in `foes/` with the same exports and a line in the import map; `surface({paint})` is where such a surface puts its marks. Things that only shine set `root.userData.shine = world => (pass, depth) => draw`, or push such a function into `world.shine`.

### What reaches into WebGL and should not

These places in the shared files work here only because a file here pretends to be what they expect. They are worth cleaning up on that side:

1. `fight.js`, `Arena`: reads heights with `world.r.readRenderTargetPixels(world.shadows.roof …)`. Should be `world.top(x,z)`, given by both worlds.
2. Done: what happens (rings, booms, camera, lamps, births) stands in `js/fight-show.js`, the same on every page; its numbers (`SIGNS`, `SEE`) are read there as they are. `DARK` in `js/fight-fx.js` is no longer asked for by anybody here and can go.
3. Its constructor takes `pipe.p.haze`, `pipe.t`, `pipe.G`, `weather.scene`, `weather.u.uOut` and `world.flame` for itself.
4. Flames are pushed by writing `uLean`, `uAt`, `uPow` into `world.cards[].uniforms` and `torch.card.material.uniforms`, `torch.lv`. Should be one call, `fire.shove(x,z,k)`.
5. `bellwraith.js`, `scythecrow-gl.js`, `lastdoor-light.js`, `bottledhand-gl.js`, `lady-gl.js`: marks are patched into the shader text by replacing lines of it. The pattern of `scythecrow-gl.js` (all GLSL in one file that can be swapped) is the good one; `bellwraith.js` keeps its patch in the same file as his body.
6. `fight-cast.js` has no way to pass `material` or `gl` to an enemy, so the swap has to happen by file name.
7. `lastdoor-light.js` takes `world.pipe.G`, `weather.u.uOut` and `world.flame` for itself; it runs here against a stand-in (`foes/lastdoor-light.js`).
8. Sums that exist twice, once in a shared file and once in WGSL: the loop in every enemy's `Bend.run` and `bend.wgsl`; the cut of the Lady's skirt (`js/lady.js`) and `window.wgsl`; `SKIN` in `js/hero.js` and `skin.wgsl`. Nothing warns when only one is changed, but `bend.mjs` finds the first.
9. `js/lady.js`, `Drops`: tears are wound inside out and their normals point inwards. Harmless while they only glow.
10. `tools/vista/lady/stage.mjs` and `hand/stage.mjs` show neither hero nor torch, so pictures from there and from here differ in light.
11. `tools/vista/fight/bots.js`, `LEFT`: reads the hero's pixels out of the WebGL pipe, so the five `-seen` tests stop with an error on this page (`FIGHT_PAGE=gpu-fight.html`; all others run). `tools/vista/gpu/seen.mjs` asks the same here.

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
| Bottled Hand, waiting | 127 | | 7.9 |
| Bottled Hand, taps and leaps | 114 | | 8.1 |
| Bottled Hand, camera of the game (viewer, full size) | | | 9.0, close up 11.7 |
| Lady, standing / her gaze (viewer, full size) | | | 10.4 / 11.1 |
| Bottled Hand in its ossuary, 2560 x 1440: waiting / taps and leaps | 98 to 102 (2.3 s undisturbed, before the last .4 ms were saved) | | 8.3 / 8.3 |
| Lady in her crypt, standing | 124 | | 7.2 |
| Lady in her crypt, a whole fight / looking, weeping, turning | 93 to 100 / 95 to 103 | | 7.9 to 8.2 |

Where it went, third of three tolls, ms before > now: light 2.26 > 1.47, G-buffer 2.27 > 1.89, mirrors .86 > .59, air .72 > .57, probes .42 > .35, near light .31 > .26, smoothing .33 > .28, shadows .79 > .84. About half of it is less work in the shaders, the other half this: **in a fight High draws at .9 of the screen in each direction** and `taa.wgsl` adds the frames up to its full size (one line in `fight-fx.js`; `?full` in the address draws every pixel). In the same frozen moment the two pictures lie .6 of 255 apart, two pictures of the same size .2; pixels that stir while nothing moves go from .16 to .24 %. `gpu.html` and the viewer draw every pixel.

The script takes 6 to 8 ms of a picture with other programs at work beside it. What bending the bodies costs there, before > now: Bellwraith 1.9 > .04 ms, Broken Wheel 1.4 > .04, Scythecrow 1.3 > .14, Last Door .7 > .02, Bottled Hand .9 > .04, Lady 2.0 > .08.

In the ossuary, 2560 x 1440, the Hand's leap, ms: light 1.68 (the 131 lamps in it .36, the nine big ones .7), G-buffer 1.25, its bottle .55, air .42, jars and cobwebs .15. Taken on a busy card: 160 pictures, the fastest 3 %.

In the crypt, her gaze, ms: light 1.74 (all candle lamps in it), G-buffer .98, shadows .88, her glass .74, wet stone's mirrors .70, the room upside down for the water .58, water .26. Water and candle points at rest: .02 to .04 % of the pixels stir by more than 24 of 255 (the shrine: .05 to .23); with everything alive .01 to .04 % flash up for a single picture.

The clock, the clearer warnings and the steel scythes changed none of this: measured right after one another against the version before, each moment lies within .4 ms.

When another game runs on the same card, a picture takes two to three times as long.
